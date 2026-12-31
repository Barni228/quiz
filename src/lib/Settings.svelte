<script lang="ts">
  import MenuLink from "./MenuLink.svelte";
  import Prompt from "./Prompt.svelte";
  import {
    DEFAULTS,
    DIGITS,
    settings,
    SIZES,
    type Settings,
    type Size,
  } from "./preferences.svelte";

  const sizes = Object.keys(SIZES) as Size[];

  function changeDigits(by: number) {
    settings.digits = Math.min(DIGITS.max, Math.max(DIGITS.min, settings.digits + by));
  }

  /** With Shift, these put a setting back to its default. */
  const RESET_KEYS: Record<string, keyof Settings> = {
    f: "size",
    m: "fullMonths",
    d: "digits",
    c: "hideClock",
  };

  function reset<K extends keyof Settings>(setting: K) {
    settings[setting] = DEFAULTS[setting];
  }

  function onkeydown(e: KeyboardEvent) {
    if (e.ctrlKey || e.metaKey || e.altKey || e.repeat) return;
    const key = e.key.toLowerCase();
    if (e.shiftKey && RESET_KEYS[key]) reset(RESET_KEYS[key]);
    else if (key === "f") settings.size = sizes[(sizes.indexOf(settings.size) + 1) % sizes.length]!;
    else if (key === "m") settings.fullMonths = !settings.fullMonths;
    else if (key === "c") settings.hideClock = !settings.hideClock;
    else if (key === "-" || key === "_") changeDigits(-1);
    else if (key === "+" || key === "=") changeDigits(1);
  }
</script>

<svelte:window {onkeydown} />

{#snippet title(setting: keyof Settings, text: string, keys: string[], resetKey: string)}
  <div class="title">
    <h2 id="{setting}-title">{text}</h2>
    {#each keys as key (key)}<kbd aria-hidden="true">{key}</kbd>{/each}
    <button
      type="button"
      aria-label="Reset {text.toLowerCase()}"
      aria-keyshortcuts="Shift+{resetKey}"
      disabled={settings[setting] === DEFAULTS[setting]}
      onclick={() => reset(setting)}
    >
      Reset <kbd aria-hidden="true">Shift {resetKey}</kbd>
    </button>
  </div>
{/snippet}

<main>
  <header><MenuLink /></header>
  <h1>Settings</h1>

  <div class="preview" data-group="letters" aria-hidden="true"><Prompt text="h" /></div>

  <div class="options">
    <div role="radiogroup" aria-labelledby="size-title">
      {@render title("size", "Question size", ["f"], "F")}
      <div class="choices">
        {#each sizes as size (size)}
          <label>
            <input
              type="radio"
              name="size"
              value={size}
              aria-label={SIZES[size].name}
              bind:group={settings.size}
            />
            <span>{size}</span>
          </label>
        {/each}
      </div>
    </div>

    <div role="radiogroup" aria-labelledby="fullMonths-title">
      {@render title("fullMonths", "Typing months", ["m"], "M")}
      <div class="choices">
        <label>
          <input type="radio" name="months" value={false} bind:group={settings.fullMonths} />
          <span>3 letters</span>
        </label>
        <label>
          <input type="radio" name="months" value={true} bind:group={settings.fullMonths} />
          <span>Full name</span>
        </label>
      </div>
    </div>

    <div role="group" aria-labelledby="digits-title">
      {@render title("digits", "Digits to remember", ["-", "+"], "D")}
      <div class="choices">
        <button
          type="button"
          aria-label="Fewer digits"
          aria-keyshortcuts="-"
          disabled={settings.digits === DIGITS.min}
          onclick={() => changeDigits(-1)}>−</button
        >
        <output>{settings.digits}</output>
        <button
          type="button"
          aria-label="More digits"
          aria-keyshortcuts="+"
          disabled={settings.digits === DIGITS.max}
          onclick={() => changeDigits(1)}>+</button
        >
      </div>
    </div>

    <div role="radiogroup" aria-labelledby="hideClock-title">
      {@render title("hideClock", "Clock during a quiz", ["c"], "C")}
      <div class="choices">
        <label>
          <input type="radio" name="clock" value={false} bind:group={settings.hideClock} />
          <span>Show</span>
        </label>
        <label>
          <input type="radio" name="clock" value={true} bind:group={settings.hideClock} />
          <span>Hide</span>
        </label>
      </div>
    </div>
  </div>
</main>

<style>
  main {
    min-height: 100dvh;
    display: flex;
    flex-direction: column;
    padding-top: env(safe-area-inset-top);
  }

  header {
    display: flex;
    align-items: center;
    gap: 14px;
    min-height: 56px;
    padding: 0 var(--safe-r) 0 var(--safe-l);
  }

  h1 {
    margin: 0;
    padding: 4px var(--safe-r) 16px var(--safe-l);
    font-size: clamp(28px, 5dvh, 48px);
    font-weight: 800;
    line-height: 1.1;
  }

  .preview {
    flex: 1;
    display: flex;
    min-height: 150px;
    background: var(--bg);
    color: var(--ink);
  }

  .options {
    display: grid;
    gap: 12px 32px;
    padding: 12px var(--safe-r) calc(24px + env(safe-area-inset-bottom)) var(--safe-l);
  }

  /* computers also show the shortcuts, so they need more room */
  @media (min-width: 900px), (min-width: 700px) and (pointer: coarse) {
    .options {
      grid-template-columns: 1fr 1fr;
    }
  }

  @media (min-width: 1600px) {
    .options {
      grid-template-columns: repeat(4, 1fr);
    }
  }

  .title {
    display: flex;
    align-items: center;
    gap: 8px;
  }

  h2 {
    margin: 0;
    font-size: 18px;
    font-weight: 700;
  }

  .title button {
    display: flex;
    align-items: center;
    gap: 8px;
    min-height: 44px;
    margin-left: auto;
    padding: 0 0 0 16px;
    border: 0;
    background: none;
    font-weight: 600;
    text-decoration: underline;
    text-underline-offset: 4px;
    cursor: pointer;
  }

  .choices {
    display: flex;
    border: 2px solid var(--ink);
  }

  label {
    position: relative;
    flex: 1 1 0;
    cursor: pointer;
    touch-action: manipulation;
    -webkit-tap-highlight-color: transparent;
  }

  /* the text next to it is the button; this stays for keyboards and screen readers */
  input {
    position: absolute;
    inset: 0;
    margin: 0;
    opacity: 0;
    cursor: pointer;
  }

  .choices button {
    flex: 1 1 0;
    padding: 0;
    border: 0;
    background: var(--ink);
    color: var(--bg);
    font-size: 26px;
    font-weight: 700;
    cursor: pointer;
  }

  .choices button:active {
    background: var(--bg);
    color: var(--ink);
  }

  button:disabled {
    opacity: 0.4;
    cursor: default;
  }

  label span,
  output {
    display: grid;
    place-items: center;
    min-height: 52px;
    font-size: 18px;
    font-weight: 700;
  }

  output {
    flex: 1 1 0;
    font-size: 22px;
  }

  input:checked + span {
    background: var(--ink);
    color: var(--bg);
  }

  input:focus-visible + span,
  button:focus-visible {
    outline: 3px solid #f6c515;
    outline-offset: 3px;
  }
</style>
