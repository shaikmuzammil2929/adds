# TicketFree – API Documentation (v1)

**Base URL:** `/api/v1`  
**OpenAPI / Swagger UI:** `/api/docs` (JSON spec at `/api/docs.json`)  
**Auth Header:** `Authorization: Bearer <access_token>`

## Endpoint Groups

1. **Auth (`/api/v1/auth`)**
   - `POST /register` — Register with phone/email, password, displayName, categories, language, optional referralCode
   - `POST /login` — Login with email/phone + password
   - `POST /otp/request` — Request OTP (rate-limited, adapter-backed)
   - `POST /otp/verify` — Verify OTP & issue tokens
   - `POST /google` — Google OAuth token exchange (adapter-backed)
   - `POST /refresh` — Rotate refresh token
   - `POST /logout` — Revoke session
2. **Users & Profiles (`/api/v1/users`)**
   - `GET /me`, `PATCH /me` (profile, categories, language)
   - `POST /me/delete-request` — Request account deletion
   - `GET /:id`, `POST /:id/follow`
3. **Feed & Videos (`/api/v1/feed`, `/api/v1/videos`)**
   - `GET /feed?tab=for_you|following&cursor=...&limit=...`
   - `POST /videos/upload-init` — Signed upload URL / validation
   - `POST /videos` — Create video/reel/photo/story (enforces max 180s)
   - `GET /videos/:id`, `POST /videos/:id/view` (raw vs verified view event)
   - `POST /videos/:id/like`, `POST /videos/:id/save`, `POST /videos/:id/share`
   - `GET /videos/:id/comments`, `POST /videos/:id/comments`
   - `POST /videos/:id/report`
4. **Explore (`/api/v1/explore`)**
   - `GET /explore?q=...&category=...` — Global metrics, trending hashtags, trending videos, creators
   - `GET /explore/places` — Trending Places
5. **Campaigns & Earn Tab (`/api/v1/campaigns`, `/api/v1/earn`)**
   - `GET /campaigns`, `GET /campaigns/:id`
   - `POST /campaigns/:id/participate`, `POST /campaigns/:id/submit`
   - `GET /earn/challenges`, `GET /earn/challenges/:id`, `POST /earn/challenges/:id/participate`
   - `GET /creator/studio` — Creator overview, submissions, verified views, rewards
6. **Wallet, Payments & Payouts (`/api/v1/wallet`, `/api/v1/payments`, `/api/v1/payouts`)**
   - `GET /wallet` — Derived balances (`pending`, `available`, `paid`, `held`, `reversed`)
   - `GET /wallet/transactions` — Immutable ledger entries
   - `POST /payouts` — Request withdrawal (KYC & minimum check)
   - `POST /payments/initiate`, `POST /payments/webhook` (signature + idempotency)
7. **Jai Shri Ram Coin Centre (`/api/v1/coins`)**
   - `GET /coins/me`, `GET /coins/config`, `GET /coins/ledger`, `GET /coins/daily-status`
   - `POST /coins/ad-sessions` — Start eligible direct-sponsored ad session
   - `POST /coins/ad-sessions/provider-callback` — Signed server-to-server completion event
   - `POST /coins/payout-requests` — Request ₹10,000 redemption at 100 approved coins
8. **Referrals (`/api/v1/referrals`)**
   - `GET /referrals/me`, `GET /referrals/history`, `POST /referrals/attribute`
9. **Local Marketplace (`/api/v1/local`)**
   - `GET /local/businesses?lat=...&lng=...&radius_km=1|3|5|10|15|25&category=...&q=...`
   - `GET /local/businesses/:id`, `POST /local/businesses/:id/whatsapp-enquiry`
10. **Business Portal (`/api/v1/business`)**
    - `POST /business/register`, `GET /business/me`, `PATCH /business/me`, `POST /business/documents`
    - `GET /business/campaigns`, `POST /business/campaigns`, `POST /business/campaigns/:id/fund`
    - `GET /business/campaigns/:id/submissions`, `POST /business/submissions/:id/review`
    - `GET /business/listings`, `POST /business/listings`, `PATCH /business/listings/:id`
    - `GET /business/team`, `POST /business/team`
    - `GET /business/ad-requests`, `POST /business/ad-requests`
    - `GET /business/ai-studio/jobs`, `POST /business/ai-studio/jobs`
11. **Messaging & Notifications (`/api/v1/messages`, `/api/v1/notifications`)**
    - `GET /messages/conversations`, `GET /messages/conversations/:id`, `POST /messages/conversations/:id`
    - `GET /notifications`, `POST /notifications/mark-all-read`
12. **Admin Panel (`/api/v1/admin`)**
    - `GET /admin/dashboard`
    - Full CRUD & workflow endpoints for Users, Creators, Businesses, Videos/Moderation, Campaigns, Earn Challenges, Coin Config/Reserves/Ledger, Referrals, Wallet/Payouts, Local Marketplace, Managed Ads/AI Studio, Ecosystem, Notifications, Taxonomy, Reports (CSV), Settings/Feature Flags, and Audit Logs.
