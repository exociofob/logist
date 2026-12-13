import json
import threading
from datetime import timedelta
from decimal import Decimal
from unittest import mock

from django.core import mail
from django.core.cache import cache
from django.core.management import call_command
from django.test import TestCase, override_settings
from django.utils import timezone

from . import checks, notify, pricing, ratelimit
from .models import Lead

EXPRESS = {
    'source': 'express', 'from_place': 'Гамбург', 'to_place': 'Одеса',
    'weight_kg': '1200', 'volume_m3': '4.5', 'contact': '+38 (067) 123-45-67',
    'lang': 'uk', 'page_url': '/index.html', 'website': '',
}
CONTACTS = {
    'source': 'contacts', 'name': 'Ірина', 'company': 'ТОВ Тест',
    'contact': '@irina_logist', 'message': 'Збірний вантаж з Польщі', 'lang': 'en',
}
CALC = {
    'source': 'calculator', 'route': 'eu-ua', 'load_type': 'ltl', 'weight_kg': 1500,
    'volume_m3': 6, 'customs': True, 'insurance': True, 'contact': '+380671234567',
}


@override_settings(
    LEADS_NOTIFY_SYNC=True, TELEGRAM_BOT_TOKEN='', TELEGRAM_CHAT_ID='', LEADS_EMAIL_TO=[],
    LEADS_RATE_LIMIT=5, NUM_PROXIES=0,
)
class ApiTests(TestCase):
    def setUp(self):
        cache.clear()

    def post(self, data, **extra):
        with self.captureOnCommitCallbacks(execute=True):
            return self.client.post('/api/leads', json.dumps(data), content_type='application/json', **extra)

    def test_express_lead_created(self):
        res = self.post(EXPRESS)
        self.assertEqual(res.status_code, 201)
        lead = Lead.objects.get(pk=res.json()['id'])
        self.assertEqual(lead.source, 'express')
        self.assertEqual(lead.weight_kg, Decimal('1200'))
        self.assertEqual(lead.status, Lead.Status.NEW)
        self.assertEqual(lead.ip, '127.0.0.1')

    def test_contacts_lead_and_telegram_link_normalized(self):
        res = self.post({**CONTACTS, 'contact': 'https://t.me/irina_logist'})
        self.assertEqual(res.status_code, 201)
        self.assertEqual(Lead.objects.get().contact, '@irina_logist')

    def test_calculator_price_is_computed_on_server(self):
        res = self.post({**CALC, 'price_eur': 1})  # цена из браузера игнорируется
        self.assertEqual(res.status_code, 201)
        # 6 м³ * 330 = 1980 кг > 1500; 1980 * 0.48 = 950.4; +160 = 1110.4; +44 = 1154.4 → 1154
        self.assertEqual(res.json()['price_eur'], 1154)
        quote = Lead.objects.get().quote
        self.assertEqual(quote['chargeable_kg'], 1980)
        self.assertEqual(quote['price_eur'], 1154)

    def test_validation_errors(self):
        res = self.post({**EXPRESS, 'contact': 'abc', 'from_place': '', 'weight_kg': '-5'})
        self.assertEqual(res.status_code, 400)
        self.assertEqual(res.json()['fields'], {'contact': 'invalid', 'from_place': 'required', 'weight_kg': 'too_small'})
        self.assertFalse(Lead.objects.exists())

    def test_too_long_field(self):
        res = self.post({**CONTACTS, 'message': 'x' * 3001})
        self.assertEqual(res.json()['fields'], {'message': 'too_long'})

    def test_unknown_source_and_route(self):
        self.assertEqual(self.post({**EXPRESS, 'source': 'other'}).status_code, 400)
        res = self.post({**CALC, 'route': 'mars-ua', 'customs': 'yes'})
        self.assertEqual(res.json()['fields'], {'route': 'invalid', 'customs': 'invalid'})

    def test_honeypot_pretends_success(self):
        res = self.post({**EXPRESS, 'website': 'http://spam'})
        self.assertEqual(res.status_code, 201)
        self.assertIsNone(res.json()['id'])
        self.assertFalse(Lead.objects.exists())

    def test_rate_limit(self):
        for _ in range(5):
            self.assertEqual(self.post(EXPRESS).status_code, 201)
        res = self.post(EXPRESS)
        self.assertEqual(res.status_code, 429)
        self.assertIn('Retry-After', res)
        self.assertEqual(Lead.objects.count(), 5)

    def test_invalid_attempts_do_not_count_towards_limit(self):
        for _ in range(10):
            self.post({**EXPRESS, 'contact': ''})
        self.assertEqual(self.post(EXPRESS).status_code, 201)

    def test_parallel_requests_cannot_exceed_limit(self):
        """Слот занимается атомарно: из 20 одновременных попыток проходят ровно 5."""
        barrier = threading.Barrier(20)
        results = []

        def worker():
            barrier.wait()
            results.append(ratelimit.acquire('198.51.100.1'))

        threads = [threading.Thread(target=worker) for _ in range(20)]
        for thread in threads:
            thread.start()
        for thread in threads:
            thread.join()
        self.assertEqual(results.count(True), 5)

    def test_limit_checked_before_validation_and_released_on_error(self):
        # Пока в форме ошибки, слоты возвращаются; после лимита 429 даже на кривые данные
        for _ in range(5):
            self.assertEqual(self.post(EXPRESS).status_code, 201)
        self.assertEqual(self.post({**EXPRESS, 'contact': ''}).status_code, 429)

    def test_slot_released_if_save_fails(self):
        with mock.patch.object(Lead.objects, 'create', side_effect=RuntimeError('db down')):
            for _ in range(6):
                with self.assertRaises(RuntimeError):
                    self.post(EXPRESS)
        self.assertEqual(self.post(EXPRESS).status_code, 201)

    @override_settings(NUM_PROXIES=1)
    def test_ip_from_proxy(self):
        self.post(EXPRESS, HTTP_X_FORWARDED_FOR='1.1.1.1, 203.0.113.7')
        self.assertEqual(Lead.objects.get().ip, '203.0.113.7')

    def test_foreign_origin_rejected(self):
        res = self.post(EXPRESS, HTTP_ORIGIN='https://evil.example')
        self.assertEqual(res.status_code, 403)

    def test_same_origin_allowed(self):
        res = self.post(EXPRESS, HTTP_ORIGIN='http://testserver')
        self.assertEqual(res.status_code, 201)

    def test_requires_json(self):
        res = self.client.post('/api/leads', EXPRESS)
        self.assertEqual(res.status_code, 415)
        res = self.client.post('/api/leads', '{oops', content_type='application/json')
        self.assertEqual(res.status_code, 400)

    def test_get_not_allowed(self):
        self.assertEqual(self.client.get('/api/leads').status_code, 405)


