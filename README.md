# Dayfuna

Dayfuna is an Airbnb-style marketplace for stays and travel in Bangladesh. Guests book apartments, houses, hotels and travel packages from verified hosts and agencies.

This repository is the **frontend** only. The API lives in a separate repository: [saikat100/DayfunaAPI](https://github.com/saikat100/DayfunaAPI).

---

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 19, Vite 8, TypeScript 6 |
| Styling | Tailwind CSS v4, Lucide Icons |
| Forms | React Hook Form + Zod |
| Charts | Recharts |
| Routing | React Router v7 |

---

## Project Structure

```
Dayfuna/
├── src/
│   ├── api/                # Axios API clients
│   ├── components/         # Reusable UI components
│   │   ├── agency/
│   │   ├── booking/
│   │   ├── charts/
│   │   ├── common/         # Navbar, Footer, Sidebar
│   │   ├── calendar/       # Date range picker, availability calendar
│   │   ├── dashboard/
│   │   ├── service/
│   │   └── ui/             # Base components (Button, Modal, Input…)
│   ├── context/            # Auth context
│   ├── hooks/              # Custom hooks (useApi…)
│   ├── layouts/            # Public, Auth, Agency, Admin, User layouts
│   ├── pages/              # Route-level pages
│   │   ├── admin/
│   │   ├── agency/
│   │   ├── auth/
│   │   ├── public/
│   │   └── user/
│   ├── routes/             # Route definitions & guards
│   └── types/              # Shared TypeScript types
└── public/
```

---

## Getting Started

### Prerequisites

- Node.js 18+
- The [DayfunaAPI](https://github.com/saikat100/DayfunaAPI) backend running (locally or remotely)

### Setup

```bash
git clone https://github.com/saikat100/Dayfuna-new.git
cd Dayfuna-new
npm install
```

Create a `.env` pointing at your backend:

```env
VITE_API_URL=http://localhost:8000/api/v1
VITE_APP_NAME=Dayfuna
```

For production builds, Vite automatically picks up `.env.production` instead — set `VITE_API_URL` there to the deployed API's URL.

```bash
# Start development server (http://localhost:5173)
npm run dev

# Build for production (uses .env.production)
npm run build

# Preview production build
npm run preview
```

---

## Available Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start Vite dev server with HMR |
| `npm run build` | Production build (run `npx tsc --noEmit` for a type check) |
| `npm run preview` | Preview the production build locally |
| `npm run lint` | Run ESLint |

---

## Deployment

Pushing to `main` triggers `.github/workflows/deploy.yml`, which SSHes into the production host and runs `/root/deploy-frontend.sh`. Configure these repository secrets under **Settings → Secrets and variables → Actions**:

- `SSH_HOST`
- `SSH_USER`
- `SSH_PRIVATE_KEY`

---

## User Roles

| Role | Access |
|---|---|
| `USER` (guest) | Browse listings, send booking requests, manage profile and documents |
| `AGENCY` (host) | Manage listings and availability, handle booking requests, view guests and reviews |
| `ADMIN` | Full platform control — users, hosts and agencies, listings, banners, blogs |

---

## Features

- **Public**: browse listings by category, search and filter by dates and guests, view host profiles, read blogs
- **Booking**: pick check-in and check-out dates, send a booking request, chat with the host, upload documents, track status
- **Host dashboard**: listings, availability calendar, booking requests, guests, reviews
- **Admin panel**: users, hosts and agencies, listings, banners, blog CMS
- **Auth**: JWT login with refresh tokens, role-based route guards, email forgot/reset password

Not included: online payment, instant book, automatic refunds.

---

## License

Private — all rights reserved.
