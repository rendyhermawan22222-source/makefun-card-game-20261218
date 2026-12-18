// art.js — every picture in the game is a hand-drawn inline SVG silhouette:
// card motifs, rival portraits with distinct hats, and the counter-wheel diagram.
import { SUITS, SUIT_ORDER } from './cards.js';

const MOTIFS = {
  pepper: '<path d="M30 14 q14 2 18 16 q3 16-10 30 q-6 6-12 2 q-8-6-4-24 q3-16 8-24z"/><path d="M30 14 q-2-8 6-11 q2 7-2 12z" fill="#35c759"/>',
  wave:   '<path d="M4 38 q10-16 22-8 q-8 2-8 10 q10-12 22-6 q-8 3-8 10 q10-10 20-4 l0 14 l-48 0z"/><circle cx="44" cy="14" r="6"/>',
  leaf:   '<path d="M32 4 q24 10 18 34 q-4 18-22 20 q-16-16-8-36 q4-12 12-18z"/><path d="M18 52 q10-26 26-40" stroke="#0d2b16" stroke-width="4" fill="none"/>',
  compass:'<circle cx="32" cy="32" r="26" fill="none" stroke-width="6" stroke="currentColor"/><path d="M32 10 l6 22 l-6 22 l-6-22z"/><path d="M10 32 l22-6 l22 6 l-22 6z" opacity=".65"/>',
  star:   '<path d="M32 2 l7 22 l23 0 l-18 14 l7 22 l-19-13 l-19 13 l7-22 l-18-14 l23 0z"/>',
  sail:   '<path d="M30 4 l0 50 l-20 0 q2-28 20-50z"/><path d="M36 12 l16 34 l-16 0z" opacity=".7"/><path d="M8 56 l48 0 l-7 8 l-34 0z"/>',
  ship:   '<path d="M28 4 l0 34 l-18 0 q3-22 18-34z"/><path d="M34 10 l15 28 l-15 0z" opacity=".7"/><path d="M4 42 l56 0 l-9 14 l-38 0z"/>',
  anchor: '<circle cx="32" cy="10" r="6" fill="none" stroke-width="6" stroke="currentColor"/><path d="M28 14 l8 0 l0 30 l14-8 q2 16-18 20 q-20-4-18-20 l14 8z"/>',
  lantern:'<path d="M24 4 l16 0 l3 8 l-22 0z"/><path d="M20 14 l24 0 l4 34 l-32 0z" opacity=".85"/><circle cx="32" cy="31" r="9" fill="#fff3b0"/><path d="M22 50 l20 0 l-3 10 l-14 0z"/>',
  coin:   '<circle cx="32" cy="32" r="27"/><circle cx="32" cy="32" r="20" fill="none" stroke="#7a5200" stroke-width="4"/><path d="M32 18 l4 9 l10 1 l-7 7 l2 10 l-9-5 l-9 5 l2-10 l-7-7 l10-1z" fill="#7a5200"/>',
  dagger: '<path d="M44 4 q10 14-2 30 l-16 16 l-6-6 l16-16 q8-12 8-24z"/><path d="M14 40 l10 10 l-8 8 l-10-10z"/>',
  shield: '<path d="M32 3 l24 8 q0 30-24 48 q-24-18-24-48z"/><path d="M32 11 l16 5 q0 22-16 35 q-16-13-16-35z" fill="#ffffff" opacity=".35"/>',
  kettle: '<path d="M14 26 q18-10 36 0 l4 26 q-22 10-44 0z"/><path d="M50 28 l12-8 q2 12-8 16z"/><path d="M22 18 q10-14 20 0" fill="none" stroke-width="6" stroke="currentColor"/>',
  vine:   '<path d="M14 60 q-6-30 14-40 q18-9 22 6 q3 13-10 15 q-11 2-12-8" fill="none" stroke-width="7" stroke="currentColor"/><circle cx="16" cy="52" r="7"/><circle cx="48" cy="14" r="6"/>',
  net:    '<path d="M8 8 l48 48 M56 8 l-48 48 M32 4 l0 56 M4 32 l56 0" stroke-width="5" stroke="currentColor" fill="none"/><circle cx="32" cy="32" r="8"/>',
  shell:  '<path d="M32 6 q28 8 24 30 q-3 20-24 22 q-21-2-24-22 q-4-22 24-30z"/><path d="M32 12 l0 40 M16 20 q6 16 8 34 M48 20 q-6 16-8 34" stroke="#0a3d66" stroke-width="4" fill="none"/>',
};

export function motifSVG(motif, color) {
  const body = MOTIFS[motif] || MOTIFS.star;
  return `<svg class="motif" viewBox="0 0 64 64" style="color:${color}" fill="${color}" aria-hidden="true">${body}</svg>`;
}

