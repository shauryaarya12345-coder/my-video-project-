/**
 * `npm run preflight` — checks everything about the local environment that a
 * render depends on, and prints a readable ✓/✗ report *before* you spend
 * time running a real render.
 *
 * Every check here is a real filesystem/version check against the packages
 * actually installed in this repo (remotion@4.0.513 at the time this was
 * written) — nothing here invents commands or paths. In particular the
 * "browser" check reads Remotion's own download-cache convention
 * (node_modules/.remotion/<chrome-mode>/<platform>/...), which is exactly
 * where `@remotion/renderer`'s BrowserFetcher looks — see
 * node_modules/@remotion/renderer/dist/browser/get-download-destination.js
 * and BrowserFetcher.js if you want to verify this yourself after `npm install`.
 *
 * This script never downloads anything and never starts a browser — it only
 * reads the filesystem, so it's always safe to run, including inside a
 * network-restricted sandbox.
 */
import { existsSync, readFileSync, statSync } from "node:fs";
import { platform as osPlatform, arch as osArch } from "node:os";
import { join } from "node:path";
import { ALL_MANIFESTS, validateAssets } from "../src/assets";

type CheckResult = { ok: boolean; warn?: boolean; label: string; detail: string };

const results: CheckResult[] = [];
const check = (label: string, fn: () => { ok: boolean; warn?: boolean; detail: string }) => {
  try {
    const r = fn();
    results.push({ label, ok: r.ok, warn: r.warn, detail: r.detail });
  } catch (err) {
    results.push({
      label,
      ok: false,
      detail: `threw an error while checking: ${err instanceof Error ? err.message : String(err)}`,
    });
  }
};

const readJson = (path: string): Record<string, unknown> | null => {
  if (!existsSync(path)) return null;
  try {
    return JSON.parse(readFileSync(path, "utf-8"));
  } catch {
    return null;
  }
};

// ---------------------------------------------------------------------------
// 1. Node environment
// ---------------------------------------------------------------------------
check("Node.js environment", () => {
  const version = process.version; // e.g. "v22.22.2"
  const major = parseInt(version.slice(1).split(".")[0], 10);
  if (major < 18) {
    return { ok: false, detail: `Node ${version} detected — Remotion 4.x requires Node 18 or newer. Install a newer Node from https://nodejs.org.` };
  }
  return { ok: true, detail: `Node ${version} (${osPlatform()}/${osArch()})` };
});

// ---------------------------------------------------------------------------
// 2. Dependencies installed
// ---------------------------------------------------------------------------
check("Dependencies installed", () => {
  if (!existsSync("node_modules")) {
    return { ok: false, detail: `node_modules/ not found. Run "npm install" first.` };
  }
  const pkg = readJson("package.json");
  if (!pkg) return { ok: false, detail: `package.json not found or unreadable.` };
  const deps = { ...(pkg.dependencies as Record<string, string> | undefined), ...(pkg.devDependencies as Record<string, string> | undefined) };
  const missing = Object.keys(deps ?? {}).filter((name) => !existsSync(join("node_modules", ...name.split("/"))));
  if (missing.length > 0) {
    return {
      ok: false,
      detail: `${missing.length} declared package(s) not installed: ${missing.slice(0, 5).join(", ")}${missing.length > 5 ? ", ..." : ""}. Run "npm install".`,
    };
  }
  return { ok: true, detail: `All ${Object.keys(deps ?? {}).length} declared dependencies are present in node_modules/.` };
});

