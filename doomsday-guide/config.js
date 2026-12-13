/* Настройки приложения.
   PROXY_URL — адрес Cloudflare Worker (см. worker/README.md). Пока пусто, AI-помощник и отправка отзывов
   работают как раньше (ключи из exe). Когда адрес указан — запросы идут через прокси, а ключи
   Groq и Telegram живут только на стороне Worker и в exe/веб-версию не попадают. */
const PROXY_URL='';
function proxyOn(){return typeof PROXY_URL==='string'&&/^https:\/\//.test(PROXY_URL);}
function proxyPost(path,body){
  return fetch(PROXY_URL.replace(/\/$/,'')+path,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});
}
