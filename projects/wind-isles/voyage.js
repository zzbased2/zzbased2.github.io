'use strict';
const Voyage=(()=>{
  const cards=[
    ['扬帆',1,0,'少耗 2 补给','顺风再省 1','sail'],
    ['唤风',1,1,'本次变顺风','抵消 1 伤害','wind'],
    ['补给',1,2,'补给 +3','配风系再 +1','kit'],
    ['修缮',1,3,'船体 +3','配物资再 +1','tool'],
    ['罗盘',0,4,'少耗 1 补给','下回合行动 +1','tool'],
    ['浪盾',1,5,'抵消 3 伤害','配风系再挡 2','wind'],
    ['信天翁',1,6,'少耗 2 补给','首次登岛再省 1','sail'],
    ['星之预言',2,7,'本次免伤','下回合行动 +1','wind'],
    ['守夜灯',1,8,'修复 2 船体','抵消 2 伤害','tool'],
    ['丰收祭',2,2,'补给 +5','配工具再 +3','kit'],
    ['双桅快船',2,0,'少耗 4 补给','顺风免伤','sail'],
    ['风的馈赠',1,1,'本次变顺风','配帆系补给 +3','wind'],
    ['潮汐仪',1,4,'抵消 2 伤害','配帆系再省 3','tool'],
    ['浮空果',0,2,'补给 +2','配风系修船 1','kit'],
    ['匠人之锤',2,3,'船体 +5','配物资免伤','tool'],
    ['引航鸥',0,6,'少耗 1 补给','配帆系挡 2 伤','sail'],
    ['流星帆',1,7,'少耗 2 补给','配工具再挡 3','sail'],
    ['避风港',2,8,'补给 +4','船体 +4','kit']
  ];
  const suits={sail:'帆系',wind:'风系',tool:'工具',kit:'物资'};
  const relics=[['丰饶鱼篓','每天出航少耗 1 补给'],['铜制龙骨','每次抵消 1 点伤害'],['发条怀表','双数日行动力 +1'],['星光瓶','每次首次登岛，修复 2 船体'],['白羽旗','顺风时少耗 2 补给并抵消 1 伤害'],['不灭火种','每片海域可免于沉没一次，恢复 4 船体']];
  const sites=[
    ['启航港','港湾里的信天翁衔来一张海图。五盏灯塔熄灭了，沿着航线收集风晶吧。',0,0,0],
    ['风车岛','磨坊的叶片又转起来了。面包师追到码头，手里还捧着热气腾腾的面包。',4,0,9],
    ['紫晶礁','洞穴深处传来和船钟一样的声音。矿工说，那是老领航员留下的回声。',1,2,7],
    ['翠瀑岛','从瀑布后穿过，船底的裂缝竟冒出新芽。这里的树会替水手补船。',0,4,8],
    ['日晷遗迹','斜阳穿过石柱，照亮一行小字：方向不对的时候，就去改变风。',2,2,12],
    ['星灯塔','集齐风晶，驶入灯塔，唤醒这片海的风。',0,0,0],
    ['樱羽岛','树顶挂着旅人写的愿望。你找到一张画着自家小船的纸签。',3,1,13],
    ['赤焰岛','火山边的铁匠敲了三下船舷。他说：好的龙骨，也要知道什么时候弯腰。',0,5,14],
    ['雪松湾','一只雪鸮领你到冰封的船坞，橱柜里藏着上一队探险者留下的礼物。',2,3,17]
  ];
  const seas=[
    ['晴岚海',[1,2,3,6,4],3,6,'01 02 13 23 14 25 34 35 46 56','第一束灯光跃入夜空，变成一只金色的鸟。它衔来一截蓝丝带，指向樱花落下的海。'],
    ['落樱水道',[6,3,4,1,2],4,7,'01 02 12 14 23 34 35 45 46 56','丝带系在一封瓶中信上：“我正跟着鲸群，寻找让风停下来的地方。”落款是失踪的老船长。'],
    ['霜鲸海峡',[8,2,6,4,3],4,6,'01 02 13 23 14 25 35 45 46 56','冰层下传来鲸歌。阿澜听出那是灯塔的旋律，最后一个音却被远方的火山吞没了。'],
    ['熔金环礁',[4,7,1,2,6],4,6,'01 02 12 13 25 34 35 45 46 56','火山口挂着一只风铃。老船长的笔迹刻在背面：“最后一座塔，要让所有的岛一起唱歌。”'],
    ['长风之境',[2,8,7,6,4],5,7,'01 02 13 23 14 25 34 35 46 56','五座灯塔终于同时亮起，群鲸用歌声推开雾墙。一艘挂着蓝丝带的旧船正驶回港湾。老船长在甲板上向你挥手。阿澜把舵交给你：“这一次，换你带我们回家。”']
  ];
  const xy=[[12,52],[32,29],[30,75],[50,53],[67,25],[69,74],[88,48]];
  const directions=['向东','向南','向西','向北'];
  const cap=(n,m)=>Math.min(m,Math.max(0,n));
  const rng=s=>{s.seed=(Math.imul(1664525,s.seed)+1013904223)>>>0;return s.seed/4294967296};
  function shuffle(s,a){for(let i=a.length-1;i>0;--i){const j=Math.floor(rng(s)*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
  const initial=[0,1,2,3,5,4,6,0,2,5];
  function start(hard=false,seed=Date.now()>>>0){return enter({level:0,hard,deck:[...initial],relic:[],stars:[],seed,days:0})}
  function enter(base){
    const s={...structuredClone(base),base:structuredClone(base),pos:0,day:1,food:base.hard?7:10,hp:base.hard?8:10,seen:[0],bonus:0,hand:[],discard:[],spent:false,phase:'map',log:[]};
    const sea=seas[s.level];s.map=[0,...(s.level?shuffle(s,[...sea[1]]):sea[1]),5];
    s.pile=s.level?shuffle(s,[...s.deck]):[...s.deck];s.hand=s.pile.splice(0,5);
    s.sky=Array.from({length:sea[3]+1},(_,i)=>({dir:Math.floor(rng(s)*4),storm:(i+1)%3===0||s.level>=2&&i===3||s.level===4&&i===1}));
    if(!s.level)s.sky[0].dir=0;return s;
  }
  const edges=s=>seas[s.level][4].split(' ').map(pair=>pair.split('').map(Number));
  const adj=s=>edges(s).filter(e=>e.includes(s.pos)).map(e=>e[0]===s.pos?e[1]:e[0]);
  const count=s=>s.seen.filter(i=>i>0&&i<6).length;
  const need=s=>seas[s.level][2];
  const locked=(s,to)=>to===6&&count(s)<need(s);
  const energy=s=>3+s.bonus+Number(s.relic.includes(2)&&s.day%2===0);
  const cost=(s,pick)=>pick.reduce((t,i)=>t+cards[s.hand[i]][1],0);
  function forecast(s,to,pick=[]){
    const ids=pick.map(i=>s.hand[i]),has=k=>ids.includes(k),suit=k=>ids.some(i=>cards[i][5]===k),r=k=>s.relic.includes(k);
    const sky=s.sky[s.day-1],dx=xy[to][0]-xy[s.pos][0],dy=xy[to][1]-xy[s.pos][1];
    const along=[dx,dy,-dx,-dy][sky.dir];
    const tail=has(1)||has(11)||along>5,wind=tail?-1:along< -5?1:0;
    const fresh=!s.seen.includes(to)&&to!==6;
    const reef=[2,7,8].includes(s.map[to])?2:0;
    const types=new Set(ids.map(id=>cards[id][5])).size;
    const drift=(s.level===1||s.level===4)&&types<2?2:0;
    const ice=(s.level===2||s.level===4)&&!suit('tool')?2:0;
    const heat=s.level===3&&pick.length>=3?3:0;
    const baseFood=3+Math.ceil(s.level/2)+Number(s.hard)+drift+heat;
    const waves=1+s.level+reef+(sky.storm?3:0)+Number(s.hard)+(to===6?s.level:0)+ice;
    let save=Number(r(0))+(r(4)&&tail?2:0),block=Number(r(1))+Number(r(4)&&tail),gain=0,heal=0,bonus=0,immune=false;
    const combos=[];const plus=(yes,label)=>{if(yes)combos.push(label);return yes};
    for(const id of ids)switch(id){
      case 0:save+=plus(tail,'借风')?3:2;break;
      case 1:block++;break;
      case 2:gain+=plus(suit('wind'),'风送物资')?4:3;break;
      case 3:heal+=plus(suit('kit'),'精修')?4:3;break;
      case 4:save++;bonus=1;break;
      case 5:block+=plus(ids.filter(i=>cards[i][5]==='wind').length>1,'叠浪')?5:3;break;
      case 6:save+=plus(fresh,'探路')?3:2;break;
      case 7:immune=true;bonus=1;break;
      case 8:heal+=2;block+=2;break;
      case 9:gain+=plus(suit('tool'),'丰收')?8:5;break;
      case 10:save+=4;immune=plus(tail,'乘风')||immune;break;
      case 11:if(plus(suit('sail'),'风的馈赠'))gain+=3;break;
      case 12:block+=2;if(plus(suit('sail'),'测潮'))save+=3;break;
      case 13:gain+=2;if(plus(suit('wind'),'轻盈'))heal++;break;
      case 14:heal+=5;immune=plus(suit('kit'),'加固')||immune;break;
      case 15:save++;if(plus(ids.filter(i=>cards[i][5]==='sail').length>1,'结伴'))block+=2;break;
      case 16:save+=2;if(plus(suit('tool'),'星轨'))block+=3;break;
      case 17:gain+=4;heal+=4;break;
    }
    const fare=Math.max(0,baseFood+wind-save),pantry=cap(s.food+gain,15),short=Math.max(0,fare-pantry);
    const loss=(immune?0:Math.max(0,waves-block))+short*2;
    let hp=cap(s.hp+heal,12)-loss;const revive=hp<=0&&r(5)&&!s.spent;
    if(revive)hp=4;
    if(hp>0&&fresh&&r(3))hp=cap(hp+2,12);
    return {wind,reef,fare,loss,hp:Math.max(0,hp),food:cap(pantry-fare,15),waves,short,revive,bonus,combos,fresh,baseFood};
  }
  function draw(s,newCard){
    s.discard.push(...s.hand);s.hand=[];
    if(newCard!==undefined){s.deck.push(newCard);s.hand.push(newCard)}
    while(s.hand.length<5){if(!s.pile.length)s.pile=shuffle(s,s.discard.splice(0));s.hand.push(s.pile.shift())}
    s.day++;s.phase='map';
  }
  function sail(s,to,pick){
    if(s.phase!=='map'||!adj(s).includes(to)||locked(s,to)||new Set(pick).size!==pick.length||cost(s,pick)>energy(s))return false;
    const q=forecast(s,to,pick);s.days++;
    s.log.push({to,ids:pick.map(i=>s.hand[i]),food:q.food,hp:q.hp});
    s.pos=to;s.food=q.food;s.hp=q.hp;s.bonus=q.bonus;s.spent||=q.revive;
    if(!s.hp)s.phase='wreck';
    else if(to===6){s.phase='win';s.stars[s.level]=1+Number(count(s)===5)+Number(s.hp>=3&&s.food>=1)}
    else if(s.day>=seas[s.level][3])s.phase='late';
    else if(q.fresh){s.seen.push(to);s.phase='island';s.offer=[sites[s.map[to]][4],shuffle(s,[10,11,15,16])[0]]}
    else draw(s);
    return true;
  }
  function loot(s,n){
    if(s.phase!=='island'||![0,1,2].includes(n))return;
    const a=sites[s.map[s.pos]];
    if(!n){s.food=cap(s.food+a[2],15);s.hp=cap(s.hp+a[3],12)}
    draw(s,n?s.offer[n-1]:undefined);
  }
  function rewards(s){return shuffle({...s},relics.map((_,i)=>i).filter(i=>!s.relic.includes(i))).slice(0,3)}
  function next(s,id){
    if(s.phase!=='win'||s.level>=4||!rewards(s).includes(id))return s;
    return enter({level:s.level+1,deck:s.deck,relic:[...s.relic,id],stars:s.stars,seed:s.seed,hard:s.hard,days:s.days});
  }
  return {cards,sites,suits,relics,seas,xy,directions,start,enter,edges,adj,need,count,locked,cost,energy,forecast,sail,loot,rewards,next};
})();
