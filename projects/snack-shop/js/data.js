// 星期一零食铺 · 游戏数据
const ALLERGENS = {
  peanut: { name: '花生', icon: '🥜' },
  milk: { name: '牛奶', icon: '🥛' },
  wheat: { name: '小麦', icon: '🌾' },
  soy: { name: '大豆', icon: '🫘' },
  egg: { name: '鸡蛋', icon: '🥚' }
};

const CATS = { salty: '解馋区', sweet: '甜嘴区', drink: '饮料区', bulk: '散称区' };

// cat: salty/sweet/drink/bulk；price 单价（散称区为每 50 克的单价）；al 过敏原；tags: spicy 辣 / meat 荤 / cold 冰的；unit 量词；unlock 第几天上架
const ITEMS = [
  { id: 'noodles', cat: 'salty', name: '干脆面', price: 2, al: ['wheat'], unit: '包', unlock: 1,
    fact: '干脆面是先把面饼油炸到脱水，再配上粉包。捏碎了摇一摇，是很多妈妈的童年吃法。' },
  { id: 'chips', cat: 'salty', name: '薯片', price: 4, al: [], unit: '袋', unlock: 1,
    fact: '一袋薯片里差不多有一半的体积是氮气。它不是充数，而是垫在薯片中间，防止脆片被压碎。' },
  { id: 'latiao', cat: 'salty', name: '辣条', price: 3, al: ['wheat'], tags: ['spicy'], unit: '包', unlock: 1,
    fact: '辣条的面筋来自小麦蛋白。辣的感觉其实不是味觉，而是辣椒素碰到神经产生的“烫”的信号。' },
  { id: 'seaweed', cat: 'salty', name: '海苔', price: 3, al: [], unit: '包', unlock: 3,
    fact: '海苔就是压成薄片的紫菜。紫菜长在海里的礁石上，收上来烤干，一点糖不用加也有鲜味。' },
  { id: 'fishcracker', cat: 'salty', name: '小鱼饼', price: 3.5, al: ['wheat', 'egg'], tags: ['meat'], unit: '袋', unlock: 2,
    fact: '小鱼饼是用小鱼磨成鱼糜重新塑形的。真鱼肉看不见了，但吃鱼过敏的人一样要当心。' },
  { id: 'guoba', cat: 'salty', name: '锅巴', price: 3.5, al: [], unit: '袋', unlock: 4,
    fact: '锅巴是米饭在锅底结的脆壳。古时候人们发现它又香又脆，干脆专门做成零食，还给它起名“金脆”。' },

  { id: 'gummy', cat: 'sweet', name: '软糖', price: 4, al: [], unit: '包', unlock: 1,
    fact: '软糖软软弹弹，靠的是明胶或果胶。果胶就藏在水果皮里，煮果酱时是它让果酱变稠。' },
  { id: 'milkcandy', cat: 'sweet', name: '奶糖', price: 5, al: ['milk', 'soy'], unit: '袋', unlock: 1,
    fact: '奶糖嚼着不粘牙又有奶香，秘密是加了炼乳和植物油。它不仅含奶，还常常含大豆卵磷脂。' },
  { id: 'peanutbrittle', cat: 'sweet', name: '花生糖', price: 4, al: ['peanut'], unit: '包', unlock: 2,
    fact: '花生糖是糖浆裹着烤花生压成的板。花生蛋白和糖一起加热发生的“美拉德反应”，让它香得特别浓。' },
  { id: 'choco', cat: 'sweet', name: '巧克力', price: 6, al: ['milk', 'soy'], unit: '块', unlock: 1,
    fact: '可可豆天然很苦，巧克力里的甜几乎全来自加的糖；顺滑的口感靠可可脂和一点点大豆卵磷脂。' },
  { id: 'cracker', cat: 'sweet', name: '苏打饼干', price: 4, al: ['wheat'], unit: '包', unlock: 1,
    fact: '苏打饼干里加了小苏打，烤的时候冒出的二氧化碳让它一层一层的。它的钠含量不低，不能当饭吃。' },
  { id: 'roll', cat: 'sweet', name: '蛋糕卷', price: 6, al: ['egg', 'milk', 'wheat'], unit: '盒', unlock: 2,
    fact: '蛋糕卷要靠鸡蛋打发出的气泡撑起来，奶油馅里有牛奶。鸡蛋、牛奶、小麦，它一样都不少。' },
  { id: 'jelly', cat: 'sweet', name: '果冻', price: 3, al: [], unit: '个', unlock: 1,
    fact: '果冻里的海藻提取物遇到钙会变弹。吃果冻要小口，一口气吸整颗有呛住的危险，小朋友要特别注意。' },
  { id: 'haw', cat: 'sweet', name: '山楂片', price: 3.5, al: [], unit: '包', unlock: 3,
    fact: '山楂含很多有机酸，饭前吃会觉得饿，就是它在“开胃”。山楂片里其实加了不少糖来压酸味。' },
  { id: 'icecream', cat: 'sweet', name: '雪糕', price: 5, al: ['milk'], tags: ['cold'], unit: '支', unlock: 2,
    fact: '雪糕的奶香来自奶粉和黄油。冰晶越小越细腻，工厂会一边冻一边搅，把冰晶搅得比头发丝还细。' },
  { id: 'popsicle', cat: 'sweet', name: '冰棒', price: 3, al: [], tags: ['cold'], unit: '支', unlock: 3,
    fact: '冰棒是糖水冻出来的，里面没有奶。不能喝牛奶的人一般也能吃，但买之前要先看看配料表。' },

  { id: 'soda', cat: 'drink', name: '汽水', price: 3, al: [], unit: '瓶', unlock: 1,
    fact: '汽水里的气泡是被高压压进水里的二氧化碳。开瓶时压力突然变小，气体跑出来，就“呲”的一声。' },
  { id: 'oj', cat: 'drink', name: '橙汁', price: 5, al: [], unit: '盒', unlock: 1,
    fact: '橙汁的维生素C怕光怕热，所以装在不透光的纸盒里。榨好后放三天，维C可能少掉一半。' },
  { id: 'yogurt', cat: 'drink', name: '酸奶', price: 6, al: ['milk'], unit: '瓶', unlock: 1,
    fact: '酸奶是乳酸菌把牛奶里的乳糖“吃掉”一部分做成的。有些乳糖不耐的人喝酸奶反而没事。' },
  { id: 'milk', cat: 'drink', name: '纯牛奶', price: 5.5, al: ['milk'], unit: '盒', unlock: 1,
    fact: '牛奶盒里垫着铝箔，是为了挡光：牛奶见了光会产生“纸盒味”，味道就变了。' },
  { id: 'soymilk', cat: 'drink', name: '豆奶', price: 4, al: ['soy'], unit: '盒', unlock: 1,
    fact: '豆奶是大豆磨浆做的。大豆蛋白和牛奶蛋白一样是完全蛋白，所以它常被叫“植物奶”。' },
  { id: 'lemontea', cat: 'drink', name: '柠檬茶', price: 5, al: [], unit: '瓶', unlock: 2,
    fact: '柠檬皮的薄皮里含有柠檬烯，闻起来清新，但苦味也来自皮。所以泡柠檬茶别把皮泡太久。' },
  { id: 'tea', cat: 'drink', name: '无糖茶', price: 6, al: [], unit: '瓶', unlock: 4,
    fact: '无糖茶的“回甘”来自茶多酚。国家标准里每 100 毫升糖不超过 0.5 克才能标“无糖”。' },
  { id: 'sports', cat: 'drink', name: '运动饮料', price: 5, al: [], unit: '瓶', unlock: 3,
    fact: '运动饮料里有电解质，补的是随汗流失的盐分。不出大汗的时候喝，反而多摄入了盐和糖。' },
  { id: 'water', cat: 'drink', name: '矿泉水', price: 2, al: [], unit: '瓶', unlock: 1,
    fact: '矿泉水至少要有一种矿物盐达到标准值才能叫“矿泉水”。它和纯净水不一样，纯净水几乎什么都没有。' },

  { id: 'plum', cat: 'bulk', name: '话梅', price: 2, al: [], unit: '份', per: '50 克', unlock: 3,
    fact: '话梅要经过盐腌、晒干、糖渍好多道工序，一颗梅子从青到能吃要小半年。' },
  { id: 'raisin', cat: 'bulk', name: '葡萄干', price: 1.5, al: [], unit: '份', per: '50 克', unlock: 5,
    fact: '葡萄干是在荫房里阴干的：热风穿过葡萄，水分慢慢跑掉，甜味全都留了下来。' },
  { id: 'nutmix', cat: 'bulk', name: '每日坚果', price: 3.5, al: ['peanut'], unit: '份', per: '50 克', unlock: 5,
    fact: '坚果的油脂里大部分是不饱和脂肪，适量吃对心血管好，但一次一大袋照样会长胖。' },
  { id: 'jerky', cat: 'bulk', name: '牛肉干', price: 4, al: ['soy'], tags: ['meat'], unit: '份', per: '50 克', unlock: 4,
    fact: '牛肉干是把牛肉腌制后烘干的，三斤鲜肉才能烘出一斤肉干，所以它比鲜牛肉贵得多。' },
  { id: 'porkjerky', cat: 'bulk', name: '猪肉脯', price: 4.5, al: ['soy'], tags: ['meat'], unit: '份', per: '50 克', unlock: 5,
    fact: '猪肉脯薄得透光，是摊在竹筛上烤出来的。好吃的关键是烤前刷的蜂蜜和酱油。' }
];

