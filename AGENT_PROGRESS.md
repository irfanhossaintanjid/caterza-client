# Caterza Agent Progress

Last updated: 2026-12-28

## Current task

Complete and verify JWT authentication and role-based authorization across the Caterza frontend and backend without losing existing work.

## Completed

### Phase 1 — Analysis

- Inspected the Next.js frontend architecture, Better Auth setup, protected dashboard routes, API service files, and existing session handling.
- Inspected the Express backend routes, Better Auth MongoDB adapter, JWT plugin configuration, JWKS configuration, authorization middleware, ownership queries, and database indexes.
- Confirmed that the backend had Better Auth JWT/JWKS support, but the frontend protected API requests were not consistently sending Bearer tokens.

### Phase 2 — Implementation plan

- Use Better Auth's existing JWT plugin and `/api/auth/token` endpoint.
- Add one reusable frontend authenticated fetch wrapper.
- Resolve roles from the backend user record after JWT verification.
- Protect all dashboard pages with client-side role guards while keeping backend authorization mandatory.
- Preserve public catalog and registration image-upload behavior.

### Phase 3 — Frontend JWT integration

- Added [auth-client.ts](./src/lib/auth-client.ts) with Better Auth `jwtClient()`.
- Added [authenticated-api.ts](./src/lib/authenticated-api.ts) with in-memory JWT caching, Bearer headers, one 401 refresh retry, and auth-expiry events.
- Updated protected Admin, Manager, and Customer API service files to use `authenticatedFetch`.
- Updated [auth-session.ts](./src/lib/auth-session.ts) to clear the cached JWT on logout or missing sessions.
- Updated customer profile image uploads to use authenticated requests while preserving public registration uploads.

### Phase 4 — Frontend route protection

- Added [dashboard-auth-guard.tsx](./src/components/dashboard/dashboard-auth-guard.tsx).
- Wrapped Customer, Manager, Admin, and legacy dashboard routes under `src/app/dashboard/` with the correct role guard.
- Prevented protected content from rendering while authentication is loading.
- Added redirect to login for missing sessions and role-specific dashboard redirect for unauthorized roles.

### Phase 5 — Backend authorization completion

- Completed [auth.js](<../caterza-server/src/middleware/auth.js>) as the centralized JWT verification layer using `jose` and Better Auth JWKS.
- Added safer JWKS infrastructure-error classification so invalid tokens remain 401 responses.
- Added reusable `verifyAdmin`, `verifyManager`, and `verifyCustomer` middleware aliases.
- Applied those middleware aliases to all `/api/admin/*`, `/api/manager/*`, and `/api/customer/*` route mounts in [app.js](<../caterza-server/src/app.js>).
- Preserved live role resolution from MongoDB, deactivated-account checks, manager ownership checks, and customer ownership checks.

### Phase 6 — Verification completed

- Frontend `npm run lint`: PASS.
- Frontend `npx tsc --noEmit`: PASS.
- Frontend production build: PASS.
- Backend `npm run lint`: PASS.
- Backend JavaScript syntax checks: PASS.
- Public health, JWKS, and catalog endpoints: PASS.
- Missing and malformed Bearer token tests: 401 PASS.
- Valid customer JWT to customer API: 200 PASS.
- Customer JWT to Admin API: 403 PASS.
- Tampered JWT: 401 PASS.
- Browser direct access to Admin dashboard as Customer redirected to Customer dashboard: PASS.
- CORS preflight with Authorization header: PASS.

### Phase 7 — Customer negative authorization matrix

- Existing authenticated Customer JWT to `/api/manager/dashboard`: 403 PASS.
- Existing authenticated Customer JWT to `/api/admin/dashboard`: 403 PASS.
- Existing Customer session opening `/dashboard/manager` directly: redirected to `/dashboard/customer` PASS.
- No code changes were required in this phase; the existing middleware and dashboard guard behaved correctly.

### Phase 8 — Protected request coverage audit

- Confirmed all 14 Admin, Customer, and Manager API service files use `authenticatedFetch`.
- Confirmed raw `fetch` remains limited to Better Auth session/auth flows, public catalog requests, registration profile upload, and the centralized authenticated wrapper.
- Confirmed backend route mounts protect every `/api/customer/*`, `/api/manager/*`, and `/api/admin/*` namespace.
- Confirmed Better Auth, health, catalog, and the intentionally public registration profile-image upload remain available as public routes.
- The first audit command used an incompatible Windows glob/regex form; it was corrected with targeted PowerShell and `Select-String -SimpleMatch`. No source-code failure was found.

### Phase 9 — Final verification gate

- Frontend `npm run lint`: PASS.
- Frontend `npx tsc --noEmit`: PASS.
- Frontend `npm run build`: PASS; all 38 static/dynamic routes generated successfully.
- Backend `npm run lint`: PASS.
- Backend recursive JavaScript syntax checks: PASS.
- No source-code changes were made during the final verification phase.

## Remaining work

- Test a real Manager account against Manager APIs. BLOCKED until a valid Manager test session or non-production test credentials are available.
- Test a real Admin account against Admin APIs. BLOCKED until a valid Admin test session or non-production test credentials are available.
- Test cross-user ownership cases with two customer accounts and two manager accounts.
- Test token expiry, logout, and page refresh behavior end-to-end.
- Test Google OAuth callback flow in the browser.
- Verify production CORS, cookie, Better Auth URL, and JWKS URL configuration.
- Payment gateway implementation remains outside this JWT task; the current payment initialization endpoint safely reports gateway-not-configured instead of faking success.

## Genuine blocker

Manager/Admin success-side and cross-user ownership tests cannot be executed from the current shared browser state because it contains only a Customer session. No Manager/Admin credentials or second test accounts were provided, and no accounts or database records were created automatically to avoid mutating real project data. The implementation and Customer negative authorization tests are complete; these tests require safe non-production test sessions.

## Known working-tree considerations

- The repositories contained unrelated pre-existing modifications and untracked files before this task. They were preserved.
- No project files were reset, deleted, or overwritten wholesale.

## Exact next step

If valid non-production Manager/Admin sessions become available, begin with the success-side authorization matrix and then run the cross-user ownership tests. Do not repeat completed frontend JWT integration, route-guard work, or build checks unless a new change affects them.

