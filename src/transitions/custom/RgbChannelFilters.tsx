export const RGB_FILTER_IDS = {
  red: "rv-channel-red",
  green: "rv-channel-green",
  blue: "rv-channel-blue",
} as const;

/**
 * Hidden SVG filter defs that isolate a single color channel via feColorMatrix —
 * used to build genuine chromatic-aberration / RGB-split looks without
 * duplicating pixels through canvas.
 */
export const RgbChannelFilters: React.FC = () => (
  <svg width={0} height={0} style={{ position: "absolute" }} aria-hidden>
    <defs>
      <filter id={RGB_FILTER_IDS.red}>
        <feColorMatrix
          type="matrix"
          values="1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0"
        />
      </filter>
      <filter id={RGB_FILTER_IDS.green}>
        <feColorMatrix
          type="matrix"
          values="0 0 0 0 0  0 1 0 0 0  0 0 0 0 0  0 0 0 1 0"
        />
      </filter>
      <filter id={RGB_FILTER_IDS.blue}>
        <feColorMatrix
          type="matrix"
          values="0 0 0 0 0  0 0 0 0 0  0 0 1 0 0  0 0 0 1 0"
        />
      </filter>
    </defs>
  </svg>
);
