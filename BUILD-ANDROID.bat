@echo off
setlocal
cd /d "%~dp0"
echo Installing project dependencies...
call npm install
if errorlevel 1 goto :error
echo Preparing the Android web app...
call npm run build:web
if errorlevel 1 goto :error
if not exist android\gradlew.bat call npx cap add android
if errorlevel 1 goto :error
call npx cap sync android
if errorlevel 1 goto :error
cd android
call gradlew.bat assembleDebug
if errorlevel 1 goto :error
echo.
echo APK created at android\app\build\outputs\apk\debug\app-debug.apk
pause
exit /b 0
:error
echo.
echo Build failed. Install Android Studio 2026.1.4+, Android SDK Platform 37 and JDK 21, then check the error above.
pause
exit /b 1
