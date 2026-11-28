// 星期三文具店 · 商品、人物与七日订单
const CATS={pen:'笔类',book:'本子',tool:'工具',math:'数学',art:'美术'};
const ITEMS=[
{id:'pencil',cat:'pen',name:'2B 铅笔',unit:'支',price:2,weight:8,unlock:1,fact:'铅笔芯主要不是铅，而是石墨和黏土。2B 表示软硬与黑度的一种规格。'},
{id:'black',cat:'pen',name:'黑色中性笔',unit:'支',price:3,weight:10,unlock:1,fact:'中性笔墨水黏度介于油性和水性之间，书写顺滑，适合日常作业。'},
{id:'blue',cat:'pen',name:'蓝色中性笔',unit:'支',price:3,weight:10,unlock:1,fact:'蓝笔常用于批注，与黑色正文形成清楚的层次。'},
{id:'marker',cat:'pen',name:'马克笔',unit:'支',price:5,weight:14,unlock:2,fact:'马克笔颜色鲜明，使用后要盖紧笔帽，在普通纸背面可能会透色。'},
{id:'fountain',cat:'pen',name:'学生钢笔',unit:'支',price:16,weight:22,unlock:6,fact:'钢笔需要墨水或墨囊才能书写，使用后应清洁并盖好笔帽。'},
{id:'line',cat:'book',name:'横线本',unit:'本',price:6,pages:40,weight:180,unlock:1,fact:'每本 40 页。横线适合书写整齐的文字。'},
{id:'grid',cat:'book',name:'方格本',unit:'本',price:7,pages:60,weight:200,unlock:1,fact:'每本 60 页。方格便于画图、做表格和整理数学竖式。'},
{id:'sketch',cat:'book',name:'素描本',unit:'本',price:12,pages:30,weight:240,unlock:2,fact:'每本 30 页。纸张较厚，适合铅笔素描和淡彩。'},
{id:'plan',cat:'book',name:'计划本',unit:'本',price:9,pages:80,weight:160,unlock:4,fact:'每本 80 页，带日期与清单栏，适合安排一周计划。'},
{id:'eraser',cat:'tool',name:'软橡皮',unit:'块',price:2,weight:20,unlock:1,fact:'柔软橡皮通过摩擦带走纸面上的石墨，擦除时要轻柔，避免弄破纸。'},
{id:'ruler',cat:'tool',name:'15cm 直尺',unit:'把',price:3,weight:18,length:15,unlock:1,fact:'刻度长 15 厘米，适合放进小笔袋。'},
{id:'longRuler',cat:'tool',name:'30cm 直尺',unit:'把',price:5,weight:30,length:30,unlock:2,fact:'刻度长 30 厘米，适合较大的图纸。30cm 直尺也能完成 15cm 的测量，但订单指定尺寸时不能偷换。'},
{id:'tape',cat:'tool',name:'纸胶带',unit:'卷',price:4,weight:45,unlock:3,fact:'纸胶带容易手撕，适合暂时固定和装饰，移除时通常不易留痕。'},
{id:'stapler',cat:'tool',name:'订书机',unit:'台',price:10,weight:160,unlock:3,fact:'订书机要搭配合适规格的订书钉使用，手指不要放在装订口。'},
{id:'staples',cat:'tool',name:'订书钉',unit:'盒',price:3,weight:40,unlock:3,fact:'一盒订书钉可以多次使用，订单要求“每台配一盒”时数量要对应。'},
{id:'clip',cat:'tool',name:'文件袋',unit:'个',price:4,weight:25,unlock:4,fact:'按扣文件袋可以保护纸张，按科目分类会更容易查找。'},
{id:'protractor',cat:'math',name:'量角器',unit:'个',price:4,weight:25,unlock:4,fact:'量角器用来测量角度，中心点要与角的顶点重合。'},
{id:'compass',cat:'math',name:'圆规',unit:'副',price:8,weight:85,unlock:4,fact:'圆规两脚间距决定圆的半径，使用后要收好尖端。'},
{id:'calc',cat:'math',name:'科学计算器',unit:'台',price:22,weight:120,unlock:5,fact:'计算器适合验算复杂计算，但理解数量关系仍然要自己完成。'},
{id:'crayon',cat:'art',name:'12 色彩铅',unit:'盒',price:15,weight:150,unlock:5,fact:'彩色铅笔可以叠色，通过轻重变化画出丰富层次。'},
{id:'watercolor',cat:'art',name:'水彩笔',unit:'盒',price:15,weight:180,unlock:5,fact:'水彩笔颜色鲜亮，涂色后及时盖笔帽可以延长使用寿命。'},
{id:'palette',cat:'art',name:'调色盘',unit:'个',price:6,weight:100,unlock:5,fact:'调色盘的不同格可以分开颜色，避免混色变得浑浊。'},
{id:'ink',cat:'art',name:'蓝黑墨水',unit:'瓶',price:8,weight:120,unlock:6,fact:'蓝黑墨水颜色沉稳，给钢笔加墨时不要装得过满。'}
];
const PROMOS={
none:{name:'今日无折扣',desc:'按标价计算，商品与分装袋都计入应付。'},
set:{name:'本笔套装',desc:'每凑齐“任意 1 本本子 + 1 支笔类”，自动减 2 元，可累计；分装袋每袋 1 元。'},
bulk:{name:'铅笔整组优惠',desc:'每 6 支铅笔减 3 元，可累计；分装袋每袋 1 元。'},
threshold:{name:'满 40 减 6',desc:'商品原价小计满 40 元减 6 元，只减一次；分装袋不计入满减门槛。'},
percent:{name:'全场九折',desc:'商品和分装袋合计后乘 90%，四舍五入到角。'},
choice:{name:'优惠二选一',desc:'套装：每套“本子 + 笔类”减 2 元；满减：商品原价满 50 减 8。只能选一种，分装袋每袋 1 元。'},
festival:{name:'开店纪念叠加规则',desc:'铅笔每 6 支自动减 3 元；再从“本笔套装每套减 2”与“商品满 50 减 8”中选一种。分装袋每袋 1 元。'}
};
const PEOPLE={
ji:{name:'季爷爷',avatar:'👨‍🏫',role:'星期三文具店的老店主'},grandpa:{name:'唐爷爷',avatar:'👨‍🔧',role:'星期四玩具铺的老发明家'},grandma:{name:'花店外婆',avatar:'👵',role:'星期天花店的老店主'},aunt:{name:'小麦姑姑',avatar:'👩‍🍳',role:'星期六蛋糕房的主人'},azhe:{name:'阿哲',avatar:'👦',role:'喜欢赛车，也开始喜欢数学'},duoduo:{name:'朵朵',avatar:'👧🏻',role:'爱画画的五年级女生'},teacher:{name:'林老师',avatar:'👩‍🏫',role:'五年级班主任'},xiaokui:{name:'小葵',avatar:'👧',role:'学校长跑健将'},susu:{name:'苏苏学姐',avatar:'👩‍🎨',role:'美术社社长'},li:{name:'李阿姨',avatar:'👩',role:'为两个孩子挑选文具'},zhou:{name:'周爷爷',avatar:'👴',role:'退休数学老师，爱出谜题'},xiaoyu:{name:'小宇',avatar:'🧒',role:'刚上初一的哥哥'},rain:{name:'小雨',avatar:'👧🏽',role:'环保社成员'},coach:{name:'高教练',avatar:'🧑‍🦱',role:'少年篮球队教练'}
};
// 金额在规则中以“角”为内部单位。answer 仅用于自动化关卡验证，不会在界面显示。
const DAYS=[
{promo:'none',stock:{pencil:16},orders:[
{who:'azhe',memo:'开学基础文具',need:{pencil:6,eraser:2,ruler:1},answer:{pencil:6,eraser:2,ruler:1},budget:20,payment:20,text:'我要 6 支 2B 铅笔、2 块软橡皮，再来 1 把能放进小笔袋的 15cm 直尺。一共只有 20 元。我会付 20 元，请用最少张数找零。',happy:'数量、尺寸都对，找零也刚刚好！'},
{who:'duoduo',memo:'数学与语文课的本子',need:{line:2,grid:1,black:1},answer:{line:2,grid:1,black:1},budget:25,payment:50,text:'请给我 2 本横线本、1 本方格本和 1 支黑色中性笔，预算 25 元。我付 50 元。找零要用最少的纸币或硬币。',happy:'每一本都没有拿错，账单也很清楚！'},
{who:'teacher',memo:'四份课堂小礼包',need:{line:4,pencil:8,eraser:2},answer:{line:4,pencil:8,eraser:2},bags:4,bagIds:['line','pencil'],budget:50,payment:50,text:'要分装 4 袋课堂礼物，每袋 1 本横线本和 2 支铅笔，另外再放 2 块橡皮在讲台上。每个分装袋收 1 元。总预算 50 元，我付 50 元。',happy:'四袋都能平均分好，多出的橡皮也留在袋外了！'}
]},
{promo:'set',stock:{marker:10},orders:[
{who:'susu',memo:'美术社三袋工具',need:{grid:3,marker:3,black:3},answer:{grid:3,marker:3,black:3},bags:3,bagIds:['grid','marker','black'],budget:45,payment:50,text:'美术社要 3 袋相同的工具，每袋 1 本方格本、1 支马克笔、1 支黑笔。今天有本笔套装优惠，分装袋另算。预算 45 元，我付 50 元。',happy:'三袋完全一样，套装优惠也一套不漏！'},
{who:'xiaokui',memo:'训练记录用品',need:{sketch:1,blue:4,eraser:2},answer:{sketch:1,blue:4,eraser:2},budget:30,payment:50,text:'我要 1 本素描本画跑道、4 支蓝笔做标记，再加 2 块橡皮。请把本笔套装优惠算上。预算 30 元，我付 50 元。',happy:'这些蓝笔够我把整学期的训练都标清楚了！'},
{who:'li',memo:'两种本子的数量谜题',only:['line','grid'],catTotal:{book:9},ratio:{a:'line',b:'grid',num:2,den:1},answer:{line:6,grid:3},budget:60,payment:100,text:'只买横线本和方格本，一共 9 本；横线本的数量必须是方格本的 2 倍。先算出各买几本，再结账。预算 60 元，我付 100 元。',happy:'6 本横线、3 本方格，2 倍关系完全正确！'},
{who:'grandpa',memo:'玩具铺的设计图纸',need:{longRuler:2,sketch:2,marker:4},answer:{longRuler:2,sketch:2,marker:4},budget:52,payment:100,text:'玩具铺要画大图纸：2 把 30cm 直尺、2 本素描本、4 支马克笔。别拿成短尺哦。预算 52 元，我付 100 元。',happy:'尺子的长度正合适，新玩具的图纸可以开工了！'}
]},
{promo:'bulk',stock:{stapler:3},orders:[
{who:'teacher',memo:'四份书写练习包',need:{pencil:12,line:4,eraser:4},answer:{pencil:12,line:4,eraser:4},bags:4,bagIds:['pencil','line','eraser'],budget:56,payment:100,text:'请分装 4 袋，每袋 3 支铅笔、1 本横线本、1 块橡皮。铅笔每 6 支减 3 元，别漏掉两组的优惠。预算 56 元，我付 100 元。',happy:'12 支铅笔刚好分成两组优惠，四袋也分好了！'},
{who:'azhe',memo:'黑笔和蓝笔的差',only:['black','blue','grid'],need:{grid:2},groupTotal:{ids:['black','blue'],count:7},diff:{a:'blue',b:'black',value:1},answer:{grid:2,black:3,blue:4},budget:40,payment:50,text:'除了 2 本方格本，我还要黑笔和蓝笔共 7 支，蓝笔比黑笔多 1 支，其他东西不要。各是几支？预算 40 元，我付 50 元。',happy:'黑笔 3 支、蓝笔 4 支，你把这个和差问题解开了！'},
{who:'grandma',memo:'花店订单装订工具',need:{stapler:2,staples:2,tape:1},answer:{stapler:2,staples:2,tape:1},requires:{stapler:'staples'},budget:35,payment:50,text:'花店要 2 台订书机，每台必须配 1 盒订书钉，再来 1 卷纸胶带。预算 35 元，我付 50 元。',happy:'两台订书机都有钉子用，订单再也不会散了！'},
{who:'zhou',memo:'总页数里的两种答案？',only:['line','grid'],min:{line:1,grid:1},pages:200,answer:{line:2,grid:2},budget:30,payment:50,text:'只买横线本和方格本，两种至少各 1 本，总页数必须正好 200 页。手册里写着：横线本 40 页，方格本 60 页。预算 30 元，我付 50 元。',happy:'2×40 + 2×60 = 200。不是凑价格，而是真的算了页数！'}
]},
{promo:'threshold',stock:{plan:8},orders:[
{who:'rain',memo:'科学社测量套装',need:{plan:2,compass:2,protractor:2},answer:{plan:2,compass:2,protractor:2},budget:40,payment:50,text:'科学社要 2 本计划本、2 副圆规、2 个量角器。商品满 40 元就能减 6 元，预算恰好 40 元。我付 50 元。',happy:'原价超了预算，但优惠后没有超，这才是真正要算的账！'},
{who:'xiaoyu',memo:'一打铅笔与资料袋',need:{pencil:12,plan:1,clip:2},answer:{pencil:12,plan:1,clip:2},multiple:{pencil:6},budget:40,payment:50,text:'“一打”就是 12 个。请给我一打铅笔、1 本计划本、2 个文件袋。铅笔数量也要能按 6 支一组分好。预算 40 元，我付 50 元。',happy:'一打换算成 12 支，满减也算对了！'},
{who:'coach',memo:'背包重量上限',need:{plan:2,sketch:2,blue:2},answer:{plan:2,sketch:2,blue:2},weight:850,budget:45,payment:50,text:'我要带 2 本计划本、2 本素描本、2 支蓝笔去训练营。所有商品总重量不能超过 850 克，预算 45 元。我付 50 元。',happy:'正好 820 克，数量和重量都过关！'},
{who:'zhou',memo:'计划本多一本',only:['plan','grid','black'],need:{black:5},catTotal:{book:5},diff:{a:'plan',b:'grid',value:1},answer:{plan:3,grid:2,black:5},budget:52,payment:100,text:'计划本和方格本共 5 本，计划本比方格本多 1 本；另要 5 支黑笔，不要别的商品。算出两种本子各几本。预算 52 元，我付 100 元。',happy:'3 本计划本、2 本方格本。先分和差，再算优惠，步骤很清楚！'}
]},
{promo:'percent',stock:{calc:3},orders:[
{who:'azhe',memo:'九折后的计算器订单',need:{calc:1,grid:1,black:2},answer:{calc:1,grid:1,black:2},budget:35,payment:50,text:'我要 1 台计算器、1 本方格本、2 支黑笔。今天全场九折，结果四舍五入到角。预算 35 元，我付 50 元。找零会用到角币哦。',happy:'31.5 元，一角都没有算错！'},
{who:'susu',memo:'画展着色工具',need:{crayon:1,watercolor:1,sketch:2},answer:{crayon:1,watercolor:1,sketch:2},budget:50,payment:50,text:'请配 1 盒彩铅、1 盒水彩笔和 2 本素描本。九折后不能超过 50 元，我付 50 元。',happy:'48.6 元，找零 1.4 元。你把元与角分得很清楚！'},
{who:'teacher',memo:'三份阅读计划礼包',need:{plan:3,marker:6,eraser:3},answer:{plan:3,marker:6,eraser:3},bags:3,bagIds:['plan','marker','eraser'],budget:60,payment:100,text:'平均分装 3 袋，每袋 1 本计划本、2 支马克笔、1 块橡皮。袋子的费用也参加九折。预算 60 元，我付 100 元。',happy:'连分装袋一起九折，59.4 元完全正确！'},
{who:'duoduo',memo:'刚好用完预算',only:['grid','crayon'],need:{crayon:1},catTotal:{book:5},exactSpend:45,answer:{grid:5,crayon:1},weight:1200,budget:45,payment:50,text:'只买方格本和 1 盒彩铅，本子正好 5 本，九折后要刚好付 45 元，总重量不能超过 1200 克。请找到数量。我付 50 元。',happy:'5 本方格本和 1 盒彩铅，正好 50 元再打九折！'}
]},
{promo:'choice',stock:{fountain:4},orders:[
{who:'li',memo:'四袋本笔套装',need:{line:4,black:4},answer:{line:4,black:4},bags:4,bagIds:['line','black'],bestDeal:true,budget:35,payment:50,text:'分装 4 袋，每袋 1 本横线本和 1 支黑笔。套装与满减只能选一种，请选实际付款最少的方案。预算 35 元，我付 50 元。',happy:'套装减 8 元，比满减划算；你还没有忘记 4 元袋费！'},
{who:'susu',memo:'笔多本少怎么选',need:{sketch:2,marker:8},answer:{sketch:2,marker:8},bestDeal:true,budget:58,payment:100,text:'我要 2 本素描本和 8 支马克笔。请比较套装与满 50 减 8，选付款最少的优惠。预算 58 元，我付 100 元。',happy:'只能凑 2 套，选满减更省。不是优惠名字好听就一定划算！'},
{who:'grandpa',memo:'钢笔不能忘了墨水',need:{fountain:2,ink:2,grid:2},answer:{fountain:2,ink:2,grid:2},requires:{fountain:'ink'},bestDeal:true,budget:56,payment:100,text:'请给我 2 支学生钢笔，每支配 1 瓶蓝黑墨水，再加 2 本方格本。选最省钱的优惠。预算 56 元，我付 100 元。',happy:'墨水配齐了，优惠也选对了，钢笔拿来就能用！'},
{who:'teacher',memo:'重量限制下的五袋文具',need:{grid:5,black:10,sketch:1},answer:{grid:5,black:10,sketch:1},bags:5,bagIds:['grid','black'],weight:1350,bestDeal:true,budget:72,payment:100,text:'先分 5 袋，每袋 1 本方格本、2 支黑笔；袋外再放 1 本素描本。商品总重最多 1350 克，选最省钱的优惠。预算 72 元，我付 100 元。',happy:'分装、重量、优惠三道关都通过了！'}
]},
{promo:'festival',stock:{plan:8,calc:2},orders:[
{who:'teacher',memo:'开店纪念五袋大礼包',need:{line:5,pencil:30,black:5,eraser:5},answer:{line:5,pencil:30,black:5,eraser:5},bags:5,bagIds:['line','pencil','black','eraser'],weight:1400,bestDeal:true,budget:96,payment:100,text:'最终练习：平均分 5 袋，每袋 1 本横线本、6 支铅笔、1 支黑笔、1 块橡皮。总重最多 1400 克。先算铅笔整组优惠，再选套装或满减，让总付款最少。预算 96 元，我付 100 元。',happy:'铅笔减 15 元，再选套装减 10 元，95 元一分不差！'},
{who:'zhou',memo:'倍数、和差与折扣总复习',only:['line','grid','black','blue','pencil'],catTotal:{book:6},ratio:{a:'line',b:'grid',num:2,den:1},groupTotal:{ids:['black','blue'],count:8},diff:{a:'blue',b:'black',value:2},need:{pencil:12},bestDeal:true,answer:{line:4,grid:2,blue:5,black:3,pencil:12},budget:70,payment:100,text:'横线本和方格本共 6 本，横线是方格的 2 倍；黑笔和蓝笔共 8 支，蓝笔比黑笔多 2 支；另外要 12 支铅笔，不要其他商品。先求数量，再选最省钱方案。预算 70 元，我付 100 元。',happy:'4、2、3、5、12，五个数量全对，优惠也选对了！'},
{who:'ji',memo:'季爷爷的最后一张账单',need:{plan:6,marker:12,pencil:12,calc:1},answer:{plan:6,marker:12,pencil:12,calc:1},bags:6,bagIds:['plan','marker'],weight:1400,bestDeal:true,budget:150,payment:200,text:'平均分 6 袋，每袋 1 本计划本和 2 支马克笔；袋外再加 12 支铅笔和 1 台计算器。商品总重最多 1400 克。铅笔先按整组减，再选择套装或满减，让付款最少。预算 150 元，我付 200 元。',happy:'148 元，找零 52 元。你已经能独立看店了！'},
{who:'grandpa',free:true,memo:'给自己的开学文具袋',text:'唐爷爷也回来啦！最后不设标准答案，挑一套你最想带去学校的文具，给它起个名字，收进作品集吧。',happy:'真正会管理文具店的人，也知道怎样为自己留一张干净的书桌。'}
]}
];
DAYS.forEach(d=>d.orders.forEach(o=>{o.promo=d.promo;}));
const INTRO=['亲爱的新店长：我要去各地搜集老文具，这七天，“星期三文具店”就交给你管理啦。','唐爷爷说，你已经会让玩具动起来。可文具店还有另一道难题：同一张订单里，常常藏着好几组数量。','先读懂原话，再配货。几袋相同礼物要把每袋数量乘袋数；“共几个、多几个、是几倍”则要先求出未知数量。','结账也不能只按标价：套装、整组、满减、九折，后期还有互斥优惠。最后，用最少张数或枚数完成找零。','每天的预订本可以查看后续订单和限量库存。缺货能花 5 金币急送一件。好了，在招牌上写下你的名字吧！'];
const LETTERS=[
'第一天顺利吗？明天马克笔、素描本和 30cm 直尺到货。套装优惠按“本子与笔类能凑几套”计算，不是看商品种类。',
'今天的数量谜题很有店长风范。明天纸胶带、订书机和订书钉到货；铅笔每 6 支组成一组优惠。',
'你已经会把页数也算进去了。明天计划本、文件袋、量角器和圆规到货，记得同时检查重量与满减。',
'满减要看折前商品小计，九折则要把分装袋也算进去。明天计算器、彩铅、水彩笔和调色盘到货。',
'角与元不要混。明天钢笔和蓝黑墨水到货，还要学习互斥优惠：不是每种优惠都能同时用。',
'明天我就回来啦。最后的订单会同时出现分装、重量、整组优惠和优惠选择。别急，在草稿纸上一步一步算。'
];
const RANKS=[{min:0,name:'见习收银员',desc:'每次复核账单，都会离答案更近一步。'},{min:45,name:'数量小侦探',desc:'你已经能找出话里藏着的份数与关系。'},{min:62,name:'精打细算店长',desc:'你不光会配货，还能兼顾重量、优惠与找零。'},{min:72,name:'星期三文具店店长',desc:'季爷爷说：这家店可以放心交给你了。'}];
const DECOR=[{id:'bunting',name:'纸飞机彩旗',icon:'🎏',cost:25,desc:'屋檐下挂一串折纸小旗'},{id:'board',name:'每周数学题',icon:'🪧',cost:35,desc:'门口立一块写着数量谜题的小黑板'},{id:'pots',name:'花店绿植',icon:'🪴',cost:45,desc:'外婆送来的两盆绿植'},{id:'lights',name:'阅读暖灯',icon:'💡',cost:55,desc:'傍晚照亮窗边的书桌'},{id:'bell',name:'门铃',icon:'🔔',cost:65,desc:'客人进门时叮铃一声'},{id:'cat',name:'店猫橡皮',icon:'🐱',cost:90,desc:'一只喜欢趴在作业本旁的橘猫'}];
const RANDOM_BANK={who:['azhe','duoduo','teacher','xiaokui','susu','li','zhou','xiaoyu','rain','coach','grandma','grandpa','aunt'],to:['开学准备','社团活动','生日礼物','班级分享','家庭书桌','周末阅读','科学实验']};
