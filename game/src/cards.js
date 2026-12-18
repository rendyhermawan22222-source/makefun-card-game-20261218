// cards.js — the whole card pool of MONSOON LEDGER: 44 illustrated cards in
// four suits, the counter wheel between them, eight relics and five named
// rivals. Pure data; engine.js gives it rules, art.js gives it pictures.

// Four suits, told apart by colour AND shape. The wheel runs clockwise:
// Ember scorches Leaf, Leaf drinks Tide, Tide drowns Compass, Compass
// out-sails Ember. A strike whose suit counters the rival's telegraphed
// intent suit lands a Counter (see engine.js).
export const SUITS = {
  ember:   { name: 'Ember',   glyph: '▲', color: '#e4572e', deep: '#7a2410', sky: ['#ffd9a0', '#e4572e'], beats: 'leaf' },
  leaf:    { name: 'Leaf',    glyph: '◆', color: '#3f9d4e', deep: '#173d22', sky: ['#d8f3c0', '#3f9d4e'], beats: 'tide' },
  tide:    { name: 'Tide',    glyph: '●', color: '#2277b3', deep: '#0d3350', sky: ['#c4ecff', '#2277b3'], beats: 'compass' },
  compass: { name: 'Compass', glyph: '✦', color: '#c99327', deep: '#5c430c', sky: ['#fff0c2', '#c99327'], beats: 'ember' },
};
export const SUIT_KEYS = Object.keys(SUITS);

// fx codes: dmg, pierce (ignores shield), shield, heal, draw, wind (extra
// Wind this turn), burn (damage at each of the victim's turn starts),
// soak (their next strike is halved), weaken (their intent hits for less),
// drain (damage that also heals you), reflect (shield that bites back).
const c = (id, name, suit, cost, kind, fx, text, motif, rarity = 'common') =>
  ({ id, name, suit, cost, kind, fx, text, motif, rarity });

