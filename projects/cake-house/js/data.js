// 星期六蛋糕房 · 游戏数据
const ALLERGENS = {
  milk: { name: '牛奶', icon: '🥛' },
  egg: { name: '鸡蛋', icon: '🥚' },
  nut: { name: '坚果', icon: '🥜' },
  wheat: { name: '小麦', icon: '🌾' }
};

const COLORS = {
  white: { name: '白色', hex: '#fffaf0' }, pink: { name: '粉色', hex: '#f7b6c8' }, brown: { name: '棕色', hex: '#6b4330' },
  green: { name: '绿色', hex: '#a8c97a' }, yellow: { name: '黄色', hex: '#f6d77a' }, orange: { name: '橙色', hex: '#e8a065' },
  blue: { name: '蓝色', hex: '#8fb8f0' }, purple: { name: '紫色', hex: '#c3a3e6' }
};

const SIZES = [
  { name: '4 寸', ppl: [1, 2], mul: 1, w: 128 },
  { name: '6 寸', ppl: [3, 5], mul: 1.5, w: 158 },
  { name: '8 寸', ppl: [6, 9], mul: 2, w: 188 },
  { name: '10 寸', ppl: [10, 14], mul: 2.5, w: 218 },
  { name: '12 寸', ppl: [15, 20], mul: 3, w: 248 }
];

const LEVELS = [
  { name: '低糖', min: 0, max: 4 },
  { name: '微甜', min: 5, max: 6 },
  { name: '适中', min: 7, max: 8 },
  { name: '超甜', min: 9, max: 99 }
];

const CATS = { base: '蛋糕胚', fill: '夹心', frost: '奶油', top: '装饰' };
const MOODS = ['清新', '热闹', '温柔', '祝贺', '温暖', '梦想', '隆重', '浪漫'];

