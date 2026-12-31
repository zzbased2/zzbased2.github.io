'use strict';
// Every frame is derived from the tapes. No animation or wall clock can change a puzzle.
const dirs={U:[0,-1],D:[0,1],L:[-1,0],R:[1,0],W:[0,0]}, marks={U:'↑',D:'↓',L:'←',R:'→',W:'·'};
function field(level){
  const rows=level.map.split('/'), w=Math.max(...rows.map(r=>r.length));
  const tiles=rows.map(r=>r.padEnd(w,'#')).join('');
  const find=re=>Array.from(tiles,(v,i)=>re.test(v)?i:-1).filter(i=>i>=0);
  return {w,h:rows.length,tiles,plates:find(/[abc]/),start:tiles.indexOf('S'),exit:tiles.indexOf('E'),parcels:find(/\*/),crates:find(/o/)};
}
function ready(b,s,i){return s.box.includes(i)||s.people.some(p=>p.i===i)}
function allowed(b,s,i){
  const c=b.tiles[i];
  if(!c||c==='#')return false;
  if('ABC'.includes(c))return ready(b,s,b.tiles.indexOf(c.toLowerCase()));
  if(c==='H')return s.timer>0;
  if(c==='G'||c==='g')return (c==='G')===s.on;
  if(c==='=')return s.t%4<2;
  if(c==='f')return s.phase>=3;
  return true;
}
function init(b,n){return {people:Array.from({length:n},()=>({i:b.start,mirror:false,stuck:false})),box:b.crates.slice(),left:b.parcels.slice(),t:0,phase:0,flow:1,on:false,timer:0,win:false}}
function tick(b,s,ops){
  // All gates read the previous beat. Crates and levers resolve in recording order.
  let pulse=false,change=false,reverse=false;
  const plateState=b.plates.map(i=>ready(b,s,i));
  const can=i=>/[ABC]/.test(b.tiles[i]||'')?plateState[b.plates.indexOf(b.tiles.indexOf(b.tiles[i].toLowerCase()))]:allowed(b,s,i);
  s.people.forEach((p,k)=>{
    p.stuck=false;
    const op=ops[k]||'W';if(op==='W')return;
    const [x,y]=dirs[op],dx=p.mirror?-x:x,step=dx+y*b.w,j=p.i+step;
    const valid=(a,z)=>Math.abs(a%b.w-z%b.w)===Math.abs(dx)&&can(z);
    if(!valid(p.i,j)){p.stuck=true;return}
    const ci=s.box.indexOf(j);
    if(ci!==-1){
      const z=j+step;
      if(!valid(j,z)||ready(b,s,z)||b.tiles[z]==='E'){p.stuck=true;return}
      s.box[ci]=z;
    }
    p.i=j;
    const c=b.tiles[j];
    if(c==='*')s.left=s.left.filter(v=>v!==j);
    if(c==='!')change=true;
    if(c==='t')pulse=true;
    if(c==='r')reverse=true;
    if(c==='M')p.mirror=!p.mirror;
  });
  s.t++;
  if(change)s.on=!s.on;
  if(reverse)s.flow*=-1;
  s.phase=(s.phase+s.flow+6)%6;
  s.timer=pulse?3:Math.max(0,s.timer-1);
  s.win=!s.left.length&&b.plates.every(i=>ready(b,s,i))&&s.people[s.people.length-1].i===b.exit;
  return s;
}
function simulate(b,tapes,time){
  const s=init(b,tapes.length);
  for(let i=0;i<time;i++)tick(b,s,tapes.map(t=>t[i]));
  return s;
}
function score(level,tapes,t){
  const actions=tapes.reduce((n,a)=>n+a.slice(0,t).replace(/W/g,'').length,0);
  const wise=tapes.length-1<=level.best;
  return {actions,stars:1+Number(wise)+Number(wise&&t<=level.time&&actions<=level.moves)};
}
