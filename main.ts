import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// One line spoken by a suitcase right after the trip: overpacked,
// full of souvenirs, and still unopened by the door a week later.
const entry =
  "Day seven unopened by your door, and my zipper is still holding six unworn outfits, a damp swimsuit, and fridge magnets nobody asked me to carry.";

function validateEntry(line: string): string[] {
  const problems: string[] = [];

  if (line.length < 1 || line.length > 160) {
    problems.push(`expected 1-160 characters, got ${line.length}`);
  }
  if (line.includes("\n") || line.includes("\r")) {
    problems.push("expected exactly one line");
  }
  if (!/[.!?]$/.test(line)) {
    problems.push("expected terminal punctuation");
  }
  if (line !== line.trim()) {
    problems.push("expected no surrounding whitespace");
  }
  if (/ {2,}/.test(line)) {
    problems.push("expected no double spaces");
  }
  if (line.includes("\t")) {
    problems.push("expected no tabs");
  }
  if (/https?:\/\/|www\./i.test(line)) {
    problems.push("expected no URLs");
  }
  if (line.includes("#")) {
    problems.push("expected no hashtags");
  }
  if (/["“”]/.test(line) || line.startsWith("'") || line.endsWith("'")) {
    problems.push("expected no quotation marks around or inside the line");
  }
  if (line.includes("`")) {
    problems.push("expected no code fences or backticks");
  }
  // Improvement: a spoken one-liner must be plain printable text.
  // Reject emoji / pictographs and any control characters (including
  // zero-width and other invisible formatting characters) so the entry
  // cannot smuggle hidden content or render differently across platforms.
  if (/\p{Extended_Pictographic}/u.test(line)) {
    problems.push("expected no emojis or pictographs");
  }
  if (/[\u0000-\u001F\u007F-\u009F\u200B-\u200F\u202A-\u202E\u2060\uFEFF]/.test(line)) {
    problems.push("expected no control or invisible formatting characters");
  }
  // Suitcase voice: it must speak as the bag, not about the bag.
  if (!/\bmy zipper\b/i.test(line)) {
    problems.push("expected a suitcase-voice marker such as 'my zipper'");
  }
  if (!/\bunopened by your door\b/i.test(line)) {
    problems.push("expected the left-unopened-by-the-door detail");
  }
  // Improvement: require at least two distinct first-person markers, so
  // the line is unambiguously spoken by the suitcase itself rather than
  // merely mentioning one possessive in passing.
  const firstPersonMarkers = ["i", "me", "my", "mine", "myself", "i'm", "i've"];
  const foundMarkers = firstPersonMarkers.filter((marker) =>
    new RegExp(`\\b${marker.replace("'", "\\'")}\\b`, "i").test(line),
  );
  if (foundMarkers.length < 2) {
    problems.push(
      `expected at least two first-person markers (e.g. my, me), found ${foundMarkers.length}`,
    );
  }

  return problems;
}

const problems = validateEntry(entry);
if (problems.length > 0) {
  throw new Error(`Invalid entry: ${problems.join("; ")}`);
}

const outputDir = process.env.OUTPUT_DIR ?? "/output";
mkdirSync(outputDir, { recursive: true });
writeFileSync(join(outputDir, "entry.txt"), entry, "utf8");

console.log(entry);
console.log(`Characters: ${entry.length} of 160`);
