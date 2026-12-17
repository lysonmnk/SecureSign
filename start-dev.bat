@echo off
title SecureSign Launcher
cd /d "%~dp0"

echo Starting SecureSign Backend (Go + SQLite on port 8080)...
start "SecureSign Backend (8080)" cmd /k "cd /d "%~dp0backend" && set APP_ENV=development && set PORT=8080 && set CORS_ORIGIN=http://localhost:3000,http://127.0.0.1:3000 && set DB_DRIVER=sqlite && set DB_SQLITE_PATH=./securesign_dev.db && go run ./cmd/api"

echo Starting SecureSign Frontend (Next.js on port 3000)...
start "SecureSign Frontend (3000)" cmd /k "cd /d "%~dp0frontend" && set NEXT_PUBLIC_API_URL=http://localhost:8080 && npm run dev"

echo.
echo ========================================================
echo   SecureSign sedang berjalan:
echo   Frontend : http://localhost:3000
echo   Backend  : http://localhost:8080/health
echo ========================================================
echo Tutup kedua jendela terminal yang terbuka untuk mematikan.
timeout /t 4 >nul
start "" http://localhost:3000
