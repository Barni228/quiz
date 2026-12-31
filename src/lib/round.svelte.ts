import type { Question, Quiz } from "./quizzes";
import { DIGITS, settings } from "./preferences.svelte";

export interface Answered {
  question: Question;
  correct: boolean;
}

/** No answer is longer than the longest number to remember. */
const MAX_TYPED = DIGITS.max;
/** How much of a choice is enough to submit it, unless the full name is needed. */
const CHOICE_LETTERS = 3;

function shuffle<T>(items: T[]): T[] {
  for (let i = items.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [items[i], items[j]] = [items[j]!, items[i]!];
  }
  return items;
}

/** One run through a quiz. The clock starts as soon as it is created. */
export class Round {
  readonly quiz: Quiz;
  readonly questions: Question[];
  readonly #start = performance.now();
  /** What is left of a choice that was submitted early, and what was typed since. */
  #rest = "";
  #sinceSubmit = "";
  /** The last letter typed fits neither the rest nor a new answer. */
  #stray = false;
  #end = $state<number>();

  typed = $state("");
  /** True once the prompt is hidden, until the next question. */
  covered = $state(false);
  answered = $state.raw<Answered[]>([]);

  constructor(quiz: Quiz) {
    this.quiz = quiz;
    this.questions = shuffle(quiz.questions());
  }

  /** The question on screen, or undefined when the round is over. */
  get current(): Question | undefined {
    return this.questions[this.answered.length];
  }

  /** How many letters of the last answer someone may still be typing. */
  get lettersLeft(): number {
    return this.#rest.length;
  }

  get score(): number {
    return this.answered.filter((a) => a.correct).length;
  }

  secondsAt(now: number): number {
    return Math.max(0, Math.round(((this.#end ?? now) - this.#start) / 1000));
  }

  /** Takes a character, "Backspace", "Clear" or "Enter". */
  press(key: string, tapped = false): void {
    if (!this.current) return;

    if (key === "Backspace") {
      this.typed = this.typed.slice(0, -1);
    } else if (key === "Clear") {
      this.typed = "";
    } else if (key === "Enter") {
      if (this.typed || this.#stray) this.#submit();
    } else if (this.typed.length < MAX_TYPED) {
      const text = this.#rest ? this.#skipRest(key) : key;
      if (!text) return;

      this.typed += text;
      this.covered = this.quiz.hidePrompt ?? false;
      const choice = this.#findChoice();
      const deadEnd = tapped && this.quiz.tapSubmits && !this.#canBecomeCorrect();
      if (choice) {
        const typedLetters = this.typed.length;
        this.typed = choice;
        this.#submit();
        this.#rest = choice.slice(typedLetters).toLowerCase();
      } else if (this.quiz.submit === "key" || this.#isCorrect() || deadEnd) {
        this.#submit();
      }
    }
  }

  /**
   * "jan" is enough for January, but people may go on to type "uary". Those letters
   * must not end up in the next answer, so this returns only what belongs to it.
   */
  #skipRest(key: string): string {
    const letter = key.toLowerCase();
    this.#sinceSubmit += letter;

    if (letter === this.#rest[0]) {
      this.#rest = this.#rest.slice(1);
      this.#stray = false;
      return "";
    }

    // The next answer has started. It can include letters that were skipped: after
    // "oct", the o of another "oct" looks like the o of "ober" until the c.
    for (let i = 0; i < this.#sinceSubmit.length; i++) {
      const start = this.#sinceSubmit.slice(i);
      if (this.#choicesStartingWith(start).length > 0) {
        this.#rest = "";
        this.#stray = false;
        return start;
      }
    }

    // A typo in the rest, like "febuary": carry on after it
    this.#stray = !this.#rest.includes(letter);
    this.#rest = this.#rest.slice(this.#rest.indexOf(letter) + 1);
    return "";
  }

  #choicesStartingWith(start: string): string[] {
    const choices = this.quiz.choices ?? [];
    return choices.filter((choice) => choice.toLowerCase().startsWith(start.toLowerCase()));
  }

  #findChoice(): string | undefined {
    return this.#choicesStartingWith(this.typed).find(
      (choice) =>
        this.typed.length >= (settings.fullMonths ? choice.length : CHOICE_LETTERS),
    );
  }

  #isCorrect(): boolean {
    const typed = this.typed.toLowerCase();
    return this.current!.answers.some((answer) => answer.toLowerCase() === typed);
  }

  /** Whether typing more could still make it right, like S on the way to SH. */
  #canBecomeCorrect(): boolean {
    const typed = this.typed.toLowerCase();
    return this.current!.answers.some((answer) => answer.toLowerCase().startsWith(typed));
  }

  #submit(): void {
    this.answered = [...this.answered, { question: this.current!, correct: this.#isCorrect() }];
    this.typed = "";
    this.covered = false;
    this.#rest = "";
    this.#sinceSubmit = "";
    this.#stray = false;
    if (!this.current) this.#end = performance.now();
  }
}
