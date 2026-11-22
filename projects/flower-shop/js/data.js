// 星期天花店 · 游戏数据
const COLORS = {
  red: { name: '红色', dot: '#e8455c' },
  pink: { name: '粉色', dot: '#f78fb3' },
  yellow: { name: '黄色', dot: '#ffcf33' },
  orange: { name: '橙色', dot: '#ff9a3c' },
  white: { name: '白色', dot: '#f4efe6' },
  purple: { name: '紫色', dot: '#a17ee0' },
  blue: { name: '蓝色', dot: '#7db9ff' }
};

const TAGS = ['感谢', '鼓励', '开心', '祝福', '思念', '友谊', '道歉', '平静', '团聚', '爱'];

const FLOWERS = [
  { id: 'sunflower', name: '向日葵', color: 'yellow', price: 6, tags: ['鼓励'], unlock: 1, height: 2,
    meaning: '勇往直前、像太阳一样给人力量',
    fact: '还在长大的向日葵，花盘会跟着太阳从东转到西；长大以后，大多数会一直朝着东方。' },
  { id: 'carnation', name: '康乃馨', color: 'pink', price: 4, tags: ['感谢'], unlock: 1, height: 1,
    meaning: '感恩、温暖的照顾，常常送给妈妈和老师',
    fact: '康乃馨的花瓣边缘像小锯齿一样，摸起来软软的，插在水里能开上两周。' },
  { id: 'daisy', name: '雏菊', color: 'white', price: 2, tags: ['开心'], unlock: 1, height: 1,
    meaning: '天真、快乐，像一张笑脸',
    fact: '雏菊的英文 daisy 来自 "day\'s eye"（白天的眼睛），因为它天亮开放、天黑合上。' },
  { id: 'babysbreath', name: '满天星', color: 'white', price: 2, tags: ['思念'], unlock: 1, height: 0.5, filler: true,
    meaning: '思念，也是甘愿做配角的守护',
    fact: '满天星是"配花"，放在哪束花里都不会抢风头，还能让花束看起来更蓬松。' },
  { id: 'tulip', name: '郁金香', color: 'pink', price: 4, tags: ['祝福'], unlock: 1, height: 1.4,
    meaning: '粉色郁金香：幸福与美好的祝福',
    fact: '郁金香剪下来插进花瓶后还会继续长高，有时一晚能长一两厘米！' },
  { id: 'forgetmenot', name: '勿忘我', color: 'blue', price: 3, tags: ['思念', '友谊'], unlock: 2, height: 0.8,
    meaning: '不要忘记我，永远的友谊',
    fact: '传说有位骑士为心上人摘河边的小蓝花，被水冲走前喊了一句"不要忘记我"，这种花就有了名字。' },
  { id: 'hyacinth', name: '风信子', color: 'purple', price: 5, tags: ['道歉'], unlock: 2, height: 2.6,
    meaning: '紫色风信子：对不起，请原谅我',
    fact: '风信子是一串一串小花组成的，香味很浓，一小枝就能让整个房间都香香的。' },
  { id: 'lavender', name: '薰衣草', color: 'purple', price: 3, tags: ['平静'], unlock: 3, height: 3,
    meaning: '安宁、静静地等待',
    fact: '薰衣草的香味能让人放松，很多人会把晒干的薰衣草装进小布袋，放在枕头边。' },
  { id: 'gerbera', name: '非洲菊', color: 'orange', price: 4, tags: ['鼓励', '开心'], unlock: 3, height: 1.5,
    meaning: '有毅力、不怕困难，也很快乐',
    fact: '非洲菊又叫"扶郎花"。它的花看起来是一朵，其实是由几百朵小花挤在一起组成的。' },
  { id: 'lily', name: '百合', color: 'white', price: 7, tags: ['祝福'], unlock: 4, height: 2,
    meaning: '顺顺利利、心想事成',
    fact: '百合的花粉颜色很深，沾到衣服上不好洗，花店店员常常会细心地把花粉剪掉。' },
  { id: 'hydrangea', name: '绣球', color: 'blue', price: 6, tags: ['团聚'], unlock: 4, height: 1.2,
    meaning: '希望与团聚，一家人圆圆满满',
    fact: '绣球是会"变色"的花：种在偏酸的土里会开蓝色，偏碱的土里会开粉色。' },
  { id: 'rose', name: '红玫瑰', color: 'red', price: 8, tags: ['爱'], unlock: 5, height: 1.6,
    meaning: '热烈、真挚的爱',
    fact: '玫瑰的刺其实不是真正的"刺"，而是茎表皮长出来的，花艺师会用工具把它们轻轻刮掉。' },
  { id: 'lisianthus', name: '洋桔梗', color: 'purple', price: 5, tags: ['友谊'], unlock: 5, height: 1.3,
    meaning: '真诚不变的情谊',
    fact: '洋桔梗的花瓣像丝绸一样有褶皱，很多人第一次见会以为它是玫瑰。' }
];

