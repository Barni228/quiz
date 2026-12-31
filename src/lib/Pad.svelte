<script lang="ts">
  import Glyphs from "./Glyphs.svelte";
  import type { PadKind, Quiz } from "./quizzes";

  let { quiz, onpress }: { quiz: Quiz; onpress: (key: string) => void } = $props();

  const EDIT_LABELS: Record<string, string> = { Backspace: "⌫", Enter: "↵" };
  const SPOKEN: Record<string, string> = {
    Backspace: "Delete",
    Enter: "Enter",
    ".": "Dot",
    "-": "Dash",
    "<": "Smaller",
    ">": "Bigger",
  };

  function chunk<T>(items: T[], size: number): T[][] {
    return Array.from({ length: Math.ceil(items.length / size) }, (_, i) =>
      items.slice(i * size, (i + 1) * size),
    );
  }

  // Delete is always bottom right, like on phone keyboards
  const LAYOUTS: Record<PadKind, string[][]> = {
    digits: [...chunk([..."123456789"], 3), ["Enter", "0", "Backspace"]],
    letters: [[..."qwertyuiop"], [..."asdfghjkl"], [..."zxcvbnm"]],
    compare: [["<", ">"]],
    morse: [
      [".", "-"],
      ["Enter", "Backspace"],
    ],
    months: [[..."qwertyuiop"], [..."asdfghjkl"], ["Enter", ..."zxcvbnm", "Backspace"]],
    sounds: [[..."QWERTYUIOP"], [..."ASDFGHJKL"], [..."ZXCVBNM", "Backspace"]],
  };

  // With one-key answers there is nothing to delete or confirm
  const rows = $derived(
    quiz.submit === "key"
      ? LAYOUTS[quiz.pad].map((row) => row.filter((key) => !(key in EDIT_LABELS)))
      : LAYOUTS[quiz.pad],
  );

  function label(key: string): string {
    if (key === "<") return "< smaller";
    if (key === ">") return "> bigger";
    return EDIT_LABELS[key] ?? key;
  }
</script>

<div class={["pad", quiz.pad]}>
  {#each rows as row, i (i)}
    <div class="row">
      {#each row as key (key)}
        <!--
          pointerdown is faster than click and works with two thumbs at once.
          Clicks with detail 0 come from a keyboard or screen reader.
        -->
        <button
          type="button"
          class={{ edit: key in EDIT_LABELS }}
          aria-label={SPOKEN[key] ?? key}
          onpointerdown={(e) => e.button === 0 && onpress(key)}
          onmousedown={(e) => e.preventDefault()}
          onclick={(e) => e.detail === 0 && onpress(key)}
        >
          <Glyphs text={label(key)} />
        </button>
      {/each}
    </div>
  {/each}
</div>

<style>
  .pad {
    --key: color-mix(in srgb, var(--ink) 7%, var(--bg));
    --line: color-mix(in srgb, var(--ink) 30%, var(--bg));
    --row: clamp(50px, 9.5dvh, 76px);
    display: flex;
    flex-direction: column;
    gap: 1px;
    padding: 1px env(safe-area-inset-right) env(safe-area-inset-bottom) env(safe-area-inset-left);
    background: var(--key);
    border-top: 1px solid var(--line);
    overflow: hidden;
    user-select: none;
    -webkit-user-select: none;
  }

  .row {
    display: flex;
    gap: 1px;
  }

  button {
    flex: 1 1 0;
    min-width: 0;
    height: var(--row);
    display: grid;
    place-items: center;
    padding: 0;
    border: 0;
    background: var(--key);
    box-shadow: 0 0 0 1px var(--line);
    font-size: 24px;
    font-weight: 750;
    cursor: pointer;
  }

  button:active {
    background: var(--ink);
    color: var(--bg);
  }

  /* like a phone keyboard: 10, 9 and 7 keys of the same width */
  :is(.letters, .months, .sounds) .row:nth-child(2) {
    padding-inline: 5%;
  }
  :is(.letters, .months, .sounds) .row:nth-child(3) {
    padding-inline: 15%;
  }
  :is(.letters, .months, .sounds) button {
    font-size: 21px;
  }

  /* delete and enter fill the corners */
  .months .row:nth-child(3) {
    padding-inline: 0;
  }
  .sounds .row:nth-child(3) {
    padding-right: 0;
  }
  :is(.months, .sounds) .edit {
    flex-grow: 1.5;
  }

  .compare button {
    height: calc(var(--row) * 2.6);
  }

  .morse button:not(.edit) {
    height: calc(var(--row) * 2);
    font-size: 60px;
  }
</style>
