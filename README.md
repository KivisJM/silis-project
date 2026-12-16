# Силис — full-stack starter

Стек: HTML/CSS/JavaScript + FastAPI + PostgreSQL + DeepSeek API.

## 1. Подготовка (Windows PowerShell)

Откройте терминал в корневой папке проекта:

```powershell
py -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install -r requirements.txt
Copy-Item .env.example .env
```

Если PowerShell запрещает активацию окружения, можно запускать Python так: `.\.venv\Scripts\python.exe -m pip install -r requirements.txt`.

## 2. Запуск PostgreSQL

Убедитесь, что Docker Desktop запущен, затем:

```powershell
docker compose up -d
```

## 3. Запуск приложения

```powershell
python -m uvicorn backend.main:app --reload
```

Откройте:
- Сайт: http://127.0.0.1:8000
- Swagger / API: http://127.0.0.1:8000/docs
- Проверка backend и БД: http://127.0.0.1:8000/api/health

## 4. Подключение DeepSeek

Добавьте свой API-ключ в `.env`:

```env
DEEPSEEK_API_KEY=ваш_ключ
```

Перезапустите Uvicorn. Сам ключ хранится только на backend. Не отправляйте его в чат и не добавляйте `.env` в Git.

## 5. Реализованные API

| Метод | Путь | Назначение |
|---|---|---|
| GET | `/api/health` | Проверка backend и PostgreSQL |
| GET/POST | `/api/researches` | Список и создание исследований |
| GET/PATCH/DELETE | `/api/researches/{id}` | Просмотр, изменение, удаление исследования |
| GET/POST | `/api/sources` | Список и добавление источников |
| PATCH/DELETE | `/api/sources/{id}` | Проверка/изменение и удаление источника |
| POST | `/api/ai/chat` | Запрос к ИИ-наставнику по этапу исследования |

## Текущее состояние

Это первый backend-этап: база данных, API CRUD и серверный шлюз к DeepSeek подготовлены. Существующий интерфейс пока сохраняет часть демоданных в `localStorage`; следующим этапом подключаем его формы и списки к `/api/researches` и `/api/sources`, а чат — к `/api/ai/chat`. Для разработки используйте только тестовые данные, не добавляйте личные данные школьников.
