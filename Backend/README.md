# Dealport API

NestJS + Prisma + PostgreSQL backend for the Dealport admin dashboard.

## Run locally

```bash
npm install
npm run prisma:generate
 npm run prisma:deploy
npm run prisma:seed
npm run start:dev
```

The API runs at `http://localhost:4000`.

Seeded admin login:

- Email: `admin@dealport.com`
- Password: `Admin123!`

Product create/update/delete/list/detail endpoints require `Authorization: Bearer <accessToken>`.
`GET /categories` and `POST /auth/login` are public.
