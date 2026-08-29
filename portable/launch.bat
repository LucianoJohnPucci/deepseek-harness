@echo off
setlocal
set "SILA_USB_ROOT=%~dp0"
node "%SILA_USB_ROOT%supervisor.mjs" %*
exit /b %ERRORLEVEL%
