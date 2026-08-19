import { readdirSync } from "node:fs";
import { join } from "node:path";
import type { BrollOpportunity } from "../types/semantic";
import type { SegmentAnalysis } from "../types/semantic";

const MEDIA_EXTENSIONS = new Set([
  ".mp4",
  ".mov",
  ".webm",
  ".jpg",
  ".jpeg",
  ".png",
  ".gif",
  ".svg",
]);

const extnameLower = (filename: string) => {
  const dot = filename.lastIndexOf(".");
  return dot === -1 ? "" : filename.slice(dot).toLowerCase();
};

/** Phase 8 — collects the b-roll opportunities the semantic analysis already attached to segments. */
export const collectBrollOpportunities = (
  segments: SegmentAnalysis[],
): BrollOpportunity[] =>
  segments.flatMap((s) => (s.brollOpportunity ? [s.brollOpportunity] : []));

/**
 * Node-only: matches each opportunity's subject/keywords against real
 * filenames under `assetsDir` (e.g. "public/broll"). Only sets
 * `matchedAssetPath` when a real file is found on disk — if the directory
 * doesn't exist yet, or nothing matches, opportunities pass through
 * unchanged (an explicit "no footage available" signal for the compiler /
 * QA to surface, never a fabricated path).
 */
export const matchBrollAssets = (
  opportunities: BrollOpportunity[],
  assetsDir: string,
): BrollOpportunity[] => {
  let files: string[] = [];
  try {
    files = readdirSync(assetsDir).filter((f) =>
      MEDIA_EXTENSIONS.has(extnameLower(f)),
    );
  } catch {
    return opportunities;
  }

  return opportunities.map((opportunity) => {
    const needles = [opportunity.subject, ...opportunity.keywords]
      .filter(Boolean)
      .map((k) => k.toLowerCase());
    const match = files.find((file) =>
      needles.some((needle) => file.toLowerCase().includes(needle)),
    );
    return match
      ? { ...opportunity, matchedAssetPath: join(assetsDir, match) }
      : opportunity;
  });
};
