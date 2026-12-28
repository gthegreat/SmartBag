@echo off
cd /d "%~dp0backend"
echo WARNING: this deletes existing products and loads the sample ones.
set /p OK=Type YES to continue: 
if /i not "%OK%"=="YES" goto end
call npm run seed
:end
pause
