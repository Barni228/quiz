<script lang="ts">
  import Fact from "./Fact.svelte";
  import Glyphs from "./Glyphs.svelte";
  import MenuLink from "./MenuLink.svelte";
  import Pad from "./Pad.svelte";
  import Prompt from "./Prompt.svelte";
  import { quizzes, type PadKind, type Quiz } from "./quizzes";
  import Results from "./Results.svelte";
  import { Round } from "./round.svelte";
  import { settings } from "./preferences.svelte";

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

  function restart() {
    round = new Round(quiz);
    now = performance.now();
  }

  function again() {
    if (!tooSoon()) restart();
  }

  function toNext() {
    // replace, so going back still leads to the menu
    if (next && !tooSoon()) location.replace(`#${next.id}`);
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
    // let a focused link or button handle its own Enter
    if (e.key === "Enter" && (e.target as Element).closest("a, button")) return;

    if (!round.current) {
      extendDelay();
      if (e.repeat) return;
      if (e.key === "Enter") again();
      else if (e.key.toLowerCase() === "n") toNext();
      return;
    }

    if (e.key === "Enter" && e.shiftKey) {
      e.preventDefault();
      if (!e.repeat) restart();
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
    <MenuLink />
    {#if round.current}
      <span>{round.answered.length + 1} of {round.questions.length}</span>
      <!-- blur, or the next Enter would press it again instead of answering -->
      <button
        type="button"
        aria-keyshortcuts="Shift+Enter"
        onclick={(e) => {
          e.currentTarget.blur();
          restart();
        }}>Restart</button
      >
      <kbd aria-hidden="true">Shift Enter</kbd>
      {#if !settings.hideClock}<b>{seconds}s</b>{/if}
    {/if}
  </header>

  {#if round.current}
    <div class="progress">
      <div style:width="{(round.answered.length / round.questions.length) * 100}%"></div>
    </div>

    <div class="question">
      <Prompt text={round.covered ? "" : round.current.prompt} pair={quiz.pad === "compare"} />
      <p aria-live="polite">
        {#if round.typed}
          <strong style:--length={round.typed.length}><Glyphs text={round.typed} /></strong>
        {:else if last}
          <span class={{ miss: !last.correct }}><Fact question={last.question} /></span>
        {/if}
      </p>
      <p class="hint">
        {quiz.hint}{quiz.choices && !settings.fullMonths ? ", 3 letters are enough" : ""}
      </p>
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

  header button {
    min-height: 48px;
    margin-left: auto;
    padding: 0;
    border: 0;
    background: none;
    text-decoration: underline;
    text-underline-offset: 4px;
    cursor: pointer;
  }

  header b {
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
    container-type: inline-size;
  }

  p {
    display: grid;
    place-items: center;
    height: 64px;
    margin: 0 16px;
    font-size: 22px;
    font-weight: 700;
  }

  /* long numbers shrink to fit */
  strong {
    --fit: calc(92cqw / (var(--length) * 0.68));
    font-size: min(48px, var(--fit));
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
      font-size: min(64px, var(--fit));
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
