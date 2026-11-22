// 雾港灯塔 · 公共数据与小工具
const LH = (() => {
  const morse = d => d === 0 ? '-----' : d <= 5 ? '.'.repeat(d) + '-'.repeat(5 - d) : '-'.repeat(d - 5) + '.'.repeat(10 - d);
  const morseHtml = str => `<span class="mo">${[...str].map(c => c === '.' ? '<i class="d"></i>' : c === '-' ? '<i class="l"></i>' : '<b></b>').join('')}</span>`;
  const enc = (s, k) => [...s].map(ch => /[A-Z]/.test(ch) ? String.fromCharCode((ch.charCodeAt(0) - 65 + k + 26) % 26 + 65) : ch).join('');
  const PLACES = [{ n: '鲸背礁', dx: 3, dy: -3 }, { n: '月牙湾', dx: 0, dy: 3 }, { n: '双子岩', dx: -2, dy: 2 }, { n: '灯芯岛', dx: -3, dy: 0 }];
  const MIRROR = {
    W: 8, H: 6, sr: 2, tr: 0,
    mirrors: [[0, 2], [0, 1], [5, 1], [5, 4], [6, 4], [6, 5], [3, 5], [3, 4], [2, 4], [2, 0], [7, 2], [6, 2]],
    init: [1, 1, 0, 0, 0, 1, 0, 0, 0, 1, 1, 1],
    blocks: [[6, 1], [7, 3], [2, 5]],
    crystals: [[3, 1], [4, 5], [5, 0]]
  };
  // 光路模拟：镜子状态 0 是「/」，1 是「\」
  function beam(state) {
    const M = MIRROR, key = (a, b) => a + ',' + b;
    const mi = new Map(M.mirrors.map((m, i) => [key(m[0], m[1]), i]));
    const bl = new Set(M.blocks.map(b => key(b[0], b[1]))), cr = M.crystals.map(c => key(c[0], c[1]));
    let x = 0, y = M.sr, dx = 1, dy = 0, steps = 0, out = false;
    const pts = [[-1, M.sr]], lit = [];
    while (steps++ < 200) {
      if (x < 0 || y < 0 || x >= M.W || y >= M.H) { pts.push([x, y]); out = x === M.W && y === M.tr; break; }
      const k = key(x, y);
      if (bl.has(k)) { pts.push([x, y]); break; }
      const ci = cr.indexOf(k);
      if (ci >= 0 && !lit.includes(ci)) lit.push(ci);
      if (mi.has(k)) { pts.push([x, y]); [dx, dy] = state[mi.get(k)] === 0 ? [-dy, -dx] : [dy, dx]; }
      x += dx; y += dy;
    }
    return { pts, lit, win: out && lit.length === cr.length };
  }
  // 海图上的地点相对灯塔的真实方位（0 北，顺时针每格 45°）；rot 是指北箭头在纸面上的朝向
  function bearing(dest, rot) {
    const p = PLACES[dest], page = ((Math.round(Math.atan2(p.dx, -p.dy) * 4 / Math.PI) % 8) + 8) % 8;
    return (page - rot + 8) % 8;
  }
  return {
    morse, morseHtml, enc, beam, bearing, PLACES, MIRROR,
    TORN: [3, 4, 7, 8, 9],
    DIRS: ['北', '东北', '东', '东南', '南', '西南', '西', '西北'],
    BOATS: ['海鸥号', '白鲸号', '珊瑚号', '北星号'],
    LAMPS: [{ n: '红', c: '#e8455c' }, { n: '绿', c: '#4fbf6a' }, { n: '黄', c: '#ffcf33' }, { n: '白', c: '#f4f1e8' }],
    DESTS: PLACES.map(p => p.n),
    LAMP_SOL: [1, 2, 0, 3], DEST_SOL: [2, 0, 1, 3], COLOR_DEST: [1, 2, 0, 3],
    PEGS: [{ n: '红', c: '#e8455c' }, { n: '橙', c: '#ff9a3c' }, { n: '黄', c: '#ffcf33' }, { n: '绿', c: '#4fbf6a' }, { n: '蓝', c: '#4f8fe0' }, { n: '紫', c: '#a17ee0' }],
    PLAIN: ['YAOSHI ZAI SHU LI', 'DI ER PAI', 'ZUO QI DI SI BEN LAN SE DE SHU', 'LAN'],
    BOOKC: { red: '#c8504f', blue: '#4f7fd0', green: '#5a9a6a', yellow: '#d9b44a', brown: '#8a6a4a', purple: '#8a6ab0' },
    SHELF: [
      ['red', 'blue', 'green', 'blue', 'yellow', 'brown', 'blue', 'purple'],
      ['blue', 'red', 'blue', 'blue', 'green', 'yellow', 'blue', 'blue'],
      ['green', 'blue', 'brown', 'red', 'blue', 'purple', 'yellow', 'blue']
    ],
    SHELF_KEY: [1, 6],
    TITLES: ['《潮汐表》', '《航海日志·卷三》', '《海鸟图鉴》', '《绳结大全》', '《灯塔维修手册》', '《雾的种类》', '《渔歌集》', '《星星与航海》', '《暗礁传说》', '《贝壳的秘密》', '《风暴年鉴》', '《老水手谚语》', '《鲸的歌声》'],
    SLIPS: [
      { where: '一层 · 雨衣口袋', text: '海鸥号船长留的话：“我的船没挂黄灯，今天也不去鲸背礁。”' },
      { where: '二层 · 木箱标签', text: '木箱标签：“珊瑚号备用灯罩。注意：珊瑚号不挂白灯，也不挂绿灯。”' },
      { where: '三层 · 港务板', text: '挂红灯的船，今天去月牙湾。' },
      { where: '三层 · 港务板', text: '挂绿灯的船，今天去双子岩。' },
      { where: '三层 · 港务板', text: '北星号没挂红灯。它去的地方，名字里没有“礁”字，也没有“岩”字。' },
      { where: '三层 · 港务板', text: '白鲸号没去月牙湾，它挂的也不是绿灯。' },
      { where: '三层 · 港务板', text: '去灯芯岛的那条船，挂的不是黄灯。' }
    ],
    GLASS: [
      { where: '炉子上的水壶里', fact: '灯塔的大玻璃罩叫“菲涅尔透镜”。它像很多圈棱镜叠在一起，能把一盏小灯的光聚成一束，照到几十公里外的海面上。' },
      { where: '盘起来的缆绳中间', fact: '海玻璃原本是碎玻璃。它在海里被沙子和海浪打磨了几十年，才变得圆润又朦胧，像一颗磨砂糖果。' },
      { where: '圆窗的窗台上', fact: '潮涨潮落主要是月球的引力拉着海水造成的。大多数海边，每天会涨两次潮、落两次潮。' },
      { where: '贝壳罐子的最底下', fact: '摩尔斯电码诞生在 1830 年代。求救信号 SOS 是“三短三长三短”，选它只是因为好记又好发，并不是哪句话的缩写。' },
      { where: '工具箱的夹层里', fact: '每座灯塔闪光的节奏都不一样，这叫“灯质”。水手只要数一数闪光的长短，就知道自己看到的是哪一座灯塔。' }
    ]
  };
})();
