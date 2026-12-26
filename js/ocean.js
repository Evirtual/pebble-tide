// The four waters on the map, drawn in code: what swims, sways and glows in each, the trail between levels, and the bosses.
(function (root) {
const s = (vb, body, cls = '') => `<svg viewBox="${vb}" class="${cls}" aria-hidden="true">${body}</svg>`;
const G = (id, a, b, c) => `<radialGradient id="${id}" cx=".38" cy=".28" r=".85"><stop offset="0" stop-color="${a}"/><stop offset=".5" stop-color="${b}"/><stop offset="1" stop-color="${c}"/></radialGradient>`;
const range = n => [...Array(n).keys()];
const fade = (id, c) => `<radialGradient id="${id}"><stop offset="0" stop-color="${c}" stop-opacity=".55"/><stop offset=".6" stop-color="${c}" stop-opacity=".2"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient>`;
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
  // ----- space
  stars: `<svg aria-hidden="true">${range(80).map(i => `<circle class="${i % 3 ? '' : 'tw'}" style="animation-delay:${-(i * 37 % 40) / 10}s" cx="${(i * 61.8 + 7.7) % 100}%" cy="${(i * 29.32 + 1.9) % 100}%" r="${[.9, 1.3, 1.9, 1.1][i % 4]}" fill="${['#fff', '#d9ccff', '#ffe6bd'][i % 3]}" opacity="${.5 + i % 5 / 10}"/>`).join('')}</svg>`,
  nebula: s('0 0 400 300', `<defs>${fade('nb1', '#ff7ad0')}${fade('nb2', '#7a7bff')}${fade('nb3', '#ffb27a')}</defs><ellipse cx="150" cy="150" rx="150" ry="100" fill="url(#nb1)"/><ellipse cx="270" cy="120" rx="130" ry="110" fill="url(#nb2)"/><ellipse cx="210" cy="190" rx="100" ry="70" fill="url(#nb3)"/>`),
  saturn: s('0 0 240 160', `<defs>${G('sat1', '#ffe9c4', '#e8a45c', '#7c3a4e')}<clipPath id="sat2"><circle cx="120" cy="80" r="50"/></clipPath></defs><g transform="rotate(-16 120 80)"><path d="M8 84A112 26 0 0 1 232 84" fill="none" stroke="#f3cfa0" stroke-width="11"/><circle cx="120" cy="80" r="50" fill="url(#sat1)"/><g clip-path="url(#sat2)" fill="none" stroke="#a8593e" stroke-opacity=".4" stroke-width="7"><path d="M66 58Q120 72 174 58M66 98Q120 114 174 98"/></g><path d="M8 84A112 26 0 0 0 232 84" fill="none" stroke="#f9deb8" stroke-width="11"/><path d="M22 84A98 19 0 0 0 218 84" fill="none" stroke="#b9794e" stroke-width="3"/></g>`),
  comet: s('0 0 150 60', `<defs><linearGradient id="ct1"><stop offset="0" stop-color="#dff6ff" stop-opacity=".95"/><stop offset="1" stop-color="#8ab8ff" stop-opacity="0"/></linearGradient></defs><path d="M16 14Q70 16 148 4Q80 34 20 46Z" fill="url(#ct1)"/><circle cx="20" cy="30" r="16" fill="#eafaff"/><circle cx="15" cy="25" r="5" fill="#fff"/><circle cx="26" cy="36" r="3.500" fill="#a9cbe6"/>`),
  satellite: s('0 0 130 70', `<path d="M42 35H88" stroke="#c7cde2" stroke-width="5"/><g fill="#3f66c9" stroke="#dfe6ff" stroke-width="2.500"><path d="M4 20H42V50H4ZM88 20H126V50H88Z"/><path d="M17 20V50M30 20V50M4 35H42M101 20V50M114 20V50M88 35H126" fill="none" stroke-width="1.600"/></g><rect x="50" y="20" width="30" height="32" rx="6" fill="#e9ecf7"/><path d="M65 20V8" stroke="#c7cde2" stroke-width="3"/><circle cx="65" cy="7" r="4" fill="#ff7a6a" class="glow"/><path d="M54 52Q65 66 76 52Z" fill="#aab2cc"/>`),
  ufo: s('0 0 120 70', `<path d="M36 30C36 6 84 6 84 30Z" fill="#aef5e0" opacity=".85"/><circle cx="60" cy="23" r="8" fill="#5fc07c"/><circle cx="57" cy="22" r="2" fill="#12352a"/><circle cx="63" cy="22" r="2" fill="#12352a"/><path d="M4 40C10 26 110 26 116 40C110 56 10 56 4 40Z" fill="#9a8bd8"/><path d="M12 44C30 54 90 54 108 44C98 56 22 56 12 44Z" fill="#6a59ae"/>${[24, 42, 60, 78, 96].map((x, i) => `<circle class="glow" style="animation-delay:${-i * .5}s" cx="${x}" cy="${41 + (i === 2 ? 2 : i % 2 ? 1.5 : 0)}" r="3.600" fill="#ffe08a"/>`).join('')}`),
  boulders: s('0 0 160 90', [[34, 40, 26, 0], [96, 24, 15, 60], [128, 60, 20, 200]].map(([x, y, r, a]) => `<g transform="translate(${x} ${y}) rotate(${a}) scale(${r / 28})" style="transform-box:view-box"><path d="M-14 -26C0 -31 16 -26 23 -14C30 0 26 18 12 25C-4 31 -22 24 -27 8C-30 -8 -26 -20 -14 -26Z" fill="#7d6a86"/><path d="M-27 8C-22 24 -4 31 12 25C22 20 27 10 26 -2C16 12 -8 18 -27 8Z" fill="#54446a"/><ellipse cx="-8" cy="-8" rx="7" ry="5.500" fill="#54446a"/><ellipse cx="10" cy="-12" rx="4" ry="3" fill="#54446a"/></g>`).join('')),
  // Rocket Yard: the ground with its runway lights, a tower with a rocket waiting at it, and a small ship on its way
  yard: s('0 0 400 210', `<defs><linearGradient id="yd" gradientUnits="userSpaceOnUse" x1="0" y1="54" x2="0" y2="209"><stop offset="0" stop-color="#5a3350"/><stop offset=".52" stop-color="#3f2648"/><stop offset="1" style="stop-color:var(--nav)"/></linearGradient></defs><path d="M-1300 34H-160L-120 26H120L150 32H260L290 24H520L560 34H1700V150H-1300Z" fill="#a8606a"/><path d="M-1300 62H1700V210H-1300Z" fill="url(#yd)"/><path d="M-1300 62H1700" stroke="#d98a7a" stroke-width="3"/><g fill="#ffd257">${range(23).map(i => `<circle cx="${i * 44 - 284}" cy="76" r="3"/>`).join('')}</g>`),
  tower: s('0 0 100 190', `<path d="M14 190V22H40V190M14 22L40 50M40 22L14 50M14 50H40M14 50L40 78M40 50L14 78M14 78H40M14 78L40 106M40 78L14 106M14 106H40M14 106L40 134M40 106L14 134M14 134H40M14 134L40 162M40 134L14 162M14 162H40M14 162L40 190M40 162L14 190" fill="none" stroke="#c9707a" stroke-width="3.500" stroke-linejoin="round"/><path d="M40 72H58M40 128H58" stroke="#e39a8a" stroke-width="6"/><path d="M27 22V8" stroke="#c9707a" stroke-width="3"/><circle cx="27" cy="7" r="4" fill="#ff7a6a" class="glow"/><path d="M74 46C88 58 91 80 90 104V160H58V104C57 80 60 58 74 46Z" fill="#efe3dc"/><path d="M74 46C82 53 86 63 88 74H60C62 63 66 53 74 46Z" fill="#e0673c"/><path d="M58 128L46 162H58ZM90 128L99 162H90Z" fill="#e0673c"/><circle cx="74" cy="96" r="7" fill="#2b4a86" stroke="#9fc3ff" stroke-width="2.500"/><path d="M64 160H84L88 172H60Z" fill="#7f8db0"/>`),
  ferry: s('0 0 140 60', `<defs><linearGradient id="fr1"><stop offset="0" stop-color="#ffb84d" stop-opacity="0"/><stop offset="1" stop-color="#fff0b8"/></linearGradient></defs><path d="M0 30Q30 18 58 22V38Q30 42 0 30Z" fill="url(#fr1)"/><path d="M66 16L52 4H76L88 14ZM66 44L52 56H76L88 46Z" fill="#ff8a3c"/><path d="M134 30C124 44 98 48 60 45V15C98 12 124 16 134 30Z" fill="#fff4dc"/><path d="M134 30C128 38 119 42 108 44V16C119 18 128 22 134 30Z" fill="#ff8a3c"/><circle cx="92" cy="30" r="7" fill="#2b4a86" stroke="#9fc3ff" stroke-width="2.500"/>`),
  moonbed: s('0 0 400 210', `<defs><linearGradient id="mbd" gradientUnits="userSpaceOnUse" x1="0" y1="54" x2="0" y2="209"><stop offset="0" stop-color="#4b4488"/><stop offset=".52" stop-color="#443d7e"/><stop offset="1" style="stop-color:var(--nav)"/></linearGradient></defs><path d="M-1300 34C-900 6 -260 50 40 28C110 23 150 7 212 12C280 18 340 34 430 28C780 5 1200 44 1700 20V150H-1300Z" fill="#7a6fb8"/><path d="M-1300 66C-900 40 -240 76 60 57C150 51 240 58 330 62C540 71 900 40 1700 60V210H-1300Z" fill="url(#mbd)"/><g fill="#5f559e"><ellipse cx="64" cy="44" rx="17" ry="5"/><ellipse cx="212" cy="32" rx="22" ry="6"/><ellipse cx="338" cy="44" rx="14" ry="4"/></g><g fill="#2d2c62" opacity=".7"><ellipse cx="130" cy="78" rx="24" ry="6"/><ellipse cx="286" cy="84" rx="18" ry="5"/></g>`),
};
// Twinkling dots: each used to fade on its own inside its picture, which made the phone redo the whole page's layout
// every frame. They now sit in three see-through copies of the picture, a third in each, and each copy fades as a whole,
// which the graphics chip does on its own. Three phases instead of thirty-four, at the same pace.
const twinkle = svg => {
  const tw = [], base = svg.replace(/<circle class="tw" style="[^"]*"/g, m => (tw.push(1), '<circle class="tw-x"'));
  if (!tw.length) return svg;
  const open = svg.match(/^<svg[^>]*>/)[0].replace(/ class="[^"]*"/, ''), dots = [...svg.matchAll(/<circle class="tw" style="[^"]*"([^>]*)\/>/g)].map(m => `<circle${m[1]}/>`);
  return base.replace(/<circle class="tw-x"[^>]*\/>/g, '') + [0, 1, 2].map(g => open.replace('<svg', `<svg data-tw="${g}"`) + dots.filter((_, i) => i % 3 === g).join('') + '</svg>').join('');
};
ART.plankton = twinkle(ART.plankton);
// The stars fill the whole screen, and see-through copies of that size are what a phone's graphics chip has to lay over each other
// on every frame. So the still stars are one picture, and each star that twinkles is a dot of its own, no bigger than itself.
ART.stars = (() => {
  const dots = [], still = ART.stars.replace(/<circle class="tw"[^>]*cx="([^"]*)" cy="([^"]*)" r="([^"]*)" fill="([^"]*)" opacity="([^"]*)"\/>/g, (_, x, y, r, c, o) => (dots.push(`<i class="spark mv" style="left:${(+x.slice(0, -1)).toFixed(2)}%;top:${(+y.slice(0, -1)).toFixed(2)}%;--r:${r}px;--n:${dots.length % 3};background:${c.length < 5 ? c.replace(/\w/g, '$&$&') : c}${Math.round(o * 255).toString(16)}"></i>`), ''));
  return still + dots.join('');
})();
// Where one water ends the sea floor drops away: two banks with a gap between them, and the way down goes through the gap.
// The banks run on past both sides for wide screens and dissolve into the deeper water below.
const nest = (a, x, y, w, h) => ART[a].replace('<svg ', `<svg x="${x}" y="${y}" width="${w}" height="${h}" `);
const FLOOR = [
  { cap: '#4fa58a', lip: '#2f8576', body: '#1d6a78', back: '#2b8596', l: nest('weed', 6, -62, 66, 122) + nest('weed', 74, -8, 36, 66), r: nest('weed', 22, -40, 58, 104) },
  { cap: '#ecca88', lip: '#c99a55', body: '#94714c', back: '#4b8290', l: nest('weed', 14, -50, 60, 110), r: nest('weed', 4, -30, 46, 86) + nest('coral', 58, -10, 54, 62), sand: 1 },
  { cap: '#5a6cb4', lip: '#3d4c90', body: '#28356f', back: '#34508f', l: nest('coral', 10, -28, 82, 88), r: nest('wreck', 0, -52, 150, 100) },
  null,
  { cap: '#7a6fb8', lip: '#5f559e', body: '#443d7e', back: '#4b4488', l: '', r: '' },   // the ground of the moon, with the way to the next place through it
];
const bank = (n, i, f, stuff) => `${stuff}<path d="M-1300 64C-1000 30 -800 80 -500 56C-350 44 -250 64 -140 58C-60 54 -20 40 40 44C90 47 150 70 154 98Q152 122 136 142C118 164 128 188 118 212C108 236 104 258 88 286C74 312 66 340 46 366C30 388 12 404 0 420H-1300Z" fill="url(#fb${n})"/><path d="M-1300 64C-1000 30 -800 80 -500 56C-350 44 -250 64 -140 58C-60 54 -20 40 40 44C90 47 150 70 154 98C136 116 116 102 90 100C40 98 20 112 -40 114C-200 118 -600 104 -1300 116Z" fill="${f.lip}"/><path d="M-1300 64C-1000 30 -800 80 -500 56C-350 44 -250 64 -140 58C-60 54 -20 40 40 44C90 47 150 70 154 98C124 84 104 78 84 78C40 76 -20 92 -100 90C-300 84 -700 102 -1300 88Z" fill="${f.cap}"/><path d="M-1300 146C-900 170 -400 138 72 146M-1300 206C-800 186 -300 216 60 198M-1300 254C-700 276 -300 240 30 254" fill="none" stroke="#fff" stroke-opacity=".09" stroke-width="7" stroke-linecap="round"/>${f.sand ? [146, 151, 140].map((x, q) => `<circle class="grain" style="animation-delay:${-(q * 1.1 + i * .6)}s" cx="${x}" cy="106" r="${2.4 - q * .5}" fill="#ecca88"/>`).join('') : ''}`;
const join = n => {
  const f = FLOOR[n], mir = 'transform="translate(400 0) scale(-1 1)" style="transform-box:view-box"', far = 'M-1300 34C-700 6 -300 40 -100 28C20 20 100 26 142 44Q184 66 180 96C178 122 170 142 166 170C162 200 164 226 150 258C136 290 124 330 100 364C76 398 40 420 0 440H-1300Z';
  const grad = (id, c, o, y) => `<linearGradient id="${id}${n}" gradientUnits="userSpaceOnUse" x1="0" y1="40" x2="0" y2="${y}"><stop offset="0" stop-color="${c}" stop-opacity="${o}"/><stop offset=".4" stop-color="${c}" stop-opacity="${o * .72}"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></linearGradient>`;
  return own(s('0 0 400 420', `<defs>${grad('fb', f.body, 1, 410)}${grad('fa', f.back, .6, 430)}</defs><path d="${far}" fill="url(#fa${n})"/><g ${mir}><path d="${far}" fill="url(#fa${n})"/></g>${bank(n, 0, f, f.l)}<g ${mir}>${bank(n, 1, f, f.r)}</g>`));
};
// The colour of the water by depth, as one run from the evening sky to the bottom: [zone, how far down it, colour, colour of the bar at the top]
const DEPTH = [[[0, 0, '#6b4279', '#6b4279'], [0, .13, '#d2828a', '#7a4c7c'], [0, .22, '#ffbd8c', '#6a5783'], [0, .2549, '#ffd9a0', '#5a6189'], [0, .255, '#46a9b8', '#596289'], [0, .5, '#2a8fa4', '#2b7389'], [1, 0, '#23829a', '#1f6b82'], [1, .45, '#227a98', '#1e6581'], [2, 0, '#23628c', '#1f5479'], [2, .5, '#27508a', '#214577'], [3, 0, '#24397a', '#1f316a'], [3, .4, '#1a2259', '#181f52'], [3, .75, '#10194a', '#101844'], [3, 1, '#072b40', '#0a2442']],
  [[0, 0, '#170d3f', '#170d3f'], [0, .25, '#2c1763', '#21114d'], [0, .5, '#44206e', '#321857'], [0, .72, '#351b69', '#271453'], [1, 0, '#2a1759', '#221349'], [1, .3, '#3d1c5f', '#2f164b'], [1, .58, '#74304f', '#552440'], [1, .74, '#8a3f4c', '#5f2b3e'], [1, .88, '#2b1a45', '#22153b'], [1, 1, 'var(--nav)', '#0c1738']]];

