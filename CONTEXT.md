# DayfunaFrontend — Context

Web app for **Dayfuna**, an Airbnb-style marketplace for stays and travel in Bangladesh. Guests (USER) browse and book listings from verified hosts and agencies (AGENCY); admins (ADMIN) run the platform. This repo is the React SPA; it talks to `DayfunaBackend` over REST.

Sibling repos (each has its own git):

| Folder | What | Remote |
|---|---|---|
| `DayfunaFrontend` (this) | React + Vite web app | `saikat100/Dayfuna-new` |
| `DayfunaBackend` | Express + Prisma + MySQL API | `saikat100/DayfunaAPI` |
| `DayfunaMobileApp` | React Native app | — |

## Business

**Dayfuna** is an **Airbnb-style marketplace for stays and travel**: clients (USER) book apartments, houses, hotels and travel packages from verified hosts/agencies (AGENCY); admins (ADMIN) run the platform. Domain: dayfuna.com.

Target service categories (seeded in `DayfunaBackend/prisma/seed.ts`):

1. Apartment Rental
2. House Rental
3. Hotel Booking
4. Travel Packages

Sister business: **GlobeAdmit** (study-abroad services: visa, university application, legal, translation, immigration, health insurance). It is a separate set of repos (`GlobeAdmit*`) with its own database. None of that vocabulary belongs in Dayfuna.

> Status: the stay booking model (check-in/out dates, guests, nightly price, cleaning fee, amenities, house rules, cancellation policy, host-blocked dates) is implemented. See the brand and copy guide below for what does not exist.

## Stack

React 19, Vite 8, TypeScript 6, Tailwind CSS v4 (`@tailwindcss/vite`), React Router v7 (`createBrowserRouter`), React Hook Form + Zod, Axios, Recharts, Lucide icons, `clsx` + `tailwind-merge` + `class-variance-authority`, Radix Avatar. shadcn config exists (`components.json`, style `default`, base color slate) but the `ui/` components are hand-written.

Path alias: `@/` → `src/`.

## Commands

| Command | Purpose |
|---|---|
| `npm run dev` | Vite dev server on `http://localhost:5173` (proxies `/api` → `http://localhost:8000`) |
| `npm run build` | Production build (`vite build`; run `npx tsc --noEmit` separately for types) |
| `npm run preview` | Preview the build |
| `npm run lint` | ESLint |

Note: `eslint.config.js` only lints `**/*.{js,jsx}`, so the `.ts/.tsx` source is effectively not linted. No tests.

## Environment

Create `.env` (not committed; use `.env.production` for builds):

```
VITE_API_URL=http://localhost:8000/api/v1
VITE_APP_NAME=Dayfuna
```

`src/api/client.ts` reads `import.meta.env.VITE_API_URL` as the Axios `baseURL`.

## Layout

```
src/
  main.tsx               # AuthProvider + RouterProvider
  index.css              # Tailwind v4 entry + theme
  api/                   # one module per backend resource (see below) + client.ts
  components/
    ui/                  # Avatar, Badge, Button, Card, EmptyState, Input, Modal, Pagination, Skeleton, Textarea
    common/              # Navbar, Footer, Sidebar, ConfirmDialog, InfoPage, PageBand, LoadingPage
    dashboard/           # StatsCard, StatusBadge
    charts/              # AreaChart, BookingStatusChart, RevenueChart (Recharts)
    service/             # ServiceCard, CategoryCard, ServiceFilter, BookingPanel, PhotoGallery, useBookingForm
    calendar/            # DateRangePicker, AvailabilityCalendar
    auth/ frame/         # AuthFields, PaintedFrame
    agency/ booking/ admin/   # AgencyCard, BookingCard, StaySummary, PageHeader, controls
  context/AuthContext.tsx
  hooks/                 # useApi, useBooking, useDebounce, usePagination
  layouts/               # Public, Auth, User, Agency, Admin
  lib/                   # utils.ts (cn, formatters), stay.ts (stay helpers), listingFilters.ts
  pages/{public,auth,user,agency,admin}/
  routes/                # index.tsx (route table), ProtectedRoute, RoleRoute
  types/index.ts         # shared TS types mirroring API shapes
```

## Routing (all pages lazy-loaded)

| Group | Layout | Guard | Routes |
|---|---|---|---|
| Public | PublicLayout | none | `/`, `/services`, `/services/:slug`, `/agencies`, `/agencies/:slug`, `/blog`, `/blog/:slug` |
| Auth | AuthLayout | none | `/login`, `/register`, `/forgot-password`, `/reset-password` |
| User | UserLayout | `ProtectedRoute` + `RoleRoute(['USER'])` | `/dashboard`, `/dashboard/bookings`, `/dashboard/bookings/:id`, `/dashboard/documents`, `/dashboard/messages`, `/dashboard/profile` |
| Agency | AgencyLayout | `RoleRoute(['AGENCY'])` | `/agency`, `/agency/services`, `/agency/services/new`, `/agency/services/:id/edit`, `/agency/services/:id/availability`, `/agency/bookings`, `/agency/bookings/:id`, `/agency/clients`, `/agency/reviews`, `/agency/profile` |
| Admin | AdminLayout | `RoleRoute(['ADMIN'])` | `/admin`, `/admin/users`, `/admin/agencies`, `/admin/bookings`, `/admin/services`, `/admin/blogs`, `/admin/banners`, `/admin/settings` |
| Fallback | — | — | `*` → `/` |

