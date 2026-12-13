"""Уведомления менеджерам о новой заявке: Telegram и почта.

Заявка сохраняется в базе до отправки, поэтому сбой Telegram или почты
её не теряет. После сохранения уведомление уходит в фоновом потоке;
недоставленные повторяет команда `python manage.py send_notifications`
(запускать по расписанию, например раз в 5 минут).
"""
import json
import logging
import threading
import urllib.error
import urllib.request
from datetime import timedelta
from html import escape

from django.conf import settings
from django.core.mail import send_mail
from django.db import close_old_connections, connection
from django.db.models import F, Q
from django.urls import reverse
from django.utils import timezone

from . import pricing
from .models import Lead

log = logging.getLogger('leads.notify')

TELEGRAM_TIMEOUT = 10


def telegram_enabled():
    return bool(settings.TELEGRAM_BOT_TOKEN and settings.TELEGRAM_CHAT_ID)


def email_enabled():
    return bool(settings.LEADS_EMAIL_TO)


def admin_url(lead):
    return settings.SITE_URL + reverse('admin:leads_lead_change', args=[lead.pk])


def _fmt_number(value):
    if value is None:
        return '—'
    text = f'{value:,.2f}'.rstrip('0').rstrip('.')
    return text.replace(',', ' ')


def lead_lines(lead):
    """Пары «подпись — значение» для сообщения. Пустые поля пропускаются."""
    lines = [('Контакт', lead.contact)]
    if lead.name:
        lines.append(('Ім’я', lead.name))
    if lead.company:
        lines.append(('Компанія', lead.company))
    if lead.from_place or lead.to_place:
        lines.append(('Маршрут', f'{lead.from_place or "?"} → {lead.to_place or "?"}'))

    quote = lead.quote or {}
    if quote:
        route = pricing.ROUTES.get(quote.get('route'))
        load = pricing.LOAD_TYPES.get(quote.get('type'))
        lines.append(('Напрямок', route[4] if route else quote.get('route')))
        lines.append(('Формат', load[1] if load else quote.get('type')))

    if lead.weight_kg is not None or lead.volume_m3 is not None:
        lines.append(('Вага / об’єм', f'{_fmt_number(lead.weight_kg)} кг / {_fmt_number(lead.volume_m3)} м³'))

    if quote:
        lines.append(('Платна вага', f'{_fmt_number(quote.get("chargeable_kg"))} кг'))
        lines.append(('Митниця', 'так' if quote.get('customs') else 'ні'))
        lines.append(('Страхування', 'так' if quote.get('insurance') else 'ні'))
        lines.append(('Ціна з калькулятора', f'€{_fmt_number(quote.get("price_eur"))}'))
        if quote.get('days_min'):
            lines.append(('Строк', f'{quote["days_min"]}–{quote["days_max"]} днів'))

    if lead.message:
        lines.append(('Повідомлення', lead.message))
    lines.append(('Мова', lead.lang.upper()))
    if lead.page_url:
        lines.append(('Сторінка', lead.page_url))
    return lines


def _title(lead):
    return f'Нова заявка #{lead.pk} — {lead.get_source_display()}'


def telegram_text(lead):
    parts = [f'<b>{escape(_title(lead))}</b>', '']
    for label, value in lead_lines(lead):
        parts.append(f'<b>{escape(label)}:</b> {escape(str(value))}')
    parts += ['', f'<a href="{escape(admin_url(lead), quote=True)}">Відкрити в адмінці</a>']
    return '\n'.join(parts)


def email_text(lead):
    body = [f'{label}: {value}' for label, value in lead_lines(lead)]
    body += ['', f'Відкрити в адмінці: {admin_url(lead)}']
    return _title(lead), '\n'.join(body)


def send_telegram(lead):
    url = f'https://api.telegram.org/bot{settings.TELEGRAM_BOT_TOKEN}/sendMessage'
    payload = json.dumps({
        'chat_id': settings.TELEGRAM_CHAT_ID,
        'text': telegram_text(lead)[:4096],
        'parse_mode': 'HTML',
        'disable_web_page_preview': True,
    }).encode('utf-8')
    request = urllib.request.Request(url, data=payload, headers={'Content-Type': 'application/json'})
    try:
        with urllib.request.urlopen(request, timeout=TELEGRAM_TIMEOUT) as response:
            result = json.loads(response.read().decode('utf-8'))
    except urllib.error.HTTPError as exc:
        # Тело ответа Telegram объясняет причину; токен в текст ошибки не попадает
        detail = exc.read().decode('utf-8', 'replace')[:300]
        raise RuntimeError(f'Telegram HTTP {exc.code}: {detail}') from None
    except urllib.error.URLError as exc:
        raise RuntimeError(f'Telegram недоступний: {exc.reason}') from None
    if not result.get('ok'):
        raise RuntimeError(f'Telegram: {result.get("description", "невідома помилка")}')


