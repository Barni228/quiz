<script lang="ts">
  import Fact from "./Fact.svelte";
  import Glyphs from "./Glyphs.svelte";
  import Pad from "./Pad.svelte";
  import { quizzes, type PadKind, type Quiz } from "./quizzes";
  import Results from "./Results.svelte";
  import { Round } from "./round.svelte";

  let { quiz }: { quiz: Quiz } = $props();

  const BIGGER = "bg=+2>.";
  const SMALLER = "sl-_1<,";
  // A last tap or key meant for the quiz must not press a button on the results
  const RESULTS_DELAY = 500;

  // svelte-ignore state_referenced_locally (App makes a new Play for each quiz)
  let round = $state.raw(new Round(quiz));
  let now = $state(performance.now());
  let lastQuizInput = 0;
  let lettersLeft = 0;

  const seconds = $derived(round.secondsAt(now));
  const next = $derived(quizzes[quizzes.indexOf(quiz) + 1]);
  const last = $derived(round.answered.at(-1));
  // Dashes are wide, so Morse needs a bit more room than its length suggests
  const promptLength = $derived.by(() => {
    const prompt = round.current?.prompt ?? "";
    return /^[.-]+$/.test(prompt) ? prompt.length * 1.1 : prompt.length;
  });

  $effect(() => {
    const timer = setInterval(() => (now = performance.now()), 200);
    return () => clearInterval(timer);
  });

  function press(key: string, tapped = false) {
    round.press(key, tapped);
    if (!round.current) {
      lastQuizInput = performance.now();
      lettersLeft = round.lettersLeft;
    }
  }

  const tooSoon = () => performance.now() - lastQuizInput < RESULTS_DELAY;

  /** Someone still typing the end of the last answer keeps the buttons waiting. */
  function extendDelay() {
    if (round.current || lettersLeft === 0 || !tooSoon()) return;
    lettersLeft--;
    lastQuizInput = performance.now();
  }

  function again() {
    if (tooSoon()) return;
    round = new Round(quiz);
    now = performance.now();
  }

  function toNext() {
    // replace, so going back still leads to the menu
    if (next && !tooSoon()) location.replace(`#${next.id}`);
  }

  function toMenu(e?: Event) {
    e?.preventDefault();
    // replace, so going back from the menu doesn't reopen the quiz
    location.replace("#");
  }

  /** Turns a typed character into an answer key, or undefined if it means nothing here. */
  function toKey(pad: PadKind, char: string): string | undefined {
    if (char.length !== 1) return;
    switch (pad) {
      case "digits":
        return /\d/.test(char) ? char : undefined;
      case "morse":
        return /[.-]/.test(char) ? char : undefined;
      case "compare":
        if (BIGGER.includes(char)) return ">";
        return SMALLER.includes(char) ? "<" : undefined;
      default:
        return /[a-z]/i.test(char) ? char : undefined;
    }
  }

  function onkeydown(e: KeyboardEvent) {
    if (e.ctrlKey || e.metaKey || e.altKey) {
      // these delete a word or the whole line, and here that is everything typed
      if (e.key === "Backspace" && round.current) {
        e.preventDefault();
        press("Clear");
      }
      return;
    }
    if (e.key === "Escape") return toMenu();
    // let a focused link or button handle its own Enter
    if (e.key === "Enter" && (e.target as Element).closest("a, button")) return;

    if (!round.current) {
      extendDelay();
      if (e.repeat) return;
      if (e.key === "Enter") again();
      else if (e.key.toLowerCase() === "n") toNext();
      return;
    }

    const key =
      e.key === "Enter" || e.key === "Backspace" ? e.key : toKey(quiz.pad, e.key);
    if (!key) return;
    e.preventDefault(); // Firefox opens quick find on some of these keys
    if (!e.repeat || key === "Backspace") press(key);
  }
</script>

<svelte:window {onkeydown} onpointerdown={extendDelay} />