class PricingTests(TestCase):
    def test_min_price_and_multiplier(self):
        q = pricing.calculate('tr-ua', 'ftl', Decimal(10), Decimal('0.1'), False, False)
        self.assertEqual(q['chargeable_kg'], 33)
        self.assertEqual(q['price_eur'], 400)  # max(320, 33*0.42) * 1.25

    def test_weight_beats_volume(self):
        q = pricing.calculate('world-air', 'ltl', Decimal(500), Decimal('0.5'), False, True)
        # 500 * 4.9 = 2450; страховка 98 → 2548
        self.assertEqual(q['price_eur'], 2548)


@override_settings(
    LEADS_NOTIFY_SYNC=True, TELEGRAM_BOT_TOKEN='123:ABC', TELEGRAM_CHAT_ID='-1001',
    LEADS_EMAIL_TO=['sales@example.com'], SITE_URL='https://site.example', LEADS_RATE_LIMIT=100,
)
class NotifyTests(TestCase):
    def setUp(self):
        cache.clear()

    def post(self, data):
        with self.captureOnCommitCallbacks(execute=True):
            return self.client.post('/api/leads', json.dumps(data), content_type='application/json')

    def _ok_response(self):
        response = mock.MagicMock()
        response.read.return_value = b'{"ok": true}'
        response.__enter__.return_value = response
        return response

    def test_telegram_and_email_sent(self):
        with mock.patch('urllib.request.urlopen', return_value=self._ok_response()) as urlopen:
            res = self.post({**CALC, 'contact': '@clientabcd'})
        lead = Lead.objects.get(pk=res.json()['id'])
        self.assertIsNotNone(lead.telegram_sent_at)
        self.assertIsNotNone(lead.email_sent_at)
        self.assertEqual(lead.notify_attempts, 1)

        request = urlopen.call_args.args[0]
        self.assertIn('/bot123:ABC/sendMessage', request.full_url)
        payload = json.loads(request.data)
        self.assertEqual(payload['chat_id'], '-1001')
        self.assertIn('€1 154', payload['text'])
        self.assertIn(f'https://site.example/admin/leads/lead/{lead.pk}/change/', payload['text'])

        self.assertEqual(len(mail.outbox), 1)
        self.assertIn(f'#{lead.pk}', mail.outbox[0].subject)
        self.assertIn('Ціна з калькулятора: €1 154', mail.outbox[0].body)

    def test_user_text_is_escaped_for_telegram(self):
        with mock.patch('urllib.request.urlopen', return_value=self._ok_response()) as urlopen:
            self.post({**CONTACTS, 'message': '<script>x</script>'})
        text = json.loads(urlopen.call_args.args[0].data)['text']
        self.assertIn('&lt;script&gt;', text)
        self.assertNotIn('<script>', text)

    def test_telegram_failure_keeps_lead_and_is_retried(self):
        with mock.patch('urllib.request.urlopen', side_effect=OSError('network down')):
            res = self.post(EXPRESS)
        self.assertEqual(res.status_code, 201)  # клиент получает успех, заявка сохранена
        lead = Lead.objects.get()
        self.assertIsNone(lead.telegram_sent_at)
        self.assertIsNotNone(lead.email_sent_at)
        self.assertIn('network down', lead.notify_error)

        Lead.objects.filter(pk=lead.pk).update(created_at=timezone.now() - timedelta(minutes=5))
        with mock.patch('urllib.request.urlopen', return_value=self._ok_response()):
            call_command('send_notifications', stdout=mock.MagicMock())
        lead.refresh_from_db()
        self.assertIsNotNone(lead.telegram_sent_at)
        self.assertEqual(lead.notify_error, '')
        self.assertEqual(len(mail.outbox), 1)  # письмо повторно не отправлено

    def _old_lead(self, **fields):
        lead = Lead.objects.create(source='express', contact='+380671234567', from_place='A', to_place='B', **fields)
        Lead.objects.filter(pk=lead.pk).update(created_at=timezone.now() - timedelta(minutes=5))
        return lead

    def test_concurrent_deliver_sends_once(self):
        """Пока одна отправка идёт, вторая (cron, админка) заявку не трогает."""
        lead = self._old_lead()
        inner = []

        def urlopen(*args, **kwargs):
            # Во время запроса к Telegram срабатывает второй отправитель
            inner.append(notify.deliver(lead.pk))
            call_command('send_notifications', stdout=mock.MagicMock())
            return self._ok_response()

        with mock.patch('urllib.request.urlopen', side_effect=urlopen) as patched:
            self.assertEqual(notify.deliver(lead.pk), notify.DELIVERED)
        self.assertEqual(inner, [notify.BUSY])
        self.assertEqual(patched.call_count, 1)
        self.assertEqual(len(mail.outbox), 1)
        lead.refresh_from_db()
        self.assertIsNone(lead.notify_locked_until)
        self.assertEqual(lead.notify_attempts, 1)

    def test_locked_lead_skipped_until_lock_expires(self):
        lead = self._old_lead(notify_locked_until=timezone.now() + timedelta(minutes=1))
        with mock.patch('urllib.request.urlopen', return_value=self._ok_response()) as patched:
            self.assertEqual(notify.deliver(lead.pk), notify.BUSY)
            self.assertEqual(notify.pending_leads().count(), 0)
            patched.assert_not_called()

            # Процесс, занявший заявку, упал: после истечения срока её берёт следующий
            Lead.objects.filter(pk=lead.pk).update(notify_locked_until=timezone.now() - timedelta(seconds=1))
            self.assertEqual(notify.deliver(lead.pk), notify.DELIVERED)
        self.assertEqual(patched.call_count, 1)

    def test_lock_released_after_unexpected_error(self):
        lead = self._old_lead()
        # Сбой вне отправки по каналу не перехватывается, но блокировка всё равно снимается
        with mock.patch.object(Lead.objects, 'get', side_effect=KeyError('boom')):
            with self.assertRaises(KeyError):
                notify.deliver(lead.pk)
        lead.refresh_from_db()
        self.assertIsNone(lead.notify_locked_until)

    def test_sent_channel_recorded_even_if_next_crashes(self):
        lead = self._old_lead()
        with mock.patch('urllib.request.urlopen', return_value=self._ok_response()):
            with mock.patch.object(notify, 'send_email', side_effect=SystemExit):
                with self.assertRaises(SystemExit):
                    notify.deliver(lead.pk)
        lead.refresh_from_db()
        self.assertIsNotNone(lead.telegram_sent_at)  # повторно в Telegram не уйдёт
        self.assertIsNone(lead.email_sent_at)
        self.assertIsNone(lead.notify_locked_until)

    def test_pending_skips_fresh_and_exhausted(self):
        with mock.patch('urllib.request.urlopen', side_effect=OSError('down')):
            self.post(EXPRESS)
        self.assertEqual(notify.pending_leads().count(), 0)  # слишком свежая
        Lead.objects.update(created_at=timezone.now() - timedelta(minutes=5))
        self.assertEqual(notify.pending_leads().count(), 1)
        Lead.objects.update(notify_attempts=10)
        self.assertEqual(notify.pending_leads().count(), 0)


