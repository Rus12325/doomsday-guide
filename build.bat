@echo off
chcp 65001 >nul
rem Сборка exe. Запускать из корня репозитория.
python tools\export_remote.py
if errorlevel 1 exit /b 1
python tools\check_data.py
if errorlevel 1 (
  echo.
  echo Найдены ошибки в данных — исправьте их перед сборкой.
  pause
  exit /b 1
)
python -m PyInstaller --noconfirm --onefile --windowed --name DoomsdayGuide --add-data "doomsday-guide;doomsday-guide" dls_app.py
python tools\release_hash.py dist\DoomsdayGuide.exe
echo Готово: dist\DoomsdayGuide.exe и dist\DoomsdayGuide.exe.sha256 — приложите оба файла к релизу.
echo Не забудьте закоммитить data\remote.json — по нему игроки получают свежие данные без нового exe.
