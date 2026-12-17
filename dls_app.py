# -*- coding: utf-8 -*-
"""Doomsday: Last Survivors — фан-справочник. Десктоп-обёртка (pywebview + WebView2)."""
import json
import re
import os
import shutil
import subprocess
import sys
import tempfile
import time
import urllib.request

import webview

def _load_tg_config():
    """Конфиг прямой отправки отзывов в Telegram: строка '<токен бота>:<chat_id>'.
    Файл tg_config.txt кладётся рядом с исходником и вшивается в exe; в публичный репозиторий не попадает."""
    for d in ([getattr(sys, '_MEIPASS', '')] if hasattr(sys, '_MEIPASS') else []) + [os.path.dirname(os.path.abspath(__file__))]:
        fp = os.path.join(d, 'tg_config.txt')
        try:
            with open(fp, 'r', encoding='utf-8') as f:
                t = f.read().strip()
            if t and ':' in t:
                return t
        except OSError:
            pass
    return ''

TG_CONFIG = _load_tg_config()


def _load_ai_key():
    """Ключ Groq для AI-помощника; файл ai_config.txt рядом с исходником, вшивается в exe."""
    for d in ([getattr(sys, '_MEIPASS', '')] if hasattr(sys, '_MEIPASS') else []) + [os.path.dirname(os.path.abspath(__file__))]:
        fp = os.path.join(d, 'ai_config.txt')
        try:
            with open(fp, 'r', encoding='utf-8') as f:
                t = f.read().strip()
            if t:
                return t
        except OSError:
            pass
    return ''

AI_KEY = _load_ai_key()

APP_VERSION = '1.9.10'
DETACHED = 0x00000008 | 0x00000200  # DETACHED_PROCESS | CREATE_NEW_PROCESS_GROUP
EOL = chr(13) + chr(10)  # CRLF для bat-файла


def resource_dir():
    if hasattr(sys, '_MEIPASS'):
        return os.path.join(sys._MEIPASS, 'doomsday-guide')
    return os.path.join(os.path.dirname(os.path.abspath(__file__)), 'doomsday-guide')


def is_installed():
    """True для версии, установленной инсталлятором (папка с _internal рядом с exe),
    False для портативного однофайлового exe."""
    if not getattr(sys, 'frozen', False) or not hasattr(sys, '_MEIPASS'):
        return False
    return os.path.isdir(os.path.join(os.path.dirname(sys.executable), '_internal'))


def _pick_update_asset(assets):
    """Выбирает ассет обновления: установленной версии — установщик (Setup),
    портативной — однофайловый DoomsdayGuide.exe."""
    exes = [a for a in assets if a.get('name', '').lower().endswith('.exe')]
    if not exes:
        return None
    pref = 'DoomsdayGuide-Setup' if is_installed() else 'DoomsdayGuide.exe'
    for a in exes:
        n = a.get('name', '')
        if n == pref or (pref.endswith('Setup') and n.startswith('DoomsdayGuide-Setup')):
            return a
    return exes[0]


def _pick_sha_asset(assets, exe_name):
    """Ищет .sha256-файл, соответствующий выбранному exe (по имени), иначе любой."""
    shas = [a for a in assets if a.get('name', '').lower().endswith('.sha256')]
    for a in shas:
        if a.get('name', '').lower().startswith((exe_name or '').lower()):
            return a
    return shas[0] if shas else None


def _write_update_bat(bat, tmp, target, pid):
    """Bat-файл установки обновления: ждёт закрытия приложения, заменяет exe (с ретраями),
    запускает новый. Ждём по имени образа, а не подстрокой PID — иначе цикл может не выйти."""
    L = []
    a = L.append
    a('@echo off' + EOL)
    a(':wait' + EOL)
    a('tasklist /FI "PID eq %d" /NH 2>nul | find /I "DoomsdayGuide" >nul' % pid + EOL)
    a('if not errorlevel 1 (timeout /t 1 /nobreak >nul & goto wait)' + EOL)
    a('set /a tries=0' + EOL)
    a(':copy' + EOL)
    a('copy /Y "%s" "%s" >nul 2>&1' % (tmp, target) + EOL)
    a('if not errorlevel 1 goto launch' + EOL)
    a('set /a tries+=1' + EOL)
    a('if %tries% geq 15 goto launchtmp' + EOL)
    a('timeout /t 1 /nobreak >nul' + EOL)
    a('goto copy' + EOL)
    a(':launchtmp' + EOL)
    a('start "" "%s"' % tmp + EOL)
    a('exit' + EOL)
    a(':launch' + EOL)
    a('del "%s"' % tmp + EOL)
    a('start "" "%s"' % target + EOL)
    a('del "%~f0"' + EOL)
    with open(bat, 'w') as f:
        f.write(''.join(L))



