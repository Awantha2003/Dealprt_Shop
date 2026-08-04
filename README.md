# DEALPORT E-commerce Admin Dashboard

This repository contains the scoped full-stack assessment implementation:

- `Frontend/` — Next.js App Router + TypeScript + Tailwind CSS
- `Backend/` — NestJS + TypeScript + Prisma + PostgreSQL + JWT

## Local setup

### Backend

```bash
cd Backend
npm install
copy .env.example .env
npm run prisma:generate
npm run prisma:deploy
npm run prisma:seed
npm run start:dev
```

Set a valid PostgreSQL `DATABASE_URL` and secure `JWT_SECRET` in `Backend/.env`.
The API starts at `http://localhost:4000`.

### Frontend

```bash
cd Frontend
npm install
copy .env.example .env.local
npm run dev
```

The frontend starts at `http://localhost:3000` and calls the NestJS API using
`NEXT_PUBLIC_API_URL`.

Seed login: `admin@dealport.com` / `Admin123!`.

## API

- `POST /auth/login`
- `GET /auth/me`
- `GET /categories`
- `GET /products` (`search`, `page`, `limit`, category/status/stock filters and sorting)
- `POST /products`
- `GET /products/:id`
- `PATCH /products/:id`
- `DELETE /products/:id`

Product endpoints are JWT protected. Controllers delegate to services, and
services use Prisma.

## Architecture

The repository is split into two independently runnable applications:

- `Frontend/` uses the Next.js App Router. Client screens call a shared typed
  API client, which attaches the JWT bearer token and normalises API errors.
- `Backend/` uses feature modules for authentication, products, and categories.
  Controllers validate HTTP input through DTOs, services contain business
  rules, and only services access PostgreSQL through the shared Prisma module.
- Authentication starts at `POST /auth/login`. The frontend stores the token,
  verifies restored sessions through `GET /auth/me`, and clears invalid
  sessions after a `401` response.
- Product List, Add/Edit Product, Top Products, and Best Selling Products use
  the NestJS API. Dashboard totals, chart values, and transactions are static
  presentation data, as allowed by the assessment.

The initial Prisma migration is committed under `Backend/prisma/migrations`.
Run `npm run prisma:deploy` followed by `npm run prisma:seed` for a fresh
environment.

## Image upload scope

The Add Product form implements the permitted base64 image stub. Selected image
files are converted to data URLs and stored in `Product.imageUrls`; no external
object storage is required.

## Static dashboard data

Dashboard summary cards, chart values, and transactions use documented static
seed data. Product widgets use the NestJS product endpoints.

## Quality checks

```bash
cd Backend
npm run lint
npm test
npm run build

cd ../Frontend
npm run lint
npm run build
```

Backend tests cover successful and rejected login behavior plus product update
validation for stored prices, discount dates, missing products, and decimal
serialization.

## Submission details

- GitHub: https://github.com/Awantha2003/Dealprt_Shop
- Live frontend: pending deployment
- Live API: pending deployment
- Seed credentials: `admin@dealport.com` / `Admin123!`
- Hours spent: approximately 18 hours
