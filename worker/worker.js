/* Cloudflare Worker: прокси для AI-помощника (Groq) и отзывов (Telegram).
   Ключи хранятся как секреты Worker и не попадают ни в exe, ни в веб-версию.

   Эндпоинты:
     POST /ai        {messages:[{role,content}...]}  → ответ Groq (формат OpenAI chat.completions)
     POST /feedback  {text}                           → {ok:true}

   Защита (клиентский код публичен, поэтому прокси ограничивает, а не «прячет эндпоинт»):
     • модель, max_tokens и температура задаются здесь, клиент их менять не может;
     • лимиты на размер запроса;
     • ограничение частоты по IP: через KV (RL), если он привязан, иначе in-memory fallback;
     • CORS только для разрешённых источников (ALLOWED_ORIGINS) и локального сервера приложения.
     • Origin 'null' (file:// и sandboxed iframe) запрещён. */

const LIMITS = { ai: [20, 600], feedback: [3, 600] }; // [запросов, окно в секундах]
const MAX_MESSAGES = 20, MAX_CHARS = 24000, MAX_FEEDBACK = 3500;

// In-memory fallback для rate limit, когда KV (env.RL) не привязан.
// Хранится в Map на уровне модуля — живёт пока не перезапустится isolate Worker.
// Слабее KV: счётчики сбрасываются при перезапуске, но всё равно ограничивают злоупотребления.
const memStore = new Map(); // key `${kind}:${ip}` → { count, resetAt }

function memRateLimited(ip, kind) {
  const [max, win] = LIMITS[kind];
  const now = Date.now();
  const key = `${kind}:${ip}`;
  let rec = memStore.get(key);
  // Очистка старых записей
  if (!rec || now >= rec.resetAt) {
    rec = { count: 0, resetAt: now + win * 1000 };
    memStore.set(key, rec);
  }
  // Периодическая очистка старых записей (раз в ~100 вызовов)
  if (memStore.size > 1000) {
    for (const [k, v] of memStore) {
      if (now >= v.resetAt) memStore.delete(k);
    }
  }
  rec.count++;
  return rec.count > max;
}

function allowOrigin(origin, env) {
  if (!origin) return ''; // нет заголовка (curl, постман) — разрешаем, лимиты применяются всегда
  if (origin === 'null') return ''; // file:// и sandboxed iframe — запрещаем
  if (/^https?:\/\/(127\.0\.0\.1|localhost)(:\d+)?$/.test(origin)) return origin; // локальный сервер приложения
  const list = (env.ALLOWED_ORIGINS || '').split(',').map(s => s.trim()).filter(Boolean);
  return list.includes(origin) ? origin : '';
}

function cors(origin) {
  return {
    'Access-Control-Allow-Origin': origin || 'null',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Access-Control-Max-Age': '86400',
    'Vary': 'Origin',
  };
}

function json(obj, status, origin) {
  return new Response(JSON.stringify(obj), { status, headers: { 'Content-Type': 'application/json', ...cors(origin) } });
}

async function rateLimited(env, ip, kind) {
  if (!env.RL) return memRateLimited(ip, kind); // in-memory fallback, если KV не привязан
  const [max, win] = LIMITS[kind];
  const key = `${kind}:${ip}:${Math.floor(Date.now() / 1000 / win)}`;
  const n = parseInt((await env.RL.get(key)) || '0', 10) + 1;
  if (n > max) return true;
  await env.RL.put(key, String(n), { expirationTtl: win * 2 });
  return false;
}

export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    const rawOrigin = req.headers.get('Origin') || '';
    const origin = allowOrigin(rawOrigin, env);
    if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors(origin) });
    if (req.method !== 'POST') return json({ error: 'method' }, 405, origin);
    // Запрещаем, если Origin указан, но не прошёл проверку (в т.ч. 'null')
    if (rawOrigin && !origin) return json({ error: 'origin not allowed' }, 403, origin);

    const ip = req.headers.get('CF-Connecting-IP') || 'unknown';
    let body;
    try {
      const raw = await req.text();
      if (raw.length > 100000) return json({ error: 'too large' }, 413, origin);
      body = JSON.parse(raw);
    } catch (e) {
      return json({ error: 'bad json' }, 400, origin);
    }

    if (url.pathname === '/ai') {
      if (await rateLimited(env, ip, 'ai')) return json({ error: { message: 'Слишком много запросов, подождите несколько минут.' } }, 429, origin);
      const msgs = Array.isArray(body.messages) ? body.messages : [];
      if (!msgs.length || msgs.length > MAX_MESSAGES) return json({ error: { message: 'bad messages' } }, 400, origin);
      let total = 0;
      const clean = [];
      for (const m of msgs) {
        if (!m || !['system', 'user', 'assistant'].includes(m.role) || typeof m.content !== 'string') return json({ error: { message: 'bad message' } }, 400, origin);
        total += m.content.length;
        clean.push({ role: m.role, content: m.content });
      }
      if (total > MAX_CHARS) return json({ error: { message: 'Слишком длинный запрос.' } }, 413, origin);
      const r = await fetch('https://api.groq.com/openai/v1/chat/completions', {
        method: 'POST',
        headers: { Authorization: 'Bearer ' + env.GROQ_KEY, 'Content-Type': 'application/json' },
        body: JSON.stringify({ model: env.AI_MODEL || 'openai/gpt-oss-120b', messages: clean, max_tokens: 1500, temperature: 0.5 }),
      });
      return new Response(await r.text(), { status: r.status, headers: { 'Content-Type': 'application/json', ...cors(origin) } });
    }

    if (url.pathname === '/feedback') {
      if (await rateLimited(env, ip, 'feedback')) return json({ ok: false, error: 'rate' }, 429, origin);
      const text = typeof body.text === 'string' ? body.text.trim().slice(0, MAX_FEEDBACK) : '';
      if (text.length < 3) return json({ ok: false, error: 'empty' }, 400, origin);
      const r = await fetch(`https://api.telegram.org/bot${env.TG_TOKEN}/sendMessage`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ chat_id: env.TG_CHAT, text }),
      });
      const j = await r.json().catch(() => ({}));
      return json({ ok: !!(r.ok && j.ok) }, r.ok && j.ok ? 200 : 502, origin);
    }

    return json({ error: 'not found' }, 404, origin);
  },
};
