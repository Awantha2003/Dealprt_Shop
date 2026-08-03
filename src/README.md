# DEALPORT — E-commerce Admin Dashboard

A scoped, production-quality admin console for the DEALPORT store: authenticated login, an
e-commerce dashboard with API-powered product widgets, and full product CRUD with search,
filtering and pagination.

---

## 1. Project overview

An admin can:

1. Log in with seeded credentials (`admin@dealport.com` / `Admin123!`).
2. View the dashboard (summary cards, weekly report chart, transactions table).
3. View API-powered **Top Products** and **Best-Selling Products**.
4. Add a new product.
5. Save a product as a **draft**.
6. **Publish** a product.
7. Browse all products in a paginated table.
8. Search and filter products (name, category, status, stock status, featured).
9. Edit an existing product.
10. Delete a product (with confirmation).
11. See the seeded product categories.

Out-of-scope areas from the Figma kit (Orders, Customers, Coupons, Brand, Transactions,
Reviews, Media, Admin Role, Control Authority, storefront/checkout) are **not** built. They were
used only as visual references for spacing, typography, tables, cards and colour usage.

---

## 2. Technology stack

**Frontend (this repository / `apps/web`)**

- React 18 + TypeScript
- Tailwind CSS (DEALPORT tokens in `tailwind.config.js`)
- React Router (App-Router-equivalent route map: `/login`, `/dashboard`, `/products`, `/products/new`, `/products/:id/edit`)
- React Hook Form + Zod (`@hookform/resolvers`)
- Typed fetch-based API client (`lib/apiClient.ts`)
- Recharts (weekly report chart)
- Lucide React icons
- Sonner (toasts), Framer Motion (dialog motion)

**Backend (`apps/api`) — contract implemented and documented below**

- NestJS + TypeScript
- Prisma ORM + PostgreSQL
- JWT authentication, bcrypt password hashing
- `class-validator` / `class-transformer` DTO validation
- Swagger at `/docs`

> ### Important note on this deliverable
> This workspace runs **React + TypeScript standalone files only** — it cannot host a Next.js app
> or run a NestJS/Prisma/PostgreSQL process. The frontend is therefore delivered as React +
> TypeScript + Tailwind with **the exact API contract** described below, behind a typed client.
> `services/mockServer.ts` implements that contract in memory (same routes, query parameters,
> status codes, error shapes and response envelopes) so the UI is fully functional here.
>
> To point the UI at the real NestJS API, set `USE_MOCK_API = false` in `lib/config.ts` and
> provide `NEXT_PUBLIC_API_URL`. No component, service or type changes are required.

---

## 3. Architecture explanation

```
UI page  →  feature component  →  service (typed)  →  apiClient  →  HTTP  →  NestJS
                                                                     controller → service → Prisma → PostgreSQL
```

- **Pages** (`pages/`) own routing-level state only (filters, pagination, dialogs).
- **Components** (`components/`) are presentational and reusable: layout, UI primitives,
  dashboard widgets, product form.
- **Services** (`services/*.service.ts`) are the only place that knows about endpoint paths.
- **`lib/apiClient.ts`** centralises the base URL, Bearer token injection, error normalisation
  (`ApiError`) and global 401 handling (clears the token, emits an event, the auth context signs
  the user out and the router redirects to `/login`).
- **Backend rule:** controllers never touch Prisma; `Controller → Service → PrismaService` only.
- Dashboard finance/report data is **seeded and clearly separated** in `data/dashboard.ts`;
  product widgets always come from the API.

---

## 4. Project structure

```
dealport/
  apps/
    web/                      # this frontend
      App.tsx                 # providers + route map
      pages/                  # Login, Dashboard, ProductList, ProductNew, ProductEdit
      components/
        layout/               # AppSidebar, TopHeader, AppLayout, PageHeader, ProtectedRoute
        ui/                   # Card, StatCard, StatusBadge, Pagination, SearchInput,
                              # ConfirmDialog, States (Empty/Error/Skeletons), Logo
        dashboard/            # WeeklyReport, TopProducts, BestSellingProducts, TransactionTable
        products/             # ProductForm, ProductImageUploader
      contexts/AuthContext.tsx
      hooks/                  # useAsync, useCategories, useDebouncedValue
      lib/                    # apiClient.ts, config.ts
      services/               # auth/products/categories services + mockServer.ts
      types/                  # shared domain types
      utils/                  # format.ts, cn.ts
      data/                   # seed.ts (catalogue), dashboard.ts (seeded metrics)
    api/
      src/
        auth/                 # AuthModule, JwtStrategy, JwtAuthGuard, LoginDto
        users/                # UsersModule / UsersService
        products/             # ProductsModule, controller, service, DTOs
        categories/           # CategoriesModule, controller, service
        prisma/               # PrismaModule, PrismaService
        common/               # filters, interceptors, pipes
      prisma/
        schema.prisma
        seed.ts
  .env.example
  README.md
  package.json
```

