// 星期五周报 · 插图（SVG）
const Art = (() => {
  const rep = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join('');
  let fit = 'xMidYMid slice';
  const wrap = (inner, vb = '0 0 200 150', cls = 'pic') => `<svg viewBox="${vb}" class="${cls}" preserveAspectRatio="${fit}" aria-hidden="true">${inner}</svg>`;

  const kitten = (x, y, c, s = 1) => `<g transform="translate(${x},${y}) scale(${s})"><ellipse cx="0" cy="0" rx="9" ry="6" fill="${c}"/><circle cx="-8" cy="-3" r="5" fill="${c}"/><path d="M-12,-6 l1,-5 3,3z M-6,-7 l2,-4 1,4z" fill="${c}"/><path d="M8,0 q6,-2 6,-7" stroke="${c}" stroke-width="2.4" fill="none" stroke-linecap="round"/></g>`;

  const PICS = {
    cats: () => wrap(`<rect width="200" height="150" fill="#3b3a46"/>
      ${rep(3, i => `<g transform="translate(${20 + i * 58},40)" opacity=".5"><circle cx="0" cy="40" r="16" fill="none" stroke="#9aa3b5" stroke-width="3"/><circle cx="40" cy="40" r="16" fill="none" stroke="#9aa3b5" stroke-width="3"/><path d="M0,40 L16,14 L32,40 M16,14 L36,14 M8,12 h10" stroke="#9aa3b5" stroke-width="3" fill="none"/></g>`)}
      <rect y="112" width="200" height="38" fill="#2a2930"/>
      <path d="M38,140 L50,92 L150,92 L162,140Z" fill="#c99a6a" stroke="#8a6a4a" stroke-width="2"/><path d="M50,92 L40,78 L70,88 M150,92 L160,78 L130,88" fill="#d9b48a" stroke="#8a6a4a" stroke-width="1.5"/>
      <ellipse cx="100" cy="118" rx="44" ry="14" fill="#f4f1ea"/><ellipse cx="88" cy="114" rx="16" ry="9" fill="#1b1b22"/><ellipse cx="118" cy="120" rx="14" ry="7" fill="#1b1b22"/>
      <circle cx="62" cy="108" r="14" fill="#f4f1ea"/><path d="M52,98 l0,-12 8,7z" fill="#f4f1ea"/><path d="M66,96 l5,-11 3,10z" fill="#f4f1ea"/><path d="M70,88 l3,4" stroke="#3b3a46" stroke-width="3"/>
      <path d="M54,98 l1,-8 5,5z" fill="#1b1b22"/><circle cx="57" cy="107" r="2" fill="#ffd23f"/><circle cx="66" cy="107" r="2" fill="#ffd23f"/><path d="M60,113 q2,2 4,0" stroke="#e07a8a" fill="none"/>
      ${kitten(104, 132, '#8a8a96')}${kitten(124, 132, '#f2a65a', 0.95)}${kitten(142, 126, '#1b1b22', 0.9)}
      <circle cx="176" cy="20" r="6" fill="#fff" opacity=".85"/><circle cx="176" cy="20" r="3" fill="#e8455c"/>`),
    books: () => wrap(`<rect width="200" height="150" fill="#f6ead2"/><rect x="0" y="0" width="200" height="60" fill="#dff0f4"/><path d="M130,0 L200,0 L200,70Z" fill="#fff8d8" opacity=".7"/>
      <rect y="98" width="200" height="52" fill="#c99a6a"/><rect y="96" width="200" height="6" fill="#a87a52"/>
      <rect x="28" y="46" width="22" height="52" fill="#4f7fd0"/><rect x="52" y="40" width="18" height="58" fill="#e8455c"/><rect x="72" y="50" width="24" height="48" fill="#5cbf6a"/>
      <rect x="30" y="56" width="18" height="4" fill="#fff" opacity=".6"/><rect x="54" y="52" width="14" height="4" fill="#fff" opacity=".6"/><rect x="74" y="60" width="20" height="4" fill="#fff" opacity=".6"/>
      <g transform="rotate(-8 140 82)"><rect x="108" y="64" width="64" height="30" rx="3" fill="#8a6ab0"/><rect x="108" y="64" width="64" height="5" fill="#6b4a90"/></g>
      <g transform="rotate(6 150 50)"><rect x="124" y="28" width="46" height="40" fill="#fffef6" stroke="#cfc4a8"/>${rep(4, i => `<path d="M130,${38 + i * 7} q8,-3 16,0 t16,0" stroke="#5a6a8a" fill="none" stroke-width="1.3"/>`)}</g>`),
    badchart: () => wrap(`<rect width="200" height="150" fill="#fff"/>
      <text x="100" y="16" text-anchor="middle" class="pic-t">新菜单投票结果</text>
      <line x1="40" y1="128" x2="180" y2="128" stroke="#333"/><line x1="40" y1="128" x2="40" y2="26" stroke="#333"/>
      ${[35, 40, 45, 50].map((v, i) => `<text x="34" y="${131 - i * 32}" text-anchor="end" class="pic-s">${v}</text><line x1="38" y1="${128 - i * 32}" x2="40" y2="${128 - i * 32}" stroke="#333"/>`).join('')}
      <rect x="62" y="${128 - (46 - 35) * 6.4}" width="38" height="${(46 - 35) * 6.4}" fill="#e8455c"/><rect x="122" y="${128 - (40 - 35) * 6.4}" width="38" height="${(40 - 35) * 6.4}" fill="#ffb347"/>
      <text x="81" y="${122 - (46 - 35) * 6.4}" text-anchor="middle" class="pic-s">46</text><text x="141" y="${122 - (40 - 35) * 6.4}" text-anchor="middle" class="pic-s">40</text>
      <text x="81" y="142" text-anchor="middle" class="pic-s">番茄面</text><text x="141" y="142" text-anchor="middle" class="pic-s">咖喱饭</text>
      <text x="150" y="44" text-anchor="middle" class="pic-big">压倒性胜出！</text>`),
    goodchart: () => wrap(`<rect width="200" height="150" fill="#fff"/>
      <line x1="34" y1="126" x2="190" y2="126" stroke="#333"/><line x1="34" y1="126" x2="34" y2="18" stroke="#333"/>
      ${[0, 100, 200].map(v => `<text x="30" y="${129 - v * 0.5}" text-anchor="end" class="pic-s">${v}</text><line x1="32" y1="${126 - v * 0.5}" x2="34" y2="${126 - v * 0.5}" stroke="#333"/>`).join('')}
      <line x1="34" y1="26" x2="190" y2="26" stroke="#e8455c" stroke-dasharray="4 3"/><text x="188" y="22" text-anchor="end" class="pic-s" fill="#e8455c">一半：200票</text>
      ${[['番茄面', 140, '#e8455c'], ['咖喱饭', 195, '#ffb347'], ['炸酱面', 65, '#8a6a4a']].map(([n, v, c], i) => `<rect x="${48 + i * 48}" y="${126 - v * 0.5}" width="32" height="${v * 0.5}" fill="${c}"/><text x="${64 + i * 48}" y="${121 - v * 0.5}" text-anchor="middle" class="pic-s">${v}</text><text x="${64 + i * 48}" y="140" text-anchor="middle" class="pic-s">${n}</text>`).join('')}`),
    torn: () => wrap(`<rect width="200" height="150" fill="#9fb4c0"/><rect x="88" y="0" width="24" height="150" fill="#7a6a5a"/><rect x="88" y="0" width="5" height="150" fill="#8f7f6f"/>
      <path d="M56,30 L144,30 L146,64 L132,58 L124,74 L110,66 L98,82 L84,70 L70,80 L58,66Z" fill="#fffdf3" stroke="#cfc4a8"/>
      <text x="100" y="44" text-anchor="middle" class="pic-s">……梧桐街……</text><text x="100" y="58" text-anchor="middle" class="pic-b">整体拆除</text>
      <path d="M64,96 L118,90 L120,124 L100,118 L86,128 L66,120Z" fill="#fffdf3" stroke="#cfc4a8"/>
      <text x="92" y="106" text-anchor="middle" class="pic-s">10月20日起……</text><text x="94" y="118" text-anchor="middle" class="pic-s">……街道办事处</text>
      ${rep(5, i => `<rect x="${60 + i * 18}" y="${84 + (i % 2) * 4}" width="5" height="3" fill="#cfc4a8" opacity=".6"/>`)}`),
    street: () => wrap(`<rect width="200" height="150" fill="#cfe8f2"/><circle cx="168" cy="26" r="12" fill="#ffd98a"/>
      <rect x="0" y="60" width="56" height="64" fill="#f6b7c8"/><rect x="8" y="76" width="40" height="26" fill="#fff6fa"/><text x="28" y="72" text-anchor="middle" class="pic-s">花店</text>
      <rect x="144" y="56" width="56" height="68" fill="#f2c6a8"/><rect x="152" y="76" width="40" height="26" fill="#fff4ea"/><text x="172" y="70" text-anchor="middle" class="pic-s">蛋糕房</text>
      <rect y="124" width="200" height="26" fill="#c9c0b0"/><path d="M0,128 H200" stroke="#fff" stroke-dasharray="10 8" stroke-width="2"/>
      ${[70, 128].map(x => `<rect x="${x - 3}" y="88" width="6" height="38" fill="#8a6a4a"/><circle cx="${x}" cy="78" r="20" fill="#6bbf78"/><circle cx="${x - 12}" cy="86" r="13" fill="#5ba86a"/><circle cx="${x + 12}" cy="84" r="13" fill="#7cc98a"/>`).join('')}
      ${[99, 40, 160].map(x => `<line x1="${x}" y1="124" x2="${x}" y2="70" stroke="#4c5a6c" stroke-width="3"/><path d="M${x},70 q10,-4 14,4" stroke="#4c5a6c" stroke-width="3" fill="none"/><rect x="${x + 9}" y="72" width="10" height="5" rx="2" fill="#ffe27a"/>`).join('')}`),
    zhou: () => wrap(`<rect width="200" height="150" fill="#e8f0e4"/>
      <path d="M50,150 Q50,104 100,100 Q150,104 150,150Z" fill="#6b7fa8"/>
      <circle cx="100" cy="70" r="34" fill="#f6d2b4"/><path d="M68,60 Q72,32 100,32 Q128,32 132,60 Q120,44 100,46 Q80,44 68,60Z" fill="#e8e4dc"/>
      <circle cx="86" cy="70" r="10" fill="none" stroke="#3a3a3a" stroke-width="3"/><circle cx="114" cy="70" r="10" fill="none" stroke="#3a3a3a" stroke-width="3"/><path d="M96,70 h8" stroke="#3a3a3a" stroke-width="3"/>
      <circle cx="86" cy="71" r="2.5" fill="#3a3a3a"/><circle cx="114" cy="71" r="2.5" fill="#3a3a3a"/><path d="M88,90 q12,8 24,0" stroke="#a8604a" stroke-width="3" fill="none" stroke-linecap="round"/>`),
    title: () => wrap(`<defs><linearGradient id="tsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe3c2"/><stop offset="1" stop-color="#fff6ea"/></linearGradient></defs>
      <rect width="400" height="240" fill="url(#tsky)"/><circle cx="350" cy="44" r="22" fill="#ffd98a"/>
      <rect x="40" y="38" width="320" height="176" rx="8" fill="#a8613f"/><rect x="52" y="50" width="296" height="152" fill="#c9a26a"/>
      ${rep(30, i => `<circle cx="${60 + (i * 53) % 280}" cy="${58 + (i * 37) % 138}" r="1.4" fill="#8a6a4a" opacity=".5"/>`)}
      <g transform="rotate(-2 150 126)"><rect x="76" y="62" width="150" height="128" fill="#fbf7ee" stroke="#d8cfb8"/>
        <text x="151" y="84" text-anchor="middle" class="pic-mast">星期五周报</text><line x1="84" y1="90" x2="218" y2="90" stroke="#2f3542" stroke-width="1.5"/>
        <rect x="84" y="96" width="72" height="48" fill="#ddd6c4"/>${kitten(120, 128, '#2f3542', 1.4)}
        ${rep(6, i => `<line x1="162" y1="${100 + i * 8}" x2="${218 - (i % 3) * 8}" y2="${100 + i * 8}" stroke="#9aa0aa" stroke-width="2"/>`)}
        ${rep(4, i => `<line x1="84" y1="${154 + i * 8}" x2="${218 - (i % 2) * 20}" y2="${154 + i * 8}" stroke="#9aa0aa" stroke-width="2"/>`)}</g>
      <circle cx="151" cy="62" r="5" fill="#e8455c"/>
      <g transform="rotate(5 290 120)"><rect x="244" y="74" width="88" height="92" fill="#fff8b8" stroke="#e0d080"/><circle cx="288" cy="78" r="5" fill="#4f8fe0"/>
        <text x="288" y="104" text-anchor="middle" class="pic-s">本周五出刊！</text><text x="288" y="124" text-anchor="middle" class="pic-s">招记者</text><text x="288" y="142" text-anchor="middle" class="pic-s">爱较真的来</text></g>`, '0 0 400 240', 'title-svg')
  };
  const pic = (key, how = 'xMidYMid slice') => { fit = how; const out = PICS[key] ? PICS[key]() : ''; fit = 'xMidYMid slice'; return out; };
  return { pic };
})();
