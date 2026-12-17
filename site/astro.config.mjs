import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import sitemap from '@astrojs/sitemap';
export default defineConfig({ site: 'https://leadcommand.ai', integrations: [react(), sitemap({ filter: (page) => !/\/(signin|review)(\/|$)/.test(new URL(page).pathname) })], output: 'static' });
