/* Здания, исследования, технологии альянса и калькулятор тира зверя.
   Таблицы строятся при первом раскрытии карточки. Данные: buildings-data.js, research-data.js, alliancetech-data.js. */
(function () {
  'use strict';
  const RES = [['food', 'Еда'], ['wood', 'Дерево'], ['steel', 'Сталь'], ['oil', 'Нефть']];
  const time = l => (l.time < 60 ? l.time + ' с' : fmtT(l.time));

  /* Таблица уровней: показываем только те ресурсы, которые встречаются в строках */
  function table(rows, extra) {
    const used = RES.filter(r => rows.some(l => l[r[0]]));
    return '<div style="overflow-x:auto"><table><tr><th>Ур.</th>' +
      used.map(r => '<th>' + r[1] + '</th>').join('') +
      extra.map(e => '<th>' + e[0] + '</th>').join('') + '</tr>' +
      rows.map(l => '<tr><td class="sc">' + l.level + '</td>' +
        used.map(r => '<td>' + (l[r[0]] ? fmt(l[r[0]]) : '—') + '</td>').join('') +
        extra.map(e => '<td>' + e[1](l) + '</td>').join('') + '</tr>').join('') +
      '</table></div>';
  }

  /* Список раскрывающихся карточек; тело строится лениво */
  function list(el, items, title, body) {
    if (!items.length) { el.innerHTML = '<p class="mut">Ничего не найдено.</p>'; return; }
    el.innerHTML = items.map((x, i) =>
      '<details class="card" data-i="' + i + '"><summary>' + title(x) + '</summary><div></div></details>').join('');
    el.querySelectorAll('details').forEach(d => d.addEventListener('toggle', () => {
      const box = d.lastElementChild;
      if (d.open && !box.innerHTML) box.innerHTML = body(items[+d.dataset.i]);
    }));
  }

  const val = id => ($(id).value || '').trim().toLowerCase();

  /* ---- Здания ---- */
  const bName = {};
  BUILDINGS_DATA.forEach(b => { bName[b.id] = b.n; });
  let bCat = '';
  function buildings() {
    const s = val('bq');
    list($('bList'),
      BUILDINGS_DATA.filter(b => (!bCat || b.cat === bCat) && (!s || (b.n + ' ' + b.en).toLowerCase().includes(s))),
      b => '<b>' + b.n + '</b> <span class="mut sm">' + b.en + ' · макс. ' + b.max + ' ур.</span>',
      b => table(b.levels, [
        ['Время', time],
        ['Требует', l => (l.req || []).map(r => (bName[r[0]] || '#' + r[0]) + ' ' + r[1]).join(', ') || '—']
      ]));
  }

  /* ---- Исследования ---- */
  let rCat = 'eco';
  function research() {
    const s = val('rq');
    list($('resList'),
      RESEARCH_DATA.filter(t => (s ? (t.n + ' ' + t.en).toLowerCase().includes(s) : t.g === rCat)),
      t => '<b>' + t.n + '</b> <span class="mut sm">' + t.en + ' · макс. ' + t.maxLevel + '</span>',
      t => table(t.costs, [['Время', time], ['Лаборатория', l => l.lab]]));
  }

  /* ---- Технологии альянса ---- */
  const AT_GROUP = { 21: 'Развитие', 22: 'Территория', 23: 'Бой', 24: 'Марш и ресурсы', 25: 'Особое' };
  function alliance() {
    const s = val('atq');
    list($('atList'),
      ALLIANCETECH_DATA.filter(t => !s || (t.n + ' ' + t.name).toLowerCase().includes(s)),
      t => '<b>' + t.n + '</b> <span class="mut sm">' + (AT_GROUP[t.g] || '') + ' · ' + t.name + ' · макс. ' + t.maxLevel + '</span>',
      t => table(t.costs, [['Очки', l => fmt(l.progress)]]));
  }

  function filterButtons(cls, attr, set) {
    document.querySelectorAll('.' + cls).forEach(btn => btn.addEventListener('click', () => {
      document.querySelectorAll('.' + cls).forEach(x => x.classList.remove('on'));
      btn.classList.add('on');
      set(btn.dataset[attr]);
    }));
  }
  filterButtons('bfb', 'bb', v => { bCat = v; buildings(); });
  filterButtons('rfb', 'rb', v => { rCat = v; $('rq').value = ''; research(); });
  $('bq').addEventListener('input', buildings);
  $('rq').addEventListener('input', research);
  $('atq').addEventListener('input', alliance);

  /* ---- Калькулятор тира зверя: 60 фрагментов до 7-го тира, 120 до 12-го, 180 за 13-й ---- */
  function beastPromo() {
    const clamp = id => Math.max(0, Math.min(13, Math.floor(+$(id).value || 0)));
    const a = clamp('bp_from'), b = clamp('bp_to');
    let need = 0;
    for (let t = a + 1; t <= b; t++) need += t <= 7 ? 60 : t <= 12 ? 120 : 180;
    $('bp_out').innerHTML = b > a
      ? 'Тир ' + a + ' → ' + b + ': нужно <b>' + fmt(need) + '</b> фрагментов.'
      : 'Цель должна быть выше текущего тира.';
  }
  $('bp_from').addEventListener('input', beastPromo);
  $('bp_to').addEventListener('input', beastPromo);

  buildings(); research(); alliance(); beastPromo();
})();
