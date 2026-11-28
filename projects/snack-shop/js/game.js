// 星期一零食铺 · 主逻辑
(() => {
  const $ = id => document.getElementById(id);
  const esc = Art.esc, by = Rules.byId;
  const rand = a => a[Math.floor(Math.random() * a.length)];
  const ENDLESS_PER_DAY = 4;
  const alIcons = al => al.map(a => ALLERGENS[a].icon).join('');
  const yuan = v => Rules.money(v);

  // ---------- 存档 ----------
  const SAVE_KEY = 'monday-snack-v1';
  const fresh = () => ({
    name: '', introDone: false, day: 1, orderIdx: 0, coins: 10, hearts: 0, served: 0, perfect: 0, slips: 0, todayEarn: 0, todayHearts: 0,
    calcMiss: 0, changeMiss: 0, unlocked: ITEMS.filter(i => i.unlock === 1).map(i => i.id), stock: Object.assign({}, DAYS[0].stock), memoSeen: 0,
    decorOwned: [], decorOn: [], gallery: [], sound: true, finished: false, endlessOrder: null, endlessDeals: null
  });
  let save = fresh();
  try { const s = JSON.parse(localStorage.getItem(SAVE_KEY)); if (s) save = Object.assign(fresh(), s); } catch (e) { /* 新存档 */ }
  const persist = () => { try { localStorage.setItem(SAVE_KEY, JSON.stringify(save)); } catch (e) { /* 忽略 */ } };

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
    alarm: () => [880, 660, 880, 660].forEach((f, i) => tone(f, 0.12, 'square', 0.05, i * 0.13)),
    coin: () => { tone(1568, 0.08, 'square', 0.04); tone(2093, 0.14, 'square', 0.04, 0.07); },
    reg: () => { tone(1046, 0.06, 'square', 0.05); tone(1568, 0.1, 'square', 0.05, 0.06); },
    bell: () => [1318, 1760].forEach((f, i) => tone(f, 0.5, 'sine', 0.07, i * 0.12))
  };

  // ---------- 通用 UI ----------
  let returnTo = 'scr-title';
  function show(id) { document.querySelectorAll('.screen').forEach(s => s.classList.toggle('active', s.id === id)); window.scrollTo(0, 0); }
  function toast(msg) { const t = $('toast'); t.textContent = msg; t.classList.add('show'); clearTimeout(toast.tm); toast.tm = setTimeout(() => t.classList.remove('show'), 2200); }
  function openModal(html) { $('modalCard').innerHTML = html; $('modalCard').scrollTop = 0; $('modal').classList.add('show'); }
  function closeModal() { $('modal').classList.remove('show'); }
  const onClose = (fn) => $('modalCard').querySelectorAll('[data-close]').forEach(b => b.onclick = () => { sfx.click(); closeModal(); if (fn) fn(); });
  $('modal').addEventListener('click', e => { if (e.target.id === 'modal' && !$('modal').dataset.lock) closeModal(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && $('modal').classList.contains('show') && !$('modal').dataset.lock) closeModal(); });
  function confetti() {
    for (let i = 0; i < 18; i++) {
      const p = document.createElement('div'); p.className = 'confetti'; p.textContent = rand(['🎉', '✨', '🍬', '🥤', '⭐']);
      p.style.left = Math.random() * 100 + 'vw'; p.style.animationDuration = 2.4 + Math.random() * 2 + 's'; p.style.animationDelay = Math.random() * 0.7 + 's';
      document.body.appendChild(p); setTimeout(() => p.remove(), 5500);
    }
  }
  document.querySelectorAll('[data-back]').forEach(b => b.addEventListener('click', () => { sfx.click(); if (returnTo === 'scr-shop') { show('scr-shop'); renderShop(); } else goTitle(); }));

  // ---------- 促销 ----------
  function todayDeals() {
    if (mode === 'free') return [];
    if (mode === 'story') return DEALS[save.day - 1] || [];
    return save.endlessDeals || [];
  }
  function dealBoardHtml() {
    const d = todayDeals();
    if (!d.length) return '<div class="deal-board none">📋 今日无促销</div>';
    const bits = d.map(x => x.type === 'save'
      ? `整单满 <b>${x.full}</b> 元减 <b>${x.cut}</b> 元`
      : `<b>${by(x.id).name}</b> ${x.type === 'half' ? '第二件半价' : '八折'}`).join('　');
    return `<div class="deal-board">📋 今日促销：${bits}</div>`;
  }

  // ---------- 标题页 ----------
  const rankOf = h => RANKS.slice().reverse().find(r => h >= r.min);
  function goTitle() {
    returnTo = 'scr-title';
    $('titleScene').innerHTML = Art.shop(save.decorOn, save.name);
    let status = '新店员，欢迎光临！';
    if (save.finished) status = `称号「${rankOf(save.hearts).name}」· 常备营业第 ${save.day - 7} 天`;
    else if (save.introDone) status = `第 ${save.day} 天 · 第 ${save.orderIdx + 1} 位客人在等你`;
    $('titleStatus').textContent = status;
    $('btnPlay').textContent = !save.introDone ? '💌 打开栗子姐姐的信' : save.finished ? '继续营业' : `开门营业 · 第 ${save.day} 天`;
    $('btnSound').textContent = save.sound ? '🔊' : '🔇';
    show('scr-title');
  }
  $('btnPlay').onclick = () => { sfx.click(); if (!save.introDone) startIntro(); else startShop(save.finished ? 'endless' : 'story'); };
  $('btnFree').onclick = () => { sfx.click(); startShop('free'); };
  $('btnBook').onclick = () => { sfx.click(); returnTo = 'scr-title'; renderBook(); };
  $('btnDecor').onclick = () => { sfx.click(); renderDecor(); };
  $('btnGallery').onclick = () => { sfx.click(); renderGallery(); };
  $('btnSound').onclick = () => { save.sound = !save.sound; persist(); $('btnSound').textContent = save.sound ? '🔊' : '🔇'; sfx.click(); };
  $('btnReset').onclick = () => {
    openModal(`<h2>从头开始？</h2><p>七天的故事、金币、装饰都会清空，作品集会保留。</p><div class="modal-actions"><button class="btn" data-close>再想想</button><button class="btn primary" id="mYes">确定重来</button></div>`);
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
      from: '栗子姐姐的信', pages, button: '写好了', onDone: () => {
        save.introDone = true; persist(); sfx.bell();
        showLetter({ from: '栗子姐姐的信', pages: [`好啦，${save.name}店长，开门营业吧！\n—— 在品鉴会想你的栗子姐姐`], button: '开门营业', onDone: () => startShop('story') });
      }
    });
  }

  // ---------- 订单 ----------
  function endlessText(o) {
    const B = RANDOM_BANK;
    if (o.items) {
      const list = Object.keys(o.items).map(id => {
        const it = by(id), n = o.items[id];
        return `${it.name} ${n}${it.unit}`;
      }).join('、');
      const bits = [`${rand(B.scene)}，给${o.to}买：${list}。`];
      if (o.allergy) bits.push(B.allergy[o.allergy[0]] + '！');
      if (o.budget) bits.push(`预算 ${o.budget} 块以内。`);
      bits.push(`喏，${o.pay} 块钱，找我要零钱。`);
      return bits.join('');
    }
    const bits = [`${rand(B.scene)}，帮我配一袋零食吧。`];
    if (o.allergy) bits.push(B.allergy[o.allergy[0]] + '，一点都不能有。');
    if (o.avoid) bits.push(B.avoid[o.avoid[0]] + '。');
    if (o.must) bits.push(B.must[o.must[0]] + '。');
    if (o.count) bits.push(`一共 ${o.count} 件。`);
    if (o.budget) bits.push(`预算 ${o.budget} 块以内。`);
    bits.push(`喏，${o.pay} 块钱。`);
    return bits.join('');
  }
  function currentOrder() {
    if (mode === 'story') return DAYS[save.day - 1].orders[save.orderIdx];
    if (mode === 'endless') {
      if (!save.endlessOrder) {
        const o = Rules.generate(save.unlocked, todayDeals());
        o.who = rand(RANDOM_BANK.who); o.to = rand(RANDOM_BANK.to);
        o.memo = o.items ? '照单拿货' : '帮忙配一袋';
        o.text = endlessText(o);
        save.endlessOrder = o; persist();
      }
      return save.endlessOrder;
    }
    return null;
  }
  function todayOrders() { return mode === 'story' ? DAYS[save.day - 1].orders : null; }
  function hintText(o) {
    const p = [];
    if (o.items) p.push(`清单：<b>${Object.keys(o.items).map(id => `${by(id).name}×${o.items[id]}`).join('、')}</b>（散称 1 份 = 50 克）`);
    if (o.count != null) p.push(`一共 <b>${o.count} 件</b>`);
    if (o.allergy) p.push(`不能含：<b>${o.allergy.map(a => ALLERGENS[a].icon + ALLERGENS[a].name).join('、')}</b>`);
    if (o.avoid) p.push(`不要：<b>${o.avoid.map(g => GROUPS[g].name).join('、')}</b>`);
    if (o.must) p.push(`一定要有：<b>${o.must.map(g => GROUPS[g].name).join('、')}</b>`);
    if (o.budget != null) p.push(`预算：应付 <b>≤ ${o.budget} 元</b>（含促销）`);
    if (o.pay) p.push(`客人给了 <b>${o.pay} 元</b>，结账时先心算应付，再找零`);
    const d = todayDeals();
    if (d.length) p.push(`今日促销：${d.map(x => x.type === 'save' ? `满 ${x.full} 减 ${x.cut}` : `${by(x.id).name}${x.type === 'half' ? '第二件半价' : '八折'}`).join('；')}`);
    return p.join('<br>');
  }

  // ---------- 店内 ----------
  let mode = 'story', hintUsed = false, tab = 'salty';
  let bag = {};
  let miss = { calc: 0, change: 0 };
  const blank = () => ({});
  const stockLeft = id => {
    if (mode === 'free' || mode === 'endless') return 99;
    const cap = save.stock[id];
    return cap == null ? 99 : cap - (bag[id] || 0);
  };

  function startShop(m) {
    mode = m; bag = blank(); hintUsed = false; tab = 'salty'; miss = { calc: 0, change: 0 }; returnTo = 'scr-shop';
    if (m === 'endless' && !save.endlessDeals) {
      const pool = save.unlocked;
      const d = [{ id: rand(pool), type: rand(['half', 'off20']) }];
      if (Math.random() < 0.6) d.push({ type: 'save', full: 30, cut: 5 });
      save.endlessDeals = d; persist();
    }
    if (m !== 'free') {
      const len = m === 'story' ? DAYS[save.day - 1].orders.length : ENDLESS_PER_DAY;
      if (save.orderIdx >= len) { endedDay = save.day; endDay(null); return; }
    }
    show('scr-shop'); renderShop(true);
    if (m !== 'free' && save.orderIdx === 0 && save.memoSeen !== save.day) { save.memoSeen = save.day; persist(); setTimeout(memoModal, 250); }
  }
  function renderShop(first) {
    const o = currentOrder();
    $('coinNum').textContent = save.coins; $('heartNum').textContent = save.hearts;
    $('btnMemo').style.display = mode === 'free' ? 'none' : '';
    if (mode === 'free') { $('shopTitle').textContent = '🎨 自由配搭'; $('shopProgress').textContent = '不限预算，随便搭配'; }
    else if (mode === 'story') { $('shopTitle').textContent = `第 ${save.day} 天`; $('shopProgress').textContent = `客人 ${save.orderIdx + 1} / ${DAYS[save.day - 1].orders.length}`; }
    else { $('shopTitle').textContent = `常备营业 · 第 ${save.day - 7} 天`; $('shopProgress').textContent = `客人 ${save.orderIdx + 1} / ${ENDLESS_PER_DAY}`; }
    renderCustomer(o, first); renderStage(); renderShelf();
    if (first && mode !== 'free') sfx.bell();
  }
  function renderCustomer(o, first) {
    const p = $('customerPanel');
    if (!o) {
      p.innerHTML = `<div class="who"><div class="avatar">🎨</div><div><b>自由配搭</b><small>没有客人，没有预算</small></div></div>
        <div class="bubble">想配什么就配什么！给自己、给家人、给朋友配一袋零食，起个名字收进作品集。也可以练一练：家里几个人？谁不能吃什么？预算多少？</div>
        <input class="name-input" id="workName" maxlength="12" placeholder="给这袋零食起个名字">
        <div class="hint-row"><button class="btn small" id="goBook">📖 翻手册</button></div>`;
      $('goBook').onclick = () => { sfx.click(); returnTo = 'scr-shop'; renderBook(); };
      return;
    }
    const who = PEOPLE[o.who];
    p.innerHTML = `<div class="who"><div class="avatar${first ? ' bounce' : ''}">${who.avatar}</div><div><b>${who.name}</b><small>${who.role}</small></div></div>
      <div class="bubble">${esc(o.text)}</div>
      ${o.free ? '' : `<div class="facts"><span class="fact">给了 ${o.pay} 元</span></div>`}
      <div class="hintbox${hintUsed || o.free ? ' show' : ''}" id="hintBox">${o.free ? '这一袋没有标准答案，配你自己最想吃的吧。' : hintText(o)}</div>
      <div class="hint-row">${o.free ? '' : `<button class="btn small" id="btnHint" ${hintUsed ? 'disabled' : ''}>📝 看小纸条${hintUsed ? '' : '（小费减半）'}</button>`}<button class="btn small" id="goBook">📖 翻手册</button></div>`;
    if ($('btnHint')) $('btnHint').onclick = () => { hintUsed = true; sfx.click(); renderCustomer(o); };
    $('goBook').onclick = () => { sfx.click(); returnTo = 'scr-shop'; renderBook(); };
  }
  function renderStage() {
    $('dealBoard').innerHTML = dealBoardHtml();
    $('bagBox').innerHTML = Art.bag(bag);
    const ids = Object.keys(bag).filter(id => bag[id] > 0);
    const cnt = Rules.countOf(bag);
    let bill = '';
    if (ids.length) {
      bill = ids.map(id => {
        const it = by(id), d = todayDeals().find(x => x.id === id);
        const per = it.cat === 'bulk' ? `${it.price}元/份(50g)` : `${it.price}元`;
        return `<div class="bill-row${d ? ' deal' : ''}"><span>${it.name}</span><span>×${bag[id]}</span><span>${yuan(it.price * bag[id])} 元</span>${d ? `<i>${d.type === 'half' ? '第二件半价' : '八折'}</i>` : ''}</div>`;
      }).join('') + `<div class="bill-sum"><span>共 ${cnt} 件</span><span>原价 ${yuan(Object.keys(bag).reduce((s, id) => s + by(id).price * bag[id], 0))} 元</span></div>
      <div class="bill-note">💡 折后应付自己算，结账时见分晓</div>`;
    } else { bill = '<div class="bill-note">先从右边货架上拿零食，清单会显示在这里</div>'; }
    $('billLine').innerHTML = bill;
    $('btnCheckout').textContent = mode === 'free' ? '🖼️ 收进作品集' : (cnt ? '💰 结账' : '💰 结账');
    $('miniText').innerHTML = `🛍️ ${cnt} 件 · 原价 ${yuan(Object.keys(bag).reduce((s, id) => s + by(id).price * bag[id], 0))} 元`;
  }
  function changed() { renderStage(); renderShelf(); const b = $('bagBox'); b.classList.remove('pop'); void b.offsetWidth; b.classList.add('pop'); }
  function renderShelf() {
    $('tabs').innerHTML = Object.keys(CATS).map(c => `<button class="tab${tab === c ? ' on' : ''}" data-tab="${c}">${CATS[c]}</button>`).join('');
    $('tabs').querySelectorAll('[data-tab]').forEach(b => b.onclick = () => { tab = b.dataset.tab; sfx.click(); renderShelf(); });
    $('shelf').innerHTML = ITEMS.filter(i => i.cat === tab).map(it => {
      const open = save.unlocked.includes(it.id) || (mode === 'free' && save.finished);
      if (!open) return `<div class="card locked">${Art.icon(it.id, 44)}<span class="nm">？？？</span><span class="meta">第 ${it.unlock} 天上架</span></div>`;
      const n = bag[it.id] || 0;
      const d = todayDeals().find(x => x.id === it.id);
      const left = stockLeft(it.id);
      const capped = mode === 'story' && save.stock[it.id] != null;
      return `<div class="card${n ? ' on' : ''}" data-it="${it.id}">
        ${d ? `<span class="deal-tag">${d.type === 'half' ? '第2件半价' : '8折'}</span>` : ''}
        ${capped ? `<span class="stock${left <= 0 ? ' zero' : ''}">剩 ${left}</span>` : ''}
        <button class="info" data-i="${it.id}" title="看介绍">?</button>
        ${Art.icon(it.id, 44)}<span class="nm">${it.name}</span>
        <span class="meta">${it.cat === 'bulk' ? `${it.price} 元/50g` : `${it.price} 元/${it.unit}`}</span>
        <span class="als">${alIcons(it.al) || '无过敏原'}</span>
        <div class="qty">
          <button class="qb" data-m="${it.id}">−</button>
          <b class="qv">${n}</b>
          <button class="qb" data-p="${it.id}">＋</button>
        </div></div>`;
    }).join('');
    $('shelf').querySelectorAll('[data-p]').forEach(b => b.onclick = e => { e.stopPropagation(); pick(b.dataset.p, 1); });
    $('shelf').querySelectorAll('[data-m]').forEach(b => b.onclick = e => { e.stopPropagation(); pick(b.dataset.m, -1); });
    $('shelf').querySelectorAll('[data-it]').forEach(c => c.addEventListener('click', e => { if (!e.target.closest('.qb') && !e.target.closest('.info')) pick(c.dataset.it, 1); }));
    $('shelf').querySelectorAll('[data-i]').forEach(b => b.onclick = e => { e.stopPropagation(); itemModal(b.dataset.i); });
  }
  function pick(id, dn) {
    const n = (bag[id] || 0) + dn;
    if (n < 0) return;
    if (dn > 0 && stockLeft(id) <= 0) { toast(`今天的${by(id).name}卖完了`); sfx.meh(); return; }
    if (n === 0) delete bag[id]; else bag[id] = n;
    dn > 0 ? sfx.add() : sfx.remove();
    changed();
  }
  $('btnClear').onclick = () => { bag = blank(); sfx.remove(); changed(); };
  $('shopBack').onclick = () => { sfx.click(); goTitle(); };
  $('btnMemo').onclick = () => { sfx.click(); memoModal(); };
  $('miniGo').onclick = () => $('stagePanel').scrollIntoView({ behavior: 'smooth', block: 'start' });

  function itemModal(id) {
    const it = by(id);
    openModal(`<div style="text-align:center">${Art.icon(id, 96)}</div><h2 style="text-align:center">${it.name}</h2>
      <p style="text-align:center"><span class="tag">${CATS[it.cat]}</span><span class="tag">${it.cat === 'bulk' ? `${it.price} 元 / 50 克` : `${it.price} 元 / ${it.unit}`}</span>${it.tags ? `<span class="tag">${it.tags.includes('spicy') ? '辣' : it.tags.includes('meat') ? '荤' : '冰的'}</span>` : ''}</p>
      <p style="margin-top:8px"><b>过敏原：</b>${it.al.length ? it.al.map(a => ALLERGENS[a].icon + ALLERGENS[a].name).join('、') : '没有'}</p>
      <p style="margin-top:8px;color:var(--soft);font-size:14px">🍬 ${it.fact}</p>
      <div class="modal-actions"><button class="btn" data-close>关上</button></div>`);
    onClose();
  }
  function memoModal() {
    const list = todayOrders();
    const rows = list ? list.map((o, i) => `<li class="${i < save.orderIdx ? 'done' : i === save.orderIdx ? 'now' : ''}"><span class="av">${PEOPLE[o.who].avatar}</span><span><b>${PEOPLE[o.who].name}</b>　${o.memo}</span></li>`).join('')
      : `<li class="now"><span class="av">📮</span><span>常备营业的客人都是临时上门的，没有预订。</span></li>`;
    const st = save.stock;
    const stockRow = mode === 'story' && Object.keys(st).length
      ? `<p class="sub" style="text-align:center;margin-bottom:6px">今天限量（用完就没了）</p><div class="stock-row">${Object.keys(st).map(id => `<span>${by(id).name} × ${st[id]}</span>`).join('')}</div>`
      : '';
    openModal(`<h2>📅 ${mode === 'story' ? `第 ${save.day} 天` : '今天'}的预订本</h2><ul class="memo-list">${rows}</ul>
      ${dealBoardHtml().replace('deal-board', 'deal-board inline')}
      ${stockRow}
      ${mode === 'story' ? '<p class="sub" style="margin-top:10px">提示：先看看谁“非要不可”，限量零食提前留好。</p>' : ''}
      <div class="modal-actions"><button class="btn primary" data-close>知道了</button></div>`);
    onClose();
  }

  // ---------- 结账 ----------
  $('btnCheckout').onclick = () => {
    if (!Rules.countOf(bag)) { toast('袋子还空着呢'); return; }
    if (mode === 'free') { saveWork(($('workName').value || '').trim() || '我的一袋零食'); return; }
    const o = currentOrder();
    if (o.free) { deliverResult(); return; }
    startCheckout();
  };
  function billHtml(bagData, deals) {
    const rows = Object.keys(bagData).filter(id => bagData[id] > 0).map(id => {
      const it = by(id), d = (deals || []).find(x => x.id === id);
      const orig = it.price * bagData[id], real = Rules.lineTotal(id, bagData[id], deals);
      return `<div class="bill-row"><span>${it.name} ×${bagData[id]}</span><span>${d ? `<s>${yuan(orig)}</s> <b>${yuan(real)}</b>` : yuan(orig)} 元${d ? `<i>${d.type === 'half' ? '第二件半价' : '八折'}</i>` : ''}</span></div>`;
    }).join('');
    const save = (deals || []).find(x => x.type === 'save');
    return `<div class="bill-card">${rows}${save ? `<div class="bill-row save"><span>满 ${save.full} 减 ${save.cut}</span><span>− ${save.cut} 元</span></div>` : ''}</div>`;
  }
  function startCheckout() {
    const deals = todayDeals();
    const t = Rules.total(bag, deals);
    const o = currentOrder();
    $('modal').dataset.lock = '1';
    // 诱饵答案
    const wrongs = [];
    const noSaveSum = (() => { let s = 0; Object.keys(bag).forEach(id => s += Rules.lineTotal(id, bag[id], deals)); return Rules.money(s); })();
    const noDealSum = Rules.money(Object.keys(bag).reduce((s, id) => s + by(id).price * bag[id], 0));
    if (t.saved && Math.abs(noSaveSum - t.sum) > 0.01) wrongs.push(noSaveSum);
    const hasDeal = deals.some(d => d.id && Object.keys(bag).includes(d.id));
    if (hasDeal && Math.abs(noDealSum - t.sum) > 0.01) wrongs.push(noDealSum);
    while (wrongs.length < 2) {
      const w = Rules.money(t.sum + rand([0.5, 1, 2, -0.5, -1]));
      if (Math.abs(w - t.sum) > 0.01 && !wrongs.includes(w)) wrongs.push(w);
    }
    const opts = [Rules.money(t.sum), wrongs[0], wrongs[1]].sort(() => Math.random() - 0.5);
    let tried = 0;
    const draw = () => {
      openModal(`<h2>💰 结账 · 第一步：心算</h2>
        <p class="sub">把每样的价钱算出来，促销单独算，再看满减。客人应该付多少？</p>
        ${billHtml(bag, deals)}
        <div class="calc-opts">${opts.map(v => `<button class="btn calc-btn" data-v="${v}">${v} 元</button>`).join('')}</div>
        <p class="sub" id="calcTip" style="text-align:center;min-height:22px"></p>`);
      document.querySelectorAll('.calc-btn').forEach(b => b.onclick = () => {
        const v = +b.dataset.v;
        if (Math.abs(v - t.sum) < 0.01) { sfx.reg(); miss.calc += tried; changeStep(t, o); return; }
        tried++;
        if (tried >= 2) {
          miss.calc += tried;
          $('calcTip').innerHTML = `答案是 <b>${Rules.money(t.sum)} 元</b>。看看小票想想哪一步漏了，下次先在心里过一遍～`;
          document.querySelectorAll('.calc-btn').forEach(x => x.disabled = true);
          setTimeout(() => changeStep(t, o), 1600);
          return;
        }
        $('calcTip').textContent = '嗯？再想想：促销和满减都算进去了吗？';
        sfx.meh();
      });
    };
    draw();
  }
  function changeStep(t, o) {
    const change = Rules.money(r1(o.pay - t.sum));
    let picked = 0;
    const COINS = [10, 5, 2, 1, 0.5, 0.1];
    const draw = (msg) => {
      openModal(`<h2>💰 结账 · 第二步：找零</h2>
        <p class="sub">应付 <b>${Rules.money(t.sum)} 元</b>，客人给了你 <b>${o.pay} 元</b>。请把找零点给客人。</p>
        ${billHtml(bag, todayDeals())}
        <div class="change-panel">
          <div class="coin-row">${COINS.map(c => `<button class="coin" data-c="${c}">${Rules.money(c)}<small>元</small></button>`).join('')}</div>
          <div class="change-plate">找零盘：<b id="plateVal">${Rules.money(picked)}</b> 元
            <button class="btn small" id="plateClear">倒回去</button></div>
          ${msg ? `<p class="sub" style="color:#c0474f;text-align:center">${msg}</p>` : ''}
          <button class="btn primary" id="plateOk">✅ 递给客人</button>
        </div>`);
      document.querySelectorAll('.coin').forEach(b => b.onclick = () => { picked = r1(picked + +b.dataset.c); sfx.coin(); draw(); });
      $('plateClear').onclick = () => { picked = 0; sfx.remove(); draw(); };
      $('plateOk').onclick = () => {
        if (Math.abs(picked - change) < 0.011) { sfx.reg(); miss.change += 0; deliverResult(t); return; }
        miss.change++;
        if (miss.change >= 3) {
          openModal(`<h2>😅 差点看错</h2><p>应找零 <b>${change} 元</b>。栗子姐姐说过：找零前先把“应付”在心里再过一遍。这次姐姐帮你点好了，下不为例哦。</p>
            <div class="modal-actions"><button class="btn primary" id="cGo">知道了</button></div>`);
          $('cGo').onclick = () => deliverResult(t);
          return;
        }
        picked = 0; sfx.meh(); draw(`找零好像不对，重新点一遍。想想：给了 ${o.pay} 元，应付 ${Rules.money(t.sum)} 元`);
      };
    };
    draw();
  }
  const r1 = v => Math.round(v * 10) / 10;

  // ---------- 交付 ----------
  let lastWasEndOfDay = false, endedDay = 0;
  function deliverResult(t) {
    const o = currentOrder(), who = PEOPLE[o.who];
    const res = Rules.check(o, bag, todayDeals());
    const hearts = res.hearts;
    const t2 = t || Rules.total(bag, todayDeals());
    document.querySelectorAll('.confetti').forEach(el => el.remove());
    // 收入
    let pay = 0, tip = 0;
    if (!o.free) {
      pay = res.fatal ? 0 : Math.min(t2.sum, o.pay);
      tip = res.fatal ? 0 : hearts === 3 ? 5 + save.decorOn.length + (miss.calc === 0 && miss.change === 0 ? 4 : 0) : hearts === 2 ? 2 : 0;
      if (hintUsed) tip = Math.floor(tip / 2);
      tip = Math.max(0, tip - miss.calc * 2 - miss.change);
    }
    const cost = o.free ? 0 : r1(Math.round(t2.sum * 0.6 * 10) / 10);
    let earn = o.free ? 0 : r1(pay - cost + tip);
    earn = Math.max(earn, -save.coins);
    // 扣库存
    if (mode === 'story') Object.keys(bag).forEach(id => { if (save.stock[id] != null) save.stock[id] = Math.max(0, save.stock[id] - bag[id]); });
    save.coins += earn; save.hearts += hearts; save.served++; save.todayEarn += earn; save.todayHearts += hearts;
    if (res.fails === 0) save.perfect++;
    if (res.fatal) save.slips++;
    const done = JSON.parse(JSON.stringify(bag));
    advance(); persist();
    if (res.fatal) sfx.alarm(); else if (res.fails === 0) { sfx.good(); confetti(); } else if (res.fails === 1) sfx.ok(); else sfx.meh();
    setTimeout(sfx.coin, 450);
    const sayLine = res.fatal ? '等一下！这里面有不能吃的东西！我不能拿走。'
      : res.fails === 0 ? (o.happy || '一分不差！谢谢你，小店长！')
      : res.fails === 1 ? '嗯……好像有一样不太对。' : '唔……这袋跟我说的不一样啊。';
    const moneyLine = o.free ? '姐姐请客：🆓 这一袋送给你啦'
      : res.fatal ? `这袋没法卖：材料倒贴 🪙 −${cost}`
      : `收银 ${pay}${miss.calc || miss.change ? '（收银台小失误）' : '（心算全对）'} − 本钱 ${cost} + 小费 ${tip} = 🪙 ${earn >= 0 ? '+' : ''}${earn}`;
    $('modal').dataset.lock = '1';
    openModal(`<div class="who"><div class="avatar bounce">${who.avatar}</div><div><b>${who.name}</b><div style="font-size:15px">“${esc(sayLine)}”</div></div></div>
      <div class="hearts">${[0, 1, 2].map(i => `<span style="animation-delay:${i * 0.15}s">${i < hearts ? '💗' : '🤍'}</span>`).join('')}</div>
      <div style="max-width:260px;margin:0 auto">${Art.bag(done)}</div>
      <ul class="checks">${res.checks.map(c => `<li class="${c.ok ? '' : c.fatal ? 'fatal' : 'no'}">${c.ok ? '✅' : c.fatal ? '⚠️' : '❌'} ${esc(c.text)}</li>`).join('')}</ul>
      ${res.fatal ? '<p class="sub" style="text-align:center">姐姐说过：过敏原是小卖部最不能马虎的事。递出去之前，先把“不能吃”的找出来。</p>' : ''}
      <div class="money-line">${moneyLine}</div>
      <div class="modal-actions"><button class="btn" id="mKeep">🖼️ 收藏这一袋</button><button class="btn primary" id="mNext">${lastWasEndOfDay ? '打烊啦' : '下一位客人'}</button></div>`);
    $('mKeep').onclick = () => { addGallery(o.free ? '给自己的一袋' : `给${who.name}的一袋`, done); $('mKeep').disabled = true; $('mKeep').textContent = '已收藏'; };
    $('mNext').onclick = () => { delete $('modal').dataset.lock; closeModal(); if (lastWasEndOfDay) endDay(done); else startShop(mode); };
  }
  function advance() {
    endedDay = save.day; save.orderIdx++;
    if (mode === 'endless') save.endlessOrder = null;
    const len = mode === 'story' ? DAYS[save.day - 1].orders.length : ENDLESS_PER_DAY;
    lastWasEndOfDay = save.orderIdx >= len;
  }
  function endDay(lastBag) {
    const d = endedDay, earn = save.todayEarn, hearts = save.todayHearts;
    const nextDay = () => {
      save.day = d + 1; save.orderIdx = 0; save.todayEarn = 0; save.todayHearts = 0;
      if (d + 1 <= 7) save.stock = Object.assign({}, DAYS[d].stock);
      persist();
    };
    const summary = `<p style="margin-top:10px;font-size:14px;color:var(--soft)">今天收获：💗 ${hearts} · 🪙 ${earn}</p>`;
    if (mode === 'story' && d < 7) {
      const L = LETTERS[d - 1];
      L.unlock.forEach(id => { if (!save.unlocked.includes(id)) save.unlocked.push(id); });
      nextDay(); sfx.bell();
      const extra = summary + (L.unlock.length ? `<div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap;margin-top:10px">${L.unlock.map(id => `<div style="text-align:center;width:72px">${Art.icon(id, 48)}<div style="font-size:12px">${by(id).name}</div></div>`).join('')}</div>` : '');
      showLetter({ from: `第 ${d} 天打烊 · 栗子姐姐从品鉴会寄来的明信片`, pages: [{ text: L.text, extra }], button: `迎接第 ${d + 1} 天`, onDone: () => startShop('story') });
    } else if (mode === 'story') {
      save.finished = true; nextDay();
      const rk = rankOf(save.hearts);
      sfx.good(); confetti();
      showLetter({
        from: '栗子姐姐',
        pages: [
          { text: `${save.name}，这七天你接待了 ${save.served} 位客人，收获 ${save.hearts} 颗爱心，其中 ${save.perfect} 单一次没错。${save.slips ? `有 ${save.slips} 次差点让客人碰到过敏原——下次要更小心哦。` : '而且一次都没让客人碰到过敏原，太棒了！'}`,
            extra: lastBag ? `<div style="max-width:260px;margin:8px auto">${Art.bag(lastBag)}</div><p style="text-align:center;font-size:13px;color:var(--soft)">你给自己配的一袋</p>` : '' },
          { text: `街坊们给你起了一个称号：「${rk.name}」。${rk.desc}`, extra: '<div style="text-align:center;font-size:48px">🏅</div>' },
          { text: '品鉴会上我拿了个“最佳新人奖”，可我觉得，你这七天比我厉害多了：零食的价钱可以背下来，可是“把账算清、把零找对、把每句话听懂”，是最难学的本事。\n以后放学常来，店里上新了给你留着。\n—— 爱你的栗子姐姐' }
        ],
        button: '回到店门口', onDone: goTitle
      });
    } else {
      nextDay();
      save.endlessDeals = null; save.stock = {};
      openModal(`<h2>今天打烊啦 🌙</h2><p>常备营业第 ${d - 7} 天结束。</p>${summary}<div class="modal-actions"><button class="btn" id="mHome">回到门口</button><button class="btn primary" id="mGo">继续营业</button></div>`);
      $('mHome').onclick = () => { closeModal(); goTitle(); };
      $('mGo').onclick = () => { closeModal(); startShop('endless'); };
    }
  }

  // ---------- 作品集 ----------
  function addGallery(name, b) {
    save.gallery.unshift({ name, b, t: Date.now() });
    if (save.gallery.length > 40) save.gallery.pop();
    persist(); toast('已收进作品集 🖼️');
  }
  function saveWork(name) { addGallery(name, JSON.parse(JSON.stringify(bag))); sfx.good(); bag = blank(); changed(); if ($('workName')) $('workName').value = ''; }
  function renderGallery() {
    $('galCount').textContent = `${save.gallery.length} 件作品`;
    $('galGrid').innerHTML = save.gallery.length ? save.gallery.map((g, i) => {
      const d = new Date(g.t);
      return `<div class="gal-card">${Art.bag(g.b)}<b>${esc(g.name)}</b><small>${Rules.countOf(g.b)} 件 · ${d.getMonth() + 1}月${d.getDate()}日</small><div style="margin-top:6px"><button class="btn small" data-del="${i}">删除</button></div></div>`;
    }).join('') : '<div class="empty-tip" style="grid-column:1/-1">还没有作品哦。结账之后点“收藏这一袋”，或者去“自由配搭”配一袋吧！</div>';
    $('galGrid').querySelectorAll('[data-del]').forEach(b => b.onclick = () => { save.gallery.splice(+b.dataset.del, 1); persist(); renderGallery(); });
    returnTo = 'scr-title'; show('scr-gallery');
  }

  // ---------- 手册 ----------
  function renderBook() {
    const open = ITEMS.filter(i => save.unlocked.includes(i.id));
    $('bookCount').textContent = `已解锁 ${open.length} / ${ITEMS.length}`;
    $('bookTables').innerHTML = `
      <div class="tcard"><h3>促销算法</h3><table>
        <tr><td>第二件半价</td><td>第 1 件全价，从第 2 件起每件半价</td></tr>
        <tr><td>八折</td><td>每件价钱 × 0.8</td></tr>
        <tr><td>满减</td><td>整单折后满额才减</td></tr></table>
        <p class="sub" style="font-size:12px;margin-top:6px">应付 = 每样的折后价加起来，再看满减。小票只显示原价，折后要自己心算。</p></div>
      <div class="tcard"><h3>散称区</h3><table>
        <tr><td>1 份</td><td>50 克</td></tr>
        <tr><td>称 100 克</td><td>拿 2 份，单价 × 2</td></tr>
        <tr><td>称 150 克</td><td>拿 3 份，单价 × 3</td></tr></table>
        <p class="sub" style="font-size:12px;margin-top:6px">客人说“称 N 克”，先想清楚是几个 50 克。</p></div>
      <div class="tcard"><h3>过敏原</h3><table>${Object.keys(ALLERGENS).map(a => `<tr><td>${ALLERGENS[a].icon} ${ALLERGENS[a].name}</td><td style="font-size:12.5px">${ITEMS.filter(i => i.al.includes(a) && save.unlocked.includes(i.id)).map(i => i.name).join('、') || '—'}</td></tr>`).join('')}</table>
        <p class="sub" style="font-size:12px;margin-top:6px">客人不会直说“过敏原”：“喝牛奶肚子疼”“吃素”“不能吃小麦”……都要想一想。</p></div>`;
    $('bookItems').innerHTML = Object.keys(CATS).map(c => `<div class="section-title">${CATS[c]}</div><div class="book-grid">${ITEMS.filter(i => i.cat === c).map(it => save.unlocked.includes(it.id)
      ? `<div class="book-card" data-b="${it.id}">${Art.icon(it.id, 54)}<div class="tx"><b>${it.name}</b><div><span class="tag">${it.cat === 'bulk' ? `${it.price} 元/50g` : `${it.price} 元`}</span>${alIcons(it.al) || '无过敏原'}</div><p>${it.fact.slice(0, 30)}…</p></div></div>`
      : `<div class="book-card" style="opacity:.5;cursor:default">${Art.icon(it.id, 54)}<div class="tx"><b>？？？</b><p>第 ${it.unlock} 天上架</p></div></div>`).join('')}</div>`).join('');
    $('bookItems').querySelectorAll('[data-b]').forEach(c => c.onclick = () => itemModal(c.dataset.b));
    show('scr-book');
  }

  // ---------- 装饰 ----------
  function renderDecor() {
    $('decorCoins').textContent = save.coins;
    $('decorScene').innerHTML = Art.shop(save.decorOn, save.name);
    $('decorGrid').innerHTML = DECOR.map(d => {
      const own = save.decorOwned.includes(d.id), on = save.decorOn.includes(d.id);
      return `<div class="decor-card"><div class="ic">${d.icon}</div><b>${d.name}</b><p>${d.desc}</p>
        ${own ? `<button class="btn small${on ? ' mint' : ''}" data-tg="${d.id}">${on ? '已摆上 ✓' : '摆出来'}</button>` : `<button class="btn small primary" data-buy="${d.id}">🪙 ${d.cost} 购买</button>`}</div>`;
    }).join('');
    $('decorGrid').querySelectorAll('[data-buy]').forEach(b => b.onclick = () => {
      const d = DECOR.find(x => x.id === b.dataset.buy);
      if (save.coins < d.cost) { toast('金币还不够，多算对几笔账吧'); sfx.meh(); return; }
      save.coins -= d.cost; save.decorOwned.push(d.id); save.decorOn.push(d.id); persist(); sfx.coin(); toast(`${d.name}摆好啦！`); renderDecor();
    });
    $('decorGrid').querySelectorAll('[data-tg]').forEach(b => b.onclick = () => {
      const id = b.dataset.tg; save.decorOn = save.decorOn.includes(id) ? save.decorOn.filter(x => x !== id) : [...save.decorOn, id];
      persist(); sfx.click(); renderDecor();
    });
    returnTo = 'scr-title'; show('scr-decor');
  }

  window.addEventListener('beforeunload', persist);
  goTitle();
})();
