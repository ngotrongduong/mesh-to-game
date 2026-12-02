// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

// GitHub Pages project site. When a custom domain is added: set `site` to it and `base` to '/'.
export default defineConfig({
  site: 'https://ngotrongduong.github.io',
  base: '/mesh-to-game',
  trailingSlash: 'always',
  integrations: [sitemap()],
});
