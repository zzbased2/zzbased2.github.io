// 星期六蛋糕房 · 计算与评分规则
const Rules = (() => {
  const byId = id => ITEMS.find(i => i.id === id);
  const parts = c => [c.base, c.fill, c.frost, ...(c.tops || [])].filter(Boolean).map(byId);
  const levelOf = s => LEVELS.findIndex(l => s >= l.min && s <= l.max);

  function calc(c) {
    const ps = parts(c), size = SIZES[c.size || 0];
    const body = [c.base, c.fill, c.frost].filter(Boolean).map(byId).reduce((s, i) => s + i.price, 0);
    const tops = (c.tops || []).map(byId).reduce((s, i) => s + i.price, 0);
    const price = Math.ceil(body * size.mul) + tops + (c.candle ? 2 : 0);
    const sweet = ps.reduce((s, i) => s + i.sweet, 0);
    const al = [...new Set(ps.flatMap(i => i.al))];
    const frost = c.frost && byId(c.frost), base = c.base && byId(c.base);
    const color = frost && frost.color ? frost.color : base ? base.color : null;
    const fruit = {};
    ps.forEach(i => { if (i.fruit) fruit[i.fruit] = (fruit[i.fruit] || 0) + 1; });
    return { price, sweet, level: levelOf(sweet), al, color, fruit, cost: Math.round(price * 0.7) };
  }
  const hasGroup = (c, g) => parts(c).some(i => GROUPS[g].ids.includes(i.id));

  // 返回 checks 列表；core=true 的条目是硬性要求，fatal=true 表示过敏，直接算失败
  function check(o, c) {
    const r = calc(c), ps = parts(c), checks = [];
    if (o.free) return { checks: [{ ok: true, core: true, text: '这是你自己的蛋糕，怎么做都对！' }], r, hearts: 3, fails: 0, fatal: false, moodOk: false };
    const sz = SIZES[c.size];
    if (c.size === o.size) checks.push({ ok: true, core: true, text: `${sz.name}，正好够 ${o.ppl} 个人吃` });
    else checks.push({ ok: false, core: true, text: `${o.ppl} 个人吃，应该做 ${SIZES[o.size].name}（${SIZES[o.size].ppl.join('–')} 人），你做的是 ${sz.name}` });
    (o.allergy || []).forEach(a => {
      const bad = ps.filter(i => i.al.includes(a)).map(i => i.name);
      checks.push(bad.length ? { ok: false, core: true, fatal: true, text: `${ALLERGENS[a].icon} 有人不能吃${ALLERGENS[a].name}，可是${bad.join('、')}里含有${ALLERGENS[a].name}！` }
        : { ok: true, core: true, text: `${ALLERGENS[a].icon} 没有一样含${ALLERGENS[a].name}，可以放心吃` });
    });
    if (o.sweet != null) {
      const L = LEVELS[o.sweet], ok = r.sweet >= L.min && r.sweet <= L.max;
      checks.push({ ok, core: true, text: ok ? `甜度 ${r.sweet}，是客人想要的“${L.name}”` : `客人想要“${L.name}”（${L.max > 50 ? L.min + ' 以上' : L.min + '–' + L.max}），这个蛋糕甜度是 ${r.sweet}（${LEVELS[r.level].name}）` });
    }
    (o.must || []).forEach(g => {
      const ok = hasGroup(c, g);
      checks.push({ ok, core: true, text: ok ? `有${GROUPS[g].name}，客人点名要的` : `客人想要${GROUPS[g].name}，蛋糕里却没有` });
    });
    if (o.color) {
      const ok = r.color === o.color;
      checks.push({ ok, core: true, text: ok ? `整个蛋糕是${COLORS[o.color].name}的` : `客人想要${COLORS[o.color].name}，蛋糕看起来是${r.color ? COLORS[r.color].name : '没颜色'}的（蛋糕的颜色看最外面那层奶油）` });
    }
    if (o.candle != null) {
      const ok = (c.candle || 0) === o.candle;
      checks.push({ ok, core: true, text: o.candle === 0 ? (ok ? '没放蜡烛，客人说过不是生日' : '客人说了不是生日，不要蜡烛') : ok ? `数字蜡烛「${o.candle}」，算对了` : `蜡烛应该是「${o.candle}」，你插的是「${c.candle || '没有'}」` });
    }
    (o.avoid || []).forEach(id => {
      const bad = ps.some(i => i.id === id);
      checks.push({ ok: !bad, core: true, text: bad ? `客人说过不要${byId(id).name}` : `记得客人说的：没有放${byId(id).name}` });
    });
    (o.avoidGroups || []).forEach(g => {
      const bad = ps.filter(i => GROUPS[g].ids.includes(i.id)).map(i => i.name);
      checks.push({ ok: !bad.length, core: true, text: bad.length ? `客人不爱吃${GROUPS[g].name}，可是放了${bad.join('、')}` : `一点${GROUPS[g].name}都没有` });
    });
    const bOk = r.price <= o.budget;
    checks.push({ ok: bOk, core: true, text: bOk ? `售价 ${r.price} 元，没超过预算 ${o.budget} 元` : `售价 ${r.price} 元，超过预算 ${o.budget} 元了，客人只能付 ${o.budget} 元` });
    let moodOk = false;
    if (o.mood) {
      const hit = ps.find(i => i.mood === o.mood);
      moodOk = !!hit;
      checks.push({ ok: moodOk, core: false, text: moodOk ? `${hit.name}带来了“${o.mood}”的感觉（小费 +4）` : `客人好像想要一点“${o.mood}”的感觉……（不扣分）` });
    }
    const fails = checks.filter(x => x.core && !x.ok).length, fatal = checks.some(x => x.fatal && !x.ok);
    const hearts = fatal ? 1 : fails === 0 ? 3 : fails === 1 ? 2 : 1;
    return { checks, r, hearts, fails, fatal, moodOk };
  }

  // 列举所有满足硬性要求的蛋糕（测试和无尽模式出题用）
  function solve(o, unlocked, stock, limit = 1) {
    const av = cat => ITEMS.filter(i => i.cat === cat && unlocked.includes(i.id)).map(i => i.id);
    const tops = av('top'), out = [], combos = [[]];
    for (let a = 0; a < tops.length; a++) {
      combos.push([tops[a]]);
      for (let b = a + 1; b < tops.length; b++) {
        combos.push([tops[a], tops[b]]);
        for (let d = b + 1; d < tops.length; d++) combos.push([tops[a], tops[b], tops[d]]);
      }
    }
    const candle = o.candle != null ? o.candle : 0;
    for (const base of av('base')) for (const fill of av('fill')) for (const frost of av('frost')) for (const t of combos) {
      const c = { size: o.size, base, fill, frost, tops: t, candle };
      const r = check(o, c);
      if (r.fails) continue;
      if (stock && Object.keys(r.r.fruit).some(f => r.r.fruit[f] > (stock[f] || 0))) continue;
      out.push({ c, moodOk: r.moodOk, price: r.r.price, fruit: r.r.fruit });
      if (out.length >= limit) return out;
    }
    return out;
  }

  // 无尽营业：先随机“想好”一个蛋糕，再把它翻译成客人的要求，保证一定有解
  function generate(unlocked) {
    const pick = a => a[Math.floor(Math.random() * a.length)];
    const av = cat => ITEMS.filter(i => i.cat === cat && unlocked.includes(i.id));
    for (let tries = 0; tries < 200; tries++) {
      const size = Math.floor(Math.random() * 5);
      const c = { size, base: pick(av('base')).id, fill: pick(av('fill')).id, frost: pick(av('frost')).id, tops: [], candle: 0 };
      const tp = av('top').sort(() => Math.random() - 0.5).slice(0, Math.floor(Math.random() * 3));
      c.tops = tp.map(i => i.id);
      const r = calc(c), ps = parts(c);
      const o = { size, ppl: SIZES[size].ppl[0] + Math.floor(Math.random() * (SIZES[size].ppl[1] - SIZES[size].ppl[0] + 1)), random: true };
      const free = Object.keys(ALLERGENS).filter(a => !r.al.includes(a));
      if (free.length && Math.random() < 0.6) o.allergy = [pick(free)];
      if (Math.random() < 0.6) o.sweet = r.level;
      if (r.color && Math.random() < 0.5) o.color = r.color;
      const gs = Object.keys(GROUPS).filter(g => g !== 'fruit' && hasGroup(c, g));
      if (gs.length && Math.random() < 0.6) o.must = [pick(gs)];
      if (Math.random() < 0.4) { o.candle = 6 + Math.floor(Math.random() * 80); c.candle = o.candle; }
      const moods = ps.filter(i => i.mood).map(i => i.mood);
      if (moods.length) o.mood = pick(moods);
      o.budget = Math.ceil(calc(c).price * 1.25 / 5) * 5;
      if (!o.allergy && o.sweet == null && !o.color && !o.must) continue;
      return o;
    }
    return { size: 1, ppl: 4, sweet: 2, budget: 60, random: true };
  }

  return { byId, calc, check, solve, generate, hasGroup, levelOf };
})();