// ---------------------------------------------------------------------------
// 3. Remotion version
// ---------------------------------------------------------------------------
check("Remotion version", () => {
  const remotionPkg = readJson(join("node_modules", "remotion", "package.json"));
  if (!remotionPkg) {
    return { ok: false, detail: `remotion package not found in node_modules. Run "npm install".` };
  }
  const cliPkg = readJson(join("node_modules", "@remotion", "cli", "package.json"));
  const rendererPkg = readJson(join("node_modules", "@remotion", "renderer", "package.json"));
  const versions = [remotionPkg.version, cliPkg?.version, rendererPkg?.version].filter(Boolean);
  const allMatch = new Set(versions).size === 1;
  if (!allMatch) {
    return {
      ok: false,
      detail: `Version mismatch across Remotion packages: remotion=${remotionPkg.version}, @remotion/cli=${cliPkg?.version}, @remotion/renderer=${rendererPkg?.version}. Run "npx remotion upgrade" or reinstall.`,
    };
  }
  return { ok: true, detail: `remotion@${remotionPkg.version} (consistent across remotion, @remotion/cli, @remotion/renderer).` };
});

// ---------------------------------------------------------------------------
// 4. Browser availability (the actual sandbox blocker — checked without downloading)
// ---------------------------------------------------------------------------
const remotionBrowserPlatform = (): string => {
  switch (osPlatform()) {
    case "darwin":
      return osArch() === "arm64" ? "mac-arm64" : "mac-x64";
    case "linux":
      return osArch() === "arm64" ? "linux-arm64" : "linux64";
    case "win32":
      return "win64";
    default:
      return "unknown";
  }
};

const SYSTEM_BROWSER_HINTS: Record<string, string[]> = {
  win32: [
    "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
    "C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe",
    "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe",
  ],
  darwin: [
    "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
    "/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge",
  ],
  linux: ["/usr/bin/google-chrome", "/usr/bin/chromium-browser", "/usr/bin/chromium"],
};

check("Render browser (Chrome Headless Shell)", () => {
  const platform = remotionBrowserPlatform();
  const cacheDir = join("node_modules", ".remotion", "chrome-headless-shell", platform);
  if (existsSync(cacheDir)) {
    return { ok: true, detail: `Found a Remotion-managed browser cache at ${cacheDir}. No download needed.` };
  }

  const hints = SYSTEM_BROWSER_HINTS[osPlatform()] ?? [];
  const foundSystemBrowser = hints.find((p) => existsSync(p));

  const explicitConfigured = existsSync("remotion.config.ts") && readFileSync("remotion.config.ts", "utf-8").includes("setBrowserExecutable");

  if (explicitConfigured) {
    return {
      ok: true,
      detail: `remotion.config.ts calls Config.setBrowserExecutable(...) — rendering will use that browser instead of downloading one.`,
    };
  }

  if (foundSystemBrowser) {
    return {
      ok: false,
      warn: true,
      detail:
        `No Remotion-managed browser cache yet at ${cacheDir}. Remotion will try to download Chrome Headless Shell on first render, ` +
        `which needs internet access. A system browser was found at "${foundSystemBrowser}" — to skip the download entirely, add ` +
        `Config.setBrowserExecutable("${foundSystemBrowser}") to remotion.config.ts, or pass --browser-executable="${foundSystemBrowser}" to the render command.`,
    };
  }

  return {
    ok: false,
    detail:
      `No Remotion-managed browser cache at ${cacheDir}, and no system Chrome/Edge found at the usual install locations. ` +
      `The first render will attempt to download Chrome Headless Shell from remotion.media, which requires unrestricted internet access ` +
      `(this fails inside network-sandboxed environments — see WINDOWS_SETUP.md). On a normal machine with internet access this download ` +
      `happens automatically and only once.`,
  };
});

// ---------------------------------------------------------------------------
// 5. Assets
// ---------------------------------------------------------------------------
check("Local assets", () => {
  let anyMissing = false;
  let anyWarning = false;
  const parts: string[] = [];
  for (const [name, manifest] of Object.entries(ALL_MANIFESTS)) {
    const result = validateAssets(manifest, { publicDir: "public" });
    if (!result.valid) anyMissing = true;
    if (result.warnings.length > 0) anyWarning = true;
    parts.push(`${name}: ${result.missing.length} missing, ${result.invalid.length} invalid, ${result.warnings.length} warning(s)`);
  }
  if (anyMissing) {
    return { ok: false, detail: `${parts.join(" | ")}. Run "npm run validate-assets" for details.` };
  }
  return { ok: true, warn: anyWarning, detail: `${parts.join(" | ")}. Run "npm run validate-assets" for details.` };
});

