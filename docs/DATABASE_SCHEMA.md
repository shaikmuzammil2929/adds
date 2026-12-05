# TicketFree – Database Schema Documentation

## 1. Entity Relationship Overview

The TicketFree database is modeled in Prisma (`backend/prisma/schema.prisma` for local dev/test and `backend/prisma/schema.postgres.prisma` for production PostgreSQL).

### Core Identity & Access
- `User`: `id`, `username`, `displayName`, `phone`, `email`, `passwordHash`, `avatarUrl`, `bio`, `language` (`en` | `te` | `hi` | `ta` | `kn`), `role`, `status` (`ACTIVE` | `SUSPENDED` | `BANNED` | `DELETION_REQUESTED`), `isVerified`, `locationCity`, `createdAt`, `updatedAt`.
- `UserCategory`: `id`, `userId`, `category` (supports all 24 onboarding categories).
- `UserSession`: `id`, `userId`, `refreshTokenHash`, `deviceInfo`, `expiresAt`, `revokedAt`.
- `CreatorProfile`: `id`, `userId`, `verificationStatus`, `kycStatus`, `followersCount`, `followingCount`, `totalWatchMinutes`, `portfolioUrl`.

### Social Video & Engagement
- `Video`: `id`, `creatorId`, `title`, `caption`, `category`, `mediaType` (`VIDEO` | `REEL` | `PHOTO` | `STORY`), `playbackUrl`, `thumbnailUrl`, `durationSec` (max 180s configurable), `hashtags`, `soundTitle`, `locationName`, `visibility`, `moderationStatus`, `isSponsored`, `disclosureText`, `rawViews`, `verifiedViews`, `likesCount`, `commentsCount`, `sharesCount`, `createdAt`.
- `VideoLike`, `Comment`, `Follow`, `SavedVideo`, `VideoView` (tracks raw vs verified view qualification).

### Business & Advertising Marketplace
- `Business`: `id`, `ownerUserId`, `legalName`, `brandName`, `category`, `description`, `logoUrl`, `phone`, `whatsappNumber`, `email`, `address`, `city`, `latitude`, `longitude`, `deliveryMode`, `deliveryRadiusKm`, `verificationStatus` (`SUBMITTED` | `UNDER_REVIEW` | `APPROVED` | `REJECTED` | `INFO_REQUIRED`), `createdAt`.
- `BusinessMember`: `id`, `businessId`, `userId`, `role` (`OWNER` | `MANAGER` | `CAMPAIGN_MANAGER` | `FINANCE_VIEWER`), `status`.
- `BusinessDocument`: `id`, `businessId`, `docType`, `fileUrl`, `status`, `notes`.
- `LocalListing`: `id`, `businessId`, `listingType` (`PRODUCT` | `SERVICE`), `title`, `description`, `category`, `price`, `priceLabel`, `offerText`, `availability`, `imageUrl`, `status`, `updatedAt`.
- `Campaign`: `id`, `businessId`, `title`, `description`, `category`, `objective`, `brief`, `requiredMessage`, `referenceVideoUrl`, `targetAudience`, `eligibilityRules`, `rewardAmount`, `verifiedViewTarget`, `winnerSlots`, `maxLiability`, `totalBudget`, `amountSpent`, `status`, `startDate`, `endDate`, `submissionDeadline`, `termsText`.
- `CampaignParticipation` & `CampaignSubmission`: Tracks creator acceptance, submitted `videoId`, `reviewStatus`, and `reviewerNotes`.

### Earn Tab, Rewards & Immutable Ledgers
- `Challenge`: `id`, `title`, `description`, `referenceVideoUrl`, `rewardAmount`, `verifiedViewTarget`, `winnerSlots`, `fundingSource`, `startDate`, `endDate`, `status`.
- `ChallengeParticipation`: `id`, `challengeId`, `creatorId`, `videoId`, `rewardState`, `createdAt`.
- `Reward`: `id`, `userId`, `sourceType` (`CAMPAIGN` | `CHALLENGE` | `CREATOR_VIEWS`), `sourceId`, `amount`, `threshold`, `state` (`NOT_ELIGIBLE` | `IN_PROGRESS` | `TARGET_REACHED` | `VERIFICATION_PENDING` | `APPROVED` | `PAID` | `ON_HOLD` | `REJECTED`), `validationVersion`.
- `WalletLedgerEntry`: Immutable cash ledger (`id`, `userId`, `entryType` (`CREDIT` | `DEBIT` | `HOLD` | `RELEASE` | `REVERSAL`), `bucket` (`PENDING` | `AVAILABLE` | `PAID` | `HELD` | `REVERSED`), `amount`, `currency`, `reason`, `referenceType`, `referenceId`, `idempotencyKey`, `createdAt`).
- `Payment`: Business campaign payments (`gateway`, `gatewayRef`, `amount`, `fees`, `tax`, `status`, `idempotencyKey`).
- `PayoutRequest`: Creator cash & coin redemptions (`userId`, `sourceLedger` (`CASH` | `COIN`), `amount`, `coinAmount`, `destination`, `kycStatus`, `status`, `providerRef`, `reviewedBy`).

### Jai Shri Ram Coin Centre & Referrals
- `CoinConfig`: Versioned configuration (`conversionRateInr` = 100, `redemptionThresholdCoins` = 100, `redemptionCashInr` = 10000, `coinsPerDailyAd` = 1, `coinsPerReferral` = 3, `dailyLimit` = 1, `termsVersion`, `enabled`).
- `RewardReserve`: Tracks sponsor/platform funding, reserved liability, paid amount, and remaining reserve.
- `AdSession`: `id`, `userId`, `adCampaignId`, `status` (`STARTED` | `COMPLETED` | `VERIFIED` | `FAILED`), `providerEventId`, `awardedDateIst`, `createdAt`.
- `CoinLedger`: Immutable coin ledger (`id`, `userId`, `sourceType` (`DAILY_SPONSORED_AD` | `REFERRAL` | `REDEMPTION` | `REVERSAL`), `sourceId`, `coinDelta`, `status` (`PENDING` | `APPROVED` | `HELD` | `REDEEMED` | `REVERSED`), `awardDateIst`, `idempotencyKey`, `termsVersion`). Unique constraint on `(userId, sourceType, awardDateIst)` prevents duplicate daily ad coins.
- `ReferralCode` & `ReferralAttribution`: Tracks unique codes, masked referrals, qualification state, anti-fraud flags, and 3-coin credits.

### Messaging, Moderation, Ecosystem & Governance
- `Conversation` & `Message`: 1-to-1 messaging with read receipts.
- `Notification`: In-app & push notification records with `readAt` and `deepLink`.
- `ModerationCase`: Reports, automated flags, takedowns, and appeals.
- `ManagedAdRequest` & `AIStudioJob`: Managed ad production workflow and AI generation jobs.
- `EcosystemListing`: Phase 2–4 modules (`INFLUENCER_BRIEF`, `AFFILIATE_OFFER`, `CASTING_CALL`, `JOB_LISTING`, `ACADEMY_COURSE`, `ENTERTAINMENT_TITLE`) with `releasePhase` and `isComingSoon` flags.
- `AuditLog`, `AppSetting`, `FeatureFlag`.
