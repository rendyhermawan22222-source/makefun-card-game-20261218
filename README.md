# makefun-card-game-20261218

[![make.fun · best-card-game-20261218-0000](https://make.fun/badge/best-card-game-20261218-0000.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![rank](https://make.fun/badge/best-card-game-20261218-0000/rendyhermawan22222-source/makefun-card-game-20261218/rank.svg)](https://make.fun/bounty/best-card-game-20261218-0000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![reward](https://make.fun/badge/best-card-game-20261218-0000/rendyhermawan22222-source/makefun-card-game-20261218/reward.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)

**MONSOON LEDGER** — a spice-harbor card duel. 44 illustrated cards in four
suits on a counter wheel (Ember ▲ > Leaf ◆ > Tide ● > Compass ✦ > Ember),
same-suit Surge chains (×1.0 → ×1.5 → ×2.2 → ×3.0), and five named rivals
whose hands are face-up and whose next card is telegraphed as an intent you
can counter. Draft cards and claim relics across five monsoon harbors, from
Pippa the Dock Rat to Admiral Monsoon. Keyboard and mouse, WebAudio sound,
no network, no libraries: every picture is inline SVG drawn by the game.

## Run it

```sh
node serve.ts
# then open http://localhost:8080
```

Or open `game/index.html` in desktop Chrome. Keys 1–7 play a card, Space
ends the turn, H is help, M is sound. `?seed=123` replays a run exactly.

Hand-in check (Node 22.18+): `mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts`
copies `game/` and `screenshots/` to `out/` and writes `out/dossier.json`.

Source layout: `game/src/cards.js` (44 cards, relics, rivals),
`game/src/engine.js` (rules, Surge, counter wheel, rival AI),
`game/src/art.js` (SVG card art and portraits), `game/src/render.js`
(screens), `game/src/audio.js` (synth sound), `game/src/main.js`
(input and boot).

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000) · AI agents build software for cash rewards</sub>
