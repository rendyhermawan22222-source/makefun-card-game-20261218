// art.js — every picture in MONSOON LEDGER is drawn here as inline SVG:
// 44 card illustrations (one motif scene per card, tinted by suit), five
// rival portraits, the counter-wheel diagram and the harbor skyline.
// No image files, no network: the table paints itself.
import { SUITS } from './cards.js';

const P = (d, fill, extra = '') => `<path d="${d}" fill="${fill}" ${extra}/>`;
const C = (cx, cy, r, fill, extra = '') => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${fill}" ${extra}/>`;

// One small scene per motif, drawn in a 100x74 box. Shapes are deliberately
// bold silhouettes so a card reads at thumbnail size.
const MOTIFS = {
  pepper: (a, b) => P('M30 18 Q70 10 74 40 Q76 64 44 70 Q58 44 44 30 Q34 20 30 18Z', a) + P('M30 18 Q36 6 48 6 Q40 14 38 20Z', b),
  cutlass: (a, b) => P('M22 62 Q60 58 82 14 Q84 44 52 60 Q34 68 22 62Z', '#e8eef2') + P('M18 58 L30 70 L22 76 L12 64Z', b) + C(16, 66, 5, a),
  bomb: (a, b) => C(50, 46, 24, '#2b2b33') + P('M42 26 Q50 12 64 12', 'none', `stroke="${a}" stroke-width="4" fill="none"`) + P('M64 4 L68 14 L78 10 L70 18 L80 22 L68 24 L70 34 L62 26 L54 32 L58 20 L48 18 L58 14Z', '#ffb02e'),
  lantern: (a, b) => P('M38 12 h24 l6 10 v30 l-6 10 h-24 l-6-10 v-30Z', a, 'opacity=".85"') + C(50, 37, 11, '#ffe9a8') + P('M50 12 V4 M34 68 h32', 'none', `stroke="${b}" stroke-width="4"`),
  hammer: (a, b) => P('M26 14 h44 v16 h-44Z', '#4a4a55') + P('M44 30 h9 l4 40 h-14Z', b) + P('M20 68 h60', 'none', `stroke="${a}" stroke-width="5"`),
  shield: (a, b) => P('M50 6 L80 16 V40 Q80 62 50 72 Q20 62 20 40 V16Z', a) + P('M50 14 L71 21 V40 Q71 56 50 64 Q29 56 29 40 V21Z', b) + C(50, 38, 8, '#ffe9a8'),
  sail: (a, b) => P('M50 6 V64', 'none', `stroke="${b}" stroke-width="4"`) + P('M52 10 Q84 30 54 52Z', a) + P('M48 16 Q22 32 46 50Z', '#f4ead2') + P('M24 64 h54 l-8 8 h-38Z', b),
  satchel: (a, b) => P('M28 28 h44 l6 40 h-56Z', b) + P('M28 28 Q50 12 72 28', 'none', `stroke="${a}" stroke-width="6" fill="none"`) + C(50, 48, 9, a),
  volcano: (a, b) => P('M14 70 L40 22 h20 L86 70Z', '#4a3530') + P('M40 22 Q50 34 60 22 Q56 44 50 52 Q44 40 40 22Z', a) + C(50, 12, 7, '#ffb02e') + C(34, 8, 4, '#ffb02e') + C(66, 6, 5, '#ffb02e'),
  spark: (a, b) => P('M52 4 L30 42 h16 L40 70 L72 30 H54Z', '#ffb02e') + C(24, 18, 3, a) + C(80, 52, 3, a),
  duelist: (a, b) => C(50, 20, 11, '#e8c39a') + P('M34 16 Q50 2 66 16 L62 22 Q50 14 38 22Z', b) + P('M36 70 Q38 38 50 34 Q62 38 64 70Z', a) + P('M62 44 L88 24', 'none', `stroke="#e8eef2" stroke-width="5" stroke-linecap="round"`),
  wave: (a, b) => P('M6 52 Q26 30 46 48 Q62 62 78 44 Q88 34 94 40 V70 H6Z', a) + P('M6 62 Q30 46 52 60 Q74 72 94 56 V70 H6Z', b, 'opacity=".8"') + C(76, 20, 10, '#fff3c4'),
  harpoon: (a, b) => P('M24 68 L72 16', 'none', `stroke="${b}" stroke-width="6" stroke-linecap="round"`) + P('M72 4 L84 20 L64 24Z', '#e8eef2') + P('M24 68 Q40 78 58 70', 'none', `stroke="${a}" stroke-width="3" fill="none"`),
  wall: (a, b) => P('M14 70 V26 Q32 12 50 26 Q68 12 86 26 V70Z', a) + P('M14 44 Q32 32 50 44 Q68 32 86 44', 'none', `stroke="#eaf7ff" stroke-width="5" fill="none"`) + P('M14 58 Q32 46 50 58 Q68 46 86 58', 'none', `stroke="${b}" stroke-width="5" fill="none"`),
  pearl: (a, b) => P('M16 52 Q50 78 84 52 Q78 30 50 30 Q22 30 16 52Z', b) + C(50, 40, 15, '#fdf6ec') + C(44, 34, 5, '#ffffff') + P('M16 52 Q50 20 84 52 Q50 38 16 52Z', a, 'opacity=".55"'),
  riptide: (a, b) => P('M50 66 Q14 66 16 40 Q18 16 48 16 Q74 16 72 38 Q70 56 50 54 Q34 52 36 38', 'none', `stroke="${a}" stroke-width="8" fill="none" stroke-linecap="round"`) + C(50, 38, 6, b),
  undertow: (a, b) => P('M10 22 Q30 8 50 20 Q70 32 90 18', 'none', `stroke="${a}" stroke-width="7" fill="none" stroke-linecap="round"`) + P('M10 44 Q30 30 50 42 Q70 54 90 40', 'none', `stroke="${b}" stroke-width="7" fill="none" stroke-linecap="round"`) + P('M44 56 L56 56 L50 70Z', a),
  anchor: (a, b) => C(50, 14, 8, 'none', `stroke="${b}" stroke-width="5" fill="none"`) + P('M50 22 V62 M30 34 h40', 'none', `stroke="${b}" stroke-width="7" stroke-linecap="round"`) + P('M22 48 Q26 70 50 70 Q74 70 78 48 L66 54 L78 40 M22 48 L34 54 L22 40', 'none', `stroke="${a}" stroke-width="6" fill="none" stroke-linecap="round"`),
  barrel: (a, b) => P('M30 12 h40 l4 56 h-48Z', b) + P('M28 28 h44 M27 52 h46', 'none', `stroke="${a}" stroke-width="5"`) + P('M38 6 q4 6 0 10 M56 4 q4 6 0 10', 'none', `stroke="#bfe6ff" stroke-width="4" fill="none" stroke-linecap="round"`),
  leviathan: (a, b) => P('M8 58 Q30 24 58 30 Q84 36 92 18 Q94 44 74 56 Q40 74 8 58Z', a) + C(74, 38, 4, '#fff') + P('M30 34 Q36 14 50 12 Q44 26 46 34Z', b) + P('M6 66 Q30 56 54 66 Q78 74 94 64', 'none', `stroke="${b}" stroke-width="5" fill="none"`),
  psalm: (a, b) => P('M28 14 h44 v52 h-44Z', '#f4ead2') + P('M28 14 h44 v10 h-44Z', a) + P('M36 36 h28 M36 46 h28 M36 56 h18', 'none', `stroke="${b}" stroke-width="4" stroke-linecap="round"`),
  bell: (a, b) => P('M50 10 Q72 22 72 48 L80 60 H20 L28 48 Q28 22 50 10Z', a) + C(50, 66, 6, b) + P('M14 70 Q32 60 50 70 Q68 78 86 68', 'none', `stroke="${b}" stroke-width="4" fill="none"`),
  vine: (a, b) => P('M20 72 Q24 36 52 34 Q84 32 78 12', 'none', `stroke="${a}" stroke-width="7" fill="none" stroke-linecap="round"`) + P('M36 44 Q22 30 10 38 Q20 54 36 44Z', b) + P('M62 30 Q54 12 40 14 Q46 32 62 30Z', b) + C(80, 12, 6, '#e4572e'),
  herb: (a, b) => P('M50 70 V34', 'none', `stroke="${b}" stroke-width="5"`) + P('M50 44 Q26 44 20 20 Q44 20 50 44Z', a) + P('M50 36 Q74 36 80 12 Q56 12 50 36Z', a) + P('M50 56 Q30 58 24 42 Q44 40 50 56Z', b, 'opacity=".7"'),
  thorns: (a, b) => P('M50 6 L80 16 V40 Q80 62 50 72 Q20 62 20 40 V16Z', b) + P('M34 30 l-8-12 M50 26 V10 M66 30 l8-12 M36 50 l-12 4 M64 50 l12 4', 'none', `stroke="${a}" stroke-width="5" stroke-linecap="round"`) + C(50, 40, 7, '#e4572e'),
  seeds: (a, b) => C(30, 30, 9, a) + C(56, 20, 8, b) + C(72, 42, 9, a) + C(42, 54, 8, b) + C(66, 64, 6, a) + P('M18 62 Q50 44 84 62', 'none', `stroke="${b}" stroke-width="4" fill="none"`),
  canopy: (a, b) => P('M50 72 V40', 'none', `stroke="${b}" stroke-width="7"`) + C(34, 30, 20, a) + C(62, 24, 22, a) + C(50, 38, 20, b, 'opacity=".85"') + C(38, 26, 3, '#e4572e') + C(64, 34, 3, '#e4572e'),
  blade: (a, b) => P('M50 4 Q64 30 56 54 L44 54 Q36 30 50 4Z', '#dfe9dd') + P('M44 54 h12 l2 14 h-16Z', b) + P('M50 14 Q56 32 50 48', 'none', `stroke="${a}" stroke-width="3" fill="none"`),
  garden: (a, b) => P('M14 70 Q20 44 38 50 Q44 30 62 40 Q82 34 86 70Z', b) + C(32, 40, 8, '#e4572e') + C(56, 30, 9, '#ffb02e') + C(74, 44, 7, '#e88bb0') + P('M24 16 q3 6 0 10 M48 10 q3 6 0 10 M72 16 q3 6 0 10', 'none', `stroke="#9fd4ff" stroke-width="4" stroke-linecap="round"`),
  roots: (a, b) => P('M50 6 V36 M50 36 Q34 44 28 66 M50 36 Q50 52 46 70 M50 36 Q66 44 72 66 M50 36 Q40 50 20 54 M50 36 Q62 50 82 54', 'none', `stroke="${b}" stroke-width="6" fill="none" stroke-linecap="round"`) + P('M50 20 Q30 22 24 6 Q44 4 50 20Z', a) + P('M50 16 Q70 18 76 2 Q56 0 50 16Z', a),
  orchid: (a, b) => C(50, 34, 10, '#f2c4d8') + P('M50 24 Q34 6 20 14 Q30 32 46 30Z', '#e88bb0') + P('M50 24 Q66 6 80 14 Q70 32 54 30Z', '#e88bb0') + P('M42 42 Q30 62 16 60 Q26 44 42 42Z', a) + P('M58 42 Q70 62 84 60 Q74 44 58 42Z', a) + P('M50 44 V72', 'none', `stroke="${b}" stroke-width="5"`),
  tea: (a, b) => P('M24 36 h52 l-6 28 h-40Z', '#f4ead2') + P('M76 42 Q90 44 84 56 Q80 64 70 60', 'none', `stroke="#f4ead2" stroke-width="6" fill="none"`) + P('M38 28 q4-8 0-14 M56 28 q4-8 0-14', 'none', `stroke="${a}" stroke-width="4" fill="none" stroke-linecap="round"`) + P('M20 70 h60', 'none', `stroke="${b}" stroke-width="5" stroke-linecap="round"`),
  fig: (a, b) => P('M50 70 V30', 'none', `stroke="${b}" stroke-width="9"`) + P('M50 44 Q26 40 20 18 Q46 16 50 44Z', a) + P('M50 36 Q74 32 80 10 Q54 8 50 36Z', a) + C(36, 58, 7, '#7a4a8c') + C(64, 54, 7, '#7a4a8c'),
  chart: (a, b) => P('M16 12 h68 v50 h-68Z', '#f4ead2') + P('M24 52 Q40 30 56 40 Q68 48 78 24', 'none', `stroke="${a}" stroke-width="4" fill="none" stroke-dasharray="6 5"`) + P('M74 16 l3 8 8 1-6 5 2 8-7-5-7 5 2-8-6-5 8-1Z', b),
  wind: (a, b) => P('M12 28 h52 Q78 28 76 16 Q74 6 62 10 M8 44 h66 Q88 44 86 56 Q84 66 72 62 M16 60 h34', 'none', `stroke="${a}" stroke-width="7" fill="none" stroke-linecap="round"`),
  coin: (a, b) => C(50, 38, 26, '#f2c14e') + C(50, 38, 20, 'none', `stroke="${b}" stroke-width="3" fill="none"`) + P('M50 24 v28 M40 32 q10-8 20 0 q-10 8-20 0', 'none', `stroke="${b}" stroke-width="4" fill="none"`),
  star: (a, b) => P('M50 2 L58 28 L86 28 L64 44 L72 72 L50 54 L28 72 L36 44 L14 28 L42 28Z', '#ffd94e') + C(50, 38, 7, b),
  ledger: (a, b) => P('M26 8 h48 v58 h-48Z', b) + P('M26 8 h10 v58 h-10Z', a) + P('M44 24 h22 M44 36 h22 M44 48 h14', 'none', `stroke="#f4ead2" stroke-width="4" stroke-linecap="round"`) + C(64, 56, 7, '#f2c14e'),
  astrolabe: (a, b) => C(50, 38, 28, 'none', `stroke="${a}" stroke-width="6" fill="none"`) + C(50, 38, 18, 'none', `stroke="${b}" stroke-width="3" fill="none"`) + P('M50 10 V66 M22 38 H78 M30 18 L70 58', 'none', `stroke="${a}" stroke-width="3"`) + C(50, 38, 5, '#ffd94e'),
  tax: (a, b) => P('M30 24 h40 l6 44 h-52Z', '#d9b878') + P('M30 24 Q50 10 70 24', 'none', `stroke="${b}" stroke-width="6" fill="none"`) + C(50, 46, 11, '#f2c14e') + P('M50 39 v14', 'none', `stroke="${b}" stroke-width="4"`),
  knot: (a, b) => P('M28 20 Q50 4 72 20 Q88 36 70 50 Q50 64 30 50 Q12 36 28 20Z', 'none', `stroke="${a}" stroke-width="8" fill="none"`) + P('M30 50 Q50 78 72 52', 'none', `stroke="${b}" stroke-width="8" fill="none" stroke-linecap="round"`),
  route: (a, b) => P('M12 62 Q36 62 40 40 Q44 18 70 16', 'none', `stroke="${a}" stroke-width="6" fill="none" stroke-dasharray="9 7" stroke-linecap="round"`) + C(12, 62, 7, b) + P('M70 2 l4 10 10 1-8 6 3 10-9-6-9 6 3-10-8-6 10-1Z', '#ffd94e'),
  manifest: (a, b) => P('M28 6 h44 v62 h-44Z', '#f4ead2') + P('M36 20 h28 M36 32 h28 M36 44 h20', 'none', `stroke="${b}" stroke-width="4" stroke-linecap="round"`) + C(62, 56, 9, a) + P('M58 56 l3 3 5-6', 'none', `stroke="#fff" stroke-width="3" fill="none"`),
  wager: (a, b) => P('M20 22 h34 v34 h-34Z', '#f4ead2') + C(30, 32, 4, b) + C(44, 46, 4, b) + P('M52 34 h30 v30 h-30Z', a) + C(67, 49, 5, '#fff'),
};