export const CARDS = [
  // ---- EMBER: pepper, forge and lantern fire. Fast damage, burn. ----
  c('pepper-dart', 'Pepper Dart', 'ember', 1, 'Strike', [['dmg', 5]], 'Deal 5. Small, rude, effective.', 'pepper'),
  c('ember-cutlass', 'Ember Cutlass', 'ember', 2, 'Strike', [['dmg', 9]], 'Deal 9.', 'cutlass'),
  c('chili-bomb', 'Chili Bomb', 'ember', 2, 'Strike', [['dmg', 6], ['burn', 2]], 'Deal 6 and Burn 2.', 'bomb'),
  c('lantern-flare', 'Lantern Flare', 'ember', 1, 'Trick', [['dmg', 3], ['draw', 1]], 'Deal 3. Draw 1.', 'lantern'),
  c('forge-hammer', 'Forge Hammer', 'ember', 3, 'Strike', [['dmg', 14]], 'Deal 14. The anvil approves.', 'hammer', 'rare'),
  c('cinder-screen', 'Cinder Screen', 'ember', 1, 'Guard', [['shield', 7], ['reflect', 2]], 'Gain 7 Shield. Attackers take 2.', 'shield'),
  c('magma-sail', 'Magma Sail', 'ember', 2, 'Guard', [['shield', 9], ['dmg', 3]], 'Gain 9 Shield, deal 3.', 'sail'),
  c('pepper-satchel', 'Pepper Satchel', 'ember', 0, 'Trick', [['wind', 1], ['burn', 1]], 'Gain 1 Wind. Burn 1.', 'satchel'),
  c('volcano-ledger', 'Volcano Ledger', 'ember', 3, 'Strike', [['dmg', 10], ['burn', 3]], 'Deal 10 and Burn 3. Every debt erupts.', 'volcano', 'rare'),
  c('spark-ledger', 'Spark Account', 'ember', 1, 'Trick', [['draw', 2]], 'Draw 2. Sparks of an idea.', 'spark'),
  c('ashen-duelist', 'Ashen Duelist', 'ember', 2, 'Strike', [['pierce', 8]], 'Deal 8 through Shield.', 'duelist', 'rare'),

  // ---- TIDE: monsoon water. Shield, soak, mending. ----
  c('wave-slap', 'Wave Slap', 'tide', 1, 'Strike', [['dmg', 4], ['soak', 1]], 'Deal 4. Soak: their next strike halves.', 'wave'),
  c('harpoon', 'Harpoon', 'tide', 2, 'Strike', [['dmg', 8]], 'Deal 8.', 'harpoon'),
  c('monsoon-wall', 'Monsoon Wall', 'tide', 2, 'Guard', [['shield', 12]], 'Gain 12 Shield.', 'wall'),
  c('pearl-mend', 'Pearl Mend', 'tide', 1, 'Trick', [['heal', 6]], 'Heal 6.', 'pearl'),
  c('riptide', 'Riptide', 'tide', 2, 'Strike', [['dmg', 7], ['weaken', 3]], 'Deal 7. Their intent weakens by 3.', 'riptide'),
  c('undertow', 'Undertow', 'tide', 1, 'Trick', [['draw', 1], ['shield', 4]], 'Draw 1. Gain 4 Shield.', 'undertow'),
  c('storm-anchor', 'Storm Anchor', 'tide', 3, 'Guard', [['shield', 16], ['heal', 3]], 'Gain 16 Shield, heal 3.', 'anchor', 'rare'),
  c('rain-barrel', 'Rain Barrel', 'tide', 0, 'Trick', [['shield', 4]], 'Gain 4 Shield. Free rain.', 'barrel'),
  c('leviathan-wake', 'Leviathan Wake', 'tide', 3, 'Strike', [['dmg', 12], ['soak', 1]], 'Deal 12. Soak them.', 'leviathan', 'rare'),
  c('salt-psalm', 'Salt Psalm', 'tide', 2, 'Trick', [['heal', 5], ['draw', 1]], 'Heal 5. Draw 1.', 'psalm'),
  c('drowned-bell', 'Drowned Bell', 'tide', 2, 'Strike', [['pierce', 6], ['weaken', 2]], 'Deal 6 through Shield. Weaken 2.', 'bell', 'rare'),

  // ---- LEAF: herb, vine and canopy. Healing, thorns, patience. ----
  c('vine-lash', 'Vine Lash', 'leaf', 1, 'Strike', [['dmg', 5]], 'Deal 5.', 'vine'),
  c('herbal-poultice', 'Herbal Poultice', 'leaf', 1, 'Trick', [['heal', 7]], 'Heal 7.', 'herb'),
  c('thorn-screen', 'Thorn Screen', 'leaf', 2, 'Guard', [['shield', 9], ['reflect', 3]], 'Gain 9 Shield. Attackers take 3.', 'thorns'),
  c('seed-volley', 'Seed Volley', 'leaf', 2, 'Strike', [['dmg', 4], ['dmg', 4]], 'Deal 4 twice. Surge applies to both.', 'seeds'),
  c('canopy', 'Canopy', 'leaf', 2, 'Guard', [['shield', 10], ['heal', 2]], 'Gain 10 Shield, heal 2.', 'canopy'),
  c('betel-blade', 'Betel Blade', 'leaf', 2, 'Strike', [['dmg', 8], ['heal', 2]], 'Deal 8, heal 2.', 'blade'),
  c('monsoon-garden', 'Monsoon Garden', 'leaf', 3, 'Trick', [['heal', 10], ['draw', 1]], 'Heal 10. Draw 1.', 'garden', 'rare'),
  c('rooted-stance', 'Rooted Stance', 'leaf', 1, 'Guard', [['shield', 8]], 'Gain 8 Shield.', 'roots'),
  c('orchid-assassin', 'Orchid Assassin', 'leaf', 3, 'Strike', [['pierce', 11]], 'Deal 11 through Shield. Quietly.', 'orchid', 'rare'),
  c('tea-of-calm', 'Tea of Calm', 'leaf', 0, 'Trick', [['draw', 1]], 'Draw 1. Breathe.', 'tea'),
  c('strangler-fig', 'Strangler Fig', 'leaf', 2, 'Strike', [['dmg', 6], ['weaken', 3]], 'Deal 6. Weaken their intent by 3.', 'fig', 'rare'),

  // ---- COMPASS: charts, coin and trade wind. Draw, Wind, debt. ----
  c('star-chart', 'Star Chart', 'compass', 1, 'Trick', [['draw', 2]], 'Draw 2.', 'chart'),
  c('trade-wind', 'Trade Wind', 'compass', 0, 'Trick', [['wind', 1], ['draw', 1]], 'Gain 1 Wind. Draw 1.', 'wind'),
  c('gilded-bribe', 'Gilded Bribe', 'compass', 2, 'Trick', [['dmg', 5], ['weaken', 4]], 'Deal 5. Weaken their intent by 4.', 'coin'),
  c('north-star', 'North Star', 'compass', 2, 'Strike', [['pierce', 7], ['draw', 1]], 'Deal 7 through Shield. Draw 1.', 'star', 'rare'),
  c('ledger-of-debts', 'Ledger of Debts', 'compass', 2, 'Strike', [['drain', 7]], 'Drain 7: damage that heals you.', 'ledger'),
  c('brass-astrolabe', 'Brass Astrolabe', 'compass', 1, 'Trick', [['wind', 2]], 'Gain 2 Wind. The stars align.', 'astrolabe', 'rare'),
  c('harbor-tax', 'Harbor Tax', 'compass', 1, 'Strike', [['dmg', 4], ['heal', 3]], 'Deal 4, heal 3. Everyone pays.', 'tax'),
  c('sailors-knot', "Sailor's Knot", 'compass', 1, 'Guard', [['shield', 6], ['draw', 1]], 'Gain 6 Shield. Draw 1.', 'knot'),
  c('golden-route', 'Golden Route', 'compass', 3, 'Strike', [['dmg', 13]], 'Deal 13. The route is yours.', 'route', 'rare'),
  c('spice-manifest', 'Spice Manifest', 'compass', 2, 'Trick', [['draw', 3]], 'Draw 3. Every sack accounted for.', 'manifest'),
  c('captains-wager', "Captain's Wager", 'compass', 1, 'Strike', [['dmg', 6], ['burn', 1]], 'Deal 6 and Burn 1. Double or nothing.', 'wager'),
];
export const CARD_BY_ID = Object.fromEntries(CARDS.map((x) => [x.id, x]));

