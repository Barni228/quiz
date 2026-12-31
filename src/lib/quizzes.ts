import { DIGITS, settings } from "./preferences.svelte";

export type Group = "letters" | "months" | "morse" | "major";
export type PadKind = "digits" | "letters" | "compare" | "morse" | "months" | "sounds";

export interface Question {
  prompt: string;
  /** Any of these is right. Upper and lower case count as the same. */
  answers: string[];
}

export interface Quiz {
  /** Used in the URL, e.g. #letters-to-numbers */
  id: string;
  name: string;
  group: Group;
  /** Time to beat, in seconds. */
  target: number;
  pad: PadKind;
  /** Shown instead of the pad on computers. */
  hint: string;
  /**
   * "key": the first key is the answer.
   * "match": keep typing until it is right, or press Enter to give up on it.
   */
  submit: "key" | "match";
  /**
   * Typing any of these submits it, right or wrong. The first 3 letters are enough,
   * unless the settings ask for the full name.
   */
  choices?: string[];
  /** On the pad, a tap that can no longer lead to a right answer is submitted as wrong. */
  tapSubmits?: boolean;
  /** Hide the prompt as soon as the first key is pressed. */
  hidePrompt?: boolean;
  questions: () => Question[];
}

export const ALPHABET = [..."abcdefghijklmnopqrstuvwxyz"];

const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

/** Morse code for a to z, in order. */
const MORSE =
  ".- -... -.-. -.. . ..-. --. .... .. .--- -.- .-.. -- -. --- .--. --.- .-. ... - ..- ...- .-- -..- -.-- --..".split(
    " ",
  );

/** The major system: the sounds for each digit, 0 to 9. */
const SOUNDS = [
  ["S", "Z"],
  ["T", "D"],
  ["N"],
  ["M"],
  ["R"],
  ["L"],
  ["J", "SH", "CH"],
  ["K", "G"],
  ["F", "V"],
  ["P", "B"],
];

const random = (n: number) => Math.floor(Math.random() * n);

/** Calls `make` until there are `count` different results. */
function unique(count: number, make: () => string): string[] {
  const found = new Set<string>();
  while (found.size < count) found.add(make());
  return [...found];
}

function letterPair(): string {
  const first = random(26);
  const second = (first + 1 + random(25)) % 26;
  return `${ALPHABET[first]} ${ALPHABET[second]}`;
}

export const quizzes: Quiz[] = [
  {
    id: "letters-to-numbers",
    name: "Letters to numbers",
    group: "letters",
    target: 26,
    pad: "digits",
    hint: "Type the number",
    submit: "match",
    questions: () => ALPHABET.map((letter, i) => ({ prompt: letter, answers: [`${i + 1}`] })),
  },
  {
    id: "numbers-to-letters",
    name: "Numbers to letters",
    group: "letters",
    target: 26,
    pad: "letters",
    hint: "Press the letter",
    submit: "key",
    questions: () => ALPHABET.map((letter, i) => ({ prompt: `${i + 1}`, answers: [letter] })),
  },
  {
    id: "compare-letters",
    name: "Compare letters",
    group: "letters",
    target: 42,
    pad: "compare",
    hint: "Is the first letter bigger or smaller? Press > or <",
    submit: "key",
    questions: () =>
      unique(26, letterPair).map((pair) => ({
        prompt: pair,
        answers: [pair[0]! > pair[2]! ? ">" : "<"],
      })),
  },
  {
    id: "months-to-numbers",
    name: "Months to numbers",
    group: "months",
    target: 12,
    pad: "digits",
    hint: "Type the number",
    submit: "match",
    questions: () => MONTHS.map((month, i) => ({ prompt: month, answers: [`${i + 1}`] })),
  },
  {
    id: "numbers-to-months",
    name: "Numbers to months",
    group: "months",
    target: 36,
    pad: "months",
    hint: "Type the month",
    submit: "match",
    choices: MONTHS,
    questions: () => MONTHS.map((month, i) => ({ prompt: `${i + 1}`, answers: [month] })),
  },
  {
    id: "morse-to-letters",
    name: "Morse to letters",
    group: "morse",
    target: 50,
    pad: "letters",
    hint: "Press the letter",
    submit: "key",
    questions: () => ALPHABET.map((letter, i) => ({ prompt: MORSE[i]!, answers: [letter] })),
  },
  {
    id: "letters-to-morse",
    name: "Letters to Morse",
    group: "morse",
    target: 50,
    pad: "morse",
    hint: "Type . and -",
    submit: "match",
    questions: () => ALPHABET.map((letter, i) => ({ prompt: letter, answers: [MORSE[i]!] })),
  },
  {
    id: "digits-to-sounds",
    name: "Digits to sounds",
    group: "major",
    target: 15,
    pad: "sounds",
    hint: "Type any sound for this digit",
    submit: "match",
    tapSubmits: true,
    questions: () => SOUNDS.map((sounds, digit) => ({ prompt: `${digit}`, answers: sounds })),
  },
  {
    id: "sounds-to-digits",
    name: "Sounds to digits",
    group: "major",
    target: 25,
    pad: "digits",
    hint: "Press the digit",
    submit: "key",
    questions: () =>
      SOUNDS.flatMap((sounds, digit) =>
        sounds.map((sound) => ({ prompt: sound, answers: [`${digit}`] })),
      ),
  },
  {
    id: "remember-digits",
    get name() {
      return `Remember ${settings.digits} digits`;
    },
    group: "major",
    // 50 seconds for 8 digits, and in proportion for the rest
    get target() {
      return Math.round((50 * settings.digits) / DIGITS.default);
    },
    pad: "digits",
    hint: "Memorize it, then type it. It hides on your first key",
    submit: "match",
    hidePrompt: true,
    questions: () =>
      unique(10, () =>
        `${random(10 ** settings.digits)}`.padStart(settings.digits, "0"),
      ).map((number) => ({ prompt: number, answers: [number] })),
  },
];
