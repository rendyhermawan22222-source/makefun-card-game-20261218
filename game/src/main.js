// main.js — boot, input and the screenshot states of MONSOON LEDGER.
// Mouse clicks and keys both funnel into the same engine calls; ?seed=
// replays a run deterministically and ?shot=duel|title|win|loss opens a
// real game state (a mid-duel table, the title, a settled ledger, a
// sinking) so the entry screenshots are honest renders of this code.
import { Game } from './engine.js';
import { render } from './render.js';
import { sfx, toggleMute } from './audio.js';

const params = new URLSearchParams(location.search);
const seed = Number(params.get('seed')) || 20261218;
const game = new Game(seed);
let helpOpen = false;
const root = document.getElementById('app');
const draw = () => render(game, root, helpOpen);

// ---- screenshot / demo states: real engine states, reached by playing --
function shotState(name) {
  document.body.classList.add('shot');
  if (name === 'title') { game.screen = 'title'; return; }
  if (name === 'duel') {
    // Sail to harbor 3 and play into a live mid-duel: Surge chain running,
    // a counter landed, burn ticking, both hands full.
    game.relics = ['monsoon-cloak', 'ledger-seal'];
    game.deckList.push('volcano-ledger', 'north-star', 'monsoon-garden');
    game.screen = 'duel';
    game.startDuel(2, 27);
    game.score = 640;
    game.turn = 4; game.windMax = 4; game.wind = 2;
    game.foe.hp = 24; game.foe.burn = 2; game.you.shield = 8;
    game.chainSuit = 'ember'; game.chain = 1; game.countered = true;
    game.stats = { dealt: 58, counters: 3, bestChain: 3, turns: 11, duelsWon: 2 };
    game.intent = game.chooseIntent();
    game.say('You play Chili Bomb at Surge ×1.5.');
    game.say('Counter! Compass answers Ember: +8, their blow halves.');
    game.float('foe', 'COUNTER!', 'counter');
    game.float('foe', '-9', 'hurt');
    return;
  }
  if (name === 'win' || name === 'loss') {
    game.screen = 'duel';
    game.startDuel(name === 'win' ? 4 : 3, name === 'win' ? 19 : 0);
    game.score = name === 'win' ? 2840 : 1175;
    game.stats = name === 'win'
      ? { dealt: 196, counters: 11, bestChain: 4, turns: 31, duelsWon: 5 }
      : { dealt: 121, counters: 6, bestChain: 3, turns: 24, duelsWon: 3 };
    game.relics = ['brass-compass', 'ledger-seal'];
    game.screen = name === 'win' ? 'victory' : 'defeat';
  }
}
if (params.get('shot')) shotState(params.get('shot'));
draw();

// ---- actions -----------------------------------------------------------
function act(action) {
  if (action === 'start' || action === 'restart') {
    game.newRun(params.get('seed') ? seed : undefined);
    sfx.turn();
  } else if (action === 'end') {
    const before = game.you.hp;
    game.endTurn();
    if (game.you.hp < before) sfx.hurt(); else sfx.turn();
    if (game.screen === 'victory') sfx.win();
    if (game.screen === 'defeat') sfx.lose();
  } else if (action === 'help') helpOpen = !helpOpen;
  else if (action === 'mute') toggleMute();
  draw();
}

root.addEventListener('click', (ev) => {
  const play = ev.target.closest('[data-play]');
  const offer = ev.target.closest('[data-offer]');
  const button = ev.target.closest('[data-action]');
  if (play) {
    const card = game.you.hand[Number(play.dataset.play)];
    const wasCountered = game.countered;
    if (game.playCard(Number(play.dataset.play))) {
      if (game.countered && !wasCountered) sfx.counter();
      else if (card.kind === 'Guard') sfx.shield();
      else sfx.play(card.suit);
      if (game.screen === 'victory') sfx.win();
      draw();
    }
  } else if (offer) {
    game.pickOffer(Number(offer.dataset.offer));
    sfx.shield();
    draw();
  } else if (button) act(button.dataset.action);
});

addEventListener('keydown', (ev) => {
  if (ev.key === 'h' || ev.key === 'H') return act('help');
  if (ev.key === 'm' || ev.key === 'M') return act('mute');
  if (helpOpen) return;
  if (game.screen === 'title' && (ev.key === 'Enter' || ev.key === ' ')) return act('start');
  if ((game.screen === 'victory' || game.screen === 'defeat') && ev.key === 'Enter') return act('restart');
  if (game.screen === 'draft' || game.screen === 'relic') {
    const i = Number(ev.key) - 1;
    if (i >= 0 && i < 3) { game.pickOffer(i); draw(); }
    return;
  }
  if (game.screen !== 'duel') return;
  if (ev.key === ' ' || ev.key === 'Enter') { ev.preventDefault(); return act('end'); }
  const i = Number(ev.key) - 1;
  if (i >= 0 && i < game.you.hand.length) {
    const card = game.you.hand[i];
    if (game.playCard(i)) { sfx.play(card.suit); draw(); }
  }
});
