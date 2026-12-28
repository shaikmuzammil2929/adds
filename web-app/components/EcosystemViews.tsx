"use client";

import React, { useState } from "react";
import {
  Sparkles,
  Trophy,
  Wallet,
  ShoppingBag,
  Megaphone,
  Play,
  ExternalLink,
  ArrowLeft,
  CheckCircle2,
  Clock,
  TrendingUp,
  Coins,
  Plus,
  ShoppingCart,
  MessageCircle,
  Globe,
  BarChart3,
  ArrowUpRight,
  Search,
  Mic,
  Heart,
  Calendar,
  Store,
  LayoutGrid,
  Car,
  GraduationCap,
  Wrench,
  Sofa,
  Shirt,
  HeartPulse,
  Apple,
  MapPin,
} from "lucide-react";
import { GLASS_CARD, GRADIENT_BTN, ScreenId } from "../app/types";
import { MapboxExplorer } from "./MapboxExplorer";

export function AdPromoBar({
  onWatchVideoAd,
}: {
  onWatchVideoAd?: (title: string) => void;
}) {
  const [playingVideo, setPlayingVideo] = useState(false);

  return (
    <div className={`${GLASS_CARD} rounded-2xl p-3 border-amber-400/35 space-y-2`}>
      <div className="flex items-center justify-between text-[10px] text-amber-300 font-bold uppercase tracking-wider">
        <span>Sponsored Promotion</span>
        <span>Ad • Non-Intrusive</span>
      </div>
      <div className="flex items-center gap-3">
        <div
          onClick={() => {
            setPlayingVideo((v) => !v);
            onWatchVideoAd?.("Spice Bazaar & Indie Film Promo");
          }}
          className="relative w-20 h-14 rounded-xl overflow-hidden shrink-0 cursor-pointer border border-white/15"
        >
          <img
            src="https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=300"
            alt="Sponsored Ad"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-black/35 flex items-center justify-center">
            <Play className="w-4 h-4 fill-white text-white" />
          </div>
        </div>
        <div className="flex-1 min-w-0">
          <div className="text-xs font-bold truncate">
            {playingVideo ? "Playing Ad Preview..." : "Spice Bazaar Festival & Film Promo"}
          </div>
          <p className="text-[11px] text-purple-200/80 truncate">
            Flat 10% OFF • Watch trailer or visit store
          </p>
        </div>
        <a
          href="https://adds-pxua.vercel.app/?promo=spice-bazaar"
          target="_blank"
          rel="noreferrer"
          className="px-3 py-1.5 rounded-full bg-white/10 hover:bg-white/20 text-[11px] font-bold flex items-center gap-1 shrink-0"
        >
          Visit <ExternalLink className="w-3 h-3" />
        </a>
      </div>
    </div>
  );
}

