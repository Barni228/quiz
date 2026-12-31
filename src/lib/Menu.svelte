<script lang="ts">
  import { ALPHABET, quizzes } from "./quizzes";
  import { tools } from "./tools";

  // a opens the first quiz, b the second, and so on, then the tools
  const pages = [...quizzes, ...tools];

  function onkeydown(e: KeyboardEvent) {
    if (e.ctrlKey || e.metaKey || e.altKey || e.repeat) return;
    const key = e.key.toLowerCase();
    const page = pages[ALPHABET.indexOf(key)];
    if (page) location.hash = page.id;
    else if (key === "s") location.hash = "settings";
  }
</script>

<svelte:window {onkeydown} />

<main>
  <header>
    <h1>Quizzes</h1>
    <a href="#settings" aria-keyshortcuts="s">Settings</a>
    <kbd aria-hidden="true">s</kbd>
  </header>
  <ul aria-label="Quizzes">
    {#each quizzes as quiz, i (quiz.id)}
      <li data-group={quiz.group}>
        <a href="#{quiz.id}" aria-keyshortcuts={ALPHABET[i]}>
          <kbd aria-hidden="true">{ALPHABET[i]}</kbd>
          <span>{quiz.name}</span>
          <small>{quiz.target}s</small>
        </a>
      </li>
    {/each}
  </ul>
  <ul class="tools" aria-label="Tools">
    {#each tools as tool, i (tool.id)}
      <li>
        <a href="#{tool.id}" aria-keyshortcuts={ALPHABET[quizzes.length + i]}>
          <kbd aria-hidden="true">{ALPHABET[quizzes.length + i]}</kbd>
          <span>{tool.name}</span>
        </a>
      </li>
    {/each}
  </ul>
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
    padding: 14px var(--safe-r) 8px var(--safe-l);
  }

  header a {
    display: flex;
    align-items: center;
    min-height: 48px;
    text-underline-offset: 4px;
  }

  h1 {
    margin: 0 auto 0 0;
    font-size: clamp(28px, 5dvh, 48px);
    font-weight: 800;
    line-height: 1.1;
  }

  /* the same height for every row, in both lists */
  ul {
    flex: 10;
    display: flex;
    flex-direction: column;
    list-style: none;
    margin: 0;
    padding: 0;
  }

  li {
    flex: 1;
    display: flex;
    min-height: 48px;
    background: var(--bg);
    color: var(--ink);
  }

  .tools {
    flex: 2;
  }

  /* fill the strip behind the home indicator */
  .tools li:last-child {
    padding-bottom: env(safe-area-inset-bottom);
  }

  li a {
    flex: 1;
    display: flex;
    align-items: center;
    gap: 16px;
    padding: 0 var(--safe-r) 0 var(--safe-l);
    font-size: clamp(18px, 3.2dvh, 32px);
    font-weight: 750;
    text-decoration: none;
  }

  li a:active {
    background: var(--ink);
    color: var(--bg);
  }

  @media (hover: hover) {
    li a:hover {
      background: var(--ink);
      color: var(--bg);
    }
  }

  small {
    margin-left: auto;
    font-size: 0.8em;
    font-variant-numeric: tabular-nums;
  }
</style>
