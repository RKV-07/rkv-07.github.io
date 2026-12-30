// Draws the animated artwork for the profile README (RKV-07/RKV-07), in light and dark.
// Run: npm run readme-art -- ../rkv-07/assets
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import subsetFont from 'subset-font';
import { tracePath, W, H } from '../src/lib/trace.ts';
import { GUESTS, FIRST_PLAN, LATE, TABLES, replan } from '../src/lib/seating.ts';
import { assess } from '../src/lib/collateral.ts';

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

/** Keyframes that hold `from` until a%, move, and hold `to` until the loop resets out of sight. */
const move = (name, a, b, from, to) =>
  `@keyframes ${name}{0%,${a}%{${from}}${b}%,97%{${to}}100%{${from}}}`;
/** Show something only between a% and b%. */
const during = (name, a, b) =>
  `@keyframes ${name}{0%,${a}%{opacity:0}${a + 2}%,${b}%{opacity:1}${Math.min(b + 2, 100)}%,100%{opacity:0}}`;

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

const lines = (x, y, size, gap, cls, rows) =>
  rows.map((t, i) => `<text class="${cls}" x="${x}" y="${y + i * gap}" font-size="${size}">${t}</text>`).join('');
const intro = (name, rows, cta) =>
  `<text class="title" x="44" y="96" font-size="58">${name}</text>${lines(46, 144, 27, 36, 'soft', rows)}<text x="46" y="256" font-size="25" font-weight="650" class="cta">${cta}</text>`;

const trace = tracePath(weeks);
const header = save('header', W, 440, 'RKV-07. I build AI agents and full-stack tools. A heartbeat trace drawn from a year of GitHub contributions.', (c) => ({
  css: `.beat{fill:none;stroke:${c.signal};stroke-width:2.5;stroke-linejoin:round;stroke-linecap:round}`,
  motion: `.live{animation:sweep 7s linear infinite}@keyframes sweep{0%{clip-path:inset(0 100% 0 0);opacity:1}55%,88%{clip-path:inset(0);opacity:1}100%{clip-path:inset(0);opacity:0}}`,
  body: `<defs><pattern id="g" width="20" height="20" patternUnits="userSpaceOnUse"><path d="M20 0H0V20" fill="none" stroke="${c.grid}"/></pattern></defs>
<rect y="256" width="${W}" height="184" fill="url(#g)"/><path d="M0 256H${W}" stroke="${c.line}"/>
<text x="42" y="168" font-size="176" font-weight="800" letter-spacing="-7.9">RKV-07</text>
<text class="soft" x="50" y="220" font-size="31">I build AI agents and full-stack tools.</text>
<g transform="translate(0 254)"><path class="beat" opacity=".28" d="${trace}"/><g class="live"><rect width="${W}" height="${H}" fill="none"/><path class="beat" d="${trace}"/></g></g>`,
}));

