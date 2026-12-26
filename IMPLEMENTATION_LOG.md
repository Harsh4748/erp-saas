# Implementation Log

This log tracks the production-readiness changes added by Codex.

## 2026-05-15 - Routing, Tenant Context, Billing Safety

### Frontend routing
- Added public landing route at `/`.
- Added protected routes for `/analytics`, `/audit`, `/plans`, `/billing`, and `/superadmin`.
- Updated protected-route fallback to send logged-out users to `/login`.

Use:
- Sidebar links now open real pages instead of falling into the 404 page.
- The marketing landing page is visible to visitors before login.

### Authentication tenant context
- Login and Google login now include `tenantId` in both the JWT payload and returned user object.
- Auth middleware now derives `req.tenantId` from the database user first, then falls back to the token.

Use:
- Tenant-aware APIs keep working after normal login, not only immediately after registration.
- Socket notifications, billing, task/category filtering, and plan updates can reliably identify the tenant.

### Task and category tenant isolation
- Added `tenantId` to tasks and categories.
- Scoped task/category create, read, update, delete, hide, and analytics queries by tenant.
- Category names are now unique per tenant instead of globally unique.

Use:
- One company's tasks/categories no longer leak into another company's workspace.
- Different tenants can use the same category name.

Note:
- Existing MongoDB global unique indexes on `categories.name` may need to be dropped manually if they already exist in the database.

### Subscription and payment readiness
- Added `features`, `razorpayPlanId`, and `isActive` to plans.
- Added `razorpayCustomerId` to tenants.
- Seeded plans now include features and Razorpay plan IDs from env vars.
- New admin tenants now store `billingEmail`.
- `/api/razorpay/create-subscription` now uses the full subscription controller, so tenant subscription state is saved.
- Subscription creation now accepts either `planId` or `planName`.
- Subscription creation returns the Razorpay key for checkout.
- Plans page now sends the selected plan object and uses the returned `subscriptionId`.

Use:
- Recurring Razorpay subscription checkout can update tenant state instead of only creating an external subscription object.
- Plan cards can show richer plan data.
- Billing emails have a default recipient.

### Webhook hardening
- Added raw-body webhook handling for `/api/webhook` and `/api/subscriptions/webhook` before the JSON parser.
- Added optional Razorpay webhook signature verification using `RAZORPAY_WEBHOOK_SECRET`.
- Moved subscription webhook outside authenticated subscription routes.
- Payment-failed webhook now avoids duplicate failure emails.
- Subscription payment failure now suspends the tenant.

Use:
- Razorpay can call webhook URLs without user JWT auth.
- Webhook signature verification can be enabled in production.
- Failed recurring payments suspend the tenant automatically.

### Billing invoice access
- Fixed invoice tenant ownership comparison so ObjectId/string mismatch does not block valid invoices.

Use:
- Tenants can download their own invoices without false access-denied errors.

### Developer experience
- Server startup now prints a clear message when port `5000` is already in use.
- App smoke test now checks the current landing page instead of the removed React starter text.

Use:
- Easier local debugging.
- Frontend tests match the current app behavior.

## 2026-05-15 - Quality, Tests, and Setup Docs

### Frontend cleanup
- Removed unused imports from admin, user dashboard, and user management pages.
- Fixed the admin dashboard effect dependency warning by memoizing `fetchData`.
- Aligned User Management role options with the backend `User` model enum (`admin`, `user`).

Use:
- Cleaner frontend builds.
- Creating/updating users from the UI no longer sends unsupported roles like `employee` or `viewer`.

### Server smoke tests
- Added `node --test` as the server test script.
- Added schema smoke tests for tenant-scoped models, billing fields, category indexes, and user role enum.

Use:
- Backend tests now run instead of failing with the placeholder script.
- Future schema regressions are easier to catch.

### Environment example
- Added `server/.env.example` with required MongoDB, JWT, Razorpay, webhook, and SMTP variables.

Use:
- Easier setup on a fresh machine without exposing local secrets.

### Database index maintenance
- Added `npm run fix:category-indexes` in the server.
- Added `server/scripts/fixCategoryIndexes.js` to drop the old global `categories.name` unique index and sync the new tenant-scoped index.

Use:
- Existing databases can safely migrate from global category uniqueness to per-tenant category uniqueness.
