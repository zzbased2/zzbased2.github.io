// 星期日果铺 · 主逻辑
(() => {
  const $ = id => document.getElementById(id);
  const esc = Art.esc, by = Rules.byId;
  const rand = a => a[Math.floor(Math.random() * a.length)];
  const START_CASH = 60, TARGET_PROFIT = 300, STORY_DAYS = 7, ENDLESS_ORDERS = 4;
  const clone = o => JSON.parse(JSON.stringify(o));
  const addTo = (obj, id, n) => { obj[id] = (obj[id] || 0) + n; if (obj[id] <= 0) delete obj[id]; };

  // ---------- 存档 ----------
  const SAVE_KEY = 'fruit-sunday-v1';
  const fresh = () => ({
    name: '', introDone: false, day: 1, orderIdx: 0, cash: START_CASH, hearts: 0, served: 0, perfect: 0, optimal: 0,
    freshStock: {}, agedStock: {}, tonightWaste: 0, todayBuy: 0, todayRevenue: 0,
    unlocked: UNLOCK_DAYS[0].slice(), decorOwned: [], decorOn: [], gallery: [], sound: true, finished: false,
    hintUsed: false, endlessOrder: null, endlessDeals: null, mode: 'story'
  });
  let save = fresh();
  try { const s = JSON.parse(localStorage.getItem(SAVE_KEY)); if (s) save = Object.assign(fresh(), s); } catch (e) { /* 新存档 */ }
  const persist = () => { try { localStorage.setItem(SAVE_KEY, JSON.stringify(save)); } catch (e) { /* 忽略 */ } };
  save.freshStock = save.freshStock || {}; save.agedStock = save.agedStock || {};

  // ---------- 声音 ----------
  let ac = null;
  function tone(f, d = 0.15, type = 'sine', vol = 0.12, delay = 0) {
    if (!save.sound) return;
    try {
      ac = ac || new (window.AudioContext || window.webkitAudioContext)();
      const t = ac.currentTime + delay, o = ac.createOscillator(), g = ac.createGain();
      o.type = type; o.frequency.value = f;
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
      o.connect(g).connect(ac.destination); o.start(t); o.stop(t + d + 0.05);
    } catch (e) { /* 不支持音频 */ }
  }
  const sfx = {
    add: () => tone(880, 0.08, 'triangle', 0.09),
    remove: () => tone(440, 0.1, 'triangle', 0.08),
    click: () => tone(660, 0.06, 'sine', 0.07),
    good: () => [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.28, 'triangle', 0.12, i * 0.09)),
    ok: () => [523, 587, 659].forEach((f, i) => tone(f, 0.22, 'triangle', 0.1, i * 0.1)),
    meh: () => [440, 392].forEach((f, i) => tone(f, 0.25, 'triangle', 0.1, i * 0.14)),
    bell: () => [1318, 1760].forEach((f, i) => tone(f, 0.5, 'sine', 0.07, i * 0.12)),
    coin: () => { tone(1568, 0.08, 'square', 0.04); tone(2093, 0.14, 'square', 0.04, 0.07); }
  };

  // ---------- 通用 UI ----------
  let returnTo = 'scr-title';
  function show(id) { document.querySelectorAll('.screen').forEach(s => s.classList.toggle('active', s.id === id)); window.scrollTo(0, 0); }
  function toast(msg) { const t = $('toast'); t.textContent = msg; t.classList.add('show'); clearTimeout(toast.tm); toast.tm = setTimeout(() => t.classList.remove('show'), 2400); }
  function openModal(html) { $('modalCard').innerHTML = html; $('modalCard').scrollTop = 0; $('modal').classList.add('show'); }
  function closeModal() { $('modal').classList.remove('show'); }
  const onClose = fn => $('modalCard').querySelectorAll('[data-close]').forEach(b => b.onclick = () => { sfx.click(); closeModal(); if (fn) fn(); });
  $('modal').addEventListener('click', e => { if (e.target.id === 'modal' && !$('modal').dataset.lock) closeModal(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && $('modal').classList.contains('show') && !$('modal').dataset.lock) closeModal(); });
  function confetti() {
    for (let i = 0; i < 18; i++) {
      const p = document.createElement('div'); p.className = 'confetti'; p.textContent = rand(['✦', '✧', '●', '◆', '★', '✿']);
      p.style.left = Math.random() * 100 + 'vw'; p.style.animationDuration = 2.4 + Math.random() * 2 + 's'; p.style.animationDelay = Math.random() * 0.7 + 's';
      document.body.appendChild(p); setTimeout(() => p.remove(), 5500);
    }
  }
  document.querySelectorAll('[data-back]').forEach(b => b.addEventListener('click', () => {
    sfx.click();
    if (returnTo === 'scr-sell') { show('scr-sell'); renderSell(); }
    else if (returnTo === 'scr-buy') { show('scr-buy'); renderBuy(); }
    else goTitle();
  }));

  // ---------- 价格与库存小工具 ----------
  let curPrices = null;
  function setDayPrices(day) { curPrices = Rules.dayPrices(day - 1); Rules.setPrices(curPrices); }
  // 早市进价：第 day 天 PRICE_DAYS 有就用它，否则用 FRUITS.cost
  const buyPrice = (id, day) => { const d = PRICE_DAYS[day - 1] || {}; return d[id] != null ? d[id] : by(id).cost; };
  const sellPrice = (id, kind) => Rules.priceOf(id, kind);

  // ---------- 标题页 ----------
  const rankOf = profit => RANKS.slice().reverse().find(r => profit >= r.min);
  function goTitle() {
    returnTo = 'scr-title'; save.mode = 'story';
    $('titleScene').innerHTML = Art.shop(save.decorOn, save.name);
    let status = '新店长，欢迎光临！';
    if (save.finished) status = `称号「${rankOf(save.cash - START_CASH).name}」· 常备营业第 ${Math.max(1, save.day - STORY_DAYS + 1)} 天`;
    else if (save.introDone) status = `第 ${save.day} 天 · 手里有 ${save.cash} 元`;
    $('titleStatus').textContent = status;
    $('btnPlay').textContent = !save.introDone ? '💌 打开橘子阿姨的信' : save.finished ? '继续营业' : `开门营业 · 第 ${save.day} 天`;
    $('btnSound').textContent = save.sound ? '🔊' : '🔇';
    show('scr-title');
  }
  $('btnPlay').onclick = () => { sfx.click(); if (!save.introDone) startIntro(); else if (save.finished) startEndlessDay(); else startDay(); };
  $('btnFree').onclick = () => { sfx.click(); startSell('free'); };
  $('btnBook').onclick = () => { sfx.click(); returnTo = 'scr-title'; renderBook(); };
  $('btnDecor').onclick = () => { sfx.click(); renderDecor(); };
  $('btnGallery').onclick = () => { sfx.click(); renderGallery(); };
  $('btnSound').onclick = () => { save.sound = !save.sound; persist(); $('btnSound').textContent = save.sound ? '🔊' : '🔇'; sfx.click(); };
  $('btnReset').onclick = () => {
    openModal(`<h2>从头开始？</h2><p>七天的进账、现金、装饰都会清空，果篮收藏会保留。</p><div class="modal-actions"><button class="btn" data-close>再想想</button><button class="btn primary" id="mYes">确定重来</button></div>`);
    onClose();
    $('mYes').onclick = () => { const g = save.gallery, snd = save.sound; save = fresh(); save.gallery = g; save.sound = snd; persist(); closeModal(); goTitle(); toast('一切重新开始啦'); };
  };

  // ---------- 信件 ----------
  function showLetter({ from, pages, button = '好的', onDone }) {
    let i = 0;
    const draw = () => {
      const pg = pages[i];
      $('storyFrom').textContent = (typeof pg === 'object' && pg.from) || from;
      $('storyText').textContent = typeof pg === 'string' ? pg : pg.text;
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
  function startIntro() {
    const pages = INTRO.slice(0, -1);
    pages.push({
      text: INTRO[INTRO.length - 1],
      extra: '<input class="name-input" id="nameInput" maxlength="6" placeholder="你的名字（最多 6 个字）">',
      onShow: () => setTimeout(() => { const el = $('nameInput'); if (!el) return; if (save.name && !el.value) el.value = save.name; el.focus(); }, 50),
      check: () => { const v = ($('nameInput').value || '').trim(); if (!v) { toast('先写下你的名字吧'); return false; } save.name = v; return true; }
    });
    showLetter({
      from: '橘子阿姨的信', pages, button: '写好了', onDone: () => {
        save.introDone = true; persist(); sfx.bell();
        showLetter({ from: '橘子阿姨的信', pages: [`好啦，${save.name}店长，明天一早先去早市进货吧！\n—— 去丰收节的橘子阿姨`], button: '去第 1 天早市', onDone: () => startDay() });
      }
    });
  }

  // ---------- 订单 ----------
  const todayOrders = () => (save.mode === 'story' ? DAYS[save.day - 1].orders : null);
  function orderPool() { return FRUITS.filter(f => save.unlocked.includes(f.id)); }
  function currentOrder() {
    if (save.mode === 'story') return DAYS[save.day - 1].orders[save.orderIdx];
    if (save.mode === 'endless') {
      if (!save.endlessOrder) { save.endlessOrder = Rules.generate(save.day, save.unlocked, null); persist(); }
      return save.endlessOrder;
    }
    return null;
  }
  function goalText(o) { return o.goal || o.memo; }
  function hintText(o) {
    const p = [];
    if (o.fresh === 'only') p.push('只许放<b>今日鲜果</b>');
    if (o.aged === 'only') p.push('只许放<b>隔夜果</b>（清仓价）');
    if (o.want) p.push('写定的斤数：<b>' + Object.keys(o.want).map(id => `${by(id).name} ${o.want[id]} 斤`).join('、') + '</b>');
    if (o.cleanFruit) p.push('只要：<b>' + o.cleanFruit.map(id => by(id).name).join('、') + '</b>');
    if (o.cleanSet) p.push('只要：<b>' + o.cleanSet.map(id => by(id).name).join('、') + '</b>');
    if (o.forbid) p.push('不要：<b>' + o.forbid.map(id => by(id).name).join('、') + '</b>');
    if (o.require) p.push('一定要有：<b>' + o.require.map(id => by(id).name).join('、') + '</b>');
    if (o.minKinds != null) p.push(`至少 <b>${o.minKinds}</b> 样`);
    if (o.maxKinds != null) p.push(`最多 <b>${o.maxKinds}</b> 样`);
    if (o.minW != null) p.push(`至少 <b>${o.minW}</b> 斤`);
    if (o.maxW != null) p.push(`最多 <b>${o.maxW}</b> 斤`);
    if (o.minPer != null) p.push(`每种至少 <b>${o.minPer}</b> 斤`);
    if (o.maxPer != null) p.push(`每种最多 <b>${o.maxPer}</b> 斤`);
    if (o.sameQty) p.push(`<b>${o.sameQty.map(id => by(id).name).join('和')}</b>斤数要一样`);
    if (o.budget != null) p.push(`预算 <b>≤ ${o.budget} 元</b>${o.exactBudget ? '（要刚好花完）' : ''}`);
    if (o.best === 'cheap') p.push('要<b>花得最少</b>');
    if (o.best === 'heavy') p.push('要<b>斤数最多</b>');
    if (o.best === 'kinds') p.push(Rules.isMinKinds(o) ? '要<b>种类最少</b>' : '要<b>种类最多</b>');
    if (o.best === 'save') p.push('要<b>比买鲜果省得最多</b>');
    return p.join('<br>');
  }

  // ---------- 一天开始：早市进货 ----------
  function startDay() {
    save.mode = 'story'; save.orderIdx = 0; save.hintUsed = false;
    save.todayBuy = 0; save.todayRevenue = 0; save.tonightWaste = 0;
    save.buyPick = {};
    setDayPrices(save.day);
    show('scr-buy'); renderBuy();
    if (!save.memoDay || save.memoDay !== save.day) { save.memoDay = save.day; persist(); setTimeout(memoModal, 250); }
  }
  function buyPickedTotal() {
    const pick = save.buyPick || {};
    return Object.keys(pick).reduce((s, id) => s + pick[id] * buyPrice(id, save.day), 0);
  }
  function renderBuy() {
    const d = save.day, orders = DAYS[d - 1].orders;
    $('buyTitle').textContent = `🌅 第 ${d} 天 · 早市进货`;
    $('buyCash').textContent = save.cash - buyPickedTotal();
    $('buyGoal').textContent = `目标：7 天赚 ${TARGET_PROFIT} 元`;
    $('buyNotice').innerHTML = `💡 ${esc(DAYS[d - 1].hint)}<br>📅 今天有 <b>${orders.length}</b> 位客人：${orders.map(o => o.memo).join('；')}`;
    const unlocked = UNLOCK_DAYS[d - 1];
    $('buyGrid').innerHTML = unlocked.map(id => {
      const f = by(id), n = (save.buyPick || {})[id] || 0, bp = buyPrice(id, d), sp = sellPrice(id, 'fresh');
      const agedHave = save.agedStock[id] || 0;
      const profitEach = sp - bp;
      return `<div class="fc${n ? ' on' : ''}">
        <div class="head">${Art.icon(id, 46)}<b>${f.name}</b></div>
        <div class="prices"><span>进价 ${bp} 元/斤</span><span>鲜卖 ${sp} 元</span><span class="aged">隔夜清仓 ${f.aged} 元</span></div>
        <div class="stock-line">每斤赚 ${profitEach} 元${agedHave ? ` · 筐里已有隔夜果 <em>${agedHave}</em> 斤` : ''}</div>
        <div class="qty">
          <button class="qb" data-bm="${id}" ${n <= 0 ? 'disabled' : ''}>−</button>
          <b class="qv" id="bq-${id}">${n}</b>
          <button class="qb" data-bp="${id}">＋</button>
        </div>
      </div>`;
    }).join('');
    $('buyGrid').querySelectorAll('[data-bp]').forEach(b => b.onclick = () => changeBuy(b.dataset.bp, 1));
    $('buyGrid').querySelectorAll('[data-bm]').forEach(b => b.onclick = () => changeBuy(b.dataset.bm, -1));
    renderBuySummary();
  }
  function changeBuy(id, dn) {
    const pick = save.buyPick = save.buyPick || {};
    const n = (pick[id] || 0) + dn;
    if (n < 0) return;
    if (dn > 0) {
      const total = buyPickedTotal() + buyPrice(id, save.day);
      if (total > save.cash) { toast('现金不够啦，少买一点吧'); sfx.meh(); return; }
    }
    $('buyCash').textContent = save.cash - buyPickedTotal() - (dn < 0 ? -buyPrice(id, save.day) : 0);
    if (n === 0) delete pick[id]; else pick[id] = n;
    dn > 0 ? sfx.add() : sfx.remove();
    renderBuy();
  }
  function renderBuySummary() {
    const total = buyPickedTotal(), left = save.cash - total;
    $('buyCash').textContent = left;
    const items = Object.keys(save.buyPick || {}).map(id => `${by(id).name}×${save.buyPick[id]}`).join('、');
    $('buyInfo').innerHTML = items ? `已选：${items}<br>要花 <b>${total}</b> 元，剩下 <b>${left}</b> 元${left < 0 ? ' <span class="warn">超支了！</span>' : ''}` : '还没选水果呢。先看看预订本，想想今天需要哪些水果。';
  }
  $('btnClearBuy').onclick = () => { save.buyPick = {}; sfx.remove(); renderBuy(); };
  $('buyBack').onclick = () => { sfx.click(); goTitle(); };
  $('btnOpen').onclick = () => {
    const pick = save.buyPick || {};
    const total = buyPickedTotal();
    if (total > save.cash) { toast('现金不够，退掉几样吧'); return; }
    if (!Object.keys(pick).length) { toast('一样水果都没进，拿什么卖呀？'); sfx.meh(); return; }
    save.cash -= total; save.todayBuy += total;
    Object.keys(pick).forEach(id => addTo(save.freshStock, id, pick[id]));
    save.buyPick = {}; save.orderIdx = 0; persist(); sfx.bell();
    startSell('story');
  };
  $('btnMemoBuy').onclick = () => { sfx.click(); memoModal(); };
  $('btnMemoSell').onclick = () => { sfx.click(); memoModal(); };
  function memoModal() {
    const d = save.day, day = DAYS[d - 1];
    const rows = day.orders.map((o, i) => `<li class="${i < save.orderIdx ? 'done' : i === save.orderIdx ? 'now' : ''}"><span class="av">${PEOPLE[o.who].avatar}</span><span><b>${PEOPLE[o.who].name}</b>　${esc(o.memo)}</span></li>`).join('');
    openModal(`<h2>📅 第 ${d} 天的预订本</h2><ul class="memo-list">${rows}</ul>
      <p class="sub" style="margin-top:8px">${esc(day.hint)}</p>
      <div class="modal-actions"><button class="btn primary" data-close>知道了</button></div>`);
    onClose();
  }

  // ---------- 卖货 ----------
  const blank = () => ({ fresh: {}, aged: {} });
  let bag = blank();
  let tab = 'fresh';
  function startSell(mode) {
    save.mode = mode; bag = blank(); save.hintUsed = false; returnTo = 'scr-sell'; tab = 'fresh';
    if (mode === 'story') {
      if (save.orderIdx >= DAYS[save.day - 1].orders.length) { endDay(); return; }
      setDayPrices(save.day);
    } else if (mode === 'endless') {
      setDayPrices(save.day);
      if (save.orderIdx >= ENDLESS_ORDERS) { endEndlessDay(); return; }
    }
    show('scr-sell'); bag = blank(); renderSell(true);
    if (mode !== 'free') sfx.bell();
  }
  function stockOf(id, kind) {
    if (save.mode === 'free') return 99;
    return kind === 'fresh' ? (save.freshStock[id] || 0) : (save.agedStock[id] || 0);
  }
  function leftOf(id, kind) { return stockOf(id, kind) - ((bag[kind] && bag[kind][id]) || 0); }
  function renderSell(first) {
    const o = currentOrder();
    $('coinNum').textContent = save.cash; $('heartNum').textContent = save.hearts;
    if (save.mode === 'free') { $('sellTitle').textContent = '🎨 自由果篮'; $('sellProgress').textContent = '随便拿，不要钱'; }
    else if (save.mode === 'story') { $('sellTitle').textContent = `☀️ 第 ${save.day} 天 · 卖货`; $('sellProgress').textContent = `客人 ${save.orderIdx + 1} / ${DAYS[save.day - 1].orders.length}`; }
    else { $('sellTitle').textContent = `常备营业 · 第 ${save.day - STORY_DAYS + 1} 天`; $('sellProgress').textContent = `客人 ${save.orderIdx + 1} / ${ENDLESS_ORDERS}`; }
    renderCustomer(o, first); renderStage(); renderShelf();
  }
  function renderCustomer(o, first) {
    const p = $('customerPanel');
    if (!o) {
      p.innerHTML = `<div class="who"><div class="avatar">🎨</div><div><b>自由果篮</b><small>没有客人，不要钱</small></div></div>
        <div class="bubble">想怎么搭就怎么搭！给水果起个名字，收进“我的果篮”里。也可以拿它练一练：把水果按鲜果、隔夜果分开摆，看看总价是多少。</div>
        <input class="name-input" id="workName" maxlength="12" placeholder="给这篮水果起个名字">
        <div class="hint-row"><button class="btn small" id="goBook">📖 翻图鉴</button></div>`;
      $('goBook').onclick = () => { sfx.click(); returnTo = 'scr-sell'; renderBook(); };
      return;
    }
    const who = PEOPLE[o.who];
    p.innerHTML = `<div class="who"><div class="avatar${first ? ' bounce' : ''}">${who.avatar}</div><div><b>${who.name}</b><small>${who.role}</small></div></div>
      <div class="bubble">${esc(o.clue)}</div>
      <div class="goal-box"><b>要做到：</b>${esc(goalText(o))}</div>
      <div class="hintbox${save.hintUsed ? ' show' : ''}" id="hintBox">${hintText(o)}</div>
      <div class="hint-row"><button class="btn small" id="btnHint" ${save.hintUsed ? 'disabled' : ''}>📝 看小纸条${save.hintUsed ? '' : '（小费减半）'}</button><button class="btn small" id="goBook">📖 翻图鉴</button></div>`;
    $('btnHint').onclick = () => { save.hintUsed = true; persist(); sfx.click(); renderCustomer(o); };
    $('goBook').onclick = () => { sfx.click(); returnTo = 'scr-sell'; renderBook(); };
  }
  function renderStage() {
    $('basketBox').innerHTML = Art.basket(bag);
    const w = Rules.weightOf(bag), kinds = Rules.kindsOf(bag).length, c = Rules.costOf(bag);
    const o = currentOrder();
    const over = o && o.budget != null && c > o.budget;
    $('sumLine').innerHTML = `<span>${w} 斤</span><span>${kinds} 样</span><span class="${over ? 'over' : ''}">${c} 元${o && o.budget != null ? ` / 预算 ${o.budget} 元` : ''}</span>`;
    $('btnDeliver').textContent = save.mode === 'free' ? '🖼️ 收进果篮收藏' : '🧺 交给客人';
    $('miniText').textContent = `🧺 ${w} 斤 · ${c} 元`;
  }
  function changed() { renderStage(); renderShelf(); const b = $('basketBox'); b.classList.remove('pop'); void b.offsetWidth; b.classList.add('pop'); }
  function renderShelf() {
    const pool = save.mode === 'free' ? FRUITS : FRUITS.filter(f => save.unlocked.includes(f.id));
    if (tab === 'fresh') {
      $('tabs').innerHTML = `<button class="tab on">今日鲜果 <small>原价</small></button><button class="tab" data-tab="aged">隔夜果 <small>清仓价</small></button>`;
    } else {
      $('tabs').innerHTML = `<button class="tab" data-tab="fresh">今日鲜果 <small>原价</small></button><button class="tab on">隔夜果 <small>清仓价</small></button>`;
    }
    $('tabs').querySelectorAll('[data-tab]').forEach(b => b.onclick = () => { tab = b.dataset.tab; sfx.click(); renderShelf(); });
    if (save.mode === 'free') { $('tabs').innerHTML = '<button class="tab on">所有水果</button>'; }
    const kind = save.mode === 'free' ? 'fresh' : tab;
    $('shelf').innerHTML = pool.map(f => {
      const st = stockOf(f.id, kind), left = save.mode === 'free' ? 99 : leftOf(f.id, kind), n = (bag[kind] && bag[kind][f.id]) || 0;
      const price = sellPrice(f.id, kind);
      return `<div class="card${n ? ' on' : ''}${save.mode !== 'free' && st <= 0 ? ' out' : ''}">
        <button class="info" data-i="${f.id}">?</button>
        ${Art.icon(f.id, 44)}<span class="nm">${f.name}</span>
        <span class="meta">${price} 元/斤${kind === 'aged' ? '（清仓）' : ''}</span>
        <span class="left${left <= 0 ? ' zero' : ''}">${save.mode === 'free' ? '随便拿' : `剩 ${left} 斤`}</span>
        <div class="qty">
          <button class="qb" data-m="${f.id}" ${n <= 0 ? 'disabled' : ''}>−</button>
          <b class="qv">${n}</b>
          <button class="qb" data-p="${f.id}" ${save.mode !== 'free' && left <= 0 ? 'disabled' : ''}>＋</button>
        </div></div>`;
    }).join('');
    $('shelf').querySelectorAll('[data-p]').forEach(b => b.onclick = e => { e.stopPropagation(); pick(kind, b.dataset.p, 1); });
    $('shelf').querySelectorAll('[data-m]').forEach(b => b.onclick = e => { e.stopPropagation(); pick(kind, b.dataset.m, -1); });
    $('shelf').querySelectorAll('[data-i]').forEach(b => b.onclick = e => { e.stopPropagation(); itemModal(b.dataset.i); });
  }
  function pick(kind, id, dn) {
    const n = ((bag[kind] && bag[kind][id]) || 0) + dn;
    if (n < 0) return;
    if (dn > 0 && save.mode !== 'free' && leftOf(id, kind) <= 0) { toast(kind === 'fresh' ? `今天的鲜${by(id).name}卖完了` : `没有隔夜${by(id).name}了`); sfx.meh(); return; }
    if (n === 0) delete bag[kind][id]; else bag[kind][id] = n;
    dn > 0 ? sfx.add() : sfx.remove();
    changed();
  }
  $('btnClear').onclick = () => { ['fresh', 'aged'].forEach(k => { Object.keys(bag[k]).forEach(id => addTo(save[k === 'fresh' ? 'freshStock' : 'agedStock'], id, bag[k][id])); }); bag = blank(); sfx.remove(); changed(); };
  $('sellBack').onclick = () => { sfx.click(); goTitle(); };
  $('miniGo').onclick = () => $('stagePanel').scrollIntoView({ behavior: 'smooth', block: 'start' });
  function itemModal(id) {
    const f = by(id);
    openModal(`<div style="text-align:center">${Art.icon(id, 96)}</div><h2 style="text-align:center">${f.name}</h2>
      <p style="text-align:center"><span class="tag">进价</span>${f.cost} 元/斤　<span class="tag">鲜卖</span>${f.fresh} 元/斤　<span class="tag">清仓</span>${f.aged} 元/斤</p>
      <p style="text-align:center"><span class="tag">过夜规则</span>今天卖不完 → 明早变隔夜果（清仓价）→ 明晚再没卖掉就坏掉</p>
      <p style="margin-top:8px;color:var(--soft);font-size:14px">📖 ${f.fact}</p>
      <div class="modal-actions"><button class="btn" data-close>关上</button></div>`);
    onClose();
  }

  // ---------- 交付 ----------
  $('btnDeliver').onclick = () => {
    if (!Rules.weightOf(bag)) { toast('果篮还空着呢'); sfx.meh(); return; }
    if (save.mode === 'free') { saveWork(($('workName').value || '').trim() || '我的一篮水果'); return; }
    deliverResult();
  };
  function deliverResult() {
    const o = currentOrder(), who = PEOPLE[o.who];
    const res = Rules.check(o, bag, orderPool());
    if (!res.passed) {
      // 不合格：把水果退回货架，给一次重来的机会（不扣心动值，但没有小费了）
      sfx.meh();
      openModal(`<h2>🤔 再核对一下</h2><p class="sub">${esc(who.name)}摇了摇头：“好像还不太对……”</p>
        <ul class="checks">${res.checks.filter(c => !c.ok).map(c => `<li class="no">❌ ${esc(c.text)}</li>`).join('')}</ul>
        <p class="sub">水果已经退回货架了，可以重新配一篮。</p>
        <div class="modal-actions"><button class="btn primary" data-close>再试一次</button></div>`);
      onClose();
      returnBag();
      return;
    }
    // 合格
    const revenue = res.cost;
    let hearts = 3, tip = 0, line;
    if (o.best) {
      if (res.optimal) { hearts = 3; tip = 6 + save.decorOn.length; }
      else { hearts = 2; tip = 0; }
    } else { hearts = 3; tip = 3 + save.decorOn.length; }
    if (save.hintUsed) tip = Math.floor(tip / 2);
    save.cash += revenue + tip; save.todayRevenue += revenue; save.hearts += hearts;
    save.served++; save.perfect++; if (res.optimal || !o.best) save.optimal++;
    line = `客人付了 ${revenue} 元${tip ? ` + 小费 ${tip} 元` : ''} = 🪙 +${revenue + tip} 元`;
    const last = save.mode === 'story' ? save.orderIdx + 1 >= DAYS[save.day - 1].orders.length
      : save.mode === 'endless' ? save.orderIdx + 1 >= ENDLESS_ORDERS : false;
    const done = clone(bag);
    const msg = res.optimal || !o.best ? (o.happy || '太棒了，谢谢小店长！')
      : `嗯……这一篮能满足要求，但${o.best === 'cheap' ? '还能更省钱' : o.best === 'heavy' ? '还能买到更多斤' : o.best === 'kinds' ? (Rules.isMinKinds(o) ? '用的样数还能更少' : '还能配更多样') : '还能省更多'}`;
    sfx.good(); confetti(); setTimeout(sfx.coin, 420);
    $('modal').dataset.lock = '1';
    openModal(`<div class="who"><div class="avatar bounce">${who.avatar}</div><div><b>${who.name}</b><div style="font-size:15px">“${esc(msg)}”</div></div></div>
      <div class="hearts">${[0, 1, 2].map(i => `<span style="animation-delay:${i * 0.15}s">${i < hearts ? '💗' : '🤍'}</span>`).join('')}</div>
      <div style="max-width:260px;margin:0 auto">${Art.basket(done)}</div>
      <ul class="checks">${res.checks.filter(c => c.ok).map(c => `<li class="${/还能|最|正好|省/.test(c.text) ? 'gold' : ''}">✅ ${esc(c.text)}</li>`).join('')}</ul>
      ${o.best && !res.optimal ? `<p class="sub" style="text-align:center;color:#b94a32">💡 ${esc(res.checks.filter(c => !c.ok).map(c => c.text).join(''))}</p>` : ''}
      <div class="money-line">${line}</div>
      <div class="modal-actions"><button class="btn" id="mKeep">🖼️ 收藏这一篮</button><button class="btn primary" id="mNext">${last ? '打烊啦' : '下一位客人'}</button></div>`);
    $('mKeep').onclick = () => { addGallery(`给${who.name}的一篮`, done); $('mKeep').disabled = true; $('mKeep').textContent = '已收藏'; };
    $('mNext').onclick = () => {
      delete $('modal').dataset.lock; closeModal();
      // 扣库存，果篮清空
      Object.keys(bag.fresh).forEach(id => addTo(save.freshStock, id, -bag.fresh[id]));
      Object.keys(bag.aged).forEach(id => addTo(save.agedStock, id, -bag.aged[id]));
      save.orderIdx++; save.hintUsed = false; bag = blank(); persist();
      if (save.mode === 'story' && save.orderIdx >= DAYS[save.day - 1].orders.length) endDay();
      else if (save.mode === 'endless' && save.orderIdx >= ENDLESS_ORDERS) endEndlessDay();
      else if (save.mode === 'endless') { save.endlessOrder = null; persist(); renderSell(); }
      else renderSell();
    };
  }
  // 不合格时把果篮原样退回货架
  function returnBag() {
    ['fresh', 'aged'].forEach(k => Object.keys(bag[k]).forEach(id => addTo(save[k === 'fresh' ? 'freshStock' : 'agedStock'], id, bag[k][id])));
    bag = blank(); persist(); renderShelf(); renderStage();
  }

  // ---------- 打烊结算 ----------
  function endDay() {
    const d = save.day;
    // 过夜：鲜果 → 隔夜果或坏掉；隔夜果 → 坏掉
    let waste = 0;
    // 隔夜果再过一夜就坏掉（先算浪费），鲜果则变成明早的隔夜果
    Object.keys(save.agedStock).forEach(id => { if (save.agedStock[id] > 0) waste += save.agedStock[id] * sellPrice(id, 'fresh'); });
    const nextAged = {};
    Object.keys(save.freshStock).forEach(id => { if (save.freshStock[id] > 0) nextAged[id] = save.freshStock[id]; });
    save.freshStock = {};
    save.agedStock = nextAged;
    save.tonightWaste = waste;
    const profit = save.todayRevenue - save.todayBuy - waste;
    const cashNow = save.cash;
    if (d < STORY_DAYS) save.day = d + 1;
    persist();
    sfx.bell();
    const L = LETTERS[d - 1] || { text: '', unlock: [] };
    L.unlock.forEach(id => { if (!save.unlocked.includes(id)) save.unlocked.push(id); });
    const nextUnlocked = UNLOCK_DAYS[d] || [];
    const report = `<div class="report-grid">
        <div><small>今天卖东西收了</small><b>${save.todayRevenue} 元</b></div>
        <div><small>早上进货花了</small><b>${save.todayBuy} 元</b></div>
        <div><small>过夜坏掉浪费了</small><b>${Math.round(waste)} 元</b></div>
        <div><small>今天净赚</small><b>${profit >= 0 ? '+' : ''}${Math.round(profit)} 元</b></div>
      </div>
      <p class="sub" style="text-align:center">手里现金：<b>${cashNow}</b> 元 · 离目标还差 <b>${Math.max(0, TARGET_PROFIT - (cashNow - START_CASH))}</b> 元</p>`;
    const newGoods = nextUnlocked.filter(id => !save.unlocked.includes(id) || d === 1).map(id => `<div style="text-align:center;width:72px">${Art.icon(id, 48)}<div style="font-size:12px">${by(id).name}</div></div>`).join('');
    if (d < STORY_DAYS) {
      showLetter({
        from: `第 ${d} 天打烊 · 橘子阿姨从丰收节寄来的明信片`,
        pages: [{ text: `${L.text}${d === 1 ? `\n明天新上架：${UNLOCK_DAYS[1].filter(id => !UNLOCK_DAYS[0].includes(id)).map(id => by(id).name).join('、')}。` : ''}`, extra: report + (newGoods ? `<div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap;margin-top:10px">${newGoods}</div>` : `<p style="text-align:center;font-size:13px;color:var(--soft);margin-top:8px">明天上架：${(UNLOCK_DAYS[d] || []).join('、') || '和今天一样'}</p>`) }],
        button: `迎接第 ${d + 1} 天`, onDone: startDay
      });
    } else {
      save.finished = true; persist();
      const total = cashNow - START_CASH, rk = rankOf(total);
      confetti(); sfx.good();
      showLetter({
        from: '橘子阿姨回来了',
        pages: [
          { text: `${save.name}，这七天你一共接待了 ${save.served} 位客人，满分 ${save.optimal} 单。最后手里有 ${cashNow} 元，比开工时的 ${START_CASH} 元多了 ${total} 元。${total >= TARGET_PROFIT ? `比 300 元的目标还多出 ${total - TARGET_PROFIT} 元！` : `离 300 元的目标还差 ${TARGET_PROFIT - total} 元，不过没关系。`}`, extra: report },
          { text: `街坊们给你起了一个称号：「${rk.name}」。${rk.desc}`, extra: '<div style="text-align:center;font-size:48px">🏅</div>' },
          { text: '开水果店最难的不是称重，是算账：哪些水果今天一定能卖掉，哪些会剩下来变成隔夜果；客人说“最省钱”“能买几斤买几斤”的时候，心里要先算出一个最好的答案。\n你这七天都做到了。想继续练，就打烊后接着“常备营业”吧——每天的客人都是新的！\n—— 橘子阿姨' }
        ],
        button: '回到店门口', onDone: goTitle
      });
    }
  }

  // ---------- 常备营业（无尽） ----------
  const ENDLESS_PRICES = { apple: 4, pear: 3, orange: 5, banana: 2, grape: 6, peach: 4, strawberry: 7, watermelon: 6 };
  function startEndlessDay() {
    save.mode = 'endless'; save.orderIdx = 0; save.unlocked = FRUITS.map(f => f.id);
    show('scr-buy'); renderEndlessBuy();
  }
  // 无尽模式先让玩家按预订本备货：这里复用早市进货界面，但价格固定
  function renderEndlessBuy() {
    const orders = 0;
    save.buyPick = {};
    $('buyTitle').textContent = `🌅 常备营业 · 早市进货`;
    $('buyCash').textContent = save.cash;
    $('buyGoal').textContent = `常备营业`;
    $('buyNotice').innerHTML = '💡 常备营业的客人是临时上门的，没有预订。凭你的经验进货：先拿一定会卖掉的，剩下现金当周转金。<br>👉 进货后开门，客人会一个一个上门，每样都要现场算清楚。';
    $('buyGrid').innerHTML = FRUITS.map(f => {
      const n = 0, bp = ENDLESS_PRICES[f.id];
      return `<div class="fc">
        <div class="head">${Art.icon(f.id, 46)}<b>${f.name}</b></div>
        <div class="prices"><span>进价 ${bp} 元/斤</span><span>鲜卖 ${f.fresh} 元</span><span class="aged">隔夜清仓 ${f.aged} 元</span></div>
        <div class="qty">
          <button class="qb" data-bm="${f.id}" disabled>−</button>
          <b class="qv" id="bq-${f.id}">0</b>
          <button class="qb" data-bp="${f.id}">＋</button>
        </div>
      </div>`;
    }).join('');
    $('buyGrid').querySelectorAll('[data-bp]').forEach(b => b.onclick = () => {
      const id = b.dataset.bp, pick = save.buyPick = save.buyPick || {};
      const total = Object.keys(pick).reduce((s, k) => s + pick[k] * ENDLESS_PRICES[k], 0);
      if (total + ENDLESS_PRICES[id] > save.cash) { toast('现金不够啦'); sfx.meh(); return; }
      pick[id] = (pick[id] || 0) + 1; sfx.add();
      const q = $('bq-' + id); q.textContent = pick[id];
      const total2 = Object.keys(pick).reduce((s, k) => s + pick[k] * ENDLESS_PRICES[k], 0);
      $('buyInfo').innerHTML = `已选：${Object.keys(pick).map(k => `${by(k).name}×${pick[k]}`).join('、')}<br>要花 <b>${total2}</b> 元，剩下 <b>${save.cash - total2}</b> 元`;
    });
    $('buyGrid').querySelectorAll('[data-bm]').forEach(b => b.onclick = () => {
      const id = b.dataset.bm, pick = save.buyPick || {};
      if (!pick[id]) return;
      pick[id]--; if (!pick[id]) delete pick[id]; sfx.remove();
      const q = $('bq-' + id); q.textContent = pick[id] || 0;
    });
    $('buyInfo').innerHTML = '还没选水果呢。';
    $('btnOpen').onclick = () => {
      const pick = save.buyPick || {};
      if (!Object.keys(pick).length) { toast('先拿点水果吧'); sfx.meh(); return; }
      const total = Object.keys(pick).reduce((s, k) => s + pick[k] * ENDLESS_PRICES[k], 0);
      save.cash -= total; save.todayBuy = total;
      Object.keys(pick).forEach(id => addTo(save.freshStock, id, pick[id]));
      save.buyPick = {}; save.orderIdx = 0; persist();
      startSell('endless');
    };
  }
  function endEndlessDay() {
    // 过夜（与故事模式相同）
    const na = {};
    Object.keys(save.freshStock).forEach(id => { if (save.freshStock[id] > 0) na[id] = save.freshStock[id]; });
    save.freshStock = {};
    save.agedStock = na;
    save.day++; persist();
    openModal(`<h2>今天打烊啦 🌙</h2><p>常备营业第 ${Math.max(1, save.day - STORY_DAYS + 1)} 天结束。今天卖了 ${save.todayRevenue} 元，进了 ${save.todayBuy} 元的货。</p><p class="sub">手里现金：${save.cash} 元</p><div class="modal-actions"><button class="btn" id="mHome">回到门口</button><button class="btn primary" id="mGo">明天继续</button></div>`);
    $('mHome').onclick = () => { closeModal(); goTitle(); };
    $('mGo').onclick = () => { closeModal(); startEndlessDay(); };
  }

  // ---------- 果篮收藏 ----------
  function addGallery(name, b) {
    save.gallery.unshift({ name, b, t: Date.now() });
    if (save.gallery.length > 40) save.gallery.pop();
    persist(); toast('已收进“我的果篮” 🖼️');
  }
  function saveWork(name) { addGallery(name, clone(bag)); sfx.good(); bag = blank(); changed(); if ($('workName')) $('workName').value = ''; }
  function renderGallery() {
    $('galCount').textContent = `${save.gallery.length} 篮`;
    $('galGrid').innerHTML = save.gallery.length ? save.gallery.map((g, i) => {
      const d = new Date(g.t);
      return `<div class="gal-card">${Art.basket(g.b, { showAgedTag: true })}<b>${esc(g.name)}</b><small>${Rules.weightOf(g.b)} 斤 · ${d.getMonth() + 1}月${d.getDate()}日</small><div style="margin-top:6px"><button class="btn small" data-del="${i}">删除</button></div></div>`;
    }).join('') : '<div class="empty-tip">还没有果篮哦。卖完货点“收藏这一篮”，或者去“自由果篮”搭一篮吧！</div>';
    $('galGrid').querySelectorAll('[data-del]').forEach(b => b.onclick = () => { save.gallery.splice(+b.dataset.del, 1); persist(); renderGallery(); });
    returnTo = 'scr-title'; show('scr-gallery');
  }

  // ---------- 图鉴 ----------
  function renderBook() {
    const open = FRUITS.filter(i => save.unlocked.includes(i.id) || save.finished);
    $('bookCount').textContent = `已认识 ${open.length} / ${FRUITS.length} 种水果`;
    $('bookTables').innerHTML = `
      <div class="tcard"><h3>水果怎么才会坏</h3><table>
        <tr><td>第 1 天早上</td><td>【能放 3 天】的水果</td></tr>
        <tr><td>当天</td><td>鲜果，按原价卖</td></tr>
        <tr><td>过一夜</td><td>变“隔夜果”，按清仓价卖</td></tr>
        <tr><td>再过一夜</td><td>隔夜果还没卖掉就坏掉，一分钱也拿不回</td></tr></table>
        <p class="sub" style="font-size:12px;margin-top:6px">【能放 1 天】的水果（桃子、草莓）：过一夜就变隔夜果，第二天晚上不管剩下多少都会坏掉。所以进货时就得算好要进多少。</p></div>
      <div class="tcard"><h3>四种“最厉害”的答案</h3><table>
        <tr><td>最省钱</td><td>满足要求，花的钱最少</td></tr>
        <tr><td>买得最多</td><td>满足要求，斤数最多</td></tr>
        <tr><td>种类最多 / 最少</td><td>满足要求，用的水果样数最多 / 最少</td></tr>
        <tr><td>省得最多</td><td>隔夜果比买鲜果省下的钱最多</td></tr></table>
        <p class="sub" style="font-size:12px;margin-top:6px">客人说“越少样越好”，就是要种类最少；说“越多越好”就是要斤数最多。</p></div>
      <div class="tcard"><h3>赚钱的小公式</h3><table>
        <tr><td>鲜果每斤赚</td><td>鲜卖价 − 进价</td></tr>
        <tr><td>隔夜果</td><td>按清仓价卖，能不能赚，看进价</td></tr>
        <tr><td>过夜坏掉</td><td>算“浪费”，从当天的利润里扣</td></tr></table>
        <p class="sub" style="font-size:12px;margin-top:6px">7 天结束，现金比开工时多 300 元，就能给果铺换上新遮阳棚。</p></div>`;
    $('bookItems').innerHTML = FRUITS.map(it => {
      const ok = save.unlocked.includes(it.id) || save.finished;
      return ok ? `<div class="section-title">${it.name}</div><div class="book-grid"><div class="book-card" data-b="${it.id}" style="grid-column:1/-1">${Art.icon(it.id, 60)}<div class="tx"><b>${it.name}</b><div><span class="tag">进价 ${it.cost} 元</span><span class="tag">鲜卖 ${it.fresh} 元</span><span class="tag">清仓 ${it.aged} 元</span><span class="tag">能放 ${it.keep} 天</span></div><p style="margin-top:4px">${it.fact}</p></div></div></div>`
        : `<div class="section-title">？？？</div><div class="book-grid"><div class="book-card" style="opacity:.5;cursor:default"><div class="tx"><b>还没上架</b><p>第 ${UNLOCK_DAYS.findIndex(u => u.includes(it.id)) + 1} 天上架</p></div></div></div>`;
    }).join('');
    $('bookItems').querySelectorAll('[data-b]').forEach(c => c.onclick = () => itemModal(c.dataset.b));
    show('scr-book');
  }

  // ---------- 装饰 ----------
  function renderDecor() {
    $('decorCoins').textContent = save.cash;
    $('decorScene').innerHTML = Art.shop(save.decorOn, save.name);
    $('decorGrid').innerHTML = DECOR.map(d => {
      const own = save.decorOwned.includes(d.id), on = save.decorOn.includes(d.id);
      return `<div class="decor-card"><div class="ic">${d.icon}</div><b>${d.name}</b><p>${d.desc}</p>
        ${own ? `<button class="btn small${on ? ' mint' : ''}" data-tg="${d.id}">${on ? '已摆上 ✓' : '摆出来'}</button>` : `<button class="btn small primary" data-buy="${d.id}">🪙 ${d.cost} 购买</button>`}</div>`;
    }).join('');
    $('decorGrid').querySelectorAll('[data-buy]').forEach(b => b.onclick = () => {
      const d = DECOR.find(x => x.id === b.dataset.buy);
      if (save.cash < d.cost) { toast('现金还不够，等生意做好了再来'); sfx.meh(); return; }
      save.cash -= d.cost; save.decorOwned.push(d.id); save.decorOn.push(d.id); persist(); sfx.coin(); toast(`${d.name}摆好啦！`); renderDecor();
    });
    $('decorGrid').querySelectorAll('[data-tg]').forEach(b => b.onclick = () => {
      const id = b.dataset.tg; save.decorOn = save.decorOn.includes(id) ? save.decorOn.filter(x => x !== id) : [...save.decorOn, id];
      persist(); sfx.click(); renderDecor();
    });
    returnTo = 'scr-title'; show('scr-decor');
  }

  window.addEventListener('beforeunload', persist);
  setDayPrices(save.day);
  goTitle();
})();
