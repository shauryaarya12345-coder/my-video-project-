import { analyzeMedia } from "../src/intelligence/media/analyzeMedia";

const main = async () => {
  const path = process.argv[2];
  if (!path) {
    console.error("Usage: tsx scripts/probe-media.ts <path>");
    process.exit(1);
  }
  const result = await analyzeMedia(path);
  console.log(JSON.stringify(result, null, 2));
};

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