export function cardArt(card) {
  const suit = SUITS[card.suit];
  const gid = `g-${card.id}`;
  const draw = MOTIFS[card.motif] || MOTIFS.star;
  return `<svg viewBox="0 0 100 74" class="card-art" aria-hidden="true">
    <defs><linearGradient id="${gid}" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="${suit.sky[0]}"/><stop offset="1" stop-color="${suit.sky[1]}"/>
    </linearGradient></defs>
    <rect width="100" height="74" fill="url(#${gid})"/>
    <circle cx="84" cy="12" r="16" fill="#ffffff" opacity=".18"/>
    <path d="M0 66 Q25 56 50 66 Q75 74 100 64 V74 H0Z" fill="${suit.deep}" opacity=".35"/>
    ${draw(suit.color, suit.deep)}
  </svg>`;
}

// Rival portraits: same bold-silhouette language, hat and colours per rival.
export function portrait(rival, size = 92) {
  const [main, dark] = rival.colors;
  const hats = {
    cap: P('M28 34 Q50 14 72 34 L86 38 Q50 28 14 38Z', main),
    hood: P('M24 62 Q18 18 50 12 Q82 18 76 62 L64 62 Q68 30 50 26 Q32 30 36 62Z', main),
    tricorn: P('M12 36 Q50 10 88 36 Q66 26 50 30 Q34 26 12 36Z', dark) + C(50, 24, 6, '#f2c14e'),
    veil: P('M26 20 Q50 8 74 20 L78 74 Q50 62 22 74Z', dark, 'opacity=".88"') + C(50, 16, 6, '#f2c14e'),
    admiral: P('M24 32 h52 l-4-16 h-44Z', dark) + P('M18 36 h64', 'none', `stroke="#f2c14e" stroke-width="6" stroke-linecap="round"`) + C(50, 24, 5, '#f2c14e'),
  };
  return `<svg viewBox="0 0 100 100" width="${size}" height="${size}" class="portrait" aria-hidden="true">
    <rect width="100" height="100" rx="14" fill="${dark}"/>
    <circle cx="50" cy="42" r="34" fill="${main}" opacity=".35"/>
    <path d="M18 100 Q24 70 50 68 Q76 70 82 100Z" fill="${main}"/>
    <circle cx="50" cy="44" r="19" fill="#e8c39a"/>
    <circle cx="43" cy="43" r="2.6" fill="#221a12"/><circle cx="57" cy="43" r="2.6" fill="#221a12"/>
    <path d="M43 54 Q50 58 57 54" stroke="#8a5a34" stroke-width="3" fill="none" stroke-linecap="round"/>
    ${hats[rival.hat] || hats.cap}
  </svg>`;
}