<main class={{ over: !round.current }}>
  <header>
    <a href="#menu" onclick={toMenu} aria-keyshortcuts="Escape">Quizzes</a>
    <kbd aria-hidden="true">Esc</kbd>
    {#if round.current}
      <span>{round.answered.length + 1} of {round.questions.length}</span>
      <b>{seconds}s</b>
    {/if}
  </header>

  {#if round.current}
    <div class="progress">
      <div style:width="{(round.answered.length / round.questions.length) * 100}%"></div>
    </div>

    <div class="question">
      <div class="prompt">
        {#if quiz.pad === "compare"}
          <span class="pair" style:--length={promptLength}>
            {#each round.current.prompt.split(" ") as letter, i (i)}
              {i ? " " : ""}<span>{letter}</span>
            {/each}
          </span>
        {:else}
          <span style:--length={Math.max(1, promptLength)}>
            {#if !round.covered}<Glyphs text={round.current.prompt} />{/if}
          </span>
        {/if}
      </div>
      <p aria-live="polite">
        {#if round.typed}
          <strong><Glyphs text={round.typed} /></strong>
        {:else if last}
          <span class={{ miss: !last.correct }}><Fact question={last.question} /></span>
        {/if}
      </p>
      <p class="hint">{quiz.hint}</p>
    </div>

    <div class="keys"><Pad {quiz} onpress={(key) => press(key, true)} /></div>
  {:else}
    <Results {round} {seconds} onagain={again} onnext={next && toNext} />
  {/if}
</main>

<style>
  main {
    height: 100dvh;
    display: flex;
    flex-direction: column;
    padding-top: env(safe-area-inset-top);
    overflow: hidden;
  }

  /* a long list of misses can scroll */
  .over {
    height: auto;
    min-height: 100dvh;
    overflow: visible;
  }

  header {
    display: flex;
    align-items: center;
    gap: 14px;
    min-height: 56px;
    padding: 0 var(--safe-r) 0 var(--safe-l);
    font-variant-numeric: tabular-nums;
  }

  header a {
    display: flex;
    align-items: center;
    min-height: 48px;
    text-underline-offset: 4px;
  }

  header b {
    margin-left: auto;
    font-size: 20px;
    font-weight: 800;
  }

  .progress {
    height: 6px;
    flex: none;
    background: color-mix(in srgb, var(--ink) 18%, transparent);
  }

  .progress div {
    height: 100%;
    background: var(--ink);
  }

  .question {
    flex: 1;
    min-height: 0;
    display: flex;
    flex-direction: column;
    text-align: center;
  }

  /* the prompt grows to fill whatever room this box has */
  .prompt {
    container-type: size;
    flex: 1;
    min-height: 0;
    display: grid;
    place-items: center;
  }

  .prompt > span {
    font-size: min(70cqh, 420px, calc(88cqw / (var(--length) * 0.6 + 0.5)));
    font-weight: 800;
    line-height: 1;
    white-space: pre;
  }

  /* each letter is centered in its own column, so wide letters don't move the other one */
  .prompt > .pair {
    display: grid;
    grid-template-columns: 1em 1em;
    gap: 0.3em;
    justify-items: center;
  }

  p {
    display: grid;
    place-items: center;
    height: 64px;
    margin: 0 16px;
    font-size: 22px;
    font-weight: 700;
  }

  strong {
    font-size: 48px;
    font-weight: 800;
    line-height: 1;
  }

  .hint {
    display: none;
    font-size: 16px;
    font-weight: 600;
  }

  /* computers have a keyboard, so they get a hint in place of the pad */
  @media (hover: hover) and (pointer: fine) {
    .keys {
      display: none;
    }
    .hint {
      display: grid;
    }
    p {
      font-size: 28px;
    }
    strong {
      font-size: 64px;
    }
  }

  /* phone on its side: question on the left, pad on the right */
  @media (orientation: landscape) and (max-height: 500px) and (pointer: coarse) {
    main:not(.over) {
      display: grid;
      grid-template: auto auto 1fr / 1fr 1fr;
    }
    header,
    .progress {
      grid-column: 1 / -1;
    }
    .keys {
      align-self: end;
    }
  }
</style>
