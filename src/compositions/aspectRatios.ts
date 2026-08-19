export const ASPECT_RATIOS = {
  youtube: { width: 1920, height: 1080, label: "16:9 — YouTube" },
  reels: { width: 1080, height: 1920, label: "9:16 — Reels / Shorts / TikTok" },
  square: { width: 1080, height: 1080, label: "1:1 — Square social" },
  portrait: { width: 1080, height: 1350, label: "4:5 — Instagram portrait" },
} as const;

export type AspectRatioName = keyof typeof ASPECT_RATIOS;
