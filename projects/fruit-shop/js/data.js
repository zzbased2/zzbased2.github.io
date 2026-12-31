// 星期日果铺 · 游戏数据
// 水果：cost 进价（每斤）· fresh 今日鲜果售价 · aged 隔夜果售价（清仓价）· keep 能放几天
const FRUITS = [
  { id: 'apple', name: '苹果', emoji: '🍎', cost: 4, fresh: 6, aged: 4, keep: 3, color: '#e8504a',
    fact: '苹果的果皮里藏着很多膳食纤维，洗干净连皮吃最好。切开后变黄，是果肉碰到了空气“氧化”了，泡一下盐水就不容易变色。' },
  { id: 'pear', name: '梨', emoji: '🍐', cost: 3, fresh: 5, aged: 3, keep: 3, color: '#c9d44e',
    fact: '梨的含水量超过八成，是秋天的“天然矿泉水”。古人说梨能润肺，其实主要是因为它水分足、吃起来清爽。' },
  { id: 'orange', name: '橙子', emoji: '🍊', cost: 5, fresh: 8, aged: 5, keep: 2, color: '#f2932a',
    fact: '橙子是柑橘家族里维生素 C 的大户。剥下来的橙皮晒干就是陈皮，放得越久越香。' },
  { id: 'banana', name: '香蕉', emoji: '🍌', cost: 2, fresh: 5, aged: 3, keep: 2, color: '#f5c842',
    fact: '香蕉放一放会变得更甜：它自己会释放一种叫乙烯的气体，把淀粉慢慢变成糖。所以青香蕉和苹果放一起熟得快。' },
  { id: 'grape', name: '葡萄', emoji: '🍇', cost: 6, fresh: 10, aged: 6, keep: 2, color: '#8b5cc9',
    fact: '葡萄表面那层白白的“霜”不是农药，是它自己分泌的果粉，说明这串葡萄很新鲜。洗的时候用面粉水轻轻搓一搓最干净。' },
  { id: 'peach', name: '桃子', emoji: '🍑', cost: 3, fresh: 6, aged: 4, keep: 1, color: '#f79aa8',
    fact: '桃子表面的绒毛容易让人发痒，吃之前用盐轻轻搓掉就好。桃子很“娇气”，磕一下就青一块，放不久。' },
  { id: 'strawberry', name: '草莓', emoji: '🍓', cost: 7, fresh: 12, aged: 8, keep: 1, color: '#e8414f',
    fact: '草莓上面那一粒粒的小黄点才是它真正的种子，红色的部分其实是膨大的花托。草莓最娇贵，过一夜就得清仓，不能留到第二天。' },
  { id: 'watermelon', name: '西瓜', emoji: '🍉', cost: 8, fresh: 14, aged: 8, keep: 3, color: '#3f9c5c',
    fact: '西瓜 92% 以上都是水。挑西瓜时敲一敲，声音“咚咚”清脆的才熟透了。西瓜皮放久了也能炖菜，别急着扔。' }
];

// 每天的进价（下标 = 第几天 - 1）
const PRICE_DAYS = [
  { apple: 4, pear: 3 },
  { apple: 4, pear: 2, orange: 5, banana: 2, grape: 6 },
  { apple: 4, pear: 3, orange: 5, banana: 2, grape: 6, peach: 3, strawberry: 7 },
  { apple: 5, pear: 3, orange: 5, banana: 2, grape: 6, peach: 2, strawberry: 7 },
  { apple: 5, pear: 3, orange: 5, banana: 2, grape: 6, peach: 5, strawberry: 8, watermelon: 8 },
  { apple: 6, pear: 3, orange: 5, banana: 2, grape: 6, peach: 4, strawberry: 7, watermelon: 6 },
  { apple: 4, pear: 3, orange: 5, banana: 2, grape: 6, peach: 4, strawberry: 6, watermelon: 6 }
];

// 丰收节特价：第 7 天鲜梨 4 元一斤（其余天用 FRUITS 里的 fres）
const FRESH_DAYS = { '6': { pear: 4 } };

const UNLOCK_DAYS = [
  ['apple', 'pear'],
  ['apple', 'pear', 'orange', 'banana', 'grape'],
  ['apple', 'pear', 'orange', 'banana', 'grape', 'peach', 'strawberry'],
  ['apple', 'pear', 'orange', 'banana', 'grape', 'peach', 'strawberry'],
  ['apple', 'pear', 'orange', 'banana', 'grape', 'peach', 'strawberry', 'watermelon'],
  ['apple', 'pear', 'orange', 'banana', 'grape', 'peach', 'strawberry', 'watermelon'],
  ['apple', 'pear', 'orange', 'banana', 'grape', 'peach', 'strawberry', 'watermelon']
];

