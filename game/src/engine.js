// engine.js — pure duel rules, no DOM: campaign, counter, surge, rival AI, drafts.
// The same module runs in the browser and in node for balance simulation.
import { CARDS, CARD_BY_ID, STARTER_DECK, RELICS, RIVALS, SUITS, suitBeats } from './cards.js';

export const SURGE_STEPS = [1.0, 1.5, 2.2, 3.0];
export function surgeMultiplier(chain, relics = []) {
  const base = SURGE_STEPS[Math.min(Math.max(chain - 1, 0), 3)];
  return base + (relics.includes('lantern') && chain > 1 ? 0.3 * (Math.min(chain, 4) - 1) : 0);
}
export function makeRng(seed) {
  let a = (seed >>> 0) || 1;
  return function rng() {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
function shuffle(rng, arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}
const pick = (rng, arr) => arr[Math.floor(rng() * arr.length)];

export function newCampaign(seed = 7) {
  return {
    seed, rng: makeRng(seed), screen: 'title', harbor: 0,
    collection: [...STARTER_DECK], relics: [], hull: 34, maxHull: 34,
    score: 0, duel: null, draft: null, relicDraft: null, help: false, muted: false,
    stats: { damage: 0, counters: 0, bestChain: 0, turns: 0, harborsWon: 0 },
    message: '',
  };
}
const has = (st, id) => st.relics.includes(id);
function log(st, text) { st.duel.log.unshift(text); st.duel.log = st.duel.log.slice(0, 6); }

function rivalDeck(rng, rival) {
  const pool = CARDS.filter(c => rival.suits.includes(c.suit) && !c.rare);
  const deck = [];
  for (let i = 0; i < 26; i++) deck.push(pick(rng, pool).id);
  return shuffle(rng, deck);
}

export function startHarbor(st, harborIndex = st.harbor) {
  const rival = RIVALS[harborIndex];
  st.harbor = harborIndex; st.screen = 'duel';
  const deck = shuffle(st.rng, st.collection);
  const rDeck = rivalDeck(st.rng, rival);
  st.duel = {
    rival, rivalHp: rival.hp, rivalMax: rival.hp, rivalShield: 0, rivalBurn: 0,
    rivalSoak: false, rivalThorns: 0, rivalWeaken: 0,
    playerShield: 0, playerBurn: 0, playerSoak: false, playerThorns: 0,
    turn: 1, wind: 3 + (has(st, 'sextant') ? 1 : 0), maxWind: 3,
    hand: deck.splice(0, 5), deck, discard: [],
    rivalHand: rDeck.splice(0, 5), rivalDeck: rDeck, rivalDiscard: [],
    intent: 0, chainSuit: null, chain: 0, counterUsed: false, intentHalved: false,
    lastPlayerSuit: null, played: [], over: false,
    log: [`${rival.name} opens the ledger. Their hand is face-up — read it.`],
  };
  st.duel.intent = chooseIntent(st);
  return st;
}

function drawCards(st, who, n) {
  const d = st.duel;
  const hand = who === 'player' ? d.hand : d.rivalHand;
  const deck = who === 'player' ? d.deck : d.rivalDeck;
  const discard = who === 'player' ? d.discard : d.rivalDiscard;
  const cap = who === 'player' ? 7 : 7;
  for (let i = 0; i < n && hand.length < cap; i++) {
    if (!deck.length) { deck.push(...shuffle(st.rng, discard.splice(0))); }
    if (deck.length) hand.push(deck.pop());
  }
}

// Rival AI: scores every face-up card with its personality weights.
export function scoreRivalCard(st, card) {
  const d = st.duel, ai = d.rival.ai;
  const dmg = card.dmg + (card.dmg ? d.rival.power : 0);
  let s = dmg * 2.2 * ai.aggression + card.burn * 3 * ai.aggression + card.pierce * 1.5;
  if (dmg >= st.hull + d.playerShield && dmg > 0) s += 1000;                    // lethal first
  if (card.heal) s += card.heal * (d.rivalHp < d.rivalMax * 0.55 ? 2.4 : 0.5) * ai.mend;
  if (card.shield) s += card.shield * (d.chain >= 2 ? 2.0 : 0.9) * ai.guard;    // guard vs surge
  if (card.soak) s += 4 * ai.guard;
  if (card.thorns) s += card.thorns * 1.2 * ai.guard;
  if (card.weaken) s += card.weaken * 1.6 * ai.cunning;
  if (card.draw) s += card.draw * 2 * ai.cunning;
  if (card.wind) s += card.wind * 1.5;
  if (d.lastPlayerSuit && suitBeats(card.suit, d.lastPlayerSuit)) s += 7 * ai.cunning; // counter your last suit
  s -= card.cost * 0.8;
  return s;
}
export function chooseIntent(st, exclude = -1) {
  const d = st.duel;
  let best = 0, bestScore = -Infinity;
  d.rivalHand.forEach((id, i) => {
    if (i === exclude) return;
    const s = scoreRivalCard(st, CARD_BY_ID[id]) + st.rng() * 2;
    if (s > bestScore) { bestScore = s; best = i; }
  });
  return best;
}
export function intentCard(st) { return CARD_BY_ID[st.duel.rivalHand[st.duel.intent]]; }
export function intentDamage(st) {
  const card = intentCard(st);
  if (!card || !card.dmg) return 0;
  let dmg = card.dmg + st.duel.rival.power - st.duel.rivalWeaken;
  if (st.duel.intentHalved) dmg = Math.ceil(dmg / 2);
  return Math.max(0, dmg);
}

function dealToRival(st, raw, pierce, source) {
  const d = st.duel;
  let dmg = raw;
  if (d.rivalSoak && dmg > 0) { dmg = Math.ceil(dmg / 2); d.rivalSoak = false; log(st, 'Soaked: the strike lands at half strength.'); }
  const through = Math.min(pierce, dmg);
  const blocked = Math.min(d.rivalShield, dmg - through);
  d.rivalShield -= blocked;
  const dealt = dmg - blocked;
  d.rivalHp -= dealt;
  st.stats.damage += dealt; st.score += dealt * 2;
  if (dealt > 0) log(st, `${source} hits ${d.rival.name.split(' ')[0]} for ${dealt}${blocked ? ` (${blocked} blocked)` : ''}.`);
  return dealt;
}
function dealToPlayer(st, raw, pierce, source) {
  const d = st.duel;
  let dmg = raw;
  if (d.playerSoak && dmg > 0) { dmg = Math.ceil(dmg / 2); d.playerSoak = false; log(st, 'Your soak halves the blow.'); }
  const through = Math.min(pierce, dmg);
  const blocked = Math.min(d.playerShield, dmg - through);
  d.playerShield -= blocked;
  const dealt = dmg - blocked;
  st.hull -= dealt;
  if (dealt > 0) log(st, `${source} hits your hull for ${dealt}${blocked ? ` (${blocked} blocked)` : ''}.`);
  if (dealt > 0 && d.playerThorns > 0) {
    d.rivalHp -= d.playerThorns; st.score += d.playerThorns * 2;
    log(st, `Thorns reflect ${d.playerThorns} back.`);
  }
  return dealt;
}

export function canPlay(st, index) {
  const d = st.duel;
  return d && !d.over && st.screen === 'duel' && CARD_BY_ID[d.hand[index]]?.cost <= d.wind;
}

// Play a player card: surge chain, counter window, then every effect.
export function playCard(st, index) {
  const d = st.duel;
  if (!canPlay(st, index)) return null;
  const card = CARD_BY_ID[d.hand[index]];
  d.hand.splice(index, 1); d.discard.push(card.id); d.wind -= card.cost;
  d.chain = d.chainSuit === card.suit ? d.chain + 1 : 1;
  d.chainSuit = card.suit; d.lastPlayerSuit = card.suit; d.played.push(card.id);
  st.stats.bestChain = Math.max(st.stats.bestChain, d.chain);
  const mult = surgeMultiplier(d.chain, st.relics);
  const intent = intentCard(st);
  let countered = false, bonus = 0;
  if (card.kind === 'Strike' && card.dmg > 0 && intent && suitBeats(card.suit, intent.suit) && !d.counterUsed) {
    countered = true; d.counterUsed = true; d.intentHalved = true;
    bonus = 4 + (has(st, 'mirror') ? 3 : 0);
    st.stats.counters++; st.score += 25 + (has(st, 'mirror') ? 15 : 0) + (has(st, 'ink') ? 25 : 0);
    log(st, `COUNTER! ${SUITS[card.suit].name} ${SUITS[card.suit].verb} ${SUITS[intent.suit].name}: +${bonus}, rival blow halved.`);
  }
  let dealt = 0;
  if (card.dmg) dealt = dealToRival(st, Math.round(card.dmg * mult) + bonus, card.pierce, card.name);
  if (card.shield) { d.playerShield = Math.min(24, d.playerShield + Math.round(card.shield * mult)); log(st, `${card.name}: +${Math.round(card.shield * mult)} shield (Surge ×${mult.toFixed(1)}).`); }
  if (card.heal) { const h = card.heal + (has(st, 'pearl') ? 2 : 0); st.hull = Math.min(st.maxHull, st.hull + h); log(st, `${card.name} mends ${h} hull.`); }
  if (card.burn) { d.rivalBurn += card.burn + (has(st, 'pepper') ? 1 : 0); log(st, `${card.name} sets burn ${d.rivalBurn}.`); }
  if (card.soak) { d.rivalSoak = true; log(st, `${card.name} soaks the rival — next strike halved.`); }
  if (card.weaken) { d.rivalWeaken += card.weaken; log(st, `${card.name} weakens the intent by ${card.weaken}.`); }
  if (card.thorns) { d.playerThorns += card.thorns; log(st, `Thorns ${d.playerThorns} line your hull.`); }
  if (card.drain && dealt > 0) { const h = Math.ceil(dealt / 2); st.hull = Math.min(st.maxHull, st.hull + h); log(st, `Drain restores ${h} hull.`); }
  if (card.wind) { d.wind += card.wind; log(st, `${card.name}: +${card.wind} Wind.`); }
  if (card.draw) drawCards(st, 'player', card.draw);
  checkDuelEnd(st);
  return { card, countered, mult, dealt };
}

function rivalPlay(st, handIndex, halved) {
  const d = st.duel;
  const card = CARD_BY_ID[d.rivalHand[handIndex]];
  if (!card) return;
  d.rivalHand.splice(handIndex, 1); d.rivalDiscard.push(card.id);
  log(st, `${d.rival.name.split(' ')[0]} plays ${card.name}.`);
  if (card.dmg) {
    let dmg = Math.max(0, card.dmg + d.rival.power - d.rivalWeaken);
    if (halved) dmg = Math.ceil(dmg / 2);
    dealToPlayer(st, dmg, card.pierce, card.name);
  }
  d.rivalWeaken = 0;
  if (card.shield) d.rivalShield = Math.min(24, d.rivalShield + card.shield);
  if (card.heal) d.rivalHp = Math.min(d.rivalMax, d.rivalHp + card.heal);
  if (card.burn) d.playerBurn += card.burn;
  if (card.soak) d.playerSoak = true;
  if (card.thorns) d.rivalThorns += card.thorns;
  if (card.drain) d.rivalHp = Math.min(d.rivalMax, d.rivalHp + 3);
  if (card.draw) drawCards(st, 'rival', card.draw);
}

export function endTurn(st) {
  const d = st.duel;
  if (!d || d.over) return;
  st.stats.turns++;
  if (d.rivalBurn > 0) { d.rivalHp -= d.rivalBurn; st.score += d.rivalBurn * 2; log(st, `Burn ticks for ${d.rivalBurn}.`); d.rivalBurn = Math.max(0, d.rivalBurn - 1); }
  if (checkDuelEnd(st)) return;
  rivalPlay(st, d.intent, d.intentHalved);
  if (checkDuelEnd(st)) return;
  if (d.rival.second && d.rivalHand.length) {
    drawCards(st, 'rival', 5 - d.rivalHand.length);
    rivalPlay(st, chooseIntent(st), false);
    if (checkDuelEnd(st)) return;
  }
  // New player turn: burn, wind growth to 5 by turn 7, draw back up.
  d.turn++;
  if (d.playerBurn > 0) { st.hull -= d.playerBurn; log(st, `Your hull burns for ${d.playerBurn}.`); d.playerBurn = Math.max(0, d.playerBurn - 1); if (checkDuelEnd(st)) return; }
  d.maxWind = Math.min(5, 3 + Math.floor((d.turn - 1) / 3));
  d.wind = d.maxWind;
  d.chain = 0; d.chainSuit = null; d.counterUsed = false; d.intentHalved = false; d.played = [];
  d.playerShield = Math.floor(d.playerShield / 2);
  drawCards(st, 'rival', 5 - d.rivalHand.length);
  d.intent = chooseIntent(st);
  drawCards(st, 'player', (has(st, 'feather') ? 6 : 5) - d.hand.length);
  log(st, `Turn ${d.turn}: Wind ${d.wind}. Intent: ${intentCard(st)?.name}.`);
}

export function checkDuelEnd(st) {
  const d = st.duel;
  if (!d || d.over) return false;
  if (d.rivalHp <= 0) {
    d.over = true; st.stats.harborsWon++;
    const bonus = 100 + 50 * st.harbor + Math.max(0, st.hull) * 2;
    st.score += bonus;
    log(st, `Harbor won! Bonus +${bonus}.`);
    if (st.harbor >= RIVALS.length - 1) { st.screen = 'win'; }
    else {
      st.hull = Math.min(st.maxHull, st.hull + Math.round(st.maxHull * 0.3));
      if (st.harbor === 1 || st.harbor === 3) offerRelics(st); else offerDraft(st);
    }
    return true;
  }
  if (st.hull <= 0) { d.over = true; st.screen = 'loss'; log(st, 'Your hull breaks on the ledger rocks.'); return true; }
  return false;
}

export function offerDraft(st) {
  const pool = shuffle(st.rng, CARDS.filter(c => !st.collection.includes(c.id) || c.rare));
  st.draft = pool.slice(0, 3).map(c => c.id);
  st.screen = 'draft';
}
export function takeDraft(st, index) {
  if (!st.draft?.[index]) return;
  st.collection.push(st.draft[index]); st.draft = null;
  startHarbor(st, st.harbor + 1);
}
export function offerRelics(st) {
  const pool = shuffle(st.rng, RELICS.filter(r => !st.relics.includes(r.id)));
  st.relicDraft = pool.slice(0, 3).map(r => r.id);
  st.screen = 'relic';
}
export function takeRelic(st, index) {
  const id = st.relicDraft?.[index];
  if (!id) return;
  st.relics.push(id); st.relicDraft = null;
  if (id === 'keel') { st.maxHull += 8; st.hull = Math.min(st.maxHull, st.hull + 8); }
  offerDraft(st);
}

// Dumb greedy bot for balance checks: counter first, then value per Wind.
export function greedyTurn(st) {
  let guard = 0;
  while (guard++ < 12) {
    const d = st.duel;
    if (!d || d.over || st.screen !== 'duel') return;
    let best = -1, bestScore = 0.1;
    d.hand.forEach((id, i) => {
      const card = CARD_BY_ID[id];
      if (card.cost > d.wind) return;
      let s = (card.dmg * 2 + card.shield + card.heal * (st.hull < 16 ? 2 : 0.6)
        + card.burn * 3 + card.draw * 3 + card.wind * 4 + card.weaken * 2 + card.thorns)
        / (card.cost + 0.6);
      const intent = intentCard(st);
      if (card.kind === 'Strike' && intent && suitBeats(card.suit, intent.suit) && !d.counterUsed) s += 9;
      if (card.suit === d.chainSuit) s += 3;
      if (s > bestScore) { bestScore = s; best = i; }
    });
    if (best < 0) break;
    playCard(st, best);
  }
  if (st.screen === 'duel' && !st.duel.over) endTurn(st);
}
export function simulateCampaign(seed) {
  const st = newCampaign(seed);
  startHarbor(st, 0);
  let steps = 0;
  while (steps++ < 600) {
    if (st.screen === 'win') return true;
    if (st.screen === 'loss') return false;
    if (st.screen === 'draft') { takeDraft(st, Math.floor(st.rng() * 3)); continue; }
    if (st.screen === 'relic') { takeRelic(st, Math.floor(st.rng() * 3)); continue; }
    greedyTurn(st);
  }
  return false;
}
