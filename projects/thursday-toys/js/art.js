// 星期四玩具铺 · SVG 场景与玩具绘制
const Art = (() => {
  const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const rep=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');

  function motif(shell,x,y,scale=1){
    if(!shell||shell.id==='plain')return '';
    const a=shell.accent;
    if(shell.id==='star')return `<path d="M${x},${y-8*scale} l${2.5*scale},${5*scale} ${5.5*scale},.5 -${4.2*scale},${3.5*scale} ${1.3*scale},${5.3*scale} -${5.1*scale},-${3*scale} -${5.1*scale},${3*scale} ${1.3*scale},-${5.3*scale} -${4.2*scale},-${3.5*scale} ${5.5*scale},-.5z" fill="${a}"/>`;
    if(shell.id==='flower')return `<g transform="translate(${x},${y}) scale(${scale})">${rep(5,i=>`<ellipse cy="-5" rx="3" ry="5" fill="${a}" transform="rotate(${i*72})"/>`)}<circle r="2.5" fill="#f4bd54"/></g>`;
    if(shell.id==='blink')return `<g fill="${a}"><circle cx="${x-7*scale}" cy="${y-3*scale}" r="${2.4*scale}"/><circle cx="${x+4*scale}" cy="${y+3*scale}" r="${3*scale}"/><path d="M${x+7*scale},${y-8*scale} l${2*scale},${4*scale} ${4*scale},${2*scale} -${4*scale},${2*scale} -${2*scale},${4*scale} -${2*scale},-${4*scale} -${4*scale},-${2*scale} ${4*scale},-${2*scale}z"/></g>`;
    if(shell.id==='rocket')return `<path d="M${x},${y-10*scale} q${8*scale},${8*scale} 0,${17*scale} q-${8*scale},-${9*scale} 0,-${17*scale}z" fill="${a}"/><circle cx="${x}" cy="${y-2*scale}" r="${2.5*scale}" fill="#68a8c9"/>`;
    if(shell.id==='camo')return `<path d="M${x-9*scale},${y-4*scale} q${6*scale},-${8*scale} ${12*scale},0 q${7*scale},${6*scale} -${2*scale},${9*scale} q-${9*scale},${5*scale} -${10*scale},-${9*scale}z" fill="${a}" opacity=".8"/>`;
    if(shell.id==='royal')return `<path d="M${x-9*scale},${y+5*scale} v-${12*scale} l${6*scale},${5*scale} ${3*scale},-${8*scale} ${3*scale},${8*scale} ${6*scale},-${5*scale} v${12*scale}z" fill="${a}" stroke="#9c742b" stroke-width=".7"/>`;
    return '';
  }

  function wheel(x,y,r,animate,dir){
    return `<g class="${animate?'wheel':''}" style="--spin-dir:${dir==='reverse'?'reverse':'normal'}"><circle cx="${x}" cy="${y}" r="${r}" fill="#35565a" stroke="#203d42" stroke-width="2"/><circle cx="${x}" cy="${y}" r="${r-5}" fill="#e5eee9"/><path d="M${x},${y-r+5} V${y+r-5} M${x-r+5},${y} H${x+r-5} M${x-r*.7},${y-r*.7} L${x+r*.7},${y+r*.7} M${x+r*.7},${y-r*.7} L${x-r*.7},${y+r*.7}" stroke="#66847f" stroke-width="2"/><circle cx="${x}" cy="${y}" r="4" fill="#ef9c65"/></g>`;
  }

  function toy(b,opts={}){
    const body=Rules.byId(b.body),shell=Rules.byId(b.shell)||Rules.byId('plain');
    if(!body)return '<svg viewBox="0 0 360 260" class="toy-svg"><path d="M25 205 H335" stroke="#cbded7" stroke-width="3"/><text x="180" y="115" text-anchor="middle" class="toy-empty">先选一个机身，发明就从这里开始</text></svg>';
    const r=Rules.calc(b),animate=!opts.static&&r.complete;
    const spin=Math.max(.18,Math.min(2.5,12/(r.speed||12)));
    const main=shell.main,accent=shell.accent;
    let drawing='';
    if(body.id==='car'){
      drawing=`<path d="M82 156 Q88 118 123 113 L155 76 H222 Q244 105 263 124 Q280 130 282 156 L268 169 H91Z" fill="${main}" stroke="#42635f" stroke-width="3"/><path d="M159 84 H214 L238 116 H137Z" fill="#d8f0ef" stroke="#42635f" stroke-width="2"/><path d="M185 84 V116" stroke="#42635f" stroke-width="2"/><rect x="92" y="137" width="181" height="15" rx="7" fill="${accent}" opacity=".65"/>${motif(shell,116,135,.85)}${wheel(125,171,27,animate,r.direction)}${wheel(241,171,27,animate,r.direction)}<circle cx="276" cy="143" r="6" fill="#fff0a6"/>`;
    }else if(body.id==='boat'){
      drawing=`<path d="M73 148 H287 L260 190 Q180 213 100 190Z" fill="${main}" stroke="#42635f" stroke-width="3"/><path d="M128 143 V87 H224 V143Z" fill="${accent}" stroke="#42635f" stroke-width="3"/><path d="M144 87 V65 H212 V87" fill="${main}" stroke="#42635f" stroke-width="3"/><rect x="148" y="102" width="53" height="25" rx="5" fill="#d8f0ef"/>${motif(shell,177,167,1)}<path d="M42 207 Q70 195 98 207 T154 207 T210 207 T266 207 T322 207" fill="none" stroke="#7bbdcc" stroke-width="4" stroke-linecap="round"/><g class="${animate?'wheel':''}" style="--spin-dir:${r.direction==='reverse'?'reverse':'normal'}"><circle cx="281" cy="129" r="20" fill="#e7eee9" stroke="#42635f" stroke-width="2"/><path d="M281 110 V148 M262 129 H300" stroke="#42635f" stroke-width="5"/></g>`;
    }else if(body.id==='duck'){
      drawing=`<ellipse cx="181" cy="139" rx="91" ry="52" fill="${main}" stroke="#42635f" stroke-width="3"/><circle cx="242" cy="85" r="43" fill="${main}" stroke="#42635f" stroke-width="3"/><path d="M276 83 L318 98 L277 108Z" fill="#f3b84e" stroke="#9a7134" stroke-width="2"/><circle cx="250" cy="75" r="4" fill="#294b4b"/><path d="M114 128 Q159 88 203 139 Q158 166 114 128Z" fill="${accent}" opacity=".75"/>${motif(shell,153,135,1)}${wheel(132,177,27,animate,r.direction)}${wheel(231,177,27,animate,r.direction)}`;
    }else if(body.id==='rover'){
      drawing=`<path d="M80 125 L112 89 H252 L281 125 V164 H80Z" fill="${main}" stroke="#42635f" stroke-width="3"/><rect x="126" y="59" width="111" height="40" rx="8" fill="${accent}" stroke="#42635f" stroke-width="3"/><path d="M182 59 V34" stroke="#42635f" stroke-width="4"/><circle cx="182" cy="28" r="10" fill="#ef8b62"/><rect x="146" y="70" width="26" height="17" rx="3" fill="#d8f0ef"/><rect x="190" y="70" width="26" height="17" rx="3" fill="#d8f0ef"/>${motif(shell,105,126,.8)}${[109,181,253].map(x=>wheel(x,174,24,animate,r.direction)).join('')}`;
    }else{
      drawing=`<rect x="116" y="75" width="128" height="101" rx="22" fill="${main}" stroke="#42635f" stroke-width="3"/><rect x="137" y="32" width="86" height="65" rx="19" fill="${accent}" stroke="#42635f" stroke-width="3"/><path d="M180 32 V17" stroke="#42635f" stroke-width="3"/><circle cx="180" cy="13" r="7" fill="#ef8b62"/><circle cx="159" cy="59" r="7" fill="#294b4b"/><circle cx="202" cy="59" r="7" fill="#294b4b"/><path d="M161 78 Q180 88 200 78" fill="none" stroke="#42635f" stroke-width="3"/>${motif(shell,180,124,1)}<path d="M116 99 L82 131 M244 99 L278 131" stroke="#42635f" stroke-width="13" stroke-linecap="round"/><rect x="82" y="157" width="196" height="48" rx="24" fill="#35565a"/>${[112,153,207,248].map(x=>wheel(x,181,18,animate,r.direction)).join('')}`;
    }
    const arrow=r.direction==='reverse'?'M310 228 H265 M265 228 l14 -9 M265 228 l14 9':'M265 228 H310 M310 228 l-14 -9 M310 228 l-14 9';
    return `<svg viewBox="0 0 360 260" class="toy-svg" role="img" aria-label="${esc(body.name)}预览"><g style="--spin:${spin}s"><ellipse cx="180" cy="215" rx="137" ry="14" fill="#b9cec6" opacity=".45"/>${drawing}</g><path d="${arrow}" fill="none" stroke="#6b8e85" stroke-width="3" stroke-linecap="round"/><text x="180" y="242" text-anchor="middle" fill="#58756f" font-size="12">${r.complete?`${DIRECTIONS[r.direction]} · ${Rules.fmt(r.speed)} 厘米/秒`:'还缺少能让它运转的零件'}</text></svg>`;
  }

  function icon(id,size=48){
    const p=Rules.byId(id); let g='';
    if(!p)return '';
    if(p.cat==='body'){
      const colors={car:'#ef9c65',boat:'#68a8c9',duck:'#f1c55e',rover:'#8586c9',robot:'#79a779'};
      g=p.id==='boat'?`<path d="M5 28 H43 L36 39 H13Z" fill="${colors[p.id]}" stroke="#42635f" stroke-width="1.5"/><rect x="17" y="13" width="16" height="15" fill="#fff1c9"/>`:p.id==='duck'?`<ellipse cx="22" cy="29" rx="15" ry="10" fill="${colors[p.id]}"/><circle cx="33" cy="15" r="9" fill="${colors[p.id]}"/><path d="M40 15 l7 4 -7 3z" fill="#ef9c65"/><circle cx="35" cy="13" r="1.5"/>`:`<rect x="7" y="17" width="34" height="20" rx="6" fill="${colors[p.id]}" stroke="#42635f" stroke-width="1.5"/><circle cx="15" cy="38" r="6" fill="#35565a"/><circle cx="34" cy="38" r="6" fill="#35565a"/><rect x="17" y="10" width="16" height="9" rx="2" fill="#d8f0ef"/>`;
    }else if(p.cat==='power'){
      if(p.id==='pull')g='<circle cx="19" cy="24" r="12" fill="#f2c466" stroke="#8d7135" stroke-width="2"/><path d="M29 18 Q44 12 40 31" fill="none" stroke="#8d7135" stroke-width="2"/><circle cx="40" cy="34" r="4" fill="#ef8b62"/>';
      else if(p.id==='spring')g='<path d="M8 26 C8 5 40 5 40 26 C40 43 14 43 14 26 C14 12 34 12 34 26 C34 35 20 35 20 26 C20 20 28 20 28 26" fill="none" stroke="#b78648" stroke-width="3"/>';
      else g=`<rect x="7" y="13" width="30" height="25" rx="5" fill="${p.id==='turbo'?'#e87d68':p.id==='efficient'?'#79b89b':'#75a7bd'}" stroke="#42635f" stroke-width="2"/><path d="M37 20 H44 V31 H37 M12 9 V13 M29 9 V13" stroke="#42635f" stroke-width="3"/><circle cx="21" cy="25" r="7" fill="#e8f3ee"/><path d="M21 19 V31 M15 25 H27" stroke="#42635f" stroke-width="2"/>`;
    }else if(p.cat==='gear'){
      g=p.id.startsWith('belt')?`<circle cx="14" cy="25" r="9" fill="#f3cf72" stroke="#7c6b3c" stroke-width="2"/><circle cx="35" cy="25" r="6" fill="#ef9c65" stroke="#7c563c" stroke-width="2"/><path d="M14 16 L35 19 M14 34 L35 31" stroke="#526e68" stroke-width="3"/>`:`<circle cx="16" cy="25" r="11" fill="#f3cf72" stroke="#7c6b3c" stroke-width="3" stroke-dasharray="4 2"/><circle cx="34" cy="25" r="8" fill="#ef9c65" stroke="#7c563c" stroke-width="3" stroke-dasharray="3 2"/><circle cx="16" cy="25" r="3" fill="#fff"/><circle cx="34" cy="25" r="2.5" fill="#fff"/>`;
    }else if(p.cat==='battery'){
      g=p.id==='none'?'<circle cx="24" cy="24" r="16" fill="none" stroke="#a7b9b2" stroke-width="2" stroke-dasharray="4 3"/><path d="M13 35 L35 13" stroke="#a7b9b2" stroke-width="2"/>':`<rect x="10" y="10" width="28" height="32" rx="5" fill="${p.id==='button'?'#c6c9cc':p.id==='recharge'?'#69b595':'#f1c55e'}" stroke="#526e68" stroke-width="2"/><rect x="19" y="6" width="10" height="5" fill="#526e68"/><path d="M24 17 V30 M18 23.5 H30" stroke="#fff" stroke-width="2"/>${p.small?'<circle cx="39" cy="38" r="6" fill="#e87d68"/><text x="39" y="41" text-anchor="middle" font-size="9" fill="#fff">!</text>':''}`;
    }else{
      g=`<path d="M8 14 Q24 5 40 14 L35 39 Q24 44 13 39Z" fill="${p.main}" stroke="#526e68" stroke-width="1.5"/><path d="M17 11 Q24 21 31 11" fill="none" stroke="#fff" stroke-width="3"/>${motif(p,24,28,.65)}${p.small?'<circle cx="40" cy="38" r="6" fill="#e87d68"/><text x="40" y="41" text-anchor="middle" font-size="9" fill="#fff">!</text>':''}`;
    }
    return `<svg viewBox="0 0 48 48" width="${size}" height="${size}" aria-hidden="true">${g}</svg>`;
  }

  function shop(decor=[],name=''){
    const has=id=>decor.includes(id),sign=name?`${name}的星期四玩具铺`:'星期四玩具铺';
    const awning=rep(10,i=>`<path d="M${20+i*36} 70 h36 v24 q-18 16-36 0Z" fill="${i%2?'#fff7df':'#65b5a6'}" stroke="#438c80"/>`);
    return `<svg viewBox="0 0 400 270" class="scene-svg" role="img" aria-label="星期四玩具铺外观"><rect width="400" height="270" fill="#e8f4ef"/><circle cx="348" cy="37" r="22" fill="#ffe3a1"/><ellipse cx="75" cy="30" rx="33" ry="10" fill="#fff" opacity=".75"/><rect x="30" y="52" width="340" height="190" rx="6" fill="#fffaf0" stroke="#c9dace" stroke-width="2"/><rect x="20" y="62" width="360" height="12" rx="4" fill="#3f897e"/>${awning}<rect x="101" y="25" width="198" height="31" rx="10" fill="#fffef8" stroke="#3f897e" stroke-width="2"/><text x="200" y="47" text-anchor="middle" fill="#367d72" font-weight="700" font-size="${sign.length>9?13:16}">${esc(sign)}</text><rect x="48" y="112" width="148" height="86" rx="6" fill="#dbedf0" stroke="#438c80" stroke-width="3"/><path d="M52 172 H192" stroke="#bf9865" stroke-width="7"/><g transform="translate(72 118)"><rect width="36" height="23" rx="5" fill="#ef9c65"/><circle cx="9" cy="27" r="7" fill="#35565a"/><circle cx="29" cy="27" r="7" fill="#35565a"/></g><g transform="translate(134 122)"><circle cx="14" cy="14" r="13" fill="#f3cf72" stroke="#9a7830" stroke-width="3" stroke-dasharray="4 2"/><circle cx="14" cy="14" r="4" fill="#fff"/></g><rect x="48" y="197" width="148" height="9" fill="#438c80"/><rect x="234" y="110" width="80" height="132" rx="6" fill="#efc393" stroke="#bd8b63" stroke-width="3"/><rect x="246" y="123" width="56" height="50" rx="4" fill="#eef6ef" stroke="#bd8b63"/><circle cx="302" cy="184" r="4" fill="#f5cc65"/><rect x="0" y="248" width="400" height="22" fill="#d9c7aa"/>
      ${has('bunting')?`<path d="M30 104 Q200 128 370 104" fill="none" stroke="#438c80"/>`+rep(11,i=>`<circle cx="${42+i*30}" cy="${110+Math.sin(i/10*Math.PI)*10}" r="6" fill="${['#ef9c65','#f3cf72','#75a7bd'][i%3]}" stroke="#fff" stroke-width="2" stroke-dasharray="2 1"/>`):''}
      ${has('board')?'<g transform="translate(214 207)"><path d="M-14 35 L-2 0 M14 35 L2 0" stroke="#8a6a4a" stroke-width="3"/><rect x="-17" y="-5" width="34" height="28" rx="2" fill="#304d47" stroke="#8a6a4a" stroke-width="2"/><text x="0" y="7" text-anchor="middle" fill="#fff" font-size="7">v = s ÷ t</text><path d="M-10 14 H10" stroke="#fff"/></g>':''}
      ${has('pots')?[[340,228],[20,228]].map(([x,y])=>`<g transform="translate(${x},${y})"><path d="M-12 0 H12 L8 20 H-8Z" fill="#d9825b"/><ellipse cy="-9" rx="13" ry="12" fill="#62a576"/><ellipse cx="-6" cy="-15" rx="6" ry="8" fill="#7bbb85"/></g>`).join(''):''}
      ${has('lights')?rep(14,i=>`<circle cx="${36+i*25}" cy="${99+Math.sin(i)*3}" r="3.2" fill="${['#ffd98a','#ffb3a1','#bfe3ff'][i%3]}"/>`):''}
      ${has('bell')?'<g transform="translate(274 98)"><path d="M0 0 V10" stroke="#438c80"/><path d="M-8 22 Q-8 8 0 8 Q8 8 8 22Z" fill="#f5cc65" stroke="#b79235"/><circle cy="24" r="2.5" fill="#b79235"/></g>':''}
      ${has('cat')?'<g transform="translate(176 237)"><ellipse rx="20" ry="9" fill="#e8a65a"/><circle cx="-17" cy="-9" r="9" fill="#e8a65a"/><path d="M-24 -15 L-23 -25 L-16 -17 M-15 -16 L-9 -24 L-9 -12" fill="#e8a65a"/><circle cx="-20" cy="-10" r="1.3"/><circle cx="-14" cy="-10" r="1.3"/><path d="M19 -2 Q29 -10 23 -17" fill="none" stroke="#e8a65a" stroke-width="4" stroke-linecap="round"/></g>':''}</svg>`;
  }
  return {toy,icon,shop,esc};
})();
