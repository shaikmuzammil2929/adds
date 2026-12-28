"use client";

import React, { useEffect, useState } from "react";
import {
  Search,
  Bell,
  Home,
  Plus,
  MessageCircle,
  User,
  Video,
  Film,
  MapPin,
  Mic,
  Radio,
  BarChart3,
  ArrowLeft,
  ChevronRight,
  Mail,
  Lock,
  Eye,
  EyeOff,
  Play,
  Flame,
  Users,
  Music,
  LayoutGrid,
  SlidersHorizontal,
  Zap,
  Award,
  MoreVertical,
  Star,
  UserPlus,
  Camera,
  Sparkles,
  ShoppingCart,
} from "lucide-react";
import {
  ChatThread,
  GLASS_CARD,
  GRADIENT_BTN,
  NotificationItem,
  PostItem,
  ScreenId,
} from "./types";
import { CreateFlows } from "../components/CreateFlows";
import { MessagesViews } from "../components/MessagesViews";
import { ProfileViews } from "../components/ProfileViews";
import { ReelsFeedView } from "../components/ReelsFeedView";
import { AdPromoBar, EcosystemViews } from "../components/EcosystemViews";
import { GrowthHubViews } from "../components/GrowthHubViews";
import { MapboxExplorer } from "../components/MapboxExplorer";

