/**
 * Node-only asset validation. Checks a manifest's declared files against the
 * real filesystem *before* a render starts, so failures surface as a clear
 * report instead of a raw Remotion/ffmpeg error mid-render.
 *
 * Like src/intelligence/**, this module uses node:fs and must never be
 * imported from Root.tsx or any composition/component reachable from the
 * browser bundle — it's a CLI/tooling module only (used by
 * scripts/preflight.ts and scripts/validate-assets.ts).
 */
import { accessSync, constants, existsSync, statSync } from "node:fs";
import { extname, join } from "node:path";
import type { AssetManifest, AssetManifestEntry, AssetType } from "./manifest";

const SUPPORTED_EXTENSIONS: Record<AssetType, string[]> = {
  audio: [".mp3", ".wav", ".m4a", ".aac", ".ogg"],
  music: [".mp3", ".wav", ".m4a", ".aac", ".ogg"],
  sfx: [".mp3", ".wav", ".m4a", ".aac", ".ogg"],
  image: [".png", ".jpg", ".jpeg", ".webp", ".gif", ".svg"],
  video: [".mp4", ".mov", ".webm", ".mkv"],
  font: [".ttf", ".otf", ".woff", ".woff2"],
  broll: [".mp4", ".mov", ".webm", ".mkv", ".png", ".jpg", ".jpeg"],
};

export interface AssetIssue {
  entry: AssetManifestEntry;
  /** Human-readable, actionable — safe to print directly, never a raw Node error. */
  message: string;
}

export interface AssetValidationResult {
  valid: boolean;
  missing: AssetIssue[];
  invalid: AssetIssue[];
  warnings: AssetIssue[];
}

const describeAsset = (entry: AssetManifestEntry, publicDir: string): string =>
  `${entry.type} asset "${entry.id}" — expected at ${join(publicDir, entry.path)}`;

/**
 * Validates one manifest against the filesystem.
 *
 * `publicDir` should be the project's Remotion `public/` directory (relative
 * or absolute; resolved with `path.join`, no assumptions about cwd beyond
 * what the caller passes in — never hardcode a machine-specific path here).
 */
export const validateAssets = (
  manifest: AssetManifest,
  { publicDir }: { publicDir: string },
): AssetValidationResult => {
  const missing: AssetIssue[] = [];
  const invalid: AssetIssue[] = [];
  const warnings: AssetIssue[] = [];

  for (const entry of manifest) {
    // A trailing-slash path (e.g. "assets/broll/") declares a directory, not a file —
    // its own contents are validated by whichever feature reads it (e.g. broll.ts).
    if (entry.path.endsWith("/")) {
      const dirPath = join(publicDir, entry.path);
      if (!existsSync(dirPath)) {
        const issue: AssetIssue = {
          entry,
          message: `Missing directory: ${dirPath} — ${entry.description} Create the directory (it can stay empty) or update the path in the manifest.`,
        };
        if (entry.required) missing.push(issue);
        else warnings.push(issue);
      }
      continue;
    }

    const fullPath = join(publicDir, entry.path);

    if (!existsSync(fullPath)) {
      const issue: AssetIssue = {
        entry,
        message:
          `Missing asset: ${fullPath} — ${entry.description} ` +
          `Add the file at the path above, or replace the asset reference in the project configuration.`,
      };
      if (entry.required) {
        missing.push(issue);
      } else {
        warnings.push(issue);
      }
      continue;
    }

    let stat;
    try {
      stat = statSync(fullPath);
    } catch (err) {
      invalid.push({
        entry,
        message: `Could not read file stats for ${fullPath}: ${err instanceof Error ? err.message : String(err)}`,
      });
      continue;
    }

    if (!stat.isFile()) {
      invalid.push({
        entry,
        message: `${fullPath} exists but is not a regular file (${describeAsset(entry, publicDir)}).`,
      });
      continue;
    }

    if (stat.size === 0) {
      invalid.push({
        entry,
        message: `${fullPath} is a 0-byte file — ${entry.description} Replace it with a real asset.`,
      });
      continue;
    }

    try {
      accessSync(fullPath, constants.R_OK);
    } catch {
      invalid.push({
        entry,
        message: `${fullPath} exists but is not readable (check file permissions).`,
      });
      continue;
    }

    const ext = extname(fullPath).toLowerCase();
    const allowed = SUPPORTED_EXTENSIONS[entry.type];
    if (!allowed.includes(ext)) {
      warnings.push({
        entry,
        message:
          `${fullPath} has extension "${ext}", which is unusual for a "${entry.type}" asset ` +
          `(expected one of: ${allowed.join(", ")}). It may still work, but double-check the file.`,
      });
    }
  }

  return {
    valid: missing.length === 0 && invalid.length === 0,
    missing,
    invalid,
    warnings,
  };
};

/** Formats an `AssetValidationResult` as readable, ✓/✗-style CLI text. Never prints raw stack traces. */
export const formatAssetValidationResult = (result: AssetValidationResult): string => {
  const lines: string[] = [];
  if (result.valid && result.warnings.length === 0) {
    lines.push("  ✓ All assets present and valid.");
    return lines.join("\n");
  }
  for (const issue of result.missing) {
    lines.push(`  ✗ ${issue.message}`);
  }
  for (const issue of result.invalid) {
    lines.push(`  ✗ ${issue.message}`);
  }
  for (const issue of result.warnings) {
    lines.push(`  ⚠ ${issue.message}`);
  }
  return lines.join("\n");
};
