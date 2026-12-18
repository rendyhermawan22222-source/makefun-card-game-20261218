// render.js — draws every screen of MONSOON LEDGER from engine state:
// title, the duel table (both hands face-up, telegraphed intent, Surge
// formula, score), card draft, relic draft, victory and defeat. Pure
// string templates; main.js owns events and re-renders after each move.
import { SUITS, SURGE, surgeAt } from './engine.js';
import { cardArt, counterWheel, heroPortrait, portrait, skyline } from './art.js';

const esc = (s) => String(s).replace(/[&<>"]/g, (ch) =>
  ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]));

export function cardHtml(card, opts = {}) {
  const suit = SUITS[card.suit];
  const big = card.fx.filter(([f]) => ['dmg', 'pierce', 'drain', 'shield', 'heal'].includes(f))
    .reduce((a, [, n]) => a + n, 0);
  const cls = ['card', `suit-${card.suit}`, card.rarity, opts.cls || '',
    opts.playable === false ? 'unplayable' : '', opts.intent ? 'intent-card' : ''].join(' ');
  return `<button class="${cls}" style="--suit:${suit.color};--deep:${suit.deep}"
      ${opts.index !== undefined ? `data-play="${opts.index}"` : ''}
      ${opts.offer !== undefined ? `data-offer="${opts.offer}"` : ''}
      aria-label="${esc(card.name)}, ${suit.name} ${card.kind}, cost ${card.cost}. ${esc(card.text)}">
    <span class="card-top"><span class="cost" title="Wind cost">${card.cost}</span>
      <span class="card-name">${esc(card.name)}</span>
      <span class="suit-glyph" title="${suit.name}">${suit.glyph}</span></span>
    ${cardArt(card)}
    <span class="card-kind">${suit.name} · ${card.kind}${card.rarity === 'rare' ? ' · ★ Rare' : ''}</span>
    <span class="card-text">${esc(card.text)}</span>
    <span class="card-value">${big}</span>
    ${opts.key ? `<span class="key-hint">${opts.key}</span>` : ''}
    ${opts.intent ? '<span class="intent-tag">INTENT</span>' : ''}
  </button>`;
}

function hpBar(who, label) {
  const pct = Math.max(0, Math.round((who.hp / who.maxHp) * 100));
  const statuses = [
    who.shield > 0 ? `<span class="chip shield-chip">⛨ ${who.shield} Shield</span>` : '',
    who.burn > 0 ? `<span class="chip burn-chip">♨ Burn ${who.burn}</span>` : '',
    who.soaked ? '<span class="chip soak-chip">≈ Soaked</span>' : '',
    who.reflect > 0 && who.shield > 0 ? `<span class="chip thorn-chip">✿ Thorns ${who.reflect}</span>` : '',
  ].join('');
  return `<div class="hp-wrap"><div class="hp-line"><span>${label}</span>
      <b>${Math.max(0, who.hp)} / ${who.maxHp} Hull</b></div>
    <div class="hp-bar"><div class="hp-fill ${pct <= 30 ? 'low' : ''}" style="width:${pct}%"></div></div>
    <div class="chips">${statuses}</div></div>`;
}

function piles(who, label) {
  return `<div class="piles" title="${label}">
    <div class="pile deck-pile"><span>${who.deck.length}</span><small>DECK</small></div>
    <div class="pile discard-pile"><span>${who.discard.length}</span><small>SPENT</small></div>
  </div>`;
}

function floaters(game, side) {
  return game.floaters.filter((f) => f.side === side)
    .map((f, i) => `<span class="floater ${f.cls}" style="left:${18 + i * 22}%">${esc(f.text)}</span>`).join('');
}

function hud(game) {
  const mult = surgeAt(game.chain, game.hasRelic('storm-lantern'));
  const chainSuit = game.chainSuit ? SUITS[game.chainSuit] : null;
  const relics = game.relics.length
    ? game.relics.map((id) => `<span class="relic-chip" title="${id}">◆</span>`).join('')
    : '<span class="relic-none">no relics yet</span>';
  return `<header class="hud">
    <div class="hud-brand">MONSOON LEDGER</div>
    <div class="hud-item"><small>HARBOR</small><b>${game.floor + 1} / 5</b></div>
    <div class="hud-item"><small>TURN</small><b>${game.turn}</b></div>
    <div class="hud-item score"><small>SCORE</small><b>${game.score}</b></div>
    <div class="hud-item wind"><small>WIND</small><b>${'◉'.repeat(game.wind)}${'○'.repeat(Math.max(0, game.windMax - game.wind))} ${game.wind}/${game.windMax}</b></div>
    <div class="hud-item surge"><small>SURGE CHAIN ${chainSuit ? `· ${chainSuit.glyph} ${chainSuit.name}` : ''}</small>
      <b>×${mult.toFixed(1)} <span class="surge-formula">same-suit chain ${SURGE.map((s) => '×' + s.toFixed(1)).join(' → ')}</span></b></div>
    <div class="hud-item"><small>RELICS</small><b>${relics}</b></div>
    <div class="hud-btns"><button data-action="help" title="How to play (H)">? Help</button>
      <button data-action="mute" title="Sound (M)">♪</button></div>
  </header>`;
}

