# R ADDS Deployment & AWS / Vercel Setup Guide

## 1. Backend Deployment (AWS EC2 / Node.js)
1. Copy `backend/` to your EC2 instance (using your SSH key) and create `backend/.env` from `backend/.env.example`.
2. Install dependencies, push Prisma schema, and build:
   ```bash
   cd backend
   npm ci
   npx prisma generate
   npx prisma db push
   npm run build
   pm2 start ecosystem.config.cjs
   ```
3. Point a domain/HTTPS reverse proxy (e.g. Nginx + Certbot) to port `4000`.

## 2. Frontend Deployment (Vercel `adds-pxua`)
Set these environment variables in **Vercel → `adds-pxua` → Settings → Environment Variables**:
- `NEXT_PUBLIC_API_URL=https://api.your-domain.com/api/v1`
- `NEXT_PUBLIC_MAPBOX_TOKEN=pk.eyJ...`
- `NEXT_PUBLIC_GOOGLE_CLIENT_ID=...apps.googleusercontent.com`
- `NEXT_PUBLIC_RAZORPAY_KEY_ID=rzp_test_...`

Vercel runs `node scripts/build-vercel.mjs` and deploys `dist/` (`web-app/` at `/`, `business-portal/` at `/business`, `admin-panel/` at `/admin`).

## 3. Rollback
If a deployment has a regression, redeploy the previous working commit from **Vercel → Deployments** or run `git revert <commit>` on `main` (backup branch `backup/pre-kit-integration` is preserved in Git).
