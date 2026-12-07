# Versalo landing page

One-page landing page for Versalo (a fictional product that translates Shopify stores into 30 languages). Static Astro, no web fonts, inline CSS and JS, one OG image.

Live: https://versalo-shopify.netlify.app

```sh
npm install
npm run dev        # local dev server
npm run build      # static output in dist/
npm run check      # type check
npx playwright install chromium
npm test           # builds, serves dist/ and runs the Playwright tests at 390px
npm run og         # regenerate public/og.png (1200x630)
```

The site URL lives in `astro.config.mjs` (`site`); canonical and og:image are built from it.
