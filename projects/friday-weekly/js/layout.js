// 星期五周报 · 版面规则（纯计算，不碰页面）
const Layout = (() => {
  // 两个矩形是否共用一段边
  const adj = (a, b) =>
    ((a.x + a.w === b.x || b.x + b.w === a.x) && a.y < b.y + b.h && b.y < a.y + a.h) ||
    ((a.y + a.h === b.y || b.y + b.h === a.y) && a.x < b.x + b.w && b.x < a.x + a.w);

  function fillRect(g, r, id) { for (let y = r.y; y < r.y + r.h; y++) for (let x = r.x; x < r.x + r.w; x++) g[y][x] = id; }
  function occupancy(L, place, skip) {
    const g = Array.from({ length: L.rows }, () => Array(L.cols).fill(null));
    L.fixed.forEach(f => fillRect(g, f, f.id));
    Object.keys(place).forEach(id => { if (id !== skip) fillRect(g, place[id], id); });
    return g;
  }
  function fits(L, g, r) {
    if (r.x < 0 || r.y < 0 || r.x + r.w > L.cols || r.y + r.h > L.rows) return false;
    for (let y = r.y; y < r.y + r.h; y++) for (let x = r.x; x < r.x + r.w; x++) if (g[y][x]) return false;
    return true;
  }
  const piece = (L, id) => L.pieces.find(p => p.id === id);
  const orients = p => p.lock || p.w === p.h ? [[p.w, p.h]] : [[p.w, p.h], [p.h, p.w]];

  // 返回所有不满足的规则
  function problems(L, place) {
    const out = [];
    L.pieces.forEach(p => {
      const r = place[p.id];
      if (!r) return;
      if (p.kind === 'lead' && r.y !== 0) out.push({ id: p.id, text: '头条要顶着报头，放在最上面一行' });
      if (p.of && place[p.of] && !adj(r, place[p.of])) out.push({ id: p.id, text: `「${p.title}」要紧挨着「${piece(L, p.of).title}」` });
    });
    return out;
  }
  const complete = (L, place) => L.pieces.every(p => place[p.id]);

  // 回溯求解：每次填最靠左上的空格，它一定是某块的左上角
  function solve(L, limit = 1) {
    const g = occupancy(L, {}), pos = {}, sols = [];
    const partnerOk = (p, r) => {
      if (p.of && pos[p.of] && !adj(r, pos[p.of])) return false;
      return L.pieces.every(q => q.of !== p.id || !pos[q.id] || adj(pos[q.id], r));
    };
    (function rec() {
      if (sols.length >= limit) return;
      let fx = -1, fy = -1;
      outer: for (let y = 0; y < L.rows; y++) for (let x = 0; x < L.cols; x++) if (!g[y][x]) { fx = x; fy = y; break outer; }
      if (fx < 0) { sols.push(JSON.parse(JSON.stringify(pos))); return; }
      for (const p of L.pieces) {
        if (pos[p.id]) continue;
        for (const [w, h] of orients(p)) {
          const r = { x: fx, y: fy, w, h };
          if (p.kind === 'lead' && fy !== 0) continue;
          if (!fits(L, g, r) || !partnerOk(p, r)) continue;
          fillRect(g, r, p.id); pos[p.id] = r;
          rec();
          fillRect(g, r, null); delete pos[p.id];
          if (sols.length >= limit) return;
        }
      }
    })();
    return sols;
  }

  // 提示用：在若干个解里挑一个和玩家现在摆法最像的
  function bestSolution(L, place) {
    const sols = solve(L, 3000);
    let best = null, score = -1;
    sols.forEach(s => {
      const k = Object.keys(place).filter(id => s[id] && ['x', 'y', 'w', 'h'].every(f => s[id][f] === place[id][f])).length;
      if (k > score) { score = k; best = s; }
    });
    return best;
  }

  return { adj, occupancy, fits, problems, complete, solve, bestSolution, orients, piece };
})();
