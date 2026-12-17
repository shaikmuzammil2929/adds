"use client";

import React, { useState } from "react";
import {
  ArrowLeft,
  BarChart3,
  Briefcase,
  Building2,
  Check,
  CheckCircle2,
  Crown,
  ExternalLink,
  Film,
  Flame,
  Heart,
  Image as ImageIcon,
  Layers,
  Megaphone,
  MessageCircle,
  Mic,
  Phone,
  Play,
  PlusCircle,
  Search,
  Share2,
  ShieldCheck,
  Sparkles,
  Star,
  Store,
  TrendingUp,
  User,
  Users,
  Video,
  Wallet,
  Zap,
} from "lucide-react";
import { GLASS_CARD, GRADIENT_BTN, ScreenId } from "../app/types";

const AFFILIATE_PRODUCTS = [
  {
    id: "aff-1",
    title: "boAt Rockerz 550 Wireless Headphones",
    category: "Electronics",
    rating: 4.5,
    reviews: "12,540",
    price: 1499,
    mrp: 2999,
    discount: "50% OFF",
    commission: "8%",
    img: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=400",
  },
  {
    id: "aff-2",
    title: "Noise ColorFit Pulse Smart Watch",
    category: "Mobiles",
    rating: 4.4,
    reviews: "8,920",
    price: 1999,
    mrp: 3499,
    discount: "43% OFF",
    commission: "10%",
    img: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=400",
  },
  {
    id: "aff-3",
    title: "Campus Men's Running Shoes",
    category: "Fashion",
    rating: 4.3,
    reviews: "6,431",
    price: 1299,
    mrp: 2299,
    discount: "43% OFF",
    commission: "9%",
    img: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=400",
  },
  {
    id: "aff-4",
    title: "Philips Air Fryer 4.1 L",
    category: "Home & Kitchen",
    rating: 4.6,
    reviews: "18,230",
    price: 6499,
    mrp: 9995,
    discount: "35% OFF",
    commission: "7%",
    img: "https://images.unsplash.com/photo-1585515320310-259814833e62?w=400",
  },
];