const PEOPLE = {
  tangerine: { name: '橘子阿姨', avatar: '👩‍🦰', role: '“星期日果铺”的主人，去参加丰收节' },
  grandma: { name: '钱奶奶', avatar: '👵', role: '住在街口的退休老师' },
  postman: { name: '老邮递员', avatar: '🧔', role: '在梧桐街送了二十年信' },
  aunt: { name: '王阿姨', avatar: '👩', role: '蒸饺铺的老板娘' },
  teacher: { name: '林老师', avatar: '👩‍🏫', role: '五年级班主任' },
  xiaoman: { name: '小满', avatar: '👧', role: '放学路上总来买水果的小姑娘' },
  chen: { name: '陈老板', avatar: '👨‍🍳', role: '水果捞店的老板' },
  nana: { name: '娜娜', avatar: '👗', role: '刚开甜品店的姐姐' },
  liu: { name: '刘老师', avatar: '🧑‍🏫', role: '幼儿园的老师' },
  coach: { name: '高教练', avatar: '🧑‍🦱', role: '社区篮球队的教练' },
  granny: { name: '周外婆', avatar: '👵🏻', role: '儿子一家周末从城里回来' },
  sister: { name: '小雅', avatar: '👩🏻', role: '楼上的护士姐姐' },
  boss: { name: '李老板', avatar: '👨‍💼', role: '街角咖啡店的老板' },
  stranger: { name: '客人', avatar: '🙂', role: '路过的客人' },
  peach: { name: '橘子阿姨', avatar: '👩‍🦰', role: '丰收节归来的店主' }
};

