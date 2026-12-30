// Draws the animated artwork for the profile README (RKV-07/RKV-07), in light and dark.
// Run: npm run readme-art -- ../rkv-07/assets
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import subsetFont from 'subset-font';
import { tracePath, W, H } from '../src/lib/trace.ts';

const root = new URL('..', import.meta.url);
const out = resolve(process.argv[2] ?? 'assets');
await mkdir(out, { recursive: true });
const read = (path) => readFile(new URL(path, root));
const { weeks } = JSON.parse(await read('src/data/snapshots/contributions.json'));
const fonts = {
  B: await read('node_modules/@fontsource-variable/bricolage-grotesque/files/bricolage-grotesque-latin-wght-normal.woff2'),
  M: await read('node_modules/@fontsource-variable/jetbrains-mono/files/jetbrains-mono-latin-wght-normal.woff2'),
};
const themes = {
  dark: { bg: '#121314', ink: '#eceae6', soft: '#a3a09a', grid: '#202425', signal: '#ff7d73', line: '#2b2e2f', ok: '#7fcf9f', warn: '#e9b75c', dot: '#6f7476' },
  light: { bg: '#faf6f0', ink: '#1d1a18', soft: '#645c56', grid: '#f3dfd8', signal: '#b8283c', line: '#e2d8cc', ok: '#2c6e49', warn: '#8a5a00', dot: '#93877b' },
};

async function save(file, w, h, label, draw) {
  for (const [theme, c] of Object.entries(themes)) {
    const { css = '', motion = '', body } = draw(c);
    const chars = [...new Set(body.replace(/<[^>]+>/g, ''))].join('');
    const face = async (id) =>
      `@font-face{font-family:${id};font-weight:200 800;src:url(data:font/woff2;base64,${(await subsetFont(fonts[id], chars, { targetFormat: 'woff2' })).toString('base64')})}`;
    const faces = (await face('B')) + (/class="[^"]*mono/.test(body) ? await face('M') : '');
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="img" aria-label="${label}">
<style>${faces}
text{font-family:B,system-ui,sans-serif;fill:${c.ink}}.mono{font-family:M,monospace}.soft{fill:${c.soft}}
.title{font-weight:750;letter-spacing:-.025em}
${css}
@media (prefers-reduced-motion:no-preference){${motion}}</style>
<clipPath id="r"><rect width="${w}" height="${h}" rx="18"/></clipPath>
<g clip-path="url(#r)"><rect width="${w}" height="${h}" fill="${c.bg}"/>${body}</g>
<rect x=".5" y=".5" width="${w - 1}" height="${h - 1}" rx="17.5" fill="none" stroke="${c.line}"/>
</svg>
`;
    await writeFile(join(out, `${file}-${theme}.svg`), svg);
  }
}

const trace = tracePath(weeks);
const header = save('heartbeat', W, 440, 'RKV-07. I build AI agents and full-stack tools. A heartbeat trace drawn from a year of GitHub contributions.', (c) => ({
  css: `.beat{fill:none;stroke:${c.signal};stroke-width:2.5;stroke-linejoin:round;stroke-linecap:round}`,
  motion: `.live{animation:sweep 7s linear infinite}@keyframes sweep{0%{clip-path:inset(0 100% 0 0);opacity:1}55%,88%{clip-path:inset(0);opacity:1}100%{clip-path:inset(0);opacity:0}}`,
  body: `<defs><pattern id="g" width="20" height="20" patternUnits="userSpaceOnUse"><path d="M20 0H0V20" fill="none" stroke="${c.grid}"/></pattern></defs>
<rect y="256" width="${W}" height="184" fill="url(#g)"/><path d="M0 256H${W}" stroke="${c.line}"/>
<text x="42" y="168" font-size="176" font-weight="800" letter-spacing="-7.9">RKV-07</text>
<text class="soft" x="50" y="220" font-size="31">I build AI agents and full-stack tools.</text>
<g transform="translate(0 254)"><path class="beat" opacity=".28" d="${trace}"/><g class="live"><rect width="${W}" height="${H}" fill="none"/><path class="beat" d="${trace}"/></g></g>`,
}));

await header;
