// 星期四玩具铺 · 计算、判定与出题规则
const Rules = (() => {
  const byId = id => PARTS.find(p => p.id === id);
  const round1 = n => Math.round((n + Number.EPSILON) * 10) / 10;
  const idsOf = b => [b.body,b.power,b.gear,b.battery,b.shell].filter(Boolean);
  const partsOf = b => idsOf(b).map(byId).filter(Boolean);
  const fmt = n => Number.isInteger(n) ? String(n) : n.toFixed(1);

  function calc(b) {
    const body=byId(b.body), power=byId(b.power), gear=byId(b.gear), battery=byId(b.battery), shell=byId(b.shell);
    const price=partsOf(b).reduce((s,p)=>s+p.price,0);
    const hasPower=!!(body&&power&&gear&&battery&&shell);
    const powered=hasPower&&(!power.type||power.type==='manual'||battery.cap>0);
    const speed=powered?round1(power.rpm*gear.ratio*body.travel/60):0;
    const life=powered?(power.type==='electric'?round1(battery.cap/power.draw):power.life):0;
    const noise=hasPower?body.noise+power.noise+gear.noise:0;
    const direction=gear&&gear.reverse?'reverse':'forward';
    const small=partsOf(b).some(p=>p.small);
    return { price,speed,life,noise,direction,small,complete:hasPower&&powered };
  }

  function check(o,b) {
    const r=calc(b), checks=[];
    if(o.free) return { checks:[{ok:true,core:true,text:'这是你自己的发明，怎么做都对！'}],r,hearts:3,fails:0,fatal:false,skinOk:true };
    const body=byId(b.body);
    const kindOk=!!body&&body.id===o.kind;
    checks.push({ok:kindOk,core:true,text:kindOk?`${body.name}正是客人需要的机身`:`客人需要${byId(o.kind).name}，你选的是${body?body.name:'空机身'}`});
    const sOk=r.speed>=o.speed[0]&&r.speed<=o.speed[1];
    const target=o.speed[0]===o.speed[1]?fmt(o.speed[0]):`${fmt(o.speed[0])}–${fmt(o.speed[1])}`;
    checks.push({ok:sOk,core:true,text:sOk?`速度 ${fmt(r.speed)} 厘米/秒，计算正确`:`目标速度是 ${target} 厘米/秒，现在是 ${fmt(r.speed)} 厘米/秒`});
    const dOk=r.direction===o.direction;
    checks.push({ok:dOk,core:true,text:dOk?`玩具会${DIRECTIONS[o.direction]}运动`:`客人要${DIRECTIONS[o.direction]}，现在是${DIRECTIONS[r.direction]}（外啮合齿轮会反转）`});
    if(o.source){
      const power=byId(b.power), ok=!!power&&power.type===o.source;
      checks.push({ok,core:true,text:ok?(o.source==='manual'?'不用电池，使用人力或发条':'电机与电池组成电动系统'):(o.source==='manual'?'客人要求不用电池，请选拉绳或发条':'客人要求电动，请选择电机并配上电池')});
    }
    if(o.life!=null){
      const ok=r.life>=o.life;
      checks.push({ok,core:true,text:ok?`续航 ${fmt(r.life)} 分钟，达到 ${o.life} 分钟要求`:`至少运行 ${o.life} 分钟，现在只有 ${fmt(r.life)} 分钟`});
    }
    if(o.noise!=null){
      const ok=r.noise<=o.noise;
      checks.push({ok,core:true,text:ok?`噪音 ${r.noise} 格，不超过 ${o.noise} 格`:`噪音 ${r.noise} 格，比上限 ${o.noise} 格多了 ${r.noise-o.noise} 格`});
    }
    if(o.safe){
      const bad=partsOf(b).filter(p=>p.small).map(p=>p.name);
      checks.push({ok:!r.small,core:true,fatal:true,text:r.small?`三岁以下儿童不能使用小零件：${bad.join('、')}不安全！`:'没有纽扣电池、悬浮亮片等细小零件，可以安心玩'});
    }
    const bOk=r.price<=o.budget;
    checks.push({ok:bOk,core:true,text:bOk?`总价 ${r.price} 元，没有超过预算 ${o.budget} 元`:`总价 ${r.price} 元，超过预算 ${o.budget} 元`});
    let skinOk=false;
    if(o.skin){
      skinOk=b.shell===o.skin;
      checks.push({ok:skinOk,core:false,text:skinOk?`${byId(o.skin).name}正合客人的心意（小费 +4）`:`客人还暗示想要${byId(o.skin).name}（不影响合格）`});
    }
    const fails=checks.filter(c=>c.core&&!c.ok).length, fatal=checks.some(c=>c.fatal&&!c.ok);
    return { checks,r,hearts:fatal?1:fails===0?3:fails===1?2:1,fails,fatal,skinOk };
  }

  function usage(b) {
    const out={}; idsOf(b).forEach(id=>{out[id]=(out[id]||0)+1;}); return out;
  }
  function stockOk(b,stock) {
    if(!stock)return true;
    const u=usage(b);
    return Object.keys(u).every(id=>!Object.prototype.hasOwnProperty.call(stock,id)||u[id]<=stock[id]);
  }

  // 枚举一个可用答案，供关卡验证和测试使用
  function solve(o,unlocked,stock) {
    const open=arr=>arr.filter(p=>unlocked.includes(p.id));
    for(const body of open(BODIES)) for(const power of open(POWERS)) for(const gear of open(GEARS)) for(const battery of open(BATTERIES)) for(const shell of open(SHELLS)){
      if(power.type==='electric'?(battery.id==='none'):(battery.id!=='none'))continue;
      const b={body:body.id,power:power.id,gear:gear.id,battery:battery.id,shell:shell.id};
      const res=check(o,b);
      if(!res.fails&&stockOk(b,stock))return {b,res};
    }
    return null;
  }

  // 无尽营业：先生成真实玩具，再反推订单，因此必定有解
  function generate(unlocked) {
    const pick=a=>a[Math.floor(Math.random()*a.length)], open=a=>a.filter(p=>unlocked.includes(p.id));
    for(let tries=0;tries<100;tries++){
      const power=pick(open(POWERS));
      const battery=power.type==='electric'?pick(open(BATTERIES).filter(b=>b.cap>0)):byId('none');
      const b={body:pick(open(BODIES)).id,power:power.id,gear:pick(open(GEARS)).id,battery:battery.id,shell:pick(open(SHELLS)).id};
      const r=calc(b); if(!r.speed)continue;
      const o={kind:b.body,speed:[r.speed,r.speed],direction:r.direction,source:power.type,noise:r.noise,budget:Math.ceil((r.price+8)/5)*5,random:true};
      if(Math.random()<.7)o.life=Math.max(1,Math.floor(r.life));
      if(!r.small&&Math.random()<.3)o.safe=true;
      if(Math.random()<.4)o.skin=b.shell;
      return o;
    }
    return {kind:'car',speed:[9,9],direction:'forward',source:'manual',noise:2,budget:25,random:true};
  }

  return { byId,round1,fmt,calc,check,solve,generate,idsOf,partsOf,usage,stockOk };
})();