// [picture, how it moves, left %, top %, width px, seconds, delay]   'swim' crosses from right to left, 'swim r' from left to right; 'fly' beats its wings on the way (its left % is where it stays when motion is off)
const LIFE = [
  [['sun', 'breathe', 50, 13, 190, 6, 0], ['gull', 'swim r fly', 16, 16.5, 36, 23, -9], ['gull', 'swim fly', 80, 13.5, 27, 31, -20], ['boat', 'rock afloat', 80, 25.5, 62, 5, 0], ['school', 'swim', 0, 48, 120, 26, -6], ['blues', 'swim r', 0, 71, 104, 31, -20], ],
  [['rays', 'beams', 50, 0, 520, 0, 0], ['turtle', 'swim', 0, 30, 112, 38, -10], ['blues', 'swim r', 0, 52, 120, 29, -4], ['school', 'swim', 0, 70, 104, 24, -16]],
  [['jelly', 'drift', 13, 20, 58, 8, 0], ['jelly', 'drift', 86, 50, 46, 10, -4], ['jelly', 'drift', 10, 57, 38, 9, -2], ['school', 'swim r', 0, 40, 96, 33, -12]],
  [['jelly', 'drift', 84, 36, 54, 8, -5], ['plankton', '', 50, 0, 560, 0, 0], ['whale', 'swim', 0, 36, 250, 60, -22], ['jelly', 'drift', 88, 64, 40, 9, -3], ['coral', 'stand', 11, 100, 90, 0, 0], ['coral', 'stand', 89, 100, 76, 0, 0], ['bed', 'floor', 50, 100, 412, 0, 0]],
  [['nebula', '', 30, 6, 560, 0, 0], ['nebula', 'turned', 74, 52, 560, 0, 0], ['stars', 'fill', 50, 0, 560, 0, 0], ['saturn', 'breathe', 82, 17, 150, 9, 0], ['comet', 'swim', 0, 33, 110, 15, -4], ['satellite', 'drift', 14, 27, 78, 9, 0], ['ufo', 'swim r', 0, 47, 74, 30, -12], ['boulders', 'drift', 86, 63, 96, 11, -3], ['comet', 'swim', 0, 72, 74, 21, -15]],
  [['stars', 'fill', 50, 0, 560, 0, 0], ['nebula', 'turned', 30, 14, 520, 0, 0], ['ferry', 'swim r', 0, 25, 92, 24, -9], ['satellite', 'drift', 86, 52, 74, 10, -3], ['boulders', 'drift', 12, 38, 84, 12, -6], ['comet', 'swim', 0, 60, 90, 19, -11], ['tower', 'stand high', 13, 100, 96, 0, 0], ['tower', 'stand high flip', 87, 100, 96, 0, 0], ['yard', 'floor', 50, 100, 412, 0, 0]],
];
const life = n => LIFE[n].map(([a, how, x, y, w, t, d]) => `<div class="life ${how}" style="${how.includes('fly') ? `--x:${x}%;` : how.startsWith('swim') ? '' : `left:${x}%;`}top:${y}%;width:${w}px;--w:${w}px;--t:${t}s;--d:${d}s">${ART[a]}</div>`).join('')
  + range(n < 4 ? 9 : 0).map(i => `<i class="bub" style="left:${(i * 41 + n * 13) % 96 + 2}%;--s:${5 + i * 7 % 9}px;--t:${7 + i % 4 * 2}s;--d:${-i * 1.9}s"></i>`).join('');

