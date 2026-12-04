# StaffPulse

StaffPulse is an employee management web app for a growing company. Employees log their daily work, HR verifies staff, tracks progress and requests salaries, and the admin pays those salaries through Stripe and manages the team.

## Live site and admin login

| | |
| --- | --- |
| **Live site** | https://staffpulse-client.vercel.app |
| **Admin email** | webxcloud.bd@gmail.com |
| **Admin password** | ADMIN_PASSWORD_HERE |
| **Live API** | https://staffpulse-server.vercel.app |
| **Repository** | https://github.com/mr-Imran/staffpulse |

> Stripe runs in test mode. Pay salaries with card `4242 4242 4242 4242`, any future expiry date and any CVC.

## Features

1. **Three roles with their own dashboards.** Employee, HR and Admin each get a sidebar and pages for their role only. A role change (employee promoted to HR) applies the next time the role is checked, with no new login needed.
2. **Email/password and Google sign-in.** Registration validates the password (6+ characters, a capital letter and a special character) and shows Firebase errors for wrong email or password. Google sign-ups join as employees.
3. **Role chosen at registration.** A required dropdown offers Employee or HR only. Admin accounts are created from the server, never from the form.
4. **Profile photos uploaded to imgbb.** Users pick an image file; no pasted URLs.
5. **Work sheet.** Employees add task, hours and date from a single-row form (date defaults to today). New entries appear at the top instantly; each row can be edited in a pre-filled modal or deleted at once.
6. **Payment history.** Employees see every paid salary (month, year, amount, Stripe transaction ID), earliest month first, 5 per page.
7. **Employee verification.** HR toggles ❌/✅ per employee. Only verified employees can be paid; the Pay button is disabled for the rest.
8. **Salary requests and Stripe payroll.** HR picks a month and year to request a salary. The admin pays by card. The server confirms the payment with Stripe before marking it paid, and the same month can't be paid twice.
9. **Salary vs month chart.** Each employee's details page plots their paid salaries as a bar chart from live data.
10. **Progress tracking with totals.** HR filters all work records by employee and month, and sees total hours, entries and people for the current filter.
11. **Team management.** The admin can promote employees to HR, raise salaries (decreases are refused), and fire staff after a confirmation modal. Fired users can no longer log in.
12. **Table and card views.** The admin's staff list switches between a table and a card grid, and remembers the choice.
13. **Contact Us.** Visitors send messages from a public form with the office address and map; the admin reads them in the dashboard.
14. **Secure API.** The server issues a JWT holding the user's email and role only after verifying their Firebase ID token, and checks the role on every protected request. A 401 or 403 logs the user out.
15. **Session restore on reload.** Private routes wait for Firebase to restore the session, so refreshing a dashboard page never bounces to login.
16. **Responsive everywhere.** Mobile, tablet and desktop layouts, including a slide-out dashboard menu on small screens.

## Tech stack

React 19, Vite, React Router, TanStack Query (all GET requests), TanStack Table, Tailwind CSS, Headless UI, Firebase Authentication, Stripe Elements, Recharts, Swiper, react-datepicker, react-hot-toast and SweetAlert2.

## Run locally

```bash
npm install
cp .env.example .env.local   # fill in the Firebase, imgbb, Stripe and API values
npm run dev
```

The API must be running too — from the monorepo root, use `staffpulse-server/` (see that folder's README). To create the admin, register an account in the app, then run `npm run make-admin -- <email>` in the server folder.
