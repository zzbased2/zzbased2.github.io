// 星期六蛋糕房 · SVG 绘制
const Art = (() => {
  const rep = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join('');
  const shade = (hex, k) => {
    const n = parseInt(hex.slice(1), 16), f = v => Math.max(0, Math.min(255, Math.round(v * k)));
    return '#' + [n >> 16, (n >> 8) & 255, n & 255].map(v => f(v).toString(16).padStart(2, '0')).join('');
  };
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  // 单个装饰的小图形，画在 (0,0) 周围
  const TOP = {
    t_straw: () => '<path d="M0,-6 C6,-6 8,0 0,9 C-8,0 -6,-6 0,-6Z" fill="#e8455c" stroke="#b5223a" stroke-width=".8"/><path d="M-4,-6 l4,-4 4,4 -4,2z" fill="#5ba86a"/><circle cx="-2" cy="0" r=".7" fill="#ffd"/><circle cx="2" cy="2" r=".7" fill="#ffd"/>',
    t_mango: () => '<rect x="-5" y="-5" width="10" height="9" rx="2" fill="#ffc23a" stroke="#e89a10" stroke-width=".8"/><rect x="-3" y="-3" width="4" height="2" fill="#ffe08a"/>',
    t_blue: () => '<circle cx="-3" cy="0" r="4" fill="#4f5fb0"/><circle cx="4" cy="1" r="4" fill="#3f4fa0"/><circle cx="0" cy="-4" r="3.6" fill="#5a6ac0"/><circle cx="0" cy="-5" r="1" fill="#2a3070"/>',
    mint: () => '<path d="M0,6 Q-9,-2 0,-9 Q9,-2 0,6Z" fill="#5ba86a" stroke="#3d8a4e" stroke-width=".8"/><path d="M0,5 V-7" stroke="#3d8a4e" stroke-width=".8"/>',
    sprinkles: () => rep(6, i => `<rect x="-1" y="-4" width="2" height="7" rx="1" fill="${['#e8455c', '#ffcf33', '#4f8fe0', '#5cbf6a', '#f78fb3', '#a17ee0'][i]}" transform="rotate(${i * 61}) translate(${(i % 3) * 3 - 3},${(i % 2) * 3 - 1})"/>`),
    sugarflower: () => rep(5, i => `<ellipse cx="0" cy="-4.5" rx="3.2" ry="4.2" fill="#fff6fa" stroke="#f2b8cc" stroke-width=".8" transform="rotate(${i * 72})"/>`) + '<circle r="2.4" fill="#ffcf33"/>',
    plaque: () => '<rect x="-12" y="-7" width="24" height="13" rx="2" fill="#5a3524" stroke="#3a2016"/><path d="M-6,-1 q3,-4 6,0 q3,-4 6,0 q-3,5 -6,6 q-3,-1 -6,-6z" fill="#fff6e6" transform="scale(.6) translate(0,0)"/>',
    almond: () => '<ellipse cx="-3" cy="0" rx="2.4" ry="5" fill="#f2d6a8" stroke="#c99a6a" stroke-width=".7" transform="rotate(-30)"/><ellipse cx="3" cy="1" rx="2.4" ry="5" fill="#ecc890" stroke="#c99a6a" stroke-width=".7" transform="rotate(25)"/>',
    star: () => '<path d="M0,-7 l2,5 5.5,.4 -4.2,3.4 1.4,5.4 -4.7,-3 -4.7,3 1.4,-5.4 -4.2,-3.4 5.5,-.4z" fill="#ffd23f" stroke="#e8a90c" stroke-width=".8"/>',
    gold: () => '<path d="M-6,-3 l5,-4 6,2 2,6 -5,4 -6,-2z" fill="#f5c542" stroke="#d9a441" stroke-width=".6"/><path d="M-3,-2 l4,1" stroke="#fff3c4" stroke-width="1"/>',
    macaron: () => '<ellipse cx="0" cy="-3" rx="8" ry="4" fill="#f6b7c8" stroke="#d98aa5" stroke-width=".8"/><rect x="-7" y="-2" width="14" height="3" fill="#fff6e6"/><ellipse cx="0" cy="3" rx="8" ry="4" fill="#f6b7c8" stroke="#d98aa5" stroke-width=".8"/>'
  };
  const COUNTS = { plaque: 1, gold: 4, macaron: 3, sugarflower: 5, star: 6, sprinkles: 7, almond: 6, mint: 4, t_straw: 5, t_mango: 6, t_blue: 6 };

  function cake(c, opts = {}) {
    const by = Rules.byId;
    const size = SIZES[c.size || 0], w = size.w, h = 64 + (c.size || 0) * 8;
    const cx = 160, top = 236 - h, ry = w * 0.16;
    const base = c.base && by(c.base), fill = c.fill && by(c.fill), frost = c.frost && by(c.frost);
    if (!base) {
      return `<svg viewBox="0 0 320 300" class="cake-svg"><ellipse cx="160" cy="250" rx="140" ry="24" fill="#eef1f4" stroke="#cfd6dd" stroke-width="2"/><ellipse cx="160" cy="246" rx="112" ry="17" fill="#f8fafb"/>
        <text x="160" y="150" text-anchor="middle" class="cake-empty">先选一个蛋糕胚吧</text></svg>`;
    }
    const naked = !frost || frost.id === 'naked';
    const bodyCol = naked ? base.hex : frost.hex, edge = shade(bodyCol, 0.82);
    const fillHex = fill && fill.id !== 'nofill' ? fill.hex : null;
    let body = `<rect x="${cx - w / 2}" y="${top}" width="${w}" height="${h}" fill="${bodyCol}"/>`;
    if (naked) {
      if (fillHex) body += `<rect x="${cx - w / 2}" y="${top + h * 0.45}" width="${w}" height="${h * 0.14}" fill="${fillHex}"/>`;
      body += `<rect x="${cx - w / 2}" y="${top + h * 0.42}" width="${w}" height="3" fill="#fff6e6" opacity=".8"/>`;
    }
    body += `<ellipse cx="${cx}" cy="${top + h}" rx="${w / 2}" ry="${ry}" fill="${bodyCol}"/>`;
    // 切面：从侧面看见里面的层次
    const sx = cx + w / 2 - w * 0.3, sw = w * 0.3;
    const slice = `<path d="M${sx},${top + 2} L${cx + w / 2},${top + 2} L${cx + w / 2},${top + h - 2} L${sx},${top + h - 2}Z" fill="${base.hex}" stroke="${shade(base.hex, 0.8)}" stroke-width="1"/>
      ${fillHex ? `<rect x="${sx}" y="${top + h * 0.42}" width="${sw}" height="${h * 0.16}" fill="${fillHex}"/>` : ''}
      ${naked ? '' : `<rect x="${sx}" y="${top}" width="${sw}" height="7" fill="${frost.hex}"/>`}
      ${rep(5, i => `<circle cx="${sx + 6 + (i * 13) % (sw - 10)}" cy="${top + 14 + (i * 17) % (h - 26)}" r="1.4" fill="${shade(base.hex, 0.75)}" opacity=".6"/>`)}`;
    const topCol = naked ? base.hex : frost.hex;
    const piping = naked ? '' : rep(Math.round(w / 15), i => {
      const a = Math.PI * (i / Math.round(w / 15)) + 0.05;
      const x = cx - Math.cos(a) * (w / 2 - 5), y = top + Math.sin(a) * ry * 0.95;
      return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="5" fill="${shade(frost.hex, 0.95)}" stroke="${edge}" stroke-width=".6"/>`;
    });
    // 装饰：围着顶面摆一圈
    const tops = (c.tops || []).filter(id => TOP[id]);
    let decor = '';
    const spots = [];
    tops.forEach((id, k) => {
      const n = COUNTS[id] || 4;
      for (let i = 0; i < n; i++) {
        const ring = id === 'plaque' ? 0 : k % 2 ? 0.45 : 0.75;
        const a = (i / n) * Math.PI * 2 + k * 0.7;
        spots.push({ id, x: cx + Math.cos(a) * (w / 2 - 14) * ring, y: top + Math.sin(a) * ry * ring * 0.9 });
      }
    });
    spots.sort((p, q) => p.y - q.y).forEach(s => { decor += `<g transform="translate(${s.x.toFixed(1)},${(s.y - 3).toFixed(1)}) scale(${0.9 + (c.size || 0) * 0.06})">${TOP[s.id]()}</g>`; });
    const candle = c.candle ? String(c.candle).split('').map((d, i, a) => {
      const x = cx + (i - (a.length - 1) / 2) * 26, y = top - 8;
      return `<g transform="translate(${x},${y})"><text y="0" text-anchor="middle" class="candle-num">${d}</text><line x1="0" y1="-30" x2="0" y2="-36" stroke="#5a4040" stroke-width="1.5"/><path class="flame" d="M0,-37 q-5,-7 0,-15 q5,8 0,15z" fill="#ffb347"/></g>`;
    }).join('') : '';
    const label = opts.label ? `<text x="160" y="290" text-anchor="middle" class="cake-label">${esc(opts.label)}</text>` : '';
    return `<svg viewBox="0 0 320 300" class="cake-svg" role="img" aria-label="蛋糕预览">
      <ellipse cx="160" cy="250" rx="140" ry="24" fill="#eef1f4" stroke="#cfd6dd" stroke-width="2"/><ellipse cx="160" cy="246" rx="112" ry="17" fill="#f8fafb"/>
      ${body}${slice}
      <ellipse cx="${cx}" cy="${top}" rx="${w / 2}" ry="${ry}" fill="${topCol}" stroke="${shade(topCol, 0.85)}" stroke-width="1.2"/>
      ${piping}${decor}${candle}${label}
    </svg>`;
  }

  // 食材卡片上的小图标
  function icon(id, size = 46) {
    const it = Rules.byId(id);
    let g = '';
    if (it.cat === 'base') g = `<path d="M6,34 L24,14 L42,34 Z" fill="${it.hex}" stroke="${shade(it.hex, 0.75)}" stroke-width="1.5"/><path d="M6,34 h36 v6 h-36z" fill="${shade(it.hex, 0.9)}" stroke="${shade(it.hex, 0.75)}" stroke-width="1.5"/>`;
    else if (it.cat === 'fill') g = it.id === 'nofill' ? '<circle cx="24" cy="26" r="14" fill="none" stroke="#c8b8b0" stroke-width="2" stroke-dasharray="4 3"/><path d="M14,36 L34,16" stroke="#c8b8b0" stroke-width="2"/>'
      : `<path d="M12,18 h24 l-2,22 h-20z" fill="#f4f1ea" stroke="#c8b8b0" stroke-width="1.5"/><path d="M13,24 h22 l-1.5,15 h-19z" fill="${it.hex}"/><rect x="10" y="13" width="28" height="6" rx="2" fill="#d8cfc4"/>`;
    else if (it.cat === 'frost') g = it.id === 'naked' ? '<path d="M8,36 h32 v-14 h-32z" fill="#f6dc96" stroke="#c99a6a" stroke-width="1.5"/><path d="M8,29 h32" stroke="#e8455c" stroke-width="3"/>'
      : `<path d="M24,8 C34,16 38,22 34,28 C40,30 38,38 24,40 C10,38 8,30 14,28 C10,22 14,16 24,8Z" fill="${it.hex}" stroke="${shade(it.hex, 0.8)}" stroke-width="1.5"/><path d="M18,22 q6,-4 12,0" stroke="${shade(it.hex, 0.85)}" fill="none" stroke-width="1.5"/>`;
    else g = `<g transform="translate(24,25) scale(1.9)">${TOP[id]()}</g>`;
    return `<svg viewBox="0 0 48 48" width="${size}" height="${size}" aria-hidden="true">${g}</svg>`;
  }

  function shop(decor = [], name = '') {
    const has = id => decor.includes(id);
    const sign = name ? `${name}的星期六蛋糕房` : '星期六蛋糕房';
    const awning = rep(10, i => `<path d="M${20 + i * 36},70 h36 v24 q-18,16 -36,0 Z" fill="${i % 2 ? '#fff6ea' : '#c9805a'}" stroke="#a8613f" stroke-width="1"/>`);
    const mini = (x, y, f, k) => `<g transform="translate(${x},${y}) scale(.32)">${cake({ size: 0, base: k, frost: f, tops: [['t_straw', 'sprinkles', 'star'][x % 3]] })}</g>`;
    return `<svg viewBox="0 0 400 270" class="scene-svg" role="img" aria-label="蛋糕房外观">
      <defs><linearGradient id="skyC" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe6cf"/><stop offset="1" stop-color="#fff5ea"/></linearGradient></defs>
      <rect width="400" height="270" fill="url(#skyC)"/><circle cx="352" cy="38" r="20" fill="#ffd98a" opacity=".8"/>
      <ellipse cx="72" cy="32" rx="30" ry="10" fill="#fff" opacity=".8"/><ellipse cx="270" cy="20" rx="24" ry="8" fill="#fff" opacity=".7"/>
      <rect x="30" y="52" width="340" height="190" rx="6" fill="#fff8ee" stroke="#e6cbb0" stroke-width="2"/>
      <rect x="20" y="62" width="360" height="12" rx="4" fill="#a8613f"/>${awning}
      <rect x="106" y="26" width="188" height="30" rx="10" fill="#fffaf3" stroke="#a8613f" stroke-width="2"/>
      <text x="200" y="47" text-anchor="middle" class="scene-sign" font-size="${sign.length > 9 ? 13 : 16}">${esc(sign)}</text>
      <rect x="50" y="112" width="140" height="84" rx="6" fill="#e8f4f8" stroke="#a8613f" stroke-width="3"/>
      <rect x="54" y="168" width="132" height="6" fill="#d9b48a"/>
      ${mini(48, 106, 'pink', 'vanilla')}${mini(94, 106, 'ganache', 'choco')}${mini(140, 106, 'cream', 'vanilla')}
      <rect x="50" y="194" width="140" height="10" fill="#a8613f"/>
      <rect x="232" y="110" width="80" height="132" rx="6" fill="#f2c6a8" stroke="#c9805a" stroke-width="3"/><rect x="244" y="122" width="56" height="50" rx="4" fill="#fff4ea" stroke="#c9805a"/>
      <circle cx="300" cy="182" r="3.5" fill="#f5c542"/><rect x="220" y="242" width="104" height="8" rx="3" fill="#d9b48a"/>
      <rect x="0" y="248" width="400" height="22" fill="#e6d3bd"/>
      ${has('bunting') ? `<path d="M30,104 Q200,128 370,104" fill="none" stroke="#a8613f"/>` + rep(11, i => { const x = 40 + i * 30, y = 106 + Math.sin(i / 10 * Math.PI) * 11; return `<path d="M${x},${y} l12,0 l-6,12 Z" fill="${['#f78fb3', '#ffcf33', '#7db9ff', '#a6dfcc', '#b48ae6'][i % 5]}"/>`; }) : ''}
      ${has('board') ? '<g transform="translate(206,206)"><path d="M-14,36 L-2,0 M14,36 L2,0" stroke="#8a6a4a" stroke-width="3"/><rect x="-16" y="-4" width="32" height="26" rx="2" fill="#2f3b36" stroke="#8a6a4a" stroke-width="2"/><path d="M-10,4 h16 M-10,10 h12 M-10,16 h18" stroke="#fff" stroke-width="1.5" opacity=".8"/></g>' : ''}
      ${has('pots') ? [[338, 226], [20, 226]].map(([x, y]) => `<g transform="translate(${x},${y})"><path d="M-12,0 h24 l-4,20 h-16z" fill="#d9825b"/><ellipse cx="0" cy="-8" rx="13" ry="12" fill="#5ba86a"/><ellipse cx="-6" cy="-14" rx="6" ry="8" fill="#6bbf78"/></g>`).join('') : ''}
      ${has('lights') ? rep(14, i => `<circle class="twinkle" style="animation-delay:${i * 0.2}s" cx="${36 + i * 25}" cy="${98 + Math.sin(i) * 3}" r="3.2" fill="${['#ffd98a', '#ffb3c7', '#bfe3ff'][i % 3]}"/>`) : ''}
      ${has('bell') ? '<g class="sway" transform="translate(272,98)"><line x1="0" y1="0" x2="0" y2="10" stroke="#a8613f"/><path d="M-8,22 q0,-14 8,-14 q8,0 8,14z" fill="#f5c542" stroke="#c99a17"/><circle cy="24" r="2.5" fill="#c99a17"/></g>' : ''}
      ${has('dog') ? '<g transform="translate(170,236)"><ellipse cx="0" cy="0" rx="20" ry="9" fill="#e8a65a"/><ellipse cx="2" cy="2" rx="12" ry="5" fill="#fff4e0"/><circle cx="-18" cy="-8" r="9" fill="#e8a65a"/><path d="M-26,-14 l1,-11 7,7z M-15,-15 l3,-10 4,9z" fill="#e8a65a"/><ellipse cx="-20" cy="-5" rx="4" ry="3" fill="#fff4e0"/><circle cx="-21" cy="-9" r="1.3" fill="#3a2a2a"/><circle cx="-15" cy="-9" r="1.3" fill="#3a2a2a"/><path class="tail" d="M19,-3 q8,-6 6,-12" stroke="#e8a65a" stroke-width="4" fill="none" stroke-linecap="round"/></g>' : ''}
    </svg>`;
  }

  return { cake, icon, shop, esc };
})();
