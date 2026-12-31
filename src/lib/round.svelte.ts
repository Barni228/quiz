import type { Question, Quiz } from "./quizzes";

export interface Answered {
  question: Question;
  correct: boolean;
}

const MAX_TYPED = 12;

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

  get score(): number {
    return this.answered.filter((a) => a.correct).length;
  }

  secondsAt(now: number): number {
    return Math.max(0, Math.round(((this.#end ?? now) - this.#start) / 1000));
  }

  /** Takes a character, "Backspace", "Clear", "Enter", or a whole answer from a pad button. */
  press(key: string, tapped = false): void {
    if (!this.current) return;

    if (key === "Backspace") {
      this.typed = this.typed.slice(0, -1);
    } else if (key === "Clear") {
      this.typed = "";
    } else if (key === "Enter") {
      if (this.typed) this.#submit();
    } else if (tapped && this.quiz.tapSubmits) {
      this.typed = key;
      this.#submit();
    } else if (this.typed.length < MAX_TYPED) {
      this.typed += key;
      this.covered = this.quiz.hidePrompt ?? false;
      if (this.quiz.submit === "key" || this.#isCorrect() || this.#isChoice()) this.#submit();
    }
  }

  #isCorrect(): boolean {
    return this.#typedOneOf(this.current!.answers);
  }

  #isChoice(): boolean {
    return this.#typedOneOf(this.quiz.choices ?? []);
  }

  #typedOneOf(answers: string[]): boolean {
    const typed = this.typed.toLowerCase();
    return answers.some((answer) => answer.toLowerCase() === typed);
  }

  #submit(): void {
    this.answered = [...this.answered, { question: this.current!, correct: this.#isCorrect() }];
    this.typed = "";
    this.covered = false;
    if (!this.current) this.#end = performance.now();
  }
}
