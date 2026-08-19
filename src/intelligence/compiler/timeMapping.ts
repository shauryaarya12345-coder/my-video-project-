import type { CutDecision } from "../types/plan";

/**
 * A contiguous span of the ORIGINAL source timeline that survives the cut
 * list, paired with where it lands on the OUTPUT (post-cut) timeline. This
 * is standard ripple-edit bookkeeping: removing dead air/fillers shortens
 * the timeline, so everything after a cut shifts earlier.
 */
export interface KeptRange {
  originalStartMs: number;
  originalEndMs: number;
  outputStartMs: number;
  outputEndMs: number;
}

/** Merges overlapping/adjacent "remove" cuts, then derives the surviving (kept) ranges and their output-time position. */
export const buildKeptRanges = (
  totalDurationMs: number,
  cuts: CutDecision[],
): KeptRange[] => {
  const removals = cuts
    .filter((c) => c.type === "remove")
    .map((c) => ({
      start: Math.max(0, c.startMs),
      end: Math.min(totalDurationMs, c.endMs),
    }))
    .filter((r) => r.end > r.start)
    .sort((a, b) => a.start - b.start);

  const merged: { start: number; end: number }[] = [];
  for (const removal of removals) {
    const last = merged[merged.length - 1];
    if (last && removal.start <= last.end) {
      last.end = Math.max(last.end, removal.end);
    } else {
      merged.push({ ...removal });
    }
  }

  const kept: KeptRange[] = [];
  let cursor = 0;
  let outputCursor = 0;
  for (const removal of merged) {
    if (removal.start > cursor) {
      const duration = removal.start - cursor;
      kept.push({
        originalStartMs: cursor,
        originalEndMs: removal.start,
        outputStartMs: outputCursor,
        outputEndMs: outputCursor + duration,
      });
      outputCursor += duration;
    }
    cursor = Math.max(cursor, removal.end);
  }
  if (cursor < totalDurationMs) {
    const duration = totalDurationMs - cursor;
    kept.push({
      originalStartMs: cursor,
      originalEndMs: totalDurationMs,
      outputStartMs: outputCursor,
      outputEndMs: outputCursor + duration,
    });
  }

  return kept;
};

export const totalOutputDurationMs = (keptRanges: KeptRange[]): number =>
  keptRanges.length > 0 ? keptRanges[keptRanges.length - 1].outputEndMs : 0;

/**
 * Maps a timestamp on the ORIGINAL timeline to where it lands on the OUTPUT
 * timeline. A timestamp that fell inside a removed range has no exact
 * output position — it snaps to the start of the next surviving range (or
 * the very end, if nothing survives after it).
 */
export const mapOriginalMsToOutputMs = (
  originalMs: number,
  keptRanges: KeptRange[],
): number | null => {
  for (const range of keptRanges) {
    if (
      originalMs >= range.originalStartMs &&
      originalMs <= range.originalEndMs
    ) {
      return range.outputStartMs + (originalMs - range.originalStartMs);
    }
  }
  const next = keptRanges.find((r) => r.originalStartMs >= originalMs);
  if (next) return next.outputStartMs;
  const previous = [...keptRanges]
    .reverse()
    .find((r) => r.originalEndMs <= originalMs);
  return previous ? previous.outputEndMs : null;
};

export const msToFrames = (ms: number, fps: number): number =>
  Math.round((ms / 1000) * fps);
