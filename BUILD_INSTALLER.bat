@echo off
title TORVEX 1.8.0 Installer Builder
cd /d "%~dp0"
where node >nul 2>nul
if errorlevel 1 (echo Node.js LTS gerekli. & start https://nodejs.org/ & pause & exit /b 1)
if not exist node_modules call npm install
if errorlevel 1 (pause & exit /b 1)
call npm run dist
if errorlevel 1 (echo Derleme basarisiz. & pause & exit /b 1)
echo.
echo Kurulum dosyasi release klasorunde.
pause
