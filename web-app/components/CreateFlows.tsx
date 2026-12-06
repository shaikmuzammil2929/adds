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
} from "lucide-react";
import { GLASS_CARD, GRADIENT_BTN, ScreenId } from "../app/types";

interface CreateFlowsProps {
  screen: ScreenId;
  setScreen: (s: ScreenId) => void;
  onPublishPost: (caption: string, hashtags: string, type: string) => void;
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
  // REEL / VIDEO 3-STEP FLOW (image copy 19.png)
  // =========================================================
  if (screen === "createReel") {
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
            {step === 1 ? "Create Video" : step === 2 ? "Edit Video" : "Publish Video"}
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
              <img src={previewImg} alt="Camera" className="w-full h-full object-cover" />
              <div className="absolute top-3 left-3 p-1.5 rounded-full bg-black/50">
                <X className="w-4 h-4" onClick={() => setScreen("create")} />
              </div>
              <div className="absolute top-3 left-1/2 -translate-x-1/2 px-3 py-1 rounded-full bg-black/60 text-xs font-bold">
                00:00 / 03:00
              </div>
              <div className="absolute right-3 top-3 flex flex-col gap-3">
                {[
                  { icon: RotateCcw, lbl: "Flip" },
                  { icon: Zap, lbl: "Flash" },
                  { icon: Timer, lbl: "Timer" },
                  { icon: Grid, lbl: "Grid" },
                  { icon: Music, lbl: "Sound" },
                ].map(({ icon: Icon, lbl }) => (
                  <div key={lbl} className="flex flex-col items-center gap-0.5 text-[10px]">
                    <div className="p-2 rounded-full bg-black/50 backdrop-blur-md">
                      <Icon className="w-4 h-4" />
                    </div>
                    <span>{lbl}</span>
                  </div>
                ))}
              </div>
              <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between">
                <button
                  onClick={() => setStep(2)}
                  className="px-3 py-1.5 rounded-xl bg-black/55 text-xs flex items-center gap-1.5"
                >
                  <ImageIcon className="w-4 h-4" /> Gallery
                </button>
                <button
                  onClick={() => setStep(2)}
                  className="w-14 h-14 rounded-full border-4 border-white bg-pink-500 shadow-lg shadow-pink-500/50"
                />
                <div className="w-16" />
              </div>
            </div>

            <div className="space-y-2">
              <div className="text-xs font-bold text-purple-200">Create Type</div>
              <div className="grid grid-cols-3 gap-2.5">
                {[
                  { name: "Normal Video", sub: "Share a reel", icon: Film },
                  { name: "Campaign Video", sub: "Promote & earn", icon: Megaphone },
                  { name: "Earn Challenge", sub: "Join & win", icon: Trophy },
                ].map(({ name, sub, icon: Icon }) => (
                  <button
                    key={name}
                    onClick={() => setReelType(name)}
                    className={`p-3 rounded-2xl text-center space-y-1 border transition ${
                      reelType === name
                        ? "bg-purple-600/40 border-pink-400"
                        : `${GLASS_CARD}`
                    }`}
                  >
                    <Icon className="w-5 h-5 mx-auto text-pink-300" />
                    <div className="text-xs font-bold">{name}</div>
                    <div className="text-[10px] text-purple-300/70">{sub}</div>
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-4">
            <div className="relative h-72 rounded-3xl overflow-hidden border border-purple-400/35">
              <img src={previewImg} alt="Edit Video" className="w-full h-full object-cover" />
              <div className="absolute bottom-3 left-3 px-2.5 py-1 rounded bg-black/60 text-xs font-bold">
                0:00 / 2:47
              </div>
            </div>
            <div className={`${GLASS_CARD} rounded-2xl p-3 space-y-2`}>
              <div className="h-1.5 rounded-full bg-white/15 overflow-hidden">
                <div className="w-1/2 h-full bg-gradient-to-r from-purple-500 to-pink-500" />
              </div>
              <div className="flex justify-between text-[10px] text-purple-300">
                <span>00:00</span>
                <span>02:47</span>
              </div>
            </div>
            <div className="grid grid-cols-4 gap-2">
              {[
                { label: "Trim", icon: Scissors },
                { label: "Cover", icon: ImageIcon },
                { label: "Sound", icon: Music },
                { label: "Speed", icon: Gauge },
              ].map(({ label, icon: Icon }) => (
                <button
                  key={label}
                  className={`${GLASS_CARD} py-3 rounded-2xl flex flex-col items-center gap-1 text-xs`}
                >
                  <Icon className="w-5 h-5 text-pink-300" />
                  <span>{label}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-3.5">
            <div className={`${GLASS_CARD} rounded-2xl p-3 flex gap-3`}>
              <img src={previewImg} alt="Thumb" className="w-20 h-24 rounded-xl object-cover shrink-0" />
              <textarea
                rows={3}
                value={caption}
                onChange={(e) => setCaption(e.target.value)}
                placeholder="Tell your story..."
                className="flex-1 bg-transparent text-xs outline-none resize-none"
              />
            </div>

            <input
              type="text"
              value={hashtags}
              onChange={(e) => setHashtags(e.target.value)}
              placeholder="Add hashtags (e.g. #dance, #music)"
              className={`w-full h-11 px-4 rounded-xl ${GLASS_CARD} text-xs outline-none`}
            />

            <div className={`${GLASS_CARD} rounded-2xl divide-y divide-white/10 text-xs`}>
              <div className="p-3.5 flex justify-between">
                <span>Location</span>
                <input
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  className="bg-transparent text-right text-purple-200 outline-none"
                />
              </div>
              <div className="p-3.5 flex justify-between">
                <span>Audience</span>
                <span className="text-purple-200">Public (Everyone)</span>
              </div>
              <div className="p-3.5 flex justify-between">
                <span>Link to Campaign</span>
                <span className="text-pink-300">{reelType}</span>
              </div>
              <div className="p-3.5 flex items-center justify-between">
                <span>Paid Promotion (Disclosure)</span>
                <button
                  type="button"
                  onClick={() => setDisclosure((v) => !v)}
                  className={`px-3 py-1 rounded-full text-[10px] font-bold ${
                    disclosure ? "bg-emerald-500 text-black" : "bg-white/15"
                  }`}
                >
                  {disclosure ? "ON" : "OFF"}
                </button>
              </div>
            </div>

            <button
              onClick={() => {
                onPublishPost(caption || "New Reel created!", hashtags, "Reel");
                setStep(1);
              }}
              className={`w-full h-12 rounded-full text-sm flex items-center justify-center gap-2 ${GRADIENT_BTN}`}
            >
              <Send className="w-4 h-4" /> Publish Video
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
              <img src={previewImg} alt="Photo" className="w-full h-full object-cover" />
              <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between">
                <button onClick={() => setStep(2)} className="px-3 py-1.5 rounded-xl bg-black/55 text-xs">
                  Gallery
                </button>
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
              <img src={previewImg} alt="Photo" className="w-20 h-20 rounded-xl object-cover" />
              <textarea
                rows={3}
                value={caption}
                onChange={(e) => setCaption(e.target.value)}
                placeholder="Write a photo caption..."
                className="flex-1 bg-transparent text-xs outline-none resize-none"
              />
            </div>
            <button
              onClick={() => {
                onPublishPost(caption || "New Photo posted!", hashtags, "Photo");
                setStep(1);
              }}
              className={`w-full h-12 rounded-full text-sm flex items-center justify-center gap-2 ${GRADIENT_BTN}`}
            >
              <Send className="w-4 h-4" /> Publish Photo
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
              <img src={previewImg} alt="Story" className="w-full h-full object-cover" />
              <div className="absolute bottom-4 left-1/2 -translate-x-1/2">
                <button
                  onClick={() => setStep(2)}
                  className="w-14 h-14 rounded-full border-4 border-white bg-pink-500"
                />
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