---

## 5. Local setup instructions

```bash
# 1. install
npm install               # or: pnpm install

# 2. environment
cp .env.example .env

# 3. backend
cd apps/api
npx prisma migrate dev --name init
npx prisma db seed
npm run start:dev         # http://localhost:4000  (Swagger: /docs)

# 4. frontend
cd ../web
npm run dev               # http://localhost:3000
```

---

## 6. PostgreSQL setup

```bash
# Docker (recommended)
docker run --name dealport-db -e POSTGRES_PASSWORD=postgres \
  -e POSTGRES_DB=dealport -p 5432:5432 -d postgres:16

# or locally
createdb dealport
```

Then set:

```
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/dealport?schema=public
```

## 7. Prisma migration instructions

```bash
npx prisma generate
npx prisma migrate dev --name init     # development
npx prisma migrate deploy              # production
npx prisma studio                      # inspect data
```

## 8. Seed command

```bash
npx prisma db seed        # or: npm run seed
```

Seeds one admin, eight categories and twelve products (published/draft, in/low/out of stock,
featured and non-featured, varied prices and sales counts).

---

## 9. Frontend environment variables

| Variable | Example | Purpose |
| --- | --- | --- |
| `NEXT_PUBLIC_API_URL` | `http://localhost:4000` | Base URL for the NestJS API |

## 10. Backend environment variables

| Variable | Example | Purpose |
| --- | --- | --- |
| `DATABASE_URL` | `postgresql://…/dealport` | PostgreSQL connection string |
| `JWT_SECRET` | *(random string)* | JWT signing secret |
| `JWT_EXPIRES_IN` | `1d` | Access-token lifetime |
| `PORT` | `4000` | API port |
| `FRONTEND_URL` | `http://localhost:3000` | CORS origin |

Only `.env.example` is committed — never real credentials or secrets.

## 11. Seed login credentials

| Field | Value |
| --- | --- |
| Name | Dealport Admin |
| Email | `admin@dealport.com` |
| Password | `Admin123!` |
| Role | `ADMIN` |

Passwords are hashed with bcrypt in the seed script; hashes are never returned by the API.

---

## 12. API endpoint documentation

### Auth

`POST /auth/login`

```json
{ "email": "admin@dealport.com", "password": "Admin123!" }
```

```json
{
  "accessToken": "jwt-token",
  "user": { "id": "user-id", "name": "Dealport Admin", "email": "admin@dealport.com", "role": "ADMIN" }
}
```

Returns `400` for invalid input and `401` for invalid credentials. `GET /auth/me` returns the
current admin.

### Categories

`GET /categories` → all seeded categories, alphabetical.

### Products (JWT protected)

| Method | Path | Purpose |
| --- | --- | --- |
| `GET` | `/products` | Paginated, searchable, filterable, sortable list |
| `POST` | `/products` | Create (`DRAFT` or `PUBLISHED`) |
| `GET` | `/products/:id` | One product with its category |
| `PATCH` | `/products/:id` | Partial update |
| `DELETE` | `/products/:id` | Delete |

`GET /products` query parameters: `page`, `limit`, `search`, `categoryId`, `status`,
`stockStatus`, `featured`, `sortBy` (`createdAt` \| `name` \| `price` \| `salesCount` \|
`stockQuantity`), `sortOrder` (`asc` \| `desc`).

```
GET /products?page=1&limit=10&search=iphone&status=PUBLISHED&sortBy=createdAt&sortOrder=desc
GET /products?sortBy=salesCount&sortOrder=desc&limit=5     # dashboard Top Products
```

Response envelope:

```json
{
  "data": [
    {
      "id": "product-id", "name": "iPhone 15", "description": "…",
      "price": 999.89, "discountedPrice": 899.99, "taxIncluded": true,
      "stockQuantity": 25, "unlimitedStock": false, "stockStatus": "IN_STOCK",
      "status": "PUBLISHED", "imageUrls": ["https://…"], "tags": ["phone","apple"],
      "colors": ["#111111"], "isFeatured": true, "salesCount": 104,
      "category": { "id": "category-id", "name": "Electronics" },
      "createdAt": "ISO date", "updatedAt": "ISO date"
    }
  ],
  "meta": { "page": 1, "limit": 10, "total": 25, "totalPages": 3 }
}
```

