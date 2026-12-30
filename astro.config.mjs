import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

export default defineConfig({
  site: 'https://rkv-07.github.io',
  trailingSlash: 'ignore',
  integrations: [sitemap()],
});
