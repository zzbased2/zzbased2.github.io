// 月光图书馆 · 主逻辑
(() => {
  const $ = id => document.getElementById(id);
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const SAVE_KEY = 'moonlight-library-v1';
  const fresh = () => ({
    name: '', started: false, room: 'reading', inv: [], f: {}, books: ['green', 'red', 'purple', 'yellow', 'blue', 'orange'],
    drawer: [0, 0, 0], chest: [3, 2, 1, 0], moons: [0, 0, 0, 0], starsLit: [], clues: [], bm: [], hints: 0, hintLv: {},
    time: 0, done: false, wish: '', sound: true, clears: 0, best: null
  });
  let S = fresh();
  try { const s = JSON.parse(localStorage.getItem(SAVE_KEY)); if (s) S = Object.assign(fresh(), s); } catch (e) { /* 新存档 */ }
  const persist = () => { try { localStorage.setItem(SAVE_KEY, JSON.stringify(S)); } catch (e) { /* 忽略 */ } };

  // ---------- 声音 ----------
  let ac = null;
  function tone(f, d = 0.15, type = 'sine', vol = 0.1, delay = 0) {
    if (!S.sound) return;
    try {
      ac = ac || new (window.AudioContext || window.webkitAudioContext)();
      const t = ac.currentTime + delay, o = ac.createOscillator(), g = ac.createGain();
      o.type = type; o.frequency.value = f;
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
      o.connect(g).connect(ac.destination); o.start(t); o.stop(t + d + 0.05);
    } catch (e) { /* 不支持音频 */ }
  }
  const NOTES = [523.25, 587.33, 659.25, 698.46, 783.99, 880];
  const sfx = {
    click: () => tone(700, 0.05, 'sine', 0.05),
    tick: () => tone(1200, 0.04, 'square', 0.03),
    swap: () => { tone(500, 0.08, 'triangle', 0.08); tone(750, 0.08, 'triangle', 0.06, 0.06); },
    pick: () => [784, 988, 1175].forEach((f, i) => tone(f, 0.18, 'triangle', 0.09, i * 0.07)),
    good: () => [523, 659, 784, 1046, 1318].forEach((f, i) => tone(f, 0.35, 'triangle', 0.1, i * 0.09)),
    wrong: () => { tone(220, 0.15, 'square', 0.05); tone(180, 0.2, 'square', 0.05, 0.1); },
    door: () => { tone(160, 0.3, 'sawtooth', 0.04); tone(320, 0.4, 'triangle', 0.07, 0.15); },
    note: (n, box) => { tone(NOTES[n], box ? 0.6 : 0.45, 'sine', 0.14); tone(NOTES[n] * 2, 0.25, 'triangle', box ? 0.05 : 0.03); },
    star: on => tone(on ? 1568 : 784, 0.18, 'sine', 0.07),
    meow: () => { tone(700, 0.12, 'triangle', 0.06); tone(900, 0.18, 'triangle', 0.05, 0.08); tone(650, 0.2, 'triangle', 0.04, 0.2); }
  };

  // ---------- 通用 UI ----------
  function show(id) { document.querySelectorAll('.screen').forEach(s => s.classList.toggle('active', s.id === id)); window.scrollTo(0, 0); }
  function toast(msg) { const t = $('toast'); t.textContent = msg; t.classList.add('show'); clearTimeout(toast.tm); toast.tm = setTimeout(() => t.classList.remove('show'), 2000); }
  function openModal(html) { $('modalCard').innerHTML = html; $('modal').classList.add('show'); }
  function closeModal() { $('modal').classList.remove('show'); }
  $('modal').addEventListener('click', e => { if (e.target.id === 'modal' && !$('modal').dataset.lock) closeModal(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && !$('modal').dataset.lock) closeModal(); });
  window.UI = { openModal, closeModal, toast, persist, sfx };

  // ---------- 文本 ----------
  const ROOMS = { reading: '阅览室', picture: '绘本角', attic: '阁楼天文室' };
  const ITEMS = {
    magnifier: { name: '放大镜', desc: '能看清很小很小的字。' },
    cardA: { name: '上半张借书卡', desc: '一张撕开的借书卡，只有上半截。', view: true },
    cardB: { name: '下半张借书卡', desc: '湿了一点点的下半截借书卡。', view: true },
    card: { name: '借书卡', desc: '拼好的借书卡，上面有四本书的借书日期。', view: true },
    key: { name: '铜钥匙', desc: '一把亮晶晶的铜钥匙。' },
    net: { name: '小渔网', desc: '捞金鱼用的小网兜。' },
    crank: { name: '摇柄', desc: '一个小小的 Z 字形摇柄，好像能插进什么东西里。' },
    lens: { name: '镜片', desc: '一片圆圆的玻璃镜片，透过它看东西会变大。' }
  };
  const CARD_ROWS = { cardA: [['《兔子跳跳跳》', '3 月 16 日'], ['《小熊不想睡觉》', '3 月 2 日']], cardB: [['《小鸟回家》', '3 月 23 日'], ['《猫咪的帽子》', '3 月 9 日']] };
  const CLUES = {
    note: '书桌便条：抽屉密码是馆长离开图书馆的时间（几点几分）。那晚老钟停了，可这只老钟每天都快一个小时。',
    clock: '阅览室的老钟停在 7 点 15 分。',
    rainbow: '垃圾桶里的画：“雨过天晴的颜色，就是书的顺序。”',
    card: '借书卡：《兔子跳跳跳》3月16日、《小熊不想睡觉》3月2日、《小鸟回家》3月23日、《猫咪的帽子》3月9日。',
    chestlid: '玩具箱的锁：“按借书日期从早到晚，让四位老朋友排好队。”',
    trap: '天花板小门：“奏响星星的歌，门就会为你打开。”',
    melody: '音乐盒唱的歌，小灯依次亮起的颜色：',
    dipper: '地球仪上的小字：“北斗七星像一把大勺子，四颗星做勺口，三颗星做勺柄。去阁楼把它点亮。”',
    trunklid: '旧箱子的锁：“跟着对面屋顶的月亮，从左到右。”',
    moons: '望远镜里，对面屋顶四根烟囱上的月亮（从左到右）：'
  };
  const BOOKMARKS = [
    { where: '台灯底座下面', fact: '图书馆书脊上贴的那串号码叫“索书号”，就像每本书的门牌号，按着它就能在书架上找到书。' },
    { where: '盆栽的叶子底下', fact: '世界上最古老的图书馆之一在两千多年前的亚历山大城，据说那时的书是写在纸莎草卷轴上的。' },
    { where: '小鸟画框的背后', fact: '很多绘本作家会先画好几百张草图，最后只挑出三十多页做成一本书。' },
    { where: '软垫子的拉链里', fact: '“鱼只有 7 秒记忆”是个谣言！科学家发现，很多鱼能把学会的事情记住好几个月。' },
    { where: '天窗的窗框上', fact: '顺着北斗七星勺口最外侧的两颗星，往外延长大约五倍的距离，就能找到北极星。古人靠它在夜里认方向。' },
    { where: '旧帽子里', fact: '月亮自己不会发光。我们看到的月光，其实是月亮反射的太阳光。' }
  ];
  const HINTS = {
    drawer: ['书桌上那张便条读过了吗？墙上的老钟好像也很重要。', '便条说密码是馆长离开的时间，可老钟每天快一个小时。钟停在 7:15……', '老钟快一小时，所以真正的时间是 6:15。抽屉密码：6-1-5。'],
    books: ['书架中间那排书的颜色乱糟糟的，会不会要排成某种顺序？', '垃圾桶里有个纸团，打开看看上面画了什么。', '按彩虹的颜色排：红、橙、黄、绿、蓝、紫。点一本书再点另一本，它们会交换位置。'],
    door: ['你拿到了铜钥匙，右边那扇门的钥匙孔也是铜色的哦。', '先在下面的物品栏里点一下钥匙选中它，再点场景里的东西。', '选中铜钥匙，再点阅览室右边的门。'],
    rug: ['去绘本角看看吧，地上那块圆地毯有个角翘起来了。', '翘起来的地毯角下面好像藏着东西。', '点一下绘本角的圆地毯，就能拿到小渔网。'],
    fish: ['绘本角的鱼缸底下压着一张纸片。', '手伸不进鱼缸，不过你有一样能“捞”东西的工具。', '选中小渔网，再点鱼缸。'],
    combine: ['你手里有两张半截的借书卡。', '在物品栏里，可以把两样东西拼在一起。', '点上半张借书卡选中它，再点下半张借书卡。'],
    chest: ['玩具箱的锁上写着：按借书日期从早到晚排队。墙上四幅画就是这四位老朋友。', '借书卡上有四本书和它们的借书日期，从最早的那天排起。', '3月2日小熊、3月9日猫咪、3月16日兔子、3月23日小鸟。顺序是：熊、猫、兔、鸟。'],
    musicbox: ['玩具箱里的摇柄，好像能插进什么东西里。', '架子上的旋转木马音乐盒，侧面有个小孔。', '选中摇柄，再点音乐盒。'],
    xylo: ['天花板小门要你“奏响星星的歌”。音乐盒刚才唱的就是这首歌！', '音乐盒唱歌时会亮起彩色小灯，木琴的颜色和小灯是一一对应的。', '这首歌是《小星星》“一闪一闪亮晶晶”：红 红 蓝 蓝 紫 紫 蓝。'],
    attic: ['天花板的小门打开了！爬上去看看吧。', '点绘本角右边的梯子，或者点上方的“阁楼”按钮。', '点梯子，爬上阁楼。'],
    globe: ['阁楼的星星板要点亮“最爱的七颗星”。是哪个星座呢？阅览室的地球仪上好像写着什么。', '地球仪上的字太小了，要用放大镜才能看清。', '回到阅览室，选中放大镜，再点地球仪。'],
    stars: ['地球仪上说：北斗七星像一把大勺子。线索本里有它的样子。', '四颗星围成勺口（一个四边形），三颗星连成弯弯的勺柄。多余的星星不要点亮。', '从左上角开始，往右下斜着的三颗星是勺柄；接着往下、再往右的四颗星围成勺口。线索本里的图和星星板上的位置是一样的。'],
    lens: ['望远镜少了一片镜片……星星板下面掉出来的东西你拿到了吧？', '你有一片镜片。', '选中镜片，再点望远镜。'],
    trunk: ['旧箱子上写着：跟着对面屋顶的月亮。', '用望远镜看看对面的屋顶，烟囱上画着月亮。', '从左到右：满月、新月、下弦月（左半边亮）、上弦月（右半边亮）。'],
    end: ['箱子已经打开了，快去看看星星书吧！', '点阁楼里的旧箱子。', '点旧箱子。']
  };

  // ---------- 状态与渲染 ----------
  let sel = null;
  const f = () => S.f;
  const has = id => S.inv.includes(id);
  function give(id) { if (!has(id)) S.inv.push(id); sfx.pick(); flashInv(id); }
  function take(id) { S.inv = S.inv.filter(x => x !== id); if (sel === id) sel = null; }
  function flashInv(id) { setTimeout(() => { const el = document.querySelector(`[data-item="${id}"]`); if (el) el.classList.add('new'); }, 30); }
  function addClue(id) { if (S.clues.includes(id)) return; S.clues.push(id); persist(); setTimeout(() => toast('📒 线索本更新了'), 300); }
  function say(text, who = 'narr') {
    const name = who === 'cat' ? '墨墨' : who === 'me' ? S.name : '';
    $('dialog').innerHTML = `${who === 'cat' ? '<span class="who cat">🐈‍⬛ 墨墨</span>' : name ? `<span class="who">${esc(name)}</span>` : ''}<span class="txt">${text}</span>`;
    $('dialog').classList.remove('pulse'); void $('dialog').offsetWidth; $('dialog').classList.add('pulse');
  }

  function render() {
    $('scene').innerHTML = Scenes.render(S.room, S);
    $('roomName').textContent = ROOMS[S.room];
    $('bmNum').textContent = `${S.bm.length}/6`;
    $('btnSound').textContent = S.sound ? '🔊' : '🔇';
    const nav = [];
    if (S.room === 'reading' && f().doorOpen) nav.push(['picture', '绘本角 →', 'right']);
    if (S.room === 'picture') { nav.push(['reading', '← 阅览室', 'left']); if (f().trapOpen) nav.push(['attic', '↑ 阁楼', 'right']); }
    if (S.room === 'attic') nav.push(['picture', '↓ 绘本角', 'left']);
    $('nav').innerHTML = nav.map(([r, t, side]) => `<button class="navbtn ${side}" data-go="${r}">${t}</button>`).join('');
    $('nav').querySelectorAll('[data-go]').forEach(b => b.onclick = () => go(b.dataset.go));
    renderInv();
  }
  function renderInv() {
    const slots = [];
    for (let i = 0; i < 6; i++) {
      const id = S.inv[i];
      slots.push(id ? `<button class="slot-i${sel === id ? ' sel' : ''}" data-item="${id}" title="${ITEMS[id].name}">${Scenes.icon(id, 38)}<small>${ITEMS[id].name}</small></button>` : '<div class="slot-i empty"></div>');
    }
    $('inv').innerHTML = slots.join('') + (sel && ITEMS[sel].view ? `<button class="btn small" id="btnView">🔍 查看</button>` : '');
    $('inv').querySelectorAll('[data-item]').forEach(b => b.onclick = () => clickItem(b.dataset.item));
    if ($('btnView')) $('btnView').onclick = () => showCard(sel);
    $('scene').classList.toggle('using', !!sel);
  }
  function clickItem(id) {
    sfx.click();
    if (sel && sel !== id) { combine(sel, id); return; }
    if (sel === id) { sel = null; say('放下了。'); renderInv(); return; }
    sel = id;
    say(`选中了「${ITEMS[id].name}」：${ITEMS[id].desc}<br><small>现在点场景里的东西，试试用上它。</small>`);
    renderInv();
  }
  function combine(a, b) {
    const pair = [a, b].sort().join();
    if (pair === 'cardA,cardB') {
      take('cardA'); take('cardB'); sel = null; S.f.cardCombined = true; give('card'); addClue('card'); persist(); render();
      say('两张半截的借书卡严丝合缝地拼在了一起！');
      showCard('card');
    } else { sel = null; say(`「${ITEMS[a].name}」和「${ITEMS[b].name}」拼不到一起。`); renderInv(); }
  }
  function showCard(id) {
    const rows = id === 'card' ? [...CARD_ROWS.cardA, ...CARD_ROWS.cardB] : CARD_ROWS[id];
    openModal(`<h2>${ITEMS[id].name}</h2>
      <div class="libcard ${id}"><div class="lc-head">月光社区图书馆 · 借书卡</div>
      <table><tr><th>书名</th><th>借书日期</th></tr>${id === 'cardB' ? '<tr><td colspan="2" class="torn">（上面撕掉了）</td></tr>' : ''}${rows.map(r => `<tr><td>${r[0]}</td><td>${r[1]}</td></tr>`).join('')}${id === 'cardA' ? '<tr><td colspan="2" class="torn">（下面撕掉了）</td></tr>' : ''}</table>
      ${id === 'card' ? '<div class="lc-stamp">已归还</div>' : ''}</div>
      <div class="modal-actions"><button class="btn primary" data-close>收好</button></div>`);
    $('modalCard').querySelector('[data-close]').onclick = closeModal;
  }
  function paper(title, html, cls = '') {
    openModal(`<h2>${title}</h2><div class="paper ${cls}">${html}</div><div class="modal-actions"><button class="btn primary" data-close>知道了</button></div>`);
    $('modalCard').querySelector('[data-close]').onclick = closeModal;
  }
  function bookmark(i, otherwise) {
    if (S.bm.includes(i)) { say(otherwise || '这里已经找过了。'); return; }
    S.bm.push(i); persist(); sfx.pick(); render();
    const b = BOOKMARKS[i];
    say(`在${b.where}发现了一枚书签！`);
    openModal(`<h2>发现书签 ${S.bm.length}/6</h2><div class="bookmark-card"><div class="bm-ribbon"></div><p>${b.fact}</p></div>
      <p class="sub" style="text-align:center">书签藏在${b.where}</p><div class="modal-actions"><button class="btn primary" data-close>收下书签</button></div>`);
    $('modalCard').querySelector('[data-close]').onclick = closeModal;
  }
  function go(room) {
    sfx.door(); S.room = room; sel = null;
    const first = !f()['seen_' + room];
    f()['seen_' + room] = true;
    if (room === 'attic') f().atticVisited = true;
    persist(); render();
    if (first && room === 'picture') say('绘本角里挂着一串彩色小灯，暖暖的。墨墨跳到了圆地毯上：“这里是小朋友们最爱来的地方！”', 'cat');
    else if (first && room === 'attic') say('“喵！这里就是老馆长的天文室。他以前常常在这里看星星。”', 'cat');
    else say(`来到了${ROOMS[room]}。`);
  }

  // ---------- 场景交互 ----------
  const H = {
    reading: {
      window: { look: () => say('窗外的月亮又大又圆，月光照进来，把书架照得亮亮的。') },
      clock: { look: () => { say('墙上的老钟停在了 <b>7 点 15 分</b>，钟摆一动不动。'); addClue('clock'); } },
      note: {
        look: () => {
          paper('馆长的便条', `<p>致来到这里的孩子：</p><p>我把「星星书」藏在了图书馆的最高处。想找到它，就跟着线索走吧。</p><p>第一步：书桌抽屉的密码，是<b>我离开图书馆的时间</b>（几点几分）。</p><p>那天晚上我锁门离开时，墙上的老钟正好停了。可惜啊，这只老钟<b>每天都快一个小时</b>。</p><p class="sign">—— 老馆长</p>`);
          addClue('note');
        }
      },
      drawer: {
        look: () => {
          if (f().drawerOpen) { say('抽屉已经空了。'); return; }
          Puzzles.drawer(S, () => { f().drawerOpen = true; give('magnifier'); give('cardA'); persist(); render(); sfx.good(); say('咔哒！抽屉开了。里面有一个<b>放大镜</b>和<b>上半张借书卡</b>。'); });
        }
      },
      shelf: {
        look: () => {
          if (f().booksSolved) { say('彩虹色的书排得整整齐齐。'); return; }
          Puzzles.books(S, () => { f().booksSolved = true; give('key'); persist(); render(); sfx.good(); say('书排好的一瞬间，书架底下“咔”地弹开一个小暗格，里面躺着一把<b>铜钥匙</b>！'); });
        }
      },
      trash: {
        look: () => {
          paper('垃圾桶里的纸团', `<svg viewBox="0 0 240 110" width="240">${['#e8455c', '#ff9a3c', '#ffcf33', '#5cbf6a', '#4f8fe0', '#a17ee0'].map((c, i) => `<path d="M${30 + i * 8},100 A${90 - i * 8},${80 - i * 8} 0 0 1 ${210 - i * 8},100" fill="none" stroke="${c}" stroke-width="7"/>`).join('')}<circle cx="40" cy="98" r="12" fill="#fff"/><circle cx="200" cy="98" r="12" fill="#fff"/></svg>
            <p>“雨过天晴的颜色，就是书的顺序。”</p><p class="sign">—— 一个爱画画的小读者</p>`, 'center');
          addClue('rainbow');
        }
      },
      globe: {
        look: () => say(f().globeSeen ? '地球仪上的小字：“北斗七星像一把大勺子……”' : '一个旧地球仪。赤道上有一行特别特别小的字，眼睛根本看不清……'),
        use: {
          magnifier: () => {
            f().globeSeen = true; take('magnifier'); persist(); render();
            paper('放大镜下的小字', `<p>“北斗七星像一把大勺子：<b>四颗星做勺口，三颗星做勺柄</b>。去阁楼把它点亮吧。”</p>${Scenes.dipperDrawing(240)}`, 'center');
            addClue('dipper');
          }
        }
      },
      lamp: { look: () => bookmark(0, '台灯暖暖地亮着。') },
      plant: { look: () => bookmark(1, '一盆绿萝，长得很精神。') },
      door: {
        look: () => { if (f().doorOpen) go('picture'); else say('通往绘本角的门锁着。钥匙孔是<b>铜色</b>的。'); },
        use: { key: () => { f().doorOpen = true; take('key'); persist(); render(); sfx.door(); say('铜钥匙一转，“吱呀”一声，门开了！门后透出暖暖的灯光。'); } }
      }
    },
    picture: {
      paintings: { look: () => { if (!S.bm.includes(2)) bookmark(2); else say('墙上挂着四幅画：<b>小熊、猫咪、兔子和小鸟</b>，都是绘本里的角色。'); } },
      xylo: {
        look: () => Puzzles.xylo(S, f().wound, () => {
          f().xyloSolved = true; f().trapOpen = true; persist(); render(); sfx.good();
          say('最后一个音落下，天花板上“咔嗒”一声，小门打开了，一架木梯缓缓放了下来！');
        })
      },
      tank: {
        look: () => say(f().fishDone ? '两条小金鱼在水草间游来游去。' : '鱼缸底部压着一张纸片，手伸不进去……要是有个网兜就好了。'),
        use: { net: () => { f().fishDone = true; take('net'); give('cardB'); persist(); render(); say('用小渔网轻轻一捞，捞上来的是<b>下半张借书卡</b>！'); } }
      },
      musicbox: {
        look: () => { if (f().wound) playBox(); else say('一个旋转木马音乐盒。侧面有个小孔，好像少了一个摇柄。'); },
        use: { crank: () => { f().wound = true; take('crank'); persist(); render(); playBox(); } }
      },
      chest: {
        look: () => {
          if (f().chestOpen) { say('玩具箱里只剩一些积木了。'); return; }
          addClue('chestlid');
          Puzzles.chest(S, () => { f().chestOpen = true; ['card', 'cardA', 'cardB'].forEach(take); give('crank'); persist(); render(); sfx.good(); say('玩具箱“啪”地打开了！积木堆里有一个小小的<b>摇柄</b>。'); });
        }
      },
      rug: {
        look: () => {
          if (f().rugFlipped) { say('软软的圆地毯，墨墨最喜欢在上面打滚。'); return; }
          f().rugFlipped = true; give('net'); persist(); render(); say('掀开翘起的地毯角，下面藏着一个<b>小渔网</b>！');
        }
      },
      cushion: { look: () => bookmark(3, '软软的薄荷色垫子。') },
      trapdoor: {
        look: () => {
          if (f().trapOpen) { go('attic'); return; }
          say('天花板上有一扇小门，门边刻着一行字：<b>“奏响星星的歌，门就会为你打开。”</b>'); addClue('trap');
        }
      }
    },
    attic: {
      stars: {
        look: () => {
          if (f().starsSolved) { say('北斗七星在板子上闪闪发光。'); return; }
          Puzzles.stars(S, () => { f().starsSolved = true; give('lens'); persist(); render(); sfx.good(); say('七颗星连成了一把勺子！星星板下面滑出一个小抽屉，里面有一片圆圆的<b>镜片</b>。'); });
        }
      },
      telescope: {
        look: () => { if (f().lensPlaced) showTelescope(); else say('一架老望远镜，对着那扇圆窗。可是前面少了一片镜片。'); },
        use: { lens: () => { f().lensPlaced = true; take('lens'); persist(); render(); sfx.pick(); showTelescope(); } }
      },
      roundwin: { look: () => say('圆窗外是对面的屋顶，上面有四根小烟囱。太远了，看不清烟囱上画着什么。') },
      trunk: {
        look: () => {
          if (f().trunkOpen) { finale(); return; }
          addClue('trunklid');
          Puzzles.moons(S, () => { f().trunkOpen = true; persist(); render(); sfx.good(); setTimeout(finale, 500); });
        }
      },
      skylight: { look: () => bookmark(4, '天窗外的星星一闪一闪。') },
      hat: { look: () => bookmark(5, '老馆长的旧帽子，有一点点樟脑丸的味道。') }
    }
  };

  function interact(id) {
    if (id === 'cat') { catHint(); return; }
    const h = (H[S.room] || {})[id];
    if (!h) return;
    sfx.click();
    if (sel) {
      const it = sel; sel = null;
      if (h.use && h.use[it]) h.use[it]();
      else { say(`「${ITEMS[it].name}」在这里好像用不上。`); renderInv(); }
      return;
    }
    h.look();
  }
  $('scene').addEventListener('click', e => { const g = e.target.closest('.hs'); if (g) interact(g.dataset.hs); });

  function playBox() {
    openModal(`<h2>旋转木马音乐盒</h2><p class="sub">音乐盒叮叮咚咚地唱起来，小灯一盏接一盏亮了……</p>
      <div class="box-lights big" id="boxLights">${Puzzles.MELODY.map(() => '<i></i>').join('')}</div>
      <div class="modal-actions"><button class="btn small" id="pAgain">再听一遍</button><button class="btn primary" data-close>好听！</button></div>`);
    $('modalCard').querySelector('[data-close]').onclick = closeModal;
    $('pAgain').onclick = () => Puzzles.playMelody($('boxLights'));
    Puzzles.playMelody($('boxLights'), () => { addClue('melody'); say('这首歌好耳熟……是《小星星》！'); });
  }
  function showTelescope() {
    openModal(`<h2>望远镜里</h2><p class="sub">对面的屋顶看得清清楚楚！四根烟囱上，各画着一个月亮。</p>${Scenes.telescopeView()}<div class="modal-actions"><button class="btn primary" data-close>记住了</button></div>`);
    $('modalCard').querySelector('[data-close]').onclick = closeModal;
    addClue('moons');
  }

  // ---------- 墨墨的提示 ----------
  function goal() {
    const F = f();
    if (!F.drawerOpen) return 'drawer';
    if (!F.booksSolved) return 'books';
    if (!F.doorOpen) return 'door';
    if (!F.chestOpen) {
      if (!F.rugFlipped) return 'rug';
      if (!F.fishDone) return 'fish';
      if (!F.cardCombined) return 'combine';
      return 'chest';
    }
    if (!F.wound) return 'musicbox';
    if (!F.xyloSolved) return 'xylo';
    if (!F.atticVisited) return 'attic';
    if (!F.starsSolved) return F.globeSeen ? 'stars' : 'globe';
    if (!F.lensPlaced) return 'lens';
    if (!F.trunkOpen) return 'trunk';
    return 'end';
  }
  function catHint() {
    sfx.meow();
    const g = goal(), lv = S.hintLv[g] || 0;
    const seen = HINTS[g].slice(0, lv);
    openModal(`<div class="cat-talk"><div class="cat-face">🐈‍⬛</div><div><b>墨墨</b><p>“喵～卡住了吗？我可以给你一点小提示。”</p></div></div>
      ${seen.length ? `<ul class="hint-list">${seen.map((t, i) => `<li><b>提示 ${i + 1}</b> ${t}</li>`).join('')}</ul>` : ''}
      <div class="modal-actions"><button class="btn" data-close>我再想想</button>${lv < 3 ? `<button class="btn primary" id="pHint">${lv === 0 ? '给我一点提示' : lv === 1 ? '再多说一点' : '直接告诉我吧'}</button>` : ''}</div>`);
    $('modalCard').querySelector('[data-close]').onclick = closeModal;
    if ($('pHint')) $('pHint').onclick = () => { S.hintLv[g] = lv + 1; S.hints++; persist(); catHint(); say(HINTS[g][lv], 'cat'); };
  }

  // ---------- 线索本 ----------
  function notebook() {
    sfx.click();
    const extra = id => {
      if (id === 'melody') return `<div class="box-lights">${Puzzles.MELODY.map(n => `<i class="on" style="background:${Scenes.BAR_HEX[n]}"></i>`).join('')}</div>`;
      if (id === 'dipper') return Scenes.dipperDrawing(200);
      if (id === 'moons') return `<div class="moon-row">${Scenes.MOON_ANS.map(p => `<svg viewBox="-24 -24 48 48" width="44" height="44">${Scenes.moon(p, 20)}</svg>`).join('')}</div>`;
      return '';
    };
    const order = Object.keys(CLUES).filter(k => S.clues.includes(k));
    openModal(`<h2>📒 线索本</h2>${order.length ? `<ul class="clue-list">${order.map(k => `<li>${CLUES[k]}${extra(k)}</li>`).join('')}</ul>` : '<p class="sub">还没有记下任何线索。到处点点看吧！</p>'}
      <h3 class="bm-title">收集到的书签 ${S.bm.length}/6</h3>
      <ul class="clue-list">${S.bm.map(i => `<li>🔖 ${BOOKMARKS[i].fact}</li>`).join('') || '<li class="muted">图书馆里藏着 6 枚书签，仔细找找每个角落。</li>'}</ul>
      <div class="modal-actions"><button class="btn primary" data-close>合上</button></div>`);
    $('modalCard').querySelector('[data-close]').onclick = closeModal;
  }

  // ---------- 计时 ----------
  const fmt = t => `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`;
  setInterval(() => {
    if (!$('scr-game').classList.contains('active') || S.done || document.hidden) return;
    S.time++; $('timer').textContent = fmt(S.time);
    if (S.time % 5 === 0) persist();
  }, 1000);

  // ---------- 故事 / 开头 / 结局 ----------
  function letter({ from, pages, button, onDone }) {
    let i = 0;
    const draw = () => {
      const pg = pages[i];
      $('storyFrom').textContent = (typeof pg === 'object' && pg.from) || from;
      $('storyText').innerHTML = typeof pg === 'string' ? pg : pg.text;
      $('storyExtra').innerHTML = (typeof pg === 'object' && pg.extra) || '';
      $('storyDots').innerHTML = pages.length > 1 ? pages.map((_, k) => `<i class="${k === i ? 'on' : ''}"></i>`).join('') : '';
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
      from: '月光图书馆',
      pages: [
        '放学后，你在社区的老图书馆里看书，看得太入迷了……<br>等你抬起头，馆里一个人也没有了，大门也锁上了。',
        { from: '一只黑猫', text: '“喵～别怕别怕。”一只戴着红项圈的黑猫跳上了书桌，“我叫<b>墨墨</b>，是图书馆的猫。”' },
        { from: '墨墨', text: '“老馆长退休前，在图书馆里藏了一本<b>「星星书」</b>，只有最细心的孩子才能找到。今晚月亮这么亮，正是找它的好时候！”' },
        {
          from: '墨墨', text: '“对了，你叫什么名字呀？”',
          extra: '<input class="name-input" id="nameInput" maxlength="6" placeholder="你的名字（最多 6 个字）">',
          onShow: () => setTimeout(() => $('nameInput') && $('nameInput').focus(), 50),
          check: () => { const v = ($('nameInput').value || '').trim(); if (!v) { toast('先告诉墨墨你的名字吧'); return false; } S.name = v; return true; }
        },
        { from: '墨墨', text: '“好的！到处点点看，能拿的东西会放进下面的物品栏。选中物品再点别的东西，就能用上它。<br>卡住了就点我，我会给你提示。我们走吧！”' }
      ],
      button: '开始探索',
      onDone: () => { S.started = true; persist(); enterGame(); say(`${esc(S.name)}看了看四周：月光从窗户照进来，书桌上好像放着一张<b>便条</b>。`); }
    });
  }
  function enterGame() { sel = null; show('scr-game'); render(); $('timer').textContent = fmt(S.time); }
  function finale() {
    $('modal').dataset.lock = '1';
    openModal(`<h2>箱子里……</h2><div class="book-glow">📘✨</div><p style="text-align:center">箱子里躺着一本封面缀满星星的书。<br>书里夹着一封信。</p><div class="modal-actions"><button class="btn primary" id="pOpen">翻开星星书</button></div>`);
    $('pOpen').onclick = () => {
      delete $('modal').dataset.lock; closeModal(); sfx.good();
      letter({
        from: '老馆长的信',
        pages: [
          `亲爱的${esc(S.name)}：<br>恭喜你找到了星星书！一路上的谜题，有没有难倒你？`,
          '我在这家图书馆工作了四十年，看着一个又一个小读者长大。他们有的当了医生，有的当了画家，还有一个当了宇航员呢。',
          '这本星星书里，写满了每一位找到它的孩子的愿望。图书馆明年就要翻新了，可我希望它永远记得每一位小读者。',
          {
            text: '所以，也请你在星星书的最后一页，写下你的愿望吧。<br>—— 永远爱书的老馆长',
            extra: '<input class="name-input" id="wishInput" maxlength="30" placeholder="写下你的愿望（最多 30 字）">',
            onShow: () => setTimeout(() => $('wishInput') && $('wishInput').focus(), 50),
            check: () => { const v = ($('wishInput').value || '').trim(); if (!v) { toast('写一个小小的愿望吧'); return false; } S.wish = v; return true; }
          }
        ],
        button: '合上星星书',
        onDone: ending
      });
    };
  }
  function ending() {
    if (!S.done) {
      S.done = true; S.clears++;
      const score = { time: S.time, hints: S.hints, bm: S.bm.length };
      if (!S.best || score.hints < S.best.hints || (score.hints === S.best.hints && score.time < S.best.time)) S.best = score;
      persist();
    }
    const stars = S.hints === 0 ? 3 : S.hints <= 6 ? 2 : 1;
    const title = stars === 3 ? '传奇小侦探' : stars === 2 ? '月光小侦探' : '勇敢小侦探';
    $('certName').textContent = S.name;
    $('certTitle').textContent = title;
    $('certStars').textContent = '★'.repeat(stars) + '☆'.repeat(3 - stars);
    $('certWish').textContent = `“${S.wish}”`;
    $('certStats').innerHTML = `<span>⏱ 用时 ${fmt(S.time)}</span><span>🐈‍⬛ 问墨墨 ${S.hints} 次</span><span>🔖 书签 ${S.bm.length}/6</span>`;
    $('certTip').textContent = S.bm.length < 6 ? `还有 ${6 - S.bm.length} 枚书签没找到哦，再玩一次试试？` : stars < 3 ? '下次试试一次都不问墨墨？' : '太厉害了，你是真正的月光小侦探！';
    show('scr-end'); sfx.good();
    for (let i = 0; i < 24; i++) {
      const p = document.createElement('div'); p.className = 'sparkle'; p.textContent = ['✨', '⭐', '🌙', '💫'][i % 4];
      p.style.left = Math.random() * 100 + 'vw'; p.style.animationDuration = 2.5 + Math.random() * 2 + 's'; p.style.animationDelay = Math.random() + 's';
      document.body.appendChild(p); setTimeout(() => p.remove(), 5500);
    }
  }

  // ---------- 标题页 ----------
  function goTitle() {
    $('titleScene').innerHTML = Scenes.exterior();
    $('btnStart').textContent = !S.started ? '推开图书馆的门' : S.done ? '再看一次结局' : '继续探索';
    $('btnRestart').style.display = S.started ? '' : 'none';
    $('titleInfo').textContent = S.best ? `已通关 ${S.clears} 次 · 最好成绩：问墨墨 ${S.best.hints} 次，用时 ${fmt(S.best.time)}` : S.started ? `${S.name}，你正在${ROOMS[S.room]}里探索` : '一个关于月光、星星和书的解谜小冒险';
    $('btnSoundT').textContent = S.sound ? '🔊' : '🔇';
    show('scr-title');
  }
  function restart() {
    const keep = { sound: S.sound, clears: S.clears, best: S.best, name: S.name };
    S = Object.assign(fresh(), keep); persist();
  }
  $('btnStart').onclick = () => { sfx.click(); if (!S.started) intro(); else if (S.done) ending(); else enterGame(); };
  $('btnRestart').onclick = () => {
    openModal(`<h2>重新开始？</h2><p>所有谜题、物品和书签都会重置，通关记录会保留。</p><div class="modal-actions"><button class="btn" data-close>再想想</button><button class="btn primary" id="pYes">重新开始</button></div>`);
    $('modalCard').querySelector('[data-close]').onclick = closeModal;
    $('pYes').onclick = () => { closeModal(); restart(); intro(); };
  };
  $('btnSoundT').onclick = () => { S.sound = !S.sound; persist(); goTitle(); };
  $('btnSound').onclick = () => { S.sound = !S.sound; persist(); render(); };
  $('btnHome').onclick = () => { sfx.click(); persist(); goTitle(); };
  $('btnNote').onclick = notebook;
  $('btnReveal').onclick = () => { sfx.click(); const sc = $('scene'); sc.classList.add('reveal'); setTimeout(() => sc.classList.remove('reveal'), 2200); };
  $('btnCat').onclick = catHint;
  $('btnAgain').onclick = () => { sfx.click(); restart(); intro(); };
  $('btnEndHome').onclick = () => { sfx.click(); goTitle(); };
  window.addEventListener('beforeunload', persist);

  goTitle();
})();
