@echo off
chcp 65001 >nul
title LINA APK derleniyor...
cd /d "%~dp0android"
if not defined JAVA_HOME (
  if exist "C:\Program Files\Android\Android Studio\jbr\bin\java.exe" set "JAVA_HOME=C:\Program Files\Android\Android Studio\jbr"
)
echo LINA uygulamasi derleniyor, ilk seferde birkac dakika surebilir...
call gradlew.bat assembleRelease
if errorlevel 1 (
  echo.
  echo HATA: Derleme basarisiz. Yukaridaki son kirmizi satirlari Claude'a gonderin.
  pause
  exit /b 1
)
copy /y "app\build\outputs\apk\release\app-release.apk" "%~dp0LINA.apk" >nul
echo.
echo TAMAM: %~dp0LINA.apk hazir. Telefona kopyalayip kurabilirsiniz.
explorer /select,"%~dp0LINA.apk"
pause
