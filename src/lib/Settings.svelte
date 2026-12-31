<script lang="ts">
  import MenuLink from "./MenuLink.svelte";
  import Prompt from "./Prompt.svelte";
  import { DIGITS, settings, SIZES, type Size } from "./preferences.svelte";

  const sizes = Object.keys(SIZES) as Size[];

  function changeDigits(by: number) {
    settings.digits = Math.min(DIGITS.max, Math.max(DIGITS.min, settings.digits + by));
  }

  function onkeydown(e: KeyboardEvent) {
    if (e.ctrlKey || e.metaKey || e.altKey || e.repeat) return;
    const key = e.key.toLowerCase();
    if (key === "f") settings.size = sizes[(sizes.indexOf(settings.size) + 1) % sizes.length]!;
    else if (key === "m") settings.fullMonths = !settings.fullMonths;
    else if (key === "c") settings.hideClock = !settings.hideClock;
    else if (key === "-" || key === "_") changeDigits(-1);
    else if (key === "+" || key === "=") changeDigits(1);
  }
</script>

<svelte:window {onkeydown} />

<main>
  <header><MenuLink /></header>
  <h1>Settings</h1>

  <div class="preview" data-group="letters" aria-hidden="true"><Prompt text="h" /></div>

  <div class="options">
    <fieldset>
      <legend>Question size <kbd aria-hidden="true">f</kbd></legend>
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
    </fieldset>

    <fieldset>
      <legend>Typing months <kbd aria-hidden="true">m</kbd></legend>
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
    </fieldset>

    <fieldset>
      <legend>
        Digits to remember <kbd aria-hidden="true">-</kbd><kbd aria-hidden="true">+</kbd>
      </legend>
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
    </fieldset>

    <fieldset>
      <legend>Clock during a quiz <kbd aria-hidden="true">c</kbd></legend>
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
    </fieldset>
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
    grid-template-columns: repeat(auto-fit, minmax(min(100%, 280px), 1fr));
    gap: 20px 32px;
    padding: 20px var(--safe-r) calc(24px + env(safe-area-inset-bottom)) var(--safe-l);
  }

  fieldset {
    min-width: 0;
    margin: 0;
    padding: 0;
    border: 0;
  }

  legend {
    padding: 0 0 8px;
    font-size: 18px;
    font-weight: 700;
  }

  legend kbd {
    margin-left: 6px;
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

  button {
    flex: 1 1 0;
    padding: 0;
    border: 0;
    background: var(--ink);
    color: var(--bg);
    font-size: 26px;
    font-weight: 700;
    cursor: pointer;
  }

  button:active {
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
