// Draws the profile README header: one heartbeat line that writes "RKV-07".
// Run: npm run readme-art -- ../rkv-07/assets
import { mkdir, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';

const out = resolve(process.argv[2] ?? 'assets');
await mkdir(out, { recursive: true });

const W = 1060;
const H = 300;
const B = 222; // baseline
const T = 62; // top of the letters

/** Points along an ellipse, angles in degrees, 0 = right, 90 = down. */
const arc = (cx, cy, rx, ry, from, to, n = 28) =>
  Array.from({ length: n + 1 }, (_, i) => {
    const a = ((from + ((to - from) * i) / n) * Math.PI) / 180;
    return [cx + rx * Math.cos(a), cy + ry * Math.sin(a)];
  });
const beat = (x, h) => [[x, B], [x + 8, B - 10], [x + 16, B], [x + 24, B + 8], [x + 34, B - h], [x + 46, B + 34], [x + 54, B], [x + 66, B - 14], [x + 78, B]];

// Every letter grows out of the baseline and returns to it, so the pen never lifts.
const R = [[190, B], [190, T], [244, T], ...arc(244, T + 43, 48, 43, -90, 90), [190, T + 86], [244, T + 86], [296, B]];
const K = [[338, B], [338, T], [338, 160], [424, T], [368, 126], [432, B]];
const V = [[518, B], [462, T], [518, B], [574, T], [518, B]];
const ZERO = [...arc(724, (T + B) / 2, 52, (B - T) / 2, 90, 450, 64)];
const SEVEN = [[838, B], [896, T], [806, T], [896, T], [838, B]];
const line = [[0, B], ...beat(70, 118), ...R, ...K, ...V, ...ZERO, ...SEVEN, ...beat(938, 118), [W, B]];

const lengths = [0];
line.slice(1).forEach(([x, y], i) => lengths.push(lengths[i] + Math.hypot(x - line[i][0], y - line[i][1])));
const total = lengths.at(-1);
const at = (point) => lengths[line.indexOf(point)] / total;
const d = `M${line.map((p) => p.map((v) => +v.toFixed(1)).join(' ')).join('L')}`;

const DRAW = 50; // percent of the loop spent writing
const dashAt = ((at(V.at(-1)) + at(ZERO[0])) / 2) * DRAW;
const dash = `M604 ${(T + B) / 2 + 4}H644`;

const themes = {
  dark: { core: '#ffe9e6', glow: '#ff5a4d', dot: '#ffffff', rest: 0.55 },
  light: { core: '#b8283c', glow: '#ff6a5c', dot: '#1d1a18', rest: 0.3 },
};
for (const [theme, c] of Object.entries(themes)) {
  const stroke = `<path class="w" pathLength="1" d="${d}"/><path class="h" d="${dash}"/>`;
  await writeFile(
    join(out, `header-${theme}.svg`),
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="A heartbeat line that writes RKV-07">
<style>
path{fill:none;stroke-linejoin:round;stroke-linecap:round}
.core{stroke:${c.core};stroke-width:7}.glow{stroke:${c.glow};stroke-width:16;opacity:${c.rest};filter:url(#b)}
.w{stroke-dasharray:1 1}.dot{fill:${c.dot};opacity:0}
@media (prefers-reduced-motion:no-preference){
.w{animation:write 9s linear infinite}
.h{animation:hyphen 9s linear infinite}
.all{animation:fade 9s linear infinite}
.glow{animation:thump 9s ease-out infinite}
.dot{offset-path:path('${d}');offset-rotate:0deg;animation:pen 9s linear infinite}
@keyframes write{0%{stroke-dashoffset:1}${DRAW}%,100%{stroke-dashoffset:0}}
@keyframes hyphen{0%,${dashAt.toFixed(1)}%{opacity:0}${(dashAt + 1).toFixed(1)}%,100%{opacity:1}}
@keyframes pen{0%{offset-distance:0%;opacity:1}${DRAW - 1}%{opacity:1}${DRAW}%,100%{offset-distance:100%;opacity:0}}
@keyframes thump{0%,54%{opacity:${c.rest};stroke-width:16}56%{opacity:1;stroke-width:34}60%{opacity:${c.rest};stroke-width:16}62%{opacity:.9;stroke-width:26}67%,72%{opacity:${c.rest};stroke-width:16}74%{opacity:1;stroke-width:34}78%{opacity:${c.rest};stroke-width:16}80%{opacity:.9;stroke-width:26}86%,100%{opacity:${c.rest};stroke-width:16}}
@keyframes fade{0%,92%{opacity:1}99%,100%{opacity:0}}
}
</style>
<filter id="b" filterUnits="userSpaceOnUse" x="0" y="0" width="${W}" height="${H}"><feGaussianBlur stdDeviation="11"/></filter>
<g class="all"><g class="glow">${stroke}</g><g class="core">${stroke}</g></g>
<g class="dot"><circle r="15" opacity=".3"/><circle r="7"/></g>
</svg>
`,
  );
}