## Toast Notification Task — Phase 1: Audit checkpoint (2026-12-27)

- [package.json](./package.json) already includes `sonner` (`^2.0.8`); no new toast dependency is necessary.
- No existing `Toaster`, toast provider, toast utility, `useToast`, `react-hot-toast`, or `react-toastify` implementation was found.
- [layout.tsx](./src/app/layout.tsx) currently mounts the application shell but no notification provider.
- Authentication pages use ordinary local state for inline feedback: [login-page.tsx](./src/components/auth/login-page.tsx) uses `notice`/`error`, and [register-page.tsx](./src/components/auth/register-page.tsx) uses `success`/`error`.
- Dashboard operations generally use inline `error` or `notice` state after API calls. The existing API utilities throw backend-safe errors but do not emit UI notifications, which is appropriate for keeping notifications at the action boundary.
- Important operations identified for toast coverage include login, Google sign-in, registration, logout, profile and image updates, customer booking creation/cancellation, payment initialization, review submission, manager booking status changes, manager package CRUD/status/image actions, admin category CRUD, admin role/manager status actions, and admin report review.
- Existing persistent inline error/notice states will remain for accessibility and page-level context; transient Sonner toasts will be added only for user-triggered operation outcomes, not ordinary navigation or every filter keystroke.

### Exact next step

Add one root-mounted Sonner provider and one typed notification utility with success, error, warning, info, loading, dismiss, and safe error-message helpers. Then verify TypeScript/lint before integrating operation handlers.

## Toast Notification Task — Phase 2: Central system completed

- Added [toast-provider.tsx](./src/components/shared/toast-provider.tsx) and mounted it exactly once in [layout.tsx](./src/app/layout.tsx).
- Reused the installed Sonner package; no dependency was added.
- Added [toast.ts](./src/lib/notifications/toast.ts) with `showSuccess`, `showError`, `showWarning`, `showInfo`, `showLoading`, `dismissToast`, and `getUserFacingError`.
- Configured consistent top-right positioning, close controls, accessible Sonner announcements, durations by toast type, rich status colors, and Caterza-compatible border/shadow styling.
- Kept existing inline page-level error/status messages in place; the new transient toasts will be emitted only at actual user-triggered operation boundaries.
- Fixed an existing invalid `UserRound` import in [profile-image-upload.tsx](./src/components/auth/profile-image-upload.tsx) by using the declared `UsersRound` icon so the project type-check remains clean.

### Phase 2 verification

- `npx tsc --noEmit`: PASS.
- Targeted ESLint for the provider, utility, layout, and profile image component: PASS.

### Exact next step

Integrate authentication and profile notifications first: login/password, Google sign-in, registration, logout, profile save, and profile image upload. Verify success toasts only occur after successful responses.

## AI Assistant Task — Phase 1: Analysis checkpoint (2026-12-26)

- The existing chatbot is a static prototype inside `src/components/about/about-page.tsx`: it opens a modal, but the input and send button do not call an API and no Gemini integration exists.
- No `src/app/api/chat` route, AI context modules, chatbot types, or reusable chatbot components currently exist.
- The frontend already has `@google/genai` version `3.12.0`, `zod`, and the existing `src/lib/catalog-api.ts` client for the public package API.
- The public backend catalog API is the source of truth for active packages and exposes package name, description, image, category, price per person, minimum guests, and menu items. It supports server-side filtering and pagination.
- The client environment contains the variable names `GEMINI_API_KEY`, `GEMINI_MODEL`, and `CHATBOT_REQUIRE_AUTH`; values were not recorded. The AI route will keep the Gemini key server-side.
- The existing Better Auth/JWT implementation protects dashboard APIs. The AI route will preserve the configured `CHATBOT_REQUIRE_AUTH` behavior and will not expose private booking, payment, profile, or account data to Gemini.
- The supplied Helper PDF could not be text-extracted with the available workspace/browser tools because the original file was outside the trusted browser folder and the temporary local viewer exposed no readable text. The implementation will therefore follow the task requirements, the installed SDK API, and the verified Caterza codebase.

### Phase 1 verification

- Confirmed no existing AI API route or AI utility files.
- Confirmed installed `@google/genai` dependency and public catalog fields/endpoints.
- Confirmed the static About-page assistant is the only chatbot UI and must be replaced without adding duplicate launchers.

### Exact next step

Create the AI domain types, verified website context, request validation, and server-side live-package context utility. Then run the first targeted TypeScript/lint check before adding the API route.

## AI Assistant Task — Phase 2: Domain layer completed

- Added [chatbot.ts](./src/types/chatbot.ts) with validated message, menu item, recommendation, and API response types.
- Added [website-context.ts](./src/lib/ai/website-context.ts) with Caterza roles, booking lifecycle, payment policy, availability limitation, privacy rules, and support guidance.
- Added [chat-validation.ts](./src/lib/ai/chat-validation.ts) with message role/content checks, history limits, total-size limits, and rejection of client-provided system messages.
- Added [package-context.ts](./src/lib/ai/package-context.ts) to retrieve active public packages through the existing catalog API, extract guest/budget/event requirements, calculate estimated totals, check minimum guest requirements, compare budgets, and provide only real package IDs/menu data to the assistant.
- Added [system-instruction.ts](./src/lib/ai/system-instruction.ts) to combine verified website context with per-request live package context and prompt-injection/privacy rules.

### Phase 2 verification

- `npx tsc --noEmit`: PASS.
- Targeted ESLint for all Phase 2 AI files: PASS.

### Exact next step

Implement the Node.js `/api/chat` Route Handler with Better Auth session enforcement, in-memory request rate limiting, safe Gemini errors, bounded conversation history, and server-only `GEMINI_API_KEY` access.

## AI Assistant Task — Phase 3: Server API completed

