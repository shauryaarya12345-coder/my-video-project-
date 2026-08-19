# Local fonts (offline fallback)

By default, typography (`src/text/fonts.ts`) loads Google Fonts over the
network via `@remotion/google-fonts`. That's convenient, but it means the
*first* render that uses a given weight needs internet access once (Chrome
caches the result after that). `waitForFonts()` in that file already
degrades gracefully — a failed fetch falls back to the system font in the
`FONTS` object (e.g. `"Arial Black"` for the horror preset) instead of
failing the render.

For a fully offline setup, drop real `.ttf`/`.otf`/`.woff2` files here and
load them locally instead, using Remotion's generic local-font API. This
package isn't installed by default in this project — add it first:

```
npm install @remotion/fonts@4.0.513
```

```ts
import { loadFont } from "@remotion/fonts";
import { staticFile } from "remotion";

const myFont = await loadFont({
  family: "My Custom Font",
  url: staticFile("assets/fonts/my-custom-font.woff2"),
});
```

This is a documented escape hatch, not switched on by default — swapping
one of the seven curated fonts in `src/text/fonts.ts` from
`@remotion/google-fonts` to a local file is a small, mechanical change once
you have the real font file in hand. No fake/placeholder font files are
checked in here.
