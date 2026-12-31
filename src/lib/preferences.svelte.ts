/** Sizes for the big question, compared with filling the screen comfortably. */
export const SIZES = {
  S: { name: "Small", scale: 0.5 },
  M: { name: "Medium", scale: 0.75 },
  L: { name: "Large", scale: 1 },
  // any bigger, and the tail of a g would run into the text below
  XL: { name: "Extra large", scale: 1.2 },
} as const;

export type Size = keyof typeof SIZES;

/** How long the numbers in the memory quiz can be. */
export const DIGITS = { min: 3, max: 12 };

export interface Settings {
  size: Size;
  /** Months need the whole name instead of the first 3 letters. */
  fullMonths: boolean;
  /** Length of the numbers to remember. */
  digits: number;
  /** No clock during a quiz. The results still show the time. */
  hideClock: boolean;
}

export const DEFAULTS: Readonly<Settings> = {
  size: "L",
  fullMonths: false,
  digits: 8,
  hideClock: false,
};

const STORAGE_KEY = "quiz-settings";

function load(): Settings {
  let saved: Partial<Record<keyof Settings, unknown>> = {};
  try {
    saved = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "{}") ?? {};
  } catch {
    // blocked or damaged storage: use the defaults
  }
  const digits = Number.isInteger(saved.digits) ? (saved.digits as number) : DEFAULTS.digits;
  return {
    size: Object.keys(SIZES).includes(saved.size as string) ? (saved.size as Size) : DEFAULTS.size,
    fullMonths: saved.fullMonths === true,
    digits: Math.min(DIGITS.max, Math.max(DIGITS.min, digits)),
    hideClock: saved.hideClock === true,
  };
}

export const settings = $state(load());

export function saveSettings(): void {
  const json = JSON.stringify(settings);
  try {
    localStorage.setItem(STORAGE_KEY, json);
  } catch {
    // private browsing can block this; the settings then last until the page closes
  }
}