// 组合要求：购物袋里只要有其中任意一样就算有
const GROUPS = {
  spicy: { name: '辣的', ids: ['latiao'] },
  meat: { name: '荤零食', ids: ['fishcracker', 'jerky', 'porkjerky'] },
  sweetAll: { name: '甜嘴零食', ids: ['gummy', 'milkcandy', 'peanutbrittle', 'choco', 'cracker', 'roll', 'jelly', 'haw', 'icecream', 'popsicle'] },
  saltySnack: { name: '解馋零食', ids: ['noodles', 'chips', 'latiao', 'seaweed', 'fishcracker', 'guoba'] },
  coldOnes: { name: '冰品', ids: ['icecream', 'popsicle'] },
  sugarfree: { name: '无糖饮料', ids: ['tea', 'water'] },
  sodaPop: { name: '碳酸汽水', ids: ['soda'] },
  milkOnes: { name: '含奶的', ids: ['yogurt', 'milk', 'milkcandy', 'choco', 'roll', 'icecream'] },
  nutOnes: { name: '含花生坚果的', ids: ['peanutbrittle', 'nutmix'] }
};

// 每日促销牌：half 同款第二件半价 / off20 八折 / save 整单满 full 减 cut（下标 = 第几天 - 1）
const DEALS = [
  [],
  [{ id: 'chips', type: 'half' }],
  [{ id: 'soda', type: 'off20' }],
  [{ id: 'yogurt', type: 'half' }, { type: 'save', full: 25, cut: 4 }],
  [],
  [{ id: 'sports', type: 'off20' }, { type: 'save', full: 30, cut: 5 }],
  []
];