export function EcosystemViews({
  screen,
  setScreen,
}: {
  screen: ScreenId;
  setScreen: (s: ScreenId) => void;
}) {
  // Coin State
  const [coins, setCoins] = useState(125);
  const [coinsToday, setCoinsToday] = useState(0);
  const [redeemedCoins, setRedeemedCoins] = useState(100);
  const [adWatching, setAdWatching] = useState(false);
  const [coinMsg, setCoinMsg] = useState("");

  // Shop Listing Subscription State (₹50/mo, ₹140/qtr, ₹500/yr)
  const [shopSub, setShopSub] = useState<{ planCode: string; amountInr: number; expiresAt: string } | null>(null);
  const [selectedPlan, setSelectedPlan] = useState<"MONTHLY_50" | "QUARTERLY_140" | "YEARLY_500">("MONTHLY_50");

  // Advertising Packages & Promotion Bundles State
  const [adPackages] = useState([
    { id: "pkg-1", name: "Image Pack — Starter", family: "IMAGE_PACK", tier: "Starter", deliverables: ["3 Static Posters", "Feed (1:1) & Story (9:16)", "2 Revisions"], turnaround: "2 days", prodFee: 499, adSpend: 0 },
    { id: "pkg-2", name: "Video Pack — Single Promo Reel", family: "VIDEO_PACK", tier: "Single Reel", deliverables: ["1 Vertical Reel (9:16)", "Captions & CTA", "2 Revisions"], turnaround: "3 days", prodFee: 999, adSpend: 0 },
    { id: "pkg-3", name: "Promotion Pack — Local Reach", family: "PROMOTION_PACK", tier: "Local Reach", deliverables: ["Campaign Setup", "7-Day Active Promotion", "Verified Report"], turnaround: "1 day", prodFee: 499, adSpend: 1000 },
    { id: "pkg-4", name: "Combo Pack — Business Launch", family: "COMBO_PACK", tier: "Launch", deliverables: ["4 Image Creatives", "2 Short Reels", "7-Day Ad Campaign"], turnaround: "4 days", prodFee: 1499, adSpend: 1000 },
    { id: "pkg-5", name: "B2B Pack — Dealer Connect", family: "B2B_PACK", tier: "Dealer Connect", deliverables: ["6 Catalogue Creatives", "1 B2B Video", "Lead Campaign"], turnaround: "5 days", prodFee: 2499, adSpend: 1500 },
  ]);
  const [pkgFamilyFilter, setPkgFamilyFilter] = useState("ALL");
  const [selectedPkg, setSelectedPkg] = useState<any>(null);
  const [briefForm, setBriefForm] = useState({ businessName: "", goal: "Brand Awareness", targetLocation: "Hyderabad", language: "English", briefText: "" });
  const [bundleOrders, setBundleOrders] = useState<any[]>([]);

  React.useEffect(() => {
    try {
      const today = new Date().toISOString().slice(0, 10);
      const savedCoins = localStorage.getItem("radds_coin_balance");
      if (savedCoins) setCoins(Number(savedCoins));
      if (localStorage.getItem("radds_daily_coin_date") === today) setCoinsToday(1);
      const savedSub = localStorage.getItem("radds_shop_subscription");
      if (savedSub) setShopSub(JSON.parse(savedSub));
      const savedOrders = localStorage.getItem("radds_ad_bundle_orders");
      if (savedOrders) setBundleOrders(JSON.parse(savedOrders));
    } catch {}
  }, []);

  // Wallet & Monetization State
  const [availableWallet, setAvailableWallet] = useState(2850);
  const [pendingWallet] = useState(500);
  const [withdrawnWallet, setWithdrawnWallet] = useState(1000);
  const [withdrawAmount, setWithdrawAmount] = useState("500");
  const [withdrawDest, setWithdrawDest] = useState("emma@upi");
  const [withdrawMethod, setWithdrawMethod] = useState<"UPI" | "BANK_TRANSFER">("UPI");
  const [withdrawals, setWithdrawals] = useState([
    { id: "w1", amount: 1000, method: "UPI", status: "PAID", proof: "https://ticketfree.app/proof/w1" },
  ]);

  // Creator Hub Challenges State
  const [hubTab, setHubTab] = useState<"challenges" | "bundles" | "create">("challenges");
  const [joinedIds, setJoinedIds] = useState<Record<string, boolean>>({});
  const [challenges, setChallenges] = useState([
    {
      id: "ch-1",
      title: "Indie Bike Showroom Launch Challenge",
      brand: "Velocity Motors",
      category: "Automobile Promotion",
      prize: 15000,
      budget: 25000,
      deadline: "2026-12-20",
      publishDate: "2026-12-21",
      status: "ACCEPTING_SUBMISSIONS",
      participants: 84,
      leader: "@realFestor (100K genuine views)",
    },
    {
      id: "ch-2",
      title: "Blockbuster Movie Song Dance Recreation",
      brand: "Starlight Productions",
      category: "Movie Songs & Dance",
      prize: 10000,
      budget: 20000,
      deadline: "2026-12-18",
      publishDate: "2026-12-19",
      status: "PROMOTION_ACTIVE",
      participants: 142,
      leader: "@emmawilson (78.4K genuine views)",
    },
  ]);
  const [newCamp, setNewCamp] = useState({
    title: "",
    brand: "",
    category: "Product Demonstration",
    prize: "5000",
    budget: "10000",
    duration: "30",
  });

  // Shop & Cart State (matches image copy 43.png)
  const [shopTab, setShopTab] = useState<"browse" | "map" | "myshop" | "cart">("browse");
  const [shopSearch, setShopSearch] = useState("");
  const [shopCat, setShopCat] = useState("All");
  const [shopFavs, setShopFavs] = useState<string[]>([]);
  const [dealSlide, setDealSlide] = useState(0);
  const [activeProduct, setActiveProduct] = useState<any>(null);
  const [products, setProducts] = useState([
    {
      id: "p1",
      shop: "AudioHub Store",
      type: "PRODUCT",
      title: "Wireless Headphones",
      badge: "Bestseller",
      price: 2299,
      discountPrice: 1499,
      category: "Electronics",
      stock: 25,
      externalUrl: "",
      whatsapp: "919000000003",
      img: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=400",
    },
    {
      id: "p2",
      shop: "Stride Footwear",
      type: "PRODUCT",
      title: "Sports Shoes",
      badge: "New",
      price: 2999,
      discountPrice: 1999,
      category: "Fashion",
      stock: 18,
      externalUrl: "",
      whatsapp: "919000000003",
      img: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=400",
    },
    {
      id: "p3",
      shop: "TimeTech India",
      type: "PRODUCT",
      title: "Smart Watch",
      badge: "",
      price: 3499,
      discountPrice: 2499,
      category: "Electronics",
      stock: 15,
      externalUrl: "",
      whatsapp: "919000000003",
      img: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=400",
    },
    {
      id: "s1",
      shop: "QuickFix Pro",
      type: "SERVICE",
      title: "Plumbing Service (At Home)",
      badge: "",
      price: 399,
      discountPrice: 299,
      category: "Home Services",
      stock: 99,
      externalUrl: "",
      whatsapp: "919000000004",
      img: "https://images.unsplash.com/photo-1585704032915-c3400ca199e7?w=400",
    },
    {
      id: "s2",
      shop: "CoolCare Technicians",
      type: "SERVICE",
      title: "AC Repair & Service (At Home)",
      badge: "",
      price: 699,
      discountPrice: 499,
      category: "Home Services",
      stock: 99,
      externalUrl: "",
      whatsapp: "919000000004",
      img: "https://images.unsplash.com/photo-1621905251189-08b45d6a269e?w=400",
    },
    {
      id: "s3",
      shop: "SparkleHome Crew",
      type: "SERVICE",
      title: "Home Cleaning Service",
      badge: "",
      price: 599,
      discountPrice: 399,
      category: "Home Services",
      stock: 99,
      externalUrl: "",
      whatsapp: "919000000004",
      img: "https://images.unsplash.com/photo-1581578731548-c646400cc692?w=400",
    },
  ]);
  const [cart, setCart] = useState<{ id: string; title: string; price: number; qty: number }[]>([]);
  const [newProd, setNewProd] = useState({ title: "", price: "499", type: "PRODUCT", category: "Clothing", whatsapp: "919000000003" });
  const [shopMsg, setShopMsg] = useState("");

  // =========================================================
  // MODULE 2: DAILY REWARD COIN CENTRE
  // =========================================================
  if (screen === "coins") {
    const startRewardedAd = () => {
      if (coinsToday >= 1) {
        setCoinMsg("Daily limit reached (1 Coin/day). Come back tomorrow!");
        return;
      }
      setAdWatching(true);
      setCoinMsg("Playing eligible rewarded ad... Please wait for completion.");
      setTimeout(() => {
        setAdWatching(false);
        setCoins((c) => {
          const next = c + 1;
          try {
            localStorage.setItem("radds_coin_balance", String(next));
            localStorage.setItem("radds_daily_coin_date", new Date().toISOString().slice(0, 10));
          } catch {}
          return next;
        });
        setCoinsToday(1);
        setCoinMsg("Verified completion! +1 Coin credited to your wallet.");
      }, 1500);
    };

    const convertToWallet = () => {
      if (coins < 100) {
        setCoinMsg("Minimum 100 Coins required to convert (100 Coins = ₹5).");
        return;
      }
      setCoins((c) => c - 100);
      setRedeemedCoins((r) => r + 100);
      setAvailableWallet((w) => w + 5);
      setCoinMsg("Converted 100 Coins → ₹5 added to your Withdrawable Wallet!");
    };

    return (
      <div className="p-4 max-w-2xl mx-auto space-y-4">
        <div className="flex items-center gap-3">
          <button onClick={() => setScreen("earnings")} className="p-2 rounded-xl bg-white/10">
            <ArrowLeft className="w-4 h-4" />
          </button>
          <h2 className="text-xl font-black flex items-center gap-2">
            <Coins className="w-5 h-5 text-amber-400" /> Daily Reward Coins
          </h2>
        </div>

        <div className={`${GLASS_CARD} rounded-3xl p-5 border-amber-400/40 space-y-3`}>
          <div className="text-xs text-purple-200">Total Coin Balance</div>
          <div className="text-3xl font-black text-amber-300">{coins} Coins</div>
          <div className="grid grid-cols-3 gap-2 text-xs pt-1">
            <div className="p-2.5 rounded-xl bg-white/5">
              <div className="text-purple-300/75 text-[10px]">Earned Today</div>
              <div className="font-bold">{coinsToday} / 1</div>
            </div>
            <div className="p-2.5 rounded-xl bg-white/5">
              <div className="text-purple-300/75 text-[10px]">Redeemed</div>
              <div className="font-bold">{redeemedCoins}</div>
            </div>
            <div className="p-2.5 rounded-xl bg-white/5">
              <div className="text-purple-300/75 text-[10px]">Rate (Admin Set)</div>
              <div className="font-bold text-emerald-400">100 = ₹5</div>
            </div>
          </div>

          {coinMsg && (
            <div className="p-3 rounded-xl bg-emerald-500/15 border border-emerald-400/40 text-xs text-emerald-200">
              {coinMsg}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
            <button
              onClick={startRewardedAd}
              disabled={adWatching}
              className={`h-11 rounded-full text-xs ${GRADIENT_BTN}`}
            >
              {adWatching ? "Verifying Ad Completion..." : "Watch Rewarded Ad (+1 Coin)"}
            </button>
            <button
              onClick={convertToWallet}
              className="h-11 rounded-full bg-white/10 hover:bg-white/15 border border-amber-400/40 text-xs font-bold text-amber-300"
            >
              Convert 100 Coins → ₹5
            </button>
          </div>
        </div>
      </div>
    );
  }

  // =========================================================
  // MODULE 3 & 8: CREATOR HUB – BRAND CHALLENGES
  // =========================================================
  if (screen === "creatorHub") {
    return (
      <div className="p-4 max-w-2xl mx-auto space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <button onClick={() => setScreen("profile")} className="p-2 rounded-xl bg-white/10">
              <ArrowLeft className="w-4 h-4" />
            </button>
            <h2 className="text-xl font-black">Creator Hub</h2>
          </div>
          <div className="flex gap-1 bg-white/5 p-1 rounded-full">
            <button
              onClick={() => setHubTab("challenges")}
              className={`px-2.5 py-1 rounded-full text-[11px] font-bold ${hubTab === "challenges" ? GRADIENT_BTN : "text-purple-200"}`}
            >
              Challenges
            </button>
            <button
              onClick={() => setHubTab("bundles")}
              className={`px-2.5 py-1 rounded-full text-[11px] font-bold ${hubTab === "bundles" ? GRADIENT_BTN : "text-purple-200"}`}
            >
              Ad Bundles
            </button>
            <button
              onClick={() => setHubTab("create")}
              className={`px-2.5 py-1 rounded-full text-[11px] font-bold ${hubTab === "create" ? GRADIENT_BTN : "text-purple-200"}`}
            >
              + Campaign
            </button>
          </div>
        </div>

        {/* Universal Non-Intrusive Ad Bar near Creator Hub */}
        <AdPromoBar />

        {hubTab === "bundles" ? (
          <div className="space-y-4">
            <div className="flex gap-1.5 overflow-x-auto pb-1">
              {[
                { id: "ALL", label: "All Bundles" },
                { id: "IMAGE_PACK", label: "Image Packs" },
                { id: "VIDEO_PACK", label: "Video Packs" },
                { id: "PROMOTION_PACK", label: "Promotion" },
                { id: "COMBO_PACK", label: "Combo" },
                { id: "B2B_PACK", label: "B2B" },
              ].map((f) => (
                <button
                  key={f.id}
                  onClick={() => setPkgFamilyFilter(f.id)}
                  className={`px-3 py-1.5 rounded-full text-[11px] font-bold shrink-0 ${pkgFamilyFilter === f.id ? GRADIENT_BTN : GLASS_CARD}`}
                >
                  {f.label}
                </button>
              ))}
            </div>

            <div className="space-y-3">
              {adPackages
                .filter((p) => pkgFamilyFilter === "ALL" || p.family === pkgFamilyFilter)
                .map((p) => (
                  <div key={p.id} className={`${GLASS_CARD} rounded-2xl p-4 space-y-2.5`}>
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <span className="text-[10px] px-2 py-0.5 rounded-full bg-pink-500/25 text-pink-200 font-bold">
                          {p.tier} • {p.turnaround}
                        </span>
                        <h3 className="text-sm font-extrabold mt-1">{p.name}</h3>
                      </div>
                      <div className="text-right shrink-0">
                        <div className="text-sm font-black text-emerald-400">₹{(p.prodFee + p.adSpend).toLocaleString()}</div>
                        <div className="text-[10px] text-purple-300">Prod ₹{p.prodFee} + Ad ₹{p.adSpend}</div>
                      </div>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {p.deliverables.map((d: string) => (
                        <span key={d} className="text-[10px] bg-white/5 px-2 py-0.5 rounded-md text-purple-200">{d}</span>
                      ))}
                    </div>
                    <button
                      onClick={() => setSelectedPkg(p)}
                      className={`w-full h-9 rounded-full text-xs ${GRADIENT_BTN}`}
                    >
                      Select Bundle &amp; Submit Brief
                    </button>
                  </div>
                ))}

              <button
                onClick={() => setSelectedPkg({ id: null, name: "Custom Promotion Bundle", prodFee: 0, adSpend: 0 })}
                className="w-full py-3 rounded-2xl border border-dashed border-purple-400/50 text-xs font-bold text-purple-200 hover:bg-white/5"
              >
                + Build Custom Promotion Bundle (Request Quote)
              </button>
            </div>

            {selectedPkg && (
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  const order = {
                    id: `ord-${Date.now()}`,
                    packageName: selectedPkg.name,
                    businessName: briefForm.businessName,
                    goal: briefForm.goal,
                    targetLocation: briefForm.targetLocation,
                    totalInr: (selectedPkg.prodFee || 0) + (selectedPkg.adSpend || 0),
                    status: selectedPkg.id ? "IN_PRODUCTION" : "QUOTE_REQUESTED",
                  };
                  const apiBase = process.env.NEXT_PUBLIC_API_URL;
                  if (apiBase) {
                    fetch(`${apiBase}/ads/orders`, {
                      method: "POST",
                      headers: { "Content-Type": "application/json" },
                      body: JSON.stringify({ packageId: selectedPkg.id, ...briefForm }),
                    }).catch(() => {});
                  }
                  const next = [order, ...bundleOrders];
                  setBundleOrders(next);
                  try { localStorage.setItem("radds_ad_bundle_orders", JSON.stringify(next)); } catch {}
                  setSelectedPkg(null);
                  setBriefForm({ businessName: "", goal: "Brand Awareness", targetLocation: "Hyderabad", language: "English", briefText: "" });
                }}
                className={`${GLASS_CARD} rounded-2xl p-4 space-y-2.5 text-xs border-pink-500/40`}
              >
                <div className="flex justify-between items-center">
                  <span className="font-bold text-sm">Brief: {selectedPkg.name}</span>
                  <button type="button" onClick={() => setSelectedPkg(null)} className="text-purple-300">Cancel</button>
                </div>
                <input required placeholder="Company / Brand / Shop Name" value={briefForm.businessName} onChange={(e) => setBriefForm({ ...briefForm, businessName: e.target.value })} className="w-full h-9 px-3 rounded-xl bg-white/5 border border-white/15 outline-none" />
                <div className="grid grid-cols-2 gap-2">
                  <select value={briefForm.goal} onChange={(e) => setBriefForm({ ...briefForm, goal: e.target.value })} className="h-9 px-2.5 rounded-xl bg-[#0E0722] border border-white/15">
                    <option value="Brand Awareness">Brand Awareness</option>
                    <option value="Product Sales">Product Sales</option>
                    <option value="Enquiries / Leads">Enquiries / Leads</option>
                    <option value="Store Visits">Store Visits</option>
                  </select>
                  <input placeholder="Target City / Area" value={briefForm.targetLocation} onChange={(e) => setBriefForm({ ...briefForm, targetLocation: e.target.value })} className="h-9 px-3 rounded-xl bg-white/5 border border-white/15 outline-none" />
                </div>
                <textarea required rows={2} placeholder="Describe offer, deliverables & target audience..." value={briefForm.briefText} onChange={(e) => setBriefForm({ ...briefForm, briefText: e.target.value })} className="w-full p-2.5 rounded-xl bg-white/5 border border-white/15 outline-none" />
                <button type="submit" className={`w-full h-10 rounded-full font-bold ${GRADIENT_BTN}`}>
                  {selectedPkg.id ? `Confirm Order (₹${selectedPkg.prodFee + selectedPkg.adSpend})` : "Submit Custom Quote Request"}
                </button>
              </form>
            )}

            {bundleOrders.length > 0 && (
              <div className="space-y-2">
                <div className="text-xs font-bold text-purple-200">My Promotion Orders</div>
                {bundleOrders.map((o) => (
                  <div key={o.id} className={`${GLASS_CARD} p-3 rounded-xl flex justify-between items-center text-xs`}>
                    <div>
                      <div className="font-bold">{o.packageName}</div>
                      <div className="text-[11px] text-purple-300">{o.businessName} • {o.goal} ({o.targetLocation})</div>
                    </div>
                    <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-[10px] font-bold">{o.status}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        ) : hubTab === "challenges" ? (
          <div className="space-y-3">
            {challenges.map((ch) => {
              const joined = Boolean(joinedIds[ch.id]);
              return (
                <div key={ch.id} className={`${GLASS_CARD} rounded-2xl p-4 space-y-2.5`}>
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="text-[10px] px-2 py-0.5 rounded-full bg-purple-500/30 text-purple-200 font-bold">
                        {ch.category} • {ch.status.replace(/_/g, " ")}
                      </span>
                      <h3 className="text-sm font-extrabold mt-1">{ch.title}</h3>
                      <p className="text-xs text-purple-300/80">Brand: {ch.brand}</p>
                    </div>
                    <div className="text-right shrink-0">
                      <div className="text-sm font-black text-amber-300">₹{ch.prize.toLocaleString()}</div>
                      <div className="text-[10px] text-purple-300">Prize Pool</div>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-[11px] bg-white/5 p-2.5 rounded-xl">
                    <div className="flex items-center gap-1 text-purple-200">
                      <Clock className="w-3.5 h-3.5 text-pink-400" /> Deadline: {ch.deadline}
                    </div>
                    <div className="flex items-center gap-1 text-purple-200">
                      <TrendingUp className="w-3.5 h-3.5 text-emerald-400" /> Simultaneous: {ch.publishDate}
                    </div>
                  </div>

                  <div className="text-[11px] text-emerald-300 font-semibold">
                    Current Genuine-View Leader: {ch.leader}
                  </div>

                  <div className="flex gap-2">
                    <button
                      onClick={() => setJoinedIds((p) => ({ ...p, [ch.id]: true }))}
                      className={`flex-1 py-2 rounded-full text-xs font-bold ${
                        joined ? "bg-emerald-500 text-black" : GRADIENT_BTN
                      }`}
                    >
                      {joined ? "Joined ✓" : "Participate / Recreate Video"}
                    </button>
                    <button
                      onClick={() => setScreen("createReel")}
                      className="px-4 py-2 rounded-full bg-white/10 text-xs font-bold"
                    >
                      Upload Entry
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              setChallenges((prev) => [
                {
                  id: String(Date.now()),
                  title: newCamp.title,
                  brand: newCamp.brand,
                  category: newCamp.category,
                  prize: Number(newCamp.prize),
                  budget: Number(newCamp.budget),
                  deadline: "2026-12-25",
                  publishDate: "2026-12-26",
                  status: "ACCEPTING_SUBMISSIONS",
                  participants: 0,
                  leader: "Pending simultaneous publish",
                },
                ...prev,
              ]);
              setNewCamp({ title: "", brand: "", category: "Product Demonstration", prize: "5000", budget: "10000", duration: "30" });
              setHubTab("challenges");
            }}
            className={`${GLASS_CARD} rounded-2xl p-4 space-y-3 text-xs`}
          >
            <div className="text-sm font-bold">Launch Brand Promotional Challenge</div>
            <input required placeholder="Campaign Title" value={newCamp.title} onChange={(e) => setNewCamp({ ...newCamp, title: e.target.value })} className="w-full h-10 px-3 rounded-xl bg-white/5 border border-white/15 outline-none" />
            <input required placeholder="Company / Brand Name" value={newCamp.brand} onChange={(e) => setNewCamp({ ...newCamp, brand: e.target.value })} className="w-full h-10 px-3 rounded-xl bg-white/5 border border-white/15 outline-none" />
            <div className="grid grid-cols-2 gap-2">
              <input type="number" placeholder="Winner Prize (₹)" value={newCamp.prize} onChange={(e) => setNewCamp({ ...newCamp, prize: e.target.value })} className="h-10 px-3 rounded-xl bg-white/5 border border-white/15 outline-none" />
              <input type="number" placeholder="Total Budget (₹)" value={newCamp.budget} onChange={(e) => setNewCamp({ ...newCamp, budget: e.target.value })} className="h-10 px-3 rounded-xl bg-white/5 border border-white/15 outline-none" />
            </div>
            <button type="submit" className={`w-full h-11 rounded-full text-xs ${GRADIENT_BTN}`}>
              Publish Brand Challenge
            </button>
          </form>
        )}
      </div>
    );
  }

  // =========================================================
  // MODULE 4 & 5: MY EARNINGS, MONETIZATION & WITHDRAWAL
  // =========================================================
  if (screen === "earnings") {
    const requestWithdrawal = (e: React.FormEvent) => {
      e.preventDefault();
      const amt = Number(withdrawAmount);
      if (amt <= 0 || amt > availableWallet) return;
      setAvailableWallet((w) => w - amt);
      setWithdrawals((prev) => [
        { id: `w-${Date.now()}`, amount: amt, method: withdrawMethod, status: "PENDING", proof: "" },
        ...prev,
      ]);
    };

    return (
      <div className="p-4 max-w-2xl mx-auto space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <button onClick={() => setScreen("profile")} className="p-2 rounded-xl bg-white/10">
              <ArrowLeft className="w-4 h-4" />
            </button>
            <h2 className="text-xl font-black">My Earnings &amp; Wallet</h2>
          </div>
          <button
            onClick={() => setScreen("coins")}
            className="px-3 py-1.5 rounded-full bg-amber-400/20 border border-amber-400/50 text-amber-300 text-xs font-bold flex items-center gap-1"
          >
            <Coins className="w-3.5 h-3.5" /> {coins} Coins
          </button>
        </div>

        <AdPromoBar />

        {/* Separated Balances */}
        <div className={`${GLASS_CARD} rounded-3xl p-5 space-y-3`}>
          <div className="flex justify-between items-center">
            <div>
              <div className="text-xs text-purple-200">Available Withdrawable Balance</div>
              <div className="text-3xl font-black text-emerald-400">₹{availableWallet.toLocaleString()}</div>
            </div>
            <button
              onClick={() => setScreen("shop")}
              className="px-3.5 py-2 rounded-full bg-white/10 text-xs font-bold flex items-center gap-1"
            >
              Use in Shop <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
            <div className="p-2.5 rounded-xl bg-white/5">
              <div className="text-[10px] text-purple-300/75">Monthly Video</div>
              <div className="font-bold">₹850</div>
            </div>
            <div className="p-2.5 rounded-xl bg-white/5">
              <div className="text-[10px] text-purple-300/75">Challenge Prizes</div>
              <div className="font-bold">₹2,000</div>
            </div>
            <div className="p-2.5 rounded-xl bg-white/5">
              <div className="text-[10px] text-purple-300/75">Pending</div>
              <div className="font-bold text-amber-300">₹{pendingWallet}</div>
            </div>
            <div className="p-2.5 rounded-xl bg-white/5">
              <div className="text-[10px] text-purple-300/75">Withdrawn</div>
              <div className="font-bold">₹{withdrawnWallet}</div>
            </div>
          </div>
        </div>

        {/* Module 4: Monthly Creator Monetization Progress */}
        <div className={`${GLASS_CARD} rounded-2xl p-4 space-y-2.5`}>
          <div className="flex items-center justify-between">
            <div className="text-sm font-bold flex items-center gap-1.5">
              <BarChart3 className="w-4 h-4 text-pink-400" /> Monthly Creator Monetization
            </div>
            <span className="text-[10px] px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 font-bold">
              Progress: 85%
            </span>
          </div>
          <div className="text-xs text-purple-200 space-y-1">
            <div className="flex justify-between"><span>Followers</span><span>850 / 1,000</span></div>
            <div className="h-1.5 rounded-full bg-white/10"><div className="w-[85%] h-full bg-pink-500 rounded-full" /></div>
            <div className="flex justify-between pt-1"><span>Eligible Watch Hours</span><span>720 / 1,000 hrs</span></div>
            <div className="h-1.5 rounded-full bg-white/10"><div className="w-[72%] h-full bg-purple-500 rounded-full" /></div>
          </div>
          <div className="text-[11px] text-purple-300/80 pt-1">
            Current Month Aggregate Views (All Videos): <strong className="text-white">50,000</strong> • Est. Rate: Configurable by Admin
          </div>
        </div>

        {/* Withdrawal Form */}
        <form onSubmit={requestWithdrawal} className={`${GLASS_CARD} rounded-2xl p-4 space-y-3 text-xs`}>
          <div className="text-sm font-bold">Withdraw Earnings</div>
          <div className="grid grid-cols-2 gap-2">
            <select value={withdrawMethod} onChange={(e) => setWithdrawMethod(e.target.value as any)} className="h-10 px-3 rounded-xl bg-[#0E0722] border border-white/15">
              <option value="UPI">UPI Transfer</option>
              <option value="BANK_TRANSFER">Bank Transfer</option>
            </select>
            <input type="number" value={withdrawAmount} onChange={(e) => setWithdrawAmount(e.target.value)} placeholder="Amount (₹)" className="h-10 px-3 rounded-xl bg-white/5 border border-white/15 outline-none" />
          </div>
          <input value={withdrawDest} onChange={(e) => setWithdrawDest(e.target.value)} placeholder="UPI ID or Bank Account" className="w-full h-10 px-3 rounded-xl bg-white/5 border border-white/15 outline-none" />
          <button type="submit" className={`w-full h-11 rounded-full text-xs ${GRADIENT_BTN}`}>
            Request Withdrawal
          </button>
        </form>

        {/* Withdrawal History */}
        <div className="space-y-2">
          {withdrawals.map((w) => (
            <div key={w.id} className={`${GLASS_CARD} p-3 rounded-xl flex justify-between items-center text-xs`}>
              <div>
                <div className="font-bold">₹{w.amount} via {w.method}</div>
                <div className="text-[10px] text-purple-300/75">Status: {w.status}</div>
              </div>
              {w.proof && <span className="text-[10px] text-emerald-400 font-bold">Proof Verified ✓</span>}
            </div>
          ))}
        </div>
      </div>
    );
  }

  // =========================================================
  // MODULE 6 & 7: SHOP, SERVICES, CART & PROMOTE PRODUCT
  // =========================================================
  if (screen === "shop") {
    const cartTotal = cart.reduce((s, c) => s + c.price * c.qty, 0);
    const categories = [
      { label: "Electronics", img: "https://images.unsplash.com/photo-1498049794561-7780e7231661?w=200" },
      { label: "Fashion", img: "https://images.unsplash.com/photo-1445205170230-053b83016050?w=200" },
      { label: "Home & Living", img: "https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=200" },
      { label: "Home Services", img: "https://images.unsplash.com/photo-1581578731548-c646400cc692?w=200" },
      { label: "Health & Wellness", img: "https://images.unsplash.com/photo-1505576399279-565b52d4ac71?w=200" },
      { label: "Grocery & Daily Needs", img: "https://images.unsplash.com/photo-1542838132-92c53300491e?w=200" },
      { label: "Vehicle Services", img: "https://images.unsplash.com/photo-1486262715619-67b85e0b08d3?w=200" },
      { label: "Education & Training", img: "https://images.unsplash.com/photo-1503676260728-1c00da094a0b?w=200" },
      { label: "Beauty & Personal Care", img: "https://images.unsplash.com/photo-1596462502278-27bfdc403348?w=200" },
      { label: "More Categories", img: "" },
    ];

    const matchesQuery = (p: (typeof products)[number]) => {
      if (shopCat !== "All" && shopCat !== "More Categories" && p.category !== shopCat) return false;
      if (shopSearch.trim() && !p.title.toLowerCase().includes(shopSearch.toLowerCase()) && !p.shop.toLowerCase().includes(shopSearch.toLowerCase())) return false;
      return true;
    };

    const productItems = products.filter((p) => p.type === "PRODUCT" && matchesQuery(p));
    const serviceItems = products.filter((p) => p.type === "SERVICE" && matchesQuery(p));

    return (
      <div className="p-4 max-w-2xl mx-auto space-y-4">
        {/* Header (matches image copy 43.png) */}
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <button onClick={() => (shopTab === "browse" ? setScreen("home") : setShopTab("browse"))} className="p-2 rounded-xl bg-white/10 hover:bg-white/20 shrink-0">
              <ArrowLeft className="w-4 h-4" />
            </button>
            <ShoppingBag className="w-7 h-7 text-pink-400 shrink-0" />
            <div className="min-w-0">
              <h2 className="text-lg sm:text-xl font-black leading-tight">Shop</h2>
              <p className="text-[11px] text-purple-200/80 truncate">Buy Products &amp; Book Services</p>
            </div>
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              onClick={() => setShopTab(shopTab === "map" ? "browse" : "map")}
              className={`px-2.5 py-1.5 rounded-2xl text-xs font-bold flex items-center gap-1 ${shopTab === "map" ? GRADIENT_BTN : GLASS_CARD}`}
            >
              <MapPin className="w-3.5 h-3.5 text-pink-400" /> Map
            </button>
            <button
              onClick={() => setShopTab("cart")}
              className={`px-3 py-1.5 rounded-2xl text-xs font-bold flex items-center gap-1.5 ${shopTab === "cart" ? GRADIENT_BTN : GLASS_CARD}`}
            >
              <ShoppingCart className="w-4 h-4" /> ({cart.length})
            </button>
          </div>
        </div>

        {/* Floating / Hanging Action Button on Shop Page */}
        <button
          onClick={() => setShopTab(shopTab === "myshop" ? "browse" : "myshop")}
          className="fixed bottom-24 right-4 z-40 px-4 py-2.5 rounded-full bg-gradient-to-r from-[#7C3AED] via-[#A855F7] to-[#EC4899] text-white text-xs font-extrabold flex items-center gap-1.5 shadow-[0_8px_25px_rgba(236,72,153,0.45)] border border-pink-300/40 hover:scale-105 transition"
        >
          <Store className="w-4 h-4" />
          <span>{shopTab === "myshop" ? "← Browse Shop" : "List Your Product or Service +"}</span>
        </button>

        {shopMsg && (
          <div className="p-3 rounded-xl bg-emerald-500/15 border border-emerald-400/40 text-xs text-emerald-200 flex justify-between items-center gap-2">
            <span>{shopMsg}</span>
            <button onClick={() => setShopMsg("")} className="text-[11px] underline shrink-0">OK</button>
          </div>
        )}

        {shopTab === "map" && (
          <div className="space-y-3">
            <div className="text-xs text-purple-200">Discover nearby local shops &amp; home services on Mapbox</div>
            <MapboxExplorer
              onSelectSpot={(spot) => setShopMsg(`Selected ${spot.name} (${spot.city})`)}
            />
          </div>
        )}

        {shopTab === "browse" && (
          <div className="space-y-4">
            {/* Search Bar */}
            <div className="flex items-center gap-2.5 bg-white/5 border border-purple-400/30 rounded-full px-4 h-11">
              <Search className="w-4 h-4 text-purple-300 shrink-0" />
              <input
                value={shopSearch}
                onChange={(e) => setShopSearch(e.target.value)}
                placeholder="Search for products, services, brands..."
                className="flex-1 bg-transparent text-xs sm:text-sm text-white placeholder:text-purple-300/60 outline-none"
              />
              <Mic className="w-4 h-4 text-purple-300 shrink-0" />
            </div>

            {/* Top Deals Banner (Interactive 4-Slide Carousel) */}
            {(() => {
              const deals = [
                {
                  title: "Top Deals",
                  highlight: "For You",
                  sub: "Best Products & Services at Great Prices",
                  img: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=300",
                  cat: "All",
                },
                {
                  title: "Home Services",
                  highlight: "At Doorstep",
                  sub: "Plumbing, AC Repair & Cleaning from ₹299",
                  img: "https://images.unsplash.com/photo-1581578731548-c646400cc692?w=300",
                  cat: "Home Services",
                },
                {
                  title: "Smart Tech",
                  highlight: "Up to 50% OFF",
                  sub: "Headphones, Smart Watches & Gadgets",
                  img: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=300",
                  cat: "Electronics",
                },
                {
                  title: "Fresh Style",
                  highlight: "New Arrivals",
                  sub: "Trending Footwear & Fashion Picks",
                  img: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=300",
                  cat: "Fashion",
                },
              ];
              const d = deals[dealSlide];
              return (
                <div className="space-y-2">
                  <div className="rounded-3xl p-4 bg-gradient-to-r from-[#2D1057] via-[#5B21B6] to-[#9333EA] border border-pink-400/40 shadow-xl flex items-center gap-4">
                    <img
                      src={d.img}
                      alt={d.title}
                      className="w-24 h-24 sm:w-28 sm:h-28 rounded-2xl object-cover shrink-0 shadow-lg"
                    />
                    <div className="space-y-1.5">
                      <div className="text-lg sm:text-xl font-black leading-tight text-white">
                        {d.title} <span className="text-amber-300">{d.highlight}</span>
                      </div>
                      <p className="text-[11px] sm:text-xs text-purple-100/90">{d.sub}</p>
                      <button
                        onClick={() => setShopCat(d.cat)}
                        className="px-4 py-1.5 rounded-full bg-amber-400 hover:bg-amber-300 text-black text-xs font-extrabold transition"
                      >
                        Shop Now &gt;
                      </button>
                    </div>
                  </div>
                  <div className="flex justify-center gap-1.5">
                    {deals.map((_, idx) => (
                      <button
                        key={idx}
                        onClick={() => setDealSlide(idx)}
                        aria-label={`Deal slide ${idx + 1}`}
                        className={`h-2 rounded-full transition-all ${dealSlide === idx ? "w-5 bg-white" : "w-2 bg-white/30"}`}
                      />
                    ))}
                  </div>
                </div>
              );
            })()}

            {/* Categories 5x2 Grid */}
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <h3 className="text-sm sm:text-base font-black">Categories</h3>
                <button onClick={() => setShopCat("All")} className="text-xs font-bold text-purple-200 hover:text-white">
                  {shopCat === "All" ? "View All >" : "Reset Filter >"}
                </button>
              </div>
              <div className="grid grid-cols-5 gap-2">
                {categories.map((cat) => {
                  const active = shopCat === cat.label;
                  return (
                    <button
                      key={cat.label}
                      onClick={() => setShopCat(cat.label === "More Categories" || active ? "All" : cat.label)}
                      className={`rounded-2xl p-1.5 flex flex-col items-center justify-center text-center gap-1.5 border transition ${
                        active ? "bg-purple-600/35 border-pink-400" : `${GLASS_CARD} border-purple-400/20 hover:border-purple-400/50`
                      }`}
                    >
                      {cat.img ? (
                        <img src={cat.img} alt={cat.label} className="w-10 h-10 rounded-xl object-cover shadow-md border border-white/15" />
                      ) : (
                        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-sky-500/30 to-purple-600/40 flex items-center justify-center border border-white/15">
                          <LayoutGrid className="w-5 h-5 text-cyan-300" />
                        </div>
                      )}
                      <span className="text-[9px] sm:text-[10px] font-semibold leading-tight line-clamp-2">{cat.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Products for You */}
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <h3 className="text-sm sm:text-base font-black">Products for You</h3>
                <button onClick={() => setShopCat("All")} className="text-xs font-bold text-purple-200 hover:text-white">
                  View All &gt;
                </button>
              </div>
              <div className="grid grid-cols-3 gap-2.5">
                {productItems.map((p: any) => {
                  const fav = shopFavs.includes(p.id);
                  return (
                    <div key={p.id} className={`${GLASS_CARD} rounded-2xl overflow-hidden flex flex-col justify-between`}>
                      <div className="relative h-24 sm:h-28 cursor-pointer" onClick={() => setActiveProduct(p)}>
                        <img src={p.img} alt={p.title} className="w-full h-full object-cover" />
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            setShopFavs((prev) => (prev.includes(p.id) ? prev.filter((x) => x !== p.id) : [...prev, p.id]));
                          }}
                          className="absolute top-1.5 right-1.5 w-6 h-6 rounded-full bg-black/50 flex items-center justify-center"
                        >
                          <Heart className={`w-3.5 h-3.5 ${fav ? "fill-pink-500 text-pink-500" : "text-white"}`} />
                        </button>
                        {p.badge && (
                          <span className={`absolute bottom-1.5 left-1.5 px-1.5 py-0.5 rounded-full text-[9px] font-extrabold ${p.badge === "Bestseller" ? "bg-amber-400 text-black" : "bg-teal-400 text-black"}`}>
                            ★ {p.badge}
                          </span>
                        )}
                      </div>
                      <div className="p-2 space-y-1.5">
                        <div onClick={() => setActiveProduct(p)} className="text-[11px] font-bold leading-tight line-clamp-2 cursor-pointer">{p.title}</div>
                        <div className="flex items-center justify-between gap-1">
                          <div className="text-[11px] font-black text-white">
                            ₹{p.discountPrice.toLocaleString()}
                            <span className="block text-[9px] line-through text-purple-300/60 font-normal">₹{p.price.toLocaleString()}</span>
                          </div>
                          <button
                            onClick={() => {
                              setCart((prev) => [...prev, { id: p.id, title: p.title, price: p.discountPrice, qty: 1 }]);
                              setShopMsg(`Added "${p.title}" to cart.`);
                            }}
                            className="w-7 h-7 rounded-lg bg-purple-600 hover:bg-purple-500 flex items-center justify-center shrink-0"
                            title="Add to Cart"
                          >
                            <ShoppingCart className="w-3.5 h-3.5 text-white" />
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Services for You */}
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <h3 className="text-sm sm:text-base font-black">Services for You</h3>
                <button onClick={() => setShopCat("Home Services")} className="text-xs font-bold text-purple-200 hover:text-white">
                  View All &gt;
                </button>
              </div>
              <div className="grid grid-cols-3 gap-2.5">
                {serviceItems.map((s) => (
                  <div key={s.id} className={`${GLASS_CARD} rounded-2xl overflow-hidden flex flex-col justify-between`}>
                    <img src={s.img} alt={s.title} className="w-full h-24 sm:h-28 object-cover" />
                    <div className="p-2 space-y-1.5">
                      <div className="text-[11px] font-bold leading-tight line-clamp-2">{s.title}</div>
                      <div className="flex items-center justify-between gap-1">
                        <div className="text-[10px] text-purple-200">
                          Starting at <span className="font-black text-amber-300 block">₹{s.discountPrice}</span>
                        </div>
                        <a
                          href={`https://wa.me/${s.whatsapp}?text=${encodeURIComponent(`Hi, I want to book "${s.title}" (Starting at ₹${s.discountPrice}) from R ADDS Shop.`)}`}
                          target="_blank"
                          rel="noreferrer"
                          className="w-7 h-7 rounded-lg bg-purple-600 hover:bg-purple-500 flex items-center justify-center shrink-0"
                          title="Book Service"
                        >
                          <Calendar className="w-3.5 h-3.5 text-white" />
                        </a>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {activeProduct && (
              <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-end sm:items-center justify-center p-4" onClick={() => setActiveProduct(null)}>
                <div className={`${GLASS_CARD} w-full max-w-md rounded-3xl p-4 space-y-3 border-pink-400/40`} onClick={(e) => e.stopPropagation()}>
                  <img src={activeProduct.img} alt={activeProduct.title} className="w-full h-44 object-cover rounded-2xl" />
                  <div className="flex justify-between items-start gap-2">
                    <div>
                      <div className="text-[11px] text-pink-300 font-bold">{activeProduct.shop} • {activeProduct.category}</div>
                      <div className="text-base font-black">{activeProduct.title}</div>
                    </div>
                    <div className="text-right">
                      <div className="text-base font-black text-amber-300">₹{activeProduct.discountPrice.toLocaleString()}</div>
                      <div className="text-[11px] line-through text-purple-300/60">₹{activeProduct.price.toLocaleString()}</div>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => {
                        setCart((prev) => [...prev, { id: activeProduct.id, title: activeProduct.title, price: activeProduct.discountPrice, qty: 1 }]);
                        setShopMsg(`Added "${activeProduct.title}" to cart.`);
                        setActiveProduct(null);
                      }}
                      className={`flex-1 h-10 rounded-full text-xs font-bold ${GRADIENT_BTN}`}
                    >
                      Add to Cart
                    </button>
                    <a
                      href={`https://wa.me/${activeProduct.whatsapp}?text=${encodeURIComponent(`Hi, I want to order "${activeProduct.title}" (₹${activeProduct.discountPrice}) from R ADDS Shop.`)}`}
                      target="_blank"
                      rel="noreferrer"
                      className="flex-1 h-10 rounded-full bg-emerald-600 text-xs font-bold flex items-center justify-center gap-1"
                    >
                      <MessageCircle className="w-3.5 h-3.5" /> WhatsApp Order
                    </a>
                  </div>
                  <button onClick={() => setActiveProduct(null)} className="w-full py-2 text-xs text-purple-300">Close</button>
                </div>
              </div>
            )}
          </div>
        )}

        {shopTab === "myshop" && (
          <div className="space-y-4">
            <div className={`${GLASS_CARD} rounded-2xl p-4 space-y-3 text-xs border-amber-400/30`}>
              <div className="flex items-center justify-between">
                <div>
                  <div className="font-bold text-sm text-white">Local Shop Listing Subscription</div>
                  <div className="text-[11px] text-purple-300">Required to list local shop products on R ADDS</div>
                </div>
                {shopSub && (
                  <span className="px-2.5 py-1 rounded-full bg-emerald-500/20 text-emerald-300 text-[10px] font-bold">
                    Active ✓
                  </span>
                )}
              </div>

              {!shopSub ? (
                <>
                  <div className="grid grid-cols-3 gap-2">
                    {[
                      { code: "MONTHLY_50" as const, label: "Monthly", price: 50, days: 30 },
                      { code: "QUARTERLY_140" as const, label: "Quarterly", price: 140, days: 90 },
                      { code: "YEARLY_500" as const, label: "Yearly", price: 500, days: 365 },
                    ].map((pl) => (
                      <button
                        key={pl.code}
                        type="button"
                        onClick={() => setSelectedPlan(pl.code)}
                        className={`p-2.5 rounded-xl border text-center transition ${
                          selectedPlan === pl.code ? "border-pink-400 bg-pink-500/20" : "border-white/10 bg-white/5"
                        }`}
                      >
                        <div className="font-bold">{pl.label}</div>
                        <div className="text-sm font-black text-amber-300">₹{pl.price}</div>
                        <div className="text-[10px] text-purple-300">{pl.days} days</div>
                      </button>
                    ))}
                  </div>
                  <button
                    type="button"
                    onClick={async () => {
                      const planMap = { MONTHLY_50: { amountInr: 50, days: 30 }, QUARTERLY_140: { amountInr: 140, days: 90 }, YEARLY_500: { amountInr: 500, days: 365 } };
                      const info = planMap[selectedPlan];
                      const activateLocal = () => {
                        const sub = {
                          planCode: selectedPlan,
                          amountInr: info.amountInr,
                          expiresAt: new Date(Date.now() + info.days * 86400000).toISOString().slice(0, 10),
                        };
                        setShopSub(sub);
                        try { localStorage.setItem("radds_shop_subscription", JSON.stringify(sub)); } catch {}
                        setShopMsg(`Shop Listing Subscription activated (₹${info.amountInr})!`);
                      };

                      const apiBase = process.env.NEXT_PUBLIC_API_URL;
                      const token = typeof window !== "undefined" ? localStorage.getItem("radds_access_token") : null;
                      if (apiBase && !apiBase.includes("your-backend-domain.com") && token) {
                        try {
                          const orderRes = await fetch(`${apiBase}/shop/subscription/order`, {
                            method: "POST",
                            headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
                            body: JSON.stringify({ planCode: selectedPlan }),
                          });
                          if (orderRes.ok) {
                            const order = await orderRes.json();
                            const rzpKey = order.keyId || process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID;
                            if (rzpKey && typeof window !== "undefined") {
                              if (!(window as any).Razorpay) {
                                await new Promise<void>((resolve) => {
                                  const s = document.createElement("script");
                                  s.src = "https://checkout.razorpay.com/v1/checkout.js";
                                  s.onload = () => resolve();
                                  s.onerror = () => resolve();
                                  document.body.appendChild(s);
                                });
                              }
                              if ((window as any).Razorpay) {
                                const rzp = new (window as any).Razorpay({
                                  key: rzpKey,
                                  amount: order.amountPaise || info.amountInr * 100,
                                  currency: "INR",
                                  name: "R ADDS Shop Listing",
                                  description: `${selectedPlan} Subscription`,
                                  order_id: order.orderId,
                                  handler: async (resp: any) => {
                                    await fetch(`${apiBase}/shop/subscription/verify`, {
                                      method: "POST",
                                      headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
                                      body: JSON.stringify({ ...resp, planCode: selectedPlan }),
                                    });
                                    activateLocal();
                                  },
                                });
                                rzp.open();
                                return;
                              }
                            }
                          }
                        } catch {}
                      }
                      activateLocal();
                    }}
                    className={`w-full h-10 rounded-full font-bold ${GRADIENT_BTN}`}
                  >
                    Pay &amp; Activate Listing Plan
                  </button>
                </>
              ) : (
                <div className="text-[11px] text-emerald-300">
                  Plan: <span className="font-bold">{shopSub.planCode}</span> (₹{shopSub.amountInr}) • Valid until {shopSub.expiresAt}
                </div>
              )}
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!shopSub) {
                  setShopMsg("Please activate the ₹50/month (or Quarterly/Yearly) Shop Listing Subscription above first.");
                  return;
                }
                setProducts((prev) => [
                {
                  id: String(Date.now()),
                  shop: "My R ADDS Shop",
                  type: newProd.type,
                  title: newProd.title,
                  badge: "New",
                  price: Number(newProd.price),
                  discountPrice: Number(newProd.price),
                  category: newProd.category,
                  stock: 15,
                  externalUrl: "",
                  whatsapp: newProd.whatsapp,
                  img: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=400",
                },
                ...prev,
              ]);
              setNewProd({ title: "", price: "499", type: "PRODUCT", category: "Clothing", whatsapp: "919000000003" });
              setShopMsg("Product/Service published to Shop!");
              setShopTab("browse");
            }}
            className={`${GLASS_CARD} rounded-2xl p-4 space-y-3 text-xs`}
          >
            <div className="text-sm font-bold">Add Product or Service to Your Shop</div>
            <input required placeholder="Product / Service Name" value={newProd.title} onChange={(e) => setNewProd({ ...newProd, title: e.target.value })} className="w-full h-10 px-3 rounded-xl bg-white/5 border border-white/15 outline-none" />
            <div className="grid grid-cols-2 gap-2">
              <select value={newProd.type} onChange={(e) => setNewProd({ ...newProd, type: e.target.value })} className="h-10 px-3 rounded-xl bg-[#0E0722] border border-white/15">
                <option value="PRODUCT">Physical Product</option>
                <option value="SERVICE">Service</option>
              </select>
              <input type="number" placeholder="Price (₹)" value={newProd.price} onChange={(e) => setNewProd({ ...newProd, price: e.target.value })} className="h-10 px-3 rounded-xl bg-white/5 border border-white/15 outline-none" />
            </div>
            <input placeholder="WhatsApp Number (e.g. 919000000003)" value={newProd.whatsapp} onChange={(e) => setNewProd({ ...newProd, whatsapp: e.target.value })} className="w-full h-10 px-3 rounded-xl bg-white/5 border border-white/15 outline-none" />
            <div className="flex gap-2">
              <button type="submit" className={`flex-1 h-11 rounded-full text-xs ${GRADIENT_BTN}`}>
                Publish Listing
              </button>
              <a href="/business" className="px-4 h-11 rounded-full bg-sky-500/20 border border-sky-400/40 flex items-center text-sky-300 font-bold">
                Promote Product →
              </a>
            </div>
          </form>
          </div>
        )}

        {shopTab === "cart" && (
          <div className={`${GLASS_CARD} rounded-2xl p-4 space-y-3`}>
            {cart.length === 0 ? (
              <div className="text-xs text-purple-300 text-center py-6">Your cart is empty.</div>
            ) : (
              <>
                {cart.map((c, idx) => (
                  <div key={idx} className="flex justify-between text-xs border-b border-white/10 pb-2">
                    <span>{c.qty}x {c.title}</span>
                    <span className="font-bold">₹{c.price * c.qty}</span>
                  </div>
                ))}
                <div className="flex justify-between text-sm font-extrabold">
                  <span>Total</span>
                  <span className="text-emerald-400">₹{cartTotal}</span>
                </div>
                <button
                  onClick={() => {
                    if (availableWallet < cartTotal) {
                      setShopMsg("Insufficient Wallet Balance.");
                      return;
                    }
                    setAvailableWallet((w) => w - cartTotal);
                    setCart([]);
                    setShopMsg(`Paid ₹${cartTotal} using your Withdrawable Wallet!`);
                  }}
                  className={`w-full h-11 rounded-full text-xs ${GRADIENT_BTN}`}
                >
                  Pay ₹{cartTotal} with My Earnings Wallet
                </button>
              </>
            )}
          </div>
        )}
      </div>
    );
  }

  return null;
}
