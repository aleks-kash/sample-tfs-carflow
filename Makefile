.PHONY: help init up down restart logs

help:
	@echo "Available commands:"
	@echo "  make init     - Copy .env, start containers, install dependencies, migrate & seed DB"
	@echo "  make up       - Start containers in detached mode"
	@echo "  make down     - Stop and remove containers"
	@echo "  make restart  - Restart containers"
	@echo "  make logs     - Follow container logs"

init:
	@if [ ! -f .env ] && [ -f .env.example ]; then cp .env.example .env && echo "Created .env from .env.example"; fi
	docker compose up -d --build
	docker compose exec -T php composer install --no-interaction
	@if [ ! -f backend/.env ] && [ -f backend/.env.example ]; then cp backend/.env.example backend/.env && docker compose exec -T php php artisan key:generate; fi
	docker compose exec -T php php artisan migrate --seed --force
	docker compose exec -T php sh -c "chown -R www-data:www-data /var/www/backend/storage /var/www/backend/bootstrap/cache && chmod -R 775 /var/www/backend/storage /var/www/backend/bootstrap/cache"
	docker compose exec -T frontend npm install
	@echo "Project initialized! Open http://localhost:5173"

up:
	docker compose up -d

down:
	docker compose down

restart:
	docker compose restart

logs:
	docker compose logs -f
