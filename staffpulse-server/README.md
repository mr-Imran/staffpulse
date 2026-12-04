# StaffPulse Server

REST API for StaffPulse: employee workload tracking, HR verification and payroll with Stripe.

Built with Express 5, MongoDB, JWT and Stripe.

## Setup

```bash
npm install
cp .env.example .env   # fill in MongoDB URI, Firebase project id, JWT secret, Stripe key, client URLs
npm run dev
```

Create the first admin after registering that account through the client:

```bash
npm run make-admin -- admin@example.com
```

## Roles

| Role | How it is assigned |
| --- | --- |
| employee | Default at sign-up and for social login |
| hr | Chosen at sign-up, or promoted by the admin |
| admin | Only through `npm run make-admin` |

The client signs in with Firebase, then sends the Firebase ID token to `/jwt`. The server verifies it against Google's public keys (only `FIREBASE_PROJECT_ID` is needed, no service account), so a token can only be issued for the signed-in account.

Protected routes take `Authorization: Bearer <token>`. A missing or invalid token gets **401**; a wrong role or a fired account gets **403**. Roles are re-checked against the database on every request, so promotions and firings apply at once.

## Endpoints

### Auth and users
| Method | Path | Access | Purpose |
| --- | --- | --- | --- |
| POST | `/jwt` | Firebase user | `{ idToken }` → API token with email and role; refused for fired users |
| POST | `/users` | Firebase user | `{ idToken, ...profile }`; saves a new user, existing users are left untouched |
| GET | `/users/me` | any logged-in | Own profile |
| GET | `/users/role/:email` | self | `{ role, isFired }` |

### Employee
| Method | Path | Purpose |
| --- | --- | --- |
| GET | `/works/me` | Own work entries |
| POST | `/works` | Add `{ task, hours, date }`; task is Sales, Support, Content or Paper-work |
| PATCH | `/works/:id` | Edit own entry |
| DELETE | `/works/:id` | Delete own entry |
| GET | `/payments/me?page=1&limit=5` | Paid salaries, earliest month first |

### HR
| Method | Path | Purpose |
| --- | --- | --- |
| GET | `/employees` | All employees |
| PATCH | `/employees/:id/verify` | Toggle verified |
| GET | `/employees/:id/details` | Profile and paid salaries (for the chart) |
| POST | `/payroll` | Request payment `{ employeeId, month, year }` (verified employees only, once per month) |
| GET | `/works?email=&month=&year=` | Everyone's work entries, filtered |
| GET | `/works/employees` | Names for the filter dropdown |

### Admin
| Method | Path | Purpose |
| --- | --- | --- |
| GET | `/admin/users` | Verified employees and all HRs |
| PATCH | `/admin/users/:id/make-hr` | Promote to HR |
| PATCH | `/admin/users/:id/fire` | Fire; the user can no longer log in |
| PATCH | `/admin/users/:id/salary` | `{ salary }`, increase only |
| GET | `/payroll` | Payment requests, unpaid first |
| POST | `/payroll/:id/payment-intent` | Stripe client secret for a request |
| PATCH | `/payroll/:id/pay` | `{ paymentIntentId }`; verified with Stripe, then marked paid |
| GET | `/messages` | Contact Us inbox |

### Public
| Method | Path | Purpose |
| --- | --- | --- |
| POST | `/messages` | Contact Us `{ name?, email, message }` |
| GET | `/stats` | Live numbers for the home page |

## Deploy

`vercel.json` is included. Set the same environment variables in the Vercel project, and add the deployed client URL to `CLIENT_URLS`.
