/**
 * Generates 1080×1920 Instagram/WhatsApp story backgrounds in the site's dark
 * palette, decorated with the site's own shapes (B-mark, hero star, services
 * shapes, circles) and the same two-layer grain the homepage overlays.
 *
 *   node scripts/generate-story-bg.mjs
 *
 * Output: public/brand/story/story-bg-*.png
 */
import sharp from 'sharp';
import { readFileSync, existsSync, mkdirSync } from 'node:fs';

const W = 1080;
const H = 1920;
const OUT = 'public/brand/story';
if (!existsSync(OUT)) mkdirSync(OUT, { recursive: true });

// Inner <g> of the B-mark (viewBox 0 0 1775 2000), fill swapped per variant.
const bMarkSvg = readFileSync('public/brand/b-mark.svg', 'utf8');
const bMarkInner = bMarkSvg.slice(bMarkSvg.indexOf('<g'), bMarkSvg.lastIndexOf('</g>') + 4);
const bMark = (fill) => bMarkInner.replace(/fill="#1C1D16"/i, `fill="${fill}"`);

// Shapes lifted from the site.
const STAR = // Hero star (viewBox 0 0 75 76)
  'M27.668 75.939V64.59l4.073-16.005-12.513 11.64-9.894 5.529L.022 49.167l9.603-5.529L25.921 38.4 9.625 33.453.022 27.924l9.312-16.587 9.894 5.529 12.513 11.64-4.073-16.296V.861h19.206V12.21L42.8 28.506l12.513-11.64 9.894-5.529 9.312 16.587-9.604 5.529L48.62 38.4l16.296 5.238 9.604 5.529-9.313 16.587-9.894-5.529L42.8 48.585l4.074 16.005v11.349H27.666Z';
const SPARKLE = // Services — Web Development (viewBox 0 0 200 200)
  'M100 0C103.395 53.7596 146.24 96.6052 200 100C146.24 103.395 103.395 146.24 100 200C96.6052 146.24 53.7596 103.395 0 100C53.7596 96.6052 96.6052 53.7596 100 0Z';
const BLOB = // Services — Advanced Solutions
  'M127.14 200C99.9942 200 99.9943 167.423 72.8487 167.423C41.6048 167.423 0 158.386 0 127.133C0 99.9885 32.5678 99.9885 32.5678 72.8445C32.5678 41.6139 41.6048 0 72.8602 0C100.006 0 100.006 32.5774 127.151 32.5774C158.384 32.5774 200 41.6139 200 72.8675C200 100.012 167.421 100.012 167.421 127.156C167.409 158.444 158.384 200 127.14 200Z';
const OCTAGON = // Services — Code Optimization
  'M100 0L170.711 29.2893L200 100L170.711 170.711L100 200L29.2893 170.711L0 100L29.2893 29.2893L100 0Z';

const VARIANTS = [
  // name, base, shape tone, accent (flax-smoke-500 used sparingly)
  { name: 'ink', base: '#1c1d16', top: '#22231b', tone: '#38392e', soft: '#2a2b22', accent: '#838566' },
  { name: 'night', base: '#0b0b0a', top: '#131410', tone: '#2a2b22', soft: '#1c1d16', accent: '#62644c' },
];

const patternSvg = (v) => `
<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
  <defs>
    <linearGradient id="fade" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="${v.top}"/>
      <stop offset="0.55" stop-color="${v.base}"/>
      <stop offset="1" stop-color="${v.base}"/>
    </linearGradient>
    <linearGradient id="circ" x1="1" y1="1" x2="0" y2="0">
      <stop offset="0" stop-color="${v.tone}"/>
      <stop offset="1" stop-color="${v.tone}" stop-opacity="0"/>
    </linearGradient>
  </defs>

  <rect width="${W}" height="${H}" fill="url(#fade)"/>

  <!-- Oversized B-mark watermark, bleeding off the right edge (as on the 404 page) -->
  <g transform="translate(330 470) scale(0.62)" opacity="0.55">${bMark(v.soft)}</g>

  <!-- Circles (site decoration), bottom-left -->
  <g transform="translate(-260 1420) scale(1.9)" opacity="0.6">
    <path d="M124.649 288.937C35.0401 224.32 14.7804 99.2946 79.3978 9.68556C144.015 -79.9235 269.04 -100.183 358.649 -35.5658C448.258 29.0516 468.518 154.077 403.901 243.686C339.283 333.295 214.258 353.555 124.649 288.937Z" fill="url(#circ)"/>
    <path d="M92.75 234.997C-6.70156 163.282 -29.1866 24.5246 42.5283 -74.927C114.243 -174.379 253.001 -196.864 352.453 -125.149C451.904 -53.4338 474.389 85.324 402.674 184.776C330.959 284.227 192.202 306.712 92.75 234.997Z" fill="none" stroke="${v.tone}" stroke-width="1.2"/>
  </g>

  <!-- Hero star, top-right -->
  <g transform="translate(840 150) rotate(12 75 76) scale(2.2)"><path d="${STAR}" fill="${v.tone}"/></g>

  <!-- Services shapes scattered -->
  <g transform="translate(90 210) scale(0.62)"><path d="${SPARKLE}" fill="${v.tone}"/></g>
  <g transform="translate(110 860) scale(0.42) rotate(18 100 100)"><path d="${BLOB}" fill="none" stroke="${v.tone}" stroke-width="3"/></g>
  <g transform="translate(860 1560) scale(0.5) rotate(10 100 100)"><path d="${OCTAGON}" fill="none" stroke="${v.tone}" stroke-width="3"/></g>
  <g transform="translate(905 1080) scale(0.18)"><path d="${SPARKLE}" fill="${v.accent}"/></g>
  <g transform="translate(420 1750) scale(0.12)"><path d="${SPARKLE}" fill="${v.tone}"/></g>

  <!-- Thin accent rule, as on the LinkedIn banner -->
  <rect x="0" y="0" width="${W}" height="6" fill="${v.accent}"/>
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
