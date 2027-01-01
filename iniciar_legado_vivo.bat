@echo off
title Legado Vivo Local
pushd "%~dp0"
echo.
echo   Iniciando Legado Vivo en tu ordenador...
echo   No cierres esta ventana mientras uses la aplicacion.
echo.
where node >nul 2>nul
if %errorlevel% neq 0 (
  echo   Necesitas instalar Node.js version 18 o superior desde https://nodejs.org
  pause
  popd
  exit /b 1
)
start "" "http://127.0.0.1:4173"
node server/index.mjs
popd
pause
