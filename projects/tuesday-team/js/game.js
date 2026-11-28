// 星期二任务社 · 主流程、存档与评价
(() => {
  const $ = id => document.getElementById(id);
  const esc = Puzzles.esc;
  const PHASES = [['explore', '分头搜集'], ['solve', '小组解密'], ['result', '获得星章']];
  const newCur = idx => ({ phase: 'brief', found: [], selected: 'me', wrongAssign: 0, puzzle: 0, drafts: CHAPTERS[idx].puzzles.map(Puzzles.initial), attempts: CHAPTERS[idx].puzzles.map(() => 0), hints: {}, exploreHint: false });
  const fresh = () => ({ name: '', sound: true, introDone: false, idx: 0, cur: newCur(0), results: [], best: [], reward: null, done: false, clears: 0 });
  let S = fresh();
  try {
    const saved = JSON.parse(localStorage.getItem(SAVE_KEY));
    if (saved) {
      S = Object.assign(fresh(), saved);
      S.idx = Math.max(0, Math.min(CHAPTERS.length - 1, Number(S.idx) || 0));
      const base = newCur(S.idx);
      S.cur = Object.assign(base, S.cur || {});
      S.cur.drafts = CHAPTERS[S.idx].puzzles.map((p, i) => Object.assign(Puzzles.initial(p), (S.cur.drafts || [])[i] || {}));
      S.cur.attempts = CHAPTERS[S.idx].puzzles.map((_, i) => (S.cur.attempts || [])[i] || 0);
    }
  } catch (e) { /* 使用新存档 */ }
  const C = () => S.cur;
  const CH = () => CHAPTERS[S.idx];
  const persist = () => { try { localStorage.setItem(SAVE_KEY, JSON.stringify(S)); } catch (e) { /* 存储不可用时继续游戏 */ } };
  const fill = text => String(text).replace(/\{name\}/g, S.name || '组长');
  const memberName = id => id === 'me' ? (S.name || '你') : PEOPLE[id].name;

  let ac = null;
  function tone(freq, duration = .1, type = 'sine', volume = .06, delay = 0) {
    if (!S.sound) return;
    try {
      ac = ac || new (window.AudioContext || window.webkitAudioContext)();
      const t = ac.currentTime + delay, oscillator = ac.createOscillator(), gain = ac.createGain();
      oscillator.type = type; oscillator.frequency.value = freq;
      gain.gain.setValueAtTime(.0001, t); gain.gain.exponentialRampToValueAtTime(volume, t + .01); gain.gain.exponentialRampToValueAtTime(.0001, t + duration);
      oscillator.connect(gain).connect(ac.destination); oscillator.start(t); oscillator.stop(t + duration + .03);
    } catch (e) { /* 无音频设备 */ }
  }
  const sfx = {
    click: () => tone(620, .05, 'sine', .035),
    found: () => [659, 784, 988].forEach((f, i) => tone(f, .18, 'triangle', .07, i * .07)),
    wrong: () => { tone(220, .14, 'square', .035); tone(175, .18, 'square', .03, .09); },
    good: () => [523, 659, 784, 1046].forEach((f, i) => tone(f, .3, 'triangle', .08, i * .08)),
    flip: () => tone(470, .05, 'triangle', .04)
  };

  function show(id) { document.querySelectorAll('.screen').forEach(s => s.classList.toggle('active', s.id === id)); window.scrollTo(0, 0); }
  function toast(text) { const el = $('toast'); el.textContent = text; el.classList.add('show'); clearTimeout(toast.timer); toast.timer = setTimeout(() => el.classList.remove('show'), 2400); }
  function openModal(html) { $('modalCard').innerHTML = html; $('modalCard').scrollTop = 0; $('modal').classList.add('show'); }
  function closeModal() { $('modal').classList.remove('show'); }
  function onClose(callback) { $('modalCard').querySelectorAll('[data-close]').forEach(b => b.onclick = () => { sfx.click(); closeModal(); if (callback) callback(); }); }
  function shake() { const el = $('modalCard'); el.classList.remove('shake'); void el.offsetWidth; el.classList.add('shake'); }
  $('modal').onclick = e => { if (e.target.id === 'modal') closeModal(); };
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && $('modal').classList.contains('show')) closeModal(); });
  document.querySelectorAll('[data-back]').forEach(b => b.onclick = () => { sfx.click(); goTitle(); });

  function totalStars() { return S.best.reduce((n, r) => n + (r ? r.stars : 0), 0); }
  function goTitle() {
    $('titleArt').innerHTML = Art.title();
    $('btnStart').textContent = S.done ? '查看结业证书' : !S.introDone ? '加入任务社' : `继续 · 第 ${S.idx + 1} 次活动`;
    $('titleInfo').textContent = S.done ? `四次任务完成 · 奖励墙共 ${totalStars()} 颗星` : S.introDone ? `${S.name}组长，队员们在等你` : '四人分头找线索，一起把答案拼完整';
    $('btnSoundTitle').textContent = S.sound ? '🔊' : '🔇';
    show('scr-title');
  }
  $('btnStart').onclick = () => {
    sfx.click();
    if (S.done) { renderEnd(); return; }
    if (!S.introDone) { runStory(INTRO, { kicker: '任务社成立日', title: '四个人，一个答案', art: Art.chapter('books'), button: '开始第一次活动', done: () => { S.introDone = true; persist(); runChapterBrief(); } }); return; }
    if (C().phase === 'brief') { runChapterBrief(); return; }
    enterGame();
  };
  $('btnSoundTitle').onclick = () => { S.sound = !S.sound; persist(); goTitle(); };
  $('btnSound').onclick = () => { S.sound = !S.sound; persist(); $('btnSound').textContent = S.sound ? '🔊' : '🔇'; };
  $('btnHome').onclick = () => { persist(); sfx.click(); goTitle(); };
  $('btnReset').onclick = () => {
    openModal('<h2>从第一次活动开始？</h2><p>当前四次活动的进度会清空，名字和奖励墙里的最好成绩会保留。</p><div class="modal-actions"><button class="btn" data-close>继续当前进度</button><button class="btn primary" id="resetYes">重新开始</button></div>'); onClose();
    $('resetYes').onclick = () => { closeModal(); restart(); runChapterBrief(); };
  };
  function restart() {
    const keep = { name: S.name, sound: S.sound, best: S.best, reward: S.reward, introDone: true };
    S = Object.assign(fresh(), keep); persist();
  }

  let story = null;
  function runStory(lines, options) {
    story = { lines, options, i: 0, shown: [], awaitName: false };
    $('storyKicker').textContent = options.kicker || '';
    $('storyTitle').textContent = options.title || '';
    $('storyArt').innerHTML = options.art || '';
    show('scr-story'); renderStory();
  }
  function renderStory() {
    $('storyLines').innerHTML = story.shown.map(line => line[0] === 'sys' ? `<div class="story-line">${esc(fill(line[1]))}</div>` : `<div class="story-line"><b>${esc(line[0] === 'me' ? S.name : PEOPLE[line[0]].name)}：</b>${esc(fill(line[1]))}</div>`).join('');
    $('nameBox').innerHTML = story.awaitName ? `<div class="name-row"><input id="nameInput" maxlength="8" placeholder="你的名字（最多8个字）" value="${esc(S.name)}" aria-label="你的名字"></div>` : '';
    $('storyNext').textContent = story.awaitName ? '写下名字 →' : story.i >= story.lines.length ? (story.options.button || '继续 →') : '继续 →';
    $('storySkip').style.visibility = story.i >= story.lines.length ? 'hidden' : 'visible';
    if (story.awaitName) setTimeout(() => $('nameInput') && $('nameInput').focus(), 40);
  }
  function storyStep() {
    if (!story) return;
    if (story.awaitName) {
      const name = $('nameInput').value.trim();
      if (!name) { toast('先告诉大家你的名字吧'); return; }
      S.name = name; persist(); story.shown.push(['me', `我叫${name}，愿意试试当组长！`]); story.awaitName = false; sfx.found(); storyStep(); return;
    }
    if (story.i >= story.lines.length) { const done = story.options.done; story = null; done(); return; }
    const line = story.lines[story.i++];
    if (line.input === 'name') { story.awaitName = true; renderStory(); return; }
    story.shown.push(line); sfx.click(); renderStory();
    $('storyLines').lastElementChild.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }
  $('storyNext').onclick = storyStep;
  $('storySkip').onclick = () => {
    if (!story) return;
    if (story.awaitName) { toast('先写下名字，再跳过其他对话'); return; }
    while (story.i < story.lines.length) {
      const line = story.lines[story.i++];
      if (line.input === 'name') { story.awaitName = true; break; }
      story.shown.push(line);
    }
    renderStory();
  };
  function runChapterBrief() {
    const ch = CH();
    const lines = [['lin', ch.brief], ['azhe', S.idx === 0 ? '还是老规矩，分头行动。找到的东西可别留在自己口袋里！' : '这次我也负责把话问清楚。需要采访的任务就交给我吧。'], ['ya', `本次活动目标：${ch.goal}`]];
    runStory(lines, { kicker: `${ch.date} · 第${ch.no}次活动`, title: `${ch.icon} ${ch.title}`, art: Art.chapter(ch.id), button: '开始分工', done: () => { C().phase = 'explore'; persist(); enterGame(); if (S.idx === 0 && !S.results.length && !C().found.length) showExploreHelp(); } });
  }

  function enterGame() {
    show('scr-game');
    $('chapterName').textContent = `${CH().icon} 第${CH().no}次 · ${CH().title}`;
    $('btnSound').textContent = S.sound ? '🔊' : '🔇';
    $('btnHint').style.display = C().phase === 'result' ? 'none' : '';
    renderSteps(); renderTeam(); renderStage();
  }
  function renderSteps() {
    let active = C().phase === 'brief' ? 0 : C().phase === 'result' ? 2 : C().phase === 'solve' ? 1 : 0;
    $('steps').innerHTML = PHASES.map((p, i) => `<span class="step${i === active ? ' on' : i < active ? ' done' : ''}">${i < active ? '✓ ' : ''}${p[1]}</span>`).join('');
  }
  function renderTeam() {
    $('teamBar').innerHTML = TEAM.map(id => {
      const task = CH().tasks.find(t => t.who === id), found = task && C().found.includes(task.id);
      return `<button class="member${C().selected === id ? ' selected' : ''}" data-member="${id}"><span class="avatar">${PEOPLE[id].avatar}</span><span><b>${esc(memberName(id))}</b><small>${esc(PEOPLE[id].role)}</small></span>${found ? '<i class="state">✓ 已找到</i>' : ''}</button>`;
    }).join('');
    $('teamBar').querySelectorAll('[data-member]').forEach(b => b.onclick = () => {
      C().selected = b.dataset.member; persist(); sfx.click();
      if (C().phase === 'explore') { renderTeam(); renderExplore(); } else showMemberNotebook(b.dataset.member);
    });
  }
  function showMemberNotebook(id) {
    const task = CH().tasks.find(t => t.who === id), found = task && C().found.includes(task.id);
    openModal(`<div class="notebook-head"><span class="avatar">${PEOPLE[id].avatar}</span><div><h2>${esc(memberName(id))}的笔记本</h2><span class="muted">${esc(PEOPLE[id].role)}</span></div></div><div class="clue-paper${found ? '' : ' lock'}">${found ? esc(task.text) : '这位队员还没有完成本次活动的搜集任务。'}</div><div class="modal-actions"><button class="btn primary" data-close>合上笔记本</button></div>`); onClose();
  }
  function renderStage() { ({ explore: renderExplore, solve: renderSolve, result: renderResult })[C().phase](); }
  function showExploreHelp() {
    openModal('<h2>怎样进行小组合作？</h2><p>① 先在上面选择一名队员。<br>② 再点击任务卡，派他／她去完成。每项任务都标了需要的能力。<br>③ 找到线索后，可以点队员的笔记本随时重看。<br>④ 四份线索都齐了，召开小组会议，一起解两关。</p><p class="muted">一个人玩也能体验合作：你负责调度四位队员，线索会在会议时自动汇总。没有倒计时，想多久都可以。</p><div class="modal-actions"><button class="btn primary" data-close>开始分工</button></div>'); onClose();
  }
  function renderExplore() {
    const ch = CH(), selected = C().selected, found = C().found;
    $('stage').innerHTML = `<div class="banner"><span style="font-size:26px">${ch.icon}</span><div class="grow"><b>活动目标：</b>${esc(ch.goal)}<div class="muted">先选队员，再点任务。找到 ${found.length} / 4 份线索。</div></div>${found.length === 4 ? '<button class="btn primary" id="toSolve">召开小组会议 →</button>' : ''}</div>
      <div class="explore"><div class="task-grid">${ch.tasks.map(t => {
        const done = found.includes(t.id);
        return `<button class="task${done ? ' done' : ''}" data-task="${t.id}"><span class="place">📍 ${esc(t.place)}</span><span class="task-title">${done ? '✓ ' : ''}${esc(t.title)}</span><span class="muted">需要能力：${esc(PEOPLE[t.who].skill)}</span><span class="who">${done ? '线索已收录 · 点击重看' : `让 ${esc(memberName(selected))} 去试试 →`}</span></button>`;
      }).join('')}</div><div class="panel notebook"><div class="notebook-head"><span class="avatar">${PEOPLE[selected].avatar}</span><div><h3>${esc(memberName(selected))}的笔记本</h3><span class="muted">${esc(PEOPLE[selected].role)}</span></div></div><div class="clue-paper${found.includes(ch.tasks.find(t => t.who === selected).id) ? '' : ' lock'}">${esc(found.includes(ch.tasks.find(t => t.who === selected).id) ? ch.tasks.find(t => t.who === selected).text : '还没有本次活动的记录。选择一项符合这位队员能力的任务吧。')}</div><p class="team-note">💬 “好的线索要交给全组，不是只留给自己。”</p></div></div>`;
    $('stage').querySelectorAll('[data-task]').forEach(b => b.onclick = () => doTask(b.dataset.task));
    if ($('toSolve')) $('toSolve').onclick = () => { sfx.good(); C().phase = 'solve'; persist(); enterGame(); };
  }
  function doTask(taskId) {
    const task = CH().tasks.find(t => t.id === taskId), selected = C().selected;
    if (C().found.includes(taskId)) { showMemberNotebook(task.who); return; }
    if (selected !== task.who) {
      C().wrongAssign++; persist(); sfx.wrong();
      openModal(`<h2>这项分工不太合适</h2><p>${esc(memberName(selected))}擅长“${esc(PEOPLE[selected].skill)}”，而这个任务更需要“${esc(PEOPLE[task.who].skill)}”。</p><p class="muted">合作不是抢着做所有事，而是把任务交给合适的人。可以换一名队员再试。</p><div class="modal-actions"><button class="btn primary" data-close>重新分工</button></div>`); onClose(); return;
    }
    C().found.push(taskId); persist(); sfx.found(); renderTeam(); renderExplore();
    openModal(`<h2>📌 ${esc(memberName(selected))}找到新线索</h2><div class="clue-paper">${esc(task.text)}</div><p class="muted" style="margin-top:10px">线索已经放进小组档案，其他队员也能看到了。</p><div class="modal-actions"><button class="btn primary" data-close>记下了</button></div>`); onClose();
  }

  function renderSolve() {
    const ch = CH(), index = C().puzzle, puzzle = ch.puzzles[index], draft = C().drafts[index];
    $('stage').innerHTML = `<div class="banner"><span style="font-size:25px">🧩</span><div class="grow"><b>${esc(ch.theme)}</b><div class="muted">四份线索已汇总。第 ${index + 1} / ${ch.puzzles.length} 关，不用抢时间。</div></div><button class="btn small" id="reviewClues">查看四人笔记</button></div>
      <div class="solve"><div class="panel"><h2 class="puzzle-title">${esc(puzzle.title)}</h2><p class="puzzle-intro">${esc(puzzle.intro)}</p><div id="puzzleBody">${Puzzles.render(puzzle, draft)}</div><div class="puzzle-footer"><span class="muted">本关已尝试 ${C().attempts[index]} 次 · 提交后可修改</span><button class="btn primary" id="submitPuzzle">提交小组答案 ✓</button></div></div>
      <div class="side-stack"><div class="panel">${Puzzles.clueHtml(puzzle)}</div><div class="panel"><h3>四人线索 · 已汇总</h3><div class="found-list">${ch.tasks.map(t => `<button class="found-mini" data-note="${t.who}"><b>${PEOPLE[t.who].avatar} ${esc(memberName(t.who))} · ${esc(t.title)}</b><p>点开重看记录</p></button>`).join('')}</div></div></div></div>`;
    Puzzles.bind($('puzzleBody'), puzzle, draft, redraw => { persist(); if (redraw) { sfx.flip(); renderSolve(); } });
    $('submitPuzzle').onclick = submitPuzzle;
    $('reviewClues').onclick = () => showAllClues();
    $('stage').querySelectorAll('[data-note]').forEach(b => b.onclick = () => showMemberNotebook(b.dataset.note));
  }
  function showAllClues() {
    openModal(`<h2>四人线索汇总</h2><div class="found-list">${CH().tasks.map(t => `<div class="found-mini"><b>${PEOPLE[t.who].avatar} ${esc(memberName(t.who))}</b><p>${esc(t.text)}</p></div>`).join('')}</div><div class="modal-actions"><button class="btn primary" data-close>回到谜题</button></div>`); onClose();
  }
  function feedback(p, d) {
    if (p.type === 'path') {
      const cost = Puzzles.pathCost(p, d.path);
      if (d.path[d.path.length - 1] !== p.end) return '还没有抵达广播站。到达终点后，也要检查两次盖章顺序。';
      if (cost > p.limit) return `这条路线用了${cost}分钟，超过了限制。看看有没有“绕路却更快”的连廊。`;
      return '路线到达了终点，但图书角、实验楼的打卡顺序还不对。';
    }
    if (p.type === 'switches') return `目前有${p.labels.filter(k => d.values[k]).length}个开关闭合。逐条检查“相同”“相反”和总数，不能只检查其中一条。`;
    if (p.type === 'roster') return '复原表还有矛盾。被改动的记录、五个地点和五个时间都要同时判断。';
    if (p.type === 'match') return '还有人的实验或时间对不上。注意：每一列都不能重复。';
    if (p.type === 'truth') return '这个组合不能让“恰好一张记录正确”成立。试着给每个柜号数一数真话数量。';
    if (p.type === 'code') return '锁没有打开。把每一步计算写在草稿上，再核对顺序和减法的方向。';
    return '还有条件没有满足。先检查最右边、正中间这些确定位置。';
  }
  function submitPuzzle() {
    const index = C().puzzle, puzzle = CH().puzzles[index], draft = C().drafts[index];
    if (!Puzzles.check(puzzle, draft)) {
      C().attempts[index]++; persist(); sfx.wrong();
      openModal(`<h2>还没有解开</h2><p>${esc(feedback(puzzle, draft))}</p><p class="muted">答案已保留，可以继续修改；也可以点右上角“提示”，每次只看一层。</p><div class="modal-actions"><button class="btn primary" data-close>再讨论一下</button></div>`); shake(); onClose(renderSolve); return;
    }
    sfx.good();
    const last = index === CH().puzzles.length - 1;
    openModal(`<div class="success-mark">🎉</div><h2>全组通过！</h2><p>${esc(puzzle.success)}</p><div class="modal-actions"><button class="btn primary" id="solvedNext">${last ? '领取活动评价 →' : '进入下一关 →'}</button></div>`);
    $('solvedNext').onclick = () => { closeModal(); if (last) finishChapter(); else { C().puzzle++; persist(); enterGame(); } };
  }

  function hintCount() { return Object.values(C().hints).reduce((a, b) => a + b, 0) + (C().exploreHint ? 1 : 0); }
  $('btnHint').onclick = () => {
    sfx.click();
    if (C().phase === 'explore') {
      const next = CH().tasks.find(t => !C().found.includes(t.id));
      openModal(`<h2>💡 分工提示</h2><p>${next ? `任务“${esc(next.title)}”需要“${esc(PEOPLE[next.who].skill)}”。先在上方选中对应队员，再点击这张任务卡。` : '四份线索已经齐了，点击“召开小组会议”。'}</p><p class="muted">使用分工提示后，本次活动的“独立”徽章将无法获得。</p><div class="modal-actions"><button class="btn" data-close>不用提示</button><button class="btn primary" id="takeExploreHint">记下提示</button></div>`); onClose();
      $('takeExploreHint').onclick = () => { C().exploreHint = true; persist(); closeModal(); toast('提示已记录，试着重新分工吧'); };
      return;
    }
    const index = C().puzzle, puzzle = CH().puzzles[index], level = C().hints[index] || 0;
    openModal(`<h2>💡 分层提示 · 已看 ${level} / ${puzzle.hints.length}</h2>${level ? `<ul class="hint-list">${puzzle.hints.slice(0, level).map((h, i) => `<li><b>提示${i + 1}</b>${esc(h)}</li>`).join('')}</ul>` : '<p>先给一点方向，不给完整答案。你也可以继续自己思考。</p>'}<p class="muted" style="margin-top:9px">每看一层都会计入本次活动评价。</p><div class="modal-actions"><button class="btn" data-close>合上提示</button>${level < puzzle.hints.length ? `<button class="btn primary" id="nextHint">${['给一点方向', '再具体一点', '告诉我答案'][level]}</button>` : ''}</div>`); onClose();
    if ($('nextHint')) $('nextHint').onclick = () => { C().hints[index] = level + 1; persist(); $('btnHint').onclick(); };
  };
  $('btnBookGame').onclick = () => { sfx.click(); showBookModal(); };

  function finishChapter() {
    const ch = CH(), badges = [C().wrongAssign === 0, C().attempts.reduce((a, b) => a + b, 0) === 0, hintCount() === 0];
    const count = badges.filter(Boolean).length, stars = count === 3 ? 3 : count === 2 ? 2 : 1;
    const result = { no: ch.no, title: ch.title, reward: ch.reward, stars, badges, wrongAssign: C().wrongAssign, attempts: C().attempts.slice(), hints: hintCount() };
    S.results[S.idx] = result;
    if (!S.best[S.idx] || S.best[S.idx].stars < stars) S.best[S.idx] = result;
    C().phase = 'result'; persist(); enterGame(); sfx.good();
  }
  function renderResult() {
    const ch = CH(), result = S.results[S.idx], last = S.idx === CHAPTERS.length - 1;
    const labels = [['🤝', '合理分工', '没有派错队员'], ['🧠', '一次通过', '两关均未答错'], ['💬', '独立讨论', '没有使用提示']];
    $('stage').innerHTML = `<div class="panel" style="max-width:700px;margin:auto"><div class="success-mark">🏅</div><h2 style="text-align:center">获得${esc(ch.reward)}</h2><div class="result-stars">${'★'.repeat(result.stars)}${'☆'.repeat(3 - result.stars)}</div><div class="badge-row">${labels.map((x, i) => `<div class="badge-card${result.badges[i] ? ' on' : ''}"><b>${x[0]}</b>${x[1]} ${result.badges[i] ? '✓' : '—'}<br><span class="muted">${x[2]}</span></div>`).join('')}</div><div class="clue-paper"><b>林老师的活动记录</b><br>${esc(ch.lesson)}</div><p class="muted" style="margin-top:10px">实际：派错 ${result.wrongAssign} 次，答错 ${result.attempts.reduce((a, b) => a + b, 0)} 次，看了 ${result.hints} 层提示。每次都能继续完成，不会因失误卡住。</p><div class="modal-actions"><button class="btn primary" id="nextChapter">${last ? '参加结业仪式 →' : '等待下个星期二 →'}</button></div></div>`;
    $('nextChapter').onclick = () => {
      if (!last) { S.idx++; S.cur = newCur(S.idx); persist(); runChapterBrief(); return; }
      runFinale();
    };
  }
  function runFinale() {
    const lines = [
      ['lin', `四次活动，${S.name}组长和队员们完成了八道谜题。最重要的不是每一题都马上答对，而是没有人被落下。`],
      ['azhe', '我以前总觉得问得快就行。现在发现，把别人的记录听完也很重要。'],
      ['ya', '我的表格能派上用场，是因为大家愿意把找到的线索都告诉我。'],
      ['bei', '密码不是我一个人解开的。没有你们找来的规则，我什么也推不出来。'],
      ['orange', '星期五周报想邀请你们写一篇报道：一次小组合作，是怎样找到答案的？这就是你们的特别探究作业。'],
      ['lin', '百宝箱里的课堂奖励，也由全组一起选。恭喜你们，正式成为任务社的第一批社员！']
    ];
    runStory(lines, { kicker: '第四次活动 · 结业仪式', title: '答案属于整个小组', art: Art.ending(), button: '领取任务社证书', done: () => { if (!S.done) { S.done = true; S.clears++; } persist(); renderEnd(); } });
  }
  function renderEnd() {
    $('endArt').innerHTML = Art.ending();
    $('endName').textContent = `${S.name} · 任务社组长`;
    $('endStars').textContent = `★ ${totalStars()} / ${CHAPTERS.length * 3}`;
    $('endStats').textContent = `完成 ${S.results.filter(Boolean).length} 次活动 · 与三位队员共同通过八道谜题`;
    $('rewardChoices').innerHTML = CLASS_REWARDS.map(r => `<button class="reward-choice${S.reward === r.id ? ' selected' : ''}" data-reward="${r.id}"><b>${r.icon} ${esc(r.name)} ${S.reward === r.id ? '✓' : ''}</b><small>${esc(r.text)}</small></button>`).join('');
    $('rewardChoices').querySelectorAll('[data-reward]').forEach(b => b.onclick = () => { S.reward = b.dataset.reward; persist(); sfx.found(); renderEnd(); toast('全组选好了这份课堂奖励'); });
    show('scr-end');
  }
  $('btnEndHome').onclick = () => { sfx.click(); goTitle(); };
  $('btnEndRewards').onclick = () => { sfx.click(); renderRewards(); };
  $('btnEndAgain').onclick = () => {
    openModal('<h2>再玩一次？</h2><p>四次活动会从第一次开始，奖励墙保留你的最好成绩。</p><div class="modal-actions"><button class="btn" data-close>先不了</button><button class="btn primary" id="againYes">重新开始</button></div>'); onClose();
    $('againYes').onclick = () => { closeModal(); restart(); runChapterBrief(); };
  };

  function renderRewards() {
    $('rewardList').innerHTML = CHAPTERS.map((ch, i) => {
      const r = S.best[i];
      return `<div class="reward-card${r ? '' : ' lock'}"><span class="big">${r ? ch.icon : '🔒'}</span><span class="muted">第${ch.no}次 · ${ch.date}</span><h3>${esc(r ? r.reward : '尚未获得')}</h3><div style="color:#d6a323">${r ? '★'.repeat(r.stars) + '☆'.repeat(3 - r.stars) : '☆☆☆'}</div><p class="muted">${esc(r ? ch.title : `完成第${ch.no}次活动后解锁`)}</p></div>`;
    }).join('');
    $('collectionNote').innerHTML = S.done ? `<div class="panel"><h3>🎓 已结业 · 共 ${totalStars()} 颗星</h3><p>${S.reward ? `全组选择的课堂奖励：${esc((CLASS_REWARDS.find(r => r.id === S.reward) || {}).name)}` : '还没有选择课堂奖励，可以打开结业证书选择。'}</p><p class="muted">特别作业：写一篇120字合作报道，或设计一道校园谜题。</p></div>` : '<p class="muted">完成四次活动，把四枚星章拼成任务社徽章。</p>';
    show('scr-rewards');
  }
  $('btnRewards').onclick = () => { sfx.click(); renderRewards(); };
  function renderBook() {
    $('bookList').innerHTML = HANDBOOK.map((h, i) => {
      const unlocked = i === 0 || !!S.best[i - 1];
      return `<div class="book-page${unlocked ? '' : ' lock'}"><h3>第${i + 1}页 · ${unlocked ? esc(h.title) : '？？？'}</h3><p>${unlocked ? esc(h.text) : `完成第${i}次活动后解锁`}</p></div>`;
    }).join(''); show('scr-book');
  }
  function showBookModal() {
    openModal(`<h2>📘 合作手册</h2><div class="book-grid">${HANDBOOK.map((h, i) => i === 0 || S.best[i - 1] ? `<div class="book-page"><h3>${esc(h.title)}</h3><p>${esc(h.text)}</p></div>` : '').join('')}</div><div class="modal-actions"><button class="btn primary" data-close>合上手册</button></div>`); onClose();
  }
  $('btnBook').onclick = () => { sfx.click(); renderBook(); };
  window.addEventListener('beforeunload', persist);
  goTitle();
})();
