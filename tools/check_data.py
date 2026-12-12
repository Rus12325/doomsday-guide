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


def read(path):
    with open(path, encoding='utf-8') as f:
        return f.read()


def js_literal_to_json(src):
    """Переводит JS-литерал (ключи без кавычек, строки в одинарных кавычках) в JSON."""
    out, i, n = [], 0, len(src)
    while i < n:
        c = src[i]
        if c in "'\"":
            q, j, buf = c, i + 1, []
            while j < n and src[j] != q:
                if src[j] == '\\' and j + 1 < n:
                    nxt = src[j + 1]
                    buf.append({'n': '\n', 't': '\t'}.get(nxt, nxt))
                    j += 2
                    continue
                buf.append(src[j])
                j += 1
            out.append(json.dumps(''.join(buf), ensure_ascii=False))
            i = j + 1
            continue
        m = re.match(r'([A-Za-z_]\w*)\s*:', src[i:])
        if m and (not out or out[-1].rstrip()[-1:] in '{,'):
            out.append('"%s":' % m.group(1))
            i += m.end()
            continue
        out.append(c)
        i += 1
    text = ''.join(out)
    text = re.sub(r',\s*([\]}])', r'\1', text)  # висячие запятые
    return json.loads(text)


def extract_array(src, name):
    m = re.search(r'const\s+%s\s*=\s*\[' % name, src)
    if not m:
        return None
    i, depth, j = m.end() - 1, 0, m.end() - 1
    in_str = None
    while j < len(src):
        ch = src[j]
        if in_str:
            if ch == '\\':
                j += 2
                continue
            if ch == in_str:
                in_str = None
        elif ch in "'\"":
            in_str = ch
        elif ch == '[':
            depth += 1
        elif ch == ']':
            depth -= 1
            if depth == 0:
                return js_literal_to_json(src[i:j + 1])
        j += 1
    return None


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
