# ClownCode — клиентская часть

[![CI](https://github.com/YTAlexVid/clowncode-frontend/actions/workflows/ci.yml/badge.svg)](https://github.com/YTAlexVid/clowncode-frontend/actions/workflows/ci.yml)

Клиентская часть ИС «ClownCode» — веб-платформы для практики алгоритмического программирования: каталог задач, редактор кода в браузере, отправка решений, профиль и групповой чат.

**Стек:** React 18.3, Vite 5.4, React Router 6, Axios, Monaco Editor — обоснование в [ADR-0001](https://github.com/YTAlexVid/clowncode-backend/blob/main/docs/adr/ADR-0001-technology-stack.md).

## Быстрый старт

Всю систему (клиент, сервер, база данных) поднимает Docker Compose из репозитория backend. Нужен только Docker. Репозитории клонируются рядом под именами `backend` и `frontend`:

```bash
mkdir clowncode && cd clowncode
git clone https://github.com/YTAlexVid/clowncode-backend.git backend
git clone https://github.com/YTAlexVid/clowncode-frontend.git frontend
cd backend/deploy
cp .env.example .env          # один раз; задайте DB_PASSWORD и SECRET_KEY
docker compose up --build
```

**Проверка:** откройте http://localhost:8080 — должна показаться форма входа ClownCode, в шапке после входа — индикатор «API online». Подробности и типичные проблемы — [`docs/deployment.md`](https://github.com/YTAlexVid/clowncode-backend/blob/main/docs/deployment.md) в репозитории backend.

### Запуск с Docker Compose

Разместите клоны `backend` и `frontend` в соседних папках под этими именами.
Из `backend/deploy` скопируйте `.env.example` в `.env`
(`cp .env.example .env` или `copy .env.example .env` в CMD) и задайте
`DB_PASSWORD` и `SECRET_KEY`.

```bash
docker compose up --build -d --wait
docker compose exec backend python scripts/seed_tasks.py
```

Откройте http://localhost:8080. Проверьте http://localhost:8080/api/health.
При смене `WEB_PORT` используйте новый порт. Клиент обращается к `/api` через Nginx.
Команда `docker compose down` останавливает стенд и сохраняет тома базы и аватаров.
Подробности находятся в [инструкции backend](https://github.com/YTAlexVid/clowncode-backend/blob/main/README.md).

## Структура репозитория

| Папка | Содержимое |
| --- | --- |
| `src/` | Исходный код: страницы, компоненты, работа с API (`src/api`) |
| `docs/` | Документация, относящаяся только к клиенту: сквозное тестирование |
| `.github/` | Шаблоны pull request и задачи, CI |
| `Dockerfile`, `nginx.conf` | Образ клиента: сборка Vite и раздача nginx с прокси `/api` на сервер |

Документация всего проекта (оглавление, ADR, C4, контракт API) — в [репозитории backend](https://github.com/YTAlexVid/clowncode-backend/blob/main/docs/README.md).

## Разработка

Запуск без Docker (dev-сервер Vite на http://localhost:3000):

```bash
npm install
cp .env.example .env
npm start
```

В `.env` выбирается режим работы:

| Настройка | Что происходит |
| --- | --- |
| `VITE_USE_MOCK=true` (по умолчанию) | Все данные из заглушек, backend не нужен. Демо-вход: `demo@clowncode.dev` / `password123` |
| `VITE_USE_MOCK=false` | Запросы идут на реальный backend по адресу `VITE_API_URL` (по умолчанию `http://localhost:8000`) |
| `VITE_MOCK_AUTH=false` + `VITE_MOCK_TASKS=true` | Вход через реальный backend, каталог и решения на заглушках |

Другие переменные: `VITE_API_TIMEOUT` — тайм-аут запросов, мс (по умолчанию 8000). В Docker-образе адрес API — относительный `/api`, поэтому клиент работает на любом хосте без настройки.

Сборка и проверка: `npm run build` (результат в `dist/`), `npm run preview`.

Клиент и сервер на разных компьютерах по VPN — [раздел 8 в deployment.md](https://github.com/YTAlexVid/clowncode-backend/blob/main/docs/deployment.md#8-клиент-и-сервер-на-разных-машинах-по-vpn).

## Документация

- [Правила работы с репозиторием](CONTRIBUTING.md)
- [Сквозное тестирование клиент — сервер](docs/e2e-testing.md), [тестирование чата](docs/e2e-chat.md)
- [Контракт API](https://github.com/YTAlexVid/clowncode-backend/blob/main/api/openapi.yaml) и [описание эндпоинтов](https://github.com/YTAlexVid/clowncode-backend/blob/main/docs/api-description.md)
- Прототипы экранов в Figma: [открыть](https://www.figma.com/design/ORNn7eyzK8AFbe0kfEngcc/Untitled?node-id=0-1&t=tCqUteqcWZIpRDB2-1)

## Команда

| Участник | Роль |
| --- | --- |
| Сахарчук Александр | Team lead, Scrum master |
| Большакова Анна | Разработчик |
| Константинова Елизавета | Разработчик |
| Абрамчик Артём | Разработчик |

Курсовой проект по дисциплине «Технологии программирования», БГУ, ФПМИ. Репозиторий сервера: https://github.com/YTAlexVid/clowncode-backend. Доска: https://clowncodeproject.atlassian.net.
