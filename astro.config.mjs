// @ts-check
import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import tailwindcss from '@tailwindcss/vite';

// SITE_URL lets a custom domain be added later without code changes
// (set it in the deploy workflow and add public/CNAME).
const site = process.env.SITE_URL ?? 'https://charfidali.github.io';

export default defineConfig({
  site,
  output: 'static',
  trailingSlash: 'ignore',
  integrations: [react()],
  vite: { plugins: [tailwindcss()] },
});