// cat: base/fill/frost/top；price 单价；sweet 甜度；al 过敏原；color 主色；fruit 用掉一份鲜果；choco 巧克力味；unlock 第几天开始有
const ITEMS = [
  { id: 'vanilla', cat: 'base', name: '香草海绵', price: 10, sweet: 2, al: ['egg', 'wheat', 'milk'], color: 'yellow', hex: '#f6dc96', unlock: 1,
    fact: '香草荚其实是一种兰花的果实。香草兰的花只开一天，人们要拿小竹签一朵一朵给它授粉。' },
  { id: 'choco', cat: 'base', name: '巧克力海绵', price: 12, sweet: 2, al: ['egg', 'wheat', 'milk'], color: 'brown', hex: '#6b4330', choco: true, unlock: 1,
    fact: '可可豆刚摘下来又苦又涩，要经过发酵、晒干、烘烤和研磨，才会有巧克力的香味。' },
  { id: 'matcha', cat: 'base', name: '抹茶戚风', price: 12, sweet: 1, al: ['egg', 'wheat'], color: 'green', hex: '#a8c97a', unlock: 2,
    fact: '“戚风”是英文 chiffon（雪纺）的音译。它用植物油代替黄油，所以不含牛奶，口感像雪纺一样轻。' },
  { id: 'carrot', cat: 'base', name: '胡萝卜核桃', price: 11, sweet: 1, al: ['egg', 'wheat', 'nut'], color: 'orange', hex: '#d9925a', unlock: 3,
    fact: '胡萝卜丝会让蛋糕特别湿润。很多配方还会加核桃碎——对坚果过敏的人要当心。' },
  { id: 'rice', cat: 'base', name: '米粉戚风', price: 13, sweet: 1, al: ['egg'], color: 'white', hex: '#fbf3dc', unlock: 4,
    fact: '用大米磨的粉代替小麦面粉，所以不含麸质。不能吃小麦的人也能放心吃。' },
  { id: 'vegan', cat: 'base', name: '纯素可可', price: 14, sweet: 2, al: ['wheat'], color: 'brown', hex: '#5a3a2c', choco: true, unlock: 5,
    fact: '纯素蛋糕不用鸡蛋：小苏打碰到醋会冒出二氧化碳气泡，把面糊“撑”起来。' },

  { id: 'nofill', cat: 'fill', name: '不加夹心', price: 0, sweet: 0, al: [], hex: '#fbf3dc', unlock: 1,
    fact: '不加夹心的蛋糕更清爽，甜度也更低。' },
  { id: 'strawberry', cat: 'fill', name: '草莓', price: 4, sweet: 1, al: [], hex: '#e8455c', fruit: 'strawberry', unlock: 1,
    fact: '草莓表面那些“小芝麻”才是它真正的果实，我们吃的红色部分其实是膨大的花托。' },
  { id: 'mango', cat: 'fill', name: '芒果', price: 5, sweet: 2, al: [], hex: '#ffc23a', fruit: 'mango', unlock: 1,
    fact: '芒果和腰果、开心果是“亲戚”，都属于漆树科。' },
  { id: 'oreo', cat: 'fill', name: '饼干碎', price: 3, sweet: 3, al: ['wheat'], hex: '#3a2a24', choco: true, unlock: 1,
    fact: '巧克力饼干碎是用小麦面粉烤的，不能吃小麦的人要避开。' },
  { id: 'blueberry', cat: 'fill', name: '蓝莓', price: 5, sweet: 1, al: [], hex: '#4f5fb0', fruit: 'blueberry', unlock: 2,
    fact: '蓝莓的颜色来自花青素：遇到酸会变红，遇到碱会变蓝绿，是天然的酸碱指示剂。' },
  { id: 'redbean', cat: 'fill', name: '红豆沙', price: 3, sweet: 2, al: [], hex: '#8a3a3a', unlock: 3,
    fact: '红豆要先泡一整夜，再煮一两个小时，才能变得又沙又软。' },
  { id: 'hazel', cat: 'fill', name: '榛子巧克力酱', price: 5, sweet: 3, al: ['nut', 'milk'], hex: '#7a4a2a', choco: true, unlock: 4,
    fact: '榛子巧克力酱里有榛子和奶粉，坚果过敏和喝牛奶肚子疼的人都要避开。' },
  { id: 'lemon', cat: 'fill', name: '柠檬酱', price: 4, sweet: 1, al: ['egg', 'milk'], hex: '#f2df5a', unlock: 5,
    fact: '柠檬酱（lemon curd）是用柠檬汁、鸡蛋、黄油和糖小火慢慢熬出来的，所以含蛋也含奶。' },

  { id: 'naked', cat: 'frost', name: '裸蛋糕', price: 0, sweet: 0, al: [], hex: null, unlock: 1,
    fact: '裸蛋糕不抹奶油，直接露出蛋糕胚和夹心。蛋糕的颜色就是蛋糕胚的颜色。' },
  { id: 'cream', cat: 'frost', name: '动物奶油', price: 6, sweet: 2, al: ['milk'], color: 'white', hex: '#fffaf0', unlock: 1,
    fact: '打发奶油时，搅拌器把空气打进去，奶油里的脂肪球把小气泡团团围住，奶油就能立起来了。' },
  { id: 'pink', cat: 'frost', name: '莓果奶油', price: 7, sweet: 2, al: ['milk'], color: 'pink', hex: '#f7b6c8', unlock: 1,
    fact: '莓果奶油的粉色来自冻干草莓粉和树莓粉，不是色素。' },
  { id: 'ganache', cat: 'frost', name: '巧克力甘纳许', price: 7, sweet: 2, al: ['milk'], color: 'brown', hex: '#5a3524', choco: true, unlock: 1,
    fact: '甘纳许是巧克力加热奶油做的。传说它诞生于一次失误：学徒不小心把热奶油倒进了巧克力里。' },
  { id: 'cheese', cat: 'frost', name: '奶油奶酪霜', price: 7, sweet: 1, al: ['milk'], color: 'white', hex: '#f6ecd2', unlock: 2,
    fact: '奶油奶酪带一点点咸和酸，所以奶酪霜没有普通奶油那么甜。' },
  { id: 'coconut', cat: 'frost', name: '椰子奶油', price: 8, sweet: 1, al: [], color: 'white', hex: '#fdfbf6', unlock: 3,
    fact: '椰子奶油是用椰浆里的油脂打发的，一点牛奶都没有。' },
  { id: 'matchacream', cat: 'frost', name: '抹茶奶油', price: 7, sweet: 1, al: ['milk'], color: 'green', hex: '#b5d48c', unlock: 4,
    fact: '抹茶是把整片茶叶磨成粉，所以吃抹茶等于把茶叶也一起吃下去了。' },
  { id: 'lemonfrost', cat: 'frost', name: '柠檬糖霜', price: 5, sweet: 3, al: [], color: 'yellow', hex: '#f8e27a', unlock: 5,
    fact: '柠檬糖霜只有糖粉和柠檬汁两样东西，没有奶也没有蛋，但是非常甜。' },
  { id: 'blue', cat: 'frost', name: '蝶豆花奶油', price: 8, sweet: 2, al: ['milk'], color: 'blue', hex: '#8fb8f0', unlock: 5,
    fact: '蝶豆花泡出来的水是蓝色的，挤几滴柠檬汁进去，会一下子变成紫色！' },
  { id: 'taro', cat: 'frost', name: '香芋奶油', price: 8, sweet: 2, al: ['milk'], color: 'purple', hex: '#c3a3e6', unlock: 5,
    fact: '香芋奶油的淡紫色来自紫薯和芋头泥。' },

  { id: 't_straw', cat: 'top', name: '鲜草莓', price: 3, sweet: 1, al: [], fruit: 'strawberry', mood: '清新', unlock: 1,
    fact: '整颗草莓摆在最上面，最好在送出前才放，不然汁水会把奶油染红。' },
  { id: 't_mango', cat: 'top', name: '芒果丁', price: 3, sweet: 1, al: [], fruit: 'mango', mood: '清新', unlock: 1,
    fact: '切芒果的诀窍：先沿着扁扁的果核切下两片，再在果肉上划出格子，一翻就是一朵“芒果花”。' },
  { id: 'mint', cat: 'top', name: '薄荷叶', price: 1, sweet: 0, al: [], mood: '清新', unlock: 1,
    fact: '薄荷叶几乎不甜。放一小片在蛋糕上，颜色一下子就清新了。' },
  { id: 'sprinkles', cat: 'top', name: '彩色糖针', price: 2, sweet: 2, al: [], mood: '热闹', unlock: 1,
    fact: '彩色糖针几乎全是糖，撒一小把，甜度就会往上蹿。' },
  { id: 'sugarflower', cat: 'top', name: '糖霜小花', price: 3, sweet: 2, al: ['egg'], mood: '温柔', unlock: 1,
    fact: '糖霜小花是用糖粉和蛋白做的“蛋白糖霜”。看不出来，但它含有鸡蛋！' },
  { id: 'plaque', cat: 'top', name: '巧克力牌', price: 3, sweet: 1, al: ['milk'], mood: '祝贺', choco: true, unlock: 1,
    fact: '巧克力牌上的字是用白巧克力写的。白巧克力里没有可可粉，只有可可脂、糖和奶。' },
  { id: 't_blue', cat: 'top', name: '蓝莓粒', price: 3, sweet: 1, al: [], fruit: 'blueberry', mood: '清新', unlock: 2,
    fact: '蓝莓表面那层白白的“霜”叫果粉，是蓝莓自己长出来保护自己的，说明它很新鲜。' },
  { id: 'almond', cat: 'top', name: '杏仁片', price: 2, sweet: 0, al: ['nut'], mood: '温暖', unlock: 2,
    fact: '杏仁片是坚果，烤过以后会变得金黄酥脆。' },
  { id: 'star', cat: 'top', name: '星星糖', price: 3, sweet: 2, al: [], mood: '梦想', unlock: 3,
    fact: '星星糖是把糖浆倒进星星形状的小模子里，冷却后就变硬了。' },
  { id: 'gold', cat: 'top', name: '食用金箔', price: 6, sweet: 0, al: [], mood: '隆重', unlock: 4,
    fact: '食用金箔真的是金子，被敲得比头发还要薄几百倍。金子不会被身体吸收，也没有味道。' },
  { id: 'macaron', cat: 'top', name: '马卡龙', price: 5, sweet: 2, al: ['nut', 'egg'], mood: '浪漫', unlock: 5,
    fact: '马卡龙的外壳是用杏仁粉和蛋白做的，所以它既含坚果又含鸡蛋。' }
];

