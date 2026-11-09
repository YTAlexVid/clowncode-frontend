# Правила работы с репозиторием frontend

Общие правила команды (карточки на доске, ветки, коммиты, pull request, ревью, релизы, определение готовности) одинаковы для обоих репозиториев и описаны в [CONTRIBUTING.md репозитория backend](https://github.com/YTAlexVid/clowncode-backend/blob/main/CONTRIBUTING.md). Здесь — только то, что относится к клиенту.

## Где что лежит

- Проектная документация (требования, ADR, C4, база данных, развёртывание, контракт API) хранится в репозитории backend: [оглавление](https://github.com/YTAlexVid/clowncode-backend/blob/main/docs/README.md).
- В этом репозитории — документация, относящаяся только к клиенту: [`docs/e2e-testing.md`](docs/e2e-testing.md) и [`docs/e2e-chat.md`](docs/e2e-chat.md) (сквозное тестирование).
- Контракт API — [`api/openapi.yaml`](https://github.com/YTAlexVid/clowncode-backend/blob/main/api/openapi.yaml) в репозитории backend. Если клиенту нужно изменение API, оно согласуется и вносится в backend первым.

## Ветки и коммиты

Формат тот же, что в backend: ветка `<тип>/<метка>-<номер>-<описание>` (типы `feature`, `fix`, `docs`, `chore`; метки `FE`, `UI`, `tests`, `env`, `doc`, `org`), коммит `<метка>-<номер>: описание на английском`. Слияние только merge commit через pull request.

## Проверки перед pull request

```bash
npm ci
npm run build      # сборка должна проходить без ошибок
```

CI запускает ту же сборку (`.github/workflows/ci.yml`) и собирает образ клиента. Линтера и автотестов в репозитории пока нет: поведение проверяется вручную по [`docs/e2e-testing.md`](docs/e2e-testing.md).

## Pull request

Шаблон — [`.github/PULL_REQUEST_TEMPLATE.md`](.github/PULL_REQUEST_TEMPLATE.md), шаблон задачи — [`.github/ISSUE_TEMPLATE/task.md`](.github/ISSUE_TEMPLATE/task.md). Нужно одобрение хотя бы одного участника команды.
