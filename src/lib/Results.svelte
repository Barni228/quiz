<script lang="ts">
  import Fact from "./Fact.svelte";
  import type { Round } from "./round.svelte";

  interface Props {
    round: Round;
    seconds: number;
    onagain: () => void;
    /** Left out after the last quiz. */
    onnext?: () => void;
  }

  let { round, seconds, onagain, onnext }: Props = $props();

  const total = $derived(round.questions.length);
  const accuracy = $derived(Math.round((round.score / total) * 100));
  const missed = $derived(round.answered.filter((a) => !a.correct));
  const late = $derived(seconds > round.quiz.target);
</script>

<section>
  <h1 class={{ imperfect: late || missed.length > 0 }}>{accuracy}%</h1>

  <dl>
    <div>
      <dt>Time</dt>
      <dd><b class={{ miss: late }}>{seconds}s</b> of {round.quiz.target}s</dd>
    </div>
    <div>
      <dt>Correct</dt>
      <dd><b class={{ miss: missed.length > 0 }}>{round.score}</b> of {total}</dd>
    </div>
  </dl>

  {#if missed.length > 0}
    <h2>Missed</h2>
    <ul>
      {#each missed as { question } (question.prompt)}
        <li><Fact {question} /></li>
      {/each}
    </ul>
  {/if}

  <div class="actions">
    <button type="button" onclick={onagain} aria-keyshortcuts="Enter">
      Go again <kbd aria-hidden="true">Enter</kbd>
    </button>
    {#if onnext}
      <button type="button" onclick={onnext} aria-keyshortcuts="n">
        Next <kbd aria-hidden="true">n</kbd>
      </button>
    {/if}
  </div>
</section>

<style>
  section {
    flex: 1;
    display: flex;
    flex-direction: column;
    justify-content: center;
    gap: 20px;
    width: 100%;
    max-width: 640px;
    margin: 0 auto;
    padding: 20px var(--safe-r) calc(24px + env(safe-area-inset-bottom)) var(--safe-l);
  }

  h1 {
    margin: 0;
    font-size: clamp(72px, min(25vw, 28dvh), 190px);
    font-weight: 800;
    letter-spacing: -0.02em;
    line-height: 1;
  }

  .imperfect {
    padding: 0.14em 0.16em;
    background: var(--ink);
    color: var(--red);
  }

  dl {
    margin: 0;
    display: grid;
    gap: 8px;
    font-size: 20px;
  }

  dl div {
    display: flex;
    justify-content: space-between;
  }

  dd {
    margin: 0;
    font-variant-numeric: tabular-nums;
  }

  b {
    font-weight: 800;
  }

  h2 {
    margin: 0 0 -12px;
    font-size: 20px;
    font-weight: 600;
  }

  ul {
    display: flex;
    flex-wrap: wrap;
    gap: 4px 22px;
    list-style: none;
    margin: 0;
    padding: 0;
    font-size: 20px;
    font-weight: 750;
  }

  .actions {
    display: flex;
    gap: 12px;
  }

  button {
    flex: 1 1 0;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 10px;
    min-height: 60px;
    border: 0;
    background: var(--ink);
    color: var(--bg);
    font-size: 20px;
    font-weight: 750;
    cursor: pointer;
  }

  button:focus-visible {
    outline-offset: 3px;
  }
</style>
