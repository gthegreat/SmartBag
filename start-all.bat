@echo off
cd /d "%~dp0"
start "Smart E-Bag BACKEND (port 5000)" /d "%~dp0backend" cmd /k npm run dev
start "Smart E-Bag FRONTEND (port 5173)" /d "%~dp0frontend" cmd /k npm run dev
echo Two windows opened. Wait for "API listening on port 5000", then open https://localhost:5173
timeout /t 6 >nul