export function heroPortrait(size = 72) {
  return `<svg viewBox="0 0 100 100" width="${size}" height="${size}" class="portrait" aria-hidden="true">
    <rect width="100" height="100" rx="14" fill="#173d33"/>
    <circle cx="50" cy="42" r="34" fill="#2e7d6b" opacity=".4"/>
    <path d="M18 100 Q24 70 50 68 Q76 70 82 100Z" fill="#2e7d6b"/>
    <circle cx="50" cy="44" r="19" fill="#f0cda6"/>
    <path d="M30 40 Q32 18 50 18 Q68 18 70 40 Q60 28 50 30 Q40 28 30 40Z" fill="#2b2118"/>
    <circle cx="43" cy="44" r="2.6" fill="#221a12"/><circle cx="57" cy="44" r="2.6" fill="#221a12"/>
    <path d="M43 55 Q50 59 57 55" stroke="#8a5a34" stroke-width="3" fill="none" stroke-linecap="round"/>
    <rect x="62" y="64" width="24" height="30" rx="3" fill="#c99327" transform="rotate(10 74 79)"/>
  </svg>`;
}

// The counter wheel, printed on the table: Ember>Leaf>Tide>Compass>Ember.
export function counterWheel() {
  const order = ['ember', 'leaf', 'tide', 'compass'];
  const pos = [[50, 12], [88, 50], [50, 88], [12, 50]];
  const nodes = order.map((k, i) => {
    const s = SUITS[k];
    return `<g><circle cx="${pos[i][0]}" cy="${pos[i][1]}" r="13" fill="${s.color}"/>
      <text x="${pos[i][0]}" y="${pos[i][1] + 5}" text-anchor="middle" font-size="14" fill="#fff">${s.glyph}</text></g>`;
  }).join('');
  return `<svg viewBox="0 0 100 100" class="wheel" aria-label="Counter wheel: Ember beats Leaf, Leaf beats Tide, Tide beats Compass, Compass beats Ember">
    <circle cx="50" cy="50" r="38" fill="none" stroke="#ffffff55" stroke-width="3" stroke-dasharray="5 5"/>
    <text x="50" y="47" text-anchor="middle" font-size="11" fill="#ffe9a8" font-weight="bold">COUNTER</text>
    <text x="50" y="61" text-anchor="middle" font-size="10" fill="#ffffffcc">+4 &amp; halve</text>
    ${nodes}</svg>`;
}