// orders：
//  clue 客人说的话 · memo 预订本标题
//  want 写死斤数 · fresh/aged:'only' 只能用鲜果/隔日果
//  minKinds / maxKinds / minW / maxW / budget / exactBudget
//  cleanFruit 只能拿某一种 · cleanSet 只能拿这几种 · forbid · require
//  minPer 每种至少几斤 · sameQty 这几种斤数相同
//  best: 'cheap' | 'heavy' | 'kinds' | 'save'
const DAYS = [
  {
    hint: '新手上路：今天只卖苹果和梨。买货的时候算好要花多少钱，剩下的钱就是你的周转金。',
    orders: [
      { who: 'grandma', memo: '两样鲜果各两斤', fresh: 'only',
        want: { apple: 2, pear: 2 }, budget: 24,
        clue: '今天孙女一家回来吃晚饭。我要两样水果，都是今天的鲜果：苹果两斤，梨两斤。这些一共要多少钱？我先把钱给你，你算算对不对。',
        goal: '苹果 2 斤 + 梨 2 斤，都要今日鲜果，总价不超过 24 元',
        happy: '四斤水果，孩子一人一个，正好！' },
      { who: 'postman', memo: '17 元买 3 斤，越少样越好', fresh: 'only',
        minW: 3, maxW: 3, budget: 17, best: 'kinds',
        clue: '我下午要去送信，想带点水果路上吃。今天的鲜果里，给我称 3 斤，17 块钱以内。我这个人图省事，能少几样就少几样——你帮我算算，最少要几样水果才能凑够 3 斤？',
        goal: '只拿今日鲜果 3 斤、总价 ≤ 17 元，而且用的水果种类要最少',
        happy: '两样就凑齐了，拎着不占地方！' },
      { who: 'aunt', memo: '18 元以内，苹果和梨都要有', fresh: 'only',
        maxW: 4, budget: 18, minKinds: 2, minPer: 1,
        clue: '蒸饺铺今天请帮工吃饭，我想切个水果拼盘。18 块钱以内，苹果和梨都要有，加起来不超过 4 斤，每样都要有一点。你给我配一袋，好吃就成。',
        goal: '今日鲜果，苹果和梨都要有、总共不超过 4 斤（每样至少 1 斤），总价 ≤ 18 元',
        happy: '苹果梨子切一盘，清清爽爽的真有面儿！' }
    ]
  },
  {
    hint: '新到橙子、香蕉、葡萄；梨的进价降了 1 元。香蕉放一夜会变甜，但隔夜果只能按清仓价卖。',
    orders: [
      { who: 'chen', memo: '三样鲜果各一斤', fresh: 'only',
        want: { grape: 1, orange: 1, apple: 1 }, budget: 26,
        clue: '我是开水果捞店的。给我来葡萄一斤、橙子一斤、苹果一斤，都要今天刚到的鲜果。一共多少钱？',
        goal: '葡萄 1 斤 + 橙子 1 斤 + 苹果 1 斤，今日鲜果，总价 ≤ 26 元',
        happy: '回去切进酸奶里，客人准喜欢！' },
      { who: 'teacher', memo: '24 元买 4 样、至少 4 斤', fresh: 'only',
        minW: 4, minKinds: 4, budget: 24, best: 'cheap',
        clue: '班里开联欢会，24 块钱，我想买至少 4 样鲜果，加起来至少 4 斤。店长，帮我配一份最便宜的——每一分钱都得省着花。',
        goal: '今日鲜果，至少 4 样、至少 4 斤，而且总价要花得最少',
        happy: '四样水果还这么省，真会过日子！' },
      { who: 'xiaoman', memo: '15 元全买鲜香蕉', fresh: 'only',
        budget: 15, best: 'heavy', cleanFruit: ['banana'],
        clue: '姐姐，我带了 15 块钱，只想买今天的鲜香蕉，钱全花光也没关系。能买几斤就买几斤，越多越好！',
        goal: '只拿今日鲜香蕉，总价 ≤ 15 元，而且斤数要买得最多',
        happy: '哇，够我吃一整个星期啦！' },
      { who: 'granny', memo: '30 元、5 斤以上、至少 4 样', fresh: 'only',
        minW: 5, minKinds: 4, budget: 30, best: 'cheap',
        clue: '周末儿子一家回来，30 块钱帮我配一袋鲜果。要 5 斤以上，花样至少 4 种。你挑便宜的组合，钱要花在刀刃上。',
        goal: '今日鲜果，至少 4 样、至少 5 斤，总价 ≤ 30 元，要花得最少',
        happy: '满满一大袋，才花这么点！' }
    ]
  },
  {
    hint: '桃子、草莓到了！它们娇气，隔夜只能清仓，隔两夜就坏了。清仓价写在货架卡片上。',
    orders: [
      { who: 'grandma', memo: '桃子 2 斤草莓 3 斤，都要鲜的', fresh: 'only',
        want: { peach: 2, strawberry: 3 }, budget: 52,
        clue: '我要给孙女过生日做水果蛋糕：桃子两斤，草莓三斤，都要鲜的。一共要多少钱呀？',
        goal: '桃子 2 斤 + 草莓 3 斤，今日鲜果，总价 ≤ 52 元',
        happy: '蛋糕上摆一圈草莓，肯定好看！' },
      { who: 'xiaoman', memo: '12 元全买鲜桃子', fresh: 'only',
        budget: 12, best: 'heavy', cleanFruit: ['peach'],
        clue: '今天的桃子好香啊！我有 12 块钱，全买鲜桃子，能买几斤？',
        goal: '只拿今日鲜桃子，总价 ≤ 12 元，斤数要买得最多',
        happy: '一斤才 4 块钱，能买 3 斤啦！' },
      { who: 'sister', memo: '要有草莓，20 元以内，至少 2 样', fresh: 'only',
        forbid: ['peach'], minKinds: 2, budget: 20, require: ['strawberry'],
        clue: '明天和同事去野餐。20 块钱，帮我配一袋鲜果：一定要有草莓，桃子就不要了，免得路上磕坏。花样至少两种，你看着搭。',
        goal: '今日鲜果（不要桃子），至少 2 样，一定有草莓，总价 ≤ 20 元',
        happy: '草莓领衔，看着就有野餐的气氛！' },
      { who: 'aunt', memo: '只要隔夜果，至少 3 样，15 元', aged: 'only',
        minKinds: 3, minPer: 1, budget: 15,
        clue: '我呀，专挑隔夜果——蒸饺铺煮水果茶，隔夜果便宜，煮出来一样甜。给我拿 3 样隔夜果，15 块钱以内，你随便配。',
        goal: '只要隔日果，至少 3 样，总价 ≤ 15 元（水果不限）',
        happy: '隔夜果才划算，煮茶正合适！' }
    ]
  },
  {
    hint: '苹果进价涨了 1 元，鲜苹果也贵了。桃子进价便宜，鲜桃子只要 4 元一斤。',
    orders: [
      { who: 'granny', memo: '不能放凉性水果，至少 4 样，不超过 35 元', fresh: 'only',
        forbid: ['peach', 'strawberry'], minKinds: 4, maxW: 5, budget: 35, best: 'cheap',
        clue: '我肠胃怕凉，桃子、草莓这些凉性的就别放了。35 块钱以内，给我配至少 4 样鲜果，加起来不超过 5 斤，挑最省钱的搭配。',
        goal: '今日鲜果（不要桃子、草莓），至少 4 样、不超过 5 斤，总价 ≤ 35 元，要花得最少',
        happy: '苹果梨子最养胃，价格还便宜，谢谢你啦！' },
      { who: 'liu', memo: '20 元全买鲜苹果', fresh: 'only',
        budget: 20, best: 'heavy', cleanFruit: ['apple'],
        clue: '幼儿园下午点心要苹果，照进货来买，20 块钱能买几斤鲜苹果？越贵越要算清楚呀。',
        goal: '只拿今日鲜苹果，总价 ≤ 20 元，斤数要买得最多',
        happy: '2 斤苹果，切块够小朋友一人一块了！' },
      { who: 'nana', memo: '只要鲜果，30 元，每种 2 斤，最多几样', fresh: 'only',
        budget: 30, minPer: 2, best: 'kinds',
        clue: '我新开了甜品店，想摆一个水果柜。30 块钱，每种鲜果我都要 2 斤，种类越多越好——能放多少样就放多少样！',
        goal: '今日鲜果，每种水果至少 2 斤，总价 ≤ 30 元，而且种类要最多',
        happy: '摆了满满一柜子，客人都说好看！' },
      { who: 'chen', memo: '比鲜果省得最多的隔夜果', aged: 'only',
        minKinds: 2, minPer: 1, maxPer: 1, budget: 24, best: 'save',
        clue: '水果捞嘛，隔夜果也能用。把店里的隔夜果给我拿一些，种类至少 2 样，每样最多 1 斤，24 块钱以内。我要省得最多——比买鲜果省下的钱越多越好！',
        goal: '只要隔日果，至少 2 样、每样最多 1 斤，总价 ≤ 24 元，挑比买鲜果省下最多的组合',
        happy: '省下的钱，够我多买一箱酸奶了！' }
    ]
  },
  {
    hint: '西瓜来了！天热西瓜好卖。草莓进价涨到 8 元，鲜草莓 14 元一斤。',
    orders: [
      { who: 'coach', memo: '西瓜 3 个、葡萄 2 斤、香蕉 2 斤', fresh: 'only',
        want: { watermelon: 3, grape: 2, banana: 2 }, budget: 80,
        clue: '今天篮球赛！西瓜三个，葡萄两斤，香蕉两斤，都要鲜的。打球前吃点水果，孩子们才有劲。一共多少钱？',
        goal: '西瓜 3 斤 + 葡萄 2 斤 + 香蕉 2 斤，今日鲜果，总价 ≤ 80 元',
        happy: '三个大西瓜，人手一块，解渴！' },
      { who: 'nana', memo: '30 元买鲜草莓', fresh: 'only',
        budget: 30, best: 'heavy', cleanFruit: ['strawberry'],
        clue: '甜品店要做草莓蛋糕，草莓涨价了也得买。30 块钱，鲜草莓能买几斤？',
        goal: '只拿今日鲜草莓，总价 ≤ 30 元，斤数要买得最多',
        happy: '两斤草莓刚好够一整个蛋糕用！' },
      { who: 'sister', memo: '只要隔夜果，至少 3 样，25 元以内', aged: 'only',
        minKinds: 3, budget: 25,
        clue: '今天夜班，我和同事煮水果茶。只要隔夜果，3 样以上，25 块钱以内就行。',
        goal: '只要隔日果，至少 3 样，总价 ≤ 25 元（水果不限）',
        happy: '隔夜果便宜，煮出来味道一样好！' },
      { who: 'boss', memo: '隔夜果，至少 4 样，省得最多', aged: 'only',
        minKinds: 4, minPer: 1, maxPer: 1, budget: 40, best: 'save',
        clue: '咖啡店的果汁机要用水果。隔夜果就行，至少给我来 4 样，每样 1 斤，40 块钱以内——按清仓价买比鲜果便宜，我要挑省得最多的买法。',
        goal: '只要隔日果，至少 4 样、每样 1 斤，总价 ≤ 40 元，挑比买鲜果省下最多的组合',
        happy: '省钱高手啊！这几样比买鲜果省了不少。' }
    ]
  },
  {
    hint: '西瓜进价降了 2 元，苹果进价涨到 6 元。',
    orders: [
      { who: 'liu', memo: '西瓜 2 个、苹果 2 斤、香蕉 3 斤', fresh: 'only',
        want: { watermelon: 2, apple: 2, banana: 3 }, budget: 60,
        clue: '幼儿园今天吃水果自助：西瓜两个，苹果两斤，香蕉三斤，都要新鲜的。一共多少？',
        goal: '西瓜 2 斤 + 苹果 2 斤 + 香蕉 3 斤，今日鲜果，总价 ≤ 60 元',
        happy: '西瓜降价啦，孩子们有口福！' },
      { who: 'boss', memo: '30 元至少 3 样，花得越少越好', fresh: 'only',
        minKinds: 3, minW: 3, minPer: 1, budget: 30, best: 'cheap',
        clue: '刚算过隔夜果，这回我要鲜果。30 块钱以内，至少 3 样，每样不低于一斤，能省就省，帮我配一份最便宜的。',
        goal: '今日鲜果，至少 3 样、至少 3 斤（每样至少 1 斤），总价 ≤ 30 元，要花得最少',
        happy: '三样鲜果还没花到 20 块，厉害！' },
      { who: 'teacher', memo: '幼儿园 20 个孩子，至少 5 样', fresh: 'only',
        minW: 16, minKinds: 5, minPer: 1, maxPer: 4, budget: 90,
        clue: '幼儿园有 20 个小朋友，下午吃水果。准备 5 样以上鲜果，加起来至少 16 斤，90 块钱以内，每样最多 4 斤，小朋友们可以自己挑。',
        goal: '今日鲜果，至少 5 样、至少 16 斤（每样 1–4 斤），总价 ≤ 90 元',
        happy: '这么多新鲜水果，孩子们要高兴坏了！' },
      { who: 'stranger', memo: '西瓜和苹果各要一样多，40 元', fresh: 'only',
        minKinds: 2, maxKinds: 2, cleanSet: ['watermelon', 'apple'], budget: 40, best: 'heavy', sameQty: ['watermelon', 'apple'],
        clue: '我只想买西瓜和苹果，两种要买一样多，40 块钱。能买几斤就买几斤，你帮我算算。',
        goal: '今日鲜果，只要西瓜和苹果、两种斤数相同，总价 ≤ 40 元，斤数要买得最多',
        happy: '两种一样多，拎回家分着吃正合适！' }
    ]
  },
  {
    hint: '最后一天，集市大甩卖：草莓、西瓜、苹果的进价都降了！丰收节上客人多，把最好的水果都摆出来。',
    orders: [
      { who: 'peach', memo: '丰收节拼盘：五样各 3 斤', fresh: 'only',
        want: { strawberry: 3, grape: 3, peach: 3, watermelon: 3, apple: 3 }, budget: 160,
        clue: '小店长，我回来啦！丰收节的水果拼盘，要五样鲜果，每样 3 斤：草莓、葡萄、桃子、西瓜、苹果。一共要多少钱？算对了，我把摊子传给你。',
        goal: '草莓 3 斤 + 葡萄 3 斤 + 桃子 3 斤 + 西瓜 3 斤 + 苹果 3 斤，今日鲜果，总价 ≤ 160 元',
        happy: '一分不差！七天下来，你成了真正的小店长！' },
      { who: 'grandma', memo: '鲜苹果加鲜梨，24 元刚好花完', fresh: 'only',
        minKinds: 2, cleanSet: ['apple', 'pear'], require: ['apple', 'pear'], budget: 24, exactBudget: true, best: 'heavy',
        clue: '最后再帮奶奶配一袋：鲜苹果和鲜梨，两样都要有，24 块钱刚好花完。能多买就多买，一斤都别剩钱。',
        goal: '今日鲜果，只拿苹果和梨且两样都有，刚好花完 24 元，斤数要买得最多',
        happy: '24 块刚好花完，一毛不差！' },
      { who: 'boss', memo: '30 元鲜果，种类尽量多', fresh: 'only',
        budget: 30, minPer: 1, best: 'kinds',
        clue: '丰收节打烊前，我把剩下的鲜果都买走。30 块钱，每种至少 1 斤，能买几样就买几样！',
        goal: '今日鲜果，每种至少 1 斤，总价 ≤ 30 元，种类要最多',
        happy: '五颜六色的一大袋，够咖啡店摆三天了！' }
    ]
  }
];

