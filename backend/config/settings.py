"""Настройки Django для VECTRA LOGISTICS.

Все секреты и всё, что отличается между машинами, берётся из переменных
окружения. Для локальной разработки их можно положить в backend/.env
(образец — backend/.env.example).
"""
import os
from pathlib import Path
from urllib.parse import parse_qsl, unquote, urlsplit

from django.core.exceptions import ImproperlyConfigured

BASE_DIR = Path(__file__).resolve().parent.parent  # backend/
SITE_DIR = BASE_DIR.parent                          # корень статичного сайта


def _load_env_file(path):
    if not path.exists():
        return
    for raw in path.read_text(encoding='utf-8').splitlines():
        line = raw.strip()
        if not line or line.startswith('#') or '=' not in line:
            continue
        key, value = line.split('=', 1)
        os.environ.setdefault(key.strip(), value.strip().strip('"').strip("'"))


_load_env_file(BASE_DIR / '.env')


def env(name, default=''):
    return os.environ.get(name, default)


def env_bool(name, default=False):
    value = os.environ.get(name)
    if value is None or value == '':
        return default
    return value.strip().lower() in ('1', 'true', 'yes', 'on')


def env_int(name, default):
    value = os.environ.get(name)
    return int(value) if value else default


def env_list(name, default=''):
    return [item.strip() for item in env(name, default).split(',') if item.strip()]


# --- Основное -------------------------------------------------------------

DEBUG = env_bool('DJANGO_DEBUG', False)

SECRET_KEY = env('DJANGO_SECRET_KEY')
if not SECRET_KEY:
    if DEBUG:
        SECRET_KEY = 'dev-only-insecure-key'
    else:
        raise ImproperlyConfigured('Задайте DJANGO_SECRET_KEY в переменных окружения.')

# Vercel сам задаёт эти переменные; вне Vercel они пустые
ON_VERCEL = env_bool('VERCEL')
VERCEL_HOSTS = [
    host for host in (
        env('VERCEL_PROJECT_PRODUCTION_URL'), env('VERCEL_BRANCH_URL'), env('VERCEL_URL'),
    ) if host
] if ON_VERCEL else []

ALLOWED_HOSTS = env_list('DJANGO_ALLOWED_HOSTS', 'localhost,127.0.0.1') + VERCEL_HOSTS
CSRF_TRUSTED_ORIGINS = env_list('DJANGO_CSRF_TRUSTED_ORIGINS')

# Публичный адрес сайта: из него строится ссылка на заявку в админке
SITE_URL = env(
    'SITE_URL', f'https://{VERCEL_HOSTS[0]}' if VERCEL_HOSTS else 'http://localhost:8000',
).rstrip('/')

# Отдавать статичный сайт (HTML/CSS/JS из корня проекта) самим Django.
# Нужно до этапа 2, пока страницы не переведены на шаблоны.
SERVE_SITE = env_bool('SERVE_SITE', DEBUG)

INSTALLED_APPS = [
    'django.contrib.admin',
    'django.contrib.auth',
    'django.contrib.contenttypes',
    'django.contrib.sessions',
    'django.contrib.messages',
    'django.contrib.staticfiles',
    'leads',
]

MIDDLEWARE = [
    'django.middleware.security.SecurityMiddleware',
    'whitenoise.middleware.WhiteNoiseMiddleware',  # стили админки без nginx
    'django.contrib.sessions.middleware.SessionMiddleware',
    'django.middleware.common.CommonMiddleware',
    'django.middleware.csrf.CsrfViewMiddleware',
    'django.contrib.auth.middleware.AuthenticationMiddleware',
    'django.contrib.messages.middleware.MessageMiddleware',
    'django.middleware.clickjacking.XFrameOptionsMiddleware',
]

ROOT_URLCONF = 'config.urls'
WSGI_APPLICATION = 'config.wsgi.application'

TEMPLATES = [
    {
        'BACKEND': 'django.template.backends.django.DjangoTemplates',
        'DIRS': [],
        'APP_DIRS': True,
        'OPTIONS': {
            'context_processors': [
                'django.template.context_processors.request',
                'django.contrib.auth.context_processors.auth',
                'django.contrib.messages.context_processors.messages',
            ],
        },
    },
]

# --- База ------------------------------------------------------------------
# DATABASE_URL (Neon и другие облачные базы) или POSTGRES_DB — PostgreSQL,
# иначе SQLite-файл для разработки.


def database_from_url(url):
    parts = urlsplit(url)
    if parts.scheme not in ('postgres', 'postgresql'):
        raise ImproperlyConfigured('DATABASE_URL должен начинаться с postgres:// или postgresql://')
    return {
        'ENGINE': 'django.db.backends.postgresql',
        'NAME': unquote(parts.path.lstrip('/')),
        'USER': unquote(parts.username or ''),
        'PASSWORD': unquote(parts.password or ''),
        'HOST': parts.hostname or '',
        'PORT': str(parts.port or 5432),
        'OPTIONS': dict(parse_qsl(parts.query)),  # например sslmode=require
        # Облачные базы дают адрес через пул соединений (PgBouncer):
        # серверные курсоры с ним не работают, а держать соединение незачем
        'DISABLE_SERVER_SIDE_CURSORS': True,
        'CONN_MAX_AGE': 0,
    }


if env('DATABASE_URL'):
    DATABASES = {'default': database_from_url(env('DATABASE_URL'))}
