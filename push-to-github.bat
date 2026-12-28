@echo off
cd /d "%~dp0"
if exist .git goto hasgit
git init
git branch -M main
:hasgit
git add .
echo.
echo ===== Files that will be uploaded. Make sure .env and node_modules are NOT listed =====
git status --short
echo.
set /p OK=Press Enter to commit and push (Ctrl+C to cancel): 
set MSG=
set /p MSG=Commit message (Enter for default): 
if "%MSG%"=="" set MSG=Update Smart E-Bag
git commit -m "%MSG%"
git remote get-url origin >nul 2>&1
if errorlevel 1 goto noremote
git push -u origin main
goto end
:noremote
set /p URL=Paste your GitHub repository URL: 
git remote add origin %URL%
git push -u origin main
:end
pause