// ---------------------------------------------------------------------------
// 6. Fonts
// ---------------------------------------------------------------------------
check("Fonts", () => {
  const localFontsDir = join("public", "assets", "fonts");
  const hasLocalFonts = existsSync(localFontsDir);
  return {
    ok: true,
    warn: true,
    detail:
      `This project's typography (src/text/fonts.ts) loads Google Fonts (@remotion/google-fonts), which fetches font files ` +
      `over the network the first time Chrome renders a frame using them. This needs internet access once (results are cached by Chrome). ` +
      `${hasLocalFonts ? `Local fallback directory ${localFontsDir} exists — drop .ttf/.otf/.woff2 files there and wire them up via @remotion/fonts' loadFont() for a fully offline setup.` : `No local font files found in ${localFontsDir}.`}`,
  };
});

// ---------------------------------------------------------------------------
// 7. Project configuration
// ---------------------------------------------------------------------------
check("Project configuration", () => {
  const missing = ["remotion.config.ts", "tsconfig.json", "src/Root.tsx", "src/index.ts"].filter((f) => !existsSync(f));
  if (missing.length > 0) {
    return { ok: false, detail: `Missing expected project file(s): ${missing.join(", ")}.` };
  }
  return { ok: true, detail: `remotion.config.ts, tsconfig.json, src/Root.tsx, src/index.ts all present.` };
});

// ---------------------------------------------------------------------------
// 8. Output directory
// ---------------------------------------------------------------------------
check("Output directory", () => {
  // Remotion creates "out/" on demand; we only check it isn't blocked by an existing non-directory file.
  if (existsSync("out")) {
    const stat = statSync("out");
    if (!stat.isDirectory()) {
      return { ok: false, detail: `"out" exists but is not a directory — remove or rename it before rendering.` };
    }
    return { ok: true, detail: `out/ already exists and is a directory.` };
  }
  return { ok: true, detail: `out/ does not exist yet — Remotion will create it automatically on first render.` };
});

// ---------------------------------------------------------------------------
// 9. Environment variables (all optional for basic operation)
// ---------------------------------------------------------------------------
check("Environment variables", () => {
  const hasOpenAi = Boolean(process.env.OPENAI_API_KEY);
  const hasAnthropic = Boolean(process.env.ANTHROPIC_API_KEY);
  return {
    ok: true,
    warn: !hasOpenAi || !hasAnthropic,
    detail:
      `OPENAI_API_KEY: ${hasOpenAi ? "set" : "not set (OK — only needed for \"npm run transcribe\", i.e. real Whisper transcription; Studio, rendering, and manually-supplied transcripts work without it)"}. ` +
      `ANTHROPIC_API_KEY: ${hasAnthropic ? "set" : "not set (OK — only needed for src/intelligence/semantic/anthropicProvider.ts headless use; the heuristic provider and reasoning inside Claude Code both work without it)"}.`,
  };
});

// ---------------------------------------------------------------------------
// Report
// ---------------------------------------------------------------------------
console.log("Remotion project preflight check\n" + "=".repeat(40));
let hasHardFailure = false;
for (const r of results) {
  const icon = r.ok ? (r.warn ? "⚠" : "✓") : "✗";
  if (!r.ok) hasHardFailure = true;
  console.log(`${icon} ${r.label}`);
  console.log(`    ${r.detail}`);
}
console.log("=".repeat(40));
if (hasHardFailure) {
  console.log("NOT READY — resolve the ✗ items above before rendering.");
  process.exit(1);
} else {
  console.log("READY TO RENDER" + (results.some((r) => r.warn) ? " (with warnings — see ⚠ items above)" : ""));
}
