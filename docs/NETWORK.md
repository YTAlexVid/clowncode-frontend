# Запуск клиента и сервера на разных машинах

Frontend (React, порт 3000) и backend (FastAPI, порт 8000) запускаются на двух физически разных компьютерах и общаются по сети. Чтобы компьютеры видели друг друга независимо от Wi-Fi и NAT, используем VPN-сеть **Tailscale** (подойдут и Radmin VPN, Hamachi, ngrok, Cloudflared: схема одна и та же, меняется только адрес сервера).

```
Машина A (сервер)                          Машина B (клиент)
uvicorn  0.0.0.0:8000   <--- VPN-сеть --->  vite  :3000  (браузер открывает страницу)
PostgreSQL / SQLite                          запросы идут на http://<VPN-адрес A>:8000
```

## 1. Общая VPN-сеть (обе машины)

1. Установить Tailscale: https://tailscale.com/download.
2. Войти в один и тот же аккаунт (или пригласить второго участника: Admin console → Users → Invite, либо Share node).
3. Убедиться, что обе машины в статусе Connected, и узнать VPN-адрес сервера (вида `100.x.y.z`):
   ```bash
   tailscale ip -4          # на машине A
   tailscale status         # список машин и адресов
   ```
4. Проверить связь с машины B: `ping 100.x.y.z`.

## 2. Сервер (машина A)

```bash
cd clowncode-backend
uv venv --python 3.12 && uv pip install -r requirements.txt
cp .env.example .env     # DATABASE_URL, SECRET_KEY; для быстрой проверки: DATABASE_URL=sqlite:///./clowncode.db
# при необходимости ограничить источники: CORS_ORIGINS=http://100.x.y.w:3000  (адрес машины B)
uvicorn main:app --host 0.0.0.0 --port 8000
```

- `--host 0.0.0.0` обязателен: по умолчанию uvicorn слушает только `127.0.0.1`, и с другой машины сервер недоступен.
- Брандмауэр: разрешить входящие на порт 8000. Windows: `New-NetFirewallRule -DisplayName "ClownCode API" -Direction Inbound -Protocol TCP -LocalPort 8000 -Action Allow` (PowerShell от администратора). macOS: при первом запросе нажать «Разрешить».
- Создать пользователя для входа: Swagger `http://100.x.y.z:8000/docs` → `POST /auth/register` или `python cli.py create --username alex --email alex@example.com --password secret123`.
- Проверка с машины B: `curl http://100.x.y.z:8000/` должен вернуть `{"message":"ClownCode API is running"}`. В браузере доступна документация `http://100.x.y.z:8000/docs`.

## 3. Клиент (машина B)

```bash
cd clowncode-frontend
npm install
cp .env.example .env
```

В `.env`:

```
VITE_USE_MOCK=false
VITE_API_URL=http://100.x.y.z:8000      # VPN-адрес машины A
```

Каталог и решения берутся с backend. Перед первым запуском на машине A один раз загрузите задачи: `python scripts/seed_tasks.py`.

```bash
npm start      # откроется http://localhost:3000
```

После изменения `.env` dev-сервер нужно перезапустить.

## 4. Как убедиться, что это работает по сети

1. В шапке страницы индикатор **API online** (зеленый) показывает, что клиент достучался до сервера. Если сервер недоступен, индикатор красный **API offline**.
2. Войти под созданным пользователем. В шапке аватар с первыми буквами username, при наведении виден email: данные пришли с сервера по JWT (`GET /auth/me`).
3. Открыть каталог, выбрать задачу, отправить решение: в логах машины A появятся `GET /tasks/ -> 200`, `GET /tasks/1 -> 200`, `POST /submissions/ -> 201`.
4. На машине A в консоли uvicorn и в `log/log.txt` видны запросы с машины B: `POST /auth/login -> 200`, `GET /auth/me -> 200`. В логах адрес клиента указывается в записях uvicorn.
5. Неверный пароль → сообщение «Incorrect email or password» (ответ 401 сервера). Остановить сервер → сообщение «Cannot reach the server at …».

## 5. Какие скриншоты приложить к отчету

- Машина A: терминал с uvicorn (`Uvicorn running on http://0.0.0.0:8000`) и `tailscale status`/`tailscale ip`.
- Машина B: страница входа и каталог с индикатором **API online**, терминал с `npm start`, `curl http://100.x.y.z:8000/` с ответом.
- Машина B: страница задачи с результатом проверки (Accepted / Wrong Answer).
- Фрагмент `log/log.txt` на машине A с запросами клиента.
- Время договоренности о работе сервера (когда машина A включена и доступна) зафиксировать в чате команды.

## Если не работает

| Симптом | Причина и решение |
|---|---|
| `Cannot reach the server` в клиенте | Сервер не запущен или запущен без `--host 0.0.0.0`; брандмауэр блокирует порт 8000; неверный `VITE_API_URL`; машины не в одной VPN-сети (`ping`). После правки `.env` перезапустите `npm start`. |
| В консоли браузера ошибка CORS | Адрес клиента не входит в `CORS_ORIGINS` на сервере. По умолчанию разрешены все источники (`*`). |
| `API online`, но вход не проходит | Пользователь не создан на сервере или неверный пароль (минимум 8 символов в форме). |
| Страница клиента не открывается с третьего устройства | dev-сервер слушает все интерфейсы (`host: true`), нужно разрешить порт 3000 в брандмауэре. |
| Вместо Tailscale используется ngrok | На машине A: `ngrok http 8000`, адрес вида `https://xxxx.ngrok-free.app` указать в `VITE_API_URL`. |
