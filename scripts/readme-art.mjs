// Draws the animated header for the profile README (RKV-07/RKV-07), in light and dark.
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

const NAME = 'RKV-07';
const font = await subsetFont(
  await read('node_modules/@fontsource-variable/bricolage-grotesque/files/bricolage-grotesque-latin-wght-normal.woff2'),
  NAME,
  { targetFormat: 'woff2', variationAxes: { wght: 800 } },
);

// No box and no background: the header sits directly on GitHub's own page colour.
const themes = {
  dark: { ink: '#eceae6', signal: '#ff7d73' },
  light: { ink: '#1d1a18', signal: '#b8283c' },
};
const TOP = 150;
const SWEEP = 62; // percent of the loop spent drawing
const d = tracePath(weeks);

// The dot shares the sweep's clock: at each vertex of the trace, x decides the time.
const points = [...d.matchAll(/([MLQ])([^MLQ]+)/g)].map(([, , args]) => args.trim().split(/\s+/).map(Number).slice(-2));
const frames = points.map(([x, y]) => `${((x / W) * SWEEP).toFixed(2)}%{transform:translate(${x}px,${y}px);opacity:1}`).join('');

for (const [theme, c] of Object.entries(themes)) {
  await writeFile(
    join(out, `header-${theme}.svg`),
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${TOP + H}" role="img" aria-label="RKV-07, above a heartbeat trace drawn from a year of GitHub contributions">
<style>
@font-face{font-family:B;src:url(data:font/woff2;base64,${font.toString('base64')})}
text{font:800 190px B,system-ui,sans-serif;letter-spacing:-.045em;fill:${c.ink}}
path{fill:none;stroke:${c.signal};stroke-width:3;stroke-linejoin:round;stroke-linecap:round}
.dot{fill:${c.signal};opacity:0}
@media (prefers-reduced-motion:no-preference){
.live{animation:sweep 8s linear infinite}.dot{animation:dot 8s linear infinite}
@keyframes sweep{0%{clip-path:inset(0 100% 0 0);opacity:1}${SWEEP}%,90%{clip-path:inset(0);opacity:1}100%{clip-path:inset(0);opacity:0}}
@keyframes dot{${frames}${SWEEP + 4}%,100%{transform:translate(${W}px,${points.at(-1)[1]}px);opacity:0}}
}
</style>
<text x="-6" y="148">${NAME}</text>
<g transform="translate(0 ${TOP})"><path opacity=".2" d="${d}"/><g class="live"><rect width="${W}" height="${H}" fill="none"/><path d="${d}"/></g><g class="dot"><circle r="13" opacity=".25"/><circle r="6"/></g></g>
</svg>
`,
  );
}