const lifeAll = n => (FLOOR[n] ? `<div class="life join">${join(n)}</div>` : '') + life(n);
// Where each level lies: [% across, px down]. Different in every water; the boss waits in the middle at the end.
const NODES = [
  [[50, 62], [24, 172], [70, 244], [37, 366], [80, 448], [50, 590]],
  [[29, 58], [74, 138], [57, 262], [17, 334], [66, 446], [50, 594]],
  [[69, 66], [38, 160], [82, 270], [21, 340], [48, 458], [50, 604]],
  [[25, 62], [53, 152], [83, 236], [33, 334], [73, 442], [50, 594]],
  [[62, 60], [27, 158], [58, 262], [80, 372], [30, 454], [50, 596]],
  [[34, 62], [72, 150], [40, 252], [22, 352], [70, 446], [50, 590]],
];
const TRAIL_H = 720;
// the dotted way wanders: every stretch bends its own way, always the same on every visit
function trail(n) {
  const pts = [[50, -22], ...NODES[n], [50, TRAIL_H + (FLOOR[n] ? 0 : -20)]], r = i => { const v = Math.sin((n * 31 + i) * 127.1 + 11.7) * 43758.5453; return v - Math.floor(v); };
  let d = `M${pts[0]}`; const keep = v => Math.max(6, Math.min(94, v));
  for (let i = 1; i < pts.length; i++) {
    const [a, b] = pts[i - 1], [x, y] = pts[i], bend = (r(i) - .5) * 58, h = y - b;
    d += `C${keep(a + bend).toFixed(1)} ${(b + h * (.3 + r(i + 40) * .3)).toFixed(1)} ${keep(x - bend * .8).toFixed(1)} ${(y - h * (.3 + r(i + 80) * .3)).toFixed(1)} ${x} ${y}`;
  }
  return d;
}

