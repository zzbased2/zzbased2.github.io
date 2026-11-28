// 星期四玩具铺 · 游戏数据
const CATS = { body:'机身', power:'动力', gear:'传动', battery:'电池', shell:'外观' };
const DIRECTIONS = { forward:'向前', reverse:'向后' };
const SOURCES = { manual:'不用电池', electric:'电动' };

// travel：输出轴每转一圈前进的距离（厘米）；noise：机身本身的噪音
const BODIES = [
  { id:'car', cat:'body', name:'迷你小车', price:12, travel:12, noise:1, unlock:1, fact:'车轮每转一圈，走过的距离就是车轮的周长。这辆小车的轮子一圈正好走 12 厘米。' },
  { id:'boat', cat:'body', name:'发条小船', price:16, travel:8, noise:0, unlock:1, fact:'螺旋桨转一圈，小船在测试水槽里前进 8 厘米。真正的船还会受到水流影响。' },
  { id:'duck', cat:'body', name:'拉拉鸭', price:18, travel:16, noise:1, unlock:2, fact:'大轮子一圈走 16 厘米。鸭子的脚掌会跟着轮子一摆一摆，所以比小船多一点声音。' },
  { id:'rover', cat:'body', name:'星球探测车', price:22, travel:10, noise:2, unlock:4, fact:'六个轮子让它能爬过障碍。测试台上，输出轴每转一圈，探测车前进 10 厘米。' },
  { id:'robot', cat:'body', name:'履带机器人', price:24, travel:6, noise:2, unlock:5, fact:'履带不打滑时，机器人每转一圈前进 6 厘米。它的转向灯会跟着运动方向改变。' }
];

// manual：拉绳或发条，无需电池；electric：必须配电池。life 是分钟，draw 是每分钟耗电量
const POWERS = [
  { id:'pull', cat:'power', name:'拉绳动力', price:3, type:'manual', rpm:45, life:2, noise:0, unlock:1, fact:'拉一次绳子能转动 2 分钟，输出轴每分钟转 45 圈。结构简单，但要反复拉动。' },
  { id:'spring', cat:'power', name:'金属发条', price:6, type:'manual', rpm:60, life:6, noise:1, unlock:1, fact:'上满发条能转动 6 分钟，每分钟 60 圈。发条储存的是弹性势能。' },
  { id:'quiet', cat:'power', name:'静音电机', price:10, type:'electric', rpm:60, draw:5, noise:1, unlock:2, fact:'转速和金属发条相同，但只要有电就能一直工作。每分钟消耗 5 格电。' },
  { id:'fast', cat:'power', name:'高速电机', price:12, type:'electric', rpm:120, draw:10, noise:3, unlock:3, fact:'转速快，耗电和噪音也更大。每分钟转 120 圈，消耗 10 格电。' },
  { id:'efficient', cat:'power', name:'节能电机', price:14, type:'electric', rpm:90, draw:4, noise:0, unlock:4, fact:'用更低的耗电换取合适转速。每分钟转 90 圈，只消耗 4 格电，而且几乎无声。' },
  { id:'turbo', cat:'power', name:'涡轮电机', price:16, type:'electric', rpm:180, draw:15, noise:4, unlock:6, fact:'为竞速玩具设计，每分钟转 180 圈，但每分钟要消耗 15 格电。' }
];

