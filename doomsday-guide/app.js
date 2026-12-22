/* Doomsday: Последние выжившие — справочник. Данные из гайдов и клиентских вики, дек. 2026. */
'use strict';

/* ================= ДАННЫЕ ================= */
const MIGHT={1:1,2:2,3:3,4:5,5:9,6:15};
const CAP={inf:[8,10,12,13,14,16],rid:[6,8,9,10,11,13],rng:[7,9,10,11,12,14],veh:[18,21,23,25,27,32]};
const MARCH={1:[2600,1,1000],2:[2800,1,2000],3:[3000,1,3500],4:[3200,1,5000],5:[3400,2,7500],6:[3600,2,10500],7:[3800,2,14000],8:[4000,2,17500],9:[4500,2,22000],10:[5000,3,27000],11:[5500,3,32000],12:[6000,3,37000],13:[6500,3,42000],14:[7000,3,48000],15:[7500,4,54000],16:[8000,4,60000],17:[8000,4,67000],18:[8000,4,74000],19:[8000,4,82000],20:[8000,5,90000],21:[8000,5,100000],22:[8000,5,110000],23:[8000,5,120000],24:[8000,5,130000],25:[8000,5,150000]};
/* Штаб: [еда=дерево, сталь, время в секундах] */
const HQCOST={1:[1500,0,2],2:[3000,0,2],3:[7000,0,240],4:[13000,0,480],5:[26000,5300,1800],6:[39000,15500,5400],7:[56000,23100,16200],8:[81000,34500,39600],9:[121000,51200,64800],10:[194000,55100,86400],11:[290000,119700,129600],12:[436000,179300,172800],13:[674000,269000,216000],14:[1028000,401000,259200],15:[1587000,606300,345600],16:[2413000,905400,432000],17:[3723000,1376000,518400],18:[5658000,2064000,604800],19:[8387000,3120000,734400],20:[12551000,3942000,864000],21:[18789000,7212000,1080000],22:[27909000,10838000,1771200],23:[42738000,16745000,2764800],24:[63788000,25164000,4060800],25:[101250000,39910000,10108800]};

/* Герои: n — имя по-русски, en — оригинал, b — ветка, tier — тир, rar — редкость */
const HEROES=HERO_DATA;


const PAIRS=[
 {l:'Феликс',a:'Чейзи',b:'Райдеры',t:'S',w:'Поле / сбор (атака)',why:'Феликс накапливает до +18% урона в затяжном бою, Чейзи танкует, пока стаки не зарядятся. Мета-рейдеры.',
  pl:['Чейзи танкует, пока Феликс набирает стаки урона — к 3-й секунде урон максимален','Оба райдеры: все баффы идут в один отряд','Один из сильнейших наборов в текущей мете'],
  mi:['Слабое начало боя: до стаков урона пачка хрупкая','Плохо против мгновенного взрыва (Белла + Елена) — убивают до раскачки']},
 {l:'Джулия',a:'Бард',b:'Стрелки',t:'S',w:'Сбор (атака) против пехоты',why:'Безмолвие Джулии (3 сек) отключает вражеские скиллы ярости, урон Барда по площади выкашивает строй. Без Барда — Джулия + Луи.',
  pl:['Безмолвие отключает скиллы врага — их активы не выходят','Урон по площади выкашивает строй до ответки','Оба стрелки — баффы стакаются'],
  mi:['Хрупкие: нужен первый залп, иначе разваливаются','Зависят от ярости — без неё урон резко падает']},
 {l:'Виктор',a:'Джейкоб',b:'Смешанная',t:'S',w:'Гарнизон на ночь',why:'Виктор танкует скилловый урон («Контроль урона»), Джейкоб наносит урон из-за щита. Кросс-ветка: гарнизонные баффы у каждого на свой отряд. Стандарт гарнизона.',
  pl:['Виктор режет получаемый скилловый урон — главный бич гарнизона','Джейкоб наносит урон из-за щита — стенка сама бьётся','Виктор баффает свой отряд и гарнизон, Джейкоб — стрелков; в обороне работают оба'],
  mi:['Только гарнизон/оборона: в поле урона мало','Кросс-ветка: часть точечных баффов простаивает','Против Беллы (пробитие щитов) стена трещит']},
 {l:'Миямото',a:'Эдди',b:'Пехота',t:'S',w:'Сбор (атака) / поле',why:'Урон по площади + ответный урон, силён против толпы.',
  pl:['Урон по площади + ответный урон — наказывает толпу и атакующих','Оба пехота — баффы не простаивают','Сильны в затяжных сборах'],
  mi:['Нет щитов и лечения — живучесть только из талантов','Слабо против дальнобойного контроля']},
 {l:'Стелла',a:'Сакура',b:'Пехота',t:'S',w:'Сбор (атака), пехота',why:'Топовый пехотный сбор текущей версии.',
  pl:['Топ-пехотный сбор версии','Стелла баффит и лечит, Сакура держит удар','Хорошо и в поле, и в гарнизоне'],
  mi:['Дорого: обоим нужны высокие звёзды','Без пробуждения проседает']},
 {l:'Чейзи',a:'Рубина',b:'Райдеры',t:'S',w:'Сбор (атака)',why:'Танк + взрывной урон по площади.',
  pl:['Чейзи танкует, взрыв Рубины бьёт по площади','Оба райдеры: баффы в один отряд','Мощный нук в ралли'],
  mi:['Обе хотят быть лидером — второй приходится баффить в помощниках','Дорогое пробуждение обеих']},
 {l:'Рубина',a:'Джанет Лайт',b:'Райдеры',t:'S',w:'Сбор (атака)',why:'Джанет даёт +21% скорости марша.',dl:1,
  pl:['+21% скорости марша — догоняет и уходит от преследования'],mi:['Мало контроля — чисто полевая связка']},
 {l:'Феликс',a:'Джанет Лайт',b:'Райдеры',t:'S',w:'Поле',why:'',dl:1,
  pl:['Скорость марша + стаки урона — классика райдерского поля'],mi:['Нет живучести: на затяжных сборах не хватает лечения']},
 {l:'Рик Лайт',a:'Чейзи',b:'Райдеры',t:'S',w:'Гарнизон',why:'',dl:1,
  pl:['Урон Чейзи + стойкость Рика в гарнизоне'],mi:['Переходная связка до мета-гарнизона']},
 {l:'Джанет Лайт',a:'Рик Лайт',b:'Райдеры',t:'S',w:'Поле и гарнизон',why:'',dl:1,
  pl:['Скорость + живучесть: универсальные райдеры'],mi:['Ни одного мощного актива — берут темпом']},
 {l:'Белла',a:'Елена',b:'Райдеры',t:'A',w:'Контр-сбор',why:'«Мгновенный» взрыв: наказывает врага, отзывающего войска до раскачки Феликса.',
  pl:['Мгновенный взрыв — убивает пачки с медленной раскачкой (Феликс)','Пробивает щиты Райгоро/Бойда'],
  mi:['Один залп: не убили — проигрывают затяжку','Хрупкие против танковых пачек с лечением']},
 {l:'Стелла',a:'Адут',b:'Пехота',t:'A',w:'Поле',why:'Поддержка с баффами + пехотный боец с максимальным уром.',
  pl:['Баффы поддержки усиливают чистый урон Адута','Оба пехота'],
  mi:['Обоим нужна прокачка — дорого на раннем этапе']},
 {l:'Райгоро',a:'Ривен',b:'Пехота',t:'A',w:'Гарнизон-стена',why:'Щиты + защита. Пробивается Беллой (пробитие щитов).',
  pl:['Щиты + защита — классическая стена гарнизона','Оба пехота'],
  mi:['Медленный набор урона — легко «скипнуть»','Пробивается Беллой (пробитие щитов)']},
 {l:'Чейзи',a:'Виктор',b:'Райдеры',t:'A',w:'Гарнизон против стрелков',why:'Наказывает мету Джулия/Бард на сервере.',
  pl:['Наказывает стрелковые пачки (Джулия/Бард)','Танк + урон'],
  mi:['Виктор баффит стрелков — в райдерском марше часть баффов простаивает']},
 {l:'Бойд',a:'Ривен',b:'Пехота',t:'A',w:'Оборона 1 на 1',why:'Топ-оборона: щиты + усиление щитов.',
  pl:['Щиты + усиление щитов — топ обороны 1 на 1','Оба пехота'],
  mi:['Мало урона — держат, но не убивают']},
 {l:'Бойд',a:'Сакура',b:'Пехота',t:'A',w:'Оборона от сбор (атака)',why:'Топ против множественных сборов.',
  pl:['Держит множественные сборы — топ анти-рейд','Живучесть на максимуме'],
  mi:['Пассивная пара — не для нападения']},
 {l:'Бойд',a:'Итан',b:'Смешанная',t:'A',w:'Контроль толпы',why:'Кросс-ветка: Бойд (пехота) держит удар, Итан (стрелки) добывает. По клиенту Итан — стрелковый отряд.',
  pl:['Бойд держит удар, Итан добывает — классика «танк + урон»','Контроль толпы'],
  mi:['Кросс-ветка: баффы Итана на стрелков работают лишь частично в пехотном марше']},
 {l:'Тандер',a:'Виктор',b:'Пехота',t:'A',w:'Гарнизон',why:'Переходный вариант для слабых серверов.',
  pl:['Двойная живучесть в гарнизоне','Дешевле мета-связок'],
  mi:['Переходный вариант — на высоких серверах проигрывает Виктору+Джейкобу']},
 {l:'Тандер',a:'Луи',b:'Смешанная',t:'A',w:'Гарнизон',why:'Лечение + урон по площади + восстановление ярости в гарнизоне. Кросс-ветка: Тандер (пехота) + Луи (стрелки, баффает стрелков в гарнизоне).',
  pl:['Луи даёт доп. ярость — активы Тандера выходят чаще','Лечение + урон по площади'],
  mi:['Кросс-ветка: баффы Луи на стрелков простаивают в пехотном марше']},
 {l:'Тандер',a:'Том',b:'Пехота',t:'A',w:'Гарнизон',why:'Двойное лечение.',
  pl:['Двойное лечение — «вечный» гарнизон','Оба пехота'],
  mi:['Мало урона — затягивают бой, но не побеждают']},
 {l:'Тандер',a:'Эдди',b:'Пехота',t:'A',w:'Гарнизон',why:'Ответный урон.',
  pl:['Ответный урон наказывает атакующих','Оба пехота'],
  mi:['Нет щитов — против скиллового урона тяжело']},
 {l:'Кэтрин',a:'Синтия',b:'Райдеры',t:'A',w:'Ранний этап',why:'Взаимное усиление скиллов сестёр Каламити.',
  pl:['Сёстры усиливают скиллы друг друга','Оба райдеры','Сильнейшая пара раннего этапа'],
  mi:['К позднему этапу проседают против тира S']},
 {l:'Александр Соколов',a:'Крис',b:'Смешанная',t:'B',w:'Сбор ресурсов',why:'Два сборщика с бонусами к скорости и грузу — стандарт ресурсного марша.',
  pl:['Бонусы к скорости сбора и грузоподъёмности у обоих'],mi:['Только сбор ресурсов: в бой эту пару не ставить']},
 {l:'Джереми',a:'Максин',b:'Смешанная',t:'B',w:'Сбор ресурсов',why:'Скорость сбора + дополнительный урожай — для длинных рейсов на ночные сборы.',dl:1,
  pl:['Дополнительный урожай ускоряет развитие базы'],mi:['Слабые в бою — держите их дома']},
 {l:'Ся',a:'Крис',b:'Смешанная',t:'B',w:'Сбор ресурсов',why:'Классика для фарма еды и дерева. Талант «Дополнительный урожай» обязателен обоим.',dl:1,
  pl:['Максимум ресурсов за рейс'],mi:['Бесполезны без талантов на сбор']},
];



const CODES=[
 {c:'2026THANKSGIVING',u:'до 14.12.2026',e:'2026-12-14',s:'праздничный код ко Дню благодарения'},
 {c:'DLSWORLDRECORD',u:'до 31.12.2026',e:'2026-12-31',s:'пакет ускорений и ресурсов'},
 {c:'DLSDUNE3',u:'активен',s:'коллаборация Dune: Part Three — скины и ивенты (событие идёт до 17.02.2027)'},
 {c:'FIELDOFPASSION',u:'активен (декабрь 2026)',s:'ресурсы (BlueStacks, 1 декабря)'},
 {c:'THX2ALL2026WCS',u:'активен, без даты конца',s:'чемпионатный код; часть наград — только участникам WCS'},
 {c:'dlszombie',u:'активен',s:'регистр важен — только в нижнем регистре'},
 {c:'DLS001',u:'активен',s:'только для НОВЫХ аккаунтов — старым выдаёт ошибку'},
 {c:'IGG20TH',u:'истёк 06.07.2026',x:1},
 {c:'DLSGITS',u:'истёк 31.05.2026 (коллаб Ghost in the Shell)',x:1},
 {c:'DLSFAIRYTAIL',u:'истёк 31.07.2026 (коллаб FAIRY TAIL)',x:1},
 {c:'DISCORD',u:'истёк',x:1},
 {c:'ISLANDRAID',u:'истёк',x:1},
 {c:'HPY1YRGIFT',u:'истёк',x:1},
 {c:'DLSKOF97',u:'истёк',x:1},
 {c:'DLSPUMPKIN23',u:'истёк',x:1},
 {c:'DLSZOMBIE',u:'истёк (старый вариант, актуален dlszombie)',x:1},
 {c:'DLSODS',u:'истёк',x:1},
 {c:'MOBILIZATION2026',u:'истёк',x:1},
 {c:'SPRINGFEST2026',u:'истёк',x:1},
 {c:'DLSAOT2026',u:'истёк',x:1},
 {c:'DAWNPACT2026',u:'истёк',x:1},
 {c:'DLSXMAS2025',u:'истёк',x:1},
 {c:'DLSTIKTOK1M',u:'истёк',x:1},
 {c:'WINTERAURORA2025',u:'истёк',x:1},
 {c:'BONFIREFEAST2025',u:'истёк',x:1},
 {c:'SPOOKYPARK2025',u:'истёк',x:1},
 {c:'MAPLERADIANCE2025',u:'истёк',x:1},
 {c:'DLSCOOL2025',u:'истёк',x:1},
 {c:'DLSGVK2025',u:'истёк',x:1},
 {c:'DLSCREAMPARTY',u:'истёк',x:1},
 {c:'COUNTDOWN1',u:'истёк',x:1},
 {c:'COUNTDOWN2',u:'истёк',x:1},
 {c:'RAINBOWTECH',u:'истёк',x:1},
 {c:'CYBERHUNTER',u:'истёк',x:1},
 {c:'DATAFLOW2025',u:'истёк',x:1},
 {c:'CODESTART',u:'истёк',x:1},
 {c:'DLSMEOWJOURNEY',u:'истёк',x:1},
 {c:'DLSALICE2025',u:'истёк',x:1},
 {c:'DLSCAPY25',u:'истёк',x:1},
 {c:'DLSXPACIFICRIM2025',u:'истёк',x:1},
 {c:'GRAFFITI2025',u:'истёк',x:1},

 {c:'HIDLS2025',u:'истёк',x:1},
 {c:'BIOBEAST2024',u:'истёк',x:1},
 {c:'WARMSUNDAY2024',u:'истёк',x:1},
 {c:'ICYSHELTER',u:'истёк',x:1},
 {c:'BIOCOMING',u:'истёк',x:1},
 {c:'GIFTDAY1226',u:'истёк',x:1},
 {c:'DLSJINGLE25',u:'истёк',x:1},
 {c:'PEACEFUL24DLS',u:'истёк',x:1},
 {c:'2025LOVEDAD',u:'истёк',x:1},
 {c:'2025LOVEMOM',u:'истёк',x:1},
 {c:'HNBSSIGALLKOR',u:'истёк',x:1}
];
if(window.__REMOTE_CODES&&window.__REMOTE_CODES.length)CODES.splice(0,CODES.length,...window.__REMOTE_CODES);

/* ================= УТИЛИТЫ ================= */
const $=id=>document.getElementById(id);
function fmt(n){return Math.round(n).toLocaleString('ru-RU');}
function fmtT(sec){
  const d=Math.floor(sec/86400),h=Math.floor(sec%86400/3600),m=Math.round(sec%3600/60);
  return (d?d+' д ':'')+(h?h+' ч ':'')+(m?m+' мин':'')||'0 мин';
}
function tierBadge(t){const cls={S:'t-S','S-':'t-Sm',A:'t-A',B:'t-B',C:'t-C',D:'t-D',F:'t-F',NEW:'t-N','—':'t-X'}[t]||'t-C';
  return '<span class="tier '+cls+'">'+(t==='NEW'?'NEW':t)+'</span>';}

