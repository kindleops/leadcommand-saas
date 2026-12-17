import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
export default defineConfig({ site: 'https://leadcommand.ai', integrations: [sitemap({ filter: (page) => !/\/(signin|review)(\/|$)/.test(new URL(page).pathname) })], output: 'static', redirects: { '/demo': '/walkthrough' } });