// ratio：齿轮比；reverse：外啮合齿轮反转方向，皮带传动保持方向
const GEARS = [
  { id:'direct', cat:'gear', name:'直轴 1:1', price:2, ratio:1, reverse:false, noise:0, unlock:1, desc:'转速 ×1，方向不变', fact:'动力直接连到输出轴，不改变速度和方向。' },
  { id:'half', cat:'gear', name:'减速齿轮 1:2', price:3, ratio:.5, reverse:true, noise:0, unlock:1, desc:'转速 ×1/2，反转', fact:'12 齿小齿轮带动 24 齿大齿轮。小轮转两圈，大轮转一圈，方向相反。' },
  { id:'double', cat:'gear', name:'加速齿轮 2:1', price:4, ratio:2, reverse:true, noise:1, unlock:1, desc:'转速 ×2，反转', fact:'24 齿大齿轮带动 12 齿小齿轮。大轮转一圈，小轮转两圈，方向相反。' },
  { id:'beltHalf', cat:'gear', name:'减速皮带 1:2', price:4, ratio:.5, reverse:false, noise:0, unlock:2, desc:'转速 ×1/2，不变向', fact:'皮带轮也能减速，但两个轮子朝同一个方向转动。' },
  { id:'third', cat:'gear', name:'减速齿轮 1:3', price:3, ratio:1/3, reverse:true, noise:0, unlock:3, desc:'转速 ×1/3，反转', fact:'12 齿齿轮带动 36 齿齿轮。转三圈才换来一圈，速度慢下来，力气却更大。' },
  { id:'beltDouble', cat:'gear', name:'加速皮带 2:1', price:5, ratio:2, reverse:false, noise:0, unlock:4, desc:'转速 ×2，不变向', fact:'大皮带轮带动小皮带轮，速度加倍，方向不变。' },
  { id:'twoThirds', cat:'gear', name:'调速齿轮 2:3', price:4, ratio:2/3, reverse:true, noise:0, unlock:5, desc:'转速 ×2/3，反转', fact:'18 齿齿轮带动 27 齿齿轮，输出转速是原来的三分之二。' },
  { id:'triple', cat:'gear', name:'加速齿轮 3:1', price:6, ratio:3, reverse:true, noise:2, unlock:5, desc:'转速 ×3，反转', fact:'36 齿齿轮带动 12 齿齿轮，输出速度变为三倍，噪音也更明显。' },
  { id:'beltThird', cat:'gear', name:'减速皮带 1:3', price:5, ratio:1/3, reverse:false, noise:0, unlock:6, desc:'转速 ×1/3，不变向', fact:'大小皮带轮让速度变为三分之一，同时保持转动方向。' }
];

const BATTERIES = [
  { id:'none', cat:'battery', name:'不装电池', price:0, cap:0, small:false, unlock:1, fact:'拉绳和发条不需要电池。电机没有电池就无法转动。' },
  { id:'button', cat:'battery', name:'纽扣电池', price:2, cap:15, small:true, unlock:3, fact:'只有 15 格电，小巧便宜，但容易误吞，不能给三岁以下儿童的玩具使用。' },
  { id:'aa', cat:'battery', name:'安全电池盒', price:4, cap:40, small:false, unlock:2, fact:'有 40 格电，电池盒带螺丝锁，更适合儿童玩具。' },
  { id:'recharge', cat:'battery', name:'充电电池组', price:9, cap:80, small:false, unlock:4, fact:'有 80 格电，可以反复充电。续航 = 电量 ÷ 电机每分钟耗电量。' }
];

const SHELLS = [
  { id:'plain', cat:'shell', name:'原木外观', price:0, small:false, mood:'自然', main:'#ef9c65', accent:'#fff1c9', unlock:1, fact:'保留木头原来的颜色，轻巧、环保，也最省钱。' },
  { id:'star', cat:'shell', name:'星光贴纸', price:3, small:false, mood:'梦想', main:'#8586c9', accent:'#ffe18a', unlock:1, fact:'哑光贴纸不会有小零件脱落，适合喜欢星空的孩子。' },
  { id:'flower', cat:'shell', name:'花语涂装', price:3, small:false, mood:'温柔', main:'#e99aaf', accent:'#fff2c7', unlock:2, fact:'外婆从花店送来的设计：每一片花瓣都代表一句祝福。' },
  { id:'blink', cat:'shell', name:'悬浮亮片', price:2, small:true, mood:'热闹', main:'#e67f77', accent:'#fff2a8', unlock:3, fact:'亮片没有固定在外壳里，可能脱落，三岁以下儿童的玩具不能使用。' },
  { id:'rocket', cat:'shell', name:'火箭涂装', price:5, small:false, mood:'冒险', main:'#68a8c9', accent:'#fff4db', unlock:3, fact:'一整块环保喷漆外壳，没有可脱落的小装饰。' },
  { id:'camo', cat:'shell', name:'森林涂装', price:4, small:false, mood:'勇敢', main:'#79a779', accent:'#e8e0a5', unlock:4, fact:'灵感来自探测车穿行过的森林。' },
  { id:'royal', cat:'shell', name:'冠军金涂装', price:6, small:false, mood:'隆重', main:'#d6a94f', accent:'#fff0b8', unlock:5, fact:'不是真金，但能在灯光下闪出冠军一样的光芒。' }
];
const PARTS = [...BODIES, ...POWERS, ...GEARS, ...BATTERIES, ...SHELLS];

