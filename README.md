# Чат-бот поддержки боксёрского клуба

Итоговый проект. Веб-приложение, где пользователь пишет в чат, а бот отвечает про абонементы, расписание и тренировки клуба «Железный хук».

Бэкенд: Python, FastAPI, SQLAlchemy, Alembic, JWT. Фронтенд: HTML, CSS, JavaScript. База: SQLite.

## Запуск

1. Установить зависимости (в папке `backend`):

```
python -m venv venv
venv\Scripts\activate
pip install -r requirements.txt
```

2. Создать базу через миграции:

```
alembic upgrade head
```

3. Запустить сервер:

```
uvicorn app.main:app --reload
```

Документация API (Swagger): http://localhost:8000/docs

4. Запустить фронтенд (в папке `frontend`, в новом терминале):

```
python -m http.server 5500
```

Открыть в браузере http://localhost:5500, зарегистрироваться и писать боту.

## Основные запросы

- `POST /auth/register` - регистрация
- `POST /auth/login` - вход, возвращает токен
- `POST /chat/session` - создать диалог
- `POST /chat/message` - отправить сообщение, получить ответ бота
- `GET /chat/history/{session_id}` - история диалога

Пример запроса к боту (токен берётся из ответа `/auth/login`):

```
curl -X POST http://localhost:8000/chat/message -H "Authorization: Bearer ТОКЕН" -H "Content-Type: application/json" -d '{"session_id": 1, "text": "Сколько стоит абонемент?"}'
```

## Тесты

В папке `backend`:

```
pytest
```
