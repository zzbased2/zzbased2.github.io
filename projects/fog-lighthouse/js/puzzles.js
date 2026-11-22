// 雾港灯塔 · 谜题（上）：海报、收音机、铁盒、密信、书架、油壶、天平
const Puzzles = (() => {
  const $ = id => document.getElementById(id);
  const bindClose = () => document.querySelectorAll('#modalCard [data-close]').forEach(b => b.onclick = () => { UI.sfx.click(); UI.closeModal(); });
  const shake = () => { const c = $('modalCard'); c.classList.remove('shake'); void c.offsetWidth; c.classList.add('shake'); };
  const CLOSE = label => `<button class="btn" data-close>${label}</button>`;

  // 海报：只剩 1、2、5、6、0 的写法
  function posterTable() {
    const cell = d => `<td class="num">${d}</td>` + (LH.TORN.includes(d) ? '<td class="torn">▒▒▒ 撕掉了</td>' : `<td>${LH.morseHtml(LH.morse(d))}</td>`);
    return `<div class="p-title">摩尔斯电码 · 数字表</div><table class="morse-t">${[1, 2, 3, 4, 5].map(i => `<tr>${cell(i)}${cell(i === 5 ? 0 : i + 5)}</tr>`).join('')}</table>
      <p class="p-foot">${LH.morseHtml('.')} 短（滴）　　${LH.morseHtml('-')} 长（嗒）</p>`;
  }
  function poster() {
    UI.openModal(`<h2>墙上的海报</h2><p class="sub">一张发黄的旧海报，右下角被撕掉了一大块，好几行都看不见了。</p><div class="paper">${posterTable()}</div><div class="modal-actions">${CLOSE('记下了')}</div>`);
    bindClose();
  }

  // 收音机：播放四组电码，纸带同步打出来
  function tapeHtml(S) { return S.rnd.morse.map(d => LH.morseHtml(LH.morse(d))).join('<span class="gap"></span>'); }
  function radio(S, onHeard) {
    const code = S.rnd.morse.map(LH.morse);
    UI.openModal(`<h2>收音机</h2><p class="sub">喇叭里传来有节奏的“滴、嗒”声，红灯跟着一闪一闪。旁边的纸带机会把信号一格一格打出来。</p>
      <div class="radio-box"><div class="r-lamp" id="rLamp"></div><div class="tape" id="tape">${S.f.tape ? tapeHtml(S) : '<span class="muted">（纸带还是空的）</span>'}</div></div>
      <p class="sub" style="text-align:center">信号一共四组，每组五个长短，循环播放。</p>
      <div class="modal-actions">${CLOSE('关上')}<button class="btn primary" id="pPlay">▶ 接收信号</button></div>`);
    let playing = false;
    $('pPlay').onclick = () => {
      if (playing) return;
      playing = true;
      const tape = $('tape'); tape.innerHTML = '';
      let t = 250;
      code.forEach((c, gi) => {
        [...c].forEach(sym => {
          const dur = sym === '.' ? 130 : 390;
          setTimeout(() => {
            const lamp = $('rLamp'); if (!lamp) return;
            lamp.classList.add('on'); UI.sfx.beep(dur);
            tape.insertAdjacentHTML('beforeend', LH.morseHtml(sym));
            setTimeout(() => { const l = $('rLamp'); if (l) l.classList.remove('on'); }, dur);
          }, t);
          t += dur + 150;
        });
        if (gi < 3) { setTimeout(() => tape.insertAdjacentHTML('beforeend', '<span class="gap"></span>'), t); t += 520; }
      });
      setTimeout(() => { playing = false; S.f.tape = true; UI.persist(); onHeard(); }, t + 100);
    };
    bindClose();
  }

  // 铁盒：四位数字锁
  function box(S, done) {
    const d = S.box;
    const draw = () => {
      UI.openModal(`<h2>铁盒上的密码锁</h2><p class="sub">四个数字轮。盒盖上刻着一行小字：“听得懂它说话的人，才打得开。”</p>
        <div class="wheels">${d.map((v, i) => `<div class="wheel"><button data-up="${i}" aria-label="加一">▲</button><span>${v}</span><button data-dn="${i}" aria-label="减一">▼</button></div>`).join('')}</div>
        <div class="modal-actions">${CLOSE('先不开了')}<button class="btn primary" id="pTry">打开铁盒</button></div>`);
      document.querySelectorAll('[data-up]').forEach(b => b.onclick = () => { d[+b.dataset.up] = (d[+b.dataset.up] + 1) % 10; UI.sfx.tick(); draw(); });
      document.querySelectorAll('[data-dn]').forEach(b => b.onclick = () => { d[+b.dataset.dn] = (d[+b.dataset.dn] + 9) % 10; UI.sfx.tick(); draw(); });
      $('pTry').onclick = () => {
        UI.persist();
        if (d.join('') === S.rnd.morse.join('')) { UI.closeModal(); done(); }
        else { UI.sfx.wrong(); shake(); UI.toast('咔哒……盒盖纹丝不动'); }
      };
      bindClose();
    };
    draw();
  }

  // 密信：凯撒密码 + 密码盘
  function cipherLines(S) { return LH.PLAIN.map(l => LH.enc(l, S.rnd.shift)); }
  function cipher(S) {
    const A = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ', lines = cipherLines(S);
    const letter = k => `${lines.slice(0, 3).map(l => `<p>${LH.enc(l, -k)}</p>`).join('')}<p class="sign">—— ${LH.enc(lines[3], -k)}</p>`;
    const draw = () => {
      const w = S.wheel;
      UI.openModal(`<h2>密信和密码盘</h2><div class="paper mono">${letter(0)}</div>
        <p class="sub">密码盘：上面一行是信上写的字母，下面一行是它真正代表的字母。转动里圈，下面一行会整体挪位。</p>
        <div class="wheel-grid">${[...A].map((c, i) => `<div class="wc"><b>${c}</b><span>${A[(i - w + 26) % 26]}</span></div>`).join('')}</div>
        <div class="wheel-ctl"><button class="btn small" id="wL">◀ 往回转</button><span class="pill">里圈转了 ${w} 格</span><button class="btn small" id="wR">往前转 ▶</button></div>
        <div class="paper mono decoded"><div class="p-title">按现在的密码盘，这封信读作：</div>${letter(w)}</div>
        <div class="modal-actions">${CLOSE('收起来')}</div>`);
      $('wL').onclick = () => { S.wheel = (w + 25) % 26; UI.sfx.tick(); UI.persist(); draw(); };
      $('wR').onclick = () => { S.wheel = (w + 1) % 26; UI.sfx.tick(); UI.persist(); draw(); };
      bindClose();
    };
    draw();
  }

  // 书架：24 本书里有一本是空心的
  function shelf(S, onPick) {
    let wrong = 0;
    UI.openModal(`<h2>书架</h2><p class="sub">三排书，红的、蓝的、绿的……点一本抽出来看看。</p>
      <div class="shelf-big">${LH.SHELF.map((row, r) => `<div class="srow">${row.map((c, i) => `<button class="sbook" data-bk="${r},${i}" style="background:${LH.BOOKC[c]};height:${84 + ((r * 5 + i * 7) % 4) * 8}px"></button>`).join('')}</div>`).join('')}</div>
      <p class="sub" id="bookSay" style="text-align:center;min-height:24px"></p><div class="modal-actions">${CLOSE('不找了')}</div>`);
    document.querySelectorAll('[data-bk]').forEach(b => b.onclick = () => {
      const [r, i] = b.dataset.bk.split(',').map(Number);
      if (r === LH.SHELF_KEY[0] && i === LH.SHELF_KEY[1]) {
        if (S.f.key1) { $('bookSay').textContent = '这本书是空心的，里面已经空了。'; return; }
        UI.closeModal(); onPick(); return;
      }
      UI.sfx.tick();
      if (++wrong >= 3) { UI.closeModal(); UI.toast('哗啦——一摞书差点砸到脚上。还是先弄清楚是哪一本吧'); return; }
      $('bookSay').textContent = `是一本${LH.TITLES[(r * 8 + i) % LH.TITLES.length]}，没什么特别的。`;
    });
    bindClose();
  }

  // 油壶：用 7 升和 4 升量出 5 升
  function jugs(S, done) {
    const cap = [7, 4];
    const jug = i => {
      const h = cap[i] * 22, fill = S.jugs[i] * 22;
      return `<div class="jug"><svg viewBox="0 0 90 ${h + 30}" width="90" height="${h + 30}"><rect x="30" y="6" width="30" height="16" rx="3" fill="#9fb4c0"/><rect x="10" y="20" width="70" height="${h}" rx="8" fill="#14252f" stroke="#9fb4c0" stroke-width="3"/>${fill ? `<rect x="14" y="${20 + h - fill}" width="62" height="${fill - 3}" rx="4" fill="#f2b85b"/>` : ''}</svg><b>${cap[i]} 升壶</b><span>里面有 ${S.jugs[i]} 升</span></div>`;
    };
    const acts = { fa: j => { j[0] = 7; }, fb: j => { j[1] = 4; }, ea: j => { j[0] = 0; }, eb: j => { j[1] = 0; },
      ab: j => { const t = Math.min(j[0], 4 - j[1]); j[0] -= t; j[1] += t; }, ba: j => { const t = Math.min(j[1], 7 - j[0]); j[1] -= t; j[0] += t; } };
    const draw = () => {
      UI.openModal(`<h2>量灯油</h2><p class="lid-text">灯需要不多不少 <b>5 升</b>油。油壶上没有刻度，只知道装满分别是 7 升和 4 升。</p>
        <div class="jugs">${jug(0)}${jug(1)}</div>
        <div class="jug-btns"><button class="btn small" data-j="fa">油桶 → 灌满大壶</button><button class="btn small" data-j="fb">油桶 → 灌满小壶</button>
          <button class="btn small" data-j="ab">大壶 → 倒进小壶</button><button class="btn small" data-j="ba">小壶 → 倒进大壶</button>
          <button class="btn small" data-j="ea">大壶 → 倒回油桶</button><button class="btn small" data-j="eb">小壶 → 倒回油桶</button></div>
        <p class="sub" style="text-align:center">已经倒了 ${S.jugMoves} 次</p>
        <div class="modal-actions">${CLOSE('先放着')}<button class="btn primary" id="pPour" ${S.jugs[0] === 5 ? '' : 'disabled'}>把这 5 升倒进灯油罐</button></div>`);
      document.querySelectorAll('[data-j]').forEach(b => b.onclick = () => {
        const before = S.jugs.join();
        acts[b.dataset.j](S.jugs);
        if (S.jugs.join() === before) { UI.toast('这样倒不了'); return; }
        S.jugMoves++; UI.sfx.pour(); UI.persist(); draw();
      });
      $('pPour').onclick = () => { S.jugs = [0, 0]; UI.closeModal(); done(); };
      bindClose();
    };
    draw();
  }

  // 天平：九个铃铛找出轻的那个，只能称两次。天平“不讲运气”：每次都给出最不利的结果
  function scale(S, done) {
    const ALL = [1, 2, 3, 4, 5, 6, 7, 8, 9];
    let cand, loc, hist, tilt, picking, notice = '';
    const reset = () => { cand = ALL.slice(); loc = Array(10).fill(0); hist = []; tilt = 0; picking = false; };
    reset();
    const zone = z => ALL.filter(i => loc[i] === z).map(i => `<button class="bell" data-bell="${i}">${i}</button>`).join('') || '<span class="muted">空</span>';
    const pan = (x, n) => `<path d="M${x},28 l-24,48 M${x},28 l24,48" stroke="#b8a680" stroke-width="2" fill="none"/><path d="M${x - 30},76 h60 q-30,22 -60,0z" fill="#c9a26a" stroke="#a8731f"/><text x="${x}" y="72" class="pan-n">${n || ''}</text>`;
    const draw = () => {
      const left = 2 - hist.length;
      UI.openModal(`<h2>天平和九个铜铃</h2><p class="lid-text">九个铜铃里有一个是空心的，<b>比别的轻一点点</b>。<br>天平的旧吊绳<b>最多还能称 ${left} 次</b>。</p>
        ${notice ? `<p class="notice">${notice}</p>` : ''}
        <svg viewBox="0 0 300 112" class="scale-svg"><rect x="128" y="100" width="44" height="9" rx="3" fill="#c9a26a"/><rect x="146" y="26" width="8" height="76" fill="#c9a26a"/>
          <g transform="rotate(${tilt * 9} 150 28)"><line x1="56" y1="28" x2="244" y2="28" stroke="#c9a26a" stroke-width="6" stroke-linecap="round"/>${pan(56, ALL.filter(i => loc[i] === 1).length)}${pan(244, ALL.filter(i => loc[i] === 2).length)}</g>
          <circle cx="150" cy="28" r="7" fill="#d9a441"/></svg>
        <div class="pans"><div class="pan"><small>左盘</small><div>${zone(1)}</div></div><div class="pan"><small>右盘</small><div>${zone(2)}</div></div></div>
        <div class="pan table"><small>${picking ? '点一下你认定的那个空心铃铛' : '桌上（点铃铛换位置：桌上 → 左盘 → 右盘 → 桌上）'}</small><div>${zone(0)}</div></div>
        ${hist.length ? `<ul class="hint-list">${hist.map((h, i) => `<li><b>第 ${i + 1} 次</b>左盘 ${h.L.join('、')} 对 右盘 ${h.R.join('、')}：${h.txt}</li>`).join('')}</ul>` : ''}
        <div class="modal-actions">${CLOSE('先不称了')}<button class="btn" id="pWeigh" ${left <= 0 || picking ? 'disabled' : ''}>称一称</button><button class="btn primary" id="pPick">${picking ? '我再想想' : '我知道是哪个了'}</button></div>`);
      notice = '';
      document.querySelectorAll('[data-bell]').forEach(b => b.onclick = () => {
        const i = +b.dataset.bell;
        if (picking) { guess(i); return; }
        loc[i] = (loc[i] + 1) % 3; UI.sfx.tick(); draw();
      });
      $('pWeigh').onclick = weigh;
      $('pPick').onclick = () => { picking = !picking; UI.sfx.click(); draw(); };
      bindClose();
    };
    function weigh() {
      const L = ALL.filter(i => loc[i] === 1), R = ALL.filter(i => loc[i] === 2);
      if (!L.length || L.length !== R.length) { UI.toast('两边要放一样多的铃铛，至少各一个'); return; }
      const opts = [
        { set: cand.filter(i => !L.includes(i) && !R.includes(i)), tilt: 0, txt: '一样重，天平没动' },
        { set: cand.filter(i => L.includes(i)), tilt: 1, txt: '左边轻，左盘翘起来了' },
        { set: cand.filter(i => R.includes(i)), tilt: -1, txt: '右边轻，右盘翘起来了' }
      ].sort((a, b) => b.set.length - a.set.length);
      cand = opts[0].set; tilt = opts[0].tilt;
      hist.push({ L, R, txt: opts[0].txt });
      UI.sfx.swing(); draw();
    }
    function guess(i) {
      if (cand.length === 1 && cand[0] === i) { UI.closeModal(); done(); return; }
      S.scaleFails++; UI.persist(); UI.sfx.wrong();
      notice = `你拿起 ${i} 号铃铛摇了摇——是实心的。“啪！”旧吊绳断了……还好抽屉里有一卷备用的绳子，换上重新来。<br>别靠运气：想一个办法，不管天平往哪边歪，称完两次都只剩下一个嫌疑铃铛。`;
      reset(); draw(); shake();
    }
    draw();
  }

  return { poster, posterTable, radio, tapeHtml, box, cipher, cipherLines, shelf, jugs, scale };
})();
