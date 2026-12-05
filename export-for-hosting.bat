@echo off
setlocal
title ISKREEN - Prepare files for web hosting
cd /d "%~dp0"
call :findphp
if not defined PHP (
  echo Could not find PHP. Install Laragon or XAMPP, or add php.exe to PATH.
  pause & exit /b 1
)
"%PHP%" database\export-for-hosting.php
if errorlevel 1 ( echo. & echo Export failed. & pause & exit /b 1 )

rem Zip deploy\upload with forward-slash paths so the host's File Manager can extract it.
powershell -NoProfile -ExecutionPolicy Bypass -File "database\make-upload-zip.ps1"

echo.
echo Next: open deploy\HOW-TO-UPLOAD.txt and follow the steps.
start "" explorer "%~dp0deploy"
pause
exit /b

:findphp
set "PHP="
for /d %%D in ("C:\laragon\bin\php\php-*") do if exist "%%D\php.exe" set "PHP=%%D\php.exe"
if not defined PHP if exist "C:\xampp\php\php.exe" set "PHP=C:\xampp\php\php.exe"
if not defined PHP for %%P in (php.exe) do if not "%%~$PATH:P"=="" set "PHP=%%~$PATH:P"
exit /b
