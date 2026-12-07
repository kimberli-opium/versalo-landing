import { defineConfig } from 'astro/config';

// The one place the public URL lives: canonical and og:image are built from it.
export default defineConfig({
  site: 'https://versalo-shopify.netlify.app',
  output: 'static',
  build: { inlineStylesheets: 'always' },
});
