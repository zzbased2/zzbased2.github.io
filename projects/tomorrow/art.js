'use strict';
const paths={
 back:'M20 12H4m7-7-7 7 7 7',next:'M4 12h16m-7-7 7 7-7 7',U:'M12 20V4m-7 7 7-7 7 7',D:'M12 4v16m-7-7 7 7 7-7',
 book:'M12 6Q7 3 2 5v15q5-2 10 1 5-3 10-1V5q-5-2-10 1v15',map:'M2 6l7-3 6 3 7-3v15l-7 3-6-3-7 3zm7-3v15m6-12v15',
 mail:'M3 5h18v14H3zM3 6l9 7 9-7M3 18l6-7m12 7-6-7',music:'M9 17V5l12-3v12M9 9l12-3M9 17a3.5 2.8 0 1 1-7 0 3.5 2.8 0 1 1 7 0m12-3a3.5 2.8 0 1 1-7 0 3.5 2.8 0 1 1 7 0',
 mute:'M3 3l18 18M9 17v-6m0-5V5l12-3v12M9 17a3.5 2.8 0 1 1-7 0 3.5 2.8 0 1 1 7 0',sound:'M3 9h4l5-4v14l-5-4H3zM16 8a6 6 0 0 1 0 8m3-11a10 10 0 0 1 0 14',
 clock:'M12 5a8.5 8.5 0 1 1-.01 0M10 2h4m-2 0v3m6 2 2-2m-8 4v5l3 1.5',
 star:'M12 2l2.9 6.6 7.1.9-5.2 4.9 1.4 7-6.2-3.6-6.2 3.6 1.4-7L2 9.5l7.1-.9z',spark:'M12 1Q13 11 22 12 13 13 12 23 11 13 2 12 11 11 12 1Z',
 help:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M9 9a3 3 0 1 1 4 2.8q-1 .5-1 2m0 3h.01',x:'M6 6l12 12M6 18 18 6',
 undo:'M8 5 3 10l5 5m-5-5h11q7 0 7 6v3',reset:'M3 4v6h6m-6 0a9 9 0 1 1 1 7',play:'M6 4v16l13-8z',pause:'M8 5v14m8-14v14',
 hint:'M9 18c0-4-4-4-4-9a7 7 0 0 1 14 0c0 5-4 5-4 9zm1 3h4',save:'M7 18a5 5 0 0 1-1-10 7 7 0 0 1 13 2 4 4 0 0 1-1 8M9 15l3 3 5-6',lock:'M5 10h14v11H5zm3 0V7a4 4 0 0 1 8 0v3',check:'M4 12l6 6L20 6',rewind:'M11 5 2 12l9 7zm10 0-9 7 9 7z'};
