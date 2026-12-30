<script lang="ts">
  import Menu from "./lib/Menu.svelte";
  import Play from "./lib/Play.svelte";
  import { quizzes } from "./lib/quizzes";

  // The open quiz lives in the URL, so the phone's back button returns to the menu
  let id = $state(location.hash.slice(1));
  const quiz = $derived(quizzes.find((q) => q.id === id));

  let themeColor = $state("");

  $effect.pre(() => {
    const root = document.documentElement;
    if (quiz) root.dataset.group = quiz.group;
    else delete root.dataset.group;
    themeColor = getComputedStyle(root).getPropertyValue("--bg");
  });
</script>

<svelte:window onhashchange={() => (id = location.hash.slice(1))} />

<svelte:head>
  <title>{quiz?.name ?? "Quizzes"}</title>
  <meta name="theme-color" content={themeColor} />
</svelte:head>

{#if quiz}
  {#key quiz}
    <Play {quiz} />
  {/key}
{:else}
  <Menu />
{/if}
