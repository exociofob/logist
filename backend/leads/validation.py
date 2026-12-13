"""Проверка данных заявки из JSON.

validate_lead(data) возвращает (cleaned, errors). errors — словарь
«поле → код ошибки» (required, invalid, too_long, too_small, too_large),
тексты для человека показывает браузер на нужном языке.
"""
import re
from decimal import Decimal, InvalidOperation

from . import pricing
from .models import Lead

CONTROL_CHARS = re.compile(r'[\x00-\x08\x0b\x0c\x0e-\x1f\x7f]')
TELEGRAM_RE = re.compile(r'^@[A-Za-z0-9_]{4,32}$')
TELEGRAM_LINK_RE = re.compile(r'^(?:https?://)?t\.me/([A-Za-z0-9_]{4,32})/?$', re.I)
PHONE_RE = re.compile(r'^\+?[\d\s().\-]{7,25}$')


class _Collector:
    def __init__(self, data):
        self.data = data
        self.errors = {}

    def text(self, key, *, required=False, max_len=150, multiline=False):
        value = self.data.get(key)
        if value is None:
            value = ''
        if isinstance(value, bool) or not isinstance(value, (str, int, float)):
            self.errors[key] = 'invalid'
            return ''
        value = CONTROL_CHARS.sub('', str(value))
        if multiline:
            value = value.replace('\r\n', '\n').strip()
        else:
            value = ' '.join(value.split())
        if not value:
            if required:
                self.errors[key] = 'required'
            return ''
        if len(value) > max_len:
            self.errors[key] = 'too_long'
        return value

    def number(self, key, *, required=False, min_value, max_value):
        value = self.data.get(key)
        if value is None or value == '':
            if required:
                self.errors[key] = 'required'
            return None
        if isinstance(value, bool):
            self.errors[key] = 'invalid'
            return None
        try:
            number = Decimal(str(value).strip().replace(',', '.'))
        except InvalidOperation:
            self.errors[key] = 'invalid'
            return None
        if not number.is_finite():
            self.errors[key] = 'invalid'
            return None
        if number < Decimal(str(min_value)):
            self.errors[key] = 'too_small'
            return None
        if number > Decimal(str(max_value)):
            self.errors[key] = 'too_large'
            return None
        return number.quantize(Decimal('0.01'))

    def flag(self, key):
        value = self.data.get(key, False)
        if not isinstance(value, bool):
            self.errors[key] = 'invalid'
            return False
        return value

    def choice(self, key, choices):
        value = self.data.get(key)
        if value in (None, ''):
            self.errors[key] = 'required'
            return None
        if value not in choices:
            self.errors[key] = 'invalid'
            return None
        return value

    def contact(self):
        value = self.text('contact', required=True, max_len=100)
        if not value or 'contact' in self.errors:
            return value
        link = TELEGRAM_LINK_RE.match(value)
        if link:
            return '@' + link.group(1)
        if TELEGRAM_RE.match(value):
            return value
        digits = re.sub(r'\D', '', value)
        if PHONE_RE.match(value) and 7 <= len(digits) <= 15:
            return value
        self.errors['contact'] = 'invalid'
        return value


def validate_lead(data):
    if not isinstance(data, dict):
        return None, {'__all__': 'invalid'}

    c = _Collector(data)
    source = data.get('source')
    if source not in Lead.Source.values:
        return None, {'source': 'invalid'}

    lang = data.get('lang')
    cleaned = {
        'source': source,
        'contact': c.contact(),
        'lang': lang if lang in Lead.Lang.values else Lead.Lang.UK,
        'page_url': c.text('page_url', max_len=500),
    }

    if source == Lead.Source.EXPRESS:
        cleaned.update(
            from_place=c.text('from_place', required=True),
            to_place=c.text('to_place', required=True),
            weight_kg=c.number('weight_kg', required=True, min_value='0.01', max_value=100000),
            volume_m3=c.number('volume_m3', required=True, min_value='0.01', max_value=1000),
        )

    elif source == Lead.Source.CONTACTS:
        cleaned.update(
            name=c.text('name', required=True, max_len=100),
            company=c.text('company', max_len=150),
            message=c.text('message', max_len=3000, multiline=True),
        )

    elif source == Lead.Source.CALCULATOR:
        route = c.choice('route', pricing.ROUTES)
        load_type = c.choice('load_type', pricing.LOAD_TYPES)
        weight = c.number('weight_kg', required=True, min_value=1, max_value=100000)
        volume = c.number('volume_m3', required=True, min_value='0.1', max_value=500)
        customs = c.flag('customs')
        insurance = c.flag('insurance')
        if not c.errors:
            cleaned['quote'] = pricing.calculate(route, load_type, weight, volume, customs, insurance)
            cleaned['weight_kg'] = weight
            cleaned['volume_m3'] = volume

    if c.errors:
        return None, c.errors
    return cleaned, {}
