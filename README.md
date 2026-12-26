# Pebble Tide

A free-play match-3 puzzle in a tide pool: slide shells, sea stars, sea glass, snails, fish and sand dollars into lines
of three. Twenty levels lead from the shore at sunset down
through four waters to a reef at night, with a boss at the end of each. Behind the last boss a gate opens to space, which
has five levels and a boss so far. Works offline and installs as an app
(PWA). No money, no ads, nothing to buy, no lives and no waiting. Progress stays on your device under its own storage
key (`pebbleTide3`), separate from the other games.

The rules follow the match-3 genre. The name, pieces, specials, crab, sounds and every level are made for this game.

## Playing

- Slide a piece onto its neighbour, or tap one and then the other. A swap that makes no line costs nothing.
- **Tide**: four in a row. Washes away a whole line, along its waves. **Bubble**: two lines crossing. Bursts, falls,
  bursts again. **Skipping stone**: four in a
  2 x 2 box. Hops to three places, first to what the goals still need. **Black pearl**: five in a row. Swap it to clear one kind. Swapping two specials does something bigger.
- **Powers** fill up as pieces are cleared; one tap on a full one changes the board at once and spends no move. **Bubble drift** turns
  three pieces into bubbles, **Rip current** washes away the row the goals need most.
- **Bosses**: every piece cleared hits, its weak spot three times as hard; pieces on sand do nothing. Every few moves it
  strikes with kelp, sand or barnacles and its weak spot changes.
- **Launch pads** (space): every piece cleared on the eight places around a shuttle fills its tank. With eight it lifts off once the
  board is still, clears everything above it, and an empty one takes its place.
- **Falling stars** (space): a ring shows where the next star falls and in how many moves. A plain piece there turns into a nova, an
  asteroid takes a knock and frost melts.
- **Star doors** (space): the pieces in two doors that look the same count as neighbours, however far apart they are. Tap one and
  then the other, or slide from door to door.
- **Black holes** (space): after every move each one turns the pieces around it one place clockwise. In space the pieces
  are comets, moons, gems, planets and rockets; moon dust, asteroids and frost work like sand, barnacles and kelp. The specials and powers do the same
  under names of their own: beam, nova, saucer, wishing star, Star seeds and Solar wind.
- Goals: points, pieces of a kind, sand to wash away (dark sand twice), bottles to bring to the shore line, barnacles to
  knock off (a line right beside them, or a special). Kelp holds a piece until it is used in a line.
- Reaching the goals earns one star; points earn the other two. At the end a power that is full goes off by itself, then moves left over turn into tides.
- Nook the hermit crab shows a move when tapped. Two pieces wiggle after eight quiet seconds (Menu, Nudges).
- If no move is left, the pieces are stirred. A reload carries on in the middle of a level.
- Keys: arrows and Enter play, `H` shows a move, `1` and `2` the powers, `M` sound, `?` rules, `Esc` back.

## Levels

| Area | Levels | New |
| --- | --- | --- |
| Sunset Shallows | 1-5 | lines, specials, points and pieces to clear |
| Sandy Flats | 6-10 | sand |
| Driftwood Bay | 11-15 | bottles |
| Barnacle Reef | 16-20 | barnacles and kelp |
| Moon Harbour (space) | 21-25 | black holes |
| Rocket Yard (space) | 26-30 | launch pads |
| Star Doors (space) | 31-35 | doors that are neighbours |
| Starfall (space) | 36-40 | falling stars, and the earlier rules together |

Moves and stars were set by a bot (`npm run tune`): it looks one move ahead, uses powers as soon as they are full (counted as 4 and 5 moves) and cannot see what will fall in. Over 100
games it wins between about 89% and 100% depending on the level. That is a rough estimate of the difficulty for a careful
player, not a measurement of people.

## Files

- `js/engine.js`: the rules, no DOM; every move returns the steps to play back. `js/levels.js`: the levels as text maps
- `js/art.js`: every picture, drawn as SVG in code. `js/ocean.js`: the places of the map, the trail, the bosses, the gate. `js/app.js`: map, board, motion, sounds, menu, saving
- `tools/icons.html` draws the icons (`?save` with `npm run serve` running). `tools/tune.mjs` is the bot
- `privacy.html`: the privacy policy, linked from the menu and needed by Google Play
- `app/`: the Android app, made from these same files (see `app/README.md`)
- `og-image.jpg`: the picture shown when the link is shared, made from `tools/og.html` by `node tools/og.mjs`
- `sw.js`, `js/version.js` come from [arcade-kit](https://github.com/Evirtual/arcade-kit). After adding or removing a
  file in `css/` or `js/`, run `npm run precache`

## Tests

`npm test` runs the rules and lets the bot play every level. `npm run test:ui` (or `npm run serve` and
http://127.0.0.1:5196/tests/ui.html) plays the real page: every level, winning, losing, reload, damaged saves, sound,
keyboard, and layout at 27 screen sizes, from a folded phone (280x653) and phones on their side to a 3440x1440 monitor.
`/tests/ui.html?only=layout` runs just the tests with that word in their name. `css/fit.css` holds what differs on short,
narrow, sideways and very big screens. A push to `main` runs both and deploys to GitHub Pages only if
they pass.