// ---------- bosses ----------
// Every boss has a body and a face. The face comes in moods; the page shows one by data-mood on something around it:
// none for calm, then hurt, angry, smug, worry and sleep. A boss starts calm and only shows feelings when something happens.
const eye = (x, y, r, look = 0) => `<g class="beye"><circle cx="${x}" cy="${y}" r="${r}" fill="#fff"/><circle cx="${x + look}" cy="${y + r * .15}" r="${r * .52}" fill="#1a1030"/><circle cx="${x + look - r * .18}" cy="${y - r * .1}" r="${r * .16}" fill="#fff"/></g>`;
const INK = '#1a1030';
const line = (d, w = 5, col = INK) => `<path d="${d}" stroke="${col}" stroke-width="${w}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
const brow = (x, y, w, up, k = 5) => line(`M${x - w} ${y + up}L${x + w} ${y - up}`, k);
// A mouth with teeth that grow out of its lips: they follow both curves, are cut to the mouth, and the lips cover their roots
const jaws = (() => {
  const A = [25, 68], B = [104, 70], up = [64, 60], low = [66, 122], on = (c, t) => [0, 1].map(i => (1 - t) ** 2 * A[i] + 2 * t * (1 - t) * c[i] + t * t * B[i]);
  const row = (c, n, len, dir, shift) => range(n).map(i => { const t = (i + shift) / n, w = .46 / n, [x0, y0] = on(c, t - w), [x1, y1] = on(c, t + w), [x, y] = on(c, t), l = len * (.55 + .45 * Math.sin(Math.PI * t)) * (i % 2 ? .8 : 1); return `<path d="M${x0.toFixed(1)} ${(y0 - dir * 3).toFixed(1)}Q${(x0 + 1).toFixed(1)} ${(y + dir * l * .55).toFixed(1)} ${x.toFixed(1)} ${(y + dir * l).toFixed(1)}Q${(x1 - 1).toFixed(1)} ${(y + dir * l * .55).toFixed(1)} ${x1.toFixed(1)} ${(y1 - dir * 3).toFixed(1)}Z" fill="${dir > 0 ? '#fbfbea' : '#e6e9d0'}"/>`; }).join('');
  const d = `M${A}Q${up} ${B}Q${low} ${A}Z`;
  return `<clipPath id="maw"><path d="${d}"/></clipPath><path d="${d}" fill="#12082a"/><g clip-path="url(#maw)"><ellipse cx="66" cy="99" rx="24" ry="9" fill="#a83a6a"/>${row(low, 6, 12, -1, .5)}${row(up, 7, 17, 1, .5)}</g><path d="${d}" fill="none" stroke="#5c6ac0" stroke-width="5" stroke-linejoin="round"/>`;
})();
// the parts of a face, by mood. side is -1 for an eye on the left of the face, 1 on the right
const EYES = {
  calm: (x, y, r, side) => eye(x, y, r, -side * r * .12),
  hurt: (x, y, r, side) => line(`M${x + side * r * .55} ${y - r * .6}L${x - side * r * .5} ${y}L${x + side * r * .55} ${y + r * .6}`, r * .36),
  angry: (x, y, r, side) => `<ellipse cx="${x}" cy="${y + r * .18}" rx="${r}" ry="${r * .74}" fill="#fff"/><circle cx="${x - side * r * .1}" cy="${y + r * .28}" r="${r * .44}" fill="${INK}"/><circle cx="${x - side * r * .24}" cy="${y + r * .14}" r="${r * .13}" fill="#fff"/>`,
  smug: (x, y, r, side) => `<path d="M${x - r} ${y}A${r} ${r * .82} 0 0 0 ${x + r} ${y}Z" fill="#fff"/><circle cx="${x + r * .38}" cy="${y + r * .3}" r="${r * .4}" fill="${INK}"/>${line(`M${x - r - 1} ${y}H${x + r + 1}`, r * .3)}`,
  worry: (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r * 1.06}" fill="#fff"/><circle cx="${x}" cy="${y + r * .22}" r="${r * .3}" fill="${INK}"/><circle cx="${x - r * .08}" cy="${y + r * .12}" r="${r * .1}" fill="#fff"/>`,
  sleep: (x, y, r) => line(`M${x - r * .8} ${y + r * .05}Q${x} ${y + r * .8} ${x + r * .8} ${y + r * .05}`, r * .32),
};
const BROWS = {
  calm: () => '',
  hurt: (x, y, w, side) => brow(x, y - 5, w, -3 * side),
  angry: (x, y, w, side) => brow(x, y + 4, w, 6 * side, 6),
  smug: (x, y, w, side) => side < 0 ? line(`M${x - w} ${y + 1}Q${x} ${y - 9} ${x + w} ${y}`) : brow(x, y + 5, w, 0),
  worry: (x, y, w, side) => brow(x, y - 3, w, -5 * side),
  sleep: () => '',
};
const MOUTHS = {
  calm: (x, y, w, col) => line(`M${x - w * .28} ${y}Q${x} ${y + w * .1} ${x + w * .28} ${y}`, 4.5, col),
  hurt: (x, y, w, col) => `<ellipse cx="${x}" cy="${y + 2}" rx="${w * .3}" ry="${w * .36}" fill="${col}"/><ellipse cx="${x}" cy="${y + 2 + w * .2}" rx="${w * .17}" ry="${w * .1}" fill="#e2557a"/>`,
  angry: (x, y, w, col) => `<rect x="${x - w * .48}" y="${y - w * .17}" width="${w * .96}" height="${w * .34}" rx="${w * .1}" fill="${col}"/><rect x="${x - w * .4}" y="${y - w * .1}" width="${w * .8}" height="${w * .2}" rx="${w * .04}" fill="#fff"/>${range(4).map(i => `<path d="M${(x - w * .4 + w * .16 * (i + 1)).toFixed(1)} ${y - w * .1}v${w * .2}" stroke="${col}" stroke-width="1.6"/>`).join('')}`,
  smug: (x, y, w, col) => line(`M${x - w * .42} ${y}Q${x} ${y + w * .26} ${x + w * .46} ${y - w * .2}`, 4.5, col),
  worry: (x, y, w, col) => line(`M${x - w * .42} ${y + 1}Q${x - w * .21} ${y - w * .14} ${x} ${y + 1}T${x + w * .42} ${y + 1}`, 4, col),
  sleep: (x, y, w, col) => `<ellipse cx="${x}" cy="${y + 1}" rx="${w * .11}" ry="${w * .14}" fill="${col}"/>`,
};
const ZZZ = `<g class="zzz">${[[122, 14, 7], [134, 0, 9], [148, -14, 11]].map(([x, y, k], i) => `<path style="--i:${i}" d="M${x} ${y}h${k}l-${k} ${k}h${k}" stroke="#e9f6ff" stroke-width="${2 + k / 6}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`).join('')}</g>`;
const SWEAT = (x, y) => `<path d="M${x} ${y}q5 8 0 11q-5 -3 0 -11Z" fill="#bfefff" stroke="#5ab8e0" stroke-width="1.2"/>`;
const face = (f, m) => {
  const [cx] = f.eyes.length > 1 ? [(f.eyes[0][0] + f.eyes[1][0]) / 2] : [999];
  return f.eyes.map(([x, y, r]) => { const side = x < cx ? -1 : 1; return EYES[m](x, y, r, side) + BROWS[m](x, f.brow, r, side); }).join('')
    + (f.mouth ? MOUTHS[m](...f.mouth) : '') + (m === 'worry' ? SWEAT(...f.sweat) : '') + (m === 'sleep' ? (f.z ? `<g transform="translate(${f.z})">${ZZZ}</g>` : ZZZ) : '');
};
const MOODS = ['calm', 'hurt', 'angry', 'smug', 'worry', 'sleep'];
const BOSS = [
  // Big Puff, a pufferfish who takes everything personally
  { body: `<defs>${G('b0', '#fff2b8', '#f2b13c', '#b35f12')}</defs>${range(16).map(i => { const a = i / 16 * Math.PI * 2; return `<path d="M${(80 + 44 * Math.cos(a - .13)).toFixed(1)} ${(62 + 40 * Math.sin(a - .13)).toFixed(1)}L${(80 + 61 * Math.cos(a)).toFixed(1)} ${(62 + 56 * Math.sin(a)).toFixed(1)}L${(80 + 44 * Math.cos(a + .13)).toFixed(1)} ${(62 + 40 * Math.sin(a + .13)).toFixed(1)}Z" fill="#d9822a"/>`; }).join('')}<g class="fin l"><path d="M34 62Q8 44 10 66Q8 84 36 74Z" fill="#e58a2c"/></g><g class="fin r"><path d="M126 62Q152 44 150 66Q152 84 124 74Z" fill="#e58a2c"/></g><ellipse cx="80" cy="62" rx="50" ry="45" fill="url(#b0)"/><clipPath id="tum"><ellipse cx="80" cy="62" rx="50" ry="45"/></clipPath><ellipse cx="80" cy="108" rx="44" ry="24" fill="#fff3d0" opacity=".85" clip-path="url(#tum)"/>`,
    eyes: [[60, 52, 13], [100, 52, 13]], brow: 35, mouth: [80, 82, 30, '#7a2a10'], sweat: [118, 30] },
  // Duke Ray, who thinks the sand is his: a wide head with his eyes far apart, the way a ray's are
  { body: `<defs>${G('b1', '#e6d6b4', '#a8875a', '#5a4022')}</defs><path class="btail" d="M80 92Q88 112 76 120" stroke="#7a5c36" stroke-width="7" fill="none" stroke-linecap="round"/><g class="fin l"><path d="M80 18Q40 22 4 70Q38 70 80 98Z" fill="url(#b1)"/></g><g class="fin r"><path d="M80 18Q120 22 156 70Q122 70 80 98Z" fill="url(#b1)"/></g><path d="M80 14Q116 22 112 58Q104 92 80 100Q56 92 48 58Q44 22 80 14Z" fill="url(#b1)"/>${[[34, 58], [40, 48], [126, 58], [120, 48], [26, 66], [134, 66]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="4" fill="#fff0c8" opacity=".7"/>`).join('')}<ellipse cx="80" cy="78" rx="18" ry="8" fill="#fff0c8" opacity=".35"/><path d="M60 25L61 5L71 14L80 0L89 14L99 5L100 25Q80 16 60 25Z" fill="#ffd257" stroke="#a8620e" stroke-width="2" stroke-linejoin="round"/><path d="M61 20Q80 11 99 20" fill="none" stroke="#fff0b0" stroke-width="2.5"/><circle cx="80" cy="10" r="2.6" fill="#e8425c"/>`,
    eyes: [[62, 48, 10.5], [98, 48, 10.5]], brow: 34, mouth: [80, 74, 26, '#3a2610'], sweat: [112, 28] },
  // Baron Ink, an octopus with a hat
  { body: `<defs>${G('b2', '#ffc6e0', '#c9447f', '#6a1448')}</defs>${[[44, 'l'], [60, 'l'], [100, 'r'], [116, 'r']].map(([x, c], i) => `<g class="fin ${c}"><path d="M${x} 74Q${x + (x < 80 ? -26 : 26)} 88 ${x + (x < 80 ? -20 : 20) * (i % 3 ? .6 : 1.3)} 116" stroke="#b23a70" stroke-width="13" fill="none" stroke-linecap="round"/></g>`).join('')}<path d="M72 80Q66 104 74 116M88 80Q94 104 86 116" stroke="#9a2c60" stroke-width="12" fill="none" stroke-linecap="round"/><path d="M80 22C112 22 124 48 116 72C110 92 50 92 44 72C36 48 48 22 80 22Z" fill="url(#b2)"/><path d="M42 27Q80 40 118 27L112 21H48Z" fill="#241a3e"/><path d="M56 22L59 -4H101L104 22Q80 28 56 22Z" fill="#352857"/><path d="M57 15Q80 21 103 15L104 22Q80 28 56 22Z" fill="#ffd257"/>`,
    eyes: [[65, 52, 12], [95, 52, 12]], brow: 38, mouth: [80, 75, 28, '#4a0c30'], sweat: [116, 40], over: `<circle cx="95" cy="52" r="15" fill="none" stroke="#ffd257" stroke-width="3"/>` },
  // Old Lanternjaw, from where no light comes down: his jaws never close, so only his eye and brow show how he feels
  { body: `<defs>${G('b3', '#8a9be0', '#3a4590', '#141a48')}${G('lamp', '#ffffff', '#b8ffe8', '#3ad0a8')}</defs><path d="M96 30Q104 -4 66 -2Q46 0 42 14" stroke="#4a56a8" stroke-width="5" fill="none" stroke-linecap="round"/><g class="lampg"><circle cx="41" cy="20" r="18" fill="#7af0d0" opacity=".28"/><circle cx="41" cy="20" r="9" fill="url(#lamp)"/></g><g class="fin r"><path d="M130 60Q160 30 156 62Q162 92 130 78Z" fill="#4a56a8"/></g><path d="M20 66C22 34 60 22 96 28C128 34 142 54 136 76C130 104 96 114 66 110C36 106 18 92 20 66Z" fill="url(#b3)"/>${jaws}<circle cx="112" cy="60" r="4" fill="#7af0d0" opacity=".8"/><circle cx="122" cy="72" r="3" fill="#7af0d0" opacity=".8"/><circle cx="108" cy="78" r="3" fill="#7af0d0" opacity=".8"/>`,
    eyes: [[66, 44, 12]], brow: 29, sweat: [92, 30] },
  // Grumblemoon: somebody landed on him and left a flag
  { body: `<defs>${G('b4', '#fffbe8', '#cdbfe0', '#5a4a8c')}</defs><path d="M106 26L122 -4" stroke="#e9ecf7" stroke-width="4" stroke-linecap="round"/><path d="M121 -3Q134 -6 146 4Q134 6 128 14Q121 8 114.500 9Z" fill="#ff7a6a"/><circle cx="80" cy="64" r="52" fill="url(#b4)"/>${[[44, 78, 8], [112, 96, 7], [120, 60, 9], [58, 22, 8], [84, 20, 4], [38, 52, 5]].map(([x, y, r]) => `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r * .8}" fill="#8f7fb8" opacity=".7"/><path d="M${x - r} ${y + 1}A${r} ${r * .8} 0 0 0 ${x + r} ${y + 1}" stroke="#fffbe8" stroke-width="2" fill="none" opacity=".8"/>`).join('')}`,
    eyes: [[62, 54, 13], [98, 54, 13]], brow: 37, mouth: [80, 86, 38, '#2a1a4e'], sweat: [122, 34], z: [-124, 18] },
  // Rusty Rumbler: an old cargo rocket nobody fuels any more
  { body: `<defs>${G('b5', '#ffe3b8', '#d98a4e', '#7a3a2a')}${G('b5b', '#dfe8f5', '#8fa0bd', '#46557a')}</defs><g class="fin l"><path d="M42 70Q12 78 8 112Q30 100 50 104Z" fill="#b8453c"/></g><g class="fin r"><path d="M118 70Q148 78 152 112Q130 100 110 104Z" fill="#b8453c"/></g><path d="M62 108H98L104 122H56Z" fill="url(#b5b)"/><path d="M80 -6C112 8 126 40 122 74C120 92 112 104 104 110H56C48 104 40 92 38 74C34 40 48 8 80 -6Z" fill="url(#b5)"/><path d="M80 -6C93 0 103 9 110 20H50C57 9 67 0 80 -6Z" fill="#b8453c"/><path d="M46 96Q80 106 114 96" stroke="#7a3a2a" stroke-width="3" fill="none" opacity=".6"/><g fill="#7a3a2a" opacity=".55"><circle cx="50" cy="84" r="2.6"/><circle cx="110" cy="84" r="2.6"/><circle cx="52" cy="30" r="2.6"/><circle cx="108" cy="30" r="2.6"/></g><g transform="rotate(-10 108 70)"><rect x="99" y="66" width="18" height="13" rx="2" fill="#dfe8f5" stroke="#8fa0bd" stroke-width="2"/></g><path d="M58 8L48 -4M48 -4a4 4 0 1 0 .1 0" stroke="#8fa0bd" stroke-width="3" fill="#ffd257"/>`,
    eyes: [[64, 50, 12], [96, 50, 12]], brow: 34, mouth: [80, 80, 34, '#4a1a18'], sweat: [116, 34] },
];
// The gate: a ring of stones with a way through in it, dark until the last boss of a world is beaten
const gate = open => { const st = range(11).map(i => { const a = Math.PI * (1.18 - i * .136), x = 80 + 58 * Math.cos(a), y = 78 - 58 * Math.sin(a); return `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${(90 - a * 180 / Math.PI).toFixed(0)})" style="transform-box:view-box"><path d="M-11 -11Q0 -15 11 -11Q14 0 10 11Q0 13 -10 11Q-14 0 -11 -11Z" fill="${i % 2 ? '#8fa3c4' : '#7388ad'}"/><path d="M-8 -9Q0 -12 8 -9" stroke="#dbe6fa" stroke-width="2.500" stroke-linecap="round" fill="none"/><circle r="3.200" cy="2" fill="${open ? '#7af0d0' : '#4a5a7c'}"/></g>`; }).join('');
  const arms = range(4).map(i => `<path d="M80 60C100 60 108 80 98 96C90 108 66 114 46 102" transform="rotate(${i * 90} 80 78)" stroke="${i % 2 ? '#7af0d0' : '#c78bff'}" stroke-width="7" stroke-linecap="round" fill="none" opacity=".85"/>`).join('');
  return own(s('0 0 160 140', `<defs>${G('gt', '#fff2ff', '#7a4df0', '#1a0b4e')}<clipPath id="gc"><circle cx="80" cy="78" r="48"/></clipPath></defs><circle cx="80" cy="78" r="50" fill="${open ? 'url(#gt)' : '#0a1f3c'}"/>${open ? `<g clip-path="url(#gc)"><g class="whirl">${arms}</g></g><circle cx="80" cy="78" r="13" fill="#fff" class="glow"/>` : ''}${st}<path d="M10 116Q22 100 40 104Q54 110 52 128Q30 136 12 130Q4 124 10 116ZM150 116Q138 100 120 104Q106 110 108 128Q130 136 148 130Q156 124 150 116Z" fill="#5d7197"/><path d="M16 114Q24 106 36 108M144 114Q136 106 124 108" stroke="#a9bbdc" stroke-width="3" stroke-linecap="round" fill="none"/>`, 'gateart')); };