class UpdaterApi:
    """Проверка и установка обновлений с GitHub Releases."""

    def get_app_version(self):
        return APP_VERSION

    def check_release(self, repo):
        """Возвращает {ok, latest, notes, download_url, html_url} по последнему релизу."""
        if not repo or '/' not in repo:
            return {'ok': False, 'error': 'репозиторий обновлений не задан'}
        url = 'https://api.github.com/repos/%s/releases/latest' % repo
        try:
            req = urllib.request.Request(url, headers={'User-Agent': 'DoomsdayGuide-Updater'})
            with urllib.request.urlopen(req, timeout=15) as r:
                data = json.loads(r.read().decode('utf-8'))
        except Exception as e:
            return {'ok': False, 'error': str(e)}
        # Контрольная сумма: файл *.sha256 в релизе или строка «SHA256: <64 hex>» в описании
        exe = _pick_update_asset(data.get('assets', []))
        exe_name = exe.get('name', '') if exe else ''
        sha = ''
        try:
            ha = _pick_sha_asset(data.get('assets', []), exe_name)
            if ha:
                req2 = urllib.request.Request(ha['browser_download_url'], headers={'User-Agent': 'DoomsdayGuide-Updater'})
                with urllib.request.urlopen(req2, timeout=15) as r2:
                    m = re.search(r'\b([0-9a-fA-F]{64})\b', r2.read(4096).decode('utf-8', 'ignore'))
                    sha = m.group(1).lower() if m else ''
            if not sha:
                m = re.search(r'sha-?256\W{0,4}([0-9a-fA-F]{64})', data.get('body') or '', re.I)
                sha = m.group(1).lower() if m else ''
        except Exception:
            sha = ''
        return {
            'sha256': sha,
            'ok': True,
            'latest': (data.get('tag_name') or '').lstrip('vV'),
            'notes': data.get('body') or '',
            'download_url': exe.get('browser_download_url', '') if exe else '',
            'html_url': data.get('html_url') or '',
        }

    def tg_config(self):
        """'<токен бота>:<chat_id>' для прямой отправки отзывов (пусто — отправка недоступна)."""
        return TG_CONFIG

    def ai_key(self):
        """Ключ Groq для AI-помощника (пусто — чат недоступен)."""
        return AI_KEY

    def open_external(self, url):
        """Открыть ссылку в системном браузере (файлообменник, релизы)."""
        import webbrowser
        try:
            webbrowser.open(str(url or ''))
            return {'ok': True}
        except Exception as e:
            return {'ok': False, 'error': str(e)}

    def cloud_files(self, weblink):
        """Список файлов публичной папки Облака Mail.ru (файлообменник)."""
        import json as _json
        import urllib.parse
        import urllib.request
        try:
            w = str(weblink or '').strip()
            url = 'https://cloud.mail.ru/api/v2/folder?weblink=' + urllib.parse.quote(w, safe='') + '&offset=0&limit=200'
            req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0'})
            with urllib.request.urlopen(req, timeout=15) as r:
                data = _json.loads(r.read().decode('utf-8'))
            if isinstance(data, dict) and data.get('status') == 200:
                return {'ok': True, 'body': data.get('body')}
            return {'ok': False, 'error': 'облако ответило ошибкой'}
        except Exception as e:
            return {'ok': False, 'error': str(e)}

    def install_update(self, download_url, expected_sha256=''):
        """Скачивает exe релиза, подменяет текущее приложение и запускает новое.

        Стратегия: переименовать работающий exe (Windows разрешает rename работающего
        файла), скопировать новый на его место и запустить. Bat-скрипт — только запасной путь."""
        log_path = os.path.join(tempfile.gettempdir(), 'doomsday_update.log')

        def log(msg):
            try:
                with open(log_path, 'a', encoding='utf-8') as f:
                    f.write(time.strftime('%Y-%m-%d %H:%M:%S ') + str(msg) + '\n')
            except OSError:
                pass

        allowed = 'https://github.com/Rus12325/doomsday-guide/releases/download/'
        if not download_url or not download_url.startswith(allowed):
            return {'ok': False, 'error': 'недопустимый источник обновления'}
        if not download_url.lower().endswith('.exe'):
            return {'ok': False, 'error': 'в релизе нет файла .exe'}
        if not getattr(sys, 'frozen', False):
            return {'ok': False, 'error': 'обновление доступно только в exe-сборке'}
        target = sys.executable
        tmp = os.path.join(tempfile.gettempdir(), 'DoomsdayGuide-update.exe')
        log('=== install: %s -> %s' % (download_url, target))
        try:
            req = urllib.request.Request(download_url, headers={'User-Agent': 'DoomsdayGuide-Updater'})
            window = webview.windows[0] if webview.windows else None
            import hashlib
            hasher = hashlib.sha256()
            with urllib.request.urlopen(req, timeout=300) as resp, open(tmp, 'wb') as f:
                total = int(resp.headers.get('Content-Length') or 0)
                done = 0
                last_pct = -1
                while True:
                    chunk = resp.read(65536)
                    if not chunk:
                        break
                    f.write(chunk)
                    hasher.update(chunk)
                    done += len(chunk)
                    pct = int(done * 100 / total) if total else -1
                    if pct != last_pct and window:
                        try:
                            window.evaluate_js('window.__updProgress && window.__updProgress(%d)' % max(pct, 0))
                        except Exception:
                            pass
                        last_pct = pct
            if os.path.getsize(tmp) < 1024 * 1024:
                os.remove(tmp)
                log('fail: downloaded too small')
                return {'ok': False, 'error': 'скачанный файл слишком мал — ошибка загрузки'}
            log('downloaded %d bytes' % os.path.getsize(tmp))
            want = (expected_sha256 or '').strip().lower()
            if want:
                if hasher.hexdigest() != want:
                    os.remove(tmp)
                    log('fail: sha256 mismatch %s != %s' % (hasher.hexdigest(), want))
                    return {'ok': False, 'error': 'контрольная сумма не совпала — файл повреждён или подменён, обновление отменено'}
                log('sha256 ok')
            else:
                log('warn: релиз без контрольной суммы — проверка пропущена')
            if 'setup' in os.path.basename(download_url).lower():
                # Установленная версия: тихо запускаем новый установщик Inno Setup.
                # /CLOSEAPPLICATIONS закроет приложение, /RESTARTAPPLICATIONS запустит заново.
                log('launching silent setup')
                subprocess.Popen([tmp, '/VERYSILENT', '/SUPPRESSMSGBOXES', '/NORESTART',
                                  '/CLOSEAPPLICATIONS', '/RESTARTAPPLICATIONS'],
                                 cwd=os.path.dirname(tmp) or None,
                                 creationflags=DETACHED, close_fds=True)
                time.sleep(0.5)
                try:
                    webview.windows[0].destroy()
                except Exception:
                    pass
                return {'ok': True}
            try:
                # Стратегия 1: rename работающего exe + подложить новый
                bak = target + '.old'
                if os.path.exists(bak):
                    os.remove(bak)
                os.rename(target, bak)
                try:
                    shutil.copyfile(tmp, target)
                except Exception:
                    os.rename(bak, target)
                    raise
                os.remove(tmp)
                log('replaced via rename; launching new exe')
                subprocess.Popen([target], cwd=os.path.dirname(target) or None,
                                 creationflags=DETACHED, close_fds=True)
            except Exception as e:
                # Стратегия 2 (запасная): bat с ожиданием закрытия
                log('rename strategy failed: %r — fallback to bat' % e)
                bat = os.path.join(tempfile.gettempdir(), 'doomsday_update.bat')
                _write_update_bat(bat, tmp, target, os.getpid())
                subprocess.Popen(['cmd', '/c', bat], creationflags=DETACHED, close_fds=True)
            time.sleep(0.5)
            try:
                webview.windows[0].destroy()
            except Exception:
                pass
            return {'ok': True}
        except Exception as e:
            log('fail: %r' % e)
            return {'ok': False, 'error': str(e)}



def _cleanup_old_exe():
    """Удаляет бэкап .old от прошлого обновления (работающий экземпляр мог держать файл)."""
    if getattr(sys, 'frozen', False):
        old = sys.executable + '.old'
        try:
            if os.path.exists(old):
                os.remove(old)
        except OSError:
            pass


def main():
    _cleanup_old_exe()
    index = os.path.join(resource_dir(), 'index.html')
    url = 'file:///' + index.replace('\\', '/')
    webview.create_window(
        'Doomsday: Last Survivors — Гайды и калькуляторы',
        url,
        width=1280, height=860, min_size=(980, 640),
        js_api=UpdaterApi(),
    )
    webview.start()


if __name__ == '__main__':
    main()
