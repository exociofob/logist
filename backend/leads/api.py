"""POST /api/leads — заявка из любой формы сайта.

Ответы:
  201 {ok: true, id, price_eur?}             заявка сохранена
  400 {ok: false, error: 'validation', fields: {поле: код}}
  400 {ok: false, error: 'invalid_json'}
  403 {ok: false, error: 'forbidden_origin'}  запрос с чужого сайта
  413 / 415                                   слишком большое тело / не JSON
  429 {ok: false, error: 'rate_limited'}      слишком частые заявки с одного IP

Защита от подделки запросов (CSRF): страницы пока статичные и не могут
получить CSRF-токен Django, поэтому вместо него принимаем только JSON
(браузер не отправит его с чужого сайта без preflight, а CORS мы не
разрешаем) и дополнительно сверяем заголовок Origin.
"""
import json
import logging
from urllib.parse import urlsplit

from django.conf import settings
from django.db import transaction
from django.http import JsonResponse
from django.views.decorators.csrf import csrf_exempt
from django.views.decorators.http import require_POST

from . import notify, ratelimit
from .models import Lead
from .validation import validate_lead

log = logging.getLogger('leads')

MAX_BODY_BYTES = 20_000
HONEYPOT_FIELD = 'website'


def _error(status, error, **extra):
    return JsonResponse({'ok': False, 'error': error, **extra}, status=status)


def _origin_allowed(request):
    origin = request.headers.get('Origin')
    if not origin:
        # Без Origin запрос пришёл не из браузерной формы чужого сайта
        return True
    if origin in settings.CSRF_TRUSTED_ORIGINS:
        return True
    return urlsplit(origin).netloc == request.get_host()


@csrf_exempt
@require_POST
def create_lead(request):
    if not _origin_allowed(request):
        return _error(403, 'forbidden_origin')
    if request.content_type != 'application/json':
        return _error(415, 'unsupported_media_type')
    if len(request.body) > MAX_BODY_BYTES:
        return _error(413, 'too_large')

    try:
        data = json.loads(request.body)
    except (ValueError, UnicodeDecodeError):
        return _error(400, 'invalid_json')
    if not isinstance(data, dict):
        return _error(400, 'invalid_json')

    ip = ratelimit.client_ip(request)

    # Скрытое поле-ловушка: человек его не видит и не заполняет.
    # Боту отвечаем «успехом», чтобы он не подбирал обход.
    if data.get(HONEYPOT_FIELD):
        log.info('Honeypot triggered from %s', ip)
        return JsonResponse({'ok': True, 'id': None}, status=201)

    # Слот занимаем до проверки полей одной атомарной операцией,
    # иначе параллельные запросы успевают проскочить мимо лимита
    if ip and not ratelimit.acquire(ip):
        response = _error(429, 'rate_limited')
        response['Retry-After'] = str(settings.LEADS_RATE_WINDOW)
        return response

    try:
        cleaned, errors = validate_lead(data)
        if errors:
            # Ошибки в полях не должны съедать лимит человека, который исправляет форму
            if ip:
                ratelimit.release(ip)
            return _error(400, 'validation', fields=errors)

        with transaction.atomic():
            lead = Lead.objects.create(**cleaned, ip=ip)
            transaction.on_commit(lambda: notify.notify_async(lead.pk))
    except Exception:
        if ip:
            ratelimit.release(ip)
        raise

    log.info('Lead #%s created (%s)', lead.pk, lead.source)

    body = {'ok': True, 'id': lead.pk}
    if lead.quote:
        body['price_eur'] = lead.quote['price_eur']
        body['chargeable_kg'] = lead.quote['chargeable_kg']
    return JsonResponse(body, status=201)