elif env('POSTGRES_DB'):
    DATABASES = {
        'default': {
            'ENGINE': 'django.db.backends.postgresql',
            'NAME': env('POSTGRES_DB'),
            'USER': env('POSTGRES_USER'),
            'PASSWORD': env('POSTGRES_PASSWORD'),
            'HOST': env('POSTGRES_HOST', 'localhost'),
            'PORT': env('POSTGRES_PORT', '5432'),
            'CONN_MAX_AGE': 60,
        }
    }
elif ON_VERCEL:
    # Диск на Vercel только для чтения: SQLite там теряла бы заявки
    raise ImproperlyConfigured('Подключите к проекту PostgreSQL: нужна переменная DATABASE_URL.')
else:
    DATABASES = {
        'default': {
            'ENGINE': 'django.db.backends.sqlite3',
            'NAME': BASE_DIR / 'db.sqlite3',
        }
    }

DEFAULT_AUTO_FIELD = 'django.db.models.BigAutoField'

# Кэш хранит счётчики лимита заявок по IP. LocMem живёт внутри одного
# процесса: при нескольких воркерах gunicorn у каждого свой счётчик и лимит
# умножается на их число. В продакшене задайте REDIS_URL. DatabaseCache
# не подходит: его incr не атомарный.
REDIS_URL = env('REDIS_URL')
if REDIS_URL:
    CACHES = {
        'default': {
            'BACKEND': 'django.core.cache.backends.redis.RedisCache',
            'LOCATION': REDIS_URL,
            'KEY_PREFIX': 'vectra',
        }
    }
else:
    CACHES = {
        'default': {
            'BACKEND': 'django.core.cache.backends.locmem.LocMemCache',
        }
    }

# --- Пароли и вход в админку -----------------------------------------------

AUTH_PASSWORD_VALIDATORS = [
    {'NAME': 'django.contrib.auth.password_validation.UserAttributeSimilarityValidator'},
    {'NAME': 'django.contrib.auth.password_validation.MinimumLengthValidator', 'OPTIONS': {'min_length': 12}},
    {'NAME': 'django.contrib.auth.password_validation.CommonPasswordValidator'},
    {'NAME': 'django.contrib.auth.password_validation.NumericPasswordValidator'},
]

# --- Язык и время ----------------------------------------------------------

LANGUAGE_CODE = 'uk'
TIME_ZONE = 'Europe/Kyiv'
USE_I18N = True
USE_TZ = True

STATIC_URL = '/static/'
STATIC_ROOT = BASE_DIR / 'staticfiles'
# Отдавать статику прямо из пакетов, без шага collectstatic
WHITENOISE_USE_FINDERS = True

# --- Почта -----------------------------------------------------------------

EMAIL_BACKEND = env('EMAIL_BACKEND', 'django.core.mail.backends.console.EmailBackend')
EMAIL_HOST = env('EMAIL_HOST', 'localhost')
EMAIL_PORT = env_int('EMAIL_PORT', 587)
EMAIL_HOST_USER = env('EMAIL_HOST_USER')
EMAIL_HOST_PASSWORD = env('EMAIL_HOST_PASSWORD')
EMAIL_USE_TLS = env_bool('EMAIL_USE_TLS', True)
EMAIL_TIMEOUT = 15
DEFAULT_FROM_EMAIL = env('DEFAULT_FROM_EMAIL', 'noreply@localhost')

# --- Заявки ----------------------------------------------------------------

TELEGRAM_BOT_TOKEN = env('TELEGRAM_BOT_TOKEN')
TELEGRAM_CHAT_ID = env('TELEGRAM_CHAT_ID')
LEADS_EMAIL_TO = env_list('LEADS_EMAIL_TO')

LEADS_RATE_LIMIT = env_int('LEADS_RATE_LIMIT', 5)            # заявок с одного IP…
LEADS_RATE_WINDOW = env_int('LEADS_RATE_WINDOW', 600)        # …за столько секунд
LEADS_NOTIFY_MAX_ATTEMPTS = env_int('LEADS_NOTIFY_MAX_ATTEMPTS', 10)
# Отправлять уведомления в том же потоке, что и запрос (для тестов и Vercel:
# там процесс замирает сразу после ответа, и фоновый поток не успел бы)
LEADS_NOTIFY_SYNC = env_bool('LEADS_NOTIFY_SYNC', ON_VERCEL)

# Сколько прокси стоит перед Django (nginx, балансировщик PaaS). 0 — клиент
# подключается напрямую и X-Forwarded-For игнорируется.
NUM_PROXIES = env_int('NUM_PROXIES', 1 if ON_VERCEL else 0)

# --- Безопасность в продакшене ---------------------------------------------

if not DEBUG:
    SECURE_SSL_REDIRECT = env_bool('SECURE_SSL_REDIRECT', True)
    SESSION_COOKIE_SECURE = True
    CSRF_COOKIE_SECURE = True
    SECURE_HSTS_SECONDS = env_int('SECURE_HSTS_SECONDS', 60 * 60 * 24 * 30)
    SECURE_CONTENT_TYPE_NOSNIFF = True
    if NUM_PROXIES:
        SECURE_PROXY_SSL_HEADER = ('HTTP_X_FORWARDED_PROTO', 'https')

LOGGING = {
    'version': 1,
    'disable_existing_loggers': False,
    'handlers': {'console': {'class': 'logging.StreamHandler'}},
    'loggers': {
        'leads': {'handlers': ['console'], 'level': 'INFO'},
    },
}