const PEOPLE = {
  grandpa:{ name:'唐爷爷', avatar:'👨‍🔧', role:'星期四玩具铺的老发明家' },
  grandma:{ name:'花店外婆', avatar:'👵', role:'隔壁星期天花店的老店主' },
  aunt:{ name:'小麦姑姑', avatar:'👩‍🍳', role:'星期六蛋糕房的主人' },
  azhe:{ name:'阿哲', avatar:'👦', role:'喜欢赛车的六年级男生' },
  tangtang:{ name:'糖糖', avatar:'👧', role:'合唱团成员，喜欢小船' },
  xiaokui:{ name:'小葵', avatar:'👧', role:'学校长跑健将' },
  li:{ name:'李阿姨', avatar:'👩', role:'带着两岁的儿子来买玩具' },
  coach:{ name:'高教练', avatar:'🧑‍🦱', role:'少年篮球队教练' },
  painter:{ name:'方阿姨', avatar:'👩‍🎨', role:'正在筹备机械画展' },
  postman:{ name:'老邮递员', avatar:'🧔', role:'退休后喜欢研究模型' },
  susu:{ name:'苏苏学姐', avatar:'👩‍🎤', role:'美术社社长' },
  zhou:{ name:'周爷爷', avatar:'👴', role:'退休数学老师，爱出谜题' },
  teacher:{ name:'林老师', avatar:'👩‍🏫', role:'五年级班主任' },
  ahe:{ name:'阿禾', avatar:'🧒', role:'小小环保志愿者' }
};

