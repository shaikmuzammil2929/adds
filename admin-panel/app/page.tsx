'use client';

import React, { useEffect, useState } from 'react';
import {
  LayoutDashboard, Users, Sparkles, Building2, Video, Megaphone, Trophy,
  Clapperboard, Store, Coins, Share2, Wallet, Layers, Bell, Tags, FileBarChart2,
  Settings, LogOut, Search, Download,
} from 'lucide-react';
import { adminFetch, API_URL } from '../lib/api';

const MODULES = [
  { key: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { key: 'users', label: 'User Management', icon: Users },
  { key: 'creators', label: 'Creator Management', icon: Sparkles },
  { key: 'businesses', label: 'Business Management', icon: Building2 },
  { key: 'videos', label: 'Video & Moderation', icon: Video },
  { key: 'campaigns', label: 'Campaign Management', icon: Megaphone },
  { key: 'earn', label: 'Earn Tab Management', icon: Trophy },
  { key: 'advertising', label: 'Business Advertising', icon: Clapperboard },
  { key: 'local', label: 'Local Marketplace', icon: Store },
  { key: 'coins', label: 'Coin Management', icon: Coins },
  { key: 'referrals', label: 'Referral Management', icon: Share2 },
  { key: 'finance', label: 'Wallet & Finance', icon: Wallet },
  { key: 'ecosystem', label: 'Creator Ecosystem', icon: Layers },
  { key: 'notifications', label: 'Notifications', icon: Bell },
  { key: 'taxonomy', label: 'Content Taxonomy', icon: Tags },
  { key: 'reports', label: 'Reports & Analytics', icon: FileBarChart2 },
  { key: 'settings', label: 'Settings & Audit Logs', icon: Settings },
] as const;

type ModuleKey = (typeof MODULES)[number]['key'];

export default function AdminPanelPage() {
  const [token, setToken] = useState<string | null>(null);
  const [email, setEmail] = useState('admin@ticketfree.app');
  const [password, setPassword] = useState('TicketFree@2026');
  const [authError, setAuthError] = useState('');
  const [active, setActive] = useState<ModuleKey>('dashboard');
  const [search, setSearch] = useState('');
  const [msg, setMsg] = useState('');

  const [dash, setDash] = useState<any>(null);
  const [users, setUsers] = useState<any[]>([]);
  const [businesses, setBusinesses] = useState<any[]>([]);
  const [videos, setVideos] = useState<any[]>([]);
  const [modCases, setModCases] = useState<any[]>([]);
  const [campaigns, setCampaigns] = useState<any[]>([]);
  const [challenges, setChallenges] = useState<any[]>([]);
  const [advertising, setAdvertising] = useState<any>({ managedRequests: [], aiJobs: [] });
  const [localListings, setLocalListings] = useState<any[]>([]);
  const [coinsData, setCoinsData] = useState<any>(null);
  const [referrals, setReferrals] = useState<any[]>([]);
  const [finance, setFinance] = useState<any>({ payouts: [], payments: [] });
  const [ecosystem, setEcosystem] = useState<any[]>([]);
  const [settingsData, setSettingsData] = useState<any>({ settings: [], flags: [], auditLogs: [] });

  const [newChallenge, setNewChallenge] = useState({ title: '', rewardAmount: '5000', verifiedViewTarget: '50000', winnerSlots: '5' });
  const [broadcast, setBroadcast] = useState({ title: '', body: '', targetRole: 'ALL' });

  useEffect(() => {
    const saved = localStorage.getItem('tf_admin_token');
    if (saved) setToken(saved);
  }, []);

  const loadAll = async () => {
    try {
      const [d, u, b, v, m, c, ch, ad, loc, co, ref, fin, eco, st] = await Promise.all([
        adminFetch('/admin/dashboard'),
        adminFetch(`/admin/users?q=${encodeURIComponent(search)}`),
        adminFetch('/admin/businesses'),
        adminFetch('/admin/videos'),
        adminFetch('/admin/moderation'),
        adminFetch('/admin/campaigns'),
        adminFetch('/admin/challenges'),
        adminFetch('/admin/advertising'),
        adminFetch('/admin/local-listings'),
        adminFetch('/admin/coins'),
        adminFetch('/admin/referrals'),
        adminFetch('/admin/finance'),
        adminFetch('/admin/ecosystem'),
        adminFetch('/admin/settings'),
      ]);
      setDash(d);
      setUsers(u.items || []);
      setBusinesses(b.items || []);
      setVideos(v.items || []);
      setModCases(m.items || []);
      setCampaigns(c.items || []);
      setChallenges(ch.items || []);
      setAdvertising(ad);
      setLocalListings(loc.items || []);
      setCoinsData(co);
      setReferrals(ref.items || []);
      setFinance(fin);
      setEcosystem(eco.items || []);
      setSettingsData(st);
    } catch (err: any) {
      setMsg(err.message);
    }
  };

  useEffect(() => {
    if (token) loadAll();
  }, [token]);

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
      setToken(res.accessToken);
    } catch (err: any) {
      setAuthError(err.message);
    }
  };

  if (!token) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4 bg-gradient-to-br from-tfBg via-[#140B34] to-tfBg">
        <form onSubmit={handleLogin} className="w-full max-w-md bg-tfCard border border-purple-500/30 rounded-2xl p-8 space-y-5 shadow-2xl">
          <div className="flex items-center gap-3">
            <img src="./logo.png" alt="TicketFree" className="w-12 h-12 rounded-xl" />
            <div>
              <h1 className="text-xl font-extrabold">TICKETFREE ADMIN</h1>
              <p className="text-xs text-[#B8B3CE]">Platform Operations & Governance</p>
            </div>
          </div>
          {authError && <div className="p-3 rounded-lg bg-red-500/20 text-xs text-red-200">{authError}</div>}
          <input className="w-full bg-tfSecondary border border-purple-500/30 rounded-xl px-4 py-3 text-sm" value={email} onChange={(e) => setEmail(e.target.value)} />
          <input type="password" className="w-full bg-tfSecondary border border-purple-500/30 rounded-xl px-4 py-3 text-sm" value={password} onChange={(e) => setPassword(e.target.value)} />
          <button type="submit" className="w-full py-3 rounded-xl font-bold bg-gradient-to-r from-tfPurple to-tfPink">
            Sign In to Admin Panel
          </button>
        </form>
      </div>
    );
  }

  const m = dash?.metrics || {};

  return (
    <div className="min-h-screen flex bg-tfBg">
      {/* Collapsible-style Sidebar with all 17 Modules */}
      <aside className="w-64 bg-tfSecondary border-r border-purple-500/20 p-3 flex flex-col">
        <div className="flex items-center gap-2.5 p-2 mb-3 border-b border-purple-500/20">
          <img src="./logo.png" alt="TicketFree" className="w-9 h-9 rounded-lg" />
          <div>
            <div className="font-extrabold text-sm">TICKETFREE</div>
            <div className="text-[11px] text-tfPink font-semibold">Admin Control</div>
          </div>
        </div>
        <nav className="flex-1 space-y-0.5 overflow-y-auto">
          {MODULES.map((mod) => {
            const Icon = mod.icon;
            return (
              <button
                key={mod.key}
                onClick={() => setActive(mod.key)}
                className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold transition ${
                  active === mod.key ? 'bg-tfPurple text-white' : 'text-[#B8B3CE] hover:bg-tfCard'
                }`}
              >
                <Icon size={15} />
                {mod.label}
              </button>
            );
          })}
        </nav>
        <button
          onClick={() => {
            localStorage.removeItem('tf_admin_token');
            setToken(null);
          }}
          className="mt-2 flex items-center gap-2 px-3 py-2 text-xs text-red-400 hover:bg-red-500/10 rounded-xl"
        >
          <LogOut size={15} /> Logout
        </button>
      </aside>

      {/* Main */}
      <main className="flex-1 p-6 overflow-y-auto">
        <header className="flex flex-wrap items-center justify-between gap-4 mb-6 pb-4 border-b border-purple-500/20">
          <h2 className="text-xl font-extrabold">{MODULES.find((x) => x.key === active)?.label}</h2>
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2 bg-tfCard px-3 py-2 rounded-xl border border-purple-500/25">
              <Search size={15} className="text-[#B8B3CE]" />
              <input
                className="bg-transparent text-xs outline-none w-48"
                placeholder="Global search..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && loadAll()}
              />
            </div>
            {msg && <span className="text-xs text-amber-300">{msg}</span>}
          </div>
        </header>

        {active === 'dashboard' && (
          <div className="space-y-6">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {[
                ['Total Users', m.totalUsers],
                ['Verified Businesses', m.verifiedBusinesses],
                ['Pending Businesses', m.pendingBusinesses],
                ['Total Videos', m.totalVideos],
                ['Active Campaigns', m.activeCampaigns],
                ['Campaign Revenue', `₹${(m.campaignRevenueInr || 0).toLocaleString()}`],
                ['Pending Payouts', m.payoutRequestsPending],
                ['Open Moderation', m.openModerationCases],
                ['Local Listings', m.localListings],
                ['Approved Coins', m.approvedCoinsLiabilityCount],
                ['Reward Reserve', `₹${(m.rewardReserveInr || 0).toLocaleString()}`],
              ].map(([label, val]) => (
                <div key={String(label)} className="bg-tfCard p-4 rounded-2xl border border-purple-500/25">
                  <div className="text-xs text-[#B8B3CE]">{label}</div>
                  <div className="text-2xl font-black mt-1">{val ?? 0}</div>
                </div>
              ))}
            </div>
            <div className="bg-tfCard p-5 rounded-2xl border border-purple-500/25">
              <h3 className="font-bold mb-3 text-sm">External Integration Adapters Status</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                {(dash?.providers || []).map((p: any) => (
                  <div key={p.name} className="bg-tfSecondary p-3 rounded-xl text-xs">
                    <div className="font-bold">{p.name}</div>
                    <div className={p.configured ? 'text-emerald-400' : 'text-amber-400'}>
                      {p.configured ? `CONFIGURED (${p.provider})` : `UNCONFIGURED (${p.provider})`}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {(active === 'users' || active === 'creators') && (
          <div className="space-y-2">
            {users
              .filter((u) => (active === 'creators' ? ['CREATOR', 'INFLUENCER'].includes(u.role) : true))
              .map((u) => (
                <div key={u.id} className="bg-tfCard p-4 rounded-xl border border-purple-500/20 flex items-center justify-between">
                  <div>
                    <div className="font-bold text-sm">@{u.username} • {u.displayName} {u.isVerified && '✓'}</div>
                    <div className="text-xs text-[#B8B3CE]">{u.role} • {u.status} • {u.email || u.phone}</div>
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={async () => {
                        await adminFetch(`/admin/users/${u.id}/status`, { method: 'PATCH', body: JSON.stringify({ isVerified: !u.isVerified, reason: 'Admin toggle' }) });
                        loadAll();
                      }}
                      className="px-3 py-1.5 rounded-lg bg-tfBlue/20 text-tfBlue text-xs font-bold"
                    >
                      {u.isVerified ? 'Unverify' : 'Verify'}
                    </button>
                    <button
                      onClick={async () => {
                        await adminFetch(`/admin/users/${u.id}/status`, { method: 'PATCH', body: JSON.stringify({ status: u.status === 'ACTIVE' ? 'SUSPENDED' : 'ACTIVE', reason: 'Admin action' }) });
                        loadAll();
                      }}
                      className="px-3 py-1.5 rounded-lg bg-red-500/20 text-red-300 text-xs font-bold"
                    >
                      {u.status === 'ACTIVE' ? 'Suspend' : 'Activate'}
                    </button>
                  </div>
                </div>
              ))}
          </div>
        )}

        {active === 'businesses' && (
          <div className="space-y-3">
            {businesses.map((b) => (
              <div key={b.id} className="bg-tfCard p-4 rounded-xl border border-purple-500/25 flex items-center justify-between">
                <div>
                  <div className="font-bold">{b.brandName} ({b.legalName})</div>
                  <div className="text-xs text-[#B8B3CE]">{b.category} • {b.city} • Status: {b.verificationStatus}</div>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={async () => {
                      await adminFetch(`/admin/businesses/${b.id}/verify`, { method: 'PATCH', body: JSON.stringify({ verificationStatus: 'APPROVED', notes: 'Approved by Admin' }) });
                      loadAll();
                    }}
                    className="px-3 py-1.5 rounded-lg bg-emerald-500/20 text-emerald-300 text-xs font-bold"
                  >
                    Approve
                  </button>
                  <button
                    onClick={async () => {
                      await adminFetch(`/admin/businesses/${b.id}/verify`, { method: 'PATCH', body: JSON.stringify({ verificationStatus: 'REJECTED', notes: 'Documents incomplete' }) });
                      loadAll();
                    }}
                    className="px-3 py-1.5 rounded-lg bg-red-500/20 text-red-300 text-xs font-bold"
                  >
                    Reject
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {active === 'videos' && (
          <div className="space-y-4">
            <h3 className="font-bold text-sm">Videos ({videos.length})</h3>
            {videos.map((v) => (
              <div key={v.id} className="bg-tfCard p-4 rounded-xl flex items-center justify-between">
                <div>
                  <div className="font-bold text-sm">{v.title}</div>
                  <div className="text-xs text-[#B8B3CE]">@{v.creator?.username} • Raw: {v.rawViews} • Verified: {v.verifiedViews} • {v.moderationStatus}</div>
                </div>
                <button
                  onClick={async () => {
                    await adminFetch(`/admin/videos/${v.id}/moderation`, {
                      method: 'PATCH',
                      body: JSON.stringify({ moderationStatus: v.moderationStatus === 'APPROVED' ? 'REMOVED' : 'APPROVED', reason: 'Moderation review' }),
                    });
                    loadAll();
                  }}
                  className="px-3 py-1.5 rounded-lg bg-tfPink/20 text-tfPink text-xs font-bold"
                >
                  {v.moderationStatus === 'APPROVED' ? 'Takedown' : 'Restore'}
                </button>
              </div>
            ))}
            <h3 className="font-bold text-sm pt-2">Moderation Cases ({modCases.length})</h3>
            {modCases.map((c) => (
              <div key={c.id} className="bg-tfCard p-3 rounded-xl text-xs flex justify-between">
                <span>{c.targetType} ({c.targetId}) — {c.reason}</span>
                <span className="font-bold text-amber-400">{c.status}</span>
              </div>
            ))}
          </div>
        )}

        {active === 'campaigns' && (
          <div className="space-y-3">
            {campaigns.map((c) => (
              <div key={c.id} className="bg-tfCard p-4 rounded-xl flex items-center justify-between">
                <div>
                  <div className="font-bold">{c.title}</div>
                  <div className="text-xs text-[#B8B3CE]">{c.business?.brandName} • Funded: ₹{c.amountFunded} / ₹{c.totalBudget} • Status: {c.status}</div>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={async () => {
                      await adminFetch(`/admin/campaigns/${c.id}/status`, { method: 'PATCH', body: JSON.stringify({ status: 'LIVE', reason: 'Admin approved' }) });
                      loadAll();
                    }}
                    className="px-3 py-1.5 rounded-lg bg-emerald-500/20 text-emerald-300 text-xs font-bold"
                  >
                    Set Live
                  </button>
                  <button
                    onClick={async () => {
                      await adminFetch(`/admin/campaigns/${c.id}/status`, { method: 'PATCH', body: JSON.stringify({ status: 'PAUSED', reason: 'Admin paused' }) });
                      loadAll();
                    }}
                    className="px-3 py-1.5 rounded-lg bg-amber-500/20 text-amber-300 text-xs font-bold"
                  >
                    Pause
                  </button>
                  <button
                    onClick={async () => {
                      await adminFetch(`/admin/campaigns/${c.id}/publish-submissions`, { method: 'POST' });
                      loadAll();
                    }}
                    className="px-3 py-1.5 rounded-lg bg-tfBlue/20 text-tfBlue text-xs font-bold"
                  >
                    Simultaneous Publish
                  </button>
                  <button
                    onClick={async () => {
                      await adminFetch(`/admin/campaigns/${c.id}/calculate-winners`, { method: 'POST' });
                      loadAll();
                    }}
                    className="px-3 py-1.5 rounded-lg bg-tfPink/20 text-tfPink text-xs font-bold"
                  >
                    Calculate Winners
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {active === 'earn' && (
          <div className="space-y-4 max-w-2xl">
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                await adminFetch('/admin/challenges', { method: 'POST', body: JSON.stringify(newChallenge) });
                setNewChallenge({ title: '', rewardAmount: '5000', verifiedViewTarget: '50000', winnerSlots: '5' });
                loadAll();
              }}
              className="bg-tfCard p-5 rounded-2xl space-y-3"
            >
              <h3 className="font-bold text-sm">Create Earn Tab Challenge</h3>
              <input className="w-full bg-tfSecondary p-3 rounded-xl text-sm" placeholder="Challenge Title" value={newChallenge.title} onChange={(e) => setNewChallenge({ ...newChallenge, title: e.target.value })} required />
              <div className="grid grid-cols-3 gap-2">
                <input className="bg-tfSecondary p-2.5 rounded-xl text-sm" placeholder="Reward ₹" value={newChallenge.rewardAmount} onChange={(e) => setNewChallenge({ ...newChallenge, rewardAmount: e.target.value })} />
                <input className="bg-tfSecondary p-2.5 rounded-xl text-sm" placeholder="Verified Views" value={newChallenge.verifiedViewTarget} onChange={(e) => setNewChallenge({ ...newChallenge, verifiedViewTarget: e.target.value })} />
                <input className="bg-tfSecondary p-2.5 rounded-xl text-sm" placeholder="Slots" value={newChallenge.winnerSlots} onChange={(e) => setNewChallenge({ ...newChallenge, winnerSlots: e.target.value })} />
              </div>
              <button className="px-5 py-2.5 rounded-xl bg-tfPurple font-bold text-sm">Publish Challenge</button>
            </form>
            {challenges.map((ch) => (
              <div key={ch.id} className="bg-tfCard p-4 rounded-xl flex justify-between">
                <div><div className="font-bold">{ch.title}</div><div className="text-xs text-[#B8B3CE]">₹{ch.rewardAmount} @ {ch.verifiedViewTarget.toLocaleString()} views</div></div>
                <span className="text-xs text-emerald-400 font-bold">{ch.status}</span>
              </div>
            ))}
          </div>
        )}

        {active === 'coins' && coinsData && (
          <div className="space-y-4">
            <div className="bg-tfCard p-5 rounded-2xl space-y-3">
              <div className="font-bold">Jai Shri Ram Coin Configuration ({coinsData.config?.termsVersion})</div>
              <div className="text-xs text-[#B8B3CE]">
                1 Coin = ₹{coinsData.config?.conversionRateInr} • Threshold: {coinsData.config?.redemptionThresholdCoins} Coins = ₹{coinsData.config?.redemptionCashInr} • Referral: {coinsData.config?.coinsPerReferral} Coins
              </div>
              <div className="flex gap-3">
                <button
                  onClick={async () => {
                    await adminFetch('/admin/coins/config', { method: 'PATCH', body: JSON.stringify({ enabled: !coinsData.config.enabled, reason: 'Toggle Coin Centre' }) });
                    loadAll();
                  }}
                  className="px-4 py-2 rounded-xl bg-tfPurple text-xs font-bold"
                >
                  {coinsData.config?.enabled ? 'Pause Coin Earning' : 'Enable Coin Earning'}
                </button>
                <button
                  onClick={async () => {
                    await adminFetch('/admin/coins/config', { method: 'PATCH', body: JSON.stringify({ cashRedemptionEnabled: !coinsData.config.cashRedemptionEnabled, reason: 'Owner cash redemption approval' }) });
                    loadAll();
                  }}
                  className="px-4 py-2 rounded-xl bg-amber-500/20 text-amber-300 text-xs font-bold"
                >
                  Cash Redemption: {coinsData.config?.cashRedemptionEnabled ? 'ENABLED' : 'LOCKED (Owner Approval)'}
                </button>
              </div>
            </div>
            <h3 className="font-bold text-sm">Immutable Coin Ledger</h3>
            {(coinsData.ledger || []).map((l: any) => (
              <div key={l.id} className="bg-tfCard p-3 rounded-xl text-xs flex justify-between">
                <span>@{l.user?.username} • {l.sourceType} ({l.status})</span>
                <span className="font-bold text-amber-300">{l.coinDelta > 0 ? `+${l.coinDelta}` : l.coinDelta} coins</span>
              </div>
            ))}
          </div>
        )}

        {active === 'finance' && (
          <div className="space-y-4">
            <h3 className="font-bold text-sm">Creator & Coin Payout Queue ({finance.payouts.length})</h3>
            {finance.payouts.map((p: any) => (
              <div key={p.id} className="bg-tfCard p-4 rounded-xl flex items-center justify-between">
                <div>
                  <div className="font-bold text-sm">@{p.user?.username} — ₹{p.amount} ({p.sourceLedger})</div>
                  <div className="text-xs text-[#B8B3CE]">Dest: {p.destination} • Status: {p.status}</div>
                </div>
                {p.status === 'REQUESTED' && (
                  <button
                    onClick={async () => {
                      const proofUrl = window.prompt('Optional Payment Proof URL:') || undefined;
                      await adminFetch(`/admin/finance/payouts/${p.id}`, { method: 'PATCH', body: JSON.stringify({ status: 'PAID', proofUrl }) });
                      loadAll();
                    }}
                    className="px-3 py-1.5 rounded-lg bg-emerald-500/20 text-emerald-300 text-xs font-bold"
                  >
                    Mark Paid + Proof
                  </button>
                )}
              </div>
            ))}
          </div>
        )}

        {active === 'notifications' && (
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              const res = await adminFetch('/admin/notifications/broadcast', { method: 'POST', body: JSON.stringify(broadcast) });
              setMsg(`Sent to ${res.sentCount} users`);
              setBroadcast({ title: '', body: '', targetRole: 'ALL' });
            }}
            className="max-w-xl bg-tfCard p-5 rounded-2xl space-y-3"
          >
            <h3 className="font-bold">Send Cohort Notification</h3>
            <input className="w-full bg-tfSecondary p-3 rounded-xl text-sm" placeholder="Title" value={broadcast.title} onChange={(e) => setBroadcast({ ...broadcast, title: e.target.value })} required />
            <textarea className="w-full bg-tfSecondary p-3 rounded-xl text-sm" placeholder="Message body..." value={broadcast.body} onChange={(e) => setBroadcast({ ...broadcast, body: e.target.value })} required />
            <button className="px-5 py-2.5 rounded-xl bg-tfPink font-bold text-sm">Broadcast Notification</button>
          </form>
        )}

        {active === 'reports' && (
          <div className="bg-tfCard p-6 rounded-2xl space-y-4">
            <h3 className="font-bold">Export Platform Reports (CSV)</h3>
            <a
              href={`${API_URL}/admin/reports/export`}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-tfPurple font-bold text-sm"
            >
              <Download size={16} /> Download Campaigns & Finance CSV
            </a>
          </div>
        )}

        {active === 'settings' && (
          <div className="space-y-4">
            <h3 className="font-bold text-sm">Feature Flags</h3>
            {(settingsData.flags || []).map((f: any) => (
              <div key={f.key} className="bg-tfCard p-4 rounded-xl flex justify-between items-center">
                <div>
                  <div className="font-bold text-sm">{f.key}</div>
                  <div className="text-xs text-[#B8B3CE]">{f.description}</div>
                </div>
                <button
                  onClick={async () => {
                    await adminFetch('/admin/settings/flag', { method: 'PATCH', body: JSON.stringify({ key: f.key, enabled: !f.enabled }) });
                    loadAll();
                  }}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold ${f.enabled ? 'bg-emerald-500/20 text-emerald-300' : 'bg-zinc-700 text-zinc-300'}`}
                >
                  {f.enabled ? 'ENABLED' : 'DISABLED'}
                </button>
              </div>
            ))}
            <h3 className="font-bold text-sm pt-2">Immutable Audit Logs ({settingsData.auditLogs.length})</h3>
            {(settingsData.auditLogs || []).map((log: any) => (
              <div key={log.id} className="bg-tfCard p-3 rounded-xl text-xs">
                <span className="font-bold text-tfPink">{log.action}</span> by @{log.actor?.username} on {log.entity} ({log.entityId})
              </div>
            ))}
          </div>
        )}

        {['advertising', 'local', 'referrals', 'ecosystem', 'taxonomy'].includes(active) && (
          <div className="bg-tfCard p-5 rounded-2xl space-y-2 text-sm">
            <div className="font-bold">Live Module Data Connected</div>
            <div className="text-xs text-[#B8B3CE]">
              Managed Ad Requests: {advertising.managedRequests?.length || 0} • AI Jobs: {advertising.aiJobs?.length || 0} • Local Listings: {localListings.length} • Referrals: {referrals.length} • Ecosystem Items (Phase 2-4): {ecosystem.length}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
