<script lang="ts">
  import Glyphs from "./Glyphs.svelte";
  import { settings, SIZES } from "./preferences.svelte";

  /** The big question. A pair is two letters, separated by a space. */
  let { text, pair = false }: { text: string; pair?: boolean } = $props();

  // Dashes are wide, so Morse needs a bit more room than its length suggests
  const length = $derived(
    Math.max(1, /^[.-]+$/.test(text) ? text.length * 1.1 : text.length),
  );
</script>

<div class="prompt" style:--size={SIZES[settings.size].scale}>
  {#if pair}
    <span class="pair" style:--length={length}>
      {#each text.split(" ") as letter, i (i)}
        {i ? " " : ""}<span>{letter}</span>
      {/each}
    </span>
  {:else}
    <span style:--length={length}><Glyphs {text} /></span>
  {/if}
</div>

<style>
  /* the text grows to fill whatever room this box has, times the size setting */
  .prompt {
    container-type: size;
    flex: 1;
    min-height: 0;
    display: grid;
    place-items: center;
  }

  .prompt > span {
    /* never wider than the box, whatever the size */
    --width: min(88cqw * var(--size), 96cqw);
    font-size: min(
      70cqh * var(--size),
      420px * var(--size),
      var(--width) / max(var(--length) * 0.6 + 0.5, var(--length) * 0.68)
    );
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
</style>
