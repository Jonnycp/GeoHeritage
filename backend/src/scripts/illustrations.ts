/**
 * Illustrazioni SVG in stile Figma (cielo, sole, edifici a blocchi) generate per i dati demo.
 * Gli enti reali caricheranno le proprie foto dall'area ente.
 */
const PALETTES: Record<string, { sky: [string, string]; ground: string; walls: string[]; roof: string }> = {
  square: { sky: ["#bfe3ee", "#ddf5ef"], ground: "#cfe9b8", walls: ["#f6d6a8", "#f2b8a0", "#c9d8f2"], roof: "#de7a54" },
  arch: { sky: ["#ffe3b3", "#fff4dc"], ground: "#e9dcc0", walls: ["#f4e1c1", "#e8c79f", "#f6e5cb"], roof: "#d9691f" },
  basilica: { sky: ["#bfe3ee", "#e9f7f3"], ground: "#d7ecc4", walls: ["#f6e5cb", "#e8c79f", "#f1d3ae"], roof: "#c96a21" },
  cathedral: { sky: ["#d9d3f5", "#f1eefc"], ground: "#d7ecc4", walls: ["#efe3d0", "#d4c4ae", "#e6d6bf"], roof: "#8c5a2b" },
  castle: { sky: ["#c4e0f0", "#e6f3f8"], ground: "#cde7b3", walls: ["#d6d0c4", "#bdb4a5", "#cfc6b5"], roof: "#6b4a2b" },
  campus: { sky: ["#c9ecdf", "#eefaf5"], ground: "#cfe9b8", walls: ["#f6f0e2", "#e0e8f2", "#f2dcc4"], roof: "#22b8a5" },
};

export function landmarkSvg(type: string, seed = 0) {
  const p = PALETTES[type] ?? PALETTES.square!;
  const w = p.walls;
  const sunX = 300 + (seed % 3) * 18;
  const main: Record<string, string> = {
    square: `<rect x="140" y="120" width="130" height="90" fill="${w[0]}"/><polygon points="132,120 205,88 278,120" fill="${p.roof}"/><path d="M160 210v-34a12 12 0 0 1 24 0v34zM193 210v-34a12 12 0 0 1 24 0v34zM226 210v-34a12 12 0 0 1 24 0v34z" fill="#8c5a2b" opacity=".75"/>`,
    arch: `<rect x="90" y="110" width="60" height="100" fill="${w[0]}"/><rect x="250" y="110" width="60" height="100" fill="${w[1]}"/><rect x="145" y="95" width="110" height="115" fill="${w[2]}"/><polygon points="138,95 200,68 262,95" fill="${p.roof}"/><path d="M168 210v-50a32 32 0 0 1 64 0v50z" fill="#7d5636"/>`,
    basilica: `<rect x="120" y="70" width="36" height="140" fill="${w[1]}"/><rect x="244" y="70" width="36" height="140" fill="${w[1]}"/><polygon points="116,70 138,46 160,70" fill="${p.roof}"/><polygon points="240,70 262,46 284,70" fill="${p.roof}"/><rect x="152" y="100" width="96" height="110" fill="${w[0]}"/><polygon points="146,100 200,72 254,100" fill="${p.roof}"/><circle cx="200" cy="125" r="12" fill="#7d5636"/><path d="M184 210v-34a16 16 0 0 1 32 0v34z" fill="#7d5636"/>`,
    cathedral: `<rect x="140" y="95" width="110" height="115" fill="${w[0]}"/><polygon points="132,95 195,55 258,95" fill="${p.roof}"/><circle cx="195" cy="125" r="17" fill="${w[1]}" stroke="#7d5636" stroke-width="5"/><path d="M180 210v-32a15 15 0 0 1 30 0v32z" fill="#7d5636"/><rect x="250" y="60" width="34" height="150" fill="${w[2]}"/><polygon points="246,60 267,34 288,60" fill="${p.roof}"/>`,
    castle: `<rect x="110" y="85" width="46" height="125" fill="${w[1]}"/><rect x="244" y="85" width="46" height="125" fill="${w[1]}"/><rect x="150" y="110" width="100" height="100" fill="${w[0]}"/><g fill="${w[2]}"><rect x="110" y="72" width="12" height="13"/><rect x="127" y="72" width="12" height="13"/><rect x="144" y="72" width="12" height="13"/><rect x="244" y="72" width="12" height="13"/><rect x="261" y="72" width="12" height="13"/><rect x="278" y="72" width="12" height="13"/></g><path d="M178 210v-40a22 22 0 0 1 44 0v40z" fill="#6b4a2b"/>`,
    campus: `<rect x="110" y="110" width="180" height="100" rx="4" fill="${w[0]}"/><polygon points="100,110 200,70 300,110" fill="${p.roof}"/><g fill="${w[1]}"><rect x="128" y="122" width="14" height="80"/><rect x="164" y="122" width="14" height="80"/><rect x="222" y="122" width="14" height="80"/><rect x="258" y="122" width="14" height="80"/></g><rect x="188" y="160" width="24" height="50" fill="#16384a" opacity=".7"/>`,
  };
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 260" width="800" height="520">
<defs><linearGradient id="s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${p.sky[0]}"/><stop offset="1" stop-color="${p.sky[1]}"/></linearGradient></defs>
<rect width="400" height="260" fill="url(#s)"/><circle cx="${sunX}" cy="58" r="26" fill="#f9c835"/>
<ellipse cx="70" cy="60" rx="38" ry="12" fill="#fff" opacity=".6"/><ellipse cx="230" cy="40" rx="30" ry="9" fill="#fff" opacity=".5"/>
<rect x="0" y="205" width="400" height="55" fill="${p.ground}"/>
<rect x="20" y="150" width="50" height="60" fill="${w[2]}" opacity=".8"/><rect x="330" y="140" width="52" height="70" fill="${w[1]}" opacity=".8"/>
${main[type] ?? main.square}
</svg>`;
}
