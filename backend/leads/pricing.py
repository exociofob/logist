"""Расчёт стоимости калькулятора на сервере.

Повторяет recalculate() из app.js: цене из браузера не доверяем.
На этапе 4 тарифы переедут в базу (модели Tariff, LoadType, Settings).
"""
from decimal import ROUND_HALF_UP, Decimal

ROUTES = {
    # key: (ставка €/кг, минимальная цена €, дней от, дней до, название)
    'eu-ua': (Decimal('0.48'), 350, 7, 9, 'Європа → Україна (Авто)'),
    'cn-ua-sea': (Decimal('0.62'), 520, 32, 38, 'Китай → Україна (Море + Авто)'),
    'cn-ua-rail': (Decimal('0.78'), 640, 20, 24, 'Китай → Україна (Залізниця + Авто)'),
    'tr-ua': (Decimal('0.42'), 320, 5, 7, 'Туреччина → Україна (Авто / Пором)'),
    'world-air': (Decimal('4.9'), 290, 3, 6, 'Світ → Україна (Авіа експрес)'),
}

LOAD_TYPES = {
    'ltl': (Decimal('1'), 'Збірний вантаж (LTL / LCL)'),
    'ftl': (Decimal('1.25'), 'Окрема фура / Контейнер (FTL / FCL)'),
    'ref': (Decimal('1.35'), 'Рефрижератор / Температурний режим'),
}

VOLUMETRIC_FACTOR = 330          # кг на 1 м³
CUSTOMS_FEE_EUR = 160
INSURANCE_RATE = Decimal('0.04')  # сейчас считается от суммы вместе с таможней (см. docs, вопрос 7)


def _round(value):
    """Math.round из JS для положительных чисел."""
    return int(Decimal(value).quantize(Decimal('1'), rounding=ROUND_HALF_UP))


def _number(value):
    value = Decimal(value).normalize()
    return int(value) if value == value.to_integral_value() else float(value)


def calculate(route, load_type, weight_kg, volume_m3, customs, insurance):
    rate, min_price, days_min, days_max, _ = ROUTES[route]
    multiplier, _ = LOAD_TYPES[load_type]

    weight = max(Decimal(1), Decimal(weight_kg))
    volume = max(Decimal('0.1'), Decimal(volume_m3))

    volumetric = _round(volume * VOLUMETRIC_FACTOR)
    chargeable = max(weight, Decimal(volumetric))

    total = max(Decimal(min_price), chargeable * rate) * multiplier
    if customs:
        total += CUSTOMS_FEE_EUR
    if insurance:
        total += _round(total * INSURANCE_RATE)

    return {
        'route': route,
        'type': load_type,
        'weight_kg': _number(weight),
        'volume_m3': _number(volume),
        'customs': bool(customs),
        'insurance': bool(insurance),
        'chargeable_kg': _number(chargeable),
        'price_eur': _round(total),
        'days_min': days_min,
        'days_max': days_max,
    }
