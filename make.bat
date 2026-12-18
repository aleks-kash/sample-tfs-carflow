@echo off

if "%1"=="" goto help
if "%1"=="help" goto help
if "%1"=="init" goto init
if "%1"=="up" goto up
if "%1"=="down" goto down
if "%1"=="restart" goto restart
if "%1"=="logs" goto logs

echo Unknown command: %1
goto help

:help
echo Available commands:
echo   make.bat init             - Copy .env, start containers, install dependencies, migrate ^& seed DB
echo   make.bat up               - Start containers in detached mode
echo   make.bat down             - Stop and remove containers
echo   make.bat restart          - Restart containers
echo   make.bat logs             - Follow container logs
goto :eof

:init
if not exist .env (
    if exist .env.example (
        copy .env.example .env >nul
        echo Created .env from .env.example
    )
)
docker compose up -d --build
if errorlevel 1 exit /b 1

echo Installing Laravel dependencies (vendor)...
docker compose exec -T php composer install --no-interaction
if errorlevel 1 exit /b 1

if not exist backend\.env (
    if exist backend\.env.example (
        copy backend\.env.example backend\.env >nul
        echo Created backend\.env from backend\.env.example
        docker compose exec -T php php artisan key:generate
    )
)

echo Running database migrations and seeding sample data...
docker compose exec -T php php artisan migrate --seed --force
if errorlevel 1 exit /b 1

docker compose exec -T php sh -c "chown -R www-data:www-data /var/www/backend/storage /var/www/backend/bootstrap/cache && chmod -R 775 /var/www/backend/storage /var/www/backend/bootstrap/cache"

echo Installing React dependencies (node_modules)...
docker compose exec -T frontend npm install
if errorlevel 1 exit /b 1

echo Project initialized! Open http://localhost:5173
goto :eof

:up
docker compose up -d
goto :eof

:down
docker compose down
goto :eof

:restart
docker compose restart
goto :eof

:logs
docker compose logs -f
goto :eof
