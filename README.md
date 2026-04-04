# ACES+ — Augustana College Express Service Enhanced

A real-time campus transportation platform built as a portfolio project.
Replaces the manual ACES system with live tracking, role-based workflows,
push notifications, and a centralized dispatcher dashboard.

---

## Tech Stack
| Layer | Tech |
|---|---|
| Frontend (Dispatcher/Admin) | React 18 + Vite + Tailwind CSS |
| Frontend (Rider) | React 18 + Vite + Tailwind CSS |
| Backend | Node.js + Express + TypeScript |
| Database | PostgreSQL (Supabase) |
| Real-Time | Socket.io |
| Auth | Google OAuth 2.0 + JWT |
| Maps | Google Maps API |
| Notifications | Browser Notifications API + Web Audio API |

---

## Quick Start

### 1. Prerequisites
- Node.js v20+
- PostgreSQL v15+ (or a Supabase project)
- A Google Cloud project (for Maps + OAuth)

### 2. Install dependencies
```bash
npm install
```

### 3. Set up environment variables
Edit the root `.env.local`:
```
DATABASE_URL=postgresql://...
JWT_SECRET=any_long_random_string
GOOGLE_CLIENT_ID=from_google_cloud_console
GOOGLE_CLIENT_SECRET=from_google_cloud_console
GOOGLE_MAPS_API_KEY=from_google_cloud_console
VITE_GOOGLE_MAPS_API_KEY=from_google_cloud_console
```

### 4. Seed the database
```bash
npm run db:seed
```

### 5. Run everything
```bash
npm run dev
```

- API: http://localhost:4000
- Dispatcher Dashboard: http://localhost:3000
- Rider App: http://localhost:3001

---

## User Roles
| Role | Description | How to assign |
|---|---|---|
| Rider | Default for all @augustana.edu logins | Automatic |
| Dispatcher | Central system operator — manages ride queue, assigns drivers | Admin promotes via Admin Panel |
| Admin | ACES student directors — user/location management | Set in DB |
| MasterAdmin | Chief — full system access | Set in DB |

### Promote a user via SQL:
```sql
UPDATE users SET role = 'Dispatcher' WHERE email = 'student@augustana.edu';
```

---

## System Architecture

### Communication Flow
```
Rider  ←→  Dispatcher (in-app messaging)
Dispatcher  ←→  Driver (walkie-talkie, outside system)
```

Drivers are **not part of the digital system**. The dispatcher receives ride requests, approves and prioritizes them, and coordinates with drivers externally via walkie-talkie.

### Roles in Detail
- **Rider** — requests rides, tracks status, messages dispatcher, cancels rides
- **Dispatcher** — central operator; sees ride queue, assigns drivers, manages active rides, communicates with riders
- **Admin** — manages users and campus locations, views analytics
- **MasterAdmin** — full access including all admin functions

---

## Google Cloud Setup
1. Create a project at console.cloud.google.com
2. Enable: Maps JavaScript API
3. Create OAuth 2.0 credentials:
   - Authorized redirect URI: `http://localhost:4000/api/auth/google/callback`
4. Create an API Key (restrict to Maps JavaScript API)
5. Add allowed referrers: `http://localhost:3000/*` and `http://localhost:3001/*`

---

## Project Structure
```
aces-plus/
├── .env.local                        ← API keys and config
├── packages/
│   ├── api/                          ← Express backend
│   │   └── src/
│   │       ├── controllers/          ← rides, drivers, admin, auth
│   │       ├── db/                   ← migrate + seed
│   │       ├── middleware/           ← auth
│   │       ├── routes/               ← all API routes
│   │       ├── services/             ← ETA, notifications, logger
│   │       └── sockets/              ← Socket.io setup
│   ├── apps/
│   │   ├── dispatcher-dashboard/     ← React web app (port 3000)
│   │   └── rider-driver-app/         ← React web app (port 3001)
│   └── types/                        ← Shared TypeScript types
```

---

*Portfolio project — Augustana College, Computer Science*
