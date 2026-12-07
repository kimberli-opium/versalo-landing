// Renders public/og.png (1200x630) from an inline SVG. Run once: npm run og
import sharp from 'sharp';

const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <rect width="1200" height="630" fill="#0f1b3d"/>
  <circle cx="1080" cy="90" r="260" fill="#1d3a8a" opacity="0.55"/>
  <circle cx="1150" cy="560" r="180" fill="#22c55e" opacity="0.18"/>
  <text x="80" y="140" font-family="Helvetica, Arial, sans-serif" font-size="40" font-weight="700" fill="#86efac" letter-spacing="2">VERSALO</text>
  <text x="80" y="300" font-family="Helvetica, Arial, sans-serif" font-size="88" font-weight="800" fill="#ffffff">Sell in 30 languages</text>
  <text x="80" y="400" font-family="Helvetica, Arial, sans-serif" font-size="88" font-weight="800" fill="#ffffff">by Friday</text>
  <text x="80" y="510" font-family="Helvetica, Arial, sans-serif" font-size="36" fill="#cbd5e1">Translate your Shopify store in one click. Starter $19/month.</text>
</svg>`;

await sharp(Buffer.from(svg)).png({ compressionLevel: 9 }).toFile('public/og.png');
const meta = await sharp('public/og.png').metadata();
console.log(`public/og.png ${meta.width}x${meta.height}`);
