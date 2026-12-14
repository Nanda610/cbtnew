@echo off
setlocal
cd /d "%~dp0"
title CBT - Server Aplikasi Ujian

echo ==========================================
echo   CBT TKA SMP - Menjalankan Aplikasi
echo ==========================================
echo.

where node >nul 2>nul
if errorlevel 1 (
  echo Node.js belum terpasang. Install dari https://nodejs.org lalu jalankan lagi.
  pause
  exit /b 1
)

if not exist "node_modules" (
  echo Memasang dependensi pertama kali...
  call npm install --legacy-peer-deps --ignore-scripts
)

echo Membangun aplikasi...
call npm run build
if errorlevel 1 (
  echo Gagal membangun aplikasi.
  pause
  exit /b 1
)

echo.
echo Alamat akses:
for /f "tokens=2 delims=:" %%a in ('ipconfig ^| findstr /c:"IPv4"') do (
  for /f "tokens=* delims= " %%b in ("%%a") do echo    http://%%b:3000
)
echo    http://localhost:3000
echo.
echo Tekan Ctrl+C untuk menghentikan server.
echo.

set NODE_ENV=production
call npx tsx server.ts --prod --self-hosted
pause