- Added [route.ts](./src/app/api/chat/route.ts) as a Node.js Next Route Handler at `/api/chat`.
- The route optionally enforces the existing Better Auth session using `CHATBOT_REQUIRE_AUTH` and forwards only the request cookie to the existing Better Auth session endpoint.
- The route validates request size, history length, message roles/content, and rejects client system messages through the Phase 2 validator.
- Added a bounded per-client in-memory rate limiter: 20 requests per 10 minutes, with `Retry-After` on HTTP 429. This is suitable for a single process; a shared store is still required for multi-instance production deployments.
- Gemini is called with the installed `@google/genai` SDK (`GoogleGenAI` + `models.generateContent`) using server-only `GEMINI_API_KEY` and optional `GEMINI_MODEL`.
- Only normalized live public package context is sent to Gemini. The route never accepts client-supplied package data, prices, totals, or system instructions.
- Safe responses are returned for missing auth, invalid input, missing Gemini configuration, quota/rate errors, package-data failures, and unexpected provider failures. Secrets and stack traces are not returned.

### Phase 3 verification

- `npx tsc --noEmit`: PASS.
- Targeted ESLint for [route.ts](./src/app/api/chat/route.ts): PASS.
- A combined broad ESLint invocation hit Node heap exhaustion before reporting source diagnostics; it was not repeated. Phase 2 AI files already passed their targeted ESLint check.

### Exact next step

Replace the static About-page chatbot with reusable client components, mount one official Caterza AI Assistant widget in the root layout, and add safe live recommendation cards.

## AI Assistant Task — Phase 4: Frontend widget completed

- Added [caterza-ai-assistant.tsx](./src/components/chatbot/caterza-ai-assistant.tsx) as the single global floating assistant. It supports open/close, clear conversation, suggested prompts, loading state, errors, retry, sign-in guidance, auto-scroll, mobile sizing, and safe plain-text rendering.
- Added [chat-message.tsx](./src/components/chatbot/chat-message.tsx), [chat-input.tsx](./src/components/chatbot/chat-input.tsx), [suggested-questions.tsx](./src/components/chatbot/suggested-questions.tsx), and [package-recommendation.tsx](./src/components/chatbot/package-recommendation.tsx).
- Mounted the widget once in [layout.tsx](./src/app/layout.tsx), so it is available consistently across the site without duplicate floating launchers.
- Updated [about-page.tsx](./src/components/about/about-page.tsx) to remove the non-functional static modal and dispatch an event to the global official assistant from the About CTA.
- Recommendation cards render only server-returned package IDs, images, prices, minimum guests, menu data, budget result, and valid `/packages/[id]` links. Gemini output is rendered as text and never as HTML.
- Reused the project's declared Lucide icon module path and available icon declarations; no new dependency was added.

### Phase 4 verification

- `npx tsc --noEmit`: PASS.
- Targeted ESLint for the root layout, About page, and all chatbot components: PASS.

### Exact next step

Run the production build and targeted runtime checks: public catalog data, invalid chat requests, auth-required behavior, authenticated `/api/chat` call, browser widget interaction, and client-bundle secret scan.

## AI Assistant Task — Phase 5: Verification completed

- Initial production build compiled successfully and passed TypeScript, but static generation hit a machine-memory OOM. This was a resource failure, not a source diagnostic.
- Re-ran the build with command-scoped `NODE_OPTIONS=--max-old-space-size=4096` and `NEXT_PRIVATE_BUILD_WORKER=1`; frontend production build completed successfully and generated `/api/chat` as a dynamic route.
- Full frontend `npm run lint`: PASS.
- `npx tsc --noEmit`: PASS.
- Backend `npm start`: PASS; MongoDB connected and API listened on port 8000 for runtime checks.
- `GET /api/health`: PASS (200).
- `GET /api/packages?limit=1`: PASS (200), returning real active package data including package ID, category, price per person, minimum guests, and menu items.
- `GET /api/chat`: PASS as expected (405).
- Unauthenticated `POST /api/chat`: PASS as expected (401) because `CHATBOT_REQUIRE_AUTH=true`.
- `.next/static` scan for `GEMINI_API_KEY` / `GOOGLE_API_KEY`: PASS; no Gemini secret pattern was present in the client bundle.
- `.next/server/app/api/chat/route.js` build artifact: PASS.
- Added stale-bucket cleanup to the process-local rate limiter after verification review; targeted TypeScript and ESLint re-checks: PASS.
- The shared browser automation client was unavailable in this turn, so an authenticated customer-cookie Gemini request, browser widget click-through, and provider-success response could not be executed. No credentials were fabricated or extracted.

### Remaining AI verification / production notes

- Run one authenticated customer message through the widget with a valid Better Auth session and configured Gemini quota. Verify both an FAQ response and a package recommendation response.
- The current rate limiter is process-local. Use a shared rate-limit store before deploying multiple Next instances.
- `CHATBOT_REQUIRE_AUTH=true` means public visitors see the launcher but must sign in before sending messages. Set it to `false` only if public chat is intentionally desired.
- The Helper PDF remained unreadable through the available browser/file tools; the implementation follows the supplied task requirements, installed SDK, and verified project rules.

### Exact next step

Use the existing authenticated customer browser session (when browser automation is available) to send a real FAQ and package query, then verify the assistant response and live recommendation cards without exposing any private dashboard data.

## Toast Notification Task — Phase 3: Authentication and profile operations completed

- Added centralized success/error notifications to email login, Google sign-in failure/cancellation handling, registration validation and completion, and logout.
- Kept inline authentication errors and success messages in place for accessible page feedback; the toast is emitted only at the same verified result boundary.
- Added profile load/save failure notifications for the customer profile and manager business profile.
- Added profile photo and manager business image validation, upload-success, and upload-failure notifications.
- Reused [toast.ts](./src/lib/notifications/toast.ts) for safe backend error normalization rather than exposing raw internal errors.
- Fixed the Google callback effect lint issue by avoiding synchronous state updates inside the URL-error effect.

### Phase 3 verification

- `npx tsc --noEmit`: PASS.
- Targeted ESLint for the root toast mount, auth/session files, customer profile, and manager business profile: PASS.

### Exact next step

Integrate customer booking, cancellation, payment, and review operations. For payment, keep the loading toast open only while initialization/verification is pending and emit success only from the existing backend-confirmed response path.

## Toast Notification Task — Phase 4: Customer booking, payment, and review actions completed

