// 月光图书馆 · 场景绘制（SVG）
const Scenes = (() => {
  const BOOK_HEX = { red: '#e8455c', orange: '#ff9a3c', yellow: '#ffcf33', green: '#5cbf6a', blue: '#4f8fe0', purple: '#a17ee0' };
  const BAR_HEX = ['#e8455c', '#ff9a3c', '#ffcf33', '#5cbf6a', '#4f8fe0', '#a17ee0'];
  // 星星板：前 7 颗是北斗七星（勺柄 3 颗 + 勺口 4 颗），后 5 颗是干扰星
  const STARS = [
    [38, 48], [86, 64], [128, 88], [164, 116], [176, 172], [252, 178], [258, 118],
    [214, 40], [96, 158], [44, 190], [276, 52], [140, 208]
  ];
  const DIPPER = [0, 1, 2, 3, 4, 5, 6];
  const DIPPER_LINES = [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 3]];
  const MOON_ANS = [2, 0, 3, 1];

  const rep = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join('');
  const hs = (id, inner, label) => `<g class="hs" data-hs="${id}"><title>${label}</title>${inner}</g>`;
  const pad = (x, y, w, h) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="rgba(0,0,0,0)"/>`;
  function seeded(seed) { let s = seed; return () => { s = (s * 9301 + 49297) % 233280; return s / 233280; }; }

  function moon(phase, r, cx = 0, cy = 0) {
    const dark = '#2c3160', lit = '#fff1b8';
    let s = `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${phase === 2 ? lit : dark}" stroke="#c9c2e6" stroke-width="1.5"/>`;
    if (phase === 1) s += `<path d="M${cx},${cy - r} A${r},${r} 0 0 1 ${cx},${cy + r} Z" fill="${lit}"/>`;
    if (phase === 3) s += `<path d="M${cx},${cy - r} A${r},${r} 0 0 0 ${cx},${cy + r} Z" fill="${lit}"/>`;
    return s;
  }

  function cat(x, y, s = 1) {
    return hs('cat', `<g transform="translate(${x},${y}) scale(${s})">
      ${pad(-30, -84, 80, 92)}
      <path class="cat-tail" d="M20,-6 C46,-10 50,-40 36,-50" stroke="#1b1b2a" stroke-width="7" fill="none" stroke-linecap="round"/>
      <ellipse cx="0" cy="-20" rx="24" ry="22" fill="#1b1b2a"/>
      <circle cx="0" cy="-52" r="18" fill="#1b1b2a"/>
      <path d="M-16,-60 L-14,-80 L-2,-66 Z M16,-60 L14,-80 L2,-66 Z" fill="#1b1b2a"/>
      <path d="M-12,-62 L-12,-74 L-5,-65Z M12,-62 L12,-74 L5,-65Z" fill="#f2a0b5"/>
      <ellipse cx="-7" cy="-54" rx="4.5" ry="5.5" fill="#ffd23f"/><ellipse cx="7" cy="-54" rx="4.5" ry="5.5" fill="#ffd23f"/>
      <ellipse class="cat-eye" cx="-7" cy="-54" rx="1.5" ry="4.2" fill="#1b1b2a"/><ellipse class="cat-eye" cx="7" cy="-54" rx="1.5" ry="4.2" fill="#1b1b2a"/>
      <path d="M-2.5,-46 L2.5,-46 L0,-43Z" fill="#f2a0b5"/>
      <path d="M-14,-6 v8 M-5,-4 v8 M5,-4 v8 M14,-6 v8" stroke="#1b1b2a" stroke-width="6" stroke-linecap="round"/>
      <path d="M-12,-36 Q0,-30 12,-36" stroke="#e8455c" stroke-width="3" fill="none"/><circle cx="0" cy="-32" r="3.5" fill="#ffd23f"/>
    </g>`, '墨墨');
  }

  function decorRow(x0, yb, n, rnd, maxX) {
    const cols = ['#7a5c8a', '#5c7a8a', '#8a6a5c', '#6a8a5c', '#8a5c6a', '#5c5c8a', '#9a8a6a'];
    let x = x0, s = '';
    for (let i = 0; i < n && x < maxX - 14; i++) {
      const w = 15 + Math.floor(rnd() * 9), h = 48 + Math.floor(rnd() * 22), c = cols[Math.floor(rnd() * cols.length)];
      s += `<rect x="${x}" y="${yb - h}" width="${w}" height="${h}" fill="${c}" stroke="rgba(0,0,0,.25)"/><rect x="${x}" y="${yb - h + 8}" width="${w}" height="3" fill="rgba(255,255,255,.25)"/>`;
      x += w + 2;
    }
    return s;
  }

  function wallDots(color, step, y1) {
    let s = '';
    for (let y = 30; y < y1; y += step) for (let x = (y / step) % 2 ? step / 2 : 0; x < 1000; x += step) s += `<circle cx="${x}" cy="${y}" r="2" fill="${color}"/>`;
    return s;
  }

  // ---------- 阅览室 ----------
  function reading(S) {
    const f = S.f, rnd = seeded(7);
    const hand = (deg, len, w) => `<line x1="0" y1="0" x2="${(Math.sin(deg * Math.PI / 180) * len).toFixed(1)}" y2="${(-Math.cos(deg * Math.PI / 180) * len).toFixed(1)}" stroke="#3a2a2a" stroke-width="${w}" stroke-linecap="round"/>`;
    const keyBooks = S.books.map((c, i) => `<rect x="${296 + i * 29}" y="204" width="24" height="66" rx="2" fill="${BOOK_HEX[c]}" stroke="rgba(0,0,0,.3)"/><rect x="${296 + i * 29}" y="214" width="24" height="4" fill="rgba(255,255,255,.45)"/><rect x="${296 + i * 29}" y="254" width="24" height="3" fill="rgba(0,0,0,.2)"/>`).join('');
    return `<svg viewBox="0 0 1000 600" class="scene-svg">
    <defs>
      <linearGradient id="gWall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#232651"/><stop offset="1" stop-color="#383672"/></linearGradient>
      <linearGradient id="gFloor" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5b4036"/><stop offset="1" stop-color="#3a2721"/></linearGradient>
      <linearGradient id="gBeam" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#dfe6ff" stop-opacity=".22"/><stop offset="1" stop-color="#dfe6ff" stop-opacity="0"/></linearGradient>
      <radialGradient id="gLamp"><stop offset="0" stop-color="#ffd98a" stop-opacity=".5"/><stop offset="1" stop-color="#ffd98a" stop-opacity="0"/></radialGradient>
    </defs>
    <rect width="1000" height="470" fill="url(#gWall)"/>
    ${wallDots('rgba(255,255,255,.05)', 60, 420)}
    <rect y="430" width="1000" height="40" fill="#2d2b5c"/>
    <rect y="470" width="1000" height="130" fill="url(#gFloor)"/>
    ${[500, 535, 572].map(y => `<line x1="0" y1="${y}" x2="1000" y2="${y}" stroke="rgba(0,0,0,.2)" stroke-width="2"/>`).join('')}
    <circle cx="735" cy="300" r="170" fill="url(#gLamp)" pointer-events="none"/>
    ${hs('window', `<path d="M60,300 V160 A85,85 0 0 1 230,160 V300 Z" fill="#141838" stroke="#8a6a4a" stroke-width="8"/>
      <circle cx="185" cy="140" r="44" fill="#fff3c4" opacity=".15"/><circle cx="185" cy="140" r="28" fill="#fff3c4"/>
      ${[[90, 130], [110, 250], [200, 260], [120, 180], [215, 205]].map(([x, y]) => `<circle class="twinkle" cx="${x}" cy="${y}" r="2" fill="#fff"/>`).join('')}
      <line x1="145" y1="80" x2="145" y2="300" stroke="#8a6a4a" stroke-width="5"/><line x1="64" y1="215" x2="226" y2="215" stroke="#8a6a4a" stroke-width="5"/>
      <rect x="48" y="298" width="194" height="14" rx="3" fill="#9a7552"/>`, '窗户')}
    <polygon points="64,312 226,312 470,600 150,600" fill="url(#gBeam)" pointer-events="none"/>
    ${hs('shelf', `<rect x="270" y="80" width="215" height="385" rx="6" fill="#6e4b3a" stroke="#4a3026" stroke-width="3"/>
      <rect x="284" y="94" width="187" height="360" fill="#3c2924"/>
      ${[180, 270, 360].map(y => `<rect x="280" y="${y}" width="195" height="10" fill="#7d5644"/>`).join('')}
      ${decorRow(288, 180, 10, rnd, 470)}${keyBooks}${decorRow(288, 360, 10, rnd, 470)}${decorRow(288, 452, 5, rnd, 405)}
      <rect x="415" y="402" width="50" height="50" fill="${f.booksSolved ? '#1a100c' : '#5a3b2e'}" stroke="#4a3026" stroke-width="2"/>
      ${f.booksSolved ? '<polygon points="415,402 398,410 398,446 415,452" fill="#6e4b3a" stroke="#4a3026"/>' : '<circle cx="456" cy="427" r="3" fill="#d9a441"/>'}`, '书架')}
    ${hs('clock', `<g transform="translate(620,150)"><line x1="0" y1="0" x2="0" y2="92" stroke="#7a5240" stroke-width="4"/><circle cy="96" r="11" fill="#d9a441"/>
      <circle r="54" fill="#8a5a3a"/><circle r="46" fill="#f6ecd2"/>
      ${rep(12, i => { const a = i * 30 * Math.PI / 180; return `<line x1="${(Math.sin(a) * 38).toFixed(1)}" y1="${(-Math.cos(a) * 38).toFixed(1)}" x2="${(Math.sin(a) * 43).toFixed(1)}" y2="${(-Math.cos(a) * 43).toFixed(1)}" stroke="#5a4040" stroke-width="2"/>`; })}
      <text x="0" y="-26" class="clock-num">12</text><text x="30" y="5" class="clock-num">3</text><text x="0" y="36" class="clock-num">6</text><text x="-30" y="5" class="clock-num">9</text>
      ${hand(217.5, 24, 5)}${hand(90, 36, 3)}<circle r="4" fill="#3a2a2a"/></g>`, '老钟')}
    <rect x="505" y="340" width="285" height="16" rx="4" fill="#82584a"/>
    <rect x="525" y="356" width="245" height="96" fill="#6b4636"/>
    <rect x="530" y="452" width="14" height="18" fill="#5a3a2c"/><rect x="751" y="452" width="14" height="18" fill="#5a3a2c"/>
    ${hs('drawer', f.drawerOpen
      ? `<rect x="560" y="374" width="120" height="40" fill="#1e130e"/><rect x="552" y="408" width="136" height="30" rx="3" fill="#7d5444" stroke="#4a3026" stroke-width="2"/><circle cx="620" cy="423" r="5" fill="#d9a441"/>`
      : `${pad(550, 364, 140, 60)}<rect x="560" y="374" width="120" height="40" rx="3" fill="#7d5444" stroke="#4a3026" stroke-width="2"/><circle cx="600" cy="394" r="5" fill="#d9a441"/><rect x="628" y="384" width="40" height="20" rx="3" fill="#2d2420"/>${[0, 1, 2].map(i => `<text x="${636 + i * 12}" y="399" class="dial">?</text>`).join('')}`, '抽屉')}
    ${hs('lamp', `${pad(695, 240, 80, 104)}<ellipse cx="735" cy="338" rx="22" ry="5" fill="#c9a26a"/><line x1="735" y1="338" x2="735" y2="282" stroke="#c9a26a" stroke-width="4"/><polygon points="703,286 767,286 752,250 718,250" fill="#f2c26b" stroke="#d9a441"/>`, '台灯')}
    ${hs('note', `${pad(565, 300, 105, 42)}<g transform="rotate(-5 612 332)"><rect x="586" y="324" width="56" height="15" fill="#fffbe8" stroke="#d8cfb0"/><line x1="591" y1="329" x2="634" y2="329" stroke="#b8ad95"/><line x1="591" y1="334" x2="624" y2="334" stroke="#b8ad95"/></g>`, '便条')}
    ${hs('globe', `<g transform="translate(834,462) scale(.8) translate(-870,-462)">${pad(812, 268, 116, 202)}<ellipse cx="870" cy="462" rx="34" ry="8" fill="#4a3026"/><rect x="865" y="372" width="10" height="90" fill="#8a6a4a"/>
      <path d="M810,325 A60,60 0 0 0 930,325" fill="none" stroke="#c9a26a" stroke-width="5"/>
      <circle cx="870" cy="320" r="48" fill="#4f8fc8"/>
      <path d="M840,296 q12,-14 26,-4 q10,10 -2,20 q-14,6 -24,-16z" fill="#7cc47a"/><path d="M878,326 q16,-6 22,8 q2,16 -12,20 q-14,-10 -10,-28z" fill="#7cc47a"/><path d="M838,334 q8,-4 14,4 q-2,10 -12,6z" fill="#7cc47a"/>
      <path d="M822,320 Q870,334 918,320" stroke="#fff" stroke-opacity=".55" fill="none" stroke-width="1.5"/></g>`, '地球仪')}
    ${hs('trash', `${pad(738, 408, 54, 64)}<path d="M746,428 L786,428 L780,470 L752,470 Z" fill="#6c7a8c" stroke="#4c5a6c"/><circle cx="766" cy="424" r="10" fill="#f3efe2" stroke="#cfc6b0"/>`, '垃圾桶')}
    ${hs('plant', `${pad(204, 382, 58, 90)}<path d="M210,432 L254,432 L248,470 L216,470Z" fill="#c9734f"/><ellipse cx="220" cy="416" rx="9" ry="20" fill="#5ba86a" transform="rotate(-25 220 416)"/><ellipse cx="244" cy="414" rx="9" ry="21" fill="#4f9a5e" transform="rotate(25 244 414)"/><ellipse cx="232" cy="406" rx="8" ry="24" fill="#6bbf78"/>`, '盆栽')}
    <text x="937" y="128" class="plaque">绘本角</text>
    ${hs('door', f.doorOpen
      ? `<rect x="880" y="140" width="105" height="325" fill="#ffcf8a"/><rect x="880" y="140" width="105" height="325" fill="none" stroke="#4a3026" stroke-width="6"/><polygon points="880,140 912,156 912,450 880,465" fill="#7a4e3a"/>`
      : `<rect x="880" y="140" width="105" height="325" rx="4" fill="#7a4e3a" stroke="#4a3026" stroke-width="6"/><rect x="895" y="160" width="75" height="120" rx="4" fill="none" stroke="#5e3a2a" stroke-width="3"/><rect x="895" y="300" width="75" height="140" rx="4" fill="none" stroke="#5e3a2a" stroke-width="3"/><circle cx="900" cy="296" r="6" fill="#d9a441"/><path d="M898,306 l4,0 l1,10 l-6,0z" fill="#2a1a12"/>`, '门')}
    ${cat(105, 300, 0.8)}
  </svg>`;
  }

  // ---------- 绘本角 ----------
  function picture(S) {
    const f = S.f;
    const animals = [
      `<circle cx="0" cy="4" r="22" fill="#a8704a"/><circle cx="-16" cy="-14" r="8" fill="#a8704a"/><circle cx="16" cy="-14" r="8" fill="#a8704a"/><ellipse cx="0" cy="12" rx="10" ry="8" fill="#e0b48a"/><circle cx="0" cy="8" r="3" fill="#3a2a2a"/><circle cx="-8" cy="-2" r="2.5" fill="#3a2a2a"/><circle cx="8" cy="-2" r="2.5" fill="#3a2a2a"/>`,
      `<circle cx="0" cy="4" r="21" fill="#f2a65a"/><path d="M-18,-6 L-14,-26 L-4,-14Z M18,-6 L14,-26 L4,-14Z" fill="#f2a65a"/><circle cx="-8" cy="0" r="2.5" fill="#3a2a2a"/><circle cx="8" cy="0" r="2.5" fill="#3a2a2a"/><path d="M-3,8 L3,8 L0,11Z" fill="#e07aa0"/><path d="M-20,8 h10 M10,8 h10" stroke="#8a5a3a"/>`,
      `<ellipse cx="-8" cy="-22" rx="6" ry="18" fill="#f4f0ea"/><ellipse cx="8" cy="-22" rx="6" ry="18" fill="#f4f0ea"/><ellipse cx="-8" cy="-22" rx="3" ry="12" fill="#f6b7c8"/><ellipse cx="8" cy="-22" rx="3" ry="12" fill="#f6b7c8"/><circle cx="0" cy="8" r="19" fill="#f4f0ea"/><circle cx="-7" cy="4" r="2.5" fill="#3a2a2a"/><circle cx="7" cy="4" r="2.5" fill="#3a2a2a"/><path d="M-3,11 L3,11 L0,14Z" fill="#e07aa0"/>`,
      `<circle cx="0" cy="4" r="20" fill="#7db9ff"/><ellipse cx="6" cy="10" rx="10" ry="7" fill="#5f9ae6"/><path d="M-20,2 L-32,6 L-20,10Z" fill="#ffb347"/><circle cx="-8" cy="-2" r="3" fill="#3a2a2a"/><path d="M-4,-16 q4,-10 10,-4" stroke="#5f9ae6" stroke-width="3" fill="none"/>`
    ];
    return `<svg viewBox="0 0 1000 600" class="scene-svg">
    <defs>
      <linearGradient id="gWall2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3a2a5c"/><stop offset="1" stop-color="#4f3b78"/></linearGradient>
      <linearGradient id="gFloor2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6a4a3c"/><stop offset="1" stop-color="#47302a"/></linearGradient>
      <radialGradient id="gWarm"><stop offset="0" stop-color="#ffcf8a" stop-opacity=".28"/><stop offset="1" stop-color="#ffcf8a" stop-opacity="0"/></radialGradient>
    </defs>
    <rect width="1000" height="470" fill="url(#gWall2)"/>
    ${wallDots('rgba(255,200,230,.08)', 50, 460)}
    <rect width="1000" height="40" fill="#2a1f45"/>
    <path d="M0,58 Q125,82 250,58 T500,58 T750,58 T1000,58" fill="none" stroke="#2a1f45" stroke-width="2"/>
    ${rep(20, i => `<circle class="twinkle" style="animation-delay:${(i % 5) * 0.3}s" cx="${25 + i * 50}" cy="${64 + Math.abs(Math.sin(i * Math.PI / 5)) * 14}" r="5" fill="${['#ffd98a', '#ffb3c7', '#bfe3ff', '#c6f0d8'][i % 4]}"/>`)}
    <rect y="470" width="1000" height="130" fill="url(#gFloor2)"/>
    <circle cx="480" cy="300" r="380" fill="url(#gWarm)" pointer-events="none"/>
    ${hs('paintings', pad(56, 90, 374, 100) + animals.map((a, i) => `<g transform="translate(${100 + i * 95},140)"><rect x="-42" y="-48" width="84" height="96" rx="4" fill="#c9a26a" stroke="#8a6a4a" stroke-width="2"/><rect x="-34" y="-40" width="68" height="80" fill="#fdf3e1"/><g transform="translate(0,6)">${a}</g></g>`).join(''), '四幅画')}
    ${hs('xylo', `${pad(70, 300, 330, 170)}<rect x="70" y="390" width="330" height="12" rx="3" fill="#b07a52"/><rect x="85" y="402" width="12" height="68" fill="#8c5e46"/><rect x="373" y="402" width="12" height="68" fill="#8c5e46"/>
      ${BAR_HEX.map((c, i) => { const h = 84 - i * 8; return `<rect x="${100 + i * 46}" y="${388 - h}" width="38" height="${h}" rx="6" fill="${c}" stroke="rgba(0,0,0,.25)"/><circle cx="${119 + i * 46}" cy="${388 - h + 10}" r="3" fill="#fff" opacity=".7"/>`; }).join('')}
      <line x1="300" y1="386" x2="350" y2="340" stroke="#d9b48a" stroke-width="4"/><circle cx="352" cy="338" r="7" fill="#e8455c"/>`, '小木琴')}
    ${hs('tank', `<rect x="470" y="340" width="190" height="125" rx="4" fill="#8c5e46" stroke="#5e3a2a" stroke-width="2"/><line x1="565" y1="345" x2="565" y2="460" stroke="#5e3a2a" stroke-width="2"/><circle cx="555" cy="400" r="4" fill="#d9a441"/><circle cx="575" cy="400" r="4" fill="#d9a441"/>
      <rect x="480" y="208" width="170" height="132" rx="6" fill="#9fd8f0" fill-opacity=".55" stroke="#dff4ff" stroke-width="3"/>
      <rect x="483" y="320" width="164" height="18" fill="#e8d3a0"/><path d="M500,320 q-8,-30 4,-60 M512,320 q8,-26 -2,-48 M630,320 q-10,-34 6,-62" stroke="#4fae6a" stroke-width="5" fill="none" stroke-linecap="round"/>
      <g class="fish"><ellipse cx="545" cy="262" rx="16" ry="10" fill="#ff8a3c"/><path d="M561,262 l12,-9 v18z" fill="#ff8a3c"/><circle cx="538" cy="259" r="2" fill="#222"/></g>
      <g class="fish f2"><ellipse cx="605" cy="295" rx="12" ry="8" fill="#ffcf33"/><path d="M593,295 l-10,-7 v14z" fill="#ffcf33"/><circle cx="611" cy="293" r="2" fill="#222"/></g>
      ${f.fishDone ? '' : '<rect x="592" y="322" width="28" height="11" fill="#fffbe8" stroke="#cfc6b0" transform="rotate(-8 606 327)"/>'}
      ${[0, 1, 2].map(i => `<circle class="bubble" style="animation-delay:${i * 0.9}s" cx="${525 + i * 4}" cy="300" r="3" fill="none" stroke="#fff"/>`).join('')}`, '鱼缸')}
    <rect x="688" y="300" width="110" height="10" rx="3" fill="#8c5e46"/>
    ${hs('musicbox', `${pad(690, 210, 110, 92)}<ellipse cx="743" cy="296" rx="38" ry="8" fill="#e07aa0"/><rect x="707" y="266" width="72" height="30" fill="#f6b7c8" stroke="#e07aa0"/>
      ${[716, 743, 770].map(x => `<line x1="${x}" y1="236" x2="${x}" y2="266" stroke="#f5c542" stroke-width="2"/>`).join('')}
      <g class="${f.wound ? 'spin-h' : ''}"><ellipse cx="730" cy="255" rx="9" ry="6" fill="#fff"/><ellipse cx="758" cy="252" rx="9" ry="6" fill="#fff"/></g>
      <polygon points="700,238 786,238 743,212" fill="#e8455c" stroke="#b5223a"/><line x1="743" y1="212" x2="743" y2="200" stroke="#b5223a" stroke-width="2"/><path d="M743,200 l12,4 l-12,4z" fill="#ffcf33"/>
      ${f.wound ? '<path d="M786,282 h12 v-12" stroke="#9aa3b5" stroke-width="4" fill="none"/><circle cx="798" cy="268" r="4" fill="#e8455c"/>' : '<circle cx="782" cy="282" r="3" fill="#7a4e3a"/>'}`, '音乐盒')}
    ${hs('rug', `<ellipse cx="420" cy="535" rx="232" ry="48" fill="#e88fae"/><ellipse cx="420" cy="535" rx="190" ry="36" fill="#f6b7c8"/><ellipse cx="420" cy="535" rx="140" ry="24" fill="none" stroke="#fff" stroke-dasharray="6 6" stroke-width="2"/>
      ${f.rugFlipped ? '' : '<path d="M600,516 L648,526 L626,556 Z" fill="#b85a7c"/>'}`, '圆地毯')}
    ${hs('cushion', `<ellipse cx="230" cy="528" rx="52" ry="22" fill="#a6dfcc" stroke="#6fc0a6" stroke-width="2"/><circle cx="230" cy="526" r="4" fill="#6fc0a6"/><path d="M190,520 q40,-10 80,0" stroke="#6fc0a6" fill="none"/>`, '软垫子')}
    ${hs('chest', f.chestOpen
      ? `<polygon points="700,382 712,318 878,318 890,382" fill="#e8a070" stroke="#a85f38" stroke-width="2"/><rect x="700" y="380" width="190" height="85" rx="6" fill="#d98a5b" stroke="#a85f38" stroke-width="2"/><rect x="706" y="380" width="178" height="14" fill="#3a2418"/><rect x="720" y="368" width="20" height="20" fill="#5cbf6a"/><rect x="745" y="372" width="16" height="16" fill="#7db9ff"/><rect x="842" y="370" width="18" height="18" fill="#ffcf33"/>`
      : `<rect x="700" y="380" width="190" height="85" rx="6" fill="#d98a5b" stroke="#a85f38" stroke-width="2"/><rect x="694" y="360" width="202" height="28" rx="8" fill="#e8a070" stroke="#a85f38" stroke-width="2"/><rect x="752" y="398" width="86" height="30" rx="5" fill="#f6e3b0" stroke="#a85f38"/>${[0, 1, 2, 3].map(i => `<circle cx="${766 + i * 19}" cy="413" r="7" fill="#fff" stroke="#a85f38"/>`).join('')}<path d="M720,440 l5,10 11,1 -8,7 3,11 -11,-6 -11,6 3,-11 -8,-7 11,-1z" fill="#ffcf33" transform="translate(0,-14) scale(.7) translate(310,190)"/>`, '玩具箱')}
    ${hs('trapdoor', f.trapOpen
      ? `${pad(888, 0, 94, 470)}<rect x="885" y="6" width="100" height="30" fill="#0e0a18" stroke="#6b4a3a" stroke-width="3"/><line x1="905" y1="36" x2="905" y2="470" stroke="#b07a52" stroke-width="7"/><line x1="965" y1="36" x2="965" y2="470" stroke="#b07a52" stroke-width="7"/>${rep(11, i => `<line x1="905" y1="${70 + i * 38}" x2="965" y2="${70 + i * 38}" stroke="#b07a52" stroke-width="6"/>`)}`
      : `${pad(870, 0, 130, 60)}<rect x="885" y="6" width="100" height="30" fill="#6b4a3a" stroke="#4a3026" stroke-width="3"/><circle cx="935" cy="30" r="4" fill="#d9a441"/>`, '天花板的小门')}
    ${cat(500, 525, 0.9)}
  </svg>`;
  }

  // ---------- 阁楼天文室 ----------
  function attic(S) {
    const f = S.f, lit = new Set(S.starsLit);
    return `<svg viewBox="0 0 1000 600" class="scene-svg">
    <defs>
      <linearGradient id="gWall3" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1f1938"/><stop offset="1" stop-color="#30264f"/></linearGradient>
      <linearGradient id="gFloor3" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4a3428"/><stop offset="1" stop-color="#2e2019"/></linearGradient>
      <radialGradient id="gLantern"><stop offset="0" stop-color="#ffcf8a" stop-opacity=".45"/><stop offset="1" stop-color="#ffcf8a" stop-opacity="0"/></radialGradient>
      <radialGradient id="gChest"><stop offset="0" stop-color="#fff3c4" stop-opacity=".9"/><stop offset="1" stop-color="#fff3c4" stop-opacity="0"/></radialGradient>
      <clipPath id="cRound"><circle cx="915" cy="260" r="56"/></clipPath>
    </defs>
    <rect width="1000" height="470" fill="url(#gWall3)"/>
    ${rep(9, i => `<line x1="${60 + i * 110}" y1="0" x2="${60 + i * 110}" y2="470" stroke="rgba(0,0,0,.18)" stroke-width="3"/>`)}
    <polygon points="0,0 290,0 0,190" fill="#17122b"/><polygon points="1000,0 710,0 1000,190" fill="#17122b"/>
    <line x1="0" y1="190" x2="290" y2="0" stroke="#4a3428" stroke-width="10"/><line x1="1000" y1="190" x2="710" y2="0" stroke="#4a3428" stroke-width="10"/>
    <rect y="470" width="1000" height="130" fill="url(#gFloor3)"/>
    <circle cx="300" cy="440" r="150" fill="url(#gLantern)" pointer-events="none"/>
    ${hs('skylight', `<rect x="400" y="22" width="200" height="120" fill="#0f1433" stroke="#6b4a3a" stroke-width="8"/>
      ${[[425, 50], [470, 90], [520, 45], [560, 110], [580, 60], [445, 120], [505, 80]].map(([x, y], i) => `<circle class="twinkle" style="animation-delay:${i * 0.3}s" cx="${x}" cy="${y}" r="${i % 3 ? 1.6 : 2.6}" fill="#fff"/>`).join('')}
      <line x1="500" y1="22" x2="500" y2="142" stroke="#6b4a3a" stroke-width="5"/>`, '天窗')}
    ${hs('stars', `<rect x="50" y="150" width="300" height="230" rx="6" fill="#121633" stroke="#8a6a4a" stroke-width="6"/>
      ${f.starsSolved ? DIPPER_LINES.map(([a, b]) => `<line x1="${50 + STARS[a][0]}" y1="${150 + STARS[a][1]}" x2="${50 + STARS[b][0]}" y2="${150 + STARS[b][1]}" stroke="#ffe27a" stroke-width="2" opacity=".7"/>`).join('') : ''}
      ${STARS.map(([x, y], i) => lit.has(i) ? `<circle cx="${50 + x}" cy="${150 + y}" r="12" fill="#ffe27a" opacity=".25"/><circle cx="${50 + x}" cy="${150 + y}" r="6" fill="#ffe27a"/>` : `<circle cx="${50 + x}" cy="${150 + y}" r="5" fill="#4f5590"/>`).join('')}
      <rect x="120" y="388" width="160" height="22" rx="4" fill="#c9a26a"/><text x="200" y="404" class="plaque-s">点亮我最爱的七颗星</text>
      ${f.starsSolved ? '<rect x="170" y="380" width="60" height="14" fill="#1a100c"/>' : ''}`, '星星板')}
    ${hs('roundwin', `<circle cx="915" cy="260" r="60" fill="#10153a" stroke="#8a6a4a" stroke-width="8"/>
      <g clip-path="url(#cRound)"><polygon points="850,300 900,272 950,300 980,285 980,330 850,330" fill="#0a0c22"/>${[875, 900, 925, 950].map(x => `<rect x="${x}" y="278" width="6" height="14" fill="#0a0c22"/>`).join('')}<circle cx="890" cy="230" r="2" fill="#fff"/><circle cx="940" cy="220" r="1.5" fill="#fff"/></g>`, '圆窗')}
    ${hs('telescope', `${pad(660, 250, 215, 215)}<line x1="770" y1="330" x2="728" y2="465" stroke="#6b4a3a" stroke-width="6"/><line x1="770" y1="330" x2="812" y2="465" stroke="#6b4a3a" stroke-width="6"/><line x1="770" y1="330" x2="770" y2="465" stroke="#6b4a3a" stroke-width="6"/>
      <g transform="rotate(-22 770 320)"><rect x="680" y="304" width="170" height="32" rx="8" fill="#c9a26a" stroke="#8a6a4a" stroke-width="2"/><rect x="846" y="298" width="24" height="44" rx="5" fill="#8a6a4a"/>
      <ellipse cx="870" cy="320" rx="5" ry="18" fill="${f.lensPlaced ? '#bfe3ff' : '#120c08'}"/><rect x="660" y="311" width="24" height="18" rx="3" fill="#8a6a4a"/></g>`, '望远镜')}
    ${hs('hat', `${pad(612, 140, 96, 70)}<circle cx="660" cy="150" r="4" fill="#c9a26a"/><path d="M632,196 Q638,158 660,152 Q682,158 688,196Z" fill="#6b4a7a"/><rect x="634" y="184" width="52" height="8" fill="#e8455c"/><ellipse cx="660" cy="198" rx="44" ry="9" fill="#5a3d6b"/>`, '旧帽子')}
    ${hs('trunk', f.trunkOpen
      ? `<ellipse cx="530" cy="360" rx="150" ry="70" fill="url(#gChest)"/><polygon points="420,392 444,300 616,300 640,392" fill="#8c5a42" stroke="#5e3a2a" stroke-width="2"/><rect x="420" y="390" width="220" height="78" rx="6" fill="#7a4e3a" stroke="#5e3a2a" stroke-width="2"/><rect x="430" y="390" width="200" height="12" fill="#2a1810"/><rect x="438" y="390" width="12" height="78" fill="#c9a26a"/><rect x="610" y="390" width="12" height="78" fill="#c9a26a"/>`
      : `<rect x="420" y="390" width="220" height="78" rx="6" fill="#7a4e3a" stroke="#5e3a2a" stroke-width="2"/><path d="M416,394 Q530,330 644,394 Z" fill="#8c5a42" stroke="#5e3a2a" stroke-width="2"/><rect x="438" y="352" width="12" height="116" fill="#c9a26a"/><rect x="610" y="352" width="12" height="116" fill="#c9a26a"/>
         <rect x="488" y="400" width="84" height="32" rx="4" fill="#e8d3a0" stroke="#8a6a4a"/>${[0, 1, 2, 3].map(i => moon(S.moons[i], 7, 501 + i * 19, 416)).join('')}`, '旧箱子')}
    <g transform="translate(300,468)"><rect x="-14" y="-40" width="28" height="40" rx="4" fill="#3a2a2a"/><rect x="-10" y="-36" width="20" height="30" fill="#ffd98a"/><path d="M-16,-40 h32 l-6,-10 h-20z" fill="#3a2a2a"/><circle cy="-56" r="5" fill="none" stroke="#3a2a2a" stroke-width="2"/></g>
    ${cat(385, 468, 0.8)}
  </svg>`;
  }

  function telescopeView() {
    return `<svg viewBox="0 0 400 400" class="tele-svg">
      <defs><clipPath id="cTele"><circle cx="200" cy="200" r="190"/></clipPath>
      <linearGradient id="gSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0b1030"/><stop offset="1" stop-color="#25306a"/></linearGradient></defs>
      <g clip-path="url(#cTele)">
        <rect width="400" height="400" fill="url(#gSky)"/>
        ${rep(26, i => `<circle cx="${(i * 67) % 400}" cy="${(i * 41) % 170}" r="${i % 4 ? 1.2 : 2}" fill="#fff" opacity=".8"/>`)}
        <polygon points="0,300 60,240 340,240 400,300 400,400 0,400" fill="#3b2a3a"/>
        ${rep(9, i => `<line x1="0" y1="${300 + i * 12}" x2="400" y2="${300 + i * 12}" stroke="#2c1f2c" stroke-width="2"/>`)}
        ${MOON_ANS.map((p, i) => { const x = 50 + i * 85; return `<rect x="${x}" y="150" width="56" height="100" fill="#9a4a3a" stroke="#6b2f24" stroke-width="2"/><rect x="${x - 4}" y="144" width="64" height="12" fill="#6b2f24"/>${rep(4, k => `<line x1="${x}" y1="${172 + k * 20}" x2="${x + 56}" y2="${172 + k * 20}" stroke="#7a3a2e"/>`)}<circle cx="${x + 28}" cy="196" r="22" fill="#f6ecd2"/>${moon(p, 17, x + 28, 196)}`; }).join('')}
        <g transform="translate(205,300)"><ellipse cx="0" cy="-10" rx="12" ry="10" fill="#1b1b2a"/><circle cx="-8" cy="-22" r="8" fill="#1b1b2a"/><path d="M-14,-27 l1,-9 5,6z M-3,-28 l2,-8 3,7z" fill="#1b1b2a"/></g>
      </g>
      <circle cx="200" cy="200" r="190" fill="none" stroke="#1a1a1a" stroke-width="14"/>
    </svg>`;
  }

  function exterior() {
    return `<svg viewBox="0 0 1000 520" class="scene-svg">
      <defs><linearGradient id="gNight" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0e1236"/><stop offset="1" stop-color="#3a3373"/></linearGradient>
      <radialGradient id="gWin"><stop offset="0" stop-color="#ffe2a0"/><stop offset="1" stop-color="#f2b25b"/></radialGradient></defs>
      <rect width="1000" height="520" fill="url(#gNight)"/>
      ${rep(40, i => `<circle class="twinkle" style="animation-delay:${(i % 7) * 0.3}s" cx="${(i * 97) % 1000}" cy="${(i * 53) % 240}" r="${i % 5 ? 1.3 : 2.4}" fill="#fff"/>`)}
      <circle cx="820" cy="100" r="70" fill="#fff3c4" opacity=".12"/><circle cx="820" cy="100" r="46" fill="#fff3c4"/>
      <ellipse cx="140" cy="440" rx="120" ry="90" fill="#141a3d"/><ellipse cx="880" cy="450" rx="130" ry="80" fill="#141a3d"/>
      <polygon points="270,200 500,110 730,200" fill="#6b5a8a" stroke="#4a3d66" stroke-width="4"/>
      <circle cx="500" cy="168" r="22" fill="#fff3c4" stroke="#c9a26a" stroke-width="4"/><path d="M500,152 v16 l10,6" stroke="#5a4040" stroke-width="3" fill="none"/>
      <rect x="290" y="200" width="420" height="260" fill="#8a7aa8" stroke="#4a3d66" stroke-width="4"/>
      <rect x="400" y="212" width="200" height="30" rx="6" fill="#fffaf3"/><text x="500" y="234" class="ext-sign">社区图书馆</text>
      ${[320, 410, 530, 620].map((x, i) => i === 1 || i === 2 ? '' : `<path d="M${x},400 V300 A30,30 0 0 1 ${x + 60},300 V400 Z" fill="url(#gWin)" stroke="#4a3d66" stroke-width="4"/><line x1="${x + 30}" y1="270" x2="${x + 30}" y2="400" stroke="#4a3d66" stroke-width="3"/>`).join('')}
      <path d="M455,460 V320 A45,45 0 0 1 545,320 V460 Z" fill="#5a3d32" stroke="#4a3d66" stroke-width="4"/><circle cx="530" cy="395" r="5" fill="#d9a441"/>
      <path d="M420,300 h40 v40 h-40z" fill="url(#gWin)" stroke="#4a3d66" stroke-width="3"/><path d="M540,300 h40 v40 h-40z" fill="url(#gWin)" stroke="#4a3d66" stroke-width="3"/>
      <rect x="260" y="460" width="480" height="14" fill="#5a4a72"/><rect x="0" y="474" width="1000" height="46" fill="#2a2550"/>
      <g transform="translate(600,470) scale(.7)"><ellipse cx="0" cy="-20" rx="24" ry="22" fill="#1b1b2a"/><circle cx="0" cy="-52" r="18" fill="#1b1b2a"/><path d="M-16,-60 L-14,-80 L-2,-66 Z M16,-60 L14,-80 L2,-66 Z" fill="#1b1b2a"/><ellipse cx="-7" cy="-54" rx="4.5" ry="5.5" fill="#ffd23f"/><ellipse cx="7" cy="-54" rx="4.5" ry="5.5" fill="#ffd23f"/><path class="cat-tail" d="M20,-6 C46,-10 50,-40 36,-50" stroke="#1b1b2a" stroke-width="7" fill="none" stroke-linecap="round"/></g>
    </svg>`;
  }

  const ICONS = {
    magnifier: '<circle cx="20" cy="20" r="11" fill="#cfe9ff" stroke="#c9a26a" stroke-width="4"/><line x1="28" y1="28" x2="40" y2="40" stroke="#7a4e3a" stroke-width="6" stroke-linecap="round"/>',
    cardA: '<path d="M7,10 H41 V30 L37,34 L33,29 L29,34 L25,29 L21,34 L17,29 L13,34 L7,30 Z" fill="#f3e6c8" stroke="#b89a6a" stroke-width="1.5"/><line x1="12" y1="17" x2="36" y2="17" stroke="#b89a6a" stroke-width="2"/><line x1="12" y1="23" x2="30" y2="23" stroke="#b89a6a" stroke-width="2"/>',
    cardB: '<path d="M7,18 L11,14 L15,19 L19,14 L23,19 L27,14 L31,19 L35,14 L41,18 V38 H7 Z" fill="#f3e6c8" stroke="#b89a6a" stroke-width="1.5"/><line x1="12" y1="26" x2="36" y2="26" stroke="#b89a6a" stroke-width="2"/><line x1="12" y1="32" x2="28" y2="32" stroke="#b89a6a" stroke-width="2"/>',
    card: '<rect x="6" y="8" width="36" height="32" rx="2" fill="#f3e6c8" stroke="#b89a6a" stroke-width="1.5"/><line x1="11" y1="16" x2="37" y2="16" stroke="#b89a6a" stroke-width="2"/><line x1="11" y1="23" x2="33" y2="23" stroke="#b89a6a" stroke-width="2"/><line x1="11" y1="30" x2="30" y2="30" stroke="#b89a6a" stroke-width="2"/><circle cx="34" cy="31" r="5" fill="none" stroke="#e8455c" stroke-width="2"/>',
    key: '<circle cx="14" cy="24" r="8" fill="none" stroke="#d9a441" stroke-width="5"/><path d="M22,24 H42 M34,24 v7 M40,24 v6" stroke="#d9a441" stroke-width="5" stroke-linecap="round"/>',
    net: '<line x1="8" y1="42" x2="25" y2="25" stroke="#a87a4c" stroke-width="4" stroke-linecap="round"/><ellipse cx="32" cy="17" rx="12" ry="10" fill="#bfe3ff" fill-opacity=".4" stroke="#7db9ff" stroke-width="3"/><path d="M24,12 L40,22 M24,22 L40,12 M32,7 V27" stroke="#7db9ff" stroke-width="1.2"/>',
    crank: '<path d="M10,38 V26 H34 V10" fill="none" stroke="#9aa3b5" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"/><circle cx="34" cy="10" r="5" fill="#e8455c"/>',
    lens: '<circle cx="24" cy="24" r="14" fill="#bfe3ff" stroke="#c9a26a" stroke-width="4"/><path d="M16,20 Q20,14 27,14" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round"/>'
  };
  const icon = (id, size = 40) => `<svg viewBox="0 0 48 48" width="${size}" height="${size}" aria-hidden="true">${ICONS[id] || ''}</svg>`;

  function dipperDrawing(w = 220) {
    return `<svg viewBox="0 0 300 230" width="${w}" class="dipper-svg">
      <rect width="300" height="230" rx="10" fill="#121633"/>
      ${DIPPER_LINES.map(([a, b]) => `<line x1="${STARS[a][0]}" y1="${STARS[a][1]}" x2="${STARS[b][0]}" y2="${STARS[b][1]}" stroke="#ffe27a" stroke-width="2" stroke-dasharray="5 4"/>`).join('')}
      ${DIPPER.map(i => `<circle cx="${STARS[i][0]}" cy="${STARS[i][1]}" r="6" fill="#ffe27a"/>`).join('')}
      <text x="60" y="30" class="dip-label">勺柄</text><text x="200" y="215" class="dip-label">勺口</text>
    </svg>`;
  }

  function render(room, S) { return room === 'picture' ? picture(S) : room === 'attic' ? attic(S) : reading(S); }

  return { render, telescopeView, exterior, icon, moon, dipperDrawing, STARS, DIPPER, BOOK_HEX, BAR_HEX, MOON_ANS };
})();
