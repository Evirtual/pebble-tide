// The rules of the levels that are played beside the board (lv.side in levels.js). Nothing of them lies on the board: what a move clears does something
// on the stage above it. Each rule has
//   start(q, dice)       what stands there at first. q: lv.side, dice(n): a number from 0 to n - 1
//   line(s, q, c)        what one clearing does. c: { n: how many of each kind, all, own: the player's own line and not what fell into place, made: the
//                        specials it made, pair: two specials swapped, gone, W }. Changes s and returns what happened, for the picture, one entry each
//   after(s, q)          what works against the player after a move that did not end the level, or nothing
//   have(s), need(q)     how far it is, and how far it has to be
//   mend(s, q)           a saved game that was damaged: the parts of it that can be trusted
//   worth(s, q)          for the bot: how good this stands, in the same measure as have
(function (root) {
const whole = (v, a, b, or) => Number.isInteger(v) && v >= a && v <= b ? v : or;
const Side = {
  // Pier Lights: the lamps are lit one after the other, each by three or more of the piece in it
  lamps: {
    start(q, dice) { const seq = []; while (seq.length < q.n) { const l = q.kinds.filter(k => k !== seq.at(-1)); seq.push(l[dice(l.length)]); } return { at: 0, seq }; },
    line(s, q, c) { const n = { ...c.n }, out = []; if (q.own && !c.own) return out; while (s.at < q.n && n[s.seq[s.at]] >= 3) { out.push({ lamp: s.at, k: s.seq[s.at] }); n[s.seq[s.at++]] = 0; } return out; },
    have: s => s.at, need: q => q.n,
    mend: (s, q) => ({ at: whole(s?.at, 0, q.n - 1, 0), seq: Array.isArray(s?.seq) && s.seq.length === q.n && s.seq.every(k => q.kinds.includes(k)) ? s.seq : null }),
  },
  // Seahorse Cage: every four or more together break one bar, two specials swapped break two
  bars: {
    start: () => ({ at: 0 }),
    line(s, q, c) { const k = Math.min(q.n - s.at, c.pair ? 2 : c.made); s.at += k; return Array.from({ length: k }, () => ({ bar: 1 })); },
    have: s => s.at, need: q => q.n, mend: (s, q) => ({ at: whole(s?.at, 0, q.n - 1, 0) }),
  },
};
root.Side = Side;
})(typeof module !== 'undefined' && module.exports ? module.exports : globalThis);
