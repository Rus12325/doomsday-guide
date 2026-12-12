# -*- coding: utf-8 -*-
"""Doomsday Collector — сбор данных о героях игры через скриншоты.

Как пользоваться:
  1. Запусти игру (на ПК или в эмуляторе: BlueStacks, LDPlayer, Google Play Games).
  2. В программе выбери окно игры (клавиша W), нажми C — скриншот+распознавание.
     Или просто жми F9 в любой момент — скриншот сохранится в папку shots.
  3. Программа распознаёт текст (OCR, русский+английский) и делает черновик
     карточки героя в папке drafts — поправь руками в Блокноте, если OCR ошибся.
  4. Клавиша E — экспорт: собирает все черновики в doomsday-heroes.json
     и готовые строки для вставки в heroes-data.js приложения.

Зависимости: pip install pytesseract mss pillow
              Tesseract OCR (https://github.com/UB-Mannheim/tesseract/releases)
Русский язык лежит рядом с программой в папке tessdata.
"""
import ctypes
import json
import os
import re
import sys
import time
from datetime import datetime

APP_DIR = os.path.dirname(os.path.abspath(__file__))
FROZEN = getattr(sys, 'frozen', False)
BASE_DIR = getattr(sys, '_MEIPASS', APP_DIR)
SHOTS = os.path.join(APP_DIR, 'shots')
DRAFTS = os.path.join(APP_DIR, 'drafts')
TESSDATA = os.path.join(BASE_DIR, 'tessdata') if os.path.isdir(os.path.join(BASE_DIR, 'tessdata')) else os.path.join(APP_DIR, 'tessdata')
os.makedirs(SHOTS, exist_ok=True)
os.makedirs(DRAFTS, exist_ok=True)

user32 = ctypes.windll.user32
VK_F9 = 0x78
VK_F10 = 0x79
PLAN_FILE = os.path.join(APP_DIR, 'autopilot.json')

BRANCHES = [('пехот', 'Пехота'), ('стрелк', 'Стрелки'), ('райдер', 'Райдеры'), ('кавалер', 'Райдеры')]
TIERS = ['S-', 'S', 'A', 'B', 'C', 'D', 'F']


def list_windows():
    """Видимые окна с заголовками."""
    res = []
    @ctypes.WINFUNCTYPE(ctypes.c_bool, ctypes.c_void_p, ctypes.c_void_p)
    def cb(hwnd, _):
        if user32.IsWindowVisible(hwnd):
            n = user32.GetWindowTextLengthW(hwnd)
            if n > 2:
                buf = ctypes.create_unicode_buffer(n + 1)
                user32.GetWindowTextW(hwnd, buf, n + 1)
                res.append((hwnd, buf.value))
        return True
    user32.EnumWindows(cb, 0)
    return res


def window_rect(hwnd):
    import ctypes.wintypes as wt
    rect = wt.RECT()
    user32.GetWindowRect(hwnd, ctypes.byref(rect))
    return {'left': rect.left, 'top': rect.top, 'width': rect.right - rect.left, 'height': rect.bottom - rect.top}


def capture(hwnd=None):
    """Скриншот окна (или всего экрана) -> PNG в shots, возвращает путь."""
    import mss
    import mss.tools
    if hwnd:
        region = window_rect(hwnd)
        if region['width'] < 50 or region['height'] < 50:
            print('Окно свёрнуто или слишком мало — разверни игру.')
            return None
    else:
        region = user32 and {'left': 0, 'top': 0, 'width': user32.GetSystemMetrics(0), 'height': user32.GetSystemMetrics(1)}
    path = os.path.join(SHOTS, 'shot-%s.png' % datetime.now().strftime('%Y%m%d-%H%M%S'))
    with mss.mss() as sct:
        img = sct.grab(region)
        mss.tools.to_png(img.rgb, img.size, output=path)
    print('Скриншот:', path)
    return path


TESSERACT_URL = 'https://github.com/UB-Mannheim/tesseract/releases/download/v5.4.0.20240606/tesseract-ocr-w64-setup-5.4.0.20240606.exe'


def _install_tesseract():
    """Tesseract не найден — предлагаем скачать и тихо поставить."""
    import urllib.request
    import subprocess
    print('Tesseract OCR не найден. Скачать и установить автоматически (~65 МБ, один раз)? [Y/n]')
    try:
        ans = input().strip().lower()
    except EOFError:
        return False
    if ans not in ('', 'y', 'yes', 'д', 'да'):
        print('Ок, поставь Tesseract сам: https://github.com/UB-Mannheim/tesseract/releases')
        return False
    tmp = os.path.join(os.environ.get('TEMP', APP_DIR), 'tesseract-setup.exe')
    print('Скачиваю...')
    try:
        urllib.request.urlretrieve(TESSERACT_URL, tmp)
        print('Устанавливаю тихо...')
        subprocess.run([tmp, '/VERYSILENT', '/SUPPRESSMSGBOXES', '/NORESTART'], check=True)
    except Exception as e:
        print('Не получилось: %s — поставь Tesseract вручную с сайта выше.' % e)
        return False
    return os.path.exists(r'C:\Program Files\Tesseract-OCR\tesseract.exe')