def send_email(lead):
    subject, body = email_text(lead)
    send_mail(subject, body, settings.DEFAULT_FROM_EMAIL, settings.LEADS_EMAIL_TO, fail_silently=False)


# Результат deliver()
DELIVERED = 'delivered'  # всё доставлено (или доставлять некуда)
FAILED = 'failed'        # хотя бы один канал не доставлен, повторит send_notifications
BUSY = 'busy'            # заявку прямо сейчас отправляет другой процесс, пропускаем

# Сколько секунд заявка «занята» отправителем. С запасом больше суммы таймаутов
# Telegram и SMTP: если процесс упал, заявку через это время возьмёт следующий.
LOCK_SECONDS = 300


def _claim(lead_id):
    """Атомарно занять заявку для отправки. Один UPDATE работает и в PostgreSQL, и в SQLite."""
    now = timezone.now()
    return Lead.objects.filter(pk=lead_id).filter(
        Q(notify_locked_until__isnull=True) | Q(notify_locked_until__lt=now)
    ).update(notify_locked_until=now + timedelta(seconds=LOCK_SECONDS)) == 1


def deliver(lead_id):
    """Отправить заявку во все каналы, куда она ещё не доставлена.

    Возвращает DELIVERED, FAILED или BUSY. Поток после сохранения, команда
    send_notifications и действие в админке могут вызвать её одновременно:
    заявку отправляет только тот, кто первым её занял, остальные получают BUSY.
    """
    if not telegram_enabled() and not email_enabled():
        log.warning('Lead #%s: не налаштовано жодного каналу сповіщень (Telegram / пошта)', lead_id)
        return DELIVERED

    if not _claim(lead_id):
        return BUSY if Lead.objects.filter(pk=lead_id).exists() else DELIVERED

    try:
        # Читаем после захвата: отметки о доставке уже актуальны
        lead = Lead.objects.get(pk=lead_id)
        channels = []
        if telegram_enabled() and lead.telegram_sent_at is None:
            channels.append(('telegram_sent_at', send_telegram))
        if email_enabled() and lead.email_sent_at is None:
            channels.append(('email_sent_at', send_email))
        if not channels:
            return DELIVERED

        errors = []
        for field, sender in channels:
            try:
                sender(lead)
            except Exception as exc:  # noqa: BLE001 — любой сбой канала не должен ронять остальные
                log.warning('Lead #%s: %s не доставлено: %s', lead.pk, field, exc)
                errors.append(f'{field}: {exc}')
            else:
                # Отмечаем сразу: если следующий канал уронит процесс, этот не повторится
                Lead.objects.filter(pk=lead.pk).update(**{field: timezone.now()})

        Lead.objects.filter(pk=lead.pk).update(
            notify_attempts=F('notify_attempts') + 1,
            notify_error='\n'.join(errors)[:2000],
        )
        return FAILED if errors else DELIVERED
    finally:
        Lead.objects.filter(pk=lead_id).update(notify_locked_until=None)


def _deliver_in_thread(lead_id):
    close_old_connections()
    try:
        deliver(lead_id)
    except Exception:  # noqa: BLE001
        log.exception('Lead #%s: помилка під час сповіщення', lead_id)
    finally:
        connection.close()


def notify_async(lead_id):
    if settings.LEADS_NOTIFY_SYNC:
        deliver(lead_id)
        return
    threading.Thread(target=_deliver_in_thread, args=(lead_id,), daemon=True).start()


def pending_leads(min_age_seconds=120, max_age_days=3):
    """Заявки, которые ещё нужно доставить хотя бы в один настроенный канал."""
    now = timezone.now()
    channel_filter = Q(pk__in=[])
    if telegram_enabled():
        channel_filter |= Q(telegram_sent_at__isnull=True)
    if email_enabled():
        channel_filter |= Q(email_sent_at__isnull=True)
    return (
        Lead.objects.filter(channel_filter)
        .filter(
            created_at__lte=now - timedelta(seconds=min_age_seconds),
            created_at__gte=now - timedelta(days=max_age_days),
            notify_attempts__lt=settings.LEADS_NOTIFY_MAX_ATTEMPTS,
        )
        .filter(Q(notify_locked_until__isnull=True) | Q(notify_locked_until__lt=now))
        .order_by('created_at')
    )
