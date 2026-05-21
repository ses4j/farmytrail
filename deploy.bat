@REM @echo off
setlocal

call npm run build

@REM set TARGET=%~1
set TARGET=Q:\farmytrail
set DIST=%~dp0dist

if not exist "%DIST%" (
    echo ERROR: dist folder not found at %DIST%
    echo Run: cd frontend ^&^& npm run build
    exit /b 1
)

echo Deploying %DIST% to %TARGET% ...
robocopy "%DIST%" "%TARGET%" /MIR /NFL /NDL /NJH /NJS /nc /ns /np
if %ERRORLEVEL% GEQ 8 (
    echo ERROR: robocopy failed with code %ERRORLEVEL%
    exit /b 1
)

echo Done.
endlocal
