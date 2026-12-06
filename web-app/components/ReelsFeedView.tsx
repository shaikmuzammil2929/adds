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
  onLike,
  onShare,
  onComment,
  onMore,
  onProfile,
}: {
  item: PostItem;
  index: number;
  muted: boolean;
  onToggleMute: () => void;
  onLike: () => void;
  onShare: () => void;
  onComment: () => void;
  onMore: () => void;
  onProfile: () => void;
}) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [playing, setPlaying] = useState(false);

  const videoSrc = item.videoUrl || SAMPLE_VIDEOS[index % SAMPLE_VIDEOS.length];

  useEffect(() => {
    const el = containerRef.current;
    const vid = videoRef.current;
    if (!el || !vid) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting && entry.intersectionRatio >= 0.65) {
            vid.play().then(() => setPlaying(true)).catch(() => setPlaying(false));
          } else {
            vid.pause();
            setPlaying(false);
          }
        }
      },
      { threshold: [0.65] }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const togglePlay = () => {
    const vid = videoRef.current;
    if (!vid) return;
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
      className="relative w-full h-[calc(100dvh-132px)] snap-start snap-always shrink-0 bg-black overflow-hidden md:max-w-md md:mx-auto md:rounded-3xl md:border md:border-purple-500/30"
    >
      <video
        ref={videoRef}
        src={videoSrc}
        poster={item.image}
        loop
        playsInline
        muted={muted}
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

  const visiblePosts = feedTab === "following" ? posts.slice(0, 3) : posts;

  return (
    <div className="relative w-full h-[calc(100dvh-124px)] flex flex-col">
      {/* Top For You / Following Pill (matches image copy 29.png) */}
      <div className="absolute top-3 left-0 right-0 z-30 flex justify-center pointer-events-none">
        <div className="pointer-events-auto flex items-center p-1 rounded-full bg-[#120926]/80 backdrop-blur-xl border border-purple-400/35">
          <button
            onClick={() => setFeedTab("foryou")}
            className={`px-6 py-1.5 rounded-full text-xs font-bold transition ${
              feedTab === "foryou"
                ? "bg-gradient-to-r from-[#7C3AED] to-[#A855F7] text-white"
                : "text-purple-200"
            }`}
          >
            For You
          </button>
          <button
            onClick={() => setFeedTab("following")}
            className={`px-6 py-1.5 rounded-full text-xs font-bold transition ${
              feedTab === "following"
                ? "bg-gradient-to-r from-[#7C3AED] to-[#A855F7] text-white"
                : "text-purple-200"
            }`}
          >
            Following
          </button>
        </div>
      </div>

      {/* Vertical Snap-Scrolling Container */}
      <div className="flex-1 overflow-y-scroll snap-y snap-mandatory space-y-0 md:space-y-4 md:py-2">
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
              onLike={() =>
                setPosts((prev) =>
                  prev.map((p) =>
                    p.id === item.id
                      ? { ...p, liked: !p.liked, likes: p.liked ? p.likes - 1 : p.likes + 1 }
                      : p
                  )
                )
              }
              onShare={() =>
                setPosts((prev) =>
                  prev.map((p) => (p.id === item.id ? { ...p, shares: p.shares + 1 } : p))
                )
              }
              onComment={() => setScreen("messages")}
              onMore={() => setScreen("myProfileHub")}
              onProfile={() => setScreen("profile")}
            />
          ))
        )}
      </div>
    </div>
  );
}
