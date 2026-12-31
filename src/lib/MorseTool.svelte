<script lang="ts">
  import Glyphs from "./Glyphs.svelte";
  import { toText, translate } from "./morse";
  import ToolPage from "./ToolPage.svelte";

  let { name }: { name: string } = $props();

  let input = $state("");
  const translation = $derived(translate(input));
  const unknown = $derived([
    ...new Set(translation.words.flat().flatMap(({ char, code }) => (code ? [] : (char ?? [])))),
  ]);

  // Dots and dashes are hard to reach on a phone's keyboard
  const KEYS = [
    { text: ".", name: "Dot" },
    { text: "-", name: "Dash" },
    { text: " ", name: "Next letter", label: "next letter" },
    { text: " / ", name: "Next word", label: "next word" },
  ];
</script>

<ToolPage {name} label="Type text or Morse code" bind:input result={toText(translation)}>
  {#snippet keys()}
    <div class="keys">
      {#each KEYS as key (key.name)}
        <button type="button" aria-label={key.name} onclick={() => (input += key.text)}>
          {#if key.label}{key.label}{:else}<Glyphs text={key.text} />{/if}
        </button>
      {/each}
      <button type="button" aria-label="Delete" onclick={() => (input = input.replace(/( \/ |.)$/s, ""))}>
        ⌫
      </button>
    </div>
  {/snippet}

  {#if translation.words.length === 0}
    <p>Try <b>hello</b> or <b>... --- ...</b></p>
  {:else if translation.to === "text"}
    <p class="text">
      {#each translation.words as word, i (i)}
        <span>
          {#each word as { char, code }, j (j)}
            {#if char}{char}{:else}<span class="miss"><Glyphs text={code!} /></span>{/if}
          {/each}
        </span>
      {/each}
    </p>
  {:else}
    <div class="morse">
      {#each translation.words as word, i (i)}
        <div class="word">
          {#each word as { char, code }, j (j)}
            {#if code}
              <span class="letter"><Glyphs text={code} /><small>{char}</small></span>
            {/if}
          {/each}
        </div>
      {/each}
    </div>
  {/if}

  {#if unknown.length > 0}
    <p>No Morse code for <span class="miss">{unknown.join(" ")}</span></p>
  {/if}
</ToolPage>

<style>
  .keys {
    display: flex;
    gap: 1px;
    margin-top: 1px;
  }

  .keys button {
    flex: 1 1 0;
    display: grid;
    place-items: center;
    min-width: 0;
    height: 56px;
    padding: 0 4px;
    border: 0;
    background: color-mix(in srgb, var(--ink) 16%, var(--bg));
    font-size: 15px;
    font-weight: 700;
    line-height: 1.15;
    cursor: pointer;
  }

  .keys button:nth-child(-n + 2) {
    font-size: 48px;
    line-height: 0;
  }

  .keys button:last-child {
    font-size: 22px;
  }

  .keys button:active {
    background: var(--ink);
    color: var(--bg);
  }

  /* computers have these on the keyboard */
  @media (hover: hover) and (pointer: fine) {
    .keys {
      display: none;
    }
  }

  p {
    margin: 0;
    font-size: 20px;
  }

  p + p,
  div + p {
    margin-top: 20px;
  }

  .text {
    display: flex;
    flex-wrap: wrap;
    gap: 0 0.3em;
    font-size: clamp(36px, 7dvh, 64px);
    font-weight: 800;
    line-height: 1.2;
    overflow-wrap: anywhere;
  }

  .morse {
    display: flex;
    flex-wrap: wrap;
    gap: 24px 48px;
  }

  .word {
    display: flex;
    flex-wrap: wrap;
    gap: 16px 26px;
  }

  .letter {
    display: grid;
    justify-items: center;
    gap: 4px;
    font-size: 48px;
    line-height: 0.6;
  }

  small {
    font-size: 20px;
    font-weight: 700;
    line-height: 1.2;
  }
</style>
