# ACES+ — Augustana College Express Service Enhanced

A real-time campus transportation platform built as a portfolio project.
Replaces the manual ACES system with live tracking, role-based workflows,
push notifications, and a centralized dispatcher dashboard.

---

## Tech Stack
| Layer | Tech |
|---|---|
| Frontend (Dispatcher/Admin) | React 18 + Vite + Tailwind CSS |
| Frontend (Rider/Driver) | React 18 + Vite + Tailwind CSS |
| Backend | Node.js + Express + TypeScript |
| Database | PostgreSQL |
| Real-Time | Socket.io |
| Auth | Google OAuth 2.0 + JWT |
| Maps | Google Maps API |
| Notifications | Firebase Cloud Messaging |

---

## Quick Start

### 1. Prerequisites
- Node.js v20+
- PostgreSQL v15+
- A Google Cloud project (for Maps + OAuth)

### 2. Install dependencies
```bash
cd ~/Downloads/Developer/ACES+
npm install
```

### 3. Set up environment variables
Edit the root `.env.local` — fill in your values:
```
DATABASE_URL=postgresql://postgres:yourpassword@localhost:5432/acesplus
JWT_SECRET=any_long_random_string
GOOGLE_CLIENT_ID=from_google_cloud_console
GOOGLE_CLIENT_SECRET=from_google_cloud_console
GOOGLE_MAPS_API_KEY=from_google_cloud_console
```
Also update both frontend `.env.local` files with your Maps key.

### 4. Create the database
```bash
psql -U postgres -c "CREATE DATABASE acesplus;"
```

### 5. Seed campus locations
```bash
npm run db:seed --workspace=packages/api
```

### 6. Run everything
```bash
# API + Dispatcher Dashboard
npm run dev

# Rider/Driver app (separate terminal)
npm run dev:rider
```

- API: http://localhost:4000
- Dispatcher Dashboard: http://localhost:3000
- Rider/Driver App: http://localhost:3001

---

## User Roles
| Role | How to get it |
|---|---|
| Rider | Default for all @augustana.edu logins |
| Driver | Admin promotes via Admin Panel |
| Dispatcher | Admin promotes via Admin Panel |
| Admin / MasterAdmin | Set directly in DB |

### Promote a user via SQL:
```sql
UPDATE users SET role = 'Driver' WHERE email = 'student@augustana.edu';
INSERT INTO drivers (driver_id) SELECT user_id FROM users WHERE email = 'student@augustana.edu' ON CONFLICT DO NOTHING;
```

---

## Google Cloud Setup
1. Create a project at console.cloud.google.com
2. Enable: Maps JavaScript API, Geocoding API, Directions API
3. Create OAuth 2.0 credentials:
   - Authorized redirect URI: `http://localhost:4000/api/auth/google/callback`
4. Create an API Key (restrict to Maps APIs)

---

## Project Structure
```
aces-plus/
├── .env.local                  ← Fill in your API keys here
├── packages/
│   ├── api/                    ← Express backend
│   ├── apps/
│   │   ├── dispatcher-dashboard/   ← React web app (port 3000)
│   │   └── rider-driver-app/       ← React web app (port 3001)
│   └── types/                  ← Shared TypeScript types
```

---

*Portfolio project — Augustana College, Computer Science*
