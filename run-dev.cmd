@echo off
cd /d "%~dp0"
if not exist "node_modules\.bin\nuxt.cmd" (
  echo Nuxt dependencies are missing from this copy.
  echo Install pnpm, then run: pnpm install
  exit /b 1
)
call "node_modules\.bin\nuxt.cmd" dev
