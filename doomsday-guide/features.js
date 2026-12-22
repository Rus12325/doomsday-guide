/* ================= v1.8.0: Мои инструменты ================= */
/* Трекер героев, Моя пачка, Сравнение, Дневник рейдов, Викторина,
   Напоминания (планировщик ивентов), Альянс, FAQ, экспорт, Ctrl+F, тосты */

const FKEYS={mh:'ddMyHeroes',sq:'ddSquad',di:'ddDiary',al:'ddAlliance',alEv:'ddAlEvents',pl:'ddPlan',qz:'ddQuizBest',fs:'ddFont'};
function fLoad(k,d){try{const v=JSON.parse(localStorage.getItem(k));return v==null?d:v;}catch(e){return d;}}
function fSave(k,v){try{localStorage.setItem(k,JSON.stringify(v));}catch(e){}}
/* Имя из связок может быть коротким («Тандер», «Виктор») — ищем точное, затем по первому слову */
function hByN(n){return HERO_DATA.find(function(x){return x.n===n;})||HERO_DATA.find(function(x){return x.n.split(' ')[0]===n;});}
function hIs(h,n){return !!h&&(h.n===n||h.n.split(' ')[0]===n);}
/* v1.8.1: дубль Тандера Питерсона (9006) слит в клиентский id 1081 — переносим сохранённые данные */
(function(){try{
  const mh=JSON.parse(localStorage.getItem('ddMyHeroes')||'null');
  if(mh&&mh['9006']!=null){if(mh['1081']==null)mh['1081']=mh['9006'];delete mh['9006'];localStorage.setItem('ddMyHeroes',JSON.stringify(mh));}
  ['ddSquad','dls_favs_v2'].forEach(function(k){const s=localStorage.getItem(k);if(s&&/\b9006\b/.test(s))localStorage.setItem(k,s.replace(/\b9006\b/g,'1081'));});
}catch(e){}})();
function F$(id){return document.getElementById(id);}
function fEl(tag,cls,txt){const e=document.createElement(tag);if(cls)e.className=cls;if(txt!=null)e.textContent=txt;return e;}
function fEsc(s){return String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;');}
function fVer(){return (typeof APP_VERSION_FALLBACK!=='undefined')?APP_VERSION_FALLBACK:'1.10.0';}

/* ---- тосты ---- */
let ddToastTimer=null;
function showToast(title,msg,ms){
  const t=F$('ddToast');if(!t)return;
  t.innerHTML='';
  t.appendChild(fEl('b',null,title));
  t.appendChild(fEl('div',null,msg));
  t.style.display='block';
  if(ddToastTimer)clearTimeout(ddToastTimer);
  ddToastTimer=setTimeout(function(){t.style.display='none';},ms||6000);
}

/* ---- экспорт в файл ---- */
function downloadText(name,text){
  try{
    const a=document.createElement('a');
    a.href=URL.createObjectURL(new Blob(["\uFEFF"+text],{type:'text/plain;charset=utf-8'}));
    a.download=name;a.click();
    showToast('Экспорт','Файл '+name+' скачан.');
  }catch(e){showToast('Экспорт','Не получилось скачать файл: '+e.message);}
}

/* ---- общие контролы ---- */
function heroSorted(){return HERO_DATA.slice().sort(function(a,b){return a.n.localeCompare(b.n,'ru');});}
function fillHeroSelect(sel,placeholder){
  sel.innerHTML='';
  if(placeholder!=null){const o=fEl('option',null,placeholder);o.value='';sel.appendChild(o);}
  heroSorted().forEach(function(h){
    const o=fEl('option',null,h.n+' — '+h.b+', тир '+h.tier);
    o.value=String(h.id);sel.appendChild(o);
  });
}
const TIER_SCORE={S:4,A:3,B:2,C:1};
function tierPill(t){return '<span class="pill'+(t==='S'?' tS':'')+'">тир '+fEsc(t)+'</span>';}

/* ================= АЛЬЯНС ================= */
let alliance=fLoad(FKEYS.al,[]);
let alEvents=fLoad(FKEYS.alEv,['Антпед','Помпеи','Запретная зона','Био-безумие','Поиск зверя']);
let alEvSel='';
let alEdit=null;
function alSave(){fSave(FKEYS.al,alliance);}
function alEvSave(){fSave(FKEYS.alEv,alEvents);}
function alEvNum(v){
  const t=String(v==null?'':v).replace(/\s+/g,'').toUpperCase();
  const m=t.match(/^([0-9.,]+)([KMB])?$/);
  if(!m)return null;
  let num=m[1];
  if(num.indexOf(',')>=0){
    /* 12,345 и 1,234,567 — разделители тысяч; 3,2K — десятичная запятая */
    if(/^\d{1,3}(,\d{3})+$/.test(num))num=num.replace(/,/g,'');
    else num=num.replace(/,/g,'.');
  }
  const n=parseFloat(num);
  if(!isFinite(n))return null;
  return Math.round(n*(m[2]==='K'?1e3:m[2]==='M'?1e6:m[2]==='B'?1e9:1));
}
function alEvFmt(n){
  const f=function(d){return String(parseFloat((n/d).toFixed(2)));};
  if(n>=1e9)return f(1e9)+'B';
  if(n>=1e6)return f(1e6)+'M';
  if(n>=1e4)return f(1e3)+'K';
  return String(n);
}
function alEvCur(){if(alEvents.indexOf(alEvSel)<0)alEvSel=alEvents[0]||'';return alEvSel;}
function alEvSet(m,ev,val){
  if(!m.ev)m.ev={};
  if(val==null||String(val).trim()==='')delete m.ev[ev];
  else m.ev[ev]=String(val).trim();
  alSave();
}
function alEvAdd(name){
  name=String(name||'').trim();
  if(!name)return;
  if(alEvents.some(function(x){return x.toLowerCase()===name.toLowerCase();})){showToast('Альянс','Такой ивент уже есть.');return;}
  alEvents.push(name);alEvSel=name;alEvSave();alRender();
}
function alEvDel(name){
  if(!confirm('Удалить ивент «'+name+'» и все его результаты?'))return;
  alEvents=alEvents.filter(function(x){return x!==name;});
  alliance.forEach(function(m){if(m.ev)delete m.ev[name];});
  if(alEvSel===name)alEvSel='';
  alEvSave();alSave();alRender();
}
function alEvClear(){
  const ev=alEvCur();if(!ev)return;
  if(!confirm('Очистить все результаты ивента «'+ev+'»?'))return;
  alliance.forEach(function(m){if(m.ev)delete m.ev[ev];});
  alSave();alRender();
}
function alEvRender(){
  const bar=F$('alEvBar'),tbl=F$('alEvTable');
  if(!bar||!tbl)return;
  alEvCur();
  bar.innerHTML=alEvents.map(function(ev){return '<span class="fbchip'+(ev===alEvSel?' cur':'')+'" data-ev="'+fEsc(ev)+'" title="Показать результаты ивента">'+fEsc(ev)+'</span>';}).join('')
    +(alEvSel?'<span class="fbchip xdel" data-evdel="1" title="Удалить выбранный ивент и его результаты">🗑</span><span class="fbchip" data-evclear="1" title="Очистить очки выбранного ивента">🧹</span>':'')
    +'<input id="alEvNew" class="fbInp" style="width:150px;margin:0" placeholder="Новый ивент">'
    +'<button class="fbchip cur" data-evadd="1" title="Добавить ивент">➕</button>';
  [].forEach.call(bar.querySelectorAll('[data-ev]'),function(el){el.addEventListener('click',function(){alEvSel=el.getAttribute('data-ev');alRender();});});
  const delB=bar.querySelector('[data-evdel]');if(delB)delB.addEventListener('click',function(){if(alEvSel)alEvDel(alEvSel);});
  const clrB=bar.querySelector('[data-evclear]');if(clrB)clrB.addEventListener('click',alEvClear);
  const addB=bar.querySelector('[data-evadd]');if(addB)addB.addEventListener('click',function(){const nw=F$('alEvNew');alEvAdd(nw?nw.value:'');});
  const nw=bar.querySelector('#alEvNew');if(nw)nw.addEventListener('keydown',function(e){if(e.key==='Enter')alEvAdd(nw.value);});
  if(!alEvSel){tbl.innerHTML='<p class="sm mut">Добавь ивент (например «Антпед»), чтобы записывать результаты участников.</p>';return;}
  if(!alliance.length){tbl.innerHTML='<p class="sm mut">Сначала добавь участников в список ниже.</p>';return;}
  const rows=alliance.map(function(m){return {m:m,v:m.ev&&m.ev[alEvSel]!=null?String(m.ev[alEvSel]):'',num:alEvNum(m.ev&&m.ev[alEvSel])};});
  rows.sort(function(a,b){
    if(a.num==null&&b.num==null)return a.m.n.localeCompare(b.m.n,'ru');
    if(a.num==null)return 1;
    if(b.num==null)return -1;
    return b.num-a.num||a.m.n.localeCompare(b.m.n,'ru');
  });
  const medals=['🥇','🥈','🥉'];
  const withNum=rows.filter(function(r){return r.num!=null;});
  const sum=withNum.reduce(function(s,r){return s+r.num;},0);
  let h='<div class="itemrow" style="font-weight:600"><span>Участник</span><span>Результат: '+fEsc(alEvSel)+'</span></div>';
  rows.forEach(function(r,i){
    h+='<div class="itemrow">'
      +'<span>'+(r.num!=null?(medals[i]||('<span class="mut sm">'+(i+1)+'.</span>')):'<span class="mut sm">—</span>')+' <b>'+fEsc(r.m.n)+'</b></span>'
      +'<input class="fbInp alEv-v" value="'+fEsc(r.v)+'" inputmode="decimal" style="width:130px;margin:0" placeholder="—">'
      +'</div>';
  });
  h+='<p class="sm mut">С результатом: '+withNum.length+' из '+alliance.length+'. Сумма: '+(withNum.length?alEvFmt(sum):'—')+(withNum.length>1?' (средний '+alEvFmt(Math.round(sum/withNum.length))+')':'')+'. Можно вводить 12345, 12.5K или 3.2M.</p>';
  tbl.innerHTML=h;
  [].forEach.call(tbl.querySelectorAll('.alEv-v'),function(inp,i){
    inp.addEventListener('change',function(){
      const m=rows[i].m;
      alEvSet(m,alEvSel,inp.value);
      const bad=inp.value.trim()&&alEvNum(inp.value)==null;
      alRender();
      if(bad)showToast('Альянс','Не похоже на число. Можно так: 12345, 12.5K, 3.2M');
    });
  });
}
function alBdShort(bd){
  if(!bd)return '—';
  const p=String(bd).split('-');
  return p.length>=3?p[2]+'.'+p[1]:(p.length===2?p[1]+'.'+p[0]:bd);
}
function alUpcoming(now,days){
  now=now||new Date();
  const lim=(days||60)*86400000;
  const out=[];
  alliance.forEach(function(m){
    if(!m.bd)return;
    const p=String(m.bd).split('-');
    if(p.length<3)return;
    const mm=+p[1],dd=+p[2];
    let next=new Date(now.getFullYear(),mm-1,dd);
    if(next<new Date(now.getFullYear(),now.getMonth(),now.getDate()))next=new Date(now.getFullYear()+1,mm-1,dd);
    const left=next-new Date(now.getFullYear(),now.getMonth(),now.getDate());
    if(left<=lim)out.push({m:m,next:next,inDays:Math.round(left/86400000)});
  });
  out.sort(function(a,b){return a.inDays-b.inDays;});
  return out;
}
function alBdTick(now){
  now=now||new Date();
  const t=new Date(now.getFullYear(),now.getMonth(),now.getDate());
  const out=[];
  alliance.forEach(function(m){
    if(!m.bd)return;
    const p=String(m.bd).split('-');if(p.length<3)return;
    const d=new Date(now.getFullYear(),+p[1]-1,+p[2]);
    const diff=Math.round((d-t)/86400000);
    if(diff===0){out.push({m:m,when:'сегодня'});showToast('🎂 День рождения!','У '+m.n+' ('+m.t+', '+m.r+') сегодня день рождения! Не забудь поздравить.',10000);}
    else if(diff===1){out.push({m:m,when:'завтра'});showToast('🎂 Завтра ДР','У '+m.n+' ('+m.t+', '+m.r+') завтра день рождения.',10000);}
  });
  return out;
}
function alSummary(){
  const cT={},cR={};let noBd=0;
  alliance.forEach(function(m){cT[m.t]=(cT[m.t]||0)+1;cR[m.r]=(cR[m.r]||0)+1;if(!m.bd)noBd++;});
  const parts=['Пехота: <b>'+(cT['Пехота']||0)+'</b>','Стрелки: <b>'+(cT['Стрелки']||0)+'</b>','Райдеры: <b>'+(cT['Райдеры']||0)+'</b>','Поле: <b>'+(cR['Поле']||0)+'</b>','Гарнизон: <b>'+(cR['Гарнизон']||0)+'</b>','Осадник: <b>'+(cR['Осадник']||0)+'</b>'];
  let s='<p class="sm">Всего: <b>'+alliance.length+'</b>. '+parts.map(function(x){return '<span class="pill">'+x+'</span>';}).join('')+'</p>';
  const ld=alliance.filter(function(m){return m.ld;});
  s+='<p class="sm">Ведут сборы: <b>'+ld.length+'</b>'+(ld.length?' ('+ld.map(function(m){return fEsc(m.n);}).join(', ')+')':'')+'.</p>';
  const miss=['Пехота','Стрелки','Райдеры'].filter(function(b){return alliance.length>=6&&!ld.some(function(m){return m.t===b;});});
  if(miss.length&&alliance.length>=6)s+='<p class="sm mut">Нет лидера сборов в ветке: '+miss.join(', ')+' — подумайте, кого назначить.</p>';
  if(noBd)s+='<p class="sm mut">Без даты рождения: '+noBd+' — добавь, чтобы приходили напоминания.</p>';
  return s;
}
function alRender(){
  alEvRender();
  F$('alSummary').innerHTML=alliance.length?alSummary():'<p class="sm mut">Пока пусто. Добавь первого игрока.</p>';
  const bd=F$('alBdList');bd.innerHTML='';
  const up=alUpcoming(new Date(),90);
  if(!up.length)bd.innerHTML='<p class="sm mut">Дней рождения в ближайшие 90 дней нет (или даты не заполнены).</p>';
  else up.forEach(function(u){
    const r=fEl('div','itemrow');
    const d=u.next;
    r.innerHTML='<b>'+fEsc(u.m.n)+'</b><span class="ftag t2">'+fEsc(u.m.t)+'</span><span class="ftag t1">'+fEsc(u.m.r)+'</span><span>'+('0'+d.getDate()).slice(-2)+'.'+('0'+(d.getMonth()+1)).slice(-2)+'</span>'+(u.inDays===0?'<span class="ok">🎉 сегодня!</span>':u.inDays===1?'<span class="ok">завтра</span>':'<span class="mut sm">через '+u.inDays+' дн.</span>');
    bd.appendChild(r);
  });
  const list=F$('alList');list.innerHTML='';
  if(!alliance.length){list.innerHTML='<p class="sm mut">Список участников пуст.</p>';return;}
  alliance.slice().sort(function(a,b){return a.n.localeCompare(b.n,'ru');}).forEach(function(m){
    const r=fEl('div','itemrow');
    if(alEdit===m){
      r.classList.add('aledit');
      r.innerHTML='<input class="fbInp alE-n" value="'+fEsc(m.n)+'" style="width:120px;margin:0" title="Ник">'
        +'<select class="fbInp sel alE-t" style="margin:0">'+['Пехота','Стрелки','Райдеры'].map(function(t){return '<option'+(m.t===t?' selected':'')+'>'+t+'</option>';}).join('')+'</select>'
        +'<select class="fbInp sel alE-r" style="margin:0">'+['Поле','Гарнизон','Осадник'].map(function(x){return '<option'+(m.r===x?' selected':'')+'>'+x+'</option>';}).join('')+'</select>'
        +'<input type="date" class="fbInp alE-bd" value="'+fEsc(m.bd||'')+'" style="width:145px;margin:0" title="День рождения">'
        +'<label class="sm"><input type="checkbox" class="alE-ld"'+(m.ld?' checked':'')+'> ⚑</label>';
      const ok=fEl('button','fbchip cur','✅');ok.title='Сохранить';
      ok.addEventListener('click',function(){
        const n=r.querySelector('.alE-n').value.trim();if(n)m.n=n;
        m.t=r.querySelector('.alE-t').value;m.r=r.querySelector('.alE-r').value;
        m.bd=r.querySelector('.alE-bd').value||'';m.ld=r.querySelector('.alE-ld').checked;
        alEdit=null;alSave();alRender();showToast('Альянс','Сохранено: '+m.n);
      });
      const no=fEl('button','xdel','✖');no.title='Отмена';
      no.addEventListener('click',function(){alEdit=null;alRender();});
      r.appendChild(ok);r.appendChild(no);
      list.appendChild(r);return;
    }
    const evsc=(alEvSel&&m.ev&&m.ev[alEvSel]!=null)?'<span class="ftag">🏆 '+fEsc(m.ev[alEvSel])+'</span>':'';
    r.innerHTML='<b>'+fEsc(m.n)+(m.ld?' ⚑':'')+'</b><span class="ftag t2">'+fEsc(m.t)+'</span><span class="ftag t1">'+fEsc(m.r)+'</span>'+evsc+(m.pw?'<span class="mut sm">⚡ '+fEsc(m.pw)+'</span>':'')+'<span class="mut sm">🎂 '+alBdShort(m.bd)+'</span>';
    const ed=fEl('button','xdel','✏️');ed.title='Редактировать';
    ed.addEventListener('click',function(){alEdit=(alEdit===m)?null:m;alRender();});
    const del=fEl('button','xdel','🗑');del.title='Удалить';
    del.addEventListener('click',function(){if(alEdit===m)alEdit=null;alliance=alliance.filter(function(x){return x!==m;});alSave();alRender();});
    r.appendChild(ed);r.appendChild(del);
    list.appendChild(r);
  });
}
function alAdd(){
  const n=(F$('alName').value||'').trim();
  if(!n){showToast('Альянс','Введите ник игрока.');return;}
  alliance.push({n:n,t:F$('alType').value,r:F$('alRole').value,bd:F$('alBd').value||'',ld:!!(F$('alLead')&&F$('alLead').checked)});
  if(F$('alLead'))F$('alLead').checked=false;
  F$('alName').value='';F$('alBd').value='';
  alSave();alRender();showToast('Альянс','Игрок '+n+' добавлен.');
}
function alExport(){
  if(!alliance.length){showToast('Альянс','Список пуст — нечего экспортировать.');return;}
  downloadText('doomsday-alliance.json',JSON.stringify(alliance,null,2));
}
function alInit(){
  F$('alAdd').addEventListener('click',alAdd);
  F$('alExport').addEventListener('click',alExport);
  F$('alImportBtn').addEventListener('click',function(){F$('alImport').click();});
  F$('alImport').addEventListener('change',function(e){
    const f=e.target.files&&e.target.files[0];if(!f)return;
    const rd=new FileReader();
    rd.onload=function(){
      try{
        const arr=JSON.parse(String(rd.result));
        if(!Array.isArray(arr))throw new Error('не массив');
        alliance=arr.filter(function(m){return m&&m.n;}).map(function(m){return {n:String(m.n),t:m.t||'Пехота',r:m.r||'Гарнизон',bd:m.bd||'',ev:m.ev&&typeof m.ev==='object'?m.ev:{}};});
        alSave();alRender();showToast('Альянс','Загружено игроков: '+alliance.length);
      }catch(err){showToast('Альянс','Файл не похож на экспорт альянса.');}
    };
    rd.readAsText(f,'utf-8');
    e.target.value='';
  });
  const ocrBtn=F$('alOcrBtn');
  if(ocrBtn){
    ocrBtn.addEventListener('click',function(){F$('alOcrModal').classList.add('on');F$('alOcrStatus').textContent='';F$('alOcrFiles').click();});
    F$('alOcrFiles').addEventListener('change',function(e){alOcrRun(e.target.files);e.target.value='';});
    F$('alOcrMore').addEventListener('click',function(){F$('alOcrFiles').click();});
    F$('alOcrClose').addEventListener('click',function(){F$('alOcrModal').classList.remove('on');});
    F$('alOcrAdd').addEventListener('click',alOcrAddSelected);
    F$('alOcrModal').addEventListener('click',function(e){if(e.target.id==='alOcrModal')F$('alOcrModal').classList.remove('on');});
    document.addEventListener('paste',function(e){
      if(!F$('alOcrModal').classList.contains('on'))return;
      const items=(e.clipboardData||{}).items||[];
      const imgs=[].slice.call(items).filter(function(i){return /^image\//.test(i.type);}).map(function(i){return i.getAsFile();});
      if(imgs.length)alOcrRun(imgs);
    });
  }
  alRender();
}

/* ================= АЛЬЯНС: OCR СО СКРИНШОТОВ ================= */
let alOcrRows=[];
function alOcrLoadLib(){
  return new Promise(function(res,rej){
    if(window.Tesseract){res();return;}
    let done=false;
    const s=document.createElement('script');
    s.src='https://cdn.jsdelivr.net/npm/tesseract.js@5/dist/tesseract.min.js';
    s.onload=function(){if(!done){done=true;res();}};
    s.onerror=function(){if(!done){done=true;rej(new Error('нет связи с CDN'));}};
    document.head.appendChild(s);
    setTimeout(function(){if(!done){done=true;rej(new Error('таймаут загрузки OCR'));}},60000);
  });
}
function alOcrParseMight(tok){
  if(!tok)return '';
  let s=String(tok).toUpperCase().replace(/М/g,'M').replace(/К/g,'K').replace(/\s+/g,'');
  const suf=(s.match(/(M|K)$/)||['',''])[1];if(suf)s=s.slice(0,-1);
  if(!/^\d+(?:[.,]\d+)*$/.test(s))return '';
  const parts=s.split(/[.,]/);let v;
  if(parts.length>2)v=parseInt(parts.join(''),10);
  else if(parts.length===2&&parts[1].length===3&&!suf)v=parseInt(parts[0]+parts[1],10);
  else v=parseFloat(s.replace(',','.'));
  if(suf==='M')v*=1e6;else if(suf==='K')v*=1e3;
  if(!isFinite(v)||v<100)return '';
  if(v>=1e6){const m=Math.round(v/1e5)/10;return (m%1?m.toFixed(1):String(Math.round(m)))+'M';}
  return String(Math.round(v));
}
function alOcrParse(text){
  const out=[],seen={};
  const STOP=/^(участник|мощность|сила|онлайн|ранг|вклад|профиль|назад|альянс|игрок|имя|должность|событие|чат|пожертвовани|очк|страниц|всего|лидер|офицер|рекрут|сотрудни)/i;
  String(text||'').split(/\r?\n/).forEach(function(raw){
    let line=raw.replace(/[\u00A0]/g,' ').replace(/\s+/g,' ').trim();
    if(line.length<3)return;
    line=line.replace(/^\d{1,3}[.)]?\s+/,'');
    let rank='';
    const rm=line.match(/\bR([1-5])\b\s*/i);
    if(rm){rank='R'+rm[1];line=line.replace(rm[0],'').trim();}
    const mm=line.match(/((?:\d{1,3}(?:[ ,.]\d{3})+|\d+(?:[.,]\d+)?)[\s]*[МMKК]?)\s*$/);
    let pw='';
    if(mm){
      const pre=line.slice(0,mm.index);
      const p=alOcrParseMight(mm[1]);
      const hasSuffix=/[МMKК]\s*$/i.test(mm[1].trim());
      const hasSep=/[ ,.]\d/.test(mm[1]);
      if(p&&(pre===''||/\s$/.test(pre)||hasSuffix||hasSep)){pw=p;line=pre.trim();}
    }
    line=line.replace(/^[|•·\-–—:\s]+/,'').replace(/[|,;:.]+$/,'').trim();
    if(!line||line.length>24||STOP.test(line))return;
    const letters=(line.match(/[A-Za-zА-Яа-яЁё]/g)||[]).length;
    if(letters<2)return;
    const key=line.toLowerCase();
    if(seen[key])return;seen[key]=1;
    out.push({n:line,pw:pw,rank:rank,t:'Пехота',r:'Поле',inc:true});
  });
  return out;
}
function alOcrDedupe(){
  const seen={};alOcrRows=alOcrRows.filter(function(o){
    const k=(o.n||'').toLowerCase();
    if(seen[k])return false;seen[k]=1;return true;
  });
}
/* Разбор по словам с координатами (bbox): в игре ник на строке выше «Мощь N,N,N.NNN»,
   скрин может быть в 2-3 колонки — сопоставляем ник и мощность по позиции. */
function alOcrWords(data){
  const words=(data.words||[]).map(function(w){return {t:(w.text||'').trim(),x0:w.bbox.x0,x1:w.bbox.x1,y0:w.bbox.y0,y1:w.bbox.y1};}).filter(function(w){return w.t;});
  const MIGHT_RE=/^\d{1,3}(?:[.,]\d{3}){1,}$/;
  function letters(t){return (t.replace(/[^A-Za-zА-Яа-яЁё]/g,'')||'').length;}
  function isName(w){
    if(w.t.length<4)return false;
    if(letters(w.t)<4)return false;
    if(/^[0-9.,%()/\\[\]-]+$/.test(w.t))return false;
    if(/сети|назад|онлайн|был|мощ/i.test(w.t))return false;
    return true;
  }
  const anchors=[];const usedNum={};
  words.forEach(function(w,i){
    if(!/^мощ/i.test(w.t)||w.t.length>7)return;
    const cands=words.filter(function(n){
      return n!==w&&Math.abs(n.y0-w.y0)<=18&&n.x0>=w.x1-5&&n.x0<=w.x1+180;
    }).sort(function(a,b){return a.x0-b.x0;});
    for(let j=0;j<cands.length;j++){
      const c=cands[j].t.replace(/[^\d.,]/g,'');
      if(MIGHT_RE.test(c)||/^\d{4,9}$/.test(cands[j].t)){
        anchors.push({x0:w.x0,x1:w.x1,y0:w.y0,num:MIGHT_RE.test(c)?c:cands[j].t});
        usedNum[words.indexOf(cands[j])]=1;
        break;
      }
    }
  });
  words.forEach(function(w,i){
    if(usedNum[i])return;
    if(MIGHT_RE.test(w.t.replace(/\s/g,''))){
      const near=anchors.some(function(a){return Math.abs(a.y0-w.y0)<=26&&a.x0<w.x0&&w.x0-a.x1<180;});
      if(!near)anchors.push({x0:w.x0,x1:w.x1,y0:w.y0,num:w.t.replace(/\s/g,'')});
    }
  });
  if(!anchors.length)return [];
  anchors.sort(function(a,b){return a.y0-b.y0||a.x0-b.x0;});
  const rowsA=[];
  anchors.forEach(function(a){
    const r=rowsA.find(function(r){return Math.abs(r[0].y0-a.y0)<26;});
    if(r)r.push(a);else rowsA.push([a]);
  });
  rowsA.forEach(function(r){r.sort(function(a,b){return a.x0-b.x0;});});
  const xs=anchors.map(function(a){return a.x0;}).sort(function(a,b){return a-b;});
  const colBounds=[];
  xs.forEach(function(x){
    const c=colBounds[colBounds.length-1];
    if(!c||x-c[1]>120)colBounds.push([x,x]);else c[1]=Math.max(c[1],x);
  });
  function colOf(x){
    for(let i=0;i<colBounds.length;i++){const c=colBounds[i];if(x>=c[0]-80&&x<=c[1]+80)return i;}
    return colBounds.length-1;
  }
  const out=[];const prevY={};
  rowsA.forEach(function(row){
    row.forEach(function(a){
      const ci=colOf(a.x0), prev=prevY[ci];
      prevY[ci]=a.y0;
      const names=words.filter(function(w){
        if(!isName(w))return false;
        if(w.y0>=a.y0)return false;
        if(a.y0-w.y0>90)return false;
        if(prev!==undefined&&w.y0<=prev+40)return false;
        const wc=(w.x0+w.x1)/2, ac=(a.x0+a.x1)/2;
        return Math.abs(wc-ac)<=170;
      }).sort(function(u,v){return u.y0-v.y0;});
      const nm=names.map(function(w){return w.t;}).join(' ').trim();
      const bb=names.length?{x0:Math.min.apply(null,names.map(function(w){return w.x0;})),y0:Math.min.apply(null,names.map(function(w){return w.y0;})),x1:Math.max.apply(null,names.map(function(w){return w.x1;})),y1:Math.max.apply(null,names.map(function(w){return w.y1;}))}:null;
      out.push({n:nm||'???',pw:fmt(a.num),inc:!!nm,t:'Пехота',r:'Поле',rank:'',bb:bb});
    });
  });
  const seen={};
  return out.filter(function(o){const k=(o.n||'').toLowerCase();if(seen[k])return false;seen[k]=1;return true;});
  function fmt(s){
    s=String(s||'').replace(/[^\d]/g,'');
    if(!s)return '';
    const v=parseInt(s,10);
    if(!isFinite(v)||v<100)return '';
    if(v>=1e6){const m=Math.round(v/1e5)/10;return (m%1?m.toFixed(1):String(Math.round(m)))+'M';}
    return String(v);
  }
}
function alOcrRender(){
  const box=F$('alOcrRows');box.innerHTML='';
  if(!alOcrRows.length){box.innerHTML='<p class="sm mut">Пока ничего не распознано.</p>';return;}
  alOcrRows.forEach(function(o){
    const r=fEl('div','ocrrow'+(o.inc?'':' off'));
    r.innerHTML='<input type="checkbox" class="alOcrInc"'+(o.inc?' checked':'')+'>'
      +'<input class="fbInp alOcrN" value="'+fEsc(o.n)+'" style="width:150px;margin:0" title="Ник">'
      +'<span class="mut sm">⚡</span><input class="fbInp alOcrP" value="'+fEsc(o.pw)+'" style="width:74px;margin:0" title="Мощность">'
      +'<select class="fbInp sel alOcrT" style="margin:0"><option'+(o.t==='Пехота'?' selected':'')+'>Пехота</option><option'+(o.t==='Стрелки'?' selected':'')+'>Стрелки</option><option'+(o.t==='Райдеры'?' selected':'')+'>Райдеры</option></select>'
      +'<select class="fbInp sel alOcrR" style="margin:0">'+['Поле','Гарнизон','Осадник'].map(function(x){return '<option'+(o.r===x?' selected':'')+'>'+x+'</option>';}).join('')+'</select>'
      +(o.v&&o.v.length?'<select class="fbInp sel alOcrV" style="margin:0;max-width:160px" title="Другие варианты распознавания ника"><option value="">🔍 Варианты ('+o.v.length+')</option>'+o.v.map(function(v){return '<option>'+fEsc(v)+'</option>';}).join('')+'</select>':'')
      +(o.rank?'<span class="ftag t1">'+fEsc(o.rank)+'</span>':'');
    r.querySelector('.alOcrInc').addEventListener('change',function(e){o.inc=e.target.checked;r.classList.toggle('off',!o.inc);});
    r.querySelector('.alOcrN').addEventListener('input',function(e){o.n=e.target.value;});
    r.querySelector('.alOcrP').addEventListener('input',function(e){o.pw=e.target.value;});
    r.querySelector('.alOcrT').addEventListener('change',function(e){o.t=e.target.value;});
    r.querySelector('.alOcrR').addEventListener('change',function(e){o.r=e.target.value;});
    const vs=r.querySelector('.alOcrV');
    if(vs)vs.addEventListener('change',function(e){
      if(!e.target.value)return;
      o.n=e.target.value;
      r.querySelector('.alOcrN').value=o.n;
      e.target.value='';
    });
    box.appendChild(r);
  });
}
let alOcrW=null;
async function alOcrGetWorker(){
  if(alOcrW)return alOcrW;
  alOcrW=await window.Tesseract.createWorker('rus+eng');
  return alOcrW;
}
async function alOcrVariants(worker,img,bb){
  const pad=6,sc=3,out=[];
  const cw=bb.x1-bb.x0+pad*2,ch=bb.y1-bb.y0+pad*2;
  if(cw<12||ch<8)return out;
  const cv=document.createElement('canvas');cv.width=Math.round(cw*sc);cv.height=Math.round(ch*sc);
  const cx=cv.getContext('2d');
  if(!cx)return out;
  const modes=['plain','thr'];
  for(let mi=0;mi<modes.length;mi++){
    try{
      cx.fillStyle='#fff';cx.fillRect(0,0,cv.width,cv.height);
      cx.imageSmoothingEnabled=true;cx.imageSmoothingQuality='high';
      cx.drawImage(img,bb.x0-pad,bb.y0-pad,cw,ch,0,0,cv.width,cv.height);
      if(modes[mi]==='thr'){
        const d=cx.getImageData(0,0,cv.width,cv.height);
        for(let i=0;i<d.data.length;i+=4){
          const v=(d.data[i]*0.299+d.data[i+1]*0.587+d.data[i+2]*0.114)>140?0:255;
          d.data[i]=d.data[i+1]=d.data[i+2]=v;
        }
        cx.putImageData(d,0,0);
      }
      const r=await worker.recognize(cv.toDataURL('image/png'));
      const t=(r.data.text||'').replace(/\s+/g,' ').trim().replace(/^[^A-Za-zА-Яа-яЁё0-9]+|[^A-Za-zА-Яа-яЁё0-9_]+$/g,'');
      if(t&&t.length>=3&&out.indexOf(t)<0)out.push(t);
    }catch(e){}
  }
  return out;
}
async function alOcrRun(files){
  const st=F$('alOcrStatus');
  const arr=[].slice.call(files||[]).filter(function(f){return /^image\//.test(f.type);});
  if(!arr.length){showToast('Альянс','Выберите скриншоты (PNG/JPG).');return;}
  try{
    st.textContent='Загружаю модуль распознавания (при первом запуске ~15 МБ)…';
    await alOcrLoadLib();
    const worker=await alOcrGetWorker();
    let done=0;
    for(const f of arr){
      done++;
      st.textContent='Распознаю скриншот '+done+' из '+arr.length+'…';
      const url=await new Promise(function(res){const rd=new FileReader();rd.onload=function(){res(String(rd.result));};rd.readAsDataURL(f);});
      await worker.setParameters({tessedit_pageseg_mode:'3'});
      const full=await worker.recognize(url);
      const rows=(full.data&&full.data.words&&full.data.words.length)?alOcrWords(full.data):alOcrParse(full.data.text);
      const img=await new Promise(function(res){const im=new Image();im.onload=function(){res(im);};im.onerror=function(){res(null);};im.src=url;});
      if(img){
        await worker.setParameters({tessedit_pageseg_mode:'7'});
        const total=rows.length;let vi=0;
        for(const o of rows){
          vi++;
          if(o.bb){
            st.textContent='Уточняю ники '+vi+' из '+total+'…';
            try{
              const v=await alOcrVariants(worker,img,o.bb);
              o.v=v.filter(function(x){return x.toLowerCase()!==(o.n||'').toLowerCase();});
            }catch(e){}
          }
        }
        await worker.setParameters({tessedit_pageseg_mode:'3'});
      }
      alOcrRows=alOcrRows.concat(rows);
    }
    alOcrDedupe();alOcrRender();
    st.textContent='Распознано строк: '+alOcrRows.length+'. У ников со значком 🔍 есть варианты распознавания — проверьте ники и роли, затем «Добавить выбранных».';
  }catch(e){
    st.textContent='';
    showToast('Альянс','Не получилось распознать: '+((e&&e.message)||'ошибка')+'. При первом использовании нужен интернет.');
  }
}
function alOcrAddSelected(){
  let add=0,upd=0;
  alOcrRows.forEach(function(o){
    if(!o.inc)return;
    const n=(o.n||'').trim();if(!n)return;
    const ex=alliance.find(function(m){return m.n.toLowerCase()===n.toLowerCase();});
    if(ex){if(o.pw)ex.pw=o.pw;ex.t=o.t;ex.r=o.r;upd++;}
    else{alliance.push({n:n,t:o.t,r:o.r,bd:'',ld:false,pw:o.pw||''});add++;}
  });
  alSave();alRender();
  alOcrRows=alOcrRows.filter(function(o){return !o.inc;});
  alOcrRender();
  F$('alOcrModal').classList.remove('on');
  showToast('Альянс','Добавлено: '+add+', обновлено: '+upd+'.');
}

/* ================= ТРЕКЕР ГЕРОЕВ ================= */
let myH=fLoad(FKEYS.mh,{});
function mhSave(){fSave(FKEYS.mh,myH);}
const STAGE_LABELS=['не начат','ранние шаги','середина','почти готов','пробуждён'];
function mhStageLabel(st){if(st<=0)return STAGE_LABELS[0];if(st<=4)return STAGE_LABELS[1];if(st<=8)return STAGE_LABELS[2];if(st<16)return STAGE_LABELS[3];return STAGE_LABELS[4];}
function mhShardsLeft(h,st){
  if(typeof FRAGS==='undefined')return 0;
  const total=FRAGS[h.rar]||440;
  return Math.round(total*(16-Math.min(st,16))/16);
}
function mhRender(){
  const list=F$('mhList');list.innerHTML='';
  const ids=Object.keys(myH);
  if(!ids.length){list.innerHTML='<p class="sm mut">Вы пока ничего не качаете. Выберите героя сверху и нажмите «Добавить».</p>';F$('mhOut').innerHTML='';return;}
  ids.forEach(function(id){
    const h=HERO_DATA.find(function(x){return x.id===+id;});
    if(!h)return;
    const st=myH[id];
    const r=fEl('div','itemrow');
    r.innerHTML='<b>'+fEsc(h.n)+'</b><span class="ftag t2">'+fEsc(h.b)+'</span>'+tierPill(h.tier)+'<span class="mut sm">'+mhStageLabel(st)+', осталось ≈ <b>'+mhShardsLeft(h,st)+'</b> осколков до пробуждения</span>';
    const sel=fEl('select','fbInp');sel.style.width='150px';sel.style.margin='0';
    for(let i=0;i<=16;i++){const o=fEl('option',null,i===0?'шаг 0 (начало)':i===16?'шаг 16 (готово)':'шаг '+i);o.value=String(i);sel.appendChild(o);}
    sel.value=String(st);
    sel.addEventListener('change',function(){myH[id]=+sel.value;mhSave();mhRender();});
    r.appendChild(sel);
    const del=fEl('button','xdel','🗑');
    del.addEventListener('click',function(){delete myH[id];mhSave();mhRender();});
    r.appendChild(del);
    list.appendChild(r);
  });
  mhAdvice();
}
function mhAdvice(){
  const out=F$('mhOut');out.innerHTML='';
  const ids=Object.keys(myH);
  if(!ids.length)return;
  const tips=[];
  // что качать первым (порядок скиллов)
  ids.forEach(function(id){
    const h=HERO_DATA.find(function(x){return x.id===+id;});
    if(h&&h.pr&&myH[id]<16)tips.push('<b>'+fEsc(h.n)+'</b>: порядок скиллов <b>'+fEsc(h.pr)+'</b>'+(h.ep&&h.ep!=='—'?' («'+fEsc(h.ep)+'»)':''));
  });
  if(tips.length)out.appendChild(Object.assign(fEl('div','fbprev','⚡ Порядок прокачки:\n'+tips.join('\n')),{innerHTML:'<b>⚡ Порядок прокачки скиллов:</b><br>'+tips.join('<br>')}));
  // незакрытые связки
  if(typeof PAIRS!=='undefined'){
    const miss=[];
    PAIRS.forEach(function(p){
      const hasL=ids.some(function(id){const h=HERO_DATA.find(function(x){return x.id===+id;});return hIs(h,p.l)||hIs(h,p.a);});
      if(!hasL)return;
      const inSquad=ids.some(function(id){const h=HERO_DATA.find(function(x){return x.id===+id;});return hIs(h,p.l)||hIs(h,p.a);});
      const hl=hByN(p.l);
      const other=(hl&&myH[hl.id]!=null)?p.a:p.l;
      const partner=hByN(other);
      if(partner&&myH[partner.id]==null)miss.push('<b>'+fEsc(other)+'</b> — партнёр для вашей связки ('+fEsc(p.w)+')');
    });
    if(miss.length)out.appendChild(Object.assign(fEl('div','fbprev'),{innerHTML:'<b>🔗 Незакрытые связки:</b><br>'+miss.slice(0,6).join('<br>')}));
  }
}
function mhAdd(){
  const sel=F$('mhSel');
  if(!sel.value){showToast('Трекер','Сначала выберите героя.');return;}
  myH[sel.value]=myH[sel.value]!=null?myH[sel.value]:0;
  mhSave();mhRender();showToast('Трекер','Герой добавлен в прокачку.');
}
function mhInit(){
  fillHeroSelect(F$('mhSel'),'— выберите героя —');
  F$('mhAdd').addEventListener('click',mhAdd);
  mhRender();
}

/* ================= МОЯ ПАЧКА ================= */
let squad=fLoad(FKEYS.sq,['','','','','']);
function sqSave(){fSave(FKEYS.sq,squad);try{beastForSquad();}catch(e){}}
function sqAnalyze(ids){
  const hs=ids.map(function(id){return HERO_DATA.find(function(x){return x.id===id;});}).filter(Boolean);
  if(hs.length<2)return '<p class="sm mut">Выберите хотя бы двух героев — и я разберу пачку: состав по веткам, роли, синергию и чего не хватает.</p>';
  const tips=[];
  const cnt={};hs.forEach(function(h){cnt[h.b]=(cnt[h.b]||0)+1;});
  if(!cnt['Пехота'])tips.push(['bad','Нет пехоты — некому держать удар и строить линию. Добавьте танкового пехотинца (например, Тома).']);
  if((cnt['Пехота']||0)>3)tips.push(['bad','Больше трёх пехотинцев — пачка почти не наносит урона на охоте и в осаде.']);
  if(!cnt['Райдеры']&&!cnt['Стрелки'])tips.push(['bad','Нет основного урона: добавьте стрелков или райдеров.']);
  if(hs.length<5)tips.push(['warn','В пачке '+hs.length+' из 5 героев — полный состав сильнее за счёт баффов на весь отряд.']);
  const heal=hs.some(function(h){return /леч|хил|ремонт|поддерж|связист|эвак/i.test((h.role||'')+' '+(h.note||''));});
  if(!heal)tips.push(['bad','Нет героя с лечением/поддержкой — в затяжных боях марша не хватит.']);
  const sc=hs.reduce(function(s,h){return s+(TIER_SCORE[h.tier]||2);},0)/hs.length;
  tips.push([sc>=3.5?'ok':'warn','Средний тир пачки: '+sc.toFixed(1)+'/4 ('+(sc>=3.5?'сильная':sc>=2.5?'рабочая':'слабая')+' для меты).']);
  if(typeof PAIRS!=='undefined'){
    PAIRS.forEach(function(p){
      const heroL=hByN(p.l), heroA=hByN(p.a);
      const inL=hs.some(function(h){return hIs(h,p.l);}),inA=hs.some(function(h){return hIs(h,p.a);});
      if(inL&&inA)tips.push(['ok','Синергия '+p.l+' + '+p.a+': '+p.why]);
      else if(inL)tips.push(['warn','К '+p.l+' просится '+(heroA?heroA.n:p.a)+' ('+p.w+').']);
      else if(inA)tips.push(['warn','К '+p.a+' просится '+(heroL?heroL.n:p.l)+' ('+p.w+').']);
    });
  }
  const ico={ok:'✅',bad:'❌',warn:'⚠️'};
  return '<b>Разбор пачки:</b><br>'+tips.map(function(t){return ico[t[0]]+' '+fEsc(t[1]);}).join('<br>');
}
function sqRender(){
  const picks=F$('sqPicks');picks.innerHTML='';
  for(let i=0;i<5;i++){
    const sel=fEl('select','fbInp');sel.style.maxWidth='260px';sel.style.margin='0';
    fillHeroSelect(sel,'Слот '+(i+1)+' — пусто');
    if(squad[i])sel.value=String(squad[i]);
    (function(idx){sel.addEventListener('change',function(){squad[idx]=sel.value?+sel.value:'';sqSave();sqRender();});})(i);
    picks.appendChild(sel);
  }
  F$('sqAnalysis').innerHTML=sqAnalyze(squad.filter(Boolean));
}
function sqInit(){
  sqRender();
  F$('sqClear').addEventListener('click',function(){squad=['','','','',''];sqSave();sqRender();});
}

/* ================= СРАВНЕНИЕ ГЕРОЕВ ================= */
function cmpRender(){
  const picks=F$('cmpPicks');picks.innerHTML='';
  for(let i=0;i<3;i++){
    const sel=fEl('select','fbInp');sel.style.maxWidth='260px';sel.style.margin='0';
    fillHeroSelect(sel,'Герой '+(i+1)+' — пусто');
    if(cmpSel[i])sel.value=String(cmpSel[i]);
    (function(idx){sel.addEventListener('change',function(){cmpSel[idx]=sel.value?+sel.value:'';fSave('ddCmp',cmpSel);cmpRender();});})(i);
    picks.appendChild(sel);
  }
  const out=F$('cmpOut');
  const hs=cmpSel.map(function(id){return HERO_DATA.find(function(x){return x.id===id;});}).filter(Boolean);
  if(hs.length<2){out.innerHTML='<p class="sm mut">Выберите двух или трёх героев для сравнения.</p>';return;}
  let html='<table class="cmp"><tr><th></th>'+hs.map(function(h){return '<th>'+fEsc(h.n)+' '+tierPill(h.tier)+'</th>';}).join('')+'</tr>';
  function row(label,fn){html+='<tr><td><b>'+label+'</b></td>'+hs.map(function(h){return '<td>'+fn(h)+'</td>';}).join('')+'</tr>';}
  row('Ветка',function(h){return fEsc(h.b);});
  row('Тир / редкость',function(h){return fEsc(h.tier)+' / '+fEsc(h.rar||'—');});
  row('Роль',function(h){return fEsc(h.role||'—');});
  row('Заметка',function(h){return fEsc(h.note||'—');});
  row('Порядок скиллов',function(h){return h.pr?'<b>'+fEsc(h.pr)+'</b>':'—';});
  row('Прозвище в игре',function(h){return fEsc(h.ep||'—');});
  row('Скилы',function(h){return (h.sk||[]).map(function(s,i){return '<b>'+(i+1)+'. '+fEsc(s[0])+'</b> — '+fEsc(s[1]);}).join('<br>')||'—';});
  if(typeof PAIRS!=='undefined')row('Связки',function(h){
    const ps=PAIRS.filter(function(p){return hIs(h,p.l)||hIs(h,p.a);});
    return ps.length?ps.map(function(p){return fEsc(p.l+' + '+p.a)+' ('+fEsc(p.w)+')';}).join('<br>'):'—';
  });
  html+='</table>';
  out.innerHTML=html;
}
let cmpSel=fLoad('ddCmp',['','','']);
function cmpInit(){cmpRender();}

/* ================= ДНЕВНИК РЕЙДОВ ================= */
let diary=fLoad(FKEYS.di,[]);
const DI_RAIDS=['Антпед','Помпеи','Запретная зона','Био-безумие','Поиск зверя','Другое'];
function diSave(){fSave(FKEYS.di,diary);}
function diStats(){
  if(!diary.length)return '<p class="sm mut">Записей пока нет. Записывай урон после каждой охоты — увидишь прогресс.</p>';
  const ds=diary.map(function(x){return +x.dmg||0;});
  const total=ds.reduce(function(a,b){return a+b;},0);
  const best=Math.max.apply(null,ds);
  const last5=ds.slice(0,5),prev5=ds.slice(5,10);
  let trend='';
  if(prev5.length){
    const a=last5.reduce(function(s,v){return s+v;},0)/last5.length,b=prev5.reduce(function(s,v){return s+v;},0)/prev5.length;
    trend=a>b?' <span class="ok">📈 средний урон растёт</span>':a<b?' <span class="bad">📉 средний урон просел</span>':' <span class="mut">— ровно</span>';
  }
  return '<p class="sm">Охот: <b>'+diary.length+'</b> | Суммарный урон: <b>'+total.toLocaleString('ru')+'</b> | Средний: <b>'+Math.round(total/ds.length).toLocaleString('ru')+'</b> | Лучший: <b>'+best.toLocaleString('ru')+'</b>'+trend+'</p>';
}
function diRender(){
  F$('diStats').innerHTML=diStats();
  const list=F$('diList');list.innerHTML='';
  if(!diary.length){list.innerHTML='<p class="sm mut">Пусто.</p>';return;}
  diary.slice().sort(function(a,b){return b.ts-a.ts;}).forEach(function(x){
    const r=fEl('div','itemrow');
    r.innerHTML='<b>'+fEsc(x.d)+'</b><span class="ftag t1">'+fEsc(x.r)+'</span><span>'+(+x.dmg?'урон: <b>'+(+x.dmg).toLocaleString('ru')+'</b>':'')+'</span>'+(x.note?'<span class="mut sm">'+fEsc(x.note)+'</span>':'');
    const del=fEl('button','xdel','🗑');
    del.addEventListener('click',function(){diary=diary.filter(function(y){return y!==x;});diSave();diRender();});
    r.appendChild(del);
    list.appendChild(r);
  });
}
function diAdd(){
  const d=F$('diDate').value||new Date().toISOString().slice(0,10);
  const dmg=+String(F$('diDmg').value).replace(/\s/g,'')||0;
  diary.push({ts:Date.now(),d:d,r:F$('diRaid').value,dmg:dmg,note:(F$('diNote').value||'').trim()});
  F$('diDmg').value='';F$('diNote').value='';
  diSave();diRender();showToast('Дневник','Запись добавлена.');
}
function diExport(){
  if(!diary.length){showToast('Дневник','Пока нечего экспортировать.');return;}
  const lines=['Дневник рейдов — Doomsday Guide v'+fVer(),''];
  diary.slice().sort(function(a,b){return b.ts-a.ts;}).forEach(function(x){lines.push('['+x.d+'] '+x.r+(x.dmg?' — урон '+x.dmg:'')+(x.note?' | '+x.note:''));});
  downloadText('doomsday-diary.txt',lines.join('\n'));
}
function diInit(){
  const sel=F$('diRaid');sel.innerHTML='';
  DI_RAIDS.forEach(function(r){const o=fEl('option',null,r);sel.appendChild(o);});
  F$('diDate').value=new Date().toISOString().slice(0,10);
  F$('diAdd').addEventListener('click',diAdd);
  F$('diExport').addEventListener('click',diExport);
  diRender();
}

/* ================= ВИКТОРИНА ================= */
function qzShuffle(a){a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));const t=a[i];a[i]=a[j];a[j]=t;}return a;}
function qzPick(arr,n){return qzShuffle(arr).slice(0,n);}
function qzMake(count){
  const qs=[];const usedH=new Set();let guard=0;
  function pickHero(){let h;do{h=HERO_DATA[Math.floor(Math.random()*HERO_DATA.length)];}while(usedH.has(h.id)&&guard++<200);usedH.add(h.id);return h;}
  const branches=['Пехота','Райдеры','Стрелки'];
  while(qs.length<count&&guard<600){
    const type=qs.length%4;
    if(type===0){
      const h=pickHero();
      const wrong=branches.filter(function(b){return b!==h.b;});
      qs.push({q:'Какая ветка войск у героя '+h.n+'?',opts:qzShuffle([h.b,wrong[0],wrong[1]]),a:h.b,why:h.n+' — '+h.b+', тир '+h.tier+'.'});
    }else if(type===1){
      const h=pickHero();
      const tiers=qzShuffle(['S','A','B','C'].filter(function(t){return t!==h.tier;})).slice(0,3);
      qs.push({q:'Какой тир у героя '+h.n+'?',opts:qzShuffle([h.tier].concat(tiers)),a:h.tier,why:h.n+' — '+h.b+', тир '+h.tier+' ('+(h.role||'')+')'});
    }else if(type===2&&typeof PAIRS!=='undefined'&&PAIRS.length){
      const p=PAIRS[Math.floor(Math.random()*PAIRS.length)];
      const lead=Math.random()<.5?p.l:p.a;
      const partner=lead===p.l?p.a:p.l;
      const wrong=qzPick(HERO_DATA.filter(function(h){return !hIs(h,partner)&&!hIs(h,lead);}).map(function(h){return h.n;}),3);
      qs.push({q:'Кто классический партнёр для '+lead+' в связках?',opts:qzShuffle([partner].concat(wrong)),a:partner,why:p.why||lead+' + '+partner+' — '+p.w});
    }else if(type===3&&typeof BEAST_PAIRS!=='undefined'&&BEAST_PAIRS.length){
      const p=BEAST_PAIRS[Math.floor(Math.random()*BEAST_PAIRS.length)];
      const wrong=qzPick(BEAST_PAIRS.filter(function(x){return x!==p;}).map(function(x){return x.s;}).concat(['Дракон','Мамонт']),3);
      qs.push({q:'Какой зверь идёт в паре помощником к '+p.l+' ('+p.r+')?',opts:qzShuffle([p.s].concat(qzShuffle(wrong).slice(0,3))),a:p.s,why:(p.why||'')+' Пара: '+p.l+' + '+p.s+'.'});
    }else{
      const h=pickHero();
      qs.push({q:'Какая ветка войск у героя '+h.n+'?',opts:qzShuffle([h.b].concat(branches.filter(function(b){return b!==h.b;}))),a:h.b,why:h.n+' — '+h.b+', тир '+h.tier+'.'});
    }
  }
  return qs;
}
let qz=null;
function qzBest(){return fLoad(FKEYS.qz,0);}
function qzStart(){
  qz={i:0,score:0,qs:qzMake(10),done:false};
  qzRender();
}
function qzRender(){
  const box=F$('quizBox');
  if(!qz){box.innerHTML='<p class="sm mut">Нажмите «Начать» — 10 вопросов по героям, связкам и зверям. Все ответы — из данных этого справочника.</p>';F$('quizScore').innerHTML='';return;}
  if(qz.done){
    const best=qzBest();
    box.innerHTML='<div class="fbprev"><b>Результат: '+qz.score+' из '+qz.qs.length+'</b>'+(qz.score>=8?' 🏆 Знаток!':qz.score>=5?' 👍 Неплохо!':' 📖 Перечитай гайды — и вперёд!')+'</div>';
    F$('quizScore').innerHTML='<p class="sm">Личный рекорд: <b>'+Math.max(best,qz.score)+'</b> из 10.</p><button id="qzAgain" class="fbchip cur">🔄 Ещё раз</button> <button id="qzSend" class="fbchip">📨 Отправить результат в Telegram</button>';
    F$('qzAgain').addEventListener('click',qzStart);
    F$('qzSend').addEventListener('click',qzSend);
    return;
  }
  const item=qz.qs[qz.i];
  box.innerHTML='';
  const h=fEl('p');h.innerHTML='<b>Вопрос '+(qz.i+1)+' из '+qz.qs.length+'</b></p>';
  box.appendChild(h);
  const qq=fEl('p',null,item.q);qq.style.fontWeight='600';box.appendChild(qq);
  item.opts.forEach(function(o){
    const b=fEl('button','fbopt',o);
    b.addEventListener('click',function(){
      if(qz.answered)return;
      qz.answered=true;
      const right=o===item.a;
      if(right)qz.score++;
      b.classList.add(right?'ok':'bad');
      const why=fEl('p','sm',right?'✅ Верно! '+item.why:'❌ Правильно: '+item.a+'. '+item.why);
      box.appendChild(why);
      const nxt=fEl('button','fbopt',qz.i+1<qz.qs.length?'Далее →':'Показать результат →');
      nxt.addEventListener('click',function(){qz.i++;qz.answered=false;if(qz.i>=qz.qs.length){qz.done=true;const prev=qzBest();if(qz.score>prev)fSave(FKEYS.qz,qz.score);}qzRender();});
      box.appendChild(nxt);
    });
    box.appendChild(b);
  });
}
function qzSend(){
  const btn=F$('qzSend');
  function fail(msg){btn.textContent='📨 Отправить результат в Telegram';showToast('Викторина',msg);}
  const text='🏆 Викторина «Знаток Doomsday»: '+qz.score+'/'+qz.qs.length+'\nПриложение v'+fVer();
  try{
    if(proxyOn()){
      btn.textContent='…отправляю';
      proxyPost('/feedback',{text:text}).then(function(r){return r.json().catch(function(){return {};});}).then(function(j){
        if(j&&j.ok){btn.textContent='✅ Отправлено!';showToast('Викторина','Результат отправлен.');}else fail('Не получилось отправить.');
      }).catch(function(){fail('Нет связи.');});
      return;
    }
    if(!(window.pywebview&&window.pywebview.api&&typeof window.pywebview.api.tg_send==='function')){fail('Прямая отправка — только в приложении (exe).');return;}
    btn.textContent='…отправляю';
    window.pywebview.api.tg_send(text).then(function(res){
      if(res&&res.ok){btn.textContent='✅ Отправлено!';showToast('Викторина','Результат ушел в Telegram.');}
      else fail('Не получилось: '+((res&&res.error)||'ошибка сети'));
    }).catch(function(){fail('Нет связи с Telegram.');});
  }catch(e){fail('Ошибка: '+e.message);}
}
function qzInit(){qzRender();F$('quizStart').addEventListener('click',qzStart);}

/* ================= НАПОМИНАНИЯ (ПЛАНИРОВЩИК ИВЕНТОВ) ================= */
const PL_SUGGEST=['Антпед','Помпеи','Запретная зона','Био-безумие','Поиск зверя','Сбор альянса','Другое'];
const PL_DAYS=['Вс','Пн','Вт','Ср','Чт','Пт','Сб'];
let plan=fLoad(FKEYS.pl,{shift:0,items:[]});
let planFired=fLoad('ddPlanFired',{});
function plSave(){fSave(FKEYS.pl,plan);}
function plDayShort(days){return (days||[]).slice().sort(function(a,b){return ((a+6)%7)-((b+6)%7);}).map(function(d){return PL_DAYS[d];}).join(',');}
function plannerTick(now){
  now=now||new Date();
  const out=[];
  const day=now.getDay(),cur=now.getHours()*60+now.getMinutes();
  const today=now.toISOString().slice(0,10);
  (plan.items||[]).forEach(function(it){
    if(it.at){ /* разовое напоминание: сработать, когда время пришло (в пределах суток), один раз */
      const dt=(now-new Date(it.at))/60000;
      if(it.on&&!it.done&&dt>=0&&dt<=1440){it.done=true;out.push({it:it,msg:'⏰ '+it.name});}
      return;
    }
    if(!it.on||(it.days||[]).indexOf(day)<0)return;
    const p=String(it.time||'').split(':');
    if(p.length<2)return;
    const ev=(+p[0])*60+(+p[1])-(+plan.shift||0)*60;
    const left=ev-cur;
    const key=it.id+':'+today;
    if(planFired[key])return;
    if(left>0&&left<=30){out.push({it:it,msg:'⏰ Через '+left+' мин: '+it.name});planFired[key]=1;}
    else if(left<=0&&left>=-5){out.push({it:it,msg:'🚀 Начинается: '+it.name});planFired[key]=1;}
  });
  if(out.length){fSave('ddPlanFired',planFired);plSave();out.forEach(function(o){showToast('Напоминание',o.msg,10000);ddNotify('Doomsday Guide',o.msg);});}
  return out.map(function(o){return o.msg;});
}
function plRender(){
  const list=F$('plList');list.innerHTML='';
  if(!(plan.items||[]).length){list.innerHTML='<p class="sm mut">Напоминаний нет. Пример: «Антпед», 20:00, пн-ср-пт.</p>';return;}
  plan.items.forEach(function(it){
    const r=fEl('div','itemrow');
    r.innerHTML=it.at?('<b>'+fEsc(it.name)+'</b><span class="ftag t2">'+new Date(it.at).toLocaleString('ru-RU',{day:'numeric',month:'long',hour:'2-digit',minute:'2-digit'})+'</span><span class="mut sm">'+(it.done?'сработало':'один раз')+'</span>'+(it.on?'<span class="ok">вкл</span>':'<span class="bad">выкл</span>')):('<b>'+fEsc(it.name)+'</b><span class="ftag t2">'+fEsc(it.time)+' (сервер)</span><span class="mut sm">'+plDayShort(it.days)+'</span>'+(it.on?'<span class="ok">вкл</span>':'<span class="bad">выкл</span>'));
    const tg=fEl('button','fbchip',it.on?'Выключить':'Включить');tg.style.padding='4px 10px';
    tg.addEventListener('click',function(){it.on=!it.on;plSave();plRender();});
    const del=fEl('button','xdel','🗑');
    del.addEventListener('click',function(){plan.items=plan.items.filter(function(x){return x!==it;});plSave();plRender();});
    r.appendChild(tg);r.appendChild(del);
    list.appendChild(r);
  });
}
function plAdd(){
  const name=(F$('plName').value||'').trim();
  const time=F$('plTime').value;
  const days=[];[0,1,2,3,4,5,6].forEach(function(d){if(F$('plDay'+d).checked)days.push(d);});
  if(!name||!time||!days.length){showToast('Напоминания','Заполните название, время и хотя бы один день.');return;}
  plan.items=plan.items||[];
  plan.items.push({id:'p'+Date.now(),name:name,time:time,days:days,on:true});
  F$('plName').value='';
  plSave();plRender();showToast('Напоминания','«'+name+'» поставлено. Напомню за 30 минут и в начале.');
}
function plInit(){
  const dl=fEl('datalist');dl.id='plSuggest';
  PL_SUGGEST.forEach(function(s){const o=fEl('option');o.value=s;dl.appendChild(o);});
  F$('plName').parentNode.appendChild(dl);
  F$('plName').setAttribute('list','plSuggest');
  const sb=F$('plShift');sb.value=String(plan.shift||0);
  sb.addEventListener('change',function(){plan.shift=+sb.value||0;plSave();});
  F$('plAdd').addEventListener('click',plAdd);
  plRender();
  setInterval(function(){try{plannerTick(new Date());}catch(e){}},20000);
}

/* ================= FAQ ================= */
function faqInit(){/* контент статичный в index.html */}

/* ================= ПОИСК ПО ВКЛАДКЕ (Ctrl+F) ================= */
function findInit(){
  document.addEventListener('keydown',function(e){
    if((e.ctrlKey||e.metaKey)&&!e.shiftKey&&String(e.key).toLowerCase()==='f'){
      const bar=F$('findBar');if(!bar)return;
      e.preventDefault();
      bar.style.display='block';
      F$('findInp').focus();F$('findInp').select();
    }
    if(e.key==='Escape'){const bar=F$('findBar');if(bar&&bar.style.display==='block')bar.style.display='none';}
  });
  const inp=F$('findInp');
  if(!inp)return;
  function doFind(){
    const q=inp.value;
    if(!q||typeof window.find!=='function')return;
    window.find(q,false,false,true,false,false,false);
  }
  inp.addEventListener('keydown',function(e){if(e.key==='Enter'){e.preventDefault();doFind();}});
  F$('findClose').addEventListener('click',function(){F$('findBar').style.display='none';});
}

/* ================= РАЗМЕР ШРИФТА ================= */
function fontInit(){
  const cur=fLoad(FKEYS.fs,100);
  function apply(v){
    const vv=Math.max(85,Math.min(125,v));
    document.body.style.fontSize=vv+'%';
    fSave(FKEYS.fs,vv);
    return vv;
  }
  apply(cur);
  const mi=F$('fontMinus'),pl=F$('fontPlus');
  if(mi)mi.addEventListener('click',function(){apply(fLoad(FKEYS.fs,100)-5);});
  if(pl)pl.addEventListener('click',function(){apply(fLoad(FKEYS.fs,100)+5);});
}

/* ================= ПОИСК ИНДЕКС + ИНИЦИАЛИЗАЦИЯ ================= */
Object.assign(TABS_TITLES,{myheroes:'Мои герои',squad:'Моя пачка',compare:'Сравнение героев',diary:'Дневник рейдов',quiz:'Викторина',planner:'Напоминания',alliance:'Альянс',faq:'FAQ',files:'Файлообменник'});
['Трекер героев','прокачка','мои герои','осколки до пробуждения'].forEach(function(k){SEARCH_INDEX.push({t:'Трекер героев',tab:'myheroes',key:k});});
['моя пачка','состав отряда','анализ пачки','собрать пачку'].forEach(function(k){SEARCH_INDEX.push({t:'Моя пачка',tab:'squad',key:k});});
['сравнение героев','сравнить','кто сильнее'].forEach(function(k){SEARCH_INDEX.push({t:'Сравнение героев',tab:'compare',key:k});});
['дневник рейдов','урон','охота','статистика охоты'].forEach(function(k){SEARCH_INDEX.push({t:'Дневник рейдов',tab:'diary',key:k});});
['викторина','знаток','тест знаний','квиз'].forEach(function(k){SEARCH_INDEX.push({t:'Викторина',tab:'quiz',key:k});});
['напоминания','будильник','планировщик ивентов','напомнить'].forEach(function(k){SEARCH_INDEX.push({t:'Напоминания',tab:'planner',key:k});});
['альянс','участники альянса','состав альянса','дни рождения','гарнизон','осадник'].forEach(function(k){SEARCH_INDEX.push({t:'Альянс',tab:'alliance',key:k});});
['faq','частые вопросы','помощь','проблемы','тир','буквы','сокращения','что значит s'].forEach(function(k){SEARCH_INDEX.push({t:'FAQ',tab:'faq',key:k});});
['файлообменник','файлы','скачать','загрузки'].forEach(function(k){SEARCH_INDEX.push({t:'Файлообменник',tab:'files',key:k});});

(function(){
  try{if(F$('alList'))alInit();}catch(e){}
  try{if(F$('mhList'))mhInit();}catch(e){}
  try{if(F$('sqPicks'))sqInit();}catch(e){}
  try{if(F$('cmpPicks'))cmpInit();}catch(e){}
  try{if(F$('diList'))diInit();}catch(e){}
  try{if(F$('quizBox'))qzInit();}catch(e){}
  try{if(F$('plList'))plInit();}catch(e){}
  try{if(F$('findInp'))findInit();}catch(e){}
  try{if(F$('fontMinus'))fontInit();}catch(e){}
  try{if(F$('filesList'))filesInit();}catch(e){}
  try{
    if(F$('alList')){const b=alBdTick(new Date());}
  }catch(e){}
})();

/* ================= ФАЙЛООБМЕННИК (GitHub files/) ================= */
const FILES_REPO='Rus12325/doomsday-guide';
const DEFAULT_CLOUD_URL='';
let filesPath='files';
let filesItems=[];
let filesCloud='';
let filesCloudBase='';
let filesCloudWeblink='';
let filesCloudItems=[];
function filesFetchCloud(){
  return new Promise(function(res){
    try{
      fetch('https://raw.githubusercontent.com/Rus12325/doomsday-guide/main/cloud_url.txt?ts='+Date.now())
        .then(function(r){return r.ok?r.text():'';})
        .then(function(t){res(String(t||'').trim()||DEFAULT_CLOUD_URL);})
        .catch(function(){res(DEFAULT_CLOUD_URL);});
    }catch(e){res(DEFAULT_CLOUD_URL);}
  });
}
function filesRenderCloud(){
  const el=F$('filesCloud');if(!el)return;
  if(filesCloud){
    el.innerHTML='<div class="itemrow fcloud" style="cursor:pointer;border-color:var(--acc)"><b>☁️ Папка с файлами — Облако Mail.ru</b><span class="mut sm">открыть всё в браузере</span><button class="fbchip cur">Открыть</button></div>';
    const b=el.querySelector('.fcloud');
    if(b)b.addEventListener('click',function(){ddOpenExt(filesCloud);});
  }else{
    el.innerHTML='';
  }
}
function filesCloudParse(url){
  const m=String(url||'').match(/cloud\.mail\.ru\/public\/([^?#]+)/);
  return m?m[1]:'';
}
function fIcon(x){
  const n=String(x&&x.name||'').toLowerCase();
  if(x&&x.type==='folder')return '📁';
  if(/\.(jpe?g|png|gif|webp|bmp)$/.test(n))return '🖼️';
  if(/\.(mp4|avi|mkv|mov|webm)$/.test(n))return '🎬';
  if(/\.(mp3|wav|ogg|flac)$/.test(n))return '🎵';
  if(/\.(zip|rar|7z|tar|gz)$/.test(n))return '📦';
  if(/\.(exe|dll|msi|apk)$/.test(n))return '⚙️';
  if(/\.pdf$/.test(n))return '📕';
  if(/\.(xlsx|xls|csv)$/.test(n))return '📊';
  if(/\.(docx?|rtf|txt|md)$/.test(n))return '📄';
  return '📄';
}
function fDate(ts){
  if(!ts)return '';
  const d=new Date(ts*1000);
  return ('0'+d.getDate()).slice(-2)+'.'+('0'+(d.getMonth()+1)).slice(-2)+'.'+d.getFullYear();
}
function filesCloudLoader(weblink){
  return new Promise(function(res){
    try{
      if(window.pywebview&&window.pywebview.api&&window.pywebview.api.cloud_files){
        Promise.resolve(window.pywebview.api.cloud_files(weblink)).then(function(r){res(r);},function(){res(null);});
        return;
      }
      if(typeof AndroidBridge!=='undefined'&&AndroidBridge.cloudFiles){
        const t=AndroidBridge.cloudFiles(weblink);
        try{res(t?JSON.parse(t):null);}catch(e){res(null);}
        return;
      }
      fetch('https://cloud.mail.ru/api/v2/folder?weblink='+encodeURIComponent(weblink)+'&offset=0&limit=200')
        .then(function(r){return r.json();})
        .then(function(d){res(d&&d.status===200?d:null);},function(){res(null);});
    }catch(e){res(null);}
  });
}
function filesLoadCloud(weblink){
  weblink=weblink||filesCloudBase;
  filesCloudWeblink=weblink;
  const el=F$('filesCloudList');
  if(el)el.innerHTML='<p class="sm mut">Загрузка списка из облака…</p>';
  filesCloudLoader(weblink).then(function(resp){
    const body=resp&&resp.ok?resp.body:resp;
    if(!body||!Array.isArray(body.list)){if(el)el.innerHTML='';filesCloudItems=[];return;}
    filesRenderCloudList(body);
  });
}
function filesRenderCloudList(body){
  const el=F$('filesCloudList');if(!el)return;
  filesCloudItems=body.list||[];
  const base=filesCloudBase;
  const wb=String(body.weblink||base);
  filesCloudWeblink=wb;
  const relRaw=wb.length>base.length?wb.slice(base.length+1):'';
  const rel=relRaw?relRaw.split('/'):[];
  let html='';
  html+='<div class="itemrow" style="border-color:var(--acc)"><b>☁️ '+fEsc(body.name||'Файлы')+'</b><span class="mut sm">'+(body.count?(body.count.files+' файл(ов), '+body.count.folders+' папок'):'')+'</span>'+(rel.length?'<button class="fbchip fcl-up">⬅️ Наверх</button>':'')+'</div>';
  filesCloudItems.filter(function(x){return x.type==='folder';}).forEach(function(x){
    html+='<div class="itemrow fcld" data-wb="'+fEsc(x.weblink)+'" style="cursor:pointer"><b>'+fIcon(x)+' '+fEsc(x.name)+'</b><span class="mut sm">папка'+(x.count&&x.count.files?', '+x.count.files+' файл(ов)':'')+'</span></div>';
  });
  filesCloudItems.filter(function(x){return x.type==='file';}).forEach(function(x){
    html+='<div class="itemrow"><b>'+fIcon(x)+' '+fEsc(x.name)+'</b><span class="mut sm">'+humanSize(x.size)+(x.mtime?' · '+fDate(x.mtime):'')+'</span><button class="fbchip cur fcldl" data-url="https://cloud.mail.ru/public/'+encodeURI(x.weblink)+'">⬇️ Скачать</button></div>';
  });
  el.innerHTML=html;
  const up=el.querySelector('.fcl-up');
  if(up)up.addEventListener('click',function(){filesLoadCloud(base);});
  [].slice.call(el.querySelectorAll('.fcld')).forEach(function(r){
    r.addEventListener('click',function(){filesLoadCloud(r.getAttribute('data-wb'));});
  });
  [].slice.call(el.querySelectorAll('.fcldl')).forEach(function(b){
    b.addEventListener('click',function(){ddOpenExt(b.getAttribute('data-url'));showToast('Файлообменник','Открою страницу файла — нажмите «Скачать».');});
  });
}
function ddOpenExt(url){
  try{ if(window.pywebview&&window.pywebview.api&&window.pywebview.api.open_external){window.pywebview.api.open_external(url);return;} }catch(e){}
  try{ if(typeof AndroidBridge!=='undefined'&&AndroidBridge.openUrl){AndroidBridge.openUrl(url);return;} }catch(e){}
  window.open(url,'_blank');
}
function humanSize(n){n=+n||0;if(n>=1048576)return (n/1048576).toFixed(1)+' МБ';if(n>=1024)return Math.round(n/1024)+' КБ';return n+' Б';}
function filesRenderList(items){
  filesItems=items||[];
  const el=F$('filesList');if(!el)return;
  const q=aiNorm(F$('filesQ')?F$('filesQ').value:'');
  const crumbs=filesPath.split('/').filter(Boolean);
  let html='';
  if(crumbs.length>1)html+='<div class="itemrow fnav" data-path="'+fEsc(crumbs.slice(0,-1).join('/'))+'" style="cursor:pointer"><b>📁 ..</b><span class="mut sm">наверх</span></div>';
  const vis=filesItems.filter(function(x){return x.name&&x.name[0]!=='.';})
                      .filter(function(x){return !q||aiNorm(x.name).indexOf(q)>=0;});
  if(!vis.length){el.innerHTML=html+'<p class="sm mut">Прямых загрузок пока нет'+(filesCloud?' — все файлы в облачной папке выше.':'')+'</p>';return;}
  vis.forEach(function(x){
    if(x.type==='dir'){
      html+='<div class="itemrow fnav" data-path="'+fEsc(x.path)+'" style="cursor:pointer"><b>📁 '+fEsc(x.name)+'</b><span class="mut sm">папка</span></div>';
    }else{
      html+='<div class="itemrow"><b>📄 '+fEsc(x.name)+'</b><span class="mut sm">'+humanSize(x.size)+'</span><button class="fbchip cur fdl" data-url="'+fEsc(x.download_url||'')+'">⬇️ Скачать</button></div>';
    }
  });
  el.innerHTML=html;
  [].slice.call(el.querySelectorAll('.fdl')).forEach(function(b){
    b.addEventListener('click',function(){ddOpenExt(b.getAttribute('data-url'));showToast('Файлообменник','Файл откроется в браузере для скачивания.');});
  });
  [].slice.call(el.querySelectorAll('.fnav')).forEach(function(r){
    r.addEventListener('click',function(){filesLoad(r.getAttribute('data-path'),false);});
  });
}
function filesLoad(path,force){
  filesPath=path||'files';
  const el=F$('filesList');if(!el)return;
  filesFetchCloud().then(function(u){
    filesCloud=u;
    filesCloudBase=filesCloudParse(u);
    filesRenderCloud();
    if(filesCloudBase)filesLoadCloud(filesCloudBase);
  });
  let cache=null;
  try{cache=JSON.parse(localStorage.getItem('ddFilesCache')||'null');}catch(e){}
  const fresh=cache&&cache.path===filesPath&&(Date.now()-(cache.ts||0)<300000);
  if(fresh&&!force){filesRenderList(cache.data);return;}
  el.innerHTML='<p class="sm mut">Загрузка…</p>';
  fetch('https://api.github.com/repos/'+FILES_REPO+'/contents/'+encodeURI(filesPath)+'?ref=main')
    .then(function(r){if(!r.ok)throw new Error('HTTP '+r.status);return r.json();})
    .then(function(d){
      if(!Array.isArray(d))throw new Error('не список');
      try{localStorage.setItem('ddFilesCache',JSON.stringify({path:filesPath,ts:Date.now(),data:d}));}catch(e){}
      filesRenderList(d);
    })
    .catch(function(e){
      if(String(e.message).indexOf('404')>=0){filesRenderList([]);}
      else el.innerHTML='<p class="sm mut">Не получилось загрузить список (нет связи или лимит GitHub). Попробуйте позже через 🔄.</p>';
    });
}
function filesInit(){
  F$('filesRefresh').addEventListener('click',function(){
    try{localStorage.removeItem('ddFilesCache');}catch(e){}
    filesCloud='';filesRenderCloud();
    filesLoad(filesPath,true);
  });
  F$('filesQ').addEventListener('input',function(){filesRenderList(filesItems);});
  filesLoad('files',false);
}


/* ================= v1.9.0: звери под мою пачку ================= */
/* Считаем ветки и роли героев из «Моей пачки» и ранжируем связки зверей из BEAST_PAIRS по их назначению (поле r). */
function beastForSquad(){
  const el=F$('beastForSquad');if(!el||typeof BEAST_PAIRS==='undefined')return;
  const hs=(squad||[]).map(function(id){return HERO_DATA.find(function(x){return x.id===+id;});}).filter(Boolean);
  if(!hs.length){
    el.innerHTML='<div class="tip">Соберите героев во вкладке «Моя пачка» — здесь появится подбор зверей под ваш состав. <button class="fbchip" data-go="squad">Собрать пачку</button></div>';
    return;
  }
  const br={},tg={};
  hs.forEach(function(h){br[h.b]=(br[h.b]||0)+1;(h.tg||[]).forEach(function(k){tg[k]=(tg[k]||0)+1;});});
  const main=Object.keys(br).sort(function(a,b){return br[b]-br[a];})[0];
  const why=[];
  const scored=BEAST_PAIRS.map(function(p){
    const r=p.r.toLowerCase();let s=0;const rs=[];
    if(r.indexOf('райдер')>=0&&br['Райдеры']){s+=br['Райдеры']*2;rs.push('райдеров в пачке: '+br['Райдеры']);}
    if(r.indexOf('стрелк')>=0&&br['Стрелки']){s+=br['Стрелки']*2;rs.push('стрелков в пачке: '+br['Стрелки']);}
    if(r.indexOf('гарнизон')>=0&&tg.garrison){s+=tg.garrison*2;rs.push('гарнизонных героев: '+tg.garrison);}
    if(r.indexOf('ралли')>=0&&tg.rally){s+=tg.rally*2;rs.push('героев для сборов: '+tg.rally);}
    if(r.indexOf('поле')>=0){s+=1;if(!rs.length)rs.push('универсальная полевая связка');}
    return {p:p,s:s,rs:rs};
  }).sort(function(a,b){return b.s-a.s;}).slice(0,3);
  el.innerHTML='<h3>Под вашу пачку</h3><p class="sm mut">В пачке '+hs.length+' '+(hs.length===1?'герой':hs.length<5?'героя':'героев')+', больше всего — '+fEsc(main).toLowerCase()+'. Подбор по назначению связок; финальный выбор зависит от ваших звёзд и чипов.</p>'+
    '<div class="grid g3">'+scored.map(function(x,i){return '<div class="hero'+(i===0?' pick':'')+'"><div class="top"><span class="nm">'+fEsc(x.p.l)+' + '+fEsc(x.p.s)+'</span><span class="br">'+fEsc(x.p.r)+'</span></div><div class="meta">'+fEsc(x.rs.join('; '))+'</div><div class="note">'+fEsc(x.p.why)+'</div></div>';}).join('')+'</div>';
}
document.addEventListener('click',function(e){const g=e.target.closest('[data-go]');if(g&&typeof goTab==='function')goTab(g.dataset.go);});
document.querySelectorAll('nav button[data-t="beasts"]').forEach(function(b){b.addEventListener('click',beastForSquad);});
try{beastForSquad();}catch(e){}


/* ================= v1.9.1: резервная копия, ссылки на разделы ================= */
const BACKUP_KEYS=Object.keys(FKEYS).map(function(k){return FKEYS[k];}).concat(['ddTalentState','ddTalentBuilds','dls_favs_v2','dls_daily_v1','dls_cl_rare_v1','dls_notes_v1','dls_theme_v1']);
function backupExport(){
  const data={};BACKUP_KEYS.forEach(function(k){const v=localStorage.getItem(k);if(v!=null)data[k]=v;});
  if(!Object.keys(data).length){showToast('Копия','Пока нечего сохранять — данных нет.');return;}
  downloadText('doomsday-backup-'+new Date().toISOString().slice(0,10)+'.json',JSON.stringify({app:'doomsday-guide',v:1,date:new Date().toISOString(),data:data},null,2));
  showToast('Копия','Файл сохранён: пачка, герои, дневник, заметки, альянс.');
}
function backupImport(file){
  const rd=new FileReader();
  rd.onload=function(){
    try{
      const o=JSON.parse(rd.result);
      if(!o||o.app!=='doomsday-guide'||!o.data)throw new Error('не файл копии Doomsday Guide');
      const keys=Object.keys(o.data).filter(function(k){return BACKUP_KEYS.indexOf(k)>=0;});
      if(!keys.length)throw new Error('в файле нет данных');
      if(!confirm('Загрузить копию от '+String(o.date||'').slice(0,10)+'? Текущие данные ('+keys.length+' разделов) будут заменены.'))return;
      keys.forEach(function(k){localStorage.setItem(k,String(o.data[k]));});
      showToast('Копия','Данные загружены. Перезагружаю…');
      setTimeout(function(){location.reload();},700);
    }catch(e){showToast('Копия','Не получилось: '+e.message);}
  };
  rd.readAsText(file);
}
(function(){
  const b=F$('backupExport'),i=F$('backupImportBtn'),f=F$('backupImport');
  if(b)b.addEventListener('click',backupExport);
  if(i&&f){i.addEventListener('click',function(){f.click();});f.addEventListener('change',function(){if(f.files[0])backupImport(f.files[0]);f.value='';});}
})();

/* Ссылки на разделы и героев: #codes, #hero-1081 — работают кнопки «Назад/Вперёд» и перезагрузка */
(function(){
  function setHash(h){try{if(location.hash!=='#'+h)history.pushState(null,'','#'+h);}catch(e){}}
  function route(){
    const h=location.hash.replace(/^#/,'');
    if(!h)return;
    const m=h.match(/^hero-(\d+)$/);
    if(m){goTab('heroes');if(HERO_DATA.some(function(x){return x.id===+m[1];}))openHero(+m[1]);return;}
    if(document.getElementById('tab-'+h)){closeHero();goTab(h);}
  }
  document.querySelectorAll('nav button[data-t]').forEach(function(b){b.addEventListener('click',function(){setHash(b.dataset.t);});});
  const _open=openHero,_close=closeHero;
  openHero=function(id){_open(id);setHash('hero-'+id);};
  closeHero=function(){_close();if(/^#hero-/.test(location.hash)){const t=document.querySelector('.tab.on');setHash(t?t.id.replace('tab-',''):'home');}};
  window.addEventListener('hashchange',route);
  route();
})();


/* ================= v1.9.5: окно «Что нового» ================= */
const NEWS={
'1.10.0':{title:'Версия 1.10.0',groups:[
  ['Новые разделы',['Здания: 34 здания с русскими названиями, стоимостью (включая нефть), временем и требованиями по уровням.','Исследования: 66 технологий лаборатории со стоимостью, временем и нужным уровнем лаборатории.','Технологии альянса: 64 технологии, очки и размер взноса по уровням.','Снаряжение и Superheroes: описание систем, Energy Cores, Heroic Legacy.','Калькулятор тира зверя (0→13) во вкладке «Звери».','Рейды: Extreme Showdown, District Showdown, Archipelago Raid, Jungle Crisis. Таблица коллабораций с датами.']],
  ['Герои',['Русские названия скиллов у 81 героя: «Супер Гром (Super Thunder)».','В карточке героя: рекомендация зверя под ветку и кнопка «Собрать пачку с этим героем».']],
  ['Интерфейс',['Новая главная: быстрые действия, коды, ближайший ивент, избранные герои.','Меню со сворачиваемыми группами, ссылка на раздел в адресе (#codes) и возврат к последнему разделу.','Поиск с группировкой по разделам. Индикатор онлайн/офлайн.','Отзыв: кнопки «Открыть GitHub» и «Скопировать отзыв».']]
 ]},
'1.9.10':{title:'Версия 1.9.10',groups:[
  ['Альянс',['Результаты ивентов вшиты в таблицу участников: свой список ивентов (Антпед, Помпеи, Запретная зона, Био-безумие, Поиск зверя и любые свои), очки по выбранному ивенту, места 🥇🥈🥉, сумма и среднее, значок 🏆 у участника.']],
 ]},
'1.9.9':{title:'Версия 1.9.9',groups:[
  ['Альянс',['Распознавание ников со символами: область каждого ника вырезается со скрина и дополнительно распознаётся крупным планом — под значком 🔍 появляются варианты, ник подставляется одним кликом.']],
 ]},
 '1.9.8':{title:'Версия 1.9.8',groups:[
  ['Альянс',['Редактирование участников: кнопка ✏️ у игрока — ник, ветка, роль, день рождения и флаг «ведёт сборы» меняются прямо в списке.','В роль добавлено «Поле» (раньше были только Гарнизон и Осадник); по умолчанию новые игроки — «Поле».']]
 ]},'1.9.7':{title:'Версия 1.9.7',groups:[
  ['Альянс',['Распознавание скриншотов переделано под вид из игры: ник на строке выше «Мощь», скрины в 2-3 колонки — ник и мощность теперь сопоставляются по позиции.','Мощность распознаётся надёжно; ники с декоративными символами могут исказиться — правятся в таблице перед добавлением.']]
 ]},'1.9.6':{title:'Версия 1.9.6',groups:[
  ['Альянс',['Участники добавляются по скриншоту: вкладка «Состав альянса» → кнопка «📷 Со скриншота».','Распознаются ник и мощность (⚡); ветку войск и роль (гарнизон/осадник) отметьте вручную перед добавлением.','Можно вставить скриншот из буфера (Ctrl+V) и выбрать несколько файлов за раз. Ник существующего игрока обновляется, а не дублируется.']]
 ]},'1.9.5':{title:'Версия 1.9.5',groups:[
  ['Новый вид',['Меню слева (на телефоне — нижняя панель и кнопка «Меню»), разделы собраны по смыслу.','Новая тема оформления; светлая тема тоже обновлена.']],
  ['Герои',['Тиры по режимам: поле, сбор, гарнизон — выбор над списком.','В карточке героя — оценки разных источников и дата сверки.','Скиллы Адута, Себастьяна и Валерии; убраны Мотоко (это скин) и Такаси (не подтверждён).','Тандер Питерсон больше не дублируется; избранное и пачка перенесены автоматически.']],
  ['Таланты',['Новый планировщик: 14 деревьев, счётчик очков, готовые маршруты под героев и сохранение билдов.','Из карточки героя можно перейти к его маршруту талантов.']],
  ['Инструменты',['Звери: подбор связки под вашу «Мою пачку».','Резервная копия данных во вкладке «Мои герои».','Адреса вида #hero-1081 и кнопка «Назад» между разделами.','Ивенты с обратным отсчётом; коды сами уходят в архив после срока.','Проверка контрольной суммы при обновлении программы.','Тиры, герои и коды обновляются сами, без нового exe.','Поиск по задаче: «безмолвие», «лечение», «снимает защиту» — ищет по тексту скиллов.','«Лучшие марши из моих героев» во вкладке «Моя пачка».','Напоминания к ивентам одним нажатием и уведомления Windows.']],
  ['Исправлено',['Калькулятор контр-пика советовал обратное: против пехоты — пехоту. Теперь против пехоты — стрелки, против райдеров — пехота, против стрелков — райдеры.','Список героев больше не пустой при запуске.','Вкладка «Моя пачка» снова показывает разбор состава.','Список дней рождения в альянсе снова отображается.','Коллаборация Dune идёт до 17.02.2027, а не до 16.12.']]]}
};
(function(){
  const cur=APP_VERSION_FALLBACK,SEEN='ddSeenVer';
  function render(ver){
    const n=NEWS[ver];if(!n)return false;
    F$('newsTitle').textContent='Что нового — '+n.title;
    F$('newsBody').innerHTML=n.groups.map(function(g){return '<h4>'+fEsc(g[0])+'</h4><ul>'+g[1].map(function(x){return '<li>'+fEsc(x)+'</li>';}).join('')+'</ul>';}).join('');
    return true;
  }
  function open(){if(render(cur))F$('newsModal').classList.add('on');}
  function close(){F$('newsModal').classList.remove('on');try{localStorage.setItem(SEEN,cur);}catch(e){}}
  ['newsClose','newsOk'].forEach(function(id){F$(id).addEventListener('click',close);});
  F$('newsModal').addEventListener('click',function(e){if(e.target.id==='newsModal')close();});
  document.addEventListener('keydown',function(e){if(e.key==='Escape'&&F$('newsModal').classList.contains('on'))close();});
  F$('newsBtn').addEventListener('click',function(){document.body.classList.remove('nav-open');open();});
  /* Показываем один раз после обновления. Новому пользователю (данных ещё нет) — не показываем. */
  let seen=null;try{seen=localStorage.getItem(SEEN);}catch(e){}
  /* «Старый» пользователь — тот, кто уже что-то сохранял сам (а не то, что приложение пишет при запуске) */
  const existing=[FKEYS.mh,FKEYS.sq,FKEYS.di,FKEYS.al,FKEYS.pl,'dls_favs_v2','dls_notes_v1'].some(function(k){const v=localStorage.getItem(k);return v&&['[]','{}','null','\"\"'].indexOf(v)<0;});
  if(seen!==cur){
    if(seen||existing)setTimeout(open,600);
    else{try{localStorage.setItem(SEEN,cur);}catch(e){}}
  }
})();


/* ================= v1.9.1: удалённое обновление данных ================= */
const REMOTE_URL='https://raw.githubusercontent.com/Rus12325/doomsday-guide/main/data/remote.json';
function verGt(a,b){const x=String(a).split('.').map(Number),y=String(b).split('.').map(Number);for(let i=0;i<3;i++){if((x[i]||0)!==(y[i]||0))return (x[i]||0)>(y[i]||0);}return false;}
function loadRemoteData(){
  const ctl=typeof AbortController!=='undefined'?new AbortController():null;
  const to=setTimeout(function(){if(ctl)ctl.abort();},8000);
  fetch(REMOTE_URL+'?t='+Date.now(),{cache:'no-store',signal:ctl?ctl.signal:undefined}).then(function(r){return r.ok?r.json():null;}).then(function(o){
    clearTimeout(to);
    if(!o||!ddValidRemote(o)||o.ver<=DD_DATA_VER)return;
    if(o.min_app&&verGt(o.min_app,APP_VERSION_FALLBACK))return; /* данные для более новой программы */
    try{localStorage.setItem(DD_REMOTE_KEY,JSON.stringify(o));}catch(e){return;}
    const d=String(o.ver);
    showToast('Данные обновлены','Герои и коды от '+d.slice(6,8)+'.'+d.slice(4,6)+'.'+d.slice(0,4)+' готовы. Применятся при следующем запуске.');
  }).catch(function(){clearTimeout(to);});
}
setTimeout(loadRemoteData,2500);


/* ================= v1.9.1: лучшие марши из моих героев ================= */
const MARCH_TIER={'S':6,'S-':5,'A':4,'B':3,'C':2,'D':1,'F':0,'NEW':3.5,'—':3};
function bestMarches(){
  const out=F$('sqSuggest');
  const mine=Object.keys(myH).map(function(id){return {h:HERO_DATA.find(function(x){return x.id===+id;}),st:myH[id]||0};}).filter(function(x){return x.h;});
  if(mine.length<2){out.innerHTML='<p class="sm mut">Добавьте хотя бы двух героев во вкладке «Мои герои» — тогда я смогу подобрать марши.</p>';return;}
  const MODES=[['f','Поле (охота на врагов, соло-марши)'],['r','Сбор (атака на чужую базу)'],['g','Гарнизон (оборона базы)']];
  const sc=function(x,m){const t=heroTier(x.h,m)[0];return (MARCH_TIER[t]!=null?MARCH_TIER[t]:3)+0.8*(x.st/16);};
  const pairNote=function(a,b){return PAIRS.find(function(p){return (hIs(a,p.l)&&hIs(b,p.a))||(hIs(a,p.a)&&hIs(b,p.l));});};
  let html='';
  MODES.forEach(function(md){
    let best=null;
    mine.forEach(function(L){mine.forEach(function(A){
      if(L===A)return;
      const pn=pairNote(L.h,A.h);
      const s=sc(L,md[0])+0.6*sc(A,md[0])+(pn?1.5:0)+(L.h.b===A.h.b?0.5:0);
      if(!best||s>best.s)best={L:L,A:A,s:s,pn:pn};
    });});
    const L=best.L,A=best.A,tl=heroTier(L.h,md[0]),ta=heroTier(A.h,md[0]);
    html+='<div class="hero"><div class="top"><span class="nm">'+fEsc(md[1])+'</span></div>'+
      '<div class="meta">Лидер: <b>'+fEsc(L.h.n)+'</b> '+tierPill(tl[0])+(tl[1]?'<span class="mut sm"> общий тир</span>':'')+' · '+mhStageLabel(L.st)+'<br>Помощник: <b>'+fEsc(A.h.n)+'</b> '+tierPill(ta[0])+(ta[1]?'<span class="mut sm"> общий тир</span>':'')+' · '+mhStageLabel(A.st)+'</div>'+
      '<div class="note">'+(best.pn?'Проверенная связка из справочника: '+fEsc(best.pn.w)+'. '+fEsc(best.pn.why):'Готовой связки из справочника нет — выбраны сильнейшие по тиру и прокачке.')+(L.h.b!==A.h.b?' Ветки разные ('+fEsc(L.h.b)+' и '+fEsc(A.h.b)+'): баффы помощника на лидера действуют хуже.':'')+'</div></div>';
  });
  const weak=mine.filter(function(x){return (MARCH_TIER[x.h.tier]||0)>=5&&x.st<8;}).sort(function(a,b){return MARCH_TIER[b.h.tier]-MARCH_TIER[a.h.tier];}).slice(0,3);
  if(weak.length)html+='<p class="sm">💡 Сильные герои, которых стоит докачать: '+weak.map(function(x){return '<b>'+fEsc(x.h.n)+'</b> ('+mhStageLabel(x.st)+')';}).join(', ')+'.</p>';
  out.innerHTML='<div class="grid g3">'+html.replace(/<p class="sm">[\s\S]*$/,'')+'</div>'+(html.match(/<p class="sm">[\s\S]*$/)||[''])[0];
}
if(F$('sqSuggestBtn'))F$('sqSuggestBtn').addEventListener('click',bestMarches);


/* ================= v1.9.1: напоминания к ивентам и уведомления Windows ================= */
function ddNotify(title,body){
  try{if('Notification' in window&&Notification.permission==='granted')new Notification(title,{body:body});}catch(e){}
}
function ddAskNotify(){try{if('Notification' in window&&Notification.permission==='default')Notification.requestPermission();}catch(e){}}
document.addEventListener('click',function(e){
  const b=e.target.closest('[data-remind]');if(!b)return;
  let data;
  try{data=JSON.parse(decodeURIComponent(b.dataset.remind));}catch(err){return;}
  const name=data.n,end=new Date(data.end),lead=+data.lead;
  const at=new Date(end.getTime()-lead*60000);
  if(at<=new Date()){showToast('Напоминания','Это время уже прошло — до конца меньше '+(lead>=1440?'суток':'3 часов')+'.');return;}
  ddAskNotify();
  plan.items=plan.items||[];
  if(plan.items.some(function(x){return x.at===at.toISOString();})){showToast('Напоминания','Такое напоминание уже есть.');return;}
  plan.items.push({id:'p'+Date.now(),name:'До конца «'+name+'» '+(lead>=1440?'сутки':'3 часа'),at:at.toISOString(),on:true});
  plSave();plRender();
  showToast('Напоминания','Напомню '+at.toLocaleString('ru-RU',{day:'numeric',month:'long',hour:'2-digit',minute:'2-digit'})+', пока приложение открыто.');
});