const FRUITS = { strawberry: { name: '草莓', icon: '🍓' }, mango: { name: '芒果', icon: '🥭' }, blueberry: { name: '蓝莓', icon: '🫐' } };

// 口味要求：只要蛋糕里有其中任意一样就算有
const GROUPS = {
  choco: { name: '巧克力味', ids: ['choco', 'vegan', 'oreo', 'hazel', 'ganache', 'plaque'] },
  strawberry: { name: '草莓', ids: ['strawberry', 't_straw'] },
  mango: { name: '芒果', ids: ['mango', 't_mango'] },
  blueberry: { name: '蓝莓', ids: ['blueberry', 't_blue'] },
  fruit: { name: '水果', ids: ['strawberry', 'mango', 'blueberry', 't_straw', 't_mango', 't_blue'] },
  matcha: { name: '抹茶', ids: ['matcha', 'matchacream'] },
  redbean: { name: '红豆', ids: ['redbean'] },
  carrot: { name: '胡萝卜', ids: ['carrot'] },
  lemon: { name: '柠檬', ids: ['lemon', 'lemonfrost'] }
};

const PEOPLE = {
  aunt: { name: '小麦姑姑', avatar: '👩‍🍳', role: '星期六蛋糕房的主人' },
  grandma: { name: '花店外婆', avatar: '👵', role: '隔壁“星期天花店”的老店主' },
  tangtang: { name: '糖糖', avatar: '👧', role: '同班同学，合唱团的' },
  zhou: { name: '周爷爷', avatar: '👴', role: '退休的数学老师' },
  li: { name: '李阿姨', avatar: '👩', role: '儿子对坚果过敏' },
  xiaoya: { name: '小雅', avatar: '👧🏻', role: '一对双胞胎里的姐姐' },
  coach: { name: '高教练', avatar: '🧑‍🦱', role: '少年篮球队的教练' },
  painter: { name: '方阿姨', avatar: '👩‍🎨', role: '画家' },
  dabao: { name: '大宝妈妈', avatar: '🤱', role: '宝宝刚满一岁' },
  postman: { name: '老邮递员', avatar: '🧔', role: '在这条街送了二十年信' },
  wang: { name: '王叔叔', avatar: '👨‍🍳', role: '街口面馆的老板' },
  teacher: { name: '林老师', avatar: '👩‍🏫', role: '五年级班主任' },
  ahe: { name: '阿禾', avatar: '🧒', role: '全家吃素的新同学' },
  susu: { name: '苏苏学姐', avatar: '👩‍🎤', role: '美术社社长' },
  guest: { name: '客人', avatar: '🙂', role: '路过的客人' }
};

