<div align="center">

<img src="icon-192.png" width="112" alt="">

# Pebble Tide

A match-3 puzzle from the shore to the stars

[![Tests](https://github.com/Evirtual/pebble-tide/actions/workflows/deploy.yml/badge.svg?branch=main)](https://github.com/Evirtual/pebble-tide/actions/workflows/deploy.yml) [![Version](https://img.shields.io/badge/dynamic/regex?url=https%3A%2F%2Fraw.githubusercontent.com%2FEvirtual%2Fpebble-tide%2Fmain%2Fapp%2Fandroid%2Fapp%2Fbuild.gradle&search=versionName%20%22(%5B%5E%22%5D%2B)%22&replace=%241&label=version&color=2f8fa8)](https://github.com/Evirtual/pebble-tide/commits/main) [![Play](https://img.shields.io/badge/play-in%20your%20browser-e0b450)](https://pebbletide.edgarasneverdauskas.com/) [![Android](https://img.shields.io/badge/android-test%20app-3a9a5b)](https://github.com/Evirtual/pebble-tide/releases/latest)

[**Play**](https://pebbletide.edgarasneverdauskas.com/) · [How it was made](https://articles.edgarasneverdauskas.com/arcade-pebble-tide/) · [More games](https://arcade.edgarasneverdauskas.com/)

</div>

Slide shells, sea stars and sea glass into lines of three. The way leads from the beach at sunset down to the reef, and then out into space.

Free, with no ads and nothing to buy. No lives and no waiting. It works offline, and your progress stays on your device.

## The journey

<table>
<tr><th width="420">The sea</th><th width="420">Space</th></tr>
<tr><td>Sunset Shallows</td><td>The Moon</td></tr>
<tr><td>Sandy Flats</td><td>Ringed Planet</td></tr>
<tr><td>Driftwood Bay</td><td>Giant Star</td></tr>
<tr><td>Barnacle Reef</td><td>Black Hole</td></tr>
</table>

Every place brings something new, has two special levels, and ends with a guardian to beat.

## How to play

- Slide a piece onto its neighbour. A swap that makes no line costs nothing.
- Four or more in a row, a square or two crossing lines make a special piece. Swap two of them for something bigger.
- **Powers** fill up as you clear pieces. Tap a full one: it costs no move.

## For developers

Plain HTML, CSS and JavaScript, with no build step. All pictures are drawn by code.

```
npm install
npm run serve    # play it here
npm test         # rules, levels
npm run test:ui  # in a browser
```

How it works inside, and how the tests and releases run: [DETAILS.md](DETAILS.md)