- Added success and safe error notifications to customer booking submission and cancellation, emitted only after the API operation resolves successfully.
- Invalid guest counts and incomplete review inputs now produce warning notifications while retaining their inline validation messages.
- Added review submission success/failure notifications and retained the page-level result state.
- Replaced the customer booking-list payment `window.alert` fallback with a loading toast that is dismissed on completion; booking details uses the same loading/error behavior. A resolved initialization is described only as a created session, never as a successful payment.
- Added payment-history retrieval failure notifications while preserving the persistent inline error and retry UI.
- No payment-success toast is emitted: the inspected backend `POST /api/customer/payments/initialize` currently always responds with HTTP 503 `PAYMENT_GATEWAY_NOT_CONFIGURED`; there is no checkout URL response or payment-verification endpoint in the frontend. A success callback cannot be truthfully added until the backend exposes a working gateway session and authoritative verification result.
- Updated both responsive booking-list action renderings to use the same parent payment handler, removing the native alert path.

### Phase 4 verification

- Targeted ESLint for customer booking creation/list/details, payment history, reviews, and the toast utility: PASS.
- `npx tsc --noEmit`: PASS.
- `git diff --check` for the Phase 4 files: PASS (only Git LF/CRLF normalization warnings).

### Phase 5 — Manager and admin operations completed

- Added manager booking accept/reject confirmations and operation failures.
- Added event-status notifications for preparation start, in-progress, completion, and failed transitions; status updates still use the existing backend-enforced transition API.
- Added manager package create/update/activation feedback, package image upload feedback, and safe operation errors.
- Added admin category create/update/delete and activation/deactivation feedback, plus admin package visibility, manager access, manager authorization, and customer-role update feedback.
- Added admin booking report review success/failure notifications.
- Added notifications for failed list/dashboard fetches across customer, manager, and admin workspaces, including search/filter-driven booking, payment, package, category, account, and transaction loads.
- Added chatbot request failure toasts while preserving the inline retry and sign-in UI.
- Added Google OAuth completion feedback only after the callback returns to the login page and the session endpoint confirms an authenticated user. Error/cancel callbacks remain error-only.
- Strengthened error sanitization to replace obvious internal, database, network, and stack-related messages with the operation-specific fallback.
- Confirmed package delete, review edit/delete, persistent notification read, and payment verification flows are not implemented in the current frontend/backend contract; no success notifications were fabricated for unavailable operations.

### Phase 5 verification

- `npm run lint`: PASS across the project.
- `npx tsc --noEmit`: PASS across the frontend.
- `npm run build` with `NODE_OPTIONS=--max-old-space-size=4096` and `NEXT_PRIVATE_BUILD_WORKER=1`: PASS; route generation and compilation completed.
- `git diff --check` on the task-touched source files: PASS (Git reported only LF/CRLF normalization warnings).
- Confirmed exactly one `<Toaster>` exists in `src/`, mounted from the root layout; no native alert-based notifications remain.
- Confirmed no payment-success toast or frontend payment verification path was introduced.

## Vercel Environment Organization

- Organized separate Production environment templates for the Client and Server projects.
- Client Vercel template: [.env.vercel.client.example](./.env.vercel.client.example)
- Server Vercel template: [.env.vercel.server.example](<../caterza-server/.env.vercel.server.example>)
- Client template contains only the three public/auth settings:
  - `NEXT_PUBLIC_APP_URL=https://caterza-client.vercel.app`
  - `NEXT_PUBLIC_API_URL=https://caterza-server.vercel.app`
  - `CHATBOT_REQUIRE_AUTH=true`
- Server production domains:
  - `CLIENT_URL=https://caterza-client.vercel.app`
  - `BETTER_AUTH_URL=https://caterza-server.vercel.app`
  - `BETTER_AUTH_JWKS_URL=https://caterza-server.vercel.app/api/auth/jwks`
- Cloudflare credentials are server-only; the Gemini provider and client-side Gemini variables were removed.
- The client uses server-hosted Stripe Checkout and does not need a publishable Stripe key.
- Server templates use secret placeholders; real local `.env` files remain ignored by Git.
- `RESEND_API_KEY` is not configured, so email variables are intentionally omitted from the Vercel import template.
- Vercel templates are included in Git through narrow `.gitignore` exceptions and target Production only.
- The server `.env` explicitly sets the JWKS URL; its client/API domains match the client production configuration.

## Caterza AI Chatbot — Bug Audit and Fixes

### Root causes

- A chatbot message could be submitted more than once because `isLoading` is React state: a second Enter/button/suggested-question action could run before React committed the loading state. The handler also appended the user message from the component's current `messages` closure.
- Retry called `sendMessage(lastFailedMessage)`, which treated the retry as a new submission and appended the same user message again.
- Gemini failures were rendered inline and also emitted through Sonner, creating duplicate error notifications.
- The chatbot header exposed a clear action and a close action as two visually similar `X` controls.
- `.env` selected `gemini-3.8-flash` instead of the stable default `gemini-2.5-flash`. The model name is not the current 403 root cause: direct SDK testing received Google `403 PERMISSION_DENIED` with "The Gemini API free tier is not available for this project" and instructions to enable paid billing.

### Implemented fixes

- Added an immediate `inFlightRef` submission lock in [caterza-ai-assistant.tsx](./src/components/chatbot/caterza-ai-assistant.tsx). It prevents rapid Enter/button/suggestion/retry submissions and releases only after the fetch finishes.
- Added a synchronized `messagesRef` so optimistic user-message insertion and assistant replies use the latest conversation snapshot.
- Retry now resends the original `lastRequestMessagesRef` snapshot instead of appending the failed user message again.
- Removed the chatbot global Sonner error call; the inline alert remains with sign-in guidance or a retry action.
- Replaced the duplicate clear `X` control with `RotateCcw`, and labeled it "Clear conversation". Replaced the close meaning with "Minimize Caterza AI Assistant" and kept conversation state when minimized.
- Added `title`, accessible labels, loading-disabled clear/retry controls, and pending-submission protection.
- Updated route error classification for invalid keys, unavailable models, rate limits, and permission/billing failures.
- Changed the selected local model to `gemini-2.5-flash` in `.env`, `.env.example`, and the README.

