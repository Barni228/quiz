/** The major system digit for each letter that has one, whatever is around it. */
const LETTERS: Record<string, string> = {
  s: "0",
  z: "0",
  t: "1",
  d: "1",
  n: "2",
  m: "3",
  r: "4",
  l: "5",
  j: "6",
  k: "7",
  g: "7",
  c: "7",
  q: "7",
  f: "8",
  v: "8",
  p: "9",
  b: "9",
};

/** Letters at the start of a word that sound different there. */
const START: [RegExp, string][] = [
  [/^(?:kn|gn|pn|mn)/, "2"],
  [/^wr/, "4"],
  [/^(?:ps|x)/, "0"],
  [/^gh/, "7"],
];

/** Letters that make another sound together, or none. The first match wins. */
const TOGETHER: [RegExp, string][] = [
  [/^tch/, "6"],
  [/^dg(?=[eiy])/, "6"],
  [/^sch/, "07"],
  [/^[sc]h/, "6"],
  [/^ph/, "8"],
  [/^gh/, ""],
  [/^th/, "1"],
  [/^ng(?=e)/, "26"],
  [/^st(?=le|en$)/, "0"],
  [/^(?:ss|s|t|c)i(?=on|a[nl]|ous|ent)/, "6"],
  [/^tu(?=r[ei]|al)/, "6"],
  [/^sc(?=[eiy])/, "0"],
  [/^cc(?=[eiy])/, "70"],
  [/^c(?=[eiy])/, "0"],
  [/^ck/, "7"],
  [/^gg/, "7"],
  [/^g(?=[eiy])/, "6"],
  [/^xc?(?=[eiy])/, "70"],
  [/^x/, "70"],
  [/^m[bn](?=$|s$|ing$|ed$)/, "3"],
  [/^bt(?=$|s$)/, "1"],
  [/^gn(?=$|s$|ed$)/, "2"],
];

/**
 * Guesses a word's digits from its spelling. English spelling is irregular, so this is
 * only for words whose pronunciation isn't known.
 */
export function guessDigits(word: string): string {
  let rest = word.toLowerCase().replace(/[^a-z]/g, "");
  let digits = "";
  let previous = "";

  const start = START.find(([pattern]) => pattern.test(rest));
  if (start) {
    digits += start[1];
    rest = rest.replace(start[0], "");
  }

  while (rest) {
    const together = TOGETHER.find(([pattern]) => pattern.test(rest));
    if (together) {
      digits += together[1];
      const length = together[0].exec(rest)![0].length;
      previous = rest[length - 1]!;
      rest = rest.slice(length);
      continue;
    }

    const letter = rest[0]!;
    // the l in talk, calm and half is silent
    const silent = letter === "l" && previous === "a" && /^l[kmf]/.test(rest);
    // a double letter is one sound
    if (!silent && letter !== previous) digits += LETTERS[letter] ?? "";
    previous = letter;
    rest = rest.slice(1);
  }

  return digits;
}
