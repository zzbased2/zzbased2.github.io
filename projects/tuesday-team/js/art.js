// 星期二任务社 · 原创内联 SVG 场景
const Art = (() => {
  function title() {
    return `<svg class="title-svg" viewBox="0 0 760 400" role="img" aria-label="四位同学在校园任务墙前一起解谜">
      <defs><pattern id="grid" width="24" height="24" patternUnits="userSpaceOnUse"><path d="M24 0H0V24" fill="none" stroke="#bfd7ce" stroke-width="1" opacity=".45"/></pattern><filter id="shadow"><feDropShadow dx="0" dy="7" stdDeviation="6" flood-opacity=".16"/></filter></defs>
      <rect width="760" height="400" rx="25" fill="#eaf3ed"/><rect width="760" height="400" rx="25" fill="url(#grid)"/>
      <circle cx="668" cy="66" r="39" fill="#f4cb65"/><path d="M0 323 Q180 295 350 326 T760 313V400H0Z" fill="#bdd9c8"/>
      <path d="M38 283V98l133-60 133 60v185" fill="#fff9e9" stroke="#355e59" stroke-width="5" stroke-linejoin="round"/>
      <path d="M28 99h286M65 283V120h210v163" fill="none" stroke="#355e59" stroke-width="5"/>
      <rect x="90" y="144" width="45" height="55" rx="4" fill="#a9d6dc" stroke="#355e59" stroke-width="4"/><rect x="205" y="144" width="45" height="55" rx="4" fill="#a9d6dc" stroke="#355e59" stroke-width="4"/>
      <path d="M112 144v55M90 171h45M227 144v55M205 171h45" stroke="#fff9e9" stroke-width="4"/>
      <rect x="145" y="210" width="52" height="73" rx="5" fill="#d99260" stroke="#355e59" stroke-width="4"/><circle cx="183" cy="247" r="3" fill="#355e59"/>
      <rect x="111" y="81" width="119" height="37" rx="9" fill="#db6f55"/><text x="171" y="105" text-anchor="middle" font-size="20" font-weight="700" fill="#fff">星期二</text>
      <g filter="url(#shadow)"><rect x="334" y="45" width="368" height="230" rx="16" fill="#c28f62"/><rect x="346" y="57" width="344" height="206" rx="8" fill="#fffdf5"/></g>
      <text x="518" y="88" text-anchor="middle" font-size="21" font-weight="800" fill="#355e59">本周任务 · 找到星章</text>
      <path d="M390 119l46 41 51-47 61 64 82-38" fill="none" stroke="#db6f55" stroke-width="3" stroke-dasharray="6 6"/>
      <g font-size="14" font-weight="700" fill="#355e59">
        <rect x="362" y="103" width="78" height="58" rx="5" fill="#f6d987" transform="rotate(-5 401 132)"/><text x="381" y="127">观察</text><text x="378" y="147">每一处</text>
        <rect x="454" y="125" width="81" height="58" rx="5" fill="#b9dfdc" transform="rotate(3 494 154)"/><text x="474" y="149">问清楚</text><text x="474" y="169">再记录</text>
        <rect x="548" y="98" width="107" height="64" rx="5" fill="#f3b8a7" transform="rotate(-3 601 130)"/><text x="570" y="124">一起推演</text><text x="571" y="145">不猜答案</text>
        <rect x="416" y="199" width="207" height="39" rx="7" fill="#e5e9c7"/><text x="519" y="224" text-anchor="middle">四人 · 四份线索 · 一个答案</text>
      </g>
      <g fill="#355e59"><circle cx="390" cy="119" r="5"/><circle cx="436" cy="160" r="5"/><circle cx="487" cy="113" r="5"/><circle cx="548" cy="177" r="5"/><circle cx="630" cy="139" r="5"/></g>
      <g transform="translate(365 265)"><circle cx="0" cy="0" r="29" fill="#f2bd98"/><path d="M-26-5q4-34 30-27 23 5 25 29-16-9-29-20-8 15-26 18" fill="#3f454b"/><path d="M-38 69q3-49 39-49 38 0 42 49" fill="#db6f55"/><circle cx="-10" cy="1" r="2.5"/><circle cx="11" cy="1" r="2.5"/><path d="M-7 13q8 7 16 0" fill="none" stroke="#355e59" stroke-width="2"/></g>
      <g transform="translate(470 274)"><circle cx="0" cy="0" r="28" fill="#efbd96"/><path d="M-28-4q0-36 31-31 30 5 26 34l-12-18-40 20" fill="#303f4a"/><path d="M-38 69q4-47 39-47 35 0 39 47" fill="#4b8982"/><circle cx="-9" cy="1" r="2.5"/><circle cx="11" cy="1" r="2.5"/><path d="M-6 12h14" stroke="#355e59" stroke-width="2"/></g>
      <g transform="translate(574 270)"><circle cx="0" cy="0" r="29" fill="#f1c09d"/><path d="M-29 4q-6-37 29-39 33 1 30 39l-12-24q-24 11-47 24" fill="#53443e"/><path d="M-39 73q3-51 39-51t40 51" fill="#e4ae4e"/><circle cx="-10" cy="1" r="2.5"/><circle cx="11" cy="1" r="2.5"/><path d="M-6 12q7 6 14 0" fill="none" stroke="#355e59" stroke-width="2"/></g>
      <g transform="translate(670 280)"><circle cx="0" cy="0" r="28" fill="#efbd96"/><path d="M-27-2q-1-32 27-34 31 4 28 36-12-5-17-22-17 14-38 20" fill="#3e424c"/><path d="M-37 67q3-45 37-45 35 0 38 45" fill="#7289b5"/><circle cx="-9" cy="0" r="2.5"/><circle cx="10" cy="0" r="2.5"/><path d="M-5 12q6 5 12 0" fill="none" stroke="#355e59" stroke-width="2"/></g>
      <g transform="translate(715 323)"><path d="M0-25 7-8 25-7 11 5 16 24 0 14-16 24-11 5-25-7-7-8Z" fill="#f4cb65" stroke="#9b7730" stroke-width="2"/></g>
    </svg>`;
  }

  function chapter(id) {
    const icon = { books: '📚', science: '🔬', broadcast: '📻', chest: '🧰' }[id] || '🧩';
    return `<svg class="story-svg" viewBox="0 0 640 230" role="img" aria-label="校园社团活动"><rect width="640" height="230" rx="18" fill="#edf4ed"/><path d="M0 186h640v44H0z" fill="#d3dfcb"/><rect x="38" y="33" width="260" height="141" rx="9" fill="#fff9e9" stroke="#355e59" stroke-width="4"/><path d="M70 76h197M70 110h197M70 144h137" stroke="#b4c9bd" stroke-width="8" stroke-linecap="round"/><circle cx="491" cy="100" r="68" fill="#f7dfa0"/><text x="491" y="132" text-anchor="middle" font-size="92">${icon}</text><path d="M342 175q72-47 139 0" fill="none" stroke="#db6f55" stroke-width="4" stroke-dasharray="8 8"/><path d="m463 155 22 21-28 10" fill="none" stroke="#db6f55" stroke-width="4"/></svg>`;
  }

  function ending() {
    return `<svg class="title-svg" viewBox="0 0 600 230" role="img" aria-label="四枚星章拼成任务社徽章"><rect width="600" height="230" rx="20" fill="#eef4ec"/><circle cx="300" cy="112" r="90" fill="#fff9e9" stroke="#d9b95d" stroke-width="4" stroke-dasharray="7 6"/><path d="m300 30 21 50 54 5-41 35 12 54-46-28-46 28 12-54-41-35 54-5Z" fill="#f4cb65" stroke="#9b7730" stroke-width="4"/><text x="300" y="111" text-anchor="middle" font-size="23" font-weight="800" fill="#355e59">一起</text><text x="300" y="138" text-anchor="middle" font-size="18" fill="#355e59">找到答案</text><text x="110" y="125" font-size="58">📚</text><text x="462" y="125" font-size="58">🔬</text></svg>`;
  }
  return { title, chapter, ending };
})();
