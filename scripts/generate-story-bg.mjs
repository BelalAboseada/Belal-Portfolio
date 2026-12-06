/**
 * Generates 1080×1920 Instagram/WhatsApp story backgrounds in the site's dark
 * palette: a solid base, a few of the site's own shapes (hero star, services
 * shapes) and the same two-layer grain the homepage overlays.
 *
 *   node scripts/generate-story-bg.mjs
 *
 * Output: public/brand/story/story-bg-*.png
 */
import sharp from 'sharp';
import { existsSync, mkdirSync } from 'node:fs';

const W = 1080;
const H = 1920;
const OUT = 'public/brand/story';
if (!existsSync(OUT)) mkdirSync(OUT, { recursive: true });

// Shapes lifted from the site.
const STAR = // Hero star (viewBox 0 0 75 76)
  'M27.668 75.939V64.59l4.073-16.005-12.513 11.64-9.894 5.529L.022 49.167l9.603-5.529L25.921 38.4 9.625 33.453.022 27.924l9.312-16.587 9.894 5.529 12.513 11.64-4.073-16.296V.861h19.206V12.21L42.8 28.506l12.513-11.64 9.894-5.529 9.312 16.587-9.604 5.529L48.62 38.4l16.296 5.238 9.604 5.529-9.313 16.587-9.894-5.529L42.8 48.585l4.074 16.005v11.349H27.666Z';
const SPARKLE = // Services — Web Development (viewBox 0 0 200 200)
  'M100 0C103.395 53.7596 146.24 96.6052 200 100C146.24 103.395 103.395 146.24 100 200C96.6052 146.24 53.7596 103.395 0 100C53.7596 96.6052 96.6052 53.7596 100 0Z';
const OCTAGON = // Services — Code Optimization
  'M100 0L170.711 29.2893L200 100L170.711 170.711L100 200L29.2893 170.711L0 100L29.2893 29.2893L100 0Z';

const VARIANTS = [
  // base colour, shape tone, small accent (flax-smoke ramp)
  { name: 'ink', base: '#1c1d16', tone: '#38392e', accent: '#838566' },
  { name: 'night', base: '#0b0b0a', tone: '#2a2b22', accent: '#62644c' },
];

const patternSvg = (v) => `
<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
  <rect width="${W}" height="${H}" fill="${v.base}"/>

  <!-- Hero star, top-right -->
  <g transform="translate(850 170) rotate(12 37.5 38) scale(1.8)"><path d="${STAR}" fill="${v.tone}"/></g>

  <!-- Services sparkle, top-left -->
  <g transform="translate(100 240) scale(0.5)"><path d="${SPARKLE}" fill="${v.tone}"/></g>

  <!-- Services octagon outline, bottom-left -->
  <g transform="translate(110 1600) scale(0.55) rotate(10 100 100)"><path d="${OCTAGON}" fill="none" stroke="${v.tone}" stroke-width="3"/></g>

  <!-- Small accent sparkle, bottom-right -->
  <g transform="translate(900 1660) scale(0.2)"><path d="${SPARKLE}" fill="${v.accent}"/></g>
</svg>`;

/**
 * Grain matching the homepage overlay: two fractal-noise layers
 * (baseFrequency 0.65 @ 0.15 and 0.8 @ 0.12) blended with "screen".
 * A fine per-pixel grain renders the same look deterministically.
 */
function grainLayer(seed, opacity) {
  const buf = Buffer.alloc(W * H * 4);
  let s = seed >>> 0;
  const rand = () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
  for (let i = 0; i < W * H; i++) {
    const g = Math.round(rand() * 255);
    buf[i * 4] = g;
    buf[i * 4 + 1] = g;
    buf[i * 4 + 2] = g;
    buf[i * 4 + 3] = Math.round(opacity * 255);
  }
  return sharp(buf, { raw: { width: W, height: H, channels: 4 } }).png().toBuffer();
}

const [grainA, grainB] = await Promise.all([grainLayer(65, 0.15), grainLayer(80, 0.12)]);

for (const v of VARIANTS) {
  const base = await sharp(Buffer.from(patternSvg(v))).png().toBuffer();
  const file = `${OUT}/story-bg-${v.name}.png`;
  await sharp(base)
    .composite([
      { input: grainA, blend: 'screen' },
      { input: grainB, blend: 'screen' },
    ])
    .png()
    .toFile(file);
  console.log('wrote', file);
}