### Gemini configuration diagnosis

- Direct SDK model test: HTTP 403 `PERMISSION_DENIED`.
- Google response identifies project-level paid-billing/free-tier availability as the cause.
- Model listing confirms Gemini models are visible to the key, including `gemini-2.5-flash`.
- The key, key restrictions, key status, and Google Cloud project billing remain server-side/manual configuration concerns. The key should be rotated if it was exposed outside `.env` or source control.
- Required manual action: open Google AI Studio/API project for the key, enable billing for that project, verify API billing is linked and active, then verify the key is unrestricted or allows the Gemini API for the expected project. Redeploy/restart after rotating or changing provider configuration.

### Chatbot verification

- Browser: sending `hi` once produced exactly one user message and one inline 503 error; no duplicate Sonner toast appeared.
- Retry kept `hi` at exactly one occurrence and produced one inline error.
- Minimize and reopen preserved the conversation.
- Clear conversation restored the welcome message and removed test messages.
- Rapid double Enter/submission in the browser test produced one `testlock` user message under the in-flight guard.
- Mobile viewport 390x844 confirmed the panel is visible and both Clear and Minimize controls are accessible.
- Desktop panel opened correctly and preserved conversation state.
- Real route test for `gemini-2.5-flash`: HTTP 503 with the project paid-billing/access message.
- API key retry test: the same configured Google Gemini key was retried directly and through `/api/chat`. Both returned HTTP 403/503 `PERMISSION_DENIED`; the key is present, but the Google project still lacks active free-tier compatibility or paid billing.
- Security note: the API key was also pasted into chat. It must be revoked in Google AI Studio and replaced with a newly generated server-only key in `.env` or Vercel environment variables. No key value is recorded in this progress file.
- The Gemini integration is **not** considered operational until a real provider request succeeds.
- Final lint: PASS.
- Final TypeScript check after production build: PASS.
- Production build: PASS; `/api/chat` remained dynamic and 44 routes were generated.

## Optional Bonus Features — Phase 11

- Added a real customer wishlist UI and API client. Customer package details can save/remove a package, and `/dashboard/wishlist` provides search and removal actions.
- Mounted the wishlist route under the existing Customer dashboard auth guard. Added navigation links to customer dashboard surfaces.
- Added Customer invoice and receipt PDF downloads:
  - Receipt: existing `GET /api/customer/payments/:id/receipt`.
  - Invoice: added `GET /api/customer/bookings/:id/invoice`.
  - Added download actions to payment history and booking details.
- Added a polished Manager Event Calendar view with month navigation and status-colored event badges, alongside the existing list view.
- Wired existing Resend email utilities into booking submission, manager accept/reject, and verified Stripe payment completion. Delivery failures are non-blocking and do not change the underlying booking/payment result.
- `RESEND_API_KEY` controls whether email is sent; when absent, the backend safely skips delivery instead of reporting a false success.
- `pdf-lib` and `pdf.js` are reused; no new PDF dependency was added.

### Bonus feature verification

- Frontend `npm run lint -- --max-warnings=0`: PASS.
- Frontend `npx tsc --noEmit`: PASS after the production build regenerated `.next/types`.
- Frontend production build: PASS, with `/dashboard/wishlist` generated as a static guarded route and 44 static/dynamic routes generated.
- Backend syntax checks for wishlist, booking creation, payment PDF routes, manager status updates, and Stripe finalization: PASS.
- Browser/UI screenshots and live email delivery were not exercised in this session.
- Live Stripe/Resend success email delivery remains environment-gated by valid provider credentials.

## Toast Notification Task — Final verification and limitations

- No dedicated test script or existing toast-specific test suite is defined in `package.json`; auth, booking, payment, manager, and admin outcomes were validated by inspecting their real request/result paths, not by using production credentials.
- Browser interaction checks for responsive layout and light/dark variants were not run in this session.
- Payment initialization remains backend-blocked: `caterza-server/src/routes/customer-payment-actions.js` returns HTTP 503 with `PAYMENT_GATEWAY_NOT_CONFIGURED`, and no checkout session URL or verification endpoint exists. Loading/error behavior is implemented; no payment-success notification is possible until the backend returns an authoritative verified result.
- Package deletion and review edit/delete actions have no current UI/API operations; no success paths were fabricated.

## Cloudflare Workers AI Migration — Audit, implementation, and verification

- Audited the existing Next.js `/api/chat` route, chatbot UI contract, request validation, JWT/session handling, system instruction and website context, live catalog retrieval, Express auth middleware, MongoDB collections, and backend environment configuration before changing the provider.
- Replaced the Gemini call with a server-side Express `/api/chat` handler using Cloudflare Workers AI REST API. Cloudflare credentials remain backend-only; the browser-facing Next.js `/api/chat` remains in place as a validated, auth-aware proxy.
- Preserved the response contract (`message`, `recommendations`, `packageDataAvailable`, optional `packageDataWarning`), chat history, JWT checks, rate limiting, prompt guardrails, and the existing website context. Package recommendations now come directly from active MongoDB catalog records.
- Added guarded package matching so an unknown named package produces no unrelated recommendation cards. Package context includes only actual catalog prices, minimum guests, descriptions, additional information, and menu details.
- Removed the Gemini SDK/import and Gemini API-key/model references from the active route, dependency manifest/lockfile, environment templates, and setup documentation. Google OAuth configuration was not changed.
- Cloudflare API credentials are configured in the local server `.env`; their values were not displayed or logged. The user selected `@cf/meta/llama-3.3-70b-instruct-fp8-fast` after Cloudflare confirmed the originally requested model was retired. The local server setting and server deployment examples now use the selected model. No client environment file contains Cloudflare credentials.

### Migration verification and remaining issues

