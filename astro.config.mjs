import { defineConfig } from "astro/config";
import icon from "astro-icon";
import sitemap from "@astrojs/sitemap";

export default defineConfig({
  site: "https://poza.co",
  output: "static",
  integrations: [icon(), sitemap({ filter: page => !['/v2', '/hero-lab'].some(prefix => new URL(page).pathname.startsWith(prefix)) })],
});
