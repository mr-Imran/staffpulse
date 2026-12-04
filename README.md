# StaffPulse

Employee management for a growing company: employees log their work, HR verifies staff and requests salaries, and the admin pays them through Stripe.

| Folder | What it is |
| --- | --- |
| [`staffpulse-client/`](staffpulse-client) | React website (Vite, Tailwind, TanStack Query/Table, Firebase Auth, Stripe). Its README has the live site, admin login and feature list. |
| [`staffpulse-server/`](staffpulse-server) | REST API (Express, MongoDB, JWT role checks, Stripe). Its README lists every endpoint. |

## Live site and admin login

| | |
| --- | --- |
| **Live site** | https://staffpulse-client.vercel.app |
| **Live API** | https://staffpulse-server.vercel.app |
| **Admin email** | webxcloud.bd@gmail.com |
| **Admin password** | ADMIN_PASSWORD_HERE |

## Run locally

```bash
# API
cd staffpulse-server
npm install
cp .env.example .env    # MongoDB URI, Firebase project id, JWT secret, Stripe secret key
npm run dev

# Website (second terminal)
cd staffpulse-client
npm install
cp .env.example .env    # Firebase config, imgbb key, Stripe publishable key, API URL
npm run dev
```

Register an account in the website, then make it the admin:

```bash
cd staffpulse-server
npm run make-admin -- you@example.com
```

## Deploying from this repo

Both are deployed on Vercel. To redeploy, run `vercel deploy --prod` inside each folder. To set up from scratch, create two projects on your host from this same repository and set each one's root directory: `staffpulse-server` for the API and `staffpulse-client` for the website. Both folders already contain their hosting config.