def _tesseract_cmd():
    """Ищем tesseract.exe: внутри сборки -> PATH -> Program Files -> рядом."""
    if FROZEN:
        p = os.path.join(BASE_DIR, 'tesseract', 'tesseract.exe')
        if os.path.exists(p):
            return p
    import shutil
    p = shutil.which('tesseract')
    if p:
        return p
    for cand in (r'C:\Program Files\Tesseract-OCR\tesseract.exe',
                 r'C:\Program Files (x86)\Tesseract-OCR\tesseract.exe',
                 os.path.join(APP_DIR, 'tesseract.exe')):
        if os.path.exists(cand):
            return cand
    if _install_tesseract() and os.path.exists(r'C:\Program Files\Tesseract-OCR\tesseract.exe'):
        return r'C:\Program Files\Tesseract-OCR\tesseract.exe'
    return 'tesseract'


def _tessdata_ready():
    """Tesseract не любит кириллицу в путях — копируем модели в C:\\Users\\Public."""
    pub = os.path.join(os.environ.get('PUBLIC', r'C:\Users\Public'), 'dls-tessdata')
    os.makedirs(pub, exist_ok=True)
    for f in ('rus.traineddata', 'eng.traineddata'):
        src = os.path.join(TESSDATA, f)
        dst = os.path.join(pub, f)
        if os.path.exists(src) and (not os.path.exists(dst) or os.path.getsize(dst) != os.path.getsize(src)):
            try:
                import shutil
                shutil.copyfile(src, dst)
            except OSError as e:
                print('не смог скопировать', f, e)
    return pub if os.path.exists(os.path.join(pub, 'rus.traineddata')) else TESSDATA


def ocr(path):
    """Распознавание текста (rus+eng)."""
    import pytesseract
    from PIL import Image
    pytesseract.pytesseract.tesseract_cmd = _tesseract_cmd()
    tessdata = _tessdata_ready()
    img = Image.open(path)
    # Скриншоты игры распознаются лучше в 2x и в градациях серого
    img = img.convert('L').resize((img.width * 2, img.height * 2))
    cfg = '--tessdata-dir %s --psm 6' % tessdata
    txt = pytesseract.image_to_string(img, lang='rus+eng', config=cfg)
    out = os.path.splitext(path)[0] + '.txt'
    with open(out, 'w', encoding='utf-8') as f:
        f.write(txt)
    print('OCR текст:', out, '(%d строк)' % len([l for l in txt.splitlines() if l.strip()]))
    return txt


def parse_hero(txt, source=''):
    """Черновик карточки героя из распознанного текста."""
    lines = [l.strip() for l in txt.splitlines() if l.strip()]
    name = ''
    # Первая короткая строка без цифр — кандидат в имя героя
    while lines and (len(lines[0]) > 40 or lines[0][0].isdigit()):
        lines.pop(0)
    if lines:
        name = lines.pop(0)
    branch = ''
    tier = ''
    body_start = 0
    for i, l in enumerate(lines[:4]):
        low = l.lower()
        for key, val in BRANCHES:
            if key in low:
                branch = val
        m = re.search(r'(?<![A-Za-z0-9])(S-|S|A|B|C|D|F)(?![A-Za-z0-9])', l)
        if m and len(l) <= 60:
            tier = m.group(1)
        if branch or tier:
            body_start = i + 1
            break
    lines = lines[body_start:]
    skills = []
    cur_name, cur_text = '', ''
    for l in lines:
        if len(l) <= 40 and not l.endswith('.') and not l.endswith(',') and cur_text:
            skills.append({'name': cur_name, 'text': cur_text.strip()})
            cur_name, cur_text = l, ''
        elif not cur_name:
            cur_name = l
        else:
            cur_text += ' ' + l
    if cur_name and cur_text:
        skills.append({'name': cur_name, 'text': cur_text.strip()})
    if len(skills) > 6:
        skills = skills[-6:]
    return {'name': name, 'en': '', 'branch': branch, 'tier': tier, 'skills': skills, 'note': '', 'source': source}


