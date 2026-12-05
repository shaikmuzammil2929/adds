# TicketFree – Complete Entertainment, Creator Commerce & Hyperlocal Ecosystem

**Tagline:** *Create. Share. Go Live. Grow.*

## Monorepo Structure

| Directory | Description | Tech Stack |
| :--- | :--- | :--- |
| [`backend/`](./backend) | Unified Central REST API, RBAC, Immutable Ledgers, Geo Local API, Swagger | Node.js, Express, TypeScript, Prisma |
| [`mobile/`](./mobile) | Android & iOS Mobile App (12+ screens, Safe Areas, No Fake Chrome) | React Native, Expo, Expo Router, TanStack Query, Zustand |
| [`business-portal/`](./business-portal) | Responsive Web Portal for Businesses, Campaigns, AI Studio & Local Shops | Next.js App Router, TypeScript, Tailwind CSS |
| [`admin-panel/`](./admin-panel) | Complete 17-Module Admin Control Center & Audit Logs | Next.js App Router, TypeScript, Tailwind CSS |
| [`docs/`](./docs) | Project Audit, RTM, System Architecture, DB Schema, API Docs, Roadmap, Testing Report | Markdown |

## Quick Start

### 1. Backend
```bash
cd backend
npm install
npx prisma generate
npx prisma db push
npm run db:seed
npm run dev
# API: http://localhost:4000 | Swagger: http://localhost:4000/api/docs
```

### 2. Business Portal
```bash
cd business-portal
npm install
npm run dev
# http://localhost:3001
```

### 3. Admin Panel
```bash
cd admin-panel
npm install
npm run dev
# http://localhost:3002
```

### 4. Mobile App
```bash
cd mobile
npm install
npx expo start
```

## Development Seed Accounts
- **Admin:** `admin@ticketfree.app` / `TicketFree@2026`
- **Creator:** `creator@ticketfree.app` / `TicketFree@2026`
- **Business Owner:** `business@ticketfree.app` / `TicketFree@2026`
