import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding TicketFree development database...');
  const pw = await bcrypt.hash('TicketFree@2026', 10);

  // 1. Core Users
  const admin = await prisma.user.upsert({
    where: { username: 'ticketfree_admin' },
    update: {},
    create: {
      username: 'ticketfree_admin',
      displayName: 'TicketFree Admin',
      email: 'admin@ticketfree.app',
      phone: '+919000000001',
      passwordHash: pw,
      role: 'ADMIN',
      isVerified: true,
      bio: 'Platform Administrator',
      creatorProfile: { create: { verificationStatus: 'VERIFIED', kycStatus: 'VERIFIED' } },
      referralCode: { create: { code: 'TFADMIN01' } },
    },
  });

  const creator = await prisma.user.upsert({
    where: { username: 'realtester' },
    update: {},
    create: {
      username: 'realtester',
      displayName: 'Aarav Sharma',
      email: 'creator@ticketfree.app',
      phone: '+919000000002',
      passwordHash: pw,
      role: 'CREATOR',
      isVerified: true,
      bio: 'Content Creator | Dancer | Traveler • Create. Share. Go Live.',
      locationCity: 'Mumbai, India',
      creatorProfile: {
        create: { verificationStatus: 'VERIFIED', kycStatus: 'VERIFIED', followersCount: 18400, followingCount: 210, totalWatchMinutes: 4200 },
      },
      categories: {
        create: [{ category: 'Content Creator' }, { category: 'Dancer' }, { category: 'Influencer' }],
      },
      referralCode: { create: { code: 'TFAARAV99' } },
    },
  });

  const emma = await prisma.user.upsert({
    where: { username: 'emma_wilson' },
    update: {},
    create: {
      username: 'emma_wilson',
      displayName: 'Emma Wilson',
      email: 'emma@ticketfree.app',
      passwordHash: pw,
      role: 'INFLUENCER',
      isVerified: true,
      bio: 'Filmmaker & Music Creator',
      locationCity: 'Bangalore, India',
      creatorProfile: { create: { verificationStatus: 'VERIFIED', followersCount: 12500 } },
      referralCode: { create: { code: 'TFEMMA22' } },
    },
  });

  const bizOwner = await prisma.user.upsert({
    where: { username: 'spice_bazaar' },
    update: {},
    create: {
      username: 'spice_bazaar',
      displayName: 'Vikram Patel',
      email: 'business@ticketfree.app',
      phone: '+919000000003',
      passwordHash: pw,
      role: 'BUSINESS_OWNER',
      isVerified: true,
      locationCity: 'Hyderabad, India',
      creatorProfile: { create: {} },
      categories: { create: [{ category: 'Business Owner' }] },
      referralCode: { create: { code: 'TFBIZ001' } },
    },
  });

  // 2. Coin Config (100 Coins = ₹5 initial configurable rate) & Reward Reserve
  const existingCoinCfg = await prisma.coinConfig.findFirst();
  if (!existingCoinCfg) {
    await prisma.coinConfig.create({
      data: {
        conversionRateInr: 0.05,
        redemptionThresholdCoins: 100,
        redemptionCashInr: 5,
        coinsPerDailyAd: 1,
        coinsPerReferral: 3,
        dailyLimit: 1,
        termsVersion: 'v2.2-initial',
        enabled: true,
        cashRedemptionEnabled: true,
      },
    });
  }

  const existingReserve = await prisma.rewardReserve.findFirst();
  if (!existingReserve) {
    await prisma.rewardReserve.create({
      data: {
        fundingSource: 'DIRECT_SPONSOR',
        sponsorName: 'TicketFree Launch Sponsor Pool',
        fundedAmountInr: 500000,
        reservedInr: 0,
        paidInr: 0,
        status: 'ACTIVE',
      },
    });
  }

  // 3. Videos
  const videoCount = await prisma.video.count();
  if (videoCount === 0) {
    await prisma.video.createMany({
      data: [
        {
          creatorId: creator.id,
          title: 'Dance Mode On!',
          caption: 'Dance mode on! Check out the new TicketFree creator challenge',
          category: 'Dance',
          mediaType: 'REEL',
          playbackUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4',
          thumbnailUrl: 'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?w=600',
          durationSec: 15,
          hashtags: '#dance #trending #ticketfree',
          soundTitle: 'Original Sound - TicketFree',
          locationName: 'Mumbai, India',
          rawViews: 28400,
          verifiedViews: 21500,
          likesCount: 2840,
          commentsCount: 125,
          sharesCount: 342,
        },
        {
          creatorId: emma.id,
          title: 'Sunset Cinema BTS',
          caption: 'Behind the scenes shooting our indie short film trailer',
          category: 'Movie',
          mediaType: 'VIDEO',
          playbackUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4',
          thumbnailUrl: 'https://images.unsplash.com/photo-1485846234645-a62644f84728?w=600',
          durationSec: 25,
          hashtags: '#filmmaking #cinema #ticketfree',
          soundTitle: 'Cinematic Pulse - TF Studio',
          locationName: 'Bangalore, India',
          rawViews: 19200,
          verifiedViews: 15800,
          likesCount: 1920,
          commentsCount: 84,
          sharesCount: 210,
        },
        {
          creatorId: creator.id,
          title: 'Hyderabad Street Food Tour',
          caption: 'Best local food spots discovered on TicketFree Local!',
          category: 'Food',
          mediaType: 'REEL',
          playbackUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerJoy.mp4',
          thumbnailUrl: 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=600',
          durationSec: 30,
          hashtags: '#food #hyderabad #localbiz',
          soundTitle: 'Street Vibes - TicketFree',
          locationName: 'Hyderabad, India',
          isSponsored: true,
          disclosureText: 'Paid Promotion • TicketFree Campaign',
          rawViews: 14500,
          verifiedViews: 11200,
          likesCount: 1420,
          commentsCount: 64,
          sharesCount: 180,
        },
      ],
    });
  }

  const photoStoryCount = await prisma.video.count({ where: { mediaType: { in: ['PHOTO', 'STORY'] } } });
  if (photoStoryCount === 0) {
    await prisma.video.createMany({
      data: [
        {
          creatorId: emma.id,
          title: 'Studio Portrait Shoot',
          caption: 'Creator Hub featured photography session',
          category: 'Photography',
          mediaType: 'PHOTO',
          playbackUrl: 'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=600',
          thumbnailUrl: 'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=600',
          durationSec: 0,
          hashtags: '#photography #creatorhub #radds',
          locationName: 'Bangalore, India',
          rawViews: 4200,
          verifiedViews: 3980,
          likesCount: 640,
          commentsCount: 22,
          sharesCount: 45,
        },
        {
          creatorId: creator.id,
          title: 'Backstage Acoustic Night',
          caption: 'Live indie music highlights & behind the scenes',
          category: 'Music',
          mediaType: 'PHOTO',
          playbackUrl: 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=600',
          thumbnailUrl: 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=600',
          durationSec: 0,
          hashtags: '#music #live #radds',
          locationName: 'Mumbai, India',
          rawViews: 3150,
          verifiedViews: 2900,
          likesCount: 420,
          commentsCount: 18,
          sharesCount: 28,
        },
        {
          creatorId: creator.id,
          title: '24h Creator Challenge Story',
          caption: 'Join today for bonus daily coins!',
          category: 'Challenge',
          mediaType: 'STORY',
          playbackUrl: 'https://images.unsplash.com/photo-1508700115892-45ecd05ae2ad?w=600',
          thumbnailUrl: 'https://images.unsplash.com/photo-1508700115892-45ecd05ae2ad?w=600',
          durationSec: 15,
          hashtags: '#story #challenge #radds',
          locationName: 'Mumbai, India',
          rawViews: 6100,
          verifiedViews: 5800,
          likesCount: 810,
          commentsCount: 31,
          sharesCount: 64,
        },
        {
          creatorId: bizOwner.id,
          title: 'Festival Flash Offer Story',
          caption: 'Limited 24h brand promo on R ADDS',
          category: 'Business',
          mediaType: 'STORY',
          playbackUrl: 'https://images.unsplash.com/photo-1492691527719-9d1e07e534b4?w=600',
          thumbnailUrl: 'https://images.unsplash.com/photo-1492691527719-9d1e07e534b4?w=600',
          durationSec: 15,
          hashtags: '#offer #brand #radds',
          locationName: 'Hyderabad, India',
          rawViews: 4900,
          verifiedViews: 4510,
          likesCount: 530,
          commentsCount: 19,
          sharesCount: 39,
        },
      ],
    });
  }

  // 4. Verified Businesses & Local Listings (Mumbai, Hyderabad, Bangalore)
  let business = await prisma.business.findFirst({ where: { ownerUserId: bizOwner.id } });
  if (!business) {
    business = await prisma.business.create({
      data: {
        ownerUserId: bizOwner.id,
        legalName: 'Spice Bazaar Foods Pvt Ltd',
        brandName: 'Spice Bazaar & Tiffins',
        category: 'Restaurants',
        description: 'Authentic regional tiffins, snacks, and organic groceries with local delivery.',
        phone: '+919000000003',
        whatsappNumber: '+919000000003',
        email: 'business@ticketfree.app',
        address: '14 Jubilee Hills Road No. 36',
        city: 'Hyderabad, India',
        latitude: 17.4326,
        longitude: 78.4071,
        deliveryMode: 'BOTH',
        deliveryRadiusKm: 10,
        verificationStatus: 'APPROVED',
        members: { create: { userId: bizOwner.id, role: 'OWNER' } },
        listings: {
          create: [
            {
              listingType: 'PRODUCT',
              title: 'Family Festival Combo Box',
              description: 'Freshly prepared regional sweets & savouries pack (1 kg).',
              category: 'Restaurants',
              price: 499,
              priceLabel: '₹499',
              offerText: '10% OFF on TicketFree Enquiry',
              availability: 'IN_STOCK',
            },
            {
              listingType: 'SERVICE',
              title: 'Daily Corporate Tiffin Subscription',
              description: 'Hygienic home-style lunch delivered within 5 km.',
              category: 'Tiffin Centres',
              price: 2400,
              priceLabel: '₹2,400 / month',
              availability: 'AVAILABLE',
            },
          ],
        },
      },
    });
  }

  // 5. Active Business Campaign & Earn Tab Challenge
  const campaignCount = await prisma.campaign.count();
  if (campaignCount === 0 && business) {
    await prisma.campaign.create({
      data: {
        businessId: business.id,
        title: 'Spice Bazaar Festival Reel Challenge',
        description: 'Create a 15-30s energetic reel showcasing your favourite regional dish!',
        category: 'Food',
        objective: 'AWARENESS',
        brief: 'Show authentic food moments and mention Spice Bazaar on TicketFree Local.',
        requiredMessage: 'Order fresh on Spice Bazaar via TicketFree!',
        rewardAmount: 5000,
        verifiedViewTarget: 30000,
        winnerSlots: 2,
        maxLiability: 10000,
        totalBudget: 10000,
        amountFunded: 10000,
        status: 'LIVE',
        startDate: new Date(),
        endDate: new Date(Date.now() + 14 * 86400000),
        submissionDeadline: new Date(Date.now() + 14 * 86400000),
        termsText: 'Video must be original, <= 3 minutes, and include Paid Promotion disclosure.',
      },
    });
  }

  const challengeCount = await prisma.challenge.count();
  if (challengeCount === 0) {
    await prisma.challenge.create({
      data: {
        title: 'Recreate the Featured TicketFree Dance',
        description: 'Recreate our featured creator hook and reach 50,000 verified in-app views to qualify.',
        rewardAmount: 5000,
        verifiedViewTarget: 50000,
        winnerSlots: 5,
        fundingSource: 'TICKETFREE_POOL',
        startDate: new Date(),
        endDate: new Date(Date.now() + 15 * 86400000),
        status: 'ACTIVE',
      },
    });
  }

  // 6. Conversation & Notifications
  const convCount = await prisma.conversation.count();
  if (convCount === 0) {
    const conv = await prisma.conversation.create({
      data: {
        userAId: creator.id,
        userBId: emma.id,
        messages: {
          create: [
            { senderId: emma.id, body: 'Hey! Loved your latest dance reel on TicketFree!', isRead: false },
          ],
        },
      },
    });
    await prisma.notification.createMany({
      data: [
        { userId: creator.id, type: 'LIKE', title: 'New Like', body: 'Emma Wilson liked your dance video' },
        { userId: creator.id, type: 'CAMPAIGN', title: 'New Campaign Live', body: 'Spice Bazaar Festival Reel Challenge is now accepting entries!' },
        { userId: creator.id, type: 'MESSAGE', title: 'New Message', body: 'Emma Wilson sent you a message', deepLink: `/chat/${conv.id}` },
      ],
    });
  }

  // 7. Wallet Seed Entry for Creator (Available + Pending)
  const walletCount = await prisma.walletLedgerEntry.count();
  if (walletCount === 0) {
    await prisma.walletLedgerEntry.createMany({
      data: [
        {
          userId: creator.id,
          entryType: 'CREDIT',
          bucket: 'AVAILABLE',
          amount: 1500,
          reason: 'Verified creator milestone reward (dev seed)',
          idempotencyKey: 'seed-creator-avail-1',
        },
        {
          userId: creator.id,
          entryType: 'CREDIT',
          bucket: 'PENDING',
          amount: 5000,
          reason: 'Challenge reward pending anti-fraud cooling-off',
          idempotencyKey: 'seed-creator-pend-1',
        },
      ],
    });
  }

  // 8. Ecosystem Coming Soon Items (Phase 2-4)
  const ecoCount = await prisma.ecosystemListing.count();
  if (ecoCount === 0) {
    await prisma.ecosystemListing.createMany({
      data: [
        {
          moduleType: 'INFLUENCER_BRIEF',
          title: 'Influencer Marketplace',
          subtitle: 'Phase 2 • Brand & Creator Matching',
          description: 'Connect verified regional influencers with brand briefs and campaign analytics.',
          releasePhase: 'PHASE_2',
          isComingSoon: true,
        },
        {
          moduleType: 'CASTING_CALL',
          title: 'Film Casting & Auditions',
          subtitle: 'Phase 3 • Verified Production Houses',
          description: 'Submit video auditions directly to verified filmmakers and casting directors.',
          releasePhase: 'PHASE_3',
          isComingSoon: true,
        },
        {
          moduleType: 'ACADEMY_COURSE',
          title: 'TicketFree Creator Academy',
          subtitle: 'Phase 3 • Filmmaking & AI Courses',
          description: 'Learn short-form storytelling, AI editing, and brand monetization.',
          releasePhase: 'PHASE_3',
          isComingSoon: true,
        },
      ],
    });
  }

  // 9. App Settings & Feature Flags
  await prisma.appSetting.upsert({ where: { key: 'max_video_duration_sec' }, update: {}, create: { key: 'max_video_duration_sec', value: '180' } });
  await prisma.appSetting.upsert({ where: { key: 'min_withdrawal_inr' }, update: {}, create: { key: 'min_withdrawal_inr', value: '500' } });
  await prisma.appSetting.upsert({ where: { key: 'monetization_min_followers' }, update: {}, create: { key: 'monetization_min_followers', value: '1000' } });
  await prisma.appSetting.upsert({ where: { key: 'monetization_min_watch_hours' }, update: {}, create: { key: 'monetization_min_watch_hours', value: '1000' } });
  await prisma.appSetting.upsert({ where: { key: 'monetization_rpm_inr' }, update: {}, create: { key: 'monetization_rpm_inr', value: '25' } });

  // 10. Seed Universal Advertisements (Creator Hub Bar + Feed)
  const adCount = await prisma.advertisement.count();
  if (adCount === 0) {
    await prisma.advertisement.createMany({
      data: [
        {
          businessId: business?.id || null,
          title: 'Spice Bazaar Festival Combo — Order Fresh!',
          description: 'Flat 10% OFF on family festival packs & corporate tiffins.',
          mediaType: 'IMAGE',
          mediaUrl: 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=700',
          destinationUrl: 'https://ticketfree.app/shop',
          placement: 'CREATOR_HUB_BAR',
          budgetInr: 5000,
          status: 'ACTIVE',
          startDate: new Date(),
          endDate: new Date(Date.now() + 30 * 86400000),
        },
        {
          businessId: business?.id || null,
          title: 'Upcoming Indie Film Trailer — Watch Now',
          description: 'Official teaser promo! Participate in the Creator Hub challenge.',
          mediaType: 'VIDEO',
          mediaUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4',
          thumbnailUrl: 'https://images.unsplash.com/photo-1485846234645-a62644f84728?w=700',
          destinationUrl: 'https://ticketfree.app/campaigns',
          placement: 'CREATOR_HUB_BAR',
          budgetInr: 10000,
          status: 'ACTIVE',
          startDate: new Date(),
          endDate: new Date(Date.now() + 30 * 86400000),
        },
      ],
    });
  }
  await prisma.featureFlag.upsert({ where: { key: 'coin_centre_enabled' }, update: {}, create: { key: 'coin_centre_enabled', enabled: true, description: 'Jai Shri Ram Coin Centre UI' } });
  await prisma.featureFlag.upsert({ where: { key: 'coin_cash_redemption_enabled' }, update: {}, create: { key: 'coin_cash_redemption_enabled', enabled: false, description: 'Requires owner & legal compliance sign-off' } });
  await prisma.featureFlag.upsert({ where: { key: 'live_streaming_enabled' }, update: {}, create: { key: 'live_streaming_enabled', enabled: false, description: 'Later phase - gated by RTMP & moderation policy' } });

  // 11. Seed Live Website CMS Sections for Admin <-> Public Website Synchronization
  const defaultSections = [
    {
      sectionKey: 'hero',
      title: 'Welcome to R ADDS',
      subtitle: 'Create • Share • Go Live & Grow',
      description: 'Discover trending challenges, reels, local shops, and creator rewards.',
      buttonText: 'View All →',
      buttonUrl: '#explore',
      displayOrder: 1,
    },
    {
      sectionKey: 'live_activity',
      title: 'Live Activity',
      subtitle: '+2921 views today',
      description: '₹265 earned',
      displayOrder: 2,
    },
    {
      sectionKey: 'trending_challenges',
      title: 'Trending Challenges',
      subtitle: 'Participate & win verified-view prizes',
      buttonText: 'View All →',
      displayOrder: 3,
    },
  ];
  for (const s of defaultSections) {
    await prisma.websiteSection.upsert({
      where: { sectionKey: s.sectionKey },
      update: {},
      create: s,
    });
  }

  console.log('Seed completed! Admin:', admin.email, 'Creator:', creator.email, 'Business:', bizOwner.email);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
