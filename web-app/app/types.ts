export type ScreenId =
  | "splash"
  | "auth"
  | "home"
  | "explore"
  | "reels"
  | "places"
  | "create"
  | "createReel"
  | "createPhoto"
  | "createStory"
  | "live"
  | "messages"
  | "notifications"
  | "profile"
  | "editProfile"
  | "myProfileHub"
  | "settings"
  | "quickActions"
  | "creatorHub"
  | "earnings"
  | "coins"
  | "shop"
  | "affiliate"
  | "aiStudio"
  | "promotions"
  | "influencerHub"
  | "businessHub";

export const GLASS_CARD =
  "bg-[#160C35]/75 backdrop-blur-xl border border-purple-400/25 shadow-[0_8px_32px_rgba(124,58,237,0.18)]";

export const GRADIENT_BTN =
  "bg-gradient-to-r from-[#7C3AED] via-[#A855F7] to-[#EC4899] text-white font-semibold shadow-lg shadow-pink-500/25 hover:opacity-95 transition";

export interface PostItem {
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
  videoUrl?: string;
  audioUrl?: string;
  filterStyle?: string;
  viewsLabel: string;
}

export interface ChatMessage {
  sender: "me" | "them";
  text: string;
  time: string;
  reelThumb?: string;
}

export interface ChatThread {
  id: string;
  name: string;
  followers: string;
  avatar: string;
  online: boolean;
  time: string;
  unread: number;
  isRequest?: boolean;
  messages: ChatMessage[];
}

export interface NotificationItem {
  id: string;
  title: string;
  desc: string;
  time: string;
  unread: boolean;
}
