// 星期三文具店 · 配货、优惠与找零规则
const Rules=(()=>{
const byId=id=>ITEMS.find(p=>p.id===id),DENOMS=[1000,500,200,100,50,10,5,1];
const blank=()=>({items:{},deal:'none'});
const entries=c=>Object.entries(c.items||{}).filter(([id,n])=>byId(id)&&n>0);
const count=(c,id)=>(c.items&&c.items[id])||0;
const money=j=>{const n=j/10;return Number.isInteger(n)?String(n):n.toFixed(1);};
const denomName=j=>j>=10?`${money(j)}元`:`${j}角`;
function calc(c,o={}){
const es=entries(c),goods=es.reduce((s,[id,n])=>s+byId(id).price*n*10,0),bags=o.bags||0,bagFee=bags*10,subtotal=goods+bagFee;
const cats={};let totalCount=0,pages=0,weight=0;
es.forEach(([id,n])=>{const p=byId(id);cats[p.cat]=(cats[p.cat]||0)+n;totalCount+=n;pages+=(p.pages||0)*n;weight+=(p.weight||0)*n;});
const setDiscount=()=>Math.min(cats.book||0,cats.pen||0)*20;
const bulkDiscount=()=>Math.floor(count(c,'pencil')/6)*30;
const thresholdDiscount=at=>goods>=at?80:0;
let auto=0,options=null,selected='none';
if(o.promo==='set')auto=setDiscount();
if(o.promo==='bulk')auto=bulkDiscount();
if(o.promo==='threshold')auto=goods>=400?60:0;
if(o.promo==='percent')auto=subtotal-Math.round(subtotal*.9);
if(o.promo==='choice'||o.promo==='festival'){
auto=o.promo==='festival'?bulkDiscount():0;selected=c.deal||'none';
options=[{id:'none',name:'不选额外优惠'},{id:'set',name:`本笔套装 −${money(setDiscount())}元`},{id:'threshold',name:`满50减8${goods>=500?'':'（未达门槛）'}`}];
}
let chosen=selected==='set'?setDiscount():selected==='threshold'?thresholdDiscount(500):0;
const discount=Math.min(subtotal,auto+chosen),total=Math.max(0,subtotal-discount);
let dealTotals={};if(options)options.forEach(x=>{const d=x.id==='set'?setDiscount():x.id==='threshold'?thresholdDiscount(500):0;dealTotals[x.id]=Math.max(0,subtotal-Math.min(subtotal,auto+d));});
return{goods,bagFee,subtotal,auto,chosen,discount,total,totalCount,pages,weight,cats,options,selected,dealTotals,complete:es.length>0};
}
function check(o,c){
const r=calc(c,o),checks=[],actual=Object.assign({},c.items);Object.keys(actual).forEach(id=>{if(!actual[id])delete actual[id];});
const add=(ok,text,core=true)=>checks.push({ok:!!ok,text,core});
if(o.free)return{checks:[{ok:true,core:true,text:'自由搭配没有标准答案'}],r,fails:0};
if(o.only){const bad=Object.keys(actual).filter(id=>!o.only.includes(id));add(!bad.length,bad.length?`客人不要这些额外商品：${bad.map(id=>byId(id).name).join('、')}`:'没有加入订单以外的商品');}
if(o.need)Object.keys(o.need).forEach(id=>{const n=count(c,id);add(n===o.need[id],`${byId(id).name}：需要 ${o.need[id]} ${byId(id).unit}，现在是 ${n}`);});
if(o.need&&!o.only){const extra=Object.keys(actual).filter(id=>!Object.prototype.hasOwnProperty.call(o.need,id));add(!extra.length,extra.length?`多出了：${extra.map(id=>byId(id).name).join('、')}`:'商品种类与订单完全一致');}
if(o.min)Object.keys(o.min).forEach(id=>add(count(c,id)>=o.min[id],`${byId(id).name}至少 ${o.min[id]} ${byId(id).unit}，现在是 ${count(c,id)}`));
if(o.catTotal)Object.keys(o.catTotal).forEach(cat=>{const n=r.cats[cat]||0;add(n===o.catTotal[cat],`${CATS[cat]}总数需要 ${o.catTotal[cat]}，现在是 ${n}`);});
if(o.groupTotal){const n=o.groupTotal.ids.reduce((s,id)=>s+count(c,id),0);add(n===o.groupTotal.count,`${o.groupTotal.ids.map(id=>byId(id).name).join(' + ')}共需 ${o.groupTotal.count}，现在是 ${n}`);}
if(o.ratio){const q=o.ratio,a=count(c,q.a),b=count(c,q.b);add(a>0&&b>0&&a*q.den===b*q.num,`${byId(q.a).name} : ${byId(q.b).name} 应为 ${q.num}:${q.den}，现在是 ${a}:${b}`);}
if(o.diff){const q=o.diff,a=count(c,q.a),b=count(c,q.b);add(a-b===q.value,`${byId(q.a).name}应比${byId(q.b).name}多 ${q.value}，现在相差 ${a-b}`);}
if(o.pages!=null)add(r.pages===o.pages,`本子总页数需正好 ${o.pages} 页，现在是 ${r.pages} 页`);
if(o.multiple)Object.keys(o.multiple).forEach(id=>{const n=count(c,id),m=o.multiple[id];add(n%m===0,`${byId(id).name}数量必须是 ${m} 的倍数，现在是 ${n}`);});
if(o.bags){const bad=(o.bagIds||[]).filter(id=>count(c,id)%o.bags!==0);add(!bad.length,bad.length?`这些商品不能平均分成 ${o.bags} 袋：${bad.map(id=>byId(id).name).join('、')}`:`指定商品都能平均分成 ${o.bags} 袋`);add(r.bagFee===o.bags*10,`分装袋 ${o.bags} 个，袋费 ${money(r.bagFee)} 元`);}
if(o.requires)Object.keys(o.requires).forEach(id=>{const needId=o.requires[id];add(count(c,needId)>=count(c,id),`${byId(id).name}每台/支都要配${byId(needId).name}：${count(c,id)} 对 ${count(c,needId)}`);});
if(o.weight!=null)add(r.weight<=o.weight,`商品总重 ${r.weight} 克，上限 ${o.weight} 克`);
add(r.total<=o.budget*10,`应付 ${money(r.total)} 元，预算 ${o.budget} 元`);
if(o.exactSpend!=null)add(r.total===o.exactSpend*10,`客人要求正好支付 ${money(o.exactSpend*10)} 元，现在是 ${money(r.total)} 元`);
if(o.bestDeal&&r.options){const best=Math.min(...Object.values(r.dealTotals));add(r.total===best,`要选择付款最少的优惠；当前 ${money(r.total)} 元，最低可到 ${money(best)} 元`);}
const fails=checks.filter(x=>x.core&&!x.ok).length;return{checks,r,fails};
}
function optimalChange(amount){let left=amount;const out={};DENOMS.forEach(d=>{const n=Math.floor(left/d);if(n){out[d]=n;left-=n*d;}});return out;}
const changeSum=sel=>Object.entries(sel).reduce((s,[d,n])=>s+(+d)*n,0);
const changePieces=sel=>Object.values(sel).reduce((s,n)=>s+n,0);
function receipt(c,o){const r=calc(c,o),p=PROMOS[o.promo||'none'];let label=p.name;if(r.options)label+=` · 选择${r.selected==='set'?'套装':r.selected==='threshold'?'满减':'无额外优惠'}`;return{r,label};}
function generate(unlocked){
const open=ITEMS.filter(p=>unlocked.includes(p.id)),pick=a=>a[Math.floor(Math.random()*a.length)];
const chosen=[],pool=open.slice();while(chosen.length<Math.min(3,pool.length)){const p=pick(pool);if(!chosen.includes(p))chosen.push(p);}
const items={};chosen.forEach(p=>items[p.id]=1+Math.floor(Math.random()*4));
const bags=Math.random()<.45?2+Math.floor(Math.random()*3):0;if(bags)chosen.slice(0,2).forEach(p=>items[p.id]*=bags);
const promo=pick(['none','set','bulk','threshold','percent','choice','festival']);
const o={promo,need:Object.assign({},items),bags:0,bagIds:[],random:true};if(bags){o.bags=bags;o.bagIds=chosen.slice(0,2).map(p=>p.id);}
const base={items:Object.assign({},items),deal:'none'},high=calc(base,o);o.budget=Math.ceil(high.total/10)+8;
if(o.promo==='choice'||o.promo==='festival'){o.bestDeal=Math.random()<.65;const vals=Object.entries(high.dealTotals).sort((a,b)=>a[1]-b[1]);base.deal=o.bestDeal?vals[0][0]:'none';}
const payCalc=calc(base,o),needed=Math.max(high.total,payCalc.total);o.payment=Math.ceil(needed/500)*50;if(o.payment<50)o.payment=50;
if(Math.random()<.35){o.weight=payCalc.weight+50;}
o.answer=Object.assign({},base.items);o.answerDeal=base.deal;return o;
}
function orderText(o){const bits=Object.entries(o.need).map(([id,n])=>`${byId(id).name} ${n} ${byId(id).unit}`).join('、');let t=`请配${bits}。`;if(o.bags)t+=`其中${o.bagIds.map(id=>byId(id).name).join('、')}要能平均分成 ${o.bags} 袋，袋费每个 1 元。`;t+=PROMOS[o.promo].desc;if(o.bestDeal)t+='请选实际付款最少的额外优惠。';if(o.weight)t+=`商品总重不能超过 ${o.weight} 克。`;t+=`预算 ${o.budget} 元，我付 ${o.payment} 元，请用最少张数或枚数找零。`;return t;}
return{byId,blank,entries,count,money,denomName,calc,check,optimalChange,changeSum,changePieces,receipt,generate,orderText,DENOMS};
})();