/* ================= НАВИГАЦИЯ ================= */
function navMarkActive(btn, opts){
  opts=opts||{};
  document.querySelectorAll('nav button[data-t]').forEach(x=>x.classList.remove('on'));
  document.querySelectorAll('section.tab').forEach(x=>x.classList.remove('on'));
  document.querySelectorAll('nav button[data-t="'+btn.dataset.t+'"]').forEach(x=>x.classList.add('on'));
  $('tab-'+btn.dataset.t).classList.add('on');
  document.body.classList.remove('nav-open');
  const tt=$('topTitle');if(tt){const lb=document.querySelector('#sidenav button[data-t="'+btn.dataset.t+'"]');tt.textContent=lb?lb.textContent.trim():'';}
  document.querySelectorAll('nav .tg').forEach(g=>{
    g.classList.remove('has-on');
    if(g.querySelector('button[data-t].on'))g.classList.add('has-on');
  });
  if(!opts.silent){
    const hash='#'+btn.dataset.t;
    if(location.hash!==hash){try{history.pushState({tab:btn.dataset.t},'',hash);}catch(e){location.hash=btn.dataset.t;}}
    try{localStorage.setItem('dls_last_tab_v1',btn.dataset.t);}catch(e){}
  }
}
document.querySelectorAll('nav button[data-t]').forEach(b=>b.addEventListener('click',()=>{
  navMarkActive(b);
  document.querySelectorAll('nav .tg.open').forEach(x=>x.classList.remove('open'));
  window.scrollTo(0,0);
}));

