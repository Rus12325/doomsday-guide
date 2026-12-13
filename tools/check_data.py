# -*- coding: utf-8 -*-
"""Проверка данных справочника перед сборкой.

Запуск из корня репозитория:  python tools/check_data.py
Код выхода 1 — найдены ошибки (сборку лучше не выпускать), 0 — всё чисто.
Предупреждения (⚠) сборку не останавливают.
"""
import json
import os
import re
import sys
from datetime import datetime, timezone

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
WEB = os.path.join(ROOT, 'doomsday-guide')
errors, warns = [], []
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from dls_data import read, extract_array  # noqa: E402


def text_checks(label, text):
    for pat, msg in [
        (r'(?<=[а-яёa-z\d])\.\.(?!\.)', 'двойная точка'),
        (r'клиентн(ой|ая|ых|ую|ым)\b', '«клиентный» вместо «клиентский»'),
        (r'\d\.\d+%', 'десятичная точка в процентах (нужна запятая)'),
        (r'скил(?!л)', '«скил» вместо «скилл»'),
    ]:
        k = len(re.findall(pat, text))
        if k:
            warns.append('%s: %s — %d шт.' % (label, msg, k))


TIERS = {'S', 'S-', 'A', 'B', 'C', 'D', 'F', 'NEW', '—'}
BRANCHES = {'Пехота', 'Райдеры', 'Стрелки'}

# ---- Герои ----
heroes = extract_array(read(os.path.join(WEB, 'heroes-data.js')), 'HERO_DATA') or []
if not heroes:
    errors.append('heroes-data.js: не удалось прочитать HERO_DATA')
ids, names, ens = {}, {}, {}
for h in heroes:
    tag = '%s (%s)' % (h.get('n'), h.get('id'))
    for key, store in (('id', ids), ('n', names), ('en', ens)):
        v = h.get(key)
        if v in store:
            errors.append('Дубль %s=%s: %s и %s' % (key, v, store[v], tag))
        store[v] = tag
    if h.get('tier') not in TIERS:
        errors.append('%s: неизвестный тир «%s»' % (tag, h.get('tier')))
    if h.get('b') not in BRANCHES:
        errors.append('%s: неизвестная ветка «%s»' % (tag, h.get('b')))
    for mode, t in (h.get('tm') or {}).items():
        if mode not in ('f', 'r', 'g') or t not in TIERS:
            errors.append('%s: неверный тир по режиму %s=%s' % (tag, mode, t))
    pr = h.get('ord') or h.get('pr') or ''
    first = pr.split(' ')[0]
    if first and sorted(first.split('-')) != ['1', '2', '3', '4']:
        warns.append('%s: странный порядок прокачки «%s»' % (tag, pr))
    if h.get('rar') == 'Легендарный' and not h.get('sk'):
        warns.append('%s: нет скиллов' % tag)
text_checks('heroes-data.js', read(os.path.join(WEB, 'heroes-data.js')))


def hero_by_name(n):
    return any(h['n'] == n or h['n'].split(' ')[0] == n for h in heroes)


# Давно не сверялись с источниками
from datetime import date
old=[h['n'] for h in heroes if not h.get('vf') or (date.today()-date.fromisoformat(h['vf'])).days>90]
if old:
    warns.append('Не сверялись с источниками >90 дней (или нет даты vf): %d героев' % len(old))
sr=sum(1 for h in heroes if h.get('sr'))
print('Русские названия скиллов (sr): %d из %d героев' % (sr, sum(1 for h in heroes if h.get('sk'))))

# ---- Связки и коды ----
app = read(os.path.join(WEB, 'app.js'))
pairs = extract_array(app, 'PAIRS') or []
if not pairs:
    errors.append('app.js: не удалось прочитать PAIRS')
for p in pairs:
    for k in ('l', 'a'):
        if p.get(k) and not hero_by_name(p[k]):
            errors.append('Связка «%s + %s»: герой «%s» не найден в базе' % (p.get('l'), p.get('a'), p[k]))

today = datetime.now(timezone.utc).date().isoformat()
codes = extract_array(app, 'CODES') or []
seen = set()
for c in codes:
    code = c.get('c', '')
    if code in seen:
        errors.append('Код %s повторяется' % code)
    seen.add(code)
    if not c.get('x') and c.get('e') and c['e'] < today:
        warns.append('Код %s: срок %s прошёл — приложение само уберёт его в архив' % (code, c['e']))
text_checks('app.js', app)
text_checks('features.js', read(os.path.join(WEB, 'features.js')))

# ---- Ивенты ----
try:
    ev = json.loads(read(os.path.join(ROOT, 'events.json')))
    for it in ev.get('items', []):
        for k in ('start', 'end'):
            if it.get(k):
                try:
                    datetime.fromisoformat(it[k].replace('Z', '+00:00'))
                except ValueError:
                    errors.append('events.json «%s»: неверная дата %s=%s' % (it.get('n'), k, it[k]))
        if it.get('end') and it['end'][:10] < today:
            warns.append('events.json «%s»: уже закончился (%s) — можно удалить' % (it.get('n'), it['end'][:10]))
except Exception as e:  # noqa: BLE001
    errors.append('events.json не читается: %s' % e)

# ---- Дубли id в index.html ----
html = read(os.path.join(WEB, 'index.html'))
seen_ids = {}
for i in re.findall(r'\bid="([^"]+)"', html):
    seen_ids[i] = seen_ids.get(i, 0) + 1
for i, c in seen_ids.items():
    if c > 1:
        errors.append('index.html: id="%s" повторяется %d раза — getElementById найдёт только первый' % (i, c))

# ---- remote.json ----
rp = os.path.join(ROOT, 'data', 'remote.json')
mv = re.search(r'const DATA_VER=(\d+);', read(os.path.join(WEB, 'heroes-data.js')))
if not os.path.exists(rp):
    warns.append('data/remote.json нет — запустите python tools/export_remote.py (иначе игроки не получат данные без нового exe)')
else:
    try:
        rv = json.loads(read(rp)).get('ver')
        if not mv or str(rv) != mv.group(1):
            warns.append('data/remote.json не совпадает с heroes-data.js (ver %s и DATA_VER %s) — запустите python tools/export_remote.py' % (rv, mv.group(1) if mv else '?'))
    except Exception as e:  # noqa: BLE001
        errors.append('data/remote.json не читается: %s' % e)

# ---- Версии ----
v_py = re.findall(r"APP_VERSION\s*=\s*'([\d.]+)'", read(os.path.join(ROOT, 'dls_app.py')))
v_js = re.findall(r"APP_VERSION_FALLBACK='([\d.]+)'", app)
if v_py[:1] != v_js[:1]:
    errors.append('Версии не совпадают: dls_app.py=%s, app.js=%s' % (v_py, v_js))

print('Героев: %d, связок: %d, кодов: %d' % (len(heroes), len(pairs), len(codes)))
for w in warns:
    print('⚠ ' + w)
for e in errors:
    print('✖ ' + e)
print('Ошибок: %d, предупреждений: %d' % (len(errors), len(warns)))
sys.exit(1 if errors else 0)
