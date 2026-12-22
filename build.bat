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

rem Секретные конфиги вшиваем в exe ТОЛЬКО если соответствующие файлы существуют.
rem В публичный репозиторий tg_config.txt и ai_config.txt не попадают (см. .gitignore).
set "SECRET_DATA="
if exist tg_config.txt set "SECRET_DATA=--add-data ""tg_config.txt;."" "
if exist ai_config.txt set "SECRET_DATA=%SECRET_DATA%--add-data ""ai_config.txt;."" "

rem Портативная однофайловая сборка (для GitHub Releases).
python -m PyInstaller --noconfirm --onefile --windowed --name DoomsdayGuide --add-data "doomsday-guide;doomsday-guide" %SECRET_DATA% dls_app.py
if errorlevel 1 exit /b 1
python tools\release_hash.py dist\DoomsdayGuide.exe

rem Onedir-сборка для установщика: installer.iss берёт файлы из dist\DoomsdayGuide\*
python -m PyInstaller --noconfirm --onedir --windowed --name DoomsdayGuide --add-data "doomsday-guide;doomsday-guide" %SECRET_DATA% dls_app.py
if errorlevel 1 exit /b 1

echo Готово: dist\DoomsdayGuide.exe и dist\DoomsdayGuide.exe.sha256 — портативная сборка, приложите оба файла к релизу.
echo Готово: dist\DoomsdayGuide\ — onedir-сборка, соберите установщик: ISCC.exe installer.iss
echo Не забудьте закоммитить data\remote.json — по нему игроки получают свежие данные без нового exe.
