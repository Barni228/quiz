import { mount } from "svelte";
import "./app.css";
import App from "./App.svelte";

// Works offline once this has run. Not on localhost, where the saved copy would
// also show up in place of any other project that uses the same port.
if (import.meta.env.PROD && "serviceWorker" in navigator && location.hostname !== "localhost") {
  navigator.serviceWorker.register("./sw.js").then(
    // Safari doesn't always look for a new version by itself. This fails when offline,
    // and then the next visit tries again
    (registration) => registration.update().catch(() => {}),
    (error) => console.warn("The site won't work offline:", error),
  );
}

export default mount(App, { target: document.getElementById("app")! });