// The 16-card starting deck: a little of every suit so the counter wheel
// and the Surge chain are live from the first hand.
export const START_DECK = [
  'pepper-dart', 'pepper-dart', 'ember-cutlass', 'chili-bomb', 'cinder-screen',
  'wave-slap', 'harpoon', 'monsoon-wall', 'pearl-mend',
  'vine-lash', 'herbal-poultice', 'thorn-screen', 'betel-blade',
  'star-chart', 'trade-wind', 'harbor-tax',
];

// Eight relics, drafted after harbors 2 and 4. Each bends one rule.
export const RELICS = [
  { id: 'brass-compass', name: 'Brass Compass', glyph: '✦', text: '+1 Wind on your first turn of each duel.' },
  { id: 'monsoon-cloak', name: 'Monsoon Cloak', glyph: '●', text: 'Start each duel with 9 Shield.' },
  { id: 'pepper-sachet', name: 'Pepper Sachet', glyph: '▲', text: 'Your Ember strikes deal +2.' },
  { id: 'tide-pearl', name: 'Tide Pearl', glyph: '◐', text: 'Heal 2 at the start of your turn.' },
  { id: 'ledger-seal', name: 'Ledger Seal', glyph: '§', text: 'Counters deal +4 extra and score double.' },
  { id: 'thorn-charm', name: 'Thorn Charm', glyph: '◆', text: 'Gain 2 Shield whenever you play a Leaf card.' },
  { id: 'storm-lantern', name: 'Storm Lantern', glyph: '☀', text: 'Surge chain starts at ×1.5 instead of ×1.0.' },
  { id: 'widows-coin', name: "Widow's Coin", glyph: '◉', text: 'Drain and heal effects restore +3.' },
];

