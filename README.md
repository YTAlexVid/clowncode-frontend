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

Базовый URL: `http://localhost:8000`

Основные эндпоинты:
- `POST /auth/register` — регистрация
- `POST /auth/login` — вход, возвращает JWT-токен
- `GET /tasks/` — список задач
- `POST /submissions/` — отправить решение

## Запуск

```bash
npm install
npm start
```

## Ссылки

- Репозиторий frontend: https://github.com/YTAlexVid/clowncode-frontend
- Репозиторий backend: https://github.com/YTAlexVid/clowncode-backend
- Jira: https://clowncodeproject.atlassian.net