const INTRO = [
  '小店长你好：我是橘子阿姨。我在梧桐街口开了这家“星期日果铺”，每星期天去集市进最新鲜的水果。可是这周，市里办丰收节，我要去当评委，店里就交给你啦！',
  '开水果店和蛋糕房、零食铺都不一样：水果是会坏的。每天一早，你要先看进价表、掏钱进货；卖一天，没卖完的鲜果过一夜就变成“隔夜果”，只能按清仓价卖；再过一夜还卖不完，就只能扔掉了。',
  '客人的要求也绕弯子：“17 块以内 3 斤，能少几样就少几样”“20 块，鲜苹果能买几斤”“要挑最便宜的搭配”“要省得最多”……这些话，都要你在心里换算成斤数、价钱和搭配。算错了，客人不会怪你，可这一单就飞走了。',
  '七天结束，你手里的本钱要比开工时多出 300 元，才能给果铺换上新的遮阳棚，重新开业。每天早上有新的进价和预订本，记得先看看再决定进多少货。',
  '柜台上有《水果图鉴》，每样水果的进价、售价、清仓价、能放几天都写在里面。好啦，想要在招牌上写什么名字？写下你的名字，我们就开张！'
];

const LETTERS = [
  { text: '第一天打得不错吧？明天会新到三样水果：橙子、香蕉、葡萄；梨的进价降到 2 元了。记得：今天没卖完的鲜果，明早会变成“隔夜果”，只能按清仓价卖；明晚再没卖掉，就要扔了。所以进货要算好，别让它放坏。',
    unlock: ['orange', 'banana', 'grape'] },
  { text: '明天桃子、草莓上市！草莓和桃子卖得贵，进价也高。进多少，心里要有个数：过夜变隔夜果，只值清仓价了。',
    unlock: ['peach', 'strawberry'] },
  { text: '明天苹果进价涨 1 元，桃子进价降到 2 元。今天又遇到了“只买隔夜果”的客人吧？隔夜果价钱便宜，但只要有一小块坏掉就不能卖。',
    unlock: [] },
  { text: '明天西瓜上市！天热了，西瓜好卖。不过草莓进价涨到了 8 元，鲜草莓 14 元一斤。客人说“能买几斤买几斤”的时候，要记得：剩下的零钱买不了下一斤。',
    unlock: ['watermelon'] },
  { text: '明天西瓜进价降 2 元，苹果又涨到 6 元。今天幼儿园和咖啡店的大单多，先把钱花在“一定会卖掉”的水果上，别让它们烂在筐里。',
    unlock: [] },
  { text: '明天就是丰收节！集市大甩卖：苹果、草莓、西瓜进价都降了。明天客人最多，把我写在预订本上的话仔细看一遍。今天是最后一天，好好干，我等你把摊子交给我。',
    unlock: [] }
];