const WRAPS = [
  { id: 'kraft', name: '牛皮纸', price: 0, back: '#d9b48a', front: '#c99a6a', edge: '#a87a4c', pattern: 'none', own: true },
  { id: 'pink', name: '粉雾纸', price: 2, back: '#fbd3de', front: '#f6b7c8', edge: '#e48ca5', pattern: 'none', own: true },
  { id: 'news', name: '旧报纸', price: 1, back: '#ece6d8', front: '#e2dac8', edge: '#b8ad95', pattern: 'news', own: true },
  { id: 'mint', name: '薄荷纸', price: 2, back: '#cdeee3', front: '#a6dfcc', edge: '#6fc0a6', pattern: 'dots', cost: 15 },
  { id: 'lace', name: '蕾丝纸', price: 3, back: '#fffaf5', front: '#fbefe6', edge: '#e8d3c4', pattern: 'lace', cost: 20 },
  { id: 'starry', name: '星空纸', price: 3, back: '#3b3f86', front: '#2c2f6e', edge: '#1c1e4f', pattern: 'stars', cost: 25 }
];

const RIBBONS = [
  { id: 'white', name: '白', color: '#ffffff', dark: '#d8d0c8' },
  { id: 'pink', name: '粉', color: '#f78fb3', dark: '#d9668f' },
  { id: 'red', name: '红', color: '#e8455c', dark: '#b5223a' },
  { id: 'gold', name: '金', color: '#f5c542', dark: '#c99a17' },
  { id: 'blue', name: '蓝', color: '#7db9ff', dark: '#4f8fe0' },
  { id: 'purple', name: '紫', color: '#b48ae6', dark: '#8a5fc8' }
];

const DECOR = [
  { id: 'bunting', name: '彩旗', icon: '🎏', cost: 15, desc: '屋檐下挂一串彩色小旗子' },
  { id: 'chime', name: '风铃', icon: '🎐', cost: 20, desc: '客人进门时叮铃叮铃' },
  { id: 'pots', name: '窗台盆栽', icon: '🪴', cost: 25, desc: '窗台上排满小盆花' },
  { id: 'lights', name: '暖光灯串', icon: '💡', cost: 30, desc: '傍晚亮起一串小灯' },
  { id: 'starlamp', name: '星星灯', icon: '⭐', cost: 35, desc: '招牌旁边挂一颗星星' },
  { id: 'cat', name: '店猫团子', icon: '🐱', cost: 40, desc: '一只爱在门口晒太阳的橘猫' }
];

const PEOPLE = {
  grandma: { name: '外婆', avatar: '👵', role: '星期天花店的老店主' },
  xiaokui: { name: '小葵', avatar: '👧', role: '隔壁班的长跑健将' },
  chen: { name: '陈叔叔', avatar: '👨', role: '街角面包店老板' },
  lin: { name: '林奶奶', avatar: '🧓', role: '住在三楼的老邻居' },
  duoduo: { name: '朵朵', avatar: '👧🏻', role: '爱画画的五年级女生' },
  azhe: { name: '阿哲', avatar: '👦', role: '有点马虎的男生' },
  wang: { name: '王阿姨', avatar: '👩', role: '社区图书馆管理员' },
  xiaoyu: { name: '小宇', avatar: '🧒', role: '刚上初一的哥哥' },
  xuejie: { name: '苏苏学姐', avatar: '👩‍🎨', role: '美术社社长' },
  xiaoyu2: { name: '小雨', avatar: '👧🏽', role: '爸爸在国外工作' },
  zhou: { name: '周老师', avatar: '👩‍🏫', role: '小学语文老师' },
  jiemei: { name: '小杰和妹妹', avatar: '👫', role: '一对攒零花钱的兄妹' },
  lele: { name: '乐乐', avatar: '👧🏼', role: '新转来的同学' },
  liu: { name: '刘爷爷', avatar: '👴', role: '社区象棋高手' }
};

