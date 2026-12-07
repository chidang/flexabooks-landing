// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';
import { SALES_OPEN } from './src/data/pricing.ts';

export default defineConfig({
  site: process.env.SITE_URL || 'https://flexabooks.com',
  trailingSlash: 'ignore',
  build: { format: 'directory' },
  // Chưa mở bán thì /bang-gia chỉ là trang chuyển hướng, không đưa vào sitemap.
  integrations: [sitemap({ filter: (page) => SALES_OPEN || !page.includes('/bang-gia') })],
  vite: { plugins: [tailwindcss()] },
});