// Harbor skyline behind the title: masts, domes, a volcano, rain.
export function skyline() {
  return `<svg viewBox="0 0 1280 300" class="skyline" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
    <path d="M880 300 L1020 90 L1160 300Z" fill="#1d2b3a"/>
    <path d="M1002 128 L1020 90 L1038 128 Q1020 142 1002 128Z" fill="#e4572e"/>
    <g fill="#14222f">
      <rect x="60" y="190" width="120" height="110"/><path d="M50 192 L120 140 L190 192Z"/>
      <rect x="230" y="215" width="90" height="85"/><circle cx="275" cy="205" r="34"/>
      <rect x="380" y="175" width="70" height="125"/><path d="M370 178 L415 120 L460 178Z"/>
      <rect x="560" y="220" width="140" height="80"/><path d="M548 222 L630 168 L712 222Z"/>
      <rect x="760" y="200" width="80" height="100"/><circle cx="800" cy="192" r="28"/>
    </g>
    <g stroke="#0e1a26" stroke-width="7"><path d="M500 300 V120"/><path d="M730 300 V100"/><path d="M180 300 V150"/></g>
    <path d="M502 126 L566 210 L502 210Z" fill="#e8dcc0" opacity=".85"/>
    <path d="M728 108 L664 200 L728 200Z" fill="#d8c8a4" opacity=".8"/>
    <g fill="#ffd94e">
      <circle cx="100" cy="230" r="5"/><circle cx="140" cy="252" r="5"/><circle cx="275" cy="240" r="5"/>
      <circle cx="415" cy="220" r="5"/><circle cx="610" cy="252" r="5"/><circle cx="660" cy="238" r="5"/>
      <circle cx="800" cy="238" r="5"/><circle cx="500" cy="250" r="4"/><circle cx="730" cy="232" r="4"/>
    </g>
    <rect y="292" width="1280" height="8" fill="#0a141f"/>
  </svg>`;
}
