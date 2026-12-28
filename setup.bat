@echo off
cd /d "%~dp0"
echo ===== Smart E-Bag: one-time setup =====
if exist backend\.env goto hasenv
copy backend\.env.example backend\.env >nul
echo Created backend\.env  -  OPEN IT and set MONGO_URI and JWT_SECRET before starting.
:hasenv
echo Installing backend packages...
cd backend
call npm install
cd ..
echo Installing frontend packages...
cd frontend
call npm install
cd ..
echo.
echo Done. Next: edit backend\.env, then run start-all.bat
pause
