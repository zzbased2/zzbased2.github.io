// 星期天花店 · SVG 绘制
const Art = (() => {
  const rep = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join('');
  const ring = (n, dist, rx, ry, fill, stroke, off = 0) =>
    rep(n, i => `<ellipse cx="0" cy="${-dist}" rx="${rx}" ry="${ry}" fill="${fill}" stroke="${stroke}" stroke-width="1" transform="rotate(${off + i * 360 / n})"/>`);
  const mini = (x, y, n, r, fill, stroke, center) =>
    `<g transform="translate(${x},${y})">${ring(n, r * 0.9, r * 0.75, r * 0.85, fill, stroke)}<circle r="${r * 0.45}" fill="${center}"/></g>`;

  const heads = {
    sunflower: () => ring(16, 18, 5, 11, '#ffd23f', '#e8a90c') + ring(16, 14, 4.5, 9, '#ffc21a', '#e8a90c', 11.25) +
      `<circle r="11.5" fill="#7a4a24" stroke="#5c3418"/>` +
      rep(14, i => { const a = i * 2.4, d = 2 + i * 0.6; return `<circle cx="${(Math.cos(a) * d).toFixed(1)}" cy="${(Math.sin(a) * d).toFixed(1)}" r="1.1" fill="#4a2a12"/>`; }),
    carnation: () => rep(12, i => { const a = i * Math.PI / 6; return `<circle cx="${(Math.cos(a) * 14).toFixed(1)}" cy="${(Math.sin(a) * 14).toFixed(1)}" r="8" fill="#f7a1c0" stroke="#e07aa0"/>`; }) +
      rep(8, i => { const a = i * Math.PI / 4 + 0.3; return `<circle cx="${(Math.cos(a) * 8).toFixed(1)}" cy="${(Math.sin(a) * 8).toFixed(1)}" r="7" fill="#f9b8d0" stroke="#e88bb0"/>`; }) +
      `<circle r="6" fill="#f48fb1" stroke="#e07aa0"/>`,
    daisy: () => ring(14, 13, 4, 10, '#ffffff', '#d9d2c5') + `<circle r="7" fill="#ffcf33" stroke="#e0a800"/>`,
    babysbreath: () => {
      const pts = [[0, -14], [-11, -6], [10, -8], [-4, 2], [7, 4], [-13, 8], [13, 9], [0, 13], [-6, -10], [5, -14]];
      return pts.map(([x, y]) => `<line x1="0" y1="20" x2="${x}" y2="${y}" stroke="#8fbf6f" stroke-width="0.8"/>`).join('') +
        pts.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3.4" fill="#ffffff" stroke="#d8d8d8" stroke-width="0.8"/>`).join('');
    },
    tulip: () => `<path d="M-15,-4 C-17,-24 -7,-28 0,-19 C7,-28 17,-24 15,-4 C13,12 -13,12 -15,-4Z" fill="#f78fb3" stroke="#d96690" stroke-width="1.2"/>` +
      `<path d="M-7,-2 C-8,-22 8,-22 7,-2 C6,9 -6,9 -7,-2Z" fill="#fbb0cb" stroke="#e07aa0" stroke-width="1"/>`,
    forgetmenot: () => mini(-10, -6, 5, 6, '#7db9ff', '#4f8fe0', '#ffe066') + mini(10, -9, 5, 6, '#8cc4ff', '#4f8fe0', '#ffe066') +
      mini(0, 7, 5, 6.5, '#6aaef9', '#4f8fe0', '#ffe066') + mini(-2, -18, 5, 5, '#9ccdff', '#4f8fe0', '#ffe066') + mini(13, 6, 5, 5, '#7db9ff', '#4f8fe0', '#ffe066'),
    hyacinth: () => {
      let s = '';
      for (let r = 0; r < 8; r++) {
        const y = -30 + r * 6, w = 4 + Math.min(r, 5) * 1.3;
        [-w, 0, w].forEach((x, k) => { if (r === 0 && k !== 1) return; s += mini(x + (r % 2 ? 2 : -2), y, 5, 4.2, r % 2 ? '#a98ae6' : '#9877dc', '#7a58c4', '#e8dcff'); });
      }
      return s;
    },
    lavender: () => {
      const spike = (dx, rot) => `<g transform="translate(${dx},0) rotate(${rot})"><line x1="0" y1="18" x2="0" y2="-34" stroke="#6aa84f" stroke-width="1.4"/>` +
        rep(10, i => `<ellipse cx="${i % 2 ? 2.6 : -2.6}" cy="${-32 + i * 4.6}" rx="2.8" ry="3.8" fill="${i % 3 ? '#9b7fd8' : '#b49af0'}" stroke="#7458c0" stroke-width="0.6"/>`) + '</g>';
      return spike(-6, -8) + spike(6, 7) + spike(0, 0);
    },
    gerbera: () => ring(20, 16, 3, 10, '#ff9a3c', '#e87510') + ring(20, 10, 2.5, 6, '#ffb566', '#e88a2a', 9) +
      `<circle r="7" fill="#5b3a1e"/><circle r="4" fill="#8a5a2b"/>`,
    lily: () => rep(6, i => `<path d="M0,0 C-7,-10 -5,-22 0,-28 C5,-22 7,-10 0,0Z" fill="${i % 2 ? '#ffffff' : '#fdf6fb'}" stroke="#e2cfe0" stroke-width="1" transform="rotate(${i * 60 + 30})"/>`) +
      rep(6, i => `<circle cx="${(Math.cos(i) * 6).toFixed(1)}" cy="${(Math.sin(i * 1.7) * 6 - 4).toFixed(1)}" r="0.9" fill="#f2a7c3"/>`) +
      rep(5, i => { const a = -Math.PI / 2 + (i - 2) * 0.45; const x = (Math.cos(a) * 12).toFixed(1), y = (Math.sin(a) * 12).toFixed(1); return `<line x1="0" y1="0" x2="${x}" y2="${y}" stroke="#b8d68a" stroke-width="0.9"/><ellipse cx="${x}" cy="${y}" rx="1.8" ry="1.1" fill="#e8892a"/>`; }),
    hydrangea: () => {
      const cols = ['#8fb8f5', '#a9c6fb', '#7aa6ee', '#b6c8fa'];
      let s = `<circle r="22" fill="#9fbff7"/>`;
      for (let i = 0; i < 19; i++) {
        const a = i * 2.4, d = i === 0 ? 0 : 6 + (i % 3) * 6;
        const x = Math.cos(a) * d, y = Math.sin(a) * d;
        s += `<g transform="translate(${x.toFixed(1)},${y.toFixed(1)}) rotate(${i * 23})">${ring(4, 3.4, 3.2, 3.4, cols[i % 4], '#5f8ddc')}<circle r="1" fill="#e8f0ff"/></g>`;
      }
      return s;
    },
    rose: () => ring(5, 13, 11, 9, '#ef5a6f', '#b5223a') + `<circle r="14" fill="#e8455c" stroke="#b5223a"/>` +
      `<path d="M-10,4 C-12,-9 2,-14 9,-7 C14,0 5,11 -4,9 C-9,7 -9,0 -4,-2 C1,-4 5,1 1,4" fill="none" stroke="#a81f35" stroke-width="1.8" stroke-linecap="round"/>`,
    lisianthus: () => ring(5, 10, 12, 11, '#b48ae6', '#8a5fc8') + ring(5, 5, 8, 8, '#c9a6f0', '#8a5fc8', 36) +
      `<circle r="4.5" fill="#efe4fc" stroke="#a07ad8"/>`
  };

  const flowerById = id => FLOWERS.find(f => f.id === id);

  function headIcon(id, size = 56, locked = false) {
    const inner = heads[id] ? heads[id]() : '';
    return `<svg viewBox="-36 -36 72 72" width="${size}" height="${size}" class="${locked ? 'locked-svg' : ''}" aria-hidden="true">${inner}</svg>`;
  }

  // 15 个位置：x, y, 旋转
  const SLOTS = [
    [150, 112, 0], [118, 128, -10], [182, 128, 10], [150, 78, 0], [90, 152, -18], [210, 152, 18],
    [122, 92, -8], [178, 92, 8], [150, 150, 0], [96, 112, -14], [204, 112, 14], [124, 166, -6],
    [176, 166, 6], [70, 128, -24], [230, 128, 24]
  ];

  function wrapPattern(w, clip) {
    if (w.pattern === 'stars') return `<g clip-path="url(#${clip})">${rep(26, i => `<circle cx="${70 + (i * 37) % 160}" cy="${195 + (i * 23) % 120}" r="${i % 4 ? 1.1 : 2}" fill="#fff6c7" opacity="0.9"/>`)}</g>`;
    if (w.pattern === 'dots') return `<g clip-path="url(#${clip})">${rep(30, i => `<circle cx="${70 + (i * 29) % 160}" cy="${195 + (i * 41) % 120}" r="2.2" fill="#ffffff" opacity="0.7"/>`)}</g>`;
    if (w.pattern === 'news') return `<g clip-path="url(#${clip})">${rep(14, i => `<line x1="60" y1="${205 + i * 8}" x2="240" y2="${205 + i * 8}" stroke="#a79c86" stroke-width="1.2" stroke-dasharray="${8 + i % 3 * 4} 3" opacity="0.6"/>`)}</g>`;
    if (w.pattern === 'lace') return rep(13, i => `<circle cx="${84 + i * 11}" cy="${200 + Math.abs(6 - i) * 0.6}" r="5.5" fill="#fffaf5" stroke="${w.edge}" stroke-width="0.8"/>`);
    return '';
  }

  // items: 花的 id 数组；返回带 data-idx 的 SVG
  function bouquet(items, wrapId = 'kraft', ribbonId = 'white', opts = {}) {
    const w = WRAPS.find(x => x.id === wrapId) || WRAPS[0];
    const rb = RIBBONS.find(x => x.id === ribbonId) || RIBBONS[0];
    const uid = 'b' + Math.random().toString(36).slice(2, 8);
    const n = Math.min(items.length, SLOTS.length);
    const order = items.slice(0, n).map((id, idx) => ({ id, idx, h: (flowerById(id) || {}).height || 1 }))
      .sort((a, b) => b.h - a.h || a.idx - b.idx);
    const slots = SLOTS.slice(0, n).slice().sort((a, b) => a[1] - b[1]);
    const placed = order.map((o, k) => ({ ...o, x: slots[k][0], y: slots[k][1], r: slots[k][2] }))
      .sort((a, b) => a.y - b.y || Math.abs(a.x - 150) - Math.abs(b.x - 150));
    const gx = 150, gy = 262;
    const stems = placed.map(p => `<path d="M${p.x},${p.y + 10} Q${(p.x + gx) / 2},${(p.y + gy) / 2 + 10} ${gx + (p.x - 150) * 0.08},${gy + 30}" stroke="#6aa84f" stroke-width="3" fill="none" stroke-linecap="round"/>`).join('');
    const headsSvg = placed.map(p => `<g class="bq-head${opts.interactive ? ' tap' : ''}" data-idx="${p.idx}" transform="translate(${p.x},${p.y}) rotate(${p.r}) scale(${p.h >= 2.5 ? 1.05 : 1})">${heads[p.id] ? heads[p.id]() : ''}</g>`).join('');
    const leaves = n ? `<ellipse cx="112" cy="196" rx="24" ry="9" fill="#7cba5c" stroke="#5c9a40" transform="rotate(-35 112 196)"/><ellipse cx="190" cy="196" rx="24" ry="9" fill="#8bc76a" stroke="#5c9a40" transform="rotate(35 190 196)"/>` : '';
    const empty = n ? '' : `<text x="150" y="130" text-anchor="middle" class="bq-empty">从花架上选花放进来吧</text>`;
    return `<svg viewBox="0 0 300 340" class="bouquet-svg" role="img" aria-label="花束预览">
      <defs><clipPath id="${uid}"><path d="M78,200 L222,200 L163,326 L137,326 Z"/></clipPath></defs>
      <path d="M150,282 L52,120 Q150,${n ? 40 : 90} 248,120 Z" fill="${w.back}" stroke="${w.edge}" stroke-width="1.5" opacity="${n ? 1 : 0.6}"/>
      ${stems}${leaves}${headsSvg}${empty}
      <path d="M78,200 L222,200 L163,326 L137,326 Z" fill="${w.front}" stroke="${w.edge}" stroke-width="1.5"/>
      ${wrapPattern(w, uid)}
      <path d="M78,200 L150,236 L222,200" fill="none" stroke="${w.edge}" stroke-width="1.2" opacity="0.6"/>
      <g transform="translate(150,268)">
        <path d="M-4,4 L-16,38 L-8,34 L-2,42 Z" fill="${rb.color}" stroke="${rb.dark}"/>
        <path d="M4,4 L16,38 L8,34 L2,42 Z" fill="${rb.color}" stroke="${rb.dark}"/>
        <ellipse cx="-15" cy="-2" rx="15" ry="9" fill="${rb.color}" stroke="${rb.dark}" stroke-width="1.5" transform="rotate(-15 -15 -2)"/>
        <ellipse cx="15" cy="-2" rx="15" ry="9" fill="${rb.color}" stroke="${rb.dark}" stroke-width="1.5" transform="rotate(15 15 -2)"/>
        <circle r="6" fill="${rb.color}" stroke="${rb.dark}" stroke-width="1.5"/>
      </g>
    </svg>`;
  }

  function shopScene(decor = [], name = '') {
    const has = id => decor.includes(id);
    const stripes = rep(10, i => `<path d="M${20 + i * 36},70 h36 v24 q-18,16 -36,0 Z" fill="${i % 2 ? '#fffaf3' : '#f48fb1'}" stroke="#e07aa0" stroke-width="1"/>`);
    const windowFlowers = rep(5, i => `<g transform="translate(${66 + i * 22},${178}) scale(0.38)">${heads[['tulip', 'daisy', 'sunflower', 'carnation', 'forgetmenot'][i]]()}</g>`);
    const sign = name ? `${name}的星期天花店` : '星期天花店';
    return `<svg viewBox="0 0 400 270" class="scene-svg" role="img" aria-label="花店外观">
      <defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe9d6"/><stop offset="1" stop-color="#fff6ec"/></linearGradient></defs>
      <rect width="400" height="270" fill="url(#sky)"/>
      <circle cx="350" cy="40" r="20" fill="#ffd98a" opacity="0.8"/>
      <ellipse cx="70" cy="34" rx="30" ry="10" fill="#fff" opacity="0.8"/><ellipse cx="270" cy="22" rx="24" ry="8" fill="#fff" opacity="0.7"/>
      <rect x="30" y="52" width="340" height="190" rx="6" fill="#fff3e2" stroke="#e8c9a6" stroke-width="2"/>
      <rect x="20" y="62" width="360" height="12" rx="4" fill="#e07aa0"/>
      ${stripes}
      <rect x="110" y="28" width="180" height="30" rx="10" fill="#fffaf3" stroke="#c99a6a" stroke-width="2"/>
      <text x="200" y="49" text-anchor="middle" class="scene-sign" font-size="${sign.length > 8 ? 13 : 16}">${escapeXml(sign)}</text>
      <rect x="54" y="116" width="128" height="76" rx="6" fill="#d8eef6" stroke="#c99a6a" stroke-width="3"/>
      <line x1="118" y1="116" x2="118" y2="192" stroke="#c99a6a" stroke-width="2"/>
      ${windowFlowers}
      <rect x="54" y="190" width="128" height="10" fill="#c99a6a"/>
      <rect x="230" y="110" width="80" height="132" rx="6" fill="#a8d8c6" stroke="#6fae96" stroke-width="3"/>
      <rect x="242" y="122" width="56" height="50" rx="4" fill="#e6f6f0" stroke="#6fae96"/>
      <circle cx="298" cy="182" r="3.5" fill="#f5c542"/>
      <rect x="218" y="242" width="104" height="8" rx="3" fill="#d9b48a"/>
      <rect x="0" y="248" width="400" height="22" fill="#e6d3bd"/>
      <g transform="translate(330,212)"><rect x="-12" y="0" width="24" height="30" rx="3" fill="#c99a6a"/>${['sunflower', 'gerbera'].map((f, i) => `<g transform="translate(${i ? 6 : -6},-4) scale(0.32)">${heads[f]()}</g>`).join('')}</g>
      ${has('bunting') ? `<path d="M30,104 Q200,128 370,104" fill="none" stroke="#c99a6a"/>` + rep(11, i => { const x = 40 + i * 30, y = 106 + Math.sin(i / 10 * Math.PI) * 11; return `<path d="M${x},${y} l12,0 l-6,12 Z" fill="${['#f78fb3', '#ffcf33', '#7db9ff', '#a6dfcc', '#b48ae6'][i % 5]}"/>`; }) : ''}
      ${has('chime') ? `<g class="sway" transform="translate(212,96)"><line x1="0" y1="0" x2="0" y2="14" stroke="#9a8"/><path d="M-8,14 q8,-10 16,0 z" fill="#a6dfcc" stroke="#6fae96"/>${rep(3, i => `<line x1="${-5 + i * 5}" y1="15" x2="${-5 + i * 5}" y2="28" stroke="#c9b"/><rect x="${-6 + i * 5}" y="28" width="2.4" height="6" fill="#f5c542"/>`)}</g>` : ''}
      ${has('pots') ? rep(4, i => `<g transform="translate(${66 + i * 34},104)"><path d="M-8,0 h16 l-3,12 h-10 z" fill="#d9825b"/><g transform="translate(0,-4) scale(0.3)">${heads[['carnation', 'daisy', 'tulip', 'lavender'][i]]()}</g></g>`) : ''}
      ${has('lights') ? rep(14, i => `<circle class="twinkle" style="animation-delay:${i * 0.2}s" cx="${36 + i * 25}" cy="${98 + Math.sin(i) * 3}" r="3.2" fill="${['#ffd98a', '#ffb3c7', '#bfe3ff'][i % 3]}"/>`) : ''}
      ${has('starlamp') ? `<g class="sway" transform="translate(330,64)"><line x1="0" y1="0" x2="0" y2="18" stroke="#c99a6a"/><path d="M0,16 l5,10 11,1 -8,7 3,11 -11,-6 -11,6 3,-11 -8,-7 11,-1 z" fill="#ffd23f" stroke="#e8a90c" transform="translate(0,-2) scale(0.8)"/></g>` : ''}
      ${has('cat') ? `<g transform="translate(206,236)"><ellipse cx="0" cy="0" rx="16" ry="9" fill="#f2a65a"/><circle cx="-13" cy="-8" r="8" fill="#f2a65a"/><path d="M-19,-13 l2,-7 4,5 z M-11,-14 l3,-6 2,7 z" fill="#f2a65a"/><path d="M-16,-8 q1,1.5 2,0 M-11,-8 q1,1.5 2,0" stroke="#5a3a2a" fill="none"/><path class="tail" d="M15,0 q12,-4 8,-16" stroke="#f2a65a" stroke-width="4" fill="none" stroke-linecap="round"/></g>` : ''}
    </svg>`;
  }

  function escapeXml(s) { return String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); }

  return { headIcon, bouquet, shopScene, escapeXml };
})();
