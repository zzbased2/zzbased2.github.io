// 星期日果铺 · SVG 绘制
const Art = (() => {
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const rep = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join('');

  // 每种水果的小图形，画在 (0,0) 周围，坐标系约 -10..10
  const PIC = {
    apple: () => '<path d="M0,-3 C4,-8 11,-5 10,2 C10,8 5,11 2,10 C1,9.5 -1,9.5 -2,10 C-5,11 -10,8 -10,2 C-11,-5 -4,-8 0,-3Z" fill="#e8504a" stroke="#a8322e" stroke-width="1.1"/><path d="M0,-3 q0,-4 2,-7" stroke="#6b4226" stroke-width="1.4" fill="none" stroke-linecap="round"/><path d="M2,-6 q5,-3 6,1 q-4,2 -6,-1z" fill="#5bbf5a" stroke="#3c8f3c" stroke-width=".8"/><ellipse cx="-4" cy="1" rx="2" ry="3" fill="#fff" opacity=".3"/>',
    pear: () => '<path d="M0,-8 C4,-8 5,-4 6,-1 C10,2 10,9 4,10 C1,11 -1,11 -4,10 C-10,9 -10,2 -6,-1 C-5,-4 -4,-8 0,-8Z" fill="#d6dc5a" stroke="#9aa532" stroke-width="1.1"/><path d="M0,-8 q0,-3 -2,-5" stroke="#6b4226" stroke-width="1.3" fill="none" stroke-linecap="round"/><ellipse cx="-3" cy="4" rx="1.8" ry="2.6" fill="#fff" opacity=".35"/>',
    orange: () => '<circle cx="0" cy="1" r="9" fill="#f2932a" stroke="#b8661a" stroke-width="1.1"/>' + rep(6, i => `<circle cx="${-4 + (i % 3) * 4}" cy="${-2 + Math.floor(i / 3) * 5}" r=".8" fill="#c97718" opacity=".7"/>`) + '<path d="M0,-8 q1,-3 3,-3" stroke="#6b4226" stroke-width="1.3" fill="none" stroke-linecap="round"/><path d="M1,-9 q4,-3 5,1 q-4,1 -5,-1z" fill="#5bbf5a" stroke="#3c8f3c" stroke-width=".8"/><ellipse cx="-4" cy="-3" rx="2.2" ry="2.8" fill="#fff" opacity=".28"/>',
    banana: () => '<path d="M-9,-5 C-8,4 0,9 8,7 C11,6 11,3 9,3 C2,4 -4,0 -5,-6 C-6,-8 -9,-8 -9,-5Z" fill="#f5c842" stroke="#b88a1c" stroke-width="1.1"/><path d="M-7,0 C-4,4 1,6 6,5" stroke="#fff" stroke-width="1" fill="none" opacity=".35"/><path d="M8,6 l2,-2" stroke="#6b5418" stroke-width="1.6" stroke-linecap="round"/>',
    grape: () => rep(6, i => `<circle cx="${-4.6 + (i % 3) * 4.6}" cy="${-4 + Math.floor(i / 3) * 4.6}" r="2.8" fill="#8b5cc9" stroke="#5c3a90" stroke-width=".8"/>`) + rep(6, i => `<circle cx="${-5.4 + (i % 3) * 4.6}" cy="${-5 + Math.floor(i / 3) * 4.6}" r=".7" fill="#d8c4f0"/>`) + '<path d="M0,-7 q0,-3 3,-4" stroke="#5a8a3a" stroke-width="1.3" fill="none" stroke-linecap="round"/>',
    peach: () => '<path d="M0,-7 C6,-9 11,-3 9,3 C8,7 4,10 0,9 C-4,10 -8,7 -9,3 C-11,-3 -6,-9 0,-7Z" fill="#f79aa8" stroke="#c96a80" stroke-width="1.1"/><path d="M0,-7 C-2,-2 -1,4 0,9" stroke="#e07088" stroke-width="1" fill="none"/><path d="M0,-7 q2,-3 5,-3" stroke="#6b4226" stroke-width="1.2" fill="none" stroke-linecap="round"/><path d="M2,-8 q4,-3 5,1 q-4,1 -5,-1z" fill="#5bbf5a" stroke="#3c8f3c" stroke-width=".8"/><ellipse cx="4" cy="1" rx="2" ry="2.6" fill="#fff" opacity=".3"/>',
    strawberry: () => '<path d="M0,-6 C5,-8 9,-4 7,2 C6,6 2,10 0,10 C-2,10 -6,6 -7,2 C-9,-4 -5,-8 0,-6Z" fill="#e8414f" stroke="#a82836" stroke-width="1.1"/>' + rep(7, i => `<circle cx="${-4 + (i % 3) * 4}" cy="${-2 + Math.floor(i / 3) * 3.8}" r=".8" fill="#ffe27a"/>`) + '<path d="M-5,-6 L0,-9 L5,-6 L2,-4 L0,-6 L-2,-4Z" fill="#5bbf5a" stroke="#3c8f3c" stroke-width=".8"/>',
    watermelon: () => '<path d="M-10,5 A10,10 0 0 1 10,5 Z" fill="#3f9c5c" stroke="#2a7040" stroke-width="1.2"/><path d="M-8,5 A8,8 0 0 1 8,5 Z" fill="#f5f0d8"/><path d="M-6.5,5 A6.5,6.5 0 0 1 6.5,5 Z" fill="#f2636f"/>' + rep(4, i => `<circle cx="${-3.6 + i * 2.4}" cy="${i % 2 ? 1.5 : 3}" r=".8" fill="#3a2a2a"/>`)
  };

  // 一筐水果（订单袋预览）
  function basket(bag, opts = {}) {
    const fresh = Object.keys(bag.fresh || {}).filter(id => bag.fresh[id] > 0).map(id => ({ id, n: bag.fresh[id], kind: 'fresh' }));
    const aged = Object.keys(bag.aged || {}).filter(id => bag.aged[id] > 0).map(id => ({ id, n: bag.aged[id], kind: 'aged' }));
    const items = fresh.concat(aged);
    const W = 340, H = 280;
    let head = `<svg viewBox="0 0 ${W} ${H}" class="basket-svg" role="img" aria-label="水果篮预览">
      <ellipse cx="170" cy="234" rx="138" ry="20" fill="#f3ead6" stroke="#dfd0b0" stroke-width="2"/>`;
    if (!items.length) {
      return head + `<ellipse cx="170" cy="230" rx="110" ry="15" fill="#fbf5e8"/>
        <text x="170" y="140" text-anchor="middle" class="basket-empty">从货架上拿点水果吧</text></svg>`;
    }
    // 篮子
    head += `<path d="M56,120 L284,120 L262,222 Q170,246 78,222 Z" fill="#d9a967" stroke="#a67a3a" stroke-width="2.5"/>
      <path d="M62,150 L278,150 M68,180 L272,180 M74,208 L266,208" stroke="#c08f50" stroke-width="1.6" opacity=".7"/>
      <rect x="48" y="108" width="244" height="18" rx="9" fill="#e8bf7f" stroke="#a67a3a" stroke-width="2.5"/>`;
    // 水果堆在篮口上
    const spots = [[92, 96], [136, 78], [184, 76], [228, 84], [262, 106], [112, 112], [160, 110], [206, 114], [236, 122]];
    items.slice(0, 9).forEach((it, i) => {
      const s = spots[i], sc = 1.45 + Math.min(it.n, 6) * 0.08;
      const dim = it.kind === 'aged' ? '0.82' : '1';
      head += `<g transform="translate(${s[0]},${s[1]}) scale(${sc.toFixed(2)})" class="pop-in" style="animation-delay:${i * 0.04}s;opacity:${dim}">${PIC[it.id]()}</g>`;
      if (it.n > 1) head += `<g transform="translate(${s[0] + 15},${s[1] - 14})"><circle r="10" fill="#5a4034"/><text y="4" text-anchor="middle" font-size="12" font-weight="700" fill="#fff">${it.n}</text></g>`;
    });
    // 隔夜标记
    const agedCount = aged.reduce((s, x) => s + x.n, 0);
    if (agedCount && opts.showAgedTag !== false) {
      head += `<g transform="translate(272,26)"><rect x="-36" y="-13" width="72" height="26" rx="13" fill="#fff1d6" stroke="#e0a84a" stroke-width="1.6"/><text y="5" text-anchor="middle" font-size="13" font-weight="700" fill="#a6701a">隔夜 ${agedCount} 斤</text></g>`;
    }
    const label = opts.label ? `<text x="170" y="268" text-anchor="middle" class="basket-label">${esc(opts.label)}</text>` : '';
    return head + label + '</svg>';
  }

  // 小图标
  function icon(id, size = 44) {
    return `<svg viewBox="-13 -13 26 26" width="${size}" height="${size}" aria-hidden="true"><g transform="scale(1.05)">${PIC[id]()}</g></svg>`;
  }

  // 小水果一排（订单要求用）
  function mini(id, size = 22) {
    return `<svg viewBox="-12 -12 24 24" width="${size}" height="${size}" style="vertical-align:middle" aria-hidden="true">${PIC[id]()}</svg>`;
  }

  // 店面
  function shop(decor = [], name = '') {
    const has = id => decor.includes(id);
    const sign = name ? `${name}的果铺` : '星期日果铺';
    const awning = rep(9, i => `<path d="M${16 + i * 41},82 h41 v22 q-20,14 -41,0 Z" fill="${i % 2 ? '#fff3dc' : '#e8674a'}" stroke="#b94a32" stroke-width="1"/>`);
    const fruitBox = (x, y, color) => `<g transform="translate(${x},${y})"><rect x="-20" y="-4" width="40" height="18" rx="3" fill="#c98a4a" stroke="#8a5a2a" stroke-width="1.6"/><circle cx="-11" cy="-7" r="7" fill="${color}" stroke="#00000022"/><circle cx="1" cy="-8" r="8" fill="${color}" stroke="#00000022"/><circle cx="13" cy="-6" r="6.5" fill="${color}" stroke="#00000022"/></g>`;
    return `<svg viewBox="0 0 400 270" class="scene-svg" role="img" aria-label="果铺外观">
      <defs><linearGradient id="skyF" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe9b8"/><stop offset="1" stop-color="#fffbe9"/></linearGradient></defs>
      <rect width="400" height="270" fill="url(#skyF)"/><circle cx="352" cy="36" r="20" fill="#ffd27a" opacity=".9"/>
      <ellipse cx="70" cy="28" rx="30" ry="10" fill="#fff" opacity=".85"/><ellipse cx="262" cy="18" rx="24" ry="8" fill="#fff" opacity=".75"/>
      <rect x="30" y="64" width="340" height="180" rx="6" fill="#fff6e4" stroke="#e6c08a" stroke-width="2"/>
      ${awning}
      <rect x="96" y="34" width="208" height="34" rx="10" fill="#fffaf0" stroke="#b94a32" stroke-width="2.4"/>
      <text x="200" y="57" text-anchor="middle" class="scene-sign" font-size="${sign.length > 8 ? 14 : 18}">${esc(sign)}</text>
      <rect x="46" y="116" width="170" height="100" rx="6" fill="#f3ead8" stroke="#c98a4a" stroke-width="3"/>
      ${fruitBox(82, 174, '#e8504a')}${fruitBox(150, 174, '#f2932a')}${fruitBox(116, 142, '#d6dc5a')}
      ${fruitBox(182, 142, '#8b5cc9')}
      <rect x="46" y="212" width="170" height="10" fill="#c98a4a"/>
      <rect x="232" y="116" width="78" height="126" rx="6" fill="#dff0f0" stroke="#7fb8b8" stroke-width="3"/>
      <rect x="237" y="121" width="68" height="92" rx="3" fill="#eefafa" opacity=".8"/>
      <path d="M271,121 v92 M237,168 h68" stroke="#7fb8b8" stroke-width="1.4"/>
      <circle cx="300" cy="184" r="3.5" fill="#f5c542"/><rect x="222" y="240" width="98" height="8" rx="3" fill="#e0cfa8"/>
      <rect x="0" y="248" width="400" height="22" fill="#ead9b6"/>
      ${has('board') ? '<g transform="translate(190,204)"><path d="M-12,36 L-3,2 M12,36 L3,2" stroke="#8a6a3a" stroke-width="3"/><rect x="-16" y="-8" width="32" height="26" rx="2" fill="#33423a" stroke="#8a6a3a" stroke-width="2"/><path d="M-10,1 h20 M-10,8 h14" stroke="#fff" stroke-width="1.4" opacity=".85"/><circle cx="-2" cy="-2" r="3" fill="#e8504a"/></g>' : ''}
      ${has('basket') ? '<g transform="translate(44,236)"><path d="M-14,0 h28 l-4,16 h-20Z" fill="#d9a967" stroke="#a67a3a"/><path d="M-12,0 q12,-16 24,0" stroke="#a67a3a" stroke-width="2" fill="none"/></g><g transform="translate(104,238)"><path d="M-12,0 h24 l-3,14 h-18Z" fill="#d9a967" stroke="#a67a3a"/><path d="M-10,0 q10,-14 20,0" stroke="#a67a3a" stroke-width="2" fill="none"/></g>' : ''}
      ${has('banner') ? '<path d="M40,84 Q200,104 360,84" stroke="#d94a3a" stroke-width="1.6" fill="none"/><path d="M70,88 h70 l-6,22 h-58Z M150,94 h70 l-6,22 h-58Z M230,96 h70 l-6,22 h-58Z" fill="#e8574a" stroke="#b93a2e" stroke-width="1.2"/><path d="M82,102 h46 M162,106 h46 M242,108 h46" stroke="#ffe9c0" stroke-width="2.4"/>' : ''}
      ${has('scale') ? '<g transform="translate(194,198)"><path d="M0,-16 v26" stroke="#8a6a3a" stroke-width="2.4"/><path d="M-16,-10 h32" stroke="#8a6a3a" stroke-width="2.4"/><path d="M-16,-10 q-4,10 0,10 q8,0 6,-10" stroke="#c99a4a" stroke-width="1.8" fill="#f5d98a"/><path d="M16,-10 q-8,10 -6,10 q8,0 10,-10" stroke="#c99a4a" stroke-width="1.8" fill="#f5d98a"/><ellipse cx="0" cy="12" rx="12" ry="4" fill="#b8843a"/></g>' : ''}
      ${has('radio') ? '<g transform="translate(60,238)"><rect x="-9" y="-7" width="18" height="11" rx="2" fill="#c9805a" stroke="#8a5a3a" stroke-width="1"/><line x1="-4" y1="-7" x2="-4" y2="-14" stroke="#8a5a3a" stroke-width="1.2"/><circle cx="4" cy="-1" r="2.4" fill="#fff6de"/><g class="twinkle"><path d="M12,-4 q3,4 0,8" stroke="#c9805a" stroke-width="1.4" fill="none"/></g></g>' : ''}
      ${has('cat') ? '<g transform="translate(296,226)"><ellipse cx="0" cy="0" rx="20" ry="10" fill="#f0a860"/><circle cx="-15" cy="-9" r="9" fill="#f0a860"/><path d="M-22,-15 l-1,-8 7,6z M-9,-17 l3,-8 5,8z" fill="#f0a860"/><circle cx="-18" cy="-11" r="1.3" fill="#3a2a2a"/><circle cx="-11" cy="-11" r="1.3" fill="#3a2a2a"/><path d="M-15,-8 l2,2 M-15,-8 l-2,2" stroke="#c9784a" stroke-width=".8"/><path class="tail" d="M19,-2 q8,-5 5,-12" stroke="#f0a860" stroke-width="4.5" fill="none" stroke-linecap="round"/></g>' : ''}
    </svg>`;
  }

  return { basket, icon, mini, shop, esc };
})();
