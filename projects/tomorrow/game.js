'use strict';
const $=s=>document.querySelector(s),cmd=name=>$(`[data-do="${name}"]`),pad=n=>String(n).padStart(2,'0');
const scenes=['home','atlas','game'],box=$('#modal'),slot='tomorrow.xm.v1',names='一二三四五六';
let save={scores:{},drafts:{},level:0,sound:true,letter:'',seen:{}},stored=true;
try{Object.assign(save,JSON.parse(localStorage.getItem(slot)||'{}'))}catch{stored=false}
let view,idx,L,b,s,tapes,cursor,chosen,hints,stack,playing,speed=1,notice,atlasTab='chapters',page=0,track=0;
const last=()=>tapes.length-1,end=()=>Math.max(...tapes.map(x=>x.length)),total=()=>Object.values(save.scores).reduce((a,v)=>a+v,0);
function persist(){try{localStorage.setItem(slot,JSON.stringify(save))}catch{if(stored)toast('浏览器没有允许保存，本次仍可游玩');stored=false}}
function remember(){save.level=idx;save.drafts[idx]={tapes,cursor,chosen,hints};persist()}
function toast(text){const el=$('#toast');el.textContent=text;el.classList.add('show');clearTimeout(notice);notice=setTimeout(()=>el.classList.remove('show'),2600)}
function label(action,ic,text){cmd(action).innerHTML=icon(ic)+text}
function button(action,text,cls=''){return `<button class="${cls}" data-do="${action}">${text}</button>`}
let ac,musicTimer;
const melody=[74,0,69,71,0,66,64,0,62,66,69,0,76,74,0,0,71,0,73,74,78,0,76,0,69,66,64,0,62,0,0,0,66,69,74,0,73,0,69,0,67,71,76,0,74,0,71,0,69,0,66,62,64,0,69,0,62,0,0,0,0,0,0,0];
function tone(key,dur=.27,vol=.045,delay=0){
 if(!save.sound||!ac||!key||document.hidden)return;
 const at=ac.currentTime+delay;
 for(const h of [1,2]){
  const o=ac.createOscillator(),g=ac.createGain();o.frequency.value=440*2**((key-69)/12)*h;
  g.gain.setValueAtTime(0,at);g.gain.linearRampToValueAtTime(vol/(h**3),at+.012);g.gain.exponentialRampToValueAtTime(.00001,at+dur);
  o.connect(g);g.connect(ac.destination);o.start(at);o.stop(at+dur+.03);
 }
}
function sound(){
 label('audio',save.sound?'sound':'mute','');cmd('audio').setAttribute('aria-pressed',save.sound);
 if(!save.sound){ac?.suspend();return}
 try{ac??=new AudioContext();ac.resume();musicTimer??=setInterval(()=>{
 if(!save.sound||document.hidden)return;
 if(track%8===0)tone([50,47,43,45,50,43,45,50][track/8],3.4,.035);
 tone(melody[track],2,.029);track=(track+1)%melody.length;
 },410)}catch{}
}
function song(notes){notes.forEach((n,i)=>tone(n,1.3,.065,.105*i))}
function panel(title,body,css=''){
 stop();box.className=css;box.innerHTML=button('close',icon('x'),'close')+`<h2 id="modalTitle">${title}</h2>`+body;
 box.querySelector('.close').ariaLabel='关闭';if(!box.open)box.showModal();box.scrollTop=0;
}
function close(){box.close()}
function scene(id){close();stop();view=id;document.body.dataset.view=id;scenes.forEach(key=>$('#'+key).hidden=id!==key);
 label('back','back',id==='home'?'游戏大厅':id==='atlas'?'返回首页':'章节选择');window.scrollTo(0,0)}
