export type UploadKind = "background" | "audio" | "avatar" | "cursor" | "banner" | "cover" | "crewLogo" | "crewBanner";

const MB = 1024 * 1024;

/** Largest file the backup upload (through our server) can take: Vercel functions accept ~4.5 MB bodies. */
export const DIRECT_MAX = 4 * MB;

export const UPLOAD_RULES: Record<UploadKind, { types: string[]; maxBytes: number; accept: string }> = {
  background: {
    types: ["image/jpeg", "image/png", "image/gif", "image/webp", "video/mp4", "video/webm"],
    maxBytes: 25 * MB,
    accept: "image/jpeg,image/png,image/gif,image/webp,video/mp4,video/webm",
  },
  audio: {
    types: ["audio/mpeg", "audio/mp3", "audio/ogg", "audio/wav", "audio/x-wav", "audio/wave", "audio/mp4", "audio/x-m4a", "audio/aac"],
    maxBytes: 10 * MB,
    accept: "audio/mpeg,audio/ogg,audio/wav,audio/mp4,audio/x-m4a,audio/aac,.mp3,.m4a",
  },
  avatar: {
    types: ["image/jpeg", "image/png", "image/gif", "image/webp"],
    maxBytes: 5 * MB,
    accept: "image/jpeg,image/png,image/gif,image/webp",
  },
  banner: {
    types: ["image/jpeg", "image/png", "image/gif", "image/webp"],
    maxBytes: 8 * MB,
    accept: "image/jpeg,image/png,image/gif,image/webp",
  },
  cover: {
    types: ["image/jpeg", "image/png", "image/gif", "image/webp"],
    maxBytes: 2 * MB,
    accept: "image/jpeg,image/png,image/gif,image/webp",
  },
  crewLogo: {
    types: ["image/jpeg", "image/png", "image/gif", "image/webp"],
    maxBytes: 3 * MB,
    accept: "image/jpeg,image/png,image/gif,image/webp",
  },
  crewBanner: {
    types: ["image/jpeg", "image/png", "image/gif", "image/webp"],
    maxBytes: 8 * MB,
    accept: "image/jpeg,image/png,image/gif,image/webp",
  },
  cursor: {
    types: ["image/png", "image/gif", "image/x-icon", "image/vnd.microsoft.icon", "image/webp"],
    maxBytes: 1 * MB,
    accept: "image/png,image/gif,image/webp,.cur,.ico",
  },
};