const PEOPLE = {
  lizi: { name: '栗子姐姐', avatar: '👩‍🦰', role: '星期一零食铺的主人' },
  tangtang: { name: '糖糖', avatar: '👧', role: '同班同学，合唱团的' },
  zhou: { name: '周爷爷', avatar: '👴', role: '退休的数学老师' },
  li: { name: '李阿姨', avatar: '👩', role: '儿子对坚果过敏' },
  xiaoya: { name: '小雅', avatar: '👧🏻', role: '乳糖不耐的双胞胎姐姐' },
  wang: { name: '王叔叔', avatar: '👨‍🍳', role: '面馆老板，女儿不能吃小麦' },
  ahe: { name: '阿禾', avatar: '🧒', role: '全家吃素的新同学' },
  coach: { name: '高教练', avatar: '🧑‍🦱', role: '少年篮球队的教练' },
  teacher: { name: '林老师', avatar: '👩‍🏫', role: '五年级班主任' },
  postman: { name: '老邮递员', avatar: '🧔', role: '在这条街送了二十年信' },
  grandma: { name: '花店外婆', avatar: '👵', role: '隔壁“星期天花店”的老店主' },
  aunt: { name: '小麦姑姑', avatar: '👩‍🍳', role: '“星期六蛋糕房”的主人' },
  guest: { name: '客人', avatar: '🙂', role: '路过的客人' }
};