## Auth & API client

- `AuthContext` exposes `user`, `isAuthenticated`, `isLoading`, `login`, `logout`, `register(name, email, password, role?, agencyName?)`, `updateUser`. On mount it calls `getMe()` if an access token exists.
- Tokens live in `localStorage` under `accessToken` / `refreshToken` (keys must match between `AuthContext.tsx` and `api/client.ts`).
- `api/client.ts`: Axios instance, request interceptor adds `Authorization: Bearer`, response interceptor refreshes on 401/403 (queues concurrent requests), and on refresh failure clears tokens and hard-redirects to `/login`. Errors are normalised to `{ message, status, errors? }`.
- API modules in `src/api/`: `admin`, `agency`, `auth`, `blog`, `booking`, `category`, `chat`, `document`, `service` (includes availability, blocks and reviews), plus `client.ts`.

## Backend contract

Base `/api/v1`. Responses are `{ success, data, message }` style with pagination for lists. See `DayfunaBackend/CONTEXT.md` for endpoints and the data model.

## Deployment

Push to `main` → `.github/workflows/deploy.yml` SSHes to the host and runs `/root/deploy-frontend.sh`. Secrets: `SSH_HOST`, `SSH_USER`, `SSH_PRIVATE_KEY`.

## Gotchas

- `types/index.ts` enums are wider than the backend's Prisma enums (`REJECTED`, `PAID`, `MOBILE_BANKING`, `PARTIALLY_REFUNDED`, `STARTING_FROM`, `PER_PERSON`, `NEGOTIABLE`); the backend will not accept those.
- A failed login must not trigger the interceptor's hard reload (previous bug fix; `/auth/login` is excluded from refresh handling).
- Git identity for commits/pushes is `saikat100` — no Claude attribution.

## Brand & copy guide

**What Dayfuna is.** Dayfuna (dayfuna.com) is an Airbnb-style marketplace for stays and travel in Bangladesh. Guests book apartments, houses, hotel rooms and travel packages from verified hosts and agencies; admins run the platform.

- Tagline: **Stays and trips, booked with verified hosts.** (also the admin settings default)
- Hero heading: **Find your next stay or trip**
- Meta description: Book apartments, houses, hotels and travel packages from verified hosts and agencies in Bangladesh.
- Tone: plain, warm, specific. Sentence case. Buttons name the action ("Request to book", "Search stays"). Errors say what went wrong and how to recover. No invented claims, numbers or testimonials.

| Use this | Never use that (in UI copy) |
|---|---|
| listing | service, product |
| host (agency for businesses) | vendor, provider |
| guest | client, customer |
| stay, trip | job, case, application |
| booking request, check-in/check-out, per night | order, appointment |

Internal names (`service`, `agency`, `/services`, `/agency/clients` routes, API and type names) stay as they are. Nothing from GlobeAdmit (visa, university, student, admission, legal support, translation, immigration, insurance, SOP, scholarship, IELTS) may appear.

Categories: Apartment Rental, House Rental, Hotel Booking, Travel Packages.

Roles in the UI: USER = Guest; AGENCY = Host or agency (individual hosts register as an agency under their own name); ADMIN = Admin. Nav labels: "Listings", "Hosts".

Exists: check-in/out date range with availability calendar, guest count, nightly price plus cleaning fee, amenities, house rules, cancellation policy, host-blocked dates, booking chat, reviews, booking documents, host confirms or declines the request.
Does not exist: instant book, online payment gateway, map tiles, automatic refunds. Do not imply them.

Where copy lives: `index.html` (title, meta, og), `src/pages/public/Home.tsx` (hero), `src/components/common/Footer.tsx` and `Navbar.tsx`, `src/pages/info/*` (About, FAQ, Contact, Terms, Privacy, Careers), `src/pages/auth/*`, `src/pages/admin/Settings.tsx` (preview only, not saved), `src/lib/stay.ts` (labels, cancellation text), seeded category text in `DayfunaBackend/prisma/seed.ts`.

## Dead-code policy

Check with `npx tsc --noEmit --noUnusedLocals --noUnusedParameters` and `npx -y knip`; verify each finding with grep (lazy imports in `src/routes/index.tsx`, `index.html`, string-built Tailwind classes) before deleting. Keep `.impeccable/*`, `PRODUCT.md`, `DESIGN.md`, `.github/*`, `.claude/*`.
