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

## Что защищено, а что нет

Ключи теперь недоступны. Но сам адрес прокси публичен (он есть в коде приложения), поэтому им может пользоваться кто угодно. Это ограничено лимитами: ≤ 20 AI-запросов и ≤ 3 отзыва за 10 минут с одного IP, фиксированные модель и размер ответа. Если потребуется жёстче — включите в панели Cloudflare правила Rate Limiting / Turnstile.