export function duelHtml(game) {
  const rival = game.rival;
  const foeHand = game.foe.hand.map((card) =>
    cardHtml(card, { cls: 'mini', intent: game.intent?.card === card })).join('');
  const yourHand = game.you.hand.map((card, i) =>
    cardHtml(card, { index: i, key: i + 1, playable: game.canPlay(card) })).join('');
  const counterHint = game.intent && !game.countered
    ? `Counter with a ${Object.values(SUITS).find((s) => s.beats === game.intent.suit).name} strike: +4 damage, their blow halves.`
    : game.countered ? 'Counter landed — their blow is halved.' : '';
  return `${hud(game)}
  <main class="table">
    <section class="zone foe-zone">
      <div class="fighter foe-card">${portrait(rival, 86)}
        <div class="fighter-info"><h2>${esc(rival.name)}</h2>
          <div class="harbor">${esc(rival.harbor)}</div>
          ${hpBar(game.foe, 'Rival Hull')}</div>
        ${floaters(game, 'foe')}</div>
      <div class="foe-hand-wrap"><div class="hand-label">Rival hand — face-up, an open ledger</div>
        <div class="hand foe-hand">${foeHand}</div></div>
      ${piles(game.foe, 'Rival deck and spent cards')}
    </section>
    <section class="midline">
      <div class="intent-banner suit-${game.intent?.suit || 'tide'}">
        <span class="intent-glyph">${game.intent ? SUITS[game.intent.suit].glyph : '?'}</span>
        <span>${esc(game.intentLabel())}</span>
        <span class="counter-hint">${esc(counterHint)}</span>
      </div>
      ${counterWheel()}
      <div class="log">${game.log.map((l) => `<div>${esc(l)}</div>`).join('')}</div>
    </section>
    <section class="zone you-zone">
      <div class="fighter you-card">${heroPortrait(72)}
        <div class="fighter-info"><h2>You, the Ledger Runner</h2>
          <div class="harbor">Deck ${game.deckList.length} cards · keys 1–7 play · Space ends turn</div>
          ${hpBar(game.you, 'Your Hull')}</div>
        ${floaters(game, 'you')}</div>
      <div class="hand your-hand">${yourHand}</div>
      <div class="you-side">${piles(game.you, 'Your deck and spent cards')}
        <button class="end-turn" data-action="end">END TURN ▸<small>Space</small></button></div>
    </section>
  </main>`;
}

export function titleHtml(game) {
  return `<main class="title-screen">
    <div class="title-rain"></div>${skyline()}
    <div class="title-card">
      <div class="title-kicker">A SPICE-HARBOR CARD DUEL · 44 ILLUSTRATED CARDS · 5 NAMED RIVALS</div>
      <h1>MONSOON<br>LEDGER</h1>
      <p class="title-sub">Every harbor keeps a ledger of debts. Yours is due.
        Duel five rivals up the monsoon coast: read their telegraphed intent,
        <b>counter</b> its suit, and chain one suit into a <b>Surge</b> —
        ×1.0 → ×1.5 → ×2.2 → ×3.0 — before the rain collects.</p>
      <div class="title-suits">${Object.values(SUITS).map((s) =>
        `<span class="title-suit" style="--suit:${s.color}">${s.glyph} ${s.name} beats ${SUITS[s.beats].name}</span>`).join('')}</div>
      <button class="big-btn" data-action="start">⛵ SET SAIL — HARBOR 1</button>
      <div class="title-keys">Mouse or keys <b>1–7</b> play a card · <b>Space</b> end turn · <b>H</b> help · <b>M</b> sound</div>
      <div class="title-rivals">Pippa the Dock Rat → Brother Salim → Captain Veska → The Ledger Widow → Admiral Monsoon</div>
    </div>
  </main>`;
}

