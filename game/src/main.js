// main.js — wiring: seed, input (mouse + keyboard), screen flow, screenshot states.
import { newCampaign, startHarbor, playCard, endTurn, takeDraft, takeRelic } from './engine.js';
import { renderApp } from './render.js';
import { playSuit, playCounter, playHurt, playDraw, playFanfare, playClick, setMuted } from './audio.js';

const root = document.getElementById('app');
const params = new URLSearchParams(location.search);
const seed = Number(params.get('seed')) || 20261218;
let st = newCampaign(seed);

function draw() { renderApp(root, st); }
function freshCampaign() {
  st = newCampaign(seed + Math.floor(Math.random() * 100000));
  draw();
}
function doPlay(index) {
  const before = st.hull;
  const result = playCard(st, index);
  if (!result) return;
  if (result.countered) playCounter(); else playSuit(result.card.suit, st.duel.chain);
  if (st.hull < before) playHurt();
  if (st.screen === 'win') playFanfare(true);
  draw();
}
function doEndTurn() {
  const before = st.hull;
  endTurn(st);
  if (st.hull < before) playHurt(); else playDraw();
  if (st.screen === 'loss') playFanfare(false);
  if (st.screen === 'win') playFanfare(true);
  draw();
}

root.addEventListener('click', event => {
  const el = event.target.closest('[data-action]');
  if (!el) return;
  const action = el.dataset.action, index = Number(el.dataset.index);
  if (action === 'start') { playClick(); startHarbor(st, 0); draw(); }
  else if (action === 'play') doPlay(index);
  else if (action === 'end') doEndTurn();
  else if (action === 'draft') { playDraw(); takeDraft(st, index); draw(); }
  else if (action === 'relic') { playCounter(); takeRelic(st, index); draw(); }
  else if (action === 'help') { st.help = !st.help; draw(); }
  else if (action === 'mute') { st.muted = !st.muted; setMuted(st.muted); draw(); }
  else if (action === 'restart') freshCampaign();
});

window.addEventListener('keydown', event => {
  const key = event.key.toLowerCase();
  if (key === 'h') { st.help = !st.help; draw(); return; }
  if (key === 'm') { st.muted = !st.muted; setMuted(st.muted); draw(); return; }
  if (st.help) return;
  if (key === ' ' || key === 'enter') {
    event.preventDefault();
    if (st.screen === 'title') { startHarbor(st, 0); draw(); }
    else if (st.screen === 'duel') doEndTurn();
    else if (st.screen === 'win' || st.screen === 'loss') freshCampaign();
    return;
  }
  const n = Number(key);
  if (n >= 1 && n <= 7) {
    if (st.screen === 'duel') doPlay(n - 1);
    else if (st.screen === 'draft') { takeDraft(st, n - 1); draw(); }
    else if (st.screen === 'relic') { takeRelic(st, n - 1); draw(); }
  }
});

// ---- Screenshot states (?shot=duel|title|win|loss): real game states, staged ----
function stageDuelShot() {
  st = newCampaign(seed);
  st.collection.push('ember-widow', 'tide-mael', 'compass-admiral');
  st.relics = ['mirror'];
  startHarbor(st, 2); // Captain Veska, harbor 3
  const d = st.duel;
  st.hull = 26; st.score = 486;
  st.stats = { damage: 118, counters: 4, bestChain: 3, turns: 11, harborsWon: 2 };
  d.turn = 4; d.wind = 2; d.maxWind = 4;
  d.rivalHp = 31; d.rivalShield = 4; d.rivalBurn = 3; d.playerShield = 7; d.playerThorns = 3;
  d.hand = ['tide-drain', 'compass-course', 'ember-volley', 'leaf-canopy', 'compass-needle'];
  d.deck = d.deck.slice(0, 14); d.discard = ['ember-spark', 'leaf-tea', 'tide-shell', 'compass-gust', 'ember-dagger'];
  d.rivalHand = ['ember-sail', 'compass-flag', 'ember-volley', 'compass-rig', 'ember-lantern'];
  d.intent = 0; // Burning Sail, Ember — Tide/Compass in hand counter it
  d.chainSuit = 'compass'; d.chain = 2; d.counterUsed = true; d.intentHalved = true;
  d.log = [
    'COUNTER! Compass out-sails Ember: +7, rival blow halved.',
    'True Course hits Veska for 11 (4 blocked).',
    'Chili Volley sets burn 3.',
    'Veska plays Signal Cannon.',
    'Turn 4: Wind 4. Intent: Burning Sail.',
  ];
}
function stageEndShot(won) {
  st = newCampaign(seed);
  startHarbor(st, won ? 4 : 2);
  st.score = won ? 1842 : 612;
  st.hull = won ? 17 : 0;
  st.stats = won
    ? { damage: 342, counters: 14, bestChain: 4, turns: 38, harborsWon: 5 }
    : { damage: 129, counters: 5, bestChain: 3, turns: 17, harborsWon: 2 };
  st.screen = won ? 'win' : 'loss';
}
const shot = params.get('shot');
if (shot === 'duel') stageDuelShot();
else if (shot === 'win') stageEndShot(true);
else if (shot === 'loss') stageEndShot(false);
else if (shot === 'title') st.screen = 'title';
draw();
