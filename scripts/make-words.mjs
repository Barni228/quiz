/*
 * Makes src/lib/major-words.txt, the word list of the major system tool. Only needed
 * again to change the list:
 *
 *   npm i --no-save cmu-pronouncing-dictionary subtlex-word-frequencies wordnet-db cuss
 *   node scripts/make-words.mjs
 *
 * Pronunciations are from the CMU Pronouncing Dictionary, how common a word is from
 * SUBTLEX-US (film subtitles), and what can be pictured from Princeton WordNet.
 *
 * Each line is: digits, words that are easy to picture | other words | words to
 * understand but not suggest. The most common words come first.
 */
import { readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { join } from "node:path";
import { dictionary } from "cmu-pronouncing-dictionary";
import { cuss } from "cuss";
import { guessDigits } from "../src/lib/spelling.ts";

const require = createRequire(import.meta.url);
const wordnet = require("wordnet-db").path;
const frequencies = JSON.parse(readFileSync(require.resolve("subtlex-word-frequencies"), "utf8"));

/** How often a word must appear in 51 million words of subtitles to be suggested. */
const MIN_COUNT = 30;

const SOUNDS = {
  S: "0", Z: "0", T: "1", D: "1", TH: "1", DH: "1", N: "2", M: "3", R: "4", ER: "4",
  L: "5", JH: "6", CH: "6", SH: "6", ZH: "6", K: "7", G: "7", F: "8", V: "8", P: "9", B: "9",
}; // prettier-ignore

// WordNet's kinds of nouns: animals, things people make, body parts, food, things in
// nature, people, plants and materials
const PICTURABLE = new Set(["05", "06", "08", "13", "17", "18", "20", "27"]);

// Corrections by hand
const PICTURE = new Set(["movie", "judge", "lily", "five", "fib", "vibe", "wedding", "music", "fog", "fig"]);
const NOT_PICTURE = new Set(
  "can must till haven mine ways felt hanging helping round system stole waste kind well".split(" "),
);
// Halves of words like "aren't", which the subtitles split
const FRAGMENTS = new Set(
  "aren couldn didn doesn hadn hasn isn ll mustn needn re shouldn ve wasn weren wouldn ain".split(" "),
);
// The profanity list rates these as doubtful, and they are fine
const CLEAN = new Set(
  ("drug drugs devil balls babe demon murderer trap liquor pistol cracker radical spades nuke " +
    "fruitcake pixie nymph murder drunk drunken gross swallow smack banging slaughter peck " +
    "guinea tinkle nook").split(" "),
);

function toDigits(pronunciation) {
  const sounds = pronunciation.split(" ").map((sound) => sound.replace(/\d/, ""));
  return sounds
    .map((sound, i) => {
      // the n in "bank" is only an n, but "sing" also counts its g, as it is spelled
      if (sound === "NG") return "KG".includes(sounds[i + 1] ?? "-") ? "2" : "27";
      return SOUNDS[sound] ?? "";
    })
    .join("");
}

const readLines = (file) =>
  readFileSync(join(wordnet, file), "utf8")
    .split("\n")
    .filter((line) => line && !line.startsWith(" "));

const kinds = new Map(readLines("data.noun").map((line) => [line.slice(0, 8), line.slice(9, 11)]));

/** The kind of each noun's most common meaning. */
const nouns = new Map(
  readLines("index.noun").map((line) => {
    const fields = line.trim().split(" ");
    return [fields[0], kinds.get(fields.at(-fields[2]))];
  }),
);

/** How often each word is used as a noun, and as anything else. */
const uses = new Map();
for (const line of readLines("index.sense")) {
  const [key, , , count] = line.split(" ");
  const [word, sense] = key.split("%");
  const use = uses.get(word) ?? { noun: 0, other: 0 };
  use[sense.startsWith("1") ? "noun" : "other"] += Number(count);
  uses.set(word, use);
}

function singular(word) {
  const endings = [[/$/, ""], [/ies$/, "y"], [/(s|x|z|ch|sh)es$/, "$1"], [/ves$/, "f"], [/s$/, ""]];
  return endings
    .filter(([ending]) => ending.test(word))
    .map(([ending, replacement]) => word.replace(ending, replacement))
    .find((noun) => nouns.has(noun));
}

function canPicture(word) {
  if (PICTURE.has(word)) return true;
  const noun = singular(word);
  if (!noun || word.length < 3 || NOT_PICTURE.has(word)) return false;
  const use = uses.get(noun) ?? { noun: 0, other: 0 };
  return PICTURABLE.has(nouns.get(noun)) && use.noun >= 0.3 * (use.noun + use.other);
}

const isRude = (word) =>
  !CLEAN.has(word) && [word, word.replace(/s$/, ""), word.replace(/es$/, "")].some((w) => cuss[w] >= 1);

const lines = new Map();
for (const { word, count } of frequencies) {
  if (!(/^[a-z]+$/.test(word) || PICTURE.has(word.toLowerCase())) || FRAGMENTS.has(word)) continue;
  const lower = word.toLowerCase();
  const pronunciation = dictionary[lower];
  if (!pronunciation) continue;

  const digits = toDigits(pronunciation);
  const line = lines.get(digits) ?? { picture: [], other: [], hidden: [] };
  const suggest = digits && count >= MIN_COUNT && lower.length > 1 && !isRude(lower);
  if (suggest) (canPicture(lower) ? line.picture : line.other).push(lower);
  // the rest is only needed where guessing from the spelling would get it wrong
  else if (guessDigits(lower) !== digits) line.hidden.push(lower);
  else continue;
  lines.set(digits, line);
}

const text = [...lines]
  .sort(([a], [b]) => (a < b ? -1 : 1))
  .map(([digits, { picture, other, hidden }]) => {
    const groups = [picture, other, hidden].map((words) => words.join(" "));
    return `${digits} ${groups.join("|").replace(/\|+$/, "")}`;
  })
  .join("\n");

writeFileSync(new URL("../src/lib/major-words.txt", import.meta.url), `${text}\n`);
console.log(`${lines.size} numbers, ${Math.round(text.length / 1024)} KB`);
