// 雾港灯塔 · 场景绘制（SVG）
const Scenes = (() => {
  const rep = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join('');
  let uid = 0;
  const hs = (id, inner, label) => `<g class="hs" data-hs="${id}"><title>${label}</title>${inner}</g>`;
  const pad = (x, y, w, h) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="rgba(0,0,0,0)"/>`;
  const paperLines = (x, y, w, n, gap = 11) => rep(n, i => `<line x1="${x}" y1="${y + i * gap}" x2="${x + w - (i % 2) * 12}" y2="${y + i * gap}" stroke="#b8ad95" stroke-width="2"/>`);

  function base(id, w1, w2) {
    let stones = '';
    for (let r = 0; r < 8; r++) for (let c = -1; c < 9; c++) stones += `<rect x="${c * 125 + (r % 2 ? 62 : 0)}" y="${20 + r * 56}" width="121" height="52" rx="6" fill="none" stroke="rgba(255,255,255,.05)" stroke-width="2"/>`;
    return `<defs>
      <linearGradient id="w${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${w1}"/><stop offset="1" stop-color="${w2}"/></linearGradient>
      <linearGradient id="f${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5a4636"/><stop offset="1" stop-color="#33271f"/></linearGradient>
      <linearGradient id="fog${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6d8794"/><stop offset="1" stop-color="#2b4654"/></linearGradient>
      <radialGradient id="glow${id}"><stop offset="0" stop-color="#ffd98a" stop-opacity=".4"/><stop offset="1" stop-color="#ffd98a" stop-opacity="0"/></radialGradient>
    </defs>
    <rect width="1000" height="470" fill="url(#w${id})"/><g pointer-events="none">${stones}</g>
    <rect y="456" width="1000" height="14" fill="rgba(0,0,0,.28)"/><rect y="470" width="1000" height="130" fill="url(#f${id})"/>
    ${[505, 540, 575].map(y => `<line x1="0" y1="${y}" x2="1000" y2="${y}" stroke="rgba(0,0,0,.22)" stroke-width="2"/>`).join('')}`;
  }
  const lantern = (id, x) => `<g pointer-events="none"><line x1="${x}" y1="0" x2="${x}" y2="52" stroke="#3a2a22" stroke-width="3"/><rect x="${x - 12}" y="52" width="24" height="32" rx="4" fill="#3a2a22"/><rect x="${x - 8}" y="56" width="16" height="24" fill="#ffd98a"/><circle cx="${x}" cy="90" r="250" fill="url(#glow${id})"/></g>`;

  function gull(x, y, s = 1) {
    return hs('gull', `<g transform="translate(${x},${y}) scale(${s})">${pad(-42, -52, 80, 60)}
      <path d="M-4,-3 v8 M7,-3 v8" stroke="#f5b942" stroke-width="3" stroke-linecap="round"/>
      <ellipse cx="2" cy="-18" rx="25" ry="16" fill="#f6f6f2"/>
      <path d="M-6,-25 Q12,-36 30,-15 Q12,-9 -6,-12Z" fill="#9aa7b4"/><path d="M24,-17 l14,-3 -9,9z" fill="#5d6b78"/>
      <circle cx="-17" cy="-36" r="12" fill="#f6f6f2"/><path d="M-28,-37 l-13,3 13,5z" fill="#f5b942"/>
      <circle class="gull-eye" cx="-21" cy="-39" r="2.2" fill="#222"/>
    </g>`, '馒头');
  }
  function ladder(open) {
    return hs('hatch', `${pad(900, 0, 92, 470)}
      <rect x="893" y="4" width="104" height="30" fill="${open ? '#0a1319' : '#6b4a3a'}" stroke="#3a2a22" stroke-width="3"/>
      ${open ? '' : '<rect x="936" y="20" width="18" height="16" rx="3" fill="#d9a441"/><path d="M940,20 v-5 a5,5 0 0 1 10,0 v5" fill="none" stroke="#d9a441" stroke-width="3"/>'}
      <line x1="915" y1="34" x2="915" y2="470" stroke="#a87a52" stroke-width="7"/><line x1="975" y1="34" x2="975" y2="470" stroke="#a87a52" stroke-width="7"/>
      ${rep(11, i => `<line x1="915" y1="${66 + i * 38}" x2="975" y2="${66 + i * 38}" stroke="#a87a52" stroke-width="6"/>`)}`, '梯子');
  }
  const fogWin = (id, x, y, w, h) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="8" fill="url(#fog${id})" stroke="#8a6a4a" stroke-width="8"/>
    <ellipse class="fog" cx="${x + w / 2}" cy="${y + h * 0.35}" rx="${w * 0.45}" ry="13" fill="#fff" opacity=".14"/><ellipse class="fog f2" cx="${x + w * 0.4}" cy="${y + h * 0.62}" rx="${w * 0.4}" ry="10" fill="#fff" opacity=".1"/>
    <line x1="${x + w / 2}" y1="${y}" x2="${x + w / 2}" y2="${y + h}" stroke="#8a6a4a" stroke-width="5"/><line x1="${x}" y1="${y + h / 2}" x2="${x + w}" y2="${y + h / 2}" stroke="#8a6a4a" stroke-width="5"/>`;

  // ---------- 一层：守塔人小屋 ----------
  function floor1(S) {
    const f = S.f;
    const books = LH.SHELF.map((row, r) => row.map((c, i) => {
      const h = 70 + ((r * 5 + i * 7) % 4) * 6, yb = 222 + r * 112;
      return `<rect x="${310 + i * 25}" y="${yb - h}" width="22" height="${h}" rx="2" fill="${LH.BOOKC[c]}" stroke="rgba(0,0,0,.3)"/><rect x="${310 + i * 25}" y="${yb - h + 9}" width="22" height="3" fill="rgba(255,255,255,.35)"/>`;
    }).join('')).join('');
    return `<svg viewBox="0 0 1000 600" class="scene-svg">${base(1, '#24404d', '#2f5361')}
    ${lantern(1, 620)}
    <ellipse cx="560" cy="535" rx="215" ry="40" fill="#3d6b6a" opacity=".75" pointer-events="none"/><ellipse cx="560" cy="535" rx="170" ry="28" fill="none" stroke="#8fc9c0" stroke-dasharray="6 6" opacity=".6" pointer-events="none"/>
    ${hs('window', `${fogWin(1, 50, 118, 140, 172)}<rect x="38" y="288" width="164" height="14" rx="3" fill="#9a7552"/>`, '窗户')}
    ${hs('coat', `${pad(208, 165, 78, 310)}<line x1="246" y1="170" x2="246" y2="470" stroke="#6b4a3a" stroke-width="6"/><path d="M224,470 h44" stroke="#6b4a3a" stroke-width="8" stroke-linecap="round"/><path d="M230,182 h32" stroke="#6b4a3a" stroke-width="5" stroke-linecap="round"/>
      <path d="M228,196 Q246,184 264,196 L276,360 Q246,372 216,360 Z" fill="#f2c230" stroke="#c99a17" stroke-width="2"/><path d="M246,196 V362" stroke="#c99a17" stroke-width="2"/><rect x="252" y="300" width="18" height="22" rx="3" fill="none" stroke="#c99a17" stroke-width="2"/>`, '雨衣')}
    ${hs('shelf', `<rect x="298" y="108" width="224" height="360" rx="6" fill="#6e4b3a" stroke="#4a3026" stroke-width="3"/><rect x="306" y="118" width="208" height="340" fill="#3c2924"/>
      ${books}${[222, 334, 446].map(y => `<rect x="304" y="${y}" width="212" height="10" fill="#7d5644"/>`).join('')}`, '书架')}
    ${hs('poster', `<path d="M548,112 H652 V200 L628,232 H548 Z" fill="#f3ead2" stroke="#b8a680" stroke-width="2"/><path d="M652,200 L628,232 L633,207 Z" fill="#d8cba8"/>
      <text x="600" y="131" class="sc-t">摩尔斯电码</text>
      ${rep(5, r => `<line x1="560" y1="${148 + r * 16}" x2="${r > 2 ? 614 : 640}" y2="${148 + r * 16}" stroke="#5a4a3a" stroke-width="3" stroke-dasharray="${['3 5 12 5', '3 5 3 5 12 5', '3 5', '12 5 3 5', '12 5'][r]}"/>`)}`, '海报')}
    ${hs('note', `${pad(672, 136, 92, 88)}<g transform="rotate(4 716 180)"><rect x="680" y="144" width="72" height="72" fill="#fffbe8" stroke="#d8cfb0"/><circle cx="716" cy="150" r="4" fill="#e8455c"/>${paperLines(688, 166, 56, 4)}</g>`, '便条')}
    <rect x="540" y="340" width="262" height="16" rx="4" fill="#82584a"/><rect x="556" y="356" width="230" height="100" fill="#6b4636"/><rect x="576" y="372" width="190" height="34" rx="3" fill="#7d5444" stroke="#4a3026" stroke-width="2"/><circle cx="671" cy="389" r="5" fill="#d9a441"/>
    <rect x="560" y="456" width="14" height="14" fill="#5a3a2c"/><rect x="768" y="456" width="14" height="14" fill="#5a3a2c"/>
    ${hs('radio', `${pad(556, 240, 112, 100)}<line x1="640" y1="286" x2="662" y2="246" stroke="#9aa3b5" stroke-width="3"/><circle cx="662" cy="246" r="3.5" fill="#9aa3b5"/>
      <rect x="562" y="286" width="100" height="54" rx="8" fill="#3d6b6a" stroke="#27484a" stroke-width="2"/><circle cx="590" cy="313" r="17" fill="#27484a"/>${rep(3, i => `<circle cx="590" cy="313" r="${5 + i * 5}" fill="none" stroke="#5f9a96" stroke-width="1.5"/>`)}
      <rect x="616" y="298" width="36" height="12" rx="3" fill="#f3ead2"/><circle cx="624" cy="326" r="5" fill="#d9a441"/><circle class="blink" cx="644" cy="326" r="5" fill="#ff6b5a"/>`, '收音机')}
    ${hs('box', f.boxOpen
      ? `${pad(690, 270, 92, 72)}<polygon points="694,306 702,274 780,274 772,306" fill="#8fa0ae" stroke="#4c5a6c" stroke-width="2"/><rect x="694" y="306" width="78" height="34" rx="4" fill="#7a8c9a" stroke="#4c5a6c" stroke-width="2"/><rect x="700" y="306" width="66" height="8" fill="#1d2a33"/>`
      : `${pad(690, 296, 86, 46)}<rect x="694" y="306" width="78" height="34" rx="4" fill="#7a8c9a" stroke="#4c5a6c" stroke-width="2"/><rect x="692" y="298" width="82" height="11" rx="3" fill="#8fa0ae" stroke="#4c5a6c" stroke-width="2"/><rect x="712" y="316" width="42" height="16" rx="2" fill="#1d2a33"/>${rep(4, i => `<text x="${718 + i * 10}" y="328" class="sc-d">?</text>`)}`, '铁盒')}
    ${hs('stove', `<rect x="820" y="0" width="14" height="364" fill="#2a2f36"/><rect x="806" y="352" width="96" height="10" rx="3" fill="#3d444d"/>
      <rect x="812" y="360" width="84" height="100" rx="6" fill="#2f353d" stroke="#1b2026" stroke-width="2"/><rect x="826" y="392" width="56" height="42" rx="4" fill="#1b2026"/><rect x="832" y="398" width="44" height="30" rx="3" fill="#3a2a22"/>
      <rect x="818" y="460" width="10" height="10" fill="#1b2026"/><rect x="880" y="460" width="10" height="10" fill="#1b2026"/>
      <ellipse cx="872" cy="338" rx="20" ry="15" fill="#5f8fa8" stroke="#3d6b84" stroke-width="2"/><path d="M856,326 q16,-18 32,0" fill="none" stroke="#3d6b84" stroke-width="3"/><path d="M853,336 l-12,-8" stroke="#3d6b84" stroke-width="5" stroke-linecap="round"/>`, '炉子')}
    <rect x="842" y="284" width="60" height="7" rx="2" fill="#7d5644" pointer-events="none"/>
    ${f.gotMatches ? '' : hs('matches', `${pad(848, 254, 48, 32)}<rect x="856" y="266" width="32" height="18" rx="2" fill="#f3ead2" stroke="#b8a680"/><rect x="856" y="266" width="8" height="18" fill="#c8504f"/><circle cx="876" cy="275" r="4" fill="#e8455c"/>`, '火柴')}
    ${ladder(f.hatch2)}
    ${gull(142, 290, 0.85)}
  </svg>`;
  }

  // ---------- 二层：油库 ----------
  function floor2(S) {
    const f = S.f, crate = (x, y) => `<rect x="${x}" y="${y}" width="72" height="70" fill="#a87a52" stroke="#6b4a3a" stroke-width="3"/><path d="M${x},${y} l72,70 M${x + 72},${y} l-72,70" stroke="#6b4a3a" stroke-width="2" opacity=".5"/>`;
    return `<svg viewBox="0 0 1000 600" class="scene-svg">${base(2, '#27383f', '#34505a')}
    ${lantern(2, 345)}
    ${hs('oil', `${pad(56, 250, 300, 220)}<rect x="70" y="430" width="150" height="14" fill="#6b4a3a"/><rect x="82" y="444" width="14" height="26" fill="#5a3a2c"/><rect x="194" y="444" width="14" height="26" fill="#5a3a2c"/>
      <rect x="64" y="270" width="162" height="160" rx="40" fill="#8a5a3a" stroke="#5e3a2a" stroke-width="3"/><rect x="96" y="271" width="10" height="158" fill="#4c5a6c"/><rect x="184" y="271" width="10" height="158" fill="#4c5a6c"/>
      <text x="145" y="358" class="sc-tl">灯 油</text>
      <rect x="222" y="388" width="28" height="10" fill="#c9a26a"/><rect x="242" y="388" width="8" height="20" fill="#c9a26a"/><rect x="230" y="376" width="6" height="14" fill="#9a7552"/>
      <path d="M252,418 h46 l6,52 h-58 z" fill="#7a8c9a" stroke="#4c5a6c" stroke-width="2"/><path d="M300,428 q18,4 5,28" fill="none" stroke="#4c5a6c" stroke-width="4"/><text x="275" y="454" class="sc-n">7</text>
      <path d="M316,436 h30 l4,34 h-38 z" fill="#8fa0ae" stroke="#4c5a6c" stroke-width="2"/><text x="331" y="461" class="sc-n">4</text>`, '油桶和油壶')}
    ${hs('log2', `${pad(384, 134, 96, 106)}<g transform="rotate(-3 432 186)"><rect x="392" y="142" width="80" height="92" fill="#f3ead2" stroke="#b8a680"/><circle cx="432" cy="149" r="4" fill="#4f8fe0"/>${paperLines(400, 164, 64, 6)}</g>`, '姑婆的日志')}
    <rect x="400" y="392" width="290" height="14" rx="4" fill="#82584a"/><rect x="420" y="406" width="14" height="64" fill="#5a3a2c"/><rect x="656" y="406" width="14" height="64" fill="#5a3a2c"/>
    ${hs('scale', `${pad(494, 158, 198, 56)}${pad(436, 250, 250, 142)}
      <line x1="498" y1="170" x2="688" y2="170" stroke="#6b4a3a" stroke-width="5" stroke-linecap="round"/>
      ${rep(9, i => { const x = 509 + i * 21; return `<line x1="${x}" y1="170" x2="${x}" y2="182" stroke="#b8a680" stroke-width="1.5"/><path d="M${x - 8},201 q0,-19 8,-19 q8,0 8,19 z" fill="#d9a441" stroke="#a8731f"/><circle cx="${x}" cy="204" r="2.5" fill="#a8731f"/>`; })}
      <rect x="530" y="380" width="60" height="12" rx="3" fill="#c9a26a"/><rect x="556" y="266" width="8" height="116" fill="#c9a26a"/>
      <line x1="470" y1="270" x2="650" y2="270" stroke="#c9a26a" stroke-width="6" stroke-linecap="round"/><circle cx="560" cy="270" r="8" fill="#d9a441"/>
      ${[474, 646].map(x => `<line x1="${x}" y1="270" x2="${x - 22}" y2="336" stroke="#b8a680" stroke-width="2"/><line x1="${x}" y1="270" x2="${x + 22}" y2="336" stroke="#b8a680" stroke-width="2"/><path d="M${x - 30},336 h60 q-30,24 -60,0z" fill="#c9a26a" stroke="#a8731f"/>`).join('')}`, '天平和九个铜铃')}
    ${hs('crate', `${crate(715, 400)}${crate(791, 400)}${crate(752, 330)}<rect x="726" y="424" width="50" height="26" fill="#f3ead2" stroke="#b8a680"/>${paperLines(731, 432, 40, 2, 9)}`, '木箱')}
    ${hs('rope', `${pad(548, 506, 104, 44)}${rep(4, i => `<ellipse cx="600" cy="528" rx="${46 - i * 10}" ry="${17 - i * 4}" fill="none" stroke="#c9a26a" stroke-width="6"/>`)}`, '缆绳')}
    ${hs('porthole', `<circle cx="805" cy="180" r="50" fill="url(#fog2)" stroke="#8a6a4a" stroke-width="9"/><ellipse class="fog" cx="805" cy="170" rx="34" ry="8" fill="#fff" opacity=".14"/><path d="M764,198 q14,-7 28,0 t28,0 t26,0" fill="none" stroke="#1d3a4a" stroke-width="4"/>
      ${rep(8, i => { const a = i * Math.PI / 4; return `<circle cx="${(805 + Math.cos(a) * 50).toFixed(1)}" cy="${(180 + Math.sin(a) * 50).toFixed(1)}" r="3" fill="#5e4632"/>`; })}`, '圆窗')}
    ${ladder(f.hatch3)}
    ${gull(792, 330, 0.85)}
  </svg>`;
  }

  // ---------- 三层：海图室 ----------
  function floor3(S) {
    const f = S.f, slipPos = [[70, 150], [150, 138], [228, 152], [96, 232], [196, 238]];
    return `<svg viewBox="0 0 1000 600" class="scene-svg">${base(3, '#2a3a4c', '#3a5068')}
    ${lantern(3, 480)}
    <g pointer-events="none"><path d="M0,62 Q250,96 500,62 T1000,62" fill="none" stroke="#1b2733" stroke-width="2"/>${rep(16, i => `<rect x="${30 + i * 60}" y="${68 + Math.abs(Math.sin(i * Math.PI / 4)) * 12}" width="18" height="14" fill="${['#e8455c', '#ffcf33', '#4f8fe0', '#f4f1e8'][i % 4]}"/>`)}</g>
    ${hs('board', `<rect x="50" y="108" width="262" height="226" rx="6" fill="#b58a5a" stroke="#6b4a3a" stroke-width="6"/>
      ${slipPos.map(([x, y], i) => `<g transform="rotate(${[-4, 3, -2, 4, -3][i]} ${x + 30} ${y + 30})"><rect x="${x}" y="${y}" width="62" height="62" fill="#fffbe8" stroke="#d8cfb0"/><circle cx="${x + 31}" cy="${y + 6}" r="4" fill="${['#e8455c', '#4f8fe0', '#4fbf6a', '#ffcf33', '#a17ee0'][i]}"/>${paperLines(x + 8, y + 22, 46, 3)}</g>`).join('')}
      <rect x="120" y="96" width="122" height="26" rx="5" fill="#f3ead2" stroke="#6b4a3a" stroke-width="2"/><text x="181" y="115" class="sc-t">港 务 板</text>
      ${f.logSolved ? '<circle cx="262" cy="296" r="22" fill="none" stroke="#e8455c" stroke-width="4" opacity=".8"/><text x="262" y="302" class="sc-s">已核对</text>' : ''}`, '港务板')}
    ${hs('chart', `<rect x="350" y="112" width="220" height="186" fill="#efe2c0" stroke="#8a6a4a" stroke-width="5"/>
      ${rep(7, i => `<line x1="${374 + i * 28}" y1="116" x2="${374 + i * 28}" y2="294" stroke="#c9b88a"/>`)}${rep(6, i => `<line x1="354" y1="${132 + i * 28}" x2="566" y2="${132 + i * 28}" stroke="#c9b88a"/>`)}
      <path d="M354,250 q30,-20 50,6 q24,22 52,2 q30,-16 50,10 q20,14 60,4 V294 H354Z" fill="#d8c79a"/>
      <circle cx="460" cy="204" r="6" fill="#e8455c"/><path d="M520,146 l8,22 -8,-6 -8,6z" fill="#5a4a3a"/><circle cx="520" cy="160" r="14" fill="none" stroke="#5a4a3a" stroke-width="1.5"/>
      ${[[402, 150], [430, 246], [500, 236], [392, 204]].map(([x, y]) => `<path d="M${x - 6},${y} l6,-8 6,8z" fill="#7a8c9a"/>`).join('')}`, '海图')}
    <rect x="360" y="384" width="292" height="14" rx="4" fill="#82584a"/><rect x="378" y="398" width="14" height="72" fill="#5a3a2c"/><rect x="620" y="398" width="14" height="72" fill="#5a3a2c"/>
    ${hs('log3', `${pad(384, 348, 86, 38)}<polygon points="390,384 404,358 466,358 454,384" fill="#f3ead2" stroke="#b8a680"/><line x1="408" y1="366" x2="456" y2="366" stroke="#b8ad95" stroke-width="2"/><line x1="402" y1="375" x2="448" y2="375" stroke="#b8ad95" stroke-width="2"/>`, '姑婆的日志')}
    ${hs('jar', `<rect x="576" y="336" width="40" height="48" rx="8" fill="#bfe3ff" fill-opacity=".3" stroke="#dff4ff" stroke-width="2"/><rect x="580" y="329" width="32" height="9" rx="2" fill="#c9a26a"/>
      <circle cx="588" cy="374" r="6" fill="#f6b7c8"/><circle cx="602" cy="372" r="7" fill="#f3ead2"/><circle cx="595" cy="362" r="5" fill="#ffcf8a"/>`, '贝壳罐')}
    ${hs('scope', `${fogWin(3, 660, 122, 130, 150)}${pad(630, 280, 160, 190)}
      <line x1="700" y1="330" x2="668" y2="470" stroke="#6b4a3a" stroke-width="6"/><line x1="700" y1="330" x2="732" y2="470" stroke="#6b4a3a" stroke-width="6"/><line x1="700" y1="330" x2="700" y2="470" stroke="#6b4a3a" stroke-width="6"/>
      <g transform="rotate(-24 700 322)"><rect x="640" y="308" width="120" height="26" rx="7" fill="#c9a26a" stroke="#8a6a4a" stroke-width="2"/><rect x="756" y="303" width="18" height="36" rx="4" fill="#8a6a4a"/><rect x="624" y="313" width="20" height="16" rx="3" fill="#8a6a4a"/></g>`, '望远镜')}
    ${hs('cabinet', f.mm
      ? `<rect x="806" y="236" width="88" height="234" rx="5" fill="#1a100c" stroke="#4a3026" stroke-width="4"/><rect x="810" y="320" width="80" height="6" fill="#5e3a2a"/><rect x="810" y="400" width="80" height="6" fill="#5e3a2a"/><polygon points="806,236 788,250 788,460 806,470" fill="#7a4e3a" stroke="#4a3026" stroke-width="2"/>`
      : `<rect x="806" y="236" width="88" height="234" rx="5" fill="#7a4e3a" stroke="#4a3026" stroke-width="4"/><rect x="816" y="250" width="68" height="92" rx="4" fill="none" stroke="#5e3a2a" stroke-width="3"/><rect x="816" y="362" width="68" height="94" rx="4" fill="none" stroke="#5e3a2a" stroke-width="3"/>
         <rect x="819" y="284" width="62" height="24" rx="6" fill="#f6e3b0" stroke="#a85f38" stroke-width="2"/>${rep(4, i => `<circle cx="${829 + i * 14}" cy="296" r="5" fill="${['#e8455c', '#ffcf33', '#4f8fe0', '#4fbf6a'][i]}" stroke="#a85f38"/>`)}`, '信号柜')}
    ${ladder(f.hatch4)}
    ${gull(530, 384, 0.85)}
  </svg>`;
  }

  // ---------- 顶层：灯室 ----------
  function floor4(S) {
    const f = S.f, M = LH.MIRROR, cx = x => 100 + x * 27 + 13.5, cy = y => 212 + y * 29 + 14.5;
    const b = LH.beam(S.mirrors);
    return `<svg viewBox="0 0 1000 600" class="scene-svg">
    <defs><linearGradient id="f4" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4a4038"/><stop offset="1" stop-color="#2a231e"/></linearGradient>
      <radialGradient id="glow4"><stop offset="0" stop-color="#ffe9a8" stop-opacity=".55"/><stop offset="1" stop-color="#ffe9a8" stop-opacity="0"/></radialGradient></defs>
    <rect width="1000" height="470" fill="#0d1d28"/>
    <g pointer-events="none">${rep(6, i => `<ellipse class="fog${i % 2 ? ' f2' : ''}" cx="${120 + i * 170}" cy="${110 + (i % 3) * 90}" rx="190" ry="26" fill="#9fb8c4" opacity=".1"/>`)}
      ${rep(9, i => `<rect x="${i * 122 + 8}" y="0" width="8" height="400" fill="#33505e"/>`)}<rect width="1000" height="14" fill="#33505e"/></g>
    <rect y="396" width="1000" height="74" fill="#2a4654"/><rect y="392" width="1000" height="10" fill="#3d6070"/>
    <rect y="470" width="1000" height="130" fill="url(#f4)"/>${[505, 540, 575].map(y => `<line x1="0" y1="${y}" x2="1000" y2="${y}" stroke="rgba(0,0,0,.22)" stroke-width="2"/>`).join('')}
    ${f.lampLit ? '<circle cx="500" cy="290" r="330" fill="url(#glow4)" pointer-events="none"/>' : ''}
    ${hs('mirrors', `<rect x="110" y="400" width="12" height="70" fill="#8a6a4a"/><rect x="292" y="400" width="12" height="70" fill="#8a6a4a"/>
      <rect x="84" y="196" width="248" height="206" rx="8" fill="#14252f" stroke="#c9a26a" stroke-width="6"/>
      ${M.crystals.map((c, i) => `<path d="M${cx(c[0])},${cy(c[1]) - 8} l7,8 -7,8 -7,-8z" fill="${f.lampLit && b.lit.includes(i) ? '#ffe27a' : '#5f8fa8'}"/>`).join('')}
      ${M.blocks.map(c => `<rect x="${cx(c[0]) - 9}" y="${cy(c[1]) - 9}" width="18" height="18" fill="#3d444d"/>`).join('')}
      ${f.lampLit ? `<polyline points="${b.pts.map(p => `${Math.max(88, Math.min(328, cx(p[0])))},${Math.max(200, Math.min(398, cy(p[1])))}`).join(' ')}" fill="none" stroke="#ffe27a" stroke-width="2.5" opacity=".9"/>` : ''}
      ${M.mirrors.map((m, i) => { const x = cx(m[0]), y = cy(m[1]), d = S.mirrors[i] ? 1 : -1; return `<line x1="${x - 8}" y1="${y - 8 * d}" x2="${x + 8}" y2="${y + 8 * d}" stroke="#dff4ff" stroke-width="3" stroke-linecap="round"/>`; }).join('')}`, '镜子阵')}
    ${hs('lamp', `<rect x="452" y="404" width="96" height="66" rx="6" fill="#6b4a3a" stroke="#4a3026" stroke-width="3"/><rect x="486" y="428" width="28" height="18" rx="3" fill="${f.lampOil ? '#d9a441' : '#2a1a12'}"/>
      <path d="M436,402 Q418,285 450,172 H550 Q582,285 564,402 Z" fill="${f.lampLit ? '#fff3c4' : '#9fc4d0'}" fill-opacity="${f.lampLit ? 0.8 : 0.26}" stroke="#dff4ff" stroke-width="3"/>
      ${rep(9, i => `<path d="M${440 - Math.sin((i + 1) / 10 * Math.PI) * 8},${194 + i * 23} H${560 + Math.sin((i + 1) / 10 * Math.PI) * 8}" stroke="rgba(255,255,255,.45)" stroke-width="2"/>`)}
      <path d="M444,172 H556 L530,140 H470Z" fill="#c9a26a" stroke="#8a6a4a" stroke-width="2"/><circle cx="500" cy="131" r="9" fill="#c9a26a" stroke="#8a6a4a" stroke-width="2"/>
      ${f.lampLit ? '<g class="flame"><path d="M500,338 q-24,-38 0,-80 q24,42 0,80z" fill="#ffb347"/><path d="M500,334 q-11,-22 0,-48 q11,26 0,48z" fill="#fff3c4"/></g>' : '<rect x="496" y="296" width="8" height="46" rx="2" fill="#5a4a3a"/>'}`, '大灯')}
    ${hs('toolbox', `${pad(592, 420, 78, 50)}<rect x="596" y="440" width="70" height="30" rx="4" fill="#c8504f" stroke="#8a2f2e" stroke-width="2"/><path d="M616,440 q15,-20 30,0" fill="none" stroke="#8a2f2e" stroke-width="4"/><rect x="624" y="450" width="14" height="8" fill="#f5c542"/>`, '工具箱')}
    ${hs('panel', `<path d="M690,470 V372 L712,340 H888 L906,372 V470 Z" fill="#3d5a66" stroke="#243a44" stroke-width="3"/><polygon points="700,372 716,347 884,347 898,372" fill="#55737f"/>
      <circle cx="752" cy="418" r="32" fill="#f3ead2" stroke="#c9a26a" stroke-width="4"/>${rep(8, i => `<line x1="752" y1="390" x2="752" y2="396" stroke="#5a4a3a" stroke-width="2" transform="rotate(${i * 45} 752 418)"/>`)}
      <line x1="752" y1="418" x2="752" y2="394" stroke="#e8455c" stroke-width="4" stroke-linecap="round" transform="rotate(${S.dial * 45} 752 418)"/><circle cx="752" cy="418" r="4" fill="#5a4a3a"/>
      ${rep(5, i => `<rect x="${800 + i * 19}" y="398" width="${S.flash[i] ? 15 : 7}" height="8" rx="3" fill="#ffcf33"/>`)}
      <rect x="826" y="424" width="52" height="24" rx="7" fill="#e8455c" stroke="#b5223a" stroke-width="2"/>`, '控制台')}
    ${gull(214, 196, 0.85)}
  </svg>`;
  }

  // ---------- 望远镜里 / 灯塔外景 ----------
  function teleView(color) {
    return `<svg viewBox="0 0 400 400" class="tele-svg"><defs><clipPath id="cTele"><circle cx="200" cy="200" r="190"/></clipPath>
      <radialGradient id="gBoat"><stop offset="0" stop-color="${color}" stop-opacity=".9"/><stop offset="1" stop-color="${color}" stop-opacity="0"/></radialGradient></defs>
      <g clip-path="url(#cTele)"><rect width="400" height="400" fill="#2b4654"/><rect y="230" width="400" height="170" fill="#16303d"/>
        ${rep(5, i => `<ellipse class="fog${i % 2 ? ' f2' : ''}" cx="${60 + i * 80}" cy="${140 + (i % 3) * 50}" rx="150" ry="24" fill="#cfe0e8" opacity=".16"/>`)}
        <g class="boat-light"><circle cx="232" cy="226" r="46" fill="url(#gBoat)"/><circle cx="232" cy="226" r="7" fill="${color}"/></g>
        <path d="M206,240 h52 l-8,12 h-36z" fill="#0d1d28" opacity=".7"/><line x1="232" y1="240" x2="232" y2="228" stroke="#0d1d28" stroke-width="2" opacity=".7"/>
        ${rep(4, i => `<path d="M${20 + i * 100},${300 + i % 2 * 30} q20,-8 40,0 t40,0" fill="none" stroke="#3d6070" stroke-width="2"/>`)}
      </g><circle cx="200" cy="200" r="190" fill="none" stroke="#141414" stroke-width="14"/></svg>`;
  }
  function exterior(lit, color) {
    const u = 'x' + (++uid);
    return `<svg viewBox="0 0 1000 520" class="scene-svg"><defs>
      <linearGradient id="${u}s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0c1a26"/><stop offset="1" stop-color="#2f5063"/></linearGradient>
      <linearGradient id="${u}b" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff3c4" stop-opacity=".85"/><stop offset="1" stop-color="#fff3c4" stop-opacity="0"/></linearGradient>
      <radialGradient id="${u}l"><stop offset="0" stop-color="#fff3c4" stop-opacity=".9"/><stop offset="1" stop-color="#fff3c4" stop-opacity="0"/></radialGradient></defs>
      <rect width="1000" height="520" fill="url(#${u}s)"/>
      ${rep(18, i => `<circle class="twinkle" style="animation-delay:${(i % 6) * 0.35}s" cx="${(i * 131 + 60) % 1000}" cy="${(i * 37) % 150 + 10}" r="${i % 4 ? 1.2 : 2}" fill="#fff" opacity=".7"/>`)}
      <rect y="372" width="1000" height="148" fill="#12303f"/>${rep(6, i => `<path d="M${(i * 170 + 40) % 1000},${400 + (i % 3) * 34} q22,-9 44,0 t44,0" fill="none" stroke="#2b5568" stroke-width="2"/>`)}
      ${lit ? '<polygon class="sweep" points="232,142 1000,40 1000,250" fill="url(#${u}b)"/><circle cx="220" cy="142" r="70" fill="url(#${u}l)"/>' : ''}
      <path d="M0,520 V372 Q110,330 250,350 Q320,362 350,520Z" fill="#17252d"/>
      <polygon points="184,350 256,350 240,164 200,164" fill="#f1ede4"/><polygon points="188,300 252,300 248,254 192,254" fill="#c8504f"/><polygon points="196,208 244,208 241,170 199,170" fill="#c8504f"/>
      <rect x="190" y="156" width="60" height="10" fill="#33505e"/><rect x="204" y="124" width="32" height="34" fill="${lit ? '#fff3c4' : '#1f3440'}" stroke="#33505e" stroke-width="3"/><polygon points="198,124 242,124 220,98" fill="#33505e"/>
      <rect x="212" y="318" width="16" height="32" rx="7" fill="#33505e"/>
      ${color ? `<g transform="translate(740,392)"><circle cx="0" cy="-22" r="34" fill="${color}" opacity=".25"/><path d="M-36,0 h72 l-12,18 h-48z" fill="#0d1d28"/><line x1="0" y1="0" x2="0" y2="-20" stroke="#0d1d28" stroke-width="3"/><circle class="twinkle" cx="0" cy="-22" r="6" fill="${color}"/></g>` : ''}
      <g pointer-events="none">${rep(7, i => `<ellipse class="fog${i % 2 ? ' f2' : ''}" cx="${80 + i * 150}" cy="${250 + (i % 3) * 56}" rx="230" ry="30" fill="#cfe0e8" opacity="${lit ? 0.08 : 0.15}"/>`)}</g>
    </svg>`;
  }

  const keyIcon = c => `<circle cx="14" cy="24" r="8" fill="none" stroke="${c}" stroke-width="5"/><path d="M22,24 H42 M34,24 v7 M40,24 v6" stroke="${c}" stroke-width="5" stroke-linecap="round"/>`;
  const ICONS = {
    key1: keyIcon('#d9a441'), key2: keyIcon('#9aa3b5'), key3: keyIcon('#7fcfe0'),
    letter: '<rect x="8" y="8" width="32" height="34" rx="2" fill="#f3ead2" stroke="#b8a680" stroke-width="1.5"/><path d="M13,17 h22 M13,23 h18 M13,29 h22" stroke="#5a4a3a" stroke-width="2" stroke-dasharray="3 2"/><circle cx="32" cy="36" r="4" fill="#c8504f"/>',
    wheel: '<circle cx="24" cy="24" r="18" fill="#f3ead2" stroke="#c9a26a" stroke-width="3"/><circle cx="24" cy="24" r="10" fill="#fffbe8" stroke="#c9a26a" stroke-width="2"/><circle cx="24" cy="24" r="2.5" fill="#8a6a4a"/><path d="M24,6 v5 M24,37 v5 M6,24 h5 M37,24 h5 M11,11 l4,4 M33,33 l4,4 M37,11 l-4,4 M15,33 l-4,4" stroke="#8a6a4a" stroke-width="2"/>',
    matches: '<rect x="8" y="16" width="32" height="20" rx="2" fill="#f3ead2" stroke="#b8a680" stroke-width="1.5"/><rect x="8" y="16" width="8" height="20" fill="#c8504f"/><line x1="22" y1="30" x2="38" y2="12" stroke="#d9b48a" stroke-width="3" stroke-linecap="round"/><circle cx="38" cy="12" r="3.5" fill="#e8455c"/>',
    oil: '<path d="M14,16 h20 l4,26 h-28 z" fill="#7a8c9a" stroke="#4c5a6c" stroke-width="2"/><rect x="18" y="10" width="12" height="7" fill="#4c5a6c"/><path d="M24,24 q-6,8 0,12 q6,-4 0,-12z" fill="#ffcf33"/>',
    book: '<rect x="9" y="7" width="30" height="36" rx="3" fill="#3d6b6a" stroke="#27484a" stroke-width="2"/><rect x="13" y="7" width="3" height="36" fill="#27484a"/><rect x="21" y="15" width="12" height="9" fill="#e8455c"/><rect x="21" y="24" width="12" height="9" fill="#ffcf33"/>'
  };
  const icon = (id, size = 40) => `<svg viewBox="0 0 48 48" width="${size}" height="${size}" aria-hidden="true">${ICONS[id] || ''}</svg>`;
  const render = (floor, S) => [floor1, floor2, floor3, floor4][floor - 1](S);
  return { render, teleView, exterior, icon };
})();
