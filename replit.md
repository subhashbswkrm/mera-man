# Workspace

## Overview

**CelebrationCraft** — Premium Indian event decoration marketplace. Full-stack pnpm monorepo with React+Vite frontend, Express API, PostgreSQL+Drizzle ORM.

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **API framework**: Express 5
- **Database**: PostgreSQL + Drizzle ORM
- **Validation**: Zod (`zod/v4`), `drizzle-zod`
- **API codegen**: Orval (from OpenAPI spec)
- **Build**: esbuild (CJS bundle)
- **Frontend**: React + Vite + Tailwind CSS v4 + shadcn/ui
- **State**: Zustand (auth, cart, wishlist)
- **Data fetching**: TanStack React Query + Orval-generated hooks
- **Routing**: wouter

## Artifacts

- **`artifacts/event-decoration`** — React+Vite frontend (preview path: `/`)
- **`artifacts/api-server`** — Express API server (prefix: `/api`)

## Design System

- **Theme**: Jewel-tone Indian palette
  - Primary: Royal Burgundy `hsl(340,70%,35%)`
  - Secondary: Marigold Gold `hsl(40,80%,50%)`
  - Accent: Deep Plum `hsl(300,40%,30%)`
  - Background: Cream/Ivory `hsl(40,33%,98%)`
- **Fonts**: Playfair Display (serif/headings) + Plus Jakarta Sans (sans/body)

## Frontend Pages

- `/` — Home (hero, stats, categories grid, how-it-works, featured carousel, gallery preview, CTA)
- `/events` — All 15 event categories grid
- `/events/:slug` — Category page with product grid, sort, price filter
- `/products/:id` — Product detail (image gallery, includes, add to cart/wishlist)
- `/cart` — Cart with coupon validation and checkout CTA
- `/checkout` — 4-step checkout (delivery, review, payment, confirmation)
- `/auth/login` — Login/signup with glassmorphism UI
- `/search` — Full-text search across products & categories
- `/gallery` — Masonry photo gallery with category filters & lightbox
- `/contact` — Contact form with event details
- `/about` — Company story, team, timeline, values
- `/profile` — Profile info edit
- `/profile/orders` — Order list
- `/profile/orders/:id` — Order detail with tracking timeline
- `/profile/wishlist` — Saved packages
- `/profile/addresses` — Address CRUD
- `/profile/notifications` — Notification center
- `/admin` — Admin dashboard with stats
- `/admin/orders` — Order management with status updates
- `/admin/products` — Product CRUD
- `/admin/categories` — Category CRUD
- `/admin/coupons` — Coupon management

## API Routes (all under `/api`)

`/auth`, `/categories`, `/products`, `/cart`, `/wishlist`, `/orders`, `/reviews`, `/profile`, `/addresses`, `/notifications`, `/search`, `/gallery`, `/coupons`, `/contact`, `/stats`, `/admin/*`

## Auth

- POST `/api/auth/login` returns `{ user: { id, email, name, avatarUrl, role } }`
- Client: `btoa(JSON.stringify(user))` stored as `auth_token` in localStorage
- Server decodes via `lib/session.ts` from `Authorization: Bearer <token>`
- Zustand `useAuthStore` also persists to `auth_session` in localStorage

## Database (seeded)

- 15 event categories with Unsplash cover images
- 15 products across categories with images/tags/includes
- 12 gallery items
- 2 coupons: `CELEBRATE10` (10% off), `NEWUSER500` (₹500 off)

## Key Commands

- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks from OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)

## Key Files

- `artifacts/event-decoration/src/App.tsx` — All routes wired
- `artifacts/event-decoration/src/index.css` — Theme vars + Google Fonts import
- `artifacts/event-decoration/src/stores/` — auth, cart, wishlist Zustand stores
- `artifacts/event-decoration/src/components/` — header, footer, product-card
- `artifacts/api-server/src/routes/index.ts` — All routers registered
- `lib/api-client-react/src/generated/api.ts` — All Orval-generated hooks
