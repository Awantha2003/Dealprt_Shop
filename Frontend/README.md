# DEALPORT Admin Frontend

Next.js App Router, TypeScript, and Tailwind CSS implementation of the scoped
DEALPORT community design screens.

## Requirements

- Node.js 20+
- The NestJS API running on port `4000` (or configure another URL)

## Configuration

Copy `.env.example` to `.env.local`:

```env
NEXT_PUBLIC_API_URL=http://localhost:4000
```

All product screens call the NestJS API. The API client attaches the JWT stored
after login as `Authorization: Bearer <token>`.

## Run

```bash
npm install
npm run dev
```

Open `http://localhost:3000/login` and use:

- Email: `admin@dealport.com`
- Password: `Admin123!`

## Scoped routes

- `/dashboard` — shell, stat cards, weekly report/chart, static seeded
  transactions, and API-powered top/best-selling product widgets
- `/products/new` — basic details, prices, inventory, category, tags, product
  images, Publish and Save to draft
- `/products` — API-powered searchable/filterable/paginated product table
- `/products/[id]/edit` — minimal product editing support

## Product images

The image UI is an allowed base64/URL stub. Local image selection uses
`FileReader.readAsDataURL()` and sends the resulting data URL through
`imageUrls`. There is no object-storage upload in this submission.

## Data notes

- Product list, create, edit, delete, top products, best selling products, and
  category options use the NestJS API.
- Dashboard sales/order summaries and transactions are static seeded display
  data, as permitted by the assignment scope.

## Production build

```bash
npm run build
npm start
```