// 每天的订单。need=需要的花语；color=主色(至少一半)；count=[最少,最多]；budget=预算(含包装纸)
const DAYS = [
  [
    { who: 'xiaokui', need: ['鼓励'], color: 'yellow', count: [3, 3], budget: 20,
      text: '明天我要参加学校的 800 米比赛，好紧张呀……我想买一束能给自己打气的花！我最喜欢太阳的颜色。就要 3 枝，我只带了 20 元。',
      happy: '哇，像三个小太阳！我一定会跑完全程的！' },
    { who: 'chen', need: ['感谢'], color: 'pink', count: [4, 6], budget: 30,
      text: '今天是我妈妈七十岁生日。小时候她每天四点起床帮我做早饭……我想谢谢她。她喜欢粉粉嫩嫩的颜色，5 枝左右吧，30 元以内。',
      happy: '我妈看到肯定要掉眼泪了，哈哈。谢谢你，小店长！' },
    { who: 'lin', need: ['祝福', '开心'], count: [3, 9], budget: 25,
      text: '我的孙女考上了她最想去的中学！我想送她一束花，祝她以后样样都好。她呀，整天笑嘻嘻的，是个开心果。25 元以内，几枝都行。',
      happy: '又有祝福又有笑脸，跟我那小孙女一模一样！' }
  ],
  [
    { who: 'duoduo', need: ['友谊', '思念'], color: 'blue', count: [3, 7], budget: 25,
      text: '我最好的朋友下个月要搬去别的城市了……我想送她一束花，让她到了新家也会想起我们一起画画的日子。她最喜欢晴天时天空的颜色。',
      happy: '这些小蓝花好像在说"别忘了我"……我要写一张卡片夹在里面。' },
    { who: 'azhe', need: ['道歉'], count: [1, 5], budget: 15,
      text: '那个……昨天我不小心把同桌的漫画书弄湿了，她到现在都不理我。我想跟她好好说一声对不起。我只有 15 元。',
      happy: '原来花也会说"对不起"……我明天早上就放到她桌上！' },
    { who: 'wang', need: ['思念'], color: 'white', avoid: 'sunflower', count: [5, 9], budget: 20,
      text: '我女儿在外地工作，快半年没回家了。我想寄一束花给她，告诉她妈妈很想她。要素素的白色，她不喜欢太张扬的向日葵。',
      happy: '轻轻柔柔的，像我想说又说不出口的话。' },
    { who: 'xiaokui', need: ['感谢'], count: [3, 5], budget: 20,
      text: '店长！我跑了第二名！谢谢你的向日葵～ 这次我想送教练一束花，谢谢她每天陪我练跑步。20 元，3 到 5 枝。',
      happy: '教练肯定会很开心！下次比赛我还来！' }
  ],
  [
    { who: 'xiaoyu', need: ['平静'], count: [3, 5], budget: 15,
      text: '我弟弟明天第一次上台弹钢琴，紧张得睡不着觉，一直在被窝里背谱子。有没有能让人心里安安静静的花？放在他床头。',
      happy: '闻起来好舒服……今晚他肯定能睡个好觉。' },
    { who: 'xuejie', need: ['开心', '鼓励'], color: 'orange', count: [5, 9], budget: 40,
      text: '我们美术社的画展明天开幕啦！想要一束热热闹闹、看了就开心的花放在门口，还要有"坚持下去就会成功"的意思。颜色嘛……像橘子汽水那样！',
      happy: '太有活力了！社员们看到肯定都会笑的。' },
    { who: 'lin', need: ['开心', '祝福'], count: [5, 5], budget: 25,
      text: '孩子，上次的花我孙女可喜欢了！这次是我自己——老伴今天出院回家啦！我想让家里亮堂起来，也祝他身体越来越好。要 5 枝，图个吉利。',
      happy: '好好好，老头子看到准乐呵！' }
  ],
  [
    { who: 'xiaoyu2', need: ['团聚'], color: 'blue', count: [3, 5], budget: 35,
      text: '我爸爸在国外工作，已经两年没回来了。下周他终于要回家过年了！我想要一束像大海颜色的花，因为他就是坐飞机飞过大海回来的。',
      happy: '圆圆的花球，就像我们一家人围在一起！' },
    { who: 'zhou', need: ['感谢', '祝福'], count: [5, 9], budget: 40,
      text: '我刚当老师的时候，是老校长手把手教我怎么上课的。下个月他就要退休了，我想谢谢他这么多年的照顾，也祝他以后的日子顺顺利利。',
      happy: '既有感谢又有祝福，正是我想对他说的话。' },
    { who: 'duoduo', need: ['鼓励', '思念'], color: 'blue', count: [4, 7], budget: 30,
      text: '我收到好朋友的信啦！她说新学校的数学好难，她有点想放弃……我想寄一束花给她加油，还要告诉她我每天都想着她。还是要她最喜欢的天空色。',
      happy: '一半是想念，一半是加油，她一定能感受到！' }
  ],
  [
    { who: 'jiemei', need: ['爱'], color: 'red', count: [3, 9], budget: 50,
      text: '下周是爸爸妈妈结婚十五周年！我们俩攒了好久的零花钱，一共 50 元。想送他们一束代表"爱"的花，要红红的，越热烈越好！',
      happy: '妹妹说这是她见过最漂亮的花！我们要藏起来给他们惊喜。' },
    { who: 'lele', need: ['友谊', '感谢'], color: 'purple', count: [3, 7], budget: 30,
      text: '我这学期刚转学过来，谁都不认识。同桌一直帮我，还带我去小卖部……我想送她一束花，告诉她我很珍惜我们的友谊，也谢谢她。她最喜欢紫色。',
      happy: '紫色的，像丝绸一样！她肯定会喜欢。' },
    { who: 'azhe', need: ['开心', '友谊'], avoid: 'hyacinth', count: [3, 7], budget: 25,
      text: '店长！我和同桌和好啦！她还画了一张画送我。这次我想送她一束开开心心的、说"我们是好朋友"的花——不要再是道歉的风信子啦！',
      happy: '嘿嘿，这次是开心的花！谢谢店长！' }
  ],
  [
    { who: 'xiaokui', need: ['鼓励'], avoid: 'sunflower', count: [3, 5], budget: 25,
      text: '我要去参加市里的比赛啦！上次的向日葵给了我好多勇气。这次能来点新花样吗？不要向日葵，但还是要"加油、别放弃"的意思！',
      happy: '原来还有这么多会说"加油"的花！我冲啦！' },
    { who: 'liu', need: ['团聚', '开心'], count: [9, 12], budget: 60,
      text: '老街坊们周末要在公园开茶话会，好多人十几年没见面啦！我想要一大束花摆在桌子中间。人多，得 9 枝以上，要热热闹闹、大家终于聚在一起的意思。',
      happy: '好！这一大束往桌上一放，比象棋赢了还高兴！' },
    { who: 'wang', need: ['平静', '思念'], count: [3, 7], budget: 30,
      text: '女儿说下个月就回来了！不过她最近工作压力很大，晚上总睡不好。我想先寄一束花给她，希望她心里平静一点，也让她知道妈妈一直惦记着她。',
      happy: '谢谢你呀，小店长。你比我还懂我想说的话。' }
  ],
  [
    { who: 'xiaoyu2', need: ['思念', '祝福'], count: [5, 9], budget: 40, wrap: 'starry',
      text: '爸爸过完年又要回国外工作了……我想送他一束花带上飞机，让他别忘了我们，也祝他工作顺顺利利。他说，晚上在飞机上往外看，能看到满天星星。',
      happy: '星星包装纸！爸爸在天上也能看到我们的心意了。' },
    { who: 'zhou', need: ['祝福', '开心'], color: 'pink', count: [5, 9], budget: 35,
      text: '我们班有个女生生病住院了，同学们凑钱想送她一束花，祝她早点好起来，也让她看了就开心。女孩子嘛，粉粉的最好。',
      happy: '孩子们会在卡片上签满名字的。谢谢你！' },
    { who: 'grandma', free: true, need: [], count: [3, 15], budget: 999,
      text: '我回来啦！这七天，你听懂了这么多人的心意，还帮他们说了出来。最后一束花，就为你自己扎吧——你想对自己说些什么呢？用你喜欢的花就好，不用管预算。',
      happy: '真好看。这就是你的花语呀。' }
  ]
];

