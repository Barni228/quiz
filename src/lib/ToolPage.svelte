<script lang="ts">
  import type { Snippet } from "svelte";
  import MenuLink from "./MenuLink.svelte";

  interface Props {
    name: string;
    /** What to type. */
    label: string;
    input: string;
    /** What the Copy button copies. Nothing to copy hides the button. */
    result: string;
    /** Extra buttons under the input. */
    keys?: Snippet;
    /** Extra buttons next to Copy. */
    actions?: Snippet;
    children: Snippet;
  }

  let { name, label, input = $bindable(), result, keys, actions, children }: Props = $props();

  let copied = $state<"yes" | "no">();
  let field: HTMLTextAreaElement;

  // Computers can start typing right away. On phones the keyboard would cover the page
  const hasKeyboard = matchMedia("(hover: hover) and (pointer: fine)").matches;
  $effect(() => {
    if (hasKeyboard) field.focus();
  });

  // The last copy says nothing about a new result
  $effect(() => {
    void result;
    copied = undefined;
  });

  async function copy() {
    if (!result) return;
    try {
      await navigator.clipboard.writeText(result);
      copied = "yes";
    } catch {
      copied = "no";
    }
  }

  function onkeydown(e: KeyboardEvent) {
    if (e.key !== "Enter" || e.shiftKey || e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.isComposing || (e.target as Element).closest("a, button")) return;
    e.preventDefault();
    if (hasKeyboard) copy();
    else field.blur(); // "done": puts the phone's keyboard away
  }
</script>

<svelte:window {onkeydown} />

<main>
  <header><MenuLink /></header>
  <h1>{name}</h1>

  <label for="input">{label}</label>
  <textarea
    id="input"
    rows="2"
    maxlength="1000"
    autocomplete="off"
    autocapitalize="off"
    autocorrect="off"
    spellcheck="false"
    enterkeyhint="done"
    bind:this={field}
    bind:value={input}
  ></textarea>
  {@render keys?.()}

  <section aria-live="polite">{@render children()}</section>

  {#if result}
    <div class="actions">
      <button type="button" onclick={copy} aria-keyshortcuts="Enter">
        {copied === "yes" ? "Copied" : copied === "no" ? "Couldn't copy" : "Copy"}
        <kbd aria-hidden="true">Enter</kbd>
      </button>
      {@render actions?.()}
    </div>
  {/if}
</main>

<style>
  main {
    display: flex;
    flex-direction: column;
    min-height: 100dvh;
    max-width: 1100px;
    margin: 0 auto;
    padding: env(safe-area-inset-top) var(--safe-r) calc(24px + env(safe-area-inset-bottom))
      var(--safe-l);
  }

  header {
    display: flex;
    align-items: center;
    gap: 14px;
    min-height: 56px;
  }

  h1 {
    margin: 4px 0 16px;
    font-size: clamp(28px, 5dvh, 48px);
    font-weight: 800;
    line-height: 1.1;
  }

  label {
    margin-bottom: 8px;
    font-size: 18px;
    font-weight: 700;
  }

  textarea {
    display: block;
    width: 100%;
    padding: 12px 16px;
    border: 0;
    border-radius: 0;
    background: var(--ink);
    color: var(--bg);
    font: inherit;
    font-size: clamp(24px, 4dvh, 34px);
    font-weight: 700;
    line-height: 1.3;
    resize: none;
    field-sizing: content;
    min-height: calc(2lh + 24px);
    max-height: 40dvh;
  }

  textarea:focus-visible {
    outline-color: var(--bg);
  }

  section {
    margin: 24px 0;
  }

  .actions {
    display: flex;
    gap: 12px;
    max-width: 640px;
  }

  .actions :global(button) {
    flex: 1 1 0;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 10px;
    min-height: 56px;
    border: 0;
    background: var(--ink);
    color: var(--bg);
    font-size: 18px;
    font-weight: 750;
    cursor: pointer;
  }

  .actions :global(button:focus-visible) {
    outline-offset: 3px;
  }
</style>
