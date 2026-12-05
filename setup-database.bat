@echo off
setlocal
title ISKREEN - Database setup
cd /d "%~dp0"
call :findphp
if not defined PHP (
  echo Could not find PHP. Install Laragon or XAMPP, or add php.exe to PATH.
  pause & exit /b 1
)
echo Using PHP: %PHP%
echo.
"%PHP%" database\setup.php
echo.
pause
exit /b

:findphp
set "PHP="
for /d %%D in ("C:\laragon\bin\php\php-*") do if exist "%%D\php.exe" set "PHP=%%D\php.exe"
if not defined PHP if exist "C:\xampp\php\php.exe" set "PHP=C:\xampp\php\php.exe"
if not defined PHP for %%P in (php.exe) do if not "%%~$PATH:P"=="" set "PHP=%%~$PATH:P"
exit /b