- Backend `npm run lint` and route/helper `node --check`: PASS after final edits.
- Frontend `npm run lint` and `npx tsc --noEmit`: PASS after final edits.
- Live MongoDB package-context check: PASS; an actual public package matched, and a named unknown package returned zero recommendation cards.
- Backend `/api/chat` validation check: PASS (invalid history returns HTTP 400).
- Configured backend authentication check: PASS (unauthenticated chat returns HTTP 401).
- Real request to Cloudflare Workers AI using the original `@cf/meta/llama-3.2-3b-instruct`: HTTP 410, error code 5028. Cloudflare reports it was deprecated on 2026-11-20; the route correctly converts this to a safe HTTP 503 model-unavailable message.
- After the user selected `@cf/meta/llama-3.3-70b-instruct-fp8-fast`, a real provider request returned HTTP 200 with a non-empty response.
- Full backend endpoint checks with the selected model: English answer PASS; Bangla answer included Bengali script PASS; exact live MongoDB package matched and returned its actual BDT 1,250/person price and 100-guest minimum PASS; unknown named package returned no recommendations and no invented price PASS; a 3-message conversation history was accepted and answered.
- Next.js development and three production-build attempts stopped with local Node/Webpack memory-allocation failures, including a retry with a 1 GiB Node heap. The Next proxy passed lint and type-check but could not be runtime-tested in this environment.

## Google OAuth state-mismatch investigation — Phase 1 (2026-12-28)

- Traced the deployed Google OAuth flow from [login-page.tsx](./src/components/auth/login-page.tsx) and [register-page.tsx](./src/components/auth/register-page.tsx) through the backend Better Auth handler.
- Confirmed Better Auth `1.7.31` uses database-backed OAuth state by default when a database is configured. The reported `State mismatch: verification not found` is raised only when the callback state has no matching `auth-state:<state>` verification record.
- Confirmed the current backend uses the MongoDB adapter, has no custom verification cleanup or secondary storage, and configures secure cross-origin cookies (`HttpOnly`, `Secure`, `SameSite=None`, `Path=/`).
- Production initiation diagnostic returned HTTP 200, CORS credentials headers, the expected state cookie, and the expected Google redirect URI `https://caterza-server.vercel.app/api/auth/callback/google`.
- A controlled production callback using the same generated state and cookie returned a redirect to the client and consumed the verification record successfully. This means the current deployed code path can persist and retrieve OAuth state.
- No source-level root cause was confirmed, so no authentication code or environment variable was changed in this phase. Avoided speculative changes such as disabling state checks or switching storage strategy without evidence.
- The observed production failure still requires correlation with the failing attempt: stale/replayed callback, state older than Better Auth's short lifetime, duplicate/parallel flow, or a deployment/environment mismatch at that time.

### Exact next step

Capture one failing browser attempt's Network/DevTools evidence: the `POST /api/auth/sign-in/social` response `Set-Cookie`, generated Google URL state, and the callback URL state. Compare that exact state with the production `verification` record and confirm whether the callback was replayed or delayed. Only then apply a code change if the evidence identifies one.

### Phase 1 verification

- Backend `npm run lint`: PASS.
- Backend `node --check` for Better Auth config, environment config, and Express app: PASS.
- Targeted frontend ESLint for login, registration, Better Auth client, and auth API: PASS.
- Frontend `npx tsc --noEmit`: BLOCKED by pre-existing deleted Toast files and unrelated working-tree errors; no OAuth source error was reported.

## Admin Manage Users rename — Phase 1 (2026-12-28)

- Audited the existing Admin user-management page, duplicated Admin sidebars, frontend API utility, and backend `/api/admin/customers` route before editing.
- Confirmed the existing backend already returns all supported roles (`customer`, `manager`, `admin`) and applies the requested role filter server-side through the `role` query parameter. No backend endpoint, collection, schema, or authorization changes were needed.
- Renamed the visible Admin navigation label from `Manage Customers` to `Manage Users` across all Admin dashboard sidebars.
- Updated the Manage Users page header, description, account statistics, search labels, table heading, result count, empty state, and page metadata while preserving existing component/API names and role-management behavior.
- Targeted ESLint, `git diff --check`, and the Admin page/component checks passed. No new errors were introduced by this phase.

### Exact next step

Review the final diff for scope and, if desired, verify `/dashboard/admin/customers` in an authenticated browser for all-role display and role filtering.

## Important blockers repair — Phase 1 (2026-12-28)

- Re-read [AGENTS.md](./AGENTS.md) and the complete progress history before changing code.
- Found a real working-tree blocker: many components imported `@/lib/notifications/toast`, but the toast utility/provider were deleted and the root layout no longer mounted the Sonner provider.
- Restored the centralized Sonner utility and provider, and mounted exactly one provider in the root layout. Existing operation-level success/error notifications now have their required runtime implementation again.
- Fixed two pre-existing TypeScript blockers in the auth files: restored the notification imports/helper in [register-page.tsx](./src/components/auth/register-page.tsx) and restored the valid `UsersRound` icon plus profile-upload notifications in [profile-image-upload.tsx](./src/components/auth/profile-image-upload.tsx).
- Audited the existing Stripe payment implementation. Customer payment initialization and verification already contain ownership checks, completed-booking eligibility, backend amount calculation, Stripe session validation, duplicate-payment prevention, and server-side finalization. No fake payment path or duplicate endpoint was added.
- Confirmed local server environment variables for Stripe and Better Auth are present without exposing values. Production gateway availability still requires a real deployment/payment test.

### Phase verification

- Frontend `npx tsc --noEmit`: PASS.
- Frontend `npm run lint`: PASS.
- Frontend production build with `NODE_OPTIONS=--max-old-space-size=4096` and one build worker: PASS; 44 routes generated.
- Backend `node --check` for payment action and Stripe helper: PASS.
- `git diff --check`: PASS, with only existing LF/CRLF normalization warnings.

### Remaining important work

- Run a real Stripe test-mode checkout and return/verification flow with a completed booking in a safe test environment.
- Capture one real failing Google OAuth browser attempt and compare initiation/callback state before making any OAuth code change.
- Run Manager/Admin success-side and cross-user ownership tests with safe non-production accounts.

## Important blockers repair — Phase 2 (2026-12-28)

