<script lang="ts">
  import Glyphs from "./Glyphs.svelte";
  import type { Question } from "./quizzes";

  /** A question with its answer: "x = 24", "v > t", or just the number to remember. */
  let { question }: { question: Question } = $props();

  const comparison = $derived(/^[<>]$/.test(question.answers[0]!));
</script>

<span class="fact">
  {#if comparison}
    {question.prompt.replace(" ", ` ${question.answers[0]} `)}
  {:else if question.answers[0] === question.prompt}
    {question.prompt}
  {:else}
    <Glyphs text={question.prompt} /> =
    {#each question.answers as answer, i (answer)}
      {i ? " or " : ""}<Glyphs text={answer} />
    {/each}
  {/if}
</span>

<style>
  .fact {
    white-space: nowrap;
  }
</style>