// size 尺寸档位；ppl 人数（给提示用）；allergy 不能含的过敏原；sweet 甜度档；must 必须有的口味；color 主色；
// candle 数字蜡烛（0 表示不要蜡烛，不写表示随意）；avoid 不要的食材；avoidGroups 不要的口味；mood 加分的心意；budget 预算
const DAYS = [
  { stock: { strawberry: 5, mango: 3 }, orders: [
    { who: 'tangtang', memo: '生日蛋糕，粉色', size: 2, ppl: 6, sweet: 3, color: 'pink', candle: 12, mood: '热闹', budget: 50,
      text: '明天是我十二岁生日！要一个粉粉的蛋糕，越甜越好！吃蛋糕的有我、爸爸妈妈，还有我请的三个好朋友。蜡烛就插我的岁数。我攒了 50 元。',
      happy: '粉粉的、甜甜的、还有十二！我要在全班面前许愿！' },
    { who: 'zhou', memo: '老伴的生日，要少糖', size: 0, ppl: 2, sweet: 0, must: ['fruit'], candle: 87, mood: '清新', budget: 25,
      text: '小朋友，我老伴下周过生日。她血糖有点高，医生说甜的要少吃。她喜欢水果。就我们老两口，吃不了多少。蜡烛插她的岁数——考考你：是个两位数，十位比个位大 1，两个数字加起来是 15。',
      happy: '八十七，一点不差！老伴肯定要说我又在考小孩了，哈哈。' },
    { who: 'grandma', memo: '花店十周年，不要巧克力', size: 3, ppl: 12, sweet: 2, color: 'white', avoidGroups: ['choco'], mood: '清新', budget: 70,
      text: '我是隔壁星期天花店的外婆呀！花店开张十周年，想请街坊们尝尝。来的人大概十二个。外婆不爱吃巧克力，喜欢清清爽爽的白色，甜度适中就好。',
      happy: '白白净净，像一束满天星。街坊们有口福啦！' }
  ] },
  { stock: { strawberry: 2, mango: 2, blueberry: 3 }, orders: [
    { who: 'li', memo: '儿子的巧克力蛋糕', size: 2, ppl: 7, allergy: ['nut'], sweet: 2, must: ['choco'], mood: '祝贺', budget: 55,
      text: '我儿子对坚果过敏，花生、核桃、杏仁一点都不能碰。他刚当上了小组长，想请组里的同学吃蛋糕——他们小组 6 个人，再加上班主任。他最爱巧克力，甜度适中就行。',
      happy: '全是巧克力，还没有坚果，他能放心地吃个够了！' },
    { who: 'xiaoya', memo: '双胞胎生日，蓝莓', size: 1, ppl: 4, allergy: ['milk'], must: ['blueberry'], candle: 11, mood: '热闹', budget: 40,
      text: '我一喝牛奶就肚子疼，医生说是乳糖不耐受。可是今天是我和妹妹的生日！我们是双胞胎，今年 11 岁。我们想要蓝莓味的蛋糕，就我们一家四口吃。',
      happy: '没有一点点牛奶，还是蓝莓味！妹妹一定会尖叫的！' },
    { who: 'coach', memo: '篮球队庆功，芒果', size: 2, ppl: 9, sweet: 2, must: ['mango'], mood: '热闹', budget: 55,
      text: '队员们打进决赛啦！给他们庆祝一下，加上我一共 9 个人。孩子们说了，夏天就要吃芒果！甜度适中就好，太甜了他们下午还要训练。',
      happy: '芒果！孩子们会把盘子舔干净的。' },
    { who: 'painter', memo: '画展开幕，要草莓', size: 3, ppl: 10, sweet: 1, color: 'green', must: ['strawberry'], mood: '清新', budget: 75,
      text: '我的画展明天开幕！我想要一个绿色的蛋糕，像春天的草地，上面一定要有红红的草莓。来看展的朋友大概十个。我不喜欢太甜，微甜就好。',
      happy: '绿草地上的小草莓！我都舍不得切了。' }
  ] },
  { stock: { strawberry: 3, mango: 1, blueberry: 2 }, orders: [
    { who: 'zhou', memo: '自己的生日，少糖，红豆', size: 2, ppl: 6, sweet: 0, must: ['redbean'], candle: 84, mood: '温暖', budget: 45,
      text: '上回的蛋糕老伴可喜欢了！这回轮到我过生日。我也得少吃糖。我的岁数？比老伴小 3 岁。儿子一家也来：儿子、儿媳，还有一对双胞胎孙女。我们这辈人啊，就爱吃豆沙。',
      happy: '八十四！你这数学，比我当年的学生强。' },
    { who: 'dabao', memo: '宝宝一周岁', size: 2, ppl: 7, sweet: 0, allergy: ['nut'], candle: 1, mood: '温柔', budget: 50,
      text: '大宝满一岁啦！这是他第一次吃蛋糕。医生说一岁的宝宝不能吃太甜，坚果也先别碰。来的人有我们一家三口，加上两边的爷爷奶奶。',
      happy: '大宝一直盯着蜡烛看，口水都流下来了！' },
    { who: 'postman', memo: '退休欢送会，胡萝卜', size: 4, ppl: 18, sweet: 1, must: ['carrot'], mood: '温暖', budget: 100,
      text: '我送了二十年信，明天退休啦。邮局的同事要给我办欢送会，我们局里一共 18 个人。我最爱吃胡萝卜蛋糕，甜度嘛，微甜就好。',
      happy: '这是我收到过最好的一封“信”。' },
    { who: 'tangtang', memo: '合唱团庆功，芒果', size: 4, ppl: 16, color: 'yellow', must: ['mango'], mood: '热闹', budget: 90,
      text: '我们合唱团拿了一等奖！团里 15 个人，指挥老师说她只吃一小口，也算一个人吧。蛋糕要黄色的，跟我们的演出服一样！我还想要芒果！',
      happy: '黄澄澄的芒果蛋糕！老师说下次比赛还来你这里订！' }
  ] },
  { stock: { strawberry: 2, mango: 2, blueberry: 2 }, orders: [
    { who: 'wang', memo: '女儿 10 岁，抹茶', size: 1, ppl: 3, allergy: ['wheat'], must: ['matcha'], candle: 10, mood: '祝贺', budget: 40,
      text: '说来好笑，我开面馆的，女儿却有乳糜泻——小麦做的东西一点都不能吃，面粉、饼干都不行。她明天 10 岁，家里就我们三口。她最爱抹茶。',
      happy: '她终于能和同学一样吃生日蛋糕了。谢谢你，真的。' },
    { who: 'teacher', memo: '全班茶话会，要隆重', size: 4, ppl: 20, allergy: ['nut'], sweet: 2, mood: '隆重', budget: 110,
      text: '期末了，我想谢谢班上的孩子们，一共 20 个人。要一个最大的、隆重一点的蛋糕！对了，班里有个孩子对花生过敏，坚果一样都不能放。甜度适中。',
      happy: '孩子们一定会记住这个下午的。' },
    { who: 'xiaoya', memo: '妈妈的生日，蓝莓', size: 2, ppl: 6, allergy: ['milk'], color: 'white', must: ['blueberry'], mood: '清新', budget: 60,
      text: '妈妈过生日啦！她和我一样，喝牛奶会肚子疼。我们家四口人，再加上外公外婆。妈妈最喜欢大海，我想要白白的蛋糕，像海浪的泡沫，里面要有蓝莓。',
      happy: '白色的海浪，蓝色的蓝莓……妈妈会哭的，我知道。' },
    { who: 'grandma', memo: '老朋友来访，草莓和芒果', size: 0, ppl: 2, candle: 0, must: ['strawberry', 'mango'], mood: '温柔', budget: 30,
      text: '外婆的老朋友从外地来看我。就我们两个老太太，一人一小块。这不是生日，别放蜡烛啦。她爱吃草莓，我爱吃芒果，你看着办吧。',
      happy: '一半草莓一半芒果，我们俩谁也不用让着谁啦。' }
  ] },
  { stock: { strawberry: 2, mango: 1, blueberry: 2 }, orders: [
    { who: 'ahe', memo: '送糖糖的小蛋糕', size: 0, ppl: 2, allergy: ['egg', 'milk'], sweet: 3, mood: '热闹', budget: 35,
      text: '我家吃素，不吃鸡蛋，也不吃牛奶。糖糖上次请我吃了她的生日蛋糕，我想回送她一个小蛋糕，就我们俩吃。她最爱甜甜的，越甜越好！',
      happy: '我们家也能吃的蛋糕！糖糖肯定想不到。' },
    { who: 'susu', memo: '毕业展“蓝色的梦”', size: 3, ppl: 13, sweet: 1, color: 'blue', mood: '梦想', budget: 90,
      text: '美术社的毕业展主题叫“蓝色的梦”！全社 13 个人。我想要一个蓝色的蛋糕，上面要有一点“梦想”的感觉。不过大家都怕胖，微甜就好。',
      happy: '这就是“蓝色的梦”！我要把它画下来。' },
    { who: 'li', memo: '爸爸 45 岁，柠檬', size: 1, ppl: 4, allergy: ['nut'], sweet: 0, must: ['lemon'], candle: 45, mood: '清新', budget: 45,
      text: '儿子说上次的巧克力蛋糕是他吃过最好吃的！这回是他爸爸 45 岁生日。他爸爸不爱吃甜，越少糖越好，最喜欢柠檬。我们家三口人，加上奶奶。儿子还是不能碰坚果。',
      happy: '酸酸的、不太甜，正合他爸爸的口味。' },
    { who: 'coach', memo: '拿了冠军！芒果', size: 2, ppl: 9, color: 'yellow', must: ['mango'], mood: '隆重', budget: 70,
      text: '我们拿冠军啦！！奖杯旁边要放一个最隆重的蛋糕！还是全队加我 9 个人。孩子们说还要芒果，而且整个蛋糕要金灿灿的黄色！',
      happy: '冠军蛋糕！孩子们非要先拍一百张照片再吃。' }
  ] },
  { stock: { strawberry: 3, mango: 2, blueberry: 1 }, orders: [
    { who: 'zhou', memo: '金婚纪念，要隆重', size: 3, ppl: 11, sweet: 0, color: 'yellow', candle: 50, mood: '隆重', budget: 80,
      text: '下个月是我和老伴结婚 50 周年，金婚！要金黄金黄的颜色，隆重一点。儿孙都回来：我俩，加上三个孩子，他们各自成了家，每家都是三口人。我俩还是得少吃糖。蜡烛就插我们结婚的年数。',
      happy: '五十年啦……谢谢你，小店长，这个蛋糕我们会记一辈子。' },
    { who: 'wang', memo: '女儿班级联欢，粉色草莓', size: 4, ppl: 18, allergy: ['wheat'], color: 'pink', must: ['strawberry'], mood: '热闹', budget: 120,
      text: '女儿班上开联欢会，她想带个蛋糕去，全班 18 个人。还是不能有小麦！上次的抹茶蛋糕她念叨了一礼拜。这回她要粉红色的，还要有草莓。',
      happy: '她说这次要请全班同学都尝尝她“能吃的蛋糕”。' },
    { who: 'tangtang', memo: '和阿禾一起给班主任过节', size: 4, ppl: 20, allergy: ['nut', 'egg'], sweet: 2, mood: '祝贺', budget: 120,
      text: '我和阿禾要给林老师一个惊喜，全班一共 20 个人！林老师对坚果过敏，前几天她还说自己吃鸡蛋会起疹子。甜度适中，要有“祝贺”的感觉，我们要在上面写“谢谢林老师”！',
      happy: '我们把“谢谢林老师”写得超大！' },
    { who: 'grandma', memo: '花园下午茶，紫色', size: 2, ppl: 8, sweet: 1, color: 'purple', must: ['fruit'], avoid: ['almond', 'macaron'], mood: '温柔', budget: 60,
      text: '外婆想在花店办一个下午茶，请 8 位客人。想要一个紫色的蛋糕，像薰衣草那样。要有一点水果，微甜就好。外婆的牙最近不太好，杏仁片、马卡龙这种脆脆硬硬的就别放啦。',
      happy: '紫色配我的薰衣草，正好！' }
  ] },
  { stock: { strawberry: 2, mango: 2, blueberry: 2 }, orders: [
    { who: 'li', memo: '三个孩子的合办生日', size: 2, ppl: 9, allergy: ['nut', 'milk', 'wheat'], sweet: 2, candle: 30, mood: '热闹', budget: 70,
      text: '我们三家想一起给孩子们办个生日会：我儿子 9 岁、小雅 11 岁、王叔叔的女儿 10 岁。三个孩子加上六个家长。我儿子不能碰坚果，小雅不能喝牛奶，王叔叔的女儿不能吃小麦。蜡烛就插三个孩子的岁数加起来。甜度适中！',
      happy: '三个孩子终于能吃同一个蛋糕了！这比什么礼物都好。' },
    { who: 'postman', memo: '个人画展，胡萝卜', size: 3, ppl: 14, sweet: 0, must: ['carrot'], mood: '温暖', budget: 90,
      text: '退休以后我开始学画画了，下周开个人画展，来 14 位朋友。还是想吃胡萝卜蛋糕，可是医生说我得控糖。要少糖的。',
      happy: '我把你的蛋糕也画进画里，好不好？' },
    { who: 'aunt', free: true, memo: '姑姑回来了！',
      text: '我回来啦！这七天，你听懂了这么多人的话：谁不能喝牛奶、谁要少吃糖、谁家几口人……最后一个蛋糕，就给你自己做吧。随便用，不用管预算，也不用管甜不甜。',
      happy: '真好看。这就是你的味道。' }
  ] }
];

