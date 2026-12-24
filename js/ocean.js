// The four waters on the map, drawn in code: what swims, sways and glows in each, the trail between levels, and the bosses.
(function (root) {
const s = (vb, body, cls = '') => `<svg viewBox="${vb}" class="${cls}" aria-hidden="true">${body}</svg>`;
const G = (id, a, b, c) => `<radialGradient id="${id}" cx=".38" cy=".28" r=".85"><stop offset="0" stop-color="${a}"/><stop offset=".5" stop-color="${b}"/><stop offset="1" stop-color="${c}"/></radialGradient>`;
const range = n => [...Array(n).keys()];
const FISH = (c, d) => `<path d="M34 12C28 2 12 0 2 12C12 24 28 22 34 12L46 3Q42 12 46 21Z" fill="${c}"/><circle cx="11" cy="10" r="2" fill="${d}"/>`;
const ART = {
  sun: s('0 0 200 200', `<circle cx="100" cy="100" r="96" fill="#ffe2a0" opacity=".18"/><circle cx="100" cy="100" r="70" fill="#ffe2a0" opacity=".25"/><circle cx="100" cy="100" r="46" fill="#fff0c0"/>`),
  boat: s('0 0 90 80', `<path d="M44 6V56" stroke="#5b3a2a" stroke-width="3"/><path d="M47 8Q78 30 74 52H47Z" fill="#fff4e0"/><path d="M41 16Q20 36 18 52H41Z" fill="#ffb0a0"/><path d="M8 57H82Q76 76 62 76H26Q12 76 8 57Z" fill="#8a4a38"/>`),
  gull: s('0 0 50 20', `<path d="M2 12Q12 0 25 13Q38 0 48 12" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"/>`),
  school: s('0 0 190 90', [[4, 30], [54, 6], [60, 52], [112, 26], [140, 62]].map(([x, y]) => `<g transform="translate(${x} ${y})">${FISH('#ffd98a', '#6b4a10')}</g>`).join('')),
  blues: s('0 0 190 90', [[10, 44], [48, 12], [84, 56], [120, 22]].map(([x, y]) => `<g transform="translate(${x} ${y})">${FISH('#9fdcff', '#0c3a5a')}</g>`).join('')),
  turtle: s('0 0 130 90', `<g class="paddle"><path d="M44 58Q20 86 34 88Q58 80 62 62Z" fill="#6fae7a"/><path d="M46 30Q30 2 44 2Q66 14 66 32Z" fill="#6fae7a"/></g><path d="M100 60Q116 72 112 78Q98 76 92 64Z" fill="#6fae7a"/><ellipse cx="22" cy="44" rx="17" ry="12" fill="#86c48e"/><circle cx="14" cy="41" r="2.6" fill="#12352a"/><ellipse cx="72" cy="45" rx="38" ry="25" fill="#2f7a5c"/><path d="M58 30L86 30L96 45L86 60L58 60L48 45ZM58 30L52 24M86 30L92 24M96 45H109M86 60L92 66M58 60L52 66M48 45H35" stroke="#8fd6a4" stroke-width="3" fill="none"/>`),
  weed: s('0 0 80 150', [[12, 70], [28, 120], [44, 92], [60, 132], [72, 60]].map(([x, h], i) => `<path class="blade" style="animation-delay:${-i * .7}s" d="M${x - 5} 150Q${x - 14} ${150 - h * .5} ${x} ${150 - h}Q${x + 12} ${150 - h * .5} ${x + 5} 150Z" fill="${i % 2 ? '#2f9a72' : '#1f7a68'}"/>`).join('')),
  rays: s('0 0 400 500', [[40, 26], [120, 44], [215, 30], [300, 50]].map(([x, w], i) => `<path class="ray" style="animation-delay:${-i * 1.7}s" d="M${x} 0H${x + w}L${x + w * 2.4 - 60} 500H${x - 90}Z" fill="#fff" opacity=".1"/>`).join('')),
  jelly: s('0 0 80 120', `<path class="tent" d="M22 48Q14 74 24 90T20 116M34 50Q30 78 38 94T34 118M48 50Q54 78 44 96T50 118M60 48Q68 72 58 90T64 114" fill="none" stroke="#e6b8ff" stroke-width="3.5" stroke-linecap="round" opacity=".7"/><path d="M8 48C8 18 24 4 40 4C56 4 72 18 72 48Q64 56 56 48Q48 58 40 48Q32 58 24 48Q16 56 8 48Z" fill="#c78bff" opacity=".82"/><ellipse cx="28" cy="22" rx="7" ry="11" fill="#fff" opacity=".5" transform="rotate(25 28 22)"/>`),
  wreck: s('0 0 260 170', `<path d="M96 104L82 10M160 110L178 34M58 44L112 36M150 62L196 72" stroke="#1a2f4f" stroke-width="8" stroke-linecap="round"/><path d="M62 46Q82 72 110 78L108 40Z" fill="#7f9cbc" opacity=".45"/><path d="M12 92L244 128Q232 168 196 170H52Q20 150 12 92Z" fill="#213a5c"/><path d="M20 112L238 142M32 134L226 158" stroke="#345479" stroke-width="4"/><circle cx="76" cy="122" r="9" fill="#ffd98a" class="glow"/><circle cx="122" cy="130" r="9" fill="#ffd98a" class="glow"/><circle cx="168" cy="138" r="9" fill="#0e1f38"/>`),
  whale: s('0 0 300 130', `<path d="M10 66C24 26 88 12 150 22C206 30 236 52 260 52C264 36 276 22 298 18C296 34 292 46 283 57C293 66 298 78 298 94C278 90 264 80 258 67C232 94 176 116 112 112C54 108 14 98 10 66Z" fill="#34589a"/><path d="M12 74C40 98 96 104 150 96C118 116 40 116 12 74Z" fill="#a9c4ee" opacity=".7"/><path d="M118 92Q126 122 154 124Q152 104 142 90Z" fill="#284780"/><circle cx="52" cy="66" r="4.5" fill="#fff"/><circle cx="52" cy="66" r="2.6" fill="#0b1630"/>`),
  coral: s('0 0 120 130', `<g fill="none" stroke-linecap="round" class="glowc"><path d="M34 130V72M34 96Q14 88 14 62M34 82Q54 74 52 46M34 72Q30 54 34 38" stroke="#ff7fb0" stroke-width="11"/><path d="M86 130V86M86 108Q104 100 106 80M86 98Q70 90 70 74" stroke="#7af0d0" stroke-width="9"/></g>`),
  // the bottom of the sea, where the map ends for now
  bed: s('0 0 400 150', `<path d="M-1300 34Q-700 4 -300 30T40 28Q120 -4 210 22T400 14Q560 -6 800 26T1700 20V150H-1300Z" fill="#1d3f74" opacity=".7"/><path d="M-1300 58Q-700 30 -300 56T60 50Q150 30 240 52T400 44Q560 22 800 54T1700 50V150H-1300Z" fill="#0f3353"/><path d="M-1300 84Q-700 60 -300 82T60 78Q160 60 250 80T400 74Q560 56 800 82T1700 78V150H-1300Z" fill="#072b40"/>`),
  plankton: s('0 0 400 600', range(34).map(i => `<circle class="tw" style="animation-delay:${-(i * 37 % 40) / 10}s" cx="${i * 97 % 400}" cy="${i * 173 % 600}" r="${1.6 + i % 3}" fill="${['#7af0d0', '#8aa8ff', '#ff9ad5'][i % 3]}"/>`).join('')),
};
// Where one water ends the sea floor drops away: two banks with a gap between them, and the way down goes through the gap.
// The banks run on past both sides for wide screens and dissolve into the deeper water below.
const nest = (a, x, y, w, h) => ART[a].replace('<svg ', `<svg x="${x}" y="${y}" width="${w}" height="${h}" `);
const FLOOR = [
  { cap: '#4fa58a', lip: '#2f8576', body: '#1d6a78', back: '#2b8596', l: nest('weed', 6, -62, 66, 122) + nest('weed', 74, -8, 36, 66), r: nest('weed', 22, -40, 58, 104) },
  { cap: '#ecca88', lip: '#c99a55', body: '#94714c', back: '#4b8290', l: nest('weed', 14, -50, 60, 110), r: nest('weed', 4, -30, 46, 86) + nest('coral', 58, -10, 54, 62), sand: 1 },
  { cap: '#5a6cb4', lip: '#3d4c90', body: '#28356f', back: '#34508f', l: nest('coral', 10, -28, 82, 88), r: nest('wreck', 0, -52, 150, 100) },
];
const bank = (n, i, f, stuff) => `${stuff}<path d="M-1300 64C-1000 30 -800 80 -500 56C-350 44 -250 64 -140 58C-60 54 -20 40 40 44C90 47 150 70 154 98Q152 122 136 142C118 164 128 188 118 212C108 236 104 258 88 286C74 312 66 340 46 366C30 388 12 404 0 420H-1300Z" fill="url(#fb${n})"/><path d="M-1300 64C-1000 30 -800 80 -500 56C-350 44 -250 64 -140 58C-60 54 -20 40 40 44C90 47 150 70 154 98C136 116 116 102 90 100C40 98 20 112 -40 114C-200 118 -600 104 -1300 116Z" fill="${f.lip}"/><path d="M-1300 64C-1000 30 -800 80 -500 56C-350 44 -250 64 -140 58C-60 54 -20 40 40 44C90 47 150 70 154 98C124 84 104 78 84 78C40 76 -20 92 -100 90C-300 84 -700 102 -1300 88Z" fill="${f.cap}"/><path d="M-1300 146C-900 170 -400 138 72 146M-1300 206C-800 186 -300 216 60 198M-1300 254C-700 276 -300 240 30 254" fill="none" stroke="#fff" stroke-opacity=".09" stroke-width="7" stroke-linecap="round"/>${f.sand ? [146, 151, 140].map((x, q) => `<circle class="grain" style="animation-delay:${-(q * 1.1 + i * .6)}s" cx="${x}" cy="106" r="${2.4 - q * .5}" fill="#ecca88"/>`).join('') : ''}`;
const join = n => {
  const f = FLOOR[n], mir = 'transform="translate(400 0) scale(-1 1)" style="transform-box:view-box"', far = 'M-1300 34C-700 6 -300 40 -100 28C20 20 100 26 142 44Q184 66 180 96C178 122 170 142 166 170C162 200 164 226 150 258C136 290 124 330 100 364C76 398 40 420 0 440H-1300Z';
  const grad = (id, c, o, y) => `<linearGradient id="${id}${n}" gradientUnits="userSpaceOnUse" x1="0" y1="40" x2="0" y2="${y}"><stop offset="0" stop-color="${c}" stop-opacity="${o}"/><stop offset=".4" stop-color="${c}" stop-opacity="${o * .72}"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></linearGradient>`;
  return own(s('0 0 400 420', `<defs>${grad('fb', f.body, 1, 410)}${grad('fa', f.back, .6, 430)}</defs><path d="${far}" fill="url(#fa${n})"/><g ${mir}><path d="${far}" fill="url(#fa${n})"/></g>${bank(n, 0, f, f.l)}<g ${mir}>${bank(n, 1, f, f.r)}</g>`));
};
// The colour of the water by depth, as one run from the evening sky to the bottom: [zone, how far down it, colour, colour of the bar at the top]
const DEPTH = [[0, 0, '#6b4279', '#6b4279'], [0, .13, '#d2828a', '#7a4c7c'], [0, .22, '#ffbd8c', '#6a5783'], [0, .2549, '#ffd9a0', '#5a6189'], [0, .255, '#46a9b8', '#596289'], [0, .5, '#2a8fa4', '#2b7389'], [1, 0, '#23829a', '#1f6b82'], [1, .45, '#227a98', '#1e6581'], [2, 0, '#23628c', '#1f5479'], [2, .5, '#27508a', '#214577'], [3, 0, '#24397a', '#1f316a'], [3, .4, '#1a2259', '#181f52'], [3, .75, '#10194a', '#101844'], [3, 1, '#072b40', '#0a2442']];

// [picture, how it moves, left %, top %, width px, seconds, delay]   'swim' crosses from right to left, 'swim r' from left to right
const LIFE = [
  [['sun', 'breathe', 50, 13, 190, 6, 0], ['gull', 'glide', 16, 9, 34, 7, 0], ['gull', 'glide', 80, 6, 26, 9, -3], ['boat', 'rock afloat', 80, 25.5, 62, 5, 0], ['school', 'swim', 0, 48, 120, 26, -6], ['blues', 'swim r', 0, 71, 104, 31, -20], ],
  [['rays', 'beams', 50, 0, 520, 0, 0], ['turtle', 'swim', 0, 30, 112, 38, -10], ['blues', 'swim r', 0, 52, 120, 29, -4], ['school', 'swim', 0, 70, 104, 24, -16]],
  [['jelly', 'drift', 13, 20, 58, 8, 0], ['jelly', 'drift', 86, 50, 46, 10, -4], ['jelly', 'drift', 10, 57, 38, 9, -2], ['school', 'swim r', 0, 40, 96, 33, -12]],
  [['jelly', 'drift', 84, 36, 54, 8, -5], ['plankton', '', 50, 0, 560, 0, 0], ['whale', 'swim', 0, 36, 250, 60, -22], ['jelly', 'drift', 88, 64, 40, 9, -3], ['coral', 'stand', 11, 100, 90, 0, 0], ['coral', 'stand', 89, 100, 76, 0, 0], ['bed', 'floor', 50, 100, 412, 0, 0]],
];
const life = n => LIFE[n].map(([a, how, x, y, w, t, d]) => `<div class="life ${how}" style="${how.startsWith('swim') ? '' : `left:${x}%;`}top:${y}%;width:${w}px;--w:${w}px;--t:${t}s;--d:${d}s">${ART[a]}</div>`).join('')
  + range(9).map(i => `<i class="bub" style="left:${(i * 41 + n * 13) % 96 + 2}%;--s:${5 + i * 7 % 9}px;--t:${7 + i % 4 * 2}s;--d:${-i * 1.9}s"></i>`).join('');

const lifeAll = n => (FLOOR[n] ? `<div class="life join">${join(n)}</div>` : '') + life(n);
// Where each level lies: [% across, px down]. Different in every water; the boss waits in the middle at the end.
const NODES = [
  [[50, 62], [24, 172], [70, 244], [37, 366], [80, 448], [50, 590]],
  [[29, 58], [74, 138], [57, 262], [17, 334], [66, 446], [50, 594]],
  [[69, 66], [38, 160], [82, 270], [21, 340], [48, 458], [50, 604]],
  [[25, 62], [53, 152], [83, 236], [33, 334], [73, 442], [50, 594]],
];
const TRAIL_H = 720;
// the dotted way wanders: every stretch bends its own way, always the same on every visit
function trail(n) {
  const pts = [[50, -22], ...NODES[n], [50, TRAIL_H + (n === 3 ? -20 : 0)]], r = i => { const v = Math.sin((n * 31 + i) * 127.1 + 11.7) * 43758.5453; return v - Math.floor(v); };
  let d = `M${pts[0]}`; const keep = v => Math.max(6, Math.min(94, v));
  for (let i = 1; i < pts.length; i++) {
    const [a, b] = pts[i - 1], [x, y] = pts[i], bend = (r(i) - .5) * 58, h = y - b;
    d += `C${keep(a + bend).toFixed(1)} ${(b + h * (.3 + r(i + 40) * .3)).toFixed(1)} ${keep(x - bend * .8).toFixed(1)} ${(y - h * (.3 + r(i + 80) * .3)).toFixed(1)} ${x} ${y}`;
  }
  return d;
}

// ---------- bosses ----------
const eye = (x, y, r, look = 0) => `<g class="beye"><circle cx="${x}" cy="${y}" r="${r}" fill="#fff"/><circle cx="${x + look}" cy="${y + r * .15}" r="${r * .52}" fill="#1a1030"/><circle cx="${x + look - r * .18}" cy="${y - r * .1}" r="${r * .16}" fill="#fff"/></g>`;
const brow = (x, y, w, up) => `<path d="M${x - w} ${y + up}L${x + w} ${y - up}" stroke="#1a1030" stroke-width="5" stroke-linecap="round"/>`;
// A mouth with teeth that grow out of its lips: they follow both curves, are cut to the mouth, and the lips cover their roots
const jaws = (() => {
  const A = [25, 68], B = [104, 70], up = [64, 60], low = [66, 122], on = (c, t) => [0, 1].map(i => (1 - t) ** 2 * A[i] + 2 * t * (1 - t) * c[i] + t * t * B[i]);
  const row = (c, n, len, dir, shift) => range(n).map(i => { const t = (i + shift) / n, w = .46 / n, [x0, y0] = on(c, t - w), [x1, y1] = on(c, t + w), [x, y] = on(c, t), l = len * (.55 + .45 * Math.sin(Math.PI * t)) * (i % 2 ? .8 : 1); return `<path d="M${x0.toFixed(1)} ${(y0 - dir * 3).toFixed(1)}Q${(x0 + 1).toFixed(1)} ${(y + dir * l * .55).toFixed(1)} ${x.toFixed(1)} ${(y + dir * l).toFixed(1)}Q${(x1 - 1).toFixed(1)} ${(y + dir * l * .55).toFixed(1)} ${x1.toFixed(1)} ${(y1 - dir * 3).toFixed(1)}Z" fill="${dir > 0 ? '#fbfbea' : '#e6e9d0'}"/>`; }).join('');
  const d = `M${A}Q${up} ${B}Q${low} ${A}Z`;
  return `<clipPath id="maw"><path d="${d}"/></clipPath><path d="${d}" fill="#12082a"/><g clip-path="url(#maw)"><ellipse cx="66" cy="99" rx="24" ry="9" fill="#a83a6a"/>${row(low, 6, 12, -1, .5)}${row(up, 7, 17, 1, .5)}</g><path d="${d}" fill="none" stroke="#5c6ac0" stroke-width="5" stroke-linejoin="round"/>`;
})();
const BOSS = [
  // Big Puff, a pufferfish in a very bad mood
  `<defs>${G('b0', '#fff2b8', '#f2b13c', '#b35f12')}</defs>${range(16).map(i => { const a = i / 16 * Math.PI * 2; return `<path d="M${(80 + 44 * Math.cos(a - .13)).toFixed(1)} ${(62 + 40 * Math.sin(a - .13)).toFixed(1)}L${(80 + 61 * Math.cos(a)).toFixed(1)} ${(62 + 56 * Math.sin(a)).toFixed(1)}L${(80 + 44 * Math.cos(a + .13)).toFixed(1)} ${(62 + 40 * Math.sin(a + .13)).toFixed(1)}Z" fill="#d9822a"/>`; }).join('')}<g class="fin l"><path d="M34 62Q8 44 10 66Q8 84 36 74Z" fill="#e58a2c"/></g><g class="fin r"><path d="M126 62Q152 44 150 66Q152 84 124 74Z" fill="#e58a2c"/></g><ellipse cx="80" cy="62" rx="50" ry="45" fill="url(#b0)"/><clipPath id="tum"><ellipse cx="80" cy="62" rx="50" ry="45"/></clipPath><ellipse cx="80" cy="108" rx="44" ry="24" fill="#fff3d0" opacity=".85" clip-path="url(#tum)"/>${eye(60, 52, 13, 2)}${eye(100, 52, 13, -2)}${brow(60, 35, 13, -5)}${brow(100, 35, 13, 5)}<path d="M66 82Q80 72 94 82Q80 92 66 82Z" fill="#7a2a10"/><path d="M75 78H85V83H75Z" fill="#fff"/>`,
  // Duke Ray, who thinks the sand is his
  `<defs>${G('b1', '#e6d6b4', '#a8875a', '#5a4022')}</defs><path class="btail" d="M80 92Q88 112 76 120" stroke="#7a5c36" stroke-width="7" fill="none" stroke-linecap="round"/><g class="fin l"><path d="M80 18Q40 22 4 70Q38 70 80 98Z" fill="url(#b1)"/></g><g class="fin r"><path d="M80 18Q120 22 156 70Q122 70 80 98Z" fill="url(#b1)"/></g><path d="M80 14Q108 24 104 62Q98 94 80 100Q62 94 56 62Q52 24 80 14Z" fill="url(#b1)"/>${[[34, 58], [46, 46], [126, 58], [114, 46], [28, 66], [132, 66]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="4" fill="#fff0c8" opacity=".7"/>`).join('')}${eye(66, 49, 11, 2)}${eye(94, 49, 11, -2)}${brow(66, 34, 11, -4)}${brow(94, 34, 11, 4)}<path d="M66 75Q80 67 94 75" stroke="#3a2610" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M60 25L61 5L71 14L80 0L89 14L99 5L100 25Q80 16 60 25Z" fill="#ffd257" stroke="#a8620e" stroke-width="2" stroke-linejoin="round"/><path d="M61 20Q80 11 99 20" fill="none" stroke="#fff0b0" stroke-width="2.5"/><circle cx="80" cy="10" r="2.6" fill="#e8425c"/>`,
  // Baron Ink, an octopus with a hat
  `<defs>${G('b2', '#ffc6e0', '#c9447f', '#6a1448')}</defs>${[[44, 'l'], [60, 'l'], [100, 'r'], [116, 'r']].map(([x, c], i) => `<g class="fin ${c}"><path d="M${x} 74Q${x + (x < 80 ? -26 : 26)} 88 ${x + (x < 80 ? -20 : 20) * (i % 3 ? .6 : 1.3)} 116" stroke="#b23a70" stroke-width="13" fill="none" stroke-linecap="round"/></g>`).join('')}<path d="M72 80Q66 104 74 116M88 80Q94 104 86 116" stroke="#9a2c60" stroke-width="12" fill="none" stroke-linecap="round"/><path d="M80 22C112 22 124 48 116 72C110 92 50 92 44 72C36 48 48 22 80 22Z" fill="url(#b2)"/><path d="M42 27Q80 40 118 27L112 21H48Z" fill="#241a3e"/><path d="M56 22L59 -4H101L104 22Q80 28 56 22Z" fill="#352857"/><path d="M57 15Q80 21 103 15L104 22Q80 28 56 22Z" fill="#ffd257"/>${eye(65, 52, 12, 2)}${eye(95, 52, 12, -2)}<circle cx="95" cy="52" r="15" fill="none" stroke="#ffd257" stroke-width="3"/>${brow(65, 37, 11, -4)}<path d="M66 76Q80 68 94 76" stroke="#4a0c30" stroke-width="5" fill="none" stroke-linecap="round"/>`,
  // Old Lanternjaw, from where no light comes down
  `<defs>${G('b3', '#8a9be0', '#3a4590', '#141a48')}${G('lamp', '#ffffff', '#b8ffe8', '#3ad0a8')}</defs><path d="M96 30Q104 -4 66 -2Q46 0 42 14" stroke="#4a56a8" stroke-width="5" fill="none" stroke-linecap="round"/><g class="lampg"><circle cx="41" cy="20" r="18" fill="#7af0d0" opacity=".28"/><circle cx="41" cy="20" r="9" fill="url(#lamp)"/></g><g class="fin r"><path d="M130 60Q160 30 156 62Q162 92 130 78Z" fill="#4a56a8"/></g><path d="M20 66C22 34 60 22 96 28C128 34 142 54 136 76C130 104 96 114 66 110C36 106 18 92 20 66Z" fill="url(#b3)"/>${jaws}${eye(66, 44, 12, -3)}${brow(66, 29, 12, -4)}<circle cx="112" cy="60" r="4" fill="#7af0d0" opacity=".8"/><circle cx="122" cy="72" r="3" fill="#7af0d0" opacity=".8"/><circle cx="108" cy="78" r="3" fill="#7af0d0" opacity=".8"/>`,
];
// every copy on a page gets its own gradient names, or a hidden copy could take the colours of a visible one
let copies = 0;
const own = html => { const n = ++copies; return html.replace(/(id="|url\(#)(\w+)/g, `$1$2_${n}`); };
const boss = n => own(s('-2 -8 164 132', BOSS[n], 'bossart'));
// a small picture of a level's board for its card
const COL = { '#': '', '.': '#ffffff8c', s: '#efd395', S: '#b98246', L: '#8fe3c8', r: '#c9b8ae', R: '#9a867e', x: '#c9b8ae', n: '#7bc95e', N: '#7bc95e' };
const preview = lv => { const W = lv.map[0].length, H = lv.map.length; return s(`0 0 ${W * 10} ${H * 10}`, lv.map.map((r, y) => [...r].map((c, x) => COL[c] ? `<rect class="pv" style="animation-delay:${((x + y) * .035).toFixed(2)}s" x="${x * 10 + .7}" y="${y * 10 + .7}" width="8.6" height="8.6" rx="2.4" fill="${COL[c]}"/>` : '').join('')).join(''), 'preview'); };
const waves = `<svg class="cw" viewBox="0 0 800 40" preserveAspectRatio="none" aria-hidden="true"><path d="M0 16Q50 0 100 16T200 16T300 16T400 16T500 16T600 16T700 16T800 16V40H0Z"/></svg>`;
root.Ocean = { art: ART, own, life: lifeAll, DEPTH, NODES, TRAIL_H, trail, boss, preview, waves, names: Object.keys(ART) };
})(typeof module !== 'undefined' && module.exports ? module.exports : globalThis);
