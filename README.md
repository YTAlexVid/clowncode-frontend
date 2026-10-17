# ClownCode — Frontend

Фронтенд веб-платформы для практики алгоритмического программирования **ClownCode** — русскоязычного аналога LeetCode.

## Описание проекта

ClownCode позволяет пользователям решать алгоритмические задачи прямо в браузере. Фронтенд реализует интерфейс с каталогом задач, встроенным редактором кода и личным профилем пользователя.

## Стек технологий

| Технология | Версия | Назначение |
|---|---|---|
| React | 18 | UI-фреймворк |
| Monaco Editor | latest | Редактор кода |
| React Router | 6 | Маршрутизация |
| Axios | latest | HTTP-запросы к API |
| Figma | — | Дизайн и прототипы |

## Прототипы страниц

Дизайн всех экранов в Figma (3 экрана × 3 устройства):

🔗 **[Открыть прототипы в Figma](https://www.figma.com/design/ORNn7eyzK8AFbe0kfEngcc/Untitled?node-id=0-1&t=tCqUteqcWZIpRDB2-1)**

| Экран | Mobile 375×812 | Tablet 768×1024 | Desktop 1440×900 |
|---|---|---|---|
| Авторизация | ✅ | ✅ | ✅ |
| Каталог задач | ✅ | ✅ | ✅ |
| Страница задачи | ✅ | ✅ | ✅ |

## Структура страниц

### Экран 1 — Авторизация / Регистрация
- Логотип по центру
- Поля Email и Пароль
- Кнопка «Войти»
- Ссылка «Нет аккаунта? Зарегистрироваться»

### Экран 2 — Каталог задач
- Шапка с логотипом и кнопкой профиля
- Фильтры по сложности: Easy / Medium / Hard
- Список задач с пагинацией

### Экран 3 — Страница задачи
- Левая панель: условие задачи, примеры, ограничения
- Правая панель: Monaco Editor (Python / JS / Java / C++)
- Кнопка «Отправить», блок результата

## Описание API сервера

Документация по взаимодействию с backend API:

🔗 **[API Description](https://github.com/YTAlexVid/clowncode-backend/blob/main/docs/API_DESCRIPTION.md)**

Базовый URL задается переменной `VITE_API_URL` (по умолчанию `http://localhost:8000`).

Основные эндпоинты:
- `POST /auth/register` — регистрация
- `POST /auth/login` — вход, возвращает JWT-токен
- `GET /tasks/` — список задач
- `POST /submissions/` — отправить решение

## Запуск

```bash
npm install
cp .env.example .env
npm start        # http://localhost:3000
```

### Режимы работы клиента

Режим выбирается в `.env`:

| Настройка | Что происходит |
|---|---|
| `VITE_USE_MOCK=true` (по умолчанию) | Все данные из заглушек, backend не нужен. Демо-вход: `demo@clowncode.dev` / `password123`. |
| `VITE_USE_MOCK=false` | Все запросы идут на реальный backend (`VITE_API_URL`). |
| `VITE_MOCK_AUTH=false` + `VITE_MOCK_TASKS=true` | Вход и профиль через реальный backend (JWT), каталог задач и отправка решений на заглушках. Нужен, пока на backend `/tasks` и `/submissions` возвращают 501. |

Что реализовано при работе с backend:
- вход через `POST /auth/login`, JWT хранится в `localStorage` (или в `sessionStorage`, если снят флажок «Remember me») и отправляется в заголовке `Authorization: Bearer <token>`;
- при ответе 401 на защищенный запрос токен удаляется, пользователь возвращается на экран входа с сообщением о завершении сессии;
- страницы `/tasks` и `/tasks/:id` доступны только с токеном;
- шапка показывает данные пользователя из `GET /auth/me` и индикатор доступности сервера (API online / API offline);
- сетевые ошибки и таймауты (`VITE_API_TIMEOUT`, по умолчанию 8 с) показываются понятным сообщением, список задач и страница задачи предлагают повторить загрузку.

### Клиент и сервер на разных машинах

Пошаговая инструкция (VPN Tailscale, запуск сервера с `--host 0.0.0.0`, настройка `VITE_API_URL`, CORS, брандмауэр, проверка и список скриншотов для отчета): [docs/NETWORK.md](docs/NETWORK.md).

Кратко:

```bash
# машина A (сервер)
uvicorn main:app --host 0.0.0.0 --port 8000
# машина B (клиент), в .env: VITE_USE_MOCK=false, VITE_MOCK_TASKS=true, VITE_API_URL=http://<VPN-адрес A>:8000
npm start
```

## Ссылки

- Репозиторий frontend: https://github.com/YTAlexVid/clowncode-frontend
- Репозиторий backend: https://github.com/YTAlexVid/clowncode-backend
- Jira: https://clowncodeproject.atlassian.net
