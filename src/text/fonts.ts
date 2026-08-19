/**
 * Curated Google Fonts for the typography presets, loaded via @remotion/google-fonts.
 * Fonts are fetched over the network at runtime (Studio/render), the first time Chrome
 * renders a frame that uses them — add more here as needed: https://www.remotion.dev/docs/fonts.
 *
 * Every font-family value below carries a real system-font fallback (e.g. "Arial Black",
 * "Segoe UI"), so if the network fetch is unavailable, text still renders — just in the
 * fallback typeface instead of the intended one, rather than failing the render. See
 * `waitForFonts()` below for the render-blocking half of that same guarantee, and
 * public/assets/fonts/ for a fully-offline local-font alternative.
 */
import { loadFont as loadInter } from "@remotion/google-fonts/Inter";
import { loadFont as loadBebasNeue } from "@remotion/google-fonts/BebasNeue";
import { loadFont as loadPlayfairDisplay } from "@remotion/google-fonts/PlayfairDisplay";
import { loadFont as loadPoppins } from "@remotion/google-fonts/Poppins";
import { loadFont as loadOswald } from "@remotion/google-fonts/Oswald";
import { loadFont as loadNotoSansDevanagari } from "@remotion/google-fonts/NotoSansDevanagari";
import { loadFont as loadNosifer } from "@remotion/google-fonts/Nosifer";

const inter = loadInter("normal", {
  weights: ["400", "500", "600", "700", "800"],
});
const bebasNeue = loadBebasNeue();
const playfairDisplay = loadPlayfairDisplay("normal", {
  weights: ["500", "700", "900"],
});
const poppins = loadPoppins("normal", { weights: ["400", "600", "700"] });
const oswald = loadOswald("normal", { weights: ["500", "700"] });
const notoSansDevanagari = loadNotoSansDevanagari("normal", {
  weights: ["400", "600", "700"],
});
const nosifer = loadNosifer();

/** Ready-to-use `font-family` values with sane system fallbacks. */
export const FONTS = {
  inter: `${inter.fontFamily}, "Segoe UI", sans-serif`,
  bebasNeue: `${bebasNeue.fontFamily}, "Arial Narrow", sans-serif`,
  playfairDisplay: `${playfairDisplay.fontFamily}, Georgia, serif`,
  poppins: `${poppins.fontFamily}, sans-serif`,
  oswald: `${oswald.fontFamily}, sans-serif`,
  /** Devanagari-capable face, also covers Latin — use for Hindi/Hinglish captions. */
  devanagari: `${notoSansDevanagari.fontFamily}, "Noto Sans", "Segoe UI", sans-serif`,
  /** Dripping/horror display face — for blood-style titles and horror-genre graphics. */
  nosifer: `${nosifer.fontFamily}, "Arial Black", sans-serif`,
} as const;

/**
 * Resolves all fonts before a still/render is captured; call and await in entry points if needed.
 *
 * Uses `Promise.allSettled` rather than `Promise.all` deliberately: a Google Fonts fetch
 * failure (offline machine, restricted network) must degrade to the fallback typeface in
 * `FONTS` above, not abort the whole render. Failures are logged so they're visible, never
 * silently swallowed.
 */
export const waitForFonts = async () => {
  const results = await Promise.allSettled([
    loadInter().waitUntilDone(),
    loadBebasNeue().waitUntilDone(),
    loadPlayfairDisplay().waitUntilDone(),
    loadPoppins().waitUntilDone(),
    loadOswald().waitUntilDone(),
    loadNotoSansDevanagari().waitUntilDone(),
    loadNosifer().waitUntilDone(),
  ]);
  const failed = results.filter(
    (r): r is PromiseRejectedResult => r.status === "rejected",
  );
  if (failed.length > 0) {
    console.warn(
      `[fonts] ${failed.length} Google Font(s) failed to load (likely no network access) — ` +
        `falling back to system fonts for those. Render will continue. ` +
        `For fully offline rendering, add local font files under public/assets/fonts/ (see that folder's README).`,
    );
  }
};