// speed 单位为厘米/秒；life 为最低续航分钟；noise 为允许的最大噪音；safe=true 时小零件会直接判不合格
const DAYS = [
  { stock:{ double:1 }, orders:[
    { who:'azhe', memo:'跑道上的小车', kind:'car', speed:[9,9], direction:'forward', source:'manual', noise:2, budget:20, skin:'star', text:'我想要一辆不用电池的小车。它在 8 秒里正好跑完 72 厘米，就一直向前，别倒着跑。我只有 20 元。若能像星星一样好看就更好啦！', happy:'每秒 9 厘米，方向也没错！它就像一颗往前冲的星星！' },
    { who:'tangtang', memo:'会倒退的小船', kind:'boat', speed:[3,3], direction:'reverse', source:'manual', life:2, budget:25, text:'合唱团要演《纸船漂流记》，需要一艘拉绳或上发条的小船。它要在 4 秒里倒退 12 厘米，至少坚持 2 分钟。预算 25 元。', happy:'它慢慢退到幕布后面的样子，和舞台上设计的一模一样！' },
    { who:'xiaokui', memo:'冲回起点的快车', kind:'car', speed:[24,24], direction:'reverse', source:'manual', noise:3, budget:30, text:'训练结束了，我想让小车把接力棒送回来：5 秒倒退 120 厘米，不用电池，声音不超过 3 格。30 元以内能做到吗？', happy:'好快！它真的倒着冲回来了，连教练都看呆了！' }
  ] },
  { stock:{ quiet:2, aa:2, beltHalf:1 }, orders:[
    { who:'grandma', memo:'花店巡游鸭', kind:'duck', speed:[8,8], direction:'forward', source:'manual', noise:3, budget:32, skin:'flower', text:'花店要做橱窗巡游，我想要一只上发条的鸭子：6 秒向前走 48 厘米，声音不超过 3 格。最好用花语涂装，预算 32 元。', happy:'它走过花架的时候，就像一束会走路的花！' },
    { who:'li', memo:'安静的电动车', kind:'car', speed:[12,12], direction:'forward', source:'electric', life:8, noise:2, budget:35, text:'儿子晚上只能在客厅玩一会儿。请做一辆电动车，5 秒前进 60 厘米，一次至少能玩 8 分钟，噪音别超过 2 格，35 元以内。', happy:'又快又安静，孩子睡觉以后我也敢收拾它了。' },
    { who:'coach', memo:'篮球馆的运球队小船', kind:'boat', speed:[16,16], direction:'reverse', source:'electric', life:6, noise:3, budget:40, text:'别笑，我们的战术模型是一艘电动小船！它要在 3 秒里倒退 48 厘米，至少运行 6 分钟，声音不超过 3 格。40 元预算。', happy:'速度和方向都像战术板上演示的一样，队员们一下就懂了！' }
  ] },
  { stock:{ fast:1, third:2, button:2 }, orders:[
    { who:'painter', memo:'画展上的慢车', kind:'car', speed:[6,6], direction:'forward', source:'electric', life:3, noise:2, budget:32, skin:'rocket', text:'我的机械画展需要一辆慢慢前行的电动车：10 秒走 60 厘米，至少运行 3 分钟，声音不超过 2 格。32 元以内，最好像一枚小火箭。', happy:'它慢慢爬过画布前面，像真的在太空里巡航！' },
    { who:'li', memo:'给两岁弟弟的小船', kind:'boat', speed:[8,8], direction:'forward', source:'electric', life:6, noise:2, safe:true, budget:35, text:'这次是给我两岁的小儿子玩：电动小船 10 秒前进 80 厘米，至少运行 6 分钟，声音不超过 2 格。请一定注意，他还不到三岁，玩具不能带任何容易脱落的小零件。预算 35 元。', happy:'电池盒也锁得好好的，没有细小零件，我终于能放心让他玩了。' },
    { who:'azhe', memo:'极速倒退鸭', kind:'duck', speed:[64,64], direction:'reverse', source:'electric', life:1.5, noise:5, budget:45, text:'别问鸭子为什么能这么快！我要一只电动车鸭，2 秒倒退 128 厘米，至少运行 1 分 30 秒，声音不超过 5 格。预算 45 元。', happy:'这哪里是鸭子，这是黄色闪电！' },
    { who:'zhou', memo:'反向时钟演示车', kind:'car', speed:[4,4], direction:'reverse', source:'electric', life:3, noise:2, budget:32, text:'我要给学生演示反方向运动。电动车每秒倒退 4 厘米，至少运行 3 分钟，声音不超过 2 格，预算 32 元。先想清楚：减速以后方向会怎样？', happy:'每分钟 4 厘米……不对，是每秒！你的单位没弄错，很好。' }
  ] },
  { stock:{ efficient:3, recharge:2, beltDouble:1 }, orders:[
    { who:'susu', memo:'星球展探测车', kind:'rover', speed:[15,15], direction:'forward', source:'electric', life:20, noise:3, budget:60, skin:'star', text:'美术社要做“星球的一天”。探测车 4 秒前进 60 厘米，电动，至少连续工作 20 分钟，噪音不超过 3 格。60 元预算，最好带星光。', happy:'它慢慢走过蓝色星球的布景，整个展台都活过来了！' },
    { who:'aunt', memo:'蛋糕房的送盘船', kind:'boat', speed:[24,24], direction:'forward', source:'electric', life:8, noise:1, budget:50, text:'蛋糕房在水槽边办活动，需要一艘电动小船：2 秒前进 48 厘米，至少运行 8 分钟，而且客人要聊天，噪音最多 1 格。预算 50 元。', happy:'一点声音都没有，蛋糕房又多了一个好帮手！' },
    { who:'grandma', memo:'花店夜巡鸭', kind:'duck', speed:[8,8], direction:'forward', source:'electric', life:16, noise:2, budget:50, skin:'flower', text:'花店晚上要展示“会回家的鸭子”：电动，5 秒前进 40 厘米，至少运行 16 分钟，噪音不超过 2 格。花语涂装最配我的店。50 元以内。', happy:'这下它不用上发条，也能陪我在花店里走好久啦。' },
    { who:'postman', memo:'倒退巡检探测车', kind:'rover', speed:[30,30], direction:'reverse', source:'electric', life:8, noise:4, budget:55, text:'我做了个邮局模型，需要一辆电动探测车倒车巡检：2 秒倒退 60 厘米，至少工作 8 分钟，噪音不超过 4 格。预算 55 元。', happy:'每个邮箱都检查到了，倒着走也不撞墙！' }
  ] },
  { stock:{ efficient:2, triple:1, beltDouble:1 }, orders:[
    { who:'ahe', memo:'环保巡游机器人', kind:'robot', speed:[12,12], direction:'forward', source:'manual', noise:4, budget:42, skin:'camo', text:'环保巡游不用电池！请让机器人在 5 秒里前进 60 厘米，声音不超过 4 格。42 元以内，森林涂装最符合主题。', happy:'不上电池也能走，大家都围着它看齿轮呢！' },
    { who:'zhou', memo:'节能长续航电动车', kind:'car', speed:[18,18], direction:'forward', source:'electric', life:20, noise:1, budget:50, text:'这次要把转速和轮距都算进去：电动车 4 秒前进 72 厘米，至少运行 20 分钟，噪音最多 1 格，预算 50 元。哪种电机既省电又够快？', happy:'每秒 18 厘米，还足足能运行 20 分钟，计算完全正确！' },
    { who:'azhe', memo:'冠军倒退机器人', kind:'robot', speed:[36,36], direction:'reverse', source:'electric', life:4, noise:7, budget:55, skin:'royal', text:'机器人挑战赛最后一项：电动，2 秒倒退 72 厘米，至少运行 4 分钟，噪音不超过 7 格。预算 55 元，我想要冠军金！', happy:'它倒着冲过终点，金色外壳一闪，真的像冠军！' },
    { who:'tangtang', memo:'舞台慢速小船', kind:'boat', speed:[4,4], direction:'forward', source:'electric', life:8, noise:1, budget:42, text:'正式演出要慢一点：电动小船 15 秒前进 60 厘米，至少运行 8 分钟，声音不超过 1 格。42 元预算。慢慢走，但别改变方向。', happy:'它刚好在唱到最后一句时到达舞台中央！' }
  ] },
  { stock:{ turbo:1, recharge:2, beltThird:1 }, orders:[
    { who:'coach', memo:'决赛高速探测车', kind:'rover', speed:[60,60], direction:'reverse', source:'electric', life:1, noise:7, budget:55, text:'决赛要用车把战术牌送回来：电动探测车每秒倒退 60 厘米，运行 1 分钟就够，噪音最多 7 格，预算 55 元。速度优先！', happy:'一眨眼就回来了！这速度配得上决赛！' },
    { who:'teacher', memo:'课堂长续航机器人', kind:'robot', speed:[9,9], direction:'forward', source:'electric', life:20, noise:3, budget:60, text:'科学课要完整演示一节课：电动机器人 4 秒前进 36 厘米，至少运行 20 分钟，噪音不超过 3 格，预算 60 元。', happy:'整节课它都稳稳地走，孩子们终于看懂转速和距离的关系了。' },
    { who:'painter', memo:'静音巡游鸭', kind:'duck', speed:[8,8], direction:'forward', source:'electric', life:20, noise:2, budget:50, text:'闭展时，让电动鸭子绕展台慢慢走：5 秒前进 40 厘米，至少运行 20 分钟，噪音不超过 2 格，50 元以内。', happy:'它走完最后一圈，画展就圆满结束了。' },
    { who:'grandma', memo:'花店倒车送肥车', kind:'car', speed:[12,12], direction:'reverse', source:'electric', life:8, noise:3, budget:40, skin:'flower', text:'花架后面太窄，小车只能倒着进去：电动，5 秒倒退 60 厘米，至少运行 8 分钟，噪音不超过 3 格，预算 40 元。', happy:'以后给最里面的花浇水，就方便多啦！' }
  ] },
  { stock:{ efficient:2, recharge:2, beltDouble:1, triple:1 }, orders:[
    { who:'li', memo:'两个孩子的毕业礼物', kind:'robot', speed:[18,18], direction:'forward', source:'electric', life:20, noise:3, safe:true, budget:65, skin:'star', text:'哥哥和两岁的弟弟会一起玩这个机器人：电动，2 秒前进 36 厘米，至少运行 20 分钟，噪音不超过 3 格。弟弟还不到三岁，全机都不能有细小零件。预算 65 元，最好是星光外观。', happy:'哥哥能研究齿轮，弟弟也能安全地玩，这件礼物两个人都喜欢！' },
    { who:'grandpa', free:false, memo:'唐爷爷的最终考题', kind:'rover', speed:[45,45], direction:'reverse', source:'electric', life:10, noise:5, budget:60, skin:'royal', text:'我还没回来，但先给你最后一道题：电动探测车 2 秒倒退 90 厘米，至少运行 10 分钟，噪音不超过 5 格，预算 60 元。速度、方向、续航，一个都别漏！', happy:'完全正确！你已经不是照图纸组装，而是真正会设计了。' },
    { who:'grandpa', free:true, memo:'给自己做一件玩具', text:'我回来啦！这七天你解决了这么多机械谜题。最后一张工作台留给你：不看订单，不限预算，做一件你最想玩的玩具吧。', happy:'会动的不只是玩具，还有你的好奇心。' }
  ] }
];