// items: 清点式订单（要逐样拿对）；mix: true 为自由配搭单（满足 allergy/avoid/must/budget/count）
// pay: 客人递来的整钱；budget: 预算上限；stock: 当天限量
const DAYS = [
  { stock: { soda: 5, noodles: 4 }, orders: [
    { who: 'tangtang', memo: '3 包干脆面 1 瓶汽水', items: { noodles: 3, soda: 1 }, pay: 10,
      text: '放学啦！妈妈说今天可以买零食。我要 3 包干脆面——我、弟弟、还有同桌一人一包。再来一瓶汽水。喏，给你 10 块钱，记得找我零钱呀。',
      happy: '一人一包，谁也不用抢！' },
    { who: 'zhou', memo: '苏打饼干和纯牛奶', items: { cracker: 1, milk: 2 }, pay: 20,
      text: '又见面啦，小店长。蛋糕房你是店长，听说这儿你也是店长？老规矩，医生让我少吃糖：一包苏打饼干，两瓶纯牛奶。给你 20 块。',
      happy: '不甜不腻，正合适。你这算账，比我当年的学生强。' },
    { who: 'postman', memo: '果冻和矿泉水', items: { jelly: 4, water: 1 }, pay: 15,
      text: '孙子放学要来家里玩。4 个果冻，他一个，剩下的分给邻居的孩子。再拿一瓶矿泉水，下午骑车口渴。15 块钱给你。',
      happy: '孩子们该在门口等我啦。' }
  ] },
  { stock: { chips: 4 }, deals: 1, orders: [
    { who: 'li', memo: '薯片两袋，儿子不能碰花生', items: { chips: 2, milk: 1 }, pay: 15,
      text: '门口小黑板上写着：薯片第二件半价？那正好，拿两袋。再来一瓶纯牛奶。我儿子不能碰花生和坚果，别的都行。15 块钱。',
      happy: '第二件半价也算得一分不差，谢谢小店长！' },
    { who: 'tangtang', memo: '半价薯片和汽水', items: { chips: 2, soda: 2 }, pay: 15,
      text: '栗子姐姐在小黑板上写了，薯片第二件半价！那我要两袋，跟弟弟一人一袋。再来两瓶汽水，下午体育课热死了。15 块钱！',
      happy: '省下的两块钱，正好明天再买包辣条！' },
    { who: 'xiaoya', memo: '不能有奶，配 10 元以内', mix: true, allergy: ['milk'], budget: 10, pay: 15,
      text: '姐姐！我还是不能碰牛奶——酸奶、奶糖、巧克力、蛋糕卷那些统统不行。帮我配 10 块钱以内的零食吧，随便搭，能吃饱就成。喏，15 块。',
      happy: '没有奶，还这么满一袋！我能吃一晚上！' },
    { who: 'postman', memo: '苏打饼干两包矿泉水两瓶', items: { cracker: 2, water: 2 }, pay: 15,
      text: '老伴说苏打饼干比甜饼干健康，来两包。矿泉水也拿两瓶，明早骑车带着。12 块对吧，15 给你。',
      happy: '明早出发前，水壶都不用灌了。' }
  ] },
  { stock: { water: 12 }, deals: 2, orders: [
    { who: 'zhou', memo: '话梅 100 克，山楂片一包', items: { plum: 2, haw: 1 }, pay: 10,
      text: '散称柜台开张啦？给我称 100 克话梅——按 50 克一份，就是两份。再来一包山楂片，酸酸的开胃。10 块钱。',
      happy: '称得准，算得也准。下周还来找你。' },
    { who: 'coach', memo: '运动饮料四瓶', items: { sports: 4 }, pay: 25,
      text: '下午拉练，全队要 4 瓶运动饮料，别的都不用，练完就该补水。25 块钱。',
      happy: '队员要是有剩的，就留给你喝一瓶！' },
    { who: 'teacher', memo: '联欢会零食，不要辣的', mix: true, avoid: ['spicy'], must: ['saltySnack'], budget: 50, pay: 50,
      text: '班里联欢会，备 50 块钱以内的零食。有个孩子一吃辣就咳嗽，辣的一点不能有。要有咸的、解馋的，甜咸都来点，你看着配。50 块整。',
      happy: '搭配得真好，比我想的还周到！' },
    { who: 'ahe', memo: '吃素的：海苔和话梅', items: { seaweed: 3, plum: 2 }, pay: 15,
      text: '我们家吃素，肉干、鱼片、猪肉脯这些我都不碰。海苔来 3 包，话梅称 100 克。15 块钱。',
      happy: '海苔也是“素”的零食，你比谁都懂我。' }
  ] },
  { stock: { yogurt: 6 }, deals: 3, orders: [
    { who: 'wang', memo: '酸奶薯片汽水，满减', items: { yogurt: 2, chips: 3, soda: 2 }, pay: 25,
      text: '女儿的零食品鉴官又来啦。酸奶两瓶——正好今天第二件半价；薯片 3 袋，汽水 2 瓶。她不能吃小麦，还好这单里没有面食。哦，满 25 还能减 4 块？25 块给你。',
      happy: '促销和满减都帮我算进去了，会做生意！' },
    { who: 'xiaoya', memo: '冰棒和软糖', items: { popsicle: 2, gummy: 2 }, pay: 15,
      text: '冰棒里没有牛奶，妹妹终于也能吃“冰淇淋”了！来 2 根，软糖也来 2 包，我俩一人一样。15 块钱。',
      happy: '妹妹要开心死了，她念叨冰棒好久了！' },
    { who: 'postman', memo: '嗓子哑了，要无糖的', mix: true, must: ['sugarfree'], budget: 15, pay: 15,
      text: '嗓子哑了，甜水一口喝不得。帮我配 15 块以内的：要无糖的解渴，再来点酸的生津。15 块整，你看着配。',
      happy: '无糖又生津，明天的信我念得出来了。' },
    { who: 'li', memo: '酸奶四瓶山楂片三包', items: { yogurt: 4, haw: 3 }, pay: 25,
      text: '儿子说他考了全班第三，随他挑：酸奶要 4 瓶——第二件半价我知道啦；山楂片开胃，来 3 包。对了，满 25 减 4 也用上。25 块钱。',
      happy: '这一袋他得高兴一礼拜。' }
  ] },
  { stock: { jerky: 6, plum: 8 }, orders: [
    { who: 'zhou', memo: '牛肉干 150 克话梅 50 克', items: { jerky: 3, plum: 1 }, pay: 20,
      text: '今天小黑板没写促销，那就考考你算数。牛肉干称 150 克，话梅 50 克。20 块钱，看你找得对不对。',
      happy: '算得干脆。孙女放学我要考她这道题。' },
    { who: 'tangtang', memo: '每日坚果 100 克和酸奶', items: { nutmix: 2, yogurt: 1 }, pay: 15,
      text: '妈妈说坚果补脑，考前要多吃。每日坚果称 100 克，再来一瓶酸奶。15 块！',
      happy: '吃完这袋，我觉得能多考十分！' },
    { who: 'coach', memo: '运动饮料三瓶牛肉干 100 克', items: { sports: 3, jerky: 2 }, pay: 25,
      text: '赛前集训，消耗大。运动饮料 3 瓶，牛肉干称 100 克，练完加餐。25 块钱。',
      happy: '练得越狠，吃得越香，多谢！' },
    { who: 'ahe', memo: '全家电影夜，不能有荤', mix: true, avoid: ['meat'], budget: 20, pay: 20,
      text: '考完试全家看电影，配一袋 20 块以内的零食吧。老规矩：不能有荤——猪肉脯、牛肉干、小鱼饼都不行。20 块整。',
      happy: '抱着这袋看电影，比影院卖的划算多了！' }
  ] },
  { stock: { sports: 8, popsicle: 10 }, deals: 5, orders: [
    { who: 'coach', memo: '运动会大单：饮料 8 薯片 6 果冻 10', items: { sports: 8, chips: 6, jelly: 10 }, pay: 100,
      text: '运动会！全班都参加：运动饮料 8 瓶——今天 8 折，我进门就看见小黑板了；薯片 6 袋，果冻 10 个。满 30 减 5 也一并用上。100 块，你可数仔细了。',
      happy: '一分不差！裁判都不敢像你这么较真！' },
    { who: 'tangtang', memo: '合唱团聚会 30 件，不能有花生', mix: true, count: 30, allergy: ['peanut'], budget: 70, pay: 70,
      text: '合唱团聚会！15 个人，每人 2 样，一共要 30 件。团里有个女生对花生过敏，花生糖绝对不行，带坚果的也别放。70 块以内，配得丰盛一点！70 块给你。',
      happy: '30 件一件不少，还没有花生，你是怎么做到的！' },
    { who: 'zhou', memo: '话梅 250 克牛肉干 100 克无糖茶', items: { plum: 5, jerky: 2, tea: 2 }, pay: 30,
      text: '我和老伴的份。话梅 250 克，牛肉干 100 克，无糖茶 2 瓶。凑上满 30 减 5。30 块钱。',
      happy: '减了 5 块，够我再称 100 克话梅。' },
    { who: 'xiaoya', memo: '妹妹班上 10 根冰棒', items: { popsicle: 10 }, pay: 30,
      text: '妹妹班上下午体能课，老师说每人一根冰棒。她们班 10 个孩子，都不能喝牛奶——冰棒正好没有奶。10 根！满 30 减 5 用上。30 块钱。',
      happy: '10 根冰棒，一个班都挑不出一点奶！' }
  ] },
  { stock: { haw: 4, jelly: 4 }, orders: [
    { who: 'teacher', memo: '改卷之夜：无糖茶和葡萄干', items: { tea: 3, raisin: 3 }, pay: 25,
      text: '期末快到了，办公室要熬夜改卷子。无糖茶 3 瓶，葡萄干称 150 克。25 块钱。',
      happy: '老师们说了，改卷子的零食就认这家店。' },
    { who: 'grandma', memo: '替糖糖探店的老外婆', items: { jelly: 2, haw: 2, choco: 1, nutmix: 1 }, pay: 25,
      text: '外婆路过梧桐街，顺便替糖糖探探店——小麦姑姑就在门口等我呢，她说她的小店长在这儿当班。果冻 2 个、山楂片 2 包、巧克力 1 块，每日坚果称 50 克。25 块钱。',
      happy: '姐姐都夸你了，说你算账又快又稳。' },
    { who: 'lizi', free: true, memo: '姐姐回来了！',
      text: '我回来啦！这一周，你听懂了这么多要求：谁不能喝奶、谁不吃肉、谁要控糖；促销、满减、找零，一笔都没错过。最后一单不收钱：给自己配一袋最想吃的零食吧，想拿多少拿多少。',
      happy: '嗯，这就是你的口味。喜欢就好。' }
  ] }
];

