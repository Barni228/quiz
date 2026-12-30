<script lang="ts">
  /** Shows text as is, but draws Morse code as real dots and dashes. */
  let { text }: { text: string } = $props();

  const isMorse = $derived(/^[.-]+$/.test(text));
</script>

{#if isMorse}
  <span class="morse" role="img" aria-label={text}>
    {#each text as symbol, i (i)}<i class={{ dash: symbol === "-" }}></i>{/each}
  </span>
{:else}
  {text}
{/if}

<style>
  .morse {
    display: inline-flex;
    gap: max(0.12em, 4px);
    vertical-align: middle;
  }

  /* the minimums keep dots readable in small text */
  i {
    width: max(0.24em, 8px);
    height: max(0.24em, 8px);
    border-radius: 1em;
    background: currentColor;
  }

  .dash {
    width: max(0.62em, 20px);
  }
</style>
