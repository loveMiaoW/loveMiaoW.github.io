@echo off
setlocal

cd /d "%~dp0"
if errorlevel 1 exit /b 1

set "LOG=%~dp0log.txt"
set "SSH=ssh -p 443 -o BatchMode=yes -o StrictHostKeyChecking=accept-new"

echo.>>"%LOG%"
echo ========================================>>"%LOG%"
echo [%date% %time%] Auto publish started.>>"%LOG%"

call :run rev-parse --show-toplevel
if errorlevel 1 goto :failed

rem Keep the local master in sync before adding new changes.
call :run_git -c core.sshCommand="%SSH%" pull --ff-only origin master
if errorlevel 1 goto :failed

call :run add .
if errorlevel 1 goto :failed

rem Do not create an empty commit when nothing has changed.
git diff --cached --quiet>>"%LOG%" 2>&1
if errorlevel 1 (
    call :run commit -m "Auto publish %date% %time%"
    if errorlevel 1 goto :failed
) else (
    echo No file changes detected.>>"%LOG%"
)

call :run_git -c core.sshCommand="%SSH%" push origin HEAD:master
if errorlevel 1 goto :failed

echo [%date% %time%] Auto publish completed.>>"%LOG%"
exit /b 0

:run
echo Command: git %*>>"%LOG%"
git %*>>"%LOG%" 2>&1
exit /b %errorlevel%

:run_git
echo Command: git %*>>"%LOG%"
git %*>>"%LOG%" 2>&1
exit /b %errorlevel%

:failed
echo [%date% %time%] Auto publish failed.>>"%LOG%"
exit /b 1
