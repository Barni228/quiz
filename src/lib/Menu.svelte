<script lang="ts">
  import { ALPHABET, quizzes } from "./quizzes";

  // a opens the first quiz, b the second, and so on
  function onkeydown(e: KeyboardEvent) {
    if (e.ctrlKey || e.metaKey || e.altKey || e.repeat) return;
    const quiz = quizzes[ALPHABET.indexOf(e.key.toLowerCase())];
    if (quiz) location.hash = quiz.id;
  }
</script>

<svelte:window {onkeydown} />

<main>
  <h1>Quizzes</h1>
  <ul>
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
</main>

<style>
  main {
    min-height: 100dvh;
    display: flex;
    flex-direction: column;
    padding-top: env(safe-area-inset-top);
  }

  h1 {
    margin: 0;
    padding: 20px var(--safe-r) 14px var(--safe-l);
    font-size: clamp(28px, 5dvh, 48px);
    font-weight: 800;
    line-height: 1.1;
  }

  ul {
    flex: 1;
    display: flex;
    flex-direction: column;
    list-style: none;
    margin: 0;
    padding: 0;
  }

  li {
    flex: 1;
    display: flex;
    min-height: 52px;
    background: var(--bg);
    color: var(--ink);
  }

  /* fill the strip behind the home indicator */
  li:last-child {
    padding-bottom: env(safe-area-inset-bottom);
  }

  a {
    flex: 1;
    display: flex;
    align-items: center;
    gap: 16px;
    padding: 0 var(--safe-r) 0 var(--safe-l);
    font-size: clamp(18px, 3.2dvh, 32px);
    font-weight: 750;
    text-decoration: none;
  }

  a:active {
    background: var(--ink);
    color: var(--bg);
  }

  @media (hover: hover) {
    a:hover {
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
