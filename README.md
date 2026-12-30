# Breakwater Curling Club — makefun-curling-breakwater

![Ends](https://img.shields.io/badge/ends-8%20with%20hammer-1d5f8a)
![Tide ice](https://img.shields.io/badge/tide%20ice-ebb%20%2B26%25%20curl%20%C2%B7%20flood%20heavy-c8402a)
![AI skip](https://img.shields.io/badge/AI%20skip-draw%20%C2%B7%20guard%20%C2%B7%20takeout%20%C2%B7%20freeze-1d7a4c)

A complete curling game on a harbour breakwater sheet, built for the make.fun
"best curling game" bounty (`best-curling-game-20261228-2125`). Eight ends
against the Night Ferry AI skip, eight stones a side, hammer and last-stone
advantage, free-guard-zone rule, hog-line violations, and an end-by-end
scoreboard in the sport's own spirit.

The twist is the tide table: the ice is not the same twice. Ebb ends run
quicker and curl up to 26% more; flood ends are heavy and hold their line.
The tide gauge on the side panel tells you which ice you are throwing on —
call the shot (draw, guard, takeout, freeze), set the weight on the zoned
meter, choose in-turn or out-turn, deliver, then sweep: the brush visibly
bends the line, carries the stone farther, and the ledger counts the metres
it bought. Called shots are graded, so your skip's ledger tracks made
percentage, takeouts, draws and guards across the match.

Three measured drills sit beside the match (draw weight, takeout ladder,
guard & freeze), each scored out of 25.

## Play

Serve `game/` with any static server and open `index.html` in desktop Chrome.
No network, no build step, no external assets — canvas 2D and synthesized
WebAudio only.

- Mouse height aims, wheel trims weight, drag the weight meter
- `Q`/`E` in-turn/out-turn, `W` no turn, arrows fine-aim and weight
- `SPACE` delivers, then hold `SPACE`/mouse and wiggle to sweep
- `1`–`4` call draw/guard/takeout/freeze, `D` drills, `M` match, `R` restart

## Source layout

One job per file under `game/src/`: sheet geometry, tide ice conditions,
stone-slide physics (friction, late-break curl, collisions), house scoring
and hammer, AI skip strategy, sweeping brush trail, sheet/house rendering,
HUD scoreboard, input, match state machine, drills, synthesized audio, and
the main game. `main.ts` copies `game/` and `screenshots/` to `/output` and
writes `dossier.json` via the kit's `buildDossier` in `vendor/makefun-game.ts`.

MIT licensed.
