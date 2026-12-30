"use client";

import React, { useState } from "react";
import {
  Camera,
  Film,
  Sparkles,
  Megaphone,
  Lightbulb,
  TrendingUp,
  MapPin,
  Video,
  ArrowLeft,
  X,
  RotateCcw,
  Zap,
  Timer,
  Grid,
  Music,
  Scissors,
  Image as ImageIcon,
  Gauge,
  Crop,
  Sliders,
  Type,
  Smile,
  Send,
  Trophy,
  PenTool,
  Link2,
  AtSign,
  Globe,
  Users,
  FileText,
  Layers,
  Wand2,
  Upload,
  Loader2,
  Volume2,
  VolumeX,
  Link,
  Check,
} from "lucide-react";
import { GLASS_CARD, GRADIENT_BTN, ScreenId } from "../app/types";

interface CreateFlowsProps {
  screen: ScreenId;
  setScreen: (s: ScreenId) => void;
  onPublishPost: (
    caption: string,
    hashtags: string,
    type: string,
    extra?: { id?: string; videoUrl?: string; audioUrl?: string; sound?: string; image?: string; creator?: string; filterStyle?: string }
  ) => void;
}

async function uploadMediaToS3(file: File, folder: string): Promise<string> {
  const apiBase = process.env.NEXT_PUBLIC_API_URL;
  const token = typeof window !== "undefined" ? localStorage.getItem("radds_access_token") : null;
  if (apiBase && !apiBase.includes("your-backend-domain.com") && token) {
    const initRes = await fetch(`${apiBase}/media/upload-init`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
      body: JSON.stringify({
        filename: file.name,
        contentType: file.type || "application/octet-stream",
        folder,
      }),
    });
    if (initRes.ok) {
      const init = await initRes.json();
      if (init.mode === "S3_PRESIGNED") {
        const putRes = await fetch(init.uploadUrl, {
          method: "PUT",
          headers: { "Content-Type": file.type || "application/octet-stream" },
          body: file,
        });
        if (!putRes.ok) throw new Error("S3 upload failed");
        return init.playbackUrl;
      }
      const fd = new FormData();
      fd.append("file", file);
      const baseOrigin = apiBase.replace(/\/api\/v1$/, "");
      const upRes = await fetch(`${baseOrigin}${init.uploadUrl}`, { method: "POST", body: fd });
      const upData = await upRes.json();
      return `${baseOrigin}${upData.url}`;
    }
  }
  return URL.createObjectURL(file);
}