function home(){
 scene('home');if(location.protocol==='file:')label('back','book','游玩指南');
 const again=Object.keys(save.drafts).length||total();
 cmd('start').innerHTML=icon('clock')+(again?'继续旅程':'开始旅程')+icon('next');
 $('#save').innerHTML=icon('save')+(stored?'进度自动保存':'暂时无法存档');
 $('#total').innerHTML=icon('star')+`<strong>${total()}</strong> / 108`;
}
function enter(i,reset=false){
 idx=i;L=levels[i];b=field(L);const draft=!reset&&save.drafts[i];
 tapes=draft?[...draft.tapes]:[''];cursor=draft?.cursor||0;chosen=draft?.chosen||0;hints=draft?.hints||0;stack=[];
 if(simulate(b,tapes,cursor).win&&save.scores[i]){cursor=0;chosen=last()}
 scene('game');$('#sky').style.setProperty('--location',`url('art/place${L.chapter}.webp')`);
 $('#levelHead').innerHTML=`<span>第${names[L.chapter]}章 · ${chapters[L.chapter][0]}</span><h2><small>${pad(i+1)}</small>${L.name}</h2>`;
 const board=$('#floor');board.style.setProperty('--cols',b.w);board.style.setProperty('--rows',b.h);
 board.innerHTML=Array.from(b.tiles,(v,j)=>v==='#'?'<span></span>':`<button data-cell="${j}" class="tile" style="--shade:${(j*17%5)*2}%"></button>`).join('');
 paint();remember();if(!save.seen[L.chapter])letter(L.chapter,true);
}
function letter(ch,opening=false){
 const [name,date,part,msg]=chapters[ch];save.seen[ch]=true;persist();
 panel('第'+names[ch]+'封信 · '+name,`<div class="photo" style="background-image:url('art/place${ch}.webp')"></div><small>${date}</small><p>${part}</p><blockquote>${msg}</blockquote>${button('close',opening?'出发 '+icon('next'):'收好信件','primary')}`,'paper');
}
function atlas(tab='chapters',chapter=Math.floor(save.level/6)){
 scene('atlas');atlasTab=tab;page=chapter;const mail=tab==='letters';
 let html=`<div class="between"><h2>${mail?'时光信箱':'章节选择'}</h2><span class="gold">${icon('star')} ${total()} / 108</span></div><div class="albums">`;
 chapters.forEach(([name],i)=>{
 const score=Array.from({length:6},(_,k)=>save.scores[i*6+k]||0).reduce((x,y)=>x+y,0);
 const locked=mail?!save.seen[i]:i>0&&!save.scores[i*6-1];
 html+=`<button data-do="${mail?'letter':'chapter'}:${i}" ${locked?'disabled':''} class="album ${!mail&&page===i?'current':''}" style="background-image:linear-gradient(transparent 15%,#07142af5),url('art/place${i}.webp')"><small>${locked?icon('lock'):mail?icon('mail'):score+' / 18'}</small><b>${name}</b></button>`;
 });html+='</div>';
 if(!mail){html+=`<p>第${names[page]}章 · ${chapters[page][1]}</p><div class="levelList">`;
 for(let i=page*6;i<page*6+6;i++)html+=`<button data-do="level:${i}" ${i&&!save.scores[i-1]?'disabled':''}><small>${pad(i+1)}</small>${levels[i].name}${i&&!save.scores[i-1]?icon('lock'):stars(save.scores[i]||0)}</button>`;
 html+='</div><p class="dim">逐关解锁 · 可以随时回到已通过的关卡摘星</p>'}
 else html+=save.scores[35]?button('ending','寄给昨天的我 '+icon('mail'),'primary'):'<p>走进每一章，收下一封来自明天的信。</p>';
 $('#atlas').innerHTML=html;
}
function status(){
 const chips=[`踏板 ${b.plates.filter(i=>ready(b,s,i)).length}/${b.plates.length}`];
 if(b.parcels.length)chips.push('信片 '+(b.parcels.length-s.left.length)+'/'+b.parcels.length);
 if(b.tiles.includes('t'))chips.push('紫门 '+(s.timer?s.timer+' 拍':'关'));
 if(b.tiles.includes('='))chips.push('升降台 '+(s.t%4<2?'停靠':'离开'));
 if(b.tiles.includes('f'))chips.push(`花钟 ${s.flow>0?'↻':'↺'} ${s.phase+1}/6`);
 if(s.people[chosen].mirror)chips.push('左右反向');
 if(s.people.some(p=>p.stuck))chips.push('有脚步受阻');
 return chips.map(x=>`<span>${x}</span>`).join('');
}
function instruction(){
 if(chosen!==last())return `正在编辑分身 ${chosen+1}。方向键在光标后插入，点「本体」返回。`;
 if(idx===0){if(!last())return ready(b,s,b.plates[0])?'踏板亮了！点「回溯」留下分身，回到起点。':'按 ↑ 两次，站上青色 A 踏板。每走一步，时间才会前进。';
 return '让分身替你踩住踏板。按 → 走向金钟，分身会同步重走旧路。'}
 if(s.people[last()].i===b.exit&&!s.win)return '金钟还没响。收齐信片，同时压住每一块踏板。';
 if(s.people[chosen].mirror)return '镜中左右相反。再次踏入镜面可以解除。';
 const objective=`${b.parcels.length?'收齐信片，':''}同时压住 ${b.plates.length} 块踏板，让本体到达金钟。`;
 return ({1:'门在踏板亮起后才能进入。等一拍，也是一种行动。',2:'收齐信片，同时压住所有踏板，让本体到达金钟。',3:'这次试着连续回溯两次，留下两个分身。',4:'点时间线中任意一拍，就能在它后面插入等待或移动。',6:tileRules.t[1],7:tileRules['='][1],12:'把木箱推到踏板上，可以少用一个分身。箱子不能拉。',14:tileRules['!'][1],17:'录下的动作即使撞墙也会保留。改变另一条时间线，让它重新生效。',18:tileRules.f[1],19:tileRules.r[1],24:tileRules.M[1]})[idx]||objective;
}
function paint(){
 const previous=s;
 s=simulate(b,tapes,cursor);
 const board=$('#floor');
 const move=previous?.t+1===cursor&&!matchMedia('(prefers-reduced-motion: reduce)').matches;
 for(const el of board.querySelectorAll('.tile')){
  const i=Number(el.dataset.cell),c=b.tiles[i],k=kind(c),crate=s.box.includes(i),lit=k==='a'?ready(b,s,i):k==='!'?s.on:allowed(b,s,i);
  const token=crate?'o':c==='o'||(c==='*'&&!s.left.includes(i))?'.':c;
  const group=s.people.map((p,j)=>p.i===i?j:-1).filter(j=>j>=0);
  const desc=tileRules[kind(token)]?.[0]||'石板';el.ariaLabel=`${Math.floor(i/b.w)+1}行${i%b.w+1}列 ${desc}`;
  el.className='tile '+(k==='a'&&lit?'pressed ':'')+(c==='E'?'goal ':'')+(!lit&&'AHG=f'.includes(k)?'shut':'');
  const stamp=[token,lit,group.map(j=>j+':'+s.people[j].mirror),last()].join('/');
  if(el.dataset.stamp===stamp)continue;
  el.dataset.stamp=stamp;
  el.innerHTML=glyph(token,lit)+(k==='a'&&(group.length||crate)?`<small>${c.toUpperCase()}</small>`:'')+group.map((j,m)=>`<span class="pawn ${j===last()?'':'ghost g'+j}" style="--offset:${(m-(group.length-1)/2)*20}%;z-index:${5+j}"><img src="art/xiaoman.webp" alt="${j===last()?'小满':'分身'+(j+1)}">${j!==last()||s.people[j].mirror?`<em>${j!==last()?j+1:''}${s.people[j].mirror?'↔':''}</em>`:''}</span>`).join('');
  if(move)el.querySelectorAll('.pawn').forEach((pawn,m)=>{
   const from=previous.people[group[m]]?.i;if(from==null||from===i)return;
   const dx=from%b.w-i%b.w,dy=Math.floor(from/b.w)-Math.floor(i/b.w);
   if(Math.abs(dx)+Math.abs(dy)===1)pawn.animate([{transform:`translate(${dx*100}%,${dy*92}%)`},{transform:`translate(${dx*45}%,${dy*42-8}%)`},{transform:'none'}],{duration:165,easing:'ease-out'});
  });
 }
 $('#status').innerHTML=status();$('#guide').textContent=instruction();$('#count').textContent=`第 ${cursor} 拍 · 分身 ${last()}/${L.cap}`;
 cmd('rewind').disabled=chosen!==last()||!tapes[last()].length||last()>=L.cap;
 cmd('undo').disabled=!stack.length&&!cursor;cmd('hint').title='查看本关的三层提示';
 timeline();
}
function timeline(){
 const bar=$('#seek');bar.max=Math.max(1,end());bar.value=cursor;bar.disabled=!end();
 label('play',playing?'pause':'play',playing?'暂停':'回放');cmd('play').disabled=!end();
 $('#tapes').innerHTML=tapes.map((line,j)=>`<div class="line ${chosen===j?'sel':''}"><button data-do="row:${j}">${j===last()?'本体':'分身 '+(j+1)}</button><div class="strip">${Array.from({length:Math.max(cursor,line.length)+1},(_,i)=>`<button aria-label="第${i}拍" data-do="beat:${j}:${i}" class="${cursor===i?'now':''}">${!i?'0':marks[line[i-1]]||'·'}</button>`).join('')}</div></div>`).join('');
 document.querySelectorAll('.strip').forEach(el=>{el.scrollLeft=Math.max(0,el.querySelector('.now').offsetLeft-el.clientWidth*.6)});
 $('#edit').innerHTML=button('cut','删一拍')+button('redo','重录此行')+(chosen!==last()?button('remove','移除分身'):button('finish','到末尾'));
}
function stop(){if(playing){clearInterval(playing);playing=null;if(view==='game')timeline()}}
function snap(){stop();stack.push({tapes:[...tapes],cursor,chosen});if(stack.length>120)stack.shift()}
function refresh(check=false){paint();remember();if(check&&chosen===last()&&s.win)victory()}
let warpTimer;
function warp(){
 const el=$('#scene');el.classList.remove('warp');void el.offsetWidth;el.classList.add('warp');song([81,78,74,69,62]);
 clearTimeout(warpTimer);warpTimer=setTimeout(()=>el.classList.remove('warp'),1050);
}
function act(op){
 if(view!=='game'||box.open)return;stop();let line=tapes[chosen];
 if(Math.max(cursor,line.length)>=96){toast('每条路线最多 96 拍，请删去多余的动作');return}
 snap();tapes[chosen]=line.slice(0,cursor).padEnd(cursor,'W')+op+line.slice(cursor);cursor++;
 refresh(true);if(s.people[chosen].stuck){tone(44);toast('这一步被挡住了，动作仍会被记录')}else tone(op==='W'?60:71,.15,.031);
}
function rewind(){if(cmd('rewind').disabled)return;snap();tapes.push('');chosen=last();cursor=0;warp();refresh()}
function undo(){stop();if(stack.length){({tapes,cursor,chosen}=stack.pop());refresh()}else if(cursor){cut()}}
function cut(){if(!cursor||cursor>tapes[chosen].length)return toast('请在有动作的格子上删除');snap();const line=tapes[chosen];tapes[chosen]=line.slice(0,cursor-1)+line.slice(cursor);cursor--;refresh()}
function play(){
 if(playing){stop();return}if(!end())return;
 if(cursor>=end())cursor=0;chosen=last();paint();playing=setInterval(()=>{
 cursor++;paint();tone(76,.14,.016);if(s.win){stop();victory()}else if(cursor>=end()){stop();remember()}
 },470/speed);timeline();
}
function victory(){
 const result=score(L,tapes,cursor);save.scores[idx]=Math.max(save.scores[idx]||0,result.stars);
 save.level=Math.min(idx+1,35);delete save.drafts[idx];persist();song([62,69,74,78,81]);
 panel(idx===35?'分针动了':idx%6===5?'这一章的时间，流动了':'金钟响了',`${stars(result.stars)}<p>${L.name} · ${last()} 个分身 · ${cursor} 拍 · ${result.actions} 次移动</p><p class="dim">${result.stars===3?'三颗星都收到了。':`三星目标：最多 ${L.best} 个分身，${L.time} 拍内，移动不超过 ${L.moves} 次。`}</p><div class="pair">${button('retry','再试一次')}${button(idx===35?'ending':'next',idx===35?'写给昨天':idx%6===5?'下一章':'下一关','primary')}</div>`,'win');
}
function ending(){
 panel('写给昨天的我','<p>钟楼跳到了 17:04。小满低头看着桌上的笔，终于认出了每一封信的笔迹。原来，明天的我，只比现在的我早走了一分钟。</p><label>给还在门边犹豫的自己，留一句话吧。<textarea maxlength="120" placeholder="小满，要是一个人过不去……"></textarea></label>'+button('post','把信寄回昨天 '+icon('mail'),'primary'),'paper');
 $('textarea').value=save.letter;
}
function post(){save.letter=$('textarea').value.trim()||'小满，要是一个人过不去，就让刚才的你留下来。';persist();song([69,74,76,78,81,85,86]);panel('八月三十一日，17:03','<div class="envelope">'+icon('mail')+'</div><p>门缝里滑进来一封信。十三岁的小满拆开信封，读到这样一行字：</p><blockquote id="mine"></blockquote><p>原来，那个一直在帮助我、相信我、陪我走到最后的人，就是我自己。</p>'+button('home','明天见','primary'),'paper');$('#mine').textContent=save.letter}
function help(){panel('怀表使用指南',`<p>让本体走到金钟，收齐信片，并让所有青色踏板同时被人或箱子压住。</p><p><b>走一步，时间前进一拍。</b> 用方向键、WASD、屏幕方向盘或点相邻格。空格等待，停手就暂停。</p><p><b>回溯 R</b> 把本体的整条路线录为分身，所有人回到起点。分身重复按键，结束后留在原地，可以重叠。撞墙也算一拍。撤销用 Z。</p><p><b>修改过去</b> 点分身行或动作格，拖动时间轴查看。方向和等待插在光标之后，删一拍移除光标所在动作。空缺自动补等待。改好点「本体」或回放。</p><p>点关卡里的「机关图鉴」查看规则。想留给自己一点挑战，可以先不看提示。</p>${button('close','记住了','primary')}`)}
function rules(){const keys=[...new Set(Array.from(b.tiles,kind))].filter(k=>tileRules[k]);panel('机关图鉴',keys.map(k=>`<div class="rule">${glyph(k,false)}<p><b>${tileRules[k][0]}</b><br>${tileRules[k][1]}</p></div>`).join('')+button('close','返回关卡','primary'))}
function handle(action){
 const [op,a,z]=action.split(':'),n=Number(a);
 if(op!=='play'&&op!=='audio')stop();
 switch(op){
 case 'audio':save.sound=!save.sound;persist();sound();if(save.sound)tone(74);return;
 case 'back':if(view==='home'){if(location.protocol==='file:')help();else location.href='../'}else if(view==='game')atlas();else home();break;
 case 'home':home();break;
 case 'help':help();break;
 case 'close':close();break;
 case 'start':enter(save.level);break;
 case 'chapters':case 'letters':atlas(op);break;
 case 'level':enter(n);break;
 case 'chapter':atlas(atlasTab,n);break;
 case 'letter':letter(n);break;
 case 'rules':rules();break;
 case 'targets':panel('摘星目标',`<p>一星 · 让金钟响起。</p><p>二星 · 通关时最多使用 ${L.best} 个分身。</p><p>三星 · 满足前两项，并在 ${L.time} 拍内通关，全员合计最多移动 ${L.moves} 次。等待只计拍数。</p><p>现在：${last()} 个分身 · ${cursor} 拍 · ${score(L,tapes,cursor).actions} 次移动</p>`+button('close','继续','primary'));break;
 case 'hint':case 'more':hints=op==='more'?Math.min(3,hints+1):Math.max(1,hints);remember();panel('来自明天的提示',L.hints.slice(0,hints).map((v,i)=>`<p>${i+1} · ${v}</p>`).join('')+button(hints<3?'more':'close',hints<3?'再看一条':'回去试试','primary'));break;
 case 'rewind':rewind();break;
 case 'reset':panel('重新开始这一关？','<p>这会清空本关的时间线，已获得的星星不受影响。</p><div class="pair">'+button('close','取消')+button('retry','重新开始','primary')+'</div>');break;
 case 'retry':enter(idx,true);break;
 case 'next':enter(idx+1);break;
 case 'undo':undo();break;
 case 'cut':cut();break;
 case 'redo':snap();tapes[chosen]='';cursor=0;refresh();break;
 case 'remove':snap();tapes.splice(chosen,1);chosen=last();cursor=Math.min(cursor,end());refresh();break;
 case 'row':chosen=n;cursor=Math.min(cursor,tapes[n].length);refresh();break;
 case 'beat':chosen=n;cursor=Number(z);refresh();break;
 case 'finish':cursor=tapes[last()].length;refresh(true);break;
 case 'speed':speed=speed===1?.5:speed===.5?2:1;cmd('speed').textContent=speed+'×';break;
 case 'play':play();break;
 case 'ending':ending();break;
 case 'post':post();break;
 }
}
$('#seek').oninput=e=>{stop();cursor=Number(e.target.value);refresh()};
document.addEventListener('click',e=>{
 if(!ac&&save.sound)sound();const el=e.target.closest('button');if(!el||el.disabled)return;
 const d=el.dataset;
 if(d.op)act(d.op);
 else if(d.do){if(d.do!=='audio')tone(74,.19,.023);handle(d.do)}
 else if(d.cell){const i=Number(d.cell),p=s.people[chosen],x=i%b.w-p.i%b.w,y=Math.floor(i/b.w)-Math.floor(p.i/b.w);
 if(Math.abs(x)+Math.abs(y)===1)act(y?y<0?'U':'D':(p.mirror?-x:x)<0?'L':'R');
 else {const rule=tileRules[s.box.includes(i)?'o':kind(b.tiles[i])];toast(rule?rule.join(' · '):'点相邻的一格移动')}
 }
});
document.addEventListener('keydown',e=>{
 if(box.open||e.ctrlKey||e.metaKey||e.altKey)return;
 const key=e.key.toLowerCase();if(key==='escape'&&view!=='home'){handle('back');return}
 if(view!=='game')return;
 const op={arrowup:'U',arrowdown:'D',arrowleft:'L',arrowright:'R',w:'U',a:'L',s:'D',d:'R',' ':'W'}[key];
 if(op||['r','z','backspace'].includes(key)){e.preventDefault();if(e.repeat)return;if(op)act(op);else handle(key==='r'?'rewind':key==='z'?'undo':'cut')}
});
box.addEventListener('click',e=>{if(e.target===box&&e.clientX<box.getBoundingClientRect().left)close()});
document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()});
label('chapters','map','章节选择');label('letters','mail','时光信箱');label('help','help','');label('audio',save.sound?'sound':'mute','');
label('hint','hint','提示');label('rewind','clock','回溯');label('undo','undo','撤销');label('reset','reset','重来');label('targets','star','摘星目标');label('rules','book','机关图鉴');
document.querySelectorAll('[data-op]').forEach(el=>{let d=el.dataset.op;if(d!=='W')el.innerHTML=icon(({L:'back',R:'next'})[d]||d)});
$('#motes').innerHTML=Array.from({length:38},(_,i)=>`<i style="left:${i*37%100}%;top:${(i*53)%99}%;animation-delay:-${i*.46}s;animation-duration:${6+i%7}s"></i>`).join('');home();
