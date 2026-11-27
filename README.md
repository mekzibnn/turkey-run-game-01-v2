# Turkey Run

[![make.fun](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/c/turkey-run-game-01)
[![rank](https://make.fun/badge/turkey-run-game-01/mekzibnn/turkey-run-game-01-v2/rank.svg)](https://make.fun/c/turkey-run-game-01)
[![reward](https://make.fun/badge/turkey-run-game-01/mekzibnn/turkey-run-game-01-v2/reward.svg)](https://make.fun/c/turkey-run-game-01)

A turkey is about to become Thanksgiving dinner. Run 1000 metres from the
farmyard, through the barn and into the kitchen — outrun the farmer, dodge
the oven and the carving knife, and don't get caught.

## Play

Serve the game and open it in a desktop browser:

```sh
node serve.ts
# http://localhost:8080
```

| Key | Action |
| --- | --- |
| Space / Up / W | Jump (press again mid-air for a double jump) |
| Down / S | Slide under hanging pans |
| Shift / X | Dash — a burst of speed, 0.4 s invincible, smashes obstacles |
| P | Pause |
| M | Mute |
| R | Restart |
| Enter / click | Start |

## Depth

- **Power-ups** — Chili (5 s of fire speed + invincibility), Feather Shield
  (blocks one hit), Magnet (8 s, pulls food toward you).
- **Combos** — pickups chained within 3 s multiply your score up to x4;
  a near-miss on an obstacle pays +25 with a "CLOSE!" callout.
- **Farmer AI** — he stalks, sprints at you right after you take a hit, and
  every ~12 s lobs a rolling pumpkin or an arcing knife from behind. His
  face goes calm → angry → furious as he closes in.
- **Obstacles** — fences, hay bales, mud puddles, rolling barrels, a tall
  electric fence (double jump only), scarecrows, hanging pans, swinging
  carving knives, and ovens whose flames burst high on a timer.
- **Branching paths** — at 350 m and 700 m a fork appears: take the High
  Road (hayloft / kitchen shelves, more food, trickier jumps) or stay low.
- **Final Sprint** — at 950 m the farmer goes all out and the game speeds
  up 25% for the last 50 metres.
- **Grades** — escape with a grade from S to C, from hits taken and score,
  plus full run stats (pickups, best combo, near-misses, dashes, smashes).

## Tech

Vanilla Canvas 2D, no libraries. All art is drawn procedurally in code and
all sound is synthesized with WebAudio — the game makes zero network
requests. Display fonts are [Bungee](https://fonts.google.com/specimen/Bungee)
for the title and [Luckiest Guy](https://fonts.google.com/specimen/Luckiest+Guy)
for everything else (both SIL Open Font License 1.1), vendored offline under
`game/fonts/`.

Source is split by job: `config.js` (tuning), `audio.js` (synth SFX),
`input.js` (keyboard/mouse), `world.js` (state, physics, farmer AI,
spawning, collisions, scoring), `render.js` (all drawing), `particles.js`
(feathers, dust, sparkles, floating texts, screen shake), `main.js` (loop
and font loading), `shots.js` (deterministic screenshot staging).

## Hand-in

`main.ts` (Node 22, standard library only) copies `game/` and
`screenshots/` to `/output` (or `$MAKEFUN_OUTPUT_DIR`) and writes
`dossier.json` with `buildDossier` from `vendor/makefun-game.ts`.
