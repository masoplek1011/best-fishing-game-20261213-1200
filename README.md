# Lantern Tide — 4 spots, 18 species, 4 weathers, 1 tension line

[![make.fun · best-fishing-game-20261213-1200](https://make.fun/badge/best-fishing-game-20261213-1200.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![rank](https://make.fun/badge/best-fishing-game-20261213-1200/masoplek1011/best-fishing-game-20261213-1200/rank.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![reward](https://make.fun/badge/best-fishing-game-20261213-1200/masoplek1011/best-fishing-game-20261213-1200/reward.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)

A complete fishing day in the browser: cast into living water, read the
bobber, fight the tension line, land the fish, sell it, upgrade your tackle,
and meet the day quota before nightfall. Original art, names and sounds —
everything is drawn and synthesised in code, no assets, no network.

## What's in the water

- **4 spots** — Dawn Dock, Reed Bend, Deep Channel, Lantern Pier — each with
  its own depth (3.2–11.5 m), snag risk, scenery and resident species.
- **18 original species** — Dawn Minnow to the Old Lantern Leviathan — each
  with its own body shape, tail, fin, pattern, weight range, coin value,
  favourite depth, active hours, favourite bait and fight style
  (runner / jumper / diver / steady). You see them first as silhouettes
  cruising at their depth: read the water before you cast.
- **4 day phases** (dawn, day, dusk, night) and **4 weathers** (clear,
  overcast, rain, fog) that change the sky, the water and who is feeding.
- **A bite you must read** — nibbles only dip the bobber and striking then
  scares the fish off; a real bite sinks it with a splash and a `!`, and the
  hook window is short.
- **A tension fight** — hold to reel, release to give line. The big tension
  bar shows your line's safe zone; red too long snaps it, slack too long
  shakes the hook. Jumpers leap clear of the water, divers drag deep,
  runners tear sideways, and every fish tires as its stamina drains.
- **Logbook + collection** — today's catches with weight, value and where
  they were caught, the day's total worth against its quota, and best-of
  records for all 18 species.
- **Tackle shop** — 3 rods (cast distance + aim), 3 lines (safe-tension
  window), 3 reels (reel speed) and 4 baits (worm, brass spinner, glow
  lure, dusk fly), every upgrade changing a real number.
- Day quota with a bonus, escalating days, seeded RNG (`?seed=`), pause,
  mute, help overlay, procedural WebAudio (cast whoosh, plip, bite alarm,
  reel clicks, splashes, landing chime).

## Controls

| Input | Action |
|---|---|
| Hold SPACE / mouse, release | Charge and throw the cast (aim with mouse or A/D) |
| SPACE / click on the bite | Set the hook |
| Hold / release during the fight | Reel in / give line |
| 1–4 | Change spot |
| W / S | Lure depth |
| Q / E | Swap bait |
| L / B / H | Logbook / shop / help |
| P / M | Pause / mute |

## Run it

Static files, no build step:

```sh
node serve.ts        # then open http://localhost:8080
# or serve game/ with any static HTTP server
```

`main.ts` is the hand-in program: it copies `game/` and `screenshots/` to
the output directory (`MAKEFUN_OUTPUT_DIR`, or `/output` in the grader) and
writes `dossier.json` via `buildDossier` from `vendor/makefun-game.ts`.

Source is split one job per file under `game/src/`: `species.js` (the 18
fish), `spots.js` (spots/phases/weathers), `cast.js` (casting + bite
reading), `fight.js` (tension), `shop.js`, `logbook.js`, `state.js`,
`render-water.js`, `render-fish.js`, `render-ui.js`, `input.js`,
`sound.js`, `random.js`, `shots.js` (deterministic `?shot=` staging).
