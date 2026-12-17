# AutoNexus Fleet (Laravel + React)

Full-stack application managing **Manufacturers**, **Dealers**, and **Cars** with CRUD operations and live multi-criteria filtering.

## Quick Start (Docker)

1. Start all services:
   ```sh
   docker compose up -d --build
   ```
2. Run database migrations and seed sample data:
   ```sh
   docker compose exec php php artisan migrate:fresh --seed
   ```
3. Run backend feature tests:
   ```sh
   docker compose exec php php artisan test
   ```
4. Open the application:
   - Frontend: http://localhost:5173
   - Backend API: http://localhost:8080/api/health
   - OpenAPI spec: `docs/openapi.yaml`
