/* Удалённое обновление данных (герои, коды) без нового exe.
   Грузится ПОСЛЕ heroes-data.js и ДО app.js: если в кэше лежат более свежие проверенные данные,
   подменяет HERO_DATA на старте — тогда списки, фильтры и выпадающие меню строятся уже по ним.
   Свежий файл подтягивается в features.js (loadRemoteData) и применяется при следующем запуске. */
const DD_REMOTE_KEY='ddRemoteData';
const DD_BRANCHES=['Пехота','Райдеры','Стрелки'];
const DD_TIERS=['S','S-','A','B','C','D','F','NEW','—'];
/* Убираем из строк всё, что могло бы стать разметкой: данные попадают в innerHTML */
function ddClean(x){
  if(typeof x==='string')return x.replace(/[<>]/g,'').replace(/"/g,'”');
  if(Array.isArray(x))return x.map(ddClean);
  if(x&&typeof x==='object'){const o={};Object.keys(x).forEach(function(k){if(/^[A-Za-z_]\w*$/.test(k))o[k]=ddClean(x[k]);});return o;}
  return x;
}
function ddValidRemote(o){
  try{
    if(!o||typeof o.ver!=='number'||!Array.isArray(o.heroes)||!Array.isArray(o.codes))return false;
    if(o.heroes.length<50||o.heroes.length>400||o.codes.length>400)return false;
    const ids={};
    for(const h of o.heroes){
      if(typeof h.id!=='number'||ids[h.id])return false;ids[h.id]=1;
      if(typeof h.n!=='string'||!h.n||typeof h.en!=='string'||DD_BRANCHES.indexOf(h.b)<0||DD_TIERS.indexOf(h.tier)<0)return false;
      if(typeof h.rar!=='string'||!Array.isArray(h.sk))return false;
      for(const s of h.sk){if(!Array.isArray(s)||typeof s[0]!=='string'||typeof s[1]!=='string')return false;}
    }
    for(const c of o.codes){if(typeof c.c!=='string'||!c.c||typeof c.u!=='string')return false;}
    return true;
  }catch(e){return false;}
}
var DD_DATA_VER=DATA_VER;
(function(){
  try{
    const c=JSON.parse(localStorage.getItem(DD_REMOTE_KEY)||'null');
    if(c&&ddValidRemote(c)&&c.ver>DATA_VER){
      const hs=ddClean(c.heroes);
      HERO_DATA.splice(0,HERO_DATA.length);
      hs.forEach(function(h){HERO_DATA.push(h);});
      window.__REMOTE_CODES=ddClean(c.codes);
      DD_DATA_VER=c.ver;
    }
  }catch(e){}
})();
