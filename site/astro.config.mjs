import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import sitemap from '@astrojs/sitemap';
export default defineConfig({ site: 'https://leadcommand.ai', integrations: [react(), sitemap()], output: 'static' });