const HATS = {
  cap:     '<path d="M18 30 q14-18 28 0 l14 3 q-2 6-12 5 l-34 0 q-8-3 4-8z" fill="#274d31"/>',
  hood:    '<path d="M14 52 q-4-34 18-40 q22 6 18 40 l-9 0 q2-24-9-29 q-11 5-9 29z" fill="#6b5a38"/>',
  tricorn: '<path d="M8 34 q24-12 48 0 q-4 8-14 6 q-10-8-20 0 q-10 2-14-6z" fill="#3a1408"/><circle cx="32" cy="27" r="4" fill="#ffc93c"/>',
  veil:    '<path d="M16 20 q16-12 32 0 l4 34 q-20 8-40 0z" fill="#14141f" opacity=".88"/><circle cx="32" cy="16" r="5" fill="#c9b8ff"/>',
  admiral: '<path d="M16 32 q0-18 16-18 q16 0 16 18 l8 4 q-24 7-48 0z" fill="#0e2a47"/><path d="M16 32 q16 6 32 0 l0 5 q-16 6-32 0z" fill="#ffc93c"/>',
};

export function portraitSVG(rival) {
  return `<svg class="portrait" viewBox="0 0 64 72" aria-hidden="true">
    <path d="M8 72 q4-22 24-22 q20 0 24 22z" fill="${rival.coat}"/>
    <path d="M26 52 l6 10 l6-10 l-6-3z" fill="#f4ead2"/>
    <circle cx="32" cy="34" r="15" fill="${rival.skin}"/>
    <circle cx="26" cy="33" r="2.2" fill="#221a12"/><circle cx="38" cy="33" r="2.2" fill="#221a12"/>
    <path d="M26 42 q6 4 12 0" stroke="#221a12" stroke-width="2.4" fill="none" stroke-linecap="round"/>
    <g transform="translate(0,-10)">${HATS[rival.hat] || HATS.cap}</g>
  </svg>`;
}

// The counter wheel: four suit discs in a ring, arrows showing who beats whom.
export function counterWheelSVG(size = 118) {
  const pos = { ember:[50,17], leaf:[83,50], tide:[50,83], compass:[17,50] };
  const discs = SUIT_ORDER.map(id => {
    const s = SUITS[id], [x,y] = pos[id];
    return `<g><circle cx="${x}" cy="${y}" r="14" fill="${s.color}" stroke="#fff8e6" stroke-width="2.5"/>
      <text x="${x}" y="${y+6}" text-anchor="middle" font-size="16" font-weight="900" fill="#201409">${s.glyph}</text>
      <text x="${x}" y="${y+27}" text-anchor="middle" font-size="8.5" font-weight="800" fill="#fff3d6">${s.name.toUpperCase()}</text></g>`;
  }).join('');
  const arrows = SUIT_ORDER.map(id => {
    const [x1,y1] = pos[id], [x2,y2] = pos[SUITS[id].beats];
    const mx = (x1+x2)/2, my = (y1+y2)/2, dx = x2-x1, dy = y2-y1, len = Math.hypot(dx,dy);
    const ux = dx/len, uy = dy/len, px = -uy, py = ux;
    const tip = [mx+ux*7, my+uy*7], a = [mx-ux*5+px*5, my-uy*5+py*5], b = [mx-ux*5-px*5, my-uy*5-py*5];
    return `<polygon points="${tip} ${a} ${b}" fill="#ffe9a8"/>`;
  }).join('');
  return `<svg class="wheel" width="${size}" height="${size}" viewBox="-16 -8 132 118" aria-label="Counter wheel">${arrows}${discs}</svg>`;
}

export function harborBackdropSVG() {
  return `<svg class="backdrop" viewBox="0 0 1280 720" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <rect width="1280" height="720" fill="#0b2e3d"/>
    <circle cx="1160" cy="74" r="34" fill="#ffd97a"/><circle cx="1160" cy="74" r="52" fill="#ffd97a" opacity=".16"/>
    <path d="M0 470 q160-70 330-20 q190 55 360 0 q200-60 360-5 q140 45 230 10 l0 265 l-1280 0z" fill="#0e4a5e"/>
    <path d="M0 540 q200-55 400-10 q220 50 430 0 q240-55 450 5 l0 185 l-1280 0z" fill="#08303f"/>
    <g fill="#06222d"><path d="M120 470 l0-190 l90 190z"/><path d="M128 300 l70 150 l-70 0z" opacity=".8"/>
    <path d="M60 475 l230 0 l-35 42 l-160 0z"/><path d="M980 460 l0-150 l72 150z"/><path d="M930 465 l190 0 l-28 36 l-135 0z"/></g>
    <g stroke="#ffe9a8" stroke-width="3" opacity=".55"><path d="M180 600 q60-18 120 0"/><path d="M560 640 q70-20 140 0"/><path d="M900 600 q60-18 120 0"/></g>
  </svg>`;
}
