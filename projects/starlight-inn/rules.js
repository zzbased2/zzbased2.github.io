'use strict';
const Inn = (() => {
  const rooms = [
    ['301','星河套房',3,160,'观星','安静'], ['302','蔷薇大床房',2,140,'观星','花香'],
    ['201','森林双人房',2,120,'安静','花香'], ['202','海风双人房',2,110,'观景','安静'],
    ['101','暖阳单人房',1,80,'便捷','花香'], ['102','蜜桃家庭房',3,130,'便捷','观景']
  ].map(([id,name,beds,base,...tags])=>({id,name,beds,base,tags}));
  const guests = [
    ['小兔露露','安静','想安静地读完一本书。','我读到了最后一页，原来月亮一直跟着小船。'],
    ['熊先生','便捷','行李重，想住一楼。','行李箱里是送给孩子们的木头小熊。给你也留了一只！'],
    ['狐狸阿枫','观星','想从窗边看星星。','昨夜看见一颗流星，许的愿望是明年还能再来。'],
    ['小猫米娅','花香','喜欢窗边有花的房间。','寄来一朵压好的小花，闻起来还是梧桐街的夏天。'],
    ['松鼠栗栗','观景','我想画远处的山。','你的屋顶是我的画里最亮的那抹蓝。'],
    ['团团','安静','想睡个安稳觉。','我梦见了软软的云，和这里的枕头一样。'],
    ['水手波波','观景','想看看窗外的风景。','帆船又要启航了，下个港口见！'],
    ['刺猬松针','便捷','爬楼有点累呢。','行囊里装了太多松果，幸好有人帮忙。'],
    ['飞行员豆豆','观星','想认一认北方的星座。','从空中看，小镇像一只盛满星光的碗。'],
    ['小羊绵绵','花香','想闻着花香入睡。','随信寄来一小团羊毛，织成围巾就不怕冷了。'],
    ['猫头鹰教授','安静','需要专心写讲稿。','新书的扉页上，我写下了旅店的名字。'],
    ['浣熊小满','便捷','乐器很多，想少走楼梯。','把那天听到的钟声，写进了下一首歌。'],
    ['花店外婆','花香','想看看旅店的花。','等花园开张了，第一盆绣球花就交给我。'],
    ['小麦姑姑','观景','想找些做蛋糕的灵感。','我烤了星星饼干，快把大家都喊来吧！'],
    ['唐爷爷','便捷','带着玩具箱，想住一楼。','那架坏掉的八音盒修好啦，听，是星光圆舞曲。']
  ].map(([name,wish,line,letter])=>({name,wish,line,letter}));
  const days = [null,
    ['第一串钥匙','先看人数和心愿。客人愿不愿意再来，除了房间，还要看你开的价格。'],
    ['明天的约定','今天起会收到提前预订。别只看今晚，看看房态表里的连续空位。'],
    ['面包的香气','从今晚开始每人要一份早餐。余粮最多留 3 份到明天，留意采购价。'],
    ['新来的伙伴','入住和整理都占工时。帮手连上三天就得休息，想想哪天最忙。'],
    ['屋顶的雨声','暴雨让屋顶漏水。现在彻底修好，还是先补一补？看一眼后面的天气。'],
    ['唐爷爷的工具箱','改造开放了。计算一下剩下的营业天数，什么时候才能赚回成本？'],
    ['第一周的灯火','今天结账要付 300 星币周租。明天早上会留下新的周初存档。'],
    ['街角的新招牌','对街打折了。今明两天新客预算下降，拿到过明信片的熟客仍按原价。'],
    ['花店的邀请','花店外婆的花车要借走人手，参加巡游能让更多客人认识旅店。'],
    ['合奏排练','乐团一订就是两间房，报价按每间每晚计算。先给普通客人留好退路。'],
    ['节前的厨房','音乐节临近，食材即将涨价。冷柜能帮你提前囤货，但只剩四天了。'],
    ['提前到场的乐迷','明晚开始房价上涨。一笔长单可能会占住最紧俏的房间。'],
    ['星光彩排','别忘了明天的周租和员工体力。客满有时还不如留下一间空房。'],
    ['星光音乐节','最后一晚！结清房租后，存款和口碑一起决定屋顶花园能否开张。']
  ];
  const upgrades = [
    ['节能热水器',230,'每间每晚的水电布草费从 20 降到 12。'],
    ['早餐冷柜',150,'隔夜最多保存 18 份早餐，采购不再受 12 份的日限额影响。'],
    ['自动洗衣机',260,'每晚增加 3 格工时，不用发工资。'],
    ['观星天窗',200,'二楼增加观星心愿；二、三楼的新订单每间每晚可多收 10。']
  ];
  const staff = [['小麦姑姑',13,36,4],['唐爷爷',14,22,2]];
  const events = {
    5:['暴雨漏水',['换整片屋瓦','付 150，今后雨天也不再漏水。',150],['临时补漏','付 35，以后每个雨天另付 75。',35]],
    9:['花车巡游',['去帮外婆','今晚减少 3 格工时，口碑加 0.2。',0],['留守旅店','正常营业，工时和口碑不变。',0]],
    12:['乐队的彩排',['借出大厅','收 130，今晚每间安静需求的房间减 2 点好感。',-130],['保持安静','不收场租，客人们可以安心休息。',0]],
    14:['最后的灯串',['挂满灯串','付 100，口碑加 0.2。',100],['点亮旧灯','不额外花费，保留现有口碑。',0]]
  };
  const sum = a=>a.reduce((t,v)=>t+v,0);
  const clamp = (v,a,b)=>Math.min(b,Math.max(a,v));
  function rng(seed){return n=>{seed=(Math.imul(1664525,seed)+1013904223)>>>0;return Math.floor(seed/4294967296*n)}}
  const target=s=>s.expert?4500:4300;
  const threshold=s=>s.expert?46:42;
  function fresh(expert=false,seed=Math.floor(Math.random()*1e9)){
    const r=rng(seed), forecast=[null];
    for(let d=1;d<=14;d++){
      const rain=d===5||d===11||(d>2 && d!==14 && r(5)===0);
      const weather=d===5?'暴雨':rain?'小雨':d===1||d===14||r(2)?'晴朗':'多云';
      forecast.push({weather,rain,food:6+r(5)+(d>=12?6:0),market:d>=13?30:rain?-10:d===7||d===12?10:0});
    }
    let s={seed,expert,forecast,day:1,cash:600,rep:42,stock:0,energy:[3,3],contracts:[],history:[],letters:[],devices:[],decor:0,fix:false,over:false};
    openDay(s); return s;
  }
  function openDay(s){
    const d=s.day,r=rng(s.seed+d*7919);
    s.buy=0; s.on=[false,false]; s.choice=null; s.spent=0; s.offers=[];
    let ids=[];
    const add=(who,people,nights,budget,offset=0,count=1)=>{
      const start=d+offset, end=Math.min(15,start+nights);
      const regular=s.letters.includes(who);
      budget+=s.forecast[start].market+(regular?10:0)-(!regular&&[8,9].includes(d)?20:0);
      s.offers.push({id:d*100+ids.length,who,people,start,end,budget,count,regular});ids.push(who);
    };
    if(d===1){add(0,1,2,120);add(1,3,1,150);add(2,2,2,160);add(3,1,1,100);return}
    const available=i=>!ids.includes(i)&&!s.contracts.some(c=>c.who===i&&c.end>d);
    if([10,12,13,14].includes(d))add([11,6,8,9,5,3,4,10].find(available),2,2,160,0,2);
    if([2,4,6].includes(d)&&available(d/2+11))add(d/2+11,1,1,140);
    const n=5+(d>=7?1:0)+(s.rep>=46?1:s.rep<37?-1:0)+(d>11?1:0);
    while(ids.length<n){
      let who=r(12); if(!available(who)){
        who=guests.findIndex((_,i)=>available(i)&&i<=(d<7?11:14));
        if(who<0)break;
      }
      const people=[1,1,2,2,2,3][r(6)], offset=d<14&&ids.length>=3&&r(3)>0?1:0;
      add(who,people,[1,1,2,2,3][r(5)],(people===1?90:people===2?120:140)+r(5)*10,offset);
    }
  }
  const booked=(s,id)=>s.contracts.find(c=>c.id===id);
  const pending=s=>s.offers.filter(o=>!booked(s,o.id));
  const at=(s,i,d=s.day)=>s.contracts.find(c=>c.rooms.includes(i)&&c.start<=d&&c.end>d);
  const tags=(s,i)=>rooms[i].tags.concat(s.devices.includes(3)&&[2,3].includes(i)?['观星']:[]);
  const match=(s,o,i)=>tags(s,i).includes(guests[o.who].wish);
  const fair=(s,o,i)=>rooms[i].base+s.forecast[o.start].market+(i<4&&s.devices.includes(3)?10:0);
  const cap=(s,o,i)=>Math.min(o.budget,fair(s,o,i)+(match(s,o,i)?30:0));
  function block(s,o,i){
    if(o.people>rooms[i].beds)return '床位不足';
    for(let d=o.start;d<o.end;d++)if(at(s,i,d))return `第 ${d} 天已订`;
    return '';
  }
  function quote(s,o,indices,price){
    if(!o||booked(s,o.id)||indices.length!==o.count||new Set(indices).size!==o.count)return {error:`请选足 ${o?.count||1} 间房`};
    let feel=[],max=Infinity,reference=Infinity,likes=[];
    for(const i of indices){
      const why=block(s,o,i); if(why)return {error:why};
      const f=fair(s,o,i), ok=match(s,o,i); likes.push(ok);
      max=Math.min(max,cap(s,o,i));reference=Math.min(reference,f);
      feel.push((ok?1:-1)+(price<f?1:price>f+10?-2:price>f?-1:0));
    }
    const error=!Number.isInteger(price)||price%10||price<50?'房价须为 50 起的整十数':price>max?'超过可接受房价':'';
    return {max,reference,feel,likes,error};
  }
  function accept(s,id,indices,price){
    const o=s.offers.find(x=>x.id===id);if(!o||s.over)return false;
    const q=quote(s,o,indices,price);if(q.error)return false;
    s.contracts.push({...o,rooms:indices.slice(),price,feel:q.feel,likes:q.likes,signed:s.day});return true;
  }
  function cancel(s,id){s.contracts=s.contracts.filter(c=>c.id!==id||c.signed!==s.day)}
  function costs(s){return s.buy*s.forecast[s.day].food+sum(staff.map((p,i)=>s.on[i]?p[2]:0))+(s.choice===null?0:events[s.day][s.choice+1][2])}
  const buyLimit=s=>s.devices.includes(1)?24:12;
  function upgrade(s,i){
    if(s.day<6||!upgrades[i]||s.devices.includes(i)||s.cash-costs(s)<upgrades[i][1])return false;
    s.cash-=upgrades[i][1];s.spent+=upgrades[i][1];s.devices.push(i);return true;
  }
  function report(s){
    const d=s.day, f=s.forecast[d], live=rooms.map((_,i)=>at(s,i)).filter(Boolean);
    const count=live.length,people=sum(live.map(c=>c.people)),need=d<3?0:people;
    const shortage=Math.max(0,need-s.stock-s.buy), left=Math.max(0,s.stock+s.buy-need),stock=Math.min(left,s.devices.includes(1)?18:3);
    const work=count+live.filter(c=>c.start===d).length;
    const power=(d<4?12:5)+sum(staff.map((p,i)=>s.on[i]?p[3]:0))+(s.devices.includes(2)?3:0)-(d===9&&s.choice===0?3:0);
    const overtime=Math.max(0,work-power), rent=d%7===0?300:0;
    const leak=d>5&&!s.fix&&f.rain?75:0, revenue=sum(live.map(c=>c.price));
    const fixed=s.expert?160:120, supply=count*20-(s.devices.includes(0)?count*8:0);
    const extra=s.choice===null?0:events[d][s.choice+1][2];
    const lines=[['客房收入',revenue],['日常运营',-fixed],['布草与水电',-supply],['早餐采购',-s.buy*f.food],['员工工资',-sum(staff.map((p,i)=>s.on[i]?p[2]:0))],['临时工',-overtime*20],['早餐补偿',-shortage*18],['雨天补漏',-leak],['街坊事件',-extra],['每周租金',-rent],['设备投资（已付）',-s.spent]];
    const net=sum(lines.map(x=>x[1])),balance=s.cash+net+s.spent;
    const mood=c=>sum(c.feel)-(d===12&&s.choice===0&&guests[c.who].wish==='安静'?2*c.count:0);
    const today=s.contracts.filter(c=>c.start<=d&&c.end>d);
    const feeling=sum(today.map(mood)), bonus=[9,14].includes(d)&&s.choice===0?2:0;
    const delta=clamp((count?Math.sign(feeling): -2)+(feeling>=7?1:0)-Math.min(4,shortage)-Math.min(2,overtime)+bonus,-6,4);
    const rep=clamp(s.rep+delta,10,50);
    const cards=today.filter(c=>c.end===d+1&&mood(c)>0&&!shortage&&!overtime&&!s.letters.includes(c.who)).map(c=>c.who);
    const tip=shortage?'缺早饭要赔钱，还会掉口碑。采购时按人数算，不是按房间数。':overtime?'工时不足会请临时工。对比工资和临时工费，再决定派谁上班。':left>stock?'有食材过期了。留意隔夜上限，再决定是否多买。':feeling<0?'客人觉得不够划算。下次尽量满足心愿，或把报价调到市价以下。':count<4?'空房也要付固定开支。淡季可以接一两笔价格不高的短单。':days[Math.min(d+1,14)][1];
    return {d,lines,net,balance,count,people,need,shortage,stock,waste:left-stock,work,power,overtime,rep,change:rep-s.rep,feeling,cards,tip};
  }
  function settle(s){
    if(s.over||(events[s.day]&&s.choice===null))return false;
    const a=report(s);s.history.push(a);s.cash=a.balance;s.stock=a.stock;s.rep=a.rep;
    s.letters=[...new Set(s.letters.concat(a.cards))];
    s.energy=s.energy.map((v,i)=>s.on[i]?v-1:Math.min(3,v+2));
    if(s.day===5)s.fix=s.choice===0;
    s.over=s.day===14||s.cash<0;
    if(!s.over){s.day++;openDay(s)}
    return a;
  }
  function ending(s){
    const ok=s.cash>=target(s),loved=s.rep>=threshold(s);
    if(ok&&loved)return s.rep>=48&&s.cash>=target(s)+500&&s.letters.length>=8?'传奇旅店经理':'星空下的约定';
    return s.cash<0?'不服输的小老板':ok?'精明的经营家':loved?'梧桐街的人气旅店':'不服输的小老板';
  }
  return {rooms,guests,days,staff,upgrades,events,target,threshold,fresh,pending,at,tags,match,cap,fair,block,quote,accept,cancel,costs,buyLimit,upgrade,report,settle,ending};
})();
