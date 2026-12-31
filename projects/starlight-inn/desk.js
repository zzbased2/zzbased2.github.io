'use strict';
const forecastLine=d=>{const f=s.forecast[d];return line(`第 ${d} 天 · ${f.weather}`,`早餐 ${d<3?'赠送':f.food}　市价 ${signed(f.market)}`)};
function forecast(){
  modal(`第 ${s.day} 天 · ${I.days[s.day][0]}`,hint(I.days[s.day][1])+sub('小镇预报')+s.forecast.slice(s.day,s.day+5).map((_,i)=>forecastLine(s.day+i)).join('')+hint('市价是相对于平日房价的变化。跨夜订单按入住首晚定价，之后不随天气变化。第 7、14 天各付周租 300。'),act('calendar','查看房态'));
}
function calendar(back){
  let ds=Array.from({length:Math.min(7,15-s.day)},(_,i)=>i+s.day);
  modal('客房日历',`<div class="cal" style="--cols:${ds.length}"><b>房号</b>${ds.map(d=>`<b>${d}日</b>`).join('')}${I.rooms.map((r,i)=>`<b>${r.id}</b>`+ds.map(d=>{const o=I.at(s,i,d);return o?btn('contract:'+o.id,face(o.who),'cell',`aria-label="${d} 日 ${r.id} ${label(o)}"`):'<span>空</span>'}).join('')).join('')}</div>`+hint('日历从今天起显示最多七晚。点头像可以查订单，今天签的单可以撤销。')+sub('房价和采购预报')+ds.map(forecastLine).join(''),act(back?'resume':'close',back?'继续选房':'回到旅店'),back?'resume':'',true);
}
function goal(){
  modal('屋顶花园的约定',`<div class="person">${face(15)}<div><b>云姨的信</b><div>给梧桐街的小店长</div></div></div>`+hint('我要去旅行啦！十四天后，街坊们会来这里参加星光音乐节。请攒够翻修屋顶花园的钱，也要让客人愿意回来听音乐会。')+line('存款目标',`${s.cash} / ${I.target(s)} 星币`)+line('口碑目标',`${score(s.rep)} / ${score(I.threshold(s))}`)+line('剩余营业',`${s.over?0:15-s.day} 晚`)+hint('第 14 晚结账后两项都达标就能举办音乐会，解锁专家模式。超过目标 500 星币、口碑至少 4.8 并收到 8 张明信片，还能成为传奇旅店经理。'),btn('help','经营指南','soft')+act('close','收好信件'));
}
function guide(){
  modal('小店长手册',hint(I.days[s.day][1])+sub('一 · 接一笔预订')+'点预订簿里的客人，或直接点房间。看清哪晚入住、住几晚、每间住几人。灰色房间放不下或撞期。预算按每间每晚计算。当日签订的合同在「已接」里可以撤销。'+sub('二 · 决定价格')+'符合心愿的房间允许比市价高 30，但不能超预算。符合心愿好感 +1，否则 −1；低于市价再 +1，高 10 减 1，高得更多减 2。好感按晚累计到当天总分，正数口碑涨 0.1，达到 7 涨 0.2，负数跌 0.1，空店跌 0.2。'+sub('三 · 安排后勤')+'第 3 天开始按人数备早餐，第 4 天开始排班。缺 1 份赔 18 并掉 0.1 口碑（最多掉 0.4），少 1 格工时花 20 请临时工并掉 0.1（最多掉 0.2）。第 6 天起可投资设备。带叹号的操作需要你留意。'+sub('四 · 查看账本')+`每晚固定支出 ${s.expert?160:120}，每个在住房间另付 20，第 7、14 天再付 300 周租。点「结束今天」先预览再结账。未接的订单会离开，不扣口碑。结账后资金为负则停业，可从本周初重来。`+sub('五 · 老朋友')+'退房当晚好感为正、不缺早餐和人手，客人就会寄来明信片。熟客的下次预算多 10。口碑达到 4.6 时会多一笔询价，低于 3.7 时少一笔。',act('goal','阅读云姨的信'));
}
function shop(){
  const a=I.report(s),f=s.forecast[s.day];
  if(s.day<3)return modal('早餐采购',hint('头两天的早餐由小麦姑姑免费送来。第 3 天起每位住客每晚吃一份早餐。')+forecastLine(3),act('close','知道了'));
  modal('早餐采购',line('今晚用餐 / 现有库存',`${a.need} 人 / ${s.stock} 份`)+line('今日单价',coin(f.food))+(s.day<14?line('明日单价',coin(s.forecast[s.day+1].food)):'')+`<div class="between price"><b>采购份数</b>${step('buy',s.buy,0,I.buyLimit(s))}</div>`+line('采购支出',coin(s.buy*f.food))+line('今晚缺少',a.shortage+' 份',a.shortage?'warn':'')+line('隔夜留存 / 过期',`${a.stock} / ${a.waste} 份`)+hint(`每缺一份赔 18，另扣口碑。今天最多买 ${I.buyLimit(s)} 份，最多留 ${s.devices.includes(1)?18:3} 份过夜。数量即时保存，结账前可调整。`),act('close','完成采购计划'));
}
function roster(){
  const a=I.report(s);
  if(s.day<4)return modal('员工排班',hint('前三天有街坊义务帮忙，共 12 格工时。第 4 天起由你排班。每个在住房间需要 1 格，新入住当晚额外用 1 格。')+line('今晚所需',`${a.work} 格`),act('close','知道了'));
  modal('员工排班',line('需要 / 可用工时',`${a.work} / ${a.power} 格`)+line('临时工缺口',a.overtime+' 格',a.overtime?'warn':'')+I.staff.map(([name,payee,pay,hours],i)=>btn('staffer:'+i,`<div class="person">${face(payee)}<div><b>${name}</b><div>${hours} 格 · 工资 ${pay} · 体力 ${s.energy[i]}/3</div></div></div><strong>${s.on[i]?'已排班':s.energy[i]?'休息':'疲劳'}</strong>`,'item '+(s.on[i]?'selected':''),s.energy[i]?'':'disabled')).join('')+hint('点人像切换排班。你有 5 格工时，每个在住房间用 1 格，入住首晚再用 1 格。上班消耗 1 点体力，休息恢复 2 点。每缺 1 格需付临时工 20 星币，还会影响口碑。'),act('close','安排好了'));
}
function upgrades(){
  modal('旅店改造',sub('装扮屋檐 · 免费')+`<div class="options">${['原木','彩色旗','星光串'].map((v,i)=>btn('decor:'+i,v,'soft '+(s.decor===i?'selected':''))).join('')}</div>`+sub('添置设备')+(s.day<6?hint('第 6 天唐爷爷带来工具箱后开放投资。'):'')+I.upgrades.map(([name,price,detail],i)=>btn('device:'+i,`<div><b>${name}</b><div class="muted">${detail}</div></div><strong>${s.devices.includes(i)?'已装':coin(price)}</strong>`,'item',s.devices.includes(i)||s.day<6?'disabled':'')).join('')+hint('设备立即生效，不改变已签订单的价格和好感。购买时会预留已安排的采购、工资和事件支出。'));
}
function eventPanel(){
  const e=I.events[s.day];
  modal('街坊来信 · '+e[0],hint(I.days[s.day][1])+e.slice(1).map(([title,desc],i)=>btn('choose:'+i,`<div><b>${title}</b><div class="muted">${desc}</div></div>${icon('next')}`,'item '+(s.choice===i?'selected':''))).join('')+hint('决定在今晚结账时生效。结账前可以在账本里改主意。'));
}
function receipt(a){
  return a.lines.filter(([,n],i)=>n||i===0).map(([t,n])=>line(t,signed(n))).join('')+line('今日净收益',signed(a.net),'total')+line('结余',coin(a.balance))+line('好感合计 / 口碑',`${signed(a.feeling)} / ${score(a.rep)}（${signed(a.change/10)}）`);
}
function ledger(){
  const a=I.report(s);
  modal('旅店账本',(!s.over?sub(`第 ${s.day} 天 · 今晚预估`)+receipt(a)+(I.events[s.day]?btn('event','街坊来信 · '+(s.choice===null?'待决定':I.events[s.day][1+s.choice][0]),'soft'):''):'')+sub('过往收支')+([...s.history].reverse().map(r=>btn('record:'+r.d,`<b>第 ${r.d} 天</b> ${r.count} 间入住 <b>${signed(r.net)}</b>${icon('next')}`,'item')).join('')||hint('第一次结账后，这里会记录每天的经营情况。')));
}
function closeDay(){
  const a=I.report(s);
  if(I.events[s.day]&&s.choice===null)return eventPanel();
  modal(`第 ${s.day} 天 · 结账前`,line('入住 / 未接',`${a.count} 间 / ${I.pending(s).length} 单`)+
    (a.shortage?btn('shop',`缺 ${a.shortage} 份早餐，去采购 ${icon('next')}`,'item warn'):'')+(a.overtime?btn('staff',`少 ${a.overtime} 格工时，去排班 ${icon('next')}`,'item warn'):'')+
    (I.events[s.day]?btn('event',`街坊来信：${I.events[s.day][s.choice+1][0]} ${icon('next')}`,'item'):'')+receipt(a)+hint(a.balance<0?'结余为负，结账将会停业！':`确认后未接订单将离开，今天签的预订将锁定。${s.day===14?'这是最后一晚。':''}`),btn('close','再想想','soft')+act('settle','确认结账'));
}
function review(a,past=false){
  const recent=s.history.slice(-7),weekly=a.d%7===0&&!past;
  modal(`第 ${a.d} 天 · ${weekly?'周末盘点':'经营复盘'}`,receipt(a)+(weekly?line('本周净收益',signed(recent.reduce((t,r)=>t+r.net,0)),'total')+line('本周入住率',Math.round(recent.reduce((t,r)=>t+r.count,0)/42*100)+'%'):'')+(a.cards.length?hint('收到明信片：'+a.cards.map(i=>I.guests[i].name).join('、')):'')+hint(a.tip)+(!past&&!s.over?sub(`明天 · ${I.days[s.day][0]}`)+I.days[s.day][1]:''),past?act('ledger','返回账本'):act(s.over?'ending':'close',s.over?'查看结局':`开始第 ${s.day} 天`));
}
function mail(){
  modal(`明信片 · ${s.letters.length} / ${I.guests.length}`,hint('退房当晚好感为正、早餐和人手都充足，就能收到客人的来信。熟客下次的预算会更高。')+`<div class="album">${I.guests.map((g,i)=>s.letters.includes(i)?btn('letter:'+i,face(i)+g.name,'stamp'):btn('none',art(6)+'未收到','stamp','disabled')).join('')}</div>`);
}
function settings(){
  modal('旅店设置',hint(volatile?'浏览器无法保存，关闭页面后进度可能丢失。':'每次操作自动保存在当前浏览器。请用同一浏览器、同一地址继续游戏。')+line('模式',s.expert?'专家':'普通')+line('周初存档',`第 ${file.week.day} 天早晨`)+btn('retry','从本周初重来','item')+btn('new:0','重新开始普通模式','item')+btn('new:1',file.expert?'重新开始专家模式':'专家模式 · 举办音乐会后解锁','item',file.expert?'':'disabled')+`<a class="item" href="../index.html">返回个人项目 ${icon('next')}</a>`);
}
function ending(){
  const ok=s.cash>=I.target(s)&&s.rep>=I.threshold(s);
  const txt=s.cash<0?'旅店的现金用完了。云姨留着周初的账本，再给自己一次机会吧。':ok?'星光顺着屋檐流进花园。唐爷爷转动八音盒，外婆和姑姑坐在第一排。云姨刚好赶上最后一首歌。':s.cash<I.target(s)?'花园的翻修费还差 '+(I.target(s)-s.cash)+' 星币。云姨说，先算算哪些房间可以多收一点。':'钱已经攒够，愿意回来的客人还不够多。下次试着给熟客留一间喜欢的房。';
  const picture=ok?'<img src="art/encore.webp" alt="露露、熊先生和阿枫在屋顶花园演奏" style="display:block;width:100%;border-radius:12px">':'<div class="final"></div>';
  modal(I.ending(s),picture+hint(txt)+line('营业天数',s.history.length)+line('资金',`${s.cash} / ${I.target(s)}`)+line('口碑',`${score(s.rep)} / ${score(I.threshold(s))}`)+line('明信片',`${s.letters.length} 张`)+(ok?hint('音乐会成功，专家模式已解锁！专家模式的每日运营费为 160，目标为 4500 星币和 4.6 口碑。'):''),btn('retry','重试本周','soft')+act(ok?'new:1':'new:0',ok?'挑战专家':'开新一局'));
  if(ok&&file.sound&&audio){
    [523,659,784,988,880,784,659,587,523,392,494,587,784,659,523].forEach((f,i)=>{
      const osc=audio.createOscillator(),gain=audio.createGain(),t=audio.currentTime+.3+i*.235;
      osc.frequency.value=f;osc.connect(gain);gain.connect(audio.destination);
      gain.gain.setValueAtTime(.055,t);gain.gain.exponentialRampToValueAtTime(.0001,t+.96);osc.start(t);osc.stop(t+1);
    });
  }
}
function handle(command){
  const [cmd,x,y]=command.split(':'),n=Number(x);
  if(s.over&&['shop','staff','upgrade','order','event','settle','closeDay','undo','sign'].includes(cmd))return ending();
  switch(cmd){
    case 'close':popup.close();break;
    case 'sound':file.sound=!file.sound;render();note(file.sound?'音效已开启':'音效已关闭');break;
    case 'goal':goal();break;
    case 'forecast':forecast();break;
    case 'help':guide();break;
    case 'settings':settings();break;
    case 'tab':tab=!tab;render();$('list').scrollTop=0;break;
    case 'room':room(n);break;
    case 'order':orderId=n;pick=y===undefined?[]:[Number(y)];reserve(true);break;
    case 'contract':contract(n);break;
    case 'resume':reserve();break;
    case 'pick':{
      const o=s.offers.find(g=>g.id===orderId);
      if(pick.includes(n))pick=pick.filter(i=>i!==n);
      else pick=[...pick,n].slice(-o.count);
      reserve(true);break;
    }
    case 'price':price+=n;reserve();break;
    case 'sign':if(I.accept(s,orderId,pick,price)){popup.close();render();note('已预订 '+pick.map(i=>I.rooms[i].id).join('、')+' 房 · 今天可撤销')}break;
    case 'undo':I.cancel(s,n);tab=false;render();popup.close();note('已撤销，订单已放回预订簿');break;
    case 'calendar':calendar(n===1);break;
    case 'shop':shop();break;
    case 'buy':s.buy=Math.max(0,Math.min(I.buyLimit(s),s.buy+n));render();shop();break;
    case 'staff':roster();break;
    case 'staffer':if(s.energy[n])s.on[n]=!s.on[n];render();roster();break;
    case 'upgrade':upgrades();break;
    case 'decor':s.decor=n;render();upgrades();break;
    case 'device':modal(I.upgrades[n][0],hint(I.upgrades[n][2])+line('一次性投入',coin(I.upgrades[n][1]))+line('可用资金',coin(s.cash-I.costs(s)))+hint('安装后立即扣款，不能退回。'),btn('upgrade','取消','soft')+act('install:'+n,'确认安装',s.cash-I.costs(s)<I.upgrades[n][1]));break;
    case 'install':if(I.upgrade(s,n)){render();upgrades();note('设备安装完成')}break;
    case 'event':eventPanel();break;
    case 'choose':s.choice=n;render();popup.close();note('已记到账本，结账前可以修改');break;
    case 'mail':mail();break;
    case 'letter':modal('来自'+I.guests[n].name,`<div class="letter">${face(n)}<p>亲爱的小店长：</p><p>${I.guests[n].letter}</p><b>${I.guests[n].name}</b></div>`,'','mail');break;
    case 'ledger':ledger();break;
    case 'record':review(s.history[n-1],true);break;
    case 'closeDay':closeDay();break;
    case 'settle':{
      const a=I.settle(s);if(!a)break;
      if(!s.over&&s.day===8)file.week=copy(s);
      if(s.over&&s.cash>=I.target(s)&&s.rep>=I.threshold(s))file.expert=true;
      tab=false;render();$('list').scrollTop=0;review(a);break;
    }
    case 'ending':ending();break;
    case 'retry':case 'new':modal('确认重新开始',hint(`将覆盖当前进度，${cmd==='retry'?`回到第 ${file.week.day} 天早晨，保留相同的天气与客源。`:`开始新的${n?'专家':'普通'}模式。`}已解锁的专家模式不会丢失。`),btn('close','取消','soft')+act('restart:'+(cmd==='retry'?2:n),'确定重来'));break;
    case 'restart':
      if(n===1&&!file.expert)break;
      s=file.game=n===2?copy(file.week):I.fresh(n===1);file.week=copy(s);tab=false;render();$('list').scrollTop=0;popup.close();break;
  }
}
document.addEventListener('click',e=>{
  const b=e.target.closest('[data-do]');if(!b||b.disabled)return;
  const cmd=b.dataset.do;handle(cmd);chime(cmd==='sign'||cmd==='settle'?740:420);
});
popup.addEventListener('click',e=>{if(e.target===popup){const r=popup.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)popup.close()}});
render();if(s.over)ending();