const INTRO = [
  '亲爱的小店长：我是栗子姐姐，小麦姑姑的徒弟。上个月我在梧桐街小学门口开了这家“星期一零食铺”——每星期一上新货，所以叫这个名字。',
  '这周我要去市里参加“新零食品鉴会”，店里就交给你啦。小卖部和蛋糕房不一样：客人一次要买好几样，件数不能错；今天促销什么，价钱就不一样；最后还要算总账、找零钱。',
  '客人不会直接告诉你答案。他们会说“一人一包”“第二件半价我知道啦”“满 30 减 5 也用上”——每句话都要听进去，件数、价钱、找零，全靠你自己算。',
  '每天开门先看小黑板：今天什么促销、满多少减多少，都写在上面。有些零食每天限量，预订本上谁“非要不可”，要提前留好。',
  '柜台底下有一本《零食手册》，每样零食的价钱和过敏原都写在里面。花生、牛奶、小麦、大豆、鸡蛋，一样都不能马虎。好啦，在招牌上写下你的名字吧！'
];

const LETTERS = [
  { text: '第一天辛苦啦！品鉴会的零食真多呀。告诉你：今天新到 5 样——小鱼饼、柠檬茶、花生糖、蛋糕卷，还有冰柜里的雪糕。对了，小鱼饼是荤的，花生糖的过敏原就藏在名字里。',
    unlock: ['fishcracker', 'lemontea', 'peanutbrittle', 'roll', 'icecream'] },
  { text: '散称柜台明天开张！话梅 2 元 50 克，客人说“称 100 克”，就是 2 份。运动饮料和冰棒也到货了。冰棒里没有奶，乳糖不耐的妹妹终于也能吃上冰的啦。',
    unlock: ['seaweed', 'haw', 'plum', 'sports', 'popsicle'] },
  { text: '今天的课我讲“促销”：第二件半价，就是第 1 件全价、从第 2 件开始每件半价；八折就是乘 0.8。心里先算一遍，再按收银机。明天新到无糖茶、锅巴和牛肉干。',
    unlock: ['tea', 'guoba', 'jerky'] },
  { text: '评委问我：小卖部最要紧的是什么？我说是找零。收了整钱找错零，多找了自己亏，少找了客人亏。算之前先把“应付”在心里过一遍。明天到货：每日坚果、葡萄干和猪肉脯。',
    unlock: ['nutmix', 'raisin', 'porkjerky'] },
  { text: '明天运动会，你一定会接到大单！大单的诀窍是拆开算：每样先乘件数，促销单独算，最后加起来再看满减。一步一步来，再大的单也不会乱。',
    unlock: [] },
  { text: '明天就回家啦。这几天，糖糖、周爷爷、李阿姨都发消息夸你，说你“耳朵灵，账算得比计算器还稳”。最后一天，好好享受吧。',
    unlock: [] }
];

