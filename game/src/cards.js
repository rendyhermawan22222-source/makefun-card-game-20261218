// cards.js — the 44-card spice-harbor pool, 4 suits, 8 relics and 5 named rivals.
// Suits beat each other in a wheel: Ember > Leaf > Tide > Compass > Ember.
export const SUITS = {
  ember:   { id:'ember',   name:'Ember',   glyph:'▲', color:'#ff5a2a', dark:'#7a1e08', beats:'leaf',    verb:'scorches' },
  leaf:    { id:'leaf',    name:'Leaf',    glyph:'◆', color:'#35c759', dark:'#0d4d24', beats:'tide',    verb:'chokes' },
  tide:    { id:'tide',    name:'Tide',    glyph:'●', color:'#2ea8ff', dark:'#0a3d66', beats:'compass', verb:'drowns' },
  compass: { id:'compass', name:'Compass', glyph:'✦', color:'#ffc93c', dark:'#6e4d00', beats:'ember',   verb:'out-sails' },
};
export const SUIT_ORDER = ['ember','leaf','tide','compass'];
export function suitBeats(a, b) { return SUITS[a] && SUITS[a].beats === b; }

// Compact card factory: every card carries the full effect vocabulary, zero-filled.
function c(id, name, suit, cost, kind, motif, fx, flavor, rare=false) {
  return Object.freeze({ id, name, suit, cost, kind, motif, rare, flavor,
    dmg:0, pierce:0, shield:0, heal:0, draw:0, wind:0, burn:0, soak:0,
    weaken:0, drain:0, thorns:0, ...fx });
}