const INTRO = [
  '亲爱的小店长：姑姑要去巴黎参加甜点大赛啦！这七天，“星期六蛋糕房”就交给你了。',
  '来订蛋糕的客人，不会直接告诉你“要 8 寸、低糖、不含坚果”。他们会说“一家人加上爷爷奶奶”“他血糖有点高”“她对花生过敏”……',
  '你要做的，就是把这些话一句一句听懂：几个人吃？有没有人过敏？要多甜？想要什么口味、什么颜色？预算够不够？',
  '每天早上先看看预订本。新鲜水果每天只到货几份，谁一定要用，要提前想好。',
  '柜台上有一本《甜点宝典》，写着每样食材的价钱、甜度和过敏原。好啦，在招牌上写下你的名字吧！'
];

const LETTERS = [
  { text: '第一天辛苦啦！告诉你一个秘密：做蛋糕最重要的不是手艺，而是把客人的话听完、听懂。明天会到几样新东西：抹茶戚风、蓝莓、奶油奶酪霜和杏仁片。记住，杏仁是坚果哦。',
    unlock: ['matcha', 'blueberry', 't_blue', 'cheese', 'almond'] },
  { text: '今天比赛的评委问我：做蛋糕最怕什么？我说，最怕过敏原。牛奶、鸡蛋、坚果、小麦是最常见的四种，而且常常藏在想不到的地方——比如糖霜小花里有蛋白。明天新到：胡萝卜核桃蛋糕、红豆沙、椰子奶油和星星糖。',
    unlock: ['carrot', 'redbean', 'coconut', 'star'] },
  { text: '巴黎的水果贵得吓人，一颗草莓都舍不得浪费。咱们店也一样：早上翻翻预订本，想清楚谁“非要不可”，谁“有没有都行”。明天新到：不含小麦的米粉戚风、榛子巧克力酱、抹茶奶油和食用金箔。',
    unlock: ['rice', 'hazel', 'matchacream', 'gold'] },
  { text: '今天的比赛题目是“蓝色”。我用了蝶豆花：泡在水里是蓝的，挤一点柠檬汁就变成紫色，评委都看呆了！明天给你寄去一大箱：纯素可可胚、柠檬酱、柠檬糖霜、蝶豆花奶油、香芋奶油和马卡龙。',
    unlock: ['vegan', 'lemon', 'lemonfrost', 'blue', 'taro', 'macaron'] },
  { text: '我进决赛啦！甜度这件事啊，就像做加法：蛋糕胚加一点，夹心加一点，奶油加一点，装饰再加一点……一不小心就超了。下手前先在心里算一算。',
    unlock: [] },
  { text: '明天我就回家啦！这几天，街坊们打电话来都在夸你，说星期六蛋糕房来了一位会“听话”的小店长。最后一天，好好享受吧。',
    unlock: [] }
];

