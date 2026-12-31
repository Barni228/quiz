import { createHash } from "node:crypto";
import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join, relative, sep } from "node:path";
import { svelte } from "@sveltejs/vite-plugin-svelte";
import { defineConfig, type Plugin } from "vite";

/** Writes sw.js, which makes the site work offline, with a list of every built file. */
function offline(): Plugin {
  return {
    name: "offline",
    apply: "build",
    writeBundle({ dir }) {
      const worker = readFileSync("src/sw.js", "utf8");
      const hash = createHash("sha256").update(worker);

      const files = readdirSync(dir!, { recursive: true, withFileTypes: true })
        .filter((entry) => entry.isFile() && !entry.name.startsWith("."))
        .map((entry) => relative(dir!, join(entry.parentPath, entry.name)).replaceAll(sep, "/"))
        .sort();
      for (const file of files) hash.update(file).update(readFileSync(join(dir!, file)));

      const urls = files.map((file) => (file === "index.html" ? "./" : file));
      writeFileSync(
        join(dir!, "sw.js"),
        worker
          .replace("__VERSION__", hash.digest("hex").slice(0, 12))
          .replace('["__FILES__"]', JSON.stringify(urls)),
      );
    },
  };
}

export default defineConfig({
  // relative paths, so it works at username.github.io/<any repo name>/
  base: "./",
  plugins: [svelte(), offline()],
});