/* Сворачиваемые группы меню и восстановление последнего раздела. */
document.querySelectorAll('#sidenav .ngroup-toggle').forEach(toggle=>toggle.addEventListener('click',e=>{
  e.preventDefault();
  const group=toggle.closest('.ngroup');
  const collapsed=group.classList.toggle('collapsed');
  toggle.setAttribute('aria-expanded',String(!collapsed));
  // Focus management: move focus to first focusable element in the group
  const firstFocusable=group.querySelector('button, [href], input, select');
  if(firstFocusable)firstFocusable.focus();
}));
function validTab(t){return !!(t&&document.getElementById('tab-'+t)&&document.querySelector('#sidenav button[data-t="'+t+'"]'));}
function restoreTab(){
  const fromHash=location.hash.replace(/^#/,'');
  let t=validTab(fromHash)?fromHash:'';
  if(!t){try{const last=localStorage.getItem('dls_last_tab_v1');if(validTab(last))t=last;}catch(e){}}
  if(t){const btn=document.querySelector('#sidenav button[data-t="'+t+'"]');if(btn)navMarkActive(btn,{silent:true});}
}
window.addEventListener('popstate',restoreTab);
window.addEventListener('hashchange',restoreTab);
restoreTab();
document.querySelectorAll('nav .tg-btn').forEach(b=>b.addEventListener('click',e=>{
  e.stopPropagation();
  const g=b.parentElement;
  document.querySelectorAll('nav .tg.open').forEach(x=>{if(x!==g)x.classList.remove('open');});
  g.classList.toggle('open');
}));
/* Мобильное меню: кнопка «Меню» в нижней панели и ☰ в верхней */
['menuBtn','menuBtn2'].forEach(id=>{const b=$(id);if(b)b.addEventListener('click',e=>{e.stopPropagation();document.body.classList.toggle('nav-open');});});
if($('navShade'))$('navShade').addEventListener('click',()=>document.body.classList.remove('nav-open'));
document.addEventListener('keydown',e=>{if(e.key==='Escape')document.body.classList.remove('nav-open');});
document.addEventListener('click',e=>{
  if(!e.target.closest('nav .tg'))document.querySelectorAll('nav .tg.open').forEach(x=>x.classList.remove('open'));
  const homeFav=e.target.closest('[data-hero-home]');
  if(homeFav){openHero(+homeFav.dataset.heroHome);}
});

/* ================= ГЕРОИ ================= */
let fb='Все', fr='', fk='';
/* Поиск по задаче: какой эффект нужен от героя. Ищем по тексту скиллов, роли и заметке */
const KEYFX=[
 ['Снимает защиту',/снижа\w+ защит|снима\w+ с врага защиту|снижение защиты/],
 ['Безмолвие',/безмолви/],
 ['Лечение',/леч[иеа]|исцел|восстанавлива/],
 ['Щит',/щит/],
 ['Снижает урон',/снижени\w+ (получаемого )?урона|снижает получаемый урон/],
 ['Урон по площади',/по площади|круговой|веерн|aoe/],
 ['Контратаки',/контратак/],
 ['Скорость марша',/скорост\w+ марша/],
 ['Ярость',/ярост/]];
function heroHay(h){return ((h.role||'')+' '+(h.note||'')+' '+(h.sk||[]).map(s=>s[0]+' '+s[1]).join(' ')).toLowerCase();}
function heroSnippet(h,q){
  const hay=(h.sk||[]).map(s=>s[0]+': '+s[1]);
  const m=hay.find(x=>x.toLowerCase().includes(q));
  if(!m)return '';
  const k=m.toLowerCase().indexOf(q),a=Math.max(0,k-40),b=Math.min(m.length,k+q.length+60);
  return (a>0?'…':'')+m.slice(a,b)+(b<m.length?'…':'');
}
const FAVKEY='dls_favs_v2';
let favs=[];try{favs=JSON.parse(localStorage.getItem(FAVKEY)||'[]')}catch(e){favs=[]}
function saveFavs(){try{localStorage.setItem(FAVKEY,JSON.stringify(favs))}catch(e){}}
const MODE_RU={f:'поле',r:'сбор',g:'гарнизон'};
/* Тир героя в выбранном режиме: tm[mode], иначе общий. Второе значение — взят ли общий тир вместо режимного */
function heroTier(h,mode){if(mode&&h.tm&&h.tm[mode])return [h.tm[mode],false];return [h.tier,!!mode];}
function renderHeroes(){
  const q=($('hq').value||'').toLowerCase();
  const ft=$('htier').value;
  const md=$('hmode')?$('hmode').value:'';
  const favOnly=$('favOnly')&&$('favOnly').checked;
  const ord={'—':0.5,NEW:-1,S:0,'S-':1,A:2,B:3,C:4,D:5,F:6};
  const rows=HEROES.filter(h=>(fb==='Все'||h.b===fb)&&(!ft||heroTier(h,md)[0]===ft)&&
    (!fr||((h.role||'')+' '+(h.rt||[]).join(' ')).toLowerCase().includes(fr))&&
    (!favOnly||favs.includes(h.id))&&(!fk||KEYFX[+fk][1].test(heroHay(h)))&&
    (!q||h.n.toLowerCase().includes(q)||(h.en||'').toLowerCase().includes(q)||(h.ep||'').toLowerCase().includes(q)||(q.length>=3&&heroHay(h).includes(q))))
    .sort((a,b)=>((ord[heroTier(a,md)[0]]??9)-(ord[heroTier(b,md)[0]]??9))||((md&&!(a.tm&&a.tm[md]))-(md&&!(b.tm&&b.tm[md])))||a.b.localeCompare(b.b,'ru')||a.n.localeCompare(b.n,'ru'));
  const cnt=$('heroCount');if(cnt)cnt.textContent='Показано: '+rows.length+' из '+HEROES.length;
  const list=$('heroList');
  if(!rows.length){list.innerHTML='<p class="mut">Ничего не найдено.</p>';return;}
  list.innerHTML=rows.map(h=>{const ht=heroTier(h,md);return '<div class="hero hclick" data-id="'+h.id+'"><div class="top">'+tierBadge(ht[0])+(ht[1]?'<span class="mut sm" title="Для этого режима отдельной оценки нет — показан общий тир">общий</span>':'')+
    '<span class="nm">'+h.n+'</span><span class="br '+h.b+'">'+h.b+(h.bs==='c'?' ≈':'')+'</span>'+
    (h.rar?'<span class="mut sm">'+h.rar+'</span>':'')+
    '<button class="fav'+(favs.includes(h.id)?' on':'')+'" data-fav="'+h.id+'" title="В избранное">'+(favs.includes(h.id)?'★':'☆')+'</button></div>'+
    (h.en?'<div class="meta">В игре: '+h.en+(h.ep&&h.ep!=='—'?' · «'+h.ep+'»':'')+'</div>':'')+
    (h.role?'<div class="meta">Роль: '+h.role+'</div>':'')+
    (h.note?'<div class="note">'+h.note+'</div>':'')+
    (h.ord?'<div class="meta">Порядок прокачки скиллов: '+h.ord+'</div>':'')+
    (!h.ord&&h.pr?'<div class="meta">Порядок прокачки скиллов: '+h.pr+' <span class="mut sm">(авто — оценка по описаниям)</span></div>':'')+
    (q&&q.length>=3&&!h.n.toLowerCase().includes(q)&&!(h.en||'').toLowerCase().includes(q)&&heroSnippet(h,q)?'<div class="meta sm">Найдено в скилле: <i>'+heroSnippet(h,q)+'</i></div>':(h.sk&&h.sk.length?'<div class="meta sm">'+h.sk.length+' скилла и оценки по режимам — в карточке</div>':''))+'</div>';}).join('');
}
$('hq').oninput=renderHeroes;
(function(){const row=$('kfRow');if(!row)return;
  row.insertAdjacentHTML('beforeend','<button class="kf on" data-k="">Любое</button>'+KEYFX.map((k,i)=>'<button class="kf" data-k="'+i+'">'+k[0]+'</button>').join(''));
  row.addEventListener('click',e=>{const b=e.target.closest('.kf');if(!b)return;
    row.querySelectorAll('.kf').forEach(x=>x.classList.remove('on'));b.classList.add('on');fk=b.dataset.k;renderHeroes();});})();
$('htier').onchange=renderHeroes;
if($('hmode'))$('hmode').onchange=renderHeroes;
if($('favOnly'))$('favOnly').onchange=renderHeroes;
renderHeroes(); /* первый показ списка: раньше он оставался пустым, пока не тронешь фильтр */
document.querySelectorAll('.fb').forEach(b=>b.onclick=()=>{
  document.querySelectorAll('.fb').forEach(x=>x.classList.remove('on'));
  b.classList.add('on'); fb=b.dataset.b; renderHeroes();
});
document.querySelectorAll('.rf').forEach(b=>b.onclick=()=>{
  document.querySelectorAll('.rf').forEach(x=>x.classList.remove('on'));
  b.classList.add('on'); fr=b.dataset.r; renderHeroes();
});
$('heroList').addEventListener('click',e=>{
  const fv=e.target.closest('[data-fav]');
  if(fv){const id=+fv.dataset.fav;const i=favs.indexOf(id);if(i>=0)favs.splice(i,1);else favs.push(id);saveFavs();renderHeroes();return;}
  const card=e.target.closest('.hclick');
  if(card)openHero(+card.dataset.id);
});

/* ---- Карточка героя (модальное окно) ---- */
const SRC_RU={pg:'Pocketgamer, 01.12.2026',ac:'AllClash, ≈ август 2026',lh:'LDShop, июнь 2026'};
function heroModesHtml(h){
  const cells=['f','r','g'].map(m=>{const v=h.tm&&h.tm[m];
    return '<div class="mode'+(v?'':' mode-gen')+'"><span>'+MODE_RU[m]+'</span>'+tierBadge(v||h.tier)+(v?'':'<small>общий</small>')+'</div>';}).join('');
  const src=h.src?Object.keys(h.src).map(k=>'<span class="chip">'+(SRC_RU[k]||k)+': <b>'+h.src[k]+'</b></span>').join(''):'';
  return '<div class="modes">'+cells+'</div>'+(src?'<div class="chips"><span class="mut sm">Оценки источников:</span> '+src+'</div>':'')+'<p class="sm mut" style="margin:4px 0 0">Буквы — тир: S топ · A сильно · B хорошо · C нишево · D/F слабо · S- почти S. Полная расшифровка — в FAQ.</p>';
}
function openHero(id){
  const h=HEROES.find(x=>x.id===id);if(!h)return;
  const pr=h.ord||h.pr||'';
  const sk=(h.sk||[]).map((s,i)=>{const p=pr.split('-').indexOf(String(i+1))+1;
    return '<div class="sk"><b>'+(i+1)+'. '+((h.sr&&h.sr[i])?h.sr[i]+' <span class="mut sm">('+s[0]+')</span>':s[0])+'</b>'+(p>0&&pr?' <span class="chip">качать '+p+'-м</span>':'')+'<p class="sm">'+s[1]+'</p></div>';}).join('');
  const rt=(h.rt||[]).map(r=>'<span class="chip">'+r+'</span>').join('');
  /* Рекомендация зверя по стихии ветки: Стрелки→огонь, Райдеры→вода, Пехота→природа */
  const BEAST_BY_BRANCH={'Стрелки':'Кирин + Отати (🔥 огонь, крит)','Райдеры':'Pluto Jellyfish + Краб (💧 вода, комбо)','Пехота':'Конг + Носорог (🌿 природа, контратаки и щиты)'};
  const beast=BEAST_BY_BRANCH[h.b]||'';
  const squadBtn='<button class="fbchip cur" data-squad-hero="'+h.id+'">🧩 Собрать пачку с этим героем</button>';
  $('heroModalCard').innerHTML=
    '<button class="mclose" id="mclose">✕</button>'+
    '<div class="top">'+tierBadge(h.tier)+'<span class="nm">'+h.n+'</span><span class="br '+h.b+'">'+h.b+(h.bs==='c'?' ≈':'')+'</span></div>'+
    '<p class="mut sm">'+(h.en||'')+(h.ep&&h.ep!=='—'?' · «'+h.ep+'»':'')+(h.rar?' · '+h.rar:'')+(h.f&&h.f!=='—'?' · фракция: '+h.f:'')+'</p>'+
    (rt?'<div class="chips">'+rt+'</div>':'')+
    (h.note?'<div class="note">'+h.note+'</div>':'')+heroModesHtml(h)+
    (h.ord?'<div class="meta">Порядок прокачки скиллов: '+h.ord+'</div>':'')+
    (!h.ord&&h.pr?'<div class="meta">Порядок прокачки скиллов: '+h.pr+' <span class="mut sm">(авто — оценка по описаниям скиллов)</span></div>':'')+
    (sk?'<h3 class="skh">Скиллы</h3>'+sk:'<p class="mut sm">Данных о скиллах в клиентской базе нет.</p>')+
    '<p class="mut sm">Источник: клиентская база wiki.doomsday-platform.ru + тир-листы сообщества (декабрь 2026).'+(h.vf?' Сверено: '+h.vf.split('-').reverse().join('.')+'.':' Дата сверки не указана.')+'</p>'+
    (beast?'<div class="beast-note"><b>Зверь:</b> '+beast+'</div>':'')+
    (squadBtn?'<div class="squad-action">'+squadBtn+'</div>':'');
  $('heroModal').classList.add('on');
  document.body.style.overflow='hidden';
}
function closeHero(){$('heroModal').classList.remove('on');document.body.style.overflow='';}
$('heroModal').addEventListener('click',e=>{if(e.target.id==='heroModal')closeHero();});
document.addEventListener('keydown',e=>{if(e.key==='Escape')closeHero();});
$('heroModalCard').addEventListener('click',e=>{
  if(e.target.id==='mclose')closeHero();
  const sq=e.target.closest('[data-squad-hero]');
  if(sq){
    const id=+sq.dataset.squadHero;
    closeHero();goTab('squad');
    try{
      const sel=document.querySelector('#sqPicks select');
      if(sel){sel.value=String(id);sel.dispatchEvent(new Event('change'));}
    }catch(err){}
  }
});

/* ---- Конструктор связок ---- */
function goalMatch(w, goal){
  /* цель совпадает, если какой-то токен «Где» совпадает с ней или начинается с неё */
  const g=goal.toLowerCase();
  return w.toLowerCase().split(/[\/,]/).map(s=>s.trim()).some(t=>t===g||t.startsWith(g+' ')||t.startsWith(g+'('));
}
let pb='Все', phero='';
function renderPairBuilder(){
  const goal=($('pairGoal').value||'').toLowerCase();
  phero=($('pairHero')&&$('pairHero').value)||'';
  const rows=PAIRS.filter(p=>(pb==='Все'||p.b===pb)&&(!goal||goalMatch(p.w,goal))&&
    (!phero||p.l===phero||p.a===phero));
  const el=$('pairBuilder');
  if(!rows.length){el.innerHTML='<p class="mut">Под такие условия связок нет — смените ветку, героя или цель.</p>';return;}
  el.innerHTML=rows.map(p=>'<div class="hero"><div class="top"><span class="nm">'+p.l+' + '+p.a+'</span>'+
    '<span class="br '+p.b+'">'+p.b+'</span>'+tierBadge(p.t)+'<span class="mut sm">'+p.w+'</span></div>'+
    (p.why?'<div class="note">'+p.why+'</div>':'')+
    (p.pl?'<p class="sm" style="color:#3d9a50"><b>Плюсы:</b></p><ul class="sm" style="color:#3d9a50">'+p.pl.map(x=>'<li>'+x+'</li>').join('')+'</ul>':'')+
    (p.mi?'<p class="sm" style="color:#c0392b"><b>Минусы:</b></p><ul class="sm" style="color:#c0392b">'+p.mi.map(x=>'<li>'+x+'</li>').join('')+'</ul>':'')+
    '</div>').join('');
}
/* Локальные функции поиска героев (аналог hByN/hIs из features.js) */
function appHByN(n){return HEROES.find(function(x){return x.n===n;})||HEROES.find(function(x){return x.n.split(' ')[0]===n;});}
function appHIs(h,n){return !!h&&(h.n===n||h.n.split(' ')[0]===n);}
function renderPairTable(){
  const phero2=($('pairHero')&&$('pairHero').value)||'';
  const rows=PAIRS.filter(p=>!phero2||appHIs(appHByN(p.l),phero2)||appHIs(appHByN(p.a),phero2)||p.l===phero2||p.a===phero2);
  $('pairTable').innerHTML='<tr><th>Лидер</th><th>Помощник</th><th>Ветка</th><th>Тир</th><th>Где</th><th>Почему работает</th><th>Плюсы / минусы</th></tr>'+
    rows.map(p=>{
      const hl=appHByN(p.l), ha=appHByN(p.a);
      const nl=hl?hl.n:p.l, na=ha?ha.n:p.a;
      return '<tr><td><b>'+escHtml(nl)+'</b></td><td>'+escHtml(na)+(p.dl?' <span class="mut sm">(≈)</span>':'')+'</td><td><span class="br '+escHtml(p.b)+'">'+escHtml(p.b)+'</span></td><td class="sc">'+tierBadge(p.t)+'</td><td>'+escHtml(p.w)+'</td><td class="sm">'+escHtml(p.why||'')+'</td>'+
      '<td class="sm">'+(p.pl?'<b style="color:#3d9a50">+</b> '+p.pl.map(escHtml).join('; ')+'<br>':'')+(p.mi?'<b style="color:#c0392b">−</b> '+p.mi.map(escHtml).join('; '):'')+'</td></tr>';
    }).join('');
}
function fillPairHeroSelect(){
  const sel=$('pairHero');if(!sel)return;
  const names=new Set();PAIRS.forEach(p=>{names.add(p.l);names.add(p.a);});
  const ord={'NEW':-1,S:0,'S-':1,A:2,B:3,C:4,D:5,F:6,'—':7};
  const opts=[...names].sort((a,b)=>{
    const ha=appHByN(a)||{},hb=appHByN(b)||{};
    return ((ord[ha.tier]??9)-(ord[hb.tier]??9))||a.localeCompare(b,'ru');
  });
  sel.innerHTML='<option value="">Любой герой</option>'+opts.map(n=>'<option value="'+escHtml(n)+'">'+escHtml(n)+'</option>').join('');
}
document.querySelectorAll('.pfb').forEach(b=>b.onclick=()=>{
  document.querySelectorAll('.pfb').forEach(x=>x.classList.remove('on'));
  b.classList.add('on'); pb=b.dataset.pb; renderPairBuilder();
});
if($('pairGoal'))$('pairGoal').onchange=renderPairBuilder;
if($('pairHero'))$('pairHero').onchange=()=>{renderPairBuilder();renderPairTable();};
fillPairHeroSelect();
renderPairBuilder();
renderPairTable();

/* ---- Конструктор своей пачки: лидер + до 2 помощников ---- */
const TG_RU={garrison:'гарнизонные скиллы',rally:'сборы',gather:'сбор ресурсов',heal:'лечение',shield:'щиты',rage:'доп. ярость',silence:'безмолвие',speed:'скорость марша',aoe:'урон по площади',counter:'ответный урон',nuke:'мощный актив'};
function fillSquadSelects(){
  ['sqL','sqH1','sqH2'].forEach(id=>{
    const sel=$(id);if(!sel)return;
    const keep=sel.value;
    const ord={'NEW':-1,S:0,'S-':1,A:2,B:3,C:4,D:5,F:6,'—':7};
    const hs=[...HEROES].filter(h=>h.sk&&h.sk.length).sort((a,b)=>((ord[a.tier]??9)-(ord[b.tier]??9))||a.n.localeCompare(b.n,'ru'));
    const first='<option value="">'+({sqL:'— Лидер —',sqH1:'— Помощник 1 —',sqH2:'— Помощник 2 (не обязателен) —'})[id]+'</option>';
    sel.innerHTML=first+hs.map(h=>'<option value="'+h.id+'">'+h.n+' ('+h.b+', '+(h.tier==='—'?'без тира':h.tier)+')</option>').join('');
    if(keep)sel.value=keep;
  });
}
function analyzeSquad(){
  const out=$('sqOut');if(!out)return;
  const L=HEROES.find(h=>h.id==+($('sqL').value||0));
  const H1=HEROES.find(h=>h.id==+($('sqH1').value||0));
  const H2=HEROES.find(h=>h.id==+($('sqH2').value||0));
  const goal=$('sqGoal')?$('sqGoal').value:'Поле';
  if(!L){out.innerHTML='<p class="mut">Выберите лидера — от его ветки зависят войска марша и то, чьи баффы сработают.</p>';return;}
  const hs=[H1,H2].filter(Boolean);
  const plus=[],minus=[];
  const has=k=>hs.concat([L]).filter(h=>(h.tg||[]).includes(k));
  /* ветки */
  const same=hs.filter(h=>h.b===L.b), diff=hs.filter(h=>h.b!==L.b&&h.b!=='Смешанная');
  if(hs.length&&same.length===hs.length)plus.push('<b>'+L.b+':</b> вся пачка одной ветки — баффы помощников полностью работают на марш, войска помощников совместимы');
  else same.forEach(h=>plus.push('<b>'+h.n+':</b> баффает «'+h.b+'» — совпадает с веткой лидера, усиление не простаивает'));
  diff.forEach(h=>{
    const uni=(h.tg||[]).filter(t=>['rage','speed','heal','shield','silence'].includes(t)).map(t=>TG_RU[t]);
    if(uni.length)minus.push('<b>'+h.n+':</b> баффы на «'+h.b+'» в марше «'+L.b+'» простаивают, но работают: '+uni.join(', '));
    else minus.push('<b>'+h.n+':</b> баффы нацеленны на «'+h.b+'», а в марше войска «'+L.b+'» — усиление теряется');
  });
  /* ярость и актив */
  const rg=has('rage');
  if(rg.length>=2)plus.push('Двойная генерация ярости ('+rg.map(h=>h.n).join(', ')+') — активные скиллы выходят почти без паузы');
  else if(rg.length===1)plus.push('<b>'+rg[0].n+':</b> доп. ярость ускоряет актив скилла лидера');
  /* живучесть */
  const live=has('heal').concat(has('shield'));
  if(live.length)plus.push('Живучесть: '+[...new Set(live.map(h=>h.n))].join(', ')+' — '+(has('heal').length?'лечение ':'')+(has('shield').length?'щиты':''));
  else if(goal!=='Сбор')minus.push('Никто не лечит и не ставит щиты — на затяжных сборах пачка проседает');
  /* контроль и урон */
  if(has('silence').length)plus.push('Контроль: безмолвие отключает скиллы врага на несколько секунд');
  if(has('aoe').length>=2)plus.push('Урон по площади у двух героев — выкашивает строй');
  if(has('counter').length)plus.push('Ответный урон ('+has('counter').map(h=>h.n).join(', ')+') наказывает атакующих');
  if(goal==='Поле'&&!has('nuke').length&&!has('aoe').length)minus.push('Нет мощного актива или урона по площади — в поле может не хватить урона');
  /* цель */
  if(goal==='Гарнизон'){
    if(has('garrison').length<2)minus.push('Мало героев с гарнизонными скиллами — берите тех, у кого «в гарнизоне» в описании');
    if(!has('heal').length&&!has('shield').length)minus.push('В гарнизоне без лечения/щитов долго не простоять');
  }
  if(goal==='Сбор (атака)'){
    /* сбор = ралли-атака: марш альянса на чужую базу/точку */
    if(!has('nuke').length&&!has('aoe').length)minus.push('В ралли-атаке нужен мощный актив или урон по площади');
    if(!has('rally').length)minus.push('Ни у кого нет бонусов к ралли — герой типа Хэнка и таланты «Гарнизон/Оборона» усилят удар');
    else plus.push('Бонусы к ралли: '+has('rally').map(h=>h.n).join(', '));
    if(has('gather').length&&!has('nuke').length)minus.push('В боевое ралли попали сборщики ресурсов — они слабы в бою, меняйте состав');
  }
  if(goal==='Сбор ресурсов'){
    if(!has('gather').length&&!has('speed').length)minus.push('Нет героев на сбор ресурсов или скорость марша — рейсы медленнее');
    else plus.push('Скорость марша/сбор усилены — рейсы быстрее');
    if(has('nuke').length&&!has('gather').length)minus.push('Боевые герои в ресурсном марше — их место в поле или гарнизоне');
  }
  if(goal==='Гарнизон'&&!has('garrison').length&&!has('heal').length)minus.push('Состав не гарнизонный — для обороны подберите Виктора, Тандера, Бойда');
  /* дубли */
  if(hs.length===2&&H1.b===H2.b&&H1.b!==L.b&&H1.b!=='Смешанная')minus.push('Оба помощника ветки «'+H1.b+'» — двойная потеря целевых баффов');
  const score=plus.length-minus.length;
  const verdict=hs.length===0?'Пачка без помощников — только актив и статы лидера.':score>=2?'<b style="color:#3d9a50">Сильная пачка</b> — синергии больше, чем дыр.':score===1?'<b>Рабочий вариант</b> — но есть что подтянуть.':'<b style="color:#c0392b">Есть риски</b> — часть баффов или живучести теряется.';
  out.innerHTML='<div class="card"><div class="top"><span class="nm">'+L.n+'</span><span class="br '+L.b+'">'+L.b+'</span>'+
    (hs.map(h=>'<span class="br '+h.b+'">+ '+h.n+'</span>').join(''))+'</div>'+
    '<p>'+verdict+'</p>'+
    (plus.length?'<p class="sm" style="color:#3d9a50"><b>Плюсы пачки:</b></p><ul class="sm" style="color:#3d9a50">'+plus.map(x=>'<li>'+x+'</li>').join('')+'</ul>':'')+
    (minus.length?'<p class="sm" style="color:#c0392b"><b>Минусы пачки:</b></p><ul class="sm" style="color:#c0392b">'+minus.map(x=>'<li>'+x+'</li>').join('')+'</ul>':'')+
    '<p class="sm mut">Оценка автоматическая: по веткам, ролям и описаниям скиллов. Контр-пик противника не учитывается.</p></div>';
}
fillSquadSelects();
['sqL','sqH1','sqH2','sqGoal'].forEach(id=>{if($(id))$(id).onchange=analyzeSquad;});
analyzeSquad();
const COUNTER={'Пехота':'пехота сильна против райдеров','Райдеры':'райдеры сильны против стрелков','Стрелки':'стрелки сильны против пехоты','Смешанная':'кросс-ветка — гибкая защита от контр-пика'};

/* ---- Ежедневный чек-лист ---- */
const DAILY=['Ежедневные задания — 100 очков активности','Радиостанция: принять все передачи','Охота на зомби — списать всю выносливость','Марши на сбор ресурсов (все слоты)','Помощь союзникам (кнопка «Помощь»)','Пожертвования в технологии альянса','Разведка и секретные миссии','Арена: бесплатные попытки','Использовать ускорения стройки (не копить)','Босс альянса / зомби-босс (по расписанию)','Магазин: недельные фрагменты героев','Приключения: Z-вирус и Тропа памяти'];
const DKEY='dls_daily_v1';
let daily={done:[]};try{daily=JSON.parse(localStorage.getItem(DKEY)||'{"done":[]}')}catch(e){}
const today=new Date().toISOString().slice(0,10);
if(daily.day!==today){daily={day:today,done:[]};}
function saveDaily(){try{localStorage.setItem(DKEY,JSON.stringify(daily))}catch(e){}}
function renderDaily(){
  const el=$('dailyList');if(!el)return;
  const done=daily.done.length;
  el.innerHTML='<div class="bar" style="margin:6px 0"><div class="c-rng" style="width:'+Math.round(done/DAILY.length*100)+'%"></div></div>'+
    '<p class="sm mut">Выполнено '+done+' из '+DAILY.length+' (сброс в 0:00 по серверу)</p>'+
    DAILY.map((t,i)=>'<label class="dchk"><input type="checkbox" data-d="'+i+'"'+(daily.done.includes(i)?' checked':'')+'> '+t+'</label>').join('');
}
$('dailyList').addEventListener('change',e=>{
  const i=+e.target.dataset.d;if(isNaN(i))return;
  if(e.target.checked){if(!daily.done.includes(i))daily.done.push(i);}
  else daily.done=daily.done.filter(x=>x!==i);
  saveDaily();renderDaily();
});
if($('dailyReset'))$('dailyReset').onclick=()=>{daily={day:today,done:[]};saveDaily();renderDaily();};
renderDaily();

/* ---- Наверх ---- */
const toTop=$('toTop');
window.addEventListener('scroll',()=>{toTop.classList.toggle('on',window.scrollY>400)},{passive:true});
toTop.onclick=()=>window.scrollTo({top:0,behavior:'smooth'});

/* ================= СВЯЗКИ ================= */
/* таблица и карточки рендерятся выше: renderPairTable() / renderPairBuilder() */

/* ================= ТАЛАНТЫ ================= */

/* ================= ТАБЛИЦА МАРША ================= */
$('marchTable').innerHTML='<table><tr><th>Штаб</th><th>Войск в марше</th><th>Слотов марша</th><th>Гарнизон</th></tr>'+
 Object.entries(MARCH).map(([l,v])=>'<tr><td class="sc">'+l+'</td><td class="sc">'+fmt(v[0])+'</td><td class="sc">'+v[1]+'</td><td class="sc">'+fmt(v[2])+'</td></tr>').join('')+'</table>';

/* ================= КОДЫ ================= */
function daysLeft(iso){return Math.ceil((new Date(iso+'T23:59:59Z')-new Date())/864e5);}
function renderCodes(){
  const now=new Date().toISOString().slice(0,10);
  CODES.forEach(c=>{if(!c.x&&c.e&&c.e<now){c.x=1;c.u='истёк '+c.e.split('-').reverse().join('.');}});
  $('codeList').innerHTML='<h3>Активные (вводите как есть — регистр важен)</h3>'+
 CODES.filter(c=>!c.x).map(c=>{
   const cc=escHtml(c.c), cu=escHtml(c.u||''), cs=escHtml(c.s||'');
   return '<div class="card sm codecard"><button class="code" data-copy="'+cc+'" title="Скопировать">'+cc+'</button> '+cu+(c.e?' <span class="due'+(daysLeft(c.e)<=3?' soon':'')+'">осталось '+daysLeft(c.e)+' дн.</span>':'')+(cs?'<p class="sm mut" style="margin:4px 0 0">'+cs+'</p>':'')+'</div>';
 }).join('')+
 '<h3 style="margin-top:18px">Архив (истёкшие — не тратить время)</h3><p class="sm mut">Коды живут 1–3 недели и часто привязаны к ивентам и коллаборациям. История ниже — чтобы не вводить мёртвые коды из старых постов.</p>'+
 '<div class="grid g3">'+CODES.filter(c=>c.x).map(c=>'<div class="card sm" style="padding:8px 12px;opacity:.6"><span class="code">'+escHtml(c.c)+'</span> — '+escHtml(c.u||'')+'</div>').join('')+'</div>';
}
renderCodes();

$('codeList').addEventListener('click',e=>{const b=e.target.closest('[data-copy]');if(!b)return;
  const v=b.dataset.copy;(navigator.clipboard?navigator.clipboard.writeText(v):Promise.reject()).then(()=>{b.classList.add('copied');setTimeout(()=>b.classList.remove('copied'),1200);}).catch(()=>{});});
/* ================= КАЛЬК: МАРШ ================= */
const TYPES=[['inf','Пехота','c-inf'],['rid','Райдеры','c-rid'],['rng','Стрелки','c-rng'],['veh','Транспорт','c-veh']];
const CLS={inf:'c-inf',rid:'c-rid',rng:'c-rng',veh:'c-veh'};
(function initMarch(){
  const sel=$('m_hq');
  for(let i=1;i<=25;i++)sel.add(new Option('Штаб '+i,i));
  sel.value=15;
  $('m_rows').innerHTML=TYPES.map(t=>'<div class="frow"><label>'+t[1]+'</label><input type="number" id="m_'+t[0]+'" value="0" min="0"> <select id="mt_'+t[0]+'">'+[1,2,3,4,5,6].map(x=>'<option value="'+x+'">Т'+x+'</option>').join('')+'</select></div>').join('');
  document.querySelectorAll('#m_rows input,#m_rows select').forEach(e=>e.addEventListener('input',()=>{marchCalc();syncLoad();}));
  sel.onchange=()=>{marchCalc();syncLoad();};
})();
function marchCalc(){
  const hq=+$('m_hq').value,[size,slots,garr]=MARCH[hq];
  let tot=0,might=0,load=0;const parts=[];
  for(const[t]of TYPES){
    const cnt=+$('m_'+t).value||0,tier=+$('mt_'+t).value||1;
    if(cnt>0){tot+=cnt;might+=cnt*MIGHT[tier];load+=cnt*CAP[t][tier-1];}
  }
  for(const[t]of TYPES){
    const cnt=+$('m_'+t).value||0;
    if(cnt>0&&tot>0)parts.push('<div class="'+CLS[t]+'" style="width:'+Math.round(cnt/tot*100)+'%"></div>');
  }
  const over=tot>size?'<span style="color:var(--bad)">Превышение на '+fmt(tot-size)+' — игра не даст выйти в марш!</span>':'<span style="color:var(--ok)">Всё в порядке, ещё '+fmt(size-tot)+' свободно</span>';
  $('m_out').innerHTML=
   'Лимит штаба '+hq+': <b>'+fmt(size)+'</b> войск, слотов: <b>'+slots+'</b>, гарнизон: <b>'+fmt(garr)+'</b><br>'+
   'Введено: <b>'+fmt(tot)+'</b> — '+over+'<br>'+
   'Мощь отряда: <b>'+fmt(might)+'</b> · Груз для сбора: <b>'+fmt(load)+'</b>'+
   (tot?'<div class="bar">'+parts.join('')+'</div><div class="legend"><i class="c-inf"></i>пехота<i class="c-rid"></i>райдеры<i class="c-rng"></i>стрелки<i class="c-veh"></i>транспорт</div>':'');
}
function syncLoad(){
  const l=$('g_load');
  if(!l.dataset.manual){let load=0;
    for(const[t]of TYPES){const cnt=+$('m_'+t).value||0,tier=+$('mt_'+t).value||1;if(cnt)load+=cnt*CAP[t][tier-1];}
    l.value=Math.round(load);}
  gatherCalc();
}
marchCalc();

/* ================= КАЛЬК: СБОР ================= */
function gatherCalc(){
  const load=+$('g_load').value||0;
  const rate=(+$('g_rate').value||0)*($('g_boost').checked?1.5:1);
  const tile=+$('g_tile').value||0;
  const o=$('g_out');
  if(!load||!rate){o.innerHTML='Заполните поля — посчитаю время рейса. Груз подставится из калькулятора «Состав марша» выше.';return;}
  const amount=tile?Math.min(load,tile):load;
  const sec=amount/rate*3600;
  o.innerHTML='Домой привезёт: <b>'+fmt(amount)+'</b>'+(tile&&tile<load?' (тайл закончится, часть груза вернётся пустой)':'')+'<br>'+
   'Время сбора: <b>'+fmtT(sec)+'</b> (при скорости '+fmt(rate)+'/ч)';
}
['g_load','g_rate','g_tile'].forEach(id=>$(id).addEventListener('input',gatherCalc));
$('g_boost').onchange=gatherCalc;
$('g_load').addEventListener('input',()=>{$('g_load').dataset.manual=1;});

/* ================= КАЛЬК: ШТАБ ================= */
(function initHQ(){
  const f=$('b_from'),t=$('b_to');
  for(let i=1;i<=25;i++){f.add(new Option(i,i));t.add(new Option(i,i));}
  f.value=10;t.value=15;
  f.onchange=()=>{if(+t.value<=+f.value)t.value=Math.min(25,+f.value+1);hqCalc();};
  t.onchange=hqCalc;
  $('b_spd').oninput=hqCalc;
  $('b_help').onchange=hqCalc;
})();
function hqCalc(){
  const f=+$('b_from').value,t=+$('b_to').value;
  const spd=(+$('b_spd').value||0)/100,help=$('b_help').checked;
  const o=$('b_out'),tb=$('b_table');
  if(t<=f){o.innerHTML='Выберите целевой уровень выше текущего.';tb.innerHTML='';return;}
  let F=0,S=0,T=0,rows='';
  for(let l=f+1;l<=t;l++){
    const[c,st,tm]=HQCOST[l];F+=c;S+=st;
    let te=tm*(1-spd);if(help)te=Math.max(60,te-28*60);T+=te;
    rows+='<tr><td class="sc">'+l+'</td><td class="sc">'+fmt(c)+'</td><td class="sc">'+(st?fmt(st):'—')+'</td><td class="sc">'+fmtT(tm)+'</td><td class="sc">'+fmtT(te)+'</td></tr>';
  }
  let raw=0;for(let l=f+1;l<=t;l++)raw+=HQCOST[l][2];
  o.innerHTML='Улучшение штаба <b>'+f+' → '+t+'</b>:<br>'+
   '🍖 Еда: <b>'+fmt(F)+'</b> · 🪵 Дерево: <b>'+fmt(F)+'</b> · ⚙️ Сталь: <b>'+fmt(S)+'</b><br>'+
   '⏱️ Время: <b>'+fmtT(T)+'</b>'+(spd>0||help?' <span class="mut sm">(без бонусов '+fmtT(raw)+')</span>':'');
  tb.innerHTML='<table><tr><th>Ур.</th><th>Еда = Дерево</th><th>Сталь</th><th>Чистое время</th><th>С бонусами</th></tr>'+rows+'</table>'+
   '<p class="sm mut">Таблица сверена с клиентским каталогом (дек. 2026): штабу нефть не нужна, нужны еда, дерево и сталь. Нефть тратят другие здания — их стоимость во вкладке «Здания». Затраты еды и дерева на штаб всегда равны. Какие здания обязательны перед следующим уровнем — смотрите «Гайды → Экономика».</p>';
}
hqCalc();

/* ================= КАЛЬК: ГЕРОИ ================= */
const BADGES={2:3,3:9,4:31,5:150,6:375};
const FRAGS={'Легендарный':680,'Элитный':440,'Коллаборация':1360};
(function initHero(){
  const s1=$('h_s1'),s2=$('h_s2');
  for(let i=1;i<=6;i++){
    s1.add(new Option('Ранг '+i+(i===1?' (старт)':' ('+BADGES[i]+' значк.)'),i));
    s2.add(new Option('Ранг '+i,i));
  }
  s1.value=1;s2.value=4;
  ['h_rar','h_s1','h_s2','h_day'].forEach(id=>$(id).onchange=heroCalc);
})();
function heroCalc(){
  const s1=+$('h_s1').value,s2=+$('h_s2').value,rar=$('h_rar').value,day=+$('h_day').value;
  const o=$('h_out');
  if(s2<=s1){o.innerHTML='Выберите целевую звезду выше текущей.';return;}
  let need=0;for(let s=s1+1;s<=s2;s++)need+=BADGES[s];
  o.innerHTML='Значков на <b>ранг '+s1+' → '+s2+'</b>: <b>'+fmt(need)+'</b><br>'+
   (s2>=4?'<b>Ранг 4</b> откроет все 4 скилла. ':'')+(s2>=6?'<b>Ранг 6</b> откроет все таланты. ':'')+
   'Фрагментов скиллов на полное пробуждение ('+rar.toLowerCase()+'): <b>'+fmt(FRAGS[rar])+'</b>'+
   (day?'<br>При '+day+' фраг./день полное пробуждение займёт ≈ <b>'+fmt(FRAGS[rar]/day)+' дн.</b>':'');
}
heroCalc();

/* ================= КАЛЬК: КОНТР-ПИК ================= */
function cp(){
  let i=+$('e_inf').value,r=+$('e_rid').value,g=+$('e_rng').value;
  const sum=i+r+g||1;
  i=Math.round(i/sum*100);r=Math.round(r/sum*100);g=100-i-r;
  $('e_iv').textContent=i+'%';$('e_rv').textContent=r+'%';$('e_nv').textContent=g+'%';
  const mi=i,mr=r,mg=g; /* стрелки контрят пехоту, пехота — райдеров, райдеры — стрелков: каждому типу врага ставим его контру */
  $('e_out').innerHTML='Рекомендуемый состав:<div class="bar">'+
   '<div class="c-rng" style="width:'+mi+'%"></div><div class="c-inf" style="width:'+mr+'%"></div><div class="c-rid" style="width:'+mg+'%"></div></div>'+
   '🏹 Стрелки <b>'+mi+'%</b> (контрят пехоту) · 🛡️ Пехота <b>'+mr+'%</b> (контрит райдеров) · 🐎 Райдеры <b>'+mg+'%</b> (контрят стрелков)'+
   '<br><span class="mut sm">Треугольник: Пехота ▸ Райдеры ▸ Стрелки ▸ Пехота. Транспорт в PvP не брать — только сбор. Точный множитель контр-пика игрой не раскрывается, это качественная рекомендация.</span>';
}
['e_inf','e_rid','e_rng'].forEach(id=>$(id).addEventListener('input',cp));
cp();

/* ================= КАЛЬК: УСКОРЕНИЯ ================= */
function spCalc(){
  const min=(+$('s_d').value||0)*1440+(+$('s_h').value||0)*60+(+$('s_m').value||0);
  const o=$('s_out');
  if(!min){o.innerHTML='Введите время.';return;}
  let rem=min;
  const take=v=>{const n=Math.floor(rem/v);rem-=n*v;return n;};
  const h8=take(480),h1=take(60),m30=take(30),m5=take(5),m1=take(1);
  const gems=Math.round(min*80/30);
  o.innerHTML='Итого: <b>'+fmt(min)+'</b> мин ('+fmtT(min*60)+')<br>'+
   'В предметах: <b>'+h8+'</b>×8ч + <b>'+h1+'</b>×1ч + <b>'+m30+'</b>×30м + <b>'+m5+'</b>×5м + <b>'+m1+'</b>×1м'+(rem>0?' (остаток '+Math.round(rem*60)+' сек)':'')+
   '<br><span class="mut sm">≈ '+fmt(gems)+' кристаллов, если ускорять кристаллами (курс 30 мин = 80 ≈, сверяйте в игре; невыгодно — ускорения копятся под ивенты бесплатно).</span>';
}
['s_d','s_h','s_m'].forEach(id=>$(id).addEventListener('input',spCalc));
spCalc();

/* ================= КАЛЬК: «ВЕРХОВНЫЙ КОМАНДУЮЩИЙ» ================= */
const TC_CAP=100000000;
const TC=[
 {name:'Фаза 1 — ускорения',rows:[
  {id:'tsp',label:'Ускорения, минут (1 день = 1440)',pts:250,hint:'250 очков за минуту'},
  {id:'trp',label:'Рулетка премии, вращений',pts:5000},
  {id:'tnf',label:'Изысканные напильники, шт.',pts:10800},
  {id:'tvw',label:'Война за воду, единиц',pts:2000}]},
 {name:'Фаза 2 — герои',rows:[
  {id:'trl',label:'Рулетка удачи, вращений',pts:132000,hint:'самые жирные вращения'},
  {id:'tss',label:'Обычные поиски героев',pts:1000},
  {id:'tsa',label:'Расширенные поиски героев',pts:8000},
  {id:'txp',label:'Опыт героя, единиц опыта',pts:0.02,hint:'1 очко за 50 ед. опыта'},
  {id:'tbg',label:'Легендарные знаки героев',pts:20000},
  {id:'tec',label:'Энерго-ядра, шт.',pts:15000}]},
 {name:'Фаза 3 — тренировка',rows:[
  {id:'tt1',label:'Тренировка Т1, юнитов',pts:5},
  {id:'tt2',label:'Тренировка Т2, юнитов',pts:34,est:1},
  {id:'tt3',label:'Тренировка Т3, юнитов',pts:63,est:1},
  {id:'tt4',label:'Тренировка Т4, юнитов',pts:92,est:1},
  {id:'tt5',label:'Тренировка Т5, юнитов',pts:121,est:1},
  {id:'tt6',label:'Тренировка Т6 (в т.ч. переобучение Т4→Т6)',pts:150},
  {id:'tst',label:'Выносливость в «Исследовании пустоши»',pts:5500}]},
 {name:'Фаза 4 — транспорт и охота',rows:[
  {id:'tve',label:'Сила транспорта, единиц мощи',pts:150},
  {id:'tsw',label:'Стрелы, шт.',pts:15000},
  {id:'tmt',label:'Магические билеты, шт.',pts:12700},
  {id:'tcm',label:'Коллективные разумы, шт.',pts:9000,est:1,hint:'3600–14400 в зависимости от уровня'},
  {id:'tzb',label:'Убийства зомби, шт.',pts:3450,est:1,hint:'300–6600 в зависимости от уровня'}]},
 {name:'Фаза 5 — снаряжение',rows:[
  {id:'ttr',label:'Отслеживание вооружения, шт.',pts:55000},
  {id:'tch',label:'Чипы отточки вооружения, шт.',pts:38000},
  {id:'tst2',label:'Сталь снаряжения, ед.',pts:2000},
  {id:'tcl',label:'Ткань снаряжения, ед.',pts:200},
  {id:'tpo',label:'Поликарбонаты/полимеры (сила детали), шт.',pts:911250,est:1,hint:'до 911 250 очков за единицу'},
  {id:'tam',label:'Карты арсенала, шт.',pts:12000},
  {id:'tge',label:'Собранные самоцветы, шт.',pts:360}]},
 {name:'Фаза 6 — финал',rows:[
  {id:'tsp6',label:'Ускорения, минут (1 день = 1440)',pts:200,hint:'дешевле, чем в фазе 1!'}]}
];
let tcPhase=0;
const tcVals={};
(function initTC(){
  $('tc_phases').innerHTML=TC.map((p,i)=>'<button class="fb'+(i===0?' on':'')+'" data-p="'+i+'">'+p.name.replace(' — ','<br>')+'</button>').join('');
  document.querySelectorAll('#tc_phases .fb').forEach(b=>b.onclick=()=>{
    document.querySelectorAll('#tc_phases .fb').forEach(x=>x.classList.remove('on'));
    b.classList.add('on'); tcPhase=+b.dataset.p; tcRender();
  });
  tcRender();
})();
function tcRender(){
  const p=TC[tcPhase];
  $('tc_rows').innerHTML=p.rows.map(r=>{
    const v=tcVals[r.id]||'';
    return '<div class="frow"><label>'+r.label+(r.est?' ≈':'')+'</label><input type="number" id="'+r.id+'" value="'+v+'" min="0" placeholder="0">'+
    (r.hint?' <span class="sm mut">'+r.hint+'</span>':'')+'</div>';
  }).join('');
  p.rows.forEach(r=>{const el=$(r.id);el.oninput=()=>{tcVals[r.id]=el.value;tcCalc();};});
  tcCalc();
}
function tcCalc(){
  const p=TC[tcPhase];
  let sub=0;
  const lines=p.rows.filter(r=>+tcVals[r.id]>0).map(r=>{
    const q=+tcVals[r.id]||0,pts=q*r.pts;sub+=pts;
    return '<span class="sm mut">'+(r.est?'≈ ':'')+fmt(q)+' × '+fmt(r.pts)+' = '+fmt(pts)+'</span>';
  });
  let total=0;
  TC.forEach((ph,i)=>{ph.rows.forEach(r=>{total+=(i===tcPhase?sub:(+tcVals[r.id]||0)*r.pts);});});
  const capPct=Math.min(100,total/TC_CAP*100);
  $('tc_out').innerHTML='Очки в этой фазе: <b>'+fmt(sub)+'</b>'+(lines.length?'<br>'+lines.join(' · '):'')+
   '<br>Всего по всем фазам: <b>'+fmt(total)+'</b> (кап в день: 100 млн)'+
   '<div class="bar"><div style="width:'+capPct+'%;background:var(--acc)"></div></div>'+
   (total>=TC_CAP?'<span style="color:var(--bad)">Кап дня достигнут — лишнее не засчитается, растяните траты.</span>':'До капа дня: '+fmt(TC_CAP-total));
}

/* ================= ЗВЕРИ ================= */
const BEAST_PAIRS=[
 {l:'Конг',s:'Носорог',r:'Поле',e:'🌿 Природа',why:'Классика полевого зверя: Конг бьёт и держит удар, Носорог отдаёт свою атаку в скилл лидера и наследует чипы.',
  pl:['Носорог — лучший помощник игры: не тратит легендарные фрагменты','На 9 тире Носорог обгоняет полностью качнутого элитного помощника','Чипы помощника наследуются лидеру (до 70% по исследованиям)'],
  mi:['В чистом поле лишний урон от носорога не критичен — крит-помощник дал бы больше добивания'] },
 {l:'Тигр',s:'Отати',r:'Поле',e:'🔥 Огонь',why:'Популярная полевая связка сообщества: Тигр наносит урон, Отати усиливает его скилл.',
  pl:['Атака Отати конвертируется в урон скилла Тигра','Оба огонь — один комплект чипов, проще собрать сет'],
  mi:['Нужен крит-бафер, иначе шанс крита проседает в мидгейме'] },
 {l:'Носорог',s:'Дракон (Draco)',r:'Поле',e:'⚙️ Физич.',why:'Вариант сообщества: Носорог лидером, Дракон поддержкой — экономный старт.',
  pl:['Дешёвая связка для раннего поля','Носорог и лидером, и помощником — фрагменты не делятся между зверями'],
  mi:['Носорог-лидер слабее профильных лидеров (Конг/Тигр/Кирин) на равных звёздах'] },
 {l:'Бык (Undead)',s:'Отати',r:'Ралли',e:'⚙️ Физич.',why:'Ралли-стандарт: Бык создан под сборы, HP зверя растёт от размера ралли.',
  pl:['Бык бьёт по гарнизону врага — то, что нужно на сборе базы','Большое ралли = огромный HP зверя','Физический тип без стихийных сюрпризов'],
  mi:['В поле бесполезен: бонус только в сборах и гарнизоне','Нужен 5★ мозг, иначе скилл слабый'] },
 {l:'Панголин',s:'Носорог',r:'Гарнизон',e:'🌿 Природа',why:'Гарнизон-стандарт: Панголин лидер обороны, Носорог даёт максимальное наследование.',
  pl:['Панголин хочет и крит, и контратаку — наследование Носорога закрывает оба','HP зверя растёт от гарнизона — танкует все волны','Лучшая стена против вражеских сборов'],
  mi:['Панголин в поле теряет весь гарнизонный бонус','Дорого: нужно два полных комплекта чипов (крит + контратака)'] },
 {l:'Кирин',s:'Отати',r:'Поле / стрелки',e:'🔥 Огонь',why:'Топ среди легендарных: Кирин под стрелковые марши.',
  pl:['Сильнейший легендарный лидер по отзывам сообщества','Крит-стихия усиливает стрелковые пачки','Отати наследует крит в скилл Кирину'],
  mi:['Легендарные фрагменты идут только в него — дорого до мидгейма'] },
 {l:'Pluto Jellyfish',s:'Краб',r:'Поле / райдеры',e:'💧 Вода',why:'№1 в рейтингах сообщества: комбо-стихия под райдерские пачки.',
  pl:['Комбо-удары бьют несколько раз — идеальны с райдерами','Коррозия ослабляет врага перед ударом войск'],
  mi:['Комбо требует много очков (850+) — вложения в правую руку'] },
 {l:'Corpse Bull',s:'Armored Titan',r:'Ралли / гарнизон',e:'⚙️ Физич.',why:'Эндгейм-физика: второй физический зверь для чередования сборов и обороны.',
  pl:['Полностью физический дуэт — чипы не конфликтуют по стихиям','Выдерживает длинные сборы за счёт HP от размера войск'],
  mi:['Оба тянут фрагменты/карбоны — конкуренция с Undead Bull и Кириным'] },
 {l:'Конг',s:'Отати',r:'Поле',e:'🌿 Природа',why:'Крит-вариант полевой классики: Отати даёт шанс крита в скилл Конга.',
  pl:['Крит от Отати превращает скилл Конга в добивание','Проще по вложениям, чем Кирин'],
  mi:['Проигрывает Конг+Носорог по живучести в затяжных маршах'] }
];
function renderBeastPairs(){
  const el=$('beastPairs');if(!el)return;
  el.innerHTML=BEAST_PAIRS.map(p=>'<div class="hero"><div class="top"><span class="nm">'+p.l+' + '+p.s+'</span>'+
    '<span class="mut sm">'+p.e+'</span><span class="br" style="border-color:var(--acc);color:var(--acc)">'+p.r+'</span></div>'+
    (p.why?'<div class="note">'+p.why+'</div>':'')+
    '<p class="sm" style="color:#3d9a50"><b>Плюсы:</b></p><ul class="sm" style="color:#3d9a50">'+p.pl.map(x=>'<li>'+x+'</li>').join('')+'</ul>'+
    '<p class="sm" style="color:#c0392b"><b>Минусы:</b></p><ul class="sm" style="color:#c0392b">'+p.mi.map(x=>'<li>'+x+'</li>').join('')+'</ul>'+
    '</div>').join('');
}
const BEAST_CHIPS_WHO=[
 ['Лидер поля (Конг/Тигр/Кирин)','Крит + урон крита','Мозг 5, позвоночник 5, правая рука 5, левая рука 4, правая нога 4, левая нога 3 (26★ база)','Левую руку качать последней: без шанса её проценты пустые'],
 ['Помощник (Отати/Носорог)','Комбо или контратака — наследуются лидеру','Оба комплекта чипов помощника считаются для наследования','~850 очков на помощнике дают лидеру примерно 430–600 после наследования'],
 ['Ралли (Бык Undead)','Крит + комбо','40★ цель: +10–11% урона на ключевых слотах','HP зверя растёт от размера ралли — вложения окупаются сильнее'],
 ['Гарнизон (Панголин)','И крит, И контратака','40★, полный сет на каждом слоте','Единственный, кому нужны оба боевых шанса — стена бьёт ответкой'],
 ['Левая рука у всех','Шанс крита / комбо / контратаки','Последняя в очереди прокачки','Ранняя прокачка левой руки — одна из 5 главных ошибок'],
 ['Сеты («рамки»)','Одноимённые чипы = комплект','Полный комплект 5★ — цель эндгейма','Бонус сета идёт сверху статов слотов; не смешивать стихии']
];
function renderBeastChipsWho(){
  const el=$('beastChipsWho');if(!el)return;
  el.innerHTML='<tr><th>Кому</th><th>Что качать</th><th>Норма звёзд / слоты</th><th>Нюанс</th></tr>'+
    BEAST_CHIPS_WHO.map(r=>'<tr><td><b>'+r[0]+'</b></td><td>'+r[1]+'</td><td class="sm">'+r[2]+'</td><td class="sm mut">'+r[3]+'</td></tr>').join('');
}
renderBeastPairs();
renderBeastChipsWho();

/* ---- Калькулятор шанса крита/комбо зверя ---- */
(function(){
  const inp=$('bcAtt'),out=$('bcOut');if(!inp||!out)return;
  function calc(){
    const v=Math.max(0,+inp.value||0);
    const p=v/(v+600)*100;
    let verdict='';
    if(v<400)verdict='мидгейм не добран — цель 400+';
    else if(v<600)verdict='минимум мидгейма, до 600 ещё '+Math.round(600-v);
    else if(v<850)verdict='надёжный минимум для поля';
    else if(v<1080)verdict='крит-бафер на помощнике';
    else if(v<1700)verdict='эндгейм-уровень (с наследованием 70%)';
    else verdict='потолок выгоды: каждые следующие 100 очков дают меньше +1 п.п.';
    out.innerHTML='<b>'+v+'</b> очков → <b>'+p.toFixed(1)+'%</b> шанса. '+verdict;
  }
  inp.addEventListener('input',calc);calc();
})();

/* ---- Создатель: копирование ника ---- */
(function(){
  const btn=$('zCopy'),toast=$('zToast'),name=$('zName');
  if(!btn||!toast||!name)return;
  let tm=null;
  function copy(){
    const text=name.textContent;
    try{
      if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(text);
      else{
        const ta=document.createElement('textarea');ta.value=text;
        document.body.appendChild(ta);ta.select();document.execCommand('copy');
        document.body.removeChild(ta);
      }
    }catch(e){}
    toast.classList.add('on');
    if(tm)clearTimeout(tm);
    tm=setTimeout(function(){toast.classList.remove('on');},1600);
  }
  btn.addEventListener('click',copy);
  name.addEventListener('click',copy);
})();

/* ================= Проверка обновлений (GitHub Releases) ================= */
/* Чтобы включить: укажите репозиторий, например UPDATE_REPO='IvanPetrov/doomsday-guide' */
const UPDATE_REPO='Rus12325/doomsday-guide';
const APP_VERSION_FALLBACK='1.10.0';
const UPD={cur:APP_VERSION_FALLBACK,busy:false};
window.__updProgress=function(pct){
  const bar=document.getElementById('updBar');if(bar)bar.style.width=pct+'%';
  const t=document.getElementById('updPct');if(t)t.textContent=pct+'%';
};
function vNum(v){return String(v||'').replace(/[^0-9.]/g,'').split('.').map(function(x){return +x||0;});}
function isNewer(cur,latest){
  const a=vNum(cur),b=vNum(latest);
  for(let i=0;i<3;i++){if((b[i]||0)>(a[i]||0))return true;if((b[i]||0)<(a[i]||0))return false;}
  return false;
}
function updBanner(){let b=document.getElementById('updBanner');if(!b){b=document.createElement('div');b.id='updBanner';document.body.appendChild(b);}return b;}
function hideUpdBanner(){const b=document.getElementById('updBanner');if(b)b.style.display='none';}
function escHtml(s){return String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;');}
function showUpd(latest,notes,durl,page){
  const b=updBanner();
  latest=String(latest).replace(/[^0-9.]/g,'');
  const short=escHtml(notes||'').split('\n').filter(Boolean).slice(0,5).join('<br>');
  let btns='';
  if(durl&&(window.pywebview&&window.pywebview.api))btns+='<button id="updInstall">⬇ Установить</button>';
  else if(page)btns+='<a class="updl" href="'+page+'" target="_blank">⬇ Скачать с GitHub</a>';
  b.innerHTML='<div class="updrow"><span class="updtitle">🆕 Доступно обновление v'+latest+' <span class="mut">(у вас v'+UPD.cur+')</span></span>'+
    (short?'<details class="updnotes"><summary>Что нового</summary><div class="sm">'+short+'</div></details>':'')+
    '<span class="updbtns">'+btns+'<button id="updClose" class="upl2">Скрыть</button></span>'+
    '<div class="updbarw" id="updBarW" style="display:none"><div class="updbar" id="updBar"></div><span class="sm" id="updPct">0%</span></div></div>';
  b.style.display='block';
  const ins=document.getElementById('updInstall');
  if(ins)ins.onclick=async function(){
    if(UPD.busy)return;UPD.busy=true;
    const w=document.getElementById('updBarW');if(w)w.style.display='inline-flex';
    ins.disabled=true;ins.textContent='Скачиваю…';
    try{
      const r=await window.pywebview.api.install_update(durl,UPD.sha||'');
      if(r&&r.ok){b.innerHTML='<div class="updrow"><span class="updtitle">✅ Обновление установлено! Приложение сейчас перезапустится…</span></div>';}
      else{UPD.busy=false;alert('Не удалось установить: '+((r&&r.error)||'неизвестная ошибка'));ins.disabled=false;ins.textContent='⬇ Установить';}
    }catch(e){UPD.busy=false;alert('Ошибка: '+e);ins.disabled=false;ins.textContent='⬇ Установить';}
  };
  const cl=document.getElementById('updClose');
  if(cl)cl.onclick=hideUpdBanner;
}
async function checkUpdates(manual){
  if(UPD.busy)return;
  const api=(window.pywebview&&window.pywebview.api)||null;
  let latest='',notes='',durl='',page='',err='';
  if(api){
    try{
      const r=await api.check_release(UPDATE_REPO);
      if(r&&r.ok){latest=r.latest;notes=r.notes;durl=r.download_url;page=r.html_url;UPD.sha=r.sha256||'';}
      else err=(r&&r.error)||'нет связи';
    }catch(e){err=String(e);}
  }else if(UPDATE_REPO){
    try{
      const resp=await fetch('https://api.github.com/repos/'+UPDATE_REPO+'/releases/latest');
      if(!resp.ok)throw new Error('HTTP '+resp.status);
      const d=await resp.json();
      latest=(d.tag_name||'').replace(/^v/i,'');notes=d.body||'';page=d.html_url||'';
      const a=(d.assets||[]).find(function(a){return a.name.toLowerCase().endsWith('.exe');});
      durl=a?a.browser_download_url:'';
    }catch(e){err=String(e);}
  }else{
    if(manual)alert('Обновления не настроены: впишите репозиторий в UPDATE_REPO в файле app.js.');
    return;
  }
  if(err){if(manual)alert('Не удалось проверить обновления:\n'+err);return;}
  if(isNewer(UPD.cur,latest))showUpd(latest,notes,durl,page);
  else if(manual)alert('У вас последняя версия: v'+UPD.cur);
}
(function(){
  const vl=document.getElementById('verLabel');if(vl)vl.textContent='v'+UPD.cur;
  let tries=0;
  function boot(){
    const api=window.pywebview&&window.pywebview.api;
    if(api){
      api.get_app_version().then(function(v){
        UPD.cur=v||APP_VERSION_FALLBACK;
        const vl2=document.getElementById('verLabel');if(vl2)vl2.textContent='v'+UPD.cur;
        checkUpdates(false);
      }).catch(function(){checkUpdates(false);});
    }else if(++tries<20){setTimeout(boot,300);}
    else{checkUpdates(false);}
  }
  boot();
  const ck=document.getElementById('updCheck');
  if(ck)ck.onclick=function(e){e.preventDefault();checkUpdates(true);};
})();

/* ================= v1.5.0: НОВЫЕ ФУНКЦИИ ================= */

/* ---- Переключение вкладок программно (для поиска) ---- */
function goTab(t){
  const btn=document.querySelector('nav button[data-t="'+t+'"]');
  if(btn)btn.click();
}

/* ---- Ежедневный чеклист: редкие дела + синхронизация с вкладкой ---- */
const RARE_DAILY=[
 'Ловушка сейсмической волны (Антпед) — ралли альянса',
 'Медвежья ловушка / боссы альянса по расписанию',
 'Купоны и наборы: недельные лимитированные',
 'Обмен в торговом посту — лимиты недели',
 'Разобрать склад: ускорения, бусты, ресурсы — не копить сверх лимита',
 'Проверить новые коды (вкладка «Коды»)',
 'Записаться в ралли на ивент-босса / собрать войска к КВ'
];
const CLKEY='dls_cl_rare_v1';
let clRare={day:today,done:[]};
try{clRare=JSON.parse(localStorage.getItem(CLKEY)||'')||clRare;}catch(e){}
if(clRare.day!==today){clRare={day:today,done:[]};}
function saveClRare(){try{localStorage.setItem(CLKEY,JSON.stringify(clRare))}catch(e){}}
function renderClRare(){
  const el=$('clRare');if(!el)return;
  el.innerHTML=RARE_DAILY.map((t,i)=>'<label class="clrow'+(clRare.done.includes(i)?' done':'')+'"><input type="checkbox" data-cr="'+i+'"'+(clRare.done.includes(i)?' checked':'')+'><span>'+t+'</span></label>').join('');
}
document.addEventListener('change',e=>{
  const i=+e.target.getAttribute('data-cr');
  if(isNaN(i))return;
  if(e.target.checked){if(!clRare.done.includes(i))clRare.done.push(i);}
  else clRare.done=clRare.done.filter(x=>x!==i);
  saveClRare();renderClRare();
});
renderClRare();
/* заметки */
(function(){
  const ta=$('userNotes'),st=$('notesSaved');if(!ta)return;
  const NKEY='dls_notes_v1';
  ta.value=localStorage.getItem(NKEY)||'';
  let tm=null;
  ta.addEventListener('input',()=>{
    try{localStorage.setItem(NKEY,ta.value);}catch(e){}
    if(st){st.textContent='Сохранено ✓';clearTimeout(tm);tm=setTimeout(()=>st.textContent='',1500);}
  });
})();
/* синхронизация домашнего чеклиста и вкладки: домашний рендерим в оба места */
(function(){
  const home=$('dailyList'),tab=$('clDaily');if(!home||!tab)return;
  const oldRender=renderDaily;
  window.renderDaily=function(){
    oldRender();
    tab.innerHTML=home.innerHTML;
    updClBar();
  };
  tab.addEventListener('change',e=>{
    const i=+e.target.getAttribute('data-d');if(isNaN(i))return;
    if(e.target.checked){if(!daily.done.includes(i))daily.done.push(i);}
    else daily.done=daily.done.filter(x=>x!==i);
    saveDaily();renderDaily();
  });
  function updClBar(){
    const bar=$('clBarFill'),stat=$('clStat');if(!bar||!stat)return;
    const d=daily.done.length,r=clRare.done.length,tot=DAILY.length+RARE_DAILY.length,done=d+r;
    bar.style.width=Math.round(done/tot*100)+'%';
    stat.textContent='Дейлики: '+d+' из '+DAILY.length+' · Редкие: '+r+' из '+RARE_DAILY.length+' · Всего '+Math.round(done/tot*100)+'% дня';
  }
  updClBar();
})();

/* ---- Календарь ивентов: встроенный + автоподхват events.json с GitHub ---- */
const BAKED_EVENTS=[
 {n:'Ловушка сейсмической волны (Антпед)',when:'weekly',day:1,desc:'Альянсовое ралли на босса. R4/R5 выставляют ловушку по своему расписанию (часто понедельник). Награда — карбон на вооружения. Приоритет: стрелки, моно-ралли.',tags:['альянс','карбон','ралли']},
 {n:'Верховный командующий',when:'cycle',desc:'Марафон очков по фазам (ускорения, стройка, переобучение, транспорт). Кап 100 млн очков в день. Готовьте стрелы, ускорения и фрагменты пазла заранее — см. калькулятор.',tags:['личный','очки']},
 {n:'Карнавал / Сезонный магазин',when:'cycle',desc:'Обмен валюты события на фрагменты героев, чипы и материалы. Не сливайте валюту в первые дни — дорогие товары приходят к концу.',tags:['магазин']},
 {n:'Зомби-нашествие / волны',when:'cycle',desc:'Оборона от волн зомби: гарнизонные герои и щиты. Проверьте войска в убежище заранее.',tags:['гарнизон']},
 {n:'Биохимическое безумие (чипы)',when:'cycle',desc:'Главный источник легендарных чипов зверей. Лицензии переносятся после ивента, проходки — нет: тратите до конца. Зоны x2: Лаковая расщелина, Гнилой лес, Падальское болото, Стальные руины.',tags:['звери','чипы']},
 {n:'День благодарности / коллаборации',when:'cycle',desc:'Сезонные ивенты с бесплатными кодами и фрагментами — следите за вкладкой «Коды».',tags:['коды']}
];
BAKED_EVENTS.unshift({n:'Коллаборация Dune: Part Three',when:'cycle',start:'2026-11-18T00:00:00Z',end:'2027-02-17T23:59:00Z',desc:'Две фазы: «Fight for the Future» до 17.01.2027 и «Spark of Dawn» с 18.01 до 17.02.2027. Скины героев Desert Wolf и Desert Rose, скин убежища Shai Hulud. Код DLSDUNE3 — во вкладке «Коды».',tags:['коллаборация','скины']});
let EVENTS=BAKED_EVENTS.slice();
let eventsFromBaked=true;
function nextMonday(){
  const d=new Date();d.setHours(0,0,0,0);
  const add=(8-d.getDay())%7||7;
  return new Date(d.getTime()+add*864e5);
}
function evDays(iso){return Math.ceil((new Date(iso)-new Date())/864e5);}
function evStatus(ev){
  if(ev.start&&evDays(ev.start)>0)return '<span class="evst next">Начнётся через '+evDays(ev.start)+' дн.</span>';
  if(ev.end){const d=evDays(ev.end);return d>0?'<span class="evst live">Идёт · закончится через '+d+' дн. ('+new Date(ev.end).toLocaleDateString('ru-RU',{day:'numeric',month:'long'})+')</span>':'<span class="evst">Завершён</span>';}
  if(ev.start)return '<span class="evst live">Идёт с '+new Date(ev.start).toLocaleDateString('ru-RU',{day:'numeric',month:'long'})+'</span>';
  if(ev.when==='weekly'){
    const nm=nextMonday(),now=new Date();
    const dd=Math.ceil((nm-now)/864e5);
    return '<span class="evst">Ориентировочно в понедельник (через '+dd+' дн.) — точный день задаёт альянс</span>';
  }
  return '<span class="evst">Циклический — время смотрите в анонсах сервера</span>';
}
function renderEvents(){
  const el=$('evList');if(!el)return;
  const live=EVENTS.filter(ev=>!(ev.end&&evDays(ev.end)<=0));
  const rank=ev=>ev.end?0:ev.start?1:2;
  el.innerHTML=live.slice().sort((a,b)=>rank(a)-rank(b)).map(ev=>{
    const n=escHtml(ev.n||'');
    const desc=escHtml(ev.desc||'');
    const end=escHtml(ev.end||'');
    const tags=(ev.tags&&Array.isArray(ev.tags))?ev.tags.map(t=>'<span class="chip">'+escHtml(t)+'</span>').join(''):'';
    const remind=end?'<div class="evact"><span class="mut sm">Напомнить:</span> <button class="fbchip" data-remind="'+encodeURIComponent(JSON.stringify({n:ev.n,end:ev.end,lead:1440}))+'">за день</button><button class="fbchip" data-remind="'+encodeURIComponent(JSON.stringify({n:ev.n,end:ev.end,lead:180}))+'">за 3 часа</button></div>':'';
    return '<div class="ev'+(ev.end||ev.start?' dated':'')+'"><h3>'+n+'</h3>'+evStatus(ev)+
      '<p class="sm">'+desc+'</p>'+
      (tags?'<div class="evmeta">'+tags+'</div>':'')+
      remind+
      '</div>';
  }).join('');
}
function fmtEvDate(iso){
  try{return new Date(iso).toLocaleDateString('ru-RU',{day:'numeric',month:'long',hour:'2-digit',minute:'2-digit'});}catch(e){return iso;}
}
(function(){
  const sync=$('evSync');
  const url='https://raw.githubusercontent.com/Rus12325/doomsday-guide/main/events.json';
  fetch(url).then(r=>{if(!r.ok)throw new Error('HTTP '+r.status);return r.json();}).then(data=>{
    let items=null;
    if(Array.isArray(data)&&data.length){items=data;}
    else if(data&&Array.isArray(data.items)&&data.items.length){items=data.items;EVENTS.updated=data.updated||'';}
    if(items){
      /* Базовая валидация: каждый item должен быть объектом с n:string */
      items=items.filter(ev=>ev&&typeof ev==='object'&&typeof ev.n==='string'&&ev.n.trim());
      if(items.length){EVENTS=items;}
    }
    BAKED_EVENTS.forEach(b=>{if(b.end&&!EVENTS.some(e=>e.n===b.n))EVENTS.unshift(b);});
    eventsFromBaked=false;
    if(sync)sync.textContent='✅ Календарь обновлён с GitHub'+(EVENTS.updated?(' — '+fmtEvDate(EVENTS.updated)):'')+'. Приложение подхватывает его автоматически при каждом запуске.';
    renderEvents();renderHome();
  }).catch(()=>{
    if(sync)sync.textContent='📅 Показан встроенный календарь (нет сети или файл ещё не залит). Даты цикличные и приблизительные (≈).';
    renderEvents();
  });
})();
renderEvents();
function renderHome(){
  const set=(id,v)=>{const e=$(id);if(e)e.textContent=v;};
  const act=CODES.filter(c=>!c.x);
  set('kHeroes',HEROES.length);set('kCodes',act.length);set('kCodesArc','активных кодов, в архиве '+(CODES.length-act.length));
  const nowEl=$('nowInGame');if(!nowEl)return;
  const dated=EVENTS.filter(ev=>ev.end&&evDays(ev.end)>0).sort((a,b)=>new Date(a.end)-new Date(b.end));
  nowEl.innerHTML=(dated.length?dated.map(ev=>'<b>'+escHtml(ev.n)+'</b> — ещё '+evDays(ev.end)+' дн.').join('; ')+' ':'')+
    'Активные коды: '+act.map(c=>'<span class="code">'+escHtml(c.c)+'</span>').join(' ')+' — подробнее во вкладке «Коды».';
  const codeWord=act.length%10===1&&act.length%100!==11?'код':(act.length%10>=2&&act.length%10<=4&&(act.length%100<10||act.length%100>=20)?'кода':'кодов');
  set('homeCodesHint',act.length+' '+codeWord+' доступно для проверки');
  set('homeEventsHint',dated.length?escHtml(dated[0].n)+' · ещё '+evDays(dated[0].end)+' дн.':'Нет событий с указанной даты');
  // Онлайн/офлайн статус
  const updStatus=$('updStatus');
  if(updStatus){
    updStatus.classList.add('on');
    if(navigator.onLine){updStatus.classList.remove('offline');updStatus.classList.add('online');updStatus.textContent='Онлайн';}
    else{updStatus.classList.remove('online');updStatus.classList.add('offline');updStatus.textContent='Офлайн · данные из кэша';}
  }
  try{
    const favNames=favs.map(id=>HEROES.find(h=>h.id===id)).filter(Boolean).slice(0,5);
    const home=$('homePersonal');
    if(home&&favNames.length)home.innerHTML='<div class="homeFavorites">'+favNames.map(h=>'<button class="homeFav" data-hero-home="'+h.id+'">'+tierBadge(h.tier)+'<span>'+h.n+'</span><i>→</i></button>').join('')+'</div><button class="textAction" data-go="heroes">Все избранные →</button>';
    if(home&& !favNames.length)home.innerHTML='<p class="mut sm">Открывайте героев и отмечайте их звёздочкой — здесь появятся быстрые ссылки.</p><button class="textAction" data-go="heroes">Открыть тир-лист →</button>';
  }catch(e){}
}
renderHome();

// Обновлять статус при изменении сети
window.addEventListener('online',()=>{const upd=$('updStatus');if(upd){upd.classList.remove('offline');upd.classList.add('online');upd.textContent='Онлайн';}});
window.addEventListener('offline',()=>{const upd=$('updStatus');if(upd){upd.classList.remove('online');upd.classList.add('offline');upd.textContent='Офлайн';}});

/* ---- Поиск по всему справочнику (Ctrl+K) ---- */
const TABS_TITLES={home:'Главная',heroes:'Герои',pairs:'Связки героев',beasts:'Звери',bear:'Антпед (Медведь)',talents:'Таланты',mech:'Механики',calc:'Калькуляторы',events:'Ивенты',checklist:'Чеклист',guides:'Гайды',community:'Сообщества',codes:'Коды',aichat:'AI-помощник',equip:'Снаряжение',buildings:'Здания',superheroes:'Superheroes',research:'Исследования',alliancetech:'Технологии альянса'};
const SEARCH_INDEX=[];
HEROES.forEach(h=>{SEARCH_INDEX.push({t:h.n+' ('+(h.en||'')+') — '+h.b+', тир '+(h.tier||'—'),tab:'heroes',act:function(){openHero(h.id);},key:(h.n+' '+(h.en||'')).toLowerCase()});});
PAIRS.forEach(p=>{SEARCH_INDEX.push({t:p.l+' + '+p.a+' — '+p.w,tab:'pairs',key:(p.l+' '+p.a).toLowerCase()});});
BEAST_PAIRS.forEach(p=>{SEARCH_INDEX.push({t:p.l+' + '+p.s+' — звери, '+p.r,tab:'beasts',key:(p.l+' '+p.s).toLowerCase()});});
Object.keys(TABS_TITLES).forEach(t=>{SEARCH_INDEX.push({t:TABS_TITLES[t],tab:t,key:TABS_TITLES[t].toLowerCase()});});
CODES.forEach(c=>{SEARCH_INDEX.push({t:'Код '+c.c+' — '+(c.s||c.u||''),tab:'codes',key:c.c.toLowerCase()});});
[['Состав марша','calc'],['Сбор ресурсов','calc'],['Контр-пик','calc'],['Конвертер ускорений','calc'],['Верховный командующий','calc'],['Осколки и бейджи','calc'],['Состав марша под цель','calc'],['Планировщик звёзд чипов','beasts'],['Калькулятор шанса крита','beasts'],['Стоимость штаба','calc']].forEach(x=>{SEARCH_INDEX.push({t:x[0],tab:x[1],key:x[0].toLowerCase()});});
['Антпед','Ловушка сейсмической волны','карбон','Battle Fever','ошибки охоты'].forEach(k=>{SEARCH_INDEX.push({t:k,tab:'bear',key:k.toLowerCase()});});
['AI-помощник','искусственный интеллект','чат','спросить','Groq'].forEach(k=>{SEARCH_INDEX.push({t:k,tab:'aichat',key:k.toLowerCase()});});
function openSearch(){
  $('searchModal').classList.add('on');
  const inp=$('searchInp');inp.value='';renderSearch('');setTimeout(()=>inp.focus(),50);
}
function closeSearch(){$('searchModal').classList.remove('on');}
function renderSearch(q){
  q=q.trim().toLowerCase();
  const el=$('searchRes');if(!el)return;
  if(!q){el.innerHTML='<p class="mut sm">Введите героя, зверя, термин или раздел. Например: «Феликс», «чипы», «коды», «Антпед».</p>';return;}
  const res=SEARCH_INDEX.filter(x=>x.key.includes(q)||x.t.toLowerCase().includes(q)).slice(0,30);
  if(!res.length){el.innerHTML='<p class="mut sm">Ничего не найдено по «'+escHtml(q)+'».</p>';return;}
  // Группировка результатов по разделам, data-si — индекс в общем списке res
  const groups={};
  res.forEach((x,i)=>{if(!groups[x.tab])groups[x.tab]=[];groups[x.tab].push([x,i]);});
  let html='';
  for(const [tab,items] of Object.entries(groups)){
    html+='<div class="sgroup"><b>'+escHtml(TABS_TITLES[tab]||tab)+'</b>'+
      items.map(([x,i])=>'<div class="sres" data-si="'+i+'">'+escHtml(x.t)+'</div>').join('')+'</div>';
  }
  el.innerHTML=html;
  el.onclick=function(e){
    const row=e.target.closest('.sres');if(!row)return;
    const x=res[+row.getAttribute('data-si')];if(!x)return;
    closeSearch();goTab(x.tab);
    if(x.act)x.act();
  };
}
$('searchBtn').onclick=openSearch;
$('searchClose').onclick=closeSearch;
$('searchModal').addEventListener('click',e=>{if(e.target.id==='searchModal')closeSearch();});
$('searchInp').addEventListener('input',()=>renderSearch($('searchInp').value));
document.addEventListener('keydown',e=>{
  if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();openSearch();}
  if(e.key==='Escape'&&$('searchModal').classList.contains('on'))closeSearch();
});

/* ---- Контр-пики: матрица ---- */
const SQUADS=['Феликс+Чейзи','Джулия+Бард','Белла+Елена','Виктор+Джейкоб','Бойд+Ривен','Стелла+Сакура'];
const COUNTERS=[
 {a:'Белла+Елена',b:'Феликс+Чейзи',w:'Мгновенный взрыв убивает пачку, пока та раскачивает стаки урона.'},
 {a:'Белла+Елена',b:'Бойд+Ривен',w:'Белла пробивает щиты — стена без щитов просто разваливается.'},
 {a:'Джулия+Бард',b:'Феликс+Чейзи',w:'Безмолвие отключает активы, залп по площади выкашивает строй до стаков.'},
 {a:'Джулия+Бард',b:'Бойд+Ривен',w:'Урон по площади обходит щиты и бьёт по всему гарнизону разом.'},
 {a:'Виктор+Джейкоб',b:'Джулия+Бард',w:'Контроль урона режет скилловый урон — стрелковая мета теряет главную силу.'},
 {a:'Чейзи+Виктор',b:'Джулия+Бард',w:'Наказывает стрелковые пачки: танк держит залп, ответка добивает.'},
 {a:'Бойд+Ривен',b:'Белла+Елена',w:'Против разового взрыва хватает живучести: один залп стену не убивает — и Бойд бьёт ответкой.'},
 {a:'Стелла+Сакура',b:'Миямото+Эдди',w:'Лечение и баффы переваривают ответный урон толпы в затяжном бою.'}
];
function renderCounters(){
  const el=$('cpTable');if(!el)return;
  let html='<tr><th>↓ бьёт · проигрывает →</th>'+SQUADS.map(s=>'<th>'+s+'</th>').join('')+'</tr>';
  SQUADS.forEach(a=>{
    html+='<tr><th>'+a+'</th>';
    SQUADS.forEach(b=>{
      if(a===b){html+='<td class="sc mut">—</td>';return;}
      const beat=COUNTERS.find(c=>c.a===a&&c.b===b);
      const lose=COUNTERS.find(c=>c.a===b&&c.b===a);
      const ci=SQUADS.indexOf(a)+'-'+SQUADS.indexOf(b);
      if(beat)html+='<td class="cp-cell beats" data-cp="'+ci+'">побеждает</td>';
      else if(lose)html+='<td class="cp-cell loses" data-cp="'+ci+'">проигрывает</td>';
      else html+='<td class="cp-cell mut">равно</td>';
    });
    html+='</tr>';
  });
  el.innerHTML=html;
  el.onclick=function(e){
    const td=e.target.closest('.cp-cell');if(!td)return;
    const pr=td.getAttribute('data-cp').split('-');
    if(!pr||pr.length<2)return;
    const a=SQUADS[+pr[0]],b=SQUADS[+pr[1]];
    const m=COUNTERS.find(c=>(c.a===a&&c.b===b)||(c.a===b&&c.b===a));
    alert(m?('«'+a+'» против «'+b+'»:\n\n'+m.w):'Явного преимущества нет — решают звёзды, войска и таланты.');
  };
}
renderCounters();

/* ---- Калькулятор состава марша под цель ---- */
const MARCH_PRESET={
 rally:{shares:{Пехота:34,Райдеры:33,Стрелки:33},lead:'Феликс+Чейзи (райдеры) или Стелла+Сакура (пехота)',note:'Подстройте под состав врага: контр-пик решает больше процентов. Баффы «к ралли» (Хэнк) усиливают удар.'},
 field:{shares:{Пехота:25,Райдеры:40,Стрелки:35},lead:'Чейзи+Рубина или Феликс+Джанет (скорость марша)',note:'В поле важна скорость: райдеры догоняют марши и уходят от преследования.'},
 bear:{shares:{Пехота:0,Райдеры:0,Стрелки:100},lead:'Джулия+Бард — урон-герои, не защитники',note:'Стрелки сильнее всего по Антпеду. Ограничьте ралли «только стрелки» (Боевой центр 20). Скаутните чужое убежище перед боем — Battle Fever +3% ATK.'},
 gar:{shares:{Пехота:50,Райдеры:15,Стрелки:35},lead:'Виктор+Джейкоб, Бойд+Ривен — гарнизонные скиллы',note:'Пехота держит стену, стрелки отстреливаются с неё. Лечащим героям место здесь.'},
 gather:{shares:{Райдеры:30,Стрелки:20,Транспорт:50},lead:'Александр Соколов, Крис, Джереми, Ся, Максин — сборщики',note:'Транспорт самый медленный, но везёт больше всего. Скорость марша (Джанет) экономит часы.'}
};
(function(){
  const sel=$('mc_hq');if(!sel)return;
  let opts='';
  for(let i=1;i<=25;i++)opts+='<option value="'+i+'"'+(i===20?' selected':'')+'>Штаб '+i+'</option>';
  sel.innerHTML=opts;
})();
function renderMarchComp(){
  const out=$('mc_out');if(!out)return;
  const goal=$('mc_goal').value||'rally',hq=Math.max(1,Math.min(25,+$('mc_hq').value||20));
  const pr=MARCH_PRESET[goal]||MARCH_PRESET.rally;
  const size=MARCH[hq][0],load=MARCH[hq][2];
  const types=['Пехота','Райдеры','Стрелки','Транспорт'].filter(t=>pr.shares[t]);
  out.innerHTML='<table><tr><th>Тип войск</th><th>Доля</th><th>Штук в марше</th></tr>'+
    types.map(t=>'<tr><td>'+t+'</td><td class="sc">'+pr.shares[t]+'%</td><td class="sc">'+fmt(Math.round(size*pr.shares[t]/100))+'</td></tr>').join('')+
    '<tr><td class="mut">Итого</td><td class="sc mut">'+types.reduce((s,t)=>s+pr.shares[t],0)+'%</td><td class="sc mut">'+fmt(size)+'</td></tr></table>'+
    '<p class="sm"><b>Груз марша:</b> '+fmt(load)+' (перевозится за один рейс)</p>'+
    '<p class="sm"><b>Лидер:</b> '+pr.lead+'</p><p class="sm mut">'+pr.note+'</p>';
}
if($('mc_goal'))$('mc_goal').onchange=renderMarchComp;
if($('mc_hq'))$('mc_hq').onchange=renderMarchComp;
renderMarchComp();

/* ---- Калькулятор осколков навыков и бейджей ранга ---- */
const SKILL_STEPS_LEG=[10,10,15,15,25,30,35,40,40,45,50,55,70,75,80,85]; /* 680 всего, dls-tools */
const RANK_STEPS_LEG=[3,9,31,150,375]; /* до 6★, dls-tools */
function renderAw(){
  const out=$('aw_out');if(!out)return;
  const mode=$('aw_mode').value||'skills',rar=$('aw_rar').value||'leg',day=+$('aw_day').value||10;
  const progressRow=$('aw_progressRow'),starsRow=$('aw_starsRow'),tgtRow=$('aw_tgtRow');
  if(mode==='skills'){
    progressRow.style.display='';starsRow.style.display='none';tgtRow.style.display='none';
    let total,label;
    if(rar==='leg'){total=680;label='Легендарный: всего 680 осколков (16 шагов).';}
    else if(rar==='colab'){total=1360;label='Коллаборационный легендарный: всего 1360 осколков (×2).';}
    else{total=440;label='Элитный: всего 440 фиолетовых осколков.';}
    const step=Math.max(0,Math.min(16,+$('aw_step').value||0));
    let remaining;
    if(rar==='leg')remaining=SKILL_STEPS_LEG.slice(step).reduce((a,b)=>a+b,0);
    else remaining=Math.round(total*(16-step)/16); /* оценка для элитных и коллабораций */
    out.innerHTML='<p class="sm">'+label+'</p><p class="sm">Пройдено шагов: <b>'+step+'</b> из 16 → осталось <b>'+fmt(remaining)+'</b> осколков.</p>'+
      '<p class="sm">По '+fmt(day)+' осколков в день это ≈ <b>'+Math.ceil(remaining/day)+'</b> дн.</p>'+
      (rar!=='leg'?'<p class="sm mut">Точная раскладка по шагам публиковалась только для обычных легендарных — остальное оценка.</p>':'');
  }else{
    progressRow.style.display='none';starsRow.style.display='';tgtRow.style.display='';
    const cur=Math.max(1,Math.min(5,+$('aw_cur').value||1)),tgt=Math.max(cur,Math.min(6,+$('aw_tgt').value||cur));
    if(rar==='elite'){
      out.innerHTML='<p class="sm">Элитные герои качаются фиолетовыми бейджами — заметно дешевле. Точная раскладка по шагам в открытых источниках не публиковалась; сообщество отмечает: элита пробуждается «сама» за несколько месяцев обычной игры.</p>';
    }else{
      let need=0;const steps=[];
      for(let s=cur;s<tgt;s++){need+=RANK_STEPS_LEG[s-1];steps.push(s+'→'+(s+1)+'★: '+RANK_STEPS_LEG[s-1]);}
      out.innerHTML='<p class="sm">Легендарные золотые бейджи, '+cur+'★ → '+tgt+'★:</p>'+
        (steps.length?'<p class="sm">'+steps.join(' · ')+'</p>':'<p class="sm">Уже на цели.</p>')+
        '<p class="sm">Итого нужно: <b>'+fmt(need)+'</b> бейджей. По '+fmt(day)+' в день ≈ <b>'+Math.ceil(need/day)+'</b> дн. Всего до 6★: 568 бейджей.</p>';
    }
  }
}
if($('aw_mode'))$('aw_mode').onchange=renderAw;
if($('aw_rar'))$('aw_rar').onchange=renderAw;
['aw_step','aw_cur','aw_tgt','aw_day'].forEach(id=>{if($(id))$(id).oninput=renderAw;});
renderAw();

/* ---- Планировщик звёзд чипов ---- */
const CHIP_SLOTS=['Мозг','Позвоночник','Левая рука','Правая рука','Левая нога','Правая нога'];
let csVals={cur:[5,5,5,4,4,3],tgt:[5,5,5,5,5,5]};
function csRender(which){
  const wrap=$(which==='cur'?'cs_cur':'cs_tgt');if(!wrap)return;
  wrap.innerHTML=CHIP_SLOTS.map((n,i)=>{
    const v=csVals[which][i];
    return '<div class="frow"><label>'+n+'</label><input type="number" min="0" max="5" value="'+v+'" data-cs="'+which+':'+i+'" style="max-width:80px"></div>';
  }).join('');
}
function csCalc(){
  const out=$('cs_out');if(!out)return;
  const sum=a=>a.reduce((x,y)=>x+y,0);
  const c=sum(csVals.cur),t=sum(csVals.tgt);
  let verdict;
  if(c<26)verdict='Сейчас ниже базы 26★ — сначала доберите до 26 (мозг/позвоночник/правая рука по 5).';
  else if(c<29)verdict='26★ — база. До 29★ прирост почти неощутим — вложения лучше в помощника.';
  else if(c<37)verdict='Мидгейм. 37★ дают около +6–7% урона — качайте только ключевых зверей.';
  else if(c<40)verdict='37★. Для ралли/гарнизона цель 40★ (около +10–11% урона).';
  else verdict='40★ — максимум целесообразных вложений: дальше отдача минимальная.';
  out.innerHTML='<p class="sm">Сумма сейчас: <b>'+c+'★</b> · цель: <b>'+t+'★</b> · дельта: <b>+'+(t-c)+'★</b></p>'+
    '<p class="sm">'+verdict+'</p>'+
    '<p class="sm mut">Оценки отдачи — по сводкам сообщества (26/29/37/40★). Качайте мозг → позвоночник → правая рука, левая рука последней.</p>';
}
document.addEventListener('input',e=>{
  const d=(e.target.getAttribute('data-cs')||'').split(':');
  if(d.length!==2)return;
  const v=Math.max(0,Math.min(5,+e.target.value||0));
  csVals[d[0]][+d[1]]=v;csCalc();
});
csRender('cur');csRender('tgt');csCalc();

/* ---- Экспорт пачки картинкой ---- */
(function(){
  const btn=$('sqExport');if(!btn)return;
  btn.onclick=function(){
    const L=HEROES.find(h=>h.id==+($('sqL').value||0));
    if(!L){alert('Сначала выберите лидера пачки.');return;}
    const H1=HEROES.find(h=>h.id==+($('sqH1').value||0));
    const H2=HEROES.find(h=>h.id==+($('sqH2').value||0));
    const goal=$('sqGoal')?$('sqGoal').value:'';
    const outText=(($('sqOut').innerText||'').split('\n').map(s=>s.trim()).filter(Boolean)).slice(0,14);
    const cv=document.createElement('canvas');cv.width=900;cv.height=560;
    const g=cv.getContext('2d');
    g.fillStyle='#14161a';g.fillRect(0,0,900,560);
    g.fillStyle='#f0a832';g.fillRect(0,0,900,4);
    g.font='bold 30px Arial';g.fillStyle='#f0a832';g.fillText('Моя пачка — Doomsday Guide',30,60);
    g.font='15px Arial';g.fillStyle='#9aa3af';g.fillText('Создатель R҉u҉s҉O҉B҉R · Цель: '+goal,30,90);
    const rows=[['Лидер',L.n+' ('+L.b+')']];
    if(H1)rows.push(['Помощник 1',H1.n+' ('+H1.b+')']);
    if(H2)rows.push(['Помощник 2',H2.n+' ('+H2.b+')']);
    g.font='bold 20px Arial';
    rows.forEach((r,i)=>{g.fillStyle='#e8e6e1';g.fillText(r[0]+':  '+r[1],30,140+i*34);});
    g.font='15px Arial';
    let y=140+rows.length*34+20;
    outText.forEach(line=>{
      if(y>530)return;
      g.fillStyle=line.indexOf('—')===0?'#9aa3af':'#e8e6e1';
      g.fillText(line.length>80?line.slice(0,78)+'…':line,30,y);y+=24;
    });
    const a=document.createElement('a');
    a.download='doomsday-pack.png';
    a.href=cv.toDataURL('image/png');
    if(window.pywebview&&window.pywebview.api)alert('Картинка скачается как файл doomsday-pack.png.');
    a.click();
  };
})();

/* ---- Светлая тема ---- */
(function(){
  const btn=$('themeBtn');if(!btn)return;
  const TKEY='dls_theme_v1';
  if(localStorage.getItem(TKEY)==='light'){document.body.classList.add('light');btn.textContent='🌙';}
  btn.onclick=function(){
    const light=document.body.classList.toggle('light');
    try{localStorage.setItem(TKEY,light?'light':'dark');}catch(e){}
    btn.textContent=light?'🌙':'☀️';
  };
})();

/* ================= Обратная связь (бета) ================= */
const FB_TYPES=[['Контент: не хватает','гайд, герой, зверь, раздел — чего не хватает'],['Ошибка в данных','неверное число, скилл, название, тир'],['Баг приложения','что-то не работает или отображается сломанным'],['Идея / улучшение','новая фича, калькулятор, удобство']];
const FB_SECTIONS=['Герои','Связки героев','Звери','Рейды','Таланты','Механики','Калькуляторы','Ивенты','Коды','Чеклист','Интерфейс/поиск','Другое'];
let fbw={step:1,type:'',section:'',rate:0,text:'',nick:''};
try{const sv=localStorage.getItem('fbDraft');if(sv){const o=JSON.parse(sv)||{};fbw=Object.assign(fbw,o);fbw.step=1;}}catch(e){}
function fbSave(){try{localStorage.setItem('fbDraft',JSON.stringify(fbw));}catch(e){}}
function fbEl(tag,cls,txt){const e=document.createElement(tag);if(cls)e.className=cls;if(txt!=null)e.textContent=txt;return e;}
function fbToast(msg){const t=$('fbToast');if(!t)return;t.textContent=msg;t.classList.add('on');setTimeout(function(){t.classList.remove('on');},1800);}
function fbCopy(txt){const done=function(){fbToast('Скопировано! Вставьте в issue или отправьте создателю');};
  try{
    if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(txt).then(done,done);}
    else{const ta=document.createElement('textarea');ta.value=txt;document.body.appendChild(ta);ta.select();document.execCommand('copy');document.body.removeChild(ta);done();}
  }catch(e){fbToast('Не удалось скопировать');}}
