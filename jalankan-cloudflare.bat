@echo off
setlocal EnableExtensions EnableDelayedExpansion
cd /d "%~dp0"
title CBT Online - Cloudflare Quick Tunnel

echo ==================================================
echo   CBT TKA SMP - Publikasi Online via Cloudflare
echo ==================================================
echo.

where node >nul 2>nul
if errorlevel 1 (
  echo [X] Node.js belum terpasang.
  echo     Install dari https://nodejs.org lalu jalankan lagi.
  pause
  exit /b 1
)

where cloudflared >nul 2>nul
if errorlevel 1 (
  echo [X] cloudflared belum terpasang.
  echo.
  echo     Install dengan salah satu cara:
  echo       choco install cloudflared
  echo     atau download:
  echo       https://developers.cloudflare.com/cloudflare-one/connections/connect-networks/downloads/
  echo.
  pause
  exit /b 1
)

if not exist "node_modules" (
  echo [1/4] Memasang dependensi pertama kali...
  call npm install --legacy-peer-deps --ignore-scripts
  if errorlevel 1 (
    echo [X] Gagal memasang dependensi.
    pause
    exit /b 1
  )
) else (
  echo [1/4] Dependensi sudah tersedia.
)

echo [2/4] Membangun aplikasi...
call npm run build
if errorlevel 1 (
  echo [X] Gagal membangun aplikasi.
  pause
  exit /b 1
)

echo [3/4] Memeriksa server di port 3000...
set "SERVER_RUNNING="
powershell -NoProfile -Command "try { $r = Invoke-WebRequest -Uri 'http://localhost:3000/api/health' -UseBasicParsing -TimeoutSec 3; if ($r.StatusCode -eq 200) { exit 0 } } catch { exit 1 }" >nul 2>nul
if not errorlevel 1 set "SERVER_RUNNING=1"

if defined SERVER_RUNNING (
  echo       Server sudah berjalan.
) else (
  echo       Menjalankan server CBT...
  start "CBT Server" /min cmd /c "set NODE_ENV=production&& npx tsx server.ts --prod --self-hosted"
  echo       Menunggu server siap...
  set "READY="
  for /l %%i in (1,1,30) do (
    if not defined READY (
      powershell -NoProfile -Command "try { $r = Invoke-WebRequest -Uri 'http://localhost:3000/api/health' -UseBasicParsing -TimeoutSec 2; if ($r.StatusCode -eq 200) { exit 0 } } catch { exit 1 }" >nul 2>nul
      if not errorlevel 1 (
        set "READY=1"
      ) else (
        timeout /t 1 /nobreak >nul
      )
    )
  )
  if not defined READY (
    echo [X] Server tidak merespons di port 3000.
    echo     Coba jalankan manual: npx tsx server.ts --prod --self-hosted
    pause
    exit /b 1
  )
  echo       Server siap.
)

echo.
echo [4/4] Membuka tunnel Cloudflare...
echo.
echo ==================================================
echo   URL PUBLIK akan muncul di bawah
echo   (bentuknya: https://xxxx-xxxx.trycloudflare.com)
echo   Bagikan URL itu ke peserta ujian.
echo.
echo   Catatan:
echo   - URL berubah setiap kali tunnel dijalankan ulang.
echo   - Biarkan jendela ini terbuka selama ujian.
echo   - Tekan Ctrl+C untuk menghentikan tunnel.
echo ==================================================
echo.

cloudflared tunnel --url http://localhost:3000 --no-autoupdate

echo.
echo Tunnel dihentikan.
echo Server CBT masih berjalan di jendela "CBT Server".
echo Tutup jendela tersebut jika ujian sudah selesai.
pause