def draft_from_shot(path):
    txt_path = os.path.splitext(path)[0] + '.txt'
    if not os.path.exists(txt_path):
        txt = ocr(path)
    else:
        txt = open(txt_path, encoding='utf-8').read()
    d = parse_hero(txt, os.path.basename(path))
    name = os.path.splitext(os.path.basename(path))[0]
    out = os.path.join(DRAFTS, name + '.json')
    with open(out, 'w', encoding='utf-8') as f:
        json.dump(d, f, ensure_ascii=False, indent=2)
    print('Черновик:', out, '— проверь и поправь в Блокноте (ветка: %s, тир: %s, скиллов: %d)' % (d['branch'] or '?', d['tier'] or '?', len(d['skills'])))
    return out


def export():
    """Все черновики -> doomsday-heroes.json + готовые строки для heroes-data.js."""
    heroes = []
    for fn in sorted(os.listdir(DRAFTS)):
        if fn.endswith('.json'):
            try:
                heroes.append(json.load(open(os.path.join(DRAFTS, fn), encoding='utf-8')))
            except Exception as e:
                print('пропускаю', fn, e)
    if not heroes:
        print('Черновиков нет — сначала собери героев (клавиша C или F9).')
        return
    data = {'app': 'doomsday-guide', 'date': datetime.now().isoformat(), 'heroes': heroes}
    out_json = os.path.join(APP_DIR, 'doomsday-heroes.json')
    with open(out_json, 'w', encoding='utf-8') as f:
        json.dump(data, f, ensure_ascii=False, indent=2)
    lines = []
    for h in heroes:
        sk = ', '.join("['%s','%s']" % (s['name'].replace("'", ''), s['text'].replace("'", '')) for s in h['skills'] if s['name'])
        lines.append("{n:'%s', b:'%s', tier:'%s', sk:[%s]%s}" % (
            h.get('name', ''), h.get('branch', ''), h.get('tier', ''), sk,
            ", note:'%s'" % h['note'].replace("'", '') if h.get('note') else ''))
    out_js = os.path.join(APP_DIR, 'heroes-data-snippet.js')
    with open(out_js, 'w', encoding='utf-8') as f:
        f.write('// Готовые записи для heroes-data.js (проверь id и поля n/en/b/tier/ord/pr)\n' + '\n'.join(lines) + '\n')
    print('Экспорт: %s (%d героев)' % (out_json, len(heroes)))
    print('Строки для вставки: %s' % out_js)


def f9_pressed():
    return bool(user32.GetAsyncKeyState(VK_F9) & 0x8000)


def f10_pressed():
    return bool(user32.GetAsyncKeyState(VK_F10) & 0x8000)


def wait_f10_point(hwnd, hint):
    """Ждёт F10 и возвращает координаты мыши относительно окна игры."""
    import ctypes.wintypes as wt
    print(hint)
    print('  наведи мышь и нажми F10...')
    pt = wt.POINT()
    while True:
        if f10_pressed():
            user32.GetCursorPos(ctypes.byref(pt))
            break
        time.sleep(0.05)
    if hwnd:
        r = window_rect(hwnd)
        x, y = pt.x - r['left'], pt.y - r['top']
    else:
        x, y = pt.x, pt.y
    print('  точка: %d, %d' % (x, y))
    return [x, y]


def click_at(hwnd, xy):
    """Клик по координатам относительно окна."""
    import ctypes.wintypes as wt
    if hwnd:
        r = window_rect(hwnd)
        ax, ay = r['left'] + xy[0], r['top'] + xy[1]
    else:
        ax, ay = xy
    user32.SetCursorPos(int(ax), int(ay))
    time.sleep(0.08)
    user32.mouse_event(0x0002, 0, 0, 0, 0)  # LEFTDOWN
    time.sleep(0.05)
    user32.mouse_event(0x0004, 0, 0, 0, 0)  # LEFTUP


def autopilot_setup(hwnd):
    """Пошаговая настройка точек автопилота."""
    print('--- Настройка автопилота (3 точки, для каждой наведи мышь и нажми F10) ---')
    plan = {}
    plan['hero'] = wait_f10_point(hwnd, '1/3: карточка ПЕРВОГО героя в списке')
    plan['back'] = wait_f10_point(hwnd, '2/3: кнопка «назад» на карточке героя')
    plan['next'] = wait_f10_point(hwnd, '3/3: СЛЕДУЮЩАЯ карточка героя (или место прокрутки списка; можно ту же точку, если список сам листается)')
    try:
        plan['count'] = int(input('Сколько героев собрать (Enter = 10): ').strip() or 10)
    except ValueError:
        plan['count'] = 10
    try:
        plan['delay'] = float(input('Пауза после клика, сек (Enter = 1.5): ').strip() or 1.5)
    except ValueError:
        plan['delay'] = 1.5
    plan['scroll'] = input('Листать ли список между героями? (y/N): ').strip().lower() in ('y', 'yes', 'д')
    try:
        plan['wheel'] = int(input('Щелчков колёсика вниз после каждого героя (Enter = 0): ').strip() or 0)
    except ValueError:
        plan['wheel'] = 0
    with open(PLAN_FILE, 'w', encoding='utf-8') as f:
        json.dump(plan, f, ensure_ascii=False, indent=1)
    print('План сохранён:', PLAN_FILE)
    return plan


