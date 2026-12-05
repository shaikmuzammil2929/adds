# TicketFree – Requirements Traceability Matrix (RTM)

| Req ID | Module | Specification Requirement | Implementation Target | Database Tables | API Endpoints | Status |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| TF-MOB-001 | Auth & Onboarding | Phone/Email/OTP/Password/Google login, session refresh | `mobile/app/(auth)/*`, `backend/src/routes/auth.ts` | `User`, `UserSession` | `/api/v1/auth/*` | Planned |
| TF-MOB-002 | Profile & Categories | Avatar, bio, 24 categories, 5 languages (EN/TE/HI/TA/KN), deletion | `mobile/app/profile/*`, `mobile/src/i18n/*` | `User`, `UserCategory`, `CreatorProfile` | `/api/v1/users/*` | Planned |
| TF-MOB-003 | Home Feed | Vertical For You & Following feed, verified views, sponsored label | `mobile/app/(tabs)/index.tsx` | `Video`, `VideoView`, `Follow` | `/api/v1/feed`, `/api/v1/videos/:id/view` | Planned |
| TF-MOB-004 | Video Upload | Record/gallery upload up to 180s, client+server validation | `mobile/app/create/*`, `backend/src/routes/videos.ts` | `Video`, `VideoAsset` | `/api/v1/videos/upload-init`, `/api/v1/videos` | Planned |
| TF-MOB-005 | Basic Editor | Trim, cover, speed, sound selection, caption, hashtags, disclosure | `mobile/app/create/details.tsx` | `Video` | `/api/v1/videos` | Planned |
| TF-MOB-006 | Engagement | Like, comment, share, follow, save, idempotent toggles | `mobile/components/VideoCard.tsx` | `VideoLike`, `Comment`, `Follow`, `SavedVideo` | `/api/v1/videos/:id/like`, `/comment`, `/save` | Planned |
| TF-MOB-007 | Explore & Places | Search, trending hashtags/videos/creators, Trending Places | `mobile/app/(tabs)/explore.tsx`, `mobile/app/places.tsx` | `Video`, `User` | `/api/v1/explore`, `/api/v1/explore/places` | Planned |
| TF-MOB-008 | Creator Studio | Raw vs verified views, watch time, submissions, earnings | `mobile/app/creator-studio.tsx` | `CreatorProfile`, `Video`, `CampaignSubmission` | `/api/v1/creator/studio` | Planned |
| TF-MOB-009/010 | Business Campaigns | Campaign discovery, brief, eligibility, participate, submit | `mobile/app/campaigns/*`, `business-portal/app/campaigns/*` | `Campaign`, `CampaignParticipation`, `CampaignSubmission` | `/api/v1/campaigns/*` | Planned |
| TF-MOB-011 | Earn Tab | Featured challenges, reference video, verified-view progress | `mobile/app/earn/*`, `admin-panel/app/earn` | `Challenge`, `ChallengeParticipation`, `Reward` | `/api/v1/earn/challenges/*` | Planned |
| TF-MOB-012 | Wallet & Payouts | Immutable cash ledger (Pending/Available/Paid/Held/Reversed), KYC, payout | `mobile/app/wallet.tsx`, `backend/src/routes/wallet.ts` | `WalletLedgerEntry`, `PayoutRequest` | `/api/v1/wallet/*`, `/api/v1/payouts` | Planned |
| TF-MOB-013 | Notifications | Activity, campaign, reward, payout notifications + mark all read | `mobile/app/notifications.tsx` | `Notification` | `/api/v1/notifications/*` | Planned |
| TF-MOB-014 | Safety & Moderation | Report, block, takedown, appeal, moderation queue | `mobile/app/safety.tsx`, `admin-panel/app/moderation` | `ModerationCase` | `/api/v1/moderation/*` | Planned |
| TF-MSG-001 | Messaging | Conversation list, 1-to-1 chat, read receipts, unread count | `mobile/app/(tabs)/messages.tsx`, `mobile/app/chat/[id].tsx` | `Conversation`, `Message` | `/api/v1/messages/*` | Planned |
| TF-BUS-001 | Business Portal | Registration, KYC docs, team roles, campaign builder, analytics | `business-portal/app/*` | `Business`, `BusinessMember`, `BusinessDocument`, `Payment` | `/api/v1/business/*`, `/api/v1/payments/*` | Planned |
| TF-LOC-001 | Local Marketplace | 1/3/5/10/15/25 km server-side radius, shop pages, WhatsApp enquiry | `mobile/app/local/*`, `business-portal/app/local-shop` | `Business`, `LocalListing` | `/api/v1/local/*` | Planned |
| TF-COIN-001 | Jai Shri Ram Coin | Persistent coin icon, daily ad completion verification, 100=₹10,000 | `mobile/app/coins.tsx`, `backend/src/routes/coins.ts` | `CoinConfig`, `CoinLedger`, `AdSession`, `RewardReserve` | `/api/v1/coins/*` | Planned |
| TF-REF-001 | Referral Programme | Unique code, WhatsApp share, 3 coins/valid referral, anti-fraud | `mobile/app/referrals.tsx`, `backend/src/routes/referrals.ts` | `ReferralCode`, `ReferralAttribution` | `/api/v1/referrals/*` | Planned |
| TF-AGY-001 | Agency & AI Studio | Managed ad requests, AI Studio adapters & credit accounting | `business-portal/app/ai-studio`, `admin-panel/app/advertising` | `ManagedAdRequest`, `AIStudioJob` | `/api/v1/agency/*`, `/api/v1/ai-studio/*` | Planned |
| TF-ADM-001 | Admin Panel | 17 modules, RBAC, maker-checker, audit logs, CSV exports | `admin-panel/app/*`, `backend/src/routes/admin.ts` | All tables + `AuditLog`, `AppSetting`, `FeatureFlag` | `/api/v1/admin/*` | Planned |
