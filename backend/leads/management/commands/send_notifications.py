from django.core.management.base import BaseCommand

from leads import notify


class Command(BaseCommand):
    help = 'Повторно отправить уведомления о заявках, которые не дошли до Telegram или почты. Запускать по расписанию.'

    def add_arguments(self, parser):
        parser.add_argument(
            '--min-age', type=int, default=120,
            help='Брать заявки старше стольких секунд (свежие ещё отправляет фоновый поток). По умолчанию 120.',
        )

    def handle(self, *args, min_age, **options):
        if not notify.telegram_enabled() and not notify.email_enabled():
            self.stderr.write('Не налаштовано жодного каналу: задайте TELEGRAM_BOT_TOKEN + TELEGRAM_CHAT_ID або LEADS_EMAIL_TO.')
            return
        counts = {notify.DELIVERED: 0, notify.FAILED: 0, notify.BUSY: 0}
        # list(): берём id заранее, чтобы не держать курсор, пока идут сетевые запросы
        for lead_id in list(notify.pending_leads(min_age_seconds=min_age).values_list('pk', flat=True)):
            counts[notify.deliver(lead_id)] += 1
        self.stdout.write(
            f'Доставлено: {counts[notify.DELIVERED]}, з помилкою: {counts[notify.FAILED]}, '
            f'пропущено (надсилає інший процес): {counts[notify.BUSY]}'
        )
