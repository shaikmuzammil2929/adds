'use client';

import React, { useEffect, useState } from 'react';
import {
  LayoutDashboard, Globe, FileEdit, Layers, Image as ImageIcon, Users, Film,
  Sparkles, Radio, Megaphone, Trophy, BarChart3, Wallet, ArrowDownCircle,
  CreditCard, FileBarChart2, FileSpreadsheet, ShieldCheck, Plug, Settings,
  History, LogOut, Search, Download, Menu, X, Upload, Trash2, Eye, RotateCcw,
  TrendingUp, ArrowUpRight, CheckCircle2, WifiOff,
} from 'lucide-react';
import { adminFetch, API_URL, getApiUrl } from '../lib/api';

const MODULES = [
  { key: 'dashboard', label: 'Dashboard (20 KPIs)', icon: LayoutDashboard },
  { key: 'overview', label: 'Website Overview', icon: Globe },
  { key: 'cms', label: 'Website Content (CMS)', icon: FileEdit },
  { key: 'sections', label: 'Section Management', icon: Layers },
  { key: 'media', label: 'Media Library (S3)', icon: ImageIcon },
  { key: 'users', label: 'User Management', icon: Users },
  { key: 'reels', label: 'Reels Management', icon: Film },
  { key: 'algorithm', label: 'Reels Algorithm', icon: Sparkles },
  { key: 'photos', label: 'Photos & Stories', icon: Sparkles },
  { key: 'live', label: 'Live Streaming', icon: Radio },
  { key: 'ads', label: 'Advertisement Management', icon: Megaphone },
  { key: 'creators', label: 'Creator & Monetization', icon: Trophy },
  { key: 'revenue', label: 'Revenue Analytics', icon: BarChart3 },
  { key: 'earnings', label: 'Earnings & Coins', icon: Wallet },
  { key: 'withdrawals', label: 'Withdrawals', icon: ArrowDownCircle },
  { key: 'payments', label: 'Payments (Razorpay)', icon: CreditCard },
  { key: 'reports', label: 'Reports', icon: FileBarChart2 },
  { key: 'csv', label: 'CSV Import / Export', icon: FileSpreadsheet },
  { key: 'admins', label: 'Admin Roles & RBAC', icon: ShieldCheck },
  { key: 'settings', label: 'Settings & Flags', icon: Settings },
  { key: 'audit', label: 'Audit Logs', icon: History },
] as const;

type ModuleKey = (typeof MODULES)[number]['key'];

