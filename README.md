# Dayfuna

A full-stack multi-vendor service marketplace connecting clients with verified agencies for visa processing, apartment rentals, university applications, legal support, air ticketing, and more.

---

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 19, Vite 8, TypeScript 6 |
| Styling | Tailwind CSS v4, Lucide Icons |
| Forms | React Hook Form + Zod |
| Charts | Recharts |
| Routing | React Router v7 |
| Backend | Node.js, Express 5 |
| ORM | Prisma 5 |
| Database | MySQL |
| Auth | JWT (jsonwebtoken + bcryptjs) |
| Security | Helmet, express-rate-limit, xss |
| Logging | Winston, Morgan |

---

## Project Structure

```
Dayfuna/
├── src/                    # React frontend
│   ├── api/                # Axios API clients
│   ├── components/         # Reusable UI components
│   │   ├── agency/
│   │   ├── booking/
│   │   ├── charts/
│   │   ├── common/         # Navbar, Footer, Sidebar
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
├── DayfunaAPI/             # Express backend
│   ├── prisma/             # Prisma schema & migrations
│   └── src/
│       ├── controllers/
│       ├── middlewares/
│       ├── routes/
│       ├── services/
│       └── index.ts
└── public/
```

---

## Getting Started

### Prerequisites

- Node.js 18+
- MySQL 8+
- npm or yarn

---

### 1. Clone the repository

```bash
git clone <repo-url>
cd Dayfuna
```

---

### 2. Frontend Setup

```bash
# Install dependencies
npm install

# Start development server (http://localhost:5173)
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview
```

---

### 3. Backend Setup

```bash
cd DayfunaAPI

# Install dependencies
npm install

# Copy environment file and fill in values
cp .env.example .env
```

**`DayfunaAPI/.env`**

```env
PORT=8000
NODE_ENV=development

DATABASE_URL="mysql://root:your_password@localhost:3306/dayfunaDB"

JWT_SECRET=your_super_secret_jwt_key_here
JWT_EXPIRES_IN=7d

CLIENT_URL=http://localhost:5173
```

```bash
# Generate Prisma client
npm run prisma:generate

# Run migrations
npm run prisma:migrate

# Start development server (http://localhost:8000)
npm run dev

# Start production server
npm run build && npm start
```

---

## Available Scripts

### Frontend

| Command | Description |
|---|---|
| `npm run dev` | Start Vite dev server with HMR |
| `npm run build` | TypeScript check + production build |
| `npm run preview` | Preview the production build locally |
| `npm run lint` | Run ESLint |

### Backend (`DayfunaAPI/`)

| Command | Description |
|---|---|
| `npm run dev` | Start API with ts-node-dev (hot reload) |
| `npm run build` | Compile TypeScript to `dist/` |
| `npm start` | Run compiled production server |
| `npm run prisma:generate` | Regenerate Prisma client |
| `npm run prisma:migrate` | Apply database migrations |
| `npm run prisma:studio` | Open Prisma Studio GUI |

---

## User Roles

| Role | Access |
|---|---|
| `USER` | Browse services, make bookings, manage profile & documents |
| `AGENCY` | Manage services, view bookings & clients, dashboard analytics |
| `ADMIN` | Full platform control — users, agencies, services, banners, blogs |

---

## Features

- **Public** — Browse services by category, search & filter, view agency profiles, read blogs
- **Booking** — Book services, upload documents, track booking status
- **Agency Dashboard** — Service management, booking pipeline, client list, reviews, earnings
- **Admin Panel** — User & agency management, service approval, banner control, blog CMS, analytics
- **Auth** — JWT-based login, role-based route guards, forgot-password flow

---

## License

Private — all rights reserved.
