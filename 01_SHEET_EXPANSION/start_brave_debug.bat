@echo off
title Brave Remote Debug (Port 9222)
REM Check your Brave install path if it differs from Program Files below:
set "BRAVE=C:\Program Files\BraveSoftware\Brave-Browser\Application\brave.exe"
if not exist "%BRAVE%" set "BRAVE=%LOCALAPPDATA%\BraveSoftware\Brave-Browser\Application\brave.exe"
if not exist "%BRAVE%" (
  echo [ERROR] brave.exe not found. Edit the BRAVE path in start_brave_debug.bat.
  pause
  exit /b 1
)
start "" "%BRAVE%" --remote-debugging-port=9222 --user-data-dir="%USERPROFILE%\BraveDebugProfile"
