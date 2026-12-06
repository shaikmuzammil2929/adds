"use client";

import React, { useEffect, useState } from "react";
import {
  Search,
  Bell,
  Home,
  Compass,
  Plus,
  MessageCircle,
  User,
  Heart,
  Share2,
  MoreHorizontal,
  Camera,
  Video,
  Film,
  Sparkles,
  MapPin,
  Mic,
  Radio,
  BarChart3,
  ShoppingBag,
  Shield,
  HelpCircle,
  LogOut,
  Settings,
  ChevronRight,
  ArrowLeft,
  CheckCircle2,
  X,
  Send,
  Building2,
  LayoutDashboard,
  Crown,
  Flame,
  Users,
  Mail,
  Lock,
  Eye,
  EyeOff,
  Play,
  Maximize2,
  Bookmark,
  Star,
  UserPlus,
} from "lucide-react";

type ScreenId =
  | "splash"
  | "auth"
  | "home"
  | "explore"
  | "places"
  | "createType"
  | "createDetails"
  | "live"
  | "messages"
  | "notifications"
  | "profile"
  | "quickActions";

const GRADIENT_BTN =
  "bg-gradient-to-r from-[#7C3AED] via-[#A855F7] to-[#EC4899] text-white font-semibold shadow-lg shadow-purple-950/50 hover:opacity-95 transition";

interface PostItem {
  id: string;
  creator: string;
  caption: string;
  hashtags: string;
  sound: string;
  likes: number;
  comments: number;
  shares: number;
  liked?: boolean;
  image: string;
}

interface ChatThread {
  id: string;
  name: string;
  initials: string;
  time: string;
  unread: number;
  messages: { sender: "me" | "them"; text: string; time: string }[];
}