function fbText(){
  const stars=fbw.rate?('\u2605'.repeat(fbw.rate)+'\u2606'.repeat(5-fbw.rate)+' ('+fbw.rate+'/5)'):'не указана';
  return 'Тип: '+fbw.type+'\nРаздел: '+fbw.section+'\nОценка: '+stars+'\n\n'+fbw.text.trim()+'\n\nНик: '+(fbw.nick.trim()||'анонимно')+'\nВерсия: '+APP_VERSION_FALLBACK+' (авто)';
}
function fbTitle(){return '[Бета] '+fbw.type+' — '+fbw.section;}
function fbValid(n){return n===1?!!fbw.type:n===2?!!fbw.section:n===3?true:fbw.text.trim().length>=3;}
function fbOptRow(body,items,key){
  items.forEach(function(it){
    const val=it[0],sub=it[1]||'';
    const b=fbEl('button','fbopt'+(fbw[key]===val?' sel':''));
    b.appendChild(fbEl('b',null,val));
    if(sub)b.appendChild(fbEl('span',null,sub));
    b.addEventListener('click',function(){fbw[key]=val;fbSave();fbRender();});
    body.appendChild(b);
  });
}
function fbwHasPyTg(){
  try{return !!(window.pywebview&&window.pywebview.api&&typeof window.pywebview.api.tg_send==='function');}catch(e){return false;}
}
function fbwNoToken(direct){
  direct.disabled=false;
  direct.textContent='\u26A0\uFE0F Прямая отправка — только в приложении (exe). Обновите его или используйте кнопки ниже';
}
function fbwSend(direct){
  direct.disabled=true;direct.textContent='\u23F3 Отправляю…';
  if(proxyOn()){
    return proxyPost('/feedback',{text:fbText()}).then(function(r){return r.json().catch(function(){return {};}).then(function(j){
      if(r.ok&&j.ok){
        fbw={step:1,type:'',section:'',rate:0,text:'',nick:''};fbSave();fbRender();
        const ok=fbEl('div','', '\u2705 Отзыв отправлен создателю! Спасибо! \uD83D\uDC9B');
        ok.style.color='var(--acc)';ok.style.fontWeight='bold';ok.style.margin='8px 0';
        const body=$('fbBody');body.insertBefore(ok,body.firstChild);
      }else{direct.disabled=false;direct.textContent=(r.status===429?'\u26A0\uFE0F Слишком часто — подождите несколько минут':'\u26A0\uFE0F Не отправилось (HTTP '+r.status+')');}
    });});
  }
  if(!fbwHasPyTg()){fbwNoToken(direct);return;}
  return window.pywebview.api.tg_send(fbText()).then(function(res){
    if(res&&res.ok){
      fbw={step:1,type:'',section:'',rate:0,text:'',nick:''};fbSave();fbRender();
      const ok=fbEl('div','', '\u2705 Отзыв отправлен создателю! Спасибо! \uD83D\uDC9B');
      ok.style.color='var(--acc)';ok.style.fontWeight='bold';ok.style.margin='8px 0';
      const body=$('fbBody');body.insertBefore(ok,body.firstChild);
    }else{
      direct.disabled=false;direct.textContent='\u26A0\uFE0F Не отправилось: '+((res&&res.error)||'неизвестная ошибка');
    }
  }).catch(function(){
    direct.disabled=false;direct.textContent='\u26A0\uFE0F Нет сети — попробуйте ещё раз';
  });
}
function fbRender(){
  const chips=$('fbChips'),body=$('fbBody'),nav=$('fbNav');
  if(!chips)return;
  chips.innerHTML='';body.innerHTML='';nav.innerHTML='';
  [['1','Тип'],['2','Раздел'],['3','Оценка'],['4','Описание']].forEach(function(s,i){
    const n=i+1;
    const c=fbEl('button','fbchip'+(fbw.step===n?' cur':(n<fbw.step?' done':'')),((n<fbw.step)?'\u2713 ':'')+s[0]+'. '+s[1]);
    if(n<=fbw.step)c.addEventListener('click',function(){fbw.step=n;fbSave();fbRender();});
    chips.appendChild(c);
  });
  if(fbw.step===1){
    body.appendChild(fbEl('h3',null,'Шаг 1. Что вы хотите сообщить?'));
    fbOptRow(body,FB_TYPES,'type');
  }else if(fbw.step===2){
    body.appendChild(fbEl('h3',null,'Шаг 2. К какому разделу относится?'));
    fbOptRow(body,FB_SECTIONS.map(function(x){return [x];}),'section');
  }else if(fbw.step===3){
    body.appendChild(fbEl('h3',null,'Шаг 3. Как оцениваете приложение в целом?'));
    const row=fbEl('div','fbchips');
    for(let i=1;i<=5;i++){
      const b=fbEl('button','fbchip'+(fbw.rate>=i?' cur':''),'\u2605'.repeat(i)+'\u2606'.repeat(5-i));
      b.addEventListener('click',function(){fbw.rate=i;fbSave();fbRender();});
      row.appendChild(b);
    }
    body.appendChild(row);
    body.appendChild(fbEl('p','sm mut','Оценка необязательна — можно просто нажать «Далее».'));
  }else{
    body.appendChild(fbEl('h3',null,'Шаг 4. Опишите подробнее'));
    const ta=document.createElement('textarea');ta.className='fbInp';ta.placeholder='Что добавить или изменить? Что именно не работает? (минимум 3 символа)';
    ta.value=fbw.text;ta.addEventListener('input',function(){fbw.text=ta.value;fbSave();});
    body.appendChild(ta);
    body.appendChild(fbEl('div','sm','Ваш ник и регион (необязательно):'));
    const inp=document.createElement('input');inp.className='fbInp';inp.placeholder='Например: RusOBR, 476 регион';
    inp.value=fbw.nick;inp.addEventListener('input',function(){fbw.nick=inp.value;fbSave();});
    body.appendChild(inp);
    const sendW=fbEl('div','fbchips');
    var direct=fbEl('button','fbchip cur','\uD83D\uDCE8 Отправить отзыв');
    direct.addEventListener('click',function(){
      if(fbw.text.trim().length<3){direct.textContent='\u270F\uFE0F Сначала опишите подробнее (минимум 3 символа)';return;}
      fbwSend(direct);
    });
    function fbwSyncBtn(){
      const ok=fbw.text.trim().length>=3;
      direct.style.opacity=ok?'1':'.45';
      direct.style.pointerEvents=ok?'auto':'none';
    }
    fbwSyncBtn();
    ta.addEventListener('input',fbwSyncBtn);
    sendW.appendChild(direct);
    /* Запасные способы: GitHub issue и копирование — работают всегда, без Telegram */
    const gh=fbEl('button','fbchip','🐙 Открыть GitHub');
    gh.title='Создаст готовый issue в репозитории — останется нажать Submit new issue';
    gh.addEventListener('click',function(){
      if(fbw.text.trim().length<3){fbToast('Сначала опишите подробнее (минимум 3 символа)');return;}
      const url='https://github.com/Rus12325/doomsday-guide/issues/new?title='+encodeURIComponent(fbTitle())+'&body='+encodeURIComponent(fbText());
      window.open(url,'_blank','noopener');
    });
    sendW.appendChild(gh);
    const cp=fbEl('button','fbchip','📋 Скопировать отзыв');
    cp.addEventListener('click',function(){
      if(fbw.text.trim().length<3){fbToast('Сначала опишите подробнее (минимум 3 символа)');return;}
      fbCopy(fbTitle()+'\n\n'+fbText());
    });
    sendW.appendChild(cp);
    body.appendChild(sendW);
    body.appendChild(fbEl('div','sm',fbw.type+' → '+fbw.section+'. Предпросмотр отзыва:'));
    body.appendChild(fbEl('div','fbprev',fbText()));
  }
  if(fbw.step>1){
    const back=fbEl('button','fbchip','\u2190 Назад');
    back.addEventListener('click',function(){fbw.step--;fbSave();fbRender();});
    nav.appendChild(back);
  }
  if(fbw.step<4){
    const next=fbEl('button','fbchip cur','Далее \u2192');
    if(!fbValid(fbw.step)){next.style.opacity='.4';next.style.pointerEvents='none';}
    next.addEventListener('click',function(){fbw.step++;fbSave();fbRender();});
    nav.appendChild(next);
  }
}
if($('fbChips')&&$('fbChips').appendChild)fbRender();