const INTRO = [
  '亲爱的孩子：外婆要去南方看一场花海，这七天，"星期天花店"就交给你啦。',
  '来买花的人，常常说不清自己想要什么。他们会说"想谢谢一个人"，"想让她别难过"……',
  '每一种花都有自己的语言，叫做"花语"。读懂客人的心意，再用花把它说出来，这就是花店店主的本事。',
  '柜台下有一本《花语图鉴》，想不出来就翻一翻。实在没头绪，也可以看看客人留下的"小纸条"。',
  '记得看清楚预算、枝数和颜色哦。好啦，在招牌上写下你的名字吧！'
];

const LETTERS = [
  { text: '第一天辛苦啦！你知道吗？向日葵小时候会跟着太阳转头，就像那些努力的人，一直朝着有光的地方。明天柜子里会多两种花：会说"别忘了我"的勿忘我，和会说"对不起"的风信子。', unlock: ['forgetmenot', 'hyacinth'] },
  { text: '你今天帮一个男孩说出了"对不起"。有些话当面说很难，花就是替我们开口的小信使。明天给你送来薰衣草和非洲菊，一个让人安静，一个让人勇敢。', unlock: ['lavender', 'gerbera'] },
  { text: '外婆在花海里闻到了好大一片薰衣草的香味，就想起了你。紧张的时候深呼吸，就像闻一朵花那样。明天的新花是百合和绣球，绣球可是会"变色"的哦！', unlock: ['lily', 'hydrangea'] },
  { text: '"团聚"是外婆最喜欢的花语。人和人分开再见面，就像花谢了明年又开。明天会到红玫瑰和洋桔梗，要小心玫瑰的刺呀。', unlock: ['rose', 'lisianthus'] },
  { text: '告诉你一个秘密：花语不是谁规定的，是很多很多人慢慢约定的心意。同一种花，在不同的国家可能说着不同的话。外婆给你寄了一卷星空包装纸，也许明天用得上。', unlock: [], gift: 'starry' },
  { text: '明天外婆就要回来了！这几天街坊们都在夸你，说星期天花店来了一位懂心意的小店长。最后一天，好好享受吧。', unlock: [] }
];

