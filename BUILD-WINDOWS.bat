@echo off
setlocal
cd /d "%~dp0"
echo Installing project dependencies...
call npm install
if errorlevel 1 goto :error
echo Building the portable Windows application...
call npm run dist:win
if errorlevel 1 goto :error
echo.
echo Build complete. Check the release folder for Aster-Calculator-portable.exe.
pause
exit /b 0
:error
echo.
echo Build failed. Check the error above and make sure Node.js 24 or newer is installed.
pause
exit /b 1
