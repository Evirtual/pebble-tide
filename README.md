# Pebble Tide

A free-play match-3 puzzle in a tide pool: slide shells, sea stars, sea glass, snails, fish and sand dollars into lines
of three. The way leads from the shore at sunset down
to a reef at night, with a guardian at the end of every place. Behind the last guardian of the sea a gate opens to space,
where every stop is further from home. Works offline and installs as an app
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
- **Guardians**: every piece cleared hits, its weak spot three times as hard; pieces on sand do nothing. Every few moves it
  strikes with kelp, sand or barnacles and its weak spot changes. Two specials swapped with each other hit extra hard: each has a
  strength by how long it takes to make one (`HIT` in `js/engine.js`), and the two are added up.
- **Launch pads** (space): every piece cleared on the eight places around a shuttle fills its tank. With eight it lifts off once the
  board is still, clears everything above it, and an empty one takes its place.
- **Falling stars** (space): a ring shows where the next star falls and in how many moves. A plain piece there turns into a nova, an
  asteroid takes a knock and frost melts.
- **Star doors** (space): the pieces in two doors that look the same count as neighbours, however far apart they are. Tap one and
  then the other, or slide from door to door.
- **Whirls** (space): after every move each one turns the pieces around it one place clockwise. In space the pieces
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
| Sunset Shallows | 1-4, Pier Lights and Seahorse Cage | lines, specials, points and pieces to clear |
| Sandy Flats | 8-11, Tug of War and Castle Walls | sand |
| Driftwood Bay | 15-18, Load the Raft and Stone Steps | bottles |
| Barnacle Reef | 22-25, Pearl Clam and Turtle Trail | barnacles and kelp |
| The Moon (space) | 29-32, Big Telescope and Moon Buggy | whirls |
| Ringed Planet (space) | 36-39, Runway Lights and Warm Station | launch pads |
| Giant Star (space) | 43-46, Sun Sail and Two Tanks | doors that are neighbours |
| Black Hole (space) | 50-53, Star Picture and Last Beacon | falling stars, and the earlier rules together |

Every place has seven stops: four levels, a mini and a medium stop played beside the board, and its guardian. That makes 56. Each stop counts, but only the
four levels show their number. The numbers are what the player sees; the ids in `js/levels.js`, by which progress is saved, never change.

Moves and stars were set by a bot (`npm run tune`): it looks one move ahead, uses powers as soon as they are full (counted as 4 and 5 moves) and cannot see what will fall in. Over 100
games it wins between about 89% and 100% depending on the level. That is a rough estimate of the difficulty for a careful
player, not a measurement of people.

### New places follow a journey

The four places of a theme are four stops of one journey, in an order the player understands at a glance. In the sea it is: from the
beach at sunset it goes deeper and deeper, down to the reef at night. In space it is one trip, each stop further from home: the grey
Moon with home still large in its sky, the icy Ringed Planet with small ships between its rings, the Giant Star, the brightest place, and
the Black Hole, the darkest, who is himself the last guardian. The last guardian of a world opens the way to the next one, each in a way of its own: in the sea a stone gate rises, in space the Black Hole yawns until he is the way himself. Nothing hints at it before he is beaten.
Every place ends in whole ground. Beating its guardian breaks it open, once, and Nook floats down through the gap. The dotted path runs only inside a place, from its first level to its guardian.

- Settle the journey in one sentence before drawing anything. If the order needs explaining, it is not the right one yet.
- Scenery, colours, name and guardian of a place belong to its stop, and would look wrong at another one.
- This holds for every theme to come. The third one is not decided yet.

### How hard it should be

Moderate, for level 5 and for level 100 alike. A later level is not a harder one: new rules bring variety, not difficulty.

- Within an area the levels are mixed: what is new comes in easily, then one or two are harder, and after a hard one an easier one.
- The first battle is easy. After it they rise gently to a moderate level and stay there, in worlds to come too. Small ups and downs are fine.
- A new battle is fitted with `npm run battles`, by its health first and by its moves only if that is not enough: players who never swap
  two specials win at least 50%, casual ones about 80%, careful ones not much more than 93% (from the second battle on).
