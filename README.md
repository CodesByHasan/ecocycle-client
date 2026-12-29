# EcoCycle — Smart Waste Collection & Recycling Platform (Client)

EcoCycle helps households and businesses request doorstep waste collection, and lets a waste management company manage collection, sorting and recycling. Customers book pickups and pay by actual weight, Operators handle assigned collections and record recycling results, and Admins manage categories, service areas, operators and requests.

- **Live site:** https://ecocycle-client-five.vercel.app
- **Live API:** https://ecocycle-server-taupe.vercel.app
- **Server repo:** https://github.com/CodesByHasan/ecocycle-server

## Roles

- **Customer** (`/dashboard`) — browse waste categories and service areas, create multi-category pickup requests, track status on a timeline, pay the final fee online, view payment history and recycling results.
- **Operator** (`/operator/dashboard`) — see only assigned requests, confirm pickup schedules, record actual collected weight and proof photos, record recyclable vs non-recyclable quantities.
- **Admin** (`/admin/dashboard`) — platform statistics and charts, CRUD for waste categories, service areas and operator accounts, approve/reject/reassign collection requests.

Public registration always creates a Customer account. The Admin account is created with a seed script, and only an Admin can create Operator accounts.

## Workflow

`REQUESTED → APPROVED → SCHEDULED → COLLECTED → AWAITING_PAYMENT → PAID → COMPLETED`
(with `REJECTED` / `CANCELLED` before collection; Admin can reject or cancel, Customer can cancel). Request status and payment status (`UNPAID / PENDING / PAID / FAILED`) are tracked separately.

The estimated fee uses estimated weight; the final fee is calculated on the server as **actual weight × the price per kg saved when the request was made**, so later price changes never change an existing request.

## Tech stack

Next.js (App Router), TypeScript, Tailwind CSS, shadcn-style UI components, Framer Motion, Recharts, React Hook Form + Zod, Better Auth (email/password + Google, JWT plugin), MongoDB.

Authentication lives in this app (Better Auth). The client sends the Better Auth JWT to the Express API as `Authorization: Bearer <token>`; the API verifies it via JWKS and checks the live user's role and active status on every protected request.

## Run locally

1. `npm install`
2. Copy `.env.example` to `.env.local` and fill in the values (see below).
3. Start the server repo, then `npm run dev` and open http://localhost:3000

## Environment variables

See `.env.example`. In short: `NEXT_PUBLIC_API_URL` (Express API base), `BETTER_AUTH_URL` / `BETTER_AUTH_SECRET`, `DATABASE_URL` (same MongoDB database as the API, including `/ecocycle`), `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET` (optional; enables Google login), `AUTH_INTERNAL_SECRET` (shared with the API so Admins can create Operators), and seed-only variables for `npm run seed:admin` / `npm run seed:demo-users`. Never commit real secrets.

## Demo accounts

Demo Admin / Operator / Customer credentials are provided with the assignment submission. Log in and you are redirected to that role's dashboard.

## Notes

- Minimum service charge: Stripe rejects checkouts below its minimum, so a calculated final fee under ৳70 is charged at the ৳70 minimum service charge for online payment. The calculated final fee stays on the request; the payment record stores the amount actually charged. This is shown to the customer before paying.
- The AI waste assistant (`/assistant`) answers from live categories/service areas via the API's Gemini endpoint and cannot see private requests or payments.