/* ================= AI-помощник (Groq) ================= */
const AI_MODEL='openai/gpt-oss-120b';
const AI_SYSTEM='Ты — дружелюбный эксперт-помощник внутри фан-справочника «Doomsday Guide» по игре Doomsday: Last Survivors (IGG). '+
 'Отвечай ТОЛЬКО на русском языке, кратко и по делу (до 150 слов, списками где уместно). '+
 'Помогай по игре: герои и связки, ветки войск (пехота/райдеры/стрелки), звери и чипы, рейды (Антпед, Помпеи, Запретная зона, Био-безумие), ивенты, экономика, building. '+
 'Помогай по справочнику: вкладки (Главная, Герои, Связки героев, Звери, Рейды, Таланты, Механики, Калькуляторы, Ивенты, Чеклист, Гайды, Сообщества, Коды, Обратная связь), Ctrl+K — поиск, калькуляторы, отправка отзывов. '+
 'Если не уверен в точных числах — честно скажи и посоветуй вкладку справочника. Ты не поддержка IGG. '+
 'ОБЯЗАТЕЛЬНО опирайся на БАЗУ ЗНАНИЙ из второго system-сообщения: точные проценты, коэффициенты, тиры и названия скиллов бери ТОЛЬКО из неё. '+
 'Связки и партнёров перечисляй только те, что есть в базе; если нужных данных в базе нет — так и скажи и посоветуй вкладку справочника, не выдумывай числа и не добавляй героев из своей памяти.';
