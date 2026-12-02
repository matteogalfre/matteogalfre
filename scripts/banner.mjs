// Generates the profile banner, in a light and a dark variant (assets/banner-*.svg).
// A git graph of my side projects, in the order they came: each one branches off, gets a few
// commits and merges back with its latest version. A branch without merge is still in progress: its head blinks.
// Run: node scripts/banner.mjs
import { writeFileSync, mkdirSync } from 'node:fs';

const THEMES = {
  light: { ink: '#1f2328', muted: '#59636e', rail: '#8c959f', bg: '#ffffff', tag: '#f6f8fa', tagLine: '#d1d9e0', c: ['#1a7f37', '#0969da', '#8250df', '#bc4c00'] },
  dark: { ink: '#e6edf3', muted: '#9198a1', rail: '#6e7681', bg: '#0d1117', tag: '#161b22', tagLine: '#30363d', c: ['#3fb950', '#58a6ff', '#bc8cff', '#f0883e'] },
};
const SANS = "-apple-system, BlinkMacSystemFont, 'Segoe UI', Helvetica, Arial, sans-serif";
const MONO = "ui-monospace, SFMono-Regular, Menlo, Consolas, monospace";

const MAIN_Y = 160;
const UP_Y = 96;
// from: where the branch leaves main, commits: along the branch, merge: back on main (null = still open).
const BRANCHES = [
  { name: 'spotwave', from: 46, commits: [82, 104], merge: 136, tag: 'v1.4', t: 0.3 },
  { name: 'patrimo', from: 146, commits: [182, 204], merge: 236, tag: 'v1.2', t: 1.0 },
  { name: 'pixelguard', from: 246, commits: [282, 304], merge: 336, tag: 'v0.7', t: 1.7 },
  { name: 'pixelscan', from: 346, commits: [382, 404], merge: 436, tag: 'v0.5', t: 2.4 },
];

function branchPath(b) {
  const end = b.merge ?? b.head;
  const out = `M${b.from} ${MAIN_Y} C${b.from + 18} ${MAIN_Y} ${b.from + 12} ${UP_Y} ${b.from + 30} ${UP_Y}`;
  const along = `L${b.merge ? b.merge - 30 : end} ${UP_Y}`;
  const back = b.merge ? ` C${b.merge - 12} ${UP_Y} ${b.merge - 18} ${MAIN_Y} ${b.merge} ${MAIN_Y}` : '';
  return out + along + back;
}

function svg(t) {
  const dot = (x, y, color, delay, r = 5.5, cls = 'pop') =>
    `<circle class="${cls}" style="animation-delay:${delay}s" cx="${x}" cy="${y}" r="${r}" fill="${t.bg}" stroke="${color}" stroke-width="3"/>`;
  const branches = BRANCHES.map((b, i) => {
    const color = t.c[i];
    const parts = [
      `<path class="draw" style="animation-delay:${b.t}s" d="${branchPath(b)}" fill="none" stroke="${color}" stroke-width="3" stroke-linecap="round"/>`,
      `<text class="pop" style="animation-delay:${b.t + 0.3}s" x="${b.from + 30}" y="${UP_Y - 16}" font-family="${MONO}" font-size="12" fill="${color}">${b.name}${b.merge ? '' : ' · wip'}</text>`,
      ...b.commits.map((x, k) => dot(x, UP_Y, color, b.t + 0.25 + k * 0.15)),
    ];
    if (b.merge) {
      parts.push(dot(b.merge, MAIN_Y, color, b.t + 0.7, 6.5));
      parts.push(
        `<g class="pop" style="animation-delay:${b.t + 0.85}s"><rect x="${b.merge - 20}" y="${MAIN_Y + 16}" width="40" height="20" rx="10" fill="${t.tag}" stroke="${t.tagLine}"/><text x="${b.merge}" y="${MAIN_Y + 30}" text-anchor="middle" font-family="${MONO}" font-size="11" fill="${t.ink}">${b.tag}</text></g>`
      );
    } else {
      parts.push(dot(b.head, UP_Y, color, b.t + 0.6, 6.5, 'pop pulse'));
    }
    return parts.join('\n');
  }).join('\n');

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 880 240" width="880" height="240" role="img" aria-label="A git graph of side projects: SpotWave v1.4, Patrimo v1.2, PixelGuard v0.7 and PixelScan v0.5.">
<style>
.draw{stroke-dasharray:420;animation:draw .9s ease-out both}
@keyframes draw{from{stroke-dashoffset:420}to{stroke-dashoffset:0}}
.pop{animation:pop .35s ease-out both}
@keyframes pop{from{opacity:0}to{opacity:1}}
.pulse{animation:pop .35s ease-out both,pulse 1.4s ease-in-out 3s infinite}
@keyframes pulse{0%,100%{opacity:1}50%{opacity:.25}}
@media (prefers-reduced-motion: reduce){.draw,.pop,.pulse{animation:none}}
</style>
<path class="draw" style="animation-delay:0s" d="M28 ${MAIN_Y} H448" fill="none" stroke="${t.rail}" stroke-width="3" stroke-linecap="round"/>
<path d="M458 ${MAIN_Y} H486" fill="none" stroke="${t.rail}" stroke-width="3" stroke-linecap="round" stroke-dasharray="2 7"/>
<text class="pop" style="animation-delay:.2s" x="28" y="${MAIN_Y + 30}" font-family="${MONO}" font-size="12" fill="${t.muted}">main</text>
${dot(28, MAIN_Y, t.rail, 0)}
${branches}
<text x="508" y="104" font-family="${SANS}" font-size="30" font-weight="700" fill="${t.ink}">I build the apps</text>
<text x="508" y="140" font-family="${SANS}" font-size="30" font-weight="700" fill="${t.ink}">I wish existed.</text>
<text x="510" y="170" font-family="${MONO}" font-size="12" fill="${t.muted}">android · react native · python</text>
</svg>
`;
}

mkdirSync(new URL('../assets/', import.meta.url), { recursive: true });
for (const [name, theme] of Object.entries(THEMES)) {
  writeFileSync(new URL(`../assets/banner-${name}.svg`, import.meta.url), svg(theme));
}
console.log('assets/banner-light.svg, assets/banner-dark.svg');
