import wordsUrl from "./major-words.txt?url";
import { guessDigits } from "./spelling";

export interface Suggestions {
  /** Easy to picture, so easy to remember. */
  picture: string[];
  other: string[];
}

export interface WordList {
  /** Words to suggest for a number. */
  byDigits: Map<string, Suggestions>;
  /** Digits of a word, going by how it sounds. */
  byWord: Map<string, string>;
}

/** Reads major-words.txt. scripts/make-words.mjs explains the format. */
export function parseWords(text: string): WordList {
  const list: WordList = { byDigits: new Map(), byWord: new Map() };
  for (const line of text.trimEnd().split("\n")) {
    const space = line.indexOf(" ");
    const digits = line.slice(0, space);
    const [picture = [], other = [], hidden = []] = line
      .slice(space + 1)
      .split("|")
      .map((words) => words.split(" ").filter(Boolean));

    if (digits && picture.length + other.length > 0) list.byDigits.set(digits, { picture, other });
    for (const word of [...picture, ...other, ...hidden]) list.byWord.set(word, digits);
  }
  return list;
}

let loading: Promise<WordList> | undefined;

/** Loads the word list the first time it is needed. */
export function loadWords(): Promise<WordList> {
  loading ??= fetch(wordsUrl)
    .then((response) => {
      if (!response.ok) throw new Error(`Words not found (${response.status})`);
      return response.text();
    })
    .then(parseWords)
    .catch((error) => {
      loading = undefined; // so that opening the tool again tries again
      throw error;
    });
  return loading;
}

export interface WordDigits {
  word: string;
  digits: string;
  /** Not in the word list, so this goes by the spelling. */
  guessed: boolean;
}

export function toDigits(word: string, list: WordList): WordDigits {
  const known = list.byWord.get(word.toLowerCase());
  return { word, digits: known ?? guessDigits(word), guessed: known === undefined };
}

/**
 * Splits a number into chunks that each have a word: as few chunks as possible, but two
 * that are easy to picture beat one that isn't. Then as even as possible.
 */
export function splitNumber(number: string, list: WordList): string[] {
  interface Split {
    cost: number;
    unevenness: number;
    chunks: string[];
  }
  const best: (Split | undefined)[] = [{ cost: 0, unevenness: 0, chunks: [] }];

  for (let end = 1; end <= number.length; end++) {
    for (let start = 0; start < end; start++) {
      const before = best[start];
      const chunk = number.slice(start, end);
      const words = list.byDigits.get(chunk);
      if (!before || !words) continue;

      const split = {
        cost: before.cost + (words.picture.length > 0 ? 10 : 21),
        // lowest when all chunks are the same length
        unevenness: before.unevenness + chunk.length ** 2,
        chunks: [...before.chunks, chunk],
      };
      const now = best[end];
      const better =
        !now ||
        split.cost < now.cost ||
        (split.cost === now.cost && split.unevenness < now.unevenness);
      if (better) best[end] = split;
    }
  }

  return best[number.length]?.chunks ?? [];
}

/** Like splitNumber, but keeps the gaps someone typed: "14 42" stays 14 and 42. */
export function toChunks(input: string, list: WordList): string[] {
  return input
    .split(/\D+/)
    .filter(Boolean)
    .flatMap((digits) => (list.byDigits.has(digits) ? [digits] : splitNumber(digits, list)));
}

/** Whether to turn it into words: digits, and the characters people put between them. */
export const isNumber = (input: string) => /\d/.test(input) && !/\p{L}/u.test(input);
