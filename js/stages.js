// The words and signs of the levels that are played beside the board (lv.side): one entry for each scene of scenes-sea.js and scenes-space.js.
//   aim, foe            what the card says: what to do, and what works against it (or nothing)
//   icon(done)          the small picture for the map, the card, the goal and the Menu
//   open(q)             what the scene has to know when it is set up
//   signs, soon(s, q)   the two small signs over the picture, where there are any, and the number in the second one
//   lost(left, s)       what was still to do when the moves ran out
//   told(s, q)          how it stands, in words for those who cannot see it
//   act(ev)             what the scene does for one thing that happened, and the sound for it: [act, sound, number]
//   from(ev, gone)      which of the cleared pieces fly over. All that were cleared if it does not say
//   say(did, s, q)      what Nook says about it. s: how it stands afterwards. none(s, q, K, burst): a line of your own that does nothing here. burst: a special or a power cleared it
//   tip(s, q)           what Nook says while waiting, when that is more than the tip of the level
//   rule                name and text for the Rules
(function (root) {
const N = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen', 'twenty', 'twenty-one', 'twenty-two', 'twenty-three', 'twenty-four'], up = t => t[0].toUpperCase() + t.slice(1), some = (n, one, many = one + 's') => `${N[n] || n} ${n === 1 ? one : many}`;
// Stone Steps and Moon Buggy: first what the three dots mean, as they lie now. Once something is built, and the next two want the same line, that four of a kind build both
const dots = (s, parts) => { const across = s.seq[s.at] === 'h'; return s.at && s.seq[s.at + 1] === s.seq[s.at] ? `Match four ${across ? 'side by side' : 'on top of each other'} now and build two ${parts}.` : `Three dots ${across ? 'side by side: match a line across.' : 'on top of each other: match a line down.'}`; };
// Load the Raft and Two Tanks: after the first loads, what a line in the middle does
const middle = (s, does) => s.l + s.r > 0 && s.l + s.r < 9 ? `A line in the middle ${does}.` : '';
const idle = s => `Nothing built. The dots want a line ${s.seq[s.at] === 'h' ? 'across' : 'down'}.`;
root.Stages = {
  pier: {
    aim: 'Light all the lamps', won: 'The whole pier is lit!',
    open: q => ({ n: q.n }),
    lost: n => n === 1 ? 'One lamp stayed dark' : `${up(some(n, 'lamp'))} stayed dark`,
    told: (s, q) => `${s.at} of ${q.n} lamps are lit`,
    act: () => ['light', 'lamp'], from: (ev, gone) => gone.filter(g => g.k === ev.k),
    say: (did, s, q) => did.length > 1 ? 'Two lamps at once!' : s.at === q.n - 1 ? 'One more lamp!' : '',
    none: (s, q, K) => `The bright lamp is waiting for ${K[s.seq[s.at]].many}.`,
    fell: 'What falls into line by itself brings points. Your own lines light the lamps.',
    rule: ['Pier Lights', 'Clear three of the piece in the bright lamp with your own line and it lights up. Then the next lamp is waiting.'],
  },
  cage: {
    aim: 'Free the seahorse', won: 'The seahorse is free!',
    lost: n => n === 1 ? 'One bar was still in the way' : `${up(some(n, 'bar'))} were still in the way`,
    told: (s, q) => `${s.at} of ${q.n} bars are broken`,
    act: () => ['snap', 'snap'],
    say: (did, s, q) => did.length > 1 ? `${up(some(did.length, 'bar'))} at once!` : s.at === q.n - 1 ? 'Only one bar is left!' : '',
    none: (s, q, K, burst) => burst ? 'What specials and powers clear breaks no bar. Match four or more.' : 'Three are too weak for a bar. It takes four or more.',
    rule: ['Seahorse Cage', 'Every match of four or more breaks one bar, also when it falls into place. Two specials swapped with each other break two. What a special or a power clears breaks none.'],
  },
  raft: {
    aim: 'Load both sides', foe: 'A side too heavy drops crates', won: 'Loaded and off she sails!',
    open: q => ({ n: q.n }),
    lost: n => n === 1 ? 'One crate was missing' : `${up(some(n, 'crate'))} were missing`,
    told: (s, q) => `${s.l} of ${q.n} crates on the left, ${s.r} of ${q.n} on the right`,
    tip: s => middle(s, 'loads the lighter side'),
    act: ev => ev.ok ? ['load', 'crate'] : ['load', 'slip'],
    say: (did, s, q) => did.some(e => !e.ok) ? `Too heavy on the ${s.l > s.r ? 'left' : 'right'}! Load the ${s.l > s.r ? 'right' : 'left'} side first.` : s.l + s.r === q.n * 2 - 1 ? 'One more crate!' : s.l === q.n ? 'The left is full. Now the right.' : s.r === q.n ? 'The right is full. Now the left.' : '',
    none: (s, q) => s.l >= q.n ? 'The left is full. Clear pieces on the right.' : 'The right is full. Clear pieces on the left.',
    rule: ['Load the Raft', 'Pieces cleared on the left of the board load the left side, those on the right the right side. A line in the middle loads the lighter side. The bright part of the board shows which one that is. Keep both about even: from a side that is too heavy the next crate slides off.'],
  },
  clam: {
    aim: 'Make three pearls', won: 'Three pearls, and a happy clam!',
    open: q => ({ n: q.n }),
    lost: (n, s) => `${up(some(3 - Math.floor((15 - n) / 5), 'pearl'))} ${n > 5 ? 'were' : 'was'} missing`,
    told: (s, q) => `${s.at} of ${q.n} pearls are made. ${s.has.length} of ${q.kinds.length} pieces lie ready for the next one`,
    act: ev => ['lay', ev.pearl ? 'pearls' : 'lay'], from: (ev, gone) => gone.filter(g => g.k === ev.k),
    say: (did, s, q, K) => did.some(e => e.pearl) ? s.at === q.n - 1 ? 'A pearl! One more to go.' : 'A pearl!' : s.has.length === q.kinds.length - 1 ? `Only ${K[q.kinds.find(k => !s.has.includes(k))].many} are missing for a pearl.` : '',
    none: (s, q, K) => (l => `The clam has those already. It wants ${l.length > 1 ? `${l.slice(0, -1).join(', ')} and ${l.at(-1)}` : l[0]}.`)(q.kinds.filter(k => !s.has.includes(k)).map(k => K[k].many)),
    fell: 'What falls into line by itself brings points. Your own lines feed the clam.',
    rule: ['Pearl Clam', 'Clear three of a kind with your own line and one of them lies ready for the clam. With one of each piece it makes a pearl.'],
  },
  turtle: {
    aim: 'Bring the turtle to the flag', foe: 'Snails pull it back', won: 'The turtle is free!',
    open: q => ({ n: q.n }), signs: ['Do not clear', ''], mark: q => q.bad,
    lost: (n, s) => n <= 10 ? 'The flag was very close' : n <= 26 ? 'More than half of the way is done' : 'The flag was still far away',
    told: (s, q) => `The turtle has swum ${Math.round(s.at / q.n * 100)}% of the way to the flag`,
    act: ev => ['go', ev.bad ? 'haul' : 'paddle'],
    say: (did, s, q, K) => did[0].bad ? `The ${K[q.bad].many} pull the net tight! Leave them be.` : s.at >= q.n - 8 && s.at < q.n ? 'The flag is close!' : did[0].by > 5 ? 'That was a strong stroke!' : '',
    fell: 'What falls into line by itself brings points. Your own lines move the turtle.',
    rule: ['Turtle Trail', 'Every piece you clear with your own line lets the turtle swim on. Snails sit on its net: every snail you clear pulls it back.'],
  },
  steps: {
    aim: 'Build the way to the top', won: 'The light is on!',
    lost: n => n === 1 ? 'One step was missing' : `${up(some(n, 'step'))} were missing`,
    tip: s => dots(s, 'steps'),
    told: (s, q) => `${s.at} of ${q.n} steps are built. The next one needs a line ${s.seq[s.at] === 'h' ? 'across' : 'down'}`,
    act: ev => ['step', ev.d === 'h' ? 'plank' : 'stone'],
    say: (did, s, q) => did.length > 1 ? 'Two steps at once!' : s.at === q.n - 1 ? 'One more step!' : '',
    none: idle,
    fell: 'What falls into line by itself brings points. Your own lines build.',
    rule: ['Stone Steps', 'The three dots show the line the next step needs. Side by side: a line across. On top of each other: a line down. Four or more build two steps when both fit.'],
  },
  buggy: {
    aim: 'Build the way to the station', won: 'The buggy is home!',
    lost: n => n === 1 ? 'One part of the way was missing' : `${up(N[n] || n)} parts of the way were missing`,
    tip: s => dots(s, 'parts'),
    told: (s, q) => `${s.at} of ${q.n} parts of the way are built. The next one needs a line ${s.seq[s.at] === 'h' ? 'across' : 'down'}`,
    act: ev => ['step', ev.d === 'h' ? 'track' : 'ramp'],
    say: (did, s, q) => did.length > 1 ? 'Two parts of the way at once!' : s.at === q.n - 1 ? 'One more part!' : '',
    none: idle,
    fell: 'What falls into line by itself brings points. Your own lines build.',
    rule: ['Moon Buggy', 'The three dots show the line the next part of the way needs. Side by side: a line across. On top of each other: a line down. Four or more build two parts when both fit.'],
  },
  scope: {
    aim: 'Make three lenses', won: 'What a view!',
    open: q => ({ n: q.n }),
    lost: (n, s) => `${up(some(3 - Math.floor((15 - n) / 5), 'lens', 'lenses'))} ${n > 5 ? 'were' : 'was'} missing`,
    told: (s, q) => `${s.at} of ${q.n} lenses are in the telescope. ${s.has.length} of ${q.kinds.length} pieces lie ready for the next one`,
    act: ev => ['lay', ev.pearl ? 'lens' : 'lay'], from: (ev, gone) => gone.filter(g => g.k === ev.k),
    say: (did, s, q, K) => did.some(e => e.pearl) ? s.at === q.n - 1 ? 'A new lens! One more to go.' : s.at < q.n ? 'A new lens! The view gets clearer.' : '' : s.has.length === q.kinds.length - 1 ? `Only ${K[q.kinds.find(k => !s.has.includes(k))].many} are missing for a lens.` : '',
    none: (s, q, K) => (l => `Those lie ready already. Still needed: ${l.length > 1 ? `${l.slice(0, -1).join(', ')} and ${l.at(-1)}` : l[0]}.`)(q.kinds.filter(k => !s.has.includes(k)).map(k => K[k].many)),
    fell: 'What falls into line by itself brings points. Your own lines fill the tray.',
    rule: ['Big Telescope', 'Clear three of a kind with your own line and one of them lies ready. One of each piece melts into a lens, and with every lens the view gets clearer.'],
  },
  runway: {
    aim: 'Light up the whole runway', won: 'Safe on the ground!',
    open: q => ({ n: q.n }),
    lost: n => n === 1 ? 'One light stayed dark' : `${up(some(n, 'light'))} stayed dark`,
    told: (s, q) => `${s.at} of ${q.n} lights are on`,
    act: () => ['light', 'lamp'], from: (ev, gone) => gone.filter(g => g.k === ev.k),
    say: (did, s, q) => did.length > 1 ? 'Two lights at once!' : s.at === q.n - 1 ? 'One more light and it can land!' : '',
    none: (s, q, K) => `The lights are waiting for ${s.want.map(w => K[w[1]].many).join(' or ')}.`,
    fell: 'What falls into line by itself brings points. Your own lines switch the lights on.',
    rule: ['Runway Lights', 'Two lights wait at a time, each for its own piece. Clear three of one of them with your own line, whichever you like first. The ship comes lower with every light and lands when all are on.'],
  },
  warm: {
    aim: 'Warm up all five domes', foe: 'Gems bring the frost back', won: 'Warm and cosy!',
    open: q => ({ n: q.n }), signs: ['Do not clear', ''], mark: q => q.bad,
    lost: (n, s) => n <= 10 ? 'It was almost warm' : `${up(some(Math.ceil(n / 9.6 - .001), 'dome'))} stayed cold`,
    told: (s, q) => `${Math.floor(s.at / q.n * 5)} of 5 domes are warm`,
    act: ev => ['go', ev.bad ? 'frost' : 'warm'],
    say: (did, s, q, K) => did[0].bad ? `Brr! The ${K[q.bad].many} bring the frost back. Leave them be.` : s.at >= q.n - 8 && s.at < q.n ? 'Almost warm!' : did[0].by > 5 ? 'That was a lot of warmth!' : '',
    fell: 'What falls into line by itself brings points. Your own lines bring warmth.',
    rule: ['Warm Station', 'Every piece you clear with your own line warms the station, dome by dome. Every gem you clear brings frost back.'],
  },
  sail: {
    aim: 'Sail through the gate', foe: 'The sun pulls you back', won: 'Through the gate!',
    open: q => ({ n: q.n }), signs: ['', 'Pulls in'], now: 'It pulls!', soon: s => s.wait,
    lost: n => n <= 14 ? 'The gate was very close' : n <= 33 ? 'More than half of the way is done' : 'The gate was still far away',
    told: (s, q, K) => `The boat has sailed ${Math.round(s.at / q.n * 100)}% of the way to the gate`,
    act: ev => ['gust', 'gust', ev.hot],
    say: (did, s, q, K) => s.at >= q.n - 10 && s.at < q.n ? 'The gate is close!' : did[0].hot ? 'Full sail!' : `The sail shows ${K[s.seq[s.turn]].many}. They push three times as hard.`,
    back: (ev, s) => ['pull', 'flare', ev.by ? 'The sun pulls the boat back. Now the sail shows another piece.' : 'The sail shows another piece now.', 1350],
    fell: 'What falls into line by itself brings points. Your own lines fill the sail.',
    rule: ['Sun Sail', 'Every piece of your own line pushes the boat on. The piece on the sail pushes three times as hard. Every second move the sun pulls the boat back, and the sail shows another piece.'],
  },
  tanks: {
    aim: 'Fill both tanks', foe: 'The fuller tank can shut', won: 'Full tanks and lift-off!',
    open: q => ({ n: q.n, tip: q.tip }),
    lost: n => n <= 3 ? 'The tanks were almost full' : 'The tanks were not full yet',
    told: (s, q) => `The left tank is ${Math.round(s.l / q.n * 100)}% full, the right one ${Math.round(s.r / q.n * 100)}%`,
    tip: s => middle(s, 'fills the emptier tank'),
    act: ev => ['load', ev.ok ? 'fuel' : 'spill'],
    say: (did, s, q) => did.some(e => !e.ok) ? `The ${s.l > s.r ? 'left' : 'right'} tank is shut. Fill the ${s.l > s.r ? 'right' : 'left'} one first.` : s.l + s.r === q.n * 2 - 1 ? 'One last drop!' : s.l === q.n ? 'The left is full. Now the right.' : s.r === q.n ? 'The right is full. Now the left.' : '',
    none: (s, q) => s.l >= q.n ? 'The left is full. Clear pieces on the right.' : 'The right is full. Clear pieces on the left.',
    rule: ['Two Tanks', 'Pieces cleared on the left of the board fill the left tank, those on the right the right one. A line in the middle fills the emptier one. The bright part of the board shows which one that is. Watch the needle: past the red mark the fuller tank shuts until the other one has caught up.'],
  },
  stars: {
    aim: 'Light the star picture', won: 'It is Nook, made of stars!',
    lost: n => n === 1 ? 'One star stayed dark' : `${up(some(n, 'star'))} stayed dark`,
    told: (s, q) => `${s.at} of ${q.n} stars are lit`,
    act: () => ['star', 'star'],
    say: (did, s, q) => did.length > 1 ? `${up(some(did.length, 'star'))} at once!` : s.at === q.n - 1 ? 'Only one star is left!' : '',
    none: (s, q, K, burst) => burst ? 'What specials and powers clear lights no star. Match four or more.' : 'Three are too weak for a star. It takes four or more.',
    rule: ['Star Picture', 'Every match of four or more lights one star, also when it falls into place. Two specials swapped with each other light two. What a special or a power clears lights none.'],
  },
  beacon: {
    aim: 'Finish all three towers', foe: 'The Black Hole takes floors', won: 'The light shines out into the dark!',
    open: q => ({ of: q.of }), signs: ['', 'Pulls in'], now: 'It pulls!', soon: s => s.wait,
    lost: n => n === 1 ? 'One part was missing' : `${up(some(n, 'part'))} were missing`,
    told: (s, q) => `${s.has[0]} of ${q.of[0]} blocks and ${s.has[1]} of ${q.of[1]} rooms are built, and the light is ${s.has[2] ? 'up' : 'missing'}`,
    act: ev => ['part', 'part', ev.k],
    say: (did, s, q) => did.some(e => e.k >= 0 && s.has[e.k] === q.of[e.k]) && s.has.some((n, k) => n < q.of[k]) ? did.some(e => e.k > 1) ? 'The light is up. It holds!' : 'That tower is finished. It holds now.' : s.has[0] + s.has[1] + s.has[2] === q.of[0] + q.of[1] + q.of[2] - 1 ? 'One more part!' : did.length > 1 ? 'Two parts at once!' : '',
    none: (s, q) => s.has[1] < q.of[1] ? 'The blocks are done. Four or more bring a room.' : 'Only the light is missing. It takes five, or a corner.',
    back: (ev, s) => ev.k < 0 ? ['pull', 'flare', 'The Black Hole finds nothing to take.', 1100] : ['pull', 'flare', `The Black Hole takes the lowest ${ev.k ? 'room' : 'block'}.`, 1750],
    fell: 'What falls into line by itself brings points. Your own lines build.',
    rule: ['Last Beacon', 'Three in a line lay a block, four a room, five or a corner bring the light. After every third move the Black Hole takes the lowest floor of an unfinished tower, the nearest one first. A finished tower holds.'],
  },
};
})(typeof module !== 'undefined' && module.exports ? module.exports : globalThis);
