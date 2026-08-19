/**
 * CLI: check every registered project's asset manifest against the real
 * filesystem. Run this any time before rendering to catch a missing/invalid
 * asset as a clear message instead of a raw error mid-render.
 *
 * Usage: npx tsx scripts/validate-assets.ts
 */
import { ALL_MANIFESTS, formatAssetValidationResult, validateAssets } from "../src/assets";

const main = () => {
  let anyRequiredMissing = false;

  for (const [projectName, manifest] of Object.entries(ALL_MANIFESTS)) {
    const result = validateAssets(manifest, { publicDir: "public" });
    console.log(`\n${projectName}:`);
    console.log(formatAssetValidationResult(result));
    if (!result.valid) anyRequiredMissing = true;
  }

  console.log("");
  if (anyRequiredMissing) {
    console.log("Asset validation: FAILED — one or more required assets are missing or invalid.");
    process.exit(1);
  }
  console.log("Asset validation: PASSED");
};

main();
