.PHONY: help init up down restart logs

help:
	@echo "Available commands:"
	@echo "  make init     - Copy .env, start containers, install vendor and node_modules"
	@echo "  make up       - Start containers in detached mode"
	@echo "  make down     - Stop and remove containers"
	@echo "  make restart  - Restart containers"
	@echo "  make logs     - Follow container logs"

init:
	@if [ ! -f .env ] && [ -f .env.example ]; then cp .env.example .env && echo "Created .env from .env.example"; fi
	docker compose up -d --build
	docker compose exec -T php composer install --no-interaction
	@if [ ! -f backend/.env ] && [ -f backend/.env.example ]; then cp backend/.env.example backend/.env && docker compose exec -T php php artisan key:generate; fi
	docker compose exec -T frontend npm install
	@echo "Project initialized successfully!"

up:
	docker compose up -d

down:
	docker compose down

restart:
	docker compose restart

logs:
	docker compose logs -f

