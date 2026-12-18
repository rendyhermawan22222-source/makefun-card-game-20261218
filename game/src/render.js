// render.js — all DOM screens: title, duel table, draft, relic, victory, defeat, help.
// Cards are big, suit-coloured, shape-glyphed, and readable at thumbnail size.
import { CARD_BY_ID, RELICS, RIVALS, SUITS, SUIT_ORDER, effectText, suitBeats } from './cards.js';
import { intentCard, intentDamage, surgeMultiplier, canPlay } from './engine.js';
import { motifSVG, portraitSVG, counterWheelSVG, harborBackdropSVG } from './art.js';

const esc = s => String(s).replace(/[&<>"]/g, ch => ({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;' }[ch]));
const bar = (v, max, cls) => `<div class="bar ${cls}"><i style="width:${Math.max(0, Math.min(100, 100 * v / max))}%"></i></div>`;

export function cardHTML(card, opts = {}) {
  const s = SUITS[card.suit];
  const cls = ['card', opts.small ? 'small' : '', opts.intent ? 'intent-card' : '',
    opts.playable ? 'playable' : '', opts.dim ? 'dim' : '', card.rare ? 'rare' : ''].join(' ');
  const badge = opts.intent ? '<div class="intent-tag">INTENT</div>' : '';
  const key = opts.key ? `<div class="key">${opts.key}</div>` : '';
  const counter = opts.counters ? '<div class="counter-tag">COUNTER +4</div>' : '';
  return `<button class="${cls}" data-action="${opts.action || ''}" data-index="${opts.index ?? ''}"
      style="--suit:${s.color};--suit-dark:${s.dark}" ${opts.dim ? 'disabled' : ''}
      aria-label="${esc(card.name)}, ${s.name}, cost ${card.cost}, ${esc(effectText(card))}">
    ${badge}${counter}
    <div class="card-top"><span class="cost">${card.cost}</span><span class="card-name">${esc(card.name)}</span>
      <span class="glyph">${s.glyph}</span></div>
    <div class="card-art">${motifSVG(card.motif, s.color)}<span class="kind">${card.kind}${card.rare ? ' ★ RARE' : ''}</span></div>
    <div class="card-fx">${esc(effectText(card))}</div>
    <div class="card-suit">${s.glyph} ${s.name} beats ${SUITS[s.beats].glyph} ${SUITS[s.beats].name}</div>
    ${opts.small ? '' : `<div class="card-flavor">“${esc(card.flavor)}”</div>`}
    ${key}
  </button>`;
}

function hudHTML(st) {
  const d = st.duel;
  const surge = d ? surgeMultiplier(Math.max(1, d.chain), st.relics) : 1;
  return `<header class="hud">
    <div class="brand">⚓ MONSOON LEDGER</div>
    <div class="hud-stat score">SCORE <b>${st.score}</b></div>
    <div class="hud-stat">HARBOR <b>${st.harbor + 1}/5</b></div>
    ${d ? `<div class="hud-stat">TURN <b>${d.turn}</b></div>
    <div class="hud-stat wind">WIND <b>${'●'.repeat(Math.min(d.wind, 8))}${'○'.repeat(Math.max(0, d.maxWind - d.wind))} ${d.wind}/${d.maxWind}</b></div>
    <div class="hud-stat surge">SURGE <b>${d.chain ? `${SUITS[d.chainSuit].glyph} ×${surge.toFixed(1)} chain ${d.chain}` : '—'}</b>
      <small>same suit: ×1.0→×1.5→×2.2→×3.0</small></div>
    <div class="hud-stat">DECK <b>${d.deck.length}</b> · DISCARD <b>${d.discard.length}</b></div>` : ''}
    <div class="hud-btns">
      <button data-action="help">H · Help</button>
      <button data-action="mute">${st.muted ? 'M · Unmute' : 'M · Mute'}</button>
      <button data-action="restart">Restart</button>
    </div>
  </header>`;
}

function titleHTML(st) {
  const showcase = ['ember-volley', 'leaf-canopy', 'tide-mael', 'compass-admiral'].map(id => CARD_BY_ID[id]);
  return `<section class="screen title-screen">
    <div class="title-left">
      <div class="eyebrow">A SPICE-HARBOR CARD DUEL · 44 ILLUSTRATED CARDS · 5 NAMED RIVALS</div>
      <h1>MONSOON<br>LEDGER</h1>
      <p class="tagline">Their hand is <b>face-up</b>. Their next card is <b>telegraphed</b>.
        Counter its suit for <b>+4</b> and halve the blow — or feed the <b>Surge</b>:
        chain one suit and your damage multiplies <b>×1.0 → ×1.5 → ×2.2 → ×3.0</b>.</p>
      <div class="suit-row">${SUIT_ORDER.map(id => { const s = SUITS[id];
        return `<span class="suit-chip" style="--suit:${s.color}">${s.glyph} ${s.name} beats ${SUITS[s.beats].glyph}</span>`; }).join('')}</div>
      <button class="big-btn" data-action="start">⚓ SET SAIL — Harbor 1: Pippa the Dock Rat</button>
      <div class="title-keys">Click or keys <b>1–7</b> play a card · <b>Space</b> end turn · <b>H</b> help · <b>M</b> mute · Hull 34 · Wind 3→5</div>
      <div class="rival-strip">${RIVALS.map((r, i) => `<div class="rival-mini">${portraitSVG(r)}
        <span>${i + 1}. ${esc(r.name)}</span><small>${r.hp} HP</small></div>`).join('')}</div>
    </div>
    <div class="title-cards">${showcase.map((card, i) =>
      `<div class="fan fan-${i}">${cardHTML(card, {})}</div>`).join('')}
      <div class="title-wheel">${counterWheelSVG(150)}<div>COUNTER WHEEL</div></div>
    </div>
  </section>`;
}

function duelHTML(st) {
  const d = st.duel, rival = d.rival, intent = intentCard(st);
  const dmg = intentDamage(st);
  const rivalCards = d.rivalHand.map((id, i) =>
    cardHTML(CARD_BY_ID[id], { small: true, intent: i === d.intent })).join('');
  const playerCards = d.hand.map((id, i) => {
    const card = CARD_BY_ID[id];
    const counters = intent && card.kind === 'Strike' && card.dmg > 0 && suitBeats(card.suit, intent.suit) && !d.counterUsed;
    return cardHTML(card, { index: i, action: 'play', key: i + 1, counters,
      playable: canPlay(st, i), dim: !canPlay(st, i) });
  }).join('');
  const status = [
    d.rivalBurn ? `🔥 burn ${d.rivalBurn}` : '', d.rivalSoak ? '💧 soaked' : '',
    d.rivalThorns ? `🌿 thorns ${d.rivalThorns}` : '', d.rivalWeaken ? `weakened −${d.rivalWeaken}` : '',
  ].filter(Boolean).join(' · ');
  const pStatus = [
    d.playerBurn ? `🔥 burn ${d.playerBurn}` : '', d.playerSoak ? '💧 soaked' : '',
    d.playerThorns ? `🌿 thorns ${d.playerThorns}` : '',
  ].filter(Boolean).join(' · ');
  return `<section class="screen duel-screen">
    <div class="rival-zone">
      <div class="fighter rival-fighter">
        ${portraitSVG(rival)}
        <div class="fighter-info">
          <div class="fighter-name">${esc(rival.name)}</div>
          <div class="harbor-name">${esc(rival.harbor)}${rival.second ? ' · plays 2 cards' : ''}</div>
          <div class="hp-line">HULL <b>${Math.max(0, d.rivalHp)}/${d.rivalMax}</b> · Shield ${d.rivalShield}</div>
          ${bar(d.rivalHp, d.rivalMax, 'rival-bar')}
          <div class="status">${status || esc(rival.quote)}</div>
        </div>
      </div>
      <div class="rival-hand"><div class="hand-label">RIVAL HAND — FACE-UP (OPEN LEDGER)</div>
        <div class="hand-row small-row">${rivalCards}</div></div>
      <div class="piles">Rival deck <b>${d.rivalDeck.length}</b><br>discard <b>${d.rivalDiscard.length}</b></div>
    </div>

    <div class="mid-zone">
      <div class="wheel-box">${counterWheelSVG(104)}<div>COUNTER WHEEL</div></div>
      <div class="intent-banner" style="--suit:${SUITS[intent.suit].color}">
        <div class="intent-head">⚠ INTENT — ${esc(rival.name.split(' ')[0])} will play
          <b>${SUITS[intent.suit].glyph} ${esc(intent.name)}</b>
          ${intent.dmg ? `for <b class="intent-dmg">${dmg} damage</b>` : `(${esc(effectText(intent))})`}
          ${d.intentHalved ? '<span class="halved">COUNTERED — HALVED!</span>' : ''}</div>
        <div class="intent-sub">Play a <b>${SUIT_ORDER.filter(id => suitBeats(id, intent.suit)).map(id => `${SUITS[id].glyph} ${SUITS[id].name}`).join('')}</b>
          Strike to COUNTER: +4 damage, their blow halved, +25 score (once per turn).
          ${d.counterUsed ? 'Counter already landed this turn.' : ''}</div>
      </div>
      <div class="log-box"><div class="log-title">LEDGER LOG</div>
        ${d.log.slice(0, 5).map(line => `<div class="log-line">${esc(line)}</div>`).join('')}</div>
    </div>

    <div class="player-zone">
      <div class="fighter player-fighter">
        <div class="fighter-info">
          <div class="fighter-name">You · Captain of the Ledger</div>
          <div class="hp-line">HULL <b>${Math.max(0, st.hull)}/${st.maxHull}</b> · Shield ${d.playerShield}
            · WIND <b>${d.wind}</b></div>
          ${bar(st.hull, st.maxHull, 'player-bar')}
          <div class="status">${pStatus || (st.relics.length
            ? 'Relics: ' + st.relics.map(id => RELICS.find(r => r.id === id).name).join(', ')
            : 'Chain one suit to feed the Surge.')}</div>
          <button class="end-turn" data-action="end">END TURN ⏎<small>Space</small></button>
        </div>
      </div>
      <div class="player-hand"><div class="hand-label">YOUR HAND — click or press 1–7 · glowing cards counter the intent</div>
        <div class="hand-row">${playerCards || '<div class="empty-hand">No cards — end the turn.</div>'}</div></div>
    </div>
  </section>`;
}

function draftHTML(st) {
  return `<section class="screen draft-screen">
    <h2>⚓ Harbor ${st.harbor + 1} won! Draft 1 of 3</h2>
    <p class="draft-sub">Hull mended 30% → <b>${st.hull}/${st.maxHull}</b> · Score <b>${st.score}</b> ·
      Next: <b>${esc(RIVALS[st.harbor + 1].name)}</b> (${RIVALS[st.harbor + 1].hp} HP)</p>
    <div class="draft-row">${st.draft.map((id, i) =>
      cardHTML(CARD_BY_ID[id], { index: i, action: 'draft', key: i + 1, playable: true })).join('')}</div>
  </section>`;
}

function relicHTML(st) {
  return `<section class="screen draft-screen">
    <h2>✦ Choose a relic — each bends a rule</h2>
    <p class="draft-sub">After harbor ${st.harbor + 1}, the counting house pays in curiosities. Then you draft a card.</p>
    <div class="relic-row">${st.relicDraft.map((id, i) => {
      const r = RELICS.find(x => x.id === id);
      return `<button class="relic-card" data-action="relic" data-index="${i}">
        ${motifSVG(r.motif, '#ffc93c')}<div class="relic-name">${esc(r.name)}</div>
        <div class="relic-text">${esc(r.text)}</div><div class="key">${i + 1}</div></button>`;
    }).join('')}</div>
  </section>`;
}

function endHTML(st, won) {
  const s = st.stats;
  const rival = st.duel?.rival || RIVALS[4];
  return `<section class="screen end-screen ${won ? 'win-screen' : 'loss-screen'}">
    <div class="end-portrait">${portraitSVG(won ? RIVALS[4] : rival)}</div>
    <h1>${won ? '🏆 THE LEDGER IS YOURS!' : '🌊 THE LEDGER CLAIMS YOU'}</h1>
    <p class="end-sub">${won
      ? 'Admiral Monsoon strikes his colours. All five harbors fly your flag, and every spice debt is paid in full.'
      : `${esc(rival.name)} closes the book on your voyage at ${esc(rival.harbor)}. The tide keeps what it is owed.`}</p>
    <div class="stat-grid">
      <div><b>${st.score}</b><span>FINAL SCORE</span></div>
      <div><b>${s.harborsWon}/5</b><span>HARBORS WON</span></div>
      <div><b>${s.damage}</b><span>DAMAGE DEALT</span></div>
      <div><b>${s.counters}</b><span>COUNTERS LANDED</span></div>
      <div><b>×${surgeMultiplier(Math.max(1, s.bestChain), st.relics).toFixed(1)}</b><span>BEST SURGE (chain ${s.bestChain})</span></div>
      <div><b>${s.turns}</b><span>TURNS SAILED</span></div>
    </div>
    <button class="big-btn" data-action="restart">⚓ SAIL AGAIN — new seed, new ledger</button>
  </section>`;
}

function helpHTML(st) {
  if (!st.help) return '';
  return `<div class="help-overlay"><div class="help-box">
    <h2>How to play MONSOON LEDGER</h2>
    <div class="help-cols">
      <div><h3>⚠ Read the intent</h3><p>Your rival's hand is face-up and their chosen card is bannered as INTENT with its damage. No surprises — only decisions.</p>
      <h3>⚔ Counter</h3><p>A Strike whose suit beats the intent suit deals +4, halves their blow and scores +25. Once per turn. Ember ▲ &gt; Leaf ◆ &gt; Tide ● &gt; Compass ✦ &gt; Ember.</p></div>
      <div><h3>🌊 Surge</h3><p>Chain cards of one suit in a turn: damage and shield multiply ×1.0 → ×1.5 → ×2.2 → ×3.0. Switching suit resets the chain.</p>
      <h3>⚓ Campaign</h3><p>Five harbors, five named rivals. Win to draft 1 of 3 cards; relics after harbors 2 and 4 bend the rules. Hull mends 30% between harbors. Wind grows 3 → 5 by turn 7; draw back to 5.</p></div>
    </div>
    <p class="help-keys">Keys 1–7 play · Space end turn · H help · M mute. Score: 2 per damage, 25 per counter, harbor bonuses.</p>
    <button class="big-btn" data-action="help">Close (H)</button>
  </div></div>`;
}

export function renderApp(root, st) {
  const screens = {
    title: titleHTML, duel: duelHTML, draft: draftHTML, relic: relicHTML,
    win: s => endHTML(s, true), loss: s => endHTML(s, false),
  };
  root.innerHTML = `${harborBackdropSVG()}<div class="app">${hudHTML(st)}${(screens[st.screen] || titleHTML)(st)}</div>${helpHTML(st)}`;
}