- Its star limits are what 30% and 75% of the careful player's wins stay below; the script prints them. Stars once earned are kept.

These are computer players. The numbers compare battles with each other, they do not foretell how often people win. 1,000 games each, December 2026:

| Battle | Health | Never pairs | Casual | Careful |
| --- | --- | --- | --- | --- |
| Big Puff | 320 | 100% | 100% | 100% |
| Duke Ray | 380 | 73% | 84% | 91% |
| Baron Ink | 450 | 65% | 78% | 89% |
| Old Lanternjaw | 590 | 50% | 77% | 86% |
| Grumblemoon | 540 | 56% | 78% | 86% |
| Lady Frostring | 700 | 76% | 81% | 86% |
| Captain Flare | 490 | 60% | 76% | 85% |
| Lord Gulp | 600 | 54% | 91% | 93% |

All battles, and all that is played beside the board, stand on seven columns and six rows, so that the pieces are large, and the stage with its bar takes about a sixth of a phone's height.

### Beside the board (Tug of War, Castle Walls)

These two use the stage of the battles. The board has nothing on it but pieces.

- Tug of War (id 202, `tug` in `js/levels.js`): in the player's own line three pieces pull the chest one step, four two, five or more three (`PULL` in
  `js/engine.js`). What falls into place pulls one step. 24 steps win. Every 2 moves the crab pulls it 3 steps back, never past the start. 12 moves.
- Castle Walls (id 10, `build`): three towers of 4 floors, for shells, sea stars and snails. Three of a kind in the player's own line lay a floor on its
  tower, four or more two. What falls into place builds nothing. After every third move a wave comes and takes the lowest floor of the first tower from the
  sea that is begun and not finished; a finished tower holds. It comes after everything has fallen, and what it takes is settled then, so the player can go
  on while it is under way. A move that wins, and the last move, bring no wave. 18 moves.

The castle and all the others below are painted on a canvas as wide as the screen (`js/scenes.js`): calm at 30 pictures a second or fewer, nothing out of sight, one still picture with reduced motion.

Over 1,000 games each, one bot looks at every move and values what the rule asks for, one looks at six moves only, one moves at random, one always takes the
biggest line:

| | careful | casual | random | biggest line |
| --- | --- | --- | --- | --- |
| Tug of War | 91% | 90% | 1% | 71% |
| Castle Walls | 91% | 83% | 3% | 84% |

### More of them (`lv.side`)

The other places have two each as well: a mini (ids from 201) and a medium stop (the old fifth level of the place). Three small files hold everything
about one of them, and nothing about it is anywhere else: its rule in `js/side.js` (what one clearing does, what works against the player, when it is
done, how a damaged save is mended), its picture in `js/scenes-sea.js` or `js/scenes-space.js`, and its words in `js/stages.js` (card, messages, Rules, and which part of the
picture moves for what). A new one needs an entry in each and a level with `side: { rule, scene, ... }`; the tests in `tests/engine.test.mjs` and
`tests/ui.html` then play it without another line.

- Pier Lights (201): 7 lamps, 14 moves. Three or more of the piece in the bright lamp, in the player's own line, light it.
- Seahorse Cage (5): 10 bars, 14 moves. Every match of four or more breaks one, also when it falls into place; two specials swapped break two. What a special or a power clears breaks none.
- Load the Raft (203): 12 crates on each side, 11 moves. What is cleared left of the middle column loads the left, right of it the right, and a line in the middle the side that has less (that side and the middle have the light shade): three pieces one crate, four two,
  five or more three. From a side that is two crates ahead the next one slides off.
- Stone Steps (15): 13 steps, 13 moves. The next step needs a line across or a line down; four or more build two if both fit.
- Pearl Clam (204): 3 pearls, 16 moves. Three of a kind lay one of it ready; one of each of the five kinds makes a pearl.
- Turtle Trail (20): 48 strokes, 15 moves. Every piece is one stroke, every snail takes two back.
- Big Telescope (205): 3 lenses, 15 moves, by the rule of the Pearl Clam. Moon Buggy (25): 13 parts of the way, 13 moves, by the rule of the Stone Steps.
- Runway Lights (206): 8 lights, 11 moves. Two lights wait at the same time, each for its own piece; the player chooses which comes first. Warm Station (30): 48 of warmth, 15 moves, by the rule of the Turtle Trail with gems for snails.
- Sun Sail (207): 63 steps to the gate, 13 moves. Every piece of the player's own line is one step, the piece on the sail three. Every second move the sun
  takes ten back and shows another piece.
