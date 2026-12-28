"use client";

import React, { useEffect, useRef, useState } from "react";
import Hls from "hls.js";
import {
  Heart,
  MessageCircle,
  Share2,
  MoreHorizontal,
  CheckCircle2,
  Volume2,
  VolumeX,
  Play,
  Music,
  ThumbsDown,
} from "lucide-react";
import { PostItem, ScreenId } from "../app/types";

interface ReelsFeedViewProps {
  posts: PostItem[];
  setPosts: React.Dispatch<React.SetStateAction<PostItem[]>>;
  setScreen: (s: ScreenId) => void;
  initialReelId?: string | null;
}

const SAMPLE_VIDEOS = [
  "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4",
  "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4",
  "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerJoy.mp4",
  "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerMeltdowns.mp4",
];

function ActivePlayer({
  item,
  index,
  muted,
  setMuted,
  onWatchSignal,
}: {
  item: PostItem;
  index: number;
  muted: boolean;
  setMuted: React.Dispatch<React.SetStateAction<boolean>>;
  onWatchSignal: (watchedSec: number, isCompleted: boolean) => void;
}) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const hlsRef = useRef<Hls | null>(null);
  const callbackRef = useRef(onWatchSignal);
  callbackRef.current = onWatchSignal;

  const [paused, setPaused] = useState(true);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [attempt, setAttempt] = useState(0);
  const [srcIndex, setSrcIndex] = useState(0);
  const [progress, setProgress] = useState(0);

  const primarySrc = item.videoUrl || SAMPLE_VIDEOS[index % SAMPLE_VIDEOS.length];
  const activeSrc = srcIndex === 0 ? primarySrc : SAMPLE_VIDEOS[(index + srcIndex) % SAMPLE_VIDEOS.length];
  const isHls = activeSrc.includes(".m3u8");

  useEffect(() => {
    const v = videoRef.current;
    if (!v) return;
    let cancelled = false;
    let previous = 0;
    let lastClock = 0;
    let watchMs = 0;
    let complete = false;

    const flush = () => {
      if (watchMs > 0) {
        callbackRef.current(Math.max(1, Math.round(watchMs / 1000)), complete);
        watchMs = 0;
      }
    };

    const tick = () => {
      const t = v.currentTime;
      const clock = performance.now();
      if (Number.isFinite(v.duration) && v.duration > 0) {
        setProgress(Math.min(100, (t / v.duration) * 100));
      }
      if (!v.paused && !v.seeking && !document.hidden && v.readyState >= 2 && lastClock) {
        const delta = t - previous;
        if (delta > 0 && delta < 2) watchMs += Math.min(delta * 1000, clock - lastClock);
        if (!complete && Number.isFinite(v.duration) && v.duration > 0 && t / v.duration >= 0.9) {
          complete = true;
          flush();
        }
      }
      previous = t;
      lastClock = clock;
      if (watchMs >= 5000) flush();
    };

    const attemptPlay = () => {
      if (document.hidden || cancelled) return;
      v.muted = muted;
      v.play().catch((err: any) => {
        if (cancelled) return;
        if (err?.name === "NotAllowedError" || !v.muted) {
          v.muted = true;
          setMuted(true);
          v.play().catch(() => setPaused(true));
        } else {
          setPaused(true);
        }
      });
    };

    const onVisibility = () => {
      if (document.hidden) {
        v.pause();
        flush();
      } else {
        attemptPlay();
      }
    };

    const fail = () => {
      if (cancelled) return;
      if (srcIndex < SAMPLE_VIDEOS.length) {
        setSrcIndex((s) => s + 1);
        return;
      }
      setError("Video could not play.");
      setLoading(false);
    };

    setError("");
    setLoading(true);
    setProgress(0);
    const onPlaying = () => {
      setPaused(false);
      setLoading(false);
    };
    const onPause = () => {
      setPaused(true);
      flush();
    };
    const onWaiting = () => setLoading(true);
    const onCanPlay = () => setLoading(false);

    v.addEventListener("playing", onPlaying);
    v.addEventListener("pause", onPause);
    v.addEventListener("waiting", onWaiting);
    v.addEventListener("canplay", onCanPlay);
    v.addEventListener("error", fail);
    document.addEventListener("visibilitychange", onVisibility);

    if (isHls && v.canPlayType("application/vnd.apple.mpegurl")) {
      v.src = activeSrc;
      attemptPlay();
    } else if (isHls && Hls.isSupported()) {
      const hls = new Hls({ maxBufferLength: 12, backBufferLength: 10 });
      hlsRef.current = hls;
      hls.loadSource(activeSrc);
      hls.attachMedia(v);
      hls.on(Hls.Events.MANIFEST_PARSED, attemptPlay);
      hls.on(Hls.Events.ERROR, (_e, data) => {
        if (data.fatal) fail();
      });
    } else {
      v.src = activeSrc;
      attemptPlay();
    }

    const timer = setInterval(tick, 250);
    return () => {
      cancelled = true;
      clearInterval(timer);
      flush();
      document.removeEventListener("visibilitychange", onVisibility);
      v.removeEventListener("playing", onPlaying);
      v.removeEventListener("pause", onPause);
      v.removeEventListener("waiting", onWaiting);
      v.removeEventListener("canplay", onCanPlay);
      v.removeEventListener("error", fail);
      v.pause();
      hlsRef.current?.destroy();
      hlsRef.current = null;
      v.removeAttribute("src");
      v.load();
    };
  }, [item.id, activeSrc, isHls, attempt, srcIndex]);

  useEffect(() => {
    if (videoRef.current) videoRef.current.muted = Boolean(item.audioUrl) || muted;
    if (audioRef.current) audioRef.current.muted = muted;
  }, [muted, item.audioUrl]);

  const togglePlay = () => {
    const v = videoRef.current;
    if (!v) return;
    if (v.paused) {
      v.play().catch(() => setPaused(true));
      audioRef.current?.play().catch(() => {});
    } else {
      v.pause();
      audioRef.current?.pause();
    }
  };

  const handleSpeakerClick = () => {
    const v = videoRef.current;
    if (!v) return;
    const nextMuted = !muted;
    v.muted = Boolean(item.audioUrl) || nextMuted;
    if (audioRef.current) audioRef.current.muted = nextMuted;
    setMuted(nextMuted);
    if (v.paused) {
      v.play().catch(() => {});
      audioRef.current?.play().catch(() => {});
    }
  };

  return (
    <>
      <video
        ref={videoRef}
        poster={item.image}
        muted={Boolean(item.audioUrl) || muted}
        playsInline
        loop
        preload="metadata"
        onPlay={() => audioRef.current?.play().catch(() => {})}
        onPause={() => audioRef.current?.pause()}
        onClick={togglePlay}
        style={{ filter: item.filterStyle || "none" }}
        className="w-full h-full object-cover cursor-pointer"
        aria-label={item.caption || "Reel video"}
      />
      {item.audioUrl && (
        <audio ref={audioRef} src={item.audioUrl} loop muted={muted} />
      )}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/35" />

      {loading && !error && (
        <div role="status" className="absolute top-14 left-4 z-20 px-2.5 py-1 rounded-full bg-black/55 text-[11px] font-semibold">
          Buffering…
        </div>
      )}

      {error && (
        <div role="alert" className="absolute inset-x-6 top-1/2 -translate-y-1/2 z-30 rounded-2xl bg-[#151026]/95 border border-purple-500/40 p-4 text-center space-y-2">
          <p className="text-xs text-white">{error}</p>
          <button
            onClick={() => {
              setSrcIndex(0);
              setAttempt((n) => n + 1);
            }}
            className="px-4 py-1.5 rounded-full bg-purple-600 text-xs font-bold"
          >
            Retry
          </button>
        </div>
      )}

      {paused && !error && (
        <button
          onClick={togglePlay}
          aria-label="Play Reel"
          className="absolute inset-0 m-auto w-14 h-14 rounded-full bg-black/50 backdrop-blur-md flex items-center justify-center border border-white/25 z-10"
        >
          <Play className="w-6 h-6 fill-white text-white ml-0.5" />
        </button>
      )}

      {/* Single Speaker Toggle (Top-Right) */}
      <button
        onClick={handleSpeakerClick}
        aria-label={muted ? "Unmute" : "Mute"}
        className="absolute top-3.5 right-3.5 z-30 w-10 h-10 rounded-full bg-black/45 backdrop-blur-md border border-white/15 flex items-center justify-center text-white"
      >
        {muted ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}
      </button>

      {/* Thin Progress Line Above Footer */}
      <div className="pointer-events-none absolute bottom-0 left-0 right-0 z-30 h-[2.5px] bg-white/15">
        <div className="h-full bg-pink-500 transition-[width] duration-150" style={{ width: `${progress}%` }} />
      </div>
    </>
  );
}

