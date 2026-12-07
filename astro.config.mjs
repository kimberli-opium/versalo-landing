import { defineConfig } from 'astro/config';

// Public URL: canonical and og:image are built from it. tests/page.spec.ts
// repeats it on purpose as an independent expected value; keep them in step.
export default defineConfig({
  site: 'https://versalo-shopify.netlify.app',
  output: 'static',
  build: { inlineStylesheets: 'always' },
});
