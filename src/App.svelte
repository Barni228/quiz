<script lang="ts">
  import Menu from "./lib/Menu.svelte";
  import Play from "./lib/Play.svelte";
  import { quizzes } from "./lib/quizzes";
  import { tools } from "./lib/tools";
  import Settings from "./lib/Settings.svelte";
  import { saveSettings } from "./lib/preferences.svelte";

  const SETTINGS = "settings";

  // The open page lives in the URL, so the phone's back button returns to the menu
  let id = $state(location.hash.slice(1));
  const quiz = $derived(quizzes.find((q) => q.id === id));
  const tool = $derived(tools.find((t) => t.id === id));
  const page = $derived(quiz ?? tool);

  // Runs again whenever a setting changes
  $effect(saveSettings);

  let themeColor = $state("");

  $effect.pre(() => {
    const root = document.documentElement;
    if (page) root.dataset.group = page.group;
    else delete root.dataset.group;
    themeColor = getComputedStyle(root).getPropertyValue("--bg");
  });
</script>

<svelte:window onhashchange={() => (id = location.hash.slice(1))} />

<svelte:head>
  <title>{page?.name ?? (id === SETTINGS ? "Settings" : "Quizzes")}</title>
  <meta name="theme-color" content={themeColor} />
</svelte:head>

{#if quiz}
  {#key quiz}
    <Play {quiz} />
  {/key}
{:else if tool}
  <tool.component name={tool.name} />
{:else if id === SETTINGS}
  <Settings />
{:else}
  <Menu />
{/if}
