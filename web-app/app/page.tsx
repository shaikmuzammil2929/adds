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
  MoreVertical,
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
  "bg-gradient-to-r from-[#F43F5E] via-[#A855F7] to-[#6366F1] text-white font-semibold shadow-lg shadow-purple-950/60";

interface PostItem {
  id: string;
  creator: string;
  caption: string;
  sound: string;
  likes: number;
  comments: number;
  shares: number;
  liked?: boolean;
  category: string;
}

interface ChatThread {
  id: string;
  name: string;
  initials: string;
  time: string;
  unread: number;
  messages: { sender: "me" | "them"; text: string; time: string }[];
}

interface NotificationItem {
  id: string;
  title: string;
  desc: string;
  time: string;
  unread: boolean;
}

export default function RAddsApp() {
  const [screen, setScreen] = useState<ScreenId>("splash");

  // Auto-advance from Splash -> Login/Register after 2.2 seconds
  useEffect(() => {
    if (screen !== "splash") return;
    const timer = setTimeout(() => {
      setScreen("auth");
    }, 2200);
    return () => clearTimeout(timer);
  }, [screen]);
  const [authMode, setAuthMode] = useState<"login" | "register">("login");
  const [feedTab, setFeedTab] = useState<"foryou" | "following">("foryou");
  const [exploreQuery, setExploreQuery] = useState("");
  const [exploreFilter, setExploreFilter] = useState("Trending");
  const [notifTab, setNotifTab] = useState<"all" | "unread">("all");
  const [profileTab, setProfileTab] = useState<"Posts" | "Reels" | "Saved" | "Shop">("Posts");

  const [cameraOn, setCameraOn] = useState(true);
  const [micOn, setMicOn] = useState(true);
  const [isLive, setIsLive] = useState(false);

  const [profile, setProfile] = useState({
    handle: "@realtester",
    bio: "Content Creator | Dancer | Traveler • Create • Share • Go Live",
    postsCount: 256,
    followers: "18.4K",
    following: 210,
  });
  const [editProfileOpen, setEditProfileOpen] = useState(false);
  const [editBioDraft, setEditBioDraft] = useState(profile.bio);

  const [postDraft, setPostDraft] = useState({
    type: "Reel",
    title: "",
    description: "",
    location: "",
    hashtags: "",
  });

  const [posts, setPosts] = useState<PostItem[]>([
    {
      id: "1",
      creator: "@realtester",
      caption: "Dance mode on! #dance #trending #radds",
      sound: "Original Sound - R ADDS",
      likes: 28400,
      comments: 1256,
      shares: 3420,
      liked: false,
      category: "Trending",
    },
    {
      id: "2",
      creator: "@emma_wilson",
      caption: "Behind the scenes of our indie short film trailer #movie #cinema #radds",
      sound: "Cinematic Pulse - R ADDS Studio",
      likes: 19200,
      comments: 840,
      shares: 1950,
      liked: false,
      category: "Movie",
    },
  ]);

  const [chats, setChats] = useState<ChatThread[]>([
    {
      id: "c1",
      name: "Emma Wilson",
      initials: "EW",
      time: "1h",
      unread: 1,
      messages: [
        { sender: "them", text: "Loved your latest reel! Thanks for the tips!", time: "1h ago" },
      ],
    },
    {
      id: "c2",
      name: "Alex Rodriguez",
      initials: "AR",
      time: "3h",
      unread: 0,
      messages: [
        { sender: "me", text: "Check out this workout challenge on R ADDS!", time: "3h ago" },
      ],
    },
    {
      id: "c3",
      name: "Lisa Park",
      initials: "LP",
      time: "1d",
      unread: 0,
      messages: [
        { sender: "them", text: "Recipe looks amazing! Can't wait to try it.", time: "1d ago" },
      ],
    },
  ]);
  const [activeChatId, setActiveChatId] = useState<string | null>(null);
  const [chatInput, setChatInput] = useState("");

  const [notifications, setNotifications] = useState<NotificationItem[]>([
    { id: "n1", title: "New Like", desc: "Sarah Johnson and 23 others liked your dance video", time: "2m ago", unread: true },
    { id: "n2", title: "New Comment", desc: "Mike Chen: \"Amazing choreography! Can you teach me?\"", time: "5m ago", unread: true },
    { id: "n3", title: "New Follower", desc: "David Miller started following you", time: "12m ago", unread: true },
    { id: "n4", title: "Challenge Update", desc: "Your reel entered Top 10 Trending Challenges", time: "1h ago", unread: false },
  ]);

  const unreadNotifCount = notifications.filter((n) => n.unread).length;

  const showBottomNav = [
    "home",
    "explore",
    "places",
    "createType",
    "messages",
    "notifications",
    "profile",
    "quickActions",
  ].includes(screen);

  const toggleLike = (id: string) => {
    setPosts((prev) =>
      prev.map((p) =>
        p.id === id
          ? { ...p, liked: !p.liked, likes: p.liked ? p.likes - 1 : p.likes + 1 }
          : p
      )
    );
  };

  const handleCreatePost = (e: React.FormEvent) => {
    e.preventDefault();
    setPosts((prev) => [
      {
        id: String(Date.now()),
        creator: profile.handle,
        caption: `${postDraft.title ? postDraft.title + " — " : ""}${
          postDraft.description || "New creative drop!"
        } ${postDraft.hashtags || "#radds"}`,
        sound: `Original ${postDraft.type} - ${profile.handle}`,
        likes: 1,
        comments: 0,
        shares: 0,
        liked: false,
        category: "Trending",
      },
      ...prev,
    ]);
    setProfile((p) => ({ ...p, postsCount: p.postsCount + 1 }));
    setPostDraft({ type: "Reel", title: "", description: "", location: "", hashtags: "" });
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

  const activeChat = chats.find((c) => c.id === activeChatId) || null;
  const visibleNotifications = notifTab === "unread" ? notifications.filter((n) => n.unread) : notifications;

  const trendingVideos = [
    { rank: "#1", title: "Dance Mode Challenge", views: "2.8M", category: "Trending" },
    { rank: "#2", title: "Indie Film Trailer", views: "1.9M", category: "Movie" },
    { rank: "#3", title: "Creator Spotlight", views: "1.4M", category: "Challenge" },
  ].filter(
    (v) =>
      (exploreFilter === "Trending" || v.category === exploreFilter) &&
      (!exploreQuery.trim() || v.title.toLowerCase().includes(exploreQuery.toLowerCase()))
  );

  return (
    <div className="w-full min-h-[100dvh] h-[100dvh] m-0 p-0 bg-[#080412] lg:bg-[#05020C] lg:flex lg:items-center lg:justify-center lg:p-4 overflow-hidden">
      <div className="w-full h-[100dvh] lg:max-w-[430px] lg:h-[850px] bg-gradient-to-b from-[#180C33] via-[#0E0720] to-[#080412] rounded-none lg:rounded-[34px] border-0 lg:border lg:border-purple-500/25 lg:shadow-[0_0_60px_rgba(168,85,247,0.22)] flex flex-col overflow-hidden relative">
        {/* Top Header (except Splash & Auth) */}
        {screen !== "splash" && screen !== "auth" && (
          <header className="px-4 pt-3 pb-2.5 flex items-center justify-between border-b border-white/10 bg-[#120926]/90 backdrop-blur-md shrink-0">
            <button
              onClick={() => setScreen("home")}
              className="flex items-center gap-2 text-left"
            >
              <img
                src="./logo.png"
                alt="R ADDS"
                width={28}
                height={28}
                style={{ width: 28, height: 28, objectFit: "cover" }}
                className="w-7 h-7 rounded-lg object-cover shrink-0"
              />
              <span className="font-extrabold tracking-wider text-sm">R ADDS</span>
            </button>

            <div className="flex items-center gap-2">
              <button
                onClick={() => setScreen("explore")}
                aria-label="Search"
                className="p-2 rounded-full bg-white/5 hover:bg-white/10"
              >
                <Search className="w-4 h-4 text-purple-200" />
              </button>
              <button
                onClick={() => setScreen("notifications")}
                aria-label="Notifications"
                className="relative p-2 rounded-full bg-white/5 hover:bg-white/10"
              >
                <Bell className="w-4 h-4 text-purple-200" />
                {unreadNotifCount > 0 && (
                  <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-pink-500" />
                )}
              </button>
            </div>
          </header>
        )}

        {/* Main Viewport Area */}
        <main className="flex-1 overflow-y-auto overflow-x-hidden px-4 py-3 space-y-4">
          {/* 1. SPLASH SCREEN */}
          {screen === "splash" && (
            <div className="h-full flex flex-col items-center justify-between text-center py-6 px-4">
              <div className="w-full flex justify-end">
                <button
                  onClick={() => setScreen("home")}
                  className="text-xs text-purple-300/80 hover:text-white px-3 py-1 rounded-full bg-white/5"
                >
                  Skip
                </button>
              </div>

              <div className="flex flex-col items-center space-y-4">
                <div className="w-36 h-36 sm:w-40 sm:h-40 rounded-[28px] overflow-hidden shadow-xl shadow-pink-500/30 border border-purple-400/40 mx-auto">
                  <img
                    src="./logo.png"
                    alt="R ADDS Logo"
                    width={160}
                    height={160}
                    style={{ width: "100%", height: "100%", objectFit: "contain" }}
                    className="w-36 h-36 sm:w-40 sm:h-40 object-contain mx-auto"
                  />
                </div>
                <div>
                  <h1 className="text-2xl font-black tracking-tight">Welcome to R ADDS</h1>
                  <p className="text-pink-300 text-xs font-medium mt-1.5 tracking-widest uppercase">
                    Create • Share • Go Live &amp; Grow
                  </p>
                </div>
                <div className="w-28 h-1 rounded-full bg-white/15 overflow-hidden">
                  <div className="h-full w-2/3 bg-gradient-to-r from-[#F43F5E] to-[#A855F7] rounded-full" />
                </div>
              </div>

              <div className="w-full space-y-2.5">
                <button
                  onClick={() => setScreen("auth")}
                  className={`w-full py-3 rounded-xl text-sm ${GRADIENT_BTN}`}
                >
                  Login / Register
                </button>
                <button
                  onClick={() => setScreen("home")}
                  className="w-full py-2.5 rounded-xl text-xs bg-white/10 hover:bg-white/15 border border-white/10"
                >
                  Explore Feed Now
                </button>
              </div>
            </div>
          )}

          {/* 2. LOGIN / REGISTER */}
          {screen === "auth" && (
            <div className="min-h-full w-full flex flex-col justify-center space-y-5 px-2 py-4 max-w-md mx-auto">
              <div className="text-center space-y-2">
                <img
                  src="./logo.png"
                  alt="R ADDS"
                  width={64}
                  height={64}
                  style={{ width: 64, height: 64, objectFit: "cover" }}
                  className="w-16 h-16 mx-auto rounded-2xl object-cover border border-purple-400/30"
                />
                <h2 className="text-2xl font-extrabold tracking-tight pt-1">Welcome to R ADDS</h2>
                <p className="text-sm text-purple-300/80">Create, Share, Go Live &amp; Grow</p>
              </div>

              <div className="grid grid-cols-2 p-1 rounded-xl bg-white/10">
                <button
                  onClick={() => setAuthMode("login")}
                  className={`h-10 rounded-lg text-sm font-semibold ${
                    authMode === "login" ? GRADIENT_BTN : "text-purple-200"
                  }`}
                >
                  Login
                </button>
                <button
                  onClick={() => setAuthMode("register")}
                  className={`h-10 rounded-lg text-sm font-semibold ${
                    authMode === "register" ? GRADIENT_BTN : "text-purple-200"
                  }`}
                >
                  Register
                </button>
              </div>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  setScreen("home");
                }}
                className="space-y-4"
              >
                <input
                  type="text"
                  required
                  placeholder="Email or Mobile Number"
                  className="w-full h-12 px-4 rounded-xl bg-white/5 border border-purple-400/25 text-base text-white placeholder:text-purple-300/50 outline-none focus:border-pink-400"
                />
                <input
                  type="password"
                  required
                  placeholder="Password"
                  className="w-full h-12 px-4 rounded-xl bg-white/5 border border-purple-400/25 text-base text-white placeholder:text-purple-300/50 outline-none focus:border-pink-400"
                />
                {authMode === "login" && (
                  <div className="text-right">
                    <button
                      type="button"
                      onClick={() => setScreen("home")}
                      className="text-xs font-medium text-pink-400 hover:underline"
                    >
                      Forgot Password?
                    </button>
                  </div>
                )}
                <button type="submit" className={`w-full h-12 rounded-xl text-base ${GRADIENT_BTN}`}>
                  {authMode === "login" ? "Login" : "Create Account"}
                </button>
              </form>

              <div className="text-center text-xs text-purple-300/70">OR</div>

              <button
                onClick={() => setScreen("home")}
                className="w-full h-12 rounded-xl bg-white text-slate-900 font-semibold text-sm flex items-center justify-center gap-2 shadow"
              >
                <span className="font-black text-blue-600 text-base">G</span> Continue with Google
              </button>

              <p className="text-center text-xs text-purple-300/75">
                {authMode === "login" ? "Don't have an account? " : "Already have an account? "}
                <button
                  type="button"
                  onClick={() => setAuthMode(authMode === "login" ? "register" : "login")}
                  className="text-pink-400 font-semibold hover:underline"
                >
                  {authMode === "login" ? "Sign Up" : "Login"}
                </button>
              </p>
            </div>
          )}

          {/* 3. HOME FEED */}
          {screen === "home" && (
            <div className="space-y-3">
              <div className="flex items-center justify-center gap-6 text-sm font-semibold">
                <button
                  onClick={() => setFeedTab("foryou")}
                  className={`pb-1 border-b-2 ${
                    feedTab === "foryou"
                      ? "border-pink-500 text-white"
                      : "border-transparent text-purple-300/70"
                  }`}
                >
                  For You
                </button>
                <button
                  onClick={() => setFeedTab("following")}
                  className={`pb-1 border-b-2 ${
                    feedTab === "following"
                      ? "border-pink-500 text-white"
                      : "border-transparent text-purple-300/70"
                  }`}
                >
                  Following
                </button>
              </div>

              {posts.map((item) => (
                <div
                  key={item.id}
                  className="relative h-[470px] rounded-2xl overflow-hidden border border-purple-500/25 bg-gradient-to-br from-fuchsia-900/50 via-purple-950 to-slate-950 flex flex-col justify-between p-4"
                >
                  <div className="flex justify-between items-center">
                    <span className="px-2.5 py-1 rounded-full bg-black/40 text-[11px] text-pink-300">
                      {feedTab === "foryou" ? "For You Reel" : "Following"}
                    </span>
                    <button
                      onClick={() => setScreen("live")}
                      className="px-2.5 py-1 rounded-full bg-pink-600/80 text-[11px] font-semibold flex items-center gap-1"
                    >
                      <Radio className="w-3 h-3" /> Go Live
                    </button>
                  </div>

                  {/* Right Action Rail */}
                  <div className="self-end flex flex-col items-center gap-4 my-auto">
                    <button
                      onClick={() => toggleLike(item.id)}
                      className="flex flex-col items-center gap-1"
                    >
                      <div className="p-2.5 rounded-full bg-black/45">
                        <Heart
                          className={`w-5 h-5 ${
                            item.liked ? "fill-pink-500 text-pink-500" : "text-white"
                          }`}
                        />
                      </div>
                      <span className="text-[11px]">
                        {item.likes >= 1000 ? `${(item.likes / 1000).toFixed(1)}K` : item.likes}
                      </span>
                    </button>

                    <button
                      onClick={() => setScreen("messages")}
                      className="flex flex-col items-center gap-1"
                    >
                      <div className="p-2.5 rounded-full bg-black/45">
                        <MessageCircle className="w-5 h-5" />
                      </div>
                      <span className="text-[11px]">{item.comments.toLocaleString()}</span>
                    </button>

                    <button
                      onClick={() => {
                        setPosts((prev) =>
                          prev.map((p) => (p.id === item.id ? { ...p, shares: p.shares + 1 } : p))
                        );
                      }}
                      className="flex flex-col items-center gap-1"
                    >
                      <div className="p-2.5 rounded-full bg-black/45">
                        <Share2 className="w-5 h-5" />
                      </div>
                      <span className="text-[11px]">{item.shares.toLocaleString()}</span>
                    </button>

                    <button
                      onClick={() => setScreen("quickActions")}
                      className="p-2 rounded-full bg-black/45"
                    >
                      <MoreVertical className="w-4 h-4" />
                    </button>
                  </div>

                  {/* Bottom Metadata */}
                  <div className="space-y-1 bg-gradient-to-t from-black/80 via-black/40 to-transparent -mx-4 -mb-4 p-4">
                    <button
                      onClick={() => setScreen("profile")}
                      className="flex items-center gap-1.5 font-bold text-sm"
                    >
                      <span>{item.creator}</span>
                      <CheckCircle2 className="w-4 h-4 text-sky-400" />
                    </button>
                    <p className="text-xs text-purple-100/90">{item.caption}</p>
                    <p className="text-[11px] text-pink-300">♪ {item.sound}</p>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* 4. EXPLORE */}
          {screen === "explore" && (
            <div className="space-y-4">
              <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-white/10 border border-white/10">
                <Search className="w-4 h-4 text-purple-300" />
                <input
                  type="text"
                  value={exploreQuery}
                  onChange={(e) => setExploreQuery(e.target.value)}
                  placeholder="Search hashtags, accounts, places..."
                  className="bg-transparent text-xs w-full outline-none"
                />
              </div>

              <div className="p-3.5 rounded-2xl bg-[#1C1136]/80 border border-purple-500/25 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold">Global Activity</span>
                  <button
                    onClick={() => setScreen("live")}
                    className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-[10px] font-semibold"
                  >
                    ● LIVE
                  </button>
                </div>
                <div className="grid grid-cols-3 gap-2 text-center">
                  <div className="p-2 rounded-xl bg-black/30">
                    <div className="text-xs font-extrabold text-pink-400">2,847,781</div>
                    <div className="text-[10px] text-purple-300">Views Today</div>
                  </div>
                  <div className="p-2 rounded-xl bg-black/30">
                    <div className="text-xs font-extrabold text-violet-400">158</div>
                    <div className="text-[10px] text-purple-300">Challenges</div>
                  </div>
                  <div className="p-2 rounded-xl bg-black/30">
                    <div className="text-xs font-extrabold text-sky-400">1,257</div>
                    <div className="text-[10px] text-purple-300">Live Creators</div>
                  </div>
                </div>
              </div>

              <div className="flex gap-2 overflow-x-auto pb-1">
                {["Trending", "Challenge", "Movie", "Industry"].map((tag) => (
                  <button
                    key={tag}
                    onClick={() => setExploreFilter(tag)}
                    className={`px-3 py-1 rounded-full text-xs whitespace-nowrap ${
                      exploreFilter === tag ? GRADIENT_BTN : "bg-white/10 text-purple-200"
                    }`}
                  >
                    {tag}
                  </button>
                ))}
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-bold">Trending Videos ({exploreFilter})</h3>
                  <button
                    onClick={() => setScreen("places")}
                    className="text-xs text-pink-400"
                  >
                    See All
                  </button>
                </div>
                <div className="grid grid-cols-3 gap-2.5">
                  {trendingVideos.map((v) => (
                    <div
                      key={v.rank}
                      onClick={() => setScreen("home")}
                      className="h-32 rounded-xl bg-gradient-to-b from-purple-700/40 to-black/80 border border-white/10 p-2 flex flex-col justify-between cursor-pointer"
                    >
                      <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-pink-500/80 w-fit">
                        {v.rank}
                      </span>
                      <div>
                        <div className="text-[10px] text-purple-200 truncate">{v.title}</div>
                        <span className="text-[11px] font-semibold">▶ {v.views}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* 5. TRENDING PLACES */}
          {screen === "places" && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-bold flex items-center gap-1.5">
                  <MapPin className="w-4 h-4 text-emerald-400" /> Trending Places
                </h2>
                <button
                  onClick={() => setScreen("explore")}
                  className="text-xs text-purple-300"
                >
                  Back
                </button>
              </div>
              {[
                { city: "Mumbai, India", posts: "450,000 posts" },
                { city: "Delhi, India", posts: "380,000 posts" },
                { city: "Bangalore, India", posts: "320,000 posts" },
                { city: "Chennai, India", posts: "260,000 posts" },
              ].map((place) => (
                <button
                  key={place.city}
                  onClick={() => setScreen("home")}
                  className="w-full p-3.5 rounded-2xl bg-[#1C1136]/80 hover:bg-white/10 border border-purple-500/20 flex items-center justify-between text-left"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-11 h-11 rounded-xl bg-gradient-to-tr from-purple-600/50 to-pink-500/50 flex items-center justify-center">
                      <MapPin className="w-5 h-5 text-pink-300" />
                    </div>
                    <div>
                      <div className="text-sm font-bold">{place.city}</div>
                      <div className="text-xs text-purple-300/80">{place.posts}</div>
                    </div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-purple-300" />
                </button>
              ))}
            </div>
          )}

          {/* 6. CREATE (POST TYPE) */}
          {screen === "createType" && (
            <div className="space-y-4">
              <div>
                <h2 className="text-base font-bold">Create New Post</h2>
                <p className="text-xs text-purple-300/80">Share your creativity with the world</p>
              </div>
              <div className="grid grid-cols-2 gap-3">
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
                    className="h-28 rounded-2xl bg-[#1C1136]/80 hover:bg-white/10 border border-purple-400/25 flex flex-col items-center justify-center gap-2"
                  >
                    <div className="p-3 rounded-full bg-gradient-to-tr from-pink-500/30 to-violet-500/30">
                      <Icon className="w-6 h-6 text-pink-300" />
                    </div>
                    <span className="text-xs font-semibold">{label}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* 7. CREATE (POST DETAILS) */}
          {screen === "createDetails" && (
            <form onSubmit={handleCreatePost} className="space-y-3">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setScreen("createType")}
                  className="p-1.5 rounded-lg bg-white/10"
                >
                  <ArrowLeft className="w-4 h-4" />
                </button>
                <h2 className="text-sm font-bold">Create Post ({postDraft.type})</h2>
              </div>

              <div className="h-36 rounded-2xl bg-[#1C1136]/80 border border-dashed border-purple-400/40 flex items-center justify-center relative">
                <span className="text-xs text-purple-200">{postDraft.type} Preview Ready (0:30)</span>
                <button
                  type="button"
                  onClick={() => setScreen("createType")}
                  className="absolute top-2 right-2 p-1 rounded-full bg-black/60"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>

              <input
                type="text"
                placeholder="Give your post a catchy title..."
                value={postDraft.title}
                onChange={(e) => setPostDraft({ ...postDraft, title: e.target.value })}
                className="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-xs outline-none"
              />
              <textarea
                rows={2}
                placeholder="Tell your story..."
                value={postDraft.description}
                onChange={(e) => setPostDraft({ ...postDraft, description: e.target.value })}
                className="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-xs outline-none"
              />
              <input
                type="text"
                placeholder="Add location..."
                value={postDraft.location}
                onChange={(e) => setPostDraft({ ...postDraft, location: e.target.value })}
                className="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-xs outline-none"
              />
              <input
                type="text"
                placeholder="Add hashtag (#)"
                value={postDraft.hashtags}
                onChange={(e) => setPostDraft({ ...postDraft, hashtags: e.target.value })}
                className="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-xs outline-none"
              />
              <button type="submit" className={`w-full py-3 rounded-xl text-xs ${GRADIENT_BTN}`}>
                Post Now
              </button>
            </form>
          )}

          {/* 8. LIVE STREAM */}
          {screen === "live" && (
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setScreen("home")}
                  className="p-1.5 rounded-lg bg-white/10"
                >
                  <ArrowLeft className="w-4 h-4" />
                </button>
                <h2 className="text-sm font-bold">Go Live</h2>
              </div>

              <div className="p-6 rounded-2xl bg-[#1C1136]/80 border border-purple-500/25 text-center space-y-2">
                <div className="w-14 h-14 mx-auto rounded-2xl bg-pink-500/20 flex items-center justify-center">
                  <Video className="w-7 h-7 text-pink-400" />
                </div>
                <h3 className="text-base font-bold">{isLive ? "You Are Live!" : "Go Live!"}</h3>
                <p className="text-xs text-purple-300/80">
                  Share your creativity with the world in real-time
                </p>
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between p-3 rounded-xl bg-white/5">
                  <span className="text-xs flex items-center gap-2">
                    <Camera className="w-4 h-4 text-purple-300" /> Camera
                  </span>
                  <button
                    onClick={() => setCameraOn((v) => !v)}
                    className={`px-3 py-1 rounded-full text-[11px] font-semibold ${
                      cameraOn ? "bg-emerald-500 text-black" : "bg-white/15"
                    }`}
                  >
                    {cameraOn ? "ON" : "OFF"}
                  </button>
                </div>
                <div className="flex items-center justify-between p-3 rounded-xl bg-white/5">
                  <span className="text-xs flex items-center gap-2">
                    <Mic className="w-4 h-4 text-purple-300" /> Microphone
                  </span>
                  <button
                    onClick={() => setMicOn((v) => !v)}
                    className={`px-3 py-1 rounded-full text-[11px] font-semibold ${
                      micOn ? "bg-emerald-500 text-black" : "bg-white/15"
                    }`}
                  >
                    {micOn ? "ON" : "OFF"}
                  </button>
                </div>
              </div>

              <button
                onClick={() => setIsLive((v) => !v)}
                className={`w-full py-3 rounded-xl text-xs ${GRADIENT_BTN}`}
              >
                {isLive ? "End Live Stream" : "Start Live Stream"}
              </button>
            </div>
          )}

          {/* 9. MESSAGES */}
          {screen === "messages" && !activeChat && (
            <div className="space-y-4">
              <h2 className="text-sm font-bold">Messages</h2>
              <div className="space-y-2">
                {chats.map((chat) => (
                  <button
                    key={chat.id}
                    onClick={() => {
                      setActiveChatId(chat.id);
                      setChats((prev) =>
                        prev.map((c) => (c.id === chat.id ? { ...c, unread: 0 } : c))
                      );
                    }}
                    className="w-full p-3 rounded-2xl bg-[#1C1136]/80 hover:bg-white/10 border border-white/10 flex items-center justify-between text-left"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-pink-500 to-violet-600 flex items-center justify-center text-xs font-bold">
                        {chat.initials}
                      </div>
                      <div>
                        <div className="text-xs font-bold">{chat.name}</div>
                        <div className="text-[11px] text-purple-300/80">
                          {chat.messages[chat.messages.length - 1]?.text}
                        </div>
                      </div>
                    </div>
                    <div className="text-right space-y-1">
                      <div className="text-[10px] text-purple-300/60">{chat.time}</div>
                      {chat.unread > 0 && (
                        <span className="inline-block px-1.5 py-0.5 rounded-full bg-pink-500 text-[10px] font-bold">
                          {chat.unread}
                        </span>
                      )}
                    </div>
                  </button>
                ))}
              </div>

              <div className="space-y-2">
                <div className="text-xs font-semibold text-purple-200">Quick Actions</div>
                <div className="grid grid-cols-3 gap-2">
                  <button
                    onClick={() => setScreen("createType")}
                    className="py-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-[11px] font-medium"
                  >
                    Camera
                  </button>
                  <button
                    onClick={() => setScreen("live")}
                    className="py-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-[11px] font-medium"
                  >
                    Video Call
                  </button>
                  <button
                    onClick={() => setScreen("home")}
                    className="py-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-[11px] font-medium"
                  >
                    Send Hearts
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* 9b. INTERACTIVE CHAT VIEW */}
          {screen === "messages" && activeChat && (
            <div className="h-full flex flex-col justify-between space-y-3">
              <div className="flex items-center gap-2 pb-2 border-b border-white/10">
                <button
                  onClick={() => setActiveChatId(null)}
                  className="p-1.5 rounded-lg bg-white/10"
                >
                  <ArrowLeft className="w-4 h-4" />
                </button>
                <div className="text-xs font-bold">{activeChat.name}</div>
              </div>

              <div className="flex-1 space-y-2 overflow-y-auto py-1">
                {activeChat.messages.map((m, i) => (
                  <div
                    key={i}
                    className={`max-w-[80%] px-3 py-2 rounded-2xl text-xs ${
                      m.sender === "me"
                        ? "ml-auto bg-gradient-to-r from-pink-500 to-purple-600 text-white"
                        : "bg-white/10 text-purple-100"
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
                  className="flex-1 px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-xs outline-none"
                />
                <button type="submit" className={`p-2.5 rounded-xl ${GRADIENT_BTN}`}>
                  <Send className="w-4 h-4" />
                </button>
              </form>
            </div>
          )}

          {/* 10. NOTIFICATIONS */}
          {screen === "notifications" && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-bold">Notifications</h2>
                <button
                  onClick={() =>
                    setNotifications((prev) => prev.map((n) => ({ ...n, unread: false })))
                  }
                  className="text-[11px] text-pink-400 hover:underline"
                >
                  Mark all as read
                </button>
              </div>
              <div className="p-2.5 rounded-xl bg-[#1C1136]/80 border border-purple-500/20 text-xs text-purple-200">
                You have {unreadNotifCount} unread notifications
              </div>
              <div className="flex gap-2">
                {(["all", "unread"] as const).map((t) => (
                  <button
                    key={t}
                    onClick={() => setNotifTab(t)}
                    className={`px-3 py-1 rounded-full text-xs capitalize ${
                      notifTab === t ? GRADIENT_BTN : "bg-white/10"
                    }`}
                  >
                    {t === "all" ? `All (${notifications.length})` : `Unread (${unreadNotifCount})`}
                  </button>
                ))}
              </div>
              <div className="space-y-2">
                {visibleNotifications.map((n) => (
                  <div
                    key={n.id}
                    className={`p-3 rounded-2xl bg-[#1C1136]/80 border flex justify-between items-start ${
                      n.unread ? "border-pink-500/40" : "border-white/10"
                    }`}
                  >
                    <div>
                      <div className="text-xs font-bold">{n.title}</div>
                      <div className="text-[11px] text-purple-300/80">{n.desc}</div>
                    </div>
                    <span className="text-[10px] text-purple-300/60 shrink-0 ml-2">{n.time}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 11. PROFILE */}
          {screen === "profile" && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="w-16 h-16 rounded-full bg-gradient-to-tr from-pink-500 to-violet-500 flex items-center justify-center font-bold text-lg">
                  RT
                </div>
                <div className="grid grid-cols-3 gap-4 text-center">
                  <div>
                    <div className="text-sm font-extrabold">{profile.postsCount}</div>
                    <div className="text-[10px] text-purple-300">Posts</div>
                  </div>
                  <div>
                    <div className="text-sm font-extrabold">{profile.followers}</div>
                    <div className="text-[10px] text-purple-300">Followers</div>
                  </div>
                  <div>
                    <div className="text-sm font-extrabold">{profile.following}</div>
                    <div className="text-[10px] text-purple-300">Following</div>
                  </div>
                </div>
              </div>

              <div>
                <div className="text-sm font-bold flex items-center gap-1">
                  {profile.handle} <CheckCircle2 className="w-3.5 h-3.5 text-sky-400" />
                </div>
                <p className="text-xs text-purple-200/80">{profile.bio}</p>
              </div>

              {editProfileOpen && (
                <div className="p-3 rounded-xl bg-[#1C1136] border border-purple-500/30 space-y-2">
                  <input
                    type="text"
                    value={editBioDraft}
                    onChange={(e) => setEditBioDraft(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg bg-white/5 border border-white/10 text-xs outline-none"
                  />
                  <div className="flex gap-2">
                    <button
                      onClick={() => {
                        setProfile((p) => ({ ...p, bio: editBioDraft }));
                        setEditProfileOpen(false);
                      }}
                      className={`px-3 py-1.5 rounded-lg text-xs ${GRADIENT_BTN}`}
                    >
                      Save
                    </button>
                    <button
                      onClick={() => setEditProfileOpen(false)}
                      className="px-3 py-1.5 rounded-lg text-xs bg-white/10"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              )}

              <div className="flex gap-2">
                <button
                  onClick={() => {
                    setEditBioDraft(profile.bio);
                    setEditProfileOpen(true);
                  }}
                  className="flex-1 py-2 rounded-xl bg-white/10 text-xs font-semibold"
                >
                  Edit Profile
                </button>
                <button
                  onClick={() => setScreen("quickActions")}
                  aria-label="Quick Actions"
                  className="p-2 rounded-xl bg-white/10"
                >
                  <Settings className="w-4 h-4" />
                </button>
              </div>

              <div className="grid grid-cols-4 text-center border-b border-white/10 pb-1 text-xs">
                {(["Posts", "Reels", "Saved", "Shop"] as const).map((tab) => (
                  <button
                    key={tab}
                    onClick={() => setProfileTab(tab)}
                    className={`pb-1.5 border-b-2 ${
                      profileTab === tab
                        ? "border-pink-500 text-white font-semibold"
                        : "border-transparent text-purple-300/70"
                    }`}
                  >
                    {tab}
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-3 gap-2">
                {[1, 2, 3, 4, 5].map((cell) => (
                  <div
                    key={cell}
                    onClick={() => setScreen("home")}
                    className="aspect-square rounded-xl bg-[#1C1136]/80 border border-white/10 flex items-center justify-center text-xs text-purple-300 cursor-pointer"
                  >
                    {profileTab} #{cell}
                  </div>
                ))}
                <button
                  onClick={() => setScreen("createType")}
                  className="aspect-square rounded-xl bg-white/10 border border-dashed border-pink-400/50 flex flex-col items-center justify-center gap-1 text-xs text-pink-300"
                >
                  <Plus className="w-5 h-5" />
                  <span>Add Post</span>
                </button>
              </div>
            </div>
          )}

          {/* 12. PROFILE - QUICK ACTIONS + PORTAL ACCESS */}
          {screen === "quickActions" && (
            <div className="space-y-2">
              <div className="flex items-center justify-between pb-1">
                <h2 className="text-sm font-bold">Quick Actions</h2>
                <button
                  onClick={() => setScreen("profile")}
                  className="text-xs text-pink-400"
                >
                  Back to Profile
                </button>
              </div>
              {[
                { label: "Go Live", icon: Video, target: "live" as ScreenId },
                { label: "Analytics", icon: BarChart3, target: "explore" as ScreenId },
                { label: "My Shop", icon: ShoppingBag, target: "profile" as ScreenId },
                { label: "Privacy Settings", icon: Shield, target: "profile" as ScreenId },
                { label: "Help & Support", icon: HelpCircle, target: "messages" as ScreenId },
              ].map(({ label, icon: Icon, target }) => (
                <button
                  key={label}
                  onClick={() => setScreen(target)}
                  className="w-full p-3.5 rounded-2xl bg-[#1C1136]/80 hover:bg-white/10 border border-white/10 flex items-center justify-between text-xs font-semibold"
                >
                  <span className="flex items-center gap-2.5">
                    <Icon className="w-4 h-4 text-pink-400" />
                    {label}
                  </span>
                  <ChevronRight className="w-4 h-4 text-purple-300" />
                </button>
              ))}

              <a
                href="/business"
                className="w-full p-3.5 rounded-2xl bg-[#1C1136]/80 hover:bg-white/10 border border-purple-500/30 flex items-center justify-between text-xs font-semibold"
              >
                <span className="flex items-center gap-2.5">
                  <Building2 className="w-4 h-4 text-sky-400" />
                  Business Portal
                </span>
                <ChevronRight className="w-4 h-4 text-purple-300" />
              </a>

              <a
                href="/admin"
                className="w-full p-3.5 rounded-2xl bg-[#1C1136]/80 hover:bg-white/10 border border-purple-500/30 flex items-center justify-between text-xs font-semibold"
              >
                <span className="flex items-center gap-2.5">
                  <LayoutDashboard className="w-4 h-4 text-violet-400" />
                  Admin Panel
                </span>
                <ChevronRight className="w-4 h-4 text-purple-300" />
              </a>

              <button
                onClick={() => setScreen("auth")}
                className="w-full p-3.5 rounded-2xl bg-red-500/10 hover:bg-red-500/20 border border-red-500/30 flex items-center justify-between text-xs font-semibold text-red-300"
              >
                <span className="flex items-center gap-2.5">
                  <LogOut className="w-4 h-4" />
                  Logout
                </span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </main>

        {/* Bottom Navigation Bar */}
        {showBottomNav && (
          <nav className="px-3 pt-2 safe-bottom bg-[#120926]/95 border-t border-white/10 flex items-center justify-around shrink-0">
            <button
              onClick={() => setScreen("home")}
              aria-label="Home"
              className={`p-2 rounded-xl ${screen === "home" ? "text-pink-400" : "text-purple-300/70"}`}
            >
              <Home className="w-5 h-5" />
            </button>
            <button
              onClick={() => setScreen("explore")}
              aria-label="Explore"
              className={`p-2 rounded-xl ${
                screen === "explore" || screen === "places" ? "text-pink-400" : "text-purple-300/70"
              }`}
            >
              <Compass className="w-5 h-5" />
            </button>
            <button
              onClick={() => setScreen("createType")}
              aria-label="Create"
              className={`p-2.5 rounded-full ${GRADIENT_BTN}`}
            >
              <Plus className="w-5 h-5" />
            </button>
            <button
              onClick={() => setScreen("messages")}
              aria-label="Messages"
              className={`p-2 rounded-xl ${
                screen === "messages" ? "text-pink-400" : "text-purple-300/70"
              }`}
            >
              <MessageCircle className="w-5 h-5" />
            </button>
            <button
              onClick={() => setScreen("profile")}
              aria-label="Profile"
              className={`p-2 rounded-xl ${
                screen === "profile" || screen === "quickActions"
                  ? "text-pink-400"
                  : "text-purple-300/70"
              }`}
            >
              <User className="w-5 h-5" />
            </button>
          </nav>
        )}
      </div>
    </div>
  );
}