// Collateral: the portfolio falls through the margin-call line, then a sale brings it back.
const sell = `$${Math.round(assess(40).sell).toLocaleString('en-US')}`;
const price = 'M560 66L590 78L618 62L650 92L680 84L712 118L742 106L772 140L800 158L826 196L852 214L880 206L908 170L936 146L966 146L1060 146';
const collateral = save('collateral', 1060, 300, 'Collateral warns you before a margin call, and says which shares to sell first.', (c) => ({
  css: `.cta{fill:${c.signal}}.p{fill:none;stroke-width:5;stroke-linejoin:round;stroke-linecap:round}.s{font-weight:650}.s1,.s2,.s3{opacity:0}`,
  motion: `.run{animation:run 9s linear infinite}@keyframes run{0%{clip-path:inset(0 100% 0 0)}70%,100%{clip-path:inset(0)}}
.s1{animation:s1 9s infinite}${during('s1', 1, 24)}.s2{animation:s2 9s infinite}${during('s2', 26, 33)}.s3{animation:s3 9s infinite}${during('s3', 35, 47)}.s4{animation:s4 9s infinite}${during('s4', 49, 97)}`,
  body: `${intro('Collateral', ['Warns you before a margin call, and', 'says which shares to sell first.'], 'Crash the market')}
<clipPath id="up"><rect x="540" width="520" height="150"/></clipPath><clipPath id="dn"><rect x="540" y="150" width="520" height="150"/></clipPath>
<path d="M548 150H1060" stroke="${c.soft}" stroke-width="2" stroke-dasharray="5 8"/>
<text class="soft" x="1016" y="136" font-size="20" text-anchor="end">margin call line</text>
<g class="run"><rect x="540" width="520" height="240" fill="none"/><g clip-path="url(#up)"><path class="p" stroke="${c.ok}" d="${price}"/></g><g clip-path="url(#dn)"><path class="p" stroke="${c.signal}" d="${price}"/></g></g>
<g class="s" font-size="25"><text class="s1" x="560" y="270" style="fill:${c.ok}">Safe</text><text class="s2" x="560" y="270" style="fill:${c.warn}">Warning: little room left</text><text class="s3" x="560" y="270" style="fill:${c.signal}">Margin call</text><text class="s4" x="560" y="270">Sell ${sell}, back at the limit</text></g>`,
}));

// Shaadi Seating: the moves come from the real solver, not from the drawing.
const late = LATE.family;
const next = replan([...GUESTS, late], FIRST_PLAN);
const at = (t, s) => {
  const a = (s / 6) * 2 * Math.PI - Math.PI / 2;
  return [608 + t * 121 + 44 * Math.cos(a), 128 + 44 * Math.sin(a)];
};
const seats = (() => {
  const taken = TABLES.map(() => new Set());
  const grab = (t) => { let s = 0; while (taken[t].has(s)) s++; taken[t].add(s); return s; };
  const people = GUESTS.flatMap((g) => Array.from({ length: g.size }, () => ({ g, t: FIRST_PLAN[g.id], s: grab(FIRST_PLAN[g.id]) })));
  const movers = people.filter((p) => next.moved.includes(p.g.id));
  movers.forEach((p) => taken[p.t].delete(p.s));
  movers.forEach((p) => { p.to = [next.plan[p.g.id], grab(next.plan[p.g.id])]; });
  const arrivals = Array.from({ length: late.size }, () => [next.plan[late.id], grab(next.plan[late.id])]);
  return { people, arrivals };
})();
const seating = save('shaadi-seating', 1060, 300, 'Shaadi Seating fits late wedding guests in by moving as few people as possible.', (c) => {
  const n = (v) => v.toFixed(1);
  let motion = `.s1{animation:s1 9s infinite}${during('s1', 1, 20)}.s2{animation:s2 9s infinite}${during('s2', 22, 58)}.s3{animation:s3 9s infinite}${during('s3', 60, 97)}`;
  let dots = '';
  let k = 0;
  const travel = (from, to, a, b, color, extra = '') => {
    const id = `m${k++}`;
    motion += `.${id}{animation:${id} 9s ease-in-out infinite}${move(id, a, b, `transform:translate(${n(from[0] - to[0])}px,${n(from[1] - to[1])}px)${extra}`, 'transform:none;opacity:1')}`;
    dots += `<circle class="${id}" cx="${n(to[0])}" cy="${n(to[1])}" r="11" fill="${color}"/>`;
  };
  seats.people.filter((p) => !p.to).forEach((p) => { const [x, y] = at(p.t, p.s); dots += `<circle cx="${n(x)}" cy="${n(y)}" r="11" fill="${c.dot}"/>`; });
  seats.people.filter((p) => p.to).forEach((p, i) => travel(at(p.t, p.s), at(...p.to), 26 + i * 4, 35 + i * 4, c.signal));
  seats.arrivals.forEach((to, i) => travel([1090, 230], at(...to), 42 + i * 4, 52 + i * 4, c.ok, ';opacity:0'));
  return {
    css: `.cta{fill:${c.signal}}.s{font-weight:650}.s1,.s2{opacity:0}`,
    motion,
    body: `${intro('Shaadi Seating', ['Fits late wedding guests in by', 'moving as few people as possible.'], 'Invite a late uncle')}
${TABLES.map((_, t) => `<circle cx="${608 + t * 121}" cy="128" r="27" fill="${c.grid}" stroke="${c.line}" stroke-width="2"/>`).join('')}${dots}
<g class="s" font-size="25"><text class="s1" x="560" y="256">20 guests, all seated</text><text class="s2" x="560" y="256">A family of ${late.size} turns up late</text><text class="s3" x="560" y="256">Only ${next.guests} people moved. All seated.</text></g>`,
  };
});

