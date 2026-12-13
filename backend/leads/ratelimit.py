"""Ограничение числа заявок с одного IP: не больше LEADS_RATE_LIMIT за LEADS_RATE_WINDOW секунд.

Слот занимается одной атомарной операцией кэша (add / incr) до проверки
полей, поэтому параллельные запросы не проскакивают мимо лимита. Если
заявка не сохранилась (ошибка в полях), слот возвращается через release().

Атомарность обеспечивает кэш: LocMem (в пределах процесса) и Redis
(между процессами и серверами). DatabaseCache для этого не годится:
его incr — это чтение и запись по отдельности.
"""
from django.conf import settings
from django.core.cache import cache


def _key(ip):
    return f'leads:rate:{ip}'


def acquire(ip):
    """Занять слот для заявки с этого IP. False — лимит исчерпан."""
    key = _key(ip)
    window = settings.LEADS_RATE_WINDOW
    if cache.add(key, 1, timeout=window):
        return settings.LEADS_RATE_LIMIT >= 1
    try:
        count = cache.incr(key)
    except ValueError:  # ключ истёк между add и incr — окно началось заново
        cache.add(key, 1, timeout=window)
        return True
    # Сверх лимита счётчик не откатываем: он только держит IP заблокированным
    # до конца окна, срок жизни ключа от этого не продлевается.
    return count <= settings.LEADS_RATE_LIMIT


def release(ip):
    """Вернуть слот, если заявка не была сохранена."""
    try:
        cache.decr(_key(ip))
    except ValueError:  # ключ уже истёк
        pass


def client_ip(request):
    """IP клиента. За NUM_PROXIES прокси берём адрес, который записал ближайший к нам доверенный прокси."""
    num_proxies = settings.NUM_PROXIES
    if num_proxies:
        forwarded = [p.strip() for p in request.META.get('HTTP_X_FORWARDED_FOR', '').split(',') if p.strip()]
        if len(forwarded) >= num_proxies:
            return forwarded[-num_proxies]
    return request.META.get('REMOTE_ADDR') or None