const RANKS = [
  { min: 0, name: '见习小店员', desc: '每一笔账都是一次练习，慢慢来。' },
  { min: 56, name: '零食学徒', desc: '你已经能算清大多数账啦！' },
  { min: 66, name: '精明小店长', desc: '客人说：这孩子找零从没错过。' },
  { min: 74, name: '星期一零食铺老板', desc: '栗子姐姐说：这家店可以放心交给你。' }
];

const DECOR = [
  { id: 'board', name: '促销小黑板', icon: '📋', cost: 30, desc: '门口立一块写“今日促销”的小黑板' },
  { id: 'cat', name: '招财猫', icon: '🐱', cost: 40, desc: '柜台上摆一只招财猫，会招手的那种' },
  { id: 'poster', name: '玻璃贴纸', icon: '🍬', cost: 50, desc: '冰柜玻璃上贴一排糖果贴纸' },
  { id: 'radio', name: '小音箱', icon: '📻', cost: 60, desc: '货架上放一台小音箱，放放学歌' },
  { id: 'gachaball', name: '扭蛋机', icon: '🎡', cost: 70, desc: '门口放一台粉色扭蛋机' },
  { id: 'cat2', name: '店猫芝麻', icon: '🐈', cost: 100, desc: '一只爱睡在收银台旁边的橘猫' }
];

const RANDOM_BANK = {
  who: ['tangtang', 'zhou', 'li', 'xiaoya', 'coach', 'postman', 'wang', 'ahe', 'guest'],
  to: ['我弟弟', '我们班同学', '我同桌', '楼下的邻居', '合唱团', '我妹妹', '我们篮球队', '我奶奶', '我表哥'],
  allergy: { peanut: '有人对花生过敏，一点都不能有', milk: '有人一喝牛奶就肚子疼', wheat: '有人不能吃小麦做的东西', soy: '有人对大豆过敏', egg: '有人对鸡蛋过敏' },
  avoid: { spicy: '不能吃辣的', meat: '不吃肉，肉干鱼片都不行', coldOnes: '肠胃不好，冰的别拿', sodaPop: '碳酸汽水不要' },
  must: { sugarfree: '要无糖的', saltySnack: '要有咸的解馋的', sweetAll: '要甜一点的' },
  scene: ['放学路上', '周末去春游', '写作业的时候吃', '看电影的时候吃', '运动完补充体力', '坐车回老家']
};
