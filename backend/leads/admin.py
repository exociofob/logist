from django.contrib import admin, messages
from django.utils.html import format_html, format_html_join

from . import notify, pricing
from .models import Lead

STATUS_COLORS = {
    Lead.Status.NEW: '#f97316',
    Lead.Status.IN_PROGRESS: '#2563eb',
    Lead.Status.WON: '#16a34a',
    Lead.Status.LOST: '#6b7280',
}


@admin.register(Lead)
class LeadAdmin(admin.ModelAdmin):
    list_display = ('id', 'created_at', 'status_badge', 'source', 'contact', 'summary', 'price', 'status', 'manager', 'notified')
    list_display_links = ('id', 'created_at')
    list_editable = ('status', 'manager')
    list_filter = ('status', 'source', 'lang', 'manager', 'created_at')
    search_fields = ('contact', 'name', 'company', 'from_place', 'to_place', 'message')
    date_hierarchy = 'created_at'
    list_per_page = 50
    list_select_related = ('manager',)
    actions = ('mark_in_progress', 'mark_won', 'mark_lost', 'resend_notifications')

    readonly_fields = (
        'created_at', 'source', 'name', 'company', 'contact', 'from_place', 'to_place',
        'weight_kg', 'volume_m3', 'message', 'quote_table', 'lang', 'page_url', 'ip',
        'telegram_sent_at', 'email_sent_at', 'notify_attempts', 'notify_error',
    )
    fieldsets = (
        ('Обробка', {'fields': ('status', 'manager')}),
        ('Клієнт', {'fields': ('contact', 'name', 'company', 'message')}),
        ('Вантаж', {'fields': ('from_place', 'to_place', 'weight_kg', 'volume_m3', 'quote_table')}),
        ('Звідки прийшла', {'fields': ('created_at', 'source', 'lang', 'page_url', 'ip')}),
        ('Сповіщення', {
            'classes': ('collapse',),
            'fields': ('telegram_sent_at', 'email_sent_at', 'notify_attempts', 'notify_error'),
        }),
    )

    # Заявки создаёт только сайт
    def has_add_permission(self, request):
        return False

    def save_model(self, request, obj, form, change):
        # Кто взял заявку в работу — тот и менеджер, если не выбран другой
        if obj.status != Lead.Status.NEW and obj.manager_id is None:
            obj.manager = request.user
        super().save_model(request, obj, form, change)

    @admin.display(description='', ordering='status')
    def status_badge(self, obj):
        return format_html(
            '<span title="{}" style="display:inline-block;width:10px;height:10px;border-radius:50%;background:{}"></span>',
            obj.get_status_display(), STATUS_COLORS.get(obj.status, '#999'),
        )

    @admin.display(description='Суть')
    def summary(self, obj):
        if obj.quote:
            route = pricing.ROUTES.get(obj.quote.get('route'))
            return route[4] if route else obj.quote.get('route')
        if obj.from_place or obj.to_place:
            return f'{obj.from_place} → {obj.to_place}'
        text = obj.name or ''
        if obj.message:
            text += (' · ' if text else '') + (obj.message[:60] + ('…' if len(obj.message) > 60 else ''))
        return text or '—'

    @admin.display(description='Ціна')
    def price(self, obj):
        if obj.quote and obj.quote.get('price_eur') is not None:
            return f'€{obj.quote["price_eur"]:,}'.replace(',', ' ')
        return '—'

    @admin.display(description='Сповіщено', boolean=True)
    def notified(self, obj):
        expected = []
        if notify.telegram_enabled():
            expected.append(obj.telegram_sent_at)
        if notify.email_enabled():
            expected.append(obj.email_sent_at)
        if not expected:
            return None
        return all(expected)

    @admin.display(description='Розрахунок калькулятора')
    def quote_table(self, obj):
        quote = obj.quote
        if not quote:
            return '—'
        route = pricing.ROUTES.get(quote.get('route'))
        load = pricing.LOAD_TYPES.get(quote.get('type'))
        rows = [
            ('Напрямок', route[4] if route else quote.get('route')),
            ('Формат', load[1] if load else quote.get('type')),
            ('Вага, кг', quote.get('weight_kg')),
            ('Об’єм, м³', quote.get('volume_m3')),
            ('Платна вага, кг', quote.get('chargeable_kg')),
            ('Митне оформлення', 'так' if quote.get('customs') else 'ні'),
            ('Страхування', 'так' if quote.get('insurance') else 'ні'),
            ('Строк, днів', f'{quote.get("days_min")}–{quote.get("days_max")}'),
            ('Ціна', f'€{quote.get("price_eur")}'),
        ]
        return format_html(
            '<table style="min-width:320px">{}</table>',
            format_html_join('', '<tr><th style="text-align:left;padding-right:16px">{}</th><td>{}</td></tr>', rows),
        )

    def _set_status(self, request, queryset, status):
        updated = 0
        for lead in queryset:
            lead.status = status
            fields = ['status']
            if lead.manager_id is None:
                lead.manager = request.user
                fields.append('manager')
            lead.save(update_fields=fields)
            updated += 1
        self.message_user(request, f'Оновлено заявок: {updated}')

    @admin.action(description='Взяти в роботу')
    def mark_in_progress(self, request, queryset):
        self._set_status(request, queryset, Lead.Status.IN_PROGRESS)

    @admin.action(description='Позначити як успішні')
    def mark_won(self, request, queryset):
        self._set_status(request, queryset, Lead.Status.WON)

    @admin.action(description='Позначити як втрачені')
    def mark_lost(self, request, queryset):
        self._set_status(request, queryset, Lead.Status.LOST)

    @admin.action(description='Надіслати сповіщення повторно (недоставлені канали)')
    def resend_notifications(self, request, queryset):
        if not notify.telegram_enabled() and not notify.email_enabled():
            self.message_user(request, 'Не налаштовано жодного каналу сповіщень.', messages.WARNING)
            return
        counts = {notify.DELIVERED: 0, notify.FAILED: 0, notify.BUSY: 0}
        for lead in queryset:
            counts[notify.deliver(lead.pk)] += 1
        text = f'Доставлено: {counts[notify.DELIVERED]}, з помилкою: {counts[notify.FAILED]}'
        if counts[notify.BUSY]:
            text += f', вже надсилаються зараз: {counts[notify.BUSY]}'
        level = messages.WARNING if counts[notify.FAILED] else messages.SUCCESS
        self.message_user(request, text, level)
