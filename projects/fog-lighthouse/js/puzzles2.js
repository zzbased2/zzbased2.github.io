// 雾港灯塔 · 谜题（下）：港务板、彩色锁、海图、望远镜、镜子阵、控制台
const Puzzles2 = (() => {
  const $ = id => document.getElementById(id);
  const bindClose = () => document.querySelectorAll('#modalCard [data-close]').forEach(b => b.onclick = () => { UI.sfx.click(); UI.closeModal(); });
  const shake = () => { const c = $('modalCard'); c.classList.remove('shake'); void c.offsetWidth; c.classList.add('shake'); };
  const CLOSE = label => `<button class="btn" data-close>${label}</button>`;
  const rep = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join('');
  function newCode() {
    const a = [0, 1, 2, 3, 4, 5];
    for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
    return a.slice(0, 4);
  }

  // 港务板：四条船 × 灯色 × 去向的逻辑推理
  function board(S, done) {
    const g = S.grid, next = v => v >= 3 ? -1 : v + 1;
    const draw = () => {
      const solved = S.f.logSolved, slips = S.slips.slice().sort((a, b) => a - b);
      UI.openModal(`<h2>港务板</h2>
        <p class="sub">今天出海的有四条船：海鸥号、白鲸号、珊瑚号、北星号。每条船挂一种颜色的灯（红、绿、黄、白），各去一个地方（鲸背礁、月牙湾、双子岩、灯芯岛），谁和谁都不重复。</p>
        <ul class="clue-list">${slips.map(i => `<li>📌 ${LH.SLIPS[i].text}</li>`).join('')}</ul>
        <p class="sub">已找到的便条：${slips.length} / 7${slips.length < 7 ? '（还有便条不在这块板上）' : ''}</p>
        <table class="log-t"><tr><th>船</th><th>灯的颜色</th><th>去了哪里</th></tr>
          ${LH.BOATS.map((b, i) => `<tr><td>${b}</td>
            <td><button class="cyc" data-gl="${i}">${g.lamp[i] < 0 ? '？' : `<i style="background:${LH.LAMPS[g.lamp[i]].c}"></i>${LH.LAMPS[g.lamp[i]].n}灯`}</button></td>
            <td><button class="cyc" data-gd="${i}">${g.dest[i] < 0 ? '？' : LH.DESTS[g.dest[i]]}</button></td></tr>`).join('')}</table>
        <p class="sub" style="text-align:center">${solved ? '' : '点格子可以换答案，全部填好再盖章。'}</p>
        <div class="modal-actions">${CLOSE('合上')}${solved ? '<span class="stamp">已核对 ✓</span>' : '<button class="btn primary" id="pTry">盖章确认</button>'}</div>`);
      if (!solved) {
        document.querySelectorAll('[data-gl]').forEach(b => b.onclick = () => { g.lamp[+b.dataset.gl] = next(g.lamp[+b.dataset.gl]); UI.sfx.tick(); UI.persist(); draw(); });
        document.querySelectorAll('[data-gd]').forEach(b => b.onclick = () => { g.dest[+b.dataset.gd] = next(g.dest[+b.dataset.gd]); UI.sfx.tick(); UI.persist(); draw(); });
        $('pTry').onclick = () => {
          if (g.lamp.includes(-1) || g.dest.includes(-1)) { UI.toast('还有空着的格子'); return; }
          if (g.lamp.join() === LH.LAMP_SOL.join() && g.dest.join() === LH.DEST_SOL.join()) { UI.closeModal(); done(); }
          else { UI.sfx.wrong(); shake(); UI.toast('有地方和便条对不上，再推一推'); }
        };
      }
      bindClose();
    };
    draw();
  }

  // 信号柜：猜四色密码（每次给出“位置对 / 颜色对”的反馈）
  function mastermind(S, done) {
    const cur = [-1, -1, -1, -1];
    const peg = (v, cls = '', attr = '') => `<${attr ? 'button' : 'span'} class="peg ${cls}" ${attr} style="background:${v < 0 ? '#14252f' : LH.PEGS[v].c}">${v < 0 ? '' : LH.PEGS[v].n}</${attr ? 'button' : 'span'}>`;
    const feedback = guess => {
      const code = S.rnd.mm; let ex = 0, any = 0;
      guess.forEach((v, i) => { if (v === code[i]) ex++; });
      for (let c = 0; c < 6; c++) any += Math.min(guess.filter(v => v === c).length, code.filter(v => v === c).length);
      return [ex, any - ex];
    };
    const draw = () => {
      UI.openModal(`<h2>信号柜的彩色锁</h2><p class="lid-text">四个孔，各放一颗<b>不同颜色</b>的信号珠（一共六种颜色）。<br>每试一次，小灯会告诉你：● 颜色和位置都对　○ 颜色对、位置不对</p>
        <div class="mm-hist">${S.mmHist.map((h, i) => `<div class="mm-row"><small>${i + 1}</small>${h.g.map(v => peg(v)).join('')}<span class="fb">${'●'.repeat(h.ex)}${'○'.repeat(h.pa)}${h.ex + h.pa === 0 ? '一个都不对' : ''}</span></div>`).join('')}</div>
        <div class="mm-row cur">${cur.map((v, i) => peg(v, 'big', `data-pg="${i}"`)).join('')}</div>
        <p class="sub" style="text-align:center">点圆孔换颜色。还能试 ${8 - S.mmHist.length} 次，用完的话锁会重新打乱。</p>
        <div class="modal-actions">${CLOSE('先不试了')}<button class="btn primary" id="pTry">试一试</button></div>`);
      document.querySelectorAll('[data-pg]').forEach(b => b.onclick = () => { const i = +b.dataset.pg; cur[i] = (cur[i] + 1) % 6; UI.sfx.tick(); draw(); });
      $('pTry').onclick = () => {
        if (cur.includes(-1)) { UI.toast('四个孔都要放上珠子'); return; }
        if (new Set(cur).size < 4) { UI.toast('四颗珠子的颜色要各不相同'); return; }
        const [ex, pa] = feedback(cur);
        S.mmHist.push({ g: cur.slice(), ex, pa });
        if (ex === 4) { S.mmHist = []; UI.closeModal(); done(); return; }
        if (S.mmHist.length >= 8) {
          S.rnd.mm = newCode(); S.mmHist = []; S.mmFails++;
          UI.sfx.wrong(); UI.toast('“咔啦啦”——锁里的珠子重新打乱了，从头再来');
        } else UI.sfx.tick();
        UI.persist(); draw();
      };
      bindClose();
    };
    draw();
  }

  // 海图：指北箭头不朝上
  function chartSvg(S, w = 400) {
    const C = 40, o = 200, rot = S.rnd.rot, a = rot * Math.PI / 4, rx = 62, ry = 338;
    const decoys = [{ n: '雾港镇', dx: -1, dy: -2 }, { n: '沉船湾', dx: 3, dy: 2 }, { n: '海豹滩', dx: 1, dy: -4 }];
    const rock = (x, y) => `<path d="M${x - 9},${y + 5} l5,-11 5,7 4,-5 5,9z" fill="#7a8c9a" stroke="#4c5a6c"/>`;
    return `<svg viewBox="0 0 400 400" width="${w}" class="chart-svg"><rect width="400" height="400" fill="#efe2c0"/>
      <path d="M0,0 H190 q-10,40 -50,50 q-40,6 -60,40 q-30,30 -80,26Z" fill="#d8c79a"/>
      ${rep(11, i => `<line x1="${i * C}" y1="0" x2="${i * C}" y2="400" stroke="#c9b88a"/><line x1="0" y1="${i * C}" x2="400" y2="${i * C}" stroke="#c9b88a"/>`)}
      ${[[300, 60, 12], [340, 180, 18], [90, 210, 9], [250, 330, 21], [150, 300, 14], [362, 338, 25], [60, 150, 7]].map(([x, y, d]) => `<text x="${x}" y="${y}" class="ch-d">${d}</text>`).join('')}
      ${decoys.map(p => `<circle cx="${o + p.dx * C}" cy="${o + p.dy * C}" r="4" fill="#8a6a4a"/><text x="${o + p.dx * C}" y="${o + p.dy * C + 17}" class="ch-s">${p.n}</text>`).join('')}
      ${LH.PLACES.map(p => `${rock(o + p.dx * C, o + p.dy * C)}<text x="${o + p.dx * C}" y="${o + p.dy * C + 22}" class="ch-l">${p.n}</text>`).join('')}
      ${rep(8, i => `<line x1="${o}" y1="${o - 12}" x2="${o}" y2="${o - 20}" stroke="#e8455c" stroke-width="2" transform="rotate(${i * 45} ${o} ${o})"/>`)}
      <circle cx="${o}" cy="${o}" r="8" fill="#e8455c" stroke="#fff" stroke-width="2"/><text x="${o}" y="${o + 36}" class="ch-l" style="fill:#b5223a">雾港灯塔</text>
      <circle cx="${rx}" cy="${ry}" r="30" fill="#f6ecd2" stroke="#5a4a3a" stroke-width="1.5"/>
      <g transform="rotate(${rot * 45} ${rx} ${ry})"><path d="M${rx},${ry - 34} l9,30 -9,-7 -9,7z" fill="#b5223a"/><path d="M${rx},${ry + 26} l6,-20 -6,5 -6,-5z" fill="#8a7a6a"/></g>
      <text x="${(rx + Math.sin(a) * 47).toFixed(1)}" y="${(ry - Math.cos(a) * 47 + 5).toFixed(1)}" class="ch-n">北</text>
      <text x="390" y="390" class="ch-s" style="text-anchor:end">雾港近海图 · 岚 手绘 · 每格 1 海里</text></svg>`;
  }
  function chart(S) {
    UI.openModal(`<h2>手绘海图</h2><p class="sub">姑婆自己画的海图。红点是灯塔，周围标着礁石和海湾。</p>${chartSvg(S)}<div class="modal-actions">${CLOSE('看好了')}</div>`);
    bindClose();
  }

  // 望远镜：雾里只有一盏船灯
  function scope(S) {
    const lamp = LH.LAMPS[S.rnd.color];
    UI.openModal(`<h2>望远镜里</h2><p class="sub">海面上全是雾。你慢慢转动镜筒……很远的地方，有一点<b style="color:${lamp.c}">${lamp.n}色</b>的光在一闪一闪。可是雾太大，根本看不出它在哪个方向。</p>${Scenes.teleView(lamp.c)}<div class="modal-actions">${CLOSE('记住了')}</div>`);
    bindClose();
  }

  // 镜子阵：翻转镜子，让光穿过三颗水晶再射进主透镜
  function mirrors(S, done) {
    const M = LH.MIRROR, C = 54, mx = 46, my = 26, X = x => mx + x * C + C / 2, Y = y => my + y * C + C / 2;
    const Wd = mx * 2 + M.W * C, Hd = my * 2 + M.H * C;
    let won = false;
    const draw = () => {
      const b = LH.beam(S.mirrors);
      UI.openModal(`<h2>镜子阵</h2><p class="sub">灯光从左边射进来。点小镜子可以把它翻个面。让光<b>穿过三颗水晶</b>，再从右上角射进主透镜。</p>
        <svg viewBox="0 0 ${Wd} ${Hd}" class="mirror-svg"><rect x="${mx}" y="${my}" width="${M.W * C}" height="${M.H * C}" rx="6" fill="#0f1d26" stroke="#c9a26a" stroke-width="4"/>
          ${rep(M.W - 1, i => `<line x1="${mx + (i + 1) * C}" y1="${my}" x2="${mx + (i + 1) * C}" y2="${my + M.H * C}" stroke="#1f3440"/>`)}${rep(M.H - 1, i => `<line x1="${mx}" y1="${my + (i + 1) * C}" x2="${mx + M.W * C}" y2="${my + (i + 1) * C}" stroke="#1f3440"/>`)}
          <path d="M${mx - 34},${Y(M.sr) - 12} l22,12 -22,12z" fill="#ffe27a"/><text x="${mx - 22}" y="${Y(M.sr) + 30}" class="mi-t">灯</text>
          <ellipse cx="${mx + M.W * C + 20}" cy="${Y(M.tr)}" rx="9" ry="22" fill="${b.win ? '#ffe27a' : '#5f8fa8'}" stroke="#dff4ff" stroke-width="2"/><text x="${mx + M.W * C + 22}" y="${Y(M.tr) + 40}" class="mi-t">主透镜</text>
          ${M.blocks.map(c => `<rect x="${X(c[0]) - 20}" y="${Y(c[1]) - 20}" width="40" height="40" rx="5" fill="#3d444d" stroke="#1b2026" stroke-width="2"/>`).join('')}
          <polyline points="${b.pts.map(p => `${X(p[0])},${Y(p[1])}`).join(' ')}" fill="none" stroke="#ffe27a" stroke-width="5" stroke-linejoin="round" opacity=".9"/>
          ${M.crystals.map((c, i) => `<path d="M${X(c[0])},${Y(c[1]) - 16} l13,16 -13,16 -13,-16z" fill="${b.lit.includes(i) ? '#fff3c4' : '#5f8fa8'}" stroke="${b.lit.includes(i) ? '#ffcf33' : '#dff4ff'}" stroke-width="2"/>`).join('')}
          ${M.mirrors.map((m, i) => { const x = X(m[0]), y = Y(m[1]), d = S.mirrors[i] ? 1 : -1; return `<g class="mi-hit" data-mi="${i}"><rect x="${x - C / 2}" y="${y - C / 2}" width="${C}" height="${C}" fill="rgba(0,0,0,0)"/><line x1="${x - 19}" y1="${y - 19 * d}" x2="${x + 19}" y2="${y + 19 * d}" stroke="#dff4ff" stroke-width="6" stroke-linecap="round"/><line x1="${x - 19}" y1="${y - 19 * d}" x2="${x + 19}" y2="${y + 19 * d}" stroke="#8fc9e0" stroke-width="2" stroke-linecap="round"/></g>`; }).join('')}
        </svg>
        <p class="sub" style="text-align:center">已点亮水晶 ${b.lit.length} / 3${b.win ? '　光射进主透镜了！' : ''}</p>
        <div class="modal-actions">${CLOSE(won ? '太好了' : '先不调了')}</div>`);
      document.querySelectorAll('[data-mi]').forEach(gm => gm.addEventListener('click', () => {
        if (won) return;
        const i = +gm.dataset.mi; S.mirrors[i] = S.mirrors[i] ? 0 : 1;
        UI.sfx.tick(); UI.persist();
        if (LH.beam(S.mirrors).win) { won = true; draw(); setTimeout(() => { UI.closeModal(); done(); }, 1100); return; }
        draw();
      }));
      bindClose();
    };
    draw();
  }

  // 控制台：方位 + 五个长短闪
  function panel(S, done) {
    const draw = () => {
      UI.openModal(`<h2>灯室控制台</h2><p class="sub">罗盘决定光束照向哪个方位；五个拨片决定闪光的节奏，每个可以拨成“短”或“长”。</p>
        <div class="compass">${LH.DIRS.map((d, i) => `<button class="dir${S.dial === i ? ' on' : ''}" data-dir="${i}" style="--a:${i * 45}deg">${d}</button>`).join('')}<div class="c-mid">方位</div></div>
        <div class="flash-row">${S.flash.map((v, i) => `<button class="fl${v ? ' long' : ''}" data-fl="${i}"><i></i><small>${v ? '长' : '短'}</small></button>`).join('')}</div>
        <div class="modal-actions">${CLOSE('再想想')}<button class="btn primary" id="pSend">发出信号</button></div>`);
      document.querySelectorAll('[data-dir]').forEach(b => b.onclick = () => { S.dial = +b.dataset.dir; UI.sfx.tick(); UI.persist(); draw(); });
      document.querySelectorAll('[data-fl]').forEach(b => b.onclick = () => { const i = +b.dataset.fl; S.flash[i] = S.flash[i] ? 0 : 1; UI.sfx.tick(); UI.persist(); draw(); });
      $('pSend').onclick = () => {
        const dir = LH.bearing(LH.COLOR_DEST[S.rnd.color], S.rnd.rot), code = LH.morse(S.rnd.num);
        S.flash.forEach((v, k) => setTimeout(() => UI.sfx.beep(v ? 390 : 130), k * 480));
        if (S.dial === dir && S.flash.map(v => v ? '-' : '.').join('') === code) { UI.closeModal(); done(); return; }
        S.sends++; UI.persist(); shake();
        setTimeout(() => UI.toast('光束扫过海面……雾里什么回应也没有'), 600);
      };
      bindClose();
    };
    draw();
  }

  function bookHtml(S) {
    return `<div class="p-title">《雾港信号簿》第 12 页 · 本塔灯质</div><p>雾港灯塔　编号 <b style="font-size:22px">${S.rnd.num}</b></p>
      <p><b>引导信号：</b>把光束对准船只所在的方位，用摩尔斯电码闪出本塔编号（五个长短闪）。</p><p><b>船只回应：</b>三次短闪。</p>`;
  }

  return { newCode, board, mastermind, chart, chartSvg, scope, mirrors, panel, bookHtml };
})();