const RANKS = [
  { min: -999, name: '见习小店长', desc: '没关系，每一位老板都算错过账。再练几次，你会越来越快！' },
  { min: 0, name: '果铺学徒', desc: '已经摸到门道了，再多算几步就更棒。' },
  { min: 80, name: '精明小店长', desc: '算斤数、比价钱，已经难不倒你了。' },
  { min: 110, name: '星期日果铺老板', desc: '橘子阿姨说：招牌可以放心交给你了！' }
];

const DECOR = [
  { id: 'board', name: '价目小黑板', icon: '📋', cost: 20, desc: '门口立一块写满今日价钱的小黑板' },
  { id: 'basket', name: '藤编果篮', icon: '🧺', cost: 30, desc: '门口摞两摞藤编果篮，客人一看就想买' },
  { id: 'banner', name: '红色条幅', icon: '🎏', cost: 40, desc: '屋檐下拉一条“今日鲜果”红条幅' },
  { id: 'scale', name: '老式秤', icon: '⚖️', cost: 50, desc: '柜台上放一把擦得亮亮的秤' },
  { id: 'radio', name: '小喇叭', icon: '📻', cost: 60, desc: '门口放一只会喊“新鲜便宜”的小喇叭' },
  { id: 'cat', name: '店猫阿柑', icon: '🐈', cost: 90, desc: '一只爱趴在苹果箱上的橘猫' }
];

const RANDOM = {
  who: ['stranger', 'grandma', 'xiaoman', 'aunt', 'sister', 'boss', 'teacher', 'postman', 'granny'],
  scene: ['周末家宴', '公司下午茶', '同学聚会', '周末野餐', '运动会', '家庭火锅夜', '生日会', '旅拍路上']
};
