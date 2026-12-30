import { svelte } from "@sveltejs/vite-plugin-svelte";
import { defineConfig } from "vite";

export default defineConfig({
  // relative paths, so it works at username.github.io/<any repo name>/
  base: "./",
  plugins: [svelte()],
});