export function draftHtml(game) {
  const isRelic = game.screen === 'relic';
  const offers = game.offers.map((offer, i) => isRelic
    ? `<button class="relic-offer" data-offer="${i}"><span class="relic-glyph">${offer.glyph}</span>
         <b>${esc(offer.name)}</b><span>${esc(offer.text)}</span><small>press ${i + 1}</small></button>`
    : cardHtml(offer, { offer: i, key: i + 1, cls: 'offer-card' })).join('');
  return `${hud(game)}<main class="draft-screen">
    <h2>${isRelic ? '⚓ Claim a relic' : '🃏 Draft a card for your deck'}</h2>
    <p>${esc(game.rival.name)} strikes their colours. Score <b>${game.score}</b> ·
      Hull ${Math.max(0, game.you.hp)}/${game.you.maxHp} (mends 30% under sail) ·
      Deck ${game.deckList.length} cards. ${isRelic ? 'Then draft a card.' : `Next: harbor ${game.floor + 2} of 5.`}</p>
    <div class="offers">${offers}</div>
  </main>`;
}

export function endHtml(game) {
  const won = game.screen === 'victory';
  const s = game.stats;
  return `<main class="end-screen ${won ? 'victory' : 'defeat'}">
    <div class="title-rain"></div>${skyline()}
    <div class="end-card">
      <div class="title-kicker">${won ? 'ALL FIVE HARBORS · LEDGER SETTLED IN FULL' : `SUNK AT ${esc(game.rival.harbor.toUpperCase())}`}</div>
      <h1>${won ? '🏆 THE MONSOON<br>OWES YOU NOW' : '🌊 THE TIDE<br>COLLECTS'}</h1>
      <p>${won
        ? 'Admiral Monsoon signs the last page with a shaking hand. Every spice sack, every debt, every harbor from Ratwharf to the Drowned Admiralty now answers to your ledger.'
        : `${esc(game.rival.name)} closes your ledger and slides it into the harbor. ${esc(game.rival.quote)}`}</p>
      <div class="end-stats">
        <div><small>FINAL SCORE</small><b>${game.score}</b></div>
        <div><small>HARBORS WON</small><b>${s.duelsWon} / 5</b></div>
        <div><small>DAMAGE DEALT</small><b>${s.dealt}</b></div>
        <div><small>COUNTERS LANDED</small><b>${s.counters}</b></div>
        <div><small>BEST SURGE CHAIN</small><b>${s.bestChain} cards</b></div>
        <div><small>TURNS SAILED</small><b>${s.turns}</b></div>
      </div>
      <button class="big-btn" data-action="restart">${won ? '⛵ SAIL A NEW LEDGER' : '↻ REWRITE THE LEDGER — TRY AGAIN'}</button>
      <div class="title-keys">Enter restarts · a fresh seed shuffles every deck</div>
    </div>
  </main>`;
}

export function helpHtml() {
  return `<div class="help-overlay"><div class="help-card">
    <h2>How to play MONSOON LEDGER</h2>
    <ul>
      <li><b>Goal:</b> sink five named rivals, harbor by harbor. Their Hull is their life; yours carries between harbors (mending 30% under sail).</li>
      <li><b>Wind</b> pays card costs and refills each turn (3, growing to 5). You draw back to 5 cards.</li>
      <li><b>Open ledger:</b> the rival's hand is face-up and its next card is telegraphed as the <b>Intent</b>. Plan around it.</li>
      <li><b>Counter:</b> a strike whose suit beats the intent suit (Ember▲ &gt; Leaf◆ &gt; Tide● &gt; Compass✦ &gt; Ember) deals +4 and halves their blow. Once per turn.</li>
      <li><b>Surge:</b> chaining cards of one suit multiplies damage and Shield: ×1.0 → ×1.5 → ×2.2 → ×3.0. A different suit restarts the chain — counter or surge, rarely both.</li>
      <li><b>Status:</b> Shield absorbs damage, Burn ticks each turn, Soaked halves the next strike, Thorns bite attackers, Pierce ignores Shield, Drain heals you.</li>
      <li><b>Campaign:</b> after each harbor draft 1 of 3 cards; after harbors 2 and 4 also claim a relic. Score = 2 per damage + 25 per counter + harbor and Hull bonuses.</li>
      <li><b>Keys:</b> 1–7 play, Space end turn, H help, M sound.</li>
    </ul>
    <button class="big-btn" data-action="help">BACK TO THE TABLE</button>
  </div></div>`;
}

export function render(game, root, helpOpen) {
  const screens = {
    title: titleHtml, duel: duelHtml, draft: draftHtml,
    relic: draftHtml, victory: endHtml, defeat: endHtml,
  };
  root.innerHTML = (screens[game.screen] || titleHtml)(game) + (helpOpen ? helpHtml() : '');
  game.floaters = [];
}
