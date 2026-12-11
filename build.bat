@echo off
chcp 65001 >nul
rem Сборка exe. Запускать из корня репозитория.
python tools\check_data.py
if errorlevel 1 (
  echo.
  echo Найдены ошибки в данных — исправьте их перед сборкой.
  pause
  exit /b 1
)
python -m PyInstaller --noconfirm --onefile --windowed --name DoomsdayGuide --add-data "doomsday-guide;doomsday-guide" dls_app.py
echo Готово: dist\DoomsdayGuide.exe
