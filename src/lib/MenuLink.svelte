<script lang="ts">
  /** The way back to the menu, by click or Esc. */
  function toMenu(e?: Event) {
    e?.preventDefault();
    // replace, so going back from the menu doesn't reopen this page
    location.replace("#");
  }

  function onkeydown(e: KeyboardEvent) {
    if (e.key === "Escape" && !e.ctrlKey && !e.metaKey && !e.altKey) toMenu();
  }
</script>

<svelte:window {onkeydown} />

<a href="#menu" onclick={toMenu} aria-keyshortcuts="Escape">Quizzes</a>
<kbd aria-hidden="true">Esc</kbd>

<style>
  a {
    display: flex;
    align-items: center;
    min-height: 48px;
    text-underline-offset: 4px;
  }
</style>
