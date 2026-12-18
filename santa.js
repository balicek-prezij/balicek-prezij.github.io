"use strict";
// ============================================================
//  Santa v ročních obdobích (kreslený v SVG)
//  zima: klasika s dárkem · jaro: líhne se z vajíčka
//  léto: bikiny, kruh a drink · podzim: Santa houbař
// ============================================================

const SANTA_BARVY = {
  kuze: "#f7cfb0", tvare: "#f4a3a0", nos: "#e8857a", oci: "#3b2a24",
  cervena: "#d62828", cervena2: "#a61e1e", bila: "#ffffff", vousy: "#f4f1ec",
};

function santaHlava({ cepice = true, bryle = false, list = false, skorapka = false } = {}) {
  const B = SANTA_BARVY;
  let s = "";
  // obličej
  s += `<circle cx="100" cy="88" r="30" fill="${B.kuze}"/>`;
  s += `<circle cx="80" cy="96" r="6" fill="${B.tvare}" opacity=".75"/><circle cx="120" cy="96" r="6" fill="${B.tvare}" opacity=".75"/>`;
  // oči
  if (bryle) {
    s += `<rect x="76" y="77" width="21" height="14" rx="6" fill="#1b1b1f"/><rect x="103" y="77" width="21" height="14" rx="6" fill="#1b1b1f"/>`;
    s += `<path d="M97 82 h6" stroke="#1b1b1f" stroke-width="3"/><path d="M76 81 l-6 -3 M124 81 l6 -3" stroke="#1b1b1f" stroke-width="3" stroke-linecap="round"/>`;
    s += `<path d="M80 80 l5 0" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".7"/><path d="M107 80 l5 0" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".7"/>`;
  } else {
    s += `<path d="M84 86 q5 -6 10 0" stroke="${B.oci}" stroke-width="3.2" fill="none" stroke-linecap="round"/>`;
    s += `<path d="M106 86 q5 -6 10 0" stroke="${B.oci}" stroke-width="3.2" fill="none" stroke-linecap="round"/>`;
  }
  // vousy
  s += `<path d="M69 88 C 64 112, 70 134, 84 144 C 90 154, 110 154, 116 144 C 130 134, 136 112, 131 88 C 126 103, 114 110, 100 110 C 86 110, 74 103, 69 88 Z" fill="${B.vousy}"/>`;
  s += `<path d="M76 118 q6 8 12 4 M112 122 q6 4 12 -4 M92 136 q8 6 16 0" stroke="#e2ddd4" stroke-width="2" fill="none" stroke-linecap="round"/>`;
  // pusa + knír + nos
  s += `<path d="M94 107 q6 6 12 0" fill="#c4554f"/>`;
  s += `<path d="M100 101 C 92 94, 81 95, 78 104 C 87 108, 95 106, 100 101 Z" fill="${B.bila}"/>`;
  s += `<path d="M100 101 C 108 94, 119 95, 122 104 C 113 108, 105 106, 100 101 Z" fill="${B.bila}"/>`;
  s += `<circle cx="100" cy="96" r="5.5" fill="${B.nos}"/>`;
  // čepice
  if (cepice) {
    s += `<path d="M70 62 Q 80 20 118 22 Q 146 26 154 54 Q 136 40 126 42 Q 132 52 131 62 Z" fill="${B.cervena}"/>`;
    s += `<path d="M118 22 Q 146 26 154 54 Q 140 42 128 40 Z" fill="${B.cervena2}" opacity=".5"/>`;
    s += `<rect x="64" y="56" width="72" height="15" rx="7.5" fill="${B.bila}"/>`;
    s += `<circle cx="154" cy="56" r="9" fill="${B.bila}"/>`;
    if (list) {
      s += `<g transform="translate(84 40) rotate(-25)"><path d="M0 0 C 6 -10, 18 -10, 22 0 C 18 8, 6 8, 0 0 Z" fill="#e76f51"/><path d="M0 0 L 22 0" stroke="#9c3d22" stroke-width="1.5"/></g>`;
    }
  }
  if (skorapka) {
    s += `<g transform="rotate(-14 100 40)">
      <path d="M66 62 C 66 30, 84 10, 102 10 C 122 10, 138 30, 136 60 L 128 52 L 119 63 L 110 52 L 101 63 L 92 52 L 83 63 L 74 52 Z" fill="#ffd6e0"/>
      <path d="M72 34 q 10 -8 20 0 t 20 0 t 20 0" stroke="#74c69d" stroke-width="4" fill="none" stroke-linecap="round"/>
      <circle cx="86" cy="46" r="3.2" fill="#ffc857"/><circle cx="104" cy="48" r="3.2" fill="#ffc857"/><circle cx="121" cy="45" r="3.2" fill="#ffc857"/>
      <circle cx="96" cy="22" r="2.6" fill="#a2d2ff"/><circle cx="112" cy="24" r="2.6" fill="#a2d2ff"/>
    </g>`;
  }
  return s;
}