- Two Tanks (35): 12 on each side, 11 moves, by the rule of Load the Raft.
- Star Picture (208): 10 stars, 15 moves, by the rule of the Seahorse Cage.
- Last Beacon (40): 5 blocks, 4 rooms and the light, 15 moves. Three lay a block, four a room, five or a corner bring the light; what is finished brings the
  next smaller one instead. After every third move the Black Hole takes the lowest floor of the nearest unfinished tower; a finished one holds.

| | careful | casual | random | biggest line |
| --- | --- | --- | --- | --- |
| Pier Lights | 97% | 92% | 5% | 95% |
| Seahorse Cage | 89% | 85% | 4% | 79% |
| Load the Raft | 91% | 90% | 8% | 72% |
| Stone Steps | 94% | 90% | 0% | 92% |
| Pearl Clam | 87% | 84% | 3% | 83% |
| Turtle Trail | 87% | 74% | 3% | 78% |
| Big Telescope | 88% | 80% | 2% | 82% |
| Moon Buggy | 97% | 93% | 1% | 95% |
| Runway Lights | 92% | 89% | 6% | 92% |
| Warm Station | 90% | 75% | 3% | 80% |
| Sun Sail | 84% | 77% | 0% | 69% |
| Two Tanks | 90% | 88% | 9% | 70% |
| Star Picture | 87% | 84% | 5% | 79% |
| Last Beacon | 86% | 76% | 4% | 85% |

`moves` and the numbers of `tug`, `build` and `side` are the ones to change; the stars follow from the scores.

The number on a stone is its place on the way, all stones counted. The mini, the medium stop and the guardians show a picture instead of theirs.
The ids in `js/levels.js` are older than these numbers, and the saves use the ids.

`tests/stops.html` (with `npm run serve`) starts any of these situations with one tap.

## Files

- `js/engine.js`: the rules, no DOM; every move returns the steps to play back. `js/levels.js`: the levels as text maps
- `js/art.js`: every picture, drawn as SVG in code. `js/beside.js`: the tug of war, and the small pictures of both. `js/scenes.js`: how a painted stage works, and the castle with its wave. `js/scenes-sea.js`: the other painted stages. `js/side.js`: their rules. `js/stages.js`: their words. `js/ocean.js`: the places of the map, the trail, the guardians, the ways to the next world. `js/app.js`: map, board, motion, sounds, menu, saving
- `tools/icons.html` draws the icons (`?save` with `npm run serve` running). `tools/tune.mjs` is the bot, `tools/battles.mjs` compares the battles
- `privacy.html`: the privacy policy, linked from the menu and needed by Google Play
- `app/`: the Android app, made from these same files (see `app/README.md`)
- `og-image.jpg`: the picture shown when the link is shared, made from `tools/og.html` by `node tools/og.mjs`
- `sw.js`, `js/version.js` come from [arcade-kit](https://github.com/Evirtual/arcade-kit). After adding or removing a
  file in `css/` or `js/`, run `npm run precache`

## Tests

`npm test` runs the rules and lets the bot play every level. `npm run test:ui` (or `npm run serve` and
http://127.0.0.1:5196/tests/ui.html) plays the real page: every level, winning, losing, reload, damaged saves, sound,
keyboard, and layout at 27 screen sizes, from a folded phone (280x653) and phones on their side to a 3440x1440 monitor.
`/tests/ui.html?only=layout` runs just the tests with that word in their name. Opened by hand they run one after the
other. `npm run test:ui` and GitHub run them in up to four pages side by side, each with its own process and saved game;
what measures time runs last, alone. A page that hangs, breaks or closes is a failed test with its name. `css/fit.css`
holds what differs on short, narrow, sideways and very big screens. A push to `main` runs both and deploys to GitHub
Pages only if they pass.