// easysort: type the command, then every file flies to its folder.
const files = [['photo.jpg', 0], ['report.pdf', 1], ['setup.exe', 2], ['selfie.png', 0], ['invoice.pdf', 1]];
const folders = ['Images', 'Documents', 'Installers'];
const easysort = save('easysort', 1060, 300, 'easysort turns a messy Downloads folder into a tidy archive.', (c) => {
  const spot = [[566, 112, -5], [592, 148, 4], [558, 184, -3], [606, 216, 6], [562, 250, -2]];
  let motion = `.cmd{animation:type 9s steps(33) infinite}@keyframes type{0%{clip-path:inset(0 100% 0 0)}20%,97%{clip-path:inset(0)}100%{clip-path:inset(0 100% 0 0)}}`;
  const chips = files.map(([name, f], i) => {
    const [x, y, tilt] = spot[i];
    const a = 28 + i * 7;
    motion += `.f${i}{animation:f${i} 9s ease-in infinite}@keyframes f${i}{0%,${a}%{transform:none;opacity:1}${a + 7}%{transform:translate(${830 - x}px,${128 + f * 58 - y}px);opacity:1}${a + 9}%,96%{transform:translate(${850 - x}px,${128 + f * 58 - y}px);opacity:0}100%{transform:none;opacity:1}}`;
    return `<g class="f${i}"><g transform="rotate(${tilt} ${x} ${y})"><rect x="${x - 10}" y="${y - 20}" width="${name.length * 11 + 20}" height="29" rx="6" fill="${c.bg}" stroke="${c.dot}"/><text class="mono" x="${x}" y="${y}" font-size="18">${name}</text></g></g>`;
  });
  const boxes = folders.map((name, f) => {
    const hits = files.flatMap(([, x], i) => (x === f ? [28 + i * 7 + 8] : []));
    motion += `.d${f}{animation:d${f} 9s infinite}@keyframes d${f}{0%{stroke:${c.line}}${hits.map((h) => `${h - 1}%{stroke:${c.line}}${h}%{stroke:${c.signal}}${h + 4}%{stroke:${c.line}}`).join('')}100%{stroke:${c.line}}}`;
    const y = 98 + f * 58;
    return `<path class="d${f}" d="M830 ${y + 6}q0-6 6-6h40l9 9h125q6 0 6 6v24q0 6-6 6h-174q-6 0-6-6z" fill="${c.grid}" stroke="${c.line}" stroke-width="2.5"/><text x="850" y="${y + 34}" font-size="21" font-weight="600">${name}</text>`;
  });
  return {
    css: `.cta{fill:${c.signal}}`,
    motion,
    body: `${intro('easysort', ['Turns a messy Downloads folder', 'into a tidy archive.'], 'Clean up the mess')}
<text class="mono cmd" x="556" y="58" font-size="21">$ easysort sort ~/Downloads --run</text>${chips.join('')}${boxes.join('')}`,
  };
});

await Promise.all([header, collateral, seating, easysort]);
