<script lang="ts">
  import { isNumber, loadWords, toChunks, toDigits, type WordList } from "./major";
  import ToolPage from "./ToolPage.svelte";

  let { name }: { name: string } = $props();

  const FEW = 8;
  const MANY = 60;

  let input = $state("");
  let more = $state(false);
  let list = $state.raw<WordList>();
  let failed = $state(false);

  $effect(() => {
    loadWords().then(
      (words) => (list = words),
      () => (failed = true),
    );
  });

  /** Words picked by hand, by the chunk's place and digits. The rest use the first word. */
  let picked = $state<Record<string, string>>({});

  const chunks = $derived.by(() => {
    if (!list || !isNumber(input)) return [];
    return toChunks(input, list).map((digits, i) => {
      const { picture, other } = list!.byDigits.get(digits)!;
      const words = [...picture, ...other];
      const key = `${i} ${digits}`;
      return { key, digits, words, word: picked[key] ?? words[0]! };
    });
  });

  const words = $derived.by(() => {
    if (!list || isNumber(input)) return [];
    return (input.match(/[\p{L}'’]+/gu) ?? []).map((word) => toDigits(word, list!));
  });

  const number = $derived(words.map((word) => word.digits).join(""));
  const hasMore = $derived(chunks.some((chunk) => chunk.words.length > FEW));

  function onkeydown(e: KeyboardEvent) {
    if (e.key !== "Enter" || !e.shiftKey || !hasMore) return;
    e.preventDefault();
    more = !more;
  }
</script>

<svelte:window {onkeydown} />

<ToolPage
  {name}
  label="Type a number or words"
  bind:input
  result={chunks.map((chunk) => chunk.word).join(" ") || number}
>
  {#if failed}
    <p>The word list didn't load. Check your internet and open this page again.</p>
  {:else if chunks.length > 0}
    <p class="big">
      {#each chunks as { key, digits, word } (key)}
        <span class="pair">{word}<small>{digits}</small></span>
      {/each}
    </p>
    {#each chunks as { key, digits, words, word } (key)}
      <div class="choices" role="group" aria-label="Words for {digits}">
        <b>{digits}</b>
        {#each words.slice(0, more ? MANY : FEW) as choice (choice)}
          <button
            type="button"
            aria-pressed={choice === word}
            onclick={() => (picked[key] = choice)}>{choice}</button
          >
        {/each}
      </div>
    {/each}
  {:else if words.length > 0}
    <p class="big number">{number || "No digits"}</p>
    <p class="words">
      {#each words as { word, digits, guessed }, i (i)}
        <span class="pair">{word}<small>{digits || "–"}{guessed && digits ? "?" : ""}</small></span>
      {/each}
    </p>
    {#if words.some((word) => word.guessed && word.digits)}
      <p>? is a guess from the spelling, because the word isn't in the list.</p>
    {/if}
  {:else}
    <p>Try <b>1492</b>, <b>14 92</b> to split it yourself, or <b>turban</b></p>
  {/if}

  {#snippet actions()}
    {#if hasMore}
      <button type="button" onclick={() => (more = !more)} aria-keyshortcuts="Shift+Enter">
        {more ? "Fewer words" : "More words"} <kbd aria-hidden="true">Shift Enter</kbd>
      </button>
    {/if}
  {/snippet}
</ToolPage>

<style>
  p {
    margin: 0;
    font-size: 20px;
  }

  p + p {
    margin-top: 20px;
  }

  .big,
  .words {
    display: flex;
    flex-wrap: wrap;
    gap: 12px 24px;
    font-size: clamp(36px, 7dvh, 64px);
    font-weight: 800;
    line-height: 1.1;
    overflow-wrap: anywhere;
  }

  .number {
    display: block;
    font-variant-numeric: tabular-nums;
  }

  .words {
    font-size: 24px;
  }

  .pair {
    display: grid;
  }

  small {
    font-size: 20px;
    font-weight: 700;
    line-height: 1.4;
    font-variant-numeric: tabular-nums;
  }

  .choices {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 8px;
    margin-top: 24px;
  }

  .choices b {
    min-width: 2.2ch;
    margin-right: 8px;
    font-size: 24px;
    font-weight: 800;
    font-variant-numeric: tabular-nums;
  }

  .choices button {
    min-height: 44px;
    padding: 0 14px;
    border: 0;
    background: color-mix(in srgb, var(--ink) 14%, var(--bg));
    font-size: 18px;
    cursor: pointer;
  }

  .choices button[aria-pressed="true"] {
    background: var(--ink);
    color: var(--bg);
  }
</style>
