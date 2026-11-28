// 星期二任务社 · 谜题交互与规则校验
const Puzzles = (() => {
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  const optionName = (category, id) => (category.options.find(o => o.id === id) || {}).name || '未选择';
  const clueHtml = p => `<details class="clue-details" open><summary>本关规则与线索</summary><ul class="rule-list">${(p.clues || []).map(c => `<li>${esc(c)}</li>`).join('')}</ul></details>`;

  function initial(p) {
    if (p.type === 'order') return { order: [p.items[2].id, p.items[0].id, p.items[4].id, p.items[1].id, p.items[3].id] };
    if (p.type === 'code') return { value: '' };
    if (p.type === 'switches') return { values: Object.fromEntries(p.labels.map(k => [k, false])) };
    if (p.type === 'path') return { path: [p.start] };
    if (p.type === 'truth') return { cabinet: null, teller: null };
    if (p.type === 'roster') return { falseStatement: null, values: {} };
    return { values: {} };
  }

  function matchHtml(p, d, roster) {
    const values = d.values || {};
    const rows = p.rows.map(row => `<div class="match-row"><div class="match-person"><span>${PEOPLE[row.id].avatar}</span><b>${esc(row.name)}</b></div>${p.categories.map(cat => {
      const val = values[row.id] && values[row.id][cat.id];
      return `<label class="select-label"><span>${esc(cat.label)}</span><select data-row="${row.id}" data-cat="${cat.id}" aria-label="${esc(row.name)}的${esc(cat.label)}"><option value="">请选择</option>${cat.options.map(o => `<option value="${o.id}"${val === o.id ? ' selected' : ''}>${esc(o.name)}</option>`).join('')}</select></label>`;
    }).join('')}</div>`).join('');
    const duplicateNote = p.categories.map(cat => {
      const picked = p.rows.map(r => values[r.id] && values[r.id][cat.id]).filter(Boolean);
      const duplicate = new Set(picked).size !== picked.length;
      return `<span class="${duplicate ? 'bad-text' : 'muted'}">${esc(cat.label)}${duplicate ? '有重复' : '不重复'}</span>`;
    }).join('<span>·</span>');
    const falsePicker = roster ? `<div class="false-picker"><h3>第一步：哪一条被改动了？</h3>${p.statements.map(s => `<button class="statement${d.falseStatement === s.id ? ' selected wrong' : ''}" data-false="${s.id}"><span>${d.falseStatement === s.id ? '✗' : '○'}</span>${esc(s.text)}</button>`).join('')}</div><h3 class="subhead">第二步：按其余四条记录复原</h3>` : '';
    return `${falsePicker}<div class="match-table">${rows}</div><div class="duplicate-note">${duplicateNote}</div>`;
  }

  function pathCost(p, path) {
    if (!Array.isArray(path) || path[0] !== p.start) return null;
    let total = 0;
    for (let i = 1; i < path.length; i++) {
      const edge = p.edges.find(e => (e[0] === path[i - 1] && e[1] === path[i]) || (e[1] === path[i - 1] && e[0] === path[i]));
      if (!edge) return null;
      total += edge[2];
    }
    return total;
  }

  function pathValid(p, path) {
    const cost = pathCost(p, path);
    if (cost === null || path[path.length - 1] !== p.end) return false;
    let at = 0;
    for (const stop of p.checkpoints) {
      const next = path.indexOf(stop, at + 1);
      if (next < 0) return false;
      at = next;
    }
    return cost <= p.limit;
  }

  function pathHtml(p, d) {
    const path = d.path || [p.start];
    const cost = pathCost(p, path) || 0;
    const current = path[path.length - 1];
    const nodeById = id => p.nodes.find(n => n.id === id);
    const edges = p.edges.map(e => {
      const a = nodeById(e[0]), b = nodeById(e[1]);
      return `<g class="map-edge"><line x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}"></line><rect x="${(a.x + b.x) / 2 - 13}" y="${(a.y + b.y) / 2 - 10}" width="26" height="18" rx="7"></rect><text x="${(a.x + b.x) / 2}" y="${(a.y + b.y) / 2 + 3}">${e[2]}分</text></g>`;
    }).join('');
    const nodes = p.nodes.map(n => {
      const selected = path.includes(n.id), active = current === n.id;
      return `<g class="map-node${selected ? ' visited' : ''}${active ? ' current' : ''}" data-node="${n.id}" role="button" tabindex="0" aria-label="前往${esc(n.name)}"><circle cx="${n.x}" cy="${n.y}" r="24"></circle><text class="node-symbol" x="${n.x}" y="${n.y + 5}">${n.id === p.start ? '起' : n.id === p.end ? '终' : p.checkpoints.includes(n.id) ? '章' : '·'}</text><text class="node-name" x="${n.x}" y="${n.y + 41}">${esc(n.name)}</text></g>`;
    }).join('');
    return `<div class="map-wrap"><svg class="campus-map" viewBox="0 0 700 240" aria-label="校园路线地图">${edges}${nodes}</svg></div><div class="map-scroll-tip">← 左右滑动地图，查看全部地点 →</div>
      <div class="route-status"><div><span class="muted">当前路线</span><b>${path.map(id => esc(nodeById(id).name)).join(' → ')}</b></div><strong class="${cost > p.limit ? 'bad-text' : ''}">${cost} / ${p.limit} 分钟</strong></div>
      <div class="inline-actions"><button class="btn small" data-path-undo ${path.length <= 1 ? 'disabled' : ''}>↩ 撤回一步</button><button class="btn small" data-path-reset ${path.length <= 1 ? 'disabled' : ''}>重新规划</button><span class="muted">再点当前最后一站也可撤回</span></div>`;
  }

  function render(p, d) {
    if (p.type === 'order') {
      return `<div class="order-list">${d.order.map((id, i) => {
        const item = p.items.find(x => x.id === id);
        return `<div class="order-item" data-item="${id}"><span class="order-no">${i + 1}</span><span class="book-icon">${item.icon}</span><b>${esc(item.name)}</b><span class="sticker">贴纸 ${item.code}</span><span class="order-controls"><button class="icon-btn" data-move="${i}" data-dir="-1" aria-label="上移${esc(item.name)}" ${i === 0 ? 'disabled' : ''}>↑</button><button class="icon-btn" data-move="${i}" data-dir="1" aria-label="下移${esc(item.name)}" ${i === d.order.length - 1 ? 'disabled' : ''}>↓</button></span></div>`;
      }).join('')}</div>`;
    }
    if (p.type === 'code') {
      return `${p.recap ? `<div class="recap">📌 ${esc(p.recap)}</div>` : ''}<div class="code-entry"><label for="puzzleAnswer">${esc(p.label)}</label><input id="puzzleAnswer" class="code-input" type="text" inputmode="numeric" autocomplete="off" maxlength="${p.answer.length}" placeholder="${esc(p.placeholder)}" value="${esc(d.value || '')}"><div class="code-dots">${p.answer.split('').map(() => '<i></i>').join('')}</div></div>`;
    }
    if (p.type === 'match' || p.type === 'roster') return matchHtml(p, d, p.type === 'roster');
    if (p.type === 'switches') {
      const count = p.labels.filter(k => d.values[k]).length;
      return `<div class="switch-board"><div class="switch-count">已闭合 <b>${count}</b> 个</div><div class="switches">${p.labels.map(k => `<button class="switch${d.values[k] ? ' on' : ''}" data-switch="${k}" aria-pressed="${!!d.values[k]}"><span class="switch-track"><i></i></span><b>${k}</b><small>${d.values[k] ? '闭合' : '断开'}</small></button>`).join('')}</div><div class="circuit-line"><span>电源</span><i></i><span>材料柜</span></div></div>`;
    }
    if (p.type === 'path') return pathHtml(p, d);
    if (p.type === 'truth') {
      return `<div class="truth-layout"><div><h3>候选柜号</h3><div class="cabinet-list">${p.candidates.map(n => `<button class="cabinet${d.cabinet === n ? ' selected' : ''}" data-cabinet="${n}"><span>🗄️</span><b>${n}</b>号</button>`).join('')}</div></div><div><h3>唯一正确的是谁？</h3>${p.statements.map(s => `<button class="statement${d.teller === s.who ? ' selected' : ''}" data-teller="${s.who}"><span class="avatar">${PEOPLE[s.who].avatar}</span><span><b>${esc(PEOPLE[s.who].name)}</b>${esc(s.text)}</span><i>${d.teller === s.who ? '✓' : ''}</i></button>`).join('')}</div></div>`;
    }
    return '<p>谜题载入失败。</p>';
  }

  function bind(root, p, d, changed) {
    const rerender = () => changed(true);
    root.querySelectorAll('[data-move]').forEach(b => b.onclick = () => {
      const i = +b.dataset.move, j = i + +b.dataset.dir;
      [d.order[i], d.order[j]] = [d.order[j], d.order[i]];
      rerender();
    });
    const answer = root.querySelector('#puzzleAnswer');
    if (answer) answer.oninput = () => { d.value = answer.value.replace(/\D/g, '').slice(0, p.answer.length); answer.value = d.value; changed(false); };
    root.querySelectorAll('select[data-row]').forEach(select => select.onchange = () => {
      d.values[select.dataset.row] = d.values[select.dataset.row] || {};
      d.values[select.dataset.row][select.dataset.cat] = select.value || null;
      rerender();
    });
    root.querySelectorAll('[data-false]').forEach(b => b.onclick = () => { d.falseStatement = b.dataset.false; rerender(); });
    root.querySelectorAll('[data-switch]').forEach(b => b.onclick = () => { d.values[b.dataset.switch] = !d.values[b.dataset.switch]; rerender(); });
    root.querySelectorAll('[data-cabinet]').forEach(b => b.onclick = () => { d.cabinet = +b.dataset.cabinet; rerender(); });
    root.querySelectorAll('[data-teller]').forEach(b => b.onclick = () => { d.teller = b.dataset.teller; rerender(); });
    const chooseNode = id => {
      const path = d.path;
      if (path[path.length - 1] === id && path.length > 1) path.pop();
      else {
        const last = path[path.length - 1];
        const connected = p.edges.some(e => (e[0] === last && e[1] === id) || (e[1] === last && e[0] === id));
        if (!connected) return false;
        path.push(id);
      }
      rerender();
      return true;
    };
    root.querySelectorAll('[data-node]').forEach(node => {
      node.onclick = () => chooseNode(node.dataset.node);
      node.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); chooseNode(node.dataset.node); } };
    });
    const undo = root.querySelector('[data-path-undo]');
    if (undo) undo.onclick = () => { if (d.path.length > 1) d.path.pop(); rerender(); };
    const reset = root.querySelector('[data-path-reset]');
    if (reset) reset.onclick = () => { d.path = [p.start]; rerender(); };
  }

  function check(p, d) {
    if (!d) return false;
    if (p.type === 'order') return same(d.order, p.solution);
    if (p.type === 'code') return d.value === p.answer;
    if (p.type === 'switches') return p.labels.every(k => !!d.values[k] === !!p.solution[k]);
    if (p.type === 'path') return pathValid(p, d.path);
    if (p.type === 'truth') return d.cabinet === p.solution.cabinet && d.teller === p.solution.teller;
    if (p.type === 'match' || p.type === 'roster') {
      const answersMatch = p.rows.every(row => p.categories.every(cat => d.values && d.values[row.id] && d.values[row.id][cat.id] === p.solution[row.id][cat.id]));
      return answersMatch && (p.type === 'match' || d.falseStatement === p.falseStatement);
    }
    return false;
  }

  function truthMarks(p, cabinet) {
    const tests = { even: n => n % 2 === 0, gt10: n => n > 10, le14: n => n <= 14, not9: n => n !== 9 };
    return p.statements.map(s => tests[s.test](cabinet));
  }

  function switchMarks(p, values) {
    const v = values;
    return [v.A === v.C && v.A === v.D, v.B !== v.A, v.E !== v.A, v.F !== v.E, p.labels.filter(k => v[k]).length === 4];
  }

  return { esc, initial, render, bind, check, clueHtml, pathCost, pathValid, truthMarks, switchMarks, optionName };
})();
