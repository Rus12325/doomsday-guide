/* Планировщик талантов: деревья, очки, готовые маршруты. Данные — в talents-data.js.
   Планировщик считает очки и ведёт по маршруту, но НЕ проверяет порядок открытия узлов:
   схема связей в источниках только в картинках. Сверяйтесь с деревом в игре. */
const TP_KEY='ddTalentState',TP_SAVED='ddTalentBuilds';
let tp=fLoad(TP_KEY,{trees:{blue:'skills',red:'infantry',yellow:'garrison'},pts:31,alloc:{},preset:''});
let tpSaved=fLoad(TP_SAVED,[]);
function tpSave(){fSave(TP_KEY,tp);}
const TP_COLOR_NAME={blue:'Синее',red:'Красное',yellow:'Жёлтое'};
function tpTree(id){return TALENT_TREES.find(function(t){return t.id===id;});}
function tpKey(tid,i){return tid+'|'+i;}
function tpNodeIdx(tid,en,target){
  const t=tpTree(tid);if(!t)return -1;
  let f=-1;
  t.nodes.forEach(function(n,i){if(n[1]===en){if(n[2]===target&&f<0)f=i;}});
  if(f>=0)return f;
  return t.nodes.findIndex(function(n){return n[1]===en;});
}
function tpUsed(){let s=0;Object.keys(tp.alloc).forEach(function(k){s+=tp.alloc[k]||0;});return s;}
function tpTreeUsed(tid){let s=0;Object.keys(tp.alloc).forEach(function(k){if(k.split('|')[0]===tid)s+=tp.alloc[k]||0;});return s;}
function tpNodeRow(tid,n,i){
  const key=tpKey(tid,i),v=tp.alloc[key]||0,fl=n[5]||'';
  const tags=(fl.indexOf('c')>=0?'<span class="tpTag cap">вершина</span>':'')+(fl.indexOf('r')>=0?'<span class="tpTag rage">ярость</span>':'')+(fl.indexOf('x')>=0&&v>0?'<span class="tpTag bad">обычно вредит</span>':(fl.indexOf('x')>=0?'<span class="tpTag warn">обычно не брать</span>':''));
  return '<div class="tpNode'+(v>0?' on':'')+(v>=n[2]?' full':'')+(fl.indexOf('x')>=0?' avoid':'')+'">'+
    '<div class="tpMain"><span class="tpPos" title="Номер узла в дереве по вики">'+(n[0]||'?')+'</span>'+
    '<div class="tpName"><b>'+fEsc(n[3])+(fl.indexOf('o')>=0?'':' <span class="mut sm" title="Рабочий перевод: в игре название может отличаться">≈</span>')+'</b> <span class="mut sm">'+fEsc(n[1])+'</span>'+tags+'<div class="sm mut">'+fEsc(n[4])+'</div></div></div>'+
    '<div class="tpCtl"><button class="tpBtn" data-tp="-" data-t="'+tid+'" data-i="'+i+'" aria-label="Меньше">−</button><span class="tpLv">'+v+'/'+n[2]+'</span><button class="tpBtn" data-tp="+" data-t="'+tid+'" data-i="'+i+'" aria-label="Больше">+</button></div></div>';
}
function tpRender(){
  const root=F$('tpTrees');if(!root)return;
  ['blue','red','yellow'].forEach(function(c){
    const sel=F$('tpSel-'+c);if(!sel)return;
    if(!sel.options.length)sel.innerHTML='<option value="">— не выбрано —</option>'+TALENT_TREES.filter(function(t){return t.c===c;}).map(function(t){return '<option value="'+t.id+'">'+fEsc(t.n)+'</option>';}).join('');
    sel.value=tp.trees[c]||'';
  });
  F$('tpPts').value=tp.pts;
  const used=tpUsed(),left=tp.pts-used;
  F$('tpBar').innerHTML='<div class="tpFill'+(left<0?' over':'')+'" style="width:'+Math.min(100,Math.round(used/Math.max(1,tp.pts)*100))+'%"></div>';
  F$('tpStat').innerHTML='Потрачено <b>'+used+'</b> из <b>'+tp.pts+'</b> · '+(left>=0?'осталось <b>'+left+'</b>':'<span class="bad">перебор на '+(-left)+'</span>');
  /* шаги маршрута */
  const pr=TALENT_PRESETS.find(function(p){return p.id===tp.preset;});
  const sb=F$('tpSteps');
  if(pr){
    let done=0;
    const rows=pr.s.map(function(st,k){
      const i=tpNodeIdx(st[0],st[1],st[2]);const nd=i>=0?tpTree(st[0]).nodes[i]:null;
      const have=i>=0?(tp.alloc[tpKey(st[0],i)]||0):0,ok=nd&&have>=st[2];if(ok)done++;
      return '<li class="'+(ok?'ok':'')+'">'+(ok?'✓ ':'')+'<b>'+fEsc(nd?nd[3]:st[1])+'</b> до '+st[2]+' ур. <span class="mut sm">('+fEsc(tpTree(st[0])?tpTree(st[0]).n:st[0])+(nd&&nd[0]?', узел '+nd[0]:'')+') — сейчас '+have+'</span></li>';
    }).join('');
    sb.innerHTML='<h4>Маршрут: '+fEsc(pr.n)+' <span class="mut sm">('+done+' из '+pr.s.length+')</span></h4><ol class="sm">'+rows+'</ol><p class="sm">'+fEsc(pr.note)+'</p><p class="sm mut">Источники: '+fEsc(pr.src)+'.</p>';
  }else sb.innerHTML='<p class="sm mut">Выберите готовый маршрут под вашего героя или расставляйте очки сами.</p>';
  /* деревья */
  root.innerHTML=['blue','red','yellow'].map(function(c){
    const t=tpTree(tp.trees[c]);if(!t)return '';
    const rows=t.nodes.length?t.nodes.map(function(n,i){return tpNodeRow(t.id,n,i);}).join(''):'<p class="sm mut">Для этого дерева в источниках нет таблицы узлов.</p>';
    return '<div class="tpTreeBox c-'+c+'"><h3>'+TP_COLOR_NAME[c]+' дерево: '+fEsc(t.n)+' <span class="mut sm">'+fEsc(t.en)+' · потрачено '+tpTreeUsed(t.id)+'</span></h3>'+rows+'</div>';
  }).join('');
  /* сохранённые */
  F$('tpSaved').innerHTML=tpSaved.length?tpSaved.map(function(b,i){return '<div class="itemrow"><b>'+fEsc(b.n)+'</b><span class="mut sm">'+b.used+' очк.</span><button class="fbchip" data-tpload="'+i+'">Загрузить</button><button class="xdel" data-tpdel="'+i+'" aria-label="Удалить">🗑</button></div>';}).join(''):'<p class="sm mut">Сохранённых билдов нет.</p>';
}
function tpAdjust(tid,i,d){
  const t=tpTree(tid);if(!t)return;const n=t.nodes[i],key=tpKey(tid,i);
  const v=Math.max(0,Math.min(n[2],(tp.alloc[key]||0)+d));
  if(v)tp.alloc[key]=v;else delete tp.alloc[key];
  tpSave();tpRender();
}
function tpAutofill(){
  const pr=TALENT_PRESETS.find(function(p){return p.id===tp.preset;});if(!pr)return;
  tp.alloc={};let left=tp.pts;
  pr.s.forEach(function(st){
    const i=tpNodeIdx(st[0],st[1],st[2]);if(i<0||left<=0)return;
    const k=tpKey(st[0],i),give=Math.min(st[2],left);
    tp.alloc[k]=Math.max(tp.alloc[k]||0,give);left-=give;
  });
  tpSave();tpRender();
}
function tpApplyPreset(id){
  tp.preset=id;const pr=TALENT_PRESETS.find(function(p){return p.id===id;});
  if(pr){['blue','red','yellow'].forEach(function(c){
    const tid=pr.trees.find(function(x){return x&&tpTree(x)&&tpTree(x).c===c;});
    if(tid)tp.trees[c]=tid;
  });}
  tp.alloc={};tpSave();tpRender();
}
function tpText(){
  const lines=['Билд талантов Doomsday Guide','Очки: '+tpUsed()+' из '+tp.pts];
  ['blue','red','yellow'].forEach(function(c){
    const t=tpTree(tp.trees[c]);if(!t)return;
    const ns=t.nodes.map(function(n,i){const v=tp.alloc[tpKey(t.id,i)]||0;return v?n[3]+' '+v+'/'+n[2]:'';}).filter(Boolean);
    lines.push(TP_COLOR_NAME[c]+' — '+t.n+': '+(ns.join(', ')||'ничего'));
  });
  return lines.join('\n');
}
function tpRoutes(){
  const el=F$('tpRoutes');if(!el)return;
  el.innerHTML=TALENT_PRESETS.map(function(p){
    const hs=p.heroes.map(function(n){const h=hByN(n);return h?'<button class="fbchip" data-hero="'+h.id+'">'+fEsc(h.n)+'</button>':'<span class="chip">'+fEsc(n)+'</span>';}).join('');
    const path=p.s.map(function(st){const t=tpTree(st[0]);return '<span class="tpStep c-'+(t?t.c:'x')+'">'+fEsc(st[1])+' '+st[2]+'</span>';}).join('<span class="mut"> → </span>');
    return '<div class="card"><h3>'+fEsc(p.n)+'</h3><div class="chips" style="margin:4px 0">'+hs+'</div><div class="tpPath">'+path+'</div><p class="sm">'+fEsc(p.note)+'</p><button class="fbchip cur" data-tproute="'+p.id+'">Открыть в планировщике</button></div>';
  }).join('');
  F$('tpGloss').innerHTML=TALENT_GLOSSARY.map(function(g){return '<div class="card"><h3>'+fEsc(g[1])+' <span class="mut sm">'+fEsc(g[0])+'</span></h3><p class="sm">'+fEsc(g[2])+'</p></div>';}).join('');
}
function tpInit(){
  if(!F$('tpTrees'))return;
  F$('tpPreset').innerHTML='<option value="">— без маршрута —</option>'+TALENT_PRESETS.map(function(p){return '<option value="'+p.id+'">'+fEsc(p.n)+'</option>';}).join('');
  F$('tpPreset').value=tp.preset||'';
  F$('tpPreset').addEventListener('change',function(){tpApplyPreset(this.value);});
  ['blue','red','yellow'].forEach(function(c){F$('tpSel-'+c).addEventListener('change',function(){tp.trees[c]=this.value;tpSave();tpRender();});});
  F$('tpPts').addEventListener('change',function(){tp.pts=Math.max(1,Math.min(200,+this.value||31));tpSave();tpRender();});
  F$('tpFill').addEventListener('click',tpAutofill);
  F$('tpReset').addEventListener('click',function(){tp.alloc={};tpSave();tpRender();});
  F$('tpCopy').addEventListener('click',function(){
    const txt=tpText();
    (navigator.clipboard?navigator.clipboard.writeText(txt):Promise.reject()).then(function(){showToast('Таланты','Билд скопирован.');},function(){showToast('Таланты',txt,12000);});
  });
  F$('tpSaveBtn').addEventListener('click',function(){
    const name=(F$('tpName').value||'').trim()||('Билд '+(tpSaved.length+1));
    tpSaved.push({n:name,trees:JSON.parse(JSON.stringify(tp.trees)),pts:tp.pts,alloc:JSON.parse(JSON.stringify(tp.alloc)),preset:tp.preset,used:tpUsed()});
    fSave(TP_SAVED,tpSaved);F$('tpName').value='';tpRender();showToast('Таланты','Билд «'+name+'» сохранён.');
  });
  document.addEventListener('click',function(e){
    const b=e.target.closest('[data-tp]');
    if(b){tpAdjust(b.dataset.t,+b.dataset.i,b.dataset.tp==='+'?1:-1);return;}
    const l=e.target.closest('[data-tpload]');
    if(l){const s=tpSaved[+l.dataset.tpload];if(s){tp={trees:s.trees,pts:s.pts,alloc:s.alloc,preset:s.preset||''};tpSave();F$('tpPreset').value=tp.preset;tpRender();}return;}
    const d=e.target.closest('[data-tpdel]');
    if(d){tpSaved.splice(+d.dataset.tpdel,1);fSave(TP_SAVED,tpSaved);tpRender();return;}
    const r=e.target.closest('[data-tproute]');
    if(r){if(typeof closeHero==='function')closeHero();tpApplyPreset(r.dataset.tproute);F$('tpPreset').value=tp.preset;goTab('talents');const c=F$('tpCard');if(c&&c.scrollIntoView)c.scrollIntoView({behavior:'smooth',block:'start'});return;}
    const h=e.target.closest('#tab-talents [data-hero]');
    if(h){openHero(+h.dataset.hero);}
  });
  tpRoutes();tpRender();
}
/* Ссылка на маршрут в карточке героя */
(function(){
  const _open=openHero;
  openHero=function(id){
    _open(id);
    try{
      const h=HERO_DATA.find(function(x){return x.id===id;});
      const pr=h&&TALENT_PRESETS.find(function(p){return p.heroes.some(function(n){return hIs(h,n);});});
      const card=document.getElementById('heroModalCard');
      if(pr&&card&&!card.querySelector('.tpLink'))card.insertAdjacentHTML('beforeend','<div class="tpLink note">🌳 Таланты: маршрут «'+fEsc(pr.n)+'» — <button class="fbchip" data-tproute="'+pr.id+'">открыть в планировщике</button></div>');
    }catch(e){}
  };
})();
tpInit();
