"use client";

import React, { useState } from "react";
import {
  CheckCircle2,
  Settings,
  Share2,
  BarChart3,
  Wallet,
  Megaphone,
  Bookmark,
  FileText,
  Gift,
  Users,
  HelpCircle,
  Crown,
  ArrowLeft,
  ChevronRight,
  Shield,
  Lock,
  Bell,
  Globe,
  LogOut,
  Building2,
  LayoutDashboard,
  Film,
  Image as ImageIcon,
  Sparkles,
  UserCheck,
  Play,
} from "lucide-react";
import { GLASS_CARD, GRADIENT_BTN, PostItem, ScreenId } from "../app/types";

interface ProfileViewsProps {
  screen: ScreenId;
  setScreen: (s: ScreenId) => void;
  posts: PostItem[];
  onSelectReel?: (id: string) => void;
}

export function ProfileViews({ screen, setScreen, posts, onSelectReel }: ProfileViewsProps) {
  const [tab, setTab] = useState<"Reels" | "Photos" | "Stories" | "Tagged">("Reels");
  const [fullName, setFullName] = useState("Emma Wilson");
  const [username, setUsername] = useState("emmawilson");
  const [bio, setBio] = useState("Content Creator | Travel | Dance | Lifestyle ✨");
  const [website, setWebsite] = useState("https://linktr.ee/emmawilson");
  const [location, setLocation] = useState("India");
  const [category, setCategory] = useState("Entertainment Creator");
  const [pushNotifs, setPushNotifs] = useState(true);
  const [emailNotifs, setEmailNotifs] = useState(false);

  const [avatar, setAvatar] = useState("https://images.unsplash.com/photo-1524504388940-b1c1722653e1?w=500&q=80");
  const cover = "https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=900&q=80";

  React.useEffect(() => {
    try {
      const raw = localStorage.getItem("radds_user_profile");
      if (raw) {
        const p = JSON.parse(raw);
        if (p.name) setFullName(p.name);
        if (p.username) setUsername(p.username.replace(/^@/, ""));
        if (p.bio) setBio(p.bio);
        if (p.location) setLocation(p.location);
        if (p.category) setCategory(p.category);
        if (p.avatar) setAvatar(p.avatar);
      }
    } catch {}
  }, []);

  // =========================================================
  // EDIT PROFILE (image copy 23.png 2nd screen)
  // =========================================================
  if (screen === "editProfile") {
    return (
      <div className="p-4 lg:p-6 max-w-xl mx-auto space-y-4">
        <div className="flex items-center justify-between">
          <button onClick={() => setScreen("profile")} className="p-2 rounded-xl bg-white/10">
            <ArrowLeft className="w-4 h-4" />
          </button>
          <h2 className="text-base font-extrabold">Edit Profile</h2>
          <div className="w-8" />
        </div>

        <div className="flex flex-col items-center gap-2">
          <img src={avatar} alt={fullName} className="w-24 h-24 rounded-full object-cover border-2 border-pink-400" />
          <label className="px-3.5 py-1.5 rounded-full bg-white/10 hover:bg-white/20 text-[11px] font-bold cursor-pointer">
            Change Photo
            <input
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (!f) return;
                const reader = new FileReader();
                reader.onload = () => setAvatar(String(reader.result || avatar));
                reader.readAsDataURL(f);
              }}
            />
          </label>
        </div>

        <div className="space-y-3 text-xs">
          <div>
            <label className="text-purple-300 block mb-1">Full Name</label>
            <input value={fullName} onChange={(e) => setFullName(e.target.value)} className={`w-full h-11 px-4 rounded-xl ${GLASS_CARD} outline-none`} />
          </div>
          <div>
            <label className="text-purple-300 block mb-1">Username</label>
            <input value={username} onChange={(e) => setUsername(e.target.value)} className={`w-full h-11 px-4 rounded-xl ${GLASS_CARD} outline-none`} />
          </div>
          <div>
            <label className="text-purple-300 block mb-1">Bio</label>
            <textarea rows={2} value={bio} onChange={(e) => setBio(e.target.value)} className={`w-full p-3 rounded-xl ${GLASS_CARD} outline-none`} />
          </div>
          <div>
            <label className="text-purple-300 block mb-1">Website / Link</label>
            <input value={website} onChange={(e) => setWebsite(e.target.value)} className={`w-full h-11 px-4 rounded-xl ${GLASS_CARD} outline-none`} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-purple-300 block mb-1">Location</label>
              <input value={location} onChange={(e) => setLocation(e.target.value)} className={`w-full h-11 px-3 rounded-xl ${GLASS_CARD} outline-none`} />
            </div>
            <div>
              <label className="text-purple-300 block mb-1">Category</label>
              <input value={category} onChange={(e) => setCategory(e.target.value)} className={`w-full h-11 px-3 rounded-xl ${GLASS_CARD} outline-none`} />
            </div>
          </div>
        </div>

        <button
          onClick={async () => {
            const apiBase = process.env.NEXT_PUBLIC_API_URL;
            const token = typeof window !== "undefined" ? localStorage.getItem("radds_access_token") : null;
            if (apiBase && !apiBase.includes("your-backend-domain.com") && token) {
              try {
                await fetch(`${apiBase}/users/me`, {
                  method: "PATCH",
                  headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
                  body: JSON.stringify({
                    displayName: fullName,
                    username: username.replace(/^@/, ""),
                    bio,
                    avatarUrl: avatar.startsWith("http") ? avatar : undefined,
                  }),
                });
              } catch {}
            }
            try {
              const prevRaw = localStorage.getItem("radds_user_profile");
              const prev = prevRaw ? JSON.parse(prevRaw) : {};
              localStorage.setItem(
                "radds_user_profile",
                JSON.stringify({ ...prev, name: fullName, username, bio, location, category, avatar })
              );
            } catch {}
            setScreen("profile");
          }}
          className={`w-full h-12 rounded-full text-sm ${GRADIENT_BTN}`}
        >
          Save Changes
        </button>
      </div>
    );
  }

  // =========================================================
  // MY PROFILE HUB (image copy 23.png 3rd screen)
  // =========================================================
  if (screen === "myProfileHub") {
    const items = [
      { title: "Creator Hub", sub: "Manage content, campaigns & earnings", icon: Crown, highlight: true, target: "creatorHub" as ScreenId },
      { title: "My Earnings", sub: "Wallet, rewards & payout", icon: Wallet, target: "earnings" as ScreenId },
      { title: "Daily Reward Coins", sub: "Watch rewarded ads & convert coins", icon: Gift, target: "coins" as ScreenId },
      { title: "Shop & Services", sub: "Browse, sell & promote products", icon: Megaphone, target: "shop" as ScreenId },
      { title: "Analytics", sub: "Views, reach, engagement & growth", icon: BarChart3, target: "earnings" as ScreenId },
      { title: "Saved", sub: "Saved reels, posts & campaigns", icon: Bookmark, target: "profile" as ScreenId },
      { title: "Drafts", sub: "Saved drafts ready to publish", icon: FileText, badge: "3", target: "create" as ScreenId },
      { title: "Refer & Earn", sub: "Invite friends and get rewards", icon: Users, target: "messages" as ScreenId },
      { title: "Help & Support", sub: "Get help, raise a request", icon: HelpCircle, target: "messages" as ScreenId },
    ];

    return (
      <div className="p-4 lg:p-6 max-w-xl mx-auto space-y-3">
        <div className="flex items-center justify-between pb-1">
          <button onClick={() => setScreen("profile")} className="p-2 rounded-xl bg-white/10">
            <ArrowLeft className="w-4 h-4" />
          </button>
          <h2 className="text-base font-extrabold">My Profile</h2>
          <button onClick={() => setScreen("settings")} className="p-2 rounded-xl bg-white/10">
            <Settings className="w-4 h-4" />
          </button>
        </div>

        {items.map((it) => {
          const Icon = it.icon;
          return (
            <button
              key={it.title}
              onClick={() => setScreen(it.target)}
              className={`w-full p-3.5 rounded-2xl flex items-center justify-between text-left ${
                it.highlight ? GRADIENT_BTN : `${GLASS_CARD} hover:border-pink-400/45`
              }`}
            >
              <div className="flex items-center gap-3">
                <Icon className="w-5 h-5 text-amber-300 shrink-0" />
                <div>
                  <div className="text-sm font-bold">{it.title}</div>
                  <div className="text-[11px] text-purple-100/80">{it.sub}</div>
                </div>
              </div>
              <div className="flex items-center gap-2">
                {it.badge && (
                  <span className="px-2 py-0.5 rounded-full bg-pink-500 text-[10px] font-bold">{it.badge}</span>
                )}
                <ChevronRight className="w-4 h-4" />
              </div>
            </button>
          );
        })}

        <a href="/business" className={`${GLASS_CARD} w-full p-3.5 rounded-2xl flex items-center justify-between border-sky-400/40`}>
          <span className="flex items-center gap-3 text-sm font-bold">
            <Building2 className="w-5 h-5 text-sky-400" /> Business Portal
          </span>
          <ChevronRight className="w-4 h-4" />
        </a>

        <a href="/admin" className={`${GLASS_CARD} w-full p-3.5 rounded-2xl flex items-center justify-between border-purple-400/40`}>
          <span className="flex items-center gap-3 text-sm font-bold">
            <LayoutDashboard className="w-5 h-5 text-purple-300" /> Admin Panel
          </span>
          <ChevronRight className="w-4 h-4" />
        </a>
      </div>
    );
  }

  // =========================================================
  // SETTINGS (image copy 23.png 4th screen)
  // =========================================================
  if (screen === "settings") {
    return (
      <div className="p-4 lg:p-6 max-w-xl mx-auto space-y-4">
        <div className="flex items-center justify-between">
          <button onClick={() => setScreen("profile")} className="p-2 rounded-xl bg-white/10">
            <ArrowLeft className="w-4 h-4" />
          </button>
          <h2 className="text-base font-extrabold">Settings</h2>
          <div className="w-8" />
        </div>

        <div className="space-y-1.5">
          <div className="text-xs font-bold text-purple-300">Account</div>
          <div className={`${GLASS_CARD} rounded-2xl divide-y divide-white/10 text-xs`}>
            <button onClick={() => setScreen("editProfile")} className="w-full p-3.5 flex justify-between items-center">
              <span className="flex items-center gap-2.5"><Users className="w-4 h-4 text-purple-300" /> Edit Profile</span>
              <ChevronRight className="w-4 h-4" />
            </button>
            <div className="p-3.5 flex justify-between items-center">
              <span className="flex items-center gap-2.5"><Shield className="w-4 h-4 text-purple-300" /> Account &amp; Security</span>
              <ChevronRight className="w-4 h-4" />
            </div>
            <div className="p-3.5 flex justify-between items-center">
              <span className="flex items-center gap-2.5"><CheckCircle2 className="w-4 h-4 text-sky-400" /> Verification (Creator Badge)</span>
              <ChevronRight className="w-4 h-4" />
            </div>
          </div>
        </div>

        <div className="space-y-1.5">
          <div className="text-xs font-bold text-purple-300">Privacy &amp; Safety</div>
          <div className={`${GLASS_CARD} rounded-2xl divide-y divide-white/10 text-xs`}>
            <div className="p-3.5 flex justify-between items-center">
              <span className="flex items-center gap-2.5"><Lock className="w-4 h-4 text-purple-300" /> Privacy &amp; Blocked Users</span>
              <ChevronRight className="w-4 h-4" />
            </div>
          </div>
        </div>

        <div className="space-y-1.5">
          <div className="text-xs font-bold text-purple-300">Notifications</div>
          <div className={`${GLASS_CARD} rounded-2xl divide-y divide-white/10 text-xs`}>
            <div className="p-3.5 flex justify-between items-center">
              <span className="flex items-center gap-2.5"><Bell className="w-4 h-4 text-purple-300" /> Push Notifications</span>
              <button onClick={() => setPushNotifs((v) => !v)} className={`px-3 py-1 rounded-full text-[10px] font-bold ${pushNotifs ? "bg-pink-500" : "bg-white/15"}`}>
                {pushNotifs ? "ON" : "OFF"}
              </button>
            </div>
            <div className="p-3.5 flex justify-between items-center">
              <span className="flex items-center gap-2.5"><Bell className="w-4 h-4 text-purple-300" /> Email Notifications</span>
              <button onClick={() => setEmailNotifs((v) => !v)} className={`px-3 py-1 rounded-full text-[10px] font-bold ${emailNotifs ? "bg-pink-500" : "bg-white/15"}`}>
                {emailNotifs ? "ON" : "OFF"}
              </button>
            </div>
          </div>
        </div>

        <div className="space-y-1.5">
          <div className="text-xs font-bold text-purple-300">App &amp; Support</div>
          <div className={`${GLASS_CARD} rounded-2xl divide-y divide-white/10 text-xs`}>
            <div className="p-3.5 flex justify-between items-center">
              <span className="flex items-center gap-2.5"><Globe className="w-4 h-4 text-purple-300" /> Language</span>
              <span className="text-purple-200">English ⌄</span>
            </div>
            <div className="p-3.5 flex justify-between items-center">
              <span className="flex items-center gap-2.5"><HelpCircle className="w-4 h-4 text-purple-300" /> Help Centre &amp; About R ADDS</span>
              <ChevronRight className="w-4 h-4" />
            </div>
          </div>
        </div>

        <button
          onClick={() => {
            try {
              localStorage.removeItem("radds_access_token");
              localStorage.removeItem("radds_user_profile");
            } catch {}
            setScreen("auth");
          }}
          className="w-full h-12 rounded-full bg-gradient-to-r from-[#EC4899] to-[#E11D48] font-bold text-sm flex items-center justify-center gap-2"
        >
          <LogOut className="w-4 h-4" /> Log Out
        </button>
      </div>
    );
  }

  // =========================================================
  // PROFILE MAIN VIEW (image copy 23.png 1st screen)
  // =========================================================
  return (
    <div className="p-4 lg:p-6 max-w-2xl mx-auto space-y-4">
      {/* Cover + Avatar */}
      <div className="relative">
        <div className="h-32 sm:h-40 rounded-2xl overflow-hidden border border-purple-500/30">
          <img src={cover} alt="Cover" className="w-full h-full object-cover" />
        </div>
        <button
          onClick={() => setScreen("editProfile")}
          className="absolute bottom-2 right-2 px-2.5 py-1 rounded-full bg-black/60 text-[10px] font-semibold"
        >
          Edit Cover
        </button>
        <img
          src={avatar}
          alt={fullName}
          className="w-20 h-20 rounded-full object-cover border-4 border-[#090518] -mt-10 ml-3 relative z-10"
        />
      </div>

      {/* Name + Edit Profile + Share + Settings */}
      <div className="flex items-start justify-between gap-3">
        <div>
          <div className="text-lg font-black flex items-center gap-1.5">
            {fullName} <CheckCircle2 className="w-4 h-4 text-sky-400" />
          </div>
          <div className="text-xs text-purple-300">@{username}</div>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={() => setScreen("editProfile")} className={`px-4 py-1.5 rounded-full text-xs ${GRADIENT_BTN}`}>
            Edit Profile
          </button>
          <button onClick={() => setScreen("settings")} className={`${GLASS_CARD} p-2 rounded-full`}>
            <Settings className="w-4 h-4" />
          </button>
          <button onClick={() => setScreen("myProfileHub")} className={`${GLASS_CARD} p-2 rounded-full`}>
            <Share2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Stats: 142 Posts | 248K Followers | 186 Following | 12.8M Likes */}
      <div className="grid grid-cols-4 text-center py-2">
        {[
          { v: String(140 + posts.length), l: "Posts" },
          { v: "248K", l: "Followers" },
          { v: "186", l: "Following" },
          { v: "12.8M", l: "Likes" },
        ].map((s) => (
          <div key={s.l}>
            <div className="text-base font-black">{s.v}</div>
            <div className="text-[11px] text-purple-300/80">{s.l}</div>
          </div>
        ))}
      </div>

      <p className="text-xs text-purple-100/90">
        {bio} • 📍 {location} • Collaborations: emma@radds.com
      </p>

      {/* Creator Hub & My Earnings Glassy Buttons */}
      <div className="grid grid-cols-2 gap-3">
        <button onClick={() => setScreen("creatorHub")} className={`${GLASS_CARD} py-2.5 rounded-2xl text-xs font-bold flex items-center justify-center gap-2`}>
          <BarChart3 className="w-4 h-4 text-pink-400" /> Creator Hub
        </button>
        <button onClick={() => setScreen("earnings")} className={`${GLASS_CARD} py-2.5 rounded-2xl text-xs font-bold flex items-center justify-center gap-2`}>
          <Wallet className="w-4 h-4 text-amber-400" /> My Earnings
        </button>
      </div>

      {/* Reels | Photos | Stories | Shop */}
      <div className="grid grid-cols-4 border-b border-white/10 text-xs">
        {[
          { k: "Reels", icon: Film },
          { k: "Photos", icon: ImageIcon },
          { k: "Stories", icon: Sparkles },
          { k: "Shop", icon: UserCheck },
        ].map(({ k, icon: Icon }) => (
          <button
            key={k}
            onClick={() => (k === "Shop" ? setScreen("shop") : setTab(k as any))}
            className={`pb-2.5 flex flex-col items-center gap-1 border-b-2 ${
              tab === k ? "border-pink-500 text-white font-bold" : "border-transparent text-purple-300/70"
            }`}
          >
            <Icon className="w-4 h-4" />
            <span>{k}</span>
          </button>
        ))}
      </div>

      {/* 3-Column Media Grid */}
      <div className="grid grid-cols-3 gap-2">
        {posts.map((p) => (
          <button
            key={p.id}
            onClick={() => {
              if (onSelectReel) {
                onSelectReel(p.id);
              } else {
                setScreen("reels");
              }
            }}
            className="relative aspect-[3/4] rounded-xl overflow-hidden bg-[#140B33] border border-purple-500/20"
          >
            {p.videoUrl && p.image.includes("unsplash.com") ? (
              <video
                src={`${p.videoUrl}#t=0.1`}
                preload="metadata"
                muted
                playsInline
                style={{ filter: p.filterStyle || "none" }}
                className="w-full h-full object-cover"
              />
            ) : (
              <img src={p.image} alt={p.caption} style={{ filter: p.filterStyle || "none" }} className="w-full h-full object-cover" />
            )}
            <div className="absolute bottom-1.5 left-1.5 px-1.5 py-0.5 rounded bg-black/60 text-[10px] font-bold flex items-center gap-1">
              <Play className="w-2.5 h-2.5 fill-white" /> {p.viewsLabel}
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}