const RANKS = [
  { min: 0, name: '见习小帮手', desc: '每个蛋糕都是一次练习，慢慢来就好。' },
  { min: 56, name: '甜点学徒', desc: '你已经能听懂大部分客人的话了！' },
  { min: 66, name: '贴心甜点师', desc: '客人们都愿意把心里话告诉你。' },
  { min: 74, name: '星期六蛋糕房店长', desc: '姑姑说：这家店可以放心交给你了。' }
];

const DECOR = [
  { id: 'bunting', name: '彩旗', icon: '🎏', cost: 30, desc: '屋檐下挂一串彩色小旗子' },
  { id: 'board', name: '小黑板菜单', icon: '🪧', cost: 40, desc: '门口立一块写着“今日推荐”的小黑板' },
  { id: 'pots', name: '门口盆栽', icon: '🪴', cost: 50, desc: '门口摆两盆胖胖的绿植' },
  { id: 'lights', name: '暖光灯串', icon: '💡', cost: 60, desc: '傍晚亮起一串小灯' },
  { id: 'bell', name: '门铃', icon: '🔔', cost: 70, desc: '客人进门时叮铃一声' },
  { id: 'dog', name: '店狗布丁', icon: '🐶', cost: 100, desc: '一只爱在门口晒太阳的柯基' }
];

