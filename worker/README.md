# Прокси для AI-помощника и отзывов (Cloudflare Worker)

Зачем: ключи Groq и Telegram из exe достаются за пару минут. Через прокси они хранятся только у вас, в секретах Worker.

## Установка (≈ 15 минут)

1. Зарегистрируйтесь на cloudflare.com (бесплатно), поставьте Node.js.
2. В папке `worker/`:
   ```
   npx wrangler login
   npx wrangler kv namespace create RL        # впишите выданный id в wrangler.toml (раскомментируйте блок)
   npx wrangler secret put GROQ_KEY           # ваш ключ Groq
   npx wrangler secret put TG_TOKEN           # токен бота Telegram
   npx wrangler secret put TG_CHAT            # chat_id, куда слать отзывы
   npx wrangler deploy
   ```
3. Wrangler выдаст адрес вида `https://doomsday-guide-proxy.<ваш-логин>.workers.dev`. Впишите его в
   `doomsday-guide/config.js`: `const PROXY_URL='https://…workers.dev';`
4. Соберите и выпустите новую версию. После этого:
   - **выпустите новые ключи**: старые Groq и Telegram-токен уже могли утечь из прежних exe — отзовите их и создайте новые, только их кладите в секреты Worker;
   - удалите `ai_config.txt` и `tg_config.txt` из сборки.

## Лимиты и защита

### Rate limit (ограничение частоты)

| Эндпоинт | Лимит | Окно |
|----------|-------|------|
| `POST /ai` | 20 запросов | 10 минут |
| `POST /feedback` | 3 запроса | 10 минут |

Два режима работы:

- **С KV (RL)** — рекомендуется для production. Счётчики хранятся в Cloudflare KV, переживают перезапуски Worker.
- **In-memory fallback** — если KV не привязан, используется слабый лимит в памяти Worker. Счётчики сбрасываются при перезапуске isolate, но всё равно ограничивают злоупотребления.

### Политика Origin (CORS)

- **Origin `null` запрещён** — это `file://` (открытый локальный HTML-файл) и sandboxed iframe. Такие запросы получат `403`.
- **Origin без заголовка** (curl, Postman, сервер-to-server) — разрешён, но лимиты применяются всегда.
- Разрешены: `localhost` / `127.0.0.1` (любой порт) и адреса из `ALLOWED_ORIGINS` в `wrangler.toml`.

### Как проверить 429

```bash
# Превысьте лимит — после 20 AI-запросов за 10 минут с одного IP:
for i in $(seq 1 25); do
  curl -X POST https://ваш-worker.workers.dev/ai \
    -H "Content-Type: application/json" \
    -d '{"messages":[{"role":"user","content":"test"}]}'
done
# Последние ответы будут с HTTP 429 и телом:
# {"error":{"message":"Слишком много запросов, подождите несколько минут."}}
```

## Что защищено, а что нет

Ключи теперь недоступны. Но сам адрес прокси публичен (он есть в коде приложения), поэтому им может пользоваться кто угодно. Это ограничено лимитами: ≤ 20 AI-запросов и ≤ 3 отзыва за 10 минут с одного IP, фиксированные модель и размер ответа. Если потребуется жёстче — включите в панели Cloudflare правила Rate Limiting / Turnstile.