export default function RAddsApp() {
  const [screen, setScreen] = useState<ScreenId>("splash");
  const [authMode, setAuthMode] = useState<"login" | "signup">("login");
  const [showPw, setShowPw] = useState(false);

  const [exploreQuery, setExploreQuery] = useState("");
  const [exploreCat, setExploreCat] = useState("Trending");
  const [selectedReelId, setSelectedReelId] = useState<string | null>(null);
  const [activeStory, setActiveStory] = useState<{ name: string; img: string; caption?: string } | null>(null);
  const [showMoreCats, setShowMoreCats] = useState(false);
  const [joinedChallenges, setJoinedChallenges] = useState<Record<string, boolean>>({});
  const [notifTab, setNotifTab] = useState<"all" | "unread">("all");
  const [cameraOn, setCameraOn] = useState(true);
  const [micOn, setMicOn] = useState(true);
  const [isLive, setIsLive] = useState(false);

  const [posts, setPosts] = useState<PostItem[]>([
    {
      id: "1",
      creator: "@emmawilson",
      caption: "Dance mode on! 💃🔥",
      hashtags: "#dance #vibes #trending #radds",
      sound: "Original Sound - R ADDS",
      likes: 364000,
      comments: 12900,
      shares: 8400,
      liked: false,
      image: "https://images.unsplash.com/photo-1524504388940-b1c1722653e1?w=700&q=80",
      viewsLabel: "2.3M",
    },
    {
      id: "2",
      creator: "@realCreator",
      caption: "Neon dance choreography ✨",
      hashtags: "#DanceOffChallenge #radds",
      sound: "Neon Pulse - R ADDS",
      likes: 192000,
      comments: 4200,
      shares: 3100,
      liked: false,
      image: "https://images.unsplash.com/photo-1547153760-18fc86324498?w=700&q=80",
      viewsLabel: "1.4M",
    },
    {
      id: "3",
      creator: "@travel_arjun",
      caption: "Sunrise above the clouds 🏔️",
      hashtags: "#travel #nature #radds",
      sound: "Ambient Horizon",
      likes: 98000,
      comments: 1850,
      shares: 1200,
      liked: false,
      image: "https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=700&q=80",
      viewsLabel: "980K",
    },
    {
      id: "4",
      creator: "@foodie_meera",
      caption: "Street food tour special 🍛",
      hashtags: "#food #india #radds",
      sound: "Spice Beats",
      likes: 56000,
      comments: 920,
      shares: 640,
      liked: false,
      image: "https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=700&q=80",
      viewsLabel: "560K",
    },
    {
      id: "5",
      creator: "@vanlife_raj",
      caption: "Road trip vibes 🚐",
      hashtags: "#roadtrip #travel",
      sound: "Highway Chill",
      likes: 110000,
      comments: 2100,
      shares: 1500,
      liked: false,
      image: "https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?w=700&q=80",
      viewsLabel: "1.1M",
    },
    {
      id: "6",
      creator: "@concert_live",
      caption: "Live festival energy 🎶",
      hashtags: "#music #live #radds",
      sound: "Festival Drop",
      likes: 280000,
      comments: 6100,
      shares: 4300,
      liked: false,
      image: "https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?w=700&q=80",
      viewsLabel: "2.8M",
    },
  ]);

  const [chats, setChats] = useState<ChatThread[]>([
    {
      id: "c1",
      name: "Emma Wilson",
      followers: "248K followers",
      avatar: "https://images.unsplash.com/photo-1524504388940-b1c1722653e1?w=200",
      online: true,
      time: "2m ago",
      unread: 2,
      messages: [
        { sender: "them", text: "Hey! 👋 Loved your latest reel!", time: "10:02 AM" },
        { sender: "me", text: "Thanks! Glad you liked it! 😊", time: "10:04 AM" },
        { sender: "them", text: "Are you joining the #DanceOffChallenge?", time: "10:05 AM" },
        {
          sender: "me",
          text: "Yes! I'm preparing a new reel for it. Here's a sneak peek! 🎬",
          time: "10:07 AM",
          reelThumb: "https://images.unsplash.com/photo-1547153760-18fc86324498?w=500",
        },
        { sender: "them", text: "Wow! This is 🔥🔥 You're going to win!", time: "10:09 AM" },
      ],
    },
    {
      id: "c2",
      name: "Alex Rodriguez",
      followers: "190K followers",
      avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=200",
      online: true,
      time: "28m ago",
      unread: 1,
      messages: [{ sender: "them", text: "Are you joining the new campaign?", time: "28m ago" }],
    },
    {
      id: "c3",
      name: "Lisa Park",
      followers: "172K followers",
      avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=200",
      online: true,
      time: "1h ago",
      unread: 0,
      messages: [{ sender: "them", text: "Let's collab on a reel next week!", time: "1h ago" }],
    },
    {
      id: "c4",
      name: "Rahul Mehta",
      followers: "115K followers",
      avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200",
      online: false,
      time: "3h ago",
      unread: 0,
      isRequest: true,
      messages: [{ sender: "them", text: "Sent a video", time: "3h ago" }],
    },
  ]);

  const [notifications, setNotifications] = useState<NotificationItem[]>([
    { id: "n1", title: "New Like", desc: "Sarah Johnson and 23 others liked your dance video", time: "2m ago", unread: true },
    { id: "n2", title: "New Comment", desc: "Mike Chen: \"Amazing choreography! Can you teach me? 🔥\"", time: "5m ago", unread: true },
    { id: "n3", title: "New Follower", desc: "David Miller started following you", time: "12m ago", unread: true },
    { id: "n4", title: "Challenge Reward", desc: "#DanceOffChallenge reached 1,250 participants", time: "1h ago", unread: false },
  ]);

  // Registration & Email Verification State (PRD: User Registration & Business Profiles)
  const [authEmail, setAuthEmail] = useState("");
  const [authPassword, setAuthPassword] = useState("");
  const [authName, setAuthName] = useState("");
  const [primaryAccountType, setPrimaryAccountType] = useState("Content Creator");
  const [industry, setIndustry] = useState("Media, Entertainment & Creators");
  const [selectedGoals, setSelectedGoals] = useState<string[]>(["Create AI promotional reels"]);
  const [emailOtpSent, setEmailOtpSent] = useState(false);
  const [emailOtpInput, setEmailOtpInput] = useState("");
  const [emailVerified, setEmailVerified] = useState(false);
  const [emailOtpHint, setEmailOtpHint] = useState("");
  const [authStatusMsg, setAuthStatusMsg] = useState("");

  const callAuthMail = async (action: "send-otp" | "verify-otp" | "forgot-password" | "reset-password", payload: Record<string, any>) => {
    const apiBase = process.env.NEXT_PUBLIC_API_URL;
    const endpointMap = {
      "send-otp": "/auth/send-email-otp",
      "verify-otp": "/auth/verify-email-otp",
      "forgot-password": "/auth/forgot-password",
      "reset-password": "/auth/reset-password",
    };
    const isRealBackend = Boolean(apiBase && !apiBase.includes("your-backend-domain.com"));
    if (isRealBackend) {
      try {
        const r = await fetch(`${apiBase}${endpointMap[action]}`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        const d = await r.json().catch(() => ({}));
        return { ok: r.ok, data: d };
      } catch {
        // Fall through to Vercel /api/auth-mail
      }
    }
    const r = await fetch("/api/auth-mail", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action, ...payload }),
    });
    const d = await r.json().catch(() => ({}));
    return { ok: r.ok, data: d };
  };
  const [forgotOpen, setForgotOpen] = useState(false);
  const [resetEmail, setResetEmail] = useState("");
  const [resetTokenInput, setResetTokenInput] = useState("");
  const [resetNewPw, setResetNewPw] = useState("");
  const [resetStep, setResetStep] = useState<"request" | "confirm">("request");
  const [resetMsg, setResetMsg] = useState("");

  useEffect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    const rt = params.get("resetToken");
    const em = params.get("email");
    if (rt && em) {
      setScreen("auth");
      setForgotOpen(true);
      setResetStep("confirm");
      setResetTokenInput(rt);
      setResetEmail(em);
    }
  }, []);

  // Daily Coins Auto-Open Popup on User Home Entry
  const [dailyCoinModalOpen, setDailyCoinModalOpen] = useState(false);
  const [dailyCoinClaimed, setDailyCoinClaimed] = useState(false);
  const [dailyCoinTotal, setDailyCoinTotal] = useState(125);

  useEffect(() => {
    if (screen !== "home") return;
    try {
      const today = new Date().toISOString().slice(0, 10);
      const claimedDate = localStorage.getItem("radds_daily_coin_date");
      const savedCoins = Number(localStorage.getItem("radds_coin_balance") || "125");
      setDailyCoinTotal(savedCoins);
      if (claimedDate !== today) {
        setDailyCoinClaimed(false);
        setDailyCoinModalOpen(true);
      } else {
        setDailyCoinClaimed(true);
      }
    } catch {}
  }, [screen]);

  // Live Database Synchronization (CMS Sections from Admin Panel)
  const [cmsSections, setCmsSections] = useState<Record<string, any>>({});
  useEffect(() => {
    const applyItems = (items: any[]) => {
      const map: Record<string, any> = {};
      for (const sec of items) {
        if (sec?.isPublished !== false && sec?.sectionKey) map[sec.sectionKey] = sec;
      }
      setCmsSections(map);
    };

    try {
      const localRaw = localStorage.getItem('radds_cms_sections');
      if (localRaw) {
        const parsed = JSON.parse(localRaw);
        if (Array.isArray(parsed)) applyItems(parsed);
      }
    } catch {}

    const onStorage = (e: StorageEvent) => {
      if (e.key === 'radds_cms_sections' && e.newValue) {
        try {
          const parsed = JSON.parse(e.newValue);
          if (Array.isArray(parsed)) applyItems(parsed);
        } catch {}
      }
    };
    window.addEventListener('storage', onStorage);

    const apiBase = process.env.NEXT_PUBLIC_API_URL;
    if (apiBase) {
      fetch(`${apiBase}/cms/sections`, { cache: 'no-store' })
        .then((r) => (r.ok ? r.json() : null))
        .then((data) => {
          if (data?.items) applyItems(data.items);
        })
        .catch(() => {});
    }
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  // Sync Reels Feed from Backend + Admin Panel localStorage
  useEffect(() => {
    try {
      const rawAdmin = localStorage.getItem("radds_videos");
      if (rawAdmin) {
        const parsed = JSON.parse(rawAdmin);
        if (Array.isArray(parsed)) {
          const mapped: PostItem[] = parsed
            .filter((v: any) => v.moderationStatus !== "REMOVED" && ["REEL", "VIDEO"].includes(v.mediaType))
            .map((v: any) => ({
              id: v.id,
              creator: `@${v.creator?.username || "admin"}`,
              caption: v.caption || v.title,
              hashtags: v.hashtags || "#radds",
              sound: v.soundTitle || "Original Sound - R ADDS",
              likes: v.likesCount || 0,
              comments: v.commentsCount || 0,
              shares: v.sharesCount || 0,
              liked: false,
              image: v.thumbnailUrl || "https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=700",
              videoUrl: v.playbackUrl,
              viewsLabel: String(v.rawViews || 0),
            }));
          if (mapped.length > 0) {
            setPosts((prev) => {
              const existingIds = new Set(prev.map((p) => p.id));
              return [...mapped.filter((m) => !existingIds.has(m.id)), ...prev];
            });
          }
        }
      }
    } catch {}

    const apiBase = process.env.NEXT_PUBLIC_API_URL;
    if (!apiBase || apiBase.includes("your-backend-domain.com")) return;
    const token = typeof window !== "undefined" ? localStorage.getItem("radds_access_token") : null;
    fetch(`${apiBase}/media/public`)
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (Array.isArray(data?.items) && data.items.length > 0) {
          const mediaPosts = data.items.map((m: any) => ({
            id: `media-${m.id}`,
            creator: "@radds_official",
            caption: m.title || m.altText || "R ADDS Featured Media",
            hashtags: `#radds #${m.sectionKey || "featured"}`,
            sound: "Original Sound - R ADDS",
            likes: 0,
            comments: 0,
            shares: 0,
            liked: false,
            image: m.mediaType === "VIDEO" ? (m.thumbnailUrl || "https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=700") : m.url,
            videoUrl: m.mediaType === "VIDEO" ? m.url : undefined,
            viewsLabel: "Featured",
          }));
          setPosts((prev) => {
            const existingIds = new Set(prev.map((p) => p.id));
            return [...prev, ...mediaPosts.filter((mp: any) => !existingIds.has(mp.id))];
          });
        }
      })
      .catch(() => {});
    fetch(`${apiBase}/feed?tab=for_you`, {
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    })
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (Array.isArray(data?.items) && data.items.length > 0) {
          setPosts(
            data.items.map((v: any) => ({
              id: v.id,
              creator: `@${v.creator?.username || "creator"}`,
              caption: v.caption || v.title,
              hashtags: v.hashtags || "#radds",
              sound: v.soundTitle || "Original Sound - R ADDS",
              likes: v.likesCount || 0,
              comments: v.commentsCount || 0,
              shares: v.sharesCount || 0,
              liked: Boolean(v.isLiked),
              image: v.thumbnailUrl || "https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=700",
              videoUrl: v.playbackUrl,
              viewsLabel: String(v.verifiedViews || v.rawViews || 0),
            }))
          );
        }
      })
      .catch(() => {});
  }, []);

  // Restore persistent login session across refresh / back navigation
  useEffect(() => {
    try {
      const savedProfile = localStorage.getItem("radds_user_profile");
      const savedToken = localStorage.getItem("radds_access_token");
      if (savedProfile || savedToken) {
        if (savedProfile) {
          const p = JSON.parse(savedProfile);
          if (p.name) setAuthName(p.name);
          if (p.email) setAuthEmail(p.email);
        }
        setScreen((cur) => (cur === "splash" || cur === "auth" ? "home" : cur));
      }
    } catch {}
  }, []);

  // Auto-advance from Splash (image copy.png) to Login/Sign Up (image copy 2.png) after 2.2s
  useEffect(() => {
    if (screen !== "splash") return;
    try {
      if (localStorage.getItem("radds_user_profile") || localStorage.getItem("radds_access_token")) {
        setScreen("home");
        return;
      }
    } catch {}
    const t = setTimeout(() => setScreen("auth"), 2200);
    return () => clearTimeout(t);
  }, [screen]);

  const unreadNotifCount = notifications.filter((n) => n.unread).length;
  const unreadMsgCount = chats.reduce((s, c) => s + c.unread, 0);

  const handlePublishPost = (
    caption: string,
    hashtags: string,
    type: string,
    extra?: { id?: string; videoUrl?: string; audioUrl?: string; sound?: string; image?: string; creator?: string; filterStyle?: string }
  ) => {
    setPosts((prev) => [
      {
        id: extra?.id || String(Date.now()),
        creator: extra?.creator || `@${authName.toLowerCase().replace(/\s+/g, "_") || "creator"}`,
        caption,
        hashtags,
        sound: extra?.sound || `Original ${type} - R ADDS`,
        likes: 0,
        comments: 0,
        shares: 0,
        liked: false,
        image: extra?.image || "https://images.unsplash.com/photo-1524504388940-b1c1722653e1?w=700&q=80",
        videoUrl: extra?.videoUrl,
        audioUrl: extra?.audioUrl,
        filterStyle: extra?.filterStyle || "none",
        viewsLabel: "1",
      },
      ...prev,
    ]);
    setScreen(type === "Reel" ? "reels" : "home");
  };

  // =========================================================
  // 1. SPLASH SCREEN (image copy.png)
  // =========================================================
  if (screen === "splash") {
    return (
      <div
        onClick={() => setScreen("auth")}
        className="min-h-[100dvh] w-full flex flex-col items-center justify-center px-6 text-center cursor-pointer relative overflow-hidden"
        style={{
          background:
            "radial-gradient(circle at 20% 20%, rgba(22,140,255,0.35), transparent 45%), radial-gradient(circle at 80% 30%, rgba(240,37,168,0.35), transparent 45%), linear-gradient(135deg, #07051A 0%, #140B3B 50%, #09061D 100%)",
        }}
      >
        <div className="max-w-sm w-full flex flex-col items-center space-y-6">
          <div className="w-40 h-40 sm:w-48 sm:h-48 rounded-3xl overflow-hidden shadow-[0_0_50px_rgba(168,85,247,0.45)] border border-white/15">
            <img
              src="./logo.png"
              alt="R ADDS"
              width={192}
              height={192}
              style={{ width: "100%", height: "100%", objectFit: "cover" }}
            />
          </div>

          <div className="w-full space-y-3">
            <div className="h-[2px] w-full bg-gradient-to-r from-transparent via-pink-500 to-transparent" />
            <p className="text-lg sm:text-xl font-bold tracking-wide text-white">
              Create <span className="text-purple-400 mx-2">•</span> Share{" "}
              <span className="text-pink-400 mx-2">•</span> Go Live
            </p>
            <div className="h-[2px] w-full bg-gradient-to-r from-transparent via-blue-500 to-transparent" />
          </div>
        </div>
      </div>
    );
  }

  // =========================================================
  // 2. LOGIN / SIGN UP SCREEN (image copy 2.png)
  // =========================================================
  if (screen === "auth") {
    return (
      <div
        className="min-h-[100dvh] w-full flex flex-col items-center justify-center px-4 py-8 overflow-y-auto"
        style={{
          background:
            "radial-gradient(circle at 15% 15%, rgba(22,140,255,0.32), transparent 45%), radial-gradient(circle at 85% 20%, rgba(240,37,168,0.32), transparent 45%), linear-gradient(145deg, #07051A 0%, #160B3F 50%, #08041A 100%)",
        }}
      >
        <div className="w-full max-w-[420px] flex flex-col items-center space-y-5">
          <div className="w-24 h-24 rounded-2xl overflow-hidden shadow-[0_0_35px_rgba(168,85,247,0.45)] border border-white/15">
            <img
              src="./logo.png"
              alt="R ADDS"
              width={96}
              height={96}
              style={{ width: "100%", height: "100%", objectFit: "cover" }}
            />
          </div>

          <div className="text-center space-y-1">
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              Welcome to{" "}
              <span className="bg-gradient-to-r from-[#38BDF8] to-[#818CF8] bg-clip-text text-transparent">
                R ADDS
              </span>
            </h1>
            <p className="text-sm text-purple-200/80">Create, Share and Go Live with Ease</p>
          </div>

          <div className="w-full rounded-3xl bg-[#11092B]/85 backdrop-blur-xl border border-purple-500/40 shadow-[0_0_40px_rgba(118,43,250,0.25)] p-5 sm:p-6 space-y-4">
            <div className="grid grid-cols-2 p-1 rounded-full bg-white/5 border border-white/10">
              <button
                type="button"
                onClick={() => setAuthMode("login")}
                className={`h-10 rounded-full text-sm font-semibold flex items-center justify-center gap-1.5 transition ${
                  authMode === "login"
                    ? "bg-gradient-to-r from-[#EC4899] to-[#7C3AED] text-white shadow"
                    : "text-purple-200/80"
                }`}
              >
                <User className="w-4 h-4" /> Login
              </button>
              <button
                type="button"
                onClick={() => setAuthMode("signup")}
                className={`h-10 rounded-full text-sm font-semibold flex items-center justify-center gap-1.5 transition ${
                  authMode === "signup"
                    ? "bg-gradient-to-r from-[#EC4899] to-[#7C3AED] text-white shadow"
                    : "text-purple-200/80"
                }`}
              >
                <UserPlus className="w-4 h-4" /> Sign Up
              </button>
            </div>

            <form
              onSubmit={async (e) => {
                e.preventDefault();
                setAuthStatusMsg("");
                if (authMode === "signup" && authEmail.includes("@") && !emailVerified && !emailOtpSent) {
                  setAuthStatusMsg("Please verify your Email ID first using Verify.");
                  return;
                }
                const apiBase = process.env.NEXT_PUBLIC_API_URL;
                if (apiBase && !apiBase.includes("your-backend-domain.com")) {
                  try {
                    const endpoint = authMode === "signup" ? `${apiBase}/auth/register` : `${apiBase}/auth/login`;
                    const payload =
                      authMode === "signup"
                        ? {
                            username: (authName || authEmail.split("@")[0] || "user").replace(/[^a-zA-Z0-9_]/g, "").slice(0, 20) || "radds_user",
                            displayName: authName || authEmail.split("@")[0] || "R ADDS User",
                            email: authEmail.includes("@") ? authEmail : undefined,
                            password: authPassword,
                            primaryAccountType,
                            accountTypes: [primaryAccountType],
                            industry,
                            goals: selectedGoals,
                            emailVerified,
                          }
                        : { identifier: authEmail, password: authPassword };
                    const res = await fetch(endpoint, {
                      method: "POST",
                      headers: { "Content-Type": "application/json" },
                      body: JSON.stringify(payload),
                    });
                    if (res.ok) {
                      const d = await res.json();
                      if (d.accessToken) localStorage.setItem("radds_access_token", d.accessToken);
                      if (d.user?.displayName) setAuthName(d.user.displayName);
                    }
                  } catch {}
                }
                try {
                  localStorage.setItem(
                    "radds_user_profile",
                    JSON.stringify({ email: authEmail, name: authName || authEmail.split("@")[0] || "R ADDS User", primaryAccountType, industry, goals: selectedGoals, emailVerified })
                  );
                } catch {}
                setScreen("home");
              }}
              className="space-y-3"
            >
              {authMode === "signup" && (
                <div className="flex items-center gap-3 h-11 px-4 rounded-full bg-white/5 border border-purple-400/25 focus-within:border-pink-400">
                  <User className="w-4 h-4 text-purple-300 shrink-0" />
                  <input
                    type="text"
                    required
                    value={authName}
                    onChange={(e) => setAuthName(e.target.value)}
                    placeholder="Full Name / Business Name"
                    className="w-full bg-transparent text-sm text-white placeholder:text-purple-300/60 outline-none"
                  />
                </div>
              )}

              <div className="flex items-center gap-2 h-11 px-4 rounded-full bg-white/5 border border-purple-400/25 focus-within:border-pink-400">
                <Mail className="w-4 h-4 text-purple-300 shrink-0" />
                <input
                  type="email"
                  required
                  value={authEmail}
                  onChange={(e) => {
                    setAuthEmail(e.target.value);
                    setEmailVerified(false);
                    setEmailOtpSent(false);
                  }}
                  placeholder="Email Address (for verification)"
                  className="w-full bg-transparent text-sm text-white placeholder:text-purple-300/60 outline-none min-w-0"
                />
                {emailVerified ? (
                  <span className="text-[11px] font-bold text-emerald-400 shrink-0">Verified ✓</span>
                ) : (
                  <button
                    type="button"
                    onClick={async () => {
                      if (!authEmail.includes("@")) {
                        setAuthStatusMsg("Enter a valid Email ID to verify.");
                        return;
                      }
                      try {
                        setAuthStatusMsg("Sending verification code to your email...");
                        const { ok, data } = await callAuthMail("send-otp", { email: authEmail });
                        if (!ok) {
                          setAuthStatusMsg(data?.message || "Failed to send verification email via SMTP.");
                          return;
                        }
                        if (data?.otpToken) setEmailOtpHint(data.otpToken);
                        setEmailOtpSent(true);
                        setAuthStatusMsg(`6-digit verification code sent to ${authEmail}. Please check your Inbox/Spam.`);
                      } catch {
                        setAuthStatusMsg("Cannot reach SMTP mail service. Please check your connection.");
                      }
                    }}
                    className="px-2.5 py-1 rounded-full bg-purple-500/30 hover:bg-purple-500/50 text-[11px] font-bold text-purple-100 shrink-0"
                  >
                    Verify
                  </button>
                )}
              </div>

              {emailOtpSent && !emailVerified && (
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={emailOtpInput}
                    onChange={(e) => setEmailOtpInput(e.target.value)}
                    placeholder="Enter 6-digit Email OTP"
                    className="flex-1 h-10 px-4 rounded-full bg-white/5 border border-pink-400/40 text-xs text-white outline-none"
                  />
                  <button
                    type="button"
                    onClick={async () => {
                      try {
                        const { ok, data } = await callAuthMail("verify-otp", {
                          email: authEmail,
                          code: emailOtpInput.trim(),
                          otpToken: emailOtpHint,
                        });
                        if (!ok) {
                          setAuthStatusMsg(data?.message || "Invalid or expired verification code. Please check your email.");
                          return;
                        }
                        setEmailVerified(true);
                        setAuthStatusMsg("Email ID verified successfully!");
                      } catch {
                        setAuthStatusMsg("Verification failed. Please retry.");
                      }
                    }}
                    className="px-4 h-10 rounded-full bg-emerald-600 text-xs font-bold text-white"
                  >
                    Confirm
                  </button>
                </div>
              )}

              <div className="flex items-center gap-3 h-11 px-4 rounded-full bg-white/5 border border-purple-400/25 focus-within:border-pink-400">
                <Lock className="w-4 h-4 text-purple-300 shrink-0" />
                <input
                  type={showPw ? "text" : "password"}
                  required
                  value={authPassword}
                  onChange={(e) => setAuthPassword(e.target.value)}
                  placeholder="Password"
                  className="w-full bg-transparent text-sm text-white placeholder:text-purple-300/60 outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowPw((v) => !v)}
                  className="text-purple-300/70 hover:text-white"
                >
                  {showPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>

              {authMode === "signup" && (
                <div className="space-y-2.5 pt-1">
                  <div>
                    <label className="block text-[11px] font-semibold text-purple-200 mb-1">
                      Who are you? (How would you like to use R ADDS?)
                    </label>
                    <select
                      value={primaryAccountType}
                      onChange={(e) => setPrimaryAccountType(e.target.value)}
                      className="w-full h-11 px-3.5 rounded-2xl bg-[#1A103D] border border-purple-400/30 text-xs sm:text-sm text-white outline-none"
                    >
                      <option value="Individual User">Individual User (Explore &amp; Earn)</option>
                      <option value="Content Creator">Content Creator</option>
                      <option value="Influencer">Influencer (Paid Brand Deals)</option>
                      <option value="Business Owner">Business Owner</option>
                      <option value="Shop Owner / Retailer">Shop Owner / Retailer</option>
                      <option value="Manufacturer">Manufacturer (B2B)</option>
                      <option value="Wholesaler / Distributor">Wholesaler / Distributor</option>
                      <option value="B2B Buyer / Seller">B2B Buyer / Seller</option>
                      <option value="Real Estate Professional">Real Estate Professional</option>
                      <option value="Agency / Marketing Partner">Agency / Marketing Partner</option>
                      <option value="Freelancer / Professional">Freelancer / Professional</option>
                      <option value="Startup / Company">Startup / Company</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-purple-200 mb-1">
                      Industry / Category
                    </label>
                    <select
                      value={industry}
                      onChange={(e) => setIndustry(e.target.value)}
                      className="w-full h-10 px-3.5 rounded-2xl bg-[#1A103D] border border-purple-400/30 text-xs text-white outline-none"
                    >
                      <option value="Media, Entertainment & Creators">Media, Entertainment &amp; Creators</option>
                      <option value="Retail & E-Commerce">Retail &amp; E-Commerce</option>
                      <option value="Food & Hospitality">Food &amp; Hospitality</option>
                      <option value="Fashion, Beauty & Lifestyle">Fashion, Beauty &amp; Lifestyle</option>
                      <option value="Real Estate & Construction">Real Estate &amp; Construction</option>
                      <option value="Manufacturing & B2B">Manufacturing &amp; B2B</option>
                      <option value="Automotive & Transportation">Automotive &amp; Transportation</option>
                      <option value="Professional & Business Services">Professional &amp; Business Services</option>
                      <option value="Education & Healthcare">Education &amp; Healthcare</option>
                      <option value="Agriculture & Rural Business">Agriculture &amp; Rural Business</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-purple-200 mb-1">
                      Your Goals (Select all that apply)
                    </label>
                    <div className="flex flex-wrap gap-1.5">
                      {[
                        "Create AI promotional reels",
                        "Promote my shop / company",
                        "Sell products online",
                        "Get business leads",
                        "Find wholesale buyers",
                        "Earn money from videos",
                      ].map((g) => {
                        const activeGoal = selectedGoals.includes(g);
                        return (
                          <button
                            key={g}
                            type="button"
                            onClick={() =>
                              setSelectedGoals((prev) =>
                                prev.includes(g) ? prev.filter((x) => x !== g) : [...prev, g]
                              )
                            }
                            className={`px-2.5 py-1 rounded-full text-[10px] font-semibold border transition ${
                              activeGoal
                                ? "bg-pink-500/30 border-pink-400 text-white"
                                : "bg-white/5 border-white/10 text-purple-200/80"
                            }`}
                          >
                            {g}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              )}

              {authStatusMsg && (
                <div className="text-[11px] text-amber-300 bg-amber-500/10 border border-amber-400/30 rounded-xl px-3 py-2">
                  {authStatusMsg}
                </div>
              )}

              {authMode === "login" && (
                <div className="text-right">
                  <button
                    type="button"
                    onClick={() => {
                      setResetEmail(authEmail);
                      setResetStep("request");
                      setResetMsg("");
                      setForgotOpen(true);
                    }}
                    className="text-xs text-purple-300 hover:text-pink-400 underline"
                  >
                    Forgot Password?
                  </button>
                </div>
              )}

              {forgotOpen && (
                <div className="rounded-2xl bg-[#1A103D] border border-pink-400/40 p-4 space-y-2.5 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-sm text-white">
                      {resetStep === "request" ? "Forgot Password" : "Set New Password"}
                    </span>
                    <button type="button" onClick={() => setForgotOpen(false)} className="text-purple-300 underline">
                      Close
                    </button>
                  </div>
                  {resetMsg && <div className="text-amber-300 bg-amber-500/10 p-2 rounded-lg">{resetMsg}</div>}
                  {resetStep === "request" ? (
                    <>
                      <input
                        type="email"
                        value={resetEmail}
                        onChange={(e) => setResetEmail(e.target.value)}
                        placeholder="Enter your registered Email ID"
                        className="w-full h-10 px-3 rounded-xl bg-white/5 border border-white/15 outline-none"
                      />
                      <button
                        type="button"
                        onClick={async () => {
                          if (!resetEmail.includes("@")) {
                            setResetMsg("Please enter a valid email address.");
                            return;
                          }
                          try {
                            setResetMsg("Sending reset link to your email...");
                            const { ok, data } = await callAuthMail("forgot-password", { email: resetEmail });
                            if (!ok) {
                              setResetMsg(data?.message || "Failed to send password reset email.");
                              return;
                            }
                            setResetStep("confirm");
                            setResetMsg(`Password reset link sent to ${resetEmail}. Check your Gmail Inbox/Spam.`);
                          } catch {
                            setResetMsg("Cannot reach SMTP mail service.");
                          }
                        }}
                        className="w-full h-10 rounded-full bg-gradient-to-r from-[#6366F1] to-[#EC4899] font-bold text-white"
                      >
                        Send Reset Link
                      </button>
                    </>
                  ) : (
                    <>
                      <input
                        type="text"
                        value={resetTokenInput}
                        onChange={(e) => setResetTokenInput(e.target.value)}
                        placeholder="Reset Token from Email"
                        className="w-full h-10 px-3 rounded-xl bg-white/5 border border-white/15 outline-none"
                      />
                      <input
                        type="password"
                        value={resetNewPw}
                        onChange={(e) => setResetNewPw(e.target.value)}
                        placeholder="New Password (min 6 characters)"
                        className="w-full h-10 px-3 rounded-xl bg-white/5 border border-white/15 outline-none"
                      />
                      <button
                        type="button"
                        onClick={async () => {
                          if (resetNewPw.length < 6) {
                            setResetMsg("Password must be at least 6 characters.");
                            return;
                          }
                          const { ok, data } = await callAuthMail("reset-password", {
                            email: resetEmail,
                            token: resetTokenInput,
                            newPassword: resetNewPw,
                          });
                          if (!ok) {
                            setResetMsg(data?.message || "Invalid or expired reset token.");
                            return;
                          }
                          setAuthEmail(resetEmail);
                          setAuthPassword(resetNewPw);
                          setForgotOpen(false);
                          setAuthStatusMsg("Password updated! You can now log in with your new password.");
                        }}
                        className="w-full h-10 rounded-full bg-emerald-600 font-bold text-white"
                      >
                        Update Password &amp; Login
                      </button>
                    </>
                  )}
                </div>
              )}

              <button
                type="submit"
                className="w-full h-12 rounded-full text-base font-bold bg-gradient-to-r from-[#6366F1] via-[#A855F7] to-[#EC4899] text-white shadow-lg shadow-pink-500/25 hover:opacity-95 transition"
              >
                {authMode === "login" ? "Login" : "Sign Up"}
              </button>
            </form>

            <div className="flex items-center gap-3">
              <div className="h-px flex-1 bg-white/15" />
              <span className="text-xs text-purple-300/70">OR</span>
              <div className="h-px flex-1 bg-white/15" />
            </div>

            <button
              type="button"
              onClick={async () => {
                setAuthStatusMsg("");
                const clientId =
                  process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID ||
                  (typeof window !== "undefined" ? localStorage.getItem("radds_google_client_id") : "") ||
                  "";
                if (!clientId) {
                  setAuthStatusMsg("Add NEXT_PUBLIC_GOOGLE_CLIENT_ID in Vercel Environment Variables to enable live Google Sign-In.");
                  return;
                }
                const startGooglePopup = () => {
                  const g = (window as any).google;
                  if (!g?.accounts?.oauth2) {
                    setAuthStatusMsg("Google Sign-In script is loading, please tap again.");
                    return;
                  }
                  const client = g.accounts.oauth2.initTokenClient({
                    client_id: clientId,
                    scope: "openid email profile",
                    callback: async (tokenResponse: any) => {
                      if (!tokenResponse?.access_token) {
                        setAuthStatusMsg("Google Sign-In was cancelled.");
                        return;
                      }
                      try {
                        const infoRes = await fetch("https://www.googleapis.com/oauth2/v3/userinfo", {
                          headers: { Authorization: `Bearer ${tokenResponse.access_token}` },
                        });
                        const profile = await infoRes.json();
                        const apiBase = process.env.NEXT_PUBLIC_API_URL;
                        if (apiBase && !apiBase.includes("your-backend-domain.com")) {
                          try {
                            const backendRes = await fetch(`${apiBase}/auth/google`, {
                              method: "POST",
                              headers: { "Content-Type": "application/json" },
                              body: JSON.stringify({ accessToken: tokenResponse.access_token }),
                            });
                            if (backendRes.ok) {
                              const data = await backendRes.json();
                              localStorage.setItem("radds_access_token", data.accessToken || "");
                            }
                          } catch {
                            // Continue with verified Google profile even if backend is offline
                          }
                        }
                        localStorage.setItem(
                          "radds_user_profile",
                          JSON.stringify({
                            email: profile.email || "",
                            name: profile.name || "Google User",
                            avatarUrl: profile.picture || "",
                            primaryAccountType,
                            industry,
                            goals: selectedGoals,
                            emailVerified: true,
                          })
                        );
                        setScreen("home");
                      } catch {
                        setAuthStatusMsg("Could not complete Google Sign-In. Please retry.");
                      }
                    },
                  });
                  client.requestAccessToken();
                };

                if ((window as any).google?.accounts?.oauth2) {
                  startGooglePopup();
                } else {
                  const script = document.createElement("script");
                  script.src = "https://accounts.google.com/gsi/client";
                  script.async = true;
                  script.onload = startGooglePopup;
                  script.onerror = () => setAuthStatusMsg("Failed to load Google Sign-In.");
                  document.head.appendChild(script);
                }
              }}
              className="w-full h-12 rounded-full bg-white text-slate-900 font-semibold text-sm flex items-center justify-center gap-2 shadow hover:bg-slate-100 transition"
            >
              <span className="font-black text-blue-600 text-base">G</span> Continue with Google
            </button>

            <p className="text-center text-xs text-purple-200/80 pt-1">
              {authMode === "login" ? "Don't have an account? " : "Already have an account? "}
              <button
                type="button"
                onClick={() => setAuthMode(authMode === "login" ? "signup" : "login")}
                className="text-pink-400 font-bold hover:underline"
              >
                {authMode === "login" ? "Sign Up" : "Login"}
              </button>
            </p>
          </div>
        </div>
      </div>
    );
  }

  // =========================================================
  // MAIN APP SHELL (Header + Screens + 5-Tab Glassy Footer)
  // =========================================================
  const exploreReels = [
    { views: "2.8M", cat: "Trending", img: "https://images.unsplash.com/photo-1524504388940-b1c1722653e1?w=400" },
    { views: "1.9M", cat: "Challenge", img: "https://images.unsplash.com/photo-1547153760-18fc86324498?w=400" },
    { views: "1.4M", cat: "Film & Reels", img: "https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=400" },
    { views: "3.2M", cat: "Music", img: "https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=400" },
    { views: "980K", cat: "Music", img: "https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?w=400" },
    { views: "2.1M", cat: "Trending", img: "https://images.unsplash.com/photo-1502680390469-be75c86b636f?w=400" },
    { views: "760K", cat: "Film & Reels", img: "https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=400" },
    { views: "1.6M", cat: "Dance", img: "https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?w=400" },
  ].filter((r) => exploreCat === "Trending" || r.cat === exploreCat);

  const visibleNotifs = notifTab === "unread" ? notifications.filter((n) => n.unread) : notifications;

  return (
    <div
      className={
        screen === "reels"
          ? "h-[100dvh] w-full text-white grid grid-rows-[auto_minmax(0,1fr)_auto] overflow-hidden"
          : "min-h-[100dvh] w-full text-white flex flex-col overflow-x-hidden"
      }
      style={{
        background:
          "radial-gradient(circle at 20% 10%, rgba(124,58,237,0.28), transparent 40%), radial-gradient(circle at 80% 80%, rgba(236,72,153,0.22), transparent 45%), #080416",
      }}
    >
      {/* PERSISTENT GLASSY TOP BAR (Logo only on left, per image copy 24 & 25) */}
      <header className="sticky top-0 z-30 h-14 px-4 flex items-center justify-between bg-[#0E0722]/85 backdrop-blur-xl border-b border-purple-500/25 shrink-0">
        <button onClick={() => setScreen("home")} aria-label="Home" className="flex items-center">
          <img
            src="./logo.png"
            alt="Logo"
            width={34}
            height={34}
            style={{ width: 34, height: 34, objectFit: "cover" }}
            className="rounded-lg border border-purple-400/40"
          />
        </button>

        <div className="flex items-center gap-3">
          <button onClick={() => setScreen("live")} aria-label="Go Live" className="relative p-1.5">
            <Video className="w-5 h-5 text-purple-100" />
            <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-pink-500" />
          </button>

          <button onClick={() => setScreen("messages")} aria-label="Messages" className="relative p-1.5">
            <MessageCircle className="w-5 h-5 text-purple-100" />
            {unreadMsgCount > 0 && (
              <span className="absolute -top-0.5 -right-0.5 px-1.5 py-0.2 rounded-full bg-pink-500 text-[9px] font-bold">
                {unreadMsgCount}
              </span>
            )}
          </button>

          <button onClick={() => setScreen("notifications")} aria-label="Notifications" className="relative p-1.5">
            <Bell className="w-5 h-5 text-purple-100" />
            {unreadNotifCount > 0 && (
              <span className="absolute -top-0.5 -right-0.5 px-1.5 py-0.2 rounded-full bg-pink-500 text-[9px] font-bold">
                {unreadNotifCount}
              </span>
            )}
          </button>

          <button onClick={() => setScreen("myProfileHub")} aria-label="Analytics" className="p-1.5">
            <BarChart3 className="w-5 h-5 text-purple-100" />
          </button>

          <button onClick={() => setScreen("profile")} aria-label="Profile" className="p-1.5">
            <User className={`w-5 h-5 ${["profile", "editProfile", "myProfileHub", "settings", "quickActions"].includes(screen) ? "text-pink-400" : "text-purple-100"}`} />
          </button>
        </div>
      </header>

      {/* MAIN CONTENT */}
      <main className={screen === "reels" ? "min-h-0 h-full overflow-hidden" : "flex-1 overflow-y-auto overflow-x-hidden pb-24"}>
        {/* ========================================================= */}
        {/* HOME PAGE (matches image copy 16.png)                     */}
        {/* ========================================================= */}
        {screen === "home" && (
          <div className="p-4 max-w-2xl mx-auto space-y-5">
            {dailyCoinModalOpen && (
              <div className="rounded-3xl bg-gradient-to-br from-[#2B124C] via-[#1C0E3A] to-[#130829] border border-amber-400/40 p-4 shadow-xl shadow-amber-500/10 space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="text-[11px] font-bold uppercase tracking-wider text-amber-300">Daily Reward Check-In</div>
                    <h3 className="text-base font-black text-white mt-0.5">Claim Your Daily Coin (+1 Coin)</h3>
                    <p className="text-xs text-purple-200/80 mt-0.5">
                      Balance: <span className="font-bold text-amber-300">{dailyCoinTotal} Coins</span> • 100 Coins = ₹5
                    </p>
                  </div>
                  <button
                    onClick={() => setDailyCoinModalOpen(false)}
                    className="px-2.5 py-1 rounded-full bg-white/10 text-[11px] text-purple-200 hover:bg-white/20"
                  >
                    Close
                  </button>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => {
                      const next = dailyCoinTotal + 1;
                      setDailyCoinTotal(next);
                      setDailyCoinClaimed(true);
                      try {
                        localStorage.setItem("radds_daily_coin_date", new Date().toISOString().slice(0, 10));
                        localStorage.setItem("radds_coin_balance", String(next));
                      } catch {}
                      setDailyCoinModalOpen(false);
                    }}
                    disabled={dailyCoinClaimed}
                    className="flex-1 h-10 rounded-full bg-gradient-to-r from-amber-500 to-orange-500 text-xs font-extrabold text-black shadow-lg"
                  >
                    {dailyCoinClaimed ? "Claimed Today ✓" : "Watch Daily Ad & Claim +1 Coin"}
                  </button>
                  <button
                    onClick={() => {
                      setDailyCoinModalOpen(false);
                      setScreen("coins");
                    }}
                    className="px-4 h-10 rounded-full bg-white/10 hover:bg-white/20 text-xs font-bold text-white"
                  >
                    Wallet
                  </button>
                </div>
              </div>
            )}
            {/* Stories Row: + Your Story, User1, User2, User3 */}
            <div className="flex items-center gap-4 overflow-x-auto pb-1">
              <button
                onClick={() => setScreen("createStory")}
                className="flex flex-col items-center gap-1.5 shrink-0"
              >
                <div className="w-16 h-16 rounded-full border-2 border-dashed border-purple-400/60 flex items-center justify-center bg-white/5">
                  <Plus className="w-6 h-6 text-purple-200" />
                </div>
                <span className="text-xs text-purple-200">Your Story</span>
              </button>

              {[
                { name: "User1", img: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=200", caption: "Behind the scenes at the shoot! 🎬" },
                { name: "User2", img: "https://images.unsplash.com/photo-1524504388940-b1c1722653e1?w=200", caption: "New dance challenge dropping soon 💃" },
                { name: "User3", img: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200", caption: "Sunset travel vlog ✨" },
              ].map((u) => (
                <button
                  key={u.name}
                  onClick={() => setActiveStory(u)}
                  className="flex flex-col items-center gap-1.5 shrink-0"
                >
                  <div className="relative p-0.5 rounded-full bg-gradient-to-tr from-[#EC4899] via-[#A855F7] to-[#38BDF8]">
                    <img
                      src={u.img}
                      alt={u.name}
                      className="w-16 h-16 rounded-full object-cover border-2 border-[#080416]"
                    />
                    <span className="absolute bottom-0.5 right-0.5 w-3.5 h-3.5 rounded-full bg-emerald-400 border-2 border-[#080416]" />
                  </div>
                  <span className="text-xs text-purple-100">{u.name}</span>
                </button>
              ))}
            </div>

            {/* Glassy Live Activity Pill */}
            <div className={`${GLASS_CARD} rounded-2xl px-4 py-3 flex items-center justify-between gap-2 border-purple-400/45 shadow-[0_0_25px_rgba(168,85,247,0.28)]`}>
              <div className="flex items-center gap-2">
                <Zap className="w-5 h-5 text-pink-400" />
                <div className="leading-tight">
                <div className="text-xs sm:text-sm font-extrabold">{cmsSections.live_activity?.title || "Live Activity"}</div>
              </div>
              </div>
              <div className="h-8 w-px bg-white/15" />
              <div className="leading-tight">
                <div className="text-xs sm:text-sm font-extrabold text-emerald-400">{cmsSections.live_activity?.subtitle || "+2921 views"}</div>
                <div className="text-[11px] text-purple-200/80">today</div>
              </div>
              <div className="h-8 w-px bg-white/15" />
              <div className="leading-tight">
                <div className="text-xs sm:text-sm font-extrabold text-amber-400">{cmsSections.live_activity?.description || "₹265"}</div>
                <div className="text-[11px] text-purple-200/80">earned</div>
              </div>
            </div>

            {/* Universal Non-Intrusive Advertising Bar + Quick Access Pills */}
            <AdPromoBar />
            <div className="grid grid-cols-4 gap-2 text-[11px] font-bold">
              <button onClick={() => setScreen("creatorHub")} className={`${GLASS_CARD} py-2.5 rounded-xl text-center hover:border-pink-400/50`}>Creator Hub</button>
              <button onClick={() => setScreen("earnings")} className={`${GLASS_CARD} py-2.5 rounded-xl text-center hover:border-pink-400/50`}>My Earnings</button>
              <button onClick={() => setScreen("coins")} className={`${GLASS_CARD} py-2.5 rounded-xl text-center text-amber-300 hover:border-amber-400/50`}>Daily Coins</button>
              <button onClick={() => setScreen("shop")} className={`${GLASS_CARD} py-2.5 rounded-xl text-center text-sky-300 hover:border-sky-400/50`}>Shop</button>
            </div>

            {/* 1. AFFILIATE MARKETING BANNER (image copy 35.png) */}
            <div className="rounded-3xl p-4 bg-gradient-to-r from-[#2D1057] via-[#4C1D95] to-[#7E22CE] border border-pink-400/40 shadow-lg space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="text-base font-black text-white flex items-center gap-2">
                    🛒 Affiliate Marketing
                  </div>
                  <p className="text-xs text-purple-100/90 mt-0.5">
                    Promote Products with Reels &amp; Earn Commission
                  </p>
                </div>
                <span className="px-2.5 py-1 rounded-xl bg-black/45 border border-white/15 text-xs font-black text-amber-300 shrink-0">
                  amazon
                </span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5 text-[10px] font-semibold text-purple-100">
                  <span>Share Products</span>
                  <span>•</span>
                  <span>Create Reels</span>
                  <span>•</span>
                  <span>Earn Commission</span>
                </div>
                <button
                  onClick={() => setScreen("affiliate")}
                  className="px-3.5 py-2 rounded-full bg-amber-400 hover:bg-amber-300 text-black text-xs font-extrabold shrink-0 transition"
                >
                  Explore Affiliate →
                </button>
              </div>
            </div>

            {/* 2. AI STUDIO BANNER (image copy 38.png / 40.png) */}
            <div className="rounded-3xl p-4 bg-gradient-to-r from-[#1A145A] via-[#3B1678] to-[#5B1785] border border-sky-400/40 shadow-lg space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <span className="w-9 h-9 rounded-xl bg-gradient-to-br from-sky-500 to-purple-600 flex items-center justify-center font-black text-sm shadow">
                    Ai
                  </span>
                  <div>
                    <div className="text-base font-black text-white">AI Studio</div>
                    <p className="text-xs text-purple-100/85">Create Stunning Posters &amp; Reels with AI in Seconds</p>
                  </div>
                </div>
              </div>
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-[10px] font-bold">
                  <span className="px-2.5 py-1 rounded-xl bg-white/10 border border-white/15">AI Poster</span>
                  <span className="px-2.5 py-1 rounded-xl bg-white/10 border border-white/15">AI Reel</span>
                  <span className="px-2.5 py-1 rounded-xl bg-white/10 border border-white/15">Packages</span>
                </div>
                <button
                  onClick={() => setScreen("aiStudio")}
                  className="px-3.5 py-2 rounded-full bg-amber-400 hover:bg-amber-300 text-black text-xs font-extrabold shrink-0 transition"
                >
                  Create with AI →
                </button>
              </div>
            </div>

            {/* 3. PROMOTIONS – PAID ADS BANNER (image copy 40.png) */}
            <div className="rounded-3xl p-4 bg-gradient-to-r from-[#2E1065] via-[#4C1D95] to-[#701A75] border border-pink-400/40 shadow-lg space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="text-base font-black text-white flex items-center gap-2">
                    📢 Promotions – Paid Ads
                  </div>
                  <p className="text-xs text-purple-100/90 mt-0.5">
                    Grow Your Brand, Business &amp; Reels
                  </p>
                </div>
              </div>
              <div className="flex items-center justify-between gap-2">
                <div className="grid grid-cols-4 gap-1.5 flex-1 text-[9px] font-bold text-center">
                  <span className="px-1.5 py-1.5 rounded-xl bg-white/10">Paid Ads</span>
                  <span className="px-1.5 py-1.5 rounded-xl bg-white/10">Reel Promo</span>
                  <span className="px-1.5 py-1.5 rounded-xl bg-white/10">Company</span>
                  <span className="px-1.5 py-1.5 rounded-xl bg-white/10">Business</span>
                </div>
                <button
                  onClick={() => setScreen("promotions")}
                  className="px-3.5 py-2 rounded-full bg-amber-400 hover:bg-amber-300 text-black text-xs font-extrabold shrink-0 transition"
                >
                  Promote Now →
                </button>
              </div>
            </div>

            {/* 4. INFLUENCER HUB & BUSINESS OWNERS HUB (image copy 42.png) */}
            <div className="grid grid-cols-2 gap-3">
              <div
                onClick={() => setScreen("influencerHub")}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => e.key === "Enter" && setScreen("influencerHub")}
                className={`${GLASS_CARD} rounded-2xl p-3.5 text-left border-amber-400/40 hover:border-pink-400 transition flex flex-col justify-between gap-3 cursor-pointer`}
              >
                <div className="space-y-1">
                  <div className="text-xs sm:text-sm font-black text-amber-300">👑 Influencer Hub</div>
                  <div className="text-[10px] sm:text-[11px] text-purple-200/85">For Creators &amp; Influencers</div>
                </div>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setScreen("influencerHub");
                  }}
                  className="self-center px-4 py-2 rounded-full bg-amber-400 hover:bg-amber-300 text-black text-xs font-extrabold transition shadow"
                >
                  Join Now →
                </button>
              </div>
              <div
                onClick={() => setScreen("businessHub")}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => e.key === "Enter" && setScreen("businessHub")}
                className={`${GLASS_CARD} rounded-2xl p-3.5 text-left border-sky-400/40 hover:border-pink-400 transition flex flex-col justify-between gap-3 cursor-pointer`}
              >
                <div className="space-y-1">
                  <div className="text-xs sm:text-sm font-black text-sky-300">🏪 Business Owners Hub</div>
                  <div className="text-[10px] sm:text-[11px] text-purple-200/85">For Shops, Brands &amp; Companies</div>
                </div>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setScreen("businessHub");
                  }}
                  className="self-center px-4 py-2 rounded-full bg-amber-400 hover:bg-amber-300 text-black text-xs font-extrabold transition shadow"
                >
                  Join Now →
                </button>
              </div>
            </div>

            {/* Trending Challenges */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="text-base sm:text-lg font-extrabold flex items-center gap-1.5">
                  <Flame className="w-5 h-5 text-amber-400" /> {cmsSections.trending_challenges?.title || "Trending Challenges"}
                </h2>
                <button
                  onClick={() => setScreen("explore")}
                  className="px-3.5 py-1 rounded-full bg-gradient-to-r from-[#EC4899] to-[#A855F7] text-xs font-bold"
                >
                  {cmsSections.trending_challenges?.buttonText || "View All →"}
                </button>
              </div>

              <div className="grid grid-cols-2 gap-3">
                {[
                  {
                    id: "ch1",
                    tag: "#DanceOffChallenge",
                    desc: "Show us your best dance moves!",
                    reward: "₹500",
                    participants: "1,250",
                    img: "https://images.unsplash.com/photo-1547153760-18fc86324498?w=500",
                  },
                  {
                    id: "ch2",
                    tag: "#ArtisticVision",
                    desc: "Create stunning digital art!",
                    reward: "₹300",
                    participants: "890",
                    img: "https://images.unsplash.com/photo-1513364776144-60967b0f800f?w=500",
                  },
                ].map((ch) => {
                  const joined = Boolean(joinedChallenges[ch.id]);
                  return (
                    <div
                      key={ch.id}
                      className={`${GLASS_CARD} rounded-2xl overflow-hidden flex flex-col justify-between border-purple-400/40`}
                    >
                      <div className="relative h-36">
                        <img src={ch.img} alt={ch.tag} className="w-full h-full object-cover" />
                        <div className="absolute inset-0 bg-gradient-to-t from-[#160C35] via-transparent to-black/30" />
                        <span className="absolute top-2.5 right-2.5 px-2.5 py-0.5 rounded-full bg-black/70 border border-amber-400/70 text-amber-300 text-xs font-extrabold flex items-center gap-1">
                          <Award className="w-3 h-3" /> {ch.reward}
                        </span>
                      </div>

                      <div className="p-3 space-y-2.5">
                        <div>
                          <div className="text-xs sm:text-sm font-extrabold truncate">{ch.tag}</div>
                          <p className="text-[11px] text-purple-200/80 line-clamp-2 mt-0.5">{ch.desc}</p>
                        </div>

                        <div className="flex items-center justify-between gap-1 pt-1">
                          <div className="text-[10px] text-purple-200 leading-tight">
                            <span className="font-bold text-white">{ch.participants}</span>
                            <br />
                            participants
                          </div>
                          <button
                            onClick={() =>
                              setJoinedChallenges((prev) => ({ ...prev, [ch.id]: !prev[ch.id] }))
                            }
                            className={`px-3.5 py-1.5 rounded-full text-xs font-bold ${
                              joined
                                ? "bg-emerald-500 text-black"
                                : "bg-gradient-to-r from-[#EC4899] to-[#A855F7] text-white"
                            }`}
                          >
                            {joined ? "Joined" : "Join"}
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Latest Reels Preview Strip */}
            <div className="space-y-2.5 pt-1">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-purple-100">Latest Reels</h3>
                <button onClick={() => setScreen("explore")} className="text-xs text-pink-400 font-semibold">
                  Explore All →
                </button>
              </div>
              <div className="grid grid-cols-2 gap-3">
                {posts.slice(0, 2).map((p) => (
                  <button
                    key={p.id}
                    onClick={() => setScreen("reels")}
                    className={`${GLASS_CARD} rounded-2xl overflow-hidden text-left`}
                  >
                    <div className="relative h-44">
                      <img src={p.image} alt={p.caption} className="w-full h-full object-cover" />
                      <div className="absolute bottom-2 left-2 px-2 py-0.5 rounded bg-black/60 text-[10px] font-bold flex items-center gap-1">
                        <Play className="w-2.5 h-2.5 fill-white" /> {p.viewsLabel}
                      </div>
                    </div>
                    <div className="p-2.5">
                      <div className="text-xs font-bold truncate">{p.creator}</div>
                      <div className="text-[11px] text-purple-200/80 truncate">{p.caption}</div>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ========================================================= */}
        {/* EXPLORE PAGE (matches image copy 17.png)                  */}
        {/* ========================================================= */}
        {screen === "explore" && (
          <div className="p-4 max-w-3xl mx-auto space-y-5">
            {/* Search Bar */}
            <div className={`${GLASS_CARD} rounded-full px-4 h-11 flex items-center gap-2.5`}>
              <Search className="w-4 h-4 text-purple-300" />
              <input
                type="text"
                value={exploreQuery}
                onChange={(e) => setExploreQuery(e.target.value)}
                placeholder="Search reels, challenges, creators, places..."
                className="bg-transparent text-xs sm:text-sm w-full outline-none"
              />
              <SlidersHorizontal className="w-4 h-4 text-purple-300" />
            </div>

            {/* Browse by Category (Gaming removed; Film & Reels opens Reels; More opens relevant categories) */}
            <div className="space-y-2.5">
              <h2 className="text-sm font-extrabold flex items-center gap-2">
                <LayoutGrid className="w-4 h-4 text-pink-400" /> Browse by Category
              </h2>
              <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                {[
                  { label: "Trending", icon: Flame },
                  { label: "Challenge", icon: Users },
                  { label: "Music", icon: Music },
                  { label: "Film & Reels", icon: Film },
                  { label: "Dance", icon: Sparkles },
                  { label: "More", icon: LayoutGrid },
                ].map(({ label, icon: Icon }) => {
                  const active = exploreCat === label;
                  return (
                    <button
                      key={label}
                      onClick={() => {
                        if (label === "Film & Reels") {
                          setScreen("reels");
                        } else if (label === "More") {
                          setShowMoreCats((v) => !v);
                        } else {
                          setExploreCat(label);
                        }
                      }}
                      className={`py-3 px-2 rounded-2xl flex flex-col items-center gap-1.5 text-[11px] font-semibold border transition ${
                        active
                          ? "bg-gradient-to-b from-[#EC4899]/40 to-[#7C3AED]/50 border-pink-400 shadow-lg shadow-pink-500/20"
                          : GLASS_CARD
                      }`}
                    >
                      <Icon className="w-5 h-5 text-white" />
                      <span className="truncate">{label}</span>
                    </button>
                  );
                })}
              </div>

              {showMoreCats && (
                <div className={`${GLASS_CARD} rounded-2xl p-3 flex flex-wrap gap-2`}>
                  {["Comedy", "Food", "Travel", "Fashion", "Technology", "Education", "Local Business"].map(
                    (cat) => (
                      <button
                        key={cat}
                        onClick={() => {
                          setExploreCat("Trending");
                          setShowMoreCats(false);
                        }}
                        className="px-3 py-1.5 rounded-full bg-white/10 hover:bg-purple-600/40 text-xs font-medium"
                      >
                        {cat}
                      </button>
                    )
                  )}
                </div>
              )}
            </div>

            {/* Trending Places Horizontal Strip */}
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-extrabold flex items-center gap-1.5">
                  <MapPin className="w-4 h-4 text-emerald-400" /> Trending Places
                </h2>
                <button onClick={() => setScreen("places")} className="text-xs text-pink-400 font-bold">
                  View All →
                </button>
              </div>
              <div className="flex gap-3 overflow-x-auto pb-1">
                {[
                  { city: "Mumbai, India", posts: "450K posts", img: "https://images.unsplash.com/photo-1570168007204-dfb528c6958f?w=300" },
                  { city: "Delhi, India", posts: "380K posts", img: "https://images.unsplash.com/photo-1587474260584-136574528ed5?w=300" },
                  { city: "Bangalore, India", posts: "320K posts", img: "https://images.unsplash.com/photo-1596176530529-78163a4f7af2?w=300" },
                ].map((pl) => (
                  <button
                    key={pl.city}
                    onClick={() => setScreen("places")}
                    className={`${GLASS_CARD} rounded-2xl p-2 pr-3 flex items-center gap-2.5 shrink-0 min-w-[205px]`}
                  >
                    <img src={pl.img} alt={pl.city} className="w-16 h-12 rounded-xl object-cover" />
                    <div className="text-left flex-1">
                      <div className="text-xs font-bold">{pl.city}</div>
                      <div className="text-[10px] text-purple-300/80">{pl.posts}</div>
                    </div>
                    <ChevronRight className="w-4 h-4 text-purple-300" />
                  </button>
                ))}
              </div>
            </div>

            {/* Explore Reels Grid */}
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-extrabold flex items-center gap-1.5">
                  <Film className="w-4 h-4 text-pink-400" /> Explore Reels
                </h2>
                <button onClick={() => setScreen("reels")} className="text-xs text-pink-400 font-bold">
                  See All →
                </button>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                {exploreReels.map((r, i) => (
                  <button
                    key={i}
                    onClick={() => setScreen("reels")}
                    className="relative aspect-[3/4] rounded-2xl overflow-hidden border border-purple-400/25 bg-[#140B33]"
                  >
                    <img src={r.img} alt={r.cat} className="w-full h-full object-cover" />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-black/30" />
                    <Film className="w-4 h-4 text-white/90 absolute top-2 left-2" />
                    <MoreVertical className="w-4 h-4 text-white/90 absolute top-2 right-2" />
                    <div className="absolute bottom-2 left-2 text-xs font-bold flex items-center gap-1">
                      <Play className="w-3 h-3 fill-white" /> {r.views}
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ========================================================= */}
        {/* DEDICATED VERTICAL SCROLLING REELS (image copy 26, 27, 29)*/}
        {/* ========================================================= */}
        {screen === "reels" && (
          <ReelsFeedView posts={posts} setPosts={setPosts} setScreen={setScreen} initialReelId={selectedReelId} />
        )}

        {/* ========================================================= */}
        {/* TRENDING PLACES & MAPBOX LOCAL DISCOVERY (image copy 5)   */}
        {/* ========================================================= */}
        {screen === "places" && (
          <div className="p-4 max-w-2xl mx-auto space-y-4">
            <div className="flex items-center gap-3">
              <button onClick={() => setScreen("explore")} className="p-2 rounded-xl bg-white/10">
                <ArrowLeft className="w-4 h-4" />
              </button>
              <div>
                <h2 className="text-xl font-black">Nearby &amp; Trending Places</h2>
                <p className="text-xs text-purple-200/80">Live Mapbox local shops, services &amp; destinations</p>
              </div>
            </div>
            <MapboxExplorer />
          </div>
        )}

        {/* ========================================================= */}
        {/* CREATE FLOWS (image copy 18, 19, 20, 21)                  */}
        {/* ========================================================= */}
        {(screen === "create" ||
          screen === "createReel" ||
          screen === "createPhoto" ||
          screen === "createStory") && (
          <CreateFlows
            screen={screen}
            setScreen={setScreen}
            onPublishPost={handlePublishPost}
          />
        )}

        {/* ========================================================= */}
        {/* GO LIVE (image copy 10.png)                               */}
        {/* ========================================================= */}
        {screen === "live" && (
          <div className="p-4 max-w-md mx-auto space-y-4">
            <div className="flex items-center gap-2">
              <button onClick={() => setScreen("home")} className="p-2 rounded-xl bg-white/10">
                <ArrowLeft className="w-4 h-4" />
              </button>
              <h2 className="text-base font-extrabold">Go Live</h2>
            </div>
            <div className={`${GLASS_CARD} rounded-3xl p-8 text-center space-y-3`}>
              <div className="w-16 h-16 mx-auto rounded-full bg-gradient-to-tr from-pink-500 to-purple-600 flex items-center justify-center">
                <Radio className="w-8 h-8 text-white" />
              </div>
              <h3 className="text-xl font-black">{isLive ? "You Are Live!" : "Go Live!"}</h3>
              <p className="text-xs text-purple-200/80">Share your creativity with the world in real-time</p>
            </div>
            <div className={`${GLASS_CARD} rounded-2xl divide-y divide-white/10`}>
              <div className="p-4 flex items-center justify-between">
                <span className="text-sm flex items-center gap-2.5"><Camera className="w-4 h-4 text-purple-300" /> Camera</span>
                <button onClick={() => setCameraOn((v) => !v)} className={`px-3.5 py-1 rounded-full text-xs font-bold ${cameraOn ? "bg-emerald-500 text-black" : "bg-white/15"}`}>
                  {cameraOn ? "ON" : "OFF"}
                </button>
              </div>
              <div className="p-4 flex items-center justify-between">
                <span className="text-sm flex items-center gap-2.5"><Mic className="w-4 h-4 text-purple-300" /> Microphone</span>
                <button onClick={() => setMicOn((v) => !v)} className={`px-3.5 py-1 rounded-full text-xs font-bold ${micOn ? "bg-emerald-500 text-black" : "bg-white/15"}`}>
                  {micOn ? "ON" : "OFF"}
                </button>
              </div>
            </div>
            <button onClick={() => setIsLive((v) => !v)} className={`w-full h-12 rounded-full text-sm ${GRADIENT_BTN}`}>
              {isLive ? "End Live Stream" : "Start Live Stream"}
            </button>
          </div>
        )}

        {/* ========================================================= */}
        {/* MESSAGES 3-SCREEN FLOW (image copy 22.png)                */}
        {/* ========================================================= */}
        {screen === "messages" && (
          <MessagesViews chats={chats} setChats={setChats} setScreen={setScreen} />
        )}

        {/* ========================================================= */}
        {/* NOTIFICATIONS (image copy 13.png)                         */}
        {/* ========================================================= */}
        {screen === "notifications" && (
          <div className="p-4 max-w-2xl mx-auto space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-black">Notifications</h2>
              <button
                onClick={() => setNotifications((prev) => prev.map((n) => ({ ...n, unread: false })))}
                className="text-xs text-pink-400 font-bold hover:underline"
              >
                Mark all as read
              </button>
            </div>
            <div className="flex gap-2">
              {(["all", "unread"] as const).map((t) => (
                <button
                  key={t}
                  onClick={() => setNotifTab(t)}
                  className={`px-4 py-1.5 rounded-full text-xs font-semibold ${
                    notifTab === t ? GRADIENT_BTN : GLASS_CARD
                  }`}
                >
                  {t === "all" ? `All (${notifications.length})` : `Unread (${unreadNotifCount})`}
                </button>
              ))}
            </div>
            <div className="space-y-2.5">
              {visibleNotifs.map((n) => (
                <div
                  key={n.id}
                  className={`${GLASS_CARD} p-3.5 rounded-2xl flex justify-between items-start ${
                    n.unread ? "border-pink-500/50" : ""
                  }`}
                >
                  <div>
                    <div className="text-sm font-bold">{n.title}</div>
                    <div className="text-xs text-purple-200/80 mt-0.5">{n.desc}</div>
                  </div>
                  <span className="text-[11px] text-purple-300/60 shrink-0 ml-2">{n.time}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ========================================================= */}
        {/* PROFILE 4-SCREEN FLOW (image copy 23.png)                 */}
        {/* ========================================================= */}
        {(screen === "profile" ||
          screen === "editProfile" ||
          screen === "myProfileHub" ||
          screen === "settings" ||
          screen === "quickActions") && (
          <ProfileViews
            screen={screen}
            setScreen={setScreen}
            posts={posts}
            onSelectReel={(id) => {
              setSelectedReelId(id);
              setScreen("reels");
            }}
          />
        )}

        {(screen === "creatorHub" ||
          screen === "earnings" ||
          screen === "coins" ||
          screen === "shop") && (
          <EcosystemViews screen={screen} setScreen={setScreen} />
        )}

        {(screen === "affiliate" ||
          screen === "aiStudio" ||
          screen === "promotions" ||
          screen === "influencerHub" ||
          screen === "businessHub") && (
          <GrowthHubViews screen={screen} setScreen={setScreen} />
        )}
      </main>

      {/* STORY VIEWER MODAL */}
      {activeStory && (
        <div
          className="fixed inset-0 z-50 bg-black/95 flex flex-col items-center justify-center p-4"
          onClick={() => setActiveStory(null)}
        >
          <div
            className="relative w-full max-w-md h-[82dvh] rounded-3xl overflow-hidden border border-purple-500/40 bg-black"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="absolute top-3 left-3 right-3 z-20 flex items-center justify-between">
              <div className="flex items-center gap-2 bg-black/55 px-3 py-1.5 rounded-full">
                <img src={activeStory.img} alt={activeStory.name} className="w-6 h-6 rounded-full object-cover" />
                <span className="text-xs font-bold text-white">{activeStory.name}</span>
              </div>
              <button
                onClick={() => setActiveStory(null)}
                className="p-2 rounded-full bg-black/60 text-white"
              >
                <span className="text-xs font-bold px-1">✕</span>
              </button>
            </div>
            <img src={activeStory.img} alt={activeStory.name} className="w-full h-full object-cover" />
            {activeStory.caption && (
              <div className="absolute bottom-6 left-4 right-4 p-3 rounded-2xl bg-black/60 backdrop-blur-md text-xs text-white">
                {activeStory.caption}
              </div>
            )}
          </div>
        </div>
      )}

      {/* PERSISTENT 5-TAB GLASSY FOOTER (matches image copy 16, 17, 18, 22, 23) */}
      <footer
        className={`${
          screen === "reels" ? "relative" : "fixed bottom-0 left-0 right-0"
        } z-30 bg-[#100826]/95 backdrop-blur-xl border-t border-purple-500/30 px-2 pt-2 safe-bottom flex items-center justify-around`}
      >
        <button
          onClick={() => setScreen("home")}
          className={`flex flex-col items-center gap-0.5 px-3 py-1 rounded-xl ${
            screen === "home" ? "text-white" : "text-purple-300/70"
          }`}
        >
          <Home className={`w-5 h-5 ${screen === "home" ? "text-purple-400" : ""}`} />
          <span className="text-[10px] font-semibold">Home</span>
        </button>

        <button
          onClick={() => setScreen("explore")}
          className={`flex flex-col items-center gap-0.5 px-3 py-1 rounded-xl ${
            screen === "explore" || screen === "places" ? "text-white" : "text-purple-300/70"
          }`}
        >
          <Search className={`w-5 h-5 ${screen === "explore" || screen === "places" ? "text-purple-400" : ""}`} />
          <span className="text-[10px] font-semibold">Explore</span>
        </button>

        <button
          onClick={() => setScreen("create")}
          className="flex flex-col items-center gap-0.5 -mt-3"
        >
          <div className="w-12 h-11 rounded-2xl bg-gradient-to-tr from-[#EC4899] to-[#A855F7] flex items-center justify-center shadow-lg shadow-pink-500/40 border border-pink-300/40">
            <Plus className="w-6 h-6 text-white" />
          </div>
          <span className="text-[10px] font-semibold text-white">Create</span>
        </button>

        <button
          onClick={() => setScreen("reels")}
          className={`flex flex-col items-center gap-0.5 px-3 py-1 rounded-xl ${
            screen === "reels" ? "text-white" : "text-purple-300/70"
          }`}
        >
          <Film className={`w-5 h-5 ${screen === "reels" ? "text-purple-400" : ""}`} />
          <span className="text-[10px] font-semibold">Reels</span>
        </button>

        <button
          onClick={() => setScreen("shop")}
          className={`flex flex-col items-center gap-0.5 px-3 py-1 rounded-xl ${
            screen === "shop" ? "text-amber-300" : "text-purple-300/70"
          }`}
        >
          <ShoppingCart className={`w-5 h-5 ${screen === "shop" ? "text-amber-300" : ""}`} />
          <span className="text-[10px] font-semibold">Shop Now</span>
        </button>
      </footer>
    </div>
  );
}
