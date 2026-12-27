# Caterza — Client

Caterza is a full-stack catering marketplace that connects customers with catering managers and platform admins. Customers discover fixed-price catering packages, submit booking requests, pay securely through Stripe after the event is completed, and leave verified reviews. Catering managers publish packages and manage bookings, while admins oversee the marketplace.

This repository contains the **Next.js 16 frontend** for Caterza. The REST API and authentication server live in the separate [caterza-server](https://github.com/irfanhossaintanjid/caterza-server) repository.

## Live Links

| Resource | URL |
| --- | --- |
| Live site | https://caterza-client.vercel.app |
| Backend API | https://caterza-server.vercel.app |
| Client GitHub repository | https://github.com/irfanhossaintanjid/caterza-client |
| Server GitHub repository | https://github.com/irfanhossaintanjid/caterza-server |

## Key Features

- **Public marketplace:** Landing page, catering packages listing with search/filter/sort, package details with menu items and verified reviews, About and Contact pages.
- **Authentication:** Email/password sign-up and sign-in, Google OAuth via Better Auth, and a role-safe Google sign-up flow. New accounts always start as `customer`; manager access is granted only by an admin.
- **Role-based dashboards:** Dedicated customer, manager, and admin workspaces protected by role guards and server-verified JWT Bearer tokens.
- **Customer workspace:** Explore packages, create booking requests, track booking history, cancel eligible bookings, view payment history, complete Stripe Checkout payments after a booking is completed, and submit verified reviews.
- **Manager workspace:** Dashboard overview, package CRUD and visibility controls, booking request approval/rejection, event status transitions (preparation, in-progress, completed, cancelled), payments/revenue view, and business profile.
- **Admin workspace:** Dashboard overview, category/package/manager/customer management, booking oversight and reports, and transaction history.
- **Stripe payments:** Server-driven Stripe Checkout integration with a payment result page that verifies the returned session against the API.
- **In-app notifications:** Persistent booking/payment notifications with unread counts and mark-as-read actions.
- **Caterza AI Assistant:** Global floating chatbot backed by `/api/chat`, Cloudflare Workers AI, live MongoDB package data, JWT authentication, rate limiting, and safe plain-text rendering.
- **Custom special pages:** Branded 404, Unauthorized Access, global error boundary, global loading state, Terms of Service, and Privacy Policy pages.
- **UX:** Responsive layout, light/dark theme support, shared site header/footer, image upload previews, and Sonner toast notifications.

## Tech Stack & npm Packages Used

Core stack: Next.js 16 (App Router, Cache Components, React Compiler), React 19, TypeScript 5, Tailwind CSS 4, Better Auth, and Cloudflare Workers AI (through the Caterza API server).

### Dependencies

| Package | Purpose |
| --- | --- |
| `next` | App Router framework, server components, route handlers |
| `react`, `react-dom` | UI runtime |
| `typescript` | Type checking |
| `tailwindcss`, `@tailwindcss/postcss`, `@tailwindcss/turbopack`, `tw-animate-css` | Styling and utilities |
| `lucide-react` | Icon set |
| `sonner` | Toast notifications |
| `better-auth` | Authentication client/session helpers and JWT client plugin |
| `@better-auth/mongo-adapter` | Shared Better Auth dependency for authentication compatibility |
| `zod` | Chatbot request validation |
| `react-hook-form`, `@hookform/resolvers` | Form handling |
| `@base-ui/react`, `shadcn`, `class-variance-authority`, `clsx`, `tailwind-merge`, `cn` | UI primitives and class composition |
| `motion` | UI motion utilities |
| `recharts` | Dashboard charts |
| `mongodb` | Shared database driver dependency for the auth/JWT stack |

### Dev Dependencies

| Package | Purpose |
| --- | --- |
| `eslint`, `eslint-config-next` | Linting |
| `@types/node`, `@types/react`, `@types/react-dom` | TypeScript types |
| `@next/swc-wasm-nodejs` | WebAssembly SWC fallback used by the local build/dev wrapper |
| `babel-plugin-react-compiler` | React Compiler support |

## Project Structure

```text
src/
  app/                  Routes, layouts, metadata, API route (/api/chat), error/loading/not-found pages
    dashboard/          Role-guarded customer, manager, and admin dashboards
    terms/, privacy/    Legal pages
    unauthorized/       Custom Unauthorized Access page
  components/
    auth/               Login and registration flow (email + Google OAuth)
    dashboard/          Customer, manager, and admin feature components
    home/, about/, contact/, packages/   Public pages
    chatbot/            Caterza AI Assistant widget
    legal/              Legal document layout
    shared/             Header, footer, brand logo, auth guard, toast provider, public page shell
  lib/                  API clients, auth/session helpers, AI validation/context, notification helpers
  types/                Shared TypeScript types and Lucide declarations
scripts/                Local WASM Next.js CLI wrapper
```

## Getting Started

### Prerequisites

- Node.js 20 or newer (verified with Node 24/26)
- npm
- A running Caterza API server (see the [server README](https://github.com/irfanhossaintanjid/caterza-server))
- Cloudflare Workers AI credentials configured only in the Caterza API server environment

### 1. Install dependencies

```bash
git clone https://github.com/irfanhossaintanjid/caterza-client.git
cd caterza-client
npm install
```

### 2. Configure environment variables

Copy `.env.example` to `.env.local` (Next.js also accepts `.env`) and fill in the values:

```bash
cp .env.example .env.local
```

| Variable | Required | Description | Local example | Production example |
| --- | --- | --- | --- | --- |
| `NEXT_PUBLIC_APP_URL` | Yes | Public URL of the client (no trailing slash) | `http://localhost:3000` | `https://caterza-client.vercel.app` |
| `NEXT_PUBLIC_API_URL` | Yes | Public base URL of the Caterza API (no trailing slash) | `http://localhost:8000` | `https://caterza-server.vercel.app` |
| `CHATBOT_REQUIRE_AUTH` | No | Set to `true` to require a signed-in Caterza user for chat | `false` | `true` |

**Notes**

- Variables prefixed with `NEXT_PUBLIC_` are embedded in the browser bundle. Never put secrets in them.
- Cloudflare credentials are server-only. Set `CLOUDFLARE_ACCOUNT_ID`, `CLOUDFLARE_API_TOKEN`, and optionally `CLOUDFLARE_AI_MODEL` on the Caterza API server; never put them in the client project.
- `@cf/meta/llama-3.2-3b-instruct` is retired by Cloudflare. The configured replacement is `@cf/meta/llama-3.3-70b-instruct-fp8-fast`; use the [Cloudflare model catalog](https://developers.cloudflare.com/workers-ai/models/) to confirm future availability.
- Stripe Checkout is created and verified by the backend using Stripe-hosted Checkout, so this client does not require a Stripe publishable key.
- Production uses `CHATBOT_REQUIRE_AUTH=true`; the chat route validates the Better Auth Bearer JWT against the API server's JWKS and falls back to the session cookie when needed.
- Never commit `.env`, `.env.local`, or other local env files. They are excluded from Git and Vercel uploads.

### 3. Run locally

Make sure the API server is running on `http://localhost:8000` (or update `NEXT_PUBLIC_API_URL`), then:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

> The local dev/build scripts call `scripts/next-with-wasm.mjs`, which runs the Next.js CLI with the `@next/swc-wasm-nodejs` fallback. This keeps builds working on Windows machines without a compatible native SWC binary.

### 4. Available scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the Next.js development server (webpack + WASM SWC) |
| `npm run build` | Create a production build |
| `npm start` | Serve the production build |
| `npm run lint` | Run ESLint across the project |
| `npx tsc --noEmit` | Type-check without emitting files |

## Production Deployment (Vercel)

The client is deployed as the Vercel project **caterza-client**.

1. Link or import the repository in Vercel (framework preset: Next.js).
2. Copy the three non-secret Production variables from `.env.vercel.client.example` into the Vercel project:

   | Variable | Production value |
   | --- | --- |
   | `NEXT_PUBLIC_APP_URL` | `https://caterza-client.vercel.app` |
   | `NEXT_PUBLIC_API_URL` | `https://caterza-server.vercel.app` |
   | `CHATBOT_REQUIRE_AUTH` | `true` |

   The client uses Stripe-hosted Checkout; do not add `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` or any server secret to this project. Configure Preview separately because its domain must also be allowed by the API server.

   Configure `CLOUDFLARE_ACCOUNT_ID`, `CLOUDFLARE_API_TOKEN`, `CLOUDFLARE_AI_MODEL=@cf/meta/llama-3.3-70b-instruct-fp8-fast`, and `CHATBOT_REQUIRE_AUTH=true` in the separate `caterza-server` Vercel project. The Cloudflare credentials must not be added to this client project.

3. Deploy from the dashboard or with the Vercel CLI:

   ```bash
   vercel --prod
   ```

4. Verify after deployment:
   - `/`, `/packages`, `/terms`, `/privacy`, `/unauthorized`, `/register` return `200`.
   - An unknown URL returns a custom branded `404` page.
   - `/api/chat` returns `401` when unauthenticated (with `CHATBOT_REQUIRE_AUTH=true`) and responds with Cloudflare Workers AI output when called with a valid Caterza Bearer token.
   - Google OAuth and Stripe Checkout redirect back to the production client URLs.

## Related Documentation

- [Caterza Server README](https://github.com/irfanhossaintanjid/caterza-server) — API setup, environment variables, Google OAuth redirect URIs, and Stripe webhook configuration.
- `/terms` and `/privacy` — Terms of Service and Privacy Policy pages included in the app.
