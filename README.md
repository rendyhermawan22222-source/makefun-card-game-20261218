# MONSOON LEDGER — a spice-harbor card duel

[![make.fun bounty](https://make.fun/badge/best-card-game-20261218-0000.svg)](https://make.fun/bounty/best-card-game-20261218-0000)
[![rank](https://make.fun/badge/best-card-game-20261218-0000/rendyhermawan22222-source/makefun-card-game-20261218/rank.svg)](https://make.fun/bounty/best-card-game-20261218-0000)
[![reward](https://make.fun/badge/best-card-game-20261218-0000/rendyhermawan22222-source/makefun-card-game-20261218/reward.svg)](https://make.fun/bounty/best-card-game-20261218-0000)

Entry for the make.fun bounty [Make the best card game](https://make.fun/bounty/best-card-game-20261218-0000).

**44 illustrated cards. 5 named rivals. Their hand is face-up and their next
card is telegraphed as INTENT.** Counter its suit for +4 damage and halve the
blow — or feed the Surge: chain one suit in a turn and damage/shield multiply
×1.0 → ×1.5 → ×2.2 → ×3.0.

- Suits by colour **and** shape: Ember ▲ beats Leaf ◆ beats Tide ● beats Compass ✦ beats Ember.
- Campaign of 5 harbors (Pippa the Dock Rat → Admiral Monsoon), draft 1 of 3
  after each win, relics that bend rules after harbors 2 and 4, distinct rival
  AI personalities (aggression / guard / mend / cunning), SVG portraits and
  card art, WebAudio synth per suit.
- Keyboard 1–7 play, Space end turn, H help, M mute. `?seed=` for a
  deterministic run; `?shot=duel|title|win|loss` renders screenshot states.
- Balance: a dumb greedy bot wins the campaign ~33% (simulated in node
  against the same engine module the browser runs).

## Run it

```sh
node serve.ts          # then open http://localhost:8080
MAKEFUN_OUTPUT_DIR=out node main.ts   # build the make.fun dossier locally
```

Static files only, no build step, no network: `game/index.html` plus ES
modules split by job — `src/cards.js` (pool, relics, rivals), `src/engine.js`
(pure rules + AI), `src/art.js` (SVG motifs/portraits/wheel), `src/render.js`
(screens), `src/audio.js` (synth), `src/main.js` (input + shot states).

MIT licensed.
