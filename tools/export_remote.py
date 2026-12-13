# -*- coding: utf-8 -*-
"""Собирает data/remote.json — данные, которые приложение подтягивает с GitHub без нового exe.

    python tools/export_remote.py

Что делает:
  1. Читает героев (heroes-data.js) и коды (app.js).
  2. Ставит новую метку версии данных DATA_VER (ГГГГММДДЧЧММ) и в heroes-data.js, и в remote.json.
  3. Пишет data/remote.json — закоммитьте его в main, и приложения игроков обновят тиры, героев и коды сами.

Приложение применяет remote.json только если его ver больше, чем у данных внутри exe/кэша,
и только после строгой проверки формы (неверный файл просто игнорируется).
"""
import json
import os
import re
import sys
from datetime import datetime, timezone

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from dls_data import read, extract_array  # noqa: E402

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
WEB = os.path.join(ROOT, 'doomsday-guide')

heroes = extract_array(read(os.path.join(WEB, 'heroes-data.js')), 'HERO_DATA')
codes = extract_array(read(os.path.join(WEB, 'app.js')), 'CODES')
if not heroes or not codes:
    sys.exit('Не удалось прочитать героев или коды')

ver = int(datetime.now(timezone.utc).strftime('%Y%m%d%H%M'))
hp = os.path.join(WEB, 'heroes-data.js')
src = read(hp)
src = re.sub(r'const DATA_VER=\d+;', 'const DATA_VER=%d;' % ver, src)
with open(hp, 'w', encoding='utf-8') as f:
    f.write(src)

os.makedirs(os.path.join(ROOT, 'data'), exist_ok=True)
out = os.path.join(ROOT, 'data', 'remote.json')
with open(out, 'w', encoding='utf-8') as f:
    json.dump({'ver': ver, 'min_app': '1.9.1', 'heroes': heroes, 'codes': codes}, f, ensure_ascii=False, separators=(',', ':'))
print('DATA_VER =', ver)
print('Героев: %d, кодов: %d → %s (%d КБ)' % (len(heroes), len(codes), out, os.path.getsize(out) // 1024))
