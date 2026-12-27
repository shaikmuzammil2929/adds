"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  Heart,
  MessageCircle,
  Share2,
  MoreHorizontal,
  CheckCircle2,
  Volume2,
  VolumeX,
  Play,
  Pause,
  Music,
  ThumbsDown,
  RotateCcw,
} from "lucide-react";
import { PostItem, ScreenId } from "../app/types";

interface ReelsFeedViewProps {
  posts: PostItem[];
  setPosts: React.Dispatch<React.SetStateAction<PostItem[]>>;
  setScreen: (s: ScreenId) => void;
}

const SAMPLE_VIDEOS = [
  "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4",
  "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4",
  "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerJoy.mp4",
  "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerMeltdowns.mp4",
];

function ReelCard({
  item,
  index,
  muted,
  onToggleMute,
  onUnmute,
  onLike,
  onShare,
  onComment,
  onMore,
  onProfile,
  onNotInterested,
  onWatchSignal,
}: {
  item: PostItem;
  index: number;
  muted: boolean;
  onToggleMute: () => void;
  onUnmute: () => void;
  onLike: () => void;
  onShare: () => void;
  onComment: () => void;
  onMore: () => void;
  onProfile: () => void;
  onNotInterested: () => void;
  onWatchSignal: (watchedSec: number, isCompleted: boolean) => void;
}) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [playing, setPlaying] = useState(false);
  const [srcIndex, setSrcIndex] = useState(0);
  const watchStartRef = useRef<number | null>(null);
  const onWatchSignalRef = useRef(onWatchSignal);
  onWatchSignalRef.current = onWatchSignal;

  const videoSrc =
    srcIndex === 0 && item.videoUrl
      ? item.videoUrl
      : SAMPLE_VIDEOS[(index + srcIndex) % SAMPLE_VIDEOS.length];

  useEffect(() => {
    const el = containerRef.current;
    const vid = videoRef.current;
    if (!el || !vid) return;

    const tryAutoPlay = () => {
      watchStartRef.current = Date.now();
      vid.play().then(() => setPlaying(true)).catch(() => {
        vid.muted = true;
        vid.play().then(() => setPlaying(true)).catch(() => setPlaying(false));
      });
    };

    if (index === 0) {
      tryAutoPlay();
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting && entry.intersectionRatio >= 0.5) {
            tryAutoPlay();
          } else {
            if (watchStartRef.current) {
              const watchedSec = Math.round((Date.now() - watchStartRef.current) / 1000);
              watchStartRef.current = null;
              onWatchSignalRef.current(watchedSec, vid.duration ? watchedSec >= vid.duration * 0.85 : watchedSec >= 10);
            }
            vid.pause();
            setPlaying(false);
          }
        }
      },
      { threshold: [0.5] }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [index, videoSrc]);

  const togglePlay = () => {
    const vid = videoRef.current;
    if (!vid) return;
    if (muted) {
      vid.muted = false;
      onUnmute();
    }
    if (vid.paused) {
      vid.play().then(() => setPlaying(true)).catch(() => {});
    } else {
      vid.pause();
      setPlaying(false);
    }
  };

  const formatCompact = (n: number) =>
    n >= 1000000 ? `${(n / 1000000).toFixed(1)}M` : n >= 1000 ? `${(n / 1000).toFixed(1)}K` : String(n);

  return (
    <div
      ref={containerRef}
      className="relative w-full max-w-md mx-auto h-[calc(100dvh-132px)] snap-start snap-always shrink-0 bg-black overflow-hidden md:rounded-3xl md:border md:border-purple-500/30"
    >
      <video
        ref={videoRef}
        src={videoSrc}
        poster={item.image}
        autoPlay={index === 0}
        preload="auto"
        loop
        playsInline
        muted={muted}
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onError={() => setSrcIndex((s) => (s < SAMPLE_VIDEOS.length ? s + 1 : s))}
        onClick={togglePlay}
        className="w-full h-full object-cover cursor-pointer"
      />

      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/85 via-transparent to-black/35" />

      {/* Center Play/Pause indicator when paused */}
      {!playing && (
        <button
          onClick={togglePlay}
          aria-label="Play Reel"
          className="absolute inset-0 m-auto w-14 h-14 rounded-full bg-black/55 backdrop-blur-md flex items-center justify-center border border-white/25"
        >
          <Play className="w-6 h-6 fill-white text-white ml-0.5" />
        </button>
      )}

      {/* Top-Right Video Controls */}
      <div className="absolute top-14 right-3 z-20 flex items-center gap-2">
        {muted && (
          <button
            onClick={() => {
              if (videoRef.current) videoRef.current.muted = false;
              onUnmute();
              videoRef.current?.play().catch(() => {});
            }}
            className="px-2.5 py-1.5 rounded-full bg-pink-600/90 backdrop-blur-md text-[11px] font-bold flex items-center gap-1 shadow-lg"
          >
            <Volume2 className="w-3.5 h-3.5" /> Tap for Audio
          </button>
        )}
        <button
          onClick={togglePlay}
          aria-label={playing ? "Pause" : "Play"}
          className="p-2 rounded-full bg-black/50 backdrop-blur-md border border-white/15"
        >
          {playing ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
        </button>
        <button
          onClick={onToggleMute}
          aria-label={muted ? "Unmute" : "Mute"}
          className="p-2 rounded-full bg-black/50 backdrop-blur-md border border-white/15"
        >
          {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
        </button>
      </div>

      {/* Right Engagement Action Rail */}
      <div className="absolute right-3 bottom-10 z-20 flex flex-col items-center gap-4">
        <button onClick={onProfile} className="relative">
          <img
            src={item.image}
            alt={item.creator}
            className="w-11 h-11 rounded-full object-cover border-2 border-white"
          />
          <span className="absolute -bottom-1.5 left-1/2 -translate-x-1/2 w-5 h-5 rounded-full bg-pink-500 flex items-center justify-center text-xs font-bold">
            +
          </span>
        </button>

        <button onClick={onLike} className="flex flex-col items-center gap-1">
          <Heart className={`w-7 h-7 ${item.liked ? "fill-pink-500 text-pink-500" : "text-white"}`} />
          <span className="text-xs font-bold">{formatCompact(item.likes)}</span>
        </button>

        <button onClick={onComment} className="flex flex-col items-center gap-1">
          <MessageCircle className="w-7 h-7 text-white" />
          <span className="text-xs font-bold">{formatCompact(item.comments)}</span>
        </button>

        <button onClick={onShare} className="flex flex-col items-center gap-1">
          <Share2 className="w-7 h-7 text-white" />
          <span className="text-xs font-bold">{formatCompact(item.shares)}</span>
        </button>

        <button onClick={onNotInterested} aria-label="Not interested" title="Not Interested" className="flex flex-col items-center gap-0.5">
          <ThumbsDown className="w-6 h-6 text-white/85" />
          <span className="text-[10px]">Hide</span>
        </button>

        <button onClick={onMore} aria-label="More options">
          <MoreHorizontal className="w-6 h-6 text-white" />
        </button>
      </div>

      {/* Bottom Creator Info */}
      <div className="absolute left-4 right-16 bottom-5 z-20 space-y-1.5">
        <button onClick={onProfile} className="flex items-center gap-2">
          <img
            src={item.image}
            alt={item.creator}
            className="w-8 h-8 rounded-full object-cover border border-pink-400"
          />
          <span className="font-bold text-sm">{item.creator}</span>
          <CheckCircle2 className="w-4 h-4 text-sky-400" />
        </button>
        <p className="text-sm text-white">{item.caption}</p>
        <p className="text-xs text-purple-200">{item.hashtags}</p>
        <p className="text-xs text-pink-300 flex items-center gap-1.5">
          <Music className="w-3.5 h-3.5" /> {item.sound}
        </p>
      </div>
    </div>
  );
}

export function ReelsFeedView({ posts, setPosts, setScreen }: ReelsFeedViewProps) {
  const [feedTab, setFeedTab] = useState<"foryou" | "following">("foryou");
  const [muted, setMuted] = useState(true);
  const [hiddenIds, setHiddenIds] = useState<string[]>([]);
  const [commentReelId, setCommentReelId] = useState<string | null>(null);
  const [commentText, setCommentText] = useState("");
  const [commentsByReel, setCommentsByReel] = useState<Record<string, { id: string; user: string; text: string }[]>>({
    "1": [{ id: "cm-1", user: "@mike_chen", text: "Amazing choreography! 🔥" }],
  });

  const sendSignal = (videoId: string, payload: Record<string, any>) => {
    const apiBase = process.env.NEXT_PUBLIC_API_URL;
    const token = typeof window !== "undefined" ? localStorage.getItem("radds_access_token") : null;
    if (apiBase && token) {
      fetch(`${apiBase}/videos/${videoId}/signal`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify(payload),
      }).catch(() => {});

      const actionType = payload.isNotInterested
        ? "NOT_INTERESTED"
        : payload.shared
        ? "SHARE"
        : payload.isCompleted
        ? "FULL_WATCH"
        : payload.isSkipped
        ? "SKIP"
        : "VIEW";
      fetch(`${apiBase}/reels/activity`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ reelId: videoId, actionType, watchDuration: payload.watchedSec || 0 }),
      }).catch(() => {});
    }
  };

  const rankedForYou = React.useMemo(() => {
    let searchTerms: string[] = [];
    try {
      const raw = localStorage.getItem("radds_search_history");
      if (raw) searchTerms = JSON.parse(raw);
    } catch {}
    const likedTags = posts
      .filter((p) => p.liked)
      .flatMap((p) => `${p.hashtags} ${p.caption}`.toLowerCase().split(/\s+/));

    return [...posts]
      .filter((p) => !hiddenIds.includes(p.id))
      .sort((a, b) => {
        const textA = `${a.caption} ${a.hashtags} ${a.creator}`.toLowerCase();
        const textB = `${b.caption} ${b.hashtags} ${b.creator}`.toLowerCase();
        const scoreA =
          searchTerms.reduce((s, t) => s + (textA.includes(t) ? 3 : 0), 0) +
          likedTags.reduce((s, t) => s + (t.length > 2 && textA.includes(t) ? 1.5 : 0), 0);
        const scoreB =
          searchTerms.reduce((s, t) => s + (textB.includes(t) ? 3 : 0), 0) +
          likedTags.reduce((s, t) => s + (t.length > 2 && textB.includes(t) ? 1.5 : 0), 0);
        return scoreB - scoreA;
      });
  }, [posts, hiddenIds]);

  const visiblePosts = feedTab === "following" ? posts.filter((p) => !hiddenIds.includes(p.id)).slice(0, 3) : rankedForYou;

  return (
    <div className="relative w-full h-[calc(100dvh-124px)] flex flex-col">
      {/* Top For You / Following Pill + Reset Feed */}
      <div className="absolute top-3 left-0 right-0 z-30 flex justify-center items-center gap-2 pointer-events-none">
        <div className="pointer-events-auto flex items-center p-1 rounded-full bg-[#120926]/80 backdrop-blur-xl border border-purple-400/35">
          <button
            onClick={() => setFeedTab("foryou")}
            className={`px-5 py-1.5 rounded-full text-xs font-bold transition ${
              feedTab === "foryou"
                ? "bg-gradient-to-r from-[#7C3AED] to-[#A855F7] text-white"
                : "text-purple-200"
            }`}
          >
            For You
          </button>
          <button
            onClick={() => setFeedTab("following")}
            className={`px-5 py-1.5 rounded-full text-xs font-bold transition ${
              feedTab === "following"
                ? "bg-gradient-to-r from-[#7C3AED] to-[#A855F7] text-white"
                : "text-purple-200"
            }`}
          >
            Following
          </button>
        </div>
        <button
          onClick={() => {
            setHiddenIds([]);
            try { localStorage.removeItem("radds_search_history"); } catch {}
            const apiBase = process.env.NEXT_PUBLIC_API_URL;
            const token = typeof window !== "undefined" ? localStorage.getItem("radds_access_token") : null;
            if (apiBase && token) {
              fetch(`${apiBase}/videos/reset-recommendations`, {
                method: "POST",
                headers: { Authorization: `Bearer ${token}` },
              }).catch(() => {});
            }
          }}
          title="Reset Recommendations"
          className="pointer-events-auto p-2 rounded-full bg-[#120926]/80 backdrop-blur-xl border border-purple-400/35 text-purple-200 hover:text-white"
        >
          <RotateCcw className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Vertical Snap-Scrolling Container */}
      <div className="flex-1 w-full overflow-y-scroll snap-y snap-mandatory space-y-0 md:space-y-4 md:py-2">
        {visiblePosts.length === 0 ? (
          <div className="h-full flex items-center justify-center text-sm text-purple-300">
            No reels available yet.
          </div>
        ) : (
          visiblePosts.map((item, idx) => (
            <ReelCard
              key={item.id}
              item={item}
              index={idx}
              muted={muted}
              onToggleMute={() => setMuted((m) => !m)}
              onUnmute={() => setMuted(false)}
              onLike={() => {
                const apiBase = process.env.NEXT_PUBLIC_API_URL;
                const token = typeof window !== "undefined" ? localStorage.getItem("radds_access_token") : null;
                if (apiBase && token) {
                  fetch(`${apiBase}/videos/${item.id}/like`, {
                    method: "POST",
                    headers: { Authorization: `Bearer ${token}` },
                  }).catch(() => {});
                }
                setPosts((prev) =>
                  prev.map((p) =>
                    p.id === item.id
                      ? { ...p, liked: !p.liked, likes: p.liked ? p.likes - 1 : p.likes + 1 }
                      : p
                  )
                );
              }}
              onShare={() => {
                sendSignal(item.id, { shared: true });
                setPosts((prev) =>
                  prev.map((p) => (p.id === item.id ? { ...p, shares: p.shares + 1 } : p))
                );
              }}
              onComment={async () => {
                setCommentReelId(item.id);
                const apiBase = process.env.NEXT_PUBLIC_API_URL;
                if (apiBase) {
                  try {
                    const r = await fetch(`${apiBase}/videos/${item.id}/comments`);
                    if (r.ok) {
                      const d = await r.json();
                      if (Array.isArray(d?.items)) {
                        setCommentsByReel((prev) => ({
                          ...prev,
                          [item.id]: d.items.map((c: any) => ({
                            id: c.id,
                            user: `@${c.user?.username || "user"}`,
                            text: c.text,
                          })),
                        }));
                      }
                    }
                  } catch {}
                }
              }}
              onMore={() => {
                const apiBase = process.env.NEXT_PUBLIC_API_URL;
                const token = typeof window !== "undefined" ? localStorage.getItem("radds_access_token") : null;
                if (apiBase && token) {
                  fetch(`${apiBase}/reels/activity`, {
                    method: "POST",
                    headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
                    body: JSON.stringify({ reelId: item.id, actionType: "SAVE" }),
                  }).catch(() => {});
                }
                setScreen("myProfileHub");
              }}
              onProfile={() => setScreen("profile")}
              onNotInterested={() => {
                sendSignal(item.id, { isNotInterested: true });
                setHiddenIds((prev) => [...prev, item.id]);
              }}
              onWatchSignal={(watchedSec, isCompleted) =>
                sendSignal(item.id, { watchedSec, isCompleted, isSkipped: watchedSec < 3 })
              }
            />
          ))
        )}
      </div>

      {/* Comments Drawer */}
      {commentReelId && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-end justify-center" onClick={() => setCommentReelId(null)}>
          <div className="w-full max-w-md bg-[#120926] border-t border-purple-500/40 rounded-t-3xl p-4 space-y-3" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between">
              <span className="text-sm font-black">Comments</span>
              <button onClick={() => setCommentReelId(null)} className="text-xs text-purple-300 underline">Close</button>
            </div>
            <div className="max-h-56 overflow-y-auto space-y-2 text-xs">
              {(commentsByReel[commentReelId] || []).length === 0 ? (
                <div className="text-purple-300/70 py-4 text-center">Be the first to comment!</div>
              ) : (
                (commentsByReel[commentReelId] || []).map((c) => (
                  <div key={c.id} className="bg-white/5 rounded-xl px-3 py-2">
                    <span className="font-bold text-pink-300">{c.user} </span>
                    <span className="text-white">{c.text}</span>
                  </div>
                ))
              )}
            </div>
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                if (!commentText.trim()) return;
                const text = commentText.trim();
                setCommentText("");
                const apiBase = process.env.NEXT_PUBLIC_API_URL;
                const token = typeof window !== "undefined" ? localStorage.getItem("radds_access_token") : null;
                if (apiBase && token) {
                  fetch(`${apiBase}/videos/${commentReelId}/comments`, {
                    method: "POST",
                    headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
                    body: JSON.stringify({ text }),
                  }).catch(() => {});
                }
                setCommentsByReel((prev) => ({
                  ...prev,
                  [commentReelId]: [...(prev[commentReelId] || []), { id: `c-${Date.now()}`, user: "@you", text }],
                }));
                setPosts((prev) =>
                  prev.map((p) => (p.id === commentReelId ? { ...p, comments: p.comments + 1 } : p))
                );
              }}
              className="flex gap-2"
            >
              <input
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
                placeholder="Add a comment..."
                className="flex-1 h-10 px-3 rounded-full bg-white/5 border border-white/15 text-xs text-white outline-none"
              />
              <button type="submit" className="px-4 h-10 rounded-full bg-gradient-to-r from-[#7C3AED] to-[#EC4899] text-xs font-bold">
                Post
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
