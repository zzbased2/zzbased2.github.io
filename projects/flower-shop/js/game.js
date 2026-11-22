// 星期天花店 · 主逻辑
(() => {
  const $ = id => document.getElementById(id);
  const esc = s => Art.escapeXml(s);
  const flowerById = id => FLOWERS.find(f => f.id === id);
  const wrapById = id => WRAPS.find(w => w.id === id);
  const rand = arr => arr[Math.floor(Math.random() * arr.length)];
  const shuffle = arr => arr.map(v => [Math.random(), v]).sort((a, b) => a[0] - b[0]).map(v => v[1]);
  const ORDERS_PER_ENDLESS_DAY = 4;

  // ---------- 存档 ----------
  const SAVE_KEY = 'sunday-florist-v1';
  const fresh = () => ({
    name: '', introDone: false, day: 1, orderIdx: 0, coins: 10, hearts: 0, served: 0, perfect: 0, todayEarn: 0, todayHearts: 0,
    unlocked: FLOWERS.filter(f => f.unlock === 1).map(f => f.id), owned: WRAPS.filter(w => w.own).map(w => w.id),
    decorOwned: [], decorOn: [], gallery: [], sound: true, finished: false, endlessOrder: null
  });
  let save = fresh();
  try { const s = JSON.parse(localStorage.getItem(SAVE_KEY)); if (s) save = Object.assign(fresh(), s); } catch (e) { /* 使用新存档 */ }
  const persist = () => { try { localStorage.setItem(SAVE_KEY, JSON.stringify(save)); } catch (e) { /* 存储不可用时忽略 */ } };

  // ---------- 音效 ----------
  let ac = null;
  function tone(f, d = 0.15, type = 'sine', vol = 0.12, delay = 0) {
    if (!save.sound) return;
    try {
      ac = ac || new (window.AudioContext || window.webkitAudioContext)();
      const t = ac.currentTime + delay, o = ac.createOscillator(), g = ac.createGain();
      o.type = type; o.frequency.value = f;
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
      o.connect(g).connect(ac.destination); o.start(t); o.stop(t + d + 0.05);
    } catch (e) { /* 浏览器不支持音频 */ }
  }
  const sfx = {
    add: () => { tone(880, 0.12, 'triangle'); tone(1320, 0.1, 'sine', 0.05, 0.05); },
    remove: () => tone(440, 0.12, 'triangle', 0.1),
    click: () => tone(660, 0.06, 'sine', 0.07),
    good: () => [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.28, 'triangle', 0.12, i * 0.09)),
    ok: () => [523, 587, 659].forEach((f, i) => tone(f, 0.22, 'triangle', 0.1, i * 0.1)),
    meh: () => [440, 392].forEach((f, i) => tone(f, 0.25, 'triangle', 0.1, i * 0.14)),
    coin: () => { tone(1568, 0.08, 'square', 0.04); tone(2093, 0.14, 'square', 0.04, 0.07); },
    chime: () => [1318, 1568, 1760, 2093].forEach((f, i) => tone(f, 0.5, 'sine', 0.06, i * 0.12))
  };

  // ---------- 通用 UI ----------
  let returnTo = 'scr-title';
  function show(id) {
    document.querySelectorAll('.screen').forEach(s => s.classList.toggle('active', s.id === id));
    window.scrollTo(0, 0);
  }
  function toast(msg) {
    const t = $('toast'); t.textContent = msg; t.classList.add('show');
    clearTimeout(toast.tm); toast.tm = setTimeout(() => t.classList.remove('show'), 1900);
  }
  function openModal(html) { $('modalCard').innerHTML = html; $('modal').classList.add('show'); }
  function closeModal() { $('modal').classList.remove('show'); }
  $('modal').addEventListener('click', e => { if (e.target.id === 'modal' && !$('modal').dataset.lock) closeModal(); });
  function petals() {
    for (let i = 0; i < 18; i++) {
      const p = document.createElement('div');
      p.className = 'petal'; p.textContent = rand(['🌸', '🌼', '💮', '🌷', '✨']);
      p.style.left = Math.random() * 100 + 'vw'; p.style.animationDuration = 2.5 + Math.random() * 2 + 's'; p.style.animationDelay = Math.random() * 0.8 + 's';
      document.body.appendChild(p); setTimeout(() => p.remove(), 5500);
    }
  }
  document.querySelectorAll('[data-back]').forEach(b => b.addEventListener('click', () => { sfx.click(); if (returnTo === 'scr-shop') { show('scr-shop'); renderShop(); } else goTitle(); }));

  // ---------- 标题页 ----------
  function rankOf(h) { return RANKS.slice().reverse().find(r => h >= r.min); }
  function goTitle() {
    returnTo = 'scr-title';
    $('titleScene').innerHTML = Art.shopScene(save.decorOn, save.name);
    let status = '新店长，欢迎光临！';
    if (save.finished) status = `称号「${rankOf(save.hearts).name}」· 无尽营业第 ${save.day} 天`;
    else if (save.introDone) status = `第 ${save.day} 天 · 第 ${save.orderIdx + 1} 位客人在等你`;
    $('titleStatus').textContent = status;
    $('btnPlay').textContent = !save.introDone ? '💌 打开外婆的信' : save.finished ? '继续营业' : `开门营业 · 第 ${save.day} 天`;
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
    openModal(`<h2>从头开始？</h2><p>七天的故事、金币、装饰都会清空，作品集会保留。</p>
      <div class="modal-actions"><button class="btn" id="mNo">再想想</button><button class="btn primary" id="mYes">确定重来</button></div>`);
    $('mNo').onclick = closeModal;
    $('mYes').onclick = () => { const g = save.gallery, snd = save.sound; save = fresh(); save.gallery = g; save.sound = snd; persist(); closeModal(); goTitle(); toast('一切重新开始啦'); };
  };

  // ---------- 信件 / 故事 ----------
  function showLetter({ from = '外婆的信', pages, button = '好的', onDone }) {
    let i = 0;
    const draw = () => {
      const pg = pages[i];
      $('storyFrom').textContent = from;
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
    const pages = INTRO.map(t => t);
    pages[pages.length - 1] = {
      text: INTRO[INTRO.length - 1],
      extra: `<input class="name-input" id="nameInput" maxlength="6" placeholder="你的名字（最多 6 个字）">`,
      onShow: () => setTimeout(() => $('nameInput') && $('nameInput').focus(), 50),
      check: () => {
        const v = ($('nameInput').value || '').trim();
        if (!v) { toast('先写下你的名字吧'); return false; }
        save.name = v; return true;
      }
    };
    showLetter({
      pages, button: '写好了', onDone: () => {
        save.introDone = true; persist(); sfx.chime();
        showLetter({ pages: [`好啦，${save.name}店长，开门营业吧！\n—— 爱你的外婆`], button: '开门营业', onDone: () => startShop('story') });
      }
    });
  }

  // ---------- 订单 ----------
  function genOrder() {
    const pool = FLOWERS.filter(f => save.unlocked.includes(f.id));
    const tags = TAGS.filter(t => pool.some(f => f.tags.includes(t)));
    const need = shuffle(tags).slice(0, Math.random() < 0.5 ? 1 : 2);
    const picks = need.map(t => rand(pool.filter(f => f.tags.includes(t))));
    const min = 3 + Math.floor(Math.random() * 3), max = min + Math.floor(Math.random() * 3);
    const seed = Array.from({ length: min }, (_, i) => picks[i % picks.length]);
    const color = Math.random() < 0.6 ? picks[0].color : null;
    const cost = seed.reduce((s, f) => s + f.price, 0);
    const budget = Math.ceil((cost * 1.25 + 3) / 5) * 5;
    const others = pool.filter(f => !picks.includes(f) && f.tags.some(t => need.includes(t)));
    const avoid = others.length && Math.random() < 0.3 ? rand(others).id : null;
    const to = rand(RANDOM_BANK.to);
    const say = need.map(t => RANDOM_BANK.say[t]).join('，也');
    const cnt = min === max ? `正好 ${min} 枝` : `${min} 到 ${max} 枝`;
    const text = `我想送一束花给${to}，${say}。${color ? RANDOM_BANK.colorSay[color] + '。' : ''}要${cnt}，${budget} 元以内。${avoid ? `不过 TA 不太喜欢${flowerById(avoid).name}。` : ''}`;
    return { who: rand(RANDOM_BANK.who), need, color, count: [min, max], budget, avoid, text, random: true };
  }
  function currentOrder() {
    if (mode === 'story') return DAYS[save.day - 1][save.orderIdx];
    if (mode === 'endless') { if (!save.endlessOrder) { save.endlessOrder = genOrder(); persist(); } return save.endlessOrder; }
    return null;
  }
  const countText = c => c[0] === c[1] ? `正好 ${c[0]} 枝` : `${c[0]}–${c[1]} 枝`;
  function hintText(o) {
    const parts = [];
    if (o.need.length) parts.push(`要表达的花语：<b>${o.need.map(t => '「' + t + '」').join('')}</b>`);
    if (o.color) parts.push(`颜色：<b>${COLORS[o.color].name}</b>要占一半以上`);
    if (o.avoid) parts.push(`不要放：<b>${flowerById(o.avoid).name}</b>`);
    if (o.wrap) parts.push(`客人可能会喜欢：<b>${wrapById(o.wrap).name}</b>`);
    parts.push(`数量：${countText(o.count)}；总价（含包装纸）不超过 ${o.budget} 元`);
    return parts.join('<br>');
  }

  // ---------- 店内 ----------
  let mode = 'story', bq = { items: [], wrap: 'kraft', ribbon: 'white' }, hintUsed = false, filter = 'all';
  const total = () => bq.items.reduce((s, id) => s + flowerById(id).price, 0) + (wrapById(bq.wrap).price || 0);

  function startShop(m) {
    mode = m; bq = { items: [], wrap: 'kraft', ribbon: 'white' }; hintUsed = false; filter = 'all';
    returnTo = 'scr-shop';
    const len = m === 'story' ? DAYS[save.day - 1].length : ORDERS_PER_ENDLESS_DAY;
    if (m !== 'free' && save.orderIdx >= len) { endedDay = save.day; endDay(null); return; }
    show('scr-shop'); renderShop(true);
  }
  function renderShop(fresh) {
    const o = currentOrder();
    $('coinNum').textContent = save.coins; $('heartNum').textContent = save.hearts;
    if (mode === 'free') { $('shopTitle').textContent = '🎨 自由花艺'; $('shopProgress').textContent = '不限预算'; }
    else if (mode === 'story') { $('shopTitle').textContent = `第 ${save.day} 天`; $('shopProgress').textContent = `客人 ${save.orderIdx + 1} / ${DAYS[save.day - 1].length}`; }
    else { $('shopTitle').textContent = `无尽营业 · 第 ${save.day} 天`; $('shopProgress').textContent = `客人 ${save.orderIdx + 1} / ${ORDERS_PER_ENDLESS_DAY}`; }
    renderCustomer(o, fresh); renderStage(); renderShelf();
  }
  function renderCustomer(o, fresh) {
    const p = $('customerPanel');
    if (!o) {
      p.innerHTML = `<div class="who"><div class="avatar">🎨</div><div><b>自由花艺</b><small>没有客人，也没有预算</small></div></div>
        <div class="bubble">想扎什么就扎什么！试试不同的花、包装纸和丝带，给你的作品起个名字，收藏进作品集吧。也可以给家人、朋友设计一束花，想想你想对 TA 说什么。</div>
        <input class="name-input" id="workName" maxlength="12" placeholder="给作品起个名字">
        <div class="hint-row"><button class="btn small" id="goBook">📖 翻图鉴</button></div>`;
      $('goBook').onclick = () => { returnTo = 'scr-shop'; renderBook(); };
      return;
    }
    const who = PEOPLE[o.who];
    p.innerHTML = `<div class="who"><div class="avatar${fresh ? ' bounce' : ''}">${who.avatar}</div><div><b>${who.name}</b><small>${who.role}</small></div></div>
      <div class="bubble">${esc(o.text)}</div>
      <div class="facts">${o.free ? '<span class="fact">不限预算</span>' : `<span class="fact money">预算 ≤ ${o.budget} 元</span>`}<span class="fact">${countText(o.count)}</span></div>
      <div class="hintbox${hintUsed ? ' show' : ''}" id="hintBox">${o.free ? '这一束没有标准答案，跟着你的心意来就好。' : hintText(o)}</div>
      <div class="hint-row">${o.free ? '' : `<button class="btn small" id="btnHint" ${hintUsed ? 'disabled' : ''}>📝 看小纸条${hintUsed ? '' : '（小费减半）'}</button>`}<button class="btn small" id="goBook">📖 翻图鉴</button></div>`;
    if ($('btnHint')) $('btnHint').onclick = () => { hintUsed = true; sfx.click(); renderCustomer(o); };
    $('goBook').onclick = () => { sfx.click(); returnTo = 'scr-shop'; renderBook(); };
    if (fresh && save.decorOn.includes('chime')) sfx.chime();
  }
  function renderStage() {
    const o = currentOrder();
    $('bouquetBox').innerHTML = Art.bouquet(bq.items, bq.wrap, bq.ribbon, { interactive: true });
    $('bouquetBox').querySelectorAll('.bq-head').forEach(g => g.addEventListener('click', () => removeAt(+g.dataset.idx)));
    const t = total(), over = o && !o.free && t > o.budget;
    $('sumLine').innerHTML = `<span class="pill">🌷 ${bq.items.length} 枝</span><span class="pill${over ? ' warn' : ''}">💰 ${t} 元${o && !o.free ? ' / ' + o.budget : ''}</span>`;
    $('miniText').innerHTML = `🌷 ${bq.items.length} 枝 · <span style="color:${over ? '#c0474f' : 'inherit'}">💰 ${t}${o && !o.free ? '/' + o.budget : ''} 元</span>`;
    const counts = {};
    bq.items.forEach(id => { counts[id] = (counts[id] || 0) + 1; });
    $('chips').innerHTML = Object.keys(counts).map(id => `<span class="chip">${flowerById(id).name}×${counts[id]}<button data-rm="${id}" title="拿掉一枝">−</button></span>`).join('') ||
      '<span style="color:var(--soft);font-size:13px">点花束里的花也能把它拿掉</span>';
    $('chips').querySelectorAll('[data-rm]').forEach(b => b.onclick = () => removeAt(bq.items.lastIndexOf(b.dataset.rm)));
    $('wrapOpts').innerHTML = WRAPS.map(w => {
      const own = save.owned.includes(w.id);
      return `<button class="opt${bq.wrap === w.id ? ' on' : ''}${own ? '' : ' lock'}" data-w="${w.id}"><span class="sw" style="background:${w.front}"></span>${w.name}${own ? (w.price ? ` ${w.price}元` : '') : ' 🔒'}</button>`;
    }).join('');
    $('wrapOpts').querySelectorAll('[data-w]').forEach(b => b.onclick = () => {
      if (!save.owned.includes(b.dataset.w)) { toast('这张包装纸可以在「装饰小店」里买到'); return; }
      bq.wrap = b.dataset.w; sfx.click(); renderStage();
    });
    $('ribbonOpts').innerHTML = RIBBONS.map(r => `<button class="opt${bq.ribbon === r.id ? ' on' : ''}" data-r="${r.id}"><span class="sw" style="background:${r.color}"></span>${r.name}</button>`).join('');
    $('ribbonOpts').querySelectorAll('[data-r]').forEach(b => b.onclick = () => { bq.ribbon = b.dataset.r; sfx.click(); renderStage(); });
    $('btnDeliver').textContent = mode === 'free' ? '🖼️ 收藏作品' : '💐 交给客人';
  }
  function renderShelf() {
    const cols = ['all', ...Object.keys(COLORS)];
    $('filters').innerHTML = cols.map(c => `<button class="${filter === c ? 'on' : ''}" data-c="${c}">${c === 'all' ? '全部' : `<i style="background:${COLORS[c].dot}"></i>${COLORS[c].name}`}</button>`).join('');
    $('filters').querySelectorAll('[data-c]').forEach(b => b.onclick = () => { filter = b.dataset.c; sfx.click(); renderShelf(); });
    const list = FLOWERS.filter(f => filter === 'all' || f.color === filter);
    $('shelf').innerHTML = list.map(f => {
      const open = save.unlocked.includes(f.id);
      return `<div class="fcard${open ? '' : ' locked'}" data-f="${f.id}" role="button" tabindex="0">
        ${open ? `<button class="info" data-i="${f.id}" title="看花语">?</button>` : ''}
        ${Art.headIcon(f.id, 52, !open)}
        <span class="nm">${open ? f.name : '？？？'}</span><span class="pr">${open ? f.price + ' 元' : `第 ${f.unlock} 天到货`}</span></div>`;
    }).join('') || '<p style="color:var(--soft);font-size:13px">这个颜色暂时还没有花哦</p>';
    $('shelf').querySelectorAll('.fcard').forEach(c => c.addEventListener('click', e => {
      if (e.target.closest('.info')) return;
      addFlower(c.dataset.f);
    }));
    $('shelf').querySelectorAll('[data-i]').forEach(b => b.onclick = e => { e.stopPropagation(); flowerModal(b.dataset.i, true); });
  }
  function addFlower(id) {
    if (bq.items.length >= 15) { toast('花束最多放 15 枝啦'); return; }
    bq.items.push(id); sfx.add(); renderStage();
    const box = $('bouquetBox'); box.classList.remove('pop'); void box.offsetWidth; box.classList.add('pop');
  }
  function removeAt(i) { if (i < 0) return; bq.items.splice(i, 1); sfx.remove(); renderStage(); }
  $('btnUndo').onclick = () => removeAt(bq.items.length - 1);
  $('btnClear').onclick = () => { if (!bq.items.length) return; bq.items = []; sfx.remove(); renderStage(); };
  $('shopBack').onclick = () => { sfx.click(); goTitle(); };
  $('miniGo').onclick = () => document.querySelector('.stage').scrollIntoView({ behavior: 'smooth', block: 'start' });
  $('btnDeliver').onclick = () => {
    if (!bq.items.length) { toast('花束还是空的哦'); return; }
    if (mode === 'free') { saveWork(($('workName').value || '').trim() || '我的花束'); return; }
    deliver();
  };

  function flowerModal(id, inShop) {
    const f = flowerById(id);
    openModal(`<div style="text-align:center">${Art.headIcon(id, 110)}</div>
      <h2 style="text-align:center">${f.name}</h2>
      <p style="text-align:center">${f.tags.map(t => `<span class="tagchip">${t}</span>`).join('')}<span class="tagchip" style="background:#f4f0ff;color:#6a55a8">${COLORS[f.color].name}</span><span class="tagchip" style="background:#fff6d8;color:#9a7310">${f.price} 元</span>${f.filler ? '<span class="tagchip" style="background:#eefaf5;color:#3d9479">配花</span>' : ''}</p>
      <p style="margin-top:10px"><b>花语：</b>${f.meaning}</p>
      <p style="margin-top:8px;color:var(--soft);font-size:14px">🌱 ${f.fact}</p>
      <div class="modal-actions"><button class="btn" id="mClose">关上</button>${inShop ? '<button class="btn primary" id="mAdd">放进花束</button>' : ''}</div>`);
    $('mClose').onclick = closeModal;
    if ($('mAdd')) $('mAdd').onclick = () => { closeModal(); addFlower(id); };
  }

  // ---------- 评分 ----------
  function evaluate(o) {
    const fl = bq.items.map(flowerById), n = fl.length, t = total(), checks = [];
    const unlockedNames = tag => FLOWERS.filter(f => save.unlocked.includes(f.id) && f.tags.includes(tag)).map(f => f.name).join('、');
    o.need.forEach(tag => {
      const hit = fl.find(f => f.tags.includes(tag));
      checks.push(hit ? { ok: true, core: true, text: `「${tag}」：${hit.name}替你说出了这句话` }
        : { ok: false, core: true, text: `「${tag}」还没有说出来，可以用：${unlockedNames(tag)}` });
    });
    if (o.color) {
      const c = fl.filter(f => f.color === o.color).length, ok = c * 2 >= n;
      checks.push({ ok, core: true, text: ok ? `${COLORS[o.color].name}为主（${c}/${n} 枝），正是客人喜欢的颜色` : `客人想要${COLORS[o.color].name}为主，现在只有 ${c}/${n} 枝是${COLORS[o.color].name}` });
    }
    const cOk = n >= o.count[0] && n <= o.count[1];
    checks.push({ ok: cOk, core: true, text: cOk ? `${n} 枝，数量刚好` : `客人想要 ${countText(o.count)}，花束里有 ${n} 枝` });
    if (!o.free) {
      const bOk = t <= o.budget;
      checks.push({ ok: bOk, core: true, text: bOk ? `总价 ${t} 元，没有超过预算 ${o.budget} 元` : `总价 ${t} 元，超过预算 ${o.budget} 元了，客人只能付 ${o.budget} 元` });
    }
    if (o.avoid) {
      const bad = fl.some(f => f.id === o.avoid), nm = flowerById(o.avoid).name;
      checks.push({ ok: !bad, core: true, text: bad ? `客人说过不要${nm}……` : `记得客人说的：没有放${nm}` });
    }
    let pure = false, wrapHit = false;
    if (o.need.length) {
      const off = [...new Set(fl.filter(f => !f.filler && !f.tags.some(tg => o.need.includes(tg))).map(f => f.name))];
      pure = !off.length;
      checks.push({ ok: pure, core: false, text: pure ? '每一枝花都在说同一份心意（小费 +3）' : `${off.join('、')}的花语和这份心意不太搭（不扣分）` });
    }
    if (o.wrap) {
      wrapHit = bq.wrap === o.wrap;
      checks.push({ ok: wrapHit, core: false, text: wrapHit ? `用了${wrapById(o.wrap).name}，客人一眼就看懂了你的用心（小费 +3）` : `客人好像暗示过想要「${wrapById(o.wrap).name}」……（不扣分）` });
    }
    const fails = checks.filter(c => c.core && !c.ok).length;
    const hearts = fails === 0 ? 3 : fails === 1 ? 2 : 1;
    let tip = hearts === 3 ? 5 + (pure ? 3 : 0) + (wrapHit ? 3 : 0) + save.decorOn.length : hearts === 2 ? 2 : 0;
    if (hintUsed) tip = Math.floor(tip / 2);
    const pay = o.free ? 0 : Math.min(t, o.budget);
    return { checks, hearts, tip, pay };
  }

  function deliver() {
    const o = currentOrder(), who = PEOPLE[o.who];
    const r = evaluate(o);
    const gift = o.free ? 30 : 0;
    save.coins += r.pay + r.tip + gift; save.hearts += r.hearts; save.served++;
    save.todayEarn += r.pay + r.tip + gift; save.todayHearts += r.hearts;
    if (r.hearts === 3) save.perfect++;
    const done = { items: bq.items.slice(), wrap: bq.wrap, ribbon: bq.ribbon };
    advance();
    persist();
    if (r.hearts === 3) { sfx.good(); petals(); } else if (r.hearts === 2) sfx.ok(); else sfx.meh();
    setTimeout(sfx.coin, 450);
    const say = r.hearts === 3 ? (o.happy || '就是这种感觉！谢谢你，小店长！') : r.hearts === 2 ? '嗯……挺好看的，不过好像和我想说的有一点点不一样。' : '唔……这束花好像在说别的事情呢。';
    const isLast = lastWasEndOfDay;
    $('modal').dataset.lock = '1';
    openModal(`<div class="who" style="display:flex;gap:12px;align-items:center"><div class="avatar bounce">${who.avatar}</div><div><b>${who.name}</b><div style="font-size:15px">“${esc(say)}”</div></div></div>
      <div class="hearts">${[0, 1, 2].map(i => `<span style="animation-delay:${i * 0.15}s">${i < r.hearts ? '💗' : '🤍'}</span>`).join('')}</div>
      <div style="max-width:200px;margin:0 auto">${Art.bouquet(done.items, done.wrap, done.ribbon)}</div>
      <ul class="checks">${r.checks.map(c => `<li class="${c.ok ? '' : c.core ? 'no' : 'bonus'}">${c.ok ? '✅' : c.core ? '❌' : '💡'} ${esc(c.text)}</li>`).join('')}</ul>
      <div class="money-line">${o.free ? `外婆塞给你一个红包：🪙 +${gift}` : `收入 ${r.pay} + 小费 ${r.tip}${hintUsed ? '（看了小纸条，小费减半）' : ''} = 🪙 +${r.pay + r.tip}`}</div>
      <div class="modal-actions"><button class="btn" id="mKeep">🖼️ 收藏这束花</button><button class="btn primary" id="mNext">${isLast ? '打烊啦' : '下一位客人'}</button></div>`);
    $('mKeep').onclick = () => { addGallery(`送给${who.name}的花`, done, '#' + (o.need.join('、') || '我的花语')); $('mKeep').disabled = true; $('mKeep').textContent = '已收藏'; };
    $('mNext').onclick = () => {
      delete $('modal').dataset.lock; closeModal();
      if (isLast) endDay(done); else startShop(mode);
    };
  }
  let lastWasEndOfDay = false, endedDay = 0;
  function advance() {
    endedDay = save.day;
    save.orderIdx++;
    if (mode === 'endless') save.endlessOrder = null;
    const len = mode === 'story' ? DAYS[save.day - 1].length : ORDERS_PER_ENDLESS_DAY;
    lastWasEndOfDay = save.orderIdx >= len;
  }
  function endDay(lastBouquet) {
    const d = endedDay, earn = save.todayEarn, hearts = save.todayHearts;
    const nextDay = () => { save.day = d + 1; save.orderIdx = 0; save.todayEarn = 0; save.todayHearts = 0; persist(); };
    const summary = `<p style="margin-top:10px;font-size:14px;color:var(--soft)">今天收获：💗 ${hearts} · 🪙 ${earn}</p>`;
    if (mode === 'story' && d < 7) {
      const L = LETTERS[d - 1];
      L.unlock.forEach(id => { if (!save.unlocked.includes(id)) save.unlocked.push(id); });
      if (L.gift && !save.owned.includes(L.gift)) save.owned.push(L.gift);
      nextDay();
      const extra = summary + (L.unlock.length ? `<div style="display:flex;gap:14px;justify-content:center;margin-top:10px">${L.unlock.map(id => `<div style="text-align:center">${Art.headIcon(id, 64)}<div style="font-size:13px">新到：${flowerById(id).name}</div></div>`).join('')}</div>` : '') +
        (L.gift ? `<p style="text-align:center;margin-top:8px">🎁 收到包装纸：${wrapById(L.gift).name}</p>` : '');
      sfx.chime();
      showLetter({ from: `第 ${d} 天打烊 · 外婆的信`, pages: [{ text: L.text, extra }], button: `迎接第 ${d + 1} 天`, onDone: () => startShop('story') });
    } else if (mode === 'story') {
      save.finished = true; nextDay();
      const rk = rankOf(save.hearts);
      sfx.chime(); petals();
      showLetter({
        from: '外婆的信 · 七天之后',
        pages: [
          { text: `${save.name}，这七天你一共接待了 ${save.served} 位客人，收获了 ${save.hearts} 颗爱心，其中 ${save.perfect} 束花让客人一眼就懂了。`, extra: lastBouquet ? `<div style="max-width:200px;margin:8px auto">${Art.bouquet(lastBouquet.items, lastBouquet.wrap, lastBouquet.ribbon)}</div><p style="text-align:center;font-size:13px;color:var(--soft)">你送给自己的花</p>` : '' },
          { text: `街坊们给你起了一个称号：「${rk.name}」。${rk.desc}`, extra: '<div style="text-align:center;font-size:48px">🏅</div>' },
          '花语其实就是心里话。以后遇到说不出口的话，记得你会用花来说。星期天花店会一直开着：新的客人会随时上门，你也可以继续装饰小店、在作品集里收藏你的花。\n—— 永远爱你的外婆'
        ],
        button: '回到店门口', onDone: goTitle
      });
    } else {
      nextDay();
      openModal(`<h2>今天打烊啦 🌙</h2><p>无尽营业第 ${d} 天结束。</p>${summary}<div class="modal-actions"><button class="btn" id="mHome">回到门口</button><button class="btn primary" id="mGo">继续第 ${d + 1} 天</button></div>`);
      $('mHome').onclick = () => { closeModal(); goTitle(); };
      $('mGo').onclick = () => { closeModal(); startShop('endless'); };
    }
  }

  // ---------- 作品集 ----------
  function addGallery(name, b, note) {
    save.gallery.unshift({ name, items: b.items, wrap: b.wrap, ribbon: b.ribbon, note, t: Date.now() });
    if (save.gallery.length > 40) save.gallery.pop();
    persist(); toast('已收藏进作品集 🖼️');
  }
  function saveWork(name) {
    addGallery(name, bq, '#自由花艺'); sfx.good();
    bq = { items: [], wrap: bq.wrap, ribbon: bq.ribbon }; renderStage();
    if ($('workName')) $('workName').value = '';
  }
  function renderGallery() {
    $('galCount').textContent = `${save.gallery.length} 件作品`;
    $('galGrid').innerHTML = save.gallery.length ? save.gallery.map((g, i) => {
      const d = new Date(g.t);
      return `<div class="gal-card">${Art.bouquet(g.items, g.wrap, g.ribbon)}<b>${esc(g.name)}</b><small>${esc(g.note || '')} · ${d.getMonth() + 1}月${d.getDate()}日</small><div style="margin-top:6px"><button class="btn small" data-del="${i}">删除</button></div></div>`;
    }).join('') : '<div class="empty-tip" style="grid-column:1/-1">还没有作品哦。交花之后点「收藏这束花」，或者去「自由花艺」扎一束吧！</div>';
    $('galGrid').querySelectorAll('[data-del]').forEach(b => b.onclick = () => { save.gallery.splice(+b.dataset.del, 1); persist(); renderGallery(); });
    returnTo = 'scr-title'; show('scr-gallery');
  }

  // ---------- 图鉴 ----------
  function renderBook() {
    const open = FLOWERS.filter(f => save.unlocked.includes(f.id));
    $('bookCount').textContent = `已收集 ${open.length} / ${FLOWERS.length}`;
    $('quickTable').innerHTML = TAGS.map(t => {
      const fs = FLOWERS.filter(f => f.tags.includes(t));
      return `<tr><td>${t}</td><td>${fs.map(f => save.unlocked.includes(f.id) ? `${f.name}<span style="color:var(--soft);font-size:12px">（${COLORS[f.color].name}）</span>` : '<span style="color:#c8b2bd">？？？</span>').join('、')}</td></tr>`;
    }).join('');
    $('bookGrid').innerHTML = FLOWERS.map(f => save.unlocked.includes(f.id)
      ? `<div class="book-card" data-b="${f.id}" style="cursor:pointer">${Art.headIcon(f.id, 64)}<div class="tx"><b>${f.name}</b><div>${f.tags.map(t => `<span class="tagchip">${t}</span>`).join('')}</div><p>${f.meaning}</p></div></div>`
      : `<div class="book-card">${Art.headIcon(f.id, 64, true)}<div class="tx"><b>？？？</b><p>第 ${f.unlock} 天到货</p></div></div>`).join('');
    $('bookGrid').querySelectorAll('[data-b]').forEach(c => c.onclick = () => flowerModal(c.dataset.b, false));
    show('scr-book');
  }

  // ---------- 装饰 ----------
  function renderDecor() {
    $('decorCoins').textContent = save.coins;
    $('decorScene').innerHTML = Art.shopScene(save.decorOn, save.name);
    $('decorGrid').innerHTML = DECOR.map(d => {
      const own = save.decorOwned.includes(d.id), on = save.decorOn.includes(d.id);
      return `<div class="decor-card"><div class="ic">${d.icon}</div><b>${d.name}</b><p>${d.desc}</p>
        ${own ? `<button class="btn small${on ? ' mint' : ''}" data-tg="${d.id}">${on ? '已摆上 ✓' : '摆出来'}</button>` : `<button class="btn small primary" data-buy="${d.id}">🪙 ${d.cost} 购买</button>`}</div>`;
    }).join('');
    $('wrapGrid').innerHTML = WRAPS.filter(w => !w.own).map(w => {
      const own = save.owned.includes(w.id);
      return `<div class="decor-card"><div class="ic"><span class="sw" style="display:inline-block;width:34px;height:34px;border-radius:8px;background:${w.front};border:2px solid ${w.edge}"></span></div><b>${w.name}</b><p>每次使用 ${w.price} 元</p>
        ${own ? '<button class="btn small mint" disabled>已拥有</button>' : `<button class="btn small primary" data-bw="${w.id}">🪙 ${w.cost} 购买</button>`}</div>`;
    }).join('');
    const buy = (cost, fn) => { if (save.coins < cost) { toast('金币还不够，多接待几位客人吧'); sfx.meh(); return; } save.coins -= cost; fn(); persist(); sfx.coin(); renderDecor(); };
    $('decorGrid').querySelectorAll('[data-buy]').forEach(b => b.onclick = () => { const d = DECOR.find(x => x.id === b.dataset.buy); buy(d.cost, () => { save.decorOwned.push(d.id); save.decorOn.push(d.id); toast(`${d.name}摆好啦！`); }); });
    $('decorGrid').querySelectorAll('[data-tg]').forEach(b => b.onclick = () => {
      const id = b.dataset.tg; save.decorOn = save.decorOn.includes(id) ? save.decorOn.filter(x => x !== id) : [...save.decorOn, id];
      persist(); sfx.click(); renderDecor();
    });
    $('wrapGrid').querySelectorAll('[data-bw]').forEach(b => b.onclick = () => { const w = wrapById(b.dataset.bw); buy(w.cost, () => { save.owned.push(w.id); toast(`买到了${w.name}`); }); });
    returnTo = 'scr-title'; show('scr-decor');
  }

  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && $('modal').classList.contains('show') && !$('modal').dataset.lock) closeModal();
  });

  goTitle();
})();