export default function RAddsApp() {
  const [screen, setScreen] = useState<ScreenId>("splash");
  const [authMode, setAuthMode] = useState<"login" | "signup">("login");
  const [showPw, setShowPw] = useState(false);
  const [feedTab, setFeedTab] = useState<"foryou" | "following">("foryou");
  const [exploreQuery, setExploreQuery] = useState("");
  const [placesQuery, setPlacesQuery] = useState("");
  const [notifTab, setNotifTab] = useState<"all" | "unread">("all");
  const [profileTab, setProfileTab] = useState<"Posts" | "Reels" | "Saved" | "Shop">("Posts");

  const [cameraOn, setCameraOn] = useState(true);
  const [micOn, setMicOn] = useState(true);
  const [isLive, setIsLive] = useState(false);
  const [followedCreators, setFollowedCreators] = useState<Record<string, boolean>>({});

  const [posts, setPosts] = useState<PostItem[]>([
    {
      id: "1",
      creator: "@realFestor",
      caption: "Dance mode on! 💃🔥",
      hashtags: "#dance #vibes #trending #adds",
      sound: "Original Sound - R ADDS",
      likes: 364000,
      comments: 12900,
      shares: 8400,
      liked: false,
      image: "https://images.unsplash.com/photo-1524504388940-b1c1722653e1?w=900&q=80",
    },
    {
      id: "2",
      creator: "@realCreator",
      caption: "Sunset cinema behind the scenes 🎬✨",
      hashtags: "#movie #filmmaking #radds",
      sound: "Cinematic Pulse - R ADDS Studio",
      likes: 192000,
      comments: 4200,
      shares: 3100,
      liked: false,
      image: "https://images.unsplash.com/photo-1517841905240-472988babdf9?w=900&q=80",
    },
  ]);

  const [postDraft, setPostDraft] = useState({
    type: "Reel",
    title: "",
    description: "",
    location: "",
    hashtags: "#radds #trending",
  });

  const [chats, setChats] = useState<ChatThread[]>([
    {
      id: "c1",
      name: "Emma Wilson",
      initials: "EW",
      time: "1h",
      unread: 1,
      messages: [{ sender: "them", text: "Thanks for the tips! Loved your reel!", time: "1h ago" }],
    },
    {
      id: "c2",
      name: "Alex Rodriguez",
      initials: "AR",
      time: "3h",
      unread: 0,
      messages: [{ sender: "me", text: "Check out this dance challenge on R ADDS!", time: "3h ago" }],
    },
    {
      id: "c3",
      name: "Lisa Park",
      initials: "LP",
      time: "1d",
      unread: 0,
      messages: [{ sender: "them", text: "Great edit! Let's collaborate soon.", time: "1d ago" }],
    },
  ]);
  const [activeChatId, setActiveChatId] = useState<string | null>(null);
  const [chatInput, setChatInput] = useState("");

  const [notifications, setNotifications] = useState([
    { id: "n1", title: "New Like", desc: "Sarah Johnson and 23 others liked your dance video", time: "2m ago", unread: true },
    { id: "n2", title: "New Comment", desc: "Mike Chen: \"Amazing choreography! Can you teach me?\"", time: "5m ago", unread: true },
    { id: "n3", title: "New Follower", desc: "David Miller started following you", time: "12m ago", unread: true },
    { id: "n4", title: "Trending Alert", desc: "Your reel entered Top 10 Trending Videos", time: "1h ago", unread: false },
  ]);

  // Auto-transition from Splash (image copy.png) to Login/Sign Up (image copy 2.png) after 2.2s
  useEffect(() => {
    if (screen !== "splash") return;
    const t = setTimeout(() => setScreen("auth"), 2200);
    return () => clearTimeout(t);
  }, [screen]);

  const unreadNotifCount = notifications.filter((n) => n.unread).length;
  const unreadMsgCount = chats.reduce((sum, c) => sum + c.unread, 0) || 12;

  const formatCompact = (n: number) =>
    n >= 1000000 ? `${(n / 1000000).toFixed(1)}M` : n >= 1000 ? `${(n / 1000).toFixed(1)}K` : String(n);

  const toggleLike = (id: string) => {
    setPosts((prev) =>
      prev.map((p) => (p.id === id ? { ...p, liked: !p.liked, likes: p.liked ? p.likes - 1 : p.likes + 1 } : p))
    );
  };

  const handleCreatePost = (e: React.FormEvent) => {
    e.preventDefault();
    setPosts((prev) => [
      {
        id: String(Date.now()),
        creator: "@realFestor",
        caption: `${postDraft.title ? postDraft.title + " — " : ""}${postDraft.description || "New creative drop!"}`,
        hashtags: postDraft.hashtags || "#radds",
        sound: `Original ${postDraft.type} - R ADDS`,
        likes: 1,
        comments: 0,
        shares: 0,
        liked: false,
        image: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=900&q=80",
      },
      ...prev,
    ]);
    setPostDraft({ type: "Reel", title: "", description: "", location: "", hashtags: "#radds #trending" });
    setScreen("home");
  };

  const sendChatMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeChatId || !chatInput.trim()) return;
    setChats((prev) =>
      prev.map((c) =>
        c.id === activeChatId
          ? {
              ...c,
              unread: 0,
              time: "Just now",
              messages: [...c.messages, { sender: "me", text: chatInput.trim(), time: "Just now" }],
            }
          : c
      )
    );
    setChatInput("");
  };

  // =========================================================
  // 1. SPLASH SCREEN (matches image copy.png)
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

          <div className="flex gap-3 pt-2">
            <button
              onClick={(e) => {
                e.stopPropagation();
                setScreen("auth");
              }}
              className={`px-6 py-2.5 rounded-full text-sm ${GRADIENT_BTN}`}
            >
              Get Started
            </button>
            <button
              onClick={(e) => {
                e.stopPropagation();
                setScreen("home");
              }}
              className="px-5 py-2.5 rounded-full text-sm bg-white/10 hover:bg-white/15 border border-white/15"
            >
              Skip
            </button>
          </div>
        </div>
      </div>
    );
  }

  // =========================================================
  // 2. LOGIN / SIGN UP SCREEN (matches image copy 2.png)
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

          {/* Glassmorphic Glowing Card */}
          <div className="w-full rounded-3xl bg-[#11092B]/85 backdrop-blur-xl border border-purple-500/40 shadow-[0_0_40px_rgba(118,43,250,0.25)] p-5 sm:p-6 space-y-4">
            {/* Login / Sign Up Pill Tabs */}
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
              onSubmit={(e) => {
                e.preventDefault();
                setScreen("home");
              }}
              className="space-y-3.5"
            >
              <div className="flex items-center gap-3 h-12 px-4 rounded-full bg-white/5 border border-purple-400/25 focus-within:border-pink-400">
                <Mail className="w-4 h-4 text-purple-300 shrink-0" />
                <input
                  type="text"
                  required
                  placeholder="Email Address or Username"
                  className="w-full bg-transparent text-sm sm:text-base text-white placeholder:text-purple-300/60 outline-none"
                />
              </div>

              <div className="flex items-center gap-3 h-12 px-4 rounded-full bg-white/5 border border-purple-400/25 focus-within:border-pink-400">
                <Lock className="w-4 h-4 text-purple-300 shrink-0" />
                <input
                  type={showPw ? "text" : "password"}
                  required
                  placeholder="Password"
                  className="w-full bg-transparent text-sm sm:text-base text-white placeholder:text-purple-300/60 outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowPw((v) => !v)}
                  className="text-purple-300/70 hover:text-white"
                >
                  {showPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>

              {authMode === "login" && (
                <div className="text-right">
                  <button
                    type="button"
                    onClick={() => setScreen("home")}
                    className="text-xs text-purple-300 hover:text-pink-400 underline"
                  >
                    Forgot Password?
                  </button>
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
              onClick={() => setScreen("home")}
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
  // 3–12. MAIN APP SHELL (Desktop Sidebar + Mobile Bottom Dock)
  // =========================================================
  const trendingNowList = [
    { rank: 1, title: "Dance Vibes", views: "24.5M views", img: "https://images.unsplash.com/photo-1518611012118-696072aa579a?w=200" },
    { rank: 2, title: "Nature Beauty", views: "18.7M views", img: "https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=200" },
    { rank: 3, title: "Funny Moments", views: "15.2M views", img: "https://images.unsplash.com/photo-1517849845537-4d257902454a?w=200" },
    { rank: 4, title: "Travel Diaries", views: "12.2M views", img: "https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?w=200" },
    { rank: 5, title: "Life Hacks", views: "10.1M views", img: "https://images.unsplash.com/photo-1507413245164-6160d8298b31?w=200" },
  ];

  const suggestedCreators = [
    { name: "Disha Sharma", followers: "2.8M Followers", img: "https://images.unsplash.com/photo-1524504388940-b1c1722653e1?w=200" },
    { name: "Rohan Verma", followers: "3.1M Followers", img: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=200" },
    { name: "Priya Kapoor", followers: "2.5M Followers", img: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=200" },
  ];

  const trendingPlacesList = [
    {
      name: "Taj Mahal",
      location: "Agra, India",
      rating: "4.8",
      views: "245K views",
      img: "https://images.unsplash.com/photo-1564507592333-c60657eea523?w=500",
    },
    {
      name: "Eiffel Tower",
      location: "Paris, France",
      rating: "4.7",
      views: "189K views",
      img: "https://images.unsplash.com/photo-1511739001486-6bfe10ce785f?w=500",
    },
    {
      name: "Colosseum",
      location: "Rome, Italy",
      rating: "4.7",
      views: "162K views",
      img: "https://images.unsplash.com/photo-1552832230-c0197dd311b5?w=500",
    },
    {
      name: "Great Wall of China",
      location: "Beijing, China",
      rating: "4.8",
      views: "210K views",
      img: "https://images.unsplash.com/photo-1508804185872-d7badad00f7d?w=500",
    },
  ].filter(
    (p) =>
      !placesQuery.trim() ||
      p.name.toLowerCase().includes(placesQuery.toLowerCase()) ||
      p.location.toLowerCase().includes(placesQuery.toLowerCase())
  );

  const activeChat = chats.find((c) => c.id === activeChatId) || null;
  const visibleNotifs = notifTab === "unread" ? notifications.filter((n) => n.unread) : notifications;

  return (
    <div className="min-h-[100dvh] w-full bg-[#090518] text-white flex overflow-x-hidden">
      {/* DESKTOP LEFT SIDEBAR (matches image copy 3, 4, 5) */}
      <aside className="hidden md:flex w-60 shrink-0 flex-col justify-between bg-[#0E0824]/95 border-r border-purple-500/20 p-4">
        <div className="space-y-6">
          <button onClick={() => setScreen("home")} className="flex items-center gap-2.5 px-2">
            <img
              src="./logo.png"
              alt="R ADDS"
              width={36}
              height={36}
              style={{ width: 36, height: 36, objectFit: "cover" }}
              className="rounded-xl"
            />
            <span className="text-xl font-black tracking-wide">R ADDS</span>
          </button>

          <nav className="space-y-1">
            {[
              { id: "home" as ScreenId, label: "Home", icon: Home },
              { id: "explore" as ScreenId, label: "Explore", icon: Compass },
              { id: "places" as ScreenId, label: "Trending Places", icon: MapPin },
              { id: "messages" as ScreenId, label: "Messages", icon: MessageCircle, badge: unreadMsgCount },
              { id: "notifications" as ScreenId, label: "Notifications", icon: Bell, badge: unreadNotifCount },
              { id: "createType" as ScreenId, label: "Create", icon: Plus },
              { id: "profile" as ScreenId, label: "Profile", icon: User },
              { id: "quickActions" as ScreenId, label: "More", icon: MoreHorizontal },
            ].map(({ id, label, icon: Icon, badge }) => {
              const active = screen === id;
              return (
                <button
                  key={id}
                  onClick={() => setScreen(id)}
                  className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-medium transition ${
                    active
                      ? "bg-gradient-to-r from-[#5B21B6] to-[#7C3AED] text-white shadow-lg shadow-purple-950/50"
                      : "text-purple-200/80 hover:bg-white/5"
                  }`}
                >
                  <span className="flex items-center gap-3">
                    <Icon className="w-4 h-4" />
                    {label}
                  </span>
                  {badge !== undefined && badge > 0 && (
                    <span className="px-1.5 py-0.5 text-[10px] font-bold rounded-full bg-pink-500 text-white">
                      {badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Go Premium Upgrade Card (matches image copy 3, 4, 5) */}
        <div className="rounded-2xl bg-gradient-to-b from-[#24124D] to-[#140A30] border border-purple-500/35 p-4 text-center space-y-2">
          <div className="w-9 h-9 mx-auto rounded-full bg-amber-400/20 flex items-center justify-center">
            <Crown className="w-5 h-5 text-amber-400" />
          </div>
          <div className="text-sm font-bold">Go Premium</div>
          <p className="text-[11px] text-purple-200/75">Unlock more features</p>
          <button
            onClick={() => setScreen("quickActions")}
            className="w-full py-2 rounded-full text-xs font-bold bg-gradient-to-r from-[#A855F7] to-[#EC4899] text-white shadow"
          >
            Upgrade
          </button>
        </div>
      </aside>

      {/* MAIN CONTENT AREA */}
      <div className="flex-1 flex flex-col min-w-0 min-h-[100dvh] relative">
        {/* TOP BAR FOR EXPLORE / PLACES / OTHER SCREENS */}
        {screen !== "home" && (
          <header className="h-14 px-4 flex items-center justify-between gap-3 border-b border-purple-500/20 bg-[#0E0824]/90 backdrop-blur-md shrink-0">
            <div className="flex items-center gap-2 md:hidden">
              <img
                src="./logo.png"
                alt="R ADDS"
                width={28}
                height={28}
                style={{ width: 28, height: 28, objectFit: "cover" }}
                className="rounded-lg"
              />
              <span className="font-black text-sm">R ADDS</span>
            </div>

            <div className="hidden md:flex items-center gap-2 flex-1 max-w-md bg-white/5 border border-purple-400/25 rounded-full px-4 h-9">
              <Search className="w-4 h-4 text-purple-300" />
              <input
                type="text"
                value={screen === "places" ? placesQuery : exploreQuery}
                onChange={(e) =>
                  screen === "places" ? setPlacesQuery(e.target.value) : setExploreQuery(e.target.value)
                }
                placeholder={
                  screen === "places"
                    ? "Search places, cities or destinations..."
                    : "Search videos, creators, and more..."
                }
                className="bg-transparent text-xs w-full outline-none"
              />
            </div>

            <div className="flex items-center gap-3">
              <button
                onClick={() => setScreen("notifications")}
                className="relative p-2 rounded-full bg-white/5 hover:bg-white/10"
                aria-label="Notifications"
              >
                <Bell className="w-4 h-4 text-purple-200" />
                {unreadNotifCount > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 w-4 h-4 rounded-full bg-pink-500 text-[10px] font-bold flex items-center justify-center">
                    {unreadNotifCount}
                  </span>
                )}
              </button>
              <button
                onClick={() => setScreen("profile")}
                className="w-8 h-8 rounded-full bg-gradient-to-tr from-pink-500 to-violet-600 flex items-center justify-center text-xs font-bold"
              >
                RF
              </button>
            </div>
          </header>
        )}

        {/* VIEWPORT BODY */}
        <main className="flex-1 overflow-y-auto overflow-x-hidden pb-24 md:pb-6">
          {/* ========================================================= */}
          {/* 3. HOME FEED (matches image copy 3.png)                   */}
          {/* ========================================================= */}
          {screen === "home" && (
            <div className="relative w-full min-h-[calc(100dvh-70px)] md:min-h-[100dvh] flex flex-col items-center justify-center bg-[#090518] p-0 md:p-4">
              {/* Top Overlay Header on Home */}
              <div className="absolute top-3 left-4 right-4 z-20 flex items-center justify-between">
                <div className="flex items-center gap-2 md:hidden">
                  <img
                    src="./logo.png"
                    alt="R ADDS"
                    width={28}
                    height={28}
                    style={{ width: 28, height: 28, objectFit: "cover" }}
                    className="rounded-lg"
                  />
                  <span className="font-black text-sm">R ADDS</span>
                </div>
                <div className="hidden md:block" />

                {/* For You / Following Pill */}
                <div className="flex items-center p-1 rounded-full bg-black/50 backdrop-blur-md border border-white/15">
                  <button
                    onClick={() => setFeedTab("foryou")}
                    className={`px-4 py-1.5 rounded-full text-xs font-semibold flex items-center gap-1.5 transition ${
                      feedTab === "foryou"
                        ? "bg-gradient-to-r from-[#7C3AED] to-[#A855F7] text-white"
                        : "text-purple-200"
                    }`}
                  >
                    <Flame className="w-3.5 h-3.5" /> For You
                  </button>
                  <button
                    onClick={() => setFeedTab("following")}
                    className={`px-4 py-1.5 rounded-full text-xs font-semibold flex items-center gap-1.5 transition ${
                      feedTab === "following"
                        ? "bg-gradient-to-r from-[#7C3AED] to-[#A855F7] text-white"
                        : "text-purple-200"
                    }`}
                  >
                    <Users className="w-3.5 h-3.5" /> Following
                  </button>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setScreen("explore")}
                    className="p-2 rounded-full bg-black/45 hover:bg-black/65"
                  >
                    <Search className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => setScreen("notifications")}
                    className="relative p-2 rounded-full bg-black/45 hover:bg-black/65"
                  >
                    <Bell className="w-4 h-4" />
                    {unreadNotifCount > 0 && (
                      <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-pink-500" />
                    )}
                  </button>
                </div>
              </div>

              {/* Reel Stage */}
              <div className="w-full max-w-md md:max-w-lg h-[calc(100dvh-72px)] md:h-[82vh] md:rounded-3xl overflow-hidden relative border-0 md:border md:border-purple-500/30 shadow-2xl">
                <img
                  src={posts[0].image}
                  alt={posts[0].caption}
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-transparent to-black/35" />

                {/* Right-side Action Rail */}
                <div className="absolute right-3 bottom-24 z-10 flex flex-col items-center gap-4">
                  <button onClick={() => setScreen("profile")} className="relative">
                    <img
                      src={posts[0].image}
                      alt="Creator"
                      className="w-11 h-11 rounded-full object-cover border-2 border-white"
                    />
                    <span className="absolute -bottom-1.5 left-1/2 -translate-x-1/2 w-5 h-5 rounded-full bg-pink-500 flex items-center justify-center text-xs font-bold">
                      +
                    </span>
                  </button>

                  <button onClick={() => toggleLike(posts[0].id)} className="flex flex-col items-center gap-1">
                    <Heart
                      className={`w-7 h-7 ${
                        posts[0].liked ? "fill-pink-500 text-pink-500" : "text-white"
                      }`}
                    />
                    <span className="text-xs font-bold">{formatCompact(posts[0].likes)}</span>
                  </button>

                  <button onClick={() => setScreen("messages")} className="flex flex-col items-center gap-1">
                    <MessageCircle className="w-7 h-7 text-white" />
                    <span className="text-xs font-bold">{formatCompact(posts[0].comments)}</span>
                  </button>

                  <button
                    onClick={() =>
                      setPosts((prev) =>
                        prev.map((p, i) => (i === 0 ? { ...p, shares: p.shares + 1 } : p))
                      )
                    }
                    className="flex flex-col items-center gap-1"
                  >
                    <Share2 className="w-7 h-7 text-white" />
                    <span className="text-xs font-bold">{formatCompact(posts[0].shares)}</span>
                  </button>

                  <button onClick={() => setScreen("quickActions")}>
                    <MoreHorizontal className="w-6 h-6 text-white" />
                  </button>
                </div>

                {/* Bottom Creator Overlay + Progress Bar */}
                <div className="absolute left-4 right-16 bottom-4 z-10 space-y-2">
                  <button onClick={() => setScreen("profile")} className="flex items-center gap-2">
                    <img
                      src={posts[0].image}
                      alt="Creator"
                      className="w-8 h-8 rounded-full object-cover border border-pink-400"
                    />
                    <span className="font-bold text-sm">{posts[0].creator}</span>
                    <CheckCircle2 className="w-4 h-4 text-sky-400 fill-sky-400/20" />
                  </button>
                  <p className="text-sm text-white">{posts[0].caption}</p>
                  <p className="text-xs text-purple-200">{posts[0].hashtags}</p>
                  <p className="text-xs text-pink-300 flex items-center gap-1.5">
                    <span>♪</span> {posts[0].sound}
                  </p>
                  <div className="flex items-center gap-2 pt-1">
                    <Play className="w-3.5 h-3.5 fill-white" />
                    <div className="flex-1 h-1 rounded-full bg-white/25 overflow-hidden">
                      <div className="w-1/2 h-full bg-gradient-to-r from-pink-500 to-purple-500" />
                    </div>
                    <span className="text-[10px] text-purple-200">00:15 / 00:30</span>
                    <Maximize2 className="w-3.5 h-3.5 text-purple-200" />
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ========================================================= */}
          {/* 4. EXPLORE / DISCOVER DASHBOARD (matches image copy 4.png) */}
          {/* ========================================================= */}
          {screen === "explore" && (
            <div className="p-4 lg:p-6 grid grid-cols-1 xl:grid-cols-3 gap-5">
              {/* Left 2 Columns */}
              <div className="xl:col-span-2 space-y-5">
                {/* Mobile Search */}
                <div className="flex md:hidden items-center gap-2 bg-white/5 border border-purple-400/25 rounded-full px-4 h-10">
                  <Search className="w-4 h-4 text-purple-300" />
                  <input
                    type="text"
                    value={exploreQuery}
                    onChange={(e) => setExploreQuery(e.target.value)}
                    placeholder="Search videos, creators, and more..."
                    className="bg-transparent text-xs w-full outline-none"
                  />
                </div>

                {/* Hero Banner */}
                <div className="rounded-3xl bg-gradient-to-r from-[#1A0D4A] via-[#2B125E] to-[#3D126B] border border-purple-500/35 p-5 flex items-center justify-between gap-4 relative overflow-hidden">
                  <div className="flex items-center gap-4 z-10">
                    <img
                      src="./logo.png"
                      alt="R ADDS"
                      width={64}
                      height={64}
                      style={{ width: 64, height: 64, objectFit: "cover" }}
                      className="rounded-2xl shadow-lg"
                    />
                    <div>
                      <h2 className="text-2xl font-black tracking-tight">R ADDS</h2>
                      <p className="text-xs sm:text-sm text-purple-200/90">
                        Create, Share, Go Live &amp; Grow
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={() => setScreen("home")}
                    className="w-12 h-12 rounded-full bg-sky-500/80 hover:bg-sky-400 flex items-center justify-center shadow-lg z-10 shrink-0"
                  >
                    <Play className="w-5 h-5 fill-white ml-0.5" />
                  </button>
                </div>

                {/* 4 Metric Cards */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {[
                    { val: "2.4B+", label: "Total Views", delta: "▲ 12%", color: "from-blue-600/40 to-indigo-900/60 border-blue-500/40" },
                    { val: "36M+", label: "Active Users", delta: "▲ 8%", color: "from-purple-600/40 to-indigo-950/60 border-purple-500/40" },
                    { val: "1.2B+", label: "Likes", delta: "▲ 15%", color: "from-pink-600/40 to-purple-950/60 border-pink-500/40" },
                    { val: "1.8M+", label: "Creators", delta: "▲ 10%", color: "from-emerald-600/40 to-teal-950/60 border-emerald-500/40" },
                  ].map((stat) => (
                    <div
                      key={stat.label}
                      className={`rounded-2xl bg-gradient-to-br ${stat.color} border p-3.5`}
                    >
                      <div className="text-lg sm:text-xl font-black">{stat.val}</div>
                      <div className="flex items-center justify-between text-[11px] text-purple-200 mt-1">
                        <span>{stat.label}</span>
                        <span className="text-emerald-400 font-bold">{stat.delta}</span>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Stories Row */}
                <div className="rounded-2xl bg-[#130B2E] border border-purple-500/20 p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="font-bold text-sm">Stories</h3>
                    <button onClick={() => setScreen("home")} className="text-xs text-purple-300 hover:text-white">
                      See all →
                    </button>
                  </div>
                  <div className="flex items-center gap-3 overflow-x-auto pb-1">
                    <button
                      onClick={() => setScreen("createType")}
                      className="flex flex-col items-center gap-1 shrink-0"
                    >
                      <div className="w-14 h-14 rounded-full bg-gradient-to-tr from-[#6366F1] to-[#A855F7] flex items-center justify-center">
                        <Plus className="w-6 h-6" />
                      </div>
                      <span className="text-[11px] text-purple-200">Create</span>
                    </button>
                    {suggestedCreators.concat(suggestedCreators).map((c, idx) => (
                      <button
                        key={idx}
                        onClick={() => setScreen("home")}
                        className="p-0.5 rounded-full bg-gradient-to-tr from-pink-500 to-purple-500 shrink-0"
                      >
                        <img src={c.img} alt={c.name} className="w-13 h-13 w-14 h-14 rounded-full object-cover border-2 border-[#130B2E]" />
                      </button>
                    ))}
                  </div>
                </div>

                {/* Featured Feed Card */}
                <div className="rounded-2xl bg-[#130B2E] border border-purple-500/20 p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <img
                        src={posts[0].image}
                        alt="Creator"
                        className="w-10 h-10 rounded-full object-cover"
                      />
                      <div>
                        <div className="text-sm font-bold flex items-center gap-1">
                          @realCreator <CheckCircle2 className="w-3.5 h-3.5 text-sky-400" />
                        </div>
                        <div className="text-[11px] text-purple-300/70">2h ago • Public</div>
                      </div>
                    </div>
                    <MoreHorizontal className="w-4 h-4 text-purple-300" />
                  </div>
                  <p className="text-xs sm:text-sm">Dance mode on! 💃🔥 <span className="text-purple-300">#dance #vibes #trending #adds</span></p>
                  <div
                    onClick={() => setScreen("home")}
                    className="relative h-56 rounded-2xl overflow-hidden cursor-pointer"
                  >
                    <img src={posts[0].image} alt="Featured" className="w-full h-full object-cover" />
                    <span className="absolute top-3 right-3 px-2 py-0.5 rounded bg-black/70 text-[11px] font-bold">0:15</span>
                    <div className="absolute inset-0 flex items-center justify-center bg-black/25">
                      <div className="w-12 h-12 rounded-full bg-white/90 text-slate-900 flex items-center justify-center">
                        <Play className="w-5 h-5 fill-slate-900 ml-0.5" />
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Right Column: Trending Now + Suggested Creators */}
              <div className="space-y-5">
                <div className="rounded-2xl bg-[#130B2E] border border-purple-500/20 p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="font-bold text-sm flex items-center gap-1.5">
                      <Flame className="w-4 h-4 text-pink-500" /> Trending Now
                    </h3>
                    <button onClick={() => setScreen("places")} className="text-xs text-purple-300">
                      See all →
                    </button>
                  </div>
                  <div className="space-y-2.5">
                    {trendingNowList.map((item) => (
                      <button
                        key={item.rank}
                        onClick={() => setScreen("home")}
                        className="w-full flex items-center gap-3 p-1.5 rounded-xl hover:bg-white/5 text-left"
                      >
                        <span className="w-4 text-xs font-bold text-purple-300">{item.rank}</span>
                        <img src={item.img} alt={item.title} className="w-11 h-11 rounded-xl object-cover" />
                        <div className="flex-1 min-w-0">
                          <div className="text-xs font-bold truncate">{item.title}</div>
                          <div className="text-[11px] text-purple-300/70">{item.views}</div>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="rounded-2xl bg-[#130B2E] border border-purple-500/20 p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="font-bold text-sm">Suggested Creators</h3>
                    <button onClick={() => setScreen("home")} className="text-xs text-purple-300">
                      See all →
                    </button>
                  </div>
                  <div className="space-y-3">
                    {suggestedCreators.map((c) => {
                      const isFollowing = Boolean(followedCreators[c.name]);
                      return (
                        <div key={c.name} className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2.5 min-w-0">
                            <img src={c.img} alt={c.name} className="w-9 h-9 rounded-full object-cover" />
                            <div className="min-w-0">
                              <div className="text-xs font-bold truncate flex items-center gap-1">
                                {c.name} <CheckCircle2 className="w-3 h-3 text-sky-400 shrink-0" />
                              </div>
                              <div className="text-[10px] text-purple-300/70">{c.followers}</div>
                            </div>
                          </div>
                          <button
                            onClick={() =>
                              setFollowedCreators((prev) => ({ ...prev, [c.name]: !prev[c.name] }))
                            }
                            className={`px-3 py-1 rounded-full text-[11px] font-bold ${
                              isFollowing ? "bg-white/10 text-purple-200" : "bg-[#7C3AED] text-white"
                            }`}
                          >
                            {isFollowing ? "Following" : "Follow"}
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ========================================================= */}
          {/* 5. TRENDING PLACES (matches image copy 5.png)             */}
          {/* ========================================================= */}
          {screen === "places" && (
            <div className="p-4 lg:p-6 max-w-4xl mx-auto space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-2xl bg-pink-500/20 border border-pink-500/40 flex items-center justify-center shrink-0">
                  <MapPin className="w-6 h-6 text-pink-400" />
                </div>
                <div>
                  <h2 className="text-2xl sm:text-3xl font-black">
                    Trending <span className="bg-gradient-to-r from-pink-400 to-purple-400 bg-clip-text text-transparent">Places</span>
                  </h2>
                  <p className="text-xs sm:text-sm text-purple-200/80">
                    Discover the most popular places around the world
                  </p>
                </div>
              </div>

              <div className="space-y-3">
                {trendingPlacesList.map((place) => (
                  <button
                    key={place.name}
                    onClick={() => setScreen("home")}
                    className="w-full rounded-2xl bg-[#140B33] hover:bg-[#1C1044] border border-purple-500/25 p-3 flex items-center justify-between gap-4 text-left transition"
                  >
                    <div className="flex items-center gap-4 min-w-0">
                      <img
                        src={place.img}
                        alt={place.name}
                        className="w-24 sm:w-36 h-20 sm:h-24 rounded-xl object-cover shrink-0"
                      />
                      <div className="min-w-0 space-y-1">
                        <div className="text-base sm:text-lg font-extrabold truncate">{place.name}</div>
                        <div className="text-xs text-purple-200 flex items-center gap-1">
                          <MapPin className="w-3.5 h-3.5 text-pink-400" /> {place.location}
                        </div>
                        <div className="text-xs text-purple-300/80 flex items-center gap-1">
                          <Star className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />{" "}
                          <span className="font-bold text-white">{place.rating}</span> ({place.views})
                        </div>
                      </div>
                    </div>
                    <div className="w-9 h-9 rounded-full bg-[#6D28D9] flex items-center justify-center shrink-0">
                      <ChevronRight className="w-4 h-4 text-white" />
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* ========================================================= */}
          {/* 6. CREATE (POST TYPE)                                     */}
          {/* ========================================================= */}
          {screen === "createType" && (
            <div className="p-4 lg:p-6 max-w-xl mx-auto space-y-5">
              <div>
                <h2 className="text-xl font-extrabold">Create New Post</h2>
                <p className="text-xs text-purple-300/80">Share your creativity with the world</p>
              </div>
              <div className="grid grid-cols-2 gap-3.5">
                {[
                  { label: "Photo", icon: Camera },
                  { label: "Video", icon: Video },
                  { label: "Reel", icon: Film },
                  { label: "Story", icon: Sparkles },
                ].map(({ label, icon: Icon }) => (
                  <button
                    key={label}
                    onClick={() => {
                      setPostDraft((d) => ({ ...d, type: label }));
                      setScreen("createDetails");
                    }}
                    className="h-32 rounded-2xl bg-[#140B33] hover:bg-[#1C1044] border border-purple-500/30 flex flex-col items-center justify-center gap-2.5"
                  >
                    <div className="p-3.5 rounded-full bg-gradient-to-tr from-pink-500/30 to-violet-500/30">
                      <Icon className="w-6 h-6 text-pink-300" />
                    </div>
                    <span className="text-sm font-bold">{label}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* ========================================================= */}
          {/* 7. CREATE (POST DETAILS)                                  */}
          {/* ========================================================= */}
          {screen === "createDetails" && (
            <form onSubmit={handleCreatePost} className="p-4 lg:p-6 max-w-xl mx-auto space-y-3.5">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setScreen("createType")}
                  className="p-2 rounded-xl bg-white/10"
                >
                  <ArrowLeft className="w-4 h-4" />
                </button>
                <h2 className="text-base font-extrabold">Create {postDraft.type}</h2>
              </div>

              <div className="h-40 rounded-2xl bg-[#140B33] border border-dashed border-purple-400/40 flex items-center justify-center relative">
                <span className="text-xs text-purple-200">{postDraft.type} Preview Ready (0:30)</span>
                <button
                  type="button"
                  onClick={() => setScreen("createType")}
                  className="absolute top-2.5 right-2.5 p-1.5 rounded-full bg-black/60"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>

              <input
                type="text"
                placeholder="Give your post a catchy title..."
                value={postDraft.title}
                onChange={(e) => setPostDraft({ ...postDraft, title: e.target.value })}
                className="w-full h-12 px-4 rounded-xl bg-white/5 border border-purple-500/25 text-sm outline-none"
              />
              <textarea
                rows={3}
                placeholder="Tell your story..."
                value={postDraft.description}
                onChange={(e) => setPostDraft({ ...postDraft, description: e.target.value })}
                className="w-full p-4 rounded-xl bg-white/5 border border-purple-500/25 text-sm outline-none"
              />
              <input
                type="text"
                placeholder="Add location..."
                value={postDraft.location}
                onChange={(e) => setPostDraft({ ...postDraft, location: e.target.value })}
                className="w-full h-12 px-4 rounded-xl bg-white/5 border border-purple-500/25 text-sm outline-none"
              />
              <input
                type="text"
                placeholder="Add hashtag (#)"
                value={postDraft.hashtags}
                onChange={(e) => setPostDraft({ ...postDraft, hashtags: e.target.value })}
                className="w-full h-12 px-4 rounded-xl bg-white/5 border border-purple-500/25 text-sm outline-none"
              />
              <button type="submit" className={`w-full h-12 rounded-xl text-sm ${GRADIENT_BTN}`}>
                Post Now
              </button>
            </form>
          )}

          {/* ========================================================= */}
          {/* 8. LIVE STREAM (GO LIVE)                                  */}
          {/* ========================================================= */}
          {screen === "live" && (
            <div className="p-4 lg:p-6 max-w-md mx-auto space-y-4">
              <div className="flex items-center gap-2">
                <button onClick={() => setScreen("home")} className="p-2 rounded-xl bg-white/10">
                  <ArrowLeft className="w-4 h-4" />
                </button>
                <h2 className="text-base font-extrabold">Go Live</h2>
              </div>

              <div className="p-8 rounded-3xl bg-[#140B33] border border-purple-500/30 text-center space-y-3">
                <div className="w-16 h-16 mx-auto rounded-2xl bg-pink-500/20 flex items-center justify-center">
                  <Radio className="w-8 h-8 text-pink-400" />
                </div>
                <h3 className="text-xl font-extrabold">{isLive ? "You Are Live!" : "Go Live!"}</h3>
                <p className="text-xs text-purple-200/80">
                  Share your creativity with the world in real-time
                </p>
              </div>

              <div className="space-y-2.5">
                <div className="flex items-center justify-between p-4 rounded-2xl bg-[#140B33] border border-purple-500/20">
                  <span className="text-sm flex items-center gap-2.5">
                    <Camera className="w-4 h-4 text-purple-300" /> Camera
                  </span>
                  <button
                    onClick={() => setCameraOn((v) => !v)}
                    className={`px-3.5 py-1 rounded-full text-xs font-bold ${
                      cameraOn ? "bg-emerald-500 text-black" : "bg-white/15"
                    }`}
                  >
                    {cameraOn ? "ON" : "OFF"}
                  </button>
                </div>
                <div className="flex items-center justify-between p-4 rounded-2xl bg-[#140B33] border border-purple-500/20">
                  <span className="text-sm flex items-center gap-2.5">
                    <Mic className="w-4 h-4 text-purple-300" /> Microphone
                  </span>
                  <button
                    onClick={() => setMicOn((v) => !v)}
                    className={`px-3.5 py-1 rounded-full text-xs font-bold ${
                      micOn ? "bg-emerald-500 text-black" : "bg-white/15"
                    }`}
                  >
                    {micOn ? "ON" : "OFF"}
                  </button>
                </div>
              </div>

              <button onClick={() => setIsLive((v) => !v)} className={`w-full h-12 rounded-xl text-sm ${GRADIENT_BTN}`}>
                {isLive ? "End Live Stream" : "Start Live Stream"}
              </button>
            </div>
          )}

          {/* ========================================================= */}
          {/* 9. MESSAGES + INTERACTIVE CHAT                            */}
          {/* ========================================================= */}
          {screen === "messages" && !activeChat && (
            <div className="p-4 lg:p-6 max-w-2xl mx-auto space-y-4">
              <h2 className="text-lg font-extrabold">Messages</h2>
              <div className="space-y-2.5">
                {chats.map((chat) => (
                  <button
                    key={chat.id}
                    onClick={() => {
                      setActiveChatId(chat.id);
                      setChats((prev) => prev.map((c) => (c.id === chat.id ? { ...c, unread: 0 } : c)));
                    }}
                    className="w-full p-3.5 rounded-2xl bg-[#140B33] hover:bg-[#1C1044] border border-purple-500/20 flex items-center justify-between text-left"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-pink-500 to-violet-600 flex items-center justify-center text-xs font-bold">
                        {chat.initials}
                      </div>
                      <div>
                        <div className="text-sm font-bold">{chat.name}</div>
                        <div className="text-xs text-purple-300/80">
                          {chat.messages[chat.messages.length - 1]?.text}
                        </div>
                      </div>
                    </div>
                    <div className="text-right space-y-1">
                      <div className="text-[11px] text-purple-300/60">{chat.time}</div>
                      {chat.unread > 0 && (
                        <span className="inline-block px-2 py-0.5 rounded-full bg-pink-500 text-[10px] font-bold">
                          {chat.unread}
                        </span>
                      )}
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {screen === "messages" && activeChat && (
            <div className="p-4 lg:p-6 max-w-2xl mx-auto h-[calc(100dvh-160px)] flex flex-col justify-between space-y-3">
              <div className="flex items-center gap-2 pb-2 border-b border-white/10">
                <button onClick={() => setActiveChatId(null)} className="p-2 rounded-xl bg-white/10">
                  <ArrowLeft className="w-4 h-4" />
                </button>
                <div className="text-sm font-bold">{activeChat.name}</div>
              </div>
              <div className="flex-1 space-y-2 overflow-y-auto py-2">
                {activeChat.messages.map((m, i) => (
                  <div
                    key={i}
                    className={`max-w-[80%] px-3.5 py-2.5 rounded-2xl text-xs sm:text-sm ${
                      m.sender === "me"
                        ? "ml-auto bg-gradient-to-r from-pink-500 to-purple-600 text-white"
                        : "bg-[#140B33] text-purple-100"
                    }`}
                  >
                    {m.text}
                  </div>
                ))}
              </div>
              <form onSubmit={sendChatMessage} className="flex gap-2">
                <input
                  type="text"
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  placeholder="Type a message..."
                  className="flex-1 h-11 px-4 rounded-full bg-white/5 border border-purple-500/25 text-sm outline-none"
                />
                <button type="submit" className={`w-11 h-11 rounded-full flex items-center justify-center ${GRADIENT_BTN}`}>
                  <Send className="w-4 h-4" />
                </button>
              </form>
            </div>
          )}

          {/* ========================================================= */}
          {/* 10. NOTIFICATIONS                                         */}
          {/* ========================================================= */}
          {screen === "notifications" && (
            <div className="p-4 lg:p-6 max-w-2xl mx-auto space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-extrabold">Notifications</h2>
                <button
                  onClick={() => setNotifications((prev) => prev.map((n) => ({ ...n, unread: false })))}
                  className="text-xs text-pink-400 font-semibold hover:underline"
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
                      notifTab === t ? GRADIENT_BTN : "bg-white/10"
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
                    className={`p-3.5 rounded-2xl bg-[#140B33] border flex justify-between items-start ${
                      n.unread ? "border-pink-500/40" : "border-purple-500/20"
                    }`}
                  >
                    <div>
                      <div className="text-sm font-bold">{n.title}</div>
                      <div className="text-xs text-purple-300/80 mt-0.5">{n.desc}</div>
                    </div>
                    <span className="text-[11px] text-purple-300/60 shrink-0 ml-2">{n.time}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ========================================================= */}
          {/* 11. PROFILE                                               */}
          {/* ========================================================= */}
          {screen === "profile" && (
            <div className="p-4 lg:p-6 max-w-2xl mx-auto space-y-4">
              <div className="flex items-center justify-between gap-4">
                <img
                  src={posts[0].image}
                  alt="Profile"
                  className="w-16 h-16 rounded-full object-cover border-2 border-pink-500"
                />
                <div className="grid grid-cols-3 gap-5 text-center flex-1">
                  <div>
                    <div className="text-base font-extrabold">{posts.length + 254}</div>
                    <div className="text-[11px] text-purple-300">Posts</div>
                  </div>
                  <div>
                    <div className="text-base font-extrabold">18.4K</div>
                    <div className="text-[11px] text-purple-300">Followers</div>
                  </div>
                  <div>
                    <div className="text-base font-extrabold">210</div>
                    <div className="text-[11px] text-purple-300">Following</div>
                  </div>
                </div>
              </div>

              <div>
                <div className="text-base font-bold flex items-center gap-1.5">
                  @realFestor <CheckCircle2 className="w-4 h-4 text-sky-400" />
                </div>
                <p className="text-xs text-purple-200/80 mt-1">
                  Content Creator | Dancer | Traveler • Create • Share • Go Live
                </p>
              </div>

              <div className="flex gap-2">
                <button
                  onClick={() => setScreen("quickActions")}
                  className={`flex-1 h-10 rounded-xl text-xs ${GRADIENT_BTN}`}
                >
                  Quick Actions &amp; Portals
                </button>
                <button
                  onClick={() => setScreen("quickActions")}
                  className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center"
                >
                  <Settings className="w-4 h-4" />
                </button>
              </div>

              <div className="grid grid-cols-4 text-center border-b border-white/10 text-xs">
                {(["Posts", "Reels", "Saved", "Shop"] as const).map((tab) => (
                  <button
                    key={tab}
                    onClick={() => setProfileTab(tab)}
                    className={`pb-2 border-b-2 ${
                      profileTab === tab ? "border-pink-500 text-white font-bold" : "border-transparent text-purple-300/70"
                    }`}
                  >
                    {tab}
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-3 gap-2">
                {posts.map((p) => (
                  <button
                    key={p.id}
                    onClick={() => setScreen("home")}
                    className="aspect-square rounded-xl overflow-hidden bg-[#140B33] border border-purple-500/20"
                  >
                    <img src={p.image} alt={p.caption} className="w-full h-full object-cover" />
                  </button>
                ))}
                <button
                  onClick={() => setScreen("createType")}
                  className="aspect-square rounded-xl bg-white/5 border border-dashed border-pink-400/50 flex flex-col items-center justify-center gap-1 text-xs text-pink-300"
                >
                  <Plus className="w-5 h-5" />
                  <span>Add Post</span>
                </button>
              </div>
            </div>
          )}

          {/* ========================================================= */}
          {/* 12. QUICK ACTIONS + BUSINESS PORTAL & ADMIN PANEL LINKS   */}
          {/* ========================================================= */}
          {screen === "quickActions" && (
            <div className="p-4 lg:p-6 max-w-xl mx-auto space-y-2.5">
              <div className="flex items-center justify-between pb-1">
                <h2 className="text-lg font-extrabold">Quick Actions</h2>
                <button onClick={() => setScreen("profile")} className="text-xs text-pink-400 font-semibold">
                  Back to Profile
                </button>
              </div>

              {[
                { label: "Go Live", icon: Video, target: "live" as ScreenId },
                { label: "Analytics & Global Activity", icon: BarChart3, target: "explore" as ScreenId },
                { label: "Trending Places", icon: MapPin, target: "places" as ScreenId },
                { label: "My Shop", icon: ShoppingBag, target: "profile" as ScreenId },
                { label: "Privacy Settings", icon: Shield, target: "profile" as ScreenId },
                { label: "Help & Support", icon: HelpCircle, target: "messages" as ScreenId },
              ].map(({ label, icon: Icon, target }) => (
                <button
                  key={label}
                  onClick={() => setScreen(target)}
                  className="w-full p-3.5 rounded-2xl bg-[#140B33] hover:bg-[#1C1044] border border-purple-500/20 flex items-center justify-between text-xs sm:text-sm font-semibold"
                >
                  <span className="flex items-center gap-3">
                    <Icon className="w-4 h-4 text-pink-400" /> {label}
                  </span>
                  <ChevronRight className="w-4 h-4 text-purple-300" />
                </button>
              ))}

              <a
                href="/business"
                className="w-full p-3.5 rounded-2xl bg-[#140B33] hover:bg-[#1C1044] border border-sky-500/35 flex items-center justify-between text-xs sm:text-sm font-semibold"
              >
                <span className="flex items-center gap-3">
                  <Building2 className="w-4 h-4 text-sky-400" /> Business Portal
                </span>
                <ChevronRight className="w-4 h-4 text-purple-300" />
              </a>

              <a
                href="/admin"
                className="w-full p-3.5 rounded-2xl bg-[#140B33] hover:bg-[#1C1044] border border-purple-500/35 flex items-center justify-between text-xs sm:text-sm font-semibold"
              >
                <span className="flex items-center gap-3">
                  <LayoutDashboard className="w-4 h-4 text-purple-400" /> Admin Panel
                </span>
                <ChevronRight className="w-4 h-4 text-purple-300" />
              </a>

              <button
                onClick={() => setScreen("auth")}
                className="w-full p-3.5 rounded-2xl bg-red-500/10 hover:bg-red-500/20 border border-red-500/30 flex items-center justify-between text-xs sm:text-sm font-semibold text-red-300"
              >
                <span className="flex items-center gap-3">
                  <LogOut className="w-4 h-4" /> Logout
                </span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </main>

        {/* FLOATING BOTTOM DOCK (matches image copy 3, 4, 5 — Mobile & Tablet) */}
        <nav className="md:hidden fixed bottom-2 left-3 right-3 z-30 rounded-full bg-[#12092B]/95 backdrop-blur-xl border border-purple-500/30 px-3 py-1.5 safe-bottom flex items-center justify-around shadow-2xl">
          <button
            onClick={() => setScreen("home")}
            className={`flex flex-col items-center gap-0.5 px-2 py-1 ${
              screen === "home" ? "text-white" : "text-purple-300/70"
            }`}
          >
            <Home className={`w-5 h-5 ${screen === "home" ? "text-pink-400" : ""}`} />
            <span className="text-[10px] font-semibold">Home</span>
          </button>

          <button
            onClick={() => setScreen("explore")}
            className={`flex flex-col items-center gap-0.5 px-2 py-1 ${
              screen === "explore" || screen === "places" ? "text-white" : "text-purple-300/70"
            }`}
          >
            <Search className={`w-5 h-5 ${screen === "explore" || screen === "places" ? "text-pink-400" : ""}`} />
            <span className="text-[10px] font-semibold">Discover</span>
          </button>

          <button
            onClick={() => setScreen("createType")}
            aria-label="Create"
            className="w-11 h-11 rounded-full bg-gradient-to-tr from-[#EC4899] to-[#A855F7] flex items-center justify-center shadow-lg shadow-pink-500/40 -my-1"
          >
            <Plus className="w-6 h-6 text-white" />
          </button>

          <button
            onClick={() => setScreen("messages")}
            className={`relative flex flex-col items-center gap-0.5 px-2 py-1 ${
              screen === "messages" ? "text-white" : "text-purple-300/70"
            }`}
          >
            <MessageCircle className={`w-5 h-5 ${screen === "messages" ? "text-pink-400" : ""}`} />
            <span className="absolute top-0 right-1 px-1 rounded-full bg-pink-500 text-[9px] font-bold text-white">
              {unreadMsgCount}
            </span>
            <span className="text-[10px] font-semibold">Messages</span>
          </button>

          <button
            onClick={() => setScreen("profile")}
            className={`flex flex-col items-center gap-0.5 px-2 py-1 ${
              screen === "profile" || screen === "quickActions" ? "text-white" : "text-purple-300/70"
            }`}
          >
            <User className={`w-5 h-5 ${screen === "profile" || screen === "quickActions" ? "text-pink-400" : ""}`} />
            <span className="text-[10px] font-semibold">Profile</span>
          </button>
        </nav>
      </div>
    </div>
  );
}
