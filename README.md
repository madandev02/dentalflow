# DentalFlow

DentalFlow is a portfolio-grade dental clinic SaaS built with Laravel 12, React + TypeScript + Vite, PostgreSQL, Docker, and Laravel Sanctum.

It is designed to feel like software a real clinic would use. The database drives the dashboard, patient records, appointments, treatments, medical records, reports, and summary metrics.

## Stack

- Backend: Laravel 12, PHP 8.3, Sanctum
- Frontend: React, TypeScript, Vite
- Database: PostgreSQL
- Infra: Docker Compose
- Documentation: OpenAPI and ERD markdown

## Quick Start

1. Copy the example environment files.
2. Start the stack with Docker Compose.
3. Open the app and sign in with the demo account.

```bash
docker compose up --build
```

Demo credentials:

- Email: `admin@dentalflow.test`
- Password: `Password123!`

## Services

- Frontend: http://localhost:5173
- Backend API: http://localhost:8000/api
- PostgreSQL: localhost:5432

## What is included

- Authentication screens for login, register, forgot password, and reset password
- Dashboard with database-backed statistics
- Patients, dentists, appointments, treatments, and medical records modules
- Reports endpoint with monthly and status summaries
- Responsive SaaS layout with loading, empty, error, toast, and confirmation states

## Documentation

- API spec: [docs/openapi.yaml](docs/openapi.yaml)
- ERD: [docs/database-erd.md](docs/database-erd.md)
- Screenshot placeholders: [docs/screenshots/README.md](docs/screenshots/README.md)
- Demo media placeholder: [docs/demo/README.md](docs/demo/README.md)

## Deployment

The repository is prepared for Docker-based deployment on Railway, Render, or a VPS.

Recommended production adjustments:

1. Provide production PostgreSQL credentials through environment variables.
2. Set `APP_ENV=production` and `APP_DEBUG=false`.
3. Build the frontend into static assets or serve it from a production container.
4. Run Laravel migrations and seeders only when you intentionally want demo data.

## Repository Layout

- `backend/` Laravel API
- `frontend/` React app
- `docs/` ERD, API spec, and media placeholders
- `docker-compose.yml` local orchestration

## Notes

- All visible text is in English.
- Dashboard values come from the database; no fake metrics are hardcoded.
- The current seed data is intentionally realistic so recruiters can evaluate the app immediately after startup.