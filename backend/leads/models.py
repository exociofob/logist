from django.conf import settings
from django.db import models


class Lead(models.Model):
    class Source(models.TextChoices):
        EXPRESS = 'express', 'Експрес-розрахунок (головна)'
        CALCULATOR = 'calculator', 'Калькулятор'
        CONTACTS = 'contacts', 'Контакти'

    class Status(models.TextChoices):
        NEW = 'new', 'Нова'
        IN_PROGRESS = 'in_progress', 'В роботі'
        WON = 'won', 'Успішна'
        LOST = 'lost', 'Втрачена'

    class Lang(models.TextChoices):
        UK = 'uk', 'Українська'
        EN = 'en', 'English'

    created_at = models.DateTimeField('Створено', auto_now_add=True, db_index=True)
    source = models.CharField('Джерело', max_length=20, choices=Source.choices)

    name = models.CharField('Ім’я', max_length=100, blank=True)
    company = models.CharField('Компанія', max_length=150, blank=True)
    contact = models.CharField('Телефон або Telegram', max_length=100)

    from_place = models.CharField('Звідки', max_length=150, blank=True)
    to_place = models.CharField('Куди', max_length=150, blank=True)
    weight_kg = models.DecimalField('Вага, кг', max_digits=10, decimal_places=2, null=True, blank=True)
    volume_m3 = models.DecimalField('Об’єм, м³', max_digits=8, decimal_places=2, null=True, blank=True)
    message = models.TextField('Повідомлення', blank=True)
    quote = models.JSONField('Розрахунок калькулятора', null=True, blank=True)

    lang = models.CharField('Мова форми', max_length=2, choices=Lang.choices, default=Lang.UK)
    page_url = models.CharField('Сторінка', max_length=500, blank=True)
    ip = models.GenericIPAddressField('IP', null=True, blank=True)

    status = models.CharField('Статус', max_length=20, choices=Status.choices, default=Status.NEW, db_index=True)
    manager = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        verbose_name='Менеджер',
        null=True,
        blank=True,
        on_delete=models.SET_NULL,
        limit_choices_to={'is_staff': True},
        related_name='leads',
    )

    # Доставка уведомлений: пустое поле — канал ещё не доставлен
    telegram_sent_at = models.DateTimeField('Надіслано в Telegram', null=True, blank=True)
    email_sent_at = models.DateTimeField('Надіслано на пошту', null=True, blank=True)
    notify_attempts = models.PositiveSmallIntegerField('Спроб сповіщення', default=0)
    notify_error = models.TextField('Помилка сповіщення', blank=True)
    # Пока время не прошло, заявку отправляет кто-то другой (поток, команда или админка)
    notify_locked_until = models.DateTimeField('Сповіщення надсилається до', null=True, blank=True)

    class Meta:
        verbose_name = 'Заявка'
        verbose_name_plural = 'Заявки'
        ordering = ['-created_at']

    def __str__(self):
        return f'#{self.pk} · {self.get_source_display()} · {self.contact}'
