import { defineConfig } from "astro/config";
import icon from "astro-icon";
import sitemap from "@astrojs/sitemap";

export default defineConfig({
  site: "https://poza.co",
  output: "static",
  integrations: [icon(), sitemap({ filter: page => !new URL(page).pathname.startsWith('/v2') })],
});
