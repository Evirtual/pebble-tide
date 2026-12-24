// Twenty levels in four areas, all laid out by hand for this game.
// Pieces: 0 shell, 1 sea star, 2 sea glass, 3 snail, 4 fish, 5 sand dollar.
// Map letters are explained in engine.js. moves and stars were set by letting a bot play every level (npm run tune).
(function (root) {
const AREAS = [
  { name: 'Sunset Shallows', note: 'Lines, tides and bubbles' },
  { name: 'Sandy Flats', note: 'Wash the sand away' },
  { name: 'Driftwood Bay', note: 'Bring bottles ashore' },
  { name: 'Barnacle Reef', note: 'Barnacles and kelp' },
];
// Each area ends with a boss. Every piece cleared hits it; its weak kind hits three times as hard. It strikes every few moves.
const BOSSES = [
  { name: 'Big Puff', kinds: [0, 1, 2, 4], moves: 16, goal: { boss: 320 }, stars: [18000, 26250], boss: { every: 4, strike: { net: 2 } },
    tip: 'Every piece hurts the boss. Its weak spot hurts three times as much.',
    map: ['#.....#', '.......', '.......', '.......', '.......', '#.....#'] },
  { name: 'Duke Ray', kinds: [0, 1, 2, 3, 4], moves: 18, goal: { boss: 420 }, stars: [17250, 22000], boss: { every: 3, strike: { sand: 4 } },
    tip: 'Sand shields the boss. Wash it away before it piles up.',
    map: ['........', '........', '...ss...', '...ss...', '........', '#......#'] },
  { name: 'Baron Ink', kinds: [0, 1, 2, 3, 4], moves: 20, goal: { boss: 540 }, stars: [18750, 23000], boss: { every: 3, strike: { rock: 2 } },
    tip: 'The Baron throws barnacles. Knock them off or they pile up.',
    map: ['##....##', '........', '........', '........', '........', '........'] },
  { name: 'Old Lanternjaw', kinds: [0, 1, 2, 3, 4], moves: 24, goal: { boss: 680 }, stars: [25500, 29500], boss: { every: 3, strike: { rock: 1, net: 1, sand: 2 } },
    tip: 'The last boss uses every trick. Save your powers for it.',
    map: ['#......#', '........', '...rr...', '........', '........', '#......#'] },
];
const LEVELS = [
  { name: 'First Splash', kinds: [0, 1, 2, 4], moves: 12, goal: { score: 2000 }, stars: [6250, 10750],
    tip: 'Slide a piece onto its neighbour to line up three of a kind.',
    map: ['......', '......', '......', '......', '......', '......'] },
  { name: 'Shell Seekers', kinds: [0, 1, 2, 3, 4], moves: 14, goal: { k: { 0: 18 } }, stars: [7000, 10000],
    tip: 'Four in a row makes a tide. Four in a box makes a skipping stone.',
    map: ['#.....#', '.......', '.......', '.......', '.......', '.......', '#.....#'] },
  { name: 'The Bay', kinds: [0, 1, 2, 3, 4], moves: 15, goal: { k: { 1: 16, 2: 16 } }, stars: [9000, 12000],
    tip: 'Cross two lines in an L or a T to make a bubble. It bursts twice.',
    map: ['........', '........', '........', '........', '........', '#......#', '##....##'] },
  { name: 'Twin Pools', kinds: [0, 1, 2, 3, 4], moves: 16, goal: { k: { 4: 20, 3: 20 } }, stars: [8750, 12750],
    tip: 'Five in a row makes a black pearl. Swap it to clear one kind.',
    map: ['...##...', '...##...', '........', '........', '........', '........', '...##...', '...##...'] },
  { name: 'Ring Lagoon', kinds: [0, 1, 2, 3, 4], moves: 17, goal: { score: 5000 }, stars: [9000, 11500],
    tip: 'Swap two specials with each other for something much bigger.',
    map: ['#......#', '........', '........', '...##...', '...##...', '........', '........', '#......#'] },

  { name: 'Sandbar', kinds: [0, 1, 2, 3, 4], moves: 12, goal: { sand: 1 }, stars: [6500, 11000],
    tip: 'Clear pieces that lie on sand and the sand washes away.',
    map: ['........', '........', '........', '.ssssss.', '.ssssss.', '........', '........'] },
  { name: 'Footprints', kinds: [0, 1, 2, 3, 4], moves: 15, goal: { sand: 1 }, stars: [14250, 22000],
    tip: 'A skipping stone hops to the sand by itself.',
    map: ['ss....ss', 'ss....ss', '........', '..ssss..', '..ssss..', '........', 'ss....ss', 'ss....ss'] },
  { name: 'Hourglass', kinds: [0, 1, 2, 3, 4], moves: 16, goal: { sand: 1 }, stars: [8750, 12500],
    tip: 'Dark sand is deep. It takes two washes.',
    map: ['........', '#......#', '##....##', '##.ss.##', '##.ss.##', '##ssss##', '#ssssss#', 'sssSSsss'] },
  { name: 'Sand Dollar', kinds: [0, 1, 2, 3, 4, 5], moves: 18, goal: { sand: 1, k: { 5: 14 } }, stars: [9000, 12250],
    tip: 'Two goals at once: the sand and the sand dollars.',
    map: ['##....##', '#.ssss.#', '.ss..ss.', '.s.SS.s.', '.s.SS.s.', '.ss..ss.', '#.ssss.#', '##....##'] },
  { name: 'Castle Walls', kinds: [0, 1, 2, 3, 4], moves: 18, goal: { sand: 1 }, stars: [13250, 19000],
    tip: 'Start low. What falls in from above often does the rest.',
    map: ['.#.##.#.', '........', '........', 'ss....ss', 'ss....ss', 'ssssssss', 'Sss##ssS', 'Sss##ssS'] },

  { name: 'Drifting In', kinds: [0, 1, 2, 3, 4], moves: 14, goal: { bottle: 2 }, atOnce: 2, stars: [8500, 13250],
    tip: 'Clear what lies under a bottle to bring it down to the shore.',
    map: ['.L....L.', '........', '........', '........', '........', '........', '........'] },
  { name: 'Slipway', kinds: [0, 1, 2, 3, 4], moves: 15, goal: { bottle: 3 }, atOnce: 2, stars: [9750, 14500],
    tip: 'A tide running down a column carries a bottle a long way.',
    map: ['##.LL.##', '##....##', '#......#', '#......#', '........', '........', '........', '........'] },
  { name: 'Two Currents', kinds: [0, 1, 2, 3, 4], moves: 16, goal: { bottle: 2, k: { 4: 16 } }, atOnce: 2, stars: [7750, 10750],
    tip: 'A bottle can be swapped sideways when the swap makes a line.',
    map: ['.L.##.L.', '...##...', '........', '........', '........', '........', '...##...'] },
  { name: 'Sunken Boat', kinds: [0, 1, 2, 3, 4], moves: 16, goal: { bottle: 2, sand: 1 }, atOnce: 1, stars: [11500, 15750],
    tip: 'Wash the sand while you wait for the next bottle.',
    map: ['###..###', '##.L..##', '#......#', '........', '........', 'ssssssss', '#ssssss#', '##ssss##'] },
  { name: 'Lighthouse', kinds: [0, 1, 2, 3, 4], moves: 17, goal: { bottle: 3, k: { 1: 20 } }, atOnce: 2, stars: [10000, 14250],
    tip: 'Tall and narrow at the top, so plan each drop.',
    map: ['##.LL.##', '##....##', '##....##', '#......#', '##....##', '##....##', '#......#', '........', '........'] },

  { name: 'First Rocks', kinds: [0, 1, 2, 3, 4], moves: 11, goal: { rock: 1 }, stars: [6250, 10500],
    tip: 'Make a line right beside a barnacle to knock it loose.',
    map: ['........', '........', '........', '..r..r..', '.r.rr.r.', '..r..r..', '........', '........'] },
  { name: 'Kelp Curtain', kinds: [0, 1, 2, 3, 4], moves: 13, goal: { k: { 2: 24, 0: 24 } }, stars: [13250, 20250],
    tip: 'Kelp holds a piece in place. Use it in a line to free it.',
    map: ['........', '........', 'n.n..n.n', 'n.n..n.n', '........', '.n.nn.n.', '........', '........'] },
  { name: 'Old Anchor', kinds: [0, 1, 2, 3, 4], moves: 17, goal: { rock: 1, bottle: 2 }, atOnce: 1, stars: [15250, 20750],
    tip: 'Big barnacles take two knocks.',
    map: ['...L....', '........', '...rr...', '........', 'r..rr..r', 'r..RR..r', '.r.RR.r.', '#......#'] },
  { name: 'The Grotto', kinds: [0, 1, 2, 3, 4], moves: 13, goal: { sand: 1, rock: 1 }, stars: [10500, 16000],
    tip: 'Some barnacles sit on sand. Knock them off, then wash.',
    map: ['#......#', '........', '........', 'n..xx..n', '.sxssxs.', '.ssSSss.', 'r.ssss.r', '##....##'] },
  { name: 'Full Moon Tide', kinds: [0, 1, 2, 3, 4], moves: 16, goal: { sand: 1, bottle: 2, rock: 1 }, atOnce: 1, stars: [15500, 21750],
    tip: 'Everything you know, all at once.',
    map: ['##.L..##', '#......#', '........', '.n....n.', 'r.SssS.r', 'r.SssS.r', '..ssss..', '#n.rr.n#', '##....##'] },
];
LEVELS.forEach((l, i) => { l.id = i + 1; l.area = Math.floor(i / 5); l.label = `Level ${l.id}`; });
BOSSES.forEach((l, i) => { l.id = 101 + i; l.area = i; l.label = 'Boss'; LEVELS.splice(5 + i * 6, 0, l); });   // own ids, so scores saved before there were bosses stay right
const byId = id => LEVELS.find(l => l.id === id);
root.AREAS = AREAS; root.LEVELS = LEVELS; root.byId = byId;
})(typeof module !== 'undefined' && module.exports ? module.exports : globalThis);