// Five named rivals, one per harbor. `mind` tunes the AI in engine.js:
// aggression (strike weight), guard, mend (heal weight when hurt),
// cunning (prefers the suit that counters your last suit, reads Surge).
export const RIVALS = [
  {
    name: 'Pippa the Dock Rat', harbor: 'Harbor 1 · Ratwharf', hp: 34, suit: 'ember',
    quote: '“Your ledger? Mine now. Fight me for it.”',
    colors: ['#e4572e', '#3a1c10'], hat: 'cap',
    mind: { aggression: 1.5, guard: 0.5, mend: 0.4, cunning: 0.3 },
    deck: ['pepper-dart', 'pepper-dart', 'lantern-flare', 'ember-cutlass', 'vine-lash', 'rain-barrel', 'harbor-tax', 'wave-slap', 'chili-bomb', 'rooted-stance'],
  },
  {
    name: 'Brother Salim, Salt Monk', harbor: 'Harbor 2 · Salt Chapel', hp: 42, suit: 'tide',
    quote: '“The tide takes all debts. Slowly.”',
    colors: ['#2277b3', '#10283a'], hat: 'hood',
    mind: { aggression: 0.8, guard: 1.6, mend: 1.5, cunning: 0.6 },
    deck: ['wave-slap', 'monsoon-wall', 'pearl-mend', 'salt-psalm', 'undertow', 'harpoon', 'rooted-stance', 'herbal-poultice', 'riptide', 'canopy'],
  },
  {
    name: 'Captain Veska of the Red Sail', harbor: 'Harbor 3 · Ember Anchorage', hp: 50, suit: 'ember',
    quote: '“Burn first. Negotiate with the ashes.”',
    colors: ['#c22f1d', '#2a0d08'], hat: 'tricorn',
    mind: { aggression: 1.7, guard: 0.7, mend: 0.5, cunning: 0.9 },
    deck: ['chili-bomb', 'ember-cutlass', 'forge-hammer', 'cinder-screen', 'magma-sail', 'pepper-dart', 'captains-wager', 'lantern-flare', 'ashen-duelist', 'wave-slap'],
  },
  {
    name: 'The Ledger Widow', harbor: 'Harbor 4 · Widow’s Counting House', hp: 60, suit: 'compass',
    quote: '“I have read your hand, darling. All of it.”',
    colors: ['#c99327', '#241a05'], hat: 'veil',
    mind: { aggression: 1.1, guard: 1.1, mend: 1.0, cunning: 1.8 },
    deck: ['ledger-of-debts', 'gilded-bribe', 'north-star', 'drowned-bell', 'strangler-fig', 'star-chart', 'sailors-knot', 'orchid-assassin', 'harbor-tax', 'thorn-screen'],
  },
  {
    name: 'Admiral Monsoon', harbor: 'Harbor 5 · The Drowned Admiralty', hp: 72, suit: 'tide',
    quote: '“I am the season itself. Come, be rained on.”',
    colors: ['#14507e', '#081826'], hat: 'admiral',
    mind: { aggression: 1.4, guard: 1.2, mend: 1.1, cunning: 1.4 },
    deck: ['leviathan-wake', 'storm-anchor', 'volcano-ledger', 'golden-route', 'monsoon-garden', 'riptide', 'forge-hammer', 'monsoon-wall', 'ledger-of-debts', 'chili-bomb', 'north-star', 'canopy'],
  },
];
