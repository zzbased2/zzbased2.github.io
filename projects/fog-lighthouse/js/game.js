// 雾港灯塔 · 主逻辑
(() => {
  const $ = id => document.getElementById(id);
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const rand = n => Math.floor(Math.random() * n);
  const SAVE_KEY = 'fog-lighthouse-v1';
  // 每一局随机：电码、密信的挪位数、彩色锁、船灯颜色、灯塔编号、海图上“北”的朝向
  function roll() {
    let m;
    do { m = [0, 0, 0, 0].map(() => rand(10)); } while (m.filter(d => LH.TORN.includes(d)).length < 2 || new Set(m).size < 3);
    return { morse: m, shift: 3 + rand(21), mm: Puzzles2.newCode(), color: rand(4), num: LH.TORN[rand(5)], rot: [2, 4, 6][rand(3)] };
  }
  const fresh = () => ({
    name: '', started: false, floor: 1, inv: [], f: {}, rnd: null, box: [0, 0, 0, 0], wheel: 0, jugs: [0, 0], jugMoves: 0, slips: [],
    grid: { lamp: [-1, -1, -1, -1], dest: [-1, -1, -1, -1] }, mmHist: [], mmFails: 0, mirrors: LH.MIRROR.init.slice(), dial: 0, flash: [0, 0, 0, 0, 0],
    sends: 0, scaleFails: 0, clues: [], glass: [], hints: 0, hintLv: {}, lastP: '', time: 0, done: false, sound: true, clears: 0, best: null
  });
  let S = fresh();
  try { const s = JSON.parse(localStorage.getItem(SAVE_KEY)); if (s) S = Object.assign(fresh(), s); } catch (e) { /* 新存档 */ }
  if (!S.rnd) S.rnd = roll();
  const persist = () => { try { localStorage.setItem(SAVE_KEY, JSON.stringify(S)); } catch (e) { /* 忽略 */ } };

  // ---------- 声音 ----------
  let ac = null;
  function tone(fq, d = 0.15, type = 'sine', vol = 0.1, delay = 0) {
    if (!S.sound) return;
    try {
      ac = ac || new (window.AudioContext || window.webkitAudioContext)();
      const t = ac.currentTime + delay, o = ac.createOscillator(), g = ac.createGain();
      o.type = type; o.frequency.value = fq;
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
      o.connect(g).connect(ac.destination); o.start(t); o.stop(t + d + 0.05);
    } catch (e) { /* 不支持音频 */ }
  }
  const sfx = {
    click: () => tone(640, 0.05, 'sine', 0.05),
    tick: () => tone(1100, 0.04, 'square', 0.03),
    beep: ms => tone(720, ms / 1000, 'sine', 0.13),
    pour: () => { tone(300, 0.2, 'triangle', 0.06); tone(420, 0.25, 'triangle', 0.05, 0.1); },
    swing: () => { tone(260, 0.25, 'triangle', 0.07); tone(200, 0.3, 'triangle', 0.06, 0.2); },
    pick: () => [784, 988, 1175].forEach((n, i) => tone(n, 0.18, 'triangle', 0.09, i * 0.07)),
    good: () => [523, 659, 784, 1046, 1318].forEach((n, i) => tone(n, 0.35, 'triangle', 0.1, i * 0.09)),
    wrong: () => { tone(220, 0.15, 'square', 0.05); tone(180, 0.2, 'square', 0.05, 0.1); },
    door: () => { tone(150, 0.3, 'sawtooth', 0.04); tone(300, 0.4, 'triangle', 0.07, 0.15); },
    gull: () => { tone(1250, 0.14, 'sawtooth', 0.04); tone(1000, 0.2, 'sawtooth', 0.04, 0.12); tone(1180, 0.22, 'sawtooth', 0.03, 0.34); }
  };

  // ---------- 通用 UI ----------
  function show(id) { document.querySelectorAll('.screen').forEach(s => s.classList.toggle('active', s.id === id)); window.scrollTo(0, 0); }
  function toast(msg) { const t = $('toast'); t.textContent = msg; t.classList.add('show'); clearTimeout(toast.tm); toast.tm = setTimeout(() => t.classList.remove('show'), 2200); }
  function openModal(html) { $('modalCard').innerHTML = html; $('modalCard').scrollTop = 0; $('modal').classList.add('show'); }
  function closeModal() { $('modal').classList.remove('show'); if ($('scr-game').classList.contains('active')) render(); }
  $('modal').addEventListener('click', e => { if (e.target.id === 'modal' && !$('modal').dataset.lock) closeModal(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && $('modal').classList.contains('show') && !$('modal').dataset.lock) closeModal(); });
  window.UI = { openModal, closeModal, toast, persist, sfx };
  const onClose = () => { const b = $('modalCard').querySelector('[data-close]'); if (b) b.onclick = () => { sfx.click(); closeModal(); }; };

  // ---------- 文本 ----------
  const FLOORS = ['', '一层 · 守塔人小屋', '二层 · 油库', '三层 · 海图室', '顶层 · 灯室'];
  const ITEMS = {
    key1: { name: '铜钥匙', desc: '藏在空心书里的铜钥匙。' },
    letter: { name: '密信', desc: '一封谁也看不懂的信，全是乱七八糟的字母。', view: 'cipher' },
    wheel: { name: '密码盘', desc: '两圈字母的小圆盘，里圈可以转动。', view: 'cipher' },
    matches: { name: '火柴', desc: '一盒防潮火柴。' },
    oil: { name: '灯油', desc: '不多不少，正好 5 升。' },
    key2: { name: '铁钥匙', desc: '从空心铜铃里倒出来的铁钥匙。' },
    book: { name: '信号簿', desc: '记着雾港灯塔的编号和引导信号。', view: 'book' },
    key3: { name: '灯室钥匙', desc: '蓝莹莹的小钥匙，和信号簿放在一起。' }
  };
  const NOTE = '<p>来的人，请自便。炉子上有茶，书架上的书随便看。</p><p>如果我不在，那一定是出海了。</p><p class="sign">—— LAN</p><p class="tiny">（姑婆总喜欢用拼音签自己的名字：岚。）</p>';
  const LOG1 = '<div class="p-title">8 月 17 日　大雾</div><p>北边的浮标灯又坏了。没有它，渔船在雾里很容易撞上暗礁。明天一早，我搭渔船出海去修。</p><p>塔里的每一把锁，都是我给自己出的题——人老了，脑子得常常转一转。要是有谁在我不在的时候来了：<b>解得开这些题的人，才有资格点亮这盏灯。</b></p><p>上二楼的钥匙藏在哪儿，我写成了一封密信。密码盘也在这个盒子里。</p>';
  const LOG2 = '<div class="p-title">油库备忘</div><p>灯要亮整整一夜，需要不多不少 <b>5 升</b>油：多了会冒黑烟，少了撑不到天亮。可我只有 7 升和 4 升两个油壶，壶上都没有刻度。</p><p>另外：墙上九个铜铃里，有一个是空心的，比别的<b>轻一点点</b>，海图室的钥匙就藏在它肚子里。天平的吊绳很旧了，<b>最多只能再称两次</b>。</p>';
  const LOG3 = '<div class="p-title">8 月 18 日　出海前</div><p>如果天黑了我还没回来，说明我们被雾困在海上了。</p><p>用望远镜找海上亮着的那盏船灯——<b>那就是我坐的船</b>。港务板上的便条能告诉你，挂那种灯的船去了哪儿。</p><p>然后上灯室，把光对准那个方向，<b>闪出我们灯塔的编号</b>。渔船认得这个信号，会顺着光回家。</p><p>海图是我自己画的。看方向之前，先找找“北”在哪儿。</p>';
  const CLUE_ORDER = ['note', 'poster', 'tape', 'log1', 'cipher', 'log2', 'slips', 'log3', 'scope', 'chart', 'book'];
  const CLUE_HTML = {
    note: () => `<b>一层墙上的便条</b><div class="paper small">${NOTE}</div>`,
    poster: () => `<b>一层的电码海报</b><div class="paper small">${Puzzles.posterTable()}</div>`,
    tape: () => `<b>收音机打出的纸带</b><div class="tape">${Puzzles.tapeHtml(S)}</div>`,
    log1: () => `<b>铁盒里的日志</b><div class="paper small">${LOG1}</div>`,
    cipher: () => { const l = Puzzles.cipherLines(S); return `<b>密信</b><div class="paper small mono">${l.slice(0, 3).map(x => `<p>${x}</p>`).join('')}<p class="sign">—— ${l[3]}</p></div>`; },
    log2: () => `<b>二层的油库备忘</b><div class="paper small">${LOG2}</div>`,
    slips: () => `<b>港务便条（${S.slips.length}/7）</b><ul class="mini-list">${S.slips.slice().sort((a, b) => a - b).map(i => `<li>${LH.SLIPS[i].text}</li>`).join('')}</ul>`,
    log3: () => `<b>三层的日志</b><div class="paper small">${LOG3}</div>`,
    scope: () => `<b>望远镜</b>　雾里唯一亮着的船灯是 <b style="color:${LH.LAMPS[S.rnd.color].c}">${LH.LAMPS[S.rnd.color].n}色</b>的。`,
    chart: () => `<b>手绘海图</b>${Puzzles2.chartSvg(S, 300)}`,
    book: () => `<b>信号簿</b><div class="paper small">${Puzzles2.bookHtml(S)}</div>`
  };

  // ---------- 状态与渲染 ----------
  let sel = null;
  const f = () => S.f;
  const has = id => S.inv.includes(id);
  function give(id) { if (!has(id)) S.inv.push(id); sfx.pick(); }
  function take(id) { S.inv = S.inv.filter(x => x !== id); if (sel === id) sel = null; }
  function addClue(id) { if (S.clues.includes(id)) return; S.clues.push(id); persist(); setTimeout(() => toast('📒 笔记本更新了'), 350); }
  function addSlips(list) {
    const fresh = list.filter(i => !S.slips.includes(i));
    if (!fresh.length) return false;
    S.slips.push(...fresh); if (!S.clues.includes('slips')) S.clues.push('slips'); persist();
    return true;
  }
  function say(text, who) {
    $('dialog').innerHTML = `${who === 'gull' ? '<span class="who">馒头</span>' : ''}<span class="txt">${text}</span>`;
    $('dialog').classList.remove('pulse'); void $('dialog').offsetWidth; $('dialog').classList.add('pulse');
  }
  function render() {
    $('scene').innerHTML = Scenes.render(S.floor, S);
    $('roomName').textContent = FLOORS[S.floor];
    $('glNum').textContent = `${S.glass.length}/5`;
    $('btnSound').textContent = S.sound ? '🔊' : '🔇';
    const up = [0, f().hatch2, f().hatch3, f().hatch4, false][S.floor], nav = [];
    if (S.floor > 1) nav.push([S.floor - 1, `↓ 下到${['', '一', '二', '三'][S.floor - 1]}层`, 'left']);
    if (up) nav.push([S.floor + 1, `↑ 上到${['', '', '二层', '三层', '灯室'][S.floor + 1]}`, 'right']);
    $('nav').innerHTML = nav.map(([r, t, side]) => `<button class="navbtn ${side}" data-go="${r}">${t}</button>`).join('');
    $('nav').querySelectorAll('[data-go]').forEach(b => b.onclick = () => go(+b.dataset.go));
    renderInv();
  }
  function renderInv() {
    let html = '';
    for (let i = 0; i < 6; i++) {
      const id = S.inv[i];
      html += id ? `<button class="slot-i${sel === id ? ' sel' : ''}" data-item="${id}" title="${ITEMS[id].name}">${Scenes.icon(id, 38)}<small>${ITEMS[id].name}</small></button>` : '<div class="slot-i empty"></div>';
    }
    $('inv').innerHTML = html + (sel && ITEMS[sel].view ? '<button class="btn small" id="btnView">🔍 打开看看</button>' : '');
    $('inv').querySelectorAll('[data-item]').forEach(b => b.onclick = () => clickItem(b.dataset.item));
    if ($('btnView')) $('btnView').onclick = () => viewItem(sel);
    $('scene').classList.toggle('using', !!sel);
  }
  function clickItem(id) {
    sfx.click();
    if (sel === id) { sel = null; say('放下了。'); renderInv(); return; }
    sel = id;
    say(`选中了「${ITEMS[id].name}」：${ITEMS[id].desc}<br><small>${ITEMS[id].view ? '点右边的“打开看看”，或者' : ''}点场景里的东西，试试用上它。</small>`);
    renderInv();
  }
  function viewItem(id) {
    sel = null; renderInv();
    if (ITEMS[id].view === 'cipher') { S.lastP = 'cipher'; Puzzles.cipher(S); }
    else paper('信号簿', Puzzles2.bookHtml(S));
  }
  function paper(title, html, extra = '') {
    openModal(`<h2>${title}</h2><div class="paper">${html}</div>${extra}<div class="modal-actions"><button class="btn primary" data-close>知道了</button></div>`);
    onClose();
  }
  function glass(i, otherwise) {
    if (S.glass.includes(i)) { say(otherwise); return; }
    S.glass.push(i); persist(); sfx.pick();
    const g = LH.GLASS[i];
    say(`在${g.where}发现了一块海玻璃！`);
    openModal(`<h2>发现海玻璃 ${S.glass.length}/5</h2><div class="glass-card"><div class="gem" style="background:${['#7fcfe0', '#8fd6a8', '#f6b7c8', '#ffd98a', '#b9a6f0'][i]}"></div><p>${g.fact}</p></div>
      <p class="sub" style="text-align:center">藏在${g.where}</p><div class="modal-actions"><button class="btn primary" data-close>收好</button></div>`);
    onClose();
  }
  function go(n) {
    sfx.door(); S.floor = n; sel = null;
    const first = !f()['seen' + n];
    f()['seen' + n] = true; persist(); render();
    const firstSay = { 2: '二层是油库，一股灯油和旧木头的味道。墙上钉着一页姑婆的字。', 3: '三层是海图室。墙上挂着海图和港务板，窗边架着一台望远镜。', 4: '顶层就是灯室。巨大的玻璃灯罩立在正中间，四周全是窗，窗外只有翻涌的雾。' }[n];
    say(first && firstSay ? firstSay : `来到了${FLOORS[n]}。`);
  }
  const hatch = (flag, key, lockSay, openSay) => ({
    look: () => { if (f()[flag]) go(S.floor + 1); else say(lockSay); },
    use: { [key]: () => { f()[flag] = true; take(key); persist(); render(); sfx.door(); say(openSay); } }
  });

  // ---------- 场景交互 ----------
  const H = {
    1: {
      window: { look: () => say('窗外白茫茫一片，只能听见海浪拍打礁石的声音。天快黑了。') },
      coat: { look: () => { if (addSlips([0])) { sfx.pick(); paper('雨衣口袋里的纸条', `<p>${LH.SLIPS[0].text}</p>`, '<p class="sub" style="text-align:center">这好像是港口的便条，先记进笔记本。</p>'); } else say('姑婆的备用雨衣。口袋已经空了。'); } },
      note: { look: () => { paper('墙上的便条', NOTE); addClue('note'); } },
      poster: { look: () => { Puzzles.poster(); addClue('poster'); } },
      radio: { look: () => { S.lastP = 'box'; Puzzles.radio(S, () => { addClue('tape'); say('纸带上打出了四组长长短短的信号。'); }); } },
      box: {
        look: () => {
          if (f().boxOpen) { say('铁盒已经空了。'); return; }
          S.lastP = 'box';
          Puzzles.box(S, () => {
            f().boxOpen = true; give('letter'); give('wheel'); S.clues.push('log1', 'cipher'); persist(); render(); sfx.good();
            say('铁盒“啪”地弹开了！里面有一页日志、一封<b>密信</b>和一个<b>密码盘</b>。');
            paper('铁盒里的日志', LOG1);
          });
        }
      },
      shelf: {
        look: () => Puzzles.shelf(S, () => {
          f().key1 = true; take('letter'); take('wheel'); give('key1'); persist(); render(); sfx.good();
          say('这本书是空心的！书页中间挖了个洞，躺着一把<b>铜钥匙</b>。');
        })
      },
      stove: { look: () => glass(0, '炉子是凉的。姑婆已经离开好一阵子了。') },
      matches: { look: () => { f().gotMatches = true; give('matches'); persist(); render(); say('拿到了一盒<b>火柴</b>。'); } },
      hatch: hatch('hatch2', 'key1', '梯子通向天花板上的小门，门上挂着一把<b>铜锁</b>。', '铜锁“咔”地开了。小门后面黑洞洞的，飘下来一股灯油味。')
    },
    2: {
      oil: {
        look: () => {
          if (f().oil) { say('5 升灯油已经量好了。'); return; }
          S.lastP = 'jugs';
          Puzzles.jugs(S, () => { f().oil = true; give('oil'); persist(); render(); sfx.good(); say(`不多不少，正好 <b>5 升</b>！你一共倒了 ${S.jugMoves} 次（最少只要 8 次）。`); });
        }
      },
      log2: { look: () => { paper('油库备忘', LOG2); addClue('log2'); } },
      scale: {
        look: () => {
          if (f().bell) { say('空心铃铛已经找出来了，其余八个安安静静地挂在墙上。'); return; }
          S.lastP = 'scale';
          Puzzles.scale(S, () => { f().bell = true; give('key2'); persist(); render(); sfx.good(); say('你摇了摇它——里面“哗啦”一响。拧开铃铛，倒出来一把<b>铁钥匙</b>！'); });
        }
      },
      crate: { look: () => { if (addSlips([1])) { sfx.pick(); paper('木箱上的标签', `<p>${LH.SLIPS[1].text}</p>`, '<p class="sub" style="text-align:center">又是一条和渔船有关的线索，记进笔记本。</p>'); } else say('几只装灯罩的木箱。标签已经抄下来了。'); } },
      rope: { look: () => glass(1, '一盘粗粗的缆绳，闻起来有海盐的味道。') },
      porthole: { look: () => glass(2, '圆窗外也是一片大雾，什么都看不见。') },
      hatch: hatch('hatch3', 'key2', '通往海图室的小门锁着，锁是<b>铁</b>的。', '铁锁开了！上面传来纸张被风吹动的沙沙声。')
    },
    3: {
      board: {
        look: () => {
          if (addSlips([2, 3, 4, 5, 6])) toast('📌 板上有 5 张便条，都记下了');
          S.lastP = 'log';
          Puzzles2.board(S, () => { f().logSolved = true; persist(); render(); sfx.good(); say('四条船的灯和去向全都对上了！现在你知道每种颜色的灯去了哪儿。'); });
        }
      },
      chart: { look: () => { Puzzles2.chart(S); addClue('chart'); } },
      log3: { look: () => { paper('姑婆的日志', LOG3); addClue('log3'); } },
      jar: { look: () => glass(3, '一罐子贝壳，都是姑婆在海边一颗一颗捡的。') },
      scope: { look: () => { Puzzles2.scope(S); addClue('scope'); } },
      cabinet: {
        look: () => {
          if (f().mm) { say('信号柜已经打开了，里面空空的。'); return; }
          S.lastP = 'mm';
          Puzzles2.mastermind(S, () => {
            f().mm = true; give('book'); give('key3'); S.clues.push('book'); persist(); render(); sfx.good();
            say('四颗珠子全对！柜门弹开，里面是一本<b>信号簿</b>和一把<b>灯室钥匙</b>。');
            paper('信号簿', Puzzles2.bookHtml(S));
          });
        }
      },
      hatch: hatch('hatch4', 'key3', '最后一道小门，通往顶层的灯室。锁孔<b>蓝莹莹</b>的。', '门开了。头顶上是一整圈玻璃窗，和一盏沉睡的大灯。')
    },
    4: {
      lamp: {
        look: () => say(f().lampLit ? '灯芯稳稳地烧着，整间灯室亮得像白天。' : f().lampOil ? '灯里已经加好了油，还差一点火。' : '巨大的玻璃灯罩里，灯芯是干的。灯座上有个加油口。'),
        use: {
          oil: () => { f().lampOil = true; take('oil'); persist(); render(); sfx.pour(); say('5 升灯油咕咚咕咚地流进了灯座。'); },
          matches: () => {
            if (!f().lampOil) { say('灯里一滴油都没有，点不着。'); renderInv(); return; }
            f().lampLit = true; take('matches'); persist(); render(); sfx.good();
            say('“嚓——”灯芯亮了！可是光在左边的镜子阵里乱窜，根本射不出去。');
          }
        }
      },
      mirrors: {
        look: () => {
          if (!f().lampLit) { say('一整面墙的小镜子，还有几颗水晶。灯不亮，看不出光会往哪儿走。'); return; }
          if (f().mirrors) { say('光稳稳地穿过三颗水晶，射进了主透镜。'); return; }
          S.lastP = 'mirrors';
          Puzzles2.mirrors(S, () => { f().mirrors = true; persist(); render(); sfx.good(); say('三颗水晶同时亮了起来，一道粗粗的光柱从灯罩里射了出去！现在，用<b>控制台</b>决定它照向哪儿。'); });
        }
      },
      panel: {
        look: () => {
          if (!f().lampLit) { say('控制台上有一个罗盘和五个拨片。灯不亮，它们什么用也没有。'); return; }
          if (!f().mirrors) { say('灯是亮了，可光还困在镜子阵里，控制台指挥不动它。'); return; }
          S.lastP = 'final';
          Puzzles2.panel(S, finale);
        }
      },
      toolbox: { look: () => glass(4, '一箱修灯用的工具，扳手擦得锃亮。') }
    }
  };
  function interact(id) {
    if (id === 'gull') { gullHint(); return; }
    const h = (H[S.floor] || {})[id];
    if (!h) return;
    sfx.click();
    if (sel) {
      const it = sel; sel = null;
      if (h.use && h.use[it]) { h.use[it](); return; }
      renderInv();
      if (!ITEMS[it].view) { say(`「${ITEMS[it].name}」在这里好像用不上。`); return; }
    }
    h.look();
  }
  $('scene').addEventListener('click', e => { const g = e.target.closest('.hs'); if (g) interact(g.dataset.hs); });

  // ---------- 馒头的提示 ----------
  function goal() {
    const F = f(), open = [];
    if (!F.boxOpen) open.push('box');
    else if (!F.key1) open.push('cipher');
    else if (!F.hatch2) open.push('hatch2');
    else {
      if (!F.bell) open.push('scale');
      if (!F.oil) open.push('jugs');
      if (F.bell && !F.hatch3) open.push('hatch3');
      if (F.hatch3) {
        if (!F.mm) open.push('mm');
        if (!F.logSolved) open.push('log');
        if (F.mm && !F.hatch4) open.push('hatch4');
        if (F.hatch4 && !F.lampLit) { if (!F.gotMatches) open.push('matches'); else if (F.oil) open.push('lamp'); }
        if (F.lampLit && !F.mirrors) open.push('mirrors');
        if (F.mirrors && F.logSolved) open.push('final');
      }
    }
    if (open.includes(S.lastP)) return S.lastP;
    return ['box', 'cipher', 'hatch2', 'scale', 'hatch3', 'mm', 'hatch4', 'jugs', 'matches', 'lamp', 'mirrors', 'log', 'final'].find(g => open.includes(g)) || 'final';
  }
  function hintsFor(g) {
    const R = S.rnd, dir = LH.DIRS[LH.bearing(LH.COLOR_DEST[R.color], R.rot)];
    const missing = [0, 1].filter(i => !S.slips.includes(i)).map(i => LH.SLIPS[i].where).join('、');
    return {
      box: ['馒头飞到墙上的海报旁边，啄了啄被撕掉的那一角，又扭头看看桌上的收音机。',
        '收音机的纸带上有四组信号，每组是一个数字。海报上只剩 1、2、5、6、0 的写法——找找规律：1 是一短四长，2 是两短三长……那 3 和 4 呢？6 是一长四短，0 是五长，中间的 7、8、9 呢？',
        `规律：1～5 是先打几个短，再用长补满五个；6～9 是先打（数字减 5）个长，再用短补满。这一次纸带上的四个数字是 ${R.morse.join('、')}。`],
      cipher: ['馒头叼起密信，把它放到墙上那张便条旁边，来回看两张纸的落款。',
        '姑婆的便条总是签“LAN”。密信最后那三个字母，应该也是 LAN——转动密码盘，直到落款读出来正好是 LAN，整封信就通了。读出来的是拼音。',
        `把密码盘的里圈转到 ${R.shift} 格。信上写的是：“钥匙在书里，第二排，左起第四本蓝色的书。”`],
      hatch2: ['馒头飞到梯子顶上，用嘴敲了敲天花板上的小门。', '你已经拿到铜钥匙了。在下面的物品栏里点一下，选中它。', '选中铜钥匙，再点右边的梯子。'],
      jugs: ['馒头站在 4 升的小油壶上，把头探进 7 升的大壶里瞧了瞧。',
        '试着反复用小壶往大壶里倒：大壶被灌满的那一刻，小壶里还剩多少？把这点“剩下的”留住，它很有用。',
        '灌满小壶→倒进大壶；再灌满小壶→倒进大壶（大壶满了，小壶剩 1 升）；把大壶倒回油桶→把那 1 升倒进大壶；灌满小壶→倒进大壶。大壶里正好 5 升。'],
      scale: ['馒头把九个铃铛拨成了三小堆，每堆三个，然后得意地看着你。',
        '别靠运气。称一次有三种结果：左边轻、右边轻、一样重。想办法让这三种结果，每一种都只剩下三个嫌疑铃铛。',
        '第一次：左盘放 1、2、3，右盘放 4、5、6。哪边翘起来，空心的就在哪边；一样重，就在 7、8、9 里。第二次：从这三个里拿两个，一边放一个——翘起来的就是它；一样重，就是没上秤的那个。'],
      hatch3: ['馒头又飞去敲天花板上的小门了。', '铃铛里倒出来的铁钥匙，能打开通往海图室的门。', '选中铁钥匙，再点右边的梯子。'],
      mm: ['馒头盯着信号柜上的四个圆孔。每次你试完，它都凑过去数亮起了几盏小灯。',
        '●是颜色和位置都对，○是颜色对、位置不对。先花两三次弄清“到底是哪四种颜色”（比如先试红橙黄绿），再去排位置。排位置时每次只动一两颗，看小灯怎么变。',
        `这一次的顺序是：${R.mm.map(v => LH.PEGS[v].n).join('、')}。`],
      hatch4: ['馒头叼着什么东西飞到梯子上——是那把蓝莹莹的钥匙。', '信号柜里的灯室钥匙，能打开最后一道门。', '选中灯室钥匙，再点右边的梯子。'],
      matches: ['馒头往楼下飞去，落在一层炉子上方的小架子上。', '点灯需要火。一层炉子上方的架子上，有一盒火柴。', '回到一层，点炉子上方架子上的火柴盒。'],
      lamp: ['馒头绕着大灯飞了一圈，啄了啄灯座上的加油口。', '先把 5 升灯油倒进灯座，再用火柴点燃灯芯。', '选中灯油，点大灯；再选中火柴，点大灯。'],
      mirrors: ['馒头的眼睛跟着镜子阵里的光转来转去，最后停在右上角的主透镜上。',
        '光要穿过三颗水晶，再从右上角出去。试着倒过来想：光最后必须沿着最上面一排往右走——是哪面镜子把它送上去的？再往前呢？',
        '正确的光路：进来先往上拐，沿第二排往右穿过第一颗水晶；往下；往右；再往下；沿最下面一排往左穿过第二颗水晶；往上；往左；再一路往上到最上面一排；往右穿过第三颗水晶射出去。顺着这条路，把每面镜子翻对。'],
      log: [S.slips.length < 7 ? `馒头在港务板前数了数便条，摇了摇头——还差 ${7 - S.slips.length} 张。它朝楼下看了一眼。（${missing}）` : '馒头用嘴点了点两张便条：一张写着红灯，一张写着绿灯。',
        '先找能直接配对的：红灯↔月牙湾，绿灯↔双子岩。再看北星号：它没挂红灯，去的地方名字里又没有“礁”和“岩”——它只能去哪儿？那里的船挂的不是黄灯，也不会是红灯、绿灯……',
        '海鸥号：绿灯、双子岩。白鲸号：黄灯、鲸背礁。珊瑚号：红灯、月牙湾。北星号：白灯、灯芯岛。'],
      final: ['馒头站在望远镜上朝海面张望，又飞到海图前，用嘴点了点图上那个红色的小箭头。',
        '分三步：① 望远镜里的船灯是什么颜色→港务板告诉你这条船去了哪儿；② 在海图上找到那个地方——注意，这张图的“北”不在上面，方位要顺着红箭头来数；③ 信号簿上有灯塔的编号，用电码海报的规律，把它变成五个长短闪。',
        `光束对准「${dir}」，五个拨片依次是：${[...LH.morse(R.num)].map(c => c === '.' ? '短' : '长').join('、')}。`]
    }[g];
  }
  function gullHint() {
    sfx.gull();
    const g = goal(), lv = S.hintLv[g] || 0, list = hintsFor(g), seen = list.slice(0, lv);
    openModal(`<div class="gull-talk"><div class="gull-face">🐦</div><div><b>馒头</b><p>它歪着头看你，好像在说：要我帮忙吗？</p></div></div>
      ${seen.length ? `<ul class="hint-list">${seen.map((t, i) => `<li><b>提示 ${i + 1}</b>${t}</li>`).join('')}</ul>` : ''}
      <div class="modal-actions"><button class="btn" data-close>我自己再想想</button>${lv < 3 ? `<button class="btn primary" id="pHint">${['看看馒头在瞧什么', '给我讲讲思路', '直接告诉我答案'][lv]}</button>` : ''}</div>`);
    onClose();
    if ($('pHint')) $('pHint').onclick = () => { S.hintLv[g] = lv + 1; S.hints++; persist(); gullHint(); say(list[lv], 'gull'); };
  }

  // ---------- 笔记本 ----------
  function notebook() {
    sfx.click();
    const list = CLUE_ORDER.filter(k => S.clues.includes(k));
    openModal(`<h2>📒 笔记本</h2><p class="sub">这里只记你看到过的东西，推理要靠你自己。</p>
      ${list.length ? `<ul class="clue-list">${list.map(k => `<li>${CLUE_HTML[k]()}</li>`).join('')}</ul>` : '<p class="sub">还什么都没记。到处看看吧！</p>'}
      <h3 class="gl-title">海玻璃 ${S.glass.length}/5</h3>
      <ul class="clue-list">${S.glass.map(i => `<li>🔹 ${LH.GLASS[i].fact}</li>`).join('') || '<li class="muted">灯塔里藏着 5 块海玻璃，每一块都带着一个小知识。</li>'}</ul>
      <div class="modal-actions"><button class="btn primary" data-close>合上</button></div>`);
    onClose();
  }

  // ---------- 计时 ----------
  const fmt = t => `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`;
  setInterval(() => {
    if (!$('scr-game').classList.contains('active') || S.done || document.hidden) return;
    S.time++; $('timer').textContent = fmt(S.time);
    if (S.time % 5 === 0) persist();
  }, 1000);

  // ---------- 故事 ----------
  function letter({ from, pages, button, onDone, art }) {
    let i = 0;
    $('storyArt').innerHTML = art || '';
    const draw = () => {
      const pg = pages[i];
      $('storyFrom').textContent = (typeof pg === 'object' && pg.from) || from;
      $('storyText').innerHTML = typeof pg === 'string' ? pg : pg.text;
      $('storyExtra').innerHTML = (typeof pg === 'object' && pg.extra) || '';
      $('storyDots').innerHTML = pages.map((_, k) => `<i class="${k === i ? 'on' : ''}"></i>`).join('');
      $('storyNext').textContent = i < pages.length - 1 ? '下一页' : button;
      if (typeof pg === 'object' && pg.onShow) pg.onShow();
    };
    $('storyNext').onclick = () => {
      sfx.click();
      const pg = pages[i];
      if (typeof pg === 'object' && pg.check && !pg.check()) return;
      if (i < pages.length - 1) { i++; draw(); } else onDone();
    };
    show('scr-story'); draw();
  }
  function intro() {
    letter({
      from: '雾港',
      pages: [
        '暑假的第一天，你坐了三个小时的渡船，来雾港看望守灯塔的姑婆——镇上的人都叫她岚婆婆。',
        '可是灯塔的门虚掩着，屋里一个人也没有。炉子是凉的，桌上的收音机却自己“滴滴答答”响个不停。',
        '窗外的雾越来越浓。天快黑了——而灯塔的灯，<b>没有亮</b>。',
        {
          text: '一只胖乎乎的海鸥从窗口挤了进来，歪着头看你。它脚上套着一个小铜环，上面刻着两个字：<b>馒头</b>。<br>铜环背面还有一行小字：“来的人，请写下你的名字。”',
          extra: '<input class="name-input" id="nameInput" maxlength="6" placeholder="你的名字（最多 6 个字）">',
          onShow: () => setTimeout(() => { const el = $('nameInput'); if (!el) return; if (S.name && !el.value) el.value = S.name; el.focus(); }, 50),
          check: () => { const v = ($('nameInput').value || '').trim(); if (!v) { toast('先写下你的名字吧'); return false; } S.name = v; return true; }
        },
        { from: '怎么玩', text: '点场景里的东西调查；能拿的会放进物品栏，选中物品再点场景就能用上它。<br>看到的线索会自动记进笔记本——但这一次，<b>没有人替你把答案算出来</b>。<br>实在想不通，就点一点馒头。它不会说话，可它总知道该往哪儿看。' }
      ],
      button: '走进灯塔',
      onDone: () => { S.started = true; persist(); enterGame(); say(`${esc(S.name)}环顾四周：墙上钉着一张<b>便条</b>，桌上的<b>收音机</b>还在响。`); }
    });
  }
  function enterGame() { sel = null; show('scr-game'); render(); $('timer').textContent = fmt(S.time); }
  function finale() {
    const lamp = LH.LAMPS[S.rnd.color], dir = LH.DIRS[LH.bearing(LH.COLOR_DEST[S.rnd.color], S.rnd.rot)];
    $('modal').dataset.lock = '1';
    openModal('<h2>信号发出去了</h2><p class="wait">光束穿进浓雾，一下，一下……</p>');
    setTimeout(() => {
      delete $('modal').dataset.lock; $('modal').classList.remove('show'); sfx.good();
      letter({
        from: '雾港的夜', art: Scenes.exterior(true, lamp.c),
        pages: [
          '光束穿过浓雾，一下、一下，闪出灯塔的编号。很久很久，海面上什么动静也没有。',
          `忽然，${dir}方向的雾里，一点<b style="color:${lamp.c === '#f4f1e8' ? '#8a7a6a' : lamp.c}">${lamp.n}色</b>的光亮了起来——短短地闪了三下。是回应！`,
          '半个多小时后，一条渔船顺着光靠了岸。一个穿着旧雨衣的身影跳下船，大步朝灯塔跑来。',
          { from: '岚婆婆', text: `“我就知道，会有人把灯点亮。”岚婆婆把你紧紧抱住，“只是没想到是你，${esc(S.name)}。七升和四升的油壶、九个铃铛、我那张歪着画的海图……你全都解开了？”` },
          { from: '岚婆婆', text: '“从今天起，你就是雾港灯塔的见习守塔人了。”她把一枚小小的铜哨挂在你脖子上。<br>馒头在旁边得意地叫了一声，好像这全是它的功劳。' }
        ],
        button: '领取证书', onDone: ending
      });
    }, 2600);
  }
  function ending() {
    if (!S.done) {
      S.done = true; S.clears++;
      if (!S.best || S.hints < S.best.hints || (S.hints === S.best.hints && S.time < S.best.time)) S.best = { time: S.time, hints: S.hints };
      persist();
    }
    const stars = S.hints === 0 ? 3 : S.hints <= 6 ? 2 : 1;
    $('certName').textContent = S.name;
    $('certTitle').textContent = ['', '见习守塔人', '雾港守塔人', '天才守塔人'][stars];
    $('certStars').textContent = '★'.repeat(stars) + '☆'.repeat(3 - stars);
    $('certStats').innerHTML = `<span>⏱ 用时 ${fmt(S.time)}</span><span>🐦 问馒头 ${S.hints} 次</span><span>🔹 海玻璃 ${S.glass.length}/5</span>`;
    $('certTip').textContent = stars < 3 ? '再来一局的话，密码、船灯和海图的方向都会变——试试一次都不问馒头？' : S.glass.length < 5 ? `还有 ${5 - S.glass.length} 块海玻璃没找到。再来一局，题目会全部换新。` : '一次提示都没用！再来一局，题目会全部换新。';
    show('scr-end'); sfx.good();
  }

  // ---------- 标题页 ----------
  function goTitle() {
    $('titleScene').innerHTML = Scenes.exterior(S.clears > 0, null);
    $('btnStart').textContent = !S.started ? '走进灯塔' : S.done ? '再看一次证书' : '继续探索';
    $('btnRestart').style.display = S.started ? '' : 'none';
    $('btnRestart').textContent = S.done ? '再来一局（题目会变）' : '从头再来';
    $('titleInfo').textContent = S.best ? `已点亮 ${S.clears} 次 · 最好成绩：问馒头 ${S.best.hints} 次，用时 ${fmt(S.best.time)}` : S.started ? `${S.name}，你正在${FLOORS[S.floor]}` : '八道谜题，一座熄灭的灯塔，和一个被雾困住的人';
    $('btnSoundT').textContent = S.sound ? '🔊' : '🔇';
    show('scr-title');
  }
  function restart() {
    const keep = { sound: S.sound, clears: S.clears, best: S.best, name: S.name };
    S = Object.assign(fresh(), keep); S.rnd = roll(); persist();
  }
  $('btnStart').onclick = () => { sfx.click(); if (!S.started) intro(); else if (S.done) ending(); else enterGame(); };
  $('btnRestart').onclick = () => {
    openModal('<h2>重新开始？</h2><p>所有谜题、物品和海玻璃都会重置，密码和方向也会换成新的。通关记录会保留。</p><div class="modal-actions"><button class="btn" data-close>再想想</button><button class="btn primary" id="pYes">重新开始</button></div>');
    onClose();
    $('pYes').onclick = () => { $('modal').classList.remove('show'); restart(); intro(); };
  };
  $('btnSoundT').onclick = () => { S.sound = !S.sound; persist(); goTitle(); };
  $('btnSound').onclick = () => { S.sound = !S.sound; persist(); render(); };
  $('btnHome').onclick = () => { sfx.click(); persist(); goTitle(); };
  $('btnNote').onclick = notebook;
  $('btnReveal').onclick = () => { sfx.click(); const sc = $('scene'); sc.classList.add('reveal'); setTimeout(() => sc.classList.remove('reveal'), 2200); };
  $('btnGull').onclick = gullHint;
  $('btnAgain').onclick = () => { sfx.click(); restart(); intro(); };
  $('btnEndHome').onclick = () => { sfx.click(); goTitle(); };
  window.addEventListener('beforeunload', persist);

  goTitle();
})();
