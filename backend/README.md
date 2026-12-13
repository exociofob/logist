# Бэкенд VECTRA LOGISTICS (Django)

Этап 1 из [docs/backend-plan.md](../docs/backend-plan.md): приём заявок с сайта, уведомления менеджерам и админка.

## Запуск локально

```powershell
cd backend
python -m venv .venv
.venv\Scripts\python.exe -m pip install -r requirements.txt
.venv\Scripts\python.exe manage.py migrate
.venv\Scripts\python.exe manage.py createsuperuser
.venv\Scripts\python.exe manage.py runserver 8000
```

- Сайт: http://localhost:8000/. Пока страницы статичные, их отдаёт сам Django (`SERVE_SITE`).
- Админка: http://localhost:8000/admin/
- Настройки берутся из `backend/.env` (образец: `.env.example`). В режиме разработки письма печатаются в консоль.
- Тесты: `.venv\Scripts\python.exe manage.py test leads`

## Что где

| Файл | Что внутри |
|---|---|
| `leads/models.py` | Модель `Lead` (поля из раздела 4 плана) и отметки о доставке уведомлений |
| `leads/api.py` | `POST /api/leads`: проверка Origin и JSON, поле-ловушка, лимит по IP, сохранение |
| `leads/validation.py` | Проверка полей для каждой формы (`express`, `calculator`, `contacts`) |
| `leads/pricing.py` | Расчёт калькулятора на сервере (копия `recalculate()`; на этапе 4 тарифы переедут в базу) |
| `leads/notify.py` | Сообщения в Telegram и на почту |
| `leads/admin.py` | Список заявок, фильтры, смена статуса и менеджера, повторная отправка уведомлений |
| `config/site_views.py` | Раздача HTML/CSS/JS сайта до этапа 2 |

## API

`POST /api/leads` с `Content-Type: application/json`.

| Ответ | Когда |
|---|---|
| `201 {ok: true, id, price_eur?}` | Заявка сохранена. Для калькулятора возвращается цена, посчитанная сервером |
| `400 {ok: false, error: "validation", fields: {поле: код}}` | Коды ошибок: `required`, `invalid`, `too_long`, `too_small`, `too_large` |
| `403` | Запрос пришёл с чужого сайта (заголовок `Origin`) |
| `415` / `413` | Запрос не в JSON или тело слишком большое |
| `429` | С одного IP больше `LEADS_RATE_LIMIT` заявок за `LEADS_RATE_WINDOW` секунд |

## Уведомления

Заявка сохраняется до отправки уведомлений, поэтому сбой Telegram или почты её не теряет. Сразу после сохранения уведомление уходит в фоновом потоке. Недоставленные отправляет повторно команда:

```powershell
.venv\Scripts\python.exe manage.py send_notifications
```

На сервере её нужно запускать по расписанию, например раз в 5 минут через cron или планировщик хостинга. Каждый канал повторяется отдельно, до `LEADS_NOTIFY_MAX_ATTEMPTS` попыток в течение 3 дней. Повторить отправку вручную можно действием в админке.

Поток, команда и админка могут взяться за одну заявку одновременно. Чтобы она не ушла дважды, отправитель сначала занимает её одним `UPDATE` (поле `notify_locked_until`, на 5 минут), а остальные её пропускают. Если процесс упал, через 5 минут заявку возьмёт следующий запуск команды. Каждый доставленный канал отмечается сразу, поэтому сбой почты не приводит к повторному сообщению в Telegram.

Чтобы подключить Telegram, создайте бота через @BotFather, добавьте его в чат менеджеров и укажите `TELEGRAM_BOT_TOKEN` и `TELEGRAM_CHAT_ID`.

## Перед запуском в продакшене

- `DJANGO_DEBUG=0`, длинный `DJANGO_SECRET_KEY`, `DJANGO_ALLOWED_HOSTS`, `DJANGO_CSRF_TRUSTED_ORIGINS`, `SITE_URL`, данные PostgreSQL.
- `NUM_PROXIES`: сколько прокси стоит перед Django. Без этого лимит по IP будет считать всех клиентов одним адресом прокси.
- `REDIS_URL`, если воркеров больше одного (gunicorn `-w 4`). Без него лимит заявок хранится в `LocMem` отдельно в каждом процессе и фактически умножается на число воркеров. `DatabaseCache` не подходит: он увеличивает счётчик не атомарно. Если Redis не задан, `manage.py check --deploy` предупредит (`leads.W001`).
- Двухфакторный вход в админку (раздел 8 плана) пока не сделан.
