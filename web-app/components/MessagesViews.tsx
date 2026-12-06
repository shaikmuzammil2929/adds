"use client";

import React, { useState } from "react";
import {
  Search,
  SlidersHorizontal,
  Camera,
  Video,
  Heart,
  ArrowLeft,
  Phone,
  MoreVertical,
  Send,
  Mic,
  Image as ImageIcon,
  Users,
  Plus,
  Play,
} from "lucide-react";
import { ChatThread, GLASS_CARD, GRADIENT_BTN, ScreenId } from "../app/types";

interface MessagesViewsProps {
  chats: ChatThread[];
  setChats: React.Dispatch<React.SetStateAction<ChatThread[]>>;
  setScreen: (s: ScreenId) => void;
}

export function MessagesViews({ chats, setChats, setScreen }: MessagesViewsProps) {
  const [subView, setSubView] = useState<"list" | "chat" | "new">("list");
  const [filter, setFilter] = useState<"all" | "unread" | "requests">("all");
  const [query, setQuery] = useState("");
  const [activeId, setActiveId] = useState<string | null>(null);
  const [input, setInput] = useState("");
  const [selectedPeople, setSelectedPeople] = useState<string[]>([]);

  const unreadTotal = chats.filter((c) => c.unread > 0).length;
  const visibleChats = chats.filter((c) => {
    if (filter === "unread" && c.unread === 0) return false;
    if (filter === "requests" && !c.isRequest) return false;
    if (query.trim() && !c.name.toLowerCase().includes(query.toLowerCase())) return false;
    return true;
  });

  const activeChat = chats.find((c) => c.id === activeId) || null;

  const sendMsg = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeId || !input.trim()) return;
    setChats((prev) =>
      prev.map((c) =>
        c.id === activeId
          ? {
              ...c,
              unread: 0,
              time: "Just now",
              messages: [...c.messages, { sender: "me", text: input.trim(), time: "Just now" }],
            }
          : c
      )
    );
    setInput("");
  };

  // =========================================================
  // INTERNAL CHAT VIEW (image copy 22.png middle)
  // =========================================================
  if (subView === "chat" && activeChat) {
    return (
      <div className="p-4 max-w-2xl mx-auto h-[calc(100dvh-140px)] flex flex-col justify-between space-y-3">
        <div className={`${GLASS_CARD} rounded-2xl px-3.5 py-2.5 flex items-center justify-between`}>
          <div className="flex items-center gap-3">
            <button onClick={() => setSubView("list")} className="p-1.5 rounded-xl bg-white/10">
              <ArrowLeft className="w-4 h-4" />
            </button>
            <img src={activeChat.avatar} alt={activeChat.name} className="w-9 h-9 rounded-full object-cover" />
            <div>
              <div className="text-sm font-bold">{activeChat.name}</div>
              <div className="text-[11px] text-emerald-400">● {activeChat.online ? "Online" : "Active recently"}</div>
            </div>
          </div>
          <div className="flex items-center gap-2 text-purple-200">
            <button onClick={() => setScreen("live")} className="p-2 rounded-full hover:bg-white/10">
              <Phone className="w-4 h-4" />
            </button>
            <button onClick={() => setScreen("live")} className="p-2 rounded-full hover:bg-white/10">
              <Video className="w-4 h-4" />
            </button>
            <MoreVertical className="w-4 h-4" />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto space-y-3 px-1">
          <div className="text-center">
            <span className="px-3 py-1 rounded-full bg-white/10 text-[10px] text-purple-200">Today</span>
          </div>
          {activeChat.messages.map((m, i) => (
            <div key={i} className={`flex flex-col ${m.sender === "me" ? "items-end" : "items-start"}`}>
              <div
                className={`max-w-[82%] px-3.5 py-2.5 rounded-2xl text-xs sm:text-sm space-y-2 ${
                  m.sender === "me"
                    ? "bg-gradient-to-r from-[#A855F7] to-[#EC4899] text-white"
                    : `${GLASS_CARD} text-purple-100`
                }`}
              >
                <p>{m.text}</p>
                {m.reelThumb && (
                  <div className="relative h-32 w-48 rounded-xl overflow-hidden border border-white/20">
                    <img src={m.reelThumb} alt="Shared reel" className="w-full h-full object-cover" />
                    <div className="absolute inset-0 flex items-center justify-center bg-black/30">
                      <Play className="w-7 h-7 fill-white text-white" />
                    </div>
                  </div>
                )}
              </div>
              <span className="text-[10px] text-purple-300/60 mt-1">{m.time}</span>
            </div>
          ))}
        </div>

        <form onSubmit={sendMsg} className={`${GLASS_CARD} rounded-full px-3 py-1.5 flex items-center gap-2`}>
          <button type="button" onClick={() => setScreen("createReel")} className="p-1.5 text-purple-300">
            <Camera className="w-4 h-4" />
          </button>
          <button type="button" onClick={() => setScreen("createPhoto")} className="p-1.5 text-purple-300">
            <ImageIcon className="w-4 h-4" />
          </button>
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Type a message..."
            className="flex-1 bg-transparent text-xs sm:text-sm outline-none"
          />
          <Mic className="w-4 h-4 text-purple-300" />
          <button type="submit" className={`w-9 h-9 rounded-full flex items-center justify-center ${GRADIENT_BTN}`}>
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>
    );
  }

  // =========================================================
  // NEW MESSAGE SCREEN (image copy 22.png right)
  // =========================================================
  if (subView === "new") {
    return (
      <div className="p-4 max-w-2xl mx-auto space-y-4">
        <div className="flex items-center gap-3">
          <button onClick={() => setSubView("list")} className="p-2 rounded-xl bg-white/10">
            <ArrowLeft className="w-4 h-4" />
          </button>
          <h2 className="text-lg font-extrabold">New Message</h2>
        </div>

        <div className={`${GLASS_CARD} rounded-full px-4 h-11 flex items-center gap-2`}>
          <Search className="w-4 h-4 text-purple-300" />
          <input
            type="text"
            placeholder="Search people or creators..."
            className="bg-transparent text-xs w-full outline-none"
          />
        </div>

        <button className={`${GLASS_CARD} w-full rounded-2xl p-3.5 flex items-center justify-between`}>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-purple-600/30 flex items-center justify-center">
              <Users className="w-5 h-5 text-purple-300" />
            </div>
            <div className="text-left">
              <div className="text-sm font-bold">New Group</div>
              <div className="text-[11px] text-purple-300/75">Chat with multiple people</div>
            </div>
          </div>
          <span className="text-purple-300">›</span>
        </button>

        <div className="text-xs font-bold text-purple-200">Suggested</div>
        <div className="space-y-2">
          {chats.map((c) => {
            const checked = selectedPeople.includes(c.id);
            return (
              <button
                key={c.id}
                onClick={() =>
                  setSelectedPeople((prev) =>
                    prev.includes(c.id) ? prev.filter((x) => x !== c.id) : [...prev, c.id]
                  )
                }
                className={`${GLASS_CARD} w-full rounded-2xl p-3 flex items-center justify-between`}
              >
                <div className="flex items-center gap-3">
                  <img src={c.avatar} alt={c.name} className="w-10 h-10 rounded-full object-cover" />
                  <div className="text-left">
                    <div className="text-sm font-bold">{c.name}</div>
                    <div className="text-[11px] text-purple-300/75">{c.followers}</div>
                  </div>
                </div>
                <div
                  className={`w-5 h-5 rounded-full border-2 ${
                    checked ? "bg-pink-500 border-pink-500" : "border-purple-400/50"
                  }`}
                />
              </button>
            );
          })}
        </div>

        <button
          onClick={() => {
            setActiveId(selectedPeople[0] || chats[0].id);
            setSubView("chat");
          }}
          className={`w-full h-12 rounded-full text-sm ${GRADIENT_BTN}`}
        >
          Start Chat ({selectedPeople.length})
        </button>
      </div>
    );
  }

  // =========================================================
  // MESSAGES LIST (image copy 22.png left)
  // =========================================================
  return (
    <div className="p-4 max-w-2xl mx-auto space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-black">Messages</h2>
        <button
          onClick={() => setSubView("new")}
          className="px-3 py-1.5 rounded-full bg-gradient-to-r from-purple-600 to-pink-500 text-xs font-bold flex items-center gap-1"
        >
          <Plus className="w-3.5 h-3.5" /> New
        </button>
      </div>

      <div className={`${GLASS_CARD} rounded-full px-4 h-10 flex items-center gap-2`}>
        <Search className="w-4 h-4 text-purple-300" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search messages..."
          className="bg-transparent text-xs w-full outline-none"
        />
        <SlidersHorizontal className="w-4 h-4 text-purple-300" />
      </div>

      <div className="flex gap-2">
        {[
          { key: "all", label: "All" },
          { key: "unread", label: `Unread (${unreadTotal})` },
          { key: "requests", label: "Requests" },
        ].map((t) => (
          <button
            key={t.key}
            onClick={() => setFilter(t.key as any)}
            className={`px-4 py-1.5 rounded-full text-xs font-semibold ${
              filter === t.key ? GRADIENT_BTN : GLASS_CARD
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div className="space-y-2.5">
        {visibleChats.map((chat) => (
          <button
            key={chat.id}
            onClick={() => {
              setActiveId(chat.id);
              setChats((prev) => prev.map((c) => (c.id === chat.id ? { ...c, unread: 0 } : c)));
              setSubView("chat");
            }}
            className={`${GLASS_CARD} w-full rounded-2xl p-3 flex items-center justify-between text-left hover:border-pink-400/50 transition`}
          >
            <div className="flex items-center gap-3 min-w-0">
              <div className="relative shrink-0">
                <img src={chat.avatar} alt={chat.name} className="w-11 h-11 rounded-full object-cover" />
                {chat.online && (
                  <span className="absolute bottom-0 right-0 w-3 h-3 rounded-full bg-emerald-400 border-2 border-[#160C35]" />
                )}
              </div>
              <div className="min-w-0">
                <div className="text-sm font-bold truncate">{chat.name}</div>
                <div className="text-xs text-purple-300/80 truncate">
                  {chat.messages[chat.messages.length - 1]?.text}
                </div>
              </div>
            </div>
            <div className="text-right space-y-1 shrink-0 ml-2">
              <div className="text-[10px] text-purple-300/60">{chat.time}</div>
              {chat.unread > 0 && (
                <span className="inline-block px-2 py-0.5 rounded-full bg-pink-500 text-[10px] font-bold">
                  {chat.unread}
                </span>
              )}
            </div>
          </button>
        ))}
      </div>

      <div className={`${GLASS_CARD} rounded-2xl p-3.5 space-y-2.5`}>
        <div className="text-xs font-bold text-purple-200">Quick Actions</div>
        <div className="grid grid-cols-3 gap-2.5">
          <button onClick={() => setScreen("createReel")} className="py-3 rounded-xl bg-white/5 hover:bg-white/10 flex flex-col items-center gap-1 text-[11px]">
            <Camera className="w-4 h-4 text-purple-300" /> Camera
          </button>
          <button onClick={() => setScreen("live")} className="py-3 rounded-xl bg-white/5 hover:bg-white/10 flex flex-col items-center gap-1 text-[11px]">
            <Video className="w-4 h-4 text-sky-300" /> Video Call
          </button>
          <button onClick={() => setScreen("home")} className="py-3 rounded-xl bg-white/5 hover:bg-white/10 flex flex-col items-center gap-1 text-[11px]">
            <Heart className="w-4 h-4 text-pink-400" /> Send Hearts
          </button>
        </div>
      </div>
    </div>
  );
}