export function GrowthHubViews({
  screen,
  setScreen,
}: {
  screen: ScreenId;
  setScreen: (s: ScreenId) => void;
}) {
  // Affiliate State (image copy 36.png)
  const [affSearch, setAffSearch] = useState("");
  const [affCat, setAffCat] = useState("All");
  const [affTab, setAffTab] = useState<"all" | "amazon" | "picks" | "myAffiliate">("all");
  const [myPicks, setMyPicks] = useState<string[]>(["aff-1"]);
  const [promotedAff, setPromotedAff] = useState<{ id: string; title: string; earned: number; clicks: number }[]>([
    { id: "aff-1", title: "boAt Rockerz 550 Wireless Headphones", earned: 1980, clicks: 342 },
  ]);
  const [affMsg, setAffMsg] = useState("");

  // AI Studio State (image copy 39.png)
  const [aiService, setAiService] = useState<"AI Reel" | "AI Poster">("AI Reel");
  const [aiView, setAiView] = useState<"packages" | "bookings">("packages");
  const [aiBookings, setAiBookings] = useState<{ id: string; service: string; pkg: string; price: number; status: string }[]>([]);
  const [aiMsg, setAiMsg] = useState("");

  // Promotions - Paid Ads State (image copy 41.png)
  const [promoType, setPromoType] = useState<"Paid Ads" | "Reel Promotion" | "Company Promotion" | "Business Promotion">("Paid Ads");
  const [selectedPromoPlan, setSelectedPromoPlan] = useState<"Basic" | "Pro" | "Business">("Pro");
  const [promoView, setPromoView] = useState<"plans" | "myPromos">("plans");
  const [showPromoModal, setShowPromoModal] = useState(false);
  const [promoBrief, setPromoBrief] = useState({ title: "", targetCity: "Hyderabad", budget: "1499" });
  const [myPromotions, setMyPromotions] = useState([
    { id: "pr-1", title: "Restaurant Ad Campaign", type: "Paid Ads", status: "Active • 3 Days Left" },
    { id: "pr-2", title: "New Menu Reel", type: "Reel Promotion", status: "Active • 5 Days Left" },
    { id: "pr-3", title: "Festival Offer Promotion", type: "Business Promotion", status: "Completed" },
  ]);

  // Influencer Hub State (image copy 42.png)
  const [infTab, setInfTab] = useState<"home" | "dashboard" | "profile" | "opportunities" | "campaigns" | "earnings" | "reels">("home");
  const [infFilter, setInfFilter] = useState("All");
  const [appliedCampaigns, setAppliedCampaigns] = useState<string[]>(["Fitness Brand Promotion"]);

  // Business Owners Hub State (image copy 42.png)
  const [bizTab, setBizTab] = useState<"home" | "dashboard" | "profile" | "create" | "myPromos" | "leads" | "analytics">("home");
  const [bizPromoFilter, setBizPromoFilter] = useState("All");

  // =========================================================
  // 1. EXPLORE AFFILIATE (image copy 36.png)
  // =========================================================
  if (screen === "affiliate") {
    const filtered = AFFILIATE_PRODUCTS.filter((p) => {
      if (affCat !== "All" && p.category !== affCat) return false;
      if (affTab === "picks" && !myPicks.includes(p.id)) return false;
      if (affSearch.trim() && !p.title.toLowerCase().includes(affSearch.toLowerCase())) return false;
      return true;
    });

    return (
      <div className="p-4 max-w-2xl mx-auto space-y-4">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <button onClick={() => setScreen("home")} className="p-2 rounded-xl bg-white/10 hover:bg-white/20">
              <ArrowLeft className="w-4 h-4" />
            </button>
            <div>
              <h2 className="text-lg font-black leading-tight">Explore Affiliate</h2>
              <p className="text-[11px] text-purple-300/80">Discover &amp; Promote Top Affiliate Products</p>
            </div>
          </div>
          <button
            onClick={() => setAffTab(affTab === "myAffiliate" ? "all" : "myAffiliate")}
            className="px-3 py-1.5 rounded-full bg-purple-600/40 border border-purple-400/40 text-xs font-bold flex items-center gap-1.5"
          >
            <BarChart3 className="w-3.5 h-3.5 text-pink-400" /> My Affiliate
          </button>
        </div>

        {/* Hero Banner */}
        <div className="rounded-3xl p-4 bg-gradient-to-r from-[#2D1057] via-[#4C1D95] to-[#7E22CE] border border-pink-400/35 shadow-xl space-y-3">
          <div className="flex items-start justify-between gap-2">
            <div>
              <div className="text-lg font-black text-white leading-tight">
                Affiliate <span className="text-amber-300">Marketing</span>
              </div>
              <p className="text-xs text-purple-100/90 mt-1">
                Share Products with Reels • Earn Real Commission
              </p>
            </div>
            <span className="px-2.5 py-1 rounded-xl bg-black/40 border border-white/15 text-xs font-black text-amber-300">
              amazon
            </span>
          </div>
          <div className="flex items-center justify-between gap-2 pt-1">
            <div className="flex items-center gap-3 text-[10px] font-semibold text-purple-100">
              <span className="flex items-center gap-1"><Play className="w-3 h-3 text-pink-300" /> Create Reels</span>
              <span className="flex items-center gap-1"><Share2 className="w-3 h-3 text-sky-300" /> Share Product</span>
              <span className="flex items-center gap-1"><Wallet className="w-3 h-3 text-amber-300" /> Earn Commission</span>
            </div>
            <button
              onClick={() => setAffMsg("1. Pick any Amazon product -> 2. Tap Promote to get your link & reel tag -> 3. Earn commission per order!")}
              className="px-3 py-1.5 rounded-full bg-amber-400 text-black text-[11px] font-extrabold shrink-0"
            >
              How It Works ? &gt;
            </button>
          </div>
        </div>

        {affMsg && (
          <div className="p-3 rounded-2xl bg-emerald-500/15 border border-emerald-400/30 text-xs text-emerald-200 flex justify-between items-center gap-2">
            <span>{affMsg}</span>
            <button onClick={() => setAffMsg("")} className="text-[11px] underline shrink-0">OK</button>
          </div>
        )}

        {affTab === "myAffiliate" ? (
          <div className="space-y-3">
            <div className={`${GLASS_CARD} rounded-2xl p-4 flex justify-between items-center`}>
              <div>
                <div className="text-xs text-purple-300">Total Affiliate Commission</div>
                <div className="text-2xl font-black text-emerald-400">
                  ₹{promotedAff.reduce((s, x) => s + x.earned, 0).toLocaleString()}
                </div>
              </div>
              <button onClick={() => setAffTab("all")} className={`px-4 py-2 rounded-full text-xs ${GRADIENT_BTN}`}>
                Browse Products
              </button>
            </div>
            {promotedAff.map((item) => (
              <div key={item.id} className={`${GLASS_CARD} rounded-2xl p-3.5 flex justify-between items-center text-xs`}>
                <div>
                  <div className="font-bold text-sm">{item.title}</div>
                  <div className="text-purple-300 mt-0.5">Clicks: {item.clicks} • Status: Active Link</div>
                </div>
                <div className="text-right font-extrabold text-amber-300">₹{item.earned}</div>
              </div>
            ))}
          </div>
        ) : (
          <>
            {/* Search */}
            <div className="flex items-center gap-2 bg-white/5 border border-purple-400/25 rounded-full px-4 h-11">
              <Search className="w-4 h-4 text-purple-300" />
              <input
                value={affSearch}
                onChange={(e) => setAffSearch(e.target.value)}
                placeholder="Search affiliate products..."
                className="flex-1 bg-transparent text-xs text-white placeholder:text-purple-300/60 outline-none"
              />
              <Mic className="w-4 h-4 text-purple-300" />
            </div>

            {/* Category Pills */}
            <div className="flex gap-2 overflow-x-auto pb-1">
              {["All", "Electronics", "Mobiles", "Fashion", "Home & Kitchen", "Beauty"].map((c) => (
                <button
                  key={c}
                  onClick={() => setAffCat(c)}
                  className={`px-3.5 py-2 rounded-2xl text-xs font-bold shrink-0 border transition ${
                    affCat === c ? "bg-gradient-to-r from-[#EC4899] to-[#7C3AED] border-pink-400 text-white" : `${GLASS_CARD} text-purple-200`
                  }`}
                >
                  {c}
                </button>
              ))}
            </div>

            {/* Filter Tabs */}
            <div className="grid grid-cols-3 gap-2">
              {[
                { id: "all" as const, label: "All Products" },
                { id: "amazon" as const, label: "Amazon" },
                { id: "picks" as const, label: `My Picks (${myPicks.length})` },
              ].map((t) => (
                <button
                  key={t.id}
                  onClick={() => setAffTab(t.id)}
                  className={`h-9 rounded-full text-xs font-bold transition ${
                    affTab === t.id ? GRADIENT_BTN : `${GLASS_CARD} text-purple-200`
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>

            {/* Product List */}
            <div className="space-y-3">
              {filtered.map((p) => {
                const picked = myPicks.includes(p.id);
                return (
                  <div key={p.id} className={`${GLASS_CARD} rounded-2xl p-3 flex gap-3 items-center`}>
                    <img src={p.img} alt={p.title} className="w-20 h-20 rounded-xl object-cover shrink-0 bg-white/10" />
                    <div className="flex-1 min-w-0 space-y-1">
                      <div className="flex items-start justify-between gap-2">
                        <div className="text-sm font-bold leading-snug line-clamp-2">{p.title}</div>
                        <button
                          onClick={() =>
                            setMyPicks((prev) => (prev.includes(p.id) ? prev.filter((x) => x !== p.id) : [...prev, p.id]))
                          }
                          className="shrink-0"
                        >
                          <Heart className={`w-4 h-4 ${picked ? "fill-pink-500 text-pink-500" : "text-purple-300"}`} />
                        </button>
                      </div>
                      <div className="flex items-center gap-1.5 text-[11px] text-amber-300">
                        <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                        <span className="font-bold">{p.rating}</span>
                        <span className="text-purple-300">({p.reviews}) • {p.commission} comm.</span>
                      </div>
                      <div className="flex items-center justify-between gap-2 pt-0.5">
                        <div className="text-xs">
                          <span className="font-black text-white">₹{p.price.toLocaleString()}</span>{" "}
                          <span className="line-through text-purple-300/60 text-[10px]">₹{p.mrp.toLocaleString()}</span>{" "}
                          <span className="text-emerald-400 font-bold text-[10px]">({p.discount})</span>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <button
                            onClick={() => {
                              setPromotedAff((prev) =>
                                prev.some((x) => x.id === p.id)
                                  ? prev.map((x) => (x.id === p.id ? { ...x, clicks: x.clicks + 1 } : x))
                                  : [{ id: p.id, title: p.title, earned: 120, clicks: 1 }, ...prev]
                              );
                              setAffMsg(`Affiliate link ready for "${p.title}"! Attach it to your next Reel.`);
                            }}
                            className={`px-3 py-1.5 rounded-full text-[11px] flex items-center gap-1 ${GRADIENT_BTN}`}
                          >
                            <Play className="w-3 h-3" /> Promote
                          </button>
                          <button
                            onClick={() => setAffMsg(`Copied referral share link for ${p.title}!`)}
                            className="p-1.5 rounded-full bg-white/10 hover:bg-white/20"
                          >
                            <Share2 className="w-3.5 h-3.5 text-purple-200" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        )}
      </div>
    );
  }

  // =========================================================
  // 2. AI STUDIO (image copy 39.png)
  // =========================================================
  if (screen === "aiStudio") {
    const packages = [
      {
        name: "Basic",
        price: 499,
        popular: false,
        features: ["1 Poster / 1 Reel", "Standard Quality", "1 Revision"],
      },
      {
        name: "Pro",
        price: 1499,
        popular: true,
        features: ["3 Posters / 3 Reels", "HD Quality", "Up to 3 Revisions", "Branding (Logo/Text)"],
      },
      {
        name: "Business",
        price: 2999,
        popular: false,
        features: ["5 Posters / 5 Reels", "Premium Quality", "Up to 5 Revisions", "Custom Branding", "Priority Delivery"],
      },
    ];

    return (
      <div className="p-4 max-w-2xl mx-auto space-y-4">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <button onClick={() => setScreen("home")} className="p-2 rounded-xl bg-white/10 hover:bg-white/20">
              <ArrowLeft className="w-4 h-4" />
            </button>
            <div>
              <h2 className="text-lg font-black flex items-center gap-1.5">
                <span className="px-1.5 py-0.5 rounded-lg bg-gradient-to-r from-sky-500 to-purple-600 text-xs">Ai</span>
                AI Studio
              </h2>
              <p className="text-[11px] text-purple-300/80">Get AI Posters, Reels &amp; Creative Packages</p>
            </div>
          </div>
          <button
            onClick={() => setAiView(aiView === "bookings" ? "packages" : "bookings")}
            className="px-3 py-1.5 rounded-full bg-purple-600/40 border border-purple-400/40 text-xs font-bold"
          >
            My Bookings ({aiBookings.length})
          </button>
        </div>

        {/* Hero */}
        <div className="rounded-3xl p-4 bg-gradient-to-r from-[#1A145A] via-[#3B1678] to-[#5B1785] border border-sky-400/35 shadow-xl space-y-2.5">
          <div className="text-base sm:text-lg font-black leading-snug">
            Professional Poster &amp; Reel Creation{" "}
            <span className="text-amber-300">Packages</span>
          </div>
          <div className="flex flex-wrap gap-2 text-[10px] font-semibold">
            <span className="px-2.5 py-1 rounded-full bg-white/10">Business Ads</span>
            <span className="px-2.5 py-1 rounded-full bg-white/10">Product Promos</span>
            <span className="px-2.5 py-1 rounded-full bg-white/10">Brand Reels</span>
          </div>
        </div>

        {aiMsg && (
          <div className="p-3 rounded-2xl bg-emerald-500/15 border border-emerald-400/30 text-xs text-emerald-200 flex justify-between items-center">
            <span>{aiMsg}</span>
            <button onClick={() => setAiMsg("")} className="underline text-[11px]">OK</button>
          </div>
        )}

        {aiView === "bookings" ? (
          <div className="space-y-3">
            {aiBookings.length === 0 ? (
              <div className={`${GLASS_CARD} p-6 rounded-2xl text-center text-xs text-purple-300`}>
                No AI Studio bookings yet. Select a package to book!
              </div>
            ) : (
              aiBookings.map((b) => (
                <div key={b.id} className={`${GLASS_CARD} p-4 rounded-2xl flex justify-between items-center text-xs`}>
                  <div>
                    <div className="font-bold text-sm">{b.service} — {b.pkg} Package</div>
                    <div className="text-purple-300 mt-0.5">Amount: ₹{b.price.toLocaleString()}</div>
                  </div>
                  <span className="px-2.5 py-1 rounded-full bg-emerald-500/20 text-emerald-300 font-bold">{b.status}</span>
                </div>
              ))
            )}
          </div>
        ) : (
          <>
            {/* Choose a Service */}
            <div className="space-y-2">
              <div className="text-xs font-extrabold text-purple-100 border-l-2 border-pink-500 pl-2">Choose a Service</div>
              <div className="grid grid-cols-2 gap-3">
                {(
                  [
                    { id: "AI Reel" as const, desc: "Promotional & Short Reels", icon: Film },
                    { id: "AI Poster" as const, desc: "Creative Posters & Banners", icon: ImageIcon },
                  ]
                ).map((svc) => {
                  const Icon = svc.icon;
                  const active = aiService === svc.id;
                  return (
                    <button
                      key={svc.id}
                      onClick={() => setAiService(svc.id)}
                      className={`p-3.5 rounded-2xl text-center space-y-1.5 border transition ${
                        active ? "bg-purple-600/25 border-pink-400 shadow-[0_0_20px_rgba(236,72,153,0.3)]" : `${GLASS_CARD} border-purple-500/25`
                      }`}
                    >
                      <Icon className="w-6 h-6 mx-auto text-pink-400" />
                      <div className="text-sm font-extrabold">{svc.id}</div>
                      <div className="text-[10px] text-purple-300">{svc.desc}</div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Select a Package */}
            <div className="space-y-2">
              <div className="text-xs font-extrabold text-purple-100 border-l-2 border-pink-500 pl-2">Select a Package</div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {packages.map((pkg) => (
                  <div
                    key={pkg.name}
                    className={`rounded-2xl p-3.5 flex flex-col justify-between space-y-3 border ${
                      pkg.popular
                        ? "bg-gradient-to-b from-[#2E1065] to-[#1A0B3B] border-pink-400 shadow-lg shadow-pink-500/20"
                        : GLASS_CARD
                    }`}
                  >
                    <div className="space-y-2">
                      {pkg.popular && (
                        <span className="inline-block px-2.5 py-0.5 rounded-full bg-pink-500 text-[10px] font-bold text-white">
                          Most Popular
                        </span>
                      )}
                      <div className="text-sm font-black flex items-center gap-1.5">
                        {pkg.popular && <Crown className="w-4 h-4 text-amber-400" />}
                        {pkg.name}
                      </div>
                      <ul className="space-y-1 text-[11px] text-purple-200">
                        {pkg.features.map((f) => (
                          <li key={f} className="flex items-center gap-1.5">
                            <Check className="w-3 h-3 text-emerald-400 shrink-0" /> {f}
                          </li>
                        ))}
                      </ul>
                    </div>
                    <div className="space-y-2 pt-2 border-t border-white/10">
                      <div className="text-xl font-black text-amber-300 text-center">₹{pkg.price.toLocaleString()}</div>
                      <button
                        onClick={() => {
                          setAiBookings((prev) => [
                            { id: `bk-${Date.now()}`, service: aiService, pkg: pkg.name, price: pkg.price, status: "Booked • In Production" },
                            ...prev,
                          ]);
                          setAiMsg(`${aiService} (${pkg.name} - ₹${pkg.price}) booked! View in My Bookings.`);
                        }}
                        className={`w-full h-9 rounded-full text-xs font-bold ${
                          pkg.popular ? GRADIENT_BTN : "bg-white/10 hover:bg-white/20 text-white"
                        }`}
                      >
                        Book Now
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Trust Row */}
            <div className={`${GLASS_CARD} rounded-2xl p-3 grid grid-cols-4 gap-2 text-center text-[10px] font-semibold text-purple-200`}>
              <div><Zap className="w-4 h-4 mx-auto text-pink-400 mb-1" />Professional Designs</div>
              <div><Sparkles className="w-4 h-4 mx-auto text-amber-300 mb-1" />Fast Delivery</div>
              <div><Layers className="w-4 h-4 mx-auto text-sky-400 mb-1" />Revisions Included</div>
              <div><ShieldCheck className="w-4 h-4 mx-auto text-emerald-400 mb-1" />Business Ready</div>
            </div>

            {/* Custom Package WhatsApp CTA */}
            <div className={`${GLASS_CARD} rounded-2xl p-3.5 flex items-center justify-between gap-3`}>
              <div>
                <div className="text-xs font-extrabold">Need a Custom Package?</div>
                <div className="text-[10px] text-purple-300">Tell us your requirement and get a best quote.</div>
              </div>
              <a
                href="https://wa.me/919000000001?text=Hi%20R%20ADDS%2C%20I%20need%20a%20custom%20AI%20Studio%20package"
                target="_blank"
                rel="noreferrer"
                className="px-3 py-2 rounded-full bg-amber-400 text-black text-[11px] font-extrabold shrink-0"
              >
                Enquire on WhatsApp &gt;
              </a>
            </div>
          </>
        )}
      </div>
    );
  }

  // =========================================================
  // 3. PROMOTIONS – PAID ADS (image copy 41.png)
  // =========================================================
  if (screen === "promotions") {
    const promoPlans = [
      { name: "Basic" as const, price: 499, popular: false, bullets: ["1 Day Promotion", "Up to 5,000 Views", "Standard Placement"] },
      { name: "Pro" as const, price: 1499, popular: true, bullets: ["3 Days Promotion", "Up to 20,000 Views", "Highlighted Placement", "Analytics Report"] },
      { name: "Business" as const, price: 2999, popular: false, bullets: ["7 Days Promotion", "Up to 50,000 Views", "Top Placement", "Priority Support"] },
    ];

    return (
      <div className="p-4 max-w-2xl mx-auto space-y-4">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <button onClick={() => setScreen("home")} className="p-2 rounded-xl bg-white/10 hover:bg-white/20">
              <ArrowLeft className="w-4 h-4" />
            </button>
            <div>
              <h2 className="text-lg font-black flex items-center gap-1.5">
                <Megaphone className="w-4 h-4 text-pink-400" /> Promotions – Paid Ads
              </h2>
              <p className="text-[11px] text-purple-300/80">Promote Your Business, Products &amp; Reels</p>
            </div>
          </div>
          <button
            onClick={() => setPromoView(promoView === "myPromos" ? "plans" : "myPromos")}
            className="px-3 py-1.5 rounded-full bg-purple-600/40 border border-purple-400/40 text-xs font-bold"
          >
            My Promotions ({myPromotions.length})
          </button>
        </div>

        {/* Hero */}
        <div className="rounded-3xl p-4 bg-gradient-to-r from-[#2E1065] via-[#4C1D95] to-[#701A75] border border-pink-400/35 shadow-xl space-y-3">
          <div>
            <div className="text-base sm:text-lg font-black">
              Boost Your <span className="text-amber-300">Brand &amp; Business</span>
            </div>
            <p className="text-xs text-purple-100/90 mt-0.5">
              Get More Visibility, Leads &amp; Customers with ReelAdds Promotions
            </p>
          </div>
          <div className="grid grid-cols-4 gap-2 text-center text-[10px] font-bold text-purple-100 pt-1">
            <div className="bg-white/10 rounded-xl py-1.5">More Reach</div>
            <div className="bg-white/10 rounded-xl py-1.5">Real Audience</div>
            <div className="bg-white/10 rounded-xl py-1.5">Business Growth</div>
            <div className="bg-white/10 rounded-xl py-1.5">Lead Gen</div>
          </div>
        </div>

        {promoView === "myPromos" ? (
          <div className="space-y-3">
            {myPromotions.map((mp) => (
              <div key={mp.id} className={`${GLASS_CARD} rounded-2xl p-3.5 flex justify-between items-center text-xs`}>
                <div>
                  <div className="font-bold text-sm">{mp.title}</div>
                  <div className="text-purple-300">{mp.type}</div>
                </div>
                <span className="px-2.5 py-1 rounded-full bg-emerald-500/20 text-emerald-300 font-bold text-[10px]">{mp.status}</span>
              </div>
            ))}
          </div>
        ) : (
          <>
            {/* Choose Promotion Type */}
            <div className="space-y-2">
              <div className="text-xs font-extrabold border-l-2 border-pink-500 pl-2">Choose Promotion Type</div>
              <div className="grid grid-cols-2 gap-2.5">
                {(
                  [
                    { id: "Paid Ads" as const, desc: "Show your ad to a larger audience", icon: Megaphone },
                    { id: "Reel Promotion" as const, desc: "Get more views, likes & engagement", icon: Film },
                    { id: "Company Promotion" as const, desc: "Promote your company, brand or services", icon: Building2 },
                    { id: "Business Promotion" as const, desc: "Increase visibility & get potential customers", icon: Store },
                  ]
                ).map((pt) => {
                  const Icon = pt.icon;
                  const active = promoType === pt.id;
                  return (
                    <button
                      key={pt.id}
                      onClick={() => setPromoType(pt.id)}
                      className={`p-3 rounded-2xl text-center space-y-1 border transition ${
                        active ? "bg-purple-600/25 border-pink-400 shadow-[0_0_20px_rgba(236,72,153,0.3)]" : GLASS_CARD
                      }`}
                    >
                      <Icon className="w-5 h-5 mx-auto text-pink-400" />
                      <div className="text-xs font-extrabold">{pt.id}</div>
                      <div className="text-[10px] text-purple-300 leading-tight">{pt.desc}</div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Choose a Promotion Plan */}
            <div className="space-y-2">
              <div className="text-xs font-extrabold border-l-2 border-pink-500 pl-2">Choose a Promotion Plan</div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {promoPlans.map((pl) => {
                  const selected = selectedPromoPlan === pl.name;
                  return (
                    <div
                      key={pl.name}
                      className={`rounded-2xl p-3.5 flex flex-col justify-between space-y-3 border ${
                        selected || pl.popular
                          ? "bg-gradient-to-b from-[#2E1065] to-[#1A0B3B] border-pink-400"
                          : GLASS_CARD
                      }`}
                    >
                      <div className="space-y-1.5">
                        {pl.popular && (
                          <span className="inline-block px-2 py-0.5 rounded-full bg-pink-500 text-[10px] font-bold">Most Popular</span>
                        )}
                        <div className="text-sm font-black">{pl.name}</div>
                        <ul className="space-y-1 text-[11px] text-purple-200">
                          {pl.bullets.map((b) => (
                            <li key={b} className="flex items-center gap-1">
                              <Check className="w-3 h-3 text-emerald-400 shrink-0" /> {b}
                            </li>
                          ))}
                        </ul>
                      </div>
                      <div className="space-y-2">
                        <div className="text-lg font-black text-amber-300 text-center">₹{pl.price.toLocaleString()}</div>
                        <button
                          onClick={() => {
                            setSelectedPromoPlan(pl.name);
                            setPromoBrief((prev) => ({ ...prev, budget: String(pl.price) }));
                            setShowPromoModal(true);
                          }}
                          className={`w-full h-9 rounded-full text-xs font-bold ${pl.popular ? GRADIENT_BTN : "bg-white/10 hover:bg-white/20"}`}
                        >
                          Select Plan
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {showPromoModal && (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  setMyPromotions((prev) => [
                    { id: `pr-${Date.now()}`, title: promoBrief.title || `${promoType} Campaign`, type: `${promoType} (${selectedPromoPlan})`, status: "Active • Scheduled" },
                    ...prev,
                  ]);
                  setShowPromoModal(false);
                  setPromoView("myPromos");
                }}
                className={`${GLASS_CARD} rounded-2xl p-4 space-y-2.5 text-xs border-pink-400/50`}
              >
                <div className="font-bold text-sm">Book {promoType} — {selectedPromoPlan} Plan (₹{promoBrief.budget})</div>
                <input
                  required
                  placeholder="Campaign / Business / Reel Title"
                  value={promoBrief.title}
                  onChange={(e) => setPromoBrief({ ...promoBrief, title: e.target.value })}
                  className="w-full h-10 px-3 rounded-xl bg-white/5 border border-white/15 outline-none"
                />
                <input
                  placeholder="Target City / Audience"
                  value={promoBrief.targetCity}
                  onChange={(e) => setPromoBrief({ ...promoBrief, targetCity: e.target.value })}
                  className="w-full h-10 px-3 rounded-xl bg-white/5 border border-white/15 outline-none"
                />
                <div className="flex gap-2">
                  <button type="submit" className={`flex-1 h-10 rounded-full font-bold ${GRADIENT_BTN}`}>Confirm &amp; Launch</button>
                  <button type="button" onClick={() => setShowPromoModal(false)} className="px-4 h-10 rounded-full bg-white/10">Cancel</button>
                </div>
              </form>
            )}

            {/* Promotion Details Bar */}
            <div className={`${GLASS_CARD} rounded-2xl p-3.5 flex items-center justify-between gap-3`}>
              <div>
                <div className="text-xs font-extrabold">Promotion Details</div>
                <div className="text-[10px] text-purple-300">Share your ad / reel / business details &amp; target audience.</div>
              </div>
              <button
                onClick={() => setShowPromoModal(true)}
                className="px-3.5 py-2 rounded-full bg-amber-400 text-black text-xs font-extrabold shrink-0"
              >
                Book Promotion →
              </button>
            </div>
          </>
        )}
      </div>
    );
  }

  // =========================================================
  // 4. INFLUENCER HUB (image copy 42.png)
  // =========================================================
  if (screen === "influencerHub") {
    const infTabs = [
      { id: "home" as const, label: "Overview" },
      { id: "dashboard" as const, label: "Dashboard" },
      { id: "profile" as const, label: "Profile" },
      { id: "opportunities" as const, label: "Opportunities" },
      { id: "campaigns" as const, label: "Campaigns" },
      { id: "earnings" as const, label: "Earnings" },
      { id: "reels" as const, label: "My Reels" },
    ];

    return (
      <div className="p-4 max-w-2xl mx-auto space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <button onClick={() => setScreen("home")} className="p-2 rounded-xl bg-white/10 hover:bg-white/20">
              <ArrowLeft className="w-4 h-4" />
            </button>
            <div>
              <h2 className="text-lg font-black flex items-center gap-1.5">
                <Crown className="w-4 h-4 text-amber-400" /> Influencer Hub
              </h2>
              <p className="text-[11px] text-purple-300/80">For Creators &amp; Influencers</p>
            </div>
          </div>
        </div>

        {/* Sub-page Tabs */}
        <div className="flex gap-1.5 overflow-x-auto pb-1">
          {infTabs.map((t) => (
            <button
              key={t.id}
              onClick={() => setInfTab(t.id)}
              className={`px-3 py-1.5 rounded-full text-xs font-bold shrink-0 ${infTab === t.id ? GRADIENT_BTN : GLASS_CARD}`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {infTab === "home" && (
          <div className="space-y-4">
            <div className="rounded-3xl p-5 bg-gradient-to-br from-[#3B0764] via-[#6B21A8] to-[#9D174D] border border-pink-400/40 space-y-3">
              <div className="text-xs font-extrabold text-amber-300">Create • Promote • Earn</div>
              <div className="text-xl font-black leading-tight">Grow as an Influencer with ReelAdds</div>
              <div className="grid grid-cols-4 gap-2 text-[10px] text-center font-semibold">
                <div className="bg-white/10 rounded-xl p-2">Paid Promotions</div>
                <div className="bg-white/10 rounded-xl p-2">Brand Collabs</div>
                <div className="bg-white/10 rounded-xl p-2">Affiliate Earnings</div>
                <div className="bg-white/10 rounded-xl p-2">Creator Campaigns</div>
              </div>
              <button onClick={() => setInfTab("dashboard")} className={`w-full h-11 rounded-full text-sm font-bold ${GRADIENT_BTN}`}>
                Join as Influencer →
              </button>
            </div>

            <div className={`${GLASS_CARD} rounded-2xl p-4 space-y-2 text-xs`}>
              <div className="font-bold text-sm text-amber-300">Why Join?</div>
              {[
                "Get Paid Promotions",
                "Work with Top Brands",
                "Earn through Affiliate Marketing",
                "Build Your Creator Profile",
                "Grow Your Audience & Income",
              ].map((item) => (
                <div key={item} className="flex items-center gap-2 text-purple-100">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" /> {item}
                </div>
              ))}
            </div>
          </div>
        )}

        {infTab === "dashboard" && (
          <div className="space-y-3">
            <div className={`${GLASS_CARD} rounded-2xl p-4 flex items-center gap-3`}>
              <img src="https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=200" alt="Creator" className="w-12 h-12 rounded-full object-cover border-2 border-pink-400" />
              <div>
                <div className="font-black text-base">Hello, Creator!</div>
                <div className="text-xs text-purple-300">Verified Influencer • @emmawilson</div>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              {[
                { label: "Views", val: "24.5K", color: "text-pink-400" },
                { label: "Earnings", val: "₹8,250", color: "text-emerald-400" },
                { label: "Campaigns", val: "05", color: "text-amber-300" },
                { label: "Affiliate", val: "₹1,980", color: "text-sky-400" },
              ].map((s) => (
                <div key={s.label} className={`${GLASS_CARD} rounded-2xl p-4`}>
                  <div className="text-xs text-purple-300">{s.label}</div>
                  <div className={`text-2xl font-black mt-1 ${s.color}`}>{s.val}</div>
                </div>
              ))}
            </div>
          </div>
        )}

        {infTab === "profile" && (
          <div className={`${GLASS_CARD} rounded-2xl p-4 space-y-4 text-center`}>
            <img src="https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=200" alt="Emma" className="w-20 h-20 rounded-full object-cover mx-auto border-2 border-pink-400" />
            <div>
              <div className="text-base font-black">Emma Wilson</div>
              <div className="text-xs text-sky-300 font-semibold">Influencer ✓</div>
            </div>
            <div className="grid grid-cols-4 gap-2 text-xs bg-white/5 rounded-xl p-3">
              <div><div className="font-black">12.4K</div><div className="text-[10px] text-purple-300">Followers</div></div>
              <div><div className="font-black">245</div><div className="text-[10px] text-purple-300">Reels</div></div>
              <div><div className="font-black">8</div><div className="text-[10px] text-purple-300">Campaigns</div></div>
              <div><div className="font-black text-emerald-400">₹8,250</div><div className="text-[10px] text-purple-300">Earnings</div></div>
            </div>
          </div>
        )}

        {infTab === "opportunities" && (
          <div className="space-y-2.5">
            {[
              { title: "Paid Promotions", desc: "Get brand & product promotions", target: () => setInfTab("campaigns") },
              { title: "Brand Collaborations", desc: "Partner with top brands", target: () => setInfTab("campaigns") },
              { title: "Affiliate Marketing", desc: "Promote products & earn commission", target: () => setScreen("affiliate") },
              { title: "Creator Campaigns", desc: "Join ongoing creator challenges", target: () => setScreen("creatorHub") },
            ].map((op) => (
              <button key={op.title} onClick={op.target} className={`${GLASS_CARD} w-full p-4 rounded-2xl text-left flex justify-between items-center hover:border-pink-400/50`}>
                <div>
                  <div className="font-bold text-sm">{op.title}</div>
                  <div className="text-xs text-purple-300">{op.desc}</div>
                </div>
                <span className="text-pink-400 font-bold text-xs">Open →</span>
              </button>
            ))}
          </div>
        )}

        {infTab === "campaigns" && (
          <div className="space-y-3">
            <div className="flex gap-2">
              {["All", "Applied", "Active", "Completed"].map((f) => (
                <button key={f} onClick={() => setInfFilter(f)} className={`px-3 py-1 rounded-full text-xs font-bold ${infFilter === f ? GRADIENT_BTN : GLASS_CARD}`}>
                  {f}
                </button>
              ))}
            </div>
            {[
              { title: "Fitness Brand Promotion", reward: "₹5,000" },
              { title: "App Promotion", reward: "₹3,000" },
              { title: "Product Review Reel", reward: "₹2,000" },
            ].map((c) => {
              const applied = appliedCampaigns.includes(c.title);
              return (
                <div key={c.title} className={`${GLASS_CARD} p-4 rounded-2xl flex justify-between items-center text-xs`}>
                  <div>
                    <div className="font-bold text-sm">{c.title}</div>
                    <div className="text-amber-300 font-bold mt-0.5">{c.reward}</div>
                  </div>
                  <button
                    onClick={() => !applied && setAppliedCampaigns((p) => [...p, c.title])}
                    className={`px-3.5 py-1.5 rounded-full font-bold ${applied ? "bg-emerald-500/20 text-emerald-300" : GRADIENT_BTN}`}
                  >
                    {applied ? "Applied ✓" : "Apply Now"}
                  </button>
                </div>
              );
            })}
          </div>
        )}

        {infTab === "earnings" && (
          <div className={`${GLASS_CARD} rounded-2xl p-4 space-y-3 text-xs`}>
            <div className="text-center py-2">
              <div className="text-purple-300">Total Earnings</div>
              <div className="text-3xl font-black text-emerald-400">₹8,250</div>
            </div>
            <div className="flex justify-between py-2 border-b border-white/10"><span>Paid Promotion</span><span className="font-bold">₹5,000</span></div>
            <div className="flex justify-between py-2 border-b border-white/10"><span>Affiliate Commission</span><span className="font-bold">₹1,980</span></div>
            <div className="flex justify-between py-2 border-b border-white/10"><span>Brand Collaboration</span><span className="font-bold">₹1,270</span></div>
            <button onClick={() => setScreen("earnings")} className={`w-full h-10 rounded-full font-bold ${GRADIENT_BTN}`}>
              Withdraw Earnings
            </button>
          </div>
        )}

        {infTab === "reels" && (
          <div className="grid grid-cols-2 gap-3">
            {[
              "https://images.unsplash.com/photo-1508700115892-45ecd05ae2ad?w=400",
              "https://images.unsplash.com/photo-1524504388940-b1c1722653e1?w=400",
              "https://images.unsplash.com/photo-1492691527719-9d1e07e534b4?w=400",
              "https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=400",
            ].map((img, i) => (
              <div key={i} className="relative rounded-2xl overflow-hidden aspect-[9/14] border border-purple-500/30">
                <img src={img} alt="Reel" className="w-full h-full object-cover" />
                <span className="absolute bottom-2 left-2 px-2 py-0.5 rounded-full bg-black/60 text-[10px] font-bold">
                  {(12.4 + i * 3.1).toFixed(1)}K views
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    );
  }

  // =========================================================
  // 5. BUSINESS OWNERS HUB (image copy 42.png)
  // =========================================================
  if (screen === "businessHub") {
    const bizTabs = [
      { id: "home" as const, label: "Overview" },
      { id: "dashboard" as const, label: "Dashboard" },
      { id: "profile" as const, label: "Business Profile" },
      { id: "create" as const, label: "Create Promotion" },
      { id: "myPromos" as const, label: "My Promotions" },
      { id: "leads" as const, label: "Leads" },
      { id: "analytics" as const, label: "Analytics" },
    ];

    return (
      <div className="p-4 max-w-2xl mx-auto space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <button onClick={() => setScreen("home")} className="p-2 rounded-xl bg-white/10 hover:bg-white/20">
              <ArrowLeft className="w-4 h-4" />
            </button>
            <div>
              <h2 className="text-lg font-black flex items-center gap-1.5">
                <Store className="w-4 h-4 text-sky-400" /> Business Owners Hub
              </h2>
              <p className="text-[11px] text-purple-300/80">For Shops, Businesses &amp; Companies</p>
            </div>
          </div>
        </div>

        <div className="flex gap-1.5 overflow-x-auto pb-1">
          {bizTabs.map((t) => (
            <button
              key={t.id}
              onClick={() => setBizTab(t.id)}
              className={`px-3 py-1.5 rounded-full text-xs font-bold shrink-0 ${bizTab === t.id ? GRADIENT_BTN : GLASS_CARD}`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {bizTab === "home" && (
          <div className="space-y-4">
            <div className="rounded-3xl p-5 bg-gradient-to-br from-[#1E1B4B] via-[#312E81] to-[#6D28D9] border border-sky-400/40 space-y-3">
              <div className="text-xl font-black leading-tight">
                Promote Your <span className="text-amber-300">Business</span> &amp; Get More Customers
              </div>
              <div className="grid grid-cols-4 gap-2 text-[10px] text-center font-semibold">
                <div className="bg-white/10 rounded-xl p-2">Paid Ads</div>
                <div className="bg-white/10 rounded-xl p-2">Reel Promotion</div>
                <div className="bg-white/10 rounded-xl p-2">Business Growth</div>
                <div className="bg-white/10 rounded-xl p-2">Lead Generation</div>
              </div>
              <button onClick={() => setBizTab("dashboard")} className={`w-full h-11 rounded-full text-sm font-bold ${GRADIENT_BTN}`}>
                Join as Business Owner →
              </button>
            </div>

            <div className={`${GLASS_CARD} rounded-2xl p-4 space-y-2 text-xs`}>
              <div className="font-bold text-sm text-amber-300">Why Join?</div>
              {[
                "Promote Your Products & Services",
                "Run Paid Advertising Campaigns",
                "Get Leads & Genuine Customers",
                "Increase Brand Visibility",
                "Grow Your Business on ReelAdds",
              ].map((item) => (
                <div key={item} className="flex items-center gap-2 text-purple-100">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" /> {item}
                </div>
              ))}
            </div>
          </div>
        )}

        {bizTab === "dashboard" && (
          <div className="space-y-3">
            <div className={`${GLASS_CARD} rounded-2xl p-4`}>
              <div className="font-black text-base">Hello, Business!</div>
              <div className="text-xs text-purple-300">Spice Bazaar • Verified Business Account</div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              {[
                { label: "Total Promotions", val: "12", color: "text-pink-400" },
                { label: "Leads", val: "186", color: "text-emerald-400" },
                { label: "Views", val: "52.4K", color: "text-sky-400" },
                { label: "Inquiries", val: "48", color: "text-amber-300" },
              ].map((s) => (
                <div key={s.label} className={`${GLASS_CARD} rounded-2xl p-4`}>
                  <div className="text-xs text-purple-300">{s.label}</div>
                  <div className={`text-2xl font-black mt-1 ${s.color}`}>{s.val}</div>
                </div>
              ))}
            </div>
          </div>
        )}

        {bizTab === "profile" && (
          <div className={`${GLASS_CARD} rounded-2xl p-5 space-y-3 text-center`}>
            <div className="w-16 h-16 rounded-2xl bg-amber-400/20 border border-amber-400/50 flex items-center justify-center mx-auto">
              <Store className="w-8 h-8 text-amber-300" />
            </div>
            <div>
              <div className="text-base font-black">Spice Bazaar</div>
              <div className="text-xs text-purple-300">Food &amp; Restaurant • Hyderabad</div>
            </div>
            <div className="space-y-2 text-left text-xs pt-2">
              <div className="bg-white/5 p-3 rounded-xl font-semibold">Business Details</div>
              <div className="bg-white/5 p-3 rounded-xl font-semibold">Services / Products</div>
              <div className="bg-white/5 p-3 rounded-xl font-semibold">Media (Images &amp; Videos)</div>
            </div>
          </div>
        )}

        {bizTab === "create" && (
          <div className="space-y-2.5">
            {[
              { title: "Paid Ad Campaign", desc: "Run targeted ads across R ADDS" },
              { title: "Reel Promotion", desc: "Promote your reel for more views" },
              { title: "Company Promotion", desc: "Build brand awareness" },
              { title: "Business Promotion", desc: "Get more customers & leads" },
            ].map((item) => (
              <button
                key={item.title}
                onClick={() => setScreen("promotions")}
                className={`${GLASS_CARD} w-full p-4 rounded-2xl text-left flex justify-between items-center hover:border-pink-400/50`}
              >
                <div>
                  <div className="font-bold text-sm">{item.title}</div>
                  <div className="text-xs text-purple-300">{item.desc}</div>
                </div>
                <span className="text-amber-300 font-bold text-xs">Launch →</span>
              </button>
            ))}
          </div>
        )}

        {bizTab === "myPromos" && (
          <div className="space-y-3">
            <div className="flex gap-2">
              {["All", "Active", "Pending", "Completed"].map((f) => (
                <button key={f} onClick={() => setBizPromoFilter(f)} className={`px-3 py-1 rounded-full text-xs font-bold ${bizPromoFilter === f ? GRADIENT_BTN : GLASS_CARD}`}>
                  {f}
                </button>
              ))}
            </div>
            {myPromotions.map((mp) => (
              <div key={mp.id} className={`${GLASS_CARD} rounded-2xl p-3.5 flex justify-between items-center text-xs`}>
                <div>
                  <div className="font-bold text-sm">{mp.title}</div>
                  <div className="text-purple-300">{mp.type}</div>
                </div>
                <span className="px-2.5 py-1 rounded-full bg-emerald-500/20 text-emerald-300 font-bold text-[10px]">{mp.status}</span>
              </div>
            ))}
          </div>
        )}

        {bizTab === "leads" && (
          <div className="space-y-2.5">
            {[
              { name: "Ramesh K", note: "Interested in catering • Today, 11:30 AM", phone: "919000000011" },
              { name: "Priya S", note: "Business enquiry • Today, 10:05 AM", phone: "919000000012" },
              { name: "Venkatesh M", note: "Package details • Yesterday, 6:42 PM", phone: "919000000013" },
            ].map((l) => (
              <div key={l.name} className={`${GLASS_CARD} p-3.5 rounded-2xl flex justify-between items-center text-xs`}>
                <div>
                  <div className="font-bold text-sm">{l.name}</div>
                  <div className="text-purple-300">{l.note}</div>
                </div>
                <div className="flex gap-2">
                  <a href={`tel:${l.phone}`} className="p-2 rounded-full bg-sky-500/20 text-sky-300"><Phone className="w-3.5 h-3.5" /></a>
                  <a href={`https://wa.me/${l.phone}`} target="_blank" rel="noreferrer" className="p-2 rounded-full bg-emerald-500/20 text-emerald-300"><MessageCircle className="w-3.5 h-3.5" /></a>
                </div>
              </div>
            ))}
          </div>
        )}

        {bizTab === "analytics" && (
          <div className="space-y-3">
            <div className={`${GLASS_CARD} rounded-2xl p-4 space-y-3`}>
              <div className="text-xs font-bold text-purple-200">Last 7 Days Performance</div>
              <div className="flex items-end gap-2 h-24 pt-2">
                {[35, 50, 42, 68, 75, 90, 82].map((h, i) => (
                  <div key={i} className="flex-1 bg-gradient-to-t from-purple-600 to-pink-500 rounded-t-lg" style={{ height: `${h}%` }} />
                ))}
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className={`${GLASS_CARD} p-3.5 rounded-2xl`}><div className="text-purple-300">Views</div><div className="text-lg font-black">52.4K</div></div>
              <div className={`${GLASS_CARD} p-3.5 rounded-2xl`}><div className="text-purple-300">Reach</div><div className="text-lg font-black">38.7K</div></div>
              <div className={`${GLASS_CARD} p-3.5 rounded-2xl`}><div className="text-purple-300">Leads</div><div className="text-lg font-black text-emerald-400">186</div></div>
              <div className={`${GLASS_CARD} p-3.5 rounded-2xl`}><div className="text-purple-300">Clicks</div><div className="text-lg font-black text-amber-300">1,247</div></div>
            </div>
          </div>
        )}
      </div>
    );
  }

  return null;
}
