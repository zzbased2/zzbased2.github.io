// 星期一零食铺 · 计价与收银规则
const Rules = (() => {
  const byId = id => ITEMS.find(i => i.id === id);
  const r1 = v => Math.round(v * 10) / 10; // 金额保留到角
  const money = v => (Number.isInteger(v) ? String(v) : v.toFixed(1));

  function dealOf(id, deals) { return (deals || []).find(d => d.id === id); }
  function dealText(d) {
    if (!d) return '';
    if (d.type === 'half') return '第二件半价';
    if (d.type === 'off20') return '八折';
    return '';
  }

  // 单款总价（含促销）
  function lineTotal(id, n, deals) {
    const it = byId(id), d = dealOf(id, deals);
    let v = it.price * n;
    if (d && d.type === 'half' && n >= 2) v = it.price + (n - 1) * it.price / 2;
    if (d && d.type === 'off20') v = it.price * n * 0.8;
    return r1(v);
  }

  // 整单应付（含满减）：bag = { id: 件数 }
  function total(bag, deals) {
    let sum = 0;
    Object.keys(bag).forEach(id => { if (bag[id] > 0) sum += lineTotal(id, bag[id], deals); });
    sum = r1(sum);
    const save = (deals || []).find(d => d.type === 'save');
    let cut = 0;
    if (save && sum >= save.full) { cut = save.cut; sum = r1(sum - cut); }
    return { sum, cut, saved: cut };
  }

  function countOf(bag) { return Object.values(bag).reduce((s, v) => s + v, 0); }
  function allergens(bag) {
    const set = new Set();
    Object.keys(bag).forEach(id => { if (bag[id] > 0) byId(id).al.forEach(a => set.add(a)); });
    return [...set];
  }
  function hasGroup(bag, g) {
    return Object.keys(bag).some(id => bag[id] > 0 && GROUPS[g].ids.includes(id));
  }

  // 核对订单：返回 checks（core 硬性，fatal 过敏）；应付与找零在收银环节单独判
  function check(o, bag, deals) {
    const checks = [];
    if (o.free) return { checks: [{ ok: true, core: true, text: '这是你自己的一袋零食，拿什么都对！' }], fails: 0, fatal: false, hearts: 3 };
    if (o.items) {
      const ids = [...new Set([...Object.keys(o.items), ...Object.keys(bag)])];
      ids.forEach(id => {
        const want = o.items[id] || 0, got = bag[id] || 0, it = byId(id);
        if (want === got) {
          if (want > 0) checks.push({ ok: true, core: true, text: `${it.name} ${want}${it.unit}，一件不少` });
        } else {
          checks.push({ ok: false, core: true, text: `${it.name}要 ${want}${it.unit}，你拿了 ${got}${it.unit}` });
        }
      });
    }
    (o.allergy || []).forEach(a => {
      const bad = Object.keys(bag).filter(id => bag[id] > 0 && byId(id).al.includes(a)).map(id => byId(id).name);
      checks.push(bad.length ? { ok: false, core: true, fatal: true, text: `${ALLERGENS[a].icon} 有人不能吃${ALLERGENS[a].name}，可是${bad.join('、')}里有！` }
        : { ok: true, core: true, text: `${ALLERGENS[a].icon} 一点${ALLERGENS[a].name}都没有，放心` });
    });
    (o.avoid || []).forEach(g => {
      const bad = Object.keys(bag).filter(id => bag[id] > 0 && GROUPS[g].ids.includes(id)).map(id => byId(id).name);
      checks.push(bad.length ? { ok: false, core: true, text: `客人说了不要${GROUPS[g].name}，可是放了${bad.join('、')}` }
        : { ok: true, core: true, text: `记得客人的话：没有放${GROUPS[g].name}` });
    });
    (o.must || []).forEach(g => {
      const ok = hasGroup(bag, g);
      checks.push({ ok, core: true, text: ok ? `有${GROUPS[g].name}，客人点名要的` : `客人要有${GROUPS[g].name}，袋子里却没有` });
    });
    if (o.count != null) {
      const c = countOf(bag), ok = c === o.count;
      checks.push({ ok, core: true, text: ok ? `一共 ${c} 件，正好` : `客人要 ${o.count} 件，你配了 ${c} 件` });
    }
    if (o.budget != null) {
      const t = total(bag, deals).sum, ok = t <= o.budget + 1e-9;
      checks.push({ ok, core: true, text: ok ? `应付 ${money(t)} 元，没超过预算 ${o.budget} 元` : `应付 ${money(t)} 元，超过预算 ${o.budget} 元了` });
    }
    const fails = checks.filter(c => c.core && !c.ok).length;
    const fatal = checks.some(c => c.fatal && !c.ok);
    const hearts = fatal ? 1 : fails === 0 ? 3 : fails === 1 ? 2 : 1;
    return { checks, fails, fatal, hearts };
  }

  // 故事订单可解性验证（清单单：按单拿就行；配搭单：搜索一组合法组合）
  function solve(o, unlocked, stockLeft, deals) {
    if (!o.mix) {
      const bag = Object.assign({}, o.items);
      return { ok: total(bag, deals).sum <= o.budget + 1e-9, bag };
    }
    const pool = ITEMS.filter(i => unlocked.includes(i.id))
      .filter(i => !(stockLeft[i.id] != null && stockLeft[i.id] <= 0))
      .filter(i => !(o.allergy || []).some(a => i.al.includes(a)))
      .filter(i => !(o.avoid || []).some(g => GROUPS[g].ids.includes(i.id)));
    // 贪心 + 回退：先塞满 must，再用便宜的凑 count/预算
    const bag = {};
    const canAdd = id => (stockLeft[id] == null || countOf({ [id]: 1 }) <= (stockLeft[id] - (bag[id] || 0)));
    (o.must || []).forEach(g => {
      const it = pool.find(i => GROUPS[g].ids.includes(i.id));
      if (it) bag[it.id] = (bag[it.id] || 0) + 1;
    });
    const cheap = pool.slice().sort((a, b) => a.price - b.price);
    if (o.count != null) {
      while (countOf(bag) < o.count) {
        const it = cheap.find(i => canAdd(i.id));
        if (!it) break;
        bag[it.id] = (bag[it.id] || 0) + 1;
      }
    } else {
      while (total(bag, deals).sum + (cheap[0] ? cheap[0].price : 99) <= o.budget) {
        const it = cheap.find(i => canAdd(i.id));
        if (!it) break;
        bag[it.id] = (bag[it.id] || 0) + 1;
      }
    }
    const c = check(o, bag, deals);
    return { ok: c.fails === 0, bag };
  }

  // 无尽营业：先“想好”一袋零食，再把它翻译成客人的要求，保证一定有解
  function generate(unlocked, deals) {
    const pick = a => a[Math.floor(Math.random() * a.length)];
    const av = ITEMS.filter(i => unlocked.includes(i.id));
    for (let tries = 0; tries < 200; tries++) {
      const bag = {}, nKind = 1 + Math.floor(Math.random() * 3);
      const shuffled = av.slice().sort(() => Math.random() - 0.5).slice(0, nKind);
      shuffled.forEach(it => { bag[it.id] = 1 + Math.floor(Math.random() * 4); });
      const t = total(bag, deals).sum;
      const al = allergens(bag);
      const o = { random: true, items: bag, pay: [5, 10, 20, 50, 100].find(p => p >= t) || 100 };
      // 60% 概率把袋里已有的过敏原说成“不能吃”，另外可能追加限制
      if (Math.random() < 0.5) {
        const free = Object.keys(ALLERGENS).filter(a => !al.includes(a));
        if (free.length) o.allergy = [pick(free)];
      }
      if (Math.random() < 0.35) {
        const okAvoid = Object.keys(RANDOM_BANK.avoid).filter(g => !hasGroup(bag, g));
        if (okAvoid.length) o.avoid = [pick(okAvoid)];
      }
      if (t >= 10 && Math.random() < 0.5) o.budget = Math.ceil(t / 5) * 5;
      return o;
    }
    return { random: true, items: { noodles: 2 }, pay: 10 };
  }

  return { byId, lineTotal, total, countOf, allergens, hasGroup, check, solve, generate, dealText, money };
})();
