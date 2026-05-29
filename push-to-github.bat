@echo off
setlocal
cd /d "%~dp0"

where git >nul 2>nul
if errorlevel 1 (
  echo Git is not installed or is not on your PATH.
  echo.
  echo Install Git for Windows first:
  echo https://git-scm.com/download/win
  echo.
  pause
  exit /b 1
)

for /f "delims=" %%E in ('git config --global user.email 2^>nul') do set "GIT_EMAIL=%%E"
if "%GIT_EMAIL%"=="" (
  echo Git needs your email before it can make a commit.
  :ASK_EMAIL
  set /p GIT_EMAIL=Enter your GitHub email: 
  if "%GIT_EMAIL%"=="" (
    echo Email cannot be blank.
    goto ASK_EMAIL
  )
  git config --global user.email "%GIT_EMAIL%"
)

for /f "delims=" %%N in ('git config --global user.name 2^>nul') do set "GIT_NAME=%%N"
if "%GIT_NAME%"=="" (
  echo Git also needs your name.
  :ASK_NAME
  set /p GIT_NAME=Enter your name: 
  if "%GIT_NAME%"=="" (
    echo Name cannot be blank.
    goto ASK_NAME
  )
  git config --global user.name "%GIT_NAME%"
)

if not exist ".git" (
  git init
)

git remote get-url origin >nul 2>nul
if errorlevel 1 (
  git remote add origin https://github.com/Saf2051/assettracker.git
) else (
  git remote set-url origin https://github.com/Saf2051/assettracker.git
)

git add .
git commit -m "Initial medical asset tracker website"
if errorlevel 1 (
  echo.
  echo Commit did not complete. If Git says there is nothing to commit, that is okay.
  echo If Git still asks for name or email, run this file again and enter both values.
  echo.
)
git branch -M main
git push -u origin main

echo.
echo Done. If GitHub asked you to sign in, complete that prompt and run this file again if needed.
pause
