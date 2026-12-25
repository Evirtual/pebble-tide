// Every picture in the game, drawn as SVG in code for this game. No image files.
// Pieces become data: images, so the phone draws each one once and only moves it afterwards.
(function (root) {
const GR = { pk: ['#ffd9d6', '#ff7f8e', '#c23a5c'], ye: ['#fff3b0', '#ffc53d', '#d97a12'], gr: ['#d6ffe6', '#4fd6a0', '#128063'], pu: ['#eddcff', '#a877ee', '#5b2fa8'],
  bl: ['#c9f1ff', '#3fa9f5', '#1557b0'], cr: ['#ffffff', '#f7e6cb', '#c9a274'], bk: ['#8a86b8', '#2b2748', '#0b0918'], ro: ['#ffffff', '#e2d3c6', '#94808a'], rk: ['#8d8798', '#5d5669', '#39334a'], sl: ['#dcecf5', '#7f9fb5', '#3d5a72'], sh: ['#ffd7a0', '#f0893f', '#a8431c'],
  pv: ['#f0d6ff', '#b062f2', '#6420b8'], rd: ['#ffc9b0', '#f4604a', '#9c1f2e'], as: ['#c9b6ac', '#86706c', '#3f3238'] };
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
// The pieces of space, in the same six colours: simple solid shapes as large as the pieces of the sea, each with an outline of its own
const SPACE = [
  { one: 'comet', many: 'comets', col: '#ff8b98', art: `<path d="M14 44Q34 18 60 11Q59 19 62 24Q74 14 90 10Q86 27 76 38Q82 41 89 40Q82 66 56 86Z" fill="#ff9da6" stroke="#ff9da6" stroke-width="3" stroke-linejoin="round"/><path d="M40 40Q54 28 70 27Q70 44 58 58Z" fill="#fff" opacity=".5"/><circle cx="39" cy="61" r="29" ${f('pk')}/><g fill="#a82c50" opacity=".4"><circle cx="48" cy="70" r="7"/><circle cx="29" cy="74" r="4.5"/></g>${shine(29, 49)}` },
  { one: 'moon', many: 'moons', col: '#ffcf55', art: `<path d="M64 10C36 6 12 26 12 52C12 77 34 92 57 90C74 88 86 78 90 64C74 72 54 62 51 44C49 30 54 18 64 10Z" ${f('ye')} stroke="url(#ye)" stroke-width="4" stroke-linejoin="round"/><g fill="#b9620c" opacity=".42"><circle cx="30" cy="50" r="6"/><circle cx="43" cy="73" r="7"/><circle cx="65" cy="79" r="4"/></g>${shine(33, 28)}` },
  { one: 'gem', many: 'gems', col: '#6be3b4', art: `<path d="M29 17H71L88 41L50 87L12 41Z" ${f('gr')} stroke="url(#gr)" stroke-width="9" stroke-linejoin="round"/><path d="M34 41H66L50 84Z" fill="#fff" opacity=".28"/><path d="M12 41H88M34 41L50 85L66 41" fill="none" stroke="#0b5c46" stroke-opacity=".38" stroke-width="4.5" stroke-linejoin="round" stroke-linecap="round"/>${shine(31, 28, 7, 4)}` },
  { one: 'planet', many: 'planets', col: '#c79bff', art: `<g transform="rotate(-22 50 50) translate(2.5 2.5) scale(.95)"><path d="M8 52A42 16 0 0 1 92 52" stroke="#a45cf0" stroke-width="10" fill="none"/><circle cx="50" cy="50" r="33" ${f('pv')}/><path d="M8 52A42 16 0 0 0 92 52" stroke="#4b1f9c" stroke-width="14" fill="none" stroke-linecap="round"/><path d="M8 52A42 16 0 0 0 92 52" stroke="#e3bcff" stroke-width="9" fill="none" stroke-linecap="round"/></g>${shine(38, 32)}` },
  { one: 'rocket', many: 'rockets', col: '#5cb9ff', art: `<path d="M37 72Q36 86 50 93Q64 86 63 72Z" fill="#ff9a3c"/><path d="M43 72Q43 80 50 85Q57 80 57 72Z" fill="#fff0a8"/><path d="M33 44C19 50 12 63 14 78Q24 71 36 71ZM67 44C81 50 88 63 86 78Q76 71 64 71Z" fill="#1f6fd6" stroke="#1f6fd6" stroke-width="4" stroke-linejoin="round"/><path d="M50 9C69 19 77 45 68 74H32C23 45 31 19 50 9Z" ${f('bl')} stroke="url(#bl)" stroke-width="4" stroke-linejoin="round"/><circle cx="50" cy="45" r="12" fill="#10264a" stroke="#fff" stroke-width="6"/>${shine(39, 26, 6, 4)}` },
  { one: 'twin world', many: 'twin worlds', col: '#f5e2c3', art: `<path d="M35 11C52 11 61 24 60 36C77 36 89 48 89 64C89 80 77 90 63 90C48 90 38 80 37 66C22 66 10 54 10 38C10 22 21 11 35 11Z" ${f('cr')}/><g fill="#b98452" opacity=".5"><circle cx="27" cy="46" r="5.5"/><circle cx="44" cy="30" r="4"/><circle cx="70" cy="72" r="7"/><circle cx="54" cy="74" r="4"/></g>${shine(26, 25)}` },
];
const waves = `<g fill="none" stroke-linecap="round"><path d="M-1 38Q12 26 26 38T54 38T82 38T101 36M-1 62Q12 50 26 62T54 62T82 62T101 60" stroke="#0b5f86" stroke-width="11"/><path d="M-1 38Q12 26 26 38T54 38T82 38T101 36M-1 62Q12 50 26 62T54 62T82 62T101 60" stroke="#e9fdff" stroke-width="6.5"/></g>`;
const SP = {
  h: a => a + waves,
  v: a => a + `<g transform="rotate(90 50 50)">${waves}</g>`,
  k: a => `<path d="M10 40Q18 14 50 12T92 38Q104 66 82 82Q50 98 20 84Q-2 70 10 40Z" ${f('sl')} stroke="#eef8ff" stroke-width="4"/><path d="M9 66Q30 84 54 84T92 62" fill="none" stroke="#eef8ff" stroke-opacity=".75" stroke-width="4" stroke-linecap="round"/><g transform="translate(17 12) scale(.66)">${a}</g>`,
  o: a => `<g transform="translate(17 17) scale(.66)">${a}</g><circle cx="50" cy="50" r="46" fill="#bff3ff" fill-opacity=".2" stroke="#eaffff" stroke-width="4"/><path d="M18 40Q24 20 42 15" stroke="#fff" stroke-width="6" stroke-linecap="round" fill="none"/><circle cx="76" cy="74" r="5" fill="#fff" opacity=".8"/>`,
};
// the specials of space show what they do: beams point along the line they clear, a nova bursts, a saucer hops, a wishing star shines on one kind
const beams = `<g fill="none" stroke-linecap="round" stroke-linejoin="round">${[['#5a1fb0', 12], ['#fff3c4', 6.5]].map(([c, w]) => `<path d="M14 21H86M14 79H86M10 38L0 50L10 62M90 38L100 50L90 62" stroke="${c}" stroke-width="${w}"/>`).join('')}</g>`;
const RAYS = `<g fill="#ffe9a8" stroke="#ffb84d" stroke-width="2" stroke-linejoin="round">${[0, 45, 90, 135, 180, 225, 270, 315].map(a => `<path d="M50 -1L56 13H44Z" transform="rotate(${a} 50 50)"/>`).join('')}</g>`;
const SPACE_SP = {
  h: a => a + beams,
  v: a => a + `<g transform="rotate(90 50 50)">${beams}</g>`,
  o: a => RAYS + `<circle cx="50" cy="50" r="37" fill="#fff0c0" fill-opacity=".22" stroke="#fff3c4" stroke-width="5"/><g transform="translate(19 19) scale(.62)">${a}</g>`,
  k: a => `<path d="M16 62C10 -10 90 -10 84 62Z" fill="#d9f6ff" fill-opacity=".3" stroke="#eefcff" stroke-width="4"/><g transform="translate(22 9) scale(.56)">${a}</g><path d="M2 70C2 58 26 60 50 60S98 58 98 70C98 84 74 92 50 92S2 84 2 70Z" ${f('sl')} stroke="#eef8ff" stroke-width="3.5"/><g fill="#ffe08a"><circle cx="22" cy="75" r="4.5"/><circle cx="50" cy="79" r="4.5"/><circle cx="78" cy="75" r="4.5"/></g>`,
};
const WISH = `<path d="M50 5Q59 41 95 50Q59 59 50 95Q41 59 5 50Q41 41 50 5Z" ${f('bk')} stroke="url(#ir)" stroke-width="8" stroke-linejoin="round"/><circle cx="50" cy="50" r="7" fill="#fff" opacity=".9"/>`;
const PRIMED = RAYS + `<circle cx="50" cy="50" r="37" fill="#ffe08a" fill-opacity=".5" stroke="#fff" stroke-width="6"/><circle cx="50" cy="50" r="20" fill="#fffbe6" fill-opacity=".85"/>`;   // a nova between its two bursts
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
// what lies on the board in space: moon dust, asteroids, frost, black holes
const pits = (l, c, r) => l.map(([x, y, q]) => `<ellipse cx="${x}" cy="${y}" rx="${q}" ry="${(q * .8).toFixed(1)}" fill="${c}"/><path d="M${x - q} ${y + 1}A${q} ${(q * .8).toFixed(1)} 0 0 0 ${x + q} ${y + 1}" stroke="${r}" stroke-width="2.500" fill="none" stroke-linecap="round"/>`).join('');
const PIT = [[20, 22, 8], [76, 18, 11], [86, 62, 7], [16, 74, 11], [60, 84, 8], [48, 12, 4], [10, 48, 4]];
const DUST = [`<rect width="100" height="100" rx="14" fill="#c6c2cb"/>${pits(PIT, '#aaa5b1', '#dcd9e0')}`, `<rect width="100" height="100" rx="14" fill="#77717f"/>${pits(PIT, '#5a5463', '#9a94a3')}<path d="M4 34L24 42L40 34L58 42L96 34" stroke="#5a5463" stroke-width="4" fill="none" stroke-linejoin="round"/>`];   // grey, so every colour stands out on it
const LUMP = 'M28 8C44 0 66 4 78 14C94 24 100 44 94 62C90 82 72 96 50 95C28 96 10 84 5 64C0 42 10 18 28 8Z';
const small = a => `<g transform="translate(9 9) scale(.82)">${a}</g>`;   // as much air around it as around a piece
const ASTEROID = [`<path d="${LUMP}" ${f('as')}/>${pits([[34, 34, 12], [66, 58, 15], [32, 70, 8], [66, 24, 6]], '#4c3c40', '#dccbc0')}`,
  `<path d="${LUMP}" ${f('as')} stroke="#ffb066" stroke-width="7"/>${pits([[30, 32, 9], [70, 66, 11], [28, 72, 7]], '#4c3c40', '#dccbc0')}<path d="M58 8L48 30L62 44L46 60L54 92M62 44L92 38M46 60L10 54" stroke="#ff8a3c" stroke-width="5" fill="none" stroke-linejoin="round" stroke-linecap="round"/>`].map(small);
// clear in the middle, so the piece it holds can be seen
const FROST = `<rect x="3" y="3" width="94" height="94" rx="16" fill="#bdeaff" fill-opacity=".14" stroke="#7cc4ec" stroke-width="7"/><path d="M4 25V16Q4 4 16 4H27Q21 13 14 14T4 25ZM96 75V84Q96 96 84 96H73Q79 87 86 86T96 75ZM73 4H84Q96 4 96 16V25Q90 15 86 14T73 4ZM27 96H16Q4 96 4 84V75Q10 85 14 86T27 96Z" fill="#e6f8ff" fill-opacity=".95"/><rect x="3" y="3" width="94" height="94" rx="16" fill="none" stroke="#f2fbff" stroke-width="4"/>`;
// its arms trail behind as it turns clockwise, the way it turns the pieces
const arm = (a, c, w) => `<path d="M50 32C68 32 74 50 66 64C58 78 34 84 16 70" transform="rotate(${a} 50 50)" stroke="${c}" stroke-width="${w}" stroke-linecap="round" fill="none"/>`;
const HOLE = `<circle cx="50" cy="50" r="48" fill="#1a0b3c"/><circle cx="50" cy="50" r="40" fill="#3a1a78"/>${[0, 120, 240].map(a => arm(a, '#8a4df0', 11)).join('')}${[0, 120, 240].map(a => arm(a, '#ffc78a', 4.5)).join('')}<circle cx="50" cy="50" r="19" fill="#05020f" stroke="#ffe2b8" stroke-width="4"/>`;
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
// Out in space Nook wears a helmet
const HELMET = `<ellipse cx="70" cy="67" rx="41" ry="33" fill="#c9f3ff" fill-opacity=".22" stroke="#eefcff" stroke-width="4"/><path d="M40 58Q44 44 58 40" stroke="#fff" stroke-width="5" stroke-linecap="round" fill="none"/><path d="M46 95H94" stroke="#dfe6f5" stroke-width="8" stroke-linecap="round"/>`;

// the pictures follow the world the player is in: 0 the sea, 1 space
let W = 0;
const KINDS = [KIND, SPACE];
const cache = {};
const once = (key, make) => cache[W + key] ||= uri(make());
const pieceUri = p => p.b || p.k === -2 ? once('bottle', () => BOTTLE) : p.s === 'p' ? once('pearl', () => W ? WISH : PEARL) : p.k === -3 || p.s === 'O' || p.s === 'Q' ? once('armed', () => W ? PRIMED : ARMED)
  : once('p' + p.k + (p.s || ''), () => ((W ? SPACE_SP : SP)[p.s] || (a => a))(KINDS[W][p.k].art));
// A piece on the board with its shadow drawn into the picture: a CSS drop-shadow on each of some sixty moving pieces
// made the phone's graphics chip redraw sixty blurs every frame of a move. The picture is 8% wider on each side so the
// shadow has room; the page draws it that much larger, so the piece itself stays the same size.
const SH = '<filter id="ds" x="-10%" y="-10%" width="120%" height="125%"><feDropShadow dx="0" dy="4.4" stdDeviation="1.6" flood-color="#000" flood-opacity=".47"/></filter>';
const shadowed = u => cache['ds' + u] ||= 'data:image/svg+xml,' + encodeURIComponent(decodeURIComponent(u.slice(19)).replace(/viewBox="0 0 100 100" width="160" height="160"><defs>([\s\S]*?)<\/defs>([\s\S]*)<\/svg>$/, (_, d, b) => `viewBox="-8 -8 116 116" width="186" height="186"><defs>${d}${SH}</defs><g filter="url(#ds)">${b}</g></svg>`));
root.Art = { KIND, onBoard: p => shadowed(pieceUri(p)), KINDS, world(n) { W = n; return KINDS[n]; }, nook: () => W ? NOOK.replace('</svg>', HELMET + '</svg>') : NOOK, hole: () => once('hole', () => HOLE), piece: pieceUri, rock: n => once('rock' + n, () => (W ? ASTEROID : ROCK)[n - 1]), sand: n => once('sand' + n, () => (W ? DUST : SANDS)[n - 1]), kelp: () => once('kelp', () => W ? FROST : KELP), stone: () => once('stone', () => (W ? SPACE_SP : SP).k('')), star: on => once('star' + !!on, () => STAR(on)), score: () => once('score', () => SCORE), svg, raw: { PEARL, SP, KIND, waves } };
})(typeof module !== 'undefined' && module.exports ? module.exports : globalThis);
