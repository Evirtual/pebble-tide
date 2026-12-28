// The words and signs of the levels that are played beside the board (lv.side): one entry for each scene of scenes-sea.js and scenes-space.js.
//   aim, foe            what the card says: what to do, and what works against it (or nothing)
//   icon(done)          the small picture for the map, the card, the goal and the Menu
//   open(q)             what the scene has to know when it is set up
//   signs, soon(s, q)   the two small signs over the picture, where there are any, and the number in the second one
//   lost(left, s)       what was still to do when the moves ran out
//   told(s, q)          how it stands, in words for those who cannot see it
//   act(ev)             what the scene does for one thing that happened, and the sound for it: [act, sound, number]
//   from(ev, gone)      which of the cleared pieces fly over. All that were cleared if it does not say
//   say(did, s, q)      what Nook says about it. s: how it stands afterwards. none(s, q): a line of your own that does nothing here
//   tip(s, q)           what Nook says while waiting, when that is more than the tip of the level
//   rule                name and text for the Rules
(function (root) {
const N = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen', 'twenty', 'twenty-one', 'twenty-two', 'twenty-three', 'twenty-four'], up = t => t[0].toUpperCase() + t.slice(1), some = (n, one, many = one + 's') => `${N[n] || n} ${n === 1 ? one : many}`;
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
    none: () => 'Three are too weak for a bar. It takes four or more.',
    rule: ['Seahorse Cage', 'Every four or more together break one bar. Two specials swapped with each other break two.'],
  },
  raft: {
    aim: 'Load both sides', foe: 'A side too heavy drops crates', won: 'Loaded and off she sails!',
    open: q => ({ n: q.n }),
    lost: n => n === 1 ? 'One crate was missing' : `${up(some(n, 'crate'))} were missing`,
    told: (s, q) => `${s.l} of ${q.n} crates on the left, ${s.r} of ${q.n} on the right`,
    act: ev => ev.ok ? ['load', 'crate'] : ['load', 'slip'],
    say: (did, s, q) => did.some(e => !e.ok) ? `Too heavy on the ${s.l > s.r ? 'left' : 'right'}! Load the ${s.l > s.r ? 'right' : 'left'} side first.` : s.l + s.r === q.n * 2 - 1 ? 'One more crate!' : s.l === q.n ? 'The left is full. Now the right.' : s.r === q.n ? 'The right is full. Now the left.' : '',
    none: (s, q) => s.l >= q.n ? 'The left is full. Clear pieces on the right.' : 'The right is full. Clear pieces on the left.',
    rule: ['Load the Raft', 'Pieces cleared on the left half of the board load the left side, those on the right half the right side. Keep both about even: from a side that is too heavy the next crate slides off.'],
  },
  steps: {
    aim: 'Build the way to the top', won: 'The light is on!',
    lost: n => n === 1 ? 'One step was missing' : `${up(some(n, 'step'))} were missing`,
    told: (s, q) => `${s.at} of ${q.n} steps are built. The next one needs a line ${s.seq[s.at] === 'h' ? 'across' : 'down'}`,
    act: ev => ['step', ev.d === 'h' ? 'plank' : 'stone'],
    say: (did, s, q) => did.length > 1 ? 'Two steps at once!' : s.at === q.n - 1 ? 'One more step!' : '',
    none: s => `The next step needs a line ${s.seq[s.at] === 'h' ? 'across, side by side' : 'down, one above the other'}.`,
    fell: 'What falls into line by itself brings points. Your own lines build.',
    rule: ['Stone Steps', 'Lines across build forward, lines down build up. The three dots show which way the next step needs. Four or more build two steps when both fit.'],
  },
};
})(typeof module !== 'undefined' && module.exports ? module.exports : globalThis);
