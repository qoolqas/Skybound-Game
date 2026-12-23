@echo off
setlocal
pushd "%~dp0" || exit /b 1
node tools\pages.cjs --release
set "result=%errorlevel%"
popd
if not "%result%"=="0" echo Build gagal. Periksa pesan di atas sebelum upload.
if /i not "%~1"=="--no-pause" pause
exit /b %result%
