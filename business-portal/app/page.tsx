'use client';

import React, { useEffect, useState } from 'react';
import {
  LayoutDashboard, Building2, ShieldCheck, Megaphone, PlusCircle, FileVideo,
  BarChart3, CreditCard, Clapperboard, Sparkles, Store, Users, LogOut,
} from 'lucide-react';
import { bpFetch } from '../lib/api';

type NavKey =
  | 'dashboard' | 'profile' | 'verification' | 'campaigns' | 'create-campaign'
  | 'analytics' | 'payments' | 'managed-ads' | 'ai-studio' | 'local-shop' | 'team';

export default function BusinessPortalPage() {
  const [token, setToken] = useState<string | null>(null);
  const [email, setEmail] = useState('business@ticketfree.app');
  const [password, setPassword] = useState('TicketFree@2026');
  const [authError, setAuthError] = useState('');
  const [nav, setNav] = useState<NavKey>('dashboard');

  const [business, setBusiness] = useState<any>(null);
  const [campaigns, setCampaigns] = useState<any[]>([]);
  const [analytics, setAnalytics] = useState<any>(null);
  const [payments, setPayments] = useState<any[]>([]);
  const [listings, setListings] = useState<any[]>([]);
  const [team, setTeam] = useState<any[]>([]);
  const [adRequests, setAdRequests] = useState<any[]>([]);
  const [aiJobs, setAiJobs] = useState<any[]>([]);
  const [aiConfigured, setAiConfigured] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');

  // Form states
  const [campForm, setCampForm] = useState({
    title: '', brief: '', category: 'Product', rewardAmount: '5000',
    verifiedViewTarget: '30000', winnerSlots: '1', totalBudget: '10000',
  });
  const [listingForm, setListingForm] = useState({
    title: '', description: '', listingType: 'PRODUCT', price: '', offerText: '',
  });
  const [managedForm, setManagedForm] = useState({ adType: 'NORMAL_VIDEO', brief: '' });
  const [aiForm, setAiForm] = useState({ jobType: 'SCRIPT', prompt: '', aspectRatio: '9:16' });
  const [docForm, setDocForm] = useState({ docType: 'GST', fileUrl: '' });
  const [teamEmail, setTeamEmail] = useState('');
  const [adWallet, setAdWallet] = useState<any>({ availableInr: 0, totalDepositedInr: 0, totalSpentInr: 0, ads: [] });
  const [depositAmt, setDepositAmt] = useState('1000');
  const [promoForm, setPromoForm] = useState({ campaignName: '', mediaUrl: '', totalBudget: '500', placement: 'CREATOR_HUB_BAR' });

  useEffect(() => {
    const saved = localStorage.getItem('tf_bp_token');
    if (saved) setToken(saved);
  }, []);

  const loadWorkspace = async () => {
    try {
      const [me, c, a, p, l, t, m, ai, aw] = await Promise.all([
        bpFetch('/business/me'),
        bpFetch('/business/campaigns'),
        bpFetch('/business/analytics'),
        bpFetch('/business/payments'),
        bpFetch('/business/listings'),
        bpFetch('/business/team'),
        bpFetch('/business/ad-requests'),
        bpFetch('/business/ai-studio/jobs'),
        bpFetch('/business/ad-wallet'),
      ]);
      setBusiness(me.business);
      setCampaigns(c.items || []);
      setAnalytics(a.summary);
      setPayments(p.items || []);
      setListings(l.items || []);
      setTeam(t.items || []);
      setAdRequests(m.items || []);
      setAiJobs(ai.items || []);
      setAiConfigured(ai.providerConfigured);
      setAdWallet(aw);
    } catch (err: any) {
      setStatusMsg(err.message);
    }
  };

  useEffect(() => {
    if (token) loadWorkspace();
  }, [token]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    try {
      const res = await bpFetch('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ identifier: email, password }),
      });
      localStorage.setItem('tf_bp_token', res.accessToken);
      setToken(res.accessToken);
    } catch (err: any) {
      setAuthError(err.message);
    }
  };

  const handleCreateCampaign = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatusMsg('');
    try {
      await bpFetch('/business/campaigns', {
        method: 'POST',
        body: JSON.stringify({
          ...campForm,
          rewardAmount: Number(campForm.rewardAmount),
          verifiedViewTarget: Number(campForm.verifiedViewTarget),
          winnerSlots: Number(campForm.winnerSlots),
          totalBudget: Number(campForm.totalBudget),
        }),
      });
      setStatusMsg('Campaign created and queued for payment verification.');
      setNav('campaigns');
      loadWorkspace();
    } catch (err: any) {
      setStatusMsg(err.message);
    }
  };

  const handleAddListing = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await bpFetch('/business/listings', {
        method: 'POST',
        body: JSON.stringify({ ...listingForm, price: listingForm.price ? Number(listingForm.price) : undefined }),
      });
      setListingForm({ title: '', description: '', listingType: 'PRODUCT', price: '', offerText: '' });
      loadWorkspace();
    } catch (err: any) {
      setStatusMsg(err.message);
    }
  };

  const handleManagedAd = async (e: React.FormEvent) => {
    e.preventDefault();
    await bpFetch('/business/ad-requests', { method: 'POST', body: JSON.stringify(managedForm) });
    setManagedForm({ adType: 'NORMAL_VIDEO', brief: '' });
    loadWorkspace();
  };

  const handleAiJob = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await bpFetch('/business/ai-studio/jobs', { method: 'POST', body: JSON.stringify(aiForm) });
    setStatusMsg(res.message);
    setAiForm({ jobType: 'SCRIPT', prompt: '', aspectRatio: '9:16' });
    loadWorkspace();
  };

  if (!token) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4 bg-gradient-to-br from-tfBg via-[#140B34] to-tfBg">
        <form onSubmit={handleLogin} className="w-full max-w-md bg-tfCard border border-purple-500/30 rounded-2xl p-8 space-y-5 shadow-2xl">
          <div className="flex items-center gap-3">
            <img src="./logo.png" alt="TicketFree" className="w-12 h-12 rounded-xl object-contain" />
            <div>
              <h1 className="text-xl font-extrabold tracking-wide">TICKETFREE</h1>
              <p className="text-xs text-[#B8B3CE]">Business & Advertiser Portal</p>
            </div>
          </div>
          {authError && <div className="p-3 rounded-lg bg-red-500/20 border border-red-500/40 text-xs text-red-200">{authError}</div>}
          <div>
            <label className="block text-xs text-[#B8B3CE] mb-1">Business Email / Username</label>
            <input className="w-full bg-tfSecondary border border-purple-500/30 rounded-xl px-4 py-3 text-sm" value={email} onChange={(e) => setEmail(e.target.value)} />
          </div>
          <div>
            <label className="block text-xs text-[#B8B3CE] mb-1">Password</label>
            <input type="password" className="w-full bg-tfSecondary border border-purple-500/30 rounded-xl px-4 py-3 text-sm" value={password} onChange={(e) => setPassword(e.target.value)} />
          </div>
          <button type="submit" className="w-full py-3 rounded-xl font-bold bg-gradient-to-r from-tfPurple to-tfPink hover:opacity-90">
            Sign In to Business Portal
          </button>
        </form>
      </div>
    );
  }

  const navItems: { key: NavKey; label: string; icon: any }[] = [
    { key: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { key: 'profile', label: 'Business Profile', icon: Building2 },
    { key: 'verification', label: 'Verification & Docs', icon: ShieldCheck },
    { key: 'campaigns', label: 'My Campaigns', icon: Megaphone },
    { key: 'create-campaign', label: 'Create Campaign', icon: PlusCircle },
    { key: 'analytics', label: 'Campaign Analytics', icon: BarChart3 },
    { key: 'payments', label: 'Payments & Invoices', icon: CreditCard },
    { key: 'managed-ads', label: 'Managed Ad Production', icon: Clapperboard },
    { key: 'ai-studio', label: 'AI Advertisement Studio', icon: Sparkles },
    { key: 'local-shop', label: 'Local Shop & Catalogue', icon: Store },
    { key: 'team', label: 'Team Members', icon: Users },
  ];

  return (
    <div className="min-h-screen flex bg-tfBg">
      {/* Sidebar */}
      <aside className="w-64 bg-tfSecondary border-r border-purple-500/20 p-4 flex flex-col">
        <div className="flex items-center gap-3 pb-4 mb-4 border-b border-purple-500/20">
          <img src="./logo.png" alt="TicketFree" className="w-9 h-9 rounded-lg" />
          <div>
            <div className="font-extrabold text-sm">TICKETFREE</div>
            <div className="text-[11px] text-[#B8B3CE]">Business Portal</div>
          </div>
        </div>

        <nav className="flex-1 space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = nav === item.key;
            return (
              <button
                key={item.key}
                onClick={() => setNav(item.key)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition ${
                  active ? 'bg-tfPurple text-white' : 'text-[#B8B3CE] hover:bg-tfCard'
                }`}
              >
                <Icon size={17} />
                {item.label}
              </button>
            );
          })}
        </nav>

        <button
          onClick={() => {
            localStorage.removeItem('tf_bp_token');
            setToken(null);
          }}
          className="flex items-center gap-2 px-3 py-2.5 text-sm text-red-400 hover:bg-red-500/10 rounded-xl"
        >
          <LogOut size={17} /> Logout
        </button>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-6 overflow-y-auto">
        <header className="flex items-center justify-between mb-6 pb-4 border-b border-purple-500/20">
          <div>
            <h2 className="text-2xl font-extrabold">{business?.brandName || 'Business Workspace'}</h2>
            <p className="text-xs text-[#B8B3CE]">
              Verification Status:{' '}
              <span className="text-emerald-400 font-bold">{business?.verificationStatus || 'LOADING'}</span>
            </p>
          </div>
          {statusMsg && <div className="px-4 py-2 rounded-xl bg-tfCard border border-tfPink/50 text-xs">{statusMsg}</div>}
        </header>

        {nav === 'dashboard' && (
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="bg-tfCard p-5 rounded-2xl border border-purple-500/25">
              <div className="text-xs text-[#B8B3CE]">Active Campaigns</div>
              <div className="text-3xl font-black mt-1">{analytics?.activeCampaigns ?? 0}</div>
            </div>
            <div className="bg-tfCard p-5 rounded-2xl border border-purple-500/25">
              <div className="text-xs text-[#B8B3CE]">Total Budget</div>
              <div className="text-3xl font-black mt-1 text-tfBlue">₹{(analytics?.totalBudget ?? 0).toLocaleString()}</div>
            </div>
            <div className="bg-tfCard p-5 rounded-2xl border border-purple-500/25">
              <div className="text-xs text-[#B8B3CE]">Verified Views</div>
              <div className="text-3xl font-black mt-1 text-emerald-400">{(analytics?.totalVerifiedViews ?? 0).toLocaleString()}</div>
            </div>
            <div className="bg-tfCard p-5 rounded-2xl border border-purple-500/25">
              <div className="text-xs text-[#B8B3CE]">Local Listings</div>
              <div className="text-3xl font-black mt-1 text-tfPink">{listings.length}</div>
            </div>
          </div>
        )}

        {nav === 'create-campaign' && (
          <form onSubmit={handleCreateCampaign} className="max-w-2xl bg-tfCard p-6 rounded-2xl border border-purple-500/25 space-y-4">
            <h3 className="text-lg font-bold">Create Advertising Campaign</h3>
            <input className="w-full bg-tfSecondary p-3 rounded-xl text-sm" placeholder="Campaign Title" value={campForm.title} onChange={(e) => setCampForm({ ...campForm, title: e.target.value })} required />
            <textarea className="w-full bg-tfSecondary p-3 rounded-xl text-sm" placeholder="Campaign Brief & Required Message" rows={3} value={campForm.brief} onChange={(e) => setCampForm({ ...campForm, brief: e.target.value })} required />
            <div className="grid grid-cols-2 gap-4">
              <input className="bg-tfSecondary p-3 rounded-xl text-sm" type="number" placeholder="Creator Reward (INR)" value={campForm.rewardAmount} onChange={(e) => setCampForm({ ...campForm, rewardAmount: e.target.value })} required />
              <input className="bg-tfSecondary p-3 rounded-xl text-sm" type="number" placeholder="Verified View Target" value={campForm.verifiedViewTarget} onChange={(e) => setCampForm({ ...campForm, verifiedViewTarget: e.target.value })} required />
              <input className="bg-tfSecondary p-3 rounded-xl text-sm" type="number" placeholder="Winner Slots" value={campForm.winnerSlots} onChange={(e) => setCampForm({ ...campForm, winnerSlots: e.target.value })} required />
              <input className="bg-tfSecondary p-3 rounded-xl text-sm" type="number" placeholder="Total Budget (INR)" value={campForm.totalBudget} onChange={(e) => setCampForm({ ...campForm, totalBudget: e.target.value })} required />
            </div>
            <button type="submit" className="px-6 py-3 rounded-xl bg-gradient-to-r from-tfPurple to-tfPink font-bold text-sm">
              Submit Campaign
            </button>
          </form>
        )}

        {nav === 'campaigns' && (
          <div className="space-y-3">
            {campaigns.map((c) => (
              <div key={c.id} className="bg-tfCard p-5 rounded-2xl border border-purple-500/25 flex justify-between items-center">
                <div>
                  <div className="font-bold text-lg">{c.title}</div>
                  <div className="text-xs text-[#B8B3CE]">{c.category} • Target: {c.verifiedViewTarget.toLocaleString()} verified views • Reward: ₹{c.rewardAmount}</div>
                </div>
                <span className="px-3 py-1 rounded-full text-xs font-bold bg-tfPurple/30 border border-tfPurple">{c.status}</span>
              </div>
            ))}
          </div>
        )}

        {nav === 'local-shop' && (
          <div className="space-y-6">
            <form onSubmit={handleAddListing} className="bg-tfCard p-5 rounded-2xl border border-purple-500/25 space-y-3 max-w-2xl">
              <h3 className="font-bold">Add Local Product / Service Listing</h3>
              <input className="w-full bg-tfSecondary p-3 rounded-xl text-sm" placeholder="Product or Service Name" value={listingForm.title} onChange={(e) => setListingForm({ ...listingForm, title: e.target.value })} required />
              <input className="w-full bg-tfSecondary p-3 rounded-xl text-sm" placeholder="Description" value={listingForm.description} onChange={(e) => setListingForm({ ...listingForm, description: e.target.value })} required />
              <div className="grid grid-cols-2 gap-3">
                <input className="bg-tfSecondary p-3 rounded-xl text-sm" type="number" placeholder="Price (INR)" value={listingForm.price} onChange={(e) => setListingForm({ ...listingForm, price: e.target.value })} />
                <input className="bg-tfSecondary p-3 rounded-xl text-sm" placeholder="Offer (e.g. 10% OFF)" value={listingForm.offerText} onChange={(e) => setListingForm({ ...listingForm, offerText: e.target.value })} />
              </div>
              <button className="px-5 py-2.5 rounded-xl bg-tfPurple font-bold text-sm">Publish Listing</button>
            </form>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {listings.map((l) => (
                <div key={l.id} className="bg-tfCard p-4 rounded-xl border border-purple-500/25">
                  <div className="font-bold">{l.title}</div>
                  <div className="text-xs text-[#B8B3CE]">{l.description}</div>
                  <div className="text-sm text-amber-400 font-bold mt-2">{l.priceLabel}</div>
                </div>
              ))}
            </div>
          </div>
        )}

        {nav === 'managed-ads' && (
          <div className="space-y-4 max-w-2xl">
            <form onSubmit={handleManagedAd} className="bg-tfCard p-5 rounded-2xl border border-purple-500/25 space-y-3">
              <h3 className="font-bold">Request TicketFree Managed Ad Production</h3>
              <select className="w-full bg-tfSecondary p-3 rounded-xl text-sm" value={managedForm.adType} onChange={(e) => setManagedForm({ ...managedForm, adType: e.target.value })}>
                <option value="NORMAL_VIDEO">Normal Video Advertisement</option>
                <option value="POSTER">Promotional Poster</option>
                <option value="FILM_PROMO">Film / Music Promotion</option>
              </select>
              <textarea className="w-full bg-tfSecondary p-3 rounded-xl text-sm" placeholder="Describe your creative brief..." value={managedForm.brief} onChange={(e) => setManagedForm({ ...managedForm, brief: e.target.value })} required />
              <button className="px-5 py-2.5 rounded-xl bg-tfPink font-bold text-sm">Submit Production Request</button>
            </form>
            {adRequests.map((r) => (
              <div key={r.id} className="bg-tfCard p-4 rounded-xl border border-purple-500/25 flex justify-between">
                <div><div className="font-bold text-sm">{r.adType}</div><div className="text-xs text-[#B8B3CE]">{r.brief}</div></div>
                <span className="text-xs font-bold text-tfBlue">{r.productionState}</span>
              </div>
            ))}
          </div>
        )}

        {nav === 'ai-studio' && (
          <div className="space-y-4 max-w-2xl">
            <div className="p-3 rounded-xl bg-tfCard border border-amber-400/40 text-xs text-amber-200">
              AI Studio Provider Status: {aiConfigured ? 'CONNECTED' : 'UNCONFIGURED (Set AI_STUDIO_PROVIDER & AI_STUDIO_API_KEY in backend/.env. No fake AI outputs are generated.)'}
            </div>
            <form onSubmit={handleAiJob} className="bg-tfCard p-5 rounded-2xl border border-purple-500/25 space-y-3">
              <select className="w-full bg-tfSecondary p-3 rounded-xl text-sm" value={aiForm.jobType} onChange={(e) => setAiForm({ ...aiForm, jobType: e.target.value })}>
                <option value="SCRIPT">AI Ad Script</option>
                <option value="POSTER">AI Poster</option>
                <option value="VIDEO_AD">AI Promotional Video</option>
                <option value="VOICEOVER">AI Voiceover / Dubbing</option>
              </select>
              <textarea className="w-full bg-tfSecondary p-3 rounded-xl text-sm" placeholder="Enter prompt..." value={aiForm.prompt} onChange={(e) => setAiForm({ ...aiForm, prompt: e.target.value })} required />
              <button className="px-5 py-2.5 rounded-xl bg-tfPurple font-bold text-sm">Queue AI Studio Job</button>
            </form>
            {aiJobs.map((j) => (
              <div key={j.id} className="bg-tfCard p-4 rounded-xl border border-purple-500/25 flex justify-between">
                <div><div className="font-bold text-sm">{j.jobType}</div><div className="text-xs text-[#B8B3CE]">{j.prompt}</div></div>
                <span className="text-xs font-bold text-amber-400">{j.status}</span>
              </div>
            ))}
          </div>
        )}

        {nav === 'payments' && (
          <div className="space-y-4 max-w-2xl">
            <div className="bg-tfCard p-5 rounded-2xl border border-purple-500/25 space-y-3">
              <h3 className="font-bold text-lg">Business Advertising Wallet</h3>
              <div className="text-2xl font-black text-emerald-400">Available: ₹{(adWallet.availableInr || 0).toLocaleString()}</div>
              <div className="text-xs text-[#B8B3CE]">Deposited: ₹{adWallet.totalDepositedInr || 0} • Spent: ₹{adWallet.totalSpentInr || 0}</div>
              <div className="flex gap-2">
                <input type="number" className="bg-tfSecondary p-2.5 rounded-xl text-sm flex-1" value={depositAmt} onChange={(e) => setDepositAmt(e.target.value)} />
                <button
                  onClick={async () => {
                    await bpFetch('/business/ad-wallet/deposit', { method: 'POST', body: JSON.stringify({ amountInr: Number(depositAmt) }) });
                    const w = await bpFetch('/business/ad-wallet');
                    setAdWallet(w);
                    setStatusMsg(`Deposited ₹${depositAmt} to Advertising Wallet.`);
                  }}
                  className="px-4 py-2 rounded-xl bg-tfPurple text-sm font-bold"
                >
                  Deposit Funds
                </button>
              </div>
            </div>
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                await bpFetch('/business/promote-listing', { method: 'POST', body: JSON.stringify(promoForm) });
                const w = await bpFetch('/business/ad-wallet');
                setAdWallet(w);
                setPromoForm({ campaignName: '', mediaUrl: '', totalBudget: '500', placement: 'CREATOR_HUB_BAR' });
                setStatusMsg('Product/Service Promotion launched!');
              }}
              className="bg-tfCard p-5 rounded-2xl border border-purple-500/25 space-y-3"
            >
              <h3 className="font-bold">Promote Product / Service (Meta-Ads Style)</h3>
              <input className="w-full bg-tfSecondary p-2.5 rounded-xl text-sm" placeholder="Campaign Name" value={promoForm.campaignName} onChange={(e) => setPromoForm({ ...promoForm, campaignName: e.target.value })} required />
              <input className="w-full bg-tfSecondary p-2.5 rounded-xl text-sm" placeholder="Promotional Image/Video URL" value={promoForm.mediaUrl} onChange={(e) => setPromoForm({ ...promoForm, mediaUrl: e.target.value })} required />
              <div className="grid grid-cols-2 gap-2">
                <input type="number" className="bg-tfSecondary p-2.5 rounded-xl text-sm" placeholder="Total Budget (₹)" value={promoForm.totalBudget} onChange={(e) => setPromoForm({ ...promoForm, totalBudget: e.target.value })} />
                <select className="bg-tfSecondary p-2.5 rounded-xl text-sm" value={promoForm.placement} onChange={(e) => setPromoForm({ ...promoForm, placement: e.target.value })}>
                  <option value="CREATOR_HUB_BAR">Creator Hub Ad Bar</option>
                  <option value="FEED">Feed Ads</option>
                  <option value="REELS">Reels Ads</option>
                  <option value="SHOP">Sponsored Shop</option>
                </select>
              </div>
              <button className="px-5 py-2.5 rounded-xl bg-tfPink text-sm font-bold">Launch Promotion</button>
            </form>
          </div>
        )}

        {(nav === 'profile' || nav === 'verification' || nav === 'analytics' || nav === 'team') && (
          <div className="bg-tfCard p-6 rounded-2xl border border-purple-500/25 space-y-3">
            <h3 className="font-bold text-lg capitalize">{nav.replace('-', ' ')}</h3>
            <p className="text-sm text-[#B8B3CE]">
              Connected to live Business API (`/api/v1/business/*`). Legal Name: {business?.legalName} • City: {business?.city} • Payments Recorded: {payments.length} • Team Members: {team.length}.
            </p>
            {nav === 'verification' && (
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  await bpFetch('/business/documents', { method: 'POST', body: JSON.stringify(docForm) });
                  setDocForm({ docType: 'GST', fileUrl: '' });
                  loadWorkspace();
                }}
                className="flex gap-2 pt-2"
              >
                <input className="bg-tfSecondary p-2.5 rounded-xl text-sm flex-1" placeholder="Document URL (GST/PAN/Trade License)" value={docForm.fileUrl} onChange={(e) => setDocForm({ ...docForm, fileUrl: e.target.value })} required />
                <button className="px-4 py-2 rounded-xl bg-tfPurple text-sm font-bold">Submit Doc</button>
              </form>
            )}
            {nav === 'team' && (
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  await bpFetch('/business/team', { method: 'POST', body: JSON.stringify({ identifier: teamEmail, role: 'MANAGER' }) });
                  setTeamEmail('');
                  loadWorkspace();
                }}
                className="flex gap-2 pt-2"
              >
                <input className="bg-tfSecondary p-2.5 rounded-xl text-sm flex-1" placeholder="Invite user by email/username" value={teamEmail} onChange={(e) => setTeamEmail(e.target.value)} required />
                <button className="px-4 py-2 rounded-xl bg-tfPurple text-sm font-bold">Add Member</button>
              </form>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