function icon(id){return `<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="${paths[id]}"/></svg>`}
function stars(n){return `<span class="stars">${[1,2,3].map(i=>`<i class="${i<=n?'lit':''}">${icon('star')}</i>`).join('')}</span>`}
const tileRules={
 S:['起点','每次回溯，所有人和物件都从最初的状态出发。'],E:['金钟','收齐信片、压住所有踏板，最后让本体站在这里。'],
 a:['踏板','人或木箱压住它，下一步就能进同字母的门。通关时所有踏板都要被压住。'],A:['字母门','同字母踏板亮起才能进入。门关上时，站在门内的人仍可离开。'],
 '*':['信片','任意一位小满走过就能取回。回溯后需要按原路线重新收集。'],t:['沙漏','踏入时开启紫门，接下来三拍可以进门。再次踏入可重新计时。'],H:['紫门','踏入沙漏后的三拍内可进，数字表示剩余拍数。'],
 '=':['升降台','每四拍停靠两拍。亮起时能登台，站上后可以随时离开。'],o:['木箱','从背后推一格，不能拉。不能推入金钟、另一个人或箱子。分身从最早的一位开始依次推。'],
 '!':['拉杆','踩入时转动书架，所有实心和空心书架交换。多人同拍踩入只转一次。'],G:['转动书架','踩一次拉杆，实心书架让路，虚线书架合上。'],
 f:['花桥','花钟有六拍，后三拍花开才能踏入。站在花桥上，即使枯萎也能离开。'],r:['回旋叶','每次踏入让所有花桥的生长方向立即反转，不影响沙漏和升降台。'],M:['镜面','每次踏入，只反转这个人的左右按键，上下不变。再次经过镜面解除。']
};
function kind(c){return 'abc'.includes(c)?'a':'ABC'.includes(c)?'A':c==='g'?'G':c}
function shape(content){return `<svg class="glyph" viewBox="0 0 64 64" aria-hidden="true" stroke-linejoin="round" stroke-linecap="round">${content}</svg>`}
function glyph(c,on=true){
 const k=kind(c),ink=on?'#96fff3':'#c7d6fb';
 if(k==='a')return shape(`<path d="M6 39 15 24H49L58 39 48 54H16Z" fill="${on?'#4edec9':'#164e64'}" stroke="#9cfff1" stroke-width="3"/><path d="M11 39 18 29H46L53 39 46 49H18Z" fill="#155263"/><text x="32" y="46" fill="#c1fff1" text-anchor="middle" font-size="20" font-weight="bold">${c.toUpperCase()}</text>`);
 if(k==='A'||k==='H'||k==='G'){
  const symbol=k==='H'?'<path d="M23 20h18L23 44h18Z" stroke="#f9d8ff" stroke-width="3" fill="#ba85d7"/>':`<text x="32" y="42" fill="white" text-anchor="middle" font-size="24" font-weight="bold">${k==='A'?c:'Ⅱ'}</text>`;
  return shape(`<path d="M10 54V26a22 22 0 0 1 44 0v28" fill="${on?'none':'#162340'}" stroke="${k==='H'?'#ecacff':k==='G'?'#ffa77f':ink}" stroke-width="4" ${on?'stroke-dasharray="4 6"':''}/>${on?'':'<path d="M16 28v25m32-25v25M9 53h46" stroke="#8295ae" stroke-width="4"/>'}${symbol}`);
 }
 if(c==='E')return shape('<circle cx="32" cy="30" r="25" fill="#9b5a27" stroke="#ffe5a4" stroke-width="2"/><circle cx="32" cy="29" r="21" fill="#fff0b8" stroke="#db9b46" stroke-width="2"/><path d="M32 12v3M15 29h3m28 0h3M32 43v3M32 18v11l10 4" fill="none" stroke="#815128" stroke-width="3"/><circle cx="32" cy="29" r="3" fill="#b77132"/><path d="m13 48-3 8m41-8 3 8" stroke="#ffd07c" stroke-width="5"/>');
 if(c==='o')return shape('<path d="M6 14 14 4h38l6 10v42H6Z" fill="#ecbc7d" stroke="#553947" stroke-width="3"/><path d="M8 15h48v39H8Z" fill="#b6784b" stroke="#ffd295" stroke-width="3"/><path d="m12 19 40 31M52 19 12 50" stroke="#66413a" stroke-width="8"/><path d="m12 18 40 31M52 18 12 49" stroke="#ffcf8a" stroke-width="4"/>');
 if(c==='*')return shape('<g transform="rotate(-14 32 32)"><rect x="10" y="16" width="44" height="31" rx="3" fill="#fff6d3" stroke="#ffc277" stroke-width="2"/><path d="m11 18 21 16 21-16" fill="none" stroke="#bc7148" stroke-width="2"/><circle cx="32" cy="33" r="5" fill="#dc624b"/></g>');
 if(c==='t')return shape('<path d="M17 10q0 16 15 21-15 6-15 21h30q0-15-15-21 15-5 15-21Z" fill="#a06bd7" stroke="#ffdeff" stroke-width="3"/><path d="M13 8h38M13 54h38" stroke="#ffd49b" stroke-width="6"/><path d="M23 19h18l-9 10zm0 28h18l-9-6z" fill="white"/>');
 if(c==='!')return shape(`<path d="M13 51h38l-5-10H18Z" fill="#854542" stroke="#ffcb91" stroke-width="3"/><g transform="rotate(${on?-33:33} 32 43)"><path d="M32 42V16" stroke="#ffd599" stroke-width="6"/><circle cx="32" cy="16" r="10" fill="#f06d58" stroke="#ffe1a8" stroke-width="3"/></g>`);
 if(c==='f')return shape(Array.from({length:6},(_,i)=>`<ellipse cx="32" cy="19" rx="8" ry="14" transform="rotate(${i*60} 32 32)" fill="${on?'#ffaccb':'#554d78'}" stroke="${on?'#ffe6cd':'#aa97ca'}" stroke-width="2"/>`).join('')+'<circle cx="32" cy="32" r="8" fill="#ffdd87"/>');
 if(c==='M')return shape('<path d="m32 3 21 28-21 27-21-27Z" fill="#8064ac" stroke="#ffe0ff" stroke-width="3"/><path d="M32 8v45l16-22Z" fill="#e5beef"/><path d="M29 31H17l5-6m13 6h12l-5 6" stroke="#fff" stroke-width="3" fill="none"/>');
 if(c==='=')return shape(`<path d="M9 50h46M9 13h46M23 40V22l-6 6m24-6v18l6-6" stroke="${on?'#ffec97':'#8692ab'}" stroke-width="5" fill="none"/>`);
 if(c==='r')return shape('<path d="M12 26a21 21 0 1 1 2 19M10 11v17h16" stroke="#9bffc8" stroke-width="5" fill="none"/><path d="M22 41Q17 22 43 20q1 23-21 21" fill="#8ae6ac"/>');
 if(c==='S')return shape('<circle cx="32" cy="33" r="19" stroke="#c8d6ed" stroke-width="2" fill="none" stroke-dasharray="3 5"/><path d="M32 20 36 29 44 33 36 36 32 45 28 36 20 33 28 29Z" fill="#bedaff"/>');
 return '';
}
