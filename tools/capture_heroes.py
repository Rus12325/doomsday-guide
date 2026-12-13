# -*- coding: utf-8 -*-
"""Съёмка экранов игры для пополнения базы героев.

Вы сами листаете героев в игре, а скрипт по горячей клавише сохраняет снимок.
Он НИЧЕГО не нажимает в игре — только делает скриншоты, поэтому к правилам игры
вопросов нет. Потом пришлите папку/архив со снимками в чат — данные внесу в базу.

Установка (один раз):
    pip install mss pillow pynput

Запуск из корня репозитория:
    python tools/capture_heroes.py                      весь основной монитор
    python tools/capture_heroes.py --window BlueStacks  только окно с таким заголовком (Windows)
    python tools/capture_heroes.py --region 0,0,1280,720

Клавиши:  F9 — снимок,  F8 — отменить последний,  F10 — выход и упаковка в zip.

Что снимать на КАЖДОГО героя (3–5 снимков):
    1. Карточка героя: имя, ветка, прозвище, звёзды.
    2. Вкладка «Навыки»: сразу все 4 скилла с описанием (при необходимости прокрутите — ещё снимок).
    3. Скилл ярости отдельно, если описание обрезано.
    4. Пробуждение (если есть) и таланты.
Порядок важен: снимайте героев подряд, не перемешивая.
"""
import argparse
import os
import sys
import time
import zipfile
from datetime import datetime

try:
    import mss
    from PIL import Image
    from pynput import keyboard
except ImportError:
    sys.exit('Не хватает библиотек. Выполните:  pip install mss pillow pynput')

OUT_DIR = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'captures')


def beep():
    try:
        import winsound
        winsound.Beep(1000, 80)
    except Exception:
        print('\a', end='', flush=True)


def window_region(title):
    try:
        import pygetwindow as gw
    except ImportError:
        sys.exit('Для --window нужен pygetwindow:  pip install pygetwindow')
    wins = [w for w in gw.getWindowsWithTitle(title) if w.width > 100]
    if not wins:
        sys.exit('Окно с заголовком «%s» не найдено' % title)
    w = wins[0]
    return {'left': w.left, 'top': w.top, 'width': w.width, 'height': w.height}


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('--window', help='часть заголовка окна игры/эмулятора (Windows)')
    ap.add_argument('--region', help='x,y,ширина,высота')
    args = ap.parse_args()

    os.makedirs(OUT_DIR, exist_ok=True)
    session = datetime.now().strftime('%Y%m%d-%H%M%S')
    sess_dir = os.path.join(OUT_DIR, session)
    os.makedirs(sess_dir)
    shots = []

    sct = mss.mss()

    def region():
        if args.region:
            x, y, w, h = [int(v) for v in args.region.split(',')]
            return {'left': x, 'top': y, 'width': w, 'height': h}
        if args.window:
            return window_region(args.window)
        return sct.monitors[1]

    def shot():
        try:
            img = sct.grab(region())
            path = os.path.join(sess_dir, 'shot_%04d.png' % (len(shots) + 1))
            Image.frombytes('RGB', img.size, img.bgra, 'raw', 'BGRX').save(path, optimize=True)
            shots.append(path)
            beep()
            print('  %3d  %s' % (len(shots), os.path.basename(path)), flush=True)
        except Exception as e:  # noqa: BLE001
            print('Не удалось сделать снимок:', e)

    def undo():
        if shots:
            p = shots.pop()
            try:
                os.remove(p)
            except OSError:
                pass
            print('  отменён', os.path.basename(p))

    def finish():
        if not shots:
            print('Снимков нет.')
            return False
        zpath = os.path.join(OUT_DIR, 'heroes-%s.zip' % session)
        with zipfile.ZipFile(zpath, 'w', zipfile.ZIP_DEFLATED) as z:
            for p in shots:
                z.write(p, os.path.basename(p))
        print('\nГотово: %d снимков → %s' % (len(shots), zpath))
        print('Пришлите этот файл в чат (если он больше ~30 МБ — разбейте на два).')
        return False

    print(__doc__.split('Установка')[0])
    print('Папка снимков:', sess_dir)
    print('F9 — снимок, F8 — отменить, F10 — выход.\n')

    state = {'run': True}

    def stop():
        state['run'] = False
        return False

    with keyboard.GlobalHotKeys({'<f9>': shot, '<f8>': undo, '<f10>': stop}):
        while state['run']:
            time.sleep(0.2)
    finish()


if __name__ == '__main__':
    main()