export function CreateFlows({ screen, setScreen, onPublishPost }: CreateFlowsProps) {
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [reelType, setReelType] = useState("Normal Video");
  const [photoType, setPhotoType] = useState("Photo");
  const [storyType, setStoryType] = useState("Story");
  const [caption, setCaption] = useState("");
  const [hashtags, setHashtags] = useState("#dance #trending #radds");
  const [location, setLocation] = useState("Mumbai, India");
  const [disclosure, setDisclosure] = useState(false);
  const [selectedFilter, setSelectedFilter] = useState("Original");
  const [storyVisibility, setStoryVisibility] = useState<"story" | "close">("story");
  const [videoFile, setVideoFile] = useState<File | null>(null);
  const [videoPreviewUrl, setVideoPreviewUrl] = useState("");
  const [externalVideoInput, setExternalVideoInput] = useState("");
  const [showUploadSheet, setShowUploadSheet] = useState(false);
  const [audioFile, setAudioFile] = useState<File | null>(null);
  const [audioTitle, setAudioTitle] = useState("");
  const [originalAudioOn, setOriginalAudioOn] = useState(true);
  const [reelTitle, setReelTitle] = useState("");
  const [reelCategory, setReelCategory] = useState("Entertainment");
  const [tagInput, setTagInput] = useState("");
  const [previewMuted, setPreviewMuted] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const [uploadError, setUploadError] = useState("");
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [photoPreviewUrl, setPhotoPreviewUrl] = useState("");
  const [storyFile, setStoryFile] = useState<File | null>(null);
  const [storyPreviewUrl, setStoryPreviewUrl] = useState("");

  const previewImg =
    "https://images.unsplash.com/photo-1524504388940-b1c1722653e1?w=700&q=80";

  // =========================================================
  // CREATE HUB (image copy 18.png)
  // =========================================================
  if (screen === "create") {
    return (
      <div className="p-4 lg:p-6 max-w-2xl mx-auto space-y-5">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-black">Create</h2>
            <p className="text-xs sm:text-sm text-purple-200/80">
              Share your creativity with the world
            </p>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-purple-600 to-pink-500 flex items-center justify-center shadow-lg shadow-pink-500/30">
            <Film className="w-6 h-6 text-white" />
          </div>
        </div>

        {/* Photo | Reel | Story */}
        <div className="grid grid-cols-3 gap-3">
          <button
            onClick={() => {
              setStep(1);
              setScreen("createPhoto");
            }}
            className="h-28 rounded-2xl bg-gradient-to-br from-[#EC4899] to-[#BE185D] border border-pink-300/40 flex flex-col items-center justify-center gap-2 shadow-lg shadow-pink-500/25 hover:scale-[1.02] transition"
          >
            <ImageIcon className="w-7 h-7 text-white" />
            <span className="text-sm font-bold">Photo</span>
          </button>

          <button
            onClick={() => {
              setStep(1);
              setScreen("createReel");
            }}
            className="h-28 rounded-2xl bg-gradient-to-br from-[#7C3AED] to-[#4C1D95] border border-purple-300/40 flex flex-col items-center justify-center gap-2 shadow-lg shadow-purple-500/25 hover:scale-[1.02] transition"
          >
            <Film className="w-7 h-7 text-white" />
            <span className="text-sm font-bold">Reel</span>
          </button>

          <button
            onClick={() => {
              setStep(1);
              setScreen("createStory");
            }}
            className="h-28 rounded-2xl bg-gradient-to-br from-[#0EA5E9] to-[#1D4ED8] border border-sky-300/40 flex flex-col items-center justify-center gap-2 shadow-lg shadow-sky-500/25 hover:scale-[1.02] transition"
          >
            <Sparkles className="w-7 h-7 text-white" />
            <span className="text-sm font-bold">Story</span>
          </button>
        </div>

        {/* Camera | Edit | Drafts (3) | Templates */}
        <div className={`${GLASS_CARD} rounded-2xl p-3 grid grid-cols-4 divide-x divide-white/10`}>
          {[
            { label: "Camera", icon: Camera, action: () => { setStep(1); setScreen("createReel"); } },
            { label: "Edit", icon: Wand2, action: () => { setStep(2); setScreen("createReel"); } },
            { label: "Drafts", icon: FileText, badge: "3", action: () => { setStep(3); setScreen("createReel"); } },
            { label: "Templates", icon: Layers, action: () => { setStep(1); setScreen("createStory"); } },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.label}
                onClick={item.action}
                className="relative flex flex-col items-center justify-center gap-1.5 py-1.5 hover:text-pink-300 transition"
              >
                <Icon className="w-5 h-5 text-purple-200" />
                {item.badge && (
                  <span className="absolute top-0 right-3 px-1.5 py-0.2 rounded-full bg-pink-500 text-[9px] font-bold">
                    {item.badge}
                  </span>
                )}
                <span className="text-[11px] font-medium">{item.label}</span>
              </button>
            );
          })}
        </div>

        {/* Create for Campaigns Banner */}
        <div className={`${GLASS_CARD} rounded-2xl p-4 flex items-center justify-between gap-3 border-pink-500/40`}>
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-pink-500/20 flex items-center justify-center shrink-0">
              <Megaphone className="w-5 h-5 text-pink-400" />
            </div>
            <div>
              <div className="text-sm font-bold">Create for Campaigns</div>
              <p className="text-[11px] text-purple-200/80">
                Participate in brand campaigns, challenges and earn rewards
              </p>
            </div>
          </div>
          <button
            onClick={() => setScreen("home")}
            className="px-3.5 py-2 rounded-full bg-gradient-to-r from-pink-500 to-purple-600 text-[11px] font-bold shrink-0"
          >
            View Campaigns →
          </button>
        </div>

        {/* Tips for Great Content */}
        <div className={`${GLASS_CARD} rounded-2xl p-4 space-y-3`}>
          <div className="flex items-center gap-2 text-sm font-bold">
            <Lightbulb className="w-4 h-4 text-amber-400" /> Tips for Great Content
          </div>
          <div className="grid grid-cols-3 gap-2 text-center">
            <div className="p-2 rounded-xl bg-white/5 space-y-1">
              <TrendingUp className="w-4 h-4 mx-auto text-pink-400" />
              <p className="text-[10px] text-purple-200">Use trending hashtags</p>
            </div>
            <div className="p-2 rounded-xl bg-white/5 space-y-1">
              <MapPin className="w-4 h-4 mx-auto text-sky-400" />
              <p className="text-[10px] text-purple-200">Add location to reach more</p>
            </div>
            <div className="p-2 rounded-xl bg-white/5 space-y-1">
              <Video className="w-4 h-4 mx-auto text-purple-400" />
              <p className="text-[10px] text-purple-200">Create short, engaging videos</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // =========================================================
  // REEL / VIDEO UPLOAD & EDIT FLOW (matches image copy 71-75)
  // =========================================================
  if (screen === "createReel") {
    const publishReel = async () => {
      if (!videoFile && !videoPreviewUrl) {
        setUploadError("Please select a video file or paste a video URL.");
        return;
      }
      setPublishing(true);
      setUploadError("");
      try {
        const finalVideoUrl = videoFile ? await uploadMediaToS3(videoFile, "reels/videos") : videoPreviewUrl;
        const finalAudioUrl = audioFile ? await uploadMediaToS3(audioFile, "reels/audio") : undefined;
        const finalSound = audioTitle.trim() || (audioFile ? audioFile.name : originalAudioOn ? "Original Audio • R ADDS" : "No Audio");

        const apiBase = process.env.NEXT_PUBLIC_API_URL;
        const token = typeof window !== "undefined" ? localStorage.getItem("radds_access_token") : null;
        let createdId: string | undefined;

        const filterCss =
          selectedFilter === "Warm"
            ? "sepia(0.35) saturate(1.3)"
            : selectedFilter === "Cool"
            ? "hue-rotate(18deg) saturate(1.15)"
            : selectedFilter === "Vivid"
            ? "contrast(1.2) saturate(1.45)"
            : selectedFilter === "Vintage"
            ? "sepia(0.55) contrast(0.95)"
            : selectedFilter === "B&W"
            ? "grayscale(1) contrast(1.15)"
            : "none";

        if (apiBase && !apiBase.includes("your-backend-domain.com") && token) {
          const res = await fetch(`${apiBase}/videos`, {
            method: "POST",
            headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
            body: JSON.stringify({
              title: reelTitle.trim() || caption.trim().slice(0, 60) || "New R ADDS Reel",
              caption: caption.trim() || "Shared on R ADDS",
              category: reelCategory,
              mediaType: "REEL",
              playbackUrl: finalVideoUrl,
              thumbnailUrl: previewImg,
              hashtags,
              filterStyle: filterCss,
              soundTitle: finalSound,
              locationName: location,
              isSponsored: disclosure,
            }),
          });
          if (res.ok) {
            const d = await res.json();
            createdId = d.id;
          }
        }

        onPublishPost(caption.trim() || "Shared on R ADDS", hashtags, "Reel", {
          id: createdId,
          videoUrl: finalVideoUrl,
          audioUrl: finalAudioUrl,
          sound: finalSound,
          filterStyle: filterCss,
        });
        setStep(1);
        setVideoFile(null);
        setVideoPreviewUrl("");
        setAudioFile(null);
        setAudioTitle("");
        setCaption("");
      } catch (err: any) {
        setUploadError(err.message || "Failed to publish reel. Please try again.");
      } finally {
        setPublishing(false);
      }
    };

    return (
      <div className="p-4 lg:p-6 max-w-xl mx-auto space-y-4 pb-24">
        {step === 1 && (
          <div className="space-y-4">
            <div className="relative h-[72dvh] max-h-[600px] rounded-3xl overflow-hidden border border-purple-400/35 bg-black">
              <img src={previewImg} alt="Camera" className="w-full h-full object-cover opacity-80" />
              <button
                type="button"
                onClick={() => setScreen("create")}
                className="absolute top-3 left-3 w-9 h-9 rounded-full bg-black/55 flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
              <label className="absolute top-3 left-1/2 -translate-x-1/2 px-3.5 py-1.5 rounded-full bg-black/60 backdrop-blur-md text-xs font-bold flex items-center gap-1.5 cursor-pointer">
                <Music className="w-3.5 h-3.5 text-pink-400" />
                <span>{audioFile ? audioFile.name.slice(0, 18) : "Add sound"}</span>
                <input
                  type="file"
                  accept="audio/*"
                  className="hidden"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) {
                      setAudioFile(f);
                      setAudioTitle(f.name.replace(/\.[^.]+$/, ""));
                    }
                  }}
                />
              </label>

              <div className="absolute right-3 top-14 flex flex-col gap-3">
                {[
                  { icon: RotateCcw, lbl: "Flip" },
                  { icon: Zap, lbl: "Beauty" },
                  { icon: Timer, lbl: "Timer" },
                  { icon: Grid, lbl: "Grid" },
                  { icon: Sparkles, lbl: "Filters" },
                ].map(({ icon: Icon, lbl }) => (
                  <div key={lbl} className="flex flex-col items-center gap-0.5 text-[10px]">
                    <div className="p-2 rounded-full bg-black/55 backdrop-blur-md">
                      <Icon className="w-4 h-4" />
                    </div>
                    <span>{lbl}</span>
                  </div>
                ))}
              </div>

              <div className="absolute bottom-5 left-4 right-4 flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => setShowUploadSheet(true)}
                  className="px-3.5 py-2 rounded-2xl bg-black/60 border border-white/20 text-xs font-bold flex flex-col items-center gap-1"
                >
                  <Upload className="w-4 h-4" />
                  <span>Upload</span>
                </button>
                <button
                  type="button"
                  onClick={() => setShowUploadSheet(true)}
                  className="w-16 h-16 rounded-full border-4 border-pink-400 bg-white shadow-lg shadow-pink-500/40"
                  aria-label="Record or Upload"
                />
                <button
                  type="button"
                  onClick={() => setStep(2)}
                  className="px-3.5 py-2 rounded-2xl bg-black/60 border border-white/20 text-xs font-bold flex flex-col items-center gap-1"
                >
                  <Sparkles className="w-4 h-4 text-purple-300" />
                  <span>Normal</span>
                </button>
              </div>
            </div>

            {showUploadSheet && (
              <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-end justify-center p-3" onClick={() => setShowUploadSheet(false)}>
                <div className="w-full max-w-md bg-[#160C35] border border-purple-500/40 rounded-3xl p-5 space-y-4" onClick={(e) => e.stopPropagation()}>
                  <div className="flex items-center justify-between">
                    <h3 className="text-base font-black">Upload or Add External Video</h3>
                    <button type="button" onClick={() => setShowUploadSheet(false)} className="p-1 text-purple-300">
                      <X className="w-5 h-5" />
                    </button>
                  </div>
                  <label className="w-full py-3.5 px-4 rounded-2xl bg-white/5 border border-purple-400/40 flex items-center justify-center gap-2 text-sm font-bold cursor-pointer hover:bg-purple-500/15">
                    <Upload className="w-4 h-4 text-pink-400" />
                    <span>Upload Video from Device</span>
                    <input
                      type="file"
                      accept="video/*"
                      className="hidden"
                      onChange={(e) => {
                        const f = e.target.files?.[0];
                        if (!f) return;
                        setVideoFile(f);
                        setVideoPreviewUrl(URL.createObjectURL(f));
                        setShowUploadSheet(false);
                        setStep(2);
                      }}
                    />
                  </label>
                  <div className="space-y-2">
                    <p className="text-xs text-purple-200/80">Or paste an external video URL (.mp4 / .webm)</p>
                    <div className="flex gap-2">
                      <input
                        value={externalVideoInput}
                        onChange={(e) => setExternalVideoInput(e.target.value)}
                        placeholder="https://example.com/video.mp4"
                        className="flex-1 h-11 px-3 rounded-xl bg-black/40 border border-purple-400/30 text-xs outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          if (!externalVideoInput.trim()) return;
                          setVideoFile(null);
                          setVideoPreviewUrl(externalVideoInput.trim());
                          setShowUploadSheet(false);
                          setStep(2);
                        }}
                        className="px-4 h-11 rounded-xl bg-pink-600 text-xs font-bold"
                      >
                        Load
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {(step === 2 || step === 3) && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <button type="button" onClick={() => setStep(1)} className="p-2 rounded-full bg-white/10">
                <RotateCcw className="w-4 h-4" />
              </button>
              <h2 className="text-base font-black">Edit &amp; Publish Reel</h2>
              <button type="button" onClick={() => setScreen("create")} className="p-2 rounded-full bg-white/10">
                <X className="w-4 h-4" />
              </button>
            </div>

            {uploadError && (
              <div className="p-3 rounded-xl bg-red-500/15 border border-red-500/40 text-xs text-red-200">
                {uploadError}
              </div>
            )}

            {/* Live Video Preview */}
            <div className="relative rounded-2xl overflow-hidden bg-black border border-purple-500/30 flex justify-center h-64">
              {videoPreviewUrl ? (
                <video
                  src={videoPreviewUrl}
                  autoPlay
                  loop
                  playsInline
                  muted={previewMuted || !originalAudioOn}
                  style={{
                    filter:
                      selectedFilter === "Warm"
                        ? "sepia(0.35) saturate(1.3)"
                        : selectedFilter === "Cool"
                        ? "hue-rotate(18deg) saturate(1.15)"
                        : selectedFilter === "Vivid"
                        ? "contrast(1.2) saturate(1.45)"
                        : selectedFilter === "Vintage"
                        ? "sepia(0.55) contrast(0.95)"
                        : selectedFilter === "B&W"
                        ? "grayscale(1) contrast(1.15)"
                        : "none",
                  }}
                  className="h-full max-w-[210px] object-cover rounded-xl"
                />
              ) : (
                <img src={previewImg} alt="Preview" className="h-full max-w-[210px] object-cover rounded-xl" />
              )}
              <button
                type="button"
                onClick={() => setPreviewMuted((m) => !m)}
                className="absolute top-3 right-3 px-2.5 py-1 rounded-full bg-black/65 border border-white/20 text-[11px] font-bold flex items-center gap-1"
              >
                {previewMuted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5 text-sky-400" />}
                <span>{previewMuted ? "Muted" : "Unmuted"}</span>
              </button>
              {videoFile && (
                <div className="absolute bottom-2 right-3 px-2 py-0.5 rounded bg-black/70 text-[10px] text-purple-100">
                  {(videoFile.size / (1024 * 1024)).toFixed(2)} MB
                </div>
              )}
            </div>

            {/* Filter & Overlay */}
            <div className="space-y-2">
              <div className="text-xs font-bold text-purple-200">Filter &amp; Overlay</div>
              <div className="flex gap-2 overflow-x-auto pb-1">
                {["Normal", "Warm", "Cool", "Vivid", "Vintage", "B&W"].map((flt) => (
                  <button
                    key={flt}
                    type="button"
                    onClick={() => setSelectedFilter(flt)}
                    className={`px-3.5 py-1.5 rounded-full text-xs font-bold shrink-0 border ${
                      selectedFilter === flt ? "bg-pink-600 border-pink-400 text-white" : "bg-white/5 border-white/15 text-purple-200"
                    }`}
                  >
                    {flt}
                  </button>
                ))}
              </div>
            </div>

            {/* Original Audio & Background Music */}
            <div className={`${GLASS_CARD} rounded-2xl p-3.5 space-y-3`}>
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold flex items-center gap-1.5">
                  <Music className="w-4 h-4 text-sky-400" /> Original Video Audio
                </span>
                <button
                  type="button"
                  onClick={() => setOriginalAudioOn((v) => !v)}
                  className={`px-3 py-1 rounded-full text-[10px] font-bold ${originalAudioOn ? "bg-emerald-500 text-black" : "bg-white/15"}`}
                >
                  {originalAudioOn ? "ON" : "OFF"}
                </button>
              </div>
              <label className="flex items-center justify-between gap-2 pt-2 border-t border-white/10 cursor-pointer text-xs">
                <div>
                  <div className="font-bold text-white">Add or Change Music</div>
                  <div className="text-[11px] text-purple-300/75">{audioFile ? audioFile.name : "Upload MP3 / M4A / WAV"}</div>
                </div>
                <span className="text-pink-400 font-bold">Browse</span>
                <input
                  type="file"
                  accept="audio/*"
                  className="hidden"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) {
                      setAudioFile(f);
                      setAudioTitle(f.name.replace(/\.[^.]+$/, ""));
                    }
                  }}
                />
              </label>
              {audioFile && (
                <input
                  value={audioTitle}
                  onChange={(e) => setAudioTitle(e.target.value)}
                  placeholder="Audio track title..."
                  className="w-full h-9 px-3 rounded-xl bg-black/40 border border-white/15 text-xs outline-none"
                />
              )}
            </div>

            {/* Title & Caption */}
            <div className="space-y-2">
              <div className="text-xs font-bold text-purple-200">Title &amp; Caption</div>
              <input
                value={reelTitle}
                onChange={(e) => setReelTitle(e.target.value)}
                placeholder="Reel title (optional)"
                className={`w-full h-11 px-3.5 rounded-xl ${GLASS_CARD} text-xs outline-none`}
              />
              <textarea
                rows={3}
                value={caption}
                onChange={(e) => setCaption(e.target.value)}
                placeholder="Write a caption, add #hashtags and @mentions..."
                className={`w-full p-3.5 rounded-xl ${GLASS_CARD} text-xs outline-none resize-none`}
              />
            </div>

            {/* Hashtags */}
            <div className="space-y-2">
              <div className="flex gap-2">
                <input
                  value={tagInput}
                  onChange={(e) => setTagInput(e.target.value)}
                  placeholder="Type #hashtag..."
                  className={`flex-1 h-10 px-3 rounded-xl ${GLASS_CARD} text-xs outline-none`}
                />
                <button
                  type="button"
                  onClick={() => {
                    if (!tagInput.trim()) return;
                    const clean = tagInput.trim().startsWith("#") ? tagInput.trim() : `#${tagInput.trim()}`;
                    setHashtags((h) => `${h} ${clean}`.trim());
                    setTagInput("");
                  }}
                  className="px-4 h-10 rounded-xl bg-pink-600 text-xs font-bold"
                >
                  + Add
                </button>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {["#funny", "#comedy", "#reels", "#radds", "#trending"].map((tg) => (
                  <button
                    key={tg}
                    type="button"
                    onClick={() => setHashtags((h) => (h.includes(tg) ? h : `${h} ${tg}`.trim()))}
                    className="px-2.5 py-1 rounded-full bg-white/10 text-[11px] text-purple-200"
                  >
                    {tg}
                  </button>
                ))}
              </div>
            </div>

            {/* Category */}
            <div className="space-y-1.5">
              <div className="text-xs font-bold text-purple-200">Category</div>
              <div className="flex gap-2 overflow-x-auto pb-1">
                {["Travel", "Food", "Fashion", "Fitness", "Entertainment", "Technology", "Business"].map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setReelCategory(cat)}
                    className={`px-3.5 py-1.5 rounded-full text-xs font-bold shrink-0 border ${
                      reelCategory === cat ? "bg-pink-600 border-pink-400 text-white" : "bg-white/5 border-white/15 text-purple-200"
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            <button
              type="button"
              disabled={publishing}
              onClick={publishReel}
              className={`w-full h-12 rounded-full text-sm flex items-center justify-center gap-2 disabled:opacity-60 ${GRADIENT_BTN}`}
            >
              {publishing ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" /> Uploading to AWS S3...
                </>
              ) : (
                <>
                  <Send className="w-4 h-4" /> Publish Reel
                </>
              )}
            </button>
          </div>
        )}
      </div>
    );
  }

  // =========================================================
  // PHOTO 3-STEP FLOW (image copy 20.png)
  // =========================================================
  if (screen === "createPhoto") {
    return (
      <div className="p-4 lg:p-6 max-w-xl mx-auto space-y-4">
        <div className="flex items-center justify-between">
          <button
            onClick={() => (step > 1 ? setStep((step - 1) as 1 | 2) : setScreen("create"))}
            className="p-2 rounded-xl bg-white/10"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div className="text-sm font-extrabold">
            {step === 1 ? "Create Photo" : step === 2 ? "Edit Photo" : "Publish Photo"}
          </div>
          {step < 3 ? (
            <button
              onClick={() => setStep((step + 1) as 2 | 3)}
              className="px-4 py-1.5 rounded-full bg-gradient-to-r from-purple-600 to-pink-500 text-xs font-bold"
            >
              Next
            </button>
          ) : (
            <div className="w-12" />
          )}
        </div>

        {step === 1 && (
          <div className="space-y-4">
            <div className="relative h-80 rounded-3xl overflow-hidden border border-purple-400/35">
              <img src={photoPreviewUrl || previewImg} alt="Photo" className="w-full h-full object-cover" />
              <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between">
                <label className="px-3 py-1.5 rounded-xl bg-black/65 text-xs font-bold cursor-pointer">
                  Choose Photo
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (!f) return;
                      setPhotoFile(f);
                      setPhotoPreviewUrl(URL.createObjectURL(f));
                      setStep(2);
                    }}
                  />
                </label>
                <button
                  onClick={() => setStep(2)}
                  className="w-14 h-14 rounded-full border-4 border-white bg-pink-500"
                />
                <div className="w-14" />
              </div>
            </div>
            <div className="grid grid-cols-3 gap-2.5">
              {["Photo", "Campaign Photo", "Story Photo"].map((t) => (
                <button
                  key={t}
                  onClick={() => setPhotoType(t)}
                  className={`p-3 rounded-2xl text-xs font-bold border ${
                    photoType === t ? "bg-purple-600/40 border-pink-400" : GLASS_CARD
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-4">
            <div className="h-72 rounded-3xl overflow-hidden border border-purple-400/35">
              <img src={previewImg} alt="Edit Photo" className="w-full h-full object-cover" />
            </div>
            <div className="flex gap-2 overflow-x-auto pb-1">
              {["Original", "Vivid", "Warm", "Cool", "B&W"].map((f) => (
                <button
                  key={f}
                  onClick={() => setSelectedFilter(f)}
                  className={`px-3 py-2 rounded-xl text-xs border shrink-0 ${
                    selectedFilter === f ? "border-pink-400 bg-purple-600/40" : GLASS_CARD
                  }`}
                >
                  {f}
                </button>
              ))}
            </div>
            <div className="grid grid-cols-5 gap-2">
              {[
                { label: "Crop", icon: Crop },
                { label: "Filter", icon: Sparkles },
                { label: "Adjust", icon: Sliders },
                { label: "Text", icon: Type },
                { label: "Sticker", icon: Smile },
              ].map(({ label, icon: Icon }) => (
                <button key={label} className={`${GLASS_CARD} py-2.5 rounded-xl flex flex-col items-center gap-1 text-[10px]`}>
                  <Icon className="w-4 h-4 text-pink-300" />
                  <span>{label}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-3.5">
            <div className={`${GLASS_CARD} rounded-2xl p-3 flex gap-3`}>
              <img src={photoPreviewUrl || previewImg} alt="Photo" className="w-20 h-20 rounded-xl object-cover" />
              <textarea
                rows={3}
                value={caption}
                onChange={(e) => setCaption(e.target.value)}
                placeholder="Write a photo caption..."
                className="flex-1 bg-transparent text-xs outline-none resize-none"
              />
            </div>
            <button
              disabled={publishing}
              onClick={async () => {
                setPublishing(true);
                try {
                  const finalUrl = photoFile ? await uploadMediaToS3(photoFile, "photos") : (photoPreviewUrl || previewImg);
                  const apiBase = process.env.NEXT_PUBLIC_API_URL;
                  const token = typeof window !== "undefined" ? localStorage.getItem("radds_access_token") : null;
                  let createdId: string | undefined;
                  if (apiBase && !apiBase.includes("your-backend-domain.com") && token) {
                    const r = await fetch(`${apiBase}/videos`, {
                      method: "POST",
                      headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
                      body: JSON.stringify({
                        title: caption.trim().slice(0, 60) || "R ADDS Photo",
                        caption: caption.trim() || "New Photo posted!",
                        mediaType: "PHOTO",
                        playbackUrl: finalUrl,
                        thumbnailUrl: finalUrl,
                        hashtags,
                      }),
                    });
                    if (r.ok) createdId = (await r.json()).id;
                  }
                  onPublishPost(caption || "New Photo posted!", hashtags, "Photo", { id: createdId, image: finalUrl });
                  setPhotoFile(null);
                  setPhotoPreviewUrl("");
                  setStep(1);
                } finally {
                  setPublishing(false);
                }
              }}
              className={`w-full h-12 rounded-full text-sm flex items-center justify-center gap-2 ${GRADIENT_BTN}`}
            >
              <Send className="w-4 h-4" /> {publishing ? "Uploading..." : "Publish Photo"}
            </button>
          </div>
        )}
      </div>
    );
  }

  // =========================================================
  // STORY 3-STEP FLOW (image copy 21.png)
  // =========================================================
  if (screen === "createStory") {
    return (
      <div className="p-4 lg:p-6 max-w-xl mx-auto space-y-4">
        <div className="flex items-center justify-between">
          <button
            onClick={() => (step > 1 ? setStep((step - 1) as 1 | 2) : setScreen("create"))}
            className="p-2 rounded-xl bg-white/10"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div className="text-sm font-extrabold">
            {step === 1 ? "Create Story" : step === 2 ? "Edit Story" : "Publish Story"}
          </div>
          {step < 3 ? (
            <button
              onClick={() => setStep((step + 1) as 2 | 3)}
              className="px-4 py-1.5 rounded-full bg-gradient-to-r from-purple-600 to-pink-500 text-xs font-bold"
            >
              Next
            </button>
          ) : (
            <div className="w-12" />
          )}
        </div>

        {step === 1 && (
          <div className="space-y-4">
            <div className="relative h-80 rounded-3xl overflow-hidden border border-purple-400/35">
              <img src={storyPreviewUrl || previewImg} alt="Story" className="w-full h-full object-cover" />
              <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between">
                <label className="px-3 py-1.5 rounded-xl bg-black/65 text-xs font-bold cursor-pointer">
                  Upload Story
                  <input
                    type="file"
                    accept="image/*,video/*"
                    className="hidden"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (!f) return;
                      setStoryFile(f);
                      setStoryPreviewUrl(URL.createObjectURL(f));
                      setStep(2);
                    }}
                  />
                </label>
                <button
                  onClick={() => setStep(2)}
                  className="w-14 h-14 rounded-full border-4 border-white bg-pink-500"
                />
                <div className="w-14" />
              </div>
            </div>
            <div className="grid grid-cols-3 gap-2.5">
              {["Photo", "Video", "Story"].map((t) => (
                <button
                  key={t}
                  onClick={() => setStoryType(t)}
                  className={`p-3 rounded-2xl text-xs font-bold border ${
                    storyType === t ? "bg-purple-600/40 border-pink-400" : GLASS_CARD
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-4">
            <div className="relative h-80 rounded-3xl overflow-hidden border border-purple-400/35">
              <img src={previewImg} alt="Edit Story" className="w-full h-full object-cover" />
              <div className="absolute top-6 left-6 px-3 py-1.5 rounded-xl bg-gradient-to-r from-purple-600 to-pink-500 text-sm font-bold -rotate-6 shadow-lg">
                My Day ✨
              </div>
              <div className="absolute right-3 top-3 flex flex-col gap-2.5">
                {[
                  { icon: Type, lbl: "Text" },
                  { icon: Smile, lbl: "Sticker" },
                  { icon: Music, lbl: "Music" },
                  { icon: Sparkles, lbl: "Effects" },
                  { icon: PenTool, lbl: "Draw" },
                ].map(({ icon: Icon, lbl }) => (
                  <div key={lbl} className="flex flex-col items-center text-[10px]">
                    <div className="p-2 rounded-full bg-black/50">
                      <Icon className="w-4 h-4" />
                    </div>
                    <span>{lbl}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-3.5">
            <div className="space-y-2">
              <div className="text-xs font-bold text-purple-200">Story Visibility</div>
              <button
                onClick={() => setStoryVisibility("story")}
                className={`w-full p-3.5 rounded-2xl flex items-center gap-3 text-left border ${
                  storyVisibility === "story" ? "border-pink-400 bg-purple-600/30" : GLASS_CARD
                }`}
              >
                <Globe className="w-5 h-5 text-pink-400" />
                <div>
                  <div className="text-sm font-bold">Your Story</div>
                  <div className="text-[11px] text-purple-300/80">Visible for 24 hours</div>
                </div>
              </button>
              <button
                onClick={() => setStoryVisibility("close")}
                className={`w-full p-3.5 rounded-2xl flex items-center gap-3 text-left border ${
                  storyVisibility === "close" ? "border-pink-400 bg-purple-600/30" : GLASS_CARD
                }`}
              >
                <Users className="w-5 h-5 text-sky-400" />
                <div>
                  <div className="text-sm font-bold">Close Friends</div>
                  <div className="text-[11px] text-purple-300/80">Share with selected people</div>
                </div>
              </button>
            </div>

            <div className={`${GLASS_CARD} rounded-2xl divide-y divide-white/10 text-xs`}>
              <div className="p-3.5 flex items-center gap-2"><MapPin className="w-4 h-4 text-purple-300" /> Add Location</div>
              <div className="p-3.5 flex items-center gap-2"><AtSign className="w-4 h-4 text-purple-300" /> Mention People</div>
              <div className="p-3.5 flex items-center gap-2"><Link2 className="w-4 h-4 text-purple-300" /> Add Link (Optional)</div>
              <div className="p-3.5 flex items-center gap-2"><Music className="w-4 h-4 text-purple-300" /> Add Music</div>
            </div>

            <button
              onClick={() => {
                onPublishPost("Shared a new 24h Story ✨", "#story #radds", "Story");
                setStep(1);
              }}
              className={`w-full h-12 rounded-full text-sm flex items-center justify-center gap-2 ${GRADIENT_BTN}`}
            >
              <Send className="w-4 h-4" /> Share Story
            </button>
          </div>
        )}
      </div>
    );
  }

  return null;
}
