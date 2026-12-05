@echo off
setlocal
title ISKREEN - Server (close this window to stop)
cd /d "%~dp0"
call :findphp
if not defined PHP (
  echo Could not find PHP. Install Laragon or XAMPP, or add php.exe to PATH.
  pause & exit /b 1
)

set "PORT=8000"
echo ============================================================
echo   ISKREEN is running.  Keep this window open.
echo.
echo   On this laptop:   http://localhost:%PORT%
echo   On a phone on the same Wi-Fi, try:
for /f "tokens=2 delims=:" %%A in ('ipconfig ^| findstr /c:"IPv4"') do for /f "tokens=*" %%B in ("%%A") do echo      http://%%B:%PORT%
echo.
echo   To stop the server, close this window.
echo ============================================================
start "" "http://localhost:%PORT%"
"%PHP%" -S 0.0.0.0:%PORT% -t "%~dp0"
pause
exit /b

:findphp
set "PHP="
for /d %%D in ("C:\laragon\bin\php\php-*") do if exist "%%D\php.exe" set "PHP=%%D\php.exe"
if not defined PHP if exist "C:\xampp\php\php.exe" set "PHP=C:\xampp\php\php.exe"
if not defined PHP for %%P in (php.exe) do if not "%%~$PATH:P"=="" set "PHP=%%~$PATH:P"
exit /b