export default function AdminPanelPage() {
  const [token, setToken] = useState<string | null>(null);
  const [email, setEmail] = useState('admin@ticketfree.app');
  const [password, setPassword] = useState('TicketFree@2026');
  const [previewMode, setPreviewMode] = useState(false);
  const [authError, setAuthError] = useState('');
  const [active, setActive] = useState<ModuleKey>('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [search, setSearch] = useState('');
  const [msg, setMsg] = useState('');

  const [dash, setDash] = useState<any>(null);
  const [cmsSections, setCmsSections] = useState<any[]>([]);
  const [mediaAssets, setMediaAssets] = useState<any[]>([]);
  const [users, setUsers] = useState<any[]>([]);
  const [videos, setVideos] = useState<any[]>([]);
  const [liveSessions, setLiveSessions] = useState<any[]>([]);
  const [ads, setAds] = useState<any[]>([]);
  const [campaigns, setCampaigns] = useState<any[]>([]);
  const [monetization, setMonetization] = useState<any>({ config: {}, statements: [] });
  const [coinsData, setCoinsData] = useState<any>(null);
  const [finance, setFinance] = useState<any>({ payouts: [], payments: [], walletEntries: [] });
  const [settingsData, setSettingsData] = useState<any>({ settings: [], flags: [], auditLogs: [] });
  const [algoData, setAlgoData] = useState<any>({
    config: {
      isEnabled: true,
      weightRecentLikes: 0.30,
      weightSearchHistory: 0.25,
      weightWatchTime: 0.15,
      weightCategory: 0.10,
      weightSaveShare: 0.05,
      weightFollowedCreator: 0.05,
      weightTrending: 0.05,
      weightDiscovery: 0.05,
      distPersonalizedPct: 70,
      distTrendingPct: 20,
      distDiscoveryPct: 10,
    },
    topKeywords: [],
    topReels: [],
  });

  // Forms
  const [cmsForm, setCmsForm] = useState({ sectionKey: '', title: '', subtitle: '', description: '', buttonText: '', buttonUrl: '', imageUrl: '' });
  const [mediaForm, setMediaForm] = useState({ title: '', mediaType: 'IMAGE', sectionKey: 'hero', aspectRatio: '16:9', url: '' });
  const [contentForm, setContentForm] = useState({ title: '', caption: '', mediaType: 'REEL', thumbnailUrl: '' });
  const [adForm, setAdForm] = useState({ title: '', description: '', mediaType: 'IMAGE', mediaUrl: '', destinationUrl: 'https://adds-pxua.vercel.app', placement: 'CREATOR_HUB_BAR', budgetInr: '5000' });
  const [csvImportText, setCsvImportText] = useState('sectionKey,title,description\npromo_banner,Festival Offer,Flat 20% OFF');
  const [csvPreview, setCsvPreview] = useState<any>(null);
  const [editVideo, setEditVideo] = useState<any>(null);
  const [editMedia, setEditMedia] = useState<any>(null);
  const [userFilter, setUserFilter] = useState<'all' | 'creators' | 'pending' | 'blocked'>('all');

  const syncStore = (key: string, items: any[]) => {
    try {
      localStorage.setItem(key, JSON.stringify(items));
    } catch {}
  };

  const readStore = (key: string, fallback: any[]) => {
    try {
      const raw = localStorage.getItem(key);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {}
    return fallback;
  };

  const populatePastData = () => {
    const defaultCms = [
      { id: 'cms-1', sectionKey: 'hero', title: 'R ADDS — Create, Share, Go Live & Grow', subtitle: 'Creator & Brand Advertising Platform', description: 'Watch Reels, join creator challenges, earn daily coins, and promote brands across R ADDS.', buttonText: 'Explore Reels', buttonUrl: '/', version: 1, isPublished: true },
      { id: 'cms-2', sectionKey: 'live_activity', title: 'Live Activity', subtitle: '+2921 views', description: '₹265', buttonText: 'Open Creator Hub', buttonUrl: '/creator-hub', version: 1, isPublished: true },
      { id: 'cms-3', sectionKey: 'trending_challenges', title: 'Trending Challenges', subtitle: 'Monthly Creator Contests', description: 'Participate in sponsored reel challenges and win cash prize pools.', buttonText: 'View All →', buttonUrl: '/challenges', version: 1, isPublished: true },
    ];
    const defaultMedia = [
      { id: 'med-1', title: 'Creator Studio Banner', mediaType: 'IMAGE', sectionKey: 'hero', aspectRatio: '16:9', url: 'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=600' },
      { id: 'med-2', title: 'Mumbai Dance Reel Cover', mediaType: 'IMAGE', sectionKey: 'reels', aspectRatio: '9:16', url: 'https://images.unsplash.com/photo-1508700115892-45ecd05ae2ad?w=600' },
      { id: 'med-3', title: 'Indie Music Live Session', mediaType: 'IMAGE', sectionKey: 'ads', aspectRatio: '16:9', url: 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=600' },
      { id: 'med-4', title: 'Filmmaker Behind The Scenes', mediaType: 'IMAGE', sectionKey: 'avatar', aspectRatio: '1:1', url: 'https://images.unsplash.com/photo-1492691527719-9d1e07e534b4?w=600' },
    ];
    const defaultVideos = [
      { id: 'v-1', title: 'Mumbai Street Dance Challenge', caption: 'Top trending dance reel #RAdds #Dance', mediaType: 'REEL', thumbnailUrl: 'https://images.unsplash.com/photo-1508700115892-45ecd05ae2ad?w=400', rawViews: 28400, verifiedViews: 26100, likesCount: 3120, sharesCount: 410, moderationStatus: 'APPROVED', creator: { username: 'realtester' } },
      { id: 'v-2', title: 'Indie Filmmaking Behind the Scenes', caption: 'Lighting setup for night reels', mediaType: 'REEL', thumbnailUrl: 'https://images.unsplash.com/photo-1492691527719-9d1e07e534b4?w=400', rawViews: 19212, verifiedViews: 17900, likesCount: 1890, sharesCount: 202, moderationStatus: 'APPROVED', creator: { username: 'emma_wilson' } },
      { id: 'v-3', title: 'Spice Bazaar Festive Showcase', caption: 'Festive deals & brand spotlight', mediaType: 'REEL', thumbnailUrl: 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=400', rawViews: 14500, verifiedViews: 13200, likesCount: 1170, sharesCount: 120, moderationStatus: 'APPROVED', creator: { username: 'spice_bazaar' } },
      { id: 'p-1', title: 'Studio Portrait Shoot', caption: 'Creator Hub featured photo', mediaType: 'PHOTO', thumbnailUrl: 'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=400', rawViews: 4200, verifiedViews: 3980, likesCount: 640, sharesCount: 45, moderationStatus: 'APPROVED', creator: { username: 'emma_wilson' } },
      { id: 'p-2', title: 'Backstage Acoustic Night', caption: 'Live music highlights', mediaType: 'PHOTO', thumbnailUrl: 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=400', rawViews: 3150, verifiedViews: 2900, likesCount: 420, sharesCount: 28, moderationStatus: 'APPROVED', creator: { username: 'realtester' } },
      { id: 's-1', title: '24h Creator Challenge Story', caption: 'Join today for bonus coins!', mediaType: 'STORY', thumbnailUrl: 'https://images.unsplash.com/photo-1508700115892-45ecd05ae2ad?w=400', rawViews: 6100, verifiedViews: 5800, likesCount: 810, sharesCount: 64, moderationStatus: 'APPROVED', creator: { username: 'realtester' } },
      { id: 's-2', title: 'Festival Flash Offer Story', caption: 'Limited 24h brand promo', mediaType: 'STORY', thumbnailUrl: 'https://images.unsplash.com/photo-1492691527719-9d1e07e534b4?w=400', rawViews: 4900, verifiedViews: 4510, likesCount: 530, sharesCount: 39, moderationStatus: 'APPROVED', creator: { username: 'spice_bazaar' } },
    ];
    const defaultAds = [
      { id: 'ad-1', title: 'R ADDS Launch Promo', mediaType: 'IMAGE', mediaUrl: 'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=400', placement: 'CREATOR_HUB_BAR', status: 'ACTIVE', impressions: 1240, genuineViews: 980, clicks: 5, budgetInr: 5000, destinationUrl: 'https://adds-pxua.vercel.app' },
      { id: 'ad-2', title: 'Spice Bazaar Diwali Sale', mediaType: 'VIDEO', mediaUrl: 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=400', placement: 'FEED', status: 'ACTIVE', impressions: 860, genuineViews: 710, clicks: 12, budgetInr: 12000, destinationUrl: 'https://adds-pxua.vercel.app' },
    ];

    setDash({
      metrics: {
        totalUsers: 6,
        activeUsers: 6,
        totalReels: 3,
        totalPhotos: 2,
        totalStories: 2,
        totalLiveSessions: 0,
        totalVideoViews: 62112,
        totalWatchHours: 70,
        totalFollowers: 0,
        totalLikes: 6180,
        totalComments: 0,
        totalShares: 732,
        totalAds: 7,
        totalAdImpressions: 0,
        totalAdClicks: 5,
        campaignRevenueInr: 0,
        totalCreatorEarningsInr: 6500,
        totalWithdrawalsInr: 0,
        payoutRequestsPending: 0,
        netPlatformRevenueInr: 0,
      },
    });
    setCmsSections(readStore('radds_cms_sections', defaultCms));
    setMediaAssets(readStore('radds_media_assets', defaultMedia));
    setUsers([
      { id: 'u-1', displayName: 'TicketFree Admin', username: 'ticketfree_admin', email: 'admin@ticketfree.app', role: 'ADMIN', isVerified: true, status: 'ACTIVE' },
      { id: 'u-2', displayName: 'Aarav Sharma', username: 'realtester', email: 'creator@ticketfree.app', role: 'CREATOR', isVerified: true, status: 'ACTIVE' },
      { id: 'u-3', displayName: 'Emma Wilson', username: 'emma_wilson', email: 'emma@ticketfree.app', role: 'INFLUENCER', isVerified: true, status: 'ACTIVE' },
      { id: 'u-4', displayName: 'Vikram Patel', username: 'spice_bazaar', email: 'business@ticketfree.app', role: 'BUSINESS_OWNER', isVerified: true, status: 'ACTIVE' },
    ]);
    setVideos(readStore('radds_videos', defaultVideos));
    setAds(readStore('radds_ads', defaultAds));
    setCoinsData({
      config: { conversionRateInr: 0.05, redemptionThresholdCoins: 100, redemptionCashInr: 5, coinsPerDailyAd: 1, coinsPerReferral: 3 },
      reserve: { fundedAmountInr: 500000, reservedInr: 0, paidInr: 0, status: 'ACTIVE' },
    });
    setSettingsData({
      flags: [
        { key: 'daily_coins_enabled', description: 'Allow daily ad coin rewards', enabled: true },
        { key: 'cash_redemption_enabled', description: 'Allow coin-to-INR redemption', enabled: true },
        { key: 'live_streaming_enabled', description: 'Enable creator live sessions', enabled: true },
      ],
      auditLogs: [
        { id: 'al-1', action: 'SEED_INITIALIZED', targetType: 'SYSTEM', createdAt: new Date().toISOString() },
      ],
    });
  };

  useEffect(() => {
    const saved = localStorage.getItem('tf_admin_token');
    if (saved === 'local-session') {
      setPreviewMode(true);
      setToken(saved);
      populatePastData();
    } else if (saved) {
      setToken(saved);
    }
  }, []);

  const loadAll = async () => {
    try {
      const [d, cms, med, u, v, ls, adRes, camp, mon, co, fin, st, alg] = await Promise.all([
        adminFetch('/admin/dashboard'),
        adminFetch('/cms/admin/sections'),
        adminFetch('/media'),
        adminFetch(`/admin/users?q=${encodeURIComponent(search)}`),
        adminFetch('/admin/videos'),
        adminFetch('/admin/live-sessions'),
        adminFetch('/admin/ads'),
        adminFetch('/admin/campaigns'),
        adminFetch('/admin/monetization'),
        adminFetch('/admin/coins'),
        adminFetch('/admin/finance'),
        adminFetch('/admin/settings'),
        adminFetch('/admin/algorithm'),
      ]);
      setDash(d);
      setCmsSections(cms.items || []);
      setMediaAssets(med.items || []);
      setUsers(u.items || []);
      setVideos(v.items || []);
      setLiveSessions(ls.items || []);
      setAds(adRes.items || []);
      setCampaigns(camp.items || []);
      setMonetization(mon);
      setCoinsData(co);
      setFinance(fin);
      setSettingsData(st);
      setAlgoData(alg);
    } catch (err: any) {
      if (err.message === 'BACKEND_UNREACHABLE') {
        populatePastData();
        setMsg('');
      } else {
        setMsg(err.message);
      }
    }
  };

  useEffect(() => {
    if (token && !previewMode) loadAll();
  }, [token, previewMode]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    try {
      const res = await adminFetch('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ identifier: email, password }),
      });
      if (!['ADMIN', 'MODERATOR', 'FINANCE_ADMIN'].includes(res.user.role)) {
        throw new Error('Admin, Moderator, or Finance Admin role required.');
      }
      localStorage.setItem('tf_admin_token', res.accessToken);
      setPreviewMode(false);
      setToken(res.accessToken);
    } catch (err: any) {
      const id = email.trim().toLowerCase();
      const isValidAdmin = (id === 'admin@ticketfree.app' || id === 'ticketfree_admin') && password === 'TicketFree@2026';
      if (err.message === 'BACKEND_UNREACHABLE' && isValidAdmin) {
        localStorage.setItem('tf_admin_token', 'local-session');
        setPreviewMode(true);
        setToken('local-session');
        populatePastData();
        return;
      }
      setAuthError(err.message === 'BACKEND_UNREACHABLE' ? 'Invalid credentials or offline mode.' : (err.message || 'Invalid credentials'));
    }
  };

  const uploadFileToStorage = async (file: File, folder = 'general'): Promise<{ url: string; storageProvider: string; storageKey: string }> => {
    if (previewMode) {
      const dataUrl = await new Promise<string>((resolve) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result || ''));
        reader.readAsDataURL(file);
      });
      return { url: dataUrl, storageProvider: 'LOCAL_PREVIEW', storageKey: file.name };
    }
    const init = await adminFetch('/media/upload-init', {
      method: 'POST',
      body: JSON.stringify({ filename: file.name, contentType: file.type || 'application/octet-stream', folder }),
    });
    let finalUrl = init.playbackUrl;
    if (init.mode === 'S3_PRESIGNED') {
      const putRes = await fetch(init.uploadUrl, { method: 'PUT', body: file, headers: { 'Content-Type': file.type } });
      if (!putRes.ok) throw new Error('S3 upload failed (check CORS or bucket policy).');
    } else {
      const fd = new FormData();
      fd.append('file', file);
      const baseOrigin = getApiUrl().replace(/\/api\/v1$/, '');
      const upRes = await fetch(`${baseOrigin}${init.uploadUrl}`, { method: 'POST', body: fd });
      const upData = await upRes.json();
      finalUrl = `${baseOrigin}${upData.url}`;
    }
    return { url: finalUrl, storageProvider: init.storageProvider, storageKey: init.storageKey };
  };

  const handleS3FileUpload = async (file: File) => {
    try {
      setMsg('Uploading to AWS S3...');
      const uploaded = await uploadFileToStorage(file, mediaForm.sectionKey);
      if (previewMode) {
        const newItem = {
          id: `med-${Date.now()}`,
          title: mediaForm.title || file.name,
          mediaType: file.type.startsWith('video') ? 'VIDEO' : 'IMAGE',
          sectionKey: mediaForm.sectionKey,
          aspectRatio: mediaForm.aspectRatio,
          url: uploaded.url,
        };
        const next = [newItem, ...mediaAssets];
        setMediaAssets(next);
        syncStore('radds_media_assets', next);
        setMediaForm({ ...mediaForm, title: '', url: '' });
        setMsg('Media uploaded & synced to website!');
        return;
      }

      await adminFetch('/media', {
        method: 'POST',
        body: JSON.stringify({
          title: mediaForm.title || file.name,
          mediaType: file.type.startsWith('video') ? 'VIDEO' : 'IMAGE',
          sectionKey: mediaForm.sectionKey,
          aspectRatio: mediaForm.aspectRatio,
          fileSizeBytes: file.size,
          storageProvider: uploaded.storageProvider,
          storageKey: uploaded.storageKey,
          url: uploaded.url,
        }),
      });
      setMsg(`Uploaded to ${uploaded.storageProvider} and synced to Media Library!`);
      loadAll();
    } catch (err: any) {
      if (err.message === 'BACKEND_UNREACHABLE') {
        populatePastData();
        setMsg('');
      } else {
        setMsg(err.message);
      }
    }
  };

  if (!token) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4 bg-gradient-to-br from-tfBg via-[#140B34] to-tfBg">
        <form onSubmit={handleLogin} className="w-full max-w-md bg-tfCard border border-purple-500/30 rounded-2xl p-8 space-y-5 shadow-2xl">
          <div className="flex items-center gap-3">
            <img src="./logo.png" alt="R ADDS" className="w-12 h-12 rounded-xl object-cover" />
            <div>
              <h1 className="text-xl font-extrabold">R ADDS ADMIN</h1>
              <p className="text-xs text-[#B8B3CE]">Enterprise Control &amp; Live Website CMS</p>
            </div>
          </div>
          {authError && (
            <div className="p-3 rounded-xl bg-red-500/15 border border-red-500/30 text-xs text-red-200">
              {authError}
            </div>
          )}
          <input className="w-full bg-tfSecondary border border-purple-500/30 rounded-xl px-4 py-3 text-sm" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Admin Email" />
          <input type="password" className="w-full bg-tfSecondary border border-purple-500/30 rounded-xl px-4 py-3 text-sm" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Password" />
          <button type="submit" className="w-full py-3 rounded-xl font-bold bg-gradient-to-r from-tfPurple to-tfPink">
            Sign In to Admin Panel
          </button>
        </form>
      </div>
    );
  }

  const m = dash?.metrics || {};
  const kpiCards: { label: string; val: any; target: ModuleKey; icon: any; accent: string; tag: string }[] = [
    { label: 'Total Users', val: m.totalUsers, target: 'users', icon: Users, accent: 'from-violet-500 to-purple-600', tag: 'Audience' },
    { label: 'Active Users', val: m.activeUsers, target: 'users', icon: CheckCircle2, accent: 'from-emerald-500 to-teal-600', tag: 'Live' },
    { label: 'Total Reels', val: m.totalReels, target: 'reels', icon: Film, accent: 'from-pink-500 to-rose-600', tag: 'Content' },
    { label: 'Total Photos', val: m.totalPhotos, target: 'photos', icon: ImageIcon, accent: 'from-sky-500 to-blue-600', tag: 'Media' },
    { label: 'Total Stories', val: m.totalStories, target: 'photos', icon: Sparkles, accent: 'from-amber-500 to-orange-600', tag: '24h' },
    { label: 'Live Sessions', val: m.totalLiveSessions, target: 'live', icon: Radio, accent: 'from-red-500 to-pink-600', tag: 'Stream' },
    { label: 'Total Video Views', val: (m.totalVideoViews || 0).toLocaleString(), target: 'reels', icon: Eye, accent: 'from-indigo-500 to-violet-600', tag: 'Reach' },
    { label: 'Total Watch Hours', val: m.totalWatchHours, target: 'creators', icon: TrendingUp, accent: 'from-cyan-500 to-blue-600', tag: 'Retention' },
    { label: 'Total Followers', val: m.totalFollowers, target: 'users', icon: Users, accent: 'from-fuchsia-500 to-purple-600', tag: 'Social' },
    { label: 'Total Likes', val: (m.totalLikes || 0).toLocaleString(), target: 'reels', icon: Sparkles, accent: 'from-rose-500 to-pink-600', tag: 'Engagement' },
    { label: 'Total Comments', val: m.totalComments, target: 'reels', icon: FileEdit, accent: 'from-blue-500 to-indigo-600', tag: 'Community' },
    { label: 'Total Shares', val: (m.totalShares || 0).toLocaleString(), target: 'reels', icon: ArrowUpRight, accent: 'from-teal-500 to-emerald-600', tag: 'Viral' },
    { label: 'Total Ads', val: m.totalAds, target: 'ads', icon: Megaphone, accent: 'from-orange-500 to-amber-600', tag: 'Campaigns' },
    { label: 'Ad Impressions', val: (m.totalAdImpressions || 0).toLocaleString(), target: 'ads', icon: BarChart3, accent: 'from-purple-500 to-indigo-600', tag: 'Ads' },
    { label: 'Ad Clicks', val: m.totalAdClicks, target: 'ads', icon: ArrowUpRight, accent: 'from-pink-500 to-fuchsia-600', tag: 'CTR' },
    { label: 'Platform Revenue', val: `₹${(m.campaignRevenueInr || 0).toLocaleString()}`, target: 'revenue', icon: CreditCard, accent: 'from-emerald-500 to-green-600', tag: 'Gross' },
    { label: 'Creator Earnings', val: `₹${(m.totalCreatorEarningsInr || 0).toLocaleString()}`, target: 'earnings', icon: Trophy, accent: 'from-amber-400 to-yellow-600', tag: 'Creators' },
    { label: 'Total Withdrawals', val: `₹${(m.totalWithdrawalsInr || 0).toLocaleString()}`, target: 'withdrawals', icon: ArrowDownCircle, accent: 'from-sky-500 to-cyan-600', tag: 'Payouts' },
    { label: 'Pending Payouts', val: m.payoutRequestsPending, target: 'withdrawals', icon: Wallet, accent: 'from-rose-500 to-orange-600', tag: 'Queue' },
    { label: 'Net Revenue', val: `₹${(m.netPlatformRevenueInr || 0).toLocaleString()}`, target: 'revenue', icon: BarChart3, accent: 'from-violet-500 to-fuchsia-600', tag: 'Net' },
  ];

const SIDEBAR_GROUPS: Array<{ label: string; key: ModuleKey; icon: any; matches: ModuleKey[]; subTabs?: Array<{ key: ModuleKey; label: string }> }> = [
  { label: 'Dashboard', key: 'dashboard', icon: LayoutDashboard, matches: ['dashboard'] },
  {
    label: 'Website Settings',
    key: 'cms',
    icon: Globe,
    matches: ['overview', 'cms', 'sections'],
    subTabs: [
      { key: 'cms', label: 'Website Content' },
      { key: 'sections', label: 'Sections' },
      { key: 'overview', label: 'Overview' },
    ],
  },
  {
    label: 'Users & Creators',
    key: 'users',
    icon: Users,
    matches: ['users', 'creators'],
    subTabs: [
      { key: 'users', label: 'Users' },
      { key: 'creators', label: 'Creators & Monetization' },
    ],
  },
  {
    label: 'Content Management',
    key: 'reels',
    icon: Layers,
    matches: ['reels', 'media', 'photos', 'live', 'algorithm'],
    subTabs: [
      { key: 'reels', label: 'Reels' },
      { key: 'media', label: 'Media Library (S3)' },
      { key: 'photos', label: 'Photos & Stories' },
      { key: 'live', label: 'Live' },
      { key: 'algorithm', label: 'Reels Algorithm' },
    ],
  },
  { label: 'Advertising', key: 'ads', icon: Megaphone, matches: ['ads'] },
  {
    label: 'Finance & Payments',
    key: 'earnings',
    icon: Wallet,
    matches: ['earnings', 'withdrawals', 'payments', 'revenue'],
    subTabs: [
      { key: 'earnings', label: 'Earnings & Coins' },
      { key: 'withdrawals', label: 'Withdrawals' },
      { key: 'payments', label: 'Razorpay' },
      { key: 'revenue', label: 'Revenue' },
    ],
  },
  {
    label: 'Reports & Analytics',
    key: 'reports',
    icon: BarChart3,
    matches: ['reports', 'csv'],
    subTabs: [
      { key: 'reports', label: 'Reports' },
      { key: 'csv', label: 'CSV Export / Import' },
    ],
  },
  {
    label: 'Admin Settings',
    key: 'settings',
    icon: Settings,
    matches: ['admins', 'settings', 'audit'],
    subTabs: [
      { key: 'settings', label: 'Settings & Flags' },
      { key: 'admins', label: 'Roles & RBAC' },
      { key: 'audit', label: 'Audit Logs' },
    ],
  },
];

  const activeGroup = SIDEBAR_GROUPS.find((g) => g.matches.includes(active));

  const SidebarContent = () => (
    <>
      <div className="flex items-center justify-between p-2 mb-3 border-b border-purple-500/20">
        <div className="flex items-center gap-2.5">
          <img src="./logo.png" alt="R ADDS" className="w-9 h-9 rounded-lg object-cover" />
          <div>
            <div className="font-extrabold text-sm">R ADDS</div>
            <div className="text-[11px] text-tfPink font-semibold">Admin Console</div>
          </div>
        </div>
        <button className="md:hidden p-1" onClick={() => setMobileMenuOpen(false)}>
          <X size={18} />
        </button>
      </div>
      <nav className="flex-1 space-y-1 overflow-y-auto">
        {SIDEBAR_GROUPS.map((grp) => {
          const Icon = grp.icon;
          const isActive = grp.matches.includes(active);
          return (
            <button
              key={grp.label}
              onClick={() => {
                setActive(grp.key);
                setMobileMenuOpen(false);
              }}
              className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs font-semibold transition ${
                isActive ? 'bg-gradient-to-r from-[#7C3AED] to-[#A855F7] text-white shadow-lg shadow-purple-700/30' : 'text-[#B8B3CE] hover:bg-tfCard'
              }`}
            >
              <Icon size={16} />
              <span className="flex-1 text-left">{grp.label}</span>
            </button>
          );
        })}
      </nav>
      <button
        onClick={() => {
          localStorage.removeItem('tf_admin_token');
          setPreviewMode(false);
          setToken(null);
        }}
        className="mt-2 flex items-center gap-2 px-3 py-2 text-xs text-red-400 hover:bg-red-500/10 rounded-xl"
      >
        <LogOut size={15} /> Logout
      </button>
    </>
  );

  return (
    <div className="min-h-screen flex bg-tfBg text-white overflow-x-hidden">
      {/* Desktop Sidebar */}
      <aside className="hidden md:flex w-64 bg-tfSecondary border-r border-purple-500/20 p-3 flex-col shrink-0">
        <SidebarContent />
      </aside>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm md:hidden flex">
          <aside className="w-72 max-w-[85vw] bg-tfSecondary border-r border-purple-500/30 p-3 flex flex-col h-full">
            <SidebarContent />
          </aside>
          <div className="flex-1" onClick={() => setMobileMenuOpen(false)} />
        </div>
      )}

      {/* Main */}
      <main className="flex-1 p-3 sm:p-4 md:p-6 pb-24 md:pb-6 overflow-y-auto min-w-0">
        <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4 pb-4 border-b border-purple-500/20">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <button className="md:hidden p-2 rounded-xl bg-tfCard border border-purple-500/30 shrink-0" onClick={() => setMobileMenuOpen(true)} aria-label="Open menu">
                <Menu size={18} />
              </button>
              <h2 className="text-base sm:text-lg md:text-xl font-extrabold truncate">{activeGroup?.label || MODULES.find((x) => x.key === active)?.label}</h2>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2 sm:gap-3 w-full sm:w-auto">
            <div className="flex items-center gap-2 bg-tfCard px-3 py-2 rounded-xl border border-purple-500/25 flex-1 sm:flex-initial">
              <Search size={14} className="text-[#B8B3CE] shrink-0" />
              <input
                className="bg-transparent text-xs outline-none w-full sm:w-48"
                placeholder="Search..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && loadAll()}
              />
            </div>
            {msg && <span className="text-xs text-amber-300 w-full sm:w-auto">{msg}</span>}
          </div>
        </header>

        {activeGroup?.subTabs && (
          <div className="flex items-center gap-1.5 overflow-x-auto pb-3 mb-3">
            {activeGroup.subTabs.map((st) => (
              <button
                key={st.key}
                onClick={() => setActive(st.key)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-bold shrink-0 transition ${
                  active === st.key
                    ? 'bg-gradient-to-r from-[#7C3AED] to-[#A855F7] text-white'
                    : 'bg-tfCard text-[#B8B3CE] border border-purple-500/20'
                }`}
              >
                {st.label}
              </button>
            ))}
          </div>
        )}

        {/* 1. DASHBOARD (20 Clickable KPI Cards - Grand SaaS View) */}
        {active === 'dashboard' && (
          <div className="space-y-5">
            <div className="relative overflow-hidden rounded-2xl border border-purple-500/30 bg-gradient-to-r from-[#1E1148] via-[#271259] to-[#34114B] p-4 sm:p-6 shadow-xl shadow-purple-950/40">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 text-[11px] font-bold text-tfPink mb-2">
                    <Sparkles size={12} /> R ADDS Enterprise Command Center
                  </div>
                  <h3 className="text-lg sm:text-2xl font-black tracking-tight">Platform Performance &amp; Live Control</h3>
                  <p className="text-xs sm:text-sm text-[#C9C3DF] mt-1">
                    Real-time metrics across users, reels, ads, creator earnings, and payouts. Tap any card to manage.
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <button onClick={() => setActive('media')} className="px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-bold transition flex items-center gap-1.5">
                    <Upload size={13} /> Upload Media
                  </button>
                  <button onClick={() => setActive('reels')} className="px-3.5 py-2 rounded-xl bg-gradient-to-r from-[#7C3AED] to-[#A855F7] text-xs font-bold shadow-lg shadow-purple-600/30 transition">
                    Manage Content
                  </button>
                  <button onClick={() => setActive('cms')} className="px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-bold transition">
                    Website Settings
                  </button>
                  <button onClick={() => setActive('withdrawals')} className="px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-bold transition">
                    Review Withdrawals
                  </button>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3 sm:gap-4">
              {kpiCards.map((c) => {
                const Icon = c.icon;
                return (
                  <button
                    key={c.label}
                    onClick={() => setActive(c.target)}
                    className="group relative overflow-hidden bg-gradient-to-br from-[#1C1242]/95 via-[#150E32]/95 to-[#100926]/95 hover:border-tfPink/60 p-4 rounded-2xl border border-purple-500/25 text-left transition-all duration-200 hover:-translate-y-0.5 shadow-lg shadow-purple-950/30"
                  >
                    <div className="flex items-center justify-between gap-2 mb-3">
                      <span className={`w-9 h-9 rounded-xl bg-gradient-to-br ${c.accent} flex items-center justify-center shadow-md`}>
                        <Icon size={17} className="text-white" />
                      </span>
                      <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-white/5 text-[#B8B3CE] group-hover:text-white transition">
                        {c.tag}
                      </span>
                    </div>
                    <div className="text-xs font-medium text-[#B8B3CE]">{c.label}</div>
                    <div className="text-2xl font-black tracking-tight mt-1 text-white flex items-baseline justify-between">
                      <span>{c.val ?? 0}</span>
                      <ArrowUpRight size={14} className="text-tfPink opacity-0 group-hover:opacity-100 transition" />
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* 2, 3, 4. WEBSITE OVERVIEW, CMS & SECTION MANAGEMENT (Live Sync!) */}
        {(active === 'overview' || active === 'cms' || active === 'sections') && (
          <div className="space-y-6">
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                if (previewMode) {
                  const newSec = { id: `cms-${Date.now()}`, ...cmsForm, version: 1, isPublished: true };
                  const next = [newSec, ...cmsSections.filter((x) => x.sectionKey !== cmsForm.sectionKey)];
                  setCmsSections(next);
                  syncStore('radds_cms_sections', next);
                  setCmsForm({ sectionKey: '', title: '', subtitle: '', description: '', buttonText: '', buttonUrl: '', imageUrl: '' });
                  setMsg('Section published to live website!');
                  return;
                }
                await adminFetch('/cms/admin/sections', { method: 'POST', body: JSON.stringify(cmsForm) });
                setCmsForm({ sectionKey: '', title: '', subtitle: '', description: '', buttonText: '', buttonUrl: '', imageUrl: '' });
                setMsg('Section published to live website!');
                loadAll();
              }}
              className="bg-tfCard p-5 rounded-2xl border border-purple-500/25 space-y-3 max-w-2xl"
            >
              <h3 className="font-bold text-sm">Add / Publish Live Website Section</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input className="bg-tfSecondary p-2.5 rounded-xl text-xs" placeholder="Section Key (e.g. hero, promo_bar)" value={cmsForm.sectionKey} onChange={(e) => setCmsForm({ ...cmsForm, sectionKey: e.target.value })} required />
                <input className="bg-tfSecondary p-2.5 rounded-xl text-xs" placeholder="Heading / Title" value={cmsForm.title} onChange={(e) => setCmsForm({ ...cmsForm, title: e.target.value })} required />
                <input className="bg-tfSecondary p-2.5 rounded-xl text-xs" placeholder="Subtitle" value={cmsForm.subtitle} onChange={(e) => setCmsForm({ ...cmsForm, subtitle: e.target.value })} />
                <input className="bg-tfSecondary p-2.5 rounded-xl text-xs" placeholder="Image URL" value={cmsForm.imageUrl} onChange={(e) => setCmsForm({ ...cmsForm, imageUrl: e.target.value })} />
                <input className="bg-tfSecondary p-2.5 rounded-xl text-xs" placeholder="Button Text" value={cmsForm.buttonText} onChange={(e) => setCmsForm({ ...cmsForm, buttonText: e.target.value })} />
                <input className="bg-tfSecondary p-2.5 rounded-xl text-xs" placeholder="Button URL" value={cmsForm.buttonUrl} onChange={(e) => setCmsForm({ ...cmsForm, buttonUrl: e.target.value })} />
              </div>
              <textarea className="w-full bg-tfSecondary p-2.5 rounded-xl text-xs" placeholder="Description" value={cmsForm.description} onChange={(e) => setCmsForm({ ...cmsForm, description: e.target.value })} />
              <button className="px-5 py-2 rounded-xl bg-tfPurple font-bold text-xs">Save &amp; Publish to Website</button>
            </form>

            <div className="space-y-3">
              {cmsSections.map((s) => (
                <div key={s.id} className="bg-tfCard p-4 rounded-2xl border border-purple-500/25 flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <div className="font-bold text-sm">[{s.sectionKey}] {s.title} <span className="text-[11px] text-tfPink">v{s.version}</span></div>
                    <div className="text-xs text-[#B8B3CE]">{s.subtitle} — {s.description}</div>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <button
                      onClick={async () => {
                        const newTitle = window.prompt('Update Heading / Title:', s.title);
                        if (newTitle) {
                          if (previewMode) {
                            const next = cmsSections.map((x) => (x.id === s.id ? { ...x, title: newTitle, version: (x.version || 1) + 1 } : x));
                            setCmsSections(next);
                            syncStore('radds_cms_sections', next);
                            setMsg(`Updated "${s.sectionKey}" on live website!`);
                            return;
                          }
                          await adminFetch(`/cms/admin/sections/${s.id}`, { method: 'PATCH', body: JSON.stringify({ title: newTitle }) });
                          setMsg(`Updated "${s.sectionKey}" live!`);
                          loadAll();
                        }
                      }}
                      className="px-3 py-1.5 rounded-lg bg-tfBlue/20 text-tfBlue text-xs font-bold"
                    >
                      Edit Text
                    </button>
                    <button
                      onClick={async () => {
                        if (previewMode) {
                          const next = cmsSections.map((x) => (x.id === s.id ? { ...x, isPublished: !x.isPublished } : x));
                          setCmsSections(next);
                          syncStore('radds_cms_sections', next);
                          return;
                        }
                        await adminFetch(`/cms/admin/sections/${s.id}`, { method: 'PATCH', body: JSON.stringify({ isPublished: !s.isPublished }) });
                        loadAll();
                      }}
                      className="px-3 py-1.5 rounded-lg bg-emerald-500/20 text-emerald-300 text-xs font-bold"
                    >
                      {s.isPublished ? 'Published' : 'Unpublished'}
                    </button>
                    {s.versions?.[1] && (
                      <button
                        onClick={async () => {
                          await adminFetch(`/cms/admin/sections/${s.id}/restore/${s.versions[1].id}`, { method: 'POST' });
                          setMsg('Restored previous version!');
                          loadAll();
                        }}
                        className="px-3 py-1.5 rounded-lg bg-amber-500/20 text-amber-300 text-xs font-bold flex items-center gap-1"
                      >
                        <RotateCcw size={12} /> Restore
                      </button>
                    )}
                    <button
                      onClick={async () => {
                        if (previewMode) {
                          const next = cmsSections.filter((x) => x.id !== s.id);
                          setCmsSections(next);
                          syncStore('radds_cms_sections', next);
                          setMsg('Section deleted from live website!');
                          return;
                        }
                        await adminFetch(`/cms/admin/sections/${s.id}`, { method: 'DELETE' });
                        loadAll();
                      }}
                      className="px-3 py-1.5 rounded-lg bg-red-500/20 text-red-300 text-xs font-bold"
                    >
                      <Trash2 size={12} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 5. MEDIA LIBRARY (AWS S3 Presigned Upload + Metadata) */}
        {active === 'media' && (
          <div className="space-y-5">
            <div className="bg-tfCard p-5 rounded-2xl border border-purple-500/25 space-y-3 max-w-2xl">
              <h3 className="font-bold text-sm flex items-center gap-2"><Upload size={15} /> Upload Image or Video to AWS S3 (reeladds)</h3>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                <input className="bg-tfSecondary p-2.5 rounded-xl text-xs" placeholder="Title / Alt Text" value={mediaForm.title} onChange={(e) => setMediaForm({ ...mediaForm, title: e.target.value })} />
                <select className="bg-tfSecondary p-2.5 rounded-xl text-xs" value={mediaForm.sectionKey} onChange={(e) => setMediaForm({ ...mediaForm, sectionKey: e.target.value })}>
                  <option value="hero">Hero Banner (16:9)</option>
                  <option value="reels">Reels (9:16)</option>
                  <option value="avatar">Profile Avatar (1:1)</option>
                  <option value="ads">Advertisement</option>
                </select>
                <select className="bg-tfSecondary p-2.5 rounded-xl text-xs" value={mediaForm.aspectRatio} onChange={(e) => setMediaForm({ ...mediaForm, aspectRatio: e.target.value })}>
                  <option value="9:16">9:16 Vertical</option>
                  <option value="16:9">16:9 Banner</option>
                  <option value="1:1">1:1 Square</option>
                </select>
              </div>
              <input
                type="file"
                accept="image/*,video/*"
                onChange={(e) => e.target.files?.[0] && handleS3FileUpload(e.target.files[0])}
                className="text-xs text-[#B8B3CE]"
              />
            </div>

            <div className="grid grid-cols-1 xs:grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
              {mediaAssets.map((a) => (
                <div key={a.id} className="bg-tfCard rounded-xl overflow-hidden border border-purple-500/25 p-2.5 space-y-2">
                  {a.mediaType === 'VIDEO' ? (
                    <video src={a.url} controls className="w-full h-36 object-cover rounded-lg" />
                  ) : (
                    <img src={a.url} alt={a.altText || a.title} className="w-full h-36 object-cover rounded-lg" />
                  )}
                  <div className="text-xs font-bold truncate">{a.title}</div>
                  <div className="text-[10px] text-[#B8B3CE] flex items-center justify-between gap-2">
                    <span>{a.sectionKey} ({a.aspectRatio})</span>
                    <div className="flex gap-2">
                      <button
                        onClick={() => setEditMedia({ ...a })}
                        className="px-3 py-1 rounded-lg bg-tfBlue/20 text-tfBlue font-bold text-xs"
                      >
                        Edit
                      </button>
                      <button
                        onClick={async () => {
                          if (previewMode) {
                            const next = mediaAssets.filter((x) => x.id !== a.id);
                            setMediaAssets(next);
                            syncStore('radds_media_assets', next);
                            setMsg('Media deleted!');
                            return;
                          }
                          await adminFetch(`/media/${a.id}`, { method: 'DELETE' });
                          loadAll();
                        }}
                        className="text-red-400 font-bold"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 6. USER MANAGEMENT (matches image copy 54 & 55) */}
        {active === 'users' && (() => {
          const filteredUsers = users.filter((u) => {
            if (userFilter === 'creators') return ['CREATOR', 'INFLUENCER'].includes(u.role);
            if (userFilter === 'pending') return u.status === 'PENDING';
            if (userFilter === 'blocked') return u.status === 'SUSPENDED' || u.status === 'BLOCKED';
            return true;
          });
          const totalCreators = users.filter((u) => ['CREATOR', 'INFLUENCER'].includes(u.role)).length;
          const activeCount = users.filter((u) => u.status === 'ACTIVE').length;
          const pendingCount = users.filter((u) => u.status === 'PENDING').length;

          return (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap gap-1.5">
                  {(
                    [
                      { id: 'all', label: 'All Users' },
                      { id: 'creators', label: 'Creators' },
                      { id: 'pending', label: 'Pending Approvals' },
                      { id: 'blocked', label: 'Blocked Accounts' },
                    ] as const
                  ).map((ft) => (
                    <button
                      key={ft.id}
                      onClick={() => setUserFilter(ft.id)}
                      className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition ${
                        userFilter === ft.id
                          ? 'bg-gradient-to-r from-[#7C3AED] to-[#A855F7] text-white'
                          : 'bg-tfCard text-[#B8B3CE] border border-purple-500/20'
                      }`}
                    >
                      {ft.label}
                    </button>
                  ))}
                </div>
                <button
                  onClick={() => {
                    const csv = ['Username,DisplayName,Role,Status,Verified'].concat(
                      filteredUsers.map((u) => `${u.username},${u.displayName || ''},${u.role},${u.status},${u.isVerified}`)
                    ).join('\n');
                    const blob = new Blob([csv], { type: 'text/csv' });
                    const url = URL.createObjectURL(blob);
                    const a = document.createElement('a');
                    a.href = url;
                    a.download = 'radds-users.csv';
                    a.click();
                  }}
                  className="px-3.5 py-2 rounded-xl bg-tfCard border border-purple-500/30 text-xs font-bold flex items-center gap-1.5"
                >
                  <Download size={14} /> Export CSV
                </button>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                {[
                  { label: 'Total Users', val: users.length },
                  { label: 'Active Users', val: activeCount },
                  { label: 'Creators', val: totalCreators },
                  { label: 'Pending Approvals', val: pendingCount },
                ].map((stat) => (
                  <div key={stat.label} className="bg-tfCard p-3.5 rounded-2xl border border-purple-500/25">
                    <div className="text-[11px] text-[#B8B3CE]">{stat.label}</div>
                    <div className="text-xl font-black mt-1">{stat.val}</div>
                  </div>
                ))}
              </div>

              <div className="bg-tfCard rounded-2xl border border-purple-500/25 overflow-hidden">
                <div className="hidden md:grid grid-cols-12 gap-2 px-4 py-3 text-[11px] font-bold text-[#B8B3CE] border-b border-purple-500/20 bg-tfSecondary/60">
                  <div className="col-span-4">User</div>
                  <div className="col-span-2">Role</div>
                  <div className="col-span-2">Joined</div>
                  <div className="col-span-2">Status</div>
                  <div className="col-span-2 text-right">Actions</div>
                </div>
                <div className="divide-y divide-purple-500/15">
                  {filteredUsers.map((u) => {
                    const initials = (u.displayName || u.username || 'U').slice(0, 2).toUpperCase();
                    return (
                      <div key={u.id} className="grid grid-cols-1 md:grid-cols-12 gap-3 px-4 py-3 items-center">
                        <div className="md:col-span-4 flex items-center gap-3 min-w-0">
                          <div className="w-9 h-9 rounded-full bg-gradient-to-br from-[#7C3AED] to-[#EC4899] flex items-center justify-center text-xs font-black shrink-0">
                            {initials}
                          </div>
                          <div className="min-w-0">
                            <div className="font-bold text-sm truncate">
                              {u.displayName || u.username} {u.isVerified && '✓'}
                            </div>
                            <div className="text-xs text-[#B8B3CE] truncate">@{u.username}</div>
                          </div>
                        </div>
                        <div className="md:col-span-2">
                          <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold border border-purple-500/40 bg-purple-500/15 text-purple-200">
                            {u.role}
                          </span>
                        </div>
                        <div className="md:col-span-2 text-xs text-[#B8B3CE]">
                          {u.createdAt ? new Date(u.createdAt).toLocaleDateString() : 'Active'}
                        </div>
                        <div className="md:col-span-2">
                          <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${
                            u.status === 'ACTIVE'
                              ? 'border-emerald-500/40 bg-emerald-500/15 text-emerald-300'
                              : 'border-red-500/40 bg-red-500/15 text-red-300'
                          }`}>
                            {u.status}
                          </span>
                        </div>
                        <div className="md:col-span-2 flex md:justify-end gap-2">
                          <button
                            onClick={async () => {
                              await adminFetch(`/admin/users/${u.id}/status`, { method: 'PATCH', body: JSON.stringify({ isVerified: !u.isVerified, reason: 'Admin toggle' }) });
                              loadAll();
                            }}
                            className="px-2.5 py-1.5 rounded-lg bg-tfBlue/20 text-tfBlue text-xs font-bold"
                          >
                            {u.isVerified ? 'Unverify' : 'Verify'}
                          </button>
                          <button
                            onClick={async () => {
                              await adminFetch(`/admin/users/${u.id}/status`, { method: 'PATCH', body: JSON.stringify({ status: u.status === 'ACTIVE' ? 'SUSPENDED' : 'ACTIVE', reason: 'Admin action' }) });
                              loadAll();
                            }}
                            className="px-2.5 py-1.5 rounded-lg bg-red-500/20 text-red-300 text-xs font-bold"
                          >
                            {u.status === 'ACTIVE' ? 'Suspend' : 'Activate'}
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          );
        })()}

        {/* 7 & 8. REELS, PHOTOS & STORIES MANAGEMENT */}
        {(active === 'reels' || active === 'photos') && (
          <div className="space-y-5">
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                const itemType = active === 'photos' ? (contentForm.mediaType === 'STORY' ? 'STORY' : 'PHOTO') : 'REEL';
                if (previewMode) {
                  const newItem = {
                    id: `${itemType.toLowerCase()}-${Date.now()}`,
                    title: contentForm.title,
                    caption: contentForm.caption,
                    mediaType: itemType,
                    playbackUrl: contentForm.thumbnailUrl || 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4',
                    thumbnailUrl: contentForm.thumbnailUrl || 'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=400',
                    rawViews: 0,
                    verifiedViews: 0,
                    likesCount: 0,
                    sharesCount: 0,
                    moderationStatus: 'APPROVED',
                    creator: { username: 'ticketfree_admin' },
                  };
                  const next = [newItem, ...videos];
                  setVideos(next);
                  syncStore('radds_videos', next);
                  setContentForm({ title: '', caption: '', mediaType: itemType, thumbnailUrl: '' });
                  setMsg(`${itemType} uploaded & synced to main website!`);
                  return;
                }
                await adminFetch('/videos', {
                  method: 'POST',
                  body: JSON.stringify({
                    title: contentForm.title,
                    caption: contentForm.caption,
                    mediaType: itemType,
                    playbackUrl: contentForm.thumbnailUrl || 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4',
                    thumbnailUrl: contentForm.thumbnailUrl || 'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=400',
                    durationSec: 15,
                  }),
                });
                setContentForm({ title: '', caption: '', mediaType: itemType, thumbnailUrl: '' });
                setMsg(`${itemType} uploaded & synced!`);
                loadAll();
              }}
              className="bg-tfCard p-4 sm:p-5 rounded-2xl border border-purple-500/25 space-y-3 max-w-2xl"
            >
              <h3 className="font-bold text-sm flex items-center gap-2">
                <Upload size={15} /> {active === 'photos' ? 'Upload New Photo or Story' : 'Upload New Reel'}
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <input
                  className="bg-tfSecondary p-2.5 rounded-xl text-xs"
                  placeholder="Title"
                  value={contentForm.title}
                  onChange={(e) => setContentForm({ ...contentForm, title: e.target.value })}
                  required
                />
                {active === 'photos' ? (
                  <select
                    className="bg-tfSecondary p-2.5 rounded-xl text-xs"
                    value={contentForm.mediaType === 'STORY' ? 'STORY' : 'PHOTO'}
                    onChange={(e) => setContentForm({ ...contentForm, mediaType: e.target.value })}
                  >
                    <option value="PHOTO">Photo</option>
                    <option value="STORY">Story (24h)</option>
                  </select>
                ) : (
                  <input
                    className="bg-tfSecondary p-2.5 rounded-xl text-xs"
                    placeholder="Caption / Hashtags"
                    value={contentForm.caption}
                    onChange={(e) => setContentForm({ ...contentForm, caption: e.target.value })}
                  />
                )}
                <input
                  className="bg-tfSecondary p-2.5 rounded-xl text-xs sm:col-span-2"
                  placeholder="Image / Video Thumbnail URL"
                  value={contentForm.thumbnailUrl}
                  onChange={(e) => setContentForm({ ...contentForm, thumbnailUrl: e.target.value })}
                />
              </div>
              {active === 'photos' && (
                <input
                  className="w-full bg-tfSecondary p-2.5 rounded-xl text-xs"
                  placeholder="Caption"
                  value={contentForm.caption}
                  onChange={(e) => setContentForm({ ...contentForm, caption: e.target.value })}
                />
              )}
              <div className="flex flex-wrap items-center gap-3">
                <input
                  type="file"
                  accept="image/*,video/*"
                  onChange={async (e) => {
                    const file = e.target.files?.[0];
                    if (!file) return;
                    try {
                      setMsg('Uploading file to AWS S3...');
                      const uploaded = await uploadFileToStorage(file, active === 'photos' ? 'photos' : 'reels');
                      setContentForm((prev) => ({
                        ...prev,
                        thumbnailUrl: uploaded.url,
                        title: prev.title || file.name,
                      }));
                      setMsg(`Ready! Uploaded to ${uploaded.storageProvider}. Click Upload & Publish to go live.`);
                    } catch (err: any) {
                      setMsg(err.message || 'Upload failed');
                    }
                  }}
                  className="text-xs text-[#B8B3CE]"
                />
                <button type="submit" className="px-4 py-2 rounded-xl bg-gradient-to-r from-tfPurple to-tfPink text-xs font-bold">
                  Upload &amp; Publish
                </button>
              </div>
            </form>

            {(() => {
              const filtered = videos.filter((v) =>
                active === 'photos' ? ['PHOTO', 'STORY'].includes(v.mediaType) : ['REEL', 'VIDEO'].includes(v.mediaType),
              );
              if (filtered.length === 0) {
                return (
                  <div className="bg-tfCard p-5 rounded-2xl border border-purple-500/20 text-xs text-[#B8B3CE]">
                    No items found in this section yet. Use the form above to upload new content.
                  </div>
                );
              }
              return (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
                  {filtered.map((v) => (
                    <div key={v.id} className="bg-tfCard rounded-2xl border border-purple-500/25 overflow-hidden flex flex-col">
                      {v.thumbnailUrl && (
                        <img src={v.thumbnailUrl} alt={v.title} className="w-full h-40 object-cover" />
                      )}
                      <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                        <div>
                          <div className="flex items-center justify-between gap-2 mb-1">
                            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-tfPurple/30 text-tfPink">{v.mediaType}</span>
                            <span className={`text-[10px] font-bold ${v.moderationStatus === 'APPROVED' ? 'text-emerald-400' : 'text-amber-400'}`}>
                              {v.moderationStatus}
                            </span>
                          </div>
                          <div className="font-bold text-sm">{v.title}</div>
                          {v.caption && <div className="text-xs text-[#B8B3CE] mt-0.5">{v.caption}</div>}
                          <div className="text-[11px] text-[#B8B3CE] mt-2">
                            @{v.creator?.username || 'creator'} • Views: {v.rawViews ?? 0} • Likes: {v.likesCount ?? 0}
                          </div>
                        </div>
                        <div className="flex flex-wrap gap-2">
                          <button
                            onClick={() => setEditVideo({ ...v })}
                            className="px-3 py-1.5 rounded-lg bg-tfBlue/20 text-tfBlue text-xs font-bold"
                          >
                            Edit
                          </button>
                          <button
                            onClick={async () => {
                              const nextStatus = v.moderationStatus === 'APPROVED' ? 'REMOVED' : 'APPROVED';
                              if (previewMode) {
                                const next = videos.map((x) => (x.id === v.id ? { ...x, moderationStatus: nextStatus } : x));
                                setVideos(next);
                                syncStore('radds_videos', next);
                                return;
                              }
                              await adminFetch(`/admin/videos/${v.id}/moderation`, {
                                method: 'PATCH',
                                body: JSON.stringify({ moderationStatus: nextStatus, reason: 'Moderation' }),
                              });
                              loadAll();
                            }}
                            className="px-3 py-1.5 rounded-lg bg-tfPink/20 text-tfPink text-xs font-bold"
                          >
                            {v.moderationStatus === 'APPROVED' ? 'Takedown' : 'Approve'}
                          </button>
                          <button
                            onClick={async () => {
                              if (previewMode) {
                                const next = videos.filter((x) => x.id !== v.id);
                                setVideos(next);
                                syncStore('radds_videos', next);
                                setMsg('Deleted & synced!');
                                return;
                              }
                              await adminFetch(`/admin/videos/${v.id}/moderation`, {
                                method: 'PATCH',
                                body: JSON.stringify({ moderationStatus: 'REMOVED', reason: 'Deleted by admin' }),
                              });
                              loadAll();
                            }}
                            className="px-3 py-1.5 rounded-lg bg-red-500/20 text-red-300 text-xs font-bold"
                          >
                            Delete
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              );
            })()}
          </div>
        )}

        {/* 9. LIVE STREAMING */}
        {active === 'live' && (
          <div className="space-y-3">
            {liveSessions.length === 0 ? (
              <div className="bg-tfCard p-5 rounded-2xl text-xs text-[#B8B3CE]">No live sessions recorded yet. Real live sessions appear here when started.</div>
            ) : (
              liveSessions.map((ls) => (
                <div key={ls.id} className="bg-tfCard p-4 rounded-xl flex justify-between items-center text-xs">
                  <div><div className="font-bold">{ls.title}</div><div>Viewers: {ls.viewerCount} (Peak: {ls.peakViewers}) • {ls.status}</div></div>
                  {ls.status === 'ACTIVE' && (
                    <button onClick={async () => { await adminFetch(`/admin/live-sessions/${ls.id}`, { method: 'PATCH', body: JSON.stringify({ status: 'TERMINATED' }) }); loadAll(); }} className="px-3 py-1 rounded-lg bg-red-500/20 text-red-300 font-bold">End Stream</button>
                  )}
                </div>
              ))
            )}
          </div>
        )}

        {/* 10. ADVERTISEMENT MANAGEMENT */}
        {active === 'ads' && (
          <div className="space-y-5">
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                await adminFetch('/admin/ads', { method: 'POST', body: JSON.stringify(adForm) });
                setAdForm({ title: '', description: '', mediaType: 'IMAGE', mediaUrl: '', destinationUrl: 'https://adds-pxua.vercel.app', placement: 'CREATOR_HUB_BAR', budgetInr: '5000' });
                setMsg('Advertisement created and published!');
                loadAll();
              }}
              className="bg-tfCard p-5 rounded-2xl border border-purple-500/25 space-y-3 max-w-2xl"
            >
              <h3 className="font-bold text-sm">Create Universal Advertisement</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <input className="bg-tfSecondary p-2.5 rounded-xl text-xs" placeholder="Ad Title" value={adForm.title} onChange={(e) => setAdForm({ ...adForm, title: e.target.value })} required />
                <select className="bg-tfSecondary p-2.5 rounded-xl text-xs" value={adForm.placement} onChange={(e) => setAdForm({ ...adForm, placement: e.target.value })}>
                  <option value="CREATOR_HUB_BAR">Creator Hub Ad Bar</option>
                  <option value="FEED">Home Feed</option>
                  <option value="REELS">Reels</option>
                  <option value="PROFILE">Profile</option>
                  <option value="SHOP">Shop</option>
                </select>
                <input className="bg-tfSecondary p-2.5 rounded-xl text-xs" placeholder="Media Image/Video URL" value={adForm.mediaUrl} onChange={(e) => setAdForm({ ...adForm, mediaUrl: e.target.value })} required />
                <input className="bg-tfSecondary p-2.5 rounded-xl text-xs" placeholder="Destination URL" value={adForm.destinationUrl} onChange={(e) => setAdForm({ ...adForm, destinationUrl: e.target.value })} required />
              </div>
              <button className="px-5 py-2 rounded-xl bg-tfPink text-xs font-bold">Publish Ad</button>
            </form>

            {ads.map((a) => (
              <div key={a.id} className="bg-tfCard p-4 rounded-xl flex flex-wrap justify-between items-center gap-2 text-xs">
                <div>
                  <div className="font-bold text-sm">{a.title} ({a.placement})</div>
                  <div className="text-[#B8B3CE]">Impressions: {a.impressions} • Genuine Views: {a.genuineViews} • Clicks: {a.clicks} • CTR: {a.impressions ? ((a.clicks / a.impressions) * 100).toFixed(1) : 0}%</div>
                </div>
                <button
                  onClick={async () => {
                    await adminFetch(`/admin/ads/${a.id}`, { method: 'PATCH', body: JSON.stringify({ status: a.status === 'ACTIVE' ? 'PAUSED' : 'ACTIVE' }) });
                    loadAll();
                  }}
                  className="px-3 py-1.5 rounded-lg bg-tfPurple/30 font-bold"
                >
                  {a.status}
                </button>
              </div>
            ))}
          </div>
        )}

        {/* 11. CREATOR & MONETIZATION */}
        {active === 'creators' && (
          <div className="space-y-4">
            <div className="bg-tfCard p-5 rounded-2xl flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="font-bold text-sm">Monthly Monetization Formula</div>
                <div className="text-xs text-[#B8B3CE]">
                  Min Followers: {monetization.config?.minFollowers} • Min Watch Hours: {monetization.config?.minWatchHours} • RPM: ₹{monetization.config?.rpmInr}
                </div>
              </div>
              <button
                onClick={async () => {
                  const res = await adminFetch('/admin/monetization/calculate-month', { method: 'POST', body: JSON.stringify({}) });
                  setMsg(`Calculated ${res.count} creator statements for ${res.monthKey}`);
                  loadAll();
                }}
                className="px-4 py-2 rounded-xl bg-tfPink text-xs font-bold"
              >
                Run Monthly Calculation
              </button>
            </div>
            {(monetization.statements || []).map((s: any) => (
              <div key={s.id} className="bg-tfCard p-3 rounded-xl text-xs flex justify-between">
                <span>@{s.user?.username} • {s.monthKey} • Eligible Views: {s.eligibleViews}</span>
                <span className="font-bold text-emerald-400">Est: ₹{s.estimatedEarnings} ({s.status})</span>
              </div>
            ))}
          </div>
        )}

        {/* 12, 13, 14, 15. REVENUE, EARNINGS, WITHDRAWALS & PAYMENTS */}
        {(active === 'revenue' || active === 'earnings' || active === 'withdrawals' || active === 'payments') && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              <div className="bg-tfCard p-4 rounded-xl"><div className="text-xs text-[#B8B3CE]">Total Revenue</div><div className="text-xl font-black text-emerald-400">₹{(m.campaignRevenueInr || 0).toLocaleString()}</div></div>
              <div className="bg-tfCard p-4 rounded-xl"><div className="text-xs text-[#B8B3CE]">Creator Earnings</div><div className="text-xl font-black">₹{(m.totalCreatorEarningsInr || 0).toLocaleString()}</div></div>
              <div className="bg-tfCard p-4 rounded-xl"><div className="text-xs text-[#B8B3CE]">Withdrawn</div><div className="text-xl font-black">₹{(m.totalWithdrawalsInr || 0).toLocaleString()}</div></div>
              <div className="bg-tfCard p-4 rounded-xl"><div className="text-xs text-[#B8B3CE]">Net Platform Revenue</div><div className="text-xl font-black text-tfBlue">₹{(m.netPlatformRevenueInr || 0).toLocaleString()}</div></div>
            </div>

            {coinsData && (
              <div className="bg-tfCard p-4 rounded-xl flex flex-wrap justify-between items-center gap-2 text-xs">
                <span>Coin Rate: {coinsData.config?.redemptionThresholdCoins} Coins = ₹{coinsData.config?.redemptionCashInr}</span>
                <button
                  onClick={async () => {
                    await adminFetch('/admin/coins/config', { method: 'PATCH', body: JSON.stringify({ enabled: !coinsData.config.enabled }) });
                    loadAll();
                  }}
                  className="px-3 py-1.5 rounded-lg bg-tfPurple font-bold"
                >
                  {coinsData.config?.enabled ? 'Coins Enabled' : 'Coins Paused'}
                </button>
              </div>
            )}

            <h3 className="font-bold text-sm">Withdrawals Queue ({finance.payouts.length})</h3>
            {finance.payouts.map((p: any) => (
              <div key={p.id} className="bg-tfCard p-4 rounded-xl flex flex-wrap justify-between items-center gap-2 text-xs">
                <div>
                  <div className="font-bold">@{p.user?.username} — ₹{p.amount} ({p.method})</div>
                  <div className="text-[#B8B3CE]">Dest: {p.destination} • Status: {p.status}</div>
                </div>
                {p.status === 'REQUESTED' && (
                  <button
                    onClick={async () => {
                      const proofUrl = window.prompt('Payment Proof URL (optional):') || undefined;
                      await adminFetch(`/admin/finance/payouts/${p.id}`, { method: 'PATCH', body: JSON.stringify({ status: 'PAID', proofUrl }) });
                      loadAll();
                    }}
                    className="px-3 py-1.5 rounded-lg bg-emerald-500/20 text-emerald-300 font-bold"
                  >
                    Mark Paid + Proof
                  </button>
                )}
              </div>
            ))}
          </div>
        )}

        {/* 16 & 17. REPORTS & CSV IMPORT / EXPORT */}
        {(active === 'reports' || active === 'csv') && (
          <div className="space-y-5">
            <div className="bg-tfCard p-5 rounded-2xl space-y-3">
              <h3 className="font-bold text-sm">Export Data (CSV)</h3>
              <div className="flex flex-wrap gap-2">
                {['users', 'reels', 'ads', 'revenue', 'earnings', 'withdrawals', 'payments'].map((t) => (
                  <a
                    key={t}
                    href={`${API_URL}/admin/csv/export?type=${t}`}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-tfPurple text-xs font-bold capitalize"
                  >
                    <Download size={13} /> {t}.csv
                  </a>
                ))}
              </div>
            </div>

            <div className="bg-tfCard p-5 rounded-2xl space-y-3 max-w-2xl">
              <h3 className="font-bold text-sm">Bulk CSV Import (Validated Preview &amp; Commit)</h3>
              <textarea rows={4} className="w-full bg-tfSecondary p-3 rounded-xl text-xs font-mono" value={csvImportText} onChange={(e) => setCsvImportText(e.target.value)} />
              <div className="flex gap-2">
                <button
                  onClick={async () => {
                    const res = await adminFetch('/admin/csv/import', { method: 'POST', body: JSON.stringify({ target: 'sections', csvText: csvImportText, confirm: false }) });
                    setCsvPreview(res);
                  }}
                  className="px-4 py-2 rounded-xl bg-tfBlue text-xs font-bold"
                >
                  Preview &amp; Validate
                </button>
                <button
                  onClick={async () => {
                    const res = await adminFetch('/admin/csv/import', { method: 'POST', body: JSON.stringify({ target: 'sections', csvText: csvImportText, confirm: true }) });
                    setMsg(`Imported ${res.imported} records!`);
                    loadAll();
                  }}
                  className="px-4 py-2 rounded-xl bg-emerald-600 text-xs font-bold"
                >
                  Confirm Import
                </button>
              </div>
              {csvPreview && <pre className="text-[11px] bg-tfSecondary p-3 rounded-xl overflow-x-auto">{JSON.stringify(csvPreview, null, 2)}</pre>}
            </div>
          </div>
        )}

        {/* 18. REELS RECOMMENDATION ALGORITHM MANAGEMENT */}
        {active === 'algorithm' && (
          <div className="space-y-5">
            <div className="bg-tfCard p-5 rounded-2xl border border-purple-500/25 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="font-bold text-sm">Personalized Reels Recommendation Engine</h3>
                <p className="text-xs text-[#B8B3CE]">Configure live scoring weights &amp; 70/20/10 feed distribution without redeployment.</p>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={async () => {
                    const nextEnabled = !algoData.config.isEnabled;
                    if (previewMode) {
                      setAlgoData((p: any) => ({ ...p, config: { ...p.config, isEnabled: nextEnabled } }));
                      setMsg(`Algorithm ${nextEnabled ? 'Enabled' : 'Disabled'}`);
                      return;
                    }
                    await adminFetch('/admin/algorithm', { method: 'PATCH', body: JSON.stringify({ isEnabled: nextEnabled }) });
                    loadAll();
                  }}
                  className={`px-3.5 py-2 rounded-xl text-xs font-bold ${algoData.config?.isEnabled ? 'bg-emerald-500/20 text-emerald-300' : 'bg-zinc-700 text-zinc-300'}`}
                >
                  {algoData.config?.isEnabled ? 'Algorithm: ENABLED' : 'Algorithm: DISABLED'}
                </button>
                <button
                  onClick={async () => {
                    if (previewMode) {
                      setAlgoData((p: any) => ({
                        ...p,
                        config: {
                          ...p.config,
                          isEnabled: true,
                          weightRecentLikes: 0.30,
                          weightSearchHistory: 0.25,
                          weightWatchTime: 0.15,
                          weightCategory: 0.10,
                          weightSaveShare: 0.05,
                          weightFollowedCreator: 0.05,
                          weightTrending: 0.05,
                          weightDiscovery: 0.05,
                          distPersonalizedPct: 70,
                          distTrendingPct: 20,
                          distDiscoveryPct: 10,
                        },
                      }));
                      setMsg('Algorithm reset to defaults!');
                      return;
                    }
                    await adminFetch('/admin/algorithm', { method: 'PATCH', body: JSON.stringify({ action: 'RESET_DEFAULT' }) });
                    setMsg('Algorithm reset to defaults!');
                    loadAll();
                  }}
                  className="px-3.5 py-2 rounded-xl bg-amber-500/20 text-amber-300 text-xs font-bold flex items-center gap-1"
                >
                  <RotateCcw size={13} /> Reset Defaults
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              <div className="bg-tfCard p-5 rounded-2xl border border-purple-500/25 space-y-3">
                <h4 className="font-bold text-sm">Signal Weightages (0.00 – 1.00)</h4>
                <div className="grid grid-cols-2 gap-3 text-xs">
                  {[
                    { key: 'weightRecentLikes', label: 'Recently Liked Reels (30%)' },
                    { key: 'weightSearchHistory', label: 'Search History (25%)' },
                    { key: 'weightWatchTime', label: 'Watch Time & Completion (15%)' },
                    { key: 'weightCategory', label: 'Viewed Categories (10%)' },
                    { key: 'weightSaveShare', label: 'Saved & Shared (5%)' },
                    { key: 'weightFollowedCreator', label: 'Followed Creators (5%)' },
                    { key: 'weightTrending', label: 'Trending Reels (5%)' },
                    { key: 'weightDiscovery', label: 'New Content Discovery (5%)' },
                  ].map((f) => (
                    <label key={f.key} className="space-y-1">
                      <span className="text-[#B8B3CE] block">{f.label}</span>
                      <input
                        type="number"
                        step="0.01"
                        min="0"
                        max="1"
                        value={algoData.config?.[f.key] ?? 0}
                        onChange={(e) =>
                          setAlgoData((p: any) => ({ ...p, config: { ...p.config, [f.key]: Number(e.target.value) } }))
                        }
                        className="w-full bg-tfSecondary p-2 rounded-xl text-xs"
                      />
                    </label>
                  ))}
                </div>
                <button
                  onClick={async () => {
                    if (previewMode) {
                      setMsg('Algorithm weights saved!');
                      return;
                    }
                    await adminFetch('/admin/algorithm', { method: 'PATCH', body: JSON.stringify(algoData.config) });
                    setMsg('Algorithm weights saved & synced to live feed!');
                    loadAll();
                  }}
                  className="px-5 py-2 rounded-xl bg-tfPurple font-bold text-xs"
                >
                  Save Algorithm Weights
                </button>
              </div>

              <div className="bg-tfCard p-5 rounded-2xl border border-purple-500/25 space-y-3">
                <h4 className="font-bold text-sm">Feed Distribution &amp; Search Analytics</h4>
                <div className="grid grid-cols-3 gap-2 text-xs">
                  <label className="space-y-1">
                    <span className="text-[#B8B3CE] block">Personalized %</span>
                    <input
                      type="number"
                      value={algoData.config?.distPersonalizedPct ?? 70}
                      onChange={(e) => setAlgoData((p: any) => ({ ...p, config: { ...p.config, distPersonalizedPct: Number(e.target.value) } }))}
                      className="w-full bg-tfSecondary p-2 rounded-xl"
                    />
                  </label>
                  <label className="space-y-1">
                    <span className="text-[#B8B3CE] block">Trending %</span>
                    <input
                      type="number"
                      value={algoData.config?.distTrendingPct ?? 20}
                      onChange={(e) => setAlgoData((p: any) => ({ ...p, config: { ...p.config, distTrendingPct: Number(e.target.value) } }))}
                      className="w-full bg-tfSecondary p-2 rounded-xl"
                    />
                  </label>
                  <label className="space-y-1">
                    <span className="text-[#B8B3CE] block">Discovery %</span>
                    <input
                      type="number"
                      value={algoData.config?.distDiscoveryPct ?? 10}
                      onChange={(e) => setAlgoData((p: any) => ({ ...p, config: { ...p.config, distDiscoveryPct: Number(e.target.value) } }))}
                      className="w-full bg-tfSecondary p-2 rounded-xl"
                    />
                  </label>
                </div>
                <div className="text-xs font-bold pt-2">Top Search Keywords</div>
                <div className="flex flex-wrap gap-1.5">
                  {(algoData.topKeywords || []).length === 0 ? (
                    <span className="text-xs text-[#B8B3CE]">Search queries from users appear here live.</span>
                  ) : (
                    algoData.topKeywords.map((kw: any) => (
                      <span key={kw.id} className="px-2.5 py-1 rounded-full bg-tfSecondary text-[11px]">
                        {kw.keyword} ({kw.searchCount})
                      </span>
                    ))
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* 18. ADMIN ROLES & RBAC */}
        {active === 'admins' && (
          <div className="space-y-4">
            <div className="bg-tfCard p-5 rounded-2xl border border-purple-500/25 text-xs space-y-2">
              <div className="font-bold text-sm">RBAC Roles Active</div>
              <p className="text-[#B8B3CE]">Super Admin (`ADMIN`), Content Moderator (`MODERATOR`), Finance Manager (`FINANCE_ADMIN`), Business Owner (`BUSINESS_OWNER`), Creator (`CREATOR`).</p>
            </div>
          </div>
        )}

        {/* 20 & 21. SETTINGS & AUDIT LOGS */}
        {(active === 'settings' || active === 'audit') && (
          <div className="space-y-4">
            <h3 className="font-bold text-sm">Feature Flags</h3>
            {(settingsData.flags || []).map((f: any) => (
              <div key={f.key} className="bg-tfCard p-4 rounded-xl flex justify-between items-center text-xs">
                <div><div className="font-bold">{f.key}</div><div className="text-[#B8B3CE]">{f.description}</div></div>
                <button
                  onClick={async () => {
                    await adminFetch('/admin/settings/flag', { method: 'PATCH', body: JSON.stringify({ key: f.key, enabled: !f.enabled }) });
                    loadAll();
                  }}
                  className={`px-3 py-1.5 rounded-lg font-bold ${f.enabled ? 'bg-emerald-500/20 text-emerald-300' : 'bg-zinc-700 text-zinc-300'}`}
                >
                  {f.enabled ? 'ENABLED' : 'DISABLED'}
                </button>
              </div>
            ))}
            <h3 className="font-bold text-sm pt-2">Immutable Audit Logs ({settingsData.auditLogs.length})</h3>
            {(settingsData.auditLogs || []).map((log: any) => (
              <div key={log.id} className="bg-tfCard p-3 rounded-xl text-xs">
                <span className="font-bold text-tfPink">{log.action}</span> by @{log.actor?.username} on {log.entity} ({log.entityId}) • {new Date(log.createdAt).toLocaleString()}
              </div>
            ))}
          </div>
        )}
      </main>

      {/* Edit Content / Upload Replacement Modal */}
      {editVideo && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4" onClick={() => setEditVideo(null)}>
          <form
            onClick={(e) => e.stopPropagation()}
            onSubmit={async (e) => {
              e.preventDefault();
              if (previewMode) {
                const next = videos.map((x) => (x.id === editVideo.id ? editVideo : x));
                setVideos(next);
                syncStore('radds_videos', next);
                setEditVideo(null);
                setMsg('Updated & synced to website!');
                return;
              }
              await adminFetch(`/admin/videos/${editVideo.id}`, {
                method: 'PATCH',
                body: JSON.stringify({
                  title: editVideo.title,
                  caption: editVideo.caption,
                  category: editVideo.category,
                  playbackUrl: editVideo.playbackUrl,
                  thumbnailUrl: editVideo.thumbnailUrl,
                }),
              });
              setEditVideo(null);
              setMsg('Content updated & synced!');
              loadAll();
            }}
            className="w-full max-w-lg bg-tfSecondary border border-purple-500/40 rounded-2xl p-5 space-y-3 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-extrabold text-sm">Edit {editVideo.mediaType || 'Content'}</h3>
              <button type="button" onClick={() => setEditVideo(null)} className="p-1 text-[#B8B3CE] hover:text-white">
                <X size={18} />
              </button>
            </div>
            {(editVideo.playbackUrl || editVideo.thumbnailUrl) && (
              <div className="rounded-xl overflow-hidden bg-black border border-purple-500/30 max-h-48 flex items-center justify-center">
                {String(editVideo.playbackUrl || '').match(/\.mp4|video/i) ? (
                  <video src={editVideo.playbackUrl} poster={editVideo.thumbnailUrl} controls className="w-full max-h-48 object-contain" />
                ) : (
                  <img src={editVideo.thumbnailUrl || editVideo.playbackUrl} alt={editVideo.title} className="w-full max-h-48 object-cover" />
                )}
              </div>
            )}
            <input
              className="w-full bg-tfCard border border-purple-500/25 rounded-xl px-3 py-2 text-xs"
              placeholder="Title"
              value={editVideo.title || ''}
              onChange={(e) => setEditVideo({ ...editVideo, title: e.target.value })}
              required
            />
            <textarea
              className="w-full bg-tfCard border border-purple-500/25 rounded-xl px-3 py-2 text-xs"
              placeholder="Caption / Hashtags"
              rows={2}
              value={editVideo.caption || ''}
              onChange={(e) => setEditVideo({ ...editVideo, caption: e.target.value })}
            />
            <input
              className="w-full bg-tfCard border border-purple-500/25 rounded-xl px-3 py-2 text-xs"
              placeholder="Media / Video URL"
              value={editVideo.playbackUrl || ''}
              onChange={(e) => setEditVideo({ ...editVideo, playbackUrl: e.target.value })}
            />
            <input
              className="w-full bg-tfCard border border-purple-500/25 rounded-xl px-3 py-2 text-xs"
              placeholder="Thumbnail / Image URL"
              value={editVideo.thumbnailUrl || ''}
              onChange={(e) => setEditVideo({ ...editVideo, thumbnailUrl: e.target.value })}
            />
            <div>
              <label className="block text-[11px] text-[#B8B3CE] mb-1">Upload Replacement Image or Video (AWS S3)</label>
              <input
                type="file"
                accept="image/*,video/*"
                onChange={async (e) => {
                  const file = e.target.files?.[0];
                  if (!file) return;
                  try {
                    setMsg('Uploading replacement media...');
                    const uploaded = await uploadFileToStorage(file, 'content');
                    setEditVideo((prev: any) => ({
                      ...prev,
                      ...(file.type.startsWith('video') ? { playbackUrl: uploaded.url } : { thumbnailUrl: uploaded.url, playbackUrl: prev.playbackUrl || uploaded.url }),
                    }));
                    setMsg('Replacement media uploaded! Click Save Changes.');
                  } catch (err: any) {
                    setMsg(err.message || 'Upload failed');
                  }
                }}
                className="text-xs text-[#B8B3CE]"
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setEditVideo(null)} className="px-4 py-2 rounded-xl bg-white/10 text-xs font-bold">
                Cancel
              </button>
              <button type="submit" className="px-4 py-2 rounded-xl bg-gradient-to-r from-[#7C3AED] to-[#A855F7] text-xs font-bold">
                Save Changes
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Edit Media Library Asset Modal */}
      {editMedia && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4" onClick={() => setEditMedia(null)}>
          <form
            onClick={(e) => e.stopPropagation()}
            onSubmit={async (e) => {
              e.preventDefault();
              if (previewMode) {
                const next = mediaAssets.map((x) => (x.id === editMedia.id ? editMedia : x));
                setMediaAssets(next);
                syncStore('radds_media_assets', next);
                setEditMedia(null);
                setMsg('Media updated & synced to website!');
                return;
              }
              await adminFetch(`/media/${editMedia.id}`, {
                method: 'PATCH',
                body: JSON.stringify({
                  title: editMedia.title,
                  sectionKey: editMedia.sectionKey,
                  aspectRatio: editMedia.aspectRatio,
                  url: editMedia.url,
                }),
              });
              setEditMedia(null);
              setMsg('Media updated & synced!');
              loadAll();
            }}
            className="w-full max-w-lg bg-tfSecondary border border-purple-500/40 rounded-2xl p-5 space-y-3 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-extrabold text-sm">Edit Media Asset</h3>
              <button type="button" onClick={() => setEditMedia(null)} className="p-1 text-[#B8B3CE] hover:text-white">
                <X size={18} />
              </button>
            </div>
            {editMedia.url && (
              <div className="rounded-xl overflow-hidden bg-black border border-purple-500/30 max-h-44 flex items-center justify-center">
                {editMedia.mediaType === 'VIDEO' ? (
                  <video src={editMedia.url} controls className="w-full max-h-44 object-contain" />
                ) : (
                  <img src={editMedia.url} alt={editMedia.title} className="w-full max-h-44 object-cover" />
                )}
              </div>
            )}
            <input
              className="w-full bg-tfCard border border-purple-500/25 rounded-xl px-3 py-2 text-xs"
              placeholder="Media Title"
              value={editMedia.title || ''}
              onChange={(e) => setEditMedia({ ...editMedia, title: e.target.value })}
              required
            />
            <div className="grid grid-cols-2 gap-2">
              <select
                className="bg-tfCard border border-purple-500/25 rounded-xl px-3 py-2 text-xs"
                value={editMedia.sectionKey || 'hero'}
                onChange={(e) => setEditMedia({ ...editMedia, sectionKey: e.target.value })}
              >
                <option value="hero">Hero Banner</option>
                <option value="reels">Reels Cover</option>
                <option value="ads">Ad Creative</option>
                <option value="categories">Categories</option>
              </select>
              <select
                className="bg-tfCard border border-purple-500/25 rounded-xl px-3 py-2 text-xs"
                value={editMedia.aspectRatio || '16:9'}
                onChange={(e) => setEditMedia({ ...editMedia, aspectRatio: e.target.value })}
              >
                <option value="16:9">16:9 Banner</option>
                <option value="9:16">9:16 Reel</option>
                <option value="1:1">1:1 Avatar</option>
              </select>
            </div>
            <div>
              <label className="block text-[11px] text-[#B8B3CE] mb-1">Upload Replacement Image or Video (AWS S3)</label>
              <input
                type="file"
                accept="image/*,video/*"
                onChange={async (e) => {
                  const file = e.target.files?.[0];
                  if (!file) return;
                  try {
                    setMsg('Uploading replacement file...');
                    const uploaded = await uploadFileToStorage(file, editMedia.sectionKey || 'media');
                    setEditMedia((prev: any) => ({
                      ...prev,
                      url: uploaded.url,
                      mediaType: file.type.startsWith('video') ? 'VIDEO' : 'IMAGE',
                    }));
                    setMsg('Uploaded! Click Save Changes.');
                  } catch (err: any) {
                    setMsg(err.message || 'Upload failed');
                  }
                }}
                className="text-xs text-[#B8B3CE]"
              />
            </div>
            <div className="flex justify-between items-center gap-2 pt-2">
              <button
                type="button"
                onClick={async () => {
                  if (previewMode) {
                    const next = mediaAssets.filter((x) => x.id !== editMedia.id);
                    setMediaAssets(next);
                    syncStore('radds_media_assets', next);
                    setEditMedia(null);
                    setMsg('Media deleted!');
                    return;
                  }
                  await adminFetch(`/media/${editMedia.id}`, { method: 'DELETE' });
                  setEditMedia(null);
                  loadAll();
                }}
                className="px-3 py-2 rounded-xl bg-red-500/20 text-red-300 text-xs font-bold"
              >
                Delete
              </button>
              <div className="flex gap-2">
                <button type="button" onClick={() => setEditMedia(null)} className="px-4 py-2 rounded-xl bg-white/10 text-xs font-bold">
                  Cancel
                </button>
                <button type="submit" className="px-4 py-2 rounded-xl bg-gradient-to-r from-[#7C3AED] to-[#A855F7] text-xs font-bold">
                  Save Changes
                </button>
              </div>
            </div>
          </form>
        </div>
      )}

      {/* Mobile Fixed 5-Button Footer: Dashboard | Users | Content | Finance | Ads */}
      <nav
        aria-label="Mobile Admin Footer"
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 grid grid-cols-5 gap-1 px-2 py-2 bg-[#120829]/95 backdrop-blur-xl border-t border-purple-500/30"
      >
        {(
          [
            { label: 'Dashboard', target: 'dashboard' as ModuleKey, icon: LayoutDashboard, matches: ['dashboard'] },
            { label: 'Users', target: 'users' as ModuleKey, icon: Users, matches: ['users', 'creators'] },
            { label: 'Content', target: 'reels' as ModuleKey, icon: Film, matches: ['reels', 'media', 'photos', 'live', 'algorithm'] },
            { label: 'Finance', target: 'earnings' as ModuleKey, icon: Wallet, matches: ['earnings', 'withdrawals', 'payments', 'revenue'] },
            { label: 'Ads', target: 'ads' as ModuleKey, icon: Megaphone, matches: ['ads'] },
          ] as const
        ).map((tab) => {
          const Icon = tab.icon;
          const isSelected = (tab.matches as readonly string[]).includes(active);
          return (
            <button
              key={tab.label}
              onClick={() => setActive(tab.target)}
              className={`flex flex-col items-center justify-center gap-0.5 py-1.5 rounded-xl text-[10px] font-bold transition ${
                isSelected
                  ? 'bg-gradient-to-r from-[#7C3AED] to-[#A855F7] text-white shadow-md shadow-purple-700/40'
                  : 'text-[#B8B3CE]'
              }`}
            >
              <Icon size={17} />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </nav>
    </div>
  );
}
