// 星期一零食铺 · SVG 绘制
const Art = (() => {
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const rep = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join('');

  // 每款零食的小图形，画在 (0,0) 周围，坐标系约 -10..10
  const PIC = {
    noodles: () => '<rect x="-8" y="-7" width="16" height="14" rx="2" fill="#f5d76e" stroke="#c99a2e" stroke-width="1.2"/><circle cx="-4" cy="-2" r="4.2" fill="#fff3d0" stroke="#c99a2e" stroke-width=".8"/><path d="M-7.5,5 h6" stroke="#c99a2e" stroke-width=".9"/>',
    chips: () => '<path d="M-8,-8 L8,-8 L10,6 Q0,9 -10,6 Z" fill="#f2b636" stroke="#d08a10" stroke-width="1.2"/><circle cx="0" cy="-1" r="4.5" fill="#fff6da" stroke="#d08a10" stroke-width=".9"/><path d="M-5,4 q5,3 10,0" stroke="#d08a10" stroke-width=".9" fill="none"/>',
    latiao: () => '<rect x="-7" y="-9" width="14" height="18" rx="2" fill="#e34b3a" stroke="#a92c1e" stroke-width="1.2"/><path d="M-4,-5 q4,-3 8,0 M-4,1 q4,3 8,0 M-4,7 h8" stroke="#ffd9c9" stroke-width="1.1" fill="none"/>',
    seaweed: () => '<rect x="-8" y="-8" width="16" height="16" rx="2" fill="#2f7a4f" stroke="#1d5c38" stroke-width="1.2"/><rect x="-5" y="-5" width="10" height="10" rx="1" fill="#3f9c66"/><path d="M-5,-2 h10 M-5,2 h10" stroke="#2f7a4f" stroke-width=".7"/>',
    fishcracker: () => '<rect x="-8" y="-7" width="16" height="14" rx="2" fill="#5aa7d8" stroke="#33689c" stroke-width="1.2"/><path d="M-5,0 q4,-5 9,0 q-4,5 -9,0z" fill="#fff" stroke="#33689c" stroke-width=".8"/><circle cx="-3" cy="-.5" r=".9" fill="#33689c"/><path d="M4,0 l3,-2 v4z" fill="#fff" stroke="#33689c" stroke-width=".6"/>',
    guoba: () => '<path d="M-7,-3 l6,-3 6,2 2,5 -5,3 -7,-2z" fill="#f0c060" stroke="#c08a30" stroke-width="1.1"/><path d="M-4,-1 h3 M0,2 h3" stroke="#c08a30" stroke-width=".8"/>',
    gummy: () => '<path d="M-8,-7 L8,-7 L7,8 L-7,8Z" fill="#fff" stroke="#c9b8d8" stroke-width="1.1" opacity=".85"/>' + rep(6, i => `<circle cx="${-4 + (i % 3) * 4}" cy="${-2 + Math.floor(i / 3) * 4.5}" r="2.6" fill="${['#e8455c', '#ffcf33', '#5cbf6a', '#f78fb3', '#7da9ff', '#b48ae6'][i]}"/>`),
    milkcandy: () => rep(2, i => `<g transform="rotate(${i ? 40 : -25})"><path d="M-6,-3 q0,-4 3,-4 h6 q3,0 3,4 q-3,4 -6,4 q-3,0 -6,-4z" fill="#4a7fc1" stroke="#2c5a97" stroke-width="1"/><path d="M-3,-2 q3,2 6,0" stroke="#cfe4ff" stroke-width=".8" fill="none"/></g>`),
    peanutbrittle: () => '<rect x="-9" y="-6" width="18" height="12" rx="1.5" fill="#e8b25c" stroke="#b5832f" stroke-width="1.1"/>' + rep(4, i => `<ellipse cx="${-6 + i * 4}" cy="${i % 2 ? -1 : 2}" rx="2.1" ry="1.4" fill="#f7dfae" stroke="#b5832f" stroke-width=".6"/>`),
    choco: () => '<rect x="-8" y="-7" width="16" height="14" rx="2" fill="#6b4226" stroke="#4a2c17" stroke-width="1.1"/><path d="M-8,-2 h16 M0,-7 v14 M-8,-4.8 h16 M-8,1 v-5.8 M8,1 v-5.8" stroke="#8a5a36" stroke-width=".9"/>',
    cracker: () => rep(3, i => `<rect x="${-7 + i * 5}" y="${-4 + (i % 2) * 4}" width="8" height="8" rx="1" fill="#f6e7c8" stroke="#cfa96a" stroke-width="1"/>`) + rep(4, i => `<circle cx="${-4.5 + i * 3.5}" cy="1.5" r=".7" fill="#cfa96a"/>`),
    roll: () => '<path d="M-9,2 a9,9 0 0 1 18,0 z" fill="#f4d9a8" stroke="#c99a5a" stroke-width="1.1" transform="rotate(0)"/><circle cx="0" cy="2" r="4.4" fill="#fff" stroke="#f0c0d0" stroke-width="2.6"/>',
    jelly: () => '<path d="M-7,-4 h14 l-1.5,10 a2,2 0 0 1 -2,2 h-7 a2,2 0 0 1 -2,-2z" fill="#ffd9ec" stroke="#e39cc4" stroke-width="1.1" opacity=".92"/><ellipse cx="0" cy="-4" rx="7" ry="2.4" fill="#fff" stroke="#e39cc4" stroke-width="1"/><circle cx="0" cy="2" r="2.2" fill="#f2b8d4"/>',
    haw: () => rep(3, i => `<circle cx="${-5 + i * 5}" cy="${i % 2 ? 1.5 : -1.5}" r="3.4" fill="#d94f4a" stroke="#a83230" stroke-width=".9"/>`) + rep(3, i => `<circle cx="${-5.8 + i * 5}" cy="${i % 2 ? 0.7 : -2.3}" r=".6" fill="#ffb3ad"/>'),
    icecream: () => '<rect x="-3.5" y="-9" width="7" height="14" rx="2" fill="#fdf1dd" stroke="#d8b98a" stroke-width="1.1"/><path d="M-3.5,-2 h7 M-3.5,2 h7" stroke="#e8cfa8" stroke-width=".8"/><line x1="0" y1="5" x2="0" y2="9.5" stroke="#c99a5a" stroke-width="1.6"/>',
    popsicle: () => '<rect x="-3.5" y="-9" width="7" height="14" rx="2" fill="#8fd4e8" stroke="#54a6c4" stroke-width="1.1"/><path d="M-2,-6 l4,3 M2,-4 l-4,3 M-2,0 l4,3" stroke="#fff" stroke-width=".9"/><line x1="0" y1="5" x2="0" y2="9.5" stroke="#c9a05a" stroke-width="1.6"/>',
    soda: () => '<path d="M-4,-9 h8 l1,3 v10 a2,2 0 0 1 -2,2 h-6 a2,2 0 0 1 -2,-2 v-10z" fill="#9fe0a8" stroke="#4f9c5c" stroke-width="1.2"/><rect x="-4.5" y="-5" width="9" height="6" rx="1" fill="#fff" opacity=".9"/><circle cx="0" cy="-2" r="1.6" fill="#4f9c5c"/>',
    oj: () => '<rect x="-6" y="-7" width="12" height="14" rx="1" fill="#ffb347" stroke="#d97e14" stroke-width="1.2"/><path d="M-6,-3 h12" stroke="#fff" stroke-width="1.2"/><path d="M-4,3 q4,-3 8,0 q-4,3 -8,0z" fill="#fff" opacity=".85"/>',
    yogurt: () => '<path d="M-5,-8 h10 l1.5,13 a2,2 0 0 1 -2,2 h-9 a2,2 0 0 1 -2,-2z" fill="#fff" stroke="#b8c4cc" stroke-width="1.2"/><rect x="-5" y="-4" width="10.5" height="5" rx="1.5" fill="#f28fa0"/><path d="M-2,-10 h4 l-.5,2 h-3z" fill="#d8e2e8"/>',
    milk: () => '<path d="M-6,-6 h12 v12 a2,2 0 0 1 -2,2 h-8 a2,2 0 0 1 -2,-2z" fill="#f4f8fa" stroke="#9fb4c0" stroke-width="1.2"/><path d="M-6,-6 l3,-4 h6 l3,4" fill="#fff" stroke="#9fb4c0" stroke-width="1.2"/><path d="M-3,1 h6 v3 h-6z" fill="#5aa7d8"/>',
    soymilk: () => '<path d="M-6,-6 h12 v12 a2,2 0 0 1 -2,2 h-8 a2,2 0 0 1 -2,-2z" fill="#f6ecd8" stroke="#c4a875" stroke-width="1.2"/><path d="M-6,-6 l3,-4 h6 l3,4" fill="#fdf6ea" stroke="#c4a875" stroke-width="1.2"/><ellipse cx="0" cy="2" rx="3.4" ry="2.4" fill="#e8c989" stroke="#c4a875" stroke-width=".8"/>',
    lemontea: () => '<path d="M-4,-9 h8 l1,3 v10 a2,2 0 0 1 -2,2 h-6 a2,2 0 0 1 -2,-2 v-10z" fill="#ffd45c" stroke="#d9a010" stroke-width="1.2"/><circle cx="0" cy="-2" r="2.6" fill="#fff" stroke="#d9a010" stroke-width=".8"/><path d="M-3,2 h6" stroke="#fff" stroke-width="1.4"/>',
    tea: () => '<path d="M-4,-9 h8 l1,3 v10 a2,2 0 0 1 -2,2 h-6 a2,2 0 0 1 -2,-2 v-10z" fill="#d8ecdc" stroke="#5f9c72" stroke-width="1.2"/><rect x="-4.5" y="-5" width="9" height="7" rx="1" fill="#fff" opacity=".85"/><path d="M-3,-3 q3,1 6,0 M-3,0 q3,1 6,0" stroke="#5f9c72" stroke-width=".8" fill="none"/>',
    sports: () => '<path d="M-4,-9 h8 l1,3 v10 a2,2 0 0 1 -2,2 h-6 a2,2 0 0 1 -2,-2 v-10z" fill="#5aa7d8" stroke="#2c5a97" stroke-width="1.2"/><path d="M-5,-2 h10 M-5,2 h10" stroke="#fff" stroke-width="1.1"/><circle cx="0" cy="0" r="2" fill="#ffd23f"/>',
    water: () => '<path d="M-3,-6 h6 l1,2 v9 a2,2 0 0 1 -2,2 h-4 a2,2 0 0 1 -2,-2 v-9z" fill="#dff0f6" stroke="#8fc0d0" stroke-width="1.1"/><rect x="-2.4" y="-9" width="4.8" height="3.4" rx="1" fill="#5aa7d8"/>',
    plum: () => '<circle cx="0" cy="2" r="7.5" fill="#cfd8de" stroke="#98a8b0" stroke-width="1.1"/>' + rep(5, i => `<circle cx="${-3.5 + (i % 3) * 3.5}" cy="${i < 3 ? 1 : 4.5}" r="2.5" fill="#9c5a52" stroke="#7a4038" stroke-width=".7"/>`) + '<path d="M-4,-3 a5,4 0 0 1 8,0 l-1,1.5 h-6z" fill="#b8c4cc" stroke="#98a8b0" stroke-width=".8"/>',
    raisin: () => rep(7, i => `<circle cx="${-5.5 + (i % 4) * 3.7}" cy="${i < 4 ? -2 : 2.5}" r="2.5" fill="#7a4f9c" stroke="#5c3878" stroke-width=".7"/><circle cx="${-6 + (i % 4) * 3.7}" cy="${i < 4 ? -2.8 : 1.7}" r=".5" fill="#b88fd4"/>`),
    nutmix: () => rep(6, i => `<g transform="translate(${-5 + (i % 3) * 5},${i < 3 ? -3 : 3})">${i % 3 === 0 ? '<ellipse rx="2.8" ry="2" fill="#c99a5a" stroke="#9c7434" stroke-width=".7"/>' : i % 3 === 1 ? '<circle r="2" fill="#a8835a" stroke="#7c5c3a" stroke-width=".7"/>' : '<path d="M-2.5,-2 q2.5,-2 5,0 q-2.5,3.5 -5,0z" fill="#d8b88a" stroke="#a8865a" stroke-width=".7"/>'}</g>`),
    jerky: () => rep(3, i => `<path d="M-8,${-5 + i * 5} q4,-2 8,0 q3,1 6,-1 l.5,2 q-3,2 -6.5,1 q-4,2 -8,-2z" fill="#8a5232" stroke="#5c341e" stroke-width=".9"/>`),
    porkjerky: () => '<path d="M-8,-5 L8,-5 L9,4 Q0,8 -9,4Z" fill="#c25a4a" stroke="#8a3428" stroke-width="1.1"/>' + rep(3, i => `<circle cx="${-5 + i * 5}" cy="${i % 2 ? 0 : 2}" r="1" fill="#e88a7a"/>`)
  };

  // 购物袋预览：纸袋 + 露出来的零食
  function bag(bagData, opts = {}) {
    const ids = Object.keys(bagData).filter(id => bagData[id] > 0);
    const total = Object.values(bagData).reduce((s, v) => s + v, 0);
    const W = 320, H = 300;
    let head = `<svg viewBox="0 0 ${W} ${H}" class="bag-svg" role="img" aria-label="购物袋预览">
      <ellipse cx="160" cy="252" rx="140" ry="22" fill="#f4ead8" stroke="#dcc8a8" stroke-width="2"/>`;
    if (!ids.length) {
      return head + `<ellipse cx="160" cy="248" rx="112" ry="17" fill="#fbf4e6"/>
        <text x="160" y="150" text-anchor="middle" class="bag-empty">从货架上拿点零食吧</text></svg>`;
    }
    // 纸袋
    const bagTop = 96, bagH = 138;
    head += `<path d="M74,${bagTop + 10} L92,${bagTop - 26} L228,${bagTop - 26} L246,${bagTop + 10}" fill="none" stroke="#c8a068" stroke-width="3" stroke-linecap="round"/>
      <path d="M74,${bagTop + 10} h172 v${bagH} q-86,16 -172,0 Z" fill="#e8cf9f" stroke="#c8a068" stroke-width="2"/>
      <path d="M74,${bagTop + 10} h172" stroke="#f2dfba" stroke-width="4" opacity=".8"/>
      <path d="M92,${bagTop - 26} L106,${bagTop - 12} M228,${bagTop - 26} L214,${bagTop - 12}" stroke="#c8a068" stroke-width="2.4"/>`;
    // 露出袋口的零食：最多 6 款，每款一个图形，按总数给数量角标
    const show = ids.slice(0, 6);
    const spots = [[130, 84], [192, 82], [162, 62], [100, 62], [224, 60], [160, 108]];
    let decor = '';
    show.forEach((id, i) => {
      const s = spots[i], n = bagData[id];
      const sc = 1.7 + Math.min(n, 6) * 0.05;
      decor += `<g transform="translate(${s[0]},${s[1]}) scale(${sc.toFixed(2)})" class="pop-in" style="animation-delay:${i * 0.05}s">${PIC[id]()}</g>`;
    });
    const label = opts.label ? `<text x="160" y="290" text-anchor="middle" class="bag-label">${esc(opts.label)}</text>` : '';
    return head + decor + label + '</svg>';
  }

  // 货架卡片小图标
  function icon(id, size = 46) {
    return `<svg viewBox="-12 -12 24 24" width="${size}" height="${size}" aria-hidden="true"><g transform="scale(1.05)">${PIC[id]()}</g></svg>`;
  }

  // 店面
  function shop(decor = [], name = '') {
    const has = id => decor.includes(id);
    const sign = name ? `${name}的零食铺` : '星期一零食铺';
    const awning = rep(10, i => `<path d="M${20 + i * 36},66 h36 v22 q-18,14 -36,0 Z" fill="${i % 2 ? '#fff6de' : '#f2a13c'}" stroke="#c97f1e" stroke-width="1"/>`);
    const bottle = (x, y, c) => `<g transform="translate(${x},${y})"><rect x="-6" y="-14" width="12" height="26" rx="3" fill="${c}" stroke="#00000022" stroke-width="1"/><rect x="-3" y="-18" width="6" height="5" rx="1" fill="#ffffff88"/></g>`;
    return `<svg viewBox="0 0 400 270" class="scene-svg" role="img" aria-label="零食铺外观">
      <defs><linearGradient id="skyS" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffeeb8"/><stop offset="1" stop-color="#fffbe8"/></linearGradient></defs>
      <rect width="400" height="270" fill="url(#skyS)"/><circle cx="352" cy="36" r="20" fill="#ffd98a" opacity=".85"/>
      <ellipse cx="72" cy="30" rx="30" ry="10" fill="#fff" opacity=".8"/><ellipse cx="262" cy="20" rx="24" ry="8" fill="#fff" opacity=".7"/>
      <rect x="30" y="50" width="340" height="192" rx="6" fill="#fff8e6" stroke="#e6c890" stroke-width="2"/>
      <rect x="20" y="58" width="360" height="12" rx="4" fill="#c97f1e"/>${awning}
      <rect x="98" y="22" width="204" height="32" rx="10" fill="#fffaf3" stroke="#c97f1e" stroke-width="2"/>
      <text x="200" y="44" text-anchor="middle" class="scene-sign" font-size="${sign.length > 8 ? 14 : 17}">${esc(sign)}</text>
      <rect x="48" y="112" width="150" height="92" rx="6" fill="#eef6f8" stroke="#c97f1e" stroke-width="3"/>
      <rect x="52" y="132" width="142" height="5" fill="#d8c8a8"/><rect x="52" y="168" width="142" height="5" fill="#d8c8a8"/>
      ${bottle(66, 130, '#9fe0a8')}${bottle(84, 130, '#ffd45c')}${bottle(102, 130, '#f28fa0')}${bottle(120, 130, '#5aa7d8')}
      ${bottle(66, 166, '#8fd4e8')}${bottle(84, 166, '#d8ecdc')}${bottle(102, 166, '#f6b7c8')}${bottle(120, 166, '#ffb347')}
      <rect x="48" y="204" width="150" height="8" fill="#c97f1e"/>
      <rect x="226" y="112" width="82" height="130" rx="6" fill="#dff0f6" stroke="#8fc0d0" stroke-width="3"/>
      <rect x="231" y="117" width="72" height="98" rx="3" fill="#eefaff" opacity=".7"/>
      <path d="M267,117 v98 M231,160 h72" stroke="#8fc0d0" stroke-width="1.4"/>
      <circle cx="298" cy="182" r="3.5" fill="#f5c542"/><rect x="218" y="242" width="98" height="8" rx="3" fill="#d8c8a8"/>
      <rect x="0" y="248" width="400" height="22" fill="#e8d8b8"/>
      ${has('board') ? '<g transform="translate(196,208)"><path d="M-12,34 L-3,2 M12,34 L3,2" stroke="#8a6a3a" stroke-width="3"/><rect x="-15" y="-6" width="30" height="24" rx="2" fill="#3a3a2f" stroke="#8a6a3a" stroke-width="2"/><path d="M-9,2 h16 M-9,8 h12" stroke="#fff" stroke-width="1.4" opacity=".85"/><text x="0" y="-10" text-anchor="middle" font-size="9" fill="#c97f1e">促销!</text></g>' : ''}
      ${has('cat') ? '<g transform="translate(126,232)"><ellipse cx="0" cy="0" rx="11" ry="10" fill="#fff" stroke="#e8c88a"/><path d="M-9,-6 l-2,-7 6,3z M9,-6 l2,-7 -6,3z" fill="#fff" stroke="#e8c88a"/><circle cx="-4" cy="-2" r="1.2" fill="#3a2a1a"/><circle cx="4" cy="-2" r="1.2" fill="#3a2a1a"/><path d="M-2,2 q2,2 4,0" stroke="#3a2a1a" stroke-width=".8" fill="none"/><ellipse cx="0" cy="8" rx="4" ry="3.5" fill="#f5c542"/><g class="wave-arm"><path d="M8,-8 l8,-6" stroke="#e8a065" stroke-width="2.6" stroke-linecap="round"/></g></g>' : ''}
      ${has('poster') ? rep(4, i => `<circle cx="${248 + i * 18}" cy="${130 + (i % 2) * 14}" r="4.5" fill="${['#f78fb3', '#7da9ff', '#5cbf6a', '#ffcf33'][i]}" opacity=".8"/>`) : ''}
      ${has('radio') ? '<g transform="translate(58,240)"><rect x="-8" y="-6" width="16" height="10" rx="2" fill="#c9805a" stroke="#8a5a3a" stroke-width="1"/><line x1="-5" y1="-6" x2="-5" y2="-13" stroke="#8a5a3a" stroke-width="1.2"/><line x1="0" y1="-6" x2="0" y2="-11" stroke="#8a5a3a" stroke-width="1.2"/><circle cx="4" cy="-1" r="2.2" fill="#fff6de"/><g class="sound-wave"><path d="M10,-4 q3,4 0,8" stroke="#c9805a" stroke-width="1.4" fill="none"/></g></g>' : ''}
      ${has('gachaball') ? '<g transform="translate(330,196)"><path d="M-14,18 a14,16 0 1 1 28,0 Z" fill="#f2b8d4" stroke="#d88ab0" stroke-width="2"/><circle cx="0" cy="0" r="10" fill="none" stroke="#fff" stroke-width="2.4"/><path d="M0,-10 a10,10 0 0 1 8,5" stroke="#fff" stroke-width="2.4" fill="none"/><rect x="-16" y="18" width="32" height="12" rx="2" fill="#d88ab0"/></g>' : ''}
      ${has('cat2') ? '<g transform="translate(186,236)"><ellipse cx="0" cy="0" rx="19" ry="9" fill="#f0a860"/><circle cx="-14" cy="-9" r="8" fill="#f0a860"/><path d="M-20,-15 l-1,-8 6,6z M-9,-16 l2,-8 5,7z" fill="#f0a860"/><ellipse cx="-17" cy="-6" rx="3.4" ry="2.8" fill="#fff4e0"/><circle cx="-17" cy="-11" r="1.2" fill="#3a2a2a"/><circle cx="-11" cy="-11" r="1.2" fill="#3a2a2a"/><path d="M-14,-8 l-2,2 M-14,-8 l2,2" stroke="#c9784a" stroke-width=".7"/><path class="tail" d="M18,-2 q7,-5 5,-11" stroke="#f0a860" stroke-width="4" fill="none" stroke-linecap="round"/></g>' : ''}
    </svg>`;
  }

  return { bag, icon, shop, esc };
})();
