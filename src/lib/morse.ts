const TABLE: [string, string][] = Object.entries({
  a: ".-",
  b: "-...",
  c: "-.-.",
  d: "-..",
  e: ".",
  f: "..-.",
  g: "--.",
  h: "....",
  i: "..",
  j: ".---",
  k: "-.-",
  l: ".-..",
  m: "--",
  n: "-.",
  o: "---",
  p: ".--.",
  q: "--.-",
  r: ".-.",
  s: "...",
  t: "-",
  u: "..-",
  v: "...-",
  w: ".--",
  x: "-..-",
  y: "-.--",
  z: "--..",
  "0": "-----",
  "1": ".----",
  "2": "..---",
  "3": "...--",
  "4": "....-",
  "5": ".....",
  "6": "-....",
  "7": "--...",
  "8": "---..",
  "9": "----.",
  ".": ".-.-.-",
  ",": "--..--",
  "?": "..--..",
  "!": "-.-.--",
  "'": ".----.",
  '"': ".-..-.",
  "(": "-.--.",
  ")": "-.--.-",
  "/": "-..-.",
  "&": ".-...",
  ":": "---...",
  ";": "-.-.-.",
  "=": "-...-",
  "+": ".-.-.",
  "-": "-....-",
  _: "..--.-",
  $: "...-..-",
  "@": ".--.-.",
});

export const TO_MORSE: ReadonlyMap<string, string> = new Map(TABLE);
const FROM_MORSE: ReadonlyMap<string, string> = new Map(TABLE.map(([char, code]) => [code, char]));

/** One character and its code. A code or character that doesn't exist has no partner. */
export interface Letter {
  char?: string;
  code?: string;
}

export interface Translation {
  /** Which way it went. */
  to: "morse" | "text";
  words: Letter[][];
}

/** Phones turn typed dots and dashes into other characters, so turn them back. */
function plainMorse(input: string): string {
  return input
    .replaceAll("…", "...")
    .replaceAll("—", "--")
    .replace(/[–−‐‑_]/g, "-")
    .replace(/[•·∙]/g, ".");
}

/** Translates Morse code to text and anything else to Morse code. */
export function translate(input: string): Translation {
  const morse = plainMorse(input).trim();

  if (/^[-./|\s]*$/.test(morse) && /[-.]/.test(morse)) {
    // a slash, a new line or a wide gap starts a new word
    const words = morse.split(/\s*[/|\n]\s*|\s{2,}/).filter(Boolean);
    return {
      to: "text",
      words: words.map((word) =>
        word.split(/\s/).map((code) => ({ code, char: FROM_MORSE.get(code) })),
      ),
    };
  }

  const text = input
    .toLowerCase()
    // é is sent as e
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .replace(/[‘’]/g, "'")
    .replace(/[“”]/g, '"')
    .replace(/[–—]/g, "-")
    .replaceAll("…", "...");
  const words = text.split(/\s+/).filter(Boolean);
  return {
    to: "morse",
    words: words.map((word) => [...word].map((char) => ({ char, code: TO_MORSE.get(char) }))),
  };
}

/** The translation as plain text, for copying. */
export function toText({ to, words }: Translation): string {
  if (to === "text") return words.map((word) => word.map((l) => l.char ?? "").join("")).join(" ");
  return words
    .map((word) => word.flatMap((letter) => letter.code ?? []).join(" "))
    .filter(Boolean)
    .join(" / ");
}