@override_settings(LEADS_NOTIFY_SYNC=True, TELEGRAM_BOT_TOKEN='', TELEGRAM_CHAT_ID='', LEADS_EMAIL_TO=[])
class AdminTests(TestCase):
    def setUp(self):
        from django.contrib.auth.models import User
        self.user = User.objects.create_superuser('boss', 'boss@example.com', 'x-very-long-password')
        self.client.force_login(self.user)
        self.lead = Lead.objects.create(source='express', contact='+380671234567', from_place='A', to_place='B')

    def test_changelist_and_change_page(self):
        self.assertEqual(self.client.get('/admin/leads/lead/').status_code, 200)
        self.assertEqual(self.client.get(f'/admin/leads/lead/{self.lead.pk}/change/').status_code, 200)

    def test_status_change_assigns_manager(self):
        res = self.client.post(f'/admin/leads/lead/{self.lead.pk}/change/', {'status': 'in_progress', 'manager': ''})
        self.assertEqual(res.status_code, 302)
        self.lead.refresh_from_db()
        self.assertEqual(self.lead.status, 'in_progress')
        self.assertEqual(self.lead.manager, self.user)

    def test_bulk_action(self):
        self.client.post('/admin/leads/lead/', {'action': 'mark_won', '_selected_action': [self.lead.pk]})
        self.lead.refresh_from_db()
        self.assertEqual(self.lead.status, 'won')

    def test_add_disabled(self):
        self.assertEqual(self.client.get('/admin/leads/lead/add/').status_code, 403)


class ChecksTests(TestCase):
    def test_locmem_cache_warned_on_deploy(self):
        self.assertEqual([w.id for w in checks.rate_limit_cache_check(None)], ['leads.W001'])

    @override_settings(CACHES={'default': {'BACKEND': 'django.core.cache.backends.redis.RedisCache', 'LOCATION': 'redis://x'}})
    def test_redis_cache_ok(self):
        self.assertEqual(checks.rate_limit_cache_check(None), [])


class SiteServingTests(TestCase):
    """Работает, когда SERVE_SITE включён (по умолчанию при DJANGO_DEBUG=1)."""

    def test_pages_served_and_private_dirs_hidden(self):
        self.assertEqual(self.client.get('/').status_code, 200)
        self.assertEqual(self.client.get('/app.js').status_code, 200)
        self.assertEqual(self.client.get('/docs/backend-plan.md').status_code, 404)
        self.assertEqual(self.client.get('/backend/.env').status_code, 404)
        self.assertEqual(self.client.get('/backend/config/settings.py').status_code, 404)
        self.assertEqual(self.client.get('/../secret.html').status_code, 404)