export function ReelsFeedView({ posts, setPosts, setScreen, initialReelId }: ReelsFeedViewProps) {
  const [feedTab, setFeedTab] = useState<"foryou" | "following">("foryou");
  const [muted, setMuted] = useState(false);
  const [hiddenIds, setHiddenIds] = useState<string[]>([]);
  const [commentReelId, setCommentReelId] = useState<string | null>(null);
  const [commentText, setCommentText] = useState("");
  const [commentsByReel, setCommentsByReel] = useState<Record<string, { id: string; user: string; text: string }[]>>({
    "1": [{ id: "cm-1", user: "@mike_chen", text: "Amazing choreography! 🔥" }],
  });

  const scrollerRef = useRef<HTMLDivElement | null>(null);
  const rafRef = useRef<number>(0);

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
  const [activeId, setActiveId] = useState<string | null>(initialReelId || visiblePosts[0]?.id || null);

  useEffect(() => {
    if (initialReelId && visiblePosts.some((r) => r.id === initialReelId)) {
      setActiveId(initialReelId);
      const el = scrollerRef.current?.querySelector<HTMLElement>(`[data-reel-id="${initialReelId}"]`);
      el?.scrollIntoView({ behavior: "auto" });
    }
  }, [initialReelId]);

  useEffect(() => {
    if (!visiblePosts.some((r) => r.id === activeId)) {
      setActiveId(visiblePosts[0]?.id ?? null);
    }
  }, [visiblePosts, activeId]);

  useEffect(() => () => cancelAnimationFrame(rafRef.current), []);

  const handleScroll = () => {
    cancelAnimationFrame(rafRef.current);
    rafRef.current = requestAnimationFrame(() => {
      const box = scrollerRef.current;
      if (!box) return;
      const mid = box.getBoundingClientRect().top + box.clientHeight / 2;
      const cards = Array.from(box.querySelectorAll<HTMLElement>("[data-reel-id]"));
      const nearest = cards.reduce<HTMLElement | null>((best, el) => {
        const dist = (x: HTMLElement) => Math.abs(x.getBoundingClientRect().top + x.clientHeight / 2 - mid);
        return !best || dist(el) < dist(best) ? el : best;
      }, null);
      if (nearest?.dataset.reelId) setActiveId(nearest.dataset.reelId);
    });
  };

  const formatCompact = (n: number) =>
    n >= 1000000 ? `${(n / 1000000).toFixed(1)}M` : n >= 1000 ? `${(n / 1000).toFixed(1)}K` : String(n);

  return (
    <div className="relative w-full h-full flex flex-col bg-black">
      {/* Top Overlay: For You | Following with Pink Active Underline */}
      <div className="absolute top-3.5 left-0 right-0 z-30 flex justify-center items-center gap-7 pointer-events-none">
        <button
          onClick={() => setFeedTab("foryou")}
          className="pointer-events-auto flex flex-col items-center gap-1"
        >
          <span className={`text-sm font-bold ${feedTab === "foryou" ? "text-white" : "text-white/70"}`}>
            For You
          </span>
          {feedTab === "foryou" && <span className="h-[3px] w-11 rounded-full bg-pink-500" />}
        </button>
        <button
          onClick={() => setFeedTab("following")}
          className="pointer-events-auto flex flex-col items-center gap-1"
        >
          <span className={`text-sm font-bold ${feedTab === "following" ? "text-white" : "text-white/70"}`}>
            Following
          </span>
          {feedTab === "following" && <span className="h-[3px] w-11 rounded-full bg-pink-500" />}
        </button>
      </div>

      {/* Vertical Snap-Scrolling Container */}
      <div
        ref={scrollerRef}
        onScroll={handleScroll}
        className="flex-1 w-full h-full overflow-y-scroll snap-y snap-mandatory"
      >
        {visiblePosts.length === 0 ? (
          <div className="h-full flex items-center justify-center text-sm text-purple-300">
            No reels available yet.
          </div>
        ) : (
          visiblePosts.map((item, idx) => (
            <article
              key={item.id}
              data-reel-id={item.id}
              className="relative w-full max-w-md mx-auto h-full snap-start snap-always shrink-0 bg-black overflow-hidden"
            >
              {item.id === activeId ? (
                <ActivePlayer
                  key={item.id}
                  item={item}
                  index={idx}
                  muted={muted}
                  setMuted={setMuted}
                  onWatchSignal={(watchedSec, isCompleted) =>
                    sendSignal(item.id, { watchedSec, isCompleted, isSkipped: watchedSec < 3 })
                  }
                />
              ) : (
                <img src={item.image} alt={item.caption} className="w-full h-full object-cover" loading="lazy" />
              )}

              {/* Right Engagement Action Rail */}
              <div className="absolute right-3 bottom-12 z-20 flex flex-col items-center gap-4">
                <button onClick={() => setScreen("profile")} className="relative">
                  <img
                    src={item.image}
                    alt={item.creator}
                    className="w-11 h-11 rounded-full object-cover border-2 border-white"
                  />
                  <span className="absolute -bottom-1.5 left-1/2 -translate-x-1/2 w-5 h-5 rounded-full bg-pink-500 flex items-center justify-center text-xs font-bold">
                    +
                  </span>
                </button>

                <button
                  onClick={() => {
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
                  className="flex flex-col items-center gap-1"
                >
                  <Heart className={`w-7 h-7 ${item.liked ? "fill-pink-500 text-pink-500" : "text-white"}`} />
                  <span className="text-xs font-bold">{formatCompact(item.likes)}</span>
                </button>

                <button
                  onClick={async () => {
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
                  className="flex flex-col items-center gap-1"
                >
                  <MessageCircle className="w-7 h-7 text-white" />
                  <span className="text-xs font-bold">{formatCompact(item.comments)}</span>
                </button>

                <button
                  onClick={async () => {
                    sendSignal(item.id, { shared: true });
                    setPosts((prev) =>
                      prev.map((p) => (p.id === item.id ? { ...p, shares: p.shares + 1 } : p))
                    );
                    const shareUrl = `${window.location.origin}/?reel=${encodeURIComponent(item.id)}`;
                    try {
                      if (navigator.share) {
                        await navigator.share({ title: `${item.creator} on R ADDS`, text: item.caption, url: shareUrl });
                      } else if (navigator.clipboard) {
                        await navigator.clipboard.writeText(shareUrl);
                      }
                    } catch {}
                  }}
                  className="flex flex-col items-center gap-1"
                >
                  <Share2 className="w-7 h-7 text-white" />
                  <span className="text-xs font-bold">{formatCompact(item.shares)}</span>
                </button>

                <button
                  onClick={() => {
                    sendSignal(item.id, { isNotInterested: true });
                    setHiddenIds((prev) => [...prev, item.id]);
                  }}
                  aria-label="Not interested"
                  title="Not Interested"
                  className="flex flex-col items-center gap-0.5"
                >
                  <ThumbsDown className="w-6 h-6 text-white/85" />
                  <span className="text-[10px]">Hide</span>
                </button>

                <button
                  onClick={() => {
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
                  aria-label="More options"
                >
                  <MoreHorizontal className="w-6 h-6 text-white" />
                </button>
              </div>

              {/* Bottom Creator Info */}
              <div className="absolute left-4 right-16 bottom-4 z-20 space-y-1">
                <button onClick={() => setScreen("profile")} className="flex items-center gap-2">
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
                  <Music className="w-3.5 h-3.5" /> {item.sound || "Original Sound • R ADDS"}
                </p>
              </div>
            </article>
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
            <div className="max-h-52 overflow-y-auto space-y-2">
              {(commentsByReel[commentReelId] || []).map((c) => (
                <div key={c.id} className="p-2.5 rounded-xl bg-white/5 text-xs">
                  <span className="font-bold text-pink-300">{c.user}: </span>
                  <span className="text-purple-100">{c.text}</span>
                </div>
              ))}
            </div>
            <div className="flex gap-2">
              <input
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
                placeholder="Write a comment..."
                className="flex-1 h-10 px-3 rounded-xl bg-white/5 border border-purple-400/30 text-xs outline-none"
              />
              <button
                onClick={() => {
                  if (!commentText.trim()) return;
                  const txt = commentText.trim();
                  setCommentsByReel((prev) => ({
                    ...prev,
                    [commentReelId]: [...(prev[commentReelId] || []), { id: `cm-${Date.now()}`, user: "@you", text: txt }],
                  }));
                  setPosts((prev) => prev.map((p) => (p.id === commentReelId ? { ...p, comments: p.comments + 1 } : p)));
                  const apiBase = process.env.NEXT_PUBLIC_API_URL;
                  const token = typeof window !== "undefined" ? localStorage.getItem("radds_access_token") : null;
                  if (apiBase && token) {
                    fetch(`${apiBase}/videos/${commentReelId}/comments`, {
                      method: "POST",
                      headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
                      body: JSON.stringify({ text: txt }),
                    }).catch(() => {});
                  }
                  setCommentText("");
                }}
                className="px-4 h-10 rounded-xl bg-gradient-to-r from-[#7C3AED] to-[#EC4899] text-xs font-bold"
              >
                Post
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