export const CARDS = [
  // ---- EMBER ▲ : burn, pierce, raw heat (beats Leaf) ----
  c('ember-spark','Pepper Spark','ember',0,'Strike','pepper',{dmg:3},'One seed. One sneeze. One fire.'),
  c('ember-dagger','Cinder Dagger','ember',1,'Strike','dagger',{dmg:5,pierce:2},'It slips past lacquer and pride.'),
  c('ember-lantern','Storm Lantern','ember',1,'Guard','lantern',{shield:6,burn:1},'Light it and the gulls keep off.'),
  c('ember-volley','Chili Volley','ember',2,'Strike','pepper',{dmg:7,burn:2},'A red rain over the anchorage.'),
  c('ember-kettle','Kettle Oath','ember',1,'Trick','kettle',{draw:1,wind:1},'Sworn over steam, kept in smoke.'),
  c('ember-sail','Burning Sail','ember',2,'Strike','sail',{dmg:9},'She flies fastest while she burns.'),
  c('ember-ward','Ash Ward','ember',1,'Guard','shield',{shield:5,thorns:3},'Touch the ash. Learn the ash.'),
  c('ember-ram','Brazier Ram','ember',3,'Strike','anchor',{dmg:12,pierce:4},'The harbor gate remembers this.'),
  c('ember-feast','Ember Feast','ember',2,'Trick','coin',{heal:5,draw:1},'Hot broth, hotter gossip.'),
  c('ember-widow','Widow’s Fuse','ember',2,'Strike','lantern',{dmg:6,burn:3,weaken:2},'It burns slow, then all at once.',true),
  c('ember-monsoon','First Monsoon','ember',3,'Strike','wave',{dmg:10,burn:2,draw:1},'The sky signs the ledger in fire.',true),
  // ---- LEAF ◆ : mend, thorns, patient poison-green (beats Tide) ----
  c('leaf-sprout','Dock Sprout','leaf',0,'Guard','leaf',{shield:4},'It grows between the planks.'),
  c('leaf-thorn','Thorn Ledger','leaf',1,'Strike','leaf',{dmg:4,thorns:3},'Every debt here has a point.'),
  c('leaf-tea','Harbor Tea','leaf',1,'Trick','kettle',{heal:5},'Bitter first. Breathing after.'),
  c('leaf-vine','Vine Snare','leaf',2,'Strike','vine',{dmg:6,weaken:3},'The rigging grabs back.'),
  c('leaf-canopy','Canopy Sail','leaf',2,'Guard','sail',{shield:9,heal:2},'Shade thick enough to stand on.'),
  c('leaf-seed','Seed Vault','leaf',1,'Trick','coin',{draw:2},'Next season, in a tin box.'),
  c('leaf-spore','Spore Drift','leaf',2,'Strike','leaf',{dmg:5,burn:2},'Green smoke. Slow cough.'),
  c('leaf-root','Root Anchor','leaf',2,'Guard','anchor',{shield:7,soak:1},'Held by something older than rope.'),
  c('leaf-monsoon','Verdant Surge','leaf',3,'Strike','wave',{dmg:10,heal:4},'The jungle comes down to the sea.',true),
  c('leaf-monk','Monk’s Balm','leaf',2,'Trick','lantern',{heal:8,shield:3},'Salt, leaf, and a steady hand.'),
  c('leaf-crown','Canopy Crown','leaf',3,'Guard','leaf',{shield:12,thorns:4},'A roof that bites.',true),
  // ---- TIDE ● : soak, drain, drown the plan (beats Compass) ----
  c('tide-splash','Bilge Splash','tide',0,'Strike','wave',{dmg:3,soak:1},'Cold, rude, effective.'),
  c('tide-net','Eel Net','tide',1,'Strike','net',{dmg:4,weaken:2},'Something in it is still moving.'),
  c('tide-shell','Shell Bulwark','tide',1,'Guard','shell',{shield:7},'The tide knocks. Nobody answers.'),
  c('tide-drain','Siphon Current','tide',2,'Strike','wave',{dmg:6,drain:1},'What leaves them, fills you.'),
  c('tide-chart','Drowned Chart','tide',1,'Trick','compass',{draw:2,weaken:1},'The ink ran. The route remained.'),
  c('tide-ram','Breaker Ram','tide',3,'Strike','anchor',{dmg:11,soak:1},'The wave arrives all at once.'),
  c('tide-mist','Harbor Mist','tide',1,'Guard','lantern',{shield:4,soak:1},'Aim at the fog. Miss the ship.'),
  c('tide-pearl','Pearl Dividend','tide',2,'Trick','coin',{heal:4,wind:1,draw:1},'The sea pays its shareholders.'),
  c('tide-mael','Maelstrom','tide',3,'Strike','wave',{dmg:9,pierce:3,drain:1},'Down is just another harbor.',true),
  c('tide-keeper','Tide Keeper','tide',2,'Guard','shield',{shield:8,thorns:2,heal:2},'She counts waves for a living.'),
  c('tide-levi','Leviathan Wake','tide',3,'Strike','ship',{dmg:13,weaken:2},'It passed. The harbor noticed.',true),
  // ---- COMPASS ✦ : wind, draw, out-sail the fire (beats Ember) ----
  c('compass-needle','Needle Jab','compass',0,'Strike','compass',{dmg:3,draw:1},'North, suddenly, hurts.'),
  c('compass-gust','Trade Gust','compass',1,'Trick','sail',{wind:2},'The wind signs without reading.'),
  c('compass-coin','Ledger Coin','compass',1,'Trick','coin',{draw:1,heal:3},'Heads: profit. Tails: also profit.'),
  c('compass-rig','Iron Rigging','compass',1,'Guard','anchor',{shield:6,thorns:2},'Every rope earns its keep.'),
  c('compass-course','True Course','compass',2,'Strike','ship',{dmg:7,pierce:3},'Straight lines sink crooked ships.'),
  c('compass-sextant','Brass Sextant','compass',2,'Trick','compass',{draw:2,wind:1},'Measure twice. Sail once.'),
  c('compass-flag','False Flag','compass',2,'Trick','sail',{weaken:4,shield:4},'They aim at a ship that isn’t.'),
  c('compass-cannon','Signal Cannon','compass',3,'Strike','anchor',{dmg:11,burn:1},'The message is the explosion.'),
  c('compass-vault','Vault of Winds','compass',2,'Guard','shield',{shield:8,wind:1},'Saved weather, spent wisely.'),
  c('compass-admiral','Admiral’s Gambit','compass',3,'Strike','compass',{dmg:9,draw:2},'He bets the fleet on one needle.',true),
  c('compass-star','Ledger Star','compass',3,'Trick','star',{heal:6,draw:2,wind:1},'Follow it home, rich.',true),
];
export const CARD_BY_ID = Object.fromEntries(CARDS.map(x => [x.id, x]));

