"""Проверки конфигурации, видны в `manage.py check --deploy`."""
from django.conf import settings
from django.core.checks import Tags, Warning, register

LOCMEM = 'django.core.cache.backends.locmem.LocMemCache'


@register(Tags.caches, deploy=True)
def rate_limit_cache_check(app_configs, **kwargs):
    backend = settings.CACHES.get('default', {}).get('BACKEND', '')
    if backend == LOCMEM:
        return [Warning(
            'Лимит заявок по IP хранится в LocMemCache: у каждого процесса свой счётчик.',
            hint='При нескольких воркерах задайте REDIS_URL, иначе лимит умножится на число воркеров.',
            id='leads.W001',
        )]
    if backend.endswith('DatabaseCache'):
        return [Warning(
            'DatabaseCache не увеличивает счётчик атомарно: параллельные заявки обойдут лимит по IP.',
            hint='Задайте REDIS_URL.',
            id='leads.W002',
        )]
    return []
