@echo off
cd /d "%~dp0"
echo Installing packages (first time takes a few minutes)...
call npm install
echo.
echo Starting COSISS. Your browser will open in a few seconds.
start "" cmd /c "timeout /t 10 >nul & start http://localhost:3000/"
call npm run dev
pause
