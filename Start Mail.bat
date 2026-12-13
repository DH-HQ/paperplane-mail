@echo off
cd /d "%~dp0"
if not exist node_modules (
  echo Installing, this only happens the first time...
  call npm install --no-audit --no-fund
)
if not exist .env (
  copy .env.example .env >nul
  echo.
  echo A settings file was created. Enter your mail server in it, save, and close Notepad.
  notepad .env
)
start "" http://localhost:4780
node server.js
pause
