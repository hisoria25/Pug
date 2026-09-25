// Rasterises the brand SVGs in assets/ into the PNG sizes Expo needs.
// Run from the project root:  node scripts/make-icons.mjs
// Requires: npm i -D sharp
import sharp from 'sharp';

const jobs = [
  ['assets/icon.svg', 1024, 1024, 'assets/icon.png'],
  ['assets/adaptive-icon-foreground.svg', 1024, 1024, 'assets/adaptive-icon.png'],
  ['assets/splash-icon.svg', 1024, 1024, 'assets/splash-icon.png'],
  ['assets/icon.svg', 48, 48, 'assets/favicon.png'],
];

for (const [src, w, h, dest] of jobs) {
  await sharp(src)
    .resize(w, h, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .png()
    .toFile(dest);
  console.log('wrote', dest);
}
