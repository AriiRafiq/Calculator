// @ts-check
import { defineConfig } from 'astro/config';

// For GitHub Pages project sites set BASE_PATH=/Calculator (the deploy workflow does this).
// For a custom domain or a user site leave it unset.
export default defineConfig({
  site: process.env.SITE_URL || undefined,
  base: process.env.BASE_PATH || '/',
});