const INTRO = [
  '亲爱的小发明家：我要去外地参加玩具设计展，这七天，“星期四玩具铺”就交给你啦。',
  '花店教会你读懂心意，蛋糕房教会你算清食材。这一次，客人的话里还藏着运动、机械和数字。',
  '一辆玩具该多快？朝哪个方向？能运行多久？会不会太吵？三岁以下孩子玩的玩具，又能不能装纽扣电池？',
  '工作台会显示你组装后的真实速度、方向、续航和噪音。机械手册里写着公式与每个零件的秘密。',
  '每天先看看预订本。某些稀有零件限量供应，交给客人的玩具会把零件用掉。好了，在招牌上写下你的名字吧！'
];
const LETTERS = [
  { text:'第一天顺利吗？记住：速度先算“路程 ÷ 时间”，外啮合齿轮会改变方向。明天静音电机、安全电池盒、减速皮带和拉拉鸭就到货了。', unlock:['duck','quiet','aa','beltHalf','flower'] },
  { text:'今天的客人要求“电动”时，只选电机还不够，电池也必须配对。明天高速电机、纽扣电池、1:3 减速齿轮和两种新外观会到。纽扣电池很小，要留心年龄！', unlock:['fast','button','third','blink','rocket'] },
  { text:'设计不是零件越贵越好，而是要刚好适合。明天节能电机、充电电池组、加速皮带、探测车和森林涂装着陆。它们能解决更难的续航题。', unlock:['rover','efficient','recharge','beltDouble','camo'] },
  { text:'展厅里的机器鱼得了奖，因为设计师把每个细节都想到了。明天履带机器人、2:3 调速齿轮、3:1 加速齿轮和冠军金涂装到货。', unlock:['robot','twoThirds','triple','royal'] },
  { text:'如果一道题卡住，把工作台当成草稿纸：先固定机身和动力，再试齿轮，最后检查电池。明天涡轮电机和 1:3 减速皮带到货。', unlock:['turbo','beltThird'] },
  { text:'明天我就回来啦！听说蛋糕房和花店都收到了你做的玩具。最后一张订单别紧张，把这几天学会的东西都用上就好。', unlock:[] }
];
const RANKS = [
  { min:0, name:'见习装配员', desc:'每次拆开重装，都会离答案更近一步。' },
  { min:50, name:'机械小侦探', desc:'你已经能找到话里藏着的数字和方向。' },
  { min:63, name:'贴心玩具设计师', desc:'你的玩具不但会动，还真正适合使用它的人。' },
  { min:72, name:'星期四玩具铺店长', desc:'唐爷爷说：这家店可以放心交给你了。' }
];
const DECOR = [
  { id:'bunting', name:'齿轮彩旗', icon:'🎏', cost:25, desc:'屋檐下挂一串齿轮形小旗子' },
  { id:'board', name:'小黑板公式', icon:'🪧', cost:35, desc:'门口立一块写着今日机械题的小黑板' },
  { id:'pots', name:'花店盆栽', icon:'🪴', cost:45, desc:'外婆送来的两盆绿植' },
  { id:'lights', name:'工作台暖灯', icon:'💡', cost:55, desc:'傍晚点亮一串温暖的小灯' },
  { id:'bell', name:'门铃', icon:'🔔', cost:65, desc:'客人进门时叮铃一声' },
  { id:'cat', name:'店猫扳手', icon:'🐱', cost:90, desc:'一只喜欢睡在零件盒旁的橘猫' }
];
const RANDOM_BANK = {
  who:['azhe','tangtang','xiaokui','li','coach','painter','postman','susu','zhou','teacher','ahe','grandma','aunt'],
  to:['科学课演示','生日会比赛','花店橱窗','舞台表演','模型小镇','机械画展','周末亲子活动']
};
