# Auth Service — сервис аутентификации и управления пользователями

## Назначение

Отвечает за:

- регистрацию пользователей (клиентов и администраторов),
- авторизацию по email + пароль,
- выдачу JWT-токена,
- предоставление информации о текущем пользователе (`/me`).

Используется как отдельный микросервис в архитектуре каршеринга.

## Технологии

- Python 3.12
- FastAPI
- SQLAlchemy 2.x
- PostgreSQL
- JWT (python-jose)
- Docker

## Как запустить

### В составе общего проекта

В корне монорепозитория:

```bash
docker-compose up --build auth_service db
```

После запуска:

- БД: `localhost:5432` (user: `postgres`, password: `postgres`, db: `carsharing`)
- Auth service: `http://localhost:8001`

### Отдельно (без docker-compose)

1. Установить зависимости:

```bash
cd backend/auth_service
pip install -r requirements.txt
```

2. Установить переменные окружения (опционально, значения по умолчанию):

```bash
export DATABASE_URL="postgresql://postgres:postgres@localhost:5432/carsharing"
export JWT_SECRET_KEY="supersecretdevkey"
export JWT_ALGORITHM="HS256"
export JWT_ACCESS_TOKEN_EXPIRE_MINUTES="60"
```

3. Запустить:

```bash
uvicorn app.main:app --reload --port 8001
```

## Миграции

Для учебных целей таблицы создаются автоматически при старте сервиса.

## Основные сущности

Таблица `users`:

- `id` — первичный ключ
- `email` — почта, уникальная
- `full_name` — ФИО
- `hashed_password` — хэш пароля
- `is_admin` — флаг администратора
- `created_at` — дата регистрации

## Эндпоинты

Базовый URL: `http://localhost:8001/api/auth`

### `POST /register`

Регистрация нового пользователя.

### `POST /login`

Авторизация, возвращает JWT-токен.

### `GET /me`

Возвращает данные текущего пользователя.

### `GET /health`

Проверка живости сервиса.
