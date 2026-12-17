@echo off
setlocal enabledelayedexpansion

echo Unknown command: %1
goto help

:help
echo Available commands:
echo   make.bat init             - Copy .env.example to .env and start containers
echo   make.bat up               - Start containers in detached mode

:init
if not exist .env (
    copy .env.example .env >nul
    echo Created .env from .env.example
)
docker compose up -d --build
goto end

:up
docker compose up -d
goto end