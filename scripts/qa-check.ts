/** One-off editorial QA check for the hand-authored zombie horror edit. */
import { zombiePuddleHorrorEdit } from "../src/data/zombiePuddleHorrorEdit";
import { runEditorialQA } from "../src/intelligence/qa/editorialQA";

const { qa } = runEditorialQA(zombiePuddleHorrorEdit, { publicDir: "public" });
console.log(
  `QA: ${qa.passed ? "PASSED" : "FAILED"} — ${qa.errors.length} error(s), ${qa.warnings.length} warning(s)`,
);
for (const issue of [...qa.errors, ...qa.warnings]) {
  console.log(`  [${issue.severity}] ${issue.code}: ${issue.message}`);
}