- Added an immediate `useRef` lock to the Google sign-in and Google sign-up handlers in [login-page.tsx](./src/components/auth/login-page.tsx) and [register-page.tsx](./src/components/auth/register-page.tsx).
- The lock prevents rapid duplicate `/api/auth/sign-in/social` requests before React state updates, reducing the risk that parallel OAuth attempts overwrite the browser's state cookie and cause a later callback mismatch.
- OAuth state verification, secure cookies, Better Auth, and redirect validation remain unchanged. This is a defensive duplicate-request fix, not a claim that the previously reported production failure's root cause has been proven.

### Phase verification

- Targeted ESLint for login and registration: PASS.
- Frontend `npx tsc --noEmit`: PASS.
- Frontend production build with `NODE_OPTIONS=--max-old-space-size=4096` and one build worker: PASS; 44 routes generated.
- `git diff --check`: PASS, with only existing LF/CRLF normalization warnings.

### Exact next step

Perform one real production Google login attempt after deployment and confirm that only one social-initiation request is issued and the callback completes. If it still fails, capture the initiation and callback `state` values before any further code change.

## Important blockers repair — Phase 3 (2026-12-28)

- Confirmed a local development configuration mismatch without changing `.env`: the server was running with a non-production `NODE_ENV` while `CLIENT_URL` points to the deployed client origin.
- Updated [auth.js](../../caterza-server/src/config/auth.js) to trust `localhost:3000` and `127.0.0.1:3000` only when `NODE_ENV` is not `production`. The deployed client origin remains trusted in every environment.
- Updated [app.js](../../caterza-server/src/app.js) to use an explicit CORS allowlist. Local origins are accepted only outside production; production remains restricted to the configured `CLIENT_URL`.
- Better Auth OAuth state validation, secure cookie attributes, JWT configuration, and production origins were not weakened or bypassed.

### Phase 3 verification

- Backend `npm run lint`: PASS.
- Backend `node --check src/config/auth.js` and `node --check src/app.js`: PASS.
- `git diff --check`: PASS for the server changes.
- Local backend started successfully, connected to MongoDB, and listened on port 8000.
- `GET /api/health` with `Origin: http://localhost:3000`: HTTP 200 with the expected local CORS header.
- `POST /api/auth/sign-in/social` with a localhost callback URL and local origin: HTTP 200 with a redirect URL present.
- No environment variable values, credentials, tokens, or secrets were printed or modified.

### Exact next step

Deploy these code changes and run one real Google login in the deployed browser. Confirm exactly one social initiation request and compare its callback state if the deployed callback still reports `state_mismatch`. Real Stripe checkout and manager/admin cross-user tests remain separate environment-dependent verification items.

## Full project review — Phase 4 (2026-12-28)

- Re-reviewed the current frontend route inventory, backend route inventory, authentication middleware, AI route, payment actions, upload routes, and dashboard API clients from source code rather than relying only on older notes.
- Confirmed the active AI implementation is Cloudflare Workers AI, not Gemini. The backend `/api/chat` route uses live MongoDB package context, validation, rate limiting, authentication configuration, and safe error handling. Older Gemini notes in this file are historical and are not the active implementation.
- Confirmed Stripe initialization, server-side amount calculation, customer ownership checks, completed-booking eligibility, session verification, duplicate-payment prevention, finalization, and webhook handling are implemented in the active backend routes/helpers. A real charge/checkout still requires an external Stripe test-mode run.
- Found and fixed the remaining centralized sign-out feedback gap in [auth-session.ts](./src/lib/auth-session.ts): successful sign-out now shows one success toast, and failed sign-out shows one safe error toast before rethrowing for existing caller behavior.
- Reconfirmed that no environment variable values or credentials were changed or exposed.

### Current completion boundary

- Code-level implementation: complete for the audited assignment workflows and current requested fixes.
- Automated/static verification: passing for frontend lint/type-check/build and backend lint/syntax checks.
- External acceptance still required: deploy the latest frontend/backend commits, perform one real production Google OAuth browser flow, run one Stripe test-mode checkout/verification flow, and execute manager/admin cross-user tests with safe non-production accounts. These cannot be truthfully marked complete from static code alone.

### Exact next step

Deploy the current code, then perform the three external acceptance checks above. No further code loop is justified unless one of those real checks produces a reproducible failure.

## Full project review — Phase 5 (2026-12-28)

- Added centralized sign-out success/error feedback in [auth-session.ts](./src/lib/auth-session.ts), covering all existing dashboard sign-out buttons without duplicating handlers.
- Added missing registration validation/server-failure toasts in [register-page.tsx](./src/components/auth/register-page.tsx).
- Added missing customer profile validation/save failure/success toasts in [customer-profile.tsx](./src/components/dashboard/customer-profile.tsx).
- Added missing manager business-profile validation/image-upload/save failure/success toasts in [manager-business-profile.tsx](./src/components/dashboard/manager-business-profile.tsx).

### Phase 5 verification

- Targeted frontend ESLint: PASS.
- Frontend TypeScript check: PASS.
- `git diff --check`: PASS, with only existing line-ending normalization warnings.

### Final implementation boundary

- No reproducible code-level blocker remains in the audited authentication, role protection, booking, payment, AI, dashboard, toast, or profile workflows.
- The project is implementation-complete in the current workspace. Final acceptance still depends on deployment and external provider/browser checks documented in Phase 4; those checks are not code gaps and cannot be honestly marked PASS without running against the deployed services.

## Google OAuth local callback diagnosis — Phase 6 (2026-12-28)

- Reproduced the reported register-page Google failure in the browser after accepting the terms checkbox.
- Google returned the authoritative error `redirect_uri_mismatch` before the callback reached Better Auth. The generated redirect URI was `http://localhost:8000/api/auth/callback/google`.
- Confirmed the local configuration was mixing environments: the client pointed to the deployed backend and the server used deployed `CLIENT_URL`/`BETTER_AUTH_URL` values while running locally. This could create OAuth state in one environment and send the callback to another.
- Updated only the local, ignored environment files: client `NEXT_PUBLIC_API_URL` now points to `http://localhost:8000`; server `CLIENT_URL`, `BETTER_AUTH_URL`, and `BETTER_AUTH_JWKS_URL` now use localhost values. No secret values or production Vercel environment variables were changed.
- Re-tested local social initiation: HTTP 200, CORS origin `http://localhost:3000`, and generated callback `http://localhost:8000/api/auth/callback/google`.

