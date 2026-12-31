const Icon=(()=>{
const art={
 sun:'<g stroke="#ffcb58" stroke-width="2.2"><path d="M12 1v2m0 18v2M1 12h2m18 0h2M4 4l1.5 1.5m13 13L20 20M4 20l1.5-1.5m13-13L20 4"/><circle cx="12" cy="12" r="5.6" fill="#ffbe42" stroke="#ffe197"/></g>',
 food:'<g stroke="#653d23" stroke-width="1.1" fill="#ecaa4b"><path d="M6 8 4 3l5 1 3-3 3 3 5-1-3 6c9 8 5 14-5 14S-1 17 6 8Z"/><path d="M7 8Q-2 21 12 22c-5 0-6-5-2-14" fill="#bd682c" stroke="none"/><path d="M6 7l12 .5-1 3-11-1Z" fill="#ab4827"/><path d="M13 12v8m0-2-3-3m3 1 3-3" stroke="#fff2af" stroke-width="1.6"/></g>',
 heart:'<path d="M12 22 2.6 12.1C-3 4.2 7.3-.9 12 6 16.7-.9 27 4.2 21.4 12.1Z" fill="#ef6752" stroke="#ffba8a" stroke-width="1.4"/><path d="M3 10Q5 13 12 14L21 10 12 21Z" fill="#c8393e" stroke="none"/><path d="M5 8Q6 5 9 7" stroke="#fff0c2"/>',
 gem:'<path d="m13 1 8 8-3 9-8 5-7-9 2-8Z" fill="#40ebed" stroke="#ceffff" stroke-width="1.2"/><path d="m13 1 2 8-5 14 8-5 3-9Z" fill="#069aba" stroke="none"/><path d="m5 6 4 4 6-1 6 0M9 10l1 13M13 1l-4 9" stroke="#ddffff" stroke-width="1"/>',
 bolt:'<path d="M14 1 3 14h8l-1 9L21 9h-8Z" fill="#ffd055" stroke="#fff2a6"/>',
 book:'<path d="M3 4Q8 3 12 6q4-3 9-2v15q-5-1-9 2-4-3-9-2ZM12 6v15M6 9l3 1m-3 3 3 1m6-4 3-1m-3 5 3-1"/>',
 help:'<circle cx="12" cy="12" r="9.5"/><path d="M9 9a3 3 0 1 1 5 2.3c-1.8 1.1-2 1.2-2 2.7m0 3v.1"/>',
 on:'<path d="M3 9h4l5-5v16l-5-5H3ZM16 9q3 3 0 6m3-10q6 7 0 14"/>',
 off:'<path d="M2 9h4l5-5v16l-5-5H2Zm14 0 6 6m0-6-6 6"/>',
 menu:'<path d="M4 6h16M4 12h16M4 18h16" stroke-width="2.2"/>',
 ship:'<path d="M11 2v13H3Q9 10 11 2Zm3 2q6 5 7 11h-7ZM2 18h20l-4 4H6Z" fill="currentColor" stroke-width="1"/>',
 wind:'<path d="M3 8h11a3 3 0 1 0-3-3M1 12h18a2.7 2.7 0 1 0-2.7-2.7M5 16h9a3 3 0 1 1-3 3"/>',
 deck:'<path d="m4 8-2 1 4 12 8-2M18 7l4 2-3 12-5-2M7 3h10v14H7Z"/><path d="m12 7-2 3 2 3 2-3Z" fill="currentColor"/>',
 flag:'<path d="M5 22V3c5-4 9 4 15 0v10c-6 4-10-4-15 0"/>',
 anchor:'<circle cx="12" cy="5" r="3"/><path d="M12 8v13M7 11h10M2 15q10 13 20 0M2 15l1 5m-1-5 5 1m15-1-1 5m1-5-5 1"/>',
 lock:'<rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3m-4 4v3"/>',
 check:'<path d="m4 13 5 5L21 6" stroke-width="3"/>',close:'<path d="m5 5 14 14M19 5 5 19"/>',
 star:'<path d="m12 1 3 7 8 1-6 6 2 7-7-4-7 4 2-7-6-6 8-1Z" fill="currentColor" stroke-width="1"/>',
 arrow:'<path d="M3 12h17m-6-6 6 6-6 6" stroke-width="2.5"/>',
 rose:'<g stroke="#efc876" stroke-width=".65"><circle cx="12" cy="12" r="8.6"/><circle cx="12" cy="12" r="7.6" stroke-dasharray=".4 1.4"/>'+[45,135,225,315,0,90,180,270].map((r,i)=>`<g transform="rotate(${r} 12 12)"><path d="M12 ${i<4?4:0} 9 12h3Z" fill="#ffe59d"/><path d="M12 ${i<4?4:0} 15 12h-3Z" fill="#a56f33"/></g>`).join('')+'<circle cx="12" cy="12" r="2.4" fill="#12536a"/></g>'
};return n=>`<svg viewBox="0 0 24 24" class="ico ${n}" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round">${art[n]}</svg>`;
})();
