@echo off
setlocal
cd /d "%~dp0"
title CBT Online - Server + Ngrok Tunnel

echo ==========================================
echo   CBT TKA SMP - Online via Ngrok
echo ==========================================
echo.

where node >nul 2>nul
if errorlevel 1 (
  echo Node.js belum terpasang. Install dari https://nodejs.org
  pause
  exit /b 1
)

where ngrok >nul 2>nul
if errorlevel 1 (
  echo Ngrok belum terpasang.
  echo Install: https://ngrok.com/download
  echo Lalu: ngrok config add-authtoken <TOKEN>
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
echo Memulai server CBT di background...
start "CBT Server" /b cmd /c "set NODE_ENV=production && npx tsx server.ts --prod --self-hosted"

echo Menunggu server siap...
timeout /t 5 /nobreak >nul

echo.
echo Memulai tunnel Ngrok...
echo URL publik akan muncul di bawah (https://xxx.ngrok-free.app)
echo Bagikan URL tersebut ke peserta.
echo.
echo Tekan Ctrl+C di sini untuk menghentikan Ngrok (server tetap jalan di background).
echo.

ngrok http 3000

echo.
echo Ngrok dihentikan. Server CBT masih jalan di background.
echo Untuk menghentikan server: tutup window "CBT Server" atau pakai Task Manager.
pause
