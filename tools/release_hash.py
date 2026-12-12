# -*- coding: utf-8 -*-
"""Создаёт файл контрольной суммы для релиза.

    python tools/release_hash.py dist/DoomsdayGuide.exe

Появится dist/DoomsdayGuide.exe.sha256 — приложите его к релизу GitHub рядом с exe.
Приложение при обновлении сверит скачанный файл с этой суммой.
"""
import hashlib
import os
import sys

if len(sys.argv) < 2 or not os.path.isfile(sys.argv[1]):
    sys.exit('Укажите путь к exe: python tools/release_hash.py dist/DoomsdayGuide.exe')
path = sys.argv[1]
h = hashlib.sha256()
with open(path, 'rb') as f:
    for chunk in iter(lambda: f.read(1 << 20), b''):
        h.update(chunk)
out = path + '.sha256'
with open(out, 'w', encoding='utf-8') as f:
    f.write('%s  %s\n' % (h.hexdigest(), os.path.basename(path)))
print('SHA-256:', h.hexdigest())
print('Файл:', out)
