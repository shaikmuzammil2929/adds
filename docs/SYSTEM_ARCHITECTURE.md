# TicketFree – System Architecture

## 1. High-Level Architecture

TicketFree operates as a unified **three-client, single-backend** platform:

```
┌─────────────────────────┐   ┌─────────────────────────┐   ┌─────────────────────────┐
│  TicketFree Mobile App  │   │     Business Portal     │   │       Admin Panel       │
│  (React Native / Expo)  │   │  (Next.js App Router)   │   │  (Next.js App Router)   │
└───────────┬─────────────┘   └───────────┬─────────────┘   └───────────┬─────────────┘
            │                             │                             │
            └─────────────────────────────┼─────────────────────────────┘
                                          │ HTTPS / REST JSON (/api/v1)
                                          ▼
┌───────────────────────────────────────────────────────────────────────────────────────┐
│                         TicketFree Central Backend (Express + TS)                      │
│  ┌─────────────┐ ┌──────────────┐ ┌───────────────┐ ┌──────────────┐ ┌─────────────┐  │
│  │ Auth & RBAC │ │ Feed & Video │ │  Campaigns &  │ │ Coin & Ref   │ │  Wallet &   │  │
│  │   Service   │ │   Pipeline   │ │   Earn Tab    │ │   Engine     │ │   Ledger    │  │
│  └─────────────┘ └──────────────┘ └───────────────┘ └──────────────┘ └─────────────┘  │
│  ┌─────────────┐ ┌──────────────┐ ┌───────────────┐ ┌──────────────┐ ┌─────────────┐  │
│  │ Local Shops │ │  Moderation  │ │  AI Studio &  │ │  Analytics   │ │  Provider   │  │
│  │  (Geo API)  │ │   & Safety   │ │  Managed Ads  │ │  & Exports   │ │  Adapters   │  │
│  └─────────────┘ └──────────────┘ └───────────────┘ └──────────────┘ └─────────────┘  │
└─────────────────────────┬───────────────────────────────┬─────────────────────────────┘
                          │                               │
                          ▼                               ▼
         ┌────────────────────────────────┐ ┌───────────────────────────┐
         │   Relational Database (Prisma) │ │   Object Storage & CDN    │
         │   SQLite (Dev) / Postgres+Redis│ │   (S3 Adapter + Signed)   │
         └────────────────────────────────┘ └───────────────────────────┘
```

## 2. Core Architectural Principles

1. **Single Source of Truth**: Mobile App, Business Portal, and Admin Panel share the exact same PostgreSQL/Prisma database and `/api/v1` REST endpoints.
2. **Server-Side Authority**:
   - View counts, verified-view qualification, campaign eligibility, reward state transitions, and wallet/coin balances are computed strictly on the server.
   - Financial and coin balances are derived from immutable ledger entries (`WalletLedgerEntry`, `CoinLedger`), never mutable client fields.
3. **Role-Based Access Control (RBAC)**:
   - Roles: `GUEST`, `USER`, `CREATOR`, `INFLUENCER`, `BUSINESS_OWNER`, `SERVICE_PROVIDER`, `MODERATOR`, `FINANCE_ADMIN`, `ADMIN`.
   - Business workspace isolation enforces `businessId` membership checks on every business endpoint.
4. **Provider Adapter Pattern**:
   - External services (SMS/OTP, Payment Gateway, Payouts, S3/CloudFront, Push Notifications, AI Studio) are abstracted behind clean adapter interfaces in `backend/src/adapters/` with environment-driven configuration and explicit unconfigured-provider safeguards.
5. **Auditability & Idempotency**:
   - All admin/finance mutations write to `AuditLog` with `actorId`, `action`, `entity`, `entityId`, `beforeState`, `afterState`, and `reason`.
   - Payment webhooks, coin credits, and payout requests enforce `idempotencyKey` uniqueness.
