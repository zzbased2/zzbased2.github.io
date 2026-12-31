'use strict';
(()=>{
const V=Voyage,I=Icon,$=id=>document.getElementById(id),dlg=$('modal'),key='wind-isles:1';
const img=name=>`art/${name}.webp`,num=n=>'一二三四五'[n],label=i=>V.sites[s.map[i]][0],sea=()=>V.seas[s.level];
let s, dest, pick=[], busy=false, timer, sound=false, audio, melody, beat=0, saved=true;
try{const raw=JSON.parse(localStorage.getItem(key));if(raw&&raw.base&&raw.hand.length===5&&V.seas[raw.level]&&raw.sky[raw.day-1])s=raw}catch{}
s||=V.start();
function save(){try{localStorage.setItem(key,JSON.stringify(s));saved=true}catch{saved=false}}
function tone(hz,d=.2,v=.05,delay=0){if(!audio||!sound)return;const t=audio.currentTime+delay,o=audio.createOscillator(),g=audio.createGain();o.frequency.value=hz;o.type='sine';o.connect(g);g.connect(audio.destination);g.gain.setValueAtTime(.001,t);g.gain.exponentialRampToValueAtTime(v,t+.025);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.start(t);o.stop(t+d+.01)}
function music(){
  if(sound){sound=false;clearInterval(melody);audio?.suspend()}else{
    try{audio||=new (window.AudioContext||window.webkitAudioContext)();audio.resume();sound=true}catch{notice('此浏览器未启用音频');return}
    const notes=[62,69,73,76,74,69,66,0,59,66,69,73,71,66,64,0,55,62,66,69,71,74,69,66,57,64,69,71,73,69,64,0];
    const tick=()=>{if(document.hidden)return;const n=notes[beat%32];if(n)tone(440*2**((n-69)/12),1.8,.024);if(beat%8===0)tone(220*2**((n-69)/12),3.8,.035);beat++};tick();melody=setInterval(tick,470)
  }bar();
}
function notice(str){clearTimeout(timer);$('message').innerHTML=str;$('message').classList.add('show');timer=setTimeout(()=>$('message').classList.remove('show'),2600)}
const cmd=(act,title,icon)=>`<button class="circle" data-act="${act}" title="${title}" aria-label="${title}">${I(icon)}</button>`;
const stat=(icon,title,val,cap)=>`<span class="stat">${I(icon)}<span>${title}</span><b>${val}</b><small>/${cap}</small></span>`;
function bar(){
  $('bar').innerHTML=`<div class="brand">${I('rose')}<h1>风之群岛</h1></div>
  <button class="stats" data-act="log" aria-label="查看航海日志"><span class="stat day">${I('sun')}<b>第 ${s.day} 天</b><small>/${sea()[3]}天</small></span>${stat('food','补给',s.food,15)}${stat('heart','船体',s.hp,12)}${stat('gem','风晶',V.count(s),V.need(s))}</button>
  <nav>${cmd('sound',sound?'静音':'开启音乐',sound?'on':'off')}${cmd('log','航海日志','book')}${cmd('help','玩法说明','help')}${cmd('menu','航行菜单','menu')}</nav>`;
}
function objectives(){
  const sky=s.sky[s.day-1],tom=s.sky[s.day],ok=V.count(s)>=V.need(s);
  const rule=['','不足两类牌，多耗 2 补给','无工具，海浪伤害 +2','出牌 ≥3 张，多耗 3 补给','不足两类牌多耗 2 粮<br>无工具，海浪伤害 +2'][s.level];
  $('quest').innerHTML=`<button data-act="log"><div class="kicker">第${num(s.level)}海域${s.hard?' · 远征':''}</div><strong>${sea()[0]}</strong><div class="goal">${I('flag')}${ok?'风晶已齐，驶向星灯塔':`收集 ${V.need(s)} 枚风晶，点亮灯塔`}</div>${rule?`<small class="rule">${rule}</small>`:''}</button>`;
  $('wind').innerHTML=`<button data-act="weather" aria-label="风向预报"><div class="compass">${I('rose')}<em style="--angle:${sky.dir*90}deg"></em></div><div class="windtext"><b>${sky.storm?'风暴':'风向'} · ${V.directions[sky.dir]}</b><small>${s.day===sea()[3]?'最后一天':`明日${tom.storm?'风暴':'风向'} ${V.directions[tom.dir]}`}</small></div></button>`;
}
function positions(){return matchMedia('(max-width: 700px)').matches?[[13,51],[29,21],[29,79],[50,50],[71,21],[71,79],[87,51]]:V.xy}
function ship(i= s.pos){const [x,y]=positions()[i],mobile=innerWidth<=700;$('ship').style.left=x+(i===6?-1:1)*(mobile?8:5)+'%';$('ship').style.top=y+(mobile?1:2)+'%'}
function lines(){
  const pts=positions(),w=$('chart').clientWidth,h=$('chart').clientHeight;
  const parts=V.edges(s).map(([a,b])=>{
    const at=a===s.pos||b===s.pos, chosen=at&&[a,b].includes(dest);
    const [x,y]=pts[a].map((p,i)=>p*(i?h:w)/100),[u,v]=pts[b].map((p,i)=>p*(i?h:w)/100);
    const bend=(a+b)%2?1:-1, cx=(x+u)/2+(v-y)*.13*bend,cy=(y+v)/2-(u-x)*.13*bend;
    const d=b===s.pos?`M${u},${v} Q${cx},${cy} ${x},${y}`:`M${x},${y} Q${cx},${cy} ${u},${v}`;
    return `<g class="${chosen?'course':at?'near':'far'}"><path class="under" d="${d}"/><path d="${d}"/></g>`
  });$('routes').innerHTML=parts.join('');
}
function islands(){
  const near=V.adj(s);lines();ship();
  $('land').innerHTML=positions().map(([x,y],i)=>{
    const at=s.pos===i,seen=s.seen.includes(i),go=near.includes(i),active=i===dest,lock=V.locked(s,i);
    return `<button style="left:${x}%;top:${y}%" data-act="island" data-n="${i}" class="land ${active?'target':''} ${at?'here':''} ${go?'reachable':''} ${i===6?'tower':''}" aria-pressed="${active}" aria-label="${label(i)}${at?'，所在岛屿':go?'，相邻岛屿':''}"><span class="pool"></span><img draggable="false" alt="" src="${img('i'+s.map[i])}"><span class="name">${I(at?'anchor':lock?'lock':seen?'check':i===6?'flag':'gem')}${label(i)}</span></button>`
  }).join('');
}
function card(id,i,staticCard=false){
  const [name,cost,pic,one,two,type]=V.cards[id],use=!staticCard&&pick.includes(i),off=!staticCard&&!use&&cost>V.energy(s)-V.cost(s,pick),tag=staticCard?'div':'button';
  return `<${tag} class="card ${type} ${use?'used':''} ${off?'dim':''}" ${staticCard?'':`data-act="card" data-n="${i}" aria-pressed="${use}"`} style="--i:${i-2};--abs:${Math.abs(i-2)}"><div class="painting" style="background-image:url('${img('c'+pic)}')"><span>${V.suits[type]}</span></div><b class="point">${cost}</b><strong>${name}</strong><span>${one}</span><small>${two}</small>${use?`<i>${I('check')}</i>`:''}</${tag}>`;
}
const diff=n=>n>0?'+'+n:n===0?'±0':String(n);
function desk(){
  const energy=V.energy(s),left=energy-V.cost(s,pick),q=V.forecast(s,dest,pick);
  $('captain').innerHTML=`<div class="portrait"><img src="${img('captain')}" alt="领航员阿澜"></div><div class="ap"><strong>${I('bolt')}行动力 <b>${left}/${energy}</b></strong><div class="pips">${Array.from({length:energy},(_,i)=>`<i class="${i<left?'lit':''}"></i>`).join('')}</div></div><button class="decklink" data-act="deck">${I('deck')}牌组 · ${s.deck.length}</button>`;
  $('hand').innerHTML=s.hand.map((id,i)=>card(id,i)).join('');
  const risk=!q.hp?'会沉没':s.day===sea()[3]&&dest!==6?'将超时':q.revive?'触发火种':q.short?'缺粮损伤':['顺风','侧风','逆风'][q.wind+1];
  $('helm').innerHTML=`<button class="preview" data-act="preview"><span class="to">${label(dest)}<small class="${q.wind===-1&&q.hp&&!q.short?'good':''}">${risk}</small></span><span class="changes">${I('food')}${diff(q.food-s.food)} <em></em> ${I('heart')}${diff(q.hp-s.hp)}</span></button><button class="gold launch" data-act="sail">${I('ship')}扬帆起航</button>`;
}
function render(){
  save();pick=[];const links=V.adj(s).filter(i=>!V.locked(s,i));dest=links.includes(6)?6:links.find(i=>!s.seen.includes(i))??links[0];
  $('game').dataset.sea=s.level;$('water').classList.toggle('storm',s.sky[s.day-1].storm);
  bar();objectives();islands();desk();
  if(s.phase!=='map')result();
}
function pop(title,body,forced=false){
  dlg.dataset.forced=forced?'1':'';
  dlg.innerHTML=`<div class="scroll">${forced?'':cmd('close','关闭','close')}<h2 id="heading">${title}</h2>${body}</div>`;
  if(!dlg.open)dlg.showModal();dlg.scrollTop=0;
}
function action(act,text,n='',cls='basic'){return `<button class="${cls}" data-act="${act}" data-n="${n}">${text}</button>`}
function supply(a){return [a[2]?`补给 +${a[2]}`:'',a[3]?`船体 +${a[3]}`:''].filter(Boolean).join(' · ')}
function result(){
  const a=V.sites[s.map[s.pos]],retry=action('retry','重试本海域'),again=action('new','全新航程');
  if(s.phase==='island'){
    pop(`${a[0]} · 风晶 +1`,`<div class="story"><img src="${img('i'+s.map[s.pos])}" alt=""><p>${a[1]}</p></div><h3>带走一份礼物</h3><p>拿物资立即恢复，或选一张牌加入牌组，下回合必抽到。</p><div class="gifts">${action('loot',`${I(a[2]?'food':'heart')}<b>岛民的物资</b>${supply(a)}`,0,'gift')}${s.offer.map((id,i)=>action('loot',card(id,2,true),i+1,'giftCard')).join('')}</div>`,true);
  }else if(s.phase==='win'){
    const end=s.level===4;
    pop(end?'长风万里，欢迎回家':`${sea()[0]} · 灯塔已亮`,`<div class="stars">${[true,V.count(s)===5,s.food>=1&&s.hp>=3].map((t,i)=>`<div class="${t?'earned':''}">${I('star')}${['点亮灯塔','五岛全访','船体 ≥3，补给 ≥1'][i]}</div>`).join('')}</div><p class="storyline">${sea()[5]}</p>`+(end?`<h3>${s.hard?'远征':'标准'} · ${s.days} 天 · ${s.stars.reduce((a,b)=>a+b,0)} / 15 星</h3><p>${s.stars.map((n,i)=>V.seas[i][0]+' '+n+'星').join('　')}</p><div class="actions">${retry}${again}</div>`:`<h3>选一件永久保留到本次航程结束的宝物</h3>${V.rewards(s).map(i=>action('next',`<b>${V.relics[i][0]}</b> ${V.relics[i][1]}`,i,'row')).join('')}<p>选择后前往${V.seas[s.level+1][0]}，船体和补给重置，保留卡组。</p>${retry}`),true);
  }else pop(s.phase==='late'?'夜雾封住了航道':'救援船把你送回了港口',`<p>${s.phase==='late'?'最后一天必须抵达灯塔。试试先规划好能通往灯塔的最后两站。':'船体耗尽。留意暗礁和风暴，补给每缺 1 份还会额外损耗 2 点船体。'}</p><p>本海域可以无限重试，之前的灯塔和奖励不会丢失。</p><div class="actions">${retry}${action('reshuffle','换一张海图')}${again}</div>`,true);
}
function info(kind){
  const q=V.forecast(s,dest,pick),a=V.sites[s.map[dest]];
  if(kind==='help')pop('船长手册',`<p>我是阿澜，和我一起重燃五座灯塔吧！第一天可以试试点一下「扬帆」和「浪盾」，再看右下角的消耗。</p><h3>① 看海图，选目的地</h3><p>从小船出发，每天沿一条虚线航行。点相邻岛屿切换金色航线。首次登岛获得 1 枚风晶和一份礼物。集齐目标后，从相邻岛驶入星灯塔才算过关。别忘了给最后一程留一天。</p><h3>② 组合手牌</h3><p>左上数字是行动力消耗。点选出牌，再点取消。卡牌同时生效，搭配需要另一张指定类型的牌。每回合基础行动力 3 点，额外行动奖励不叠加。出航后整手弃掉重抽 5 张；牌堆空时洗回弃牌。</p><h3>③ 确认再起航</h3><p>点目的地消耗可看明细。先恢复再航行，补给上限 15，船体上限 12。补给每缺 1 点额外扣 2 船体，免伤也不能抵消。船体归零或超时可重试本海域。</p><p>每片海域最多 3 星：点灯、走遍五岛、抵达时船体至少 3 且补给至少 1。每回合自动存档。</p>${action('close','回到海图','','gold')}`);
  if(kind==='weather')pop('观风台',`<p>箭头表示风吹去的方向。顺风少耗 1 补给，逆风多耗 1。风暴额外造成 3 点伤害。</p>${s.sky.slice(s.day-1,sea()[3]).map((k,i)=>`<div class="entry">第 ${i+s.day} 天 <b>${V.directions[k.dir]} ${k.storm?' · 风暴':' · 晴朗'}</b></div>`).join('')}`);
  if(kind==='preview')pop('航行预览',`<h3>${label(s.pos)} → ${label(dest)} · ${['顺风','侧风','逆风'][q.wind+1]}</h3><p>基础消耗 ${q.baseFood} 补给，风向修正 ${diff(q.wind)}。海浪伤害 ${q.waves}（含暗礁 ${q.reef}、风暴 ${s.sky[s.day-1].storm?3:0}、灯塔潮 ${dest===6?s.level:0}）。</p><p>卡牌与宝物生效后，本次消耗 ${q.fare} 补给，船体受损 ${q.loss}，其中缺粮损伤 ${q.short*2}。</p><h3>抵达时：补给 ${q.food} · 船体 ${q.hp}</h3><p>组合：${q.combos.join('、')||'无'}${q.revive?' · 将使用不灭火种':''}</p><p>${q.fresh?`首次到访可获风晶和礼物，可选物资：${supply(a)}`:dest===6?'点亮灯塔，结束本海域。':'已到访，不再发放礼物。'}</p>`);
  if(kind==='log')pop('航海日志',`<h3>第${num(s.level)}海域 · ${sea()[0]} · ${s.hard?'远征':'标准'}</h3><p>${V.seas.map((a,i)=>i<s.level?`${a[0]} ${s.stars[i]}星`:a[0]).join('　')}</p><h3>随船宝物</h3>${s.relic.map(i=>`<p>${V.relics[i].join(' · ')}${i===5&&s.spent?'（本海域已用）':''}</p>`).join('')||'<p>点亮灯塔后可选取宝物。</p>'}<h3>本海域航程</h3>${s.log.map((l,i)=>`<p>第 ${i+1} 天 · ${label(l.to)} · 补给 ${l.food} / 船体 ${l.hp}<br>${l.ids.map(id=>V.cards[id][0]).join('、')||'未出牌'}</p>`).join('')||`<p>${V.sites[0][1]}</p>`}`);
  if(kind==='deck')pop(`我的牌组 · ${s.deck.length} 张`,`<p>手中 5 张 · 牌堆 ${s.pile.length} 张 · 弃牌 ${s.discard.length} 张</p><div class="catalog">${[...new Set(s.deck)].map(id=>`<section>${card(id,2,true)}× ${s.deck.filter(k=>k===id).length}</section>`).join('')}</div>`);
  if(kind==='menu')pop('航行菜单',`<p>${saved?'已在本浏览器自动存档':'存档不可用，关闭页面后进度会丢失'} · ${s.hard?'远征':'标准'}航程</p>${action('close','继续航行','','gold')}${action('help','船长手册')}${action('reset','重试本海域')}${action('new','开始新航程')}`);
  if(kind==='new')pop('开始新航程',`<p>重新从晴岚海出发，将覆盖当前航程。</p>${action('start','标准 · 熟悉航线，挑战全星',0,'row')}${action('start','远征 · 初始物资更少，每次航行多耗 1 补给、受伤 +1',1,'row')}${action('back','取消')}`,s.phase!=='map');
  if(kind==='reset')pop('重试这片海域？',`<p>回到本海域第一天，保留之前的航程。也可以换一张海图，重新抽取天气和手牌。</p><div class="actions">${action('retry','原图重试')}${action('reshuffle','换一张海图')}${action('close','取消')}</div>`);
}
function depart(){
  const q=V.forecast(s,dest,pick);busy=true;dlg.close();$('message').classList.remove('show');
  const old=s.pos;V.sail(s,dest,pick);save();
  $('ship').classList.toggle('flip',positions()[old][0]>positions()[dest][0]);ship();tone(440);tone(659,.45,.04,.15);
  setTimeout(()=>{busy=false;render();if(s.phase==='win')[392,494,587,784].forEach((f,i)=>tone(f,.8,.04,i*.14));else if(q.revive)notice('不灭火种已唤醒')},matchMedia('(prefers-reduced-motion:reduce)').matches?10:620);
}
document.addEventListener('click',ev=>{
  const b=ev.target.closest('[data-act]');if(busy||!b)return;
  const act=b.dataset.act,n=Number(b.dataset.n);tone(520,.1,.022);
  switch(act){
    case 'sound':music();break;
    case 'close':dlg.close();break;
    case 'back':if(s.phase==='map')dlg.close();else result();break;
    case 'start':s=V.start(!!n);dlg.close();render();break;
    case 'retry':case 'reshuffle':s=V.enter({...s.base,seed:act==='retry'?s.base.seed:Date.now()>>>0});dlg.close();render();break;
    case 'loot':V.loot(s,n);dlg.close();render();if(V.count(s)>=V.need(s))notice('风晶已齐，沿航线前往星灯塔');break;
    case 'next':s=V.next(s,n);dlg.close();render();break;
    case 'island':
      if(n===s.pos){info('log');break}
      if(V.locked(s,n)){notice(`还差 ${V.need(s)-V.count(s)} 枚风晶，去未探索的岛屿看看`);break}
      if(!V.adj(s).includes(n)){const a=V.sites[s.map[n]];notice(`${a[0]} · ${n===6?'终点':s.seen.includes(n)?'已探索':supply(a)}<br>请沿虚线先去相邻岛屿`);break}
      if(dest===n){info('preview');break}
      dest=n;islands();desk();notice(`${label(n)} · ${n===6?'点亮灯塔':s.seen.includes(n)?'已探索':supply(V.sites[s.map[n]])}`);break;
    case 'card':{
      const t=pick.indexOf(n);if(t!==-1)pick.splice(t,1);else if(V.cost(s,pick)+V.cards[s.hand[n]][1]>V.energy(s)){notice('行动力不足，再点已选的牌可以撤回');break}else pick.push(n);
      desk();const q=V.forecast(s,dest,pick);if(q.combos.length)notice('联动 · '+[...new Set(q.combos)].join(' + '));else $('message').classList.remove('show');break}
    case 'sail':{
      const q=V.forecast(s,dest,pick);
      if(!q.hp||s.day===sea()[3]&&dest!==6)pop('这段航行会失败',`<p>${!q.hp?'预计船体将归零。换个目的地，或尝试修缮、抵挡海浪、补足粮食。':'这是最后一天，必须在今天抵达灯塔。'}</p><div class="actions">${action('close','重新安排')}${action('confirm','仍然起航')}</div>`);
      else depart();break}
    case 'confirm':depart();break;
    default:info(act);
  }
});
dlg.addEventListener('cancel',e=>{if(dlg.dataset.forced)e.preventDefault()});dlg.addEventListener('click',e=>{if(e.target===dlg&&!dlg.dataset.forced)dlg.close()});
window.addEventListener('resize',()=>{if(!busy)islands()});
$('sparkles').innerHTML=Array.from({length:34},(_,i)=>`<i style="left:${(i*37)%97+1}%;top:${(i*73)%84+14}%;animation-delay:-${i*.63}s"></i>`).join('');render();
})();
