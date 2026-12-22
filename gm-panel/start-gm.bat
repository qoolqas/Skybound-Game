@echo off
cd /d "%~dp0"
where node.exe >nul 2>&1
if errorlevel 1 (
  echo Pasang Node.js 22.12 atau lebih baru dari https://nodejs.org lalu buka ulang.
) else (
  node server.cjs
)
pause
