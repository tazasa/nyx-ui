@echo off
setlocal
title Nyx Setup
cd /d "%~dp0"
if not exist "index.js" goto packed
if not exist "setup\setup.js" goto packed

set "NODE=%~dp0setup\node.exe"
if exist "%NODE%" goto run
set "NODE=node"
call node -e "const [a, b] = process.versions.node.split('.').map(Number); process.exit(a > 22 || (a === 22 && b >= 13) ? 0 : 1)" >nul 2>nul
if not errorlevel 1 goto run

echo.
echo   Nyx Setup needs Node, a free program from nodejs.org.
echo   It's 91 MB and only goes into this folder. Nothing gets installed.
echo.
choice /c YN /n /m "  Get it now? Press Y or N: "
if errorlevel 2 exit /b 1
echo.
set "PART=%~dp0setup\node.part"
curl.exe -fL --retry 2 -# -o "%PART%" "https://nodejs.org/dist/v24.24.0/win-x64/node.exe"
if errorlevel 1 goto offline
certutil -hashfile "%PART%" SHA256 | findstr /i /x "48d1892809ac34d21aed7b21b3fbf6d6a4273b34a6637215e02f2d8fcefcb38e" >nul
if errorlevel 1 goto broken
move /y "%PART%" "%~dp0setup\node.exe" >nul
set "NODE=%~dp0setup\node.exe"

:run
call "%NODE%" --no-warnings index.js setup
if errorlevel 1 goto failed
exit /b 0

:packed
echo.
echo   Unpack the zip first: right-click it and choose Extract All.
echo   Then open Setup in the new folder.
goto stop
:offline
del "%PART%" >nul 2>nul
echo.
echo   That didn't work. Check your internet and open Setup again.
goto stop
:broken
del "%PART%" >nul 2>nul
echo.
echo   The file that arrived isn't the right one, so it was deleted. Open Setup again.
goto stop
:failed
echo.
echo   Nyx Setup stopped. The lines above say why.
:stop
echo.
pause
exit /b 1
