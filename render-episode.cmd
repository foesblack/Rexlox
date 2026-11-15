@echo off
rem ------------------------------------------------------------------
rem  REXLOX: install + validate + render one episode in ONE command.
rem  Run it from the repository root (the folder that holds this file):
rem      .\render-episode.cmd EP008
rem  It goes into episodes\EP008 by itself, so no "cd" is needed.
rem  Result: episodes\EP008\out\REXLOX_EP008.mp4
rem ------------------------------------------------------------------
setlocal
set EP=%~1
if "%EP%"=="" set EP=EP008
set DIR=%~dp0episodes\%EP%
if not exist "%DIR%\package.json" (
  echo [REXLOX] Folder episode tidak ditemukan: %DIR%
  exit /b 1
)
pushd "%DIR%"
echo [REXLOX] %EP%: npm install ...
call npm install
if errorlevel 1 goto fail
echo [REXLOX] %EP%: validate + render ...
call npm run render
if errorlevel 1 goto fail
popd
echo [REXLOX] Selesai: episodes\%EP%\out\REXLOX_%EP%.mp4
exit /b 0
:fail
popd
echo [REXLOX] GAGAL. Lihat pesan error di atas.
exit /b 1
