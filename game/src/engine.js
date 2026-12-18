// engine.js — the rules of MONSOON LEDGER, with no DOM in sight: seeded
// randomness, the duel state machine, the Surge chain, the counter wheel,
// status effects and the rival AI that telegraphs its intent. render.js
// draws whatever this file decides; main.js feeds it clicks and keys.
import { CARDS, CARD_BY_ID, RELICS, RIVALS, START_DECK, SUITS, SUIT_KEYS } from './cards.js';

// Deterministic RNG (mulberry32) so ?seed= replays a duel exactly and the
// screenshots are honest states of the real game.
export function makeRng(seed) {
  let a = (seed >>> 0) || 1;
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
export const shuffle = (rng, arr) => {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};

// Surge: chaining cards of one suit in a turn multiplies their damage and
// shield. The formula is printed on the table so every hand is a decision:
// break the chain for a counter, or feed it for the multiplier.
export const SURGE = [1.0, 1.5, 2.2, 3.0];
export const surgeAt = (chain, hasLantern) =>
  SURGE[Math.min(chain + (hasLantern ? 1 : 0), SURGE.length - 1)];

const freshFighter = (hp) => ({
  hp, maxHp: hp, shield: 0, reflect: 0, burn: 0, soaked: false,
  hand: [], deck: [], discard: [],
});

export class Game {
  constructor(seed = 1) {
    this.rng = makeRng(seed);
    this.seed = seed;
    this.screen = 'title'; // title | duel | draft | relic | victory | defeat
    this.floor = 0; // 0-based harbor index
    this.score = 0;
    this.relics = [];
    this.deckList = [...START_DECK];
    this.stats = { dealt: 0, counters: 0, bestChain: 0, turns: 0, duelsWon: 0 };
    this.log = [];
    this.floaters = []; // {side, text, cls} consumed by render.js
    this.lastSuit = null;
    this.startDuel(0, 34);
  }

  hasRelic(id) { return this.relics.includes(id); }
  say(line) { this.log.unshift(line); this.log = this.log.slice(0, 4); }
  float(side, text, cls = '') { this.floaters.push({ side, text, cls }); }

  // ---- campaign -------------------------------------------------------
  startDuel(floor, playerHp) {
    this.floor = floor;
    this.rival = RIVALS[floor];
    this.you = freshFighter(34);
    this.you.hp = playerHp;
    this.foe = freshFighter(this.rival.hp);
    this.you.deck = shuffle(this.rng, this.deckList.map((id) => CARD_BY_ID[id]));
    this.foe.deck = shuffle(this.rng, this.rival.deck.map((id) => CARD_BY_ID[id]));
    if (this.hasRelic('monsoon-cloak')) this.you.shield = 9;
    this.turn = 1;
    this.chainSuit = null;
    this.chain = 0;
    this.countered = false;
    this.draw(this.you, 5);
    this.draw(this.foe, 4);
    this.beginTurn(true);
    this.say(`${this.rival.name} bars the gangplank at ${this.rival.harbor}.`);
  }

  beginTurn(first = false) {
    this.windMax = 3 + (this.turn >= 4 ? 1 : 0) + (this.turn >= 7 ? 1 : 0);
    this.wind = this.windMax + (first && this.hasRelic('brass-compass') ? 1 : 0);
    this.chainSuit = null;
    this.chain = 0;
    this.countered = false;
    if (!first) this.draw(this.you, Math.max(0, 5 - this.you.hand.length));
    if (this.hasRelic('tide-pearl') && this.you.hp > 0)
      this.heal(this.you, 2, 'you');
    this.intent = this.chooseIntent();
  }

  draw(who, n) {
    for (let i = 0; i < n; i++) {
      if (!who.deck.length) {
        if (!who.discard.length) return;
        who.deck = shuffle(this.rng, who.discard);
        who.discard = [];
      }
      if (who.hand.length < 7) who.hand.push(who.deck.pop());
    }
  }

  // ---- rival AI -------------------------------------------------------
  // The rival's hand is face-up (an open ledger) and its chosen card is
  // telegraphed as the intent. The AI scores every card in hand against
  // the board: lethal first, mending when hurt, guarding against a big
  // Surge chain, and — if cunning — preferring the suit that counters
  // the suit you played last, so you must keep changing your story.
  chooseIntent() {
    const mind = this.rival.mind;
    let best = null, bestScore = -Infinity;
    for (const card of this.foe.hand) {
      let s = this.rng() * 2;
      for (const [fx, n] of card.fx) {
        if (fx === 'dmg' || fx === 'pierce' || fx === 'drain') {
          s += n * mind.aggression;
          if (n >= this.you.hp + this.you.shield) s += 60; // take the kill
          if (this.you.shield >= 10 && fx === 'pierce') s += 6;
        }
        if (fx === 'shield') s += n * 0.55 * mind.guard * (this.chain >= 1 ? 1.8 : 1);
        if (fx === 'heal') s += n * mind.mend * (this.foe.hp < this.foe.maxHp * 0.45 ? 2.2 : 0.25);
        if (fx === 'burn') s += n * 2.4 * mind.aggression;
        if (fx === 'weaken' || fx === 'soak') s += n * 1.1 * mind.cunning;
        if (fx === 'draw' || fx === 'wind') s += n * 1.2;
      }
      if (this.lastSuit && SUITS[card.suit].beats === this.lastSuit)
        s += 5 * mind.cunning; // reads your last suit and answers it
      if (card.suit === this.rival.suit) s += 1.5;
      if (s > bestScore) { bestScore = s; best = card; }
    }
    if (!best) return null;
    const dmg = best.fx.filter(([f]) => ['dmg', 'pierce', 'drain'].includes(f))
      .reduce((a, [, n]) => a + n, 0);
    return { card: best, suit: best.suit, dmg, weakened: 0 };
  }

  intentLabel() {
    if (!this.intent) return 'Intent: —';
    const { card, weakened } = this.intent;
    const bits = card.fx.map(([f, n]) => {
      const v = (f === 'dmg' || f === 'pierce' || f === 'drain') ? Math.max(0, n - weakened) : n;
      return { dmg: `strike ${v}`, pierce: `pierce ${v}`, drain: `drain ${v}`,
        shield: `guard +${v}`, heal: `mend ${v}`, burn: `burn ${v}`,
        soak: 'soak you', weaken: `weaken ${v}`, draw: 'draw', wind: 'gather wind',
        reflect: `thorns ${v}` }[f];
    });
    return `Intent: ${card.name} — ${bits.join(', ')}`;
  }

  // ---- playing cards --------------------------------------------------
  canPlay(card) { return this.screen === 'duel' && card.cost <= this.wind; }

  playCard(index) {
    const card = this.you.hand[index];
    if (!card || !this.canPlay(card)) return false;
    this.wind -= card.cost;
    this.you.hand.splice(index, 1);
    this.you.discard.push(card);
    // Surge chain: same suit as the previous card this turn climbs the
    // multiplier; a different suit restarts it at ×1.0.
    this.chain = card.suit === this.chainSuit ? this.chain + 1 : 0;
    this.chainSuit = card.suit;
    this.lastSuit = card.suit;
    this.stats.bestChain = Math.max(this.stats.bestChain, this.chain + 1);
    const mult = surgeAt(this.chain, this.hasRelic('storm-lantern'));
    // Counter: a strike whose suit beats the intent suit hits harder and
    // halves the telegraphed blow. Once per turn — pick your moment.
    let counterBonus = 0;
    const isStrike = card.fx.some(([f]) => ['dmg', 'pierce', 'drain'].includes(f));
    if (isStrike && this.intent && !this.countered &&
        SUITS[card.suit].beats === this.intent.suit) {
      this.countered = true;
      counterBonus = 4 + (this.hasRelic('ledger-seal') ? 4 : 0);
      this.stats.counters++;
      this.score += 25 * (this.hasRelic('ledger-seal') ? 2 : 1);
      this.float('foe', 'COUNTER!', 'counter');
      this.say(`Counter! ${SUITS[card.suit].name} answers ${SUITS[this.intent.suit].name}: +${counterBonus}, their blow halves.`);
    }
    if (card.suit === 'leaf' && this.hasRelic('thorn-charm')) this.you.shield += 2;
    this.resolve(card, this.you, this.foe, 'you', mult, counterBonus);
    this.say(`You play ${card.name}${mult > 1 ? ` at Surge ×${mult.toFixed(1)}` : ''}.`);
    this.checkDuelEnd();
    return true;
  }

  resolve(card, from, to, side, mult = 1, counterBonus = 0) {
    const foeSide = side === 'you' ? 'foe' : 'you';
    let bonusLeft = counterBonus;
    for (const [fx, raw] of card.fx) {
      let n = raw;
      if (fx === 'dmg' || fx === 'pierce' || fx === 'drain' || fx === 'shield')
        n = Math.round(raw * mult);
      if (side === 'you' && card.suit === 'ember' && this.hasRelic('pepper-sachet') &&
          (fx === 'dmg' || fx === 'pierce')) n += 2;
      if ((fx === 'dmg' || fx === 'pierce' || fx === 'drain') && bonusLeft) {
        n += bonusLeft; bonusLeft = 0;
      }
      if (fx === 'dmg') this.damage(to, n, foeSide, false, from, side);
      else if (fx === 'pierce') this.damage(to, n, foeSide, true, from, side);
      else if (fx === 'drain') {
        this.damage(to, n, foeSide, false, from, side);
        this.heal(from, n + (side === 'you' && this.hasRelic('widows-coin') ? 3 : 0), side);
      }
      else if (fx === 'shield') { from.shield += n; this.float(side, `+${n} Shield`, 'shield'); }
      else if (fx === 'reflect') from.reflect = Math.max(from.reflect, n);
      else if (fx === 'heal') this.heal(from, n + (side === 'you' && this.hasRelic('widows-coin') ? 3 : 0), side);
      else if (fx === 'draw') this.draw(from, n);
      else if (fx === 'wind') { if (side === 'you') this.wind += n; }
      else if (fx === 'burn') { to.burn += n; this.float(foeSide, `Burn ${to.burn}`, 'burn'); }
      else if (fx === 'soak') { to.soaked = true; this.float(foeSide, 'SOAKED', 'soak'); }
      else if (fx === 'weaken') {
        if (side === 'you' && this.intent) this.intent.weakened += n;
        this.float(foeSide, `Weakened ${n}`, 'soak');
      }
    }
  }

  damage(to, n, side, pierce = false, from = null, fromSide = null) {
    if (to.soaked && from) { n = Math.ceil(n / 2); to.soaked = false; this.float(side, 'soaked…', 'soak'); }
    let through = n;
    if (!pierce && to.shield > 0) {
      const absorbed = Math.min(to.shield, n);
      to.shield -= absorbed;
      through = n - absorbed;
      if (absorbed) this.float(side, `-${absorbed} Shield`, 'shield');
    }
    to.hp -= through;
    if (through > 0) this.float(side, `-${through}`, 'hurt');
    if (fromSide === 'you') { this.stats.dealt += through; this.score += through * 2; }
    if (to.reflect > 0 && from && through >= 0 && n > 0) {
      from.hp -= to.reflect;
      this.float(fromSide, `-${to.reflect} thorns`, 'hurt');
    }
  }

  heal(who, n, side) {
    const got = Math.min(n, who.maxHp - who.hp);
    who.hp += got;
    if (got > 0) this.float(side, `+${got} Hull`, 'heal');
  }

  endTurn() {
    if (this.screen !== 'duel') return;
    this.stats.turns++;
    // The rival plays its telegraphed card — weakened and counter-halved.
    const intent = this.intent;
    if (intent) {
      const i = this.foe.hand.indexOf(intent.card);
      if (i >= 0) this.foe.hand.splice(i, 1);
      this.foe.discard.push(intent.card);
      const weakenedCard = {
        ...intent.card,
        fx: intent.card.fx.map(([f, n]) =>
          ['dmg', 'pierce', 'drain'].includes(f)
            ? [f, Math.max(0, Math.floor((n - intent.weakened) * (this.countered ? 0.5 : 1)))]
            : [f, n]),
      };
      this.say(`${this.rival.name} plays ${intent.card.name}${this.countered ? ' — countered, half strength' : ''}.`);
      this.resolve(weakenedCard, this.foe, this.you, 'foe');
      // From harbor 4 the rival is quick enough to follow with a second
      // card from its face-up hand — you can see it coming, not stop it.
      if (this.floor >= 3 && this.you.hp > 0 && this.foe.hand.length) {
        const follow = this.chooseIntent();
        if (follow) {
          const j = this.foe.hand.indexOf(follow.card);
          if (j >= 0) this.foe.hand.splice(j, 1);
          this.foe.discard.push(follow.card);
          this.say(`${this.rival.name} follows with ${follow.card.name}.`);
          this.resolve(follow.card, this.foe, this.you, 'foe');
        }
      }
      this.draw(this.foe, Math.max(0, 4 - this.foe.hand.length));
    }
    // Burn ticks at the end of the victim's own turn cycle.
    for (const [who, side] of [[this.you, 'you'], [this.foe, 'foe']]) {
      if (who.burn > 0) {
        who.hp -= who.burn;
        this.float(side, `-${who.burn} burn`, 'burn');
        who.burn = Math.max(0, who.burn - 1);
      }
    }
    this.you.reflect = this.you.reflect; // thorns persist while shield stands
    if (this.checkDuelEnd()) return;
    this.turn++;
    this.beginTurn();
  }

  checkDuelEnd() {
    if (this.screen !== 'duel') return true;
    if (this.foe.hp <= 0) {
      this.stats.duelsWon++;
      this.score += 150 + this.floor * 100 + Math.max(0, this.you.hp) * 3;
      if (this.floor >= RIVALS.length - 1) { this.screen = 'victory'; }
      else if (this.floor === 1 || this.floor === 3) {
        this.screen = 'relic';
        this.offers = shuffle(this.rng, RELICS.filter((r) => !this.hasRelic(r.id))).slice(0, 3);
      } else {
        this.screen = 'draft';
        this.offers = shuffle(this.rng, CARDS.filter((x) => x.rarity === 'rare' || this.rng() < 0.6)).slice(0, 3);
      }
      this.say(`${this.rival.name} strikes their colours. The harbor is yours.`);
      return true;
    }
    if (this.you.hp <= 0) {
      this.screen = 'defeat';
      this.say('Your ledger sinks with the tide.');
      return true;
    }
    return false;
  }

  pickOffer(i) {
    const offer = this.offers?.[i];
    if (!offer) return;
    if (this.screen === 'draft') {
      this.deckList.push(offer.id);
      this.say(`Drafted ${offer.name} into your deck (${this.deckList.length} cards).`);
      this.nextHarbor();
    } else if (this.screen === 'relic') {
      this.relics.push(offer.id);
      this.say(`Relic claimed: ${offer.name}.`);
      // A relic harbor also grants a card draft before sailing on.
      this.screen = 'draft';
      this.offers = shuffle(this.rng, CARDS).slice(0, 3);
    }
  }

  nextHarbor() {
    const healed = Math.min(this.you.maxHp, this.you.hp + Math.ceil(this.you.maxHp * 0.3));
    this.screen = 'duel';
    this.startDuel(this.floor + 1, healed);
  }

  newRun(seed = (Math.random() * 1e9) | 0) {
    const fresh = new Game(seed);
    Object.assign(this, fresh);
    this.screen = 'duel';
  }
}

export { CARDS, RELICS, RIVALS, SUITS, SUIT_KEYS };