const RANDOM_BANK = {
  who: ['tangtang', 'zhou', 'li', 'xiaoya', 'coach', 'painter', 'dabao', 'postman', 'wang', 'teacher', 'ahe', 'susu', 'grandma'],
  to: ['我奶奶', '我们班主任', '我的好朋友', '楼下的邻居', '合唱团', '我哥哥', '我的钢琴老师', '我们篮球队', '我表妹', '我爸爸'],
  allergy: { milk: '有人一喝牛奶就肚子疼', egg: '有人对鸡蛋过敏', nut: '有人对花生和坚果过敏', wheat: '有人不能吃小麦做的东西' },
  sweet: ['医生说要少吃糖', '微微甜一点就好', '甜度适中', '越甜越好'],
  color: { white: '要白白的', pink: '要粉粉的', brown: '要巧克力色的', green: '要绿色的', yellow: '要黄澄澄的', orange: '要橙色的', blue: '要蓝色的', purple: '要紫色的' },
  mood: { 清新: '清清爽爽的', 热闹: '热热闹闹的', 温柔: '温温柔柔的', 祝贺: '有“祝贺”的感觉', 温暖: '暖暖的', 梦想: '有一点“梦想”的感觉', 隆重: '隆重一点', 浪漫: '浪漫一点' }
};
