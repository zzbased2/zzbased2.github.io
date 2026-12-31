// 星期日果铺 · 计价、核对、最优解与出题规则（浏览器与 Node 通用）
const Rules = (() => {
  const byId = id => FRUITS.find(f => f.id === id);
  // prices: 当天的水果价格表（fresh 可被当天特价覆盖），不传时用 FRUITS 默认价
  let curPrices = null;
  const priceOf = (id, kind) => {
    if (curPrices && curPrices[id]) return curPrices[id][kind];
    const f = byId(id); return kind === 'fresh' ? f.fresh : f.aged;
  };
  const setPrices = p => { curPrices = p || null; };
  const freshPrice = (f, day) => (typeof FRESH_DAYS !== 'undefined' && FRESH_DAYS[day] && FRESH_DAYS[day][f.id] != null) ? FRESH_DAYS[day][f.id] : f.fresh;
  const dayPrices = day => { const p = {}; FRUITS.forEach(f => { p[f.id] = { fresh: freshPrice(f, day), aged: f.aged }; }); return p; };
  const emptyBag = () => ({ fresh: {}, aged: {} });
  const kindsOf = bag => {
    const ids = new Set();
    ['fresh', 'aged'].forEach(k => Object.keys(bag[k] || {}).forEach(id => { if (bag[k][id] > 0) ids.add(id); }));
    return [...ids];
  };
  const weightOf = bag => ['fresh', 'aged'].reduce((s, k) => s + Object.values(bag[k] || {}).reduce((a, b) => a + b, 0), 0);
  const costOf = bag => {
    let s = 0;
    ['fresh', 'aged'].forEach(k => Object.keys(bag[k] || {}).forEach(id => { s += bag[k][id] * priceOf(id, k); }));
    return s;
  };
  const freshCostOf = bag => {
    let s = 0;
    ['fresh', 'aged'].forEach(k => Object.keys(bag[k] || {}).forEach(id => { s += bag[k][id] * byId(id).fresh; }));
    return s;
  };
  const savedOf = bag => freshCostOf(bag) - costOf(bag);
  const sameQtyOk = (bag, ids) => {
    if (!ids || ids.length < 2) return true;
    const sum = id => (bag.fresh[id] || 0) + (bag.aged[id] || 0);
    const first = sum(ids[0]);
    return ids.every(id => sum(id) === first);
  };
  function baseFail(o, bag) {
    const rej = {};
    const add = (k, msg) => { if (!rej[k]) rej[k] = msg; };
    const hasFresh = o.fresh === 'only', hasAged = o.aged === 'only';
    const f = bag.fresh || {}, a = bag.aged || {};
    const w = weightOf(bag), kinds = kindsOf(bag);
    if (w === 0) { add('empty', '袋子还是空的'); return rej; }
    if (hasFresh && Object.values(a).some(n => n > 0)) add('fresh', '客人要的是今日鲜果，隔夜果不能放进去');
    if (hasAged && Object.values(f).some(n => n > 0)) add('aged', '客人点名要隔夜果，鲜果不能放进去');
    if (o.want) {
      const ids = new Set([...Object.keys(o.want), ...kinds]);
      for (const id of ids) {
        const want = o.want[id] || 0, got = (f[id] || 0) + (a[id] || 0);
        if (want !== got) { add('want', `${byId(id).name}要 ${want} 斤，你拿了 ${got} 斤`); break; }
      }
    }
    if (o.cleanFruit && kinds.some(id => !o.cleanFruit.includes(id))) add('clean', `客人只要${o.cleanFruit.map(id => byId(id).name).join('、')}，别的水果不能放`);
    if (o.cleanSet && kinds.some(id => !o.cleanSet.includes(id))) add('clean', `客人只要${o.cleanSet.map(id => byId(id).name).join('、')}，别的水果不能放`);
    if (o.forbid) {
      const bad = kinds.filter(id => o.forbid.includes(id));
      if (bad.length) add('forbid', `客人说过不要${bad.map(id => byId(id).name).join('、')}`);
    }
    if (o.require) {
      const miss = o.require.filter(id => !kinds.includes(id));
      if (miss.length) add('require', `客人一定要有${miss.map(id => byId(id).name).join('、')}`);
    }
    if (o.minKinds != null && kinds.length < o.minKinds) add('kinds', `至少要有 ${o.minKinds} 样水果，你配了 ${kinds.length} 样`);
    if (o.maxKinds != null && kinds.length > o.maxKinds) add('kinds', `最多只能要 ${o.maxKinds} 样，你配了 ${kinds.length} 样`);
    if (o.minW != null && w < o.minW) add('weight', `至少要有 ${o.minW} 斤，你配了 ${w} 斤`);
    if (o.maxW != null && w > o.maxW) add('weight', `最多只要 ${o.maxW} 斤，你配了 ${w} 斤`);
    if (o.minPer != null) {
      const bad = kinds.find(id => ((f[id] || 0) + (a[id] || 0)) < o.minPer);
      if (bad) add('minPer', `每种水果至少要 ${o.minPer} 斤，${byId(bad).name}不够`);
    }
    if (o.maxPer != null) {
      const bad = kinds.find(id => ((f[id] || 0) + (a[id] || 0)) > o.maxPer);
      if (bad) add('maxPer', `每种水果最多 ${o.maxPer} 斤，${byId(bad).name}拿多了`);
    }
    if (o.sameQty && !sameQtyOk(bag, o.sameQty)) add('same', `${o.sameQty.map(id => byId(id).name).join('和')}要买一样多`);
    const c = costOf(bag);
    if (o.budget != null && c > o.budget + 1e-9) add('budget', `一共 ${c} 元，超过预算 ${o.budget} 元了`);
    if (o.exactBudget && c !== o.budget) add('exact', `客人说要刚好花完 ${o.budget} 元，现在是 ${c} 元`);
    return rej;
  }
  const metricOf = (o, bag) => {
    if (o.best === 'cheap') return costOf(bag);
    if (o.best === 'heavy') return weightOf(bag);
    if (o.best === 'kinds') return kindsOf(bag).length;
    if (o.best === 'save') return savedOf(bag);
    return 0;
  };
  function optimum(o, pool, maxTotal = 18) {
    if (!o.best) return null;
    const minMode = o.best === 'cheap' || isMinKinds(o);
    const best = { val: minMode ? Infinity : -Infinity, bag: null };
    const bag = emptyBag();
    const rec = (i, placed) => {
      if (i === pool.length) {
        if (placed === 0) return;
        if (Object.keys(baseFail(o, bag)).length) return;
        const v = metricOf(o, bag);
        const better = minMode ? v < best.val : v > best.val;
        if (better) { best.val = v; best.bag = JSON.parse(JSON.stringify(bag)); }
        return;
      }
      const f = pool[i];
      if (o.fresh === 'only' || o.aged === 'only') {
        const kind = o.fresh === 'only' ? 'fresh' : 'aged';
        const cap = Math.min(o.want ? (o.want[f.id] || 0) : maxTotal, o.maxPer != null ? o.maxPer : maxTotal, maxTotal - placed);
        for (let n = 0; n <= cap; n++) {
          if (n > 0) bag[kind][f.id] = n; else delete bag[kind][f.id];
          rec(i + 1, placed + n);
        }
        delete bag[kind][f.id];
      } else {
        const cap = Math.min(o.want ? (o.want[f.id] || 0) : maxTotal, o.maxPer != null ? o.maxPer : maxTotal, maxTotal - placed);
        for (let n = 0; n <= cap; n++) {
          const opts = n === 0 ? ['fresh'] : ['fresh', 'aged'];
          for (const kind of opts) {
            if (n > 0) bag[kind][f.id] = n;
            rec(i + 1, placed + n);
            delete bag[kind][f.id];
          }
        }
      }
    };
    rec(0, 0);
    return isFinite(best.val) ? best : null;
  }
  function isMinKinds(o) { return o.best === 'kinds' && /越少样越好|最少要几样/.test(o.clue || ''); }
  function check(o, bag, pool) {
    const rej = baseFail(o, bag);
    const checks = [];
    const push = (ok, text) => checks.push({ ok, text });
    const f = bag.fresh || {}, a = bag.aged || {};
    const w = weightOf(bag), kinds = kindsOf(bag), cost = costOf(bag);
    if (o.fresh === 'only') push(!Object.values(a).some(n => n > 0), rej.fresh || '全是今日鲜果');
    if (o.aged === 'only') push(!Object.values(f).some(n => n > 0), rej.aged || '全是隔夜果（清仓价）');
    if (o.want) {
      const ids = Object.keys(o.want);
      const extra = kinds.some(id => !o.want[id]);
      const ok = ids.every(id => (f[id] || 0) + (a[id] || 0) === o.want[id]) && !extra;
      push(ok, ok ? ids.map(id => `${byId(id).name} ${o.want[id]} 斤`).join(' + ') + `，一共 ${w} 斤` : rej.want || '多放了客人没要的水果');
    }
    if (o.cleanFruit) push(!rej.clean, rej.clean || `只拿了${o.cleanFruit.map(id => byId(id).name).join('、')}`);
    if (o.cleanSet) push(!rej.clean, rej.clean || `只拿了${o.cleanSet.map(id => byId(id).name).join('、')}`);
    if (o.forbid) push(!rej.forbid, rej.forbid || `记得客人的话：没有放${o.forbid.map(id => byId(id).name).join('、')}`);
    if (o.require) push(!rej.require, rej.require || `有${o.require.map(id => byId(id).name).join('、')}，客人点名要的`);
    if (o.minKinds != null) push(kinds.length >= o.minKinds, rej.kinds || `一共 ${kinds.length} 样水果，至少 ${o.minKinds} 样`);
    if (o.maxKinds != null) push(kinds.length <= o.maxKinds, rej.kinds || `一共 ${kinds.length} 样水果，最多 ${o.maxKinds} 样`);
    if (o.minW != null) push(w >= o.minW, rej.weight || `一共 ${w} 斤，至少 ${o.minW} 斤`);
    if (o.maxW != null) push(w <= o.maxW, rej.weight || `一共 ${w} 斤，没超过 ${o.maxW} 斤`);
    if (o.minPer != null) push(!rej.minPer, rej.minPer || `每种水果都至少 ${o.minPer} 斤`);
    if (o.maxPer != null) push(!rej.maxPer, rej.maxPer || `每种水果都不超过 ${o.maxPer} 斤`);
    if (o.sameQty) push(!rej.same, rej.same || `${o.sameQty.map(id => byId(id).name).join('和')}买得一样多`);
    if (o.budget != null) push(!rej.budget, rej.budget || `总价 ${cost} 元，没超过预算 ${o.budget} 元`);
    if (o.exactBudget) push(!rej.exact, rej.exact || `总价正好 ${o.budget} 元，一分不差`);
    const passed = Object.keys(rej).length === 0;
    let optimal = false, bestVal = null, hintText = '';
    if (o.best) {
      const opt = optimum(o, pool);
      bestVal = opt ? opt.val : null;
      const minKinds = isMinKinds(o);
      if (o.best === 'cheap') {
        optimal = passed && bestVal != null && cost === bestVal;
        hintText = optimal ? `最省钱：一共只要 ${cost} 元` : (bestVal != null ? `还能更省：最少只要 ${bestVal} 元，你配了 ${cost} 元` : '');
      } else if (o.best === 'heavy') {
        optimal = passed && bestVal != null && w === bestVal;
        hintText = optimal ? `买得最多：一共 ${w} 斤` : (bestVal != null ? `还能买更多：最多可以买 ${bestVal} 斤，你配了 ${w} 斤` : '');
      } else if (o.best === 'kinds') {
        const kc = kinds.length;
        optimal = passed && bestVal != null && kc === bestVal;
        hintText = optimal ? (minKinds ? `种类最少：只用了 ${kc} 样` : `种类最多：配了 ${kc} 样`) : (bestVal != null ? (minKinds ? `还能更少：最少只要 ${bestVal} 样，你用了 ${kc} 样` : `还能更多：最多可以配 ${bestVal} 样，你配了 ${kc} 样`) : '');
      } else if (o.best === 'save') {
        const sv = savedOf(bag);
        optimal = passed && bestVal != null && sv === bestVal;
        hintText = optimal ? `省得最多：比全买鲜果省了 ${sv} 元` : (bestVal != null ? `还能省更多：最多能省 ${bestVal} 元，你省了 ${sv} 元` : '');
      }
      if (passed) push(optimal, hintText);
    }
    const fails = checks.filter(c => !c.ok).length;
    return { checks, passed, optimal, fails, cost, weight: w, kinds: kinds.length, bestVal, saved: savedOf(bag) };
  }
  const pick = a => a[Math.floor(Math.random() * a.length)];
  function generate(day, unlocked, prices) {
    const pool = FRUITS.filter(f => unlocked.includes(f.id));
    for (let tries = 0; tries < 300; tries++) {
      const fresh = Math.random() < 0.65;
      const kind = fresh ? 'fresh' : 'aged';
      const nFruit = 2 + Math.floor(Math.random() * Math.max(1, Math.min(3, pool.length - 1)));
      const picked = pool.slice().sort(() => Math.random() - 0.5).slice(0, nFruit);
      const o = { who: pick(RANDOM.who), memo: '临时上门', random: true, clue: '', goal: '' };
      o[fresh ? 'fresh' : 'aged'] = 'only';
      const types = ['pag', 'mix']; if (fresh) types.push('heavy');
      const type = pick(types);
      if (type === 'pag') {
        o.want = {}; picked.forEach(id => { o.want[id] = 1 + Math.floor(Math.random() * 2); });
        const minCost = Object.keys(o.want).reduce((s, id) => s + o.want[id] * priceOf(id, kind), 0);
        o.budget = Math.ceil(minCost * (1.3 + Math.random() * 0.5)) + 6;
        const list = Object.keys(o.want).map(id => `${byId(id).name} ${o.want[id]} 斤`).join('、');
        o.clue = `${pick(RANDOM.scene)}要用的水果：${list}，都要${fresh ? '今天的鲜果' : '隔夜果'}。这些一共多少钱？${o.budget} 块钱够不够呀？`;
        o.goal = `${list}，${fresh ? '今日鲜果' : '隔日果'}，总价 ≤ ${o.budget} 元`;
      } else if (type === 'heavy') {
        const id = picked[0].id;
        o.cleanFruit = [id];
        const maxN = 3 + Math.floor(Math.random() * 4);
        o.budget = Math.max(maxN * priceOf(id, kind) + Math.floor(Math.random() * priceOf(id, kind)), priceOf(id, kind));
        o.best = 'heavy';
        const nm = byId(id).name;
        o.clue = `${pick(RANDOM.scene)}要用到${nm}。我带了 ${o.budget} 块钱，只买今天的鲜${nm}，能买几斤就买几斤，越多越好！`;
        o.goal = `只拿今日鲜${nm}，总价 ≤ ${o.budget} 元，斤数要买得最多`;
      } else {
        o.minKinds = 2;
        const base = picked.slice(0, 2).reduce((s, f) => s + f[kind], 0);
        o.budget = Math.ceil(base * (1.1 + Math.random() * 0.4)) + 2;
        if (Math.random() < 0.45) o.maxW = 2 + Math.floor(Math.random() * 3);
        o.clue = `${pick(RANDOM.scene)}，帮我配一袋，${o.budget} 块钱以内，至少 ${o.minKinds} 样${fresh ? '今天的鲜果' : '隔夜果'}${o.maxW ? `，加起来不超过 ${o.maxW} 斤` : ''}，你看着搭。`;
        o.goal = `${fresh ? '今日鲜果' : '隔日果'}，至少 ${o.minKinds} 样${o.maxW ? `、不超过 ${o.maxW} 斤` : ''}，总价 ≤ ${o.budget} 元`;
      }
      const opt = optimum(o, pool);
      if (opt) return o;
    }
    const f = pool[0];
    return { who: 'stranger', memo: '临时上门', random: true, fresh: 'only', cleanFruit: [f.id], budget: f.fresh * 2, best: 'heavy',
      clue: `我带了 ${f.fresh * 2} 块钱，只买今天的鲜${f.name}，能买几斤就买几斤！`, goal: `只拿今日鲜${f.name}，总价 ≤ ${f.fresh * 2} 元，斤数要买得最多` };
  }
  return { byId, priceOf, setPrices, dayPrices, freshPrice, emptyBag, kindsOf, weightOf, costOf, freshCostOf, savedOf, sameQtyOk, baseFail, check, optimum, generate, isMinKinds };
})();
if (typeof module !== 'undefined') module.exports = Rules;