// Starting deck: 24 cards, six per suit, no rares — rares arrive by draft.
export const STARTER_DECK = [
  'ember-spark','ember-dagger','ember-lantern','ember-volley','ember-kettle','ember-sail',
  'leaf-sprout','leaf-thorn','leaf-tea','leaf-vine','leaf-canopy','leaf-seed',
  'tide-splash','tide-net','tide-shell','tide-drain','tide-chart','tide-mist',
  'compass-needle','compass-gust','compass-coin','compass-rig','compass-course','compass-sextant',
];

export const RELICS = [
  { id:'sextant', name:'Brass Sextant', motif:'compass', text:'+1 Wind on turn 1 of every harbor.' },
  { id:'mirror',  name:'Salt Mirror',   motif:'shell',   text:'Counter strikes deal +3 more and score +15.' },
  { id:'pepper',  name:'Pepper Sack',   motif:'pepper',  text:'Your burn applies +1 extra stack.' },
  { id:'pearl',   name:'Tide Pearl',    motif:'coin',    text:'Your healing restores +2 more.' },
  { id:'keel',    name:'Ironwood Keel', motif:'anchor',  text:'+8 max Hull, and mend 8 now.' },
  { id:'feather', name:'Gull Feather',  motif:'sail',    text:'Draw back to 6 cards each turn.' },
  { id:'ink',     name:'Ledger Ink',    motif:'star',    text:'Every counter scores +25 extra.' },
  { id:'lantern', name:'Storm Lantern', motif:'lantern', text:'Surge multipliers grow by +0.3 each step.' },
];

// Five campaign harbors. ai weights steer the rival's open-hand choice.
export const RIVALS = [
  { name:'Pippa the Dock Rat', harbor:'Harbor 1 · Ratwharf', hp:38, power:1, second:false,
    suits:['leaf','compass'], hat:'cap', skin:'#e8b08a', coat:'#3f7a4e', quote:'“Nice deck. Shame if the rats read it.”',
    ai:{ aggression:0.7, guard:0.5, mend:0.4, cunning:0.8 } },
  { name:'Brother Salim, Salt Monk', harbor:'Harbor 2 · Salt Chapel', hp:48, power:1, second:false,
    suits:['leaf','tide'], hat:'hood', skin:'#c98a5a', coat:'#8a7a52', quote:'“The tide forgives. I keep accounts.”',
    ai:{ aggression:0.5, guard:0.9, mend:1.2, cunning:0.5 } },
  { name:'Captain Veska of the Red Sail', harbor:'Harbor 3 · Red Sail Roads', hp:58, power:2, second:false,
    suits:['ember','compass'], hat:'tricorn', skin:'#f0c8a0', coat:'#a32318', quote:'“Counter me, darling. I dare the wind.”',
    ai:{ aggression:1.3, guard:0.4, mend:0.3, cunning:0.9 } },
  { name:'The Ledger Widow', harbor:'Harbor 4 · Widow’s Counting House', hp:70, power:3, second:true,
    suits:['tide','ember'], hat:'veil', skin:'#e6d7c8', coat:'#2c2c3e', quote:'“Every name in my book is paid in full.”',
    ai:{ aggression:0.9, guard:0.8, mend:0.8, cunning:1.4 } },
  { name:'Admiral Monsoon', harbor:'Harbor 5 · The Monsoon Ledger', hp:84, power:3, second:true,
    suits:['compass','ember','tide'], hat:'admiral', skin:'#b87a4e', coat:'#173a5e', quote:'“I am the weather your charts warned of.”',
    ai:{ aggression:1.1, guard:0.9, mend:0.7, cunning:1.2 } },
];

export function effectText(card) {
  const parts = [];
  if (card.dmg) parts.push(`DMG ${card.dmg}${card.pierce ? ` (${card.pierce} pierce)` : ''}`);
  if (card.shield) parts.push(`Shield ${card.shield}`);
  if (card.heal) parts.push(`Heal ${card.heal}`);
  if (card.draw) parts.push(`Draw ${card.draw}`);
  if (card.wind) parts.push(`+${card.wind} Wind`);
  if (card.burn) parts.push(`Burn ${card.burn}`);
  if (card.soak) parts.push('Soak next hit');
  if (card.weaken) parts.push(`Weaken ${card.weaken}`);
  if (card.drain) parts.push('Drain');
  if (card.thorns) parts.push(`Thorns ${card.thorns}`);
  return parts.join(' · ');
}