const RANKS = [
  { min: 0, name: '见习小店员', desc: '每一束花都是一次练习，慢慢来就好。' },
  { min: 40, name: '花语小学徒', desc: '你已经能听懂大部分客人的心意了！' },
  { min: 50, name: '贴心花艺师', desc: '客人们都愿意把心里话告诉你。' },
  { min: 58, name: '星期天花店店长', desc: '外婆说：这家店可以放心交给你了。' }
];

// 无尽营业的随机订单素材
const RANDOM_BANK = {
  who: ['xiaokui', 'chen', 'lin', 'duoduo', 'azhe', 'wang', 'xiaoyu', 'xuejie', 'xiaoyu2', 'zhou', 'lele', 'liu'],
  to: ['我的好朋友', '我们班主任', '楼下的邻居奶奶', '我姐姐', '合唱团的伙伴', '我的钢琴老师', '刚认识的笔友', '我表妹'],
  say: {
    '感谢': '想谢谢 TA 一直照顾我', '鼓励': '想给 TA 打打气，让 TA 别放弃', '开心': '想让 TA 看了就笑出来',
    '祝福': '想祝 TA 以后顺顺利利', '思念': '想告诉 TA 我很想 TA', '友谊': '想说"我们永远是好朋友"',
    '道歉': '想跟 TA 说声对不起', '平静': '想让 TA 心里安静下来', '团聚': '想庆祝我们终于又见面了', '爱': '想告诉 TA 我很爱 TA'
  },
  colorSay: {
    red: '要红红的', pink: 'TA 喜欢粉色', yellow: '要像阳光一样的颜色', orange: '要橘子色的',
    white: '要干干净净的白色', purple: 'TA 最喜欢紫色', blue: '要天空一样的蓝色'
  }
};
