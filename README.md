# DEALPORT E-commerce Admin Dashboard

This repository contains the required application except for public deployment:

- `Frontend/` — Next.js App Router + TypeScript + Tailwind CSS
- `Backend/` — NestJS + TypeScript + Prisma + PostgreSQL + JWT

## Local setup

### Backend

```bash
cd Backend
npm install
copy .env.example .env
npm run prisma:generate
npm run prisma:push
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

## Image upload scope

The Add Product form implements the permitted base64 image stub. Selected image
files are converted to data URLs and stored in `Product.imageUrls`; no external
object storage is required.

## Static dashboard data

Dashboard summary cards, chart values, and transactions use documented static
seed data. Product widgets use the NestJS product endpoints.
