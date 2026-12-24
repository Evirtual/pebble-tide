// Every picture in the game, drawn as SVG in code for this game. No image files.
// Pieces become data: images, so the phone draws each one once and only moves it afterwards.
(function (root) {
const GR = { pk: ['#ffd9d6', '#ff7f8e', '#c23a5c'], ye: ['#fff3b0', '#ffc53d', '#d97a12'], gr: ['#d6ffe6', '#4fd6a0', '#128063'], pu: ['#eddcff', '#a877ee', '#5b2fa8'],
  bl: ['#c9f1ff', '#3fa9f5', '#1557b0'], cr: ['#ffffff', '#f7e6cb', '#c9a274'], bk: ['#8a86b8', '#2b2748', '#0b0918'], ro: ['#ffffff', '#e2d3c6', '#94808a'], rk: ['#8d8798', '#5d5669', '#39334a'], sl: ['#dcecf5', '#7f9fb5', '#3d5a72'], sh: ['#ffd7a0', '#f0893f', '#a8431c'] };
const grad = k => { const [a, b, c] = GR[k]; return `<radialGradient id="${k}" cx=".36" cy=".28" r=".85"><stop offset="0" stop-color="${a}"/><stop offset=".5" stop-color="${b}"/><stop offset="1" stop-color="${c}"/></radialGradient>`; };
const IR = '<linearGradient id="ir" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ff9ad5"/><stop offset=".35" stop-color="#ffe08a"/><stop offset=".65" stop-color="#7af0d0"/><stop offset="1" stop-color="#8aa8ff"/></linearGradient>';
const svg = body => { const used = Object.keys(GR).filter(k => body.includes(`url(#${k})`)); return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="160" height="160"><defs>${used.map(grad).join('')}${body.includes('url(#ir)') ? IR : ''}</defs>${body}</svg>`; };
const uri = body => 'data:image/svg+xml,' + encodeURIComponent(svg(body));
const f = k => `fill="url(#${k})"`;
const shine = (x, y, r = 8, q = 5) => `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${q}" fill="#fff" opacity=".75" transform="rotate(-30 ${x} ${y})"/>`;
const star = (n, R, r) => { let p = ''; for (let i = 0; i < n * 2; i++) { const a = Math.PI * i / n - Math.PI / 2, q = i % 2 ? r : R; p += (i ? 'L' : 'M') + (50 + q * Math.cos(a)).toFixed(1) + ' ' + (50 + q * Math.sin(a)).toFixed(1); } return p + 'Z'; };
const turn = [0, 72, 144, 216, 288];
const KIND = [
  { one: 'shell', many: 'shells', col: '#ff8b98', art: `<path d="M50 90C40 90 38 84 36 80C14 68 6 48 12 34C16 26 24 27 27 24C30 14 40 14 43 14C47 9 53 9 57 14C60 14 70 14 73 24C76 27 84 26 88 34C94 48 86 68 64 80C62 84 60 90 50 90Z" ${f('pk')}/><path d="M50 82V16M46 82L31 26M54 82L69 26M42 80L15 40M58 80L85 40" stroke="#a82c50" stroke-opacity=".45" stroke-width="3.5" stroke-linecap="round" fill="none"/>${shine(30, 36)}` },
  { one: 'sea star', many: 'sea stars', col: '#ffcf55', art: `<path d="${star(5, 38, 19)}" ${f('ye')} stroke="url(#ye)" stroke-width="15" stroke-linejoin="round"/>${turn.map(a => `<g transform="rotate(${a} 50 50)" fill="#b9620c" opacity=".5"><circle cx="50" cy="20" r="2.6"/><circle cx="50" cy="29" r="3"/><circle cx="50" cy="38" r="3.2"/></g>`).join('')}${shine(40, 30, 5, 3)}` },
  { one: 'sea glass', many: 'sea glass', col: '#6be3b4', art: `<path d="M52 8C66 22 88 44 84 66C81 84 66 92 50 92C32 92 17 82 16 64C15 44 38 24 52 8Z" ${f('gr')}/><path d="M52 24C62 36 74 50 72 64C70 76 60 80 50 80" fill="none" stroke="#fff" stroke-opacity=".45" stroke-width="5" stroke-linecap="round"/>${shine(36, 50, 6, 12)}` },
  { one: 'snail', many: 'snails', col: '#b98bf5', art: `<circle cx="50" cy="52" r="40" ${f('pu')}/><path d="M50 54C54 50 60 56 54 62C46 68 34 60 38 48C43 34 64 34 70 50C74 66 60 80 44 78C26 76 16 60 20 44" fill="none" stroke="#45208a" stroke-opacity=".6" stroke-width="6" stroke-linecap="round"/>${shine(36, 24)}` },
  { one: 'fish', many: 'fish', col: '#5cb9ff', art: `<path d="M66 50C76 40 86 28 94 26C90 40 90 60 94 74C86 72 76 60 66 50Z" ${f('bl')}/><path d="M6 50C14 24 40 16 58 28C68 34 74 44 78 50C74 56 68 66 58 72C40 84 14 76 6 50Z" ${f('bl')}/><path d="M42 24C46 12 58 10 64 14C60 20 60 26 60 32Z" fill="#1d6fc9"/><path d="M42 32C50 42 50 58 42 68" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="4" stroke-linecap="round"/><circle cx="26" cy="44" r="7" fill="#fff"/><circle cx="25" cy="45" r="3.8" fill="#10264a"/>` },
  { one: 'sand dollar', many: 'sand dollars', col: '#f5e2c3', art: `<path d="${star(8, 42, 39)}" ${f('cr')} stroke="url(#cr)" stroke-width="8" stroke-linejoin="round"/>${turn.map(a => `<path d="M50 46C43 36 44 24 50 18C56 24 57 36 50 46Z" fill="#b98452" opacity=".6" transform="rotate(${a} 50 50)"/>`).join('')}<circle cx="50" cy="50" r="4" fill="#b98452"/>` },
];
const waves = `<g fill="none" stroke-linecap="round"><path d="M-1 38Q12 26 26 38T54 38T82 38T101 36M-1 62Q12 50 26 62T54 62T82 62T101 60" stroke="#0b5f86" stroke-width="11"/><path d="M-1 38Q12 26 26 38T54 38T82 38T101 36M-1 62Q12 50 26 62T54 62T82 62T101 60" stroke="#e9fdff" stroke-width="6.5"/></g>`;
const SP = {
  h: a => a + waves,
  v: a => a + `<g transform="rotate(90 50 50)">${waves}</g>`,
  k: a => `<path d="M10 40Q18 14 50 12T92 38Q104 66 82 82Q50 98 20 84Q-2 70 10 40Z" ${f('sl')} stroke="#eef8ff" stroke-width="4"/><path d="M9 66Q30 84 54 84T92 62" fill="none" stroke="#eef8ff" stroke-opacity=".75" stroke-width="4" stroke-linecap="round"/><g transform="translate(17 12) scale(.66)">${a}</g>`,
  o: a => `<g transform="translate(17 17) scale(.66)">${a}</g><circle cx="50" cy="50" r="46" fill="#bff3ff" fill-opacity=".2" stroke="#eaffff" stroke-width="4"/><path d="M18 40Q24 20 42 15" stroke="#fff" stroke-width="6" stroke-linecap="round" fill="none"/><circle cx="76" cy="74" r="5" fill="#fff" opacity=".8"/>`,
};
const PEARL = `<circle cx="50" cy="50" r="42" ${f('bk')}/><circle cx="50" cy="50" r="36" fill="none" stroke="url(#ir)" stroke-width="9" opacity=".9"/>${shine(37, 32, 9, 5)}`;
const ARMED = `<circle cx="50" cy="50" r="46" fill="#bff3ff" fill-opacity=".35" stroke="#fff" stroke-width="6"/><circle cx="50" cy="50" r="24" fill="#eaffff" fill-opacity=".6"/>`;
const BOTTLE = `<path d="M40 30V12H60V30C76 40 78 56 78 66V84Q78 92 70 92H30Q22 92 22 84V66C22 56 24 40 40 30Z" fill="#8fe3c8" fill-opacity=".75" stroke="#e4fff5" stroke-width="4"/><rect x="41" y="4" width="18" height="14" rx="3" fill="#b47a45"/><path d="M34 52H66V82H34Z" fill="#fff0cd"/><path d="M40 60H60M40 67H60M40 74H52" stroke="#9c7440" stroke-width="3"/><path d="M31 56Q32 46 40 40" stroke="#fff" stroke-width="4" stroke-linecap="round" fill="none"/>`;
const cone = (x, y, r) => `<path d="M${x - r} ${y + r * .7}L${x - r * .45} ${y - r * .75}Q${x} ${y - r} ${x + r * .45} ${y - r * .75}L${x + r} ${y + r * .7}Q${x} ${y + r * 1.2} ${x - r} ${y + r * .7}Z" ${f('ro')} stroke="#4a434c" stroke-width="2"/><ellipse cx="${x}" cy="${y - r * .68}" rx="${r * .36}" ry="${r * .2}" fill="#2a2330"/><path d="M${x - r * .5} ${y + r * .7}L${x - r * .2} ${y - r * .4}M${x + r * .5} ${y + r * .7}L${x + r * .2} ${y - r * .4}" stroke="#4a434c" stroke-width="2" opacity=".5"/>`;
const BASE = `<path d="M22 8Q50 0 78 8Q96 16 96 46Q98 80 82 92Q50 100 18 92Q2 80 4 46Q4 16 22 8Z" ${f('rk')}/>`;
const ROCK = [BASE + cone(36, 40, 25) + cone(66, 66, 23), BASE + cone(28, 36, 24) + cone(70, 32, 25) + cone(26, 74, 21) + cone(74, 75, 22) + cone(50, 58, 23)];
const KELP = `<g fill="none" stroke-linecap="round"><path d="M12 -2Q34 24 18 50T26 102M88 -2Q66 24 82 50T74 102" stroke="#0e4a2c" stroke-width="13"/><path d="M12 -2Q34 24 18 50T26 102M88 -2Q66 24 82 50T74 102" stroke="#4fae52" stroke-width="8"/><path d="M-2 34Q24 22 50 36T102 30M-2 70Q26 82 50 68T102 74" stroke="#0e4a2c" stroke-width="10"/><path d="M-2 34Q24 22 50 36T102 30M-2 70Q26 82 50 68T102 74" stroke="#7bc95e" stroke-width="6"/></g>`;
const dots = (c, o) => [[20, 24], [44, 14], [72, 26], [86, 52], [58, 48], [30, 56], [14, 80], [48, 80], [76, 78]].map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="${2 + i % 3}" fill="${c}" opacity="${o}"/>`).join('');
const SANDS = [`<rect width="100" height="100" rx="14" fill="#efd395"/><path d="M8 34Q30 22 50 34T92 32M8 68Q30 56 50 68T92 66" stroke="#fff3cf" stroke-width="5" stroke-linecap="round" fill="none" opacity=".7"/>${dots('#b88b48', .6)}`,
  `<rect width="100" height="100" rx="14" fill="#a8743c"/><path d="M8 30Q30 18 50 30T92 28M8 54Q30 42 50 54T92 52M8 78Q30 66 50 78T92 76" stroke="#d9a562" stroke-width="6" stroke-linecap="round" fill="none"/>${dots('#5f3c1a', .7)}`];
const STAR = on => `<path d="${star(5, 40, 20)}" fill="${on ? '#ffd257' : '#ffffff'}" fill-opacity="${on ? 1 : .14}" stroke="${on ? '#fff0b0' : '#ffffff'}" stroke-opacity="${on ? 1 : .45}" stroke-width="9" stroke-linejoin="round"/>`;
const SCORE = `<circle cx="50" cy="50" r="40" fill="none" stroke="#ffe08a" stroke-width="9"/><path d="M18 54Q34 38 50 54T82 54" stroke="#e9fdff" stroke-width="9" stroke-linecap="round" fill="none"/>`;
// Nook the hermit crab: lives under the board and has opinions
const NOOK = `<svg viewBox="0 0 140 100" aria-hidden="true"><defs>${grad('sh')}${grad('pu')}</defs>
<ellipse cx="70" cy="95" rx="54" ry="5" fill="#000" opacity=".25"/>
<g class="legs" stroke="#c9552a" stroke-width="7" stroke-linecap="round" fill="none"><path d="M46 78Q34 78 28 92"/><path d="M56 82Q50 84 46 94"/><path d="M94 78Q106 78 112 92"/><path d="M84 82Q90 84 94 94"/></g>
<g class="shell"><path d="M70 4C100 6 116 32 112 58C110 74 92 80 70 80C48 80 30 74 28 58C24 32 40 6 70 4Z" ${f('pu')}/><path d="M70 6C64 26 64 50 70 66M46 14C40 32 42 52 50 66M94 14C100 32 98 52 90 66" stroke="#45208a" stroke-opacity=".45" stroke-width="5" fill="none" stroke-linecap="round"/><ellipse cx="50" cy="24" rx="9" ry="5" fill="#fff" opacity=".7" transform="rotate(-35 50 24)"/></g>
<g class="claw l"><path d="M34 74Q18 70 14 58" stroke="#d9632f" stroke-width="8" stroke-linecap="round" fill="none"/><path d="M14 62C2 58 0 42 8 36C10 42 12 44 15 46C16 40 20 36 25 36C28 46 24 58 14 62Z" ${f('sh')}/></g>
<g class="claw r"><path d="M106 74Q122 70 126 58" stroke="#d9632f" stroke-width="8" stroke-linecap="round" fill="none"/><path d="M126 62C138 58 140 42 132 36C130 42 128 44 125 46C124 40 120 36 115 36C112 46 116 58 126 62Z" ${f('sh')}/></g>
<path d="M42 72C42 58 98 58 98 72C98 88 84 92 70 92C56 92 42 88 42 72Z" ${f('sh')}/>
<path d="M60 64V52M80 64V52" stroke="#d9632f" stroke-width="5" stroke-linecap="round"/>
<g class="eyes"><circle cx="60" cy="50" r="8.5" fill="#fff"/><circle cx="80" cy="50" r="8.5" fill="#fff"/><circle cx="60.5" cy="50" r="4.4" fill="#221733"/><circle cx="79.5" cy="50" r="4.4" fill="#221733"/></g>
<path class="mouth" d="M63 78Q70 84 77 78" stroke="#7a2a10" stroke-width="3.5" stroke-linecap="round" fill="none"/></svg>`;
const cache = {};
const once = (key, make) => cache[key] ||= uri(make());
const pieceUri = p => p.b || p.k === -2 ? once('bottle', () => BOTTLE) : p.s === 'p' ? once('pearl', () => PEARL) : p.k === -3 || p.s === 'O' || p.s === 'Q' ? once('armed', () => ARMED)
  : once('p' + p.k + (p.s || ''), () => (SP[p.s] || (a => a))(KIND[p.k].art));
root.Art = { KIND, NOOK, piece: pieceUri, rock: n => once('rock' + n, () => ROCK[n - 1]), sand: n => once('sand' + n, () => SANDS[n - 1]), kelp: () => once('kelp', () => KELP), stone: () => once('stone', () => SP.k('')), star: on => once('star' + !!on, () => STAR(on)), score: () => once('score', () => SCORE), svg, raw: { PEARL, SP, KIND, waves } };
})(typeof module !== 'undefined' && module.exports ? module.exports : globalThis);