### Prisma schema (excerpt)

```prisma
enum UserRole { ADMIN SELLER }
enum ProductStatus { DRAFT PUBLISHED }
enum StockStatus { IN_STOCK LOW_STOCK OUT_OF_STOCK }

model User {
  id String @id @default(cuid())
  name String
  email String @unique
  passwordHash String
  role UserRole @default(ADMIN)
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
}

model Category {
  id String @id @default(cuid())
  name String @unique
  products Product[]
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
}

model Product {
  id String @id @default(cuid())
  name String
  description String?
  price Decimal @db.Decimal(10, 2)
  discountedPrice Decimal? @db.Decimal(10, 2)
  taxIncluded Boolean @default(false)
  discountStart DateTime?
  discountEnd DateTime?
  stockQuantity Int @default(0)
  unlimitedStock Boolean @default(false)
  stockStatus StockStatus @default(IN_STOCK)
  status ProductStatus @default(DRAFT)
  imageUrls String[]
  tags String[]
  colors String[]
  isFeatured Boolean @default(false)
  salesCount Int @default(0)
  categoryId String
  category Category @relation(fields: [categoryId], references: [id])
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt

  @@index([name])
  @@index([categoryId])
  @@index([status])
  @@index([salesCount])
}
```

### Validation & error codes

DTOs: `LoginDto`, `CreateProductDto`, `UpdateProductDto`, `ProductQueryDto`. Rules enforced on
both the client (Zod) and the server (class-validator): valid email; product name 2–120 chars;
price > 0; discounted price ≤ price; stock quantity ≥ 0; valid enums; existing `categoryId`;
discount end ≥ start; pagination and sort whitelisting.

`400` invalid input · `401` invalid/expired auth · `404` missing product · `409` duplicate
product name · `500` unexpected only.

---

## 13. Image upload implementation note

No object storage is used. `ProductImageUploader` supports two documented approaches, both
stored in `Product.imageUrls: String[]`:

1. **Base64 stub** — files chosen via Browse/Replace are read with `FileReader` and stored as
   `data:` URLs (max 3 MB, images only).
2. **Image URL** — a remote `https://` URL can be pasted and added directly.

Seeded products use hosted CDN URLs. Swapping in S3/Cloudinary later only changes how the URL is
produced before it is sent to `POST /products`; the API contract stays identical.

---

## 14. Deployment instructions

- **Frontend:** deploy `apps/web` to Vercel; set `NEXT_PUBLIC_API_URL` to the API URL.
- **Backend:** deploy `apps/api` to Render/Railway/Fly.io; set `DATABASE_URL`, `JWT_SECRET`,
  `JWT_EXPIRES_IN`, `PORT`, `FRONTEND_URL`; run `npx prisma migrate deploy && npx prisma db seed`
  on release.
- **Database:** managed PostgreSQL (Neon, Supabase, RDS).
- Restrict CORS to `FRONTEND_URL` and serve everything over HTTPS.

---

## 15. Assumptions and limitations

- Core scope is Login, Dashboard, Add Product, Product List and Edit Product.
- Summary cards, the weekly report and the transactions table use seeded/static values (allowed
  by the brief); all product data is API-driven.
- One seeded admin; no registration, password reset or role management UI.
- The access token is kept in `localStorage` for simplicity; an httpOnly refresh-token cookie
  would be preferable in production.
- Bulk selection in the product table is UI-level only — no bulk endpoint is in scope.
- `salesCount` is seeded, not derived from real orders.
- Desktop-first at ~1440px; the layout degrades gracefully but is not mobile-optimised.
- In this workspace the API contract is served by the in-memory server described above.

## 16. Approximate development hours

≈ 18–22 hours (4h design system & layout, 3h auth, 5h product form + validation, 4h list with
search/filter/pagination, 3h dashboard, 3h API layer/backend contract, 2h docs & polish).

## 17. Screenshots

| Screen | File |
| --- | --- |
| Login | `docs/screenshots/login.png` |
| Dashboard | `docs/screenshots/dashboard.png` |
| Product List | `docs/screenshots/product-list.png` |
| Add Product | `docs/screenshots/add-product.png` |
| Edit Product | `docs/screenshots/edit-product.png` |

## 18. Live frontend URL

`https://<your-frontend-deployment>.vercel.app` *(placeholder)*

## 19. Live API URL

`https://<your-api-deployment>.onrender.com` *(placeholder — Swagger at `/docs`)*