// every copy on a page gets its own gradient names, or a hidden copy could take the colours of a visible one
let copies = 0;
const own = html => { const n = ++copies; return html.replace(/(id="|url\(#)(\w+)/g, `$1$2_${n}`); };
const boss = n => { const f = BOSS[n]; return own(s('-2 -8 164 132', f.body + MOODS.map(m => `<g class="mood m-${m}">${face(f, m)}</g>`).join('') + (f.over || ''), 'bossart')); };
// a small picture of a level's board for its card
const COL = { '#': '', '.': '#ffffff8c', s: '#efd395', S: '#b98246', L: '#8fe3c8', r: '#c9b8ae', R: '#9a867e', x: '#c9b8ae', n: '#7bc95e', N: '#7bc95e' };
const COL2 = { '.': '#ffffff8c', o: '#0d0524', P: '#ff9a4c', s: '#b7b3de', S: '#6d64a8', r: '#a08a84', R: '#c97a4a', x: '#a08a84', n: '#bdeaff', N: '#bdeaff' };
const preview = lv => { const COLS = lv.area > 3 ? COL2 : COL, W = lv.map[0].length, H = lv.map.length; return s(`0 0 ${W * 10} ${H * 10}`, lv.map.map((r, y) => [...r].map((c, x) => COLS[c] ? `<rect class="pv" style="animation-delay:${((x + y) * .035).toFixed(2)}s" x="${x * 10 + .7}" y="${y * 10 + .7}" width="8.6" height="8.6" rx="${'oP'.includes(c) ? 4.3 : 2.4}" fill="${COLS[c]}"${'oP'.includes(c) ? ` stroke="${c === 'o' ? '#ffc78a' : '#ffe9b8'}" stroke-width=".9"` : ''}/>` : '').join('')).join(''), 'preview'); };
const waves = `<svg class="cw" viewBox="0 0 800 40" preserveAspectRatio="none" aria-hidden="true"><path d="M0 16Q50 0 100 16T200 16T300 16T400 16T500 16T600 16T700 16T800 16V40H0Z"/></svg>`;
// what stands behind and in front of the picture on a card
const scene = (place, inside) => place > 3 ? `<svg class="sky" viewBox="0 0 400 170" preserveAspectRatio="xMidYMid slice">${range(26).map(i => `<circle class="${i % 3 ? '' : 'tw'}" style="animation-delay:${-(i * 37 % 40) / 10}s" cx="${(i * 157.3 + 31) % 400}" cy="${(i * 63.9 + 17) % 140}" r="${[1.2, 1.7, 2.3][i % 3]}" fill="#fff"/>`).join('')}</svg>${inside}<svg class="ground" viewBox="0 0 400 40" preserveAspectRatio="none"><path d="M0 16Q90 0 190 14T400 10V40H0Z" fill="${place > 4 ? '#a8606a' : '#7a6fb8'}"/><path d="M0 28Q120 14 230 26T400 24V40H0Z" fill="${place > 4 ? '#5a3350' : '#4b3a8e'}"/></svg>`
  : range(6).map(i => `<i class="bub" style="left:${8 + i * 16}%;--s:${6 + i * 5 % 8}px;--t:${3 + i % 3}s;--d:${-i * 1.3}s"></i>`).join('') + inside + waves + waves;
root.Ocean = { gate, scene, art: ART, own, life: lifeAll, DEPTH, NODES, TRAIL_H, trail, boss, preview, waves, names: Object.keys(ART) };
})(typeof module !== 'undefined' && module.exports ? module.exports : globalThis);
