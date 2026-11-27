// 星期五周报 · 主逻辑
(() => {
  const $ = id => document.getElementById(id);
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const rand = a => a[Math.floor(Math.random() * a.length)];
  const SAVE_KEY = 'friday-weekly-v1';
  const PHASES = [['inv', '采访'], ['check', '核实'], ['head', '标题'], ['layout', '排版'], ['paper', '出刊']];
  const DEFAULT_LINES = ['这个……我不太清楚。', '嗯？这跟我有什么关系呀？', '我看不出有什么特别的。', '这个你问错人啦。'];

  // ---------- 存档 ----------
  const newCur = i => ({
    phase: 'brief', found: Object.keys(ISSUES[i].evidence).filter(k => ISSUES[i].evidence[k].start), fresh: [], sel: null, talked: [], log: {},
    wrong: 0, hintInv: 0, hintLv: {}, marks: {}, tries: 0, hintCheck: 0, locked: [], headTries: 0, headBad: [], place: {}, rot: {}, pick: null, hintLay: 0
  });
  const fresh = () => ({ name: '', sound: true, introDone: false, idx: 0, cur: newCur(0), results: [], album: [], tips: {}, done: false, clears: 0 });
  let S = fresh();
  try { const s = JSON.parse(localStorage.getItem(SAVE_KEY)); if (s) S = Object.assign(fresh(), s); } catch (e) { /* 新存档 */ }
  const persist = () => { try { localStorage.setItem(SAVE_KEY, JSON.stringify(S)); } catch (e) { /* 忽略 */ } };
  const I = () => ISSUES[S.idx];
  const C = () => S.cur;

  // ---------- 声音 ----------
  let ac = null;
  function tone(f, d = 0.12, type = 'sine', vol = 0.1, delay = 0) {
    if (!S.sound) return;
    try {
      ac = ac || new (window.AudioContext || window.webkitAudioContext)();
      const t = ac.currentTime + delay, o = ac.createOscillator(), g = ac.createGain();
      o.type = type; o.frequency.value = f;
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
      o.connect(g).connect(ac.destination); o.start(t); o.stop(t + d + 0.05);
    } catch (e) { /* 不支持音频 */ }
  }
  const sfx = {
    click: () => tone(700, 0.05, 'sine', 0.05),
    tick: () => tone(1500, 0.03, 'square', 0.025),
    msg: () => { tone(880, 0.07, 'sine', 0.06); tone(1175, 0.09, 'sine', 0.05, 0.06); },
    give: () => [784, 1046, 1318].forEach((f, i) => tone(f, 0.18, 'triangle', 0.09, i * 0.07)),
    wrong: () => { tone(240, 0.14, 'square', 0.04); tone(190, 0.18, 'square', 0.04, 0.1); },
    stamp: () => { tone(120, 0.2, 'sawtooth', 0.08); tone(90, 0.25, 'triangle', 0.08, 0.03); },
    place: () => tone(520, 0.08, 'triangle', 0.08),
    good: () => [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.3, 'triangle', 0.1, i * 0.09)),
    print: () => { for (let i = 0; i < 8; i++) tone(180 + (i % 2) * 40, 0.06, 'square', 0.03, i * 0.12); }
  };

  // ---------- 通用 UI ----------
  function show(id) { document.querySelectorAll('.screen').forEach(s => s.classList.toggle('active', s.id === id)); window.scrollTo(0, 0); }
  function toast(msg) { const t = $('toast'); t.textContent = msg; t.classList.add('show'); clearTimeout(toast.tm); toast.tm = setTimeout(() => t.classList.remove('show'), 2200); }
  function openModal(html) { $('modalCard').innerHTML = html; $('modalCard').scrollTop = 0; $('modal').classList.add('show'); }
  function closeModal() { $('modal').classList.remove('show'); }
  const onClose = fn => $('modalCard').querySelectorAll('[data-close]').forEach(b => b.onclick = () => { sfx.click(); closeModal(); if (fn) fn(); });
  const shake = () => { const c = $('modalCard'); c.classList.remove('shake'); void c.offsetWidth; c.classList.add('shake'); };
  $('modal').addEventListener('click', e => { if (e.target.id === 'modal' && !$('modal').dataset.lock) closeModal(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && $('modal').classList.contains('show') && !$('modal').dataset.lock) closeModal(); });
  const fill = s => s.replace(/\{name\}/g, S.name || '你');
  const evName = id => I().evidence[id].name;
  const evCard = (id, extra = '') => {
    const e = I().evidence[id];
    return `<button class="ev${C().fresh.includes(id) ? ' new' : ''}${I().key.includes(id) ? ' key' : ''}${extra}" data-ev="${id}"><span class="ic">${KINDS[e.kind].icon}</span><b>${esc(e.name)}</b><small>${KINDS[e.kind].name}</small></button>`;
  };
  function evDetail(id, actions = '') {
    const e = I().evidence[id];
    openModal(`<h2>${KINDS[e.kind].icon} ${esc(e.name)}</h2><div class="ev-detail">${e.svg ? Art.pic(e.svg) : ''}${esc(e.text)}</div><div class="modal-actions"><button class="btn" data-close>收起</button>${actions}</div>`);
    onClose();
  }
  document.querySelectorAll('[data-back]').forEach(b => b.onclick = () => { sfx.click(); goTitle(); });

  // ---------- 标题页 ----------
  function goTitle() {
    $('titleArt').innerHTML = Art.pic('title');
    $('btnStart').textContent = !S.introDone ? '加入校报社' : S.done ? '看看我的记者证' : `继续 · 第 ${S.idx + 1} 期`;
    $('btnSoundT').textContent = S.sound ? '🔊' : '🔇';
    const stars = S.album.reduce((s, r) => s + (r ? r.stars : 0), 0);
    $('titleInfo').textContent = S.done ? `已出版 4 期 · 共 ${S.results.reduce((s, r) => s + r.stars, 0)} 颗星` : S.introDone ? `${S.name}，第 ${S.idx + 1} 期正在制作中` : stars ? `剪报册里已有 ${S.album.filter(Boolean).length} 期` : '采访、找证据、改稿、拼版——每周五，出一期真正的报纸';
    show('scr-title');
  }
  $('btnStart').onclick = () => {
    sfx.click();
    if (S.done) { showCard(); return; }
    if (!S.introDone) { runChat(INTRO.concat(I().brief), { sub: '第 1 期', button: '开始采访', done: startInv }); return; }
    if (C().phase === 'brief') { runChat(I().brief, { sub: `第 ${I().no} 期`, button: '开始采访', done: startInv }); return; }
    enterGame();
  };
  $('btnClips').onclick = () => { sfx.click(); renderClips(); };
  $('btnBook').onclick = () => { sfx.click(); renderBook(); };
  $('btnSoundT').onclick = () => { S.sound = !S.sound; persist(); goTitle(); };
  $('btnReset').onclick = () => {
    openModal('<h2>从头开始？</h2><p>四期的进度都会清空，剪报册会保留。</p><div class="modal-actions"><button class="btn" data-close>再想想</button><button class="btn primary" id="mYes">从头开始</button></div>');
    onClose();
    $('mYes').onclick = () => { restart(true); closeModal(); goTitle(); toast('一切重新开始啦'); };
  };
  function restart(full) {
    const keep = { sound: S.sound, album: S.album, clears: S.clears, name: full ? '' : S.name, tips: full ? {} : S.tips };
    S = Object.assign(fresh(), keep);
    if (!full) S.introDone = true;
    persist();
  }

  // ---------- 群聊 ----------
  let chatTm = null;
  function runChat(lines, { sub = '', button = '继续', done }) {
    $('chatSub').textContent = sub; $('chatBody').innerHTML = ''; $('chatFoot').innerHTML = '';
    show('scr-chat');
    clearTimeout(chatTm);
    let i = 0;
    const add = (who, text) => {
      const p = PEOPLE[who], cls = who === 'sys' ? 'sys' : who === 'me' ? 'me' : '';
      const name = who === 'me' ? S.name : p.name;
      $('chatBody').insertAdjacentHTML('beforeend', who === 'sys' ? `<div class="msg sys"><div class="bb">${esc(fill(text))}</div></div>`
        : `<div class="msg ${cls}"><div class="av">${p.avatar}</div><div><div class="nm">${esc(name)}</div><div class="bb">${esc(fill(text))}</div></div></div>`);
      $('chatBody').scrollTop = 1e6;
      sfx.msg();
    };
    const step = () => {
      if (i >= lines.length) {
        $('chatFoot').innerHTML = `<button class="btn primary" id="chatGo">${button}</button>`;
        $('chatGo').onclick = () => { sfx.click(); done(); };
        return;
      }
      const ln = lines[i++];
      if (ln.input === 'name') {
        $('chatFoot').innerHTML = `<input id="nameIn" maxlength="6" placeholder="你的名字（最多 6 个字）" value="${esc(S.name)}"><button class="btn primary" id="nameGo">发送</button>`;
        const go = () => {
          const v = $('nameIn').value.trim();
          if (!v) { toast('先写下你的名字吧'); return; }
          S.name = v; persist(); $('chatFoot').innerHTML = ''; add('me', `我叫${v}！`); setTimeout(step, 600);
        };
        $('nameGo').onclick = go; $('nameIn').onkeydown = e => { if (e.key === 'Enter') go(); };
        setTimeout(() => $('nameIn') && $('nameIn').focus(), 50);
        return;
      }
      add(ln[0], ln[1]);
      $('chatFoot').innerHTML = '<button class="btn small" id="chatSkip">跳过 ⏭</button>';
      $('chatSkip').onclick = () => { clearTimeout(chatTm); while (i < lines.length && !lines[i].input) { const l = lines[i++]; add(l[0], l[1]); } step(); };
      chatTm = setTimeout(step, Math.min(2200, 700 + fill(ln[1]).length * 22));
    };
    step();
  }
  $('chatHome').onclick = () => { sfx.click(); clearTimeout(chatTm); goTitle(); };

  function startInv() {
    S.introDone = true; C().phase = 'inv'; persist(); enterGame();
    if (!S.tips.hb0) { S.tips.hb0 = true; persist(); showHandbookPage(0, '入社礼物 · 记者手册 第 1 页'); }
  }

  // ---------- 游戏外壳 ----------
  function enterGame() {
    show('scr-game');
    $('issueName').textContent = `第 ${I().no} 期 · ${I().date}`;
    $('btnSound').textContent = S.sound ? '🔊' : '🔇';
    renderPhase();
  }
  function renderSteps() {
    const k = PHASES.findIndex(p => p[0] === C().phase);
    $('steps').innerHTML = PHASES.map(([, n], i) => `<span class="step${i === k ? ' on' : i < k ? ' done' : ''}">${i < k ? '✓ ' : ''}${n}</span>`).join('');
    $('btnHint').style.display = ['inv', 'check', 'head', 'layout'].includes(C().phase) ? '' : 'none';
  }
  function renderPhase() {
    renderSteps();
    ({ inv: renderInv, check: renderCheck, head: renderHead, layout: renderLayout, paper: renderPaper })[C().phase]();
  }
  $('btnHome').onclick = () => { sfx.click(); persist(); goTitle(); };
  $('btnSound').onclick = () => { S.sound = !S.sound; persist(); $('btnSound').textContent = S.sound ? '🔊' : '🔇'; };
  $('btnHB').onclick = () => { sfx.click(); handbookModal(); };
  $('btnHint').onclick = () => { sfx.click(); ({ inv: invHint, check: checkHint, head: headHint, layout: layHint })[C().phase](); };
  const go = phase => { C().phase = phase; persist(); window.scrollTo(0, 0); renderPhase(); };

  // ---------- 采访 ----------
  const keyFound = () => I().key.filter(k => C().found.includes(k)).length;
  function addEvidence(id) {
    if (C().found.includes(id)) return false;
    C().found.push(id); C().fresh.push(id); sfx.give();
    setTimeout(() => toast(`📌 新证据：${evName(id)}`), 200);
    return true;
  }
  function renderInv() {
    const c = C(), iss = I();
    const sel = c.sel;
    const people = iss.cast.map(pid => { const p = PEOPLE[pid]; return `<button class="pcard${sel === pid ? ' on' : ''}" data-p="${pid}"><span class="av">${p.avatar}</span><span><b>${p.name}</b><small>${p.role}</small></span>${c.talked.includes(pid) ? '' : '<i class="dot" title="还没聊过"></i>'}</button>`; }).join('');
    let talk = '<div class="empty-talk">👈 点一个人，开始采访。<br>把证据本里的东西出示给他们，也许会有新发现。</div>';
    if (sel) {
      const p = PEOPLE[sel], log = (c.log[sel] || []).slice(-8);
      talk = `<div class="talk-head"><span class="av">${p.avatar}</span><div><b>${p.name}</b><span class="muted">${p.role}</span></div></div>
        <div class="log" id="talkLog">${log.map(l => l.q ? `<div class="line q">📎 出示：${esc(evName(l.q))}</div>` : `<div class="line">${esc(l.say)}${l.give ? `<br><span class="got">📌 新证据：${esc(evName(l.give))}</span>` : ''}</div>`).join('')}</div>
        <div class="talk-actions"><button class="btn blue" id="btnPresent">📎 出示证据</button></div>`;
    }
    const all = keyFound() === iss.key.length;
    $('stage').innerHTML = `<div class="banner"><span style="font-size:24px">❓</span><div class="grow"><b>本期要查清：</b>${esc(iss.question)}</div><button class="btn small" id="btnBrief">再看任务</button></div>
      <div class="inv"><div class="people">${people}</div>
        <div class="panel">${talk}</div>
        <div class="panel"><h3>证据本（${c.found.length}）· 点开细看</h3><div class="ev-grid">${c.found.map(id => evCard(id)).join('')}</div>
          <div class="progress"><span class="muted">关键证据 ${keyFound()}/${iss.key.length}</span><span class="pips">${iss.key.map(k => `<i class="${c.found.includes(k) ? 'on' : ''}"></i>`).join('')}</span></div>
          <div class="progress"><span class="muted">${all ? '证据齐了，去核实稿子吧！' : '还有关键证据没找到'}</span><button class="btn primary" id="toCheck" ${all ? '' : 'disabled'}>开始核实 →</button></div></div></div>`;
    c.fresh = [];
    $('stage').querySelectorAll('[data-p]').forEach(b => b.onclick = () => selectPerson(b.dataset.p));
    $('stage').querySelectorAll('[data-ev]').forEach(b => b.onclick = () => {
      const id = b.dataset.ev;
      evDetail(id, c.sel ? `<button class="btn blue" id="mPresent">📎 出示给${PEOPLE[c.sel].name}</button>` : '');
      if ($('mPresent')) $('mPresent').onclick = () => { closeModal(); present(c.sel, id); };
    });
    if ($('btnPresent')) $('btnPresent').onclick = () => pickEvidence(sel);
    if ($('talkLog')) $('talkLog').scrollTop = 1e6;
    $('btnBrief').onclick = () => { openModal(`<h2>本期任务</h2>${iss.brief.map(([w, t]) => `<p style="margin-bottom:6px"><b>${PEOPLE[w].name}：</b>${esc(fill(t))}</p>`).join('')}<div class="modal-actions"><button class="btn primary" data-close>知道了</button></div>`); onClose(); };
    $('toCheck').onclick = () => { sfx.stamp(); go('check'); if (!S.tips.check) { S.tips.check = true; persist(); checkTip(); } };
  }
  function selectPerson(pid) {
    const c = C(); c.sel = pid; sfx.click();
    if (!c.talked.includes(pid)) {
      c.talked.push(pid);
      const t = I().talk[pid] || { say: '你好呀。' };
      const give = t.give && !c.found.includes(t.give) ? t.give : null;
      (c.log[pid] = c.log[pid] || []).push({ say: t.say || (t.give ? I().evidence[t.give].text : ''), give });
      if (give) addEvidence(give);
      if (t.say && t.give && give) c.log[pid].push({ say: I().evidence[t.give].text });
    }
    persist(); renderInv();
  }
  function pickEvidence(pid) {
    openModal(`<h2>出示给${PEOPLE[pid].name}</h2><p class="muted">选一样证据给对方看。想清楚：这件东西能让对方想起什么？</p>
      <div class="ev-grid" style="margin-top:10px">${C().found.map(id => evCard(id, ' pick')).join('')}</div><div class="modal-actions"><button class="btn" data-close>算了</button></div>`);
    onClose();
    $('modalCard').querySelectorAll('[data-ev]').forEach(b => b.onclick = () => { closeModal(); present(pid, b.dataset.ev); });
  }
  function present(pid, ev) {
    const c = C(), log = (c.log[pid] = c.log[pid] || []);
    log.push({ q: ev });
    const r = ((I().react || {})[pid] || {})[ev];
    if (!r) { c.wrong++; log.push({ say: rand(DEFAULT_LINES) }); sfx.wrong(); }
    else {
      const o = typeof r === 'string' ? { say: r } : r;
      const give = o.give && !c.found.includes(o.give) ? o.give : null;
      if (o.give && !give) log.push({ say: (o.say ? o.say + ' ' : '') + '（这件事，你已经记在证据本里了。）' });
      else {
        log.push({ say: o.say || (give ? I().evidence[give].text : ''), give });
        if (give && o.say) log.push({ say: I().evidence[give].text });
      }
      if (give) addEvidence(give); else sfx.click();
    }
    persist(); renderInv();
  }
  function invHint() {
    const next = I().key.find(k => !C().found.includes(k));
    if (!next) { simpleTip('证据已经齐了！点右下角的“开始核实”。'); return; }
    hintModal(`inv_${next}`, I().hints[next], () => C().hintInv++);
  }
  function hintModal(key, list, onSpend) {
    const lv = C().hintLv[key] || 0;
    openModal(`<div class="talk-head"><span class="av">${PEOPLE.orange.avatar}</span><div><b>橙子学姐</b><span class="muted">“卡住了？我可以提醒你一点点。”</span></div></div>
      ${lv ? `<ul class="hint-list">${list.slice(0, lv).map((t, i) => `<li><b>提示 ${i + 1}</b>${esc(t)}</li>`).join('')}</ul>` : ''}
      <p class="muted" style="margin-top:8px">用了提示，这一步就拿不到满分徽章了。</p>
      <div class="modal-actions"><button class="btn" data-close>我自己再想想</button>${lv < list.length ? `<button class="btn primary" id="mHint">${['给我一点方向', '再具体一点', '直接告诉我'][lv]}</button>` : ''}</div>`);
    onClose();
    if ($('mHint')) $('mHint').onclick = () => { if (!lv) onSpend(); C().hintLv[key] = lv + 1; persist(); hintModal(key, list, onSpend); };
  }
  const simpleTip = text => { openModal(`<div class="talk-head"><span class="av">${PEOPLE.orange.avatar}</span><div><b>橙子学姐</b></div></div><p>${text}</p><div class="modal-actions"><button class="btn primary" data-close>好的</button></div>`); onClose(); };

  // ---------- 核实 ----------
  const markOk = (s, m) => m && m.type === s.type && (s.type !== 'wrong' || s.proof.includes(m.proof));
  const badCount = () => I().draft.filter((s, i) => !markOk(s, C().marks[i])).length;
  function explain(s) {
    if (s.type === 'ok') return `这句没问题，「${(s.src || []).map(evName).join('」「')}」可以证明。`;
    if (s.type === 'wrong') return `这句和「${evName(s.proof[0])}」对不上。应该改成：“${s.fix}”`;
    if (s.type === 'opinion') return '这是写稿人自己的看法，不是能用证据检验的事实，新闻里要删掉。';
    return '整个调查里，没有任何证据能证明这句话。证明不了，就不能写进新闻。';
  }
  function checkTip() {
    openModal(`<h2>怎么核实稿子</h2><p>点稿子里的每一句话，给它一个判断：</p>
      <ul class="legend-list" style="margin:10px 0">${Object.keys(MARKS).map(k => `<li><span class="tag ${k}">${MARKS[k].icon} ${MARKS[k].name}</span><span>${MARKS[k].desc}</span></li>`).join('')}</ul>
      <p>全部判断完，交给社长。社长只会告诉你“还有几句不对”，不会告诉你是哪几句。</p><div class="modal-actions"><button class="btn primary" data-close>明白了</button></div>`);
    onClose();
  }
  function renderCheck() {
    const c = C(), iss = I(), n = iss.draft.length, done = iss.draft.filter((s, i) => c.marks[i]).length;
    const tag = i => { const m = c.marks[i]; if (!m) return ''; return `<span class="tag ${m.type}">${MARKS[m.type].icon} ${MARKS[m.type].name}${m.type === 'wrong' && m.proof ? '：' + esc(evName(m.proof)) : ''}</span>`; };
    $('stage').innerHTML = `<div class="banner"><span style="font-size:24px">🔍</span><div class="grow"><b>核实稿子：</b>点每一句话，判断它对不对。全部判断完，交给社长。</div><button class="btn small" id="btnHow">怎么判断？</button></div>
      <div class="check"><div class="draft"><div class="by">作者：${esc(iss.draftBy)} · 初稿</div>${iss.draft.map((s, i) => `<span class="sent${c.locked.includes(i) ? ' locked' : ''}" data-s="${i}"><span class="no">${i + 1}</span>${esc(s.t)}${tag(i)}</span>`).join(' ')}</div>
        <div class="panel"><h3>判断进度 ${done}/${n}</h3>
          <ul class="legend-list">${Object.keys(MARKS).map(k => `<li><span class="tag ${k}">${MARKS[k].icon} ${MARKS[k].name}</span><span class="muted">${MARKS[k].desc}</span></li>`).join('')}</ul>
          <div class="progress"><span class="muted">${c.tries ? `已经退回 ${c.tries} 次` : '社长只告诉你错了几句'}</span><button class="btn primary" id="btnSubmit" ${done < n ? 'disabled' : ''}>交给社长 ✉️</button></div>
          <h3 style="margin-top:14px">证据本 · 点开细看</h3><div class="ev-grid">${c.found.map(id => evCard(id)).join('')}</div></div></div>`;
    $('stage').querySelectorAll('[data-s]').forEach(b => b.onclick = () => markModal(+b.dataset.s));
    $('stage').querySelectorAll('[data-ev]').forEach(b => b.onclick = () => evDetail(b.dataset.ev));
    $('btnHow').onclick = checkTip;
    $('btnSubmit').onclick = submitCheck;
  }
  function markModal(i) {
    const c = C(), s = I().draft[i];
    if (c.locked.includes(i)) { simpleTip(`这一句社长已经帮你改好了：${esc(explain(s))}`); return; }
    const m = Object.assign({}, c.marks[i] || {});
    const draw = () => {
      openModal(`<h2>第 ${i + 1} 句</h2><div class="ev-detail" style="font-family:var(--serif);font-size:17px">${esc(s.t)}</div>
        <div class="opt-list">${Object.keys(MARKS).map(k => `<button class="opt${m.type === k ? ' on' : ''}" data-m="${k}"><b>${MARKS[k].icon} ${MARKS[k].name}</b><small>${MARKS[k].desc}</small></button>`).join('')}</div>
        ${m.type === 'wrong' ? `<p class="muted">哪一条证据和它对不上？</p><div class="ev-grid" style="margin-top:6px">${c.found.map(id => `<button class="ev pick${m.proof === id ? ' on' : ''}" data-pf="${id}" style="${m.proof === id ? 'border-color:var(--red);background:#fdeeed' : ''}"><span class="ic">${KINDS[I().evidence[id].kind].icon}</span><b>${esc(evName(id))}</b></button>`).join('')}</div>` : ''}
        <div class="modal-actions"><button class="btn" data-close>取消</button><button class="btn primary" id="mOk" ${!m.type || (m.type === 'wrong' && !m.proof) ? 'disabled' : ''}>确定</button></div>`);
      onClose();
      $('modalCard').querySelectorAll('[data-m]').forEach(b => b.onclick = () => { m.type = b.dataset.m; if (m.type !== 'wrong') delete m.proof; sfx.tick(); draw(); });
      $('modalCard').querySelectorAll('[data-pf]').forEach(b => b.onclick = () => { m.proof = b.dataset.pf; sfx.tick(); draw(); });
      $('mOk').onclick = () => { c.marks[i] = m; persist(); closeModal(); sfx.place(); renderCheck(); };
    };
    draw();
  }
  function submitCheck() {
    const c = C(), bad = badCount();
    sfx.stamp();
    if (!bad) { sfx.good(); passCheck(); return; }
    c.tries++; persist();
    let extra = '';
    if (c.tries >= 3) {
      const i = I().draft.findIndex((s, k) => !markOk(s, c.marks[k]));
      revealSentence(i); c.hintCheck++;
      extra = `<p style="margin-top:10px">退回第 ${c.tries} 次了，我帮你改好了第 ${i + 1} 句：${esc(explain(I().draft[i]))}</p>`;
      persist();
    }
    openModal(`<div class="talk-head"><span class="av">${PEOPLE.orange.avatar}</span><div><b>橙子学姐</b><span class="muted">退回修改</span></div></div>
      <p>还有 <b style="color:var(--red);font-size:20px">${bad}</b> 句判断得不对。${bad > 1 ? '' : '就差一点了！'}</p>
      <p class="muted">提醒：判断“对不上”时，选的证据也要选对；“找不到证据”和“观点”不一样。</p>${extra}
      <div class="modal-actions"><button class="btn primary" data-close>再看看</button></div>`);
    shake(); onClose(renderCheck);
  }
  function revealSentence(i) {
    const s = I().draft[i], c = C();
    c.marks[i] = { type: s.type, proof: s.type === 'wrong' ? s.proof[0] : undefined };
    if (!c.locked.includes(i)) c.locked.push(i);
  }
  function checkHint() {
    const c = C(), i = I().draft.findIndex((s, k) => !markOk(s, c.marks[k]));
    if (i < 0) { simpleTip('每一句都判断对了！交给我吧。'); return; }
    openModal(`<div class="talk-head"><span class="av">${PEOPLE.orange.avatar}</span><div><b>橙子学姐</b><span class="muted">“要我帮你改一句吗？”</span></div></div>
      <p class="muted">我会直接改好一句你还没判断对的。用了提示，这一步就拿不到满分徽章了。</p>
      <div class="modal-actions"><button class="btn" data-close>我自己来</button><button class="btn primary" id="mHint">帮我改一句</button></div>`);
    onClose();
    $('mHint').onclick = () => { revealSentence(i); c.hintCheck++; persist(); simpleTip(`第 ${i + 1} 句：${esc(explain(I().draft[i]))}`); renderCheck(); };
  }
  const finalSentences = iss => iss.draft.filter(s => s.type === 'ok' || s.type === 'wrong').map(s => s.type === 'ok' ? s.t : s.fix);
  function articleCompare(iss) {
    return `<div class="draft fixed-article" style="font-size:15px;line-height:1.9">${iss.draft.map(s => s.type === 'ok' ? `<p>${esc(s.t)}</p>` : s.type === 'wrong' ? `<p><span class="rm">${esc(s.t)}</span><br><span class="fx">✏️ ${esc(s.fix)}</span></p>` : `<p><span class="rm">${esc(s.t)}</span> <span class="tag ${s.type}">删掉：${MARKS[s.type].name}</span></p>`).join('')}</div>`;
  }
  function passCheck() {
    openModal(`<h2>✅ 社长：通过！</h2><p class="muted">改好的稿子是这样的：</p>${articleCompare(I())}<div class="modal-actions"><button class="btn primary" data-close>去起标题 →</button></div>`);
    onClose(() => go('head'));
  }

  // ---------- 标题 ----------
  function renderHead() {
    const c = C(), iss = I();
    $('stage').innerHTML = `<div class="banner"><span style="font-size:24px">📰</span><div class="grow"><b>起标题：</b>标题是读者第一眼看到的。选一个<b>准确</b>、又能让人<b>想读</b>的。</div></div>
      <div class="heads">${iss.headlines.map((h, i) => `<button class="head-opt${c.headBad.includes(i) ? ' bad' : ''}" data-h="${i}">${esc(h.t)}${c.headBad.includes(i) ? `<span class="why">✗ ${esc(h.why)}</span>` : ''}</button>`).join('')}
        <details class="panel" style="margin-top:6px"><summary class="muted" style="cursor:pointer">再看一眼改好的稿子</summary><div style="margin-top:8px;font-family:var(--serif)">${finalSentences(iss).map(esc).join('')}</div></details></div>`;
    $('stage').querySelectorAll('[data-h]').forEach(b => b.onclick = () => pickHead(+b.dataset.h));
  }
  function pickHead(i) {
    const c = C(), h = I().headlines[i];
    if (c.headBad.includes(i)) return;
    if (h.s === 2) {
      sfx.good(); c.headline = h.t; persist();
      openModal(`<h2>✅ 就用这个！</h2><div class="ev-detail" style="font-family:var(--serif);font-size:19px;font-weight:900">${esc(h.t)}</div><p style="margin-top:8px">${esc(h.why)}</p><div class="modal-actions"><button class="btn primary" data-close>去排版 →</button></div>`);
      onClose(() => { go('layout'); if (!S.tips.layout) { S.tips.layout = true; persist(); layoutTip(); } });
    } else { sfx.wrong(); c.headTries++; c.headBad.push(i); persist(); renderHead(); }
  }
  function headHint() { simpleTip('好标题要过两关：第一，和证据说的一样，不夸大、不吓人；第二，读者只看标题，也能知道发生了什么。'); }

  // ---------- 排版 ----------
  function layoutTip() {
    openModal(`<h2>怎么排版</h2><p>把右边的稿件一块一块拼进版面，要<b>填满整版</b>，不能留空，也不能重叠。</p>
      <ul class="legend-list" style="margin:10px 0"><li>① 点一块稿件选中它（可以按“转个方向”）</li><li>② 再点版面上的一个格子，稿件的<b>左上角</b>会放在那里</li><li>③ 点已经放好的稿件，可以把它拿下来</li><li>④ 斜条纹的是广告位，不能动</li></ul>
      <p>还要遵守版面规则：头条顶着报头；照片、图表要紧挨着它们的文章。</p><div class="modal-actions"><button class="btn primary" data-close>开始排版</button></div>`);
    onClose();
  }
  const dims = p => { const r = C().rot[p.id]; return r ? { w: p.h, h: p.w } : { w: p.w, h: p.h }; };
  const kindName = { lead: '头条', photo: '照片', chart: '图表', brief: '简讯', weather: '天气', puzzle: '谜题角', letter: '读者来信', interview: '专访', ad: '广告' };
  function renderLayout() {
    const c = C(), L = I().layout;
    const placed = c.place, unplaced = L.pieces.filter(p => !placed[p.id]);
    if (c.pick && placed[c.pick]) c.pick = null;
    const probs = Layout.problems(L, placed), errIds = probs.map(p => p.id);
    const g = Layout.occupancy(L, placed), empty = g.flat().filter(v => !v).length;
    const rules = [`<li class="${empty ? '' : 'ok'}">${empty ? '○' : '✓'} 填满整版${empty ? `（还空着 ${empty} 格）` : ''}</li>`]
      .concat(L.pieces.filter(p => p.kind === 'lead' || p.of).map(p => {
        const txt = p.kind === 'lead' ? '头条顶着报头（最上面一行）' : `「${p.title}」紧挨着「${Layout.piece(L, p.of).title}」`;
        const on = placed[p.id] && (!p.of || placed[p.of]), bad = probs.some(x => x.id === p.id);
        return `<li class="${!on ? '' : bad ? 'no' : 'ok'}">${!on ? '○' : bad ? '✗' : '✓'} ${txt}</li>`;
      }));
    const ready = !empty && !probs.length;
    const label = p => p.kind === 'lead' ? `头条<small>${esc(c.headline || '')}</small>` : `${esc(p.title)}<small>${kindName[p.kind]}</small>`;
    $('stage').innerHTML = `<div class="banner"><span style="font-size:24px">🧩</span><div class="grow"><b>排版：</b>把所有稿件拼进版面，填满、不重叠，还要守规则。</div><button class="btn small" id="btnHow">怎么拼？</button></div>
      <div class="lay"><div class="board-wrap"><div class="mast-mini">星期五周报</div>
        <div class="board" id="board"><div class="cells" id="cells"></div><div class="pieces" id="pieces">
          ${L.fixed.map(f => `<div class="blk fixed" style="grid-column:${f.x + 1}/span ${f.w};grid-row:${f.y + 1}/span ${f.h}">广告<small>${esc(f.title)}</small></div>`).join('')}
          ${Object.keys(placed).map(id => { const p = Layout.piece(L, id), r = placed[id]; return `<div class="blk k-${p.kind}${errIds.includes(id) ? ' err' : ''}" data-pl="${id}" style="grid-column:${r.x + 1}/span ${r.w};grid-row:${r.y + 1}/span ${r.h}">${label(p)}</div>`; }).join('')}
        </div></div></div>
        <div class="panel"><h3>待排的稿件（${unplaced.length}）</h3>
          <div class="tray">${unplaced.map(p => { const d = dims(p); return `<button class="tp${c.pick === p.id ? ' sel' : ''}" data-tp="${p.id}"><span class="shape" style="grid-template-columns:repeat(${d.w},auto)">${'<i class="k-' + p.kind + '"></i>'.repeat(d.w * d.h)}</span><small>${esc(p.kind === 'lead' ? '头条' : p.title)}</small></button>`; }).join('') || '<span class="muted">全部排进去了！</span>'}</div>
          <div class="talk-actions"><button class="btn small" id="btnRot" ${c.pick && !Layout.piece(L, c.pick).lock && Layout.piece(L, c.pick).w !== Layout.piece(L, c.pick).h ? '' : 'disabled'}>🔄 转个方向</button><button class="btn small" id="btnClearL">全部拿下来</button></div>
          <h3 style="margin-top:14px">版面规则</h3><ul class="rules">${rules.join('')}</ul>
          <div class="progress"><span class="muted">${ready ? '版面完成，可以出刊了！' : c.pick ? '现在点版面上的格子，放下它' : '先点一块稿件'}</span><button class="btn primary" id="btnPrint" ${ready ? '' : 'disabled'}>送去印刷 🖨️</button></div></div></div>`;
    const board = $('board'), cw = (board.clientWidth - (L.cols - 1) * 3) / L.cols, rh = Math.max(34, Math.round(cw * 0.72));
    [$('cells'), $('pieces')].forEach(el => { el.style.gridTemplateColumns = `repeat(${L.cols},1fr)`; el.style.gridTemplateRows = `repeat(${L.rows},${rh}px)`; });
    $('cells').innerHTML = Array.from({ length: L.cols * L.rows }, (_, k) => `<div class="cell" data-c="${k % L.cols},${Math.floor(k / L.cols)}"></div>`).join('');
    const cells = [...$('cells').children];
    const preview = (x, y, on) => {
      cells.forEach(el => el.classList.remove('ok', 'bad'));
      if (!on || !c.pick) return;
      const d = dims(Layout.piece(L, c.pick)), r = { x, y, w: d.w, h: d.h }, okk = Layout.fits(L, Layout.occupancy(L, placed), r);
      for (let yy = y; yy < Math.min(L.rows, y + d.h); yy++) for (let xx = x; xx < Math.min(L.cols, x + d.w); xx++) cells[yy * L.cols + xx].classList.add(okk ? 'ok' : 'bad');
    };
    cells.forEach(el => {
      const [x, y] = el.dataset.c.split(',').map(Number);
      el.onmouseenter = () => preview(x, y, true); el.onmouseleave = () => preview(x, y, false);
      el.onclick = () => placeAt(x, y);
    });
    $('stage').querySelectorAll('[data-tp]').forEach(b => b.onclick = () => { c.pick = c.pick === b.dataset.tp ? null : b.dataset.tp; sfx.tick(); renderLayout(); });
    $('stage').querySelectorAll('[data-pl]').forEach(b => b.onclick = () => { const id = b.dataset.pl; const r = placed[id], p = Layout.piece(L, id); delete placed[id]; c.rot[id] = r.w !== p.w; c.pick = id; sfx.tick(); persist(); renderLayout(); });
    $('btnRot').onclick = () => { c.rot[c.pick] = !c.rot[c.pick]; sfx.tick(); persist(); renderLayout(); };
    $('btnClearL').onclick = () => { c.place = {}; c.pick = null; sfx.click(); persist(); renderLayout(); };
    $('btnHow').onclick = layoutTip;
    $('btnPrint').onclick = publish;
  }
  function placeAt(x, y) {
    const c = C(), L = I().layout;
    if (!c.pick) { toast('先在右边点一块稿件'); return; }
    const p = Layout.piece(L, c.pick), d = dims(p), r = { x, y, w: d.w, h: d.h };
    if (!Layout.fits(L, Layout.occupancy(L, c.place), r)) { sfx.wrong(); toast(x + d.w > L.cols || y + d.h > L.rows ? '超出版面了，换个位置或者转个方向' : '这里和别的稿件重叠了'); return; }
    c.place[p.id] = r; c.pick = null; sfx.place();
    const next = L.pieces.find(q => !c.place[q.id]);
    if (next) c.pick = next.id;
    persist(); renderLayout();
  }
  function layHint() {
    const c = C(), L = I().layout;
    const sol = Layout.bestSolution(L, c.place);
    const id = L.pieces.map(p => p.id).find(k => !c.place[k] || ['x', 'y', 'w', 'h'].some(f => c.place[k][f] !== sol[k][f]));
    if (!id) { simpleTip('版面已经拼好了，送去印刷吧！'); return; }
    openModal(`<div class="talk-head"><span class="av">${PEOPLE.orange.avatar}</span><div><b>橙子学姐</b><span class="muted">“我帮你摆好一块？”</span></div></div>
      <p class="muted">我会把一块稿件放到能拼成整版的位置上，挡路的稿件会先拿下来。用了提示，这一步就拿不到满分徽章了。</p>
      <div class="modal-actions"><button class="btn" data-close>我自己来</button><button class="btn primary" id="mHint">帮我摆一块</button></div>`);
    onClose();
    $('mHint').onclick = () => {
      const t = sol[id];
      Object.keys(c.place).forEach(k => { if (k !== id && overlap(c.place[k], t)) delete c.place[k]; });
      c.place[id] = t; c.hintLay++; c.pick = null; persist(); closeModal(); sfx.place();
      toast(`社长摆好了「${Layout.piece(L, id).kind === 'lead' ? '头条' : Layout.piece(L, id).title}」`); renderLayout();
    };
  }
  const overlap = (a, b) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;

  // ---------- 出刊 ----------
  function publish() {
    const c = C(), iss = I();
    const badges = [c.wrong <= 3 && !c.hintInv, c.tries <= 1 && !c.hintCheck, c.headTries === 0, !c.hintLay];
    const n = badges.filter(Boolean).length, stars = n === 4 ? 3 : n >= 2 ? 2 : 1;
    const res = { no: iss.no, stars, badges, headline: c.headline, text: finalSentences(iss), place: JSON.parse(JSON.stringify(c.place)), wrong: c.wrong, tries: c.tries };
    S.results[S.idx] = res;
    if (!S.album[S.idx] || S.album[S.idx].stars <= stars) S.album[S.idx] = res;
    c.phase = 'paper'; persist();
    renderSteps();
    $('stage').innerHTML = '<div class="printing"><i>🖨️</i> 印刷中……</div>';
    sfx.print();
    setTimeout(() => { renderPaper(); sfx.good(); }, 1500);
  }
  function newsHtml(i, res) {
    const iss = ISSUES[i], L = iss.layout;
    const blk = (p, r) => {
      const pos = `grid-column:${r.x + 1}/span ${r.w};grid-row:${r.y + 1}/span ${r.h}`;
      if (p.kind === 'lead') return `<div class="nb lead" style="${pos}"><h4>${esc(res.headline)}</h4><p>${esc(res.text.join(''))}</p></div>`;
      if (p.kind === 'photo' || p.kind === 'chart') return `<div class="nb pic" style="${pos}">${Art.pic(p.svg, p.kind === 'chart' ? 'xMidYMid meet' : 'xMidYMax slice')}<div class="cap">${esc(p.text)}</div></div>`;
      return `<div class="nb ${p.kind}" style="${pos}"><h4>${esc(p.title)}</h4><p>${esc(p.text)}</p></div>`;
    };
    return `<div class="news"><div class="mast"><b>星期五周报</b></div><div class="meta"><span>梧桐中学校报社 · 第 ${iss.no} 期</span><span>2026年${iss.date} 星期五</span></div>
      <div class="news-grid" style="grid-template-columns:repeat(${L.cols},1fr);grid-template-rows:repeat(${L.rows},var(--nrh))">
        ${L.fixed.map(f => `<div class="nb ad" style="grid-column:${f.x + 1}/span ${f.w};grid-row:${f.y + 1}/span ${f.h}"><h4>${esc(f.title)}</h4><p>${esc(f.text)}</p></div>`).join('')}
        ${L.pieces.map(p => blk(p, res.place[p.id])).join('')}</div></div>`;
  }
  function renderPaper() {
    renderSteps();
    const iss = I(), res = S.results[S.idx], last = S.idx === ISSUES.length - 1, hb = HANDBOOK[iss.handbook];
    const names = [['🔎', '采访', `出示错了 ${res.wrong} 次，不超过 3 次且没用提示`], ['🔍', '核实', '最多退回 1 次，且没用提示'], ['📰', '标题', '第一次就选对'], ['🧩', '排版', '没用提示']];
    $('stage').innerHTML = `${newsHtml(S.idx, res)}
      <div class="eval panel"><h3>本期评价</h3><div class="stars">${'★'.repeat(res.stars)}${'☆'.repeat(3 - res.stars)}</div>
        <div class="badges">${names.map(([ic, n, d], k) => `<div class="badge${res.badges[k] ? ' on' : ''}"><b>${ic}</b>${n} ${res.badges[k] ? '✓' : '—'}<br><span class="muted">${d}</span></div>`).join('')}</div>
        <h3>报纸贴出去以后……</h3><div class="reacts">${iss.reactions.map(([w, t]) => `<div class="react"><span class="av">${PEOPLE[w].avatar}</span><div class="bb"><b>${PEOPLE[w].name}：</b>${esc(fill(t))}</div></div>`).join('')}</div>
        <div class="hb-page" style="margin-top:14px"><h3>📘 记者手册解锁新的一页：${esc(hb.title)}</h3><p>${esc(hb.text)}</p></div>
        <div class="modal-actions"><button class="btn primary" id="btnNext">${last ? '和大家告别 →' : `准备第 ${iss.no + 1} 期 →`}</button></div></div>`;
    $('btnNext').onclick = () => {
      sfx.click();
      if (last) { finale(); return; }
      S.idx++; S.cur = newCur(S.idx); persist();
      runChat(I().brief, { sub: `第 ${I().no} 期`, button: '开始采访', done: startInv });
    };
  }

  // ---------- 结局 ----------
  const total = () => S.results.reduce((s, r) => s + (r ? r.stars : 0), 0);
  const rankOf = n => RANKS.slice().reverse().find(r => n >= r.min);
  function finale() {
    const t = total();
    const praise = t >= 11 ? '四期报纸，没有一个错的事实。整个学校都在传，说校报来了个火眼金睛的新记者。' : t >= 8 ? '每一期，你都找到了真相，还把它讲得清清楚楚。' : '你一期比一期细心。会追问、肯较真，这比什么都重要。';
    const future = t >= 8 ? '下学期，《星期五周报》就交给你了，{name}主编！' : '下学期，你就是校报的正式记者了，{name}！';
    const lines = ENDING.map(([w, s]) => [w, s.replace('{praise}', praise).replace('{future}', future)]);
    runChat(lines, { sub: '最后一期', button: '领取记者证', done: () => { if (!S.done) { S.done = true; S.clears++; } persist(); showCard(); } });
  }
  function showCard() {
    const t = total();
    $('cardName').textContent = S.name; $('cardTitle').textContent = rankOf(t).name;
    $('cardStars').textContent = `★ ${t} / 12`;
    $('cardStats').innerHTML = S.results.map(r => `第 ${r.no} 期《${esc(r.headline)}》${'★'.repeat(r.stars)}`).join('<br>');
    show('scr-end');
  }
  $('btnEndClips').onclick = () => { sfx.click(); renderClips(); };
  $('btnEndHome').onclick = () => { sfx.click(); goTitle(); };
  $('btnEndAgain').onclick = () => {
    openModal('<h2>再当一次记者？</h2><p>四期会从头再来，剪报册里会留下你每一期最好的一版。</p><div class="modal-actions"><button class="btn" data-close>先不了</button><button class="btn primary" id="mYes">从第 1 期开始</button></div>');
    onClose();
    $('mYes').onclick = () => { closeModal(); restart(false); runChat(I().brief, { sub: '第 1 期', button: '开始采访', done: startInv }); };
  };

  // ---------- 剪报册 / 手册 ----------
  function renderClips() {
    $('clipList').innerHTML = ISSUES.map((iss, i) => {
      const r = S.album[i];
      return r ? `<button class="clip" data-clip="${i}"><span class="muted">第 ${iss.no} 期 · ${iss.date}</span><b>${esc(r.headline)}</b><span class="s">${'★'.repeat(r.stars)}${'☆'.repeat(3 - r.stars)}</span></button>`
        : `<div class="clip lock"><span class="muted">第 ${iss.no} 期 · ${iss.date}</span><b>还没出版</b></div>`;
    }).join('');
    $('clipView').innerHTML = '';
    $('clipList').querySelectorAll('[data-clip]').forEach(b => b.onclick = () => { const i = +b.dataset.clip; $('clipView').innerHTML = newsHtml(i, S.album[i]); $('clipView').scrollIntoView({ behavior: 'smooth' }); });
    show('scr-clips');
  }
  const unlockedPages = () => HANDBOOK.map((_, k) => k === 0 || !!S.album[k - 1] || !!S.results[k - 1]);
  function renderBook() {
    const u = unlockedPages();
    $('hbList').innerHTML = HANDBOOK.map((h, k) => u[k] ? `<div class="hb-page"><h3>第 ${k + 1} 页 · ${esc(h.title)}</h3><p>${esc(h.text)}</p></div>` : `<div class="hb-page lock"><h3>第 ${k + 1} 页 · ？？？</h3><p>出版第 ${k} 期后解锁</p></div>`).join('');
    show('scr-book');
  }
  function showHandbookPage(k, title) {
    const h = HANDBOOK[k];
    openModal(`<h2>📘 ${esc(title)}</h2><div class="hb-page"><h3>${esc(h.title)}</h3><p>${esc(h.text)}</p></div><div class="modal-actions"><button class="btn primary" data-close>记住了</button></div>`);
    onClose();
  }
  function handbookModal() {
    const u = unlockedPages();
    openModal(`<h2>📘 记者手册</h2><div class="hb">${HANDBOOK.map((h, k) => u[k] ? `<div class="hb-page"><h3>${esc(h.title)}</h3><p>${esc(h.text)}</p></div>` : '').join('')}</div><div class="modal-actions"><button class="btn primary" data-close>合上</button></div>`);
    onClose();
  }

  window.addEventListener('resize', () => { if ($('scr-game').classList.contains('active') && C().phase === 'layout') renderLayout(); });
  window.addEventListener('beforeunload', persist);
  goTitle();
})();
