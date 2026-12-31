'use strict';
const I=Inn, $=id=>document.getElementById(id), popup=$('popup');
const key='wutong.starlight.v1';
const copy=o=>JSON.parse(JSON.stringify(o));
let file,volatile=false;
try{file=JSON.parse(localStorage.getItem(key));if(!file?.game?.forecast||!file.week)file=null}catch{volatile=true}
if(!file){const game=I.fresh();file={game,week:copy(game),expert:false,sound:true}}
let s=file.game, timer, audio, pick=[], price=0, orderId, tab=false;
function store(){
  try{localStorage.setItem(key,JSON.stringify(file));volatile=false}catch{volatile=true}
  $('game').classList.toggle('volatile',volatile);
}
function note(msg){
  const t=$('toast');(popup.open?popup:document.body).append(t);t.textContent=msg;t.classList.add('show');
  clearTimeout(timer);timer=setTimeout(()=>t.classList.remove('show'),2200);
}
function chime(freq=520){
  if(!file.sound)return;
  try{
    audio??=new AudioContext();if(audio.state==='suspended')audio.resume();
    for(const [i,f] of [freq,1.5*freq].entries()){
      let o=audio.createOscillator(),g=audio.createGain(),t=audio.currentTime+i*.09;
      o.frequency.value=f;o.connect(g);g.connect(audio.destination);g.gain.setValueAtTime(.04,t);g.gain.exponentialRampToValueAtTime(.0001,t+.38);o.start(t);o.stop(t+.4);
    }
  }catch{}
}
const art=(i,c='')=>`<img class="art ${c}" src="art/i${i}.webp" alt="" draggable="false">`;
const face=i=>`<span class="face f${i%4}"><img src="art/g${i}.webp" alt="" draggable="false"></span>`;
const paths={
  help:'<circle cx="12" cy="12" r="9"/><path d="M9 9a3 3 0 1 1 5 2.3c-1 .7-2 .8-2 2.5M12 17h.01"/>',
  sound:'<path d="M3 9h4l5-4v14l-5-4H3zM16 8q4 4 0 8M19 5q7 7 0 14"/>',
  mute:'<path d="M3 9h4l5-4v14l-5-4H3zM16 9l6 6m0-6-6 6"/>',
  settings:'<path d="M10 2h4l.7 2.5 2 .9L19 4.2 21.8 7l-1.2 2.3.9 2 2.1.7v2l-2.4.7-.9 2 1 2.1-2.9 2.5-2.1-1.2-2 .7L14 23h-4l-.7-2.5-2-.9L5 20.8 2.2 18l1.2-2.3-.9-2L.5 13v-2l2.3-.7.9-2L2.5 6 5.4 3.6l2.3 1.2 1.8-.6z" transform="translate(1.2 .8) scale(.9)"/><circle cx="12" cy="12" r="3.3"/>',
  next:'<path d="m9 5 7 7-7 7"/>',back:'<path d="m15 5-7 7 7 7"/>',close:'<path d="m6 6 12 12M6 18 18 6"/>',
  sun:'<circle cx="12" cy="12" r="5" fill="currentColor"/><path d="M12 1v2m0 18v2M1 12h2m18 0h2M4 4l1.5 1.5m13 13L20 20M4 20l1.5-1.5m13-13L20 4"/>',
  cloud:'<path d="M6 17a4 4 0 0 1 0-8 6 6 0 0 1 12 1 3.5 3.5 0 0 1 0 7z"/>',rain:'<path d="M6 14a4 4 0 0 1 0-8 6 6 0 0 1 12 1 3.5 3.5 0 0 1 0 7zM8 17l-1 3m6-3-1 5m6-5-1 3"/>',
  person:'<circle cx="12" cy="7" r="4" fill="currentColor"/><path d="M5 21v-2a7 7 0 0 1 14 0v2Z" fill="currentColor"/>',
  star:'<path d="m12 1 3.2 7 7.4.8-5.5 5 1.6 7.6-6.7-3.8-6.7 3.8 1.6-7.6-5.5-5L8.8 8z" fill="currentColor"/>'
};
const icon=k=>`<svg class="svg" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.9" fill="none" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths[k]}</svg>`;
const btn=(cmd,content,cls='',attrs='')=>`<button type="button" data-do="${cmd}" class="${cls}" ${attrs}>${content}</button>`;
const circle=(cmd,k,title)=>btn(cmd,icon(k),'circle',`title="${title}" aria-label="${title}"`);
const signed=n=>(n>0?'+':'')+n;
const score=n=>(n/10).toFixed(1);
const coin=n=>`<span class="coin">${art(8)}${n}</span>`;
const when=o=>o.start===s.day?'今晚':o.start===s.day+1?'明晚':`第 ${o.start} 天`;
const stay=o=>`${o.count===2?'2 间 × ':''}${o.people} 人 · ${o.end-o.start} 晚`;
const label=o=>I.guests[o.who].name+(o.count===2?'的乐团':'');
function portrait(o,desc){return `<div class="person">${face(o.who)}<div><b>${label(o)}${o.regular?' · 熟客':''}</b><div>${desc}</div></div></div>`}
function stars(){return Array.from({length:29},(_,i)=>`<i style="left:${(i*47+2)%99}%;top:${i%3?(i*17)%19:(i*31)%99}%;animation-delay:-${i*.37}s"></i>`).join('')}
function render(){
  store();
  const d=s.day, f=s.forecast[d],a=I.report(s),g=$('game');
  g.className=`theme${s.decor} ${f.rain?'wet':''} ${volatile?'volatile':''} ${s.over&&s.cash>=I.target(s)&&s.rep>=I.threshold(s)?'concert':''}`;
  $('hud').innerHTML=btn('goal',`${art(11)}<span>星光旅店</span><sup>✦</sup>`,'brand','aria-label="梧桐街的星光旅店 · 经营目标"')+
    btn('forecast',`<b>${s.expert?'专家 · ':''}第 ${d} 天</b><span>/ 14</span><em></em>${icon(f.rain?'rain':f.weather==='晴朗'?'sun':'cloud')}${f.weather}`,'date')+
    `<div class="meters">${[['ledger',8,'资金',s.cash],['goal',9,'口碑',score(s.rep)],['calendar',10,'入住',`${a.count}<small> / 6</small>`]].map(([cmd,i,title,val])=>btn(cmd,`${art(i)}<span>${title}</span><b>${val}</b>`,'meter')).join('')}</div>`+
    `<div class="actions">${circle('help','help','经营指南')}${circle('sound',file.sound?'sound':'mute',file.sound?'关闭音效':'开启音效')}${circle('settings','settings','设置')}</div>`;
  $('sky').innerHTML=stars()+'<span class="bunting">'+Array.from({length:23},()=>'<u></u>').join('')+'</span>';
  $('rooms').innerHTML=I.rooms.map((r,i)=>{
    const o=I.at(s,i),next=I.at(s,i,d+1);
    return btn('room:'+i,`${o?`<span class="glow"></span>${face(o.who)}`:''}<span class="plate"><b>${r.id}</b><span>${r.name}</span><small>${o?'入住':next?'待入住':'空闲'}</small></span>`,`room r${i} ${o?'lit':next?'reserved':''}`);
  }).join('');
  const list=tab?s.contracts.filter(o=>o.end>d):I.pending(s);
  const scroll=$('list')?.scrollTop||0;
  $('book').innerHTML=`<div class="ribbon">${icon('star')}</div><div class="booktop">${art(4)}<h1>${tab?'已接订单':'预订簿'}</h1><b>${list.length}</b>${btn('tab',tab?'待接':'已接', 'switch')}</div>
  <div id="list" class="${list.length>4?'long':''}">${list.map(o=>{
    const guest=I.guests[o.who];
    return btn(tab?'contract:'+o.id:'order:'+o.id,`${face(o.who)}<span class="info"><span class="guestname">${label(o)}<small class="${o.start>d?'tomorrow':''}">${o.start<d?'续住':when(o)}</small></span><span class="numbers">${stay(o)} <i></i> ${coin(tab?o.price:o.budget)}<small>/晚</small></span><span class="wish">${tab?'房号 '+o.rooms.map(i=>I.rooms[i].id).join('、'):guest.line}</span></span>${icon('next')}`,'request');
  }).join('')||`<div class="empty">${art(7)}<b>${tab?'还没有接单':'今天的预订都安排好了'}</b><p>${tab?'在预订簿里选一位客人吧。':'检查一下今晚的准备工作吧。'}</p>${btn('tab',tab?'返回预订簿':'查看已接订单','soft')}</div>`}</div>
  ${btn('goal',`${art(9)}<div><div class="between"><strong>屋顶花园</strong><b>${s.cash} / ${I.target(s)}</b></div><div class="bar"><i style="width:${Math.max(0,Math.min(100,s.cash/I.target(s)*100))}%"></i></div></div>${icon('next')}`,'goal')}`;
  $('list').scrollTop=scroll;
  const nav=[['calendar',0,'房态表'],['shop',1,'采购',a.shortage],['staff',2,'排班',a.overtime],['upgrade',3,'改造'],['ledger',4,'账本'],['mail',5,'明信片']];
  $('dock').innerHTML=`<div class="tools">${nav.map(([cmd,i,title,badge])=>btn(cmd,`${art(i)}<span>${title}</span>${badge?'<i>!</i>':''}`,'tool')).join('')}</div>`+
    btn(s.over?'ending':I.events[d]&&s.choice===null?'event':'closeDay',`${art(s.over?9:I.events[d]&&s.choice===null?6:11)}${s.over?'查看结局':I.events[d]&&s.choice===null?'街坊来信':'结束今天'}${icon('next')}`,'end');
}
function modal(title,body,foot='',back='',wide=false){
  if($('toast').parentNode===popup)document.body.append($('toast'));
  popup.className=wide?'wide':'';
  popup.innerHTML=`<div class="modalhead">${back?circle(back,'back','返回'):'<span>✦</span>'}<h2 id="popup-title">${title}</h2>${circle('close','close','关闭')}</div><div class="body">${body}</div>${foot?`<div class="foot">${foot}</div>`:''}`;
  if(!popup.open)popup.showModal();popup.querySelector('.body').scrollTop=0;
}
const act=(cmd,txt,disabled=false)=>btn(cmd,txt,'primary',disabled?'disabled':'');
const line=(k,v,cls='')=>`<div class="between row ${cls}"><span>${k}</span><b>${v}</b></div>`;
const hint=txt=>`<p class="hint">${txt}</p>`;
const sub=txt=>`<h3>${txt}</h3>`;
function step(id,v,lo,hi,unit=1){return `<div class="step">${btn(id+':-'+unit,'−','',v<=lo?'disabled':'')}<b>${v}</b>${btn(id+':'+unit,'+','',v>=hi?'disabled':'')}</div>`}
function reserve(reset=false){
  const o=s.offers.find(x=>x.id===orderId);
  if(!o||s.over)return;
  const guest=I.guests[o.who];
  if(reset)price=pick.length?Math.min(o.budget,...pick.map(i=>I.fair(s,o,i))):o.budget;
  const q=I.quote(s,o,pick,price), ready=pick.length===o.count;
  modal('安排入住',portrait(o,`${when(o)}入住 · ${stay(o)} · <span style="white-space:nowrap">预算 ${coin(o.budget)}/晚</span>`)+hint(`“${guest.line}”${o.count===2?' 两间必须一起预订，预算按每间计算。':''}${o.regular?' 熟客预算已加 10。':''}`)+
    `<div class="between">${sub('选择客房'+(o.count===2?` ${pick.length}/2`:''))}<small>第 ${o.start} 天起住 ${o.end-o.start} 晚</small></div><div class="grid roomsgrid">${I.rooms.map((r,i)=>{
      const why=I.block(s,o,i),like=I.match(s,o,i);
      return btn('pick:'+i,`<b>${r.id} ${r.name}</b><span>${r.beds} 人 · ${why||`市价 ${I.fair(s,o,i)}`}</span><small>${why?'不可订':I.tags(s,i).join(' · ')}${like&&!why?' ✓':''}</small>`,(pick.includes(i)?'selected ':'')+(like?'like':''),why?'disabled':'');
    }).join('')}</div>`+
    (ready?`<div class="between price"><div><b>每间每晚报价</b><div class="muted">可接受上限 ${q.max} · ${q.error?'请降价':`好感 ${q.feel.map(signed).join(' / ')}`}</div></div>${step('price',price,50,o.budget,10)}</div>`:hint('先选可连续入住的房间。打勾表示符合心愿，心愿不是硬性要求。')),
    btn('calendar:1','查房态','soft')+act('sign',ready?`确认预订 · 共 ${price*o.count*(o.end-o.start)}`:'请选择客房',!!q.error));
}
function contract(id){
  const o=s.contracts.find(c=>c.id===id);
  modal('预订详情',portrait(o,`第 ${o.start} 天起 · ${stay(o)}`)+line('房间',o.rooms.map(i=>I.rooms[i].id).join('、'))+line('每间每晚',coin(o.price))+line('合同总价',coin(o.price*o.count*(o.end-o.start)))+line('每晚好感',o.feel.map(signed).join(' / '))+hint('每晚结算当晚的房钱。签单当日可免费撤销，之后不能更换房间或改价。'),o.signed===s.day&&!s.over?btn('undo:'+id,'撤销预订','soft')+act('close','保留预订'):act('close','知道了'));
}
function room(i){
  const r=I.rooms[i],o=I.at(s,i),upcoming=s.contracts.filter(c=>c.start>s.day&&c.rooms.includes(i));
  modal(`${r.id} ${r.name}`,line('最多入住',r.beds+' 人')+line('房间特点',I.tags(s,i).join(' · '))+line('今晚市价',coin(I.fair(s,{start:s.day},i)))+sub('房间日程')+([o,...upcoming].filter(Boolean).map(c=>btn('contract:'+c.id,portrait(c,`第 ${c.start} 天起 · ${stay(c)}`)+icon('next'),'item')).join('')||hint('暂时没有预订。'))+(!s.over?sub('可以安排的客人')+(I.pending(s).filter(g=>!I.block(s,g,i)).map(g=>btn(`order:${g.id}:${i}`,portrait(g,`${when(g)} · ${stay(g)} · 预算 ${g.budget}`)+icon('next'),'item')).join('')||hint('暂时没有合适的订单。')):''));
}