function santaKabat(barva = SANTA_BARVY.cervena) {
  return `
    <path d="M58 212 C 56 166, 72 136, 100 134 C 128 136, 144 166, 142 212 Z" fill="${barva}"/>
    <rect x="96" y="140" width="8" height="72" fill="${SANTA_BARVY.bila}" opacity=".9"/>
    <rect x="58" y="176" width="84" height="13" fill="#2b2b2b"/>
    <rect x="91" y="173" width="18" height="19" rx="3" fill="none" stroke="#ffc857" stroke-width="3.5"/>`;
}

const SANTOVE = {
  zima() {
    return `
      ${santaKabat()}
      <path d="M68 150 C 56 160, 50 172, 50 184" stroke="${SANTA_BARVY.cervena}" stroke-width="16" fill="none" stroke-linecap="round"/>
      <circle cx="50" cy="188" r="9" fill="#2b2b2b"/>
      ${santaHlava()}
      <g transform="translate(124 160) rotate(8)">
        <rect x="0" y="8" width="44" height="36" rx="4" fill="#ffc857"/>
        <rect x="-3" y="2" width="50" height="11" rx="3" fill="#f4a90a"/>
        <rect x="19" y="2" width="7" height="42" fill="${SANTA_BARVY.cervena}"/>
        <path d="M22 2 C 10 -12, 4 0, 22 2 C 40 0, 34 -12, 22 2 Z" fill="${SANTA_BARVY.cervena}"/>
      </g>
      <path d="M132 150 C 140 158, 142 164, 138 172" stroke="${SANTA_BARVY.cervena}" stroke-width="16" fill="none" stroke-linecap="round"/>
      <circle cx="136" cy="174" r="9" fill="#2b2b2b"/>`;
  },

  jaro() {
    return `
      <defs><clipPath id="skorapka-dole"><path d="M46 146 C 44 198, 70 220, 100 220 C 130 220, 156 198, 154 146 L 145 136 L 136 150 L 127 135 L 118 150 L 109 135 L 100 150 L 91 135 L 82 150 L 73 135 L 64 150 L 55 136 Z"/></clipPath></defs>
      <path d="M70 196 C 68 166, 78 142, 100 140 C 122 142, 132 166, 130 196 Z" fill="${SANTA_BARVY.cervena}"/>
      ${santaHlava({ cepice: false, skorapka: true })}
      <g clip-path="url(#skorapka-dole)">
        <rect x="40" y="120" width="120" height="110" fill="#ffd6e0"/>
        <path d="M40 168 q 10 -10 20 0 t 20 0 t 20 0 t 20 0 t 20 0 t 20 0" stroke="#74c69d" stroke-width="6" fill="none"/>
        <path d="M40 190 h 120" stroke="#a2d2ff" stroke-width="7"/>
        <circle cx="62" cy="180" r="4" fill="#ffc857"/><circle cx="84" cy="180" r="4" fill="#ffc857"/><circle cx="106" cy="180" r="4" fill="#ffc857"/><circle cx="128" cy="180" r="4" fill="#ffc857"/><circle cx="148" cy="180" r="4" fill="#ffc857"/>
        <circle cx="72" cy="204" r="3.5" fill="#ff8fab"/><circle cx="100" cy="206" r="3.5" fill="#ff8fab"/><circle cx="128" cy="204" r="3.5" fill="#ff8fab"/>
      </g>
      <circle cx="58" cy="144" r="9" fill="#2b2b2b"/><circle cx="142" cy="144" r="9" fill="#2b2b2b"/>
      <g transform="translate(166 170)">
        <ellipse cx="0" cy="10" rx="13" ry="11" fill="#ffd60a"/>
        <circle cx="2" cy="-6" r="9" fill="#ffd60a"/>
        <path d="M10 -6 l7 2 l-7 3 Z" fill="#f77f00"/>
        <circle cx="4" cy="-8" r="1.8" fill="#1b1b1f"/>
        <path d="M-8 8 q -6 -4 -2 4" stroke="#f4b400" stroke-width="3" fill="none" stroke-linecap="round"/>
        <path d="M-6 -14 q 2 -6 6 -2" stroke="#f4b400" stroke-width="2" fill="none" stroke-linecap="round"/>
      </g>`;
  },

  leto() {
    const B = SANTA_BARVY;
    const puntiky = (body) => body.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.4" fill="#fff"/>`).join("");
    return `
      <path d="M46 176 A 54 15 0 0 1 154 176" stroke="#fdf6ec" stroke-width="15" fill="none"/>
      <path d="M46 176 A 54 15 0 0 1 154 176" stroke="#ff6b35" stroke-width="15" fill="none" stroke-dasharray="22 20"/>
      <path d="M64 214 C 62 168, 76 138, 100 136 C 124 138, 138 168, 136 214 Z" fill="${B.kuze}"/>
      <path d="M97 170 q3 4 6 0" stroke="#d9a07f" stroke-width="2.5" fill="none" stroke-linecap="round"/>
      <!-- bikiny: spodní díl -->
      <path d="M66 192 L 134 192 L 120 212 Q 100 218 80 212 Z" fill="${B.cervena}"/>
      ${puntiky([[80, 198], [96, 202], [112, 198], [124, 197], [100, 211], [88, 208]])}
      <path d="M66 192 l-8 -3 M66 192 l-7 5 M134 192 l8 -3 M134 192 l7 5" stroke="${B.cervena}" stroke-width="3" stroke-linecap="round"/>
      <path d="M68 152 C 58 164, 54 172, 56 182" stroke="${B.kuze}" stroke-width="14" fill="none" stroke-linecap="round"/>
      ${santaHlava({ bryle: true })}
      <!-- bikiny: horní díl -->
      <path d="M72 158 L 120 158 M84 140 L 76 150 M116 140 L 124 150" stroke="${B.cervena}" stroke-width="2.5"/>
      <path d="M70 147 Q 71 163 88 163 Q 87 150 80 143 Z" fill="${B.cervena}"/>
      <path d="M130 147 Q 129 163 112 163 Q 113 150 120 143 Z" fill="${B.cervena}"/>
      ${puntiky([[77, 154], [83, 158], [123, 154], [117, 158]])}
      <path d="M46 176 A 54 15 0 0 0 154 176" stroke="#fdf6ec" stroke-width="15" fill="none"/>
      <path d="M46 176 A 54 15 0 0 0 154 176" stroke="#ff6b35" stroke-width="15" fill="none" stroke-dasharray="22 20" stroke-dashoffset="11"/>
      <!-- ruka s drinkem -->
      <path d="M132 150 C 146 142, 152 132, 152 122" stroke="${B.kuze}" stroke-width="14" fill="none" stroke-linecap="round"/>
      <g transform="translate(152 104) rotate(8)">
        <path d="M0 4 L 0 26" stroke="#e9f5f9" stroke-width="3"/>
        <path d="M-9 30 h18" stroke="#e9f5f9" stroke-width="3.5" stroke-linecap="round"/>
        <path d="M-17 -16 L 17 -16 L 0 6 Z" fill="#e9f5f9" opacity=".55"/>
        <path d="M-13 -11 L 13 -11 L 0 5 Z" fill="#ff6f91"/>
        <path d="M-13 -11 L 13 -11 L 9 -6 L -9 -6 Z" fill="#ffc857"/>
        <path d="M6 -14 L 16 -38" stroke="#2ec4b6" stroke-width="2.5" stroke-linecap="round"/>
        <circle cx="-14" cy="-16" r="6" fill="#ffd60a"/><circle cx="-14" cy="-16" r="3.5" fill="#fff3b0"/>
        <path d="M-4 -16 L -10 -36" stroke="#8a5a3b" stroke-width="1.6"/>
        <path d="M-24 -34 Q -10 -50 4 -36 Z" fill="#2ec4b6"/>
        <path d="M-17 -42 L -10 -36 M-6 -44 L -10 -36" stroke="#fff" stroke-width="1.5" opacity=".7"/>
      </g>`;
  },

  podzim() {
    const B = SANTA_BARVY;
    return `
      ${santaKabat()}
      <path d="M68 150 C 56 160, 50 172, 50 184" stroke="${B.cervena}" stroke-width="16" fill="none" stroke-linecap="round"/>
      <circle cx="50" cy="188" r="9" fill="#2b2b2b"/>
      ${santaHlava({ list: true })}
      <path d="M82 138 C 78 150, 74 162, 72 178 L 86 180 C 87 164, 90 152, 92 142 Z" fill="#e76f51"/>
      <path d="M79 152 l11 2 M76 164 l11 2" stroke="#e9c46a" stroke-width="4"/>
      <path d="M72 178 l-2 6 M77 179 l-1 6 M82 180 l0 6" stroke="#e76f51" stroke-width="2.5" stroke-linecap="round"/>
      <g transform="translate(122 158)">
        <path d="M6 14 C 6 -14, 50 -14, 50 14" stroke="#8a5a3b" stroke-width="5" fill="none"/>
        <rect x="15" y="2" width="9" height="16" rx="3" fill="#f1e3c8"/><ellipse cx="19.5" cy="2" rx="13" ry="9" fill="#7f4f24"/>
        <rect x="34" y="-4" width="9" height="20" rx="3" fill="#f1e3c8"/><ellipse cx="38.5" cy="-5" rx="14" ry="10" fill="#9c6644"/><ellipse cx="34" cy="-8" rx="4" ry="2" fill="#fff" opacity=".25"/>
        <path d="M0 16 L 56 16 L 50 46 L 6 46 Z" fill="#b5835a"/>
        <path d="M3 26 h 51 M5 36 h 47" stroke="#8a5a3b" stroke-width="2.5"/>
        <path d="M14 16 v 30 M28 16 v 30 M42 16 v 30" stroke="#8a5a3b" stroke-width="2" opacity=".6"/>
      </g>
      <g transform="translate(30 120) rotate(30)"><path d="M0 0 C 6 -10, 18 -10, 22 0 C 18 8, 6 8, 0 0 Z" fill="#f4a261"/></g>
      <g transform="translate(160 84) rotate(-40)"><path d="M0 0 C 6 -10, 18 -10, 22 0 C 18 8, 6 8, 0 0 Z" fill="#e76f51"/></g>`;
  },
};

function santaSVG(obdobi, trida = "") {
  return `<svg class="santa ${trida}" viewBox="20 0 170 222" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Santa">${(SANTOVE[obdobi] || SANTOVE.zima)()}</svg>`;
}