def autopilot_run(hwnd, dry=False):
    plan = {}
    if os.path.exists(PLAN_FILE):
        plan = json.load(open(PLAN_FILE, encoding='utf-8'))
    if not plan.get('hero'):
        print('План автопилота не настроен — жми A для настройки.')
        return
    n = int(plan.get('count', 10))
    delay = float(plan.get('delay', 1.5))
    print('--- Автопилот: %d героев, пауза %.1f с%s ---' % (n, delay, ' (ПРОБНЫЙ ЗАПУСК, без кликов)' if dry else ''))
    for i in range(n):
        print('[%d/%d] клик по герою' % (i + 1, n))
        if not dry:
            click_at(hwnd, plan['hero'])
        time.sleep(delay)
        p = capture(hwnd)
        if p:
            try:
                draft_from_shot(p)
            except Exception as e:
                print('ошибка распознавания:', e)
        print('клик «назад»')
        if not dry:
            click_at(hwnd, plan['back'])
        time.sleep(delay)
        if plan.get('scroll') and plan.get('next') and i < n - 1:
            print('листаю список')
            if not dry:
                click_at(hwnd, plan['next'])
            time.sleep(delay)
            w = int(plan.get('wheel', 0))
            if w:
                import ctypes.wintypes as wt
                if hwnd:
                    r = window_rect(hwnd)
                    user32.SetCursorPos(r['left'] + plan['next'][0], r['top'] + plan['next'][1])
                else:
                    user32.SetCursorPos(plan['next'][0], plan['next'][1])
                time.sleep(0.2)
                for _ in range(w):
                    user32.mouse_event(0x0800, 0, 0, -120, 0)  # колесо вниз
                    time.sleep(0.15)
            time.sleep(delay)
    print('Готово. Дальше: поправь черновики в папке drafts и нажми E для экспорта.')


def main():
    try:
        sys.stdout.reconfigure(encoding='utf-8', errors='replace')
        ctypes.windll.kernel32.SetConsoleOutputCP(65001)
    except Exception:
        pass
    hwnd = None
    print('=' * 60)
    print('Doomsday Collector — сбор героев из скриншотов игры')
    print('=' * 60)
    print('  W — выбрать окно игры      C — скриншот + распознавание + черновик')
    print('  F9 (в любом месте) — быстрый скриншот игры   O — распознать последний скриншот')
    print('  A — настроить автопилот (сам открывает героев)   R — запустить автопилот')
    print('  T — пробный запуск автопилота (без кликов)      E — экспорт   Q — выход')
    print('F9 работает, пока это окно открыто. Игра держи развёрнутой.')
    while True:
        if f9_pressed():
            p = capture(hwnd)
            if p:
                draft_from_shot(p)
            time.sleep(1.0)
        try:
            cmd = input('collector> ').strip().lower()
        except (EOFError, KeyboardInterrupt):
            break
        if cmd == 'q':
            break
        elif cmd == 'w':
            wins = [w for w in list_windows() if w[1]]
            for i, (h, t) in enumerate(wins):
                print('%2d. %s' % (i, t[:70]))
            pick = input('номер окна (Enter — весь экран): ').strip()
            hwnd = wins[int(pick)][0] if pick.isdigit() and int(pick) < len(wins) else None
            print('выбрано:', 'весь экран' if not hwnd else wins[int(pick)][1])
        elif cmd == 'c':
            p = capture(hwnd)
            if p:
                draft_from_shot(p)
        elif cmd == 'o':
            shots = sorted(f for f in os.listdir(SHOTS) if f.endswith('.png'))
            if shots:
                draft_from_shot(os.path.join(SHOTS, shots[-1]))
            else:
                print('скриншотов ещё нет')
        elif cmd == 'e':
            export()
        elif cmd == 'a':
            autopilot_setup(hwnd)
        elif cmd == 'r':
            autopilot_run(hwnd)
        elif cmd == 't':
            autopilot_run(hwnd, dry=True)
        elif cmd == '':
            pass
        else:
            print('не понял; W / C / O / E / Q, или жми F9')


if __name__ == '__main__':
    main()
