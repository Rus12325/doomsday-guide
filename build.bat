@echo off
rem Сборка exe. Запускать из корня репозитория.
python -m PyInstaller --noconfirm --onefile --windowed --name DoomsdayGuide --add-data "doomsday-guide;doomsday-guide" dls_app.py
echo Готово: dist\DoomsdayGuide.exe
