// 月光图书馆 · 谜题面板
const Puzzles = (() => {
  const RAINBOW = ['red', 'orange', 'yellow', 'green', 'blue', 'purple'];
  const BOOK_NAME = { red: '红', orange: '橙', yellow: '黄', green: '绿', blue: '蓝', purple: '紫' };
  const ANIMALS = [{ e: '🐻', n: '小熊' }, { e: '🐱', n: '猫咪' }, { e: '🐰', n: '兔子' }, { e: '🐦', n: '小鸟' }];
  const MOON_NAME = ['新月', '上弦月', '满月', '下弦月'];
  const MELODY = [0, 0, 4, 4, 5, 5, 4];
  const $ = id => document.getElementById(id);
  const bindClose = () => document.querySelectorAll('#modalCard [data-close]').forEach(b => b.onclick = () => { UI.sfx.click(); UI.closeModal(); });
  const shake = () => { const c = $('modalCard'); c.classList.remove('shake'); void c.offsetWidth; c.classList.add('shake'); };

  // 抽屉：三位数字
  function drawer(S, done) {
    const d = S.drawer;
    const draw = () => {
      UI.openModal(`<h2>抽屉上的密码锁</h2><p class="sub">转动三个数字轮，再拉一下抽屉。</p>
        <div class="wheels">${d.map((v, i) => `<div class="wheel"><button data-up="${i}" aria-label="加一">▲</button><span>${v}</span><button data-dn="${i}" aria-label="减一">▼</button></div>`).join('')}</div>
        <div class="modal-actions"><button class="btn" data-close>先不开了</button><button class="btn primary" id="pTry">拉开抽屉</button></div>`);
      document.querySelectorAll('[data-up]').forEach(b => b.onclick = () => { d[+b.dataset.up] = (d[+b.dataset.up] + 1) % 10; UI.sfx.tick(); draw(); });
      document.querySelectorAll('[data-dn]').forEach(b => b.onclick = () => { d[+b.dataset.dn] = (d[+b.dataset.dn] + 9) % 10; UI.sfx.tick(); draw(); });
      $('pTry').onclick = () => {
        if (d.join('') === '615') { UI.closeModal(); done(); }
        else { UI.sfx.wrong(); shake(); UI.toast('咔哒……拉不动，密码不对'); }
        UI.persist();
      };
      bindClose();
    };
    draw();
  }

  // 书架：交换排序
  function books(S, done) {
    let pick = -1;
    const draw = () => {
      UI.openModal(`<h2>书架中间那一排</h2><p class="sub">点一本书，再点另一本，它们会交换位置。</p>
        <div class="books">${S.books.map((c, i) => `<button class="book${pick === i ? ' picked' : ''}" data-b="${i}" style="background:${Scenes.BOOK_HEX[c]}"><span>${BOOK_NAME[c]}</span></button>`).join('')}</div>
        <div class="modal-actions"><button class="btn" data-close>先放着</button></div>`);
      document.querySelectorAll('[data-b]').forEach(b => b.onclick = () => {
        const i = +b.dataset.b;
        if (pick < 0) { pick = i; UI.sfx.tick(); draw(); return; }
        if (pick !== i) { [S.books[pick], S.books[i]] = [S.books[i], S.books[pick]]; UI.sfx.swap(); }
        pick = -1; UI.persist();
        if (S.books.join() === RAINBOW.join()) { draw(); setTimeout(() => { UI.closeModal(); done(); }, 450); return; }
        draw();
      });
      bindClose();
    };
    draw();
  }

  // 玩具箱：动物顺序
  function chest(S, done) {
    const d = S.chest;
    const draw = () => {
      UI.openModal(`<h2>玩具箱的锁</h2><p class="lid-text">“按借书日期从早到晚，<br>让四位老朋友排好队。”</p>
        <div class="slots">${d.map((v, i) => `<button class="slot" data-s="${i}"><span class="big">${ANIMALS[v].e}</span><small>${ANIMALS[v].n}</small></button>`).join('')}</div>
        <p class="sub" style="text-align:center">点一下格子，换下一位动物</p>
        <div class="modal-actions"><button class="btn" data-close>先不开了</button><button class="btn primary" id="pTry">打开箱子</button></div>`);
      document.querySelectorAll('[data-s]').forEach(b => b.onclick = () => { d[+b.dataset.s] = (d[+b.dataset.s] + 1) % 4; UI.sfx.tick(); draw(); });
      $('pTry').onclick = () => {
        if (d.join() === '0,1,2,3') { UI.closeModal(); done(); }
        else { UI.sfx.wrong(); shake(); UI.toast('箱子纹丝不动，顺序好像不对'); }
        UI.persist();
      };
      bindClose();
    };
    draw();
  }

  // 木琴：弹出旋律
  function xylo(S, wound, done) {
    let seq = [];
    const draw = () => {
      const solved = S.f.xyloSolved;
      UI.openModal(`<h2>小木琴</h2><p class="sub">${solved ? '天花板的小门已经打开了，想弹就随便弹吧！' : '点琴键弹奏。天花板小门上写着：“奏响星星的歌”。'}</p>
        <div class="xylo">${Scenes.BAR_HEX.map((c, i) => `<button class="bar" data-n="${i}" style="background:${c};height:${150 - i * 14}px"></button>`).join('')}</div>
        <div class="played" id="played"></div>
        ${wound ? `<div class="box-row"><button class="btn small" id="pBox">🎠 再听一遍音乐盒</button><div class="box-lights" id="boxLights">${MELODY.map(() => '<i></i>').join('')}</div></div>` : ''}
        <div class="modal-actions"><button class="btn small" id="pClr">重新弹</button><button class="btn" data-close>不弹了</button></div>`);
      const showPlayed = () => { $('played').innerHTML = seq.length ? seq.map(n => `<i style="background:${Scenes.BAR_HEX[n]}"></i>`).join('') : '<span>弹过的音会显示在这里</span>'; };
      showPlayed();
      document.querySelectorAll('[data-n]').forEach(b => b.onclick = () => {
        const n = +b.dataset.n; UI.sfx.note(n);
        b.classList.remove('hit'); void b.offsetWidth; b.classList.add('hit');
        seq.push(n); if (seq.length > 7) seq = seq.slice(-7);
        showPlayed();
        if (!S.f.xyloSolved && seq.join() === MELODY.join()) { setTimeout(() => { UI.closeModal(); done(); }, 600); }
      });
      $('pClr').onclick = () => { seq = []; UI.sfx.tick(); showPlayed(); };
      if ($('pBox')) $('pBox').onclick = () => playMelody($('boxLights'));
      bindClose();
    };
    draw();
  }

  function playMelody(lightsEl, onEnd) {
    const lights = lightsEl ? lightsEl.querySelectorAll('i') : [];
    lights.forEach(l => { l.style.background = ''; l.classList.remove('on'); });
    MELODY.forEach((n, k) => setTimeout(() => {
      UI.sfx.note(n, true);
      if (lights[k]) { lights[k].style.background = Scenes.BAR_HEX[n]; lights[k].classList.add('on'); }
      if (k === MELODY.length - 1 && onEnd) setTimeout(onEnd, 500);
    }, 300 + k * 520));
  }

  // 星星板
  function stars(S, done) {
    const lit = new Set(S.starsLit);
    const target = Scenes.DIPPER.slice().sort((a, b) => a - b).join();
    const draw = () => {
      UI.openModal(`<h2>星星板</h2><p class="lid-text">“点亮我最爱的七颗星。”</p>
        <svg viewBox="0 0 300 230" class="star-board">${Scenes.STARS.map(([x, y], i) => `<g data-st="${i}" class="star-hit"><circle cx="${x}" cy="${y}" r="18" fill="rgba(0,0,0,0)"/>${lit.has(i) ? `<circle cx="${x}" cy="${y}" r="14" fill="#ffe27a" opacity=".25"/><circle cx="${x}" cy="${y}" r="7" fill="#ffe27a"/>` : `<circle cx="${x}" cy="${y}" r="6" fill="#4f5590" stroke="#8088c8"/>`}</g>`).join('')}</svg>
        <p class="sub" style="text-align:center">已点亮 ${lit.size} 颗</p>
        <div class="modal-actions"><button class="btn small" id="pOff">全部熄灭</button><button class="btn" data-close>先不点了</button></div>`);
      document.querySelectorAll('[data-st]').forEach(g => g.addEventListener('click', () => {
        const i = +g.dataset.st; lit.has(i) ? lit.delete(i) : lit.add(i);
        S.starsLit = [...lit]; UI.sfx.star(lit.has(i)); UI.persist();
        if ([...lit].sort((a, b) => a - b).join() === target) { draw(); setTimeout(() => { UI.closeModal(); done(); }, 600); return; }
        draw();
      }));
      $('pOff').onclick = () => { lit.clear(); S.starsLit = []; UI.persist(); UI.sfx.tick(); draw(); };
      bindClose();
    };
    draw();
  }

  // 月相锁
  function moons(S, done) {
    const d = S.moons;
    const draw = () => {
      UI.openModal(`<h2>旧箱子的锁</h2><p class="lid-text">“跟着对面屋顶的月亮，从左到右。”</p>
        <div class="slots">${d.map((v, i) => `<button class="slot" data-m="${i}"><svg viewBox="-24 -24 48 48" width="54" height="54">${Scenes.moon(v, 20)}</svg><small>${MOON_NAME[v]}</small></button>`).join('')}</div>
        <p class="sub" style="text-align:center">点一下格子，换下一种月亮</p>
        <div class="modal-actions"><button class="btn" data-close>先不开了</button><button class="btn primary" id="pTry">打开箱子</button></div>`);
      document.querySelectorAll('[data-m]').forEach(b => b.onclick = () => { d[+b.dataset.m] = (d[+b.dataset.m] + 1) % 4; UI.sfx.tick(); draw(); });
      $('pTry').onclick = () => {
        if (d.join() === Scenes.MOON_ANS.join()) { UI.closeModal(); done(); }
        else { UI.sfx.wrong(); shake(); UI.toast('锁扣“嗒”地弹回去了，月亮顺序不对'); }
        UI.persist();
      };
      bindClose();
    };
    draw();
  }

  return { drawer, books, chest, xylo, stars, moons, playMelody, MELODY, MOON_NAME };
})();
