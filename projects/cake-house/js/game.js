// 星期六蛋糕房 · 主逻辑
(() => {
  const $ = id => document.getElementById(id);
  const esc = Art.esc, by = Rules.byId;
  const rand = a => a[Math.floor(Math.random() * a.length)];
  const ENDLESS_PER_DAY = 4, ENDLESS_STOCK = { strawberry: 5, mango: 5, blueberry: 5 };
  const alIcons = al => al.map(a => ALLERGENS[a].icon).join('');

  // ---------- 存档 ----------
  const SAVE_KEY = 'saturday-cake-v1';
  const fresh = () => ({
    name: '', introDone: false, day: 1, orderIdx: 0, coins: 10, hearts: 0, served: 0, perfect: 0, slips: 0, todayEarn: 0, todayHearts: 0,
    unlocked: ITEMS.filter(i => i.unlock === 1).map(i => i.id), stock: Object.assign({}, DAYS[0].stock), memoSeen: 0,
    decorOwned: [], decorOn: [], gallery: [], sound: true, finished: false, endlessOrder: null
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
    add: () => { tone(880, 0.1, 'triangle'); tone(1320, 0.08, 'sine', 0.05, 0.05); },
    remove: () => tone(440, 0.12, 'triangle', 0.1),
    click: () => tone(660, 0.06, 'sine', 0.07),
    good: () => [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.28, 'triangle', 0.12, i * 0.09)),
    ok: () => [523, 587, 659].forEach((f, i) => tone(f, 0.22, 'triangle', 0.1, i * 0.1)),
    meh: () => [440, 392].forEach((f, i) => tone(f, 0.25, 'triangle', 0.1, i * 0.14)),
    alarm: () => [880, 660, 880, 660].forEach((f, i) => tone(f, 0.12, 'square', 0.05, i * 0.13)),
    coin: () => { tone(1568, 0.08, 'square', 0.04); tone(2093, 0.14, 'square', 0.04, 0.07); },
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
      const p = document.createElement('div'); p.className = 'confetti'; p.textContent = rand(['🎉', '✨', '🍓', '🧁', '⭐']);
      p.style.left = Math.random() * 100 + 'vw'; p.style.animationDuration = 2.4 + Math.random() * 2 + 's'; p.style.animationDelay = Math.random() * 0.7 + 's';
      document.body.appendChild(p); setTimeout(() => p.remove(), 5500);
    }
  }
  document.querySelectorAll('[data-back]').forEach(b => b.addEventListener('click', () => { sfx.click(); if (returnTo === 'scr-shop') { show('scr-shop'); renderShop(); } else goTitle(); }));

  // ---------- 标题页 ----------
  const rankOf = h => RANKS.slice().reverse().find(r => h >= r.min);
  function goTitle() {
    returnTo = 'scr-title';
    $('titleScene').innerHTML = Art.shop(save.decorOn, save.name);
    let status = '新店长，欢迎光临！';
    if (save.finished) status = `称号「${rankOf(save.hearts).name}」· 无尽营业第 ${save.day - 7} 天`;
    else if (save.introDone) status = `第 ${save.day} 天 · 第 ${save.orderIdx + 1} 位客人在等你`;
    $('titleStatus').textContent = status;
    $('btnPlay').textContent = !save.introDone ? '💌 打开姑姑的信' : save.finished ? '继续营业' : `开门营业 · 第 ${save.day} 天`;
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
      from: '小麦姑姑的信', pages, button: '写好了', onDone: () => {
        save.introDone = true; persist(); sfx.bell();
        showLetter({ from: '小麦姑姑的信', pages: [`好啦，${save.name}店长，开门营业吧！\n—— 在巴黎想你的姑姑`], button: '开门营业', onDone: () => startShop('story') });
      }
    });
  }

  // ---------- 订单 ----------
  function sayEndless(o) {
    const B = RANDOM_BANK, bits = [`我想给${o.to}订个蛋糕，一共 ${o.ppl} 个人吃。`];
    if (o.allergy) bits.push(`${B.allergy[o.allergy[0]]}，一点都不能有。`);
    if (o.sweet != null) bits.push(`${B.sweet[o.sweet]}。`);
    if (o.color) bits.push(`颜色${B.color[o.color]}。`);
    if (o.must) bits.push(`一定要有${GROUPS[o.must[0]].name}！`);
    if (o.candle) bits.push(`TA 今年 ${o.candle} 岁，蜡烛就插岁数。`);
    if (o.mood) bits.push(`最好${B.mood[o.mood]}。`);
    bits.push(`预算 ${o.budget} 元。`);
    return bits.join('');
  }
  function currentOrder() {
    if (mode === 'story') return DAYS[save.day - 1].orders[save.orderIdx];
    if (mode === 'endless') {
      if (!save.endlessOrder) {
        const o = Rules.generate(save.unlocked);
        o.who = rand(RANDOM_BANK.who); o.to = rand(RANDOM_BANK.to); o.memo = `给${o.to}的蛋糕`; o.text = sayEndless(o);
        save.endlessOrder = o; persist();
      }
      return save.endlessOrder;
    }
    return null;
  }
  function todayOrders() {
    if (mode === 'story') return DAYS[save.day - 1].orders;
    return null;
  }
  function hintText(o) {
    const p = [`<b>${o.ppl} 个人</b> → ${SIZES[o.size].name}（${SIZES[o.size].ppl.join('–')} 人）`];
    if (o.allergy) p.push(`不能含：<b>${o.allergy.map(a => ALLERGENS[a].icon + ALLERGENS[a].name).join('、')}</b>`);
    if (o.sweet != null) p.push(`甜度：<b>${LEVELS[o.sweet].name}</b>（${LEVELS[o.sweet].max > 50 ? LEVELS[o.sweet].min + ' 以上' : LEVELS[o.sweet].min + '–' + LEVELS[o.sweet].max}）`);
    if (o.must) p.push(`一定要有：<b>${o.must.map(g => GROUPS[g].name).join('、')}</b>`);
    if (o.color) p.push(`颜色：<b>${COLORS[o.color].name}</b>（看最外层的奶油，裸蛋糕看蛋糕胚）`);
    if (o.candle != null) p.push(o.candle === 0 ? '<b>不要蜡烛</b>' : `数字蜡烛：<b>${o.candle}</b>`);
    if (o.avoid) p.push(`不要：<b>${o.avoid.map(id => by(id).name).join('、')}</b>`);
    if (o.avoidGroups) p.push(`不要：<b>${o.avoidGroups.map(g => GROUPS[g].name).join('、')}</b>`);
    p.push(`预算：${o.budget} 元以内`);
    if (o.mood) p.push(`加分：想要“${o.mood}”的感觉`);
    return p.join('<br>');
  }

  // ---------- 店内 ----------
  let mode = 'story', ck = null, hintUsed = false, tab = 'base';
  const blank = () => ({ size: 1, base: null, fill: 'nofill', frost: 'naked', tops: [], candle: 0 });
  const stockLeft = f => mode === 'free' ? 99 : (save.stock[f] || 0) - (Rules.calc(ck).fruit[f] || 0);

  function startShop(m) {
    mode = m; ck = blank(); hintUsed = false; tab = 'base'; returnTo = 'scr-shop';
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
    if (mode === 'free') { $('shopTitle').textContent = '🎨 自由烘焙'; $('shopProgress').textContent = '不限预算，鲜果随便用'; }
    else if (mode === 'story') { $('shopTitle').textContent = `第 ${save.day} 天`; $('shopProgress').textContent = `客人 ${save.orderIdx + 1} / ${DAYS[save.day - 1].orders.length}`; }
    else { $('shopTitle').textContent = `无尽营业 · 第 ${save.day - 7} 天`; $('shopProgress').textContent = `客人 ${save.orderIdx + 1} / ${ENDLESS_PER_DAY}`; }
    renderCustomer(o, first); renderStage(); renderShelf();
    if (first && save.decorOn.includes('bell') && mode !== 'free') sfx.bell();
  }
  function renderCustomer(o, first) {
    const p = $('customerPanel');
    if (!o) {
      p.innerHTML = `<div class="who"><div class="avatar">🎨</div><div><b>自由烘焙</b><small>没有客人，没有预算</small></div></div>
        <div class="bubble">想做什么就做什么！试试不同的蛋糕胚、夹心、奶油和装饰，给作品起个名字，收进作品集吧。也可以给家里人设计一个蛋糕：他们几个人吃？有没有人过敏？爱吃甜吗？</div>
        <input class="name-input" id="workName" maxlength="12" placeholder="给作品起个名字">
        <div class="hint-row"><button class="btn small" id="goBook">📖 翻宝典</button></div>`;
      $('goBook').onclick = () => { sfx.click(); returnTo = 'scr-shop'; renderBook(); };
      return;
    }
    const who = PEOPLE[o.who];
    p.innerHTML = `<div class="who"><div class="avatar${first ? ' bounce' : ''}">${who.avatar}</div><div><b>${who.name}</b><small>${who.role}</small></div></div>
      <div class="bubble">${esc(o.text)}</div>
      ${o.free ? '' : `<div class="facts"><span class="fact">预算 ≤ ${o.budget} 元</span></div>`}
      <div class="hintbox${hintUsed || o.free ? ' show' : ''}" id="hintBox">${o.free ? '这一个没有标准答案，做你自己最想吃的蛋糕吧。' : hintText(o)}</div>
      <div class="hint-row">${o.free ? '' : `<button class="btn small" id="btnHint" ${hintUsed ? 'disabled' : ''}>📝 看小纸条${hintUsed ? '' : '（小费减半）'}</button>`}<button class="btn small" id="goBook">📖 翻宝典</button></div>`;
    if ($('btnHint')) $('btnHint').onclick = () => { hintUsed = true; sfx.click(); renderCustomer(o); };
    $('goBook').onclick = () => { sfx.click(); returnTo = 'scr-shop'; renderBook(); };
  }
  function renderStage() {
    const o = currentOrder(), r = Rules.calc(ck);
    $('cakeBox').innerHTML = Art.cake(ck);
    const over = o && !o.free && r.price > o.budget;
    $('sumLine').innerHTML = `<span class="pill${over ? ' warn' : ''}">💰 ${r.price} 元${o && !o.free ? ' / ' + o.budget : ''}</span>
      <span class="pill">🍬 甜度 ${r.sweet}（${LEVELS[r.level].name}）</span>
      <span class="pill" title="这个蛋糕含有的过敏原">含：${r.al.length ? alIcons(r.al) : '无过敏原'}</span>
      ${r.color ? `<span class="pill"><i style="display:inline-block;width:14px;height:14px;border-radius:4px;border:1px solid #0002;background:${COLORS[r.color].hex}"></i>${COLORS[r.color].name}</span>` : ''}`;
    $('sweetMarker').style.left = `calc(${Math.min(r.sweet, 12) / 12 * 100}% - 2px)`;
    $('sizes').innerHTML = SIZES.map((s, i) => `<button class="sz${ck.size === i ? ' on' : ''}" data-sz="${i}"><b>${s.name}</b><small>${s.ppl.join('–')} 人</small></button>`).join('');
    $('sizes').querySelectorAll('[data-sz]').forEach(b => b.onclick = () => { ck.size = +b.dataset.sz; sfx.click(); changed(); });
    $('candleRow').innerHTML = `<button class="cn${ck.candle ? '' : ' on'}" data-cd="none">不要</button>
      <button class="cn" data-cd="-10">−10</button><button class="cn" data-cd="-1">−1</button>
      <span class="candle-val">${ck.candle || '—'}</span>
      <button class="cn" data-cd="1">+1</button><button class="cn" data-cd="10">+10</button>`;
    $('candleRow').querySelectorAll('[data-cd]').forEach(b => b.onclick = () => {
      const v = b.dataset.cd;
      ck.candle = v === 'none' ? 0 : Math.max(0, Math.min(99, (ck.candle || 0) + +v));
      sfx.click(); changed();
    });
    $('btnDeliver').textContent = mode === 'free' ? '🖼️ 收进作品集' : '🎂 交给客人';
    $('miniText').innerHTML = `💰 ${r.price}${o && !o.free ? '/' + o.budget : ''} · 🍬 ${r.sweet} · ${r.al.length ? alIcons(r.al) : '无过敏原'}`;
  }
  function changed() { renderStage(); renderShelf(); const b = $('cakeBox'); b.classList.remove('pop'); void b.offsetWidth; b.classList.add('pop'); }
  function renderShelf() {
    const n = ck.tops.length;
    $('tabs').innerHTML = Object.keys(CATS).map(c => `<button class="tab${tab === c ? ' on' : ''}" data-tab="${c}">${CATS[c]}${c === 'top' ? ` <small>${n}/3</small>` : ''}</button>`).join('');
    $('tabs').querySelectorAll('[data-tab]').forEach(b => b.onclick = () => { tab = b.dataset.tab; sfx.click(); renderShelf(); });
    const list = ITEMS.filter(i => i.cat === tab);
    $('shelf').innerHTML = list.map(it => {
      const open = save.unlocked.includes(it.id) || mode === 'free' && save.finished;
      if (!open) return `<div class="card locked">${Art.icon(it.id, 44)}<span class="nm">？？？</span><span class="meta">第 ${it.unlock} 天到货</span></div>`;
      const on = tab === 'top' ? ck.tops.includes(it.id) : ck[tab] === it.id;
      const left = it.fruit ? stockLeft(it.fruit) : null;
      const off = !on && ((it.fruit && left <= 0) || (tab === 'top' && n >= 3));
      return `<div class="card${on ? ' on' : ''}${off ? ' off' : ''}" data-it="${it.id}" role="button" tabindex="0">
        ${it.fruit && mode !== 'free' ? `<span class="stock${left <= 0 ? ' zero' : ''}">${FRUITS[it.fruit].icon}剩 ${Math.max(0, left)}</span>` : ''}
        <button class="info" data-i="${it.id}" title="看介绍">?</button>
        ${Art.icon(it.id, 44)}<span class="nm">${it.name}</span>
        <span class="meta">${it.price} 元 · 🍬${it.sweet}${it.mood ? ' · ' + it.mood : ''}</span>
        <span class="als">${alIcons(it.al)}</span></div>`;
    }).join('');
    $('shelf').querySelectorAll('[data-it]').forEach(c => c.addEventListener('click', e => { if (!e.target.closest('.info')) pick(c.dataset.it); }));
    $('shelf').querySelectorAll('[data-i]').forEach(b => b.onclick = e => { e.stopPropagation(); itemModal(b.dataset.i); });
  }
  function pick(id) {
    const it = by(id);
    if (it.cat === 'top') {
      if (ck.tops.includes(id)) { ck.tops = ck.tops.filter(x => x !== id); sfx.remove(); changed(); return; }
      if (ck.tops.length >= 3) { toast('装饰最多放 3 种，先拿掉一种吧'); return; }
      if (it.fruit && stockLeft(it.fruit) <= 0) { toast(`今天的${FRUITS[it.fruit].name}用完了`); return; }
      ck.tops.push(id); sfx.add(); changed(); return;
    }
    if (ck[it.cat] === id) { if (it.cat === 'base') { ck.base = null; sfx.remove(); changed(); } return; }
    if (it.fruit && stockLeft(it.fruit) <= 0) { toast(`今天的${FRUITS[it.fruit].name}用完了`); return; }
    ck[it.cat] = id; sfx.add(); changed();
  }
  $('btnClear').onclick = () => { ck = blank(); sfx.remove(); changed(); };
  $('shopBack').onclick = () => { sfx.click(); goTitle(); };
  $('btnMemo').onclick = () => { sfx.click(); memoModal(); };
  $('miniGo').onclick = () => $('stagePanel').scrollIntoView({ behavior: 'smooth', block: 'start' });
  $('btnDeliver').onclick = () => {
    if (!ck.base) { toast('还没选蛋糕胚呢'); return; }
    if (mode === 'free') { saveWork(($('workName').value || '').trim() || '我的蛋糕'); return; }
    deliver();
  };

  function itemModal(id) {
    const it = by(id);
    openModal(`<div style="text-align:center">${Art.icon(id, 96)}</div><h2 style="text-align:center">${it.name}</h2>
      <p style="text-align:center"><span class="tag">${CATS[it.cat]}</span><span class="tag">${it.price} 元</span><span class="tag">甜度 ${it.sweet}</span>${it.color ? `<span class="tag">${COLORS[it.color].name}</span>` : ''}${it.mood ? `<span class="tag">心意：${it.mood}</span>` : ''}${it.fruit ? '<span class="tag">鲜果，每天限量</span>' : ''}</p>
      <p style="margin-top:8px"><b>过敏原：</b>${it.al.length ? it.al.map(a => ALLERGENS[a].icon + ALLERGENS[a].name).join('、') : '没有'}</p>
      <p style="margin-top:8px;color:var(--soft);font-size:14px">🧁 ${it.fact}</p>
      <div class="modal-actions"><button class="btn" data-close>关上</button></div>`);
    onClose();
  }
  function memoModal() {
    const list = todayOrders(), st = mode === 'endless' ? save.stock : save.stock;
    const rows = list ? list.map((o, i) => `<li class="${i < save.orderIdx ? 'done' : i === save.orderIdx ? 'now' : ''}"><span class="av">${PEOPLE[o.who].avatar}</span><span><b>${PEOPLE[o.who].name}</b>　${o.memo}</span></li>`).join('')
      : `<li class="now"><span class="av">📮</span><span>无尽营业的客人都是临时上门的，没有预订。</span></li>`;
    openModal(`<h2>📅 ${mode === 'story' ? `第 ${save.day} 天` : '今天'}的预订本</h2><ul class="memo-list">${rows}</ul>
      <p class="sub" style="text-align:center;margin-bottom:6px">今天还剩的新鲜水果（夹心和装饰各用一份）</p>
      <div class="stock-row">${Object.keys(FRUITS).filter(f => save.unlocked.some(id => by(id).fruit === f)).map(f => `<span>${FRUITS[f].icon} ${FRUITS[f].name} × ${st[f] || 0}</span>`).join('')}</div>
      ${mode === 'story' ? '<p class="sub" style="margin-top:10px">提示：水果用完就没有了。先想想谁“非要不可”，谁“有没有都行”。</p>' : ''}
      <div class="modal-actions"><button class="btn primary" data-close>知道了</button></div>`);
    onClose();
  }

  // ---------- 交付 ----------
  let lastWasEndOfDay = false, endedDay = 0;
  function deliver() {
    const o = currentOrder(), who = PEOPLE[o.who], res = Rules.check(o, ck), r = res.r;
    document.querySelectorAll('.confetti').forEach(el => el.remove());
    const pay = o.free || res.fatal ? 0 : Math.min(r.price, o.budget), cost = o.free ? 0 : r.cost, profit = pay - cost;
    let tip = res.fatal ? 0 : res.hearts === 3 ? 5 + (res.moodOk ? 4 : 0) + save.decorOn.length : res.hearts === 2 ? 2 : 0;
    if (hintUsed) tip = Math.floor(tip / 2);
    const gift = o.free ? 50 : 0, earn = Math.max(-save.coins, profit + tip + gift);
    Object.keys(r.fruit).forEach(f => { save.stock[f] = Math.max(0, (save.stock[f] || 0) - r.fruit[f]); });
    save.coins += earn; save.hearts += res.hearts; save.served++; save.todayEarn += earn; save.todayHearts += res.hearts;
    if (res.hearts === 3) save.perfect++;
    if (res.fatal) save.slips++;
    if (hintUsed) save.hints = (save.hints || 0) + 1;
    const done = JSON.parse(JSON.stringify(ck));
    advance(); persist();
    if (res.fatal) sfx.alarm(); else if (res.hearts === 3) { sfx.good(); confetti(); } else if (res.hearts === 2) sfx.ok(); else sfx.meh();
    setTimeout(sfx.coin, 450);
    const sayLine = res.fatal ? '等一下！这个……有人吃了会过敏的！我不能拿走。' : res.hearts === 3 ? (o.happy || '就是我想要的！谢谢你，小店长！') : res.hearts === 2 ? '嗯……挺好看的，不过好像有一点点不对。' : '唔……这好像不是我要的蛋糕。';
    $('modal').dataset.lock = '1';
    openModal(`<div class="who"><div class="avatar bounce">${who.avatar}</div><div><b>${who.name}</b><div style="font-size:15px">“${esc(sayLine)}”</div></div></div>
      <div class="hearts">${[0, 1, 2].map(i => `<span style="animation-delay:${i * 0.15}s">${i < res.hearts ? '💗' : '🤍'}</span>`).join('')}</div>
      <div style="max-width:220px;margin:0 auto">${Art.cake(done)}</div>
      <ul class="checks">${res.checks.map(c => `<li class="${c.ok ? '' : c.fatal ? 'fatal' : c.core ? 'no' : 'bonus'}">${c.ok ? '✅' : c.fatal ? '⚠️' : c.core ? '❌' : '💡'} ${esc(c.text)}</li>`).join('')}</ul>
      ${res.fatal ? '<p class="sub" style="text-align:center">姑姑说过：过敏原是做蛋糕最不能马虎的事。做之前，先把客人的话里“不能吃”的东西找出来。</p>' : ''}
      <div class="money-line">${o.free ? `姑姑塞给你一个大红包：🪙 +${gift}` : res.fatal ? `客人没法拿走这个蛋糕，材料白费了：🪙 −${cost}` : `售价 ${pay}${r.price > o.budget ? '（超预算，只收到预算）' : ''} − 材料 ${cost} + 小费 ${tip}${hintUsed ? '（看了小纸条，减半）' : ''} = 🪙 ${earn >= 0 ? '+' : ''}${earn}`}</div>
      <div class="modal-actions"><button class="btn" id="mKeep">🖼️ 收藏这个蛋糕</button><button class="btn primary" id="mNext">${lastWasEndOfDay ? '打烊啦' : '下一位客人'}</button></div>`);
    $('mKeep').onclick = () => { addGallery(o.free ? '给自己的蛋糕' : `给${who.name}的蛋糕`, done); $('mKeep').disabled = true; $('mKeep').textContent = '已收藏'; };
    $('mNext').onclick = () => { delete $('modal').dataset.lock; closeModal(); if (lastWasEndOfDay) endDay(done); else startShop(mode); };
  }
  function advance() {
    endedDay = save.day; save.orderIdx++;
    if (mode === 'endless') save.endlessOrder = null;
    const len = mode === 'story' ? DAYS[save.day - 1].orders.length : ENDLESS_PER_DAY;
    lastWasEndOfDay = save.orderIdx >= len;
  }
  function endDay(lastCake) {
    const d = endedDay, earn = save.todayEarn, hearts = save.todayHearts;
    const nextDay = () => {
      save.day = d + 1; save.orderIdx = 0; save.todayEarn = 0; save.todayHearts = 0;
      save.stock = Object.assign({}, d + 1 <= 7 ? DAYS[d].stock : ENDLESS_STOCK); persist();
    };
    const summary = `<p style="margin-top:10px;font-size:14px;color:var(--soft)">今天收获：💗 ${hearts} · 🪙 ${earn}</p>`;
    if (mode === 'story' && d < 7) {
      const L = LETTERS[d - 1];
      L.unlock.forEach(id => { if (!save.unlocked.includes(id)) save.unlocked.push(id); });
      nextDay(); sfx.bell();
      const extra = summary + (L.unlock.length ? `<div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap;margin-top:10px">${L.unlock.map(id => `<div style="text-align:center;width:70px">${Art.icon(id, 48)}<div style="font-size:12px">${by(id).name}</div></div>`).join('')}</div>` : '');
      showLetter({ from: `第 ${d} 天打烊 · 姑姑从巴黎寄来的明信片`, pages: [{ text: L.text, extra }], button: `迎接第 ${d + 1} 天`, onDone: () => startShop('story') });
    } else if (mode === 'story') {
      save.finished = true; nextDay();
      const rk = rankOf(save.hearts);
      sfx.good(); confetti();
      showLetter({
        from: '小麦姑姑',
        pages: [
          { text: `${save.name}，这七天你一共做了 ${save.served} 个蛋糕，收获了 ${save.hearts} 颗爱心，其中 ${save.perfect} 个让客人一眼就满意。${save.slips ? `有 ${save.slips} 次差点让客人过敏——下次要更小心哦。` : '而且一次都没有让客人碰到过敏原，太棒了！'}`,
            extra: lastCake ? `<div style="max-width:220px;margin:8px auto">${Art.cake(lastCake)}</div><p style="text-align:center;font-size:13px;color:var(--soft)">你给自己做的蛋糕</p>` : '' },
          { text: `街坊们给你起了一个称号：「${rk.name}」。${rk.desc}`, extra: '<div style="text-align:center;font-size:48px">🏅</div>' },
          { text: '我在巴黎拿了个铜奖，可我觉得，你这七天比我厉害多了：做蛋糕的手艺可以慢慢练，可是“听懂别人”，是最难学的本事。\n以后店里还会有新客人随时上门，你也可以继续装饰小店、自由烘焙。\n—— 爱你的小麦姑姑' }
        ],
        button: '回到店门口', onDone: goTitle
      });
    } else {
      nextDay();
      openModal(`<h2>今天打烊啦 🌙</h2><p>无尽营业第 ${d - 7} 天结束。</p>${summary}<div class="modal-actions"><button class="btn" id="mHome">回到门口</button><button class="btn primary" id="mGo">继续营业</button></div>`);
      $('mHome').onclick = () => { closeModal(); goTitle(); };
      $('mGo').onclick = () => { closeModal(); startShop('endless'); };
    }
  }

  // ---------- 作品集 ----------
  function addGallery(name, c) {
    save.gallery.unshift({ name, c, t: Date.now() });
    if (save.gallery.length > 40) save.gallery.pop();
    persist(); toast('已收进作品集 🖼️');
  }
  function saveWork(name) { addGallery(name, JSON.parse(JSON.stringify(ck))); sfx.good(); ck = blank(); changed(); if ($('workName')) $('workName').value = ''; }
  function renderGallery() {
    $('galCount').textContent = `${save.gallery.length} 件作品`;
    $('galGrid').innerHTML = save.gallery.length ? save.gallery.map((g, i) => {
      const d = new Date(g.t), r = Rules.calc(g.c);
      return `<div class="gal-card">${Art.cake(g.c)}<b>${esc(g.name)}</b><small>${SIZES[g.c.size].name} · 甜度 ${r.sweet} · ${d.getMonth() + 1}月${d.getDate()}日</small><div style="margin-top:6px"><button class="btn small" data-del="${i}">删除</button></div></div>`;
    }).join('') : '<div class="empty-tip" style="grid-column:1/-1">还没有作品哦。交蛋糕之后点“收藏这个蛋糕”，或者去“自由烘焙”做一个吧！</div>';
    $('galGrid').querySelectorAll('[data-del]').forEach(b => b.onclick = () => { save.gallery.splice(+b.dataset.del, 1); persist(); renderGallery(); });
    returnTo = 'scr-title'; show('scr-gallery');
  }

  // ---------- 宝典 ----------
  function renderBook() {
    const open = ITEMS.filter(i => save.unlocked.includes(i.id));
    $('bookCount').textContent = `已解锁 ${open.length} / ${ITEMS.length}`;
    $('bookTables').innerHTML = `
      <div class="tcard"><h3>尺寸表</h3><table>${SIZES.map(s => `<tr><td>${s.name}</td><td>${s.ppl.join('–')} 人</td><td>价格 ×${s.mul}</td></tr>`).join('')}</table>
        <p class="sub" style="font-size:12px;margin-top:6px">价格 =（蛋糕胚 + 夹心 + 奶油）× 尺寸倍数（有小数就进一位），再加上装饰和蜡烛。</p></div>
      <div class="tcard"><h3>甜度表</h3><table>${LEVELS.map(l => `<tr><td>${l.name}</td><td>${l.max > 50 ? l.min + ' 以上' : l.min + '–' + l.max}</td></tr>`).join('')}</table>
        <p class="sub" style="font-size:12px;margin-top:6px">甜度 = 蛋糕胚 + 夹心 + 奶油 + 所有装饰的甜度加起来。</p></div>
      <div class="tcard"><h3>过敏原</h3><table>${Object.keys(ALLERGENS).map(a => `<tr><td>${ALLERGENS[a].icon} ${ALLERGENS[a].name}</td><td style="font-size:12.5px">${ITEMS.filter(i => i.al.includes(a) && save.unlocked.includes(i.id)).map(i => i.name).join('、')}</td></tr>`).join('')}</table>
        <p class="sub" style="font-size:12px;margin-top:6px">客人不会直说“过敏原”：“喝牛奶肚子疼”“吃素”“乳糜泻”……都要想一想。</p></div>`;
    $('bookItems').innerHTML = Object.keys(CATS).map(c => `<div class="section-title">${CATS[c]}</div><div class="book-grid">${ITEMS.filter(i => i.cat === c).map(it => save.unlocked.includes(it.id)
      ? `<div class="book-card" data-b="${it.id}">${Art.icon(it.id, 54)}<div class="tx"><b>${it.name}</b><div><span class="tag">${it.price} 元</span><span class="tag">🍬${it.sweet}</span>${it.mood ? `<span class="tag">${it.mood}</span>` : ''}${alIcons(it.al)}</div><p>${it.fact.slice(0, 30)}…</p></div></div>`
      : `<div class="book-card" style="opacity:.5;cursor:default">${Art.icon(it.id, 54)}<div class="tx"><b>？？？</b><p>第 ${it.unlock} 天到货</p></div></div>`).join('')}</div>`).join('');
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
      if (save.coins < d.cost) { toast('金币还不够，多做几个满分蛋糕吧'); sfx.meh(); return; }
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
