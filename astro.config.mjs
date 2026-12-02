// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

// Cloudflare Pages. When a custom domain is added: set `site` to it.
export default defineConfig({
  site: 'https://meshtogame.pages.dev',
  trailingSlash: 'always',
  integrations: [sitemap()],
});
