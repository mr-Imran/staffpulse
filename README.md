# StaffPulse

Employee management for a growing company: employees log their work, HR verifies staff and requests salaries, and the admin pays them through Stripe.

| Folder | What it is |
| --- | --- |
| [`staffpulse-client/`](staffpulse-client) | React website (Vite, Tailwind, TanStack Query/Table, Firebase Auth, Stripe). See its README for the full feature list. |
| [`staffpulse-server/`](staffpulse-server) | REST API (Express, MongoDB, JWT role checks, Stripe). See its README for every endpoint. |

**Repository:** https://github.com/mr-Imran/staffpulse

## Live site and admin login

| | |
| --- | --- |
| **Live site** | https://staffpulse-client.vercel.app |
| **Live API** | https://staffpulse-server.vercel.app |
| **Admin email** | webxcloud.bd+ff@gmail.com |
| **Admin password** | pbEMkS8SsUwP5b5@ |

> Stripe runs in **test mode**. Pay salaries with card `4242 4242 4242 4242`, any future expiry date, and any CVC.

## Features (summary)

- **Three roles** — Employee, HR, and Admin each get their own dashboard pages.
- **Auth** — Email/password and Google sign-in via Firebase; API access uses a JWT after the Firebase ID token is verified.
- **Work sheet** — Employees add, edit, and delete daily work entries (task, hours, date).
- **Payroll** — HR verifies staff and requests salaries; Admin pays via Stripe (same month can't be paid twice).
- **Team management** — Admin can promote to HR, raise salaries, and fire staff.
- **Progress & charts** — HR filters work records; employee details show a salary-vs-month bar chart.
- **Contact Us** — Public form; Admin reads messages in the dashboard.

## Run locally

Requires **Node.js 18+**, MongoDB, a Firebase web app, an imgbb API key, and Stripe test keys.

```bash
# API (terminal 1)
cd staffpulse-server
npm install
cp .env.example .env
# fill: MONGODB_URI, DB_NAME, FIREBASE_PROJECT_ID, JWT_SECRET, STRIPE_SECRET_KEY, CLIENT_URLS
npm run dev

# Website (terminal 2)
cd staffpulse-client
npm install
cp .env.example .env.local
# fill: VITE_API_URL, Firebase VITE_* keys, VITE_IMGBB_KEY, VITE_STRIPE_PK
npm run dev
```

| App | Env file | Default URL |
| --- | --- | --- |
| Server | `staffpulse-server/.env` | http://localhost:5000 |
| Client | `staffpulse-client/.env.local` (or `.env`) | http://localhost:5173 |

Register an account in the website, then make it the admin:

```bash
cd staffpulse-server
npm run make-admin -- you@example.com
```

## Environment variables

### Client (`staffpulse-client`)

| Variable | Purpose |
| --- | --- |
| `VITE_API_URL` | Server base URL (no trailing slash) |
| `VITE_FIREBASE_*` | Firebase web app config |
| `VITE_IMGBB_KEY` | Profile photo uploads |
| `VITE_STRIPE_PK` | Stripe publishable key (test) |

### Server (`staffpulse-server`)

| Variable | Purpose |
| --- | --- |
| `PORT` | API port (default `5000`) |
| `MONGODB_URI` | MongoDB connection string |
| `DB_NAME` | Database name (default `staffpulse`) |
| `FIREBASE_PROJECT_ID` | Used to verify Firebase ID tokens |
| `JWT_SECRET` | Signs API JWTs |
| `STRIPE_SECRET_KEY` | Stripe secret key (test) |
| `CLIENT_URLS` | Allowed CORS origins (comma-separated; include the live client URL) |

## Deploy

Both apps are on **Vercel** (two projects from this same repository).

| Project | Root directory | Live URL |
| --- | --- | --- |
| Client | `staffpulse-client` | https://staffpulse-client.vercel.app |
| Server | `staffpulse-server` | https://staffpulse-server.vercel.app |

To redeploy from a folder: `vercel deploy --prod`. Set the same env vars in each Vercel project, and add the deployed client URL to the server's `CLIENT_URLS`.