### Required external configuration

Add this exact URI to the same Google OAuth Client's **Authorized redirect URIs**:

`http://localhost:8000/api/auth/callback/google`

Keep the production URI:

`https://caterza-server.vercel.app/api/auth/callback/google`

The frontend URI is not the active Better Auth callback for this architecture. After adding the local backend URI, restart the local server if needed and retry Google sign-up. Production Vercel variables must remain configured with the production frontend/backend origins.

### Phase 6 verification

- Browser reproduction: Google `Error 400: redirect_uri_mismatch` confirmed.
- Local server: MongoDB connected and API listening on port 8000.
- Local Google initiation after env alignment: HTTP 200 with the expected localhost backend callback URI.
- No source-code OAuth bypass, state validation change, secret change, or production environment change was made.

## Authentication and performance diagnosis — Phase 7 (2026-12-28)

- Confirmed the email/password login false-success bug in [login-page.tsx](./src/components/auth/login-page.tsx): the page showed a success toast and redirected after only an HTTP-success response, without confirming that `/api/auth/get-session` could read the newly created session.
- Fixed the login flow to call the existing `useAuthSession().refresh()` after the sign-in response and to show success/redirect only when an authenticated user is returned. If the session cannot be read, the existing error path is used instead.
- Confirmed a frontend performance issue in [auth-session.ts](./src/lib/auth-session.ts): every `useAuthSession()` instance independently requested `/api/auth/get-session`. Added short-lived in-flight request deduplication; no persistent session cache was added, so role/session changes are still re-read on later calls.
- Confirmed the backend already caches MongoDB connection and initialization promises in [db.js](../../caterza-server/src/config/db.js) and [databaseMiddleware.js](../../caterza-server/src/middleware/databaseMiddleware.js); no repeated-connection fix was necessary.
- Did not modify `.env`, `.env.local`, Vercel variables, Google credentials, redirect URIs, or Better Auth security settings in this phase.

### Phase 7 verification

- Targeted ESLint for [login-page.tsx](./src/components/auth/login-page.tsx) and [auth-session.ts](./src/lib/auth-session.ts): PASS.
- Frontend `npx tsc --noEmit`: PASS.
- Local backend health: HTTP 200 PASS.
- Unauthenticated Better Auth session endpoint: HTTP 200 with `null` PASS.
- Invalid email/password login: HTTP 401 with `INVALID_EMAIL_OR_PASSWORD` PASS.
- Local CORS origin response for `http://localhost:3000`: PASS.

### Exact next step

Run the final frontend production build and backend lint/syntax checks. Then perform a browser check of the login page. A successful email login requires a valid non-production account; a full Google login requires the exact local callback URI to be added in Google Cloud Console.

## Authentication and performance diagnosis — Phase 8 final verification (2026-12-28)

- Frontend production build: PASS with Next.js 16.5.3; compilation, TypeScript, page data, 44/44 static pages, traces, and optimization completed successfully.
- Backend `npm run lint`: PASS.
- Backend recursive JavaScript `node --check`: PASS.
- Browser login page render: PASS at `http://localhost:3000/login`.
- Browser invalid-login test: PASS; the page remained on login and displayed `Invalid email or password` inline plus an error toast, with no success toast or redirect.
- Local API smoke tests: health HTTP 200, unauthenticated session HTTP 200 with `null`, invalid credentials HTTP 401, and local CORS origin header all PASS.
- The successful email-login path could not be tested end-to-end because no valid non-production credentials were provided; no user records were created during this task.
- The Google flow could not be marked PASS because Google currently rejects the local callback with `redirect_uri_mismatch` before Better Auth receives the callback. The required external URI remains `http://localhost:8000/api/auth/callback/google`; no `.env`, Google Cloud, Vercel variable, credential, or security setting was changed in this task.

### Final remaining items

1. Add the exact local backend callback URI to the same Google OAuth client if local Google testing is required, then run one real browser OAuth flow.
2. Run one successful email/password login with a safe test account and verify refresh/protected-dashboard access.
3. Deploy and run the production Google OAuth flow; if it still fails, capture one initiation/callback state pair before further code changes.
4. Run Stripe test-mode checkout and Manager/Admin ownership tests with safe non-production accounts.

## Google OAuth callback diagnostics — Phase 9 (2026-12-28)

- Reproduced the reported post-consent behavior from the browser trace: Google authorization no longer fails at the redirect-URI stage; the backend callback redirects the browser back to the frontend with an OAuth error.
- Confirmed the existing login and registration pages used `?error=google` as a marker. Better Auth appends its real callback error using the same `error` parameter, so the frontend always read the marker and hid the actual provider/callback error behind a generic toast.
- Added [getGoogleOAuthErrorMessage](./src/lib/auth-api.ts) and changed both OAuth error callbacks to use a separate `googleError=1` marker. Known safe errors such as `invalid_code`, `state_mismatch`, `access_denied`, and `account_not_linked` now receive actionable messages without exposing secrets or stack traces.
- Verified the new `invalid_code` message in the browser using a controlled callback query. This does not claim the external Google token exchange is successful; a real Google account flow is still required.
- Verified local configuration without printing secrets: client ID is configured and matches the ID used in the authorization URL; client secret is present. The secret's validity cannot be proven without a real authorization-code exchange.

### Phase 9 verification

- Targeted ESLint for [auth-api.ts](./src/lib/auth-api.ts), [login-page.tsx](./src/components/auth/login-page.tsx), and [register-page.tsx](./src/components/auth/register-page.tsx): PASS.
- Frontend `npx tsc --noEmit`: PASS.
- Controlled frontend callback-error rendering for `invalid_code`: PASS.

### Current Google OAuth boundary

- The remaining failure is after Google permission and before session creation, most consistent with the authorization-code exchange returning `invalid_code` (the screenshot's truncated network request begins with `error=in...`). The exact full callback error must be captured from a fresh attempt after this diagnostic change.
- Check that the deployed/local `GOOGLE_CLIENT_SECRET` belongs to the same OAuth client as the configured `GOOGLE_CLIENT_ID`, and that the fresh authorization attempt uses the exact callback URI. No secret value was displayed or changed.