function aiNorm(s){return String(s||'').toLowerCase().replace(/\u0451/g,'\u0435');}
function aiHeroCard(h){
  let t='ГЕРОЙ '+h.n+' ('+(h.en||'')+') — '+h.b+', тир '+h.tier+', '+(h.rar||'')+', роль: '+(h.role||'—')+'.';
  if(h.note)t+=' '+h.note;
  if(h.f)t+=' Фракция: '+h.f+'.';
  if(h.pr)t+=' Порядок прокачки скиллов: '+h.pr+'.';
  if(h.ep&&h.ep!=='—')t+=' Прозвище в игре: '+h.ep+'.';
  if(h.sk&&h.sk.length)t+='\nСкилы:\n'+h.sk.map(function(x,i){return (i+1)+'. '+x[0]+' — '+x[1];}).join('\n');
  return t;
}
function aiPairText(p){
  let t='● '+p.l+' + '+p.a+' ('+p.b+', тир '+p.t+') — '+p.w;
  if(p.why)t+='\nПочему вместе: '+p.why;
  if(p.pl&&p.pl.length)t+='\nПлюсы:\n- '+p.pl.join('\n- ');
  if(p.mi&&p.mi.length)t+='\nМинусы:\n- '+p.mi.join('\n- ');
  return t;
}
function aiBeastText(p){
  let t='● ЗВЕРИ: '+p.l+' + '+p.s+' ('+(p.e||'')+') — '+p.r;
  if(p.why)t+='\nПочему: '+p.why;
  if(p.pl&&p.pl.length)t+='\nПлюсы:\n- '+p.pl.join('\n- ');
  if(p.mi&&p.mi.length)t+='\nМинусы:\n- '+p.mi.join('\n- ');
  return t;
}
function aiCards(){
  const out=[];let nodes=[];
  try{nodes=[].slice.call(document.querySelectorAll('.card'));}catch(e){return out;}
  nodes.forEach(function(c){
    if(!c||!c.textContent)return;
    const t=String(c.textContent).replace(/\s+/g,' ').trim();
    if(t.length>80)out.push(t);
  });
  return out;
}
function aiKB(q){
  q=aiNorm(q);
  const parts=[];
  try{
    // список героев — всегда
    parts.push('СПИСОК ГЕРОЕВ (имя (англ) — ветка, тир, редкость, роль):\n'+HERO_DATA.map(function(h){return h.n+' ('+(h.en||'')+') — '+h.b+', тир '+h.tier+', '+(h.rar||'')+', '+(h.role||'');}).join('\n'));
    // упомянутые герои — полные карточки
    const hs=HERO_DATA.filter(function(h){
      if(q.indexOf(aiNorm(h.n))>=0)return true;
      const en=aiNorm(h.en);
      return en&&en.length>2&&q.indexOf(en)>=0;
    });
    hs.slice(0,4).forEach(function(h){parts.push(aiHeroCard(h));});
    // связки героев
    if(typeof PAIRS!=='undefined'&&PAIRS.length){
      const pm=PAIRS.filter(function(p){return q.indexOf(aiNorm(p.l))>=0||q.indexOf(aiNorm(p.a))>=0;});
      const pairTopic=/связк|пар[аеуы]|дуэт|пачк|состав|синерг|команд|с кем/.test(q);
      const showP=pm.length?pm:(pairTopic?PAIRS:[]);
      if(showP.length)parts.push('СВЯЗКИ ГЕРОЕВ:\n'+showP.slice(0,8).map(aiPairText).join('\n\n'));
    }
    // звери
    if(typeof BEAST_PAIRS!=='undefined'&&BEAST_PAIRS.length){
      const bm=BEAST_PAIRS.filter(function(p){return q.indexOf(aiNorm(p.l))>=0||q.indexOf(aiNorm(p.s))>=0;});
      const beastTopic=/звер|чип|помощник|гарнизон|поле.*звер|звер.*поле|антипед|антпед/.test(q);
      const showB=bm.length?bm:(beastTopic?BEAST_PAIRS:[]);
      if(showB.length)parts.push('ПАРЫ ЗВЕРЕЙ:\n'+showB.slice(0,6).map(aiBeastText).join('\n\n'));
    }
    if(typeof BEAST_CHIPS_WHO!=='undefined'&&BEAST_CHIPS_WHO.length&&/чип/.test(q)){
      parts.push('КАКИЕ ЧИПЫ КОМУ:\n'+BEAST_CHIPS_WHO.map(function(r){return '- '+r.join(' | ');}).join('\n'));
    }
    // поиск по карточкам гайдов (механики, рейды, гайды, калькуляторы)
    const words=q.split(/[^a-z0-9\u0430-\u044F]+/).filter(function(w){return w.length>=4;});
    if(words.length){
      aiCards().map(function(t){
        let sc=0;
        words.forEach(function(w){if(t.indexOf(w)>=0)sc++;});
        return {t:t,sc:sc};
      }).filter(function(x){return x.sc>0;})
        .sort(function(a,b){return b.sc-a.sc;})
        .slice(0,3)
        .forEach(function(x){parts.push('ИЗ СПРАВОЧНИКА ('+x.sc+' совпад.): '+x.t.slice(0,1200));});
    }
  }catch(e){}
  return parts.join('\n\n').slice(0,20000);
}
let aiHist=[];let aiBusy=false;let aiReady=false;
function aiHasPy(){
  try{return !!(window.pywebview&&window.pywebview.api&&typeof window.pywebview.api.ai_chat==='function');}catch(e){return false;}
}
function aiRender(role,text){
  const log=$('aiLog');if(!log)return;
  const d=fbEl('div','aimsg '+(role==='user'?'user':role==='err'?'err':'bot'),text);
  log.appendChild(d);log.scrollTop=log.scrollHeight;
  return d;
}
function aiInit(){
  if(aiReady)return;aiReady=true;
  const inp=$('aiInp'),send=$('aiSend');
  if(!inp)return;
  const doSend=function(){aiSendMsg();};
  send.addEventListener('click',doSend);
  inp.addEventListener('keydown',function(e){if(e.key==='Enter'){e.preventDefault();doSend();}});
  $('aiClear').addEventListener('click',function(){
    aiHist=[];
    $('aiLog').innerHTML='';
    aiRender('bot','Переписка очищена. Спрашивай! 👋');
  });
  if(!proxyOn()&&!aiHasPy())aiRender('err','⚠️ AI-чат доступен только в приложении (exe-версия) или через прокси.');
}
async function aiSendMsg(){
  if(aiBusy)return;
  const inp=$('aiInp'),send=$('aiSend');
  const q=(inp.value||'').trim();
  if(!q)return;
  aiRender('user',q);
  inp.value='';aiBusy=true;send.disabled=true;send.textContent='…думает';
  const th=aiRender('bot','⏳ Думаю…');
  aiHist.push({role:'user',content:q});
  try{
    let msgs=[{role:'system',content:AI_SYSTEM}];
    const kb=aiKB(q);
    if(kb)msgs.push({role:'system',content:'БАЗА ЗНАНИЙ справочника Doomsday Guide (используй эти данные как источник истины):\n'+kb});
    msgs=msgs.concat(aiHist.slice(-12));
    if(msgs.length>30)msgs=msgs.slice(0,30);
    msgs=msgs.map(m=>({role:m.role,content:String(m.content||'').slice(0,8000)}));
    let ans='';
    if(proxyOn()){
      const r=await proxyPost('/ai',{messages:msgs});
      const j=await r.json();
      ans=(j.choices&&j.choices[0]&&j.choices[0].message&&j.choices[0].message.content)||'';
      if(!r.ok||!ans){th.remove();aiHist.pop();aiRender('err','⚠️ Не получилось: '+((j.error&&j.error.message)||('HTTP '+r.status)));return;}
    }else if(aiHasPy()){
      const res=await window.pywebview.api.ai_chat(msgs,AI_MODEL);
      if(res&&res.ok)ans=res.text||'';
      else{th.remove();aiHist.pop();aiRender('err','⚠️ Не получилось: '+((res&&res.error)||'неизвестная ошибка'));return;}
    }else{
      th.remove();aiHist.pop();aiRender('err','⚠️ AI-чат доступен только в приложении (exe-версия).');return;
    }
    th.remove();
    aiHist.push({role:'assistant',content:ans});
    aiHist=aiHist.slice(-12);
    aiRender('bot',ans.trim());
  }catch(e){
    th.remove();
    aiHist.pop();aiRender('err','⚠️ Нет связи с AI. Проверьте интернет и попробуйте ещё раз.');
  }finally{
    aiBusy=false;send.disabled=false;send.textContent='Отправить';
  }
}
if($('aiLog')&&$('aiLog').appendChild)aiInit();
