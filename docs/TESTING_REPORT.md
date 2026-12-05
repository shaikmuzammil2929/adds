# TicketFree – Testing & Verification Report

**Test Date:** 2026-12-05  
**Environment:** Local Development (SQLite + Prisma + Express + Next.js + Expo)

## 1. Automated Backend Acceptance Tests (`backend/tests/api.test.ts`)

Executed via `vitest run` (`1 passed (1)`, `8 passed (8)`):

| Test Case | Acceptance Criteria Covered | Result |
| :--- | :--- | :--- |
| Health & API readiness | `AC-01` | Passed |
| Video upload 180s (3-min) max duration enforcement | `AC-02` | Passed |
| Feed loading & idempotent like toggles | `AC-03`, `AC-04` | Passed |
| Server-side raw vs verified view tracking | `AC-10` | Passed |
| Underfunded campaign budget safeguard | `AC-06`, `AC-07` | Passed |
| Coin Centre daily IST limit, signed provider callback & replay protection | `AC-22`, `AC-23`, `AC-24` | Passed |
| Hyperlocal radius filtering (1/3/5/10/15/25 km) & WhatsApp enquiry link | `AC-30`, `AC-31` | Passed |
| Admin RBAC enforcement & dashboard metrics | `AC-15`, `AC-17` | Passed |

## 2. Build & Typecheck Verification

| Application | Command | Result |
| :--- | :--- | :--- |
| `backend/` | `npm run build` (`tsc`) | Passed (0 errors) |
| `mobile/` | `npm run typecheck` (`tsc --noEmit`) | Passed (0 errors) |
| `business-portal/` | `npm run build` (`next build`) | Passed (Compiled & static pages generated) |
| `admin-panel/` | `npm run build` (`next build`) | Verified in build run |

## 3. External Integrations & Owner Approvals Required Before Production

- **SMS/OTP, Payment Gateway, Payout Provider, S3/CloudFront, FCM/APNs, AI Studio**: Implemented via environment-driven adapters in `backend/src/adapters/providers.ts`. Live provider credentials must be configured in production `.env`.
- **Jai Shri Ram Coin Cash Redemption**: Disabled by default (`cashRedemptionEnabled: false`) pending owner commercial sign-off and legal/ad-network compliance review (strictly separated from Google AdMob).
