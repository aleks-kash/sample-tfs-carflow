# CarFlow (Laravel + React)

Full-stack application managing **Countries**, **Cities**, **Manufacturers**, **Car Models**, **Dealers**, and **Cars** with RESTful CRUD operations, int-backed enums, and live multi-criteria filtering.

## Quick Start (Docker & Make)

1. Initialize and start everything (copies `.env`, builds & starts containers, installs Composer and npm dependencies, runs migrations & seeds sample data):
   ```sh
   # Linux / macOS
   make init

   # Windows (PowerShell / CMD)
   .\make.bat init
   ```
2. Open the application:
   - Frontend: http://localhost:5173
   - Backend API: http://localhost:8080/api/health

## Useful Make Commands

- `make up` / `.\make.bat up` — start containers in detached mode
- `make down` / `.\make.bat down` — stop and remove containers
- `make restart` / `.\make.bat restart` — restart containers
- `make logs` / `.\make.bat logs` — follow container logs
