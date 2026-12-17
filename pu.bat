@echo off
setlocal

rem Always run Git in the directory containing this script.
cd /d "%~dp0"
if errorlevel 1 (
    echo [ERROR] Cannot open script directory.
    exit /b 1
)

set "LOG=%~dp0log.txt"

if "%~1"=="" (
    echo Usage: publish.bat "Commit message"
    echo Example: publish.bat fix welcome.md
    echo Git output will be appended to: %LOG%
    exit /b 1
)

rem Support both quoted and unquoted multi-word messages.
if "%1"=="%~1" (
    set "MESSAGE=%*"
) else (
    set "MESSAGE=%~1"
)

echo.>>"%LOG%"
echo ========================================>>"%LOG%"
echo [%date% %time%] Start publishing. Message: %MESSAGE%>>"%LOG%"

rem Verify the repository before changing the index.
call :run rev-parse --show-toplevel
if errorlevel 1 goto :failed

call :run add .
if errorlevel 1 goto :failed

call :run commit -m "%MESSAGE%"
if errorlevel 1 goto :failed

call :run push
if errorlevel 1 goto :failed

echo [%date% %time%] All commands completed successfully.>>"%LOG%"
echo Done. Log file: %LOG%
exit /b 0

:run
echo.>>"%LOG%"
echo Command: git %*>>"%LOG%"
git %*>>"%LOG%" 2>&1
exit /b %errorlevel%

:failed
echo [%date% %time%] Command failed. Remaining commands were skipped.>>"%LOG%"
echo [ERROR] Command failed. See log: %LOG%
exit /b 1
