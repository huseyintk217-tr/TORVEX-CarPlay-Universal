@echo off
title TORVEX CarPlay Universal
cd /d "%~dp0"
where node >nul 2>nul
if errorlevel 1 (
  echo Node.js bulunamadi. Node.js LTS kurup tekrar deneyin.
  start https://nodejs.org/
  pause
  exit /b 1
)
if not exist node_modules (
  echo TORVEX bilesenleri ilk kez kuruluyor...
  call npm install
  if errorlevel 1 (echo Kurulum basarisiz. & pause & exit /b 1)
)
call npm start
