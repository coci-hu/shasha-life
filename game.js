/* 《杀头CP · 莎莎的生活》 —— 单页剧情向乒乓游戏 */
(() => {
'use strict';

/* ================= 基础 ================= */
const $ = (s) => document.querySelector(s);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const rand = (a, b) => a + Math.random() * (b - a);
const pad2 = (n) => String(n).padStart(2, '0');

const SCREENS = ['title', 'vn', 'videoScreen', 'phone', 'match', 'ending', 'gallery'];
function show(id) {
  SCREENS.forEach(k => $('#' + k).classList.toggle('active', k === id));
}

/* ================= 状态 ================= */
const DEFAULT_STATE = {
  focus: 70, heart: 0, chem: 0, cp: 0,
  matchWins: 0, finalWin: false, mic: null, block: 'start'
};
let S = { ...DEFAULT_STATE };
const SAVE_KEY = 'shasha404_save_v1';
const END_KEY = 'shasha404_endings_v1';

function saveGame(block) {
  S.block = block;
  try { localStorage.setItem(SAVE_KEY, JSON.stringify(S)); } catch (e) {}
}
function loadSave() {
  try { return JSON.parse(localStorage.getItem(SAVE_KEY) || 'null'); } catch (e) { return null; }
}
function clearSave() { try { localStorage.removeItem(SAVE_KEY); } catch (e) {} }
function unlockEnding(id) {
  try {
    const arr = JSON.parse(localStorage.getItem(END_KEY) || '[]');
    if (!arr.includes(id)) arr.push(id);
    localStorage.setItem(END_KEY, JSON.stringify(arr));
  } catch (e) {}
}

/* ================= 声音 ================= */
let AC = null;
function beep(freq, dur, vol) {
  try {
    if (!AC) AC = new (window.AudioContext || window.webkitAudioContext)();
    const o = AC.createOscillator(), g = AC.createGain();
    o.type = 'sine'; o.frequency.value = freq;
    g.gain.value = vol || 0.03;
    g.gain.exponentialRampToValueAtTime(0.0001, AC.currentTime + (dur || 0.06));
    o.connect(g); g.connect(AC.destination);
    o.start(); o.stop(AC.currentTime + (dur || 0.06));
  } catch (e) {}
}

/* ================= 图像资料 ================= */
const ART = {
  bg_training: ['assets/bg_training.jpg', '训练馆 · 六点四十'],
  bg_arena: ['assets/bg_arena.jpg', '比赛场馆 · 决赛夜'],
  bg_press: ['assets/bg_press.jpg', '混采区 · 无数支话筒'],
  bg_locker: ['assets/bg_locker.jpg', '更衣室 · 没有署名的礼物'],
  bg_city: ['assets/bg_city.jpg', '馆外 · 十点的街'],
  cg_shasha: ['assets/cg_shasha.jpg', '莎莎 · 世界第一'],
  cg_datou: ['assets/cg_datou.jpg', '大头 · 混双搭档'],
  cg_duo: ['assets/cg_duo.jpg', '入场通道 · 他靠得太近'],
  cg_stare: ['assets/cg_stare.jpg', '走廊尽头 · 他在看你'],
  cg_mic: ['assets/cg_mic.jpg', '他递来的话筒'],
  cg_lv: ['assets/cg_lv.jpg', '球包与玫瑰'],
  cg_fans: ['assets/cg_fans.jpg', '馆外 · 围堵的人群'],
  cg_phone: ['assets/cg_phone.jpg', '凌晨 · 刷不完的评论'],
  cg_trophy: ['assets/cg_trophy.jpg', '冠军领奖台'],
  cg_rooftop: ['assets/cg_rooftop.jpg', '天台 · 城市在脚下'],
  cg_datou_stand: ['assets/cg_datou_stand.jpg', '男单决赛 · 他坐在空看台'],
  cg_sasa_night: ['assets/cg_sasa_night.jpg', '决赛前夜 · 十一点的球馆'],
  cg_net: ['assets/cg_net.jpg', '赛点 · 球停在网前'],
  cg_legs_datou: ['assets/cg_legs_datou.jpg', '训练馆长椅 · 没有训练痕迹的腿'],
  cg_legs_shasha: ['assets/cg_legs_shasha.jpg', '球台边 · 训练留下的痕迹'],
  cg_legs_compare: ['assets/cg_legs_compare.jpg', '热搜图 · 漫画腿 VS 训练腿'],
  cg_legs_stand: ['assets/cg_legs_stand.jpg', '比赛截图 · 猜猜哪双是男人的腿'],
  cg_racket_broken: ['assets/cg_racket_broken.jpg', '更衣室 · 被踩断的球拍'],
  cg_datou_broken: ['assets/cg_datou_broken.jpg', '空场馆 · 他坐了很久'],
  cg_phone_hate: ['assets/cg_phone_hate.jpg', '热搜 · 全是骂他的'],
  cg_shasha_racket: ['assets/cg_shasha_racket.jpg', '我蹲下去，把断拍捡起来'],
  cg_first_win: ['assets/cg_first_win.jpg', '三年前 · 第一场混双'],
  cg_datou_alone: ['assets/cg_datou_alone.jpg', '通道 · 他被围在中间'],
  photo_a: ['media/photo_a.jpg', '混采区 · 粉丝拍到的原图'],
  photo_b: ['media/photo_b.jpg', '现场粉丝拍摄 · 他挡在你前面']
};
const GALLERY_ORDER = Object.keys(ART);

/* ================= 剧情 ================= */
const STORY = {
  /* ---------- 序章 ---------- */
  start: [
    { bg: 'assets/bg_training.jpg', chap: ['序章 · 六点四十', 'MORNING SESSION'] },
    { n: '旁白', cls: 'sys', t: '训练馆的灯，比太阳先亮。' },
    { n: '旁白', cls: 'sys', t: '蓝色球台一排排铺过去，空气里有胶水和汗的味道。' },
    { n: '莎莎', cls: 'me', t: '我叫莎莎。短发，右手握拍，世界排名第一。', img: 'assets/cg_shasha.jpg', cap: ART.cg_shasha[1] },
    { n: '莎莎', cls: 'me', t: '——至少今天还是。' },
    { n: '旁白', cls: 'sys', t: '球台另一头，我的混双搭档正在拆一只新包。队里都叫他大头。' },
    { n: '旁白', cls: 'sys', t: '这个点，整片场地只有我们俩。后来我才知道，早场是他包的。' },
    { n: '大头', t: '早啊莎莎。新包，限量，全球三只。给你留了一只。', img: 'assets/cg_datou.jpg', cap: ART.cg_datou[1] },
    { n: '莎莎', cls: 'me', t: '我不要包。我要你别再把球打下网。' },
    { n: '大头', t: '那我打飞给你看？' },
    { n: '莎莎', cls: 'me', t: '你为什么每天都来这么早？' },
    { n: '大头', t: '因为你会来。' },
    { n: '旁白', cls: 'sys', t: '说完，他把那只全球三只的限量包垫在屁股底下，坐下了。' },
    { n: '莎莎', cls: 'me', t: '……你坐包上？' },
    { n: '大头', t: '它防水。你们的长凳不行。' },
    { n: '教练', cls: 'bad', t: '都过来。今天混双模拟赛，对手是香港组合。莎莎，盯住他接球。大头，你别抢她的球。' },
    { n: '大头', t: '我什么时候抢过——（被教练看一眼）……好吧，偶尔。' },
    { choice: [
      { t: '「先练跑位。」', cls: 'focus', eff: { focus: 8, chem: 5 }, go: 'ch1' },
      { t: '「他打他的，我打我的。」', cls: 'focus', eff: { focus: 4, heart: -3, chem: -5 }, go: 'ch1' },
      { t: '「教练，能换搭档吗？」', cls: 'focus', eff: { focus: 5, heart: -5, chem: -12 }, go: 'ch1b' }
    ] }
  ],
  ch1b: [
    { n: '大头', t: '换谁？谁能有我这么贵的球拍。' },
    { n: '莎莎', cls: 'me', t: '你的球拍是贴牌的。' },
    { n: '大头', t: '……你怎么知道。' },
    { n: '教练', cls: 'bad', t: '别吵了。上场。' },
    { go: 'ch1' }
  ],
  ch1: [
    { bg: 'assets/bg_training.jpg', chap: ['第一章 · 混双模拟赛', 'MIXED DOUBLES · GAME 1'] },
    { n: '旁白', cls: 'sys', t: '先到五分。我尽量不看场边那块写着他名字的灯牌。' },
    { n: '莎莎', cls: 'me', t: '发球之前，我只看球。' },
    { match: 'm1', go: 'ch1_after' }
  ],
  ch1_after: [
    { n: '旁白', cls: 'sys', t: '七分打完，我脸上多了一个球印。' },
    { n: '旁白', cls: 'sys', t: '中局他一板抽过来，球不偏不倚，砸在我脸上。' },
    { n: '莎莎', cls: 'me', t: '……你打球，还是打我？' },
    { n: '大头', t: '球路有点飘。' },
    { n: '莎莎', cls: 'me', t: '飘到我脸上？' },
    { n: '旁白', cls: 'sys', t: '还有一球，他整个人趴在球台上，手臂伸到最长，球从指尖底下滚了过去。' },
    { n: '莎莎', cls: 'me', t: '你站起来就够得着。' },
    { n: '大头', t: '站起来来不及。' },
    { n: '旁白', cls: 'sys', t: '最离谱的是第三球——他直接用一只手去抓球。' },
    { n: '旁白', cls: 'sys', t: '没抓到。球从他指缝里溜走，他站在原地，盯着自己的手看。' },
    { n: '莎莎', cls: 'me', t: '你是来打球的，还是来抓娃娃的？' },
    { n: '大头', t: '规则又没说不能用手。' },
    { n: '莎莎', cls: 'me', t: '规则说了。用拍。' },
    { n: '旁白', cls: 'sys', t: '我深吸一口气。世界第一的搭档，是个连规则都没看完的人。' },
    { n: '旁白', cls: 'sys', t: '比赛结束，我扶着球台，半天没直起腰。' },
    { n: '大头', t: '你还好吗？' },
    { n: '莎莎', cls: 'me', t: '别跟我说话。' },
    { n: '大头', t: '我给你拧瓶水。' },
    { n: '莎莎', cls: 'me', t: '拧开，放那儿，然后离我三米。' },
    { n: '大头', t: '……三米？' },
    { n: '莎莎', cls: 'me', t: '五米。' },
    { n: '旁白', cls: 'sys', t: '场边有人笑。我笑不出来，我只想就地躺下。' },
    { n: '教练', cls: 'bad', t: '赢了也好，输了也好——这场球你几乎一个人打三个。' },
    { n: '大头', t: '我那是……战术性让位。' },
    { n: '莎莎', cls: 'me', t: '你的位置在我左边，不在我拍子上。' },
    { n: '旁白', cls: 'sys', t: '场边有人笑。大头也笑，露出一颗虎牙，像完全不在意。' },
    { n: '旁白', cls: 'sys', t: '直到我转身，他才低头，把球拍擦了又擦。' },
    { n: '旁白', cls: 'sys', t: '我回到座位，发现球拍手柄上多了一层新缠的胶带，缠得很整齐。' },
    { n: '莎莎', cls: 'me', t: '谁动过我的拍子？' },
    { n: '大头', t: '磨手。我戴着手套缠的。' },
    { n: '莎莎', cls: 'me', t: '下次先问我。' },
    { n: '大头', t: '……好。', eff: { chem: 2 } },
    { n: '旁白', cls: 'sys', t: '局间休息，他偷偷学我的甩腕发球。球没发出去，拍子飞了。' },
    { n: '大头', t: '拍子质量问题。' },
    { n: '莎莎', cls: 'me', t: '拍子没问题。' },
    { go: 'ch2' }
  ],

  /* ---------- 采访 ---------- */
  ch2: [
    { bg: 'assets/bg_press.jpg', chap: ['第二章 · 混采区', 'MIXED ZONE'] },
    { n: '旁白', cls: 'sys', t: '混双那场球，被人剪成了十五秒短视频。' },
    { n: '旁白', cls: 'sys', t: '第一秒，是他把球打在我脸上。' },
    { video: 'media/clip_a.mp4', poster: 'assets/cg_net.jpg', cap: '现场回放 · 这一球打脸', go: 'ch2b' }
  ],
  ch2b: [
    { n: '旁白', cls: 'sys', t: '视频三百万赞。标题是《世界第一被搭档爆头》。' },
    { n: '莎莎', cls: 'me', t: '我不是被爆头。我是被队友暗算。' },
    { n: '大头', t: '那球有风。' },
    { n: '莎莎', cls: 'me', t: '球是你打的。' },
    { bg: 'assets/bg_press.jpg' },
    { n: '旁白', cls: 'sys', t: '混采区。无数支话筒，像一片竖起来的金属芦苇。' },
    { n: '记者', cls: 'bad', t: '莎莎，今天的配合怎么评价？', img: 'media/photo_a.jpg', cap: ART.photo_a[1] },
    { n: '莎莎', cls: 'me', t: '还在磨合。他开局几拍有进步。' },
    { n: '旁白', cls: 'sys', t: '话筒还没递到我面前，一只手先伸了过来。' },
    { n: '大头', t: '用这个。这个收音好。', img: 'assets/cg_mic.jpg', cap: ART.cg_mic[1] },
    { n: '记者', cls: 'bad', t: '……这是您自己的话筒。' },
    { n: '大头', t: '对。她只拿我的。' },
    { n: '记者', cls: 'bad', t: '请问……您那边的包，是品牌赞助吗？' },
    { n: '大头', t: '我爸赞助的。' },
    { n: '旁白', cls: 'sys', t: '周围安静了一秒。快门声像下雨。' },
    { n: '旁白', cls: 'sys', t: '后来我才知道，那天混采区一半的机位，都是他家投的。' },
    { choice: [
      { t: '接过话筒，先说：「问球。」', cls: 'focus', eff: { focus: 2, heart: -2, cp: 10 }, go: 'ch2c_mic' },
      { t: '拿记者的话筒。', cls: 'focus', eff: { focus: 8, heart: -5, chem: -3 }, go: 'ch2c_mic_no' },
      { t: '把两支都推开：「先问球。」', cls: 'focus', eff: { focus: 10, heart: 2 }, go: 'ch2c_ball' }
    ] }
  ],
  ch2c_mic: [
    { n: '旁白', cls: 'sys', t: '我接过，但没有看他。' },
    { n: '莎莎', cls: 'me', t: '问球。' },
    { n: '大头', t: '行。那问球。', img: 'assets/cg_datou.jpg', cap: ART.cg_datou[1] },
    { go: 'ch2_end' }
  ],
  ch2c_mic_no: [
    { n: '旁白', cls: 'sys', t: '我抬手，把记者的那支拿到嘴边。大头的手停在半空。' },
    { n: '旁白', cls: 'sys', t: '他没有说话，只是看着我。那种眼神，不像搭档。' },
    { n: '大头', t: '……行。你先问。', img: 'assets/cg_stare.jpg', cap: ART.cg_stare[1] },
    { go: 'ch2_end' }
  ],
  ch2c_ball: [
    { n: '旁白', cls: 'sys', t: '我把两支话筒都往旁边推了推。' },
    { n: '莎莎', cls: 'me', t: '先问球。今天的问题，我一个字都不想答。' },
    { n: '大头', t: '听见没，只谈业务。', img: 'assets/cg_datou.jpg', cap: ART.cg_datou[1] },
    { go: 'ch2_end' }
  ],
  ch2_end: [
    { n: '旁白', cls: 'sys', t: '当晚，热搜第一不是比分。' },
    { go: 'phone1' }
  ],

  /* ---------- 社媒一 ---------- */
  phone1: [
    { phone: 'p1', go: 'ch3_night' }
  ],
  ch3_intro: [
    { bg: 'assets/bg_city.jpg' },
    { n: '旁白', cls: 'sys', t: '回到住处，已经凌晨一点。评论区还在刷新。', img: 'assets/cg_phone.jpg', cap: ART.cg_phone[1] },
    { n: '莎莎', cls: 'me', t: '我把手机倒扣在桌上，屏幕的光还从指缝里漏出来。' },
    { n: '莎莎', cls: 'me', t: '明天有球。别的，明天再说。' },
    { go: 'ch3' }
  ],
  ch3_night: [
    { bg: 'assets/bg_training.jpg', chap: ['第三章 · 深夜的球馆', 'THE NIGHT BEFORE'] },
    { n: '旁白', cls: 'sys', t: '我练到馆里只剩应急灯，才发现门口一直停着一辆黑色的车。' },
    { n: '旁白', cls: 'sys', t: '车窗降下来，是他。', img: 'assets/cg_stare.jpg', cap: ART.cg_stare[1] },
    { n: '大头', t: '这个馆今晚我包了。灯想开到几点都行。' },
    { n: '莎莎', cls: 'me', t: '你包馆，是为了等我？' },
    { n: '大头', t: '嗯。也不全是。你练球的时候，我不吵。' },
    { n: '旁白', cls: 'sys', t: '他说得很轻，像怕惊动什么。' },
    { choice: [
      { t: '上车，坐后排。', cls: 'focus', eff: { focus: 4, chem: 4, heart: -2 }, go: 'ch3_night_car' },
      { t: '自己走，不回头。', cls: 'focus', eff: { focus: 8, chem: -2 }, go: 'ch3_intro' },
      { t: '叫队友来接。', cls: 'focus', eff: { focus: 4, heart: -4, chem: -4 }, go: 'ch3_night_team' }
    ] }
  ],
  ch3_night_car: [
    { n: '旁白', cls: 'sys', t: '我拉开后排车门，坐进去，戴上耳机。' },
    { n: '大头', t: '……你把我当司机？' },
    { n: '莎莎', cls: 'me', t: '顺路。' },
    { n: '旁白', cls: 'sys', t: '车里很干净，除了音响在单曲循环一首儿歌。' },
    { n: '莎莎', cls: 'me', t: '关掉。' },
    { n: '大头', t: '这是决胜BGM。我从小听到大，一场没输过。' },
    { n: '莎莎', cls: 'me', t: '你男单连输四场。' },
    { n: '大头', t: '……那是BGM换之前。' },
    { n: '旁白', cls: 'sys', t: '他没再说话，把车开得很慢。' },
    { n: '旁白', cls: 'sys', t: '到楼下，他没有下车，也没有问我家在几楼。' },
    { n: '旁白', cls: 'sys', t: '我关门的时候，听见他在车里轻轻叹了口气。' },
    { n: '莎莎', cls: 'me', t: '（不关我的事。）' },
    { go: 'ch3_intro' }
  ],
  ch3_night_team: [
    { n: '旁白', cls: 'sys', t: '我拨了电话。队友说十分钟到。' },
    { n: '大头', t: '我等你上车再走。' },
    { n: '莎莎', cls: 'me', t: '随便你。' },
    { n: '旁白', cls: 'sys', t: '车一直停在我身后。直到队友来，它才慢慢开走。', eff: { chem: 1 } },
    { go: 'ch3_intro' }
  ],
  ch3: [
    { bg: 'assets/bg_training.jpg', chap: ['第三章 · 女单决赛', 'WOMEN\'S SINGLES'] },
    { n: '旁白', cls: 'sys', t: '决赛日。我提前三个小时到馆。' },
    { n: '旁白', cls: 'sys', t: '我想起昨晚十一点的球馆，只有一盏应急灯亮着。球落在地上，声音大得像有人敲门。', img: 'assets/cg_sasa_night.jpg', cap: ART.cg_sasa_night[1] },
    { n: '莎莎', cls: 'me', t: '我能控制的，只有这颗球。' },
    { bg: 'assets/bg_arena.jpg' },
    { n: '旁白', cls: 'sys', t: '看台上有我的灯牌，也有别人的名字。' },
    { n: '莎莎', cls: 'me', t: '我只看得见球。' },
    { match: 'm2', go: 'ch3_after' }
  ],
  ch3_after: [
    { n: '旁白', cls: 'sys', t: '最后一分落地。我赢了。', img: 'assets/cg_trophy.jpg', cap: ART.cg_trophy[1] },
    { n: '旁白', cls: 'sys', t: '当天晚上，男单决赛。大头输了，一局没拿。' },
    { n: '旁白', cls: 'sys', t: '他站在空了一半的看台前，还在笑。', img: 'assets/cg_datou_stand.jpg', cap: ART.cg_datou_stand[1] },
    { n: '大头', t: '我输了。你赢了。挺好。' },
    { n: '莎莎', cls: 'me', t: '……你笑什么？' },
    { n: '大头', t: '笑我陪你练了这么久，还是接不住你的球。' },
    { n: '旁白', cls: 'sys', t: '散场后，我在通道里听见他打电话。' },
    { n: '大头', t: '标题就写我输，写她赢。热搜位置我买了。' },
    { n: '电话那头', cls: 'bad', t: '……少爷，这样对您名声不好。' },
    { n: '大头', t: '我要名声干什么。我要她赢的时候，全世界都看得见。' },
    { n: '旁白', cls: 'sys', t: '我站在拐角，没有出去。', eff: { focus: 2, heart: -2, cp: 6 } },
    { n: '莎莎', cls: 'me', t: '被人这样「安排」，比输球还难受。' },
    { go: 'ch3_racket' }
  ],
  ch3_racket: [
    { bg: 'assets/bg_locker.jpg', chap: ['第三章 · 断拍', 'THE BROKEN BLADE'] },
    { n: '旁白', cls: 'sys', t: '第二天一早，更衣室里没人说话。', img: 'assets/cg_racket_broken.jpg', cap: ART.cg_racket_broken[1] },
    { n: '旁白', cls: 'sys', t: '他的球拍被人从拍套里抽出来，放在地上，踩成了两截。' },
    { n: '教练', cls: 'bad', t: '监控死角。谁干的，查不出来。' },
    { n: '旁白', cls: 'sys', t: '大头坐在空场馆的长椅上，把两截断拍对在一起，又分开。', img: 'assets/cg_datou_broken.jpg', cap: ART.cg_datou_broken[1] },
    { n: '大头', t: '昨天那场，我就是用这只拍子输的。' },
    { n: '莎莎', cls: 'me', t: '……你男单用的还是它？' },
    { n: '大头', t: '嗯。' },
    { n: '旁白', cls: 'sys', t: '手柄上那圈旧胶带，是我三年前缠的。' },
    { n: '旁白', cls: 'sys', t: '三年前，青少年赛。我们第一次搭档混双。', img: 'assets/cg_first_win.jpg', cap: ART.cg_first_win[1] },
    { n: '旁白', cls: 'sys', t: '他那天没靠家里，靠自己赢了第一场球。' },
    { n: '大头', t: '你说这只拍子手感好，让我别换。我就一直没换。' },
    { n: '大头', t: '他们踩的不是拍子。' },
    { n: '旁白', cls: 'sys', t: '当天下午，网上炸了。', img: 'assets/cg_phone_hate.jpg', cap: ART.cg_phone_hate[1] },
    { n: '旁白', cls: 'sys', t: '「输不起就怪拍子」「废物」「连球拍都怪，怎么不怪地球」。' },
    { n: '旁白', cls: 'sys', t: '《大头甘当绿叶》的稿子还挂在头条，评论区已经换了词。' },
    { n: '旁白', cls: 'sys', t: '训练馆走廊，记者把他堵在中间。', img: 'assets/cg_datou_alone.jpg', cap: ART.cg_datou_alone[1] },
    { n: '记者', cls: 'bad', t: '球拍被踩断，是你自己演的吧？' },
    { n: '记者', cls: 'bad', t: '男单一场没赢，你是不是本来就不行？' },
    { n: '大头', t: '是。我不行。' },
    { n: '旁白', cls: 'sys', t: '他承认得太快，快到像早就练过。' },
    { n: '旁白', cls: 'sys', t: '我推开人群，从他手里拿过那半截断拍。', img: 'assets/cg_shasha_racket.jpg', cap: ART.cg_shasha_racket[1] },
    { n: '莎莎', cls: 'me', t: '这只拍子，我认识。' },
    { n: '莎莎', cls: 'me', t: '第一场混双，我们就是用这只拍子赢的。' },
    { n: '旁白', cls: 'sys', t: '走廊安静了。快门声一片。' },
    { n: '大头', t: '……你还记得。' },
    { n: '莎莎', cls: 'me', t: '我记得这只拍子。' },
    { n: '莎莎', cls: 'me', t: '我不是替他说话。我是不想这项运动被人弄脏。' },
    { n: '莎莎', cls: 'me', t: '所以，别认。' },
    { n: '大头', t: '不认，他们就会骂你。' },
    { n: '莎莎', cls: 'me', t: '那就让他们骂。我打球，不看评论。' },
    { choice: [
      { t: '「明天六点，用我的备用拍。」', cls: 'focus', eff: { focus: 4, heart: -3, chem: 6, cp: 2 }, go: 'ch3_train' },
      { t: '「查监控，我陪你。」', cls: 'focus', eff: { focus: 8, heart: 4, chem: 4 }, go: 'ch3_train' },
      { t: '「拍子的事，你自己处理。」', cls: 'focus', eff: { focus: 4, heart: -8, chem: -6 }, go: 'ch3_train' }
    ] }
  ],
  ch3_train: [
    { bg: 'assets/bg_training.jpg', chap: ['第三章 · 断拍', 'SIX A.M.'] },
    { n: '旁白', cls: 'sys', t: '六点整，球台对面是空的。我以为他不会来。' },
    { n: '旁白', cls: 'sys', t: '六点零五，门被推开。他跑进来，头发都没梳。' },
    { n: '旁白', cls: 'sys', t: '跑了两组步法，他就扶着球台弯下腰，像一条被捞上来的鱼。' },
    { n: '大头', t: '……我腿抽筋了。' },
    { n: '莎莎', cls: 'me', t: '你才跑了八分钟。' },
    { n: '大头', t: '八分钟？我感觉过了八年。' },
    { n: '旁白', cls: 'sys', t: '他坐在地上，短裤下面露出一双又白又直的长腿。', img: 'assets/cg_legs_datou.jpg', cap: ART.cg_legs_datou[1] },
    { n: '旁白', cls: 'sys', t: '没有肌肉，没有晒痕，没有一块伤。粉丝以前管这个叫「漫画腿」。' },
    { n: '旁白', cls: 'sys', t: '而我的腿，小腿外侧是常年蹬地蹬出来的硬块，膝盖上贴着肌贴，脚踝一圈旧晒痕。', img: 'assets/cg_legs_shasha.jpg', cap: ART.cg_legs_shasha[1] },
    { n: '大头', t: '再来一组。' },
    { n: '旁白', cls: 'sys', t: '他站起来，腿在抖。第四步就跪下了。' },
    { n: '大头', t: '我从小没吃过苦。' },
    { n: '莎莎', cls: 'me', t: '那就别练了。' },
    { n: '大头', t: '不行。我想赢。' },
    { n: '莎莎', cls: 'me', t: '想赢和能赢，中间隔着十年。' },
    { n: '旁白', cls: 'sys', t: '他坐在地上，没有说话。汗把额前的头发全打湿了。' },
    { n: '旁白', cls: 'sys', t: '练到七点，他把那只限量的包忘在了球台上。包里露出半盒全新球。' },
    { n: '旁白', cls: 'sys', t: '我拎起来，又放回了原处。' },
    { n: '旁白', cls: 'sys', t: '当天晚上，有人把我们俩的训练照拼在一起，挂上了热搜。', img: 'assets/cg_legs_compare.jpg', cap: ART.cg_legs_compare[1] },
    { n: '旁白', cls: 'sys', t: '左边写「漫画腿」，右边写「训练腿」。' },
    { n: '旁白', cls: 'sys', t: '评论说：哥哥的腿比女生的还好看。莎莎那腿也太粗了。' },
    { n: '大头', t: '……这些人有病吧。' },
    { n: '莎莎', cls: 'me', t: '她们说得没错。我的腿是粗。' },
    { n: '莎莎', cls: 'me', t: '粗到一场球能多跑三百米。' },
    { n: '旁白', cls: 'sys', t: '我把手机倒扣在球台上。' },
    { n: '莎莎', cls: 'me', t: '腿好看，接不到球，有什么用。' },
    { n: '旁白', cls: 'sys', t: '没过多久，又有人放出一张比赛截图。' },
    { n: '旁白', cls: 'sys', t: '镜头只拍到膝盖以下，两个人并排站着。', img: 'assets/cg_legs_stand.jpg', cap: ART.cg_legs_stand[1] },
    { n: '旁白', cls: 'sys', t: '配文：#猜猜哪双是男人的腿#。' },
    { n: '旁白', cls: 'sys', t: '评论区一半人选了右边——「这么粗，肯定是男的」。' },
    { n: '旁白', cls: 'sys', t: '另一半选了左边——「这么白这么细，肯定是女生」。' },
    { n: '大头', t: '……他们猜反了。' },
    { n: '莎莎', cls: 'me', t: '没关系。猜对了，也赢不了我。' },
    { choice: [
      { t: '发一张训练照：不P图，不修腿。', cls: 'focus', eff: { focus: 8, cp: 2 }, go: 'phone2' },
      { t: '不回，继续练发球。', cls: 'focus', eff: { focus: 10 }, go: 'phone2' },
      { t: '回一句：「腿粗，能赢。」', cls: 'focus', eff: { focus: 6, cp: 6 }, go: 'phone2' }
    ] }
  ],

  /* ---------- 社媒二 ---------- */
  phone2: [
    { phone: 'p2', go: 'ch4' }
  ],

  /* ---------- 馆外 ---------- */
  ch4: [
    { bg: 'assets/bg_city.jpg', chap: ['第四章 · 馆外', 'OUTSIDE THE HALL'] },
    { n: '旁白', cls: 'sys', t: '训练结束已经十点。馆外还围着人。' },
    { n: '旁白', cls: 'sys', t: '手机、灯牌、喊声，一层层压过来。', img: 'assets/cg_fans.jpg', cap: ART.cg_fans[1] },
    { n: '粉丝', cls: 'bad', t: '莎莎！看这边！' },
    { n: '梦女', cls: 'bad', t: '装什么啊，蹭我们哥哥热度。' },
    { n: '旁白', cls: 'sys', t: '有人从侧面挤过来，肩膀撞在我的拍包上。' },
    { n: '旁白', cls: 'sys', t: '一只手先一步扶住了我。' },
    { n: '大头', t: '骂我可以。骂她，不行。', img: 'assets/cg_datou.jpg', cap: ART.cg_datou[1] },
    { n: '旁白', cls: 'sys', t: '他把手机举起来，开了直播。镜头里，他没有笑。', img: 'media/photo_b.jpg', cap: ART.photo_b[1] },
    { n: '莎莎', cls: 'me', t: '你干什么？' },
    { n: '大头', t: '留证。骂人的，律师函包邮。' },
    { choice: [
      { t: '躲到他身后。', cls: 'heart', eff: { heart: 10, chem: 8 }, go: 'ch4_fangirl' },
      { t: '自己站出来：「让开。」', cls: 'focus', eff: { focus: 10, heart: 3 }, go: 'ch4_fangirl' },
      { t: '拉住他的袖子：「走。」', cls: 'heart', eff: { heart: 7, chem: 7 }, go: 'ch4_fangirl' },
      { t: '「这些人，是不是你安排的？」', cls: 'focus', eff: { focus: 4, heart: 6, chem: 6 }, go: 'ch4_confront' }
    ] }
  ],
  ch4_confront: [
    { n: '莎莎', cls: 'me', t: '灯牌、机位、还有那些骂我的号——是不是你安排的？' },
    { n: '大头', t: '骂你的不是我。' },
    { n: '莎莎', cls: 'me', t: '那是谁？' },
    { n: '大头', t: '我的粉丝。我管不住所有人，但我让她们闭嘴了。' },
    { n: '莎莎', cls: 'me', t: '她们闭嘴，是因为有另一群人替她们骂回去。' },
    { n: '大头', t: '……至少现在没人敢当面说你。' },
    { n: '莎莎', cls: 'me', t: '大头。下次动手之前，先问我。' },
    { n: '大头', t: '问了你，你会答应吗？' },
    { n: '旁白', cls: 'sys', t: '我没有回答。他也没有再问。' },
    { n: '旁白', cls: 'sys', t: '他只是把手插回口袋，站到离我半步远的地方，替我挡开人群。' },
    { go: 'ch4_fangirl' }
  ],
  ch4_fangirl: [
    { n: '旁白', cls: 'sys', t: '我们刚走出两步，另一群女孩围了上来。' },
    { n: '梦女们', cls: 'bad', t: '哥哥！哥哥看这边！' },
    { n: '旁白', cls: 'sys', t: '灯牌、应援手幅、手机，一层层把他围在中间。' },
    { n: '梦女A', cls: 'bad', t: '哥哥本人比图还帅！' },
    { n: '旁白', cls: 'sys', t: '其中一个把手机举到他面前。屏幕里的他：尖下巴、高鼻梁、冷白皮，头发油得能反光。' },
    { n: '大头', t: '……这是我？' },
    { n: '梦女B', cls: 'bad', t: '精修过的呀，哥哥的骨相绝了。' },
    { n: '大头', t: '我头没这么小。' },
    { n: '旁白', cls: 'sys', t: '直播间还开着。弹幕整齐地刷过去：『哥哥头好大』。' },
    { n: '旁白', cls: 'sys', t: '他伸手把直播关了，动作快得像在救火。' },
    { n: '旁白', cls: 'sys', t: '他被挤得往后退，后腰撞在栏杆上，表情像吞了一只乒乓球。' },
    { n: '莎莎', cls: 'me', t: '（我没忍住，笑出了声。）' },
    { n: '大头', t: '你还笑。' },
    { n: '莎莎', cls: 'me', t: '那张图挺好看的。不像你。' },
    { n: '大头', t: '……你也觉得不像？' },
    { n: '旁白', cls: 'sys', t: '他居然有点委屈。' },
    { choice: [
      { t: '替他解围：「让一让，我们要走了。」', cls: 'focus', eff: { focus: 6, heart: 4, chem: 4 }, go: 'ch4_fangirl_a' },
      { t: '举起手机：「来，我给你拍张原图。」', cls: 'focus', eff: { focus: 2, heart: -2, chem: 4, cp: 3 }, go: 'ch4_fangirl_b' },
      { t: '站旁边看戏。', cls: 'focus', eff: { focus: 4, heart: 2, chem: 2 }, go: 'ch4_fangirl_c' }
    ] }
  ],
  ch4_fangirl_a: [
    { n: '莎莎', cls: 'me', t: '让一让。他明天还要打球。' },
    { n: '梦女A', cls: 'bad', t: '你谁啊？' },
    { n: '莎莎', cls: 'me', t: '他搭档。' },
    { n: '旁白', cls: 'sys', t: '人群安静了一瞬。我拽着他的袖子，从缝里挤了出去。' },
    { n: '大头', t: '……你刚才说我是你搭档。' },
    { n: '莎莎', cls: 'me', t: '陈述事实。' },
    { go: 'ch4_after' }
  ],
  ch4_fangirl_b: [
    { n: '旁白', cls: 'sys', t: '我举起手机，对着他那张圆脸按下快门。原图，无滤镜，连汗都没擦。' },
    { n: '莎莎', cls: 'me', t: '这张才像你。' },
    { n: '大头', t: '删了。' },
    { n: '莎莎', cls: 'me', t: '发群里了。' },
    { n: '旁白', cls: 'sys', t: '队群里瞬间刷过一排「哈哈哈哈」。教练回了一个大拇指。' },
    { n: '大头', t: '……我恨你。' },
    { n: '旁白', cls: 'sys', t: '他说这话的时候，在笑。', eff: { heart: 2 } },
    { go: 'ch4_after' }
  ],
  ch4_fangirl_c: [
    { n: '旁白', cls: 'sys', t: '我往旁边站了站，抱起手臂。' },
    { n: '大头', t: '莎莎。' },
    { n: '莎莎', cls: 'me', t: '嗯？' },
    { n: '大头', t: '救我。' },
    { n: '旁白', cls: 'sys', t: '世界冠军，被一群女孩围在中间，小声求救。' },
    { n: '旁白', cls: 'sys', t: '我看了三十七秒，才伸手把他拽出来。' },
    { n: '大头', t: '你刚才看了多久？' },
    { n: '莎莎', cls: 'me', t: '不久。三十七秒。' },
    { n: '大头', t: '……你数了。' },
    { go: 'ch4_after' }
  ],
  ch4_after: [
    { n: '旁白', cls: 'sys', t: '那晚的直播，被剪成了无数个版本。' },
    { n: '莎莎', cls: 'me', t: '我不知道他为什么要这样做。' },
    { n: '旁白', cls: 'sys', t: '我只知道，从那天起，他总站在离我半步远的地方。像一堵墙，也像一道影子。' },
    { go: 'ch4_locker' }
  ],
  ch4_locker: [
    { bg: 'assets/bg_locker.jpg' },
    { n: '旁白', cls: 'sys', t: '更衣室的凳子上，放着一只包。红色的丝带，和一束玫瑰。', img: 'assets/cg_lv.jpg', cap: ART.cg_lv[1] },
    { n: '莎莎', cls: 'me', t: '没有卡片。' },
    { n: '旁白', cls: 'sys', t: '包里面是一副定制球拍，手柄上刻着我的名字缩写。' },
    { n: '旁白', cls: 'sys', t: '球拍下面压着一个信封。' },
    { n: '旁白', cls: 'sys', t: '里面是一沓照片。全是我。训练、捡球、在场边喝水。每张背面都写着日期和一行小字。', img: 'assets/cg_stare.jpg', cap: ART.cg_stare[1] },
    { n: '莎莎', cls: 'me', t: '「今天第37次看你练球。」……「你笑了一次。」' },
    { n: '旁白', cls: 'sys', t: '最下面是一张门禁卡，和一张便签：「以后不用走侧门。」' },
    { n: '旁白', cls: 'sys', t: '这不是礼物。这是通知。', eff: { heart: 6 } },
    { n: '莎莎', cls: 'me', t: '那就把它当证据。' },
    { choice: [
      { t: '把照片和门禁卡交给队里。', cls: 'focus', eff: { focus: 9, heart: -6, chem: -4 }, go: 'ch5' },
      { t: '当面还给他：「再有下次，我报警。」', cls: 'focus', eff: { focus: 8, heart: -4, chem: -2 }, go: 'ch5' },
      { t: '整只包扔进垃圾桶。', cls: 'focus', eff: { focus: 6, heart: -8, chem: -8 }, go: 'ch5' }
    ] }
  ],

  /* ---------- 决赛 ---------- */
  ch5: [
    { bg: 'assets/bg_arena.jpg', chap: ['第五章 · 决赛夜', 'THE FINAL'] },
    { n: '旁白', cls: 'sys', t: '决赛日。更衣室那只包的事，我们谁都没有再提。' },
    { n: '旁白', cls: 'sys', t: '混双决赛。先到五分，还得领先两分。对面是日本组合。' },
    { n: '旁白', cls: 'sys', t: '赛前发布会，日本组合放话：「中国组合？一个只会赢，一个只会输，挺配的。」' },
    { n: '大头', t: '他们说错了一半。我不只会输，我还会抢她的球。' },
    { n: '教练', cls: 'bad', t: '别贫。暂停时听我的：莎莎打斜线，大头——你就站住，别动。' },
    { n: '大头', t: '这个战术我熟。闭着眼都会。' },
    { choice: [
      { t: '「输了球，我请全队吃饭。」', cls: 'focus', eff: { focus: 6, chem: 4 }, go: 'ch5b' },
      { t: '「大头，你负责帅。」', cls: 'heart', eff: { heart: 8, chem: 2 }, go: 'ch5b' },
      { t: '「把你的包押上，赢了归我。」', cls: 'heart', eff: { heart: 6, cp: 5, chem: 3 }, go: 'ch5b' }
    ] }
  ],
  ch5b: [
    { n: '旁白', cls: 'sys', t: '他笑出声，被教练瞪了一眼，又憋了回去。' },
    { n: '旁白', cls: 'sys', t: '入场通道里，他忽然凑近，替我理了一下号码布的边角。', img: 'assets/cg_duo.jpg', cap: ART.cg_duo[1] },
    { n: '大头', t: '赢了的话，采访用我的话筒。' },
    { n: '莎莎', cls: 'me', t: '先赢。' },
    { n: '大头', t: '赢了的话，还有一件事。' },
    { n: '莎莎', cls: 'me', t: '赢了也跟你没关系。' },
    { n: '大头', t: '……那我就当你答应了。' },
    { n: '莎莎', cls: 'me', t: '你当我什么都没说。' },
    { match: 'm3', winGo: 'ch5_replay', loseGo: 'ch5_lose' }
  ],
  ch5_replay: [
    { n: '旁白', cls: 'sys', t: '夺冠后，场馆大屏开始回放决赛名场面。' },
    { n: '旁白', cls: 'sys', t: '画面里，他整个人趴在球台上，手臂伸到最长，球从指尖底下滚了过去。' },
    { n: '旁白', cls: 'sys', t: '全场笑成一片。他站在我旁边，假装那不是他。' },
    { n: '莎莎', cls: 'me', t: '（我为什么要跟这种人拿冠军。）' },
    { video: 'media/clip_b.mp4', poster: 'assets/cg_trophy.jpg', cap: '混双决赛 · 趴桌名场面', go: 'ch5_win' }
  ],
  ch5_win: [
    { n: '旁白', cls: 'sys', t: '大屏上的回放停了。全场还在笑。' },
    { n: '旁白', cls: 'sys', t: '然后声音才涌上来。', img: 'assets/cg_trophy.jpg', cap: ART.cg_trophy[1] },
    { n: '旁白', cls: 'sys', t: '用一只手抓球，趴在桌上够球，还把球打在我脸上——这样都能赢。' },
    { n: '旁白', cls: 'sys', t: '我赢了。' },
    { n: '旁白', cls: 'sys', t: '我撑住球台，手在抖。汗顺着下巴滴到台面上，一滴、两滴。' },
    { n: '旁白', cls: 'sys', t: '腿是软的。我怀疑刚才那几分，是我一个人跑的。' },
    { n: '大头', t: '水。' },
    { n: '莎莎', cls: 'me', t: '……别说话。' },
    { n: '大头', t: '我扶你。' },
    { n: '莎莎', cls: 'me', t: '我自己能站。' },
    { n: '旁白', cls: 'sys', t: '我真的自己站起来了。腿在抖，但站起来了。' },
    { n: '旁白', cls: 'sys', t: '他冲过来，手抬到一半，停在我背后，没敢真的抱下去。' },
    { n: '大头', t: '你答应我的事。' },
    { n: '莎莎', cls: 'me', t: '我没答应过任何事。' },
    { n: '大头', t: '……那我现在问。' },
    { n: '莎莎', cls: 'me', t: '别问。去领奖。' },
    { n: '旁白', cls: 'sys', t: '当晚热搜第三：#给莎莎添麻烦了#。' },
    { n: '旁白', cls: 'sys', t: '第一条：一个人打三个，赢是赢了，人快没了。' },
    { n: '旁白', cls: 'sys', t: '第二条：大头，给莎莎磕一个吧。' },
    { n: '大头', t: '……我看到了。' },
    { n: '莎莎', cls: 'me', t: '看到就好。' },
    { go: 'ch5_dad' }
  ],
  ch5_lose: [
    { n: '旁白', cls: 'sys', t: '决胜局，4比6。我们输了。' },
    { n: '旁白', cls: 'sys', t: '球落在地上，滚到挡板下面，停了。' },
    { n: '大头', t: '对不起。' },
    { n: '莎莎', cls: 'me', t: '比赛就是这样。' },
    { n: '大头', t: '我本来准备了三套庆祝方案。' },
    { n: '莎莎', cls: 'me', t: '留着，下次用。' },
    { n: '大头', t: '输球的事我来处理。明天，不会有人写你。' },
    { n: '莎莎', cls: 'me', t: '别买。' },
    { n: '旁白', cls: 'sys', t: '他看了我很久。' },
    { n: '大头', t: '……好。' },
    { n: '旁白', cls: 'sys', t: '他没有碰我，只是把手收了回去。' },
    { n: '莎莎', cls: 'me', t: '（这次，他总算懂了点分寸。）' },
    { go: 'ch5_dad' }
  ],
  ch5_dad: [
    { bg: 'assets/bg_city.jpg' },
    { n: '旁白', cls: 'sys', t: '通道尽头，站着一个穿西装的男人。西装很贵，脸色很差。' },
    { n: '西装男人', cls: 'bad', t: '跟我回家，接班。打球是玩具，你玩够了没有？' },
    { n: '大头', t: '爸，我的搭档是世界第一。您的股份今年涨了几个点？' },
    { n: '西装男人', cls: 'bad', t: '她？她也配进我们家的门——' },
    { n: '大头', t: '把「配」字咽回去。' },
    { n: '莎莎', cls: 'me', t: '叔叔，我从没打算进你们家的门。' },
    { n: '莎莎', cls: 'me', t: '我进的是决赛场。' },
    { n: '旁白', cls: 'sys', t: '那是我第一次看见，一个生意人被人堵得说不出话。' },
    { n: '旁白', cls: 'sys', t: '而他站在旁边，从头到尾没有笑。' },
    { n: '西装男人', cls: 'bad', t: '……你会后悔的。' },
    { n: '旁白', cls: 'sys', t: '他走了。走廊安静下来，只剩大头攥着拍柄的手，指节发白。' },
    { choice: [
      { t: '问他：「刚才那个人是谁？」', cls: 'focus', eff: { focus: 4, heart: 2 }, go: 'ch5_dad_a' },
      { t: '「别理他，去领奖。」', cls: 'focus', eff: { focus: 6, heart: -2, chem: 3 }, go: 'ch5_dad_b' }
    ] }
  ],
  ch5_dad_a: [
    { n: '大头', t: '我爸。以后……应该不会来了。' },
    { n: '莎莎', cls: 'me', t: '嗯。采访还等着，走吧。' },
    { go: 'ch5_press' }
  ],
  ch5_dad_b: [
    { n: '大头', t: '……你不问他是谁？' },
    { n: '莎莎', cls: 'me', t: '不重要。奖台在等你。' },
    { n: '大头', t: '……好。' },
    { n: '旁白', cls: 'sys', t: '他愣了愣，那个笑又回来了。像什么都没发生过——只有攥拍子的手，慢慢松开了。' },
    { go: 'ch5_press' }
  ],
  ch5_press: [
    { bg: 'assets/bg_press.jpg' },
    { n: '旁白', cls: 'sys', t: '混采区，无数话筒伸过来。大头站在我左边，手里握着那支熟悉的麦。', img: 'assets/cg_mic.jpg', cap: ART.cg_mic[1] },
    { n: '记者', cls: 'bad', t: '最后一个问题——你们，到底是什么关系？' },
    { choice: [
      { t: '「搭档。下一个问题。」', cls: 'focus', eff: { focus: 6, heart: -2, cp: 6 }, go: 'finale' },
      { t: '把话筒推回去：「今天只谈球。」', cls: 'focus', eff: { focus: 10, heart: -5 }, go: 'finale' },
      { t: '看向他：「你自己说。」', cls: 'focus', eff: { focus: 2, heart: 4, chem: 4 }, go: 'finale' }
    ] }
  ],
  finale: [{ end: true }]
};

/* ================= 社媒内容 ================= */
const PHONES = {
  p1: {
    posts: [
      { u: '乒乓速报', av: '速', avc: 'g', time: '22:41', type: 'hot',
        t: '【杀头CP】混采区大头递话筒，莎莎接了！这氛围不像搭档，像……', m: '#杀头CP 12.8亿阅读 · 讨论 86万' },
      { u: '大头的小太阳', av: '梦', avc: '', time: '22:47', type: 'hate',
        t: '莎莎能不能别贴着哥哥蹭镜头？球打得好看就好好打，别搞CP。', m: '赞 2.1万 · 回复 9,842' },
      { u: '看球不追星', av: '理', avc: 'b', time: '22:51', type: 'normal',
        t: '人家是运动员，不是爱豆。混双搭档递个话筒怎么了？', m: '赞 5.6万 · 回复 3,120' },
      { u: '大头（认证）', av: '大', avc: 'g', time: '23:02', type: 'love',
        t: '话筒是我递的。有意见冲我。', m: '赞 47万 · 转发 12万' },
      { u: '大头（认证）', av: '大', avc: 'g', time: '23:07', type: 'love',
        t: '还有，别在她的评论区吵。她不看，我看。', m: '赞 52万 · 转发 19万' }
    ],
    choices: [
      { t: '发一张训练照：只拍球台，不配字。', cls: 'focus', eff: { focus: 8, cp: -4 }, go: 'ch3_night' },
      { t: '关掉手机，早睡。', cls: 'focus', eff: { focus: 6, heart: -2 }, go: 'ch3_night' },
      { t: '用小号回怼一句。', cls: 'heart', eff: { heart: 4, cp: 8, focus: -5 }, go: 'ch3_night' }
    ]
  },
  p2: {
    posts: [
      { u: '只爱大头', av: '唯', avc: '', time: '20:15', type: 'hate',
        t: '莎莎今天赢球那个表情，是在给谁看？恶心。', m: '赞 8,214 · 回复 4,006' },
      { u: '体育黑料君', av: '黑', avc: '', time: '20:33', type: 'hate',
        t: '她单打那么拼，混双就靠哥哥带。谁衬托谁，还真不好说。', m: '赞 1.9万 · 回复 7,712' },
      { u: '乒乓纪实', av: '纪', avc: 'b', time: '20:20', type: 'hot',
        t: '#给莎莎添麻烦了# 混双那场，莎莎一个人跑满全场。赢是赢了，人快没了。', m: '#给莎莎添麻烦了 3.1亿阅读 · 讨论 42万' },
      { u: '路人看球', av: '路', avc: '', time: '20:26', type: 'normal',
        t: '不是说他不行，是他真的……给莎莎添麻烦了。', m: '赞 4.6万 · 回复 8,901' },
      { u: '莎莎加油', av: '莎', avc: 'b', time: '20:40', type: 'love',
        t: '赛后她扶着球台喘了半分钟才直起腰。心疼死了，别让她一个人打三个了。', m: '赞 7.2万 · 回复 1.4万' },
      { u: '腿精鉴定所', av: '腿', avc: '', time: '21:12', type: 'hot', img: 'assets/cg_legs_compare.jpg',
        t: '#漫画腿VS训练腿# 哥哥这腿，女生看了都自卑。莎莎那也叫腿？', m: '#漫画腿VS训练腿 5.6亿阅读 · 讨论 73万' },
      { u: '练球的人', av: '练', avc: 'b', time: '21:19', type: 'normal',
        t: '那条「粗腿」上有肌贴、有晒痕、有旧伤。那是她跑了十年才有的腿。', m: '赞 12万 · 回复 2.1万' },
      { u: '乒乓名场面', av: '名', avc: '', time: '21:26', type: 'hot', img: 'assets/cg_legs_stand.jpg',
        t: '#猜猜哪双是男人的腿# 混双比赛截图。左边右边，选一个。', m: '#猜猜哪双是男人的腿 4.8亿阅读 · 讨论 61万' },
      { u: '猜错了', av: '？', avc: '', time: '21:33', type: 'normal',
        t: '左边那个又白又细的是大头，右边那个粗的是莎莎。我道歉，我眼睛有问题。', m: '赞 9.8万 · 回复 3.2万' },
      { u: '大头的球拍', av: '粉', avc: 'g', time: '21:02', type: 'love',
        t: '别骂了。哥哥刚在粉丝群说：谁再骂她，我拉黑谁。', m: '赞 23万 · 回复 18万' },
      { u: '大头全国后援会', av: '后', avc: 'g', time: '20:58', type: 'love',
        t: '哥哥这张图我修了三个小时，骨相绝了，谁懂。', m: '赞 6.7万 · 回复 1.2万' },
      { u: '生图鉴定师', av: '图', avc: '', time: '21:05', type: 'hate',
        t: '原图我也存了。但哥哥只需要活在精修里，某些人的生图就别来碰瓷了。', m: '赞 9,431 · 回复 2,208' },
      { u: '大头（认证）', av: '大', avc: 'g', time: '21:48', type: 'love',
        t: '今晚赢球的人只有一个。标题别写错。', m: '赞 88万 · 转发 31万' },
      { u: '营销号观察室', av: '营', avc: 'b', time: '21:40', type: 'hot',
        t: '【独家】大头深夜点赞莎莎超话，随后取消。手滑，还是别的？', m: '#大头手滑 4.2亿阅读' }
    ],
    choices: [
      { t: '截图，发给教练：需要队里处理。', cls: 'focus', eff: { focus: 7, heart: -2 }, go: 'ch4' },
      { t: '把手机扣在桌上，去球馆。', cls: 'focus', eff: { focus: 9 }, go: 'ch4' },
      { t: '点进那个梦女的主页，看了很久。', cls: 'heart', eff: { heart: 3, focus: -6 }, go: 'ch4' }
    ]
  }
};

/* ================= 比赛配置 ================= */
const MATCHES = {
  m1: { name: '混双模拟赛', sub: 'VS 香港组合 · 5分制', target: 5, speed: 0.40, error: 0.30, doubles: true, qteFirst: 4 },
  m2: { name: '女单决赛', sub: 'VS 队友小顾 · 5分制', target: 5, speed: 0.50, error: 0.25, doubles: false, qteFirst: 6 },
  m3: { name: '混双决赛', sub: 'VS 日本组合 · 5分制', target: 5, speed: 0.60, error: 0.19, doubles: true, qteFirst: 5 }
};

/* ================= 剧情运行时 ================= */
let steps = [], stepIdx = 0, curBlock = '';
let typing = false, typeTimer = null, fullText = '', awaitingChoice = false;
let lastBg = '';

function updateMeters() {
  $('#mFocus').style.width = S.focus + '%';
  $('#mHeart').style.width = S.heart + '%';
  $('#mChem').style.width = S.chem + '%';
}

function playBlock(name) {
  curBlock = name;
  saveGame(name);
  if (!STORY[name]) { console.warn('missing block:', name); return; }
  steps = STORY[name];
  stepIdx = 0;
  runStep();
}

function runStep() {
  if (stepIdx >= steps.length) { console.warn('block ended without go:', curBlock); return; }
  const st = steps[stepIdx++];

  if (st.video) return showVideo(st);
  if (st.phone) return showPhone(st);
  if (st.choice) return showChoices(st.choice);
  if (st.match) return startMatch(st);
  if (st.go) return playBlock(st.go);
  if (st.end) return showEnding();

  if (st.bg) {
    if (!st.img) hideCG();
    setBg(st.bg);
  }
  if (st.chap) setChap(st.chap[0], st.chap[1]);
  if (st.img !== undefined) showCG(st.img, st.cap);
  else if (st.hide) hideCG();
  if (st.eff) applyEff(st.eff, false);

  showLine(st);
}

function setBg(src) {
  if (src === lastBg) return;
  const a = $('#bgA'), b = $('#bgB');
  const cur = a.classList.contains('on') ? a : b;
  const nxt = cur === a ? b : a;
  nxt.style.backgroundImage = `url('${src}')`;
  nxt.classList.add('on');
  cur.classList.remove('on');
  lastBg = src;
}

function setChap(main, sub) {
  $('#chapLabel').innerHTML = `${main}<small>${sub || ''}</small>`;
}

function showCG(src, cap) {
  const img = $('#cg');
  if (!src) { hideCG(); return; }
  img.src = src;
  img.classList.remove('hide');
  requestAnimationFrame(() => img.classList.add('on'));
  const box = $('#cgCap');
  if (cap) { box.textContent = cap; box.classList.add('on'); } else { box.classList.remove('on'); }
}
function hideCG() {
  $('#cg').classList.remove('on');
  $('#cg').classList.add('hide');
  $('#cgCap').classList.remove('on');
}

function showLine(st) {
  awaitingChoice = false;
  $('#choices').classList.remove('on');
  $('#choices').innerHTML = '';
  const dlg = $('#dialog');
  dlg.classList.add('on');
  const np = $('#nameplate');
  if (st.n) {
    np.textContent = st.n;
    np.style.display = '';
    np.className = '';
    if (st.cls) np.classList.add(st.cls);
  } else {
    np.style.display = 'none';
  }
  fullText = st.t || '';
  const el = $('#dtext');
  el.textContent = '';
  typing = true;
  let i = 0;
  clearInterval(typeTimer);
  typeTimer = setInterval(() => {
    if (i >= fullText.length) { typing = false; clearInterval(typeTimer); return; }
    i += 1;
    el.textContent = fullText.slice(0, i);
    if (i % 3 === 0) beep(1200, 0.012, 0.006);
  }, 22);
  if (st.fx === 'shake') {
    const v = $('#vn');
    v.classList.remove('shake'); void v.offsetWidth; v.classList.add('shake');
  }
}

function finishTyping() {
  clearInterval(typeTimer);
  $('#dtext').textContent = fullText;
  typing = false;
}

function advance() {
  if (!$('#vn').classList.contains('active')) return;
  if (awaitingChoice) return;
  if (typing) { finishTyping(); return; }
  runStep();
}

function showChoices(list) {
  awaitingChoice = true;
  const box = $('#choices');
  box.innerHTML = '';
  list.forEach((c, i) => {
    const btn = document.createElement('button');
    btn.className = 'choice ' + (c.cls || '');
    const effTxt = Object.entries(c.eff || {})
      .filter(([k, v]) => v)
      .map(([k, v]) => ({ focus: '专注', heart: '纠缠', chem: '默契', cp: 'CP热度' }[k] + (v > 0 ? '+' : '') + v))
      .join(' · ');
    btn.innerHTML = `${c.t}<span class="eff">0${i + 1}${effTxt ? ' · ' + effTxt : ''}</span>`;
    btn.addEventListener('click', () => {
      if (!awaitingChoice) return;
      awaitingChoice = false;
      box.classList.remove('on');
      applyEff(c.eff || {}, true);
      if (c.go) playBlock(c.go); else runStep();
    });
    box.appendChild(btn);
  });
  box.classList.add('on');
}

function applyEff(eff, feedback) {
  const names = { focus: '专注', heart: '纠缠', chem: '默契', cp: 'CP热度' };
  let parts = [];
  Object.entries(eff).forEach(([k, v]) => {
    if (!(k in S) || !v) return;
    S[k] = clamp(S[k] + v, 0, 100);
    parts.push(`${names[k]}${v > 0 ? '+' : ''}${v}`);
  });
  updateMeters();
  if (feedback && parts.length) toast(parts.join(' · '));
}

let toastTimer = null;
function toast(msg) {
  const t = $('#toast');
  t.textContent = msg;
  t.classList.add('on');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove('on'), 1600);
}

/* ================= 视频 ================= */
let videoNext = null;
function showVideo(st) {
  videoNext = st.go || null;
  $('#vcap').textContent = st.cap || '现场回放';
  const v = $('#vplayer');
  v.poster = st.poster || '';
  v.src = st.video;
  show('videoScreen');
  v.play().catch(() => {});
}
$('#vContinue').addEventListener('click', () => {
  const v = $('#vplayer');
  v.pause();
  show('vn');
  if (videoNext) playBlock(videoNext); else runStep();
});

/* ================= 手机社媒 ================= */
let phoneNext = null;
function showPhone(st) {
  const data = PHONES[st.phone];
  phoneNext = st.go || null;
  const feed = $('#feed');
  feed.innerHTML = data.posts.map(p => `
    <div class="post ${p.type === 'hate' ? 'hate' : p.type === 'love' ? 'love' : ''}">
      <div class="pu">
        <span class="av ${p.avc || ''}">${p.av}</span>
        <span>${p.u}</span>
        <span class="pv">${p.time}</span>
      </div>
      <p class="pt">${p.t}</p>
      ${p.img ? `<img class="pimg" src="${p.img}" alt="">` : ''}
      <div class="pm"><span>${p.m}</span></div>
    </div>`).join('');
  feed.scrollTop = 0;
  const box = $('#pchoice');
  box.innerHTML = '';
  data.choices.forEach(c => {
    const b = document.createElement('button');
    b.className = 'choice ' + (c.cls || '');
    b.style.fontSize = '12.5px';
    b.style.padding = '11px 16px';
    b.textContent = c.t;
    b.addEventListener('click', () => {
      applyEff(c.eff || {}, true);
      show('vn');
      if (c.go) playBlock(c.go); else if (phoneNext) playBlock(phoneNext); else runStep();
    });
    box.appendChild(b);
  });
  show('phone');
}

/* ================= 比赛引擎 ================= */
const cv = $('#court');
const ctx = cv.getContext('2d');
let M = null;
let keys = {};
let pointerX = null;

function resizeCanvas() {
  if (!cv) return;
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  const w = window.innerWidth, h = window.innerHeight;
  cv.width = w * dpr; cv.height = h * dpr;
  cv.style.width = w + 'px'; cv.style.height = h + 'px';
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  if (M) layoutCourt(M);
}
window.addEventListener('resize', resizeCanvas);

function layoutCourt(m) {
  m.W = window.innerWidth; m.H = window.innerHeight;
  m.left = m.W * 0.13;
  m.right = m.W * 0.87;
  m.top = Math.max(90, m.H * 0.17);
  m.bottom = Math.min(m.H - 90, m.H * 0.86);
  m.netY = (m.top + m.bottom) / 2;
  m.r = Math.max(6, Math.min(10, m.W * 0.013));
  m.ppY = m.bottom - 38;
  m.opY = m.top + 38;
  m.base = Math.max(430, m.H * 0.56);
}

function startMatch(st) {
  if (QUICK) {
    const win = true;
    applyMatchResult(st, win);
    show('vn');
    if (st.go) playBlock(st.go);
    else if (win && st.winGo) playBlock(st.winGo);
    else if (!win && st.loseGo) playBlock(st.loseGo);
    else runStep();
    return;
  }
  const cfg = MATCHES[st.match];
  show('match');
  M = {
    cfg, st, W: 0, H: 0, me: 0, op: 0, target: cfg.target,
    rally: 0, focus: clamp(S.focus, 35, 95),
    state: 'ready', timer: 0, serveTimer: 0, pointTimer: 0,
    ball: { x: 0, y: 0, vx: 0, vy: 0, trail: [] },
    pp: { x: 0, w: 80, vx: 0 },
    opP: { x: 0, w: 80 },
    dp: { x: 0, y: 0, lunge: 0, cd: rand(5, 8) },
    qte: null, qteCd: cfg.qteFirst, qteT: 0,
    last: performance.now(), rallyT: 0, paused: false, over: false,
    speedMult: 1, hitCd: 0, result: null, whiff: false
  };
  resizeCanvas();
  layoutCourt(M);
  M.pp.x = M.W / 2; M.opP.x = M.W / 2;
  M.dp.x = M.W / 2 + 80; M.dp.y = M.ppY + 42;
  M.ball.x = M.W / 2; M.ball.y = M.H / 2;
  $('#mTitle').innerHTML = `${cfg.name}<small>${cfg.sub}</small>`;
  $('#mQuit').style.display = '';
  updateScore(); updateFocus(); updateRally();
  $('#qte').classList.remove('on');
  M.state = 'ready'; M.timer = 2.6;
  $('#serveTip').innerHTML = '准 备<small>左右移动球拍 · 接住来球</small>';
  requestAnimationFrame(loop);
}

function updateScore() {
  $('#sMe').textContent = M ? M.me : 0;
  $('#sOp').textContent = M ? M.op : 0;
}
function updateFocus() {
  const f = Math.round(M ? M.focus : S.focus);
  $('#focusBar i').style.width = f + '%';
  $('#focusNum').textContent = f;
  if (M) M.pp.w = Math.min(190, Math.max(66, M.W * 0.17 + f * 0.42));
}
function updateRally() {
  if (!M) return;
  $('#rallyInfo').innerHTML = `第 ${M.rally} 拍<br>${M.target} 分制`;
}
function flashPoint(txt) {
  const f = $('#pointFlash');
  f.textContent = txt;
  f.classList.remove('go'); void f.offsetWidth; f.classList.add('go');
}

function resetServe() {
  const server = Math.floor((M.me + M.op) / 2) % 2 === 0 ? 'me' : 'op';
  M.server = server;
  M.state = 'serve';
  M.serveTimer = 0.75;
  M.rally = 0;
  M.whiff = false;
  updateRally();
  M.ball.vx = 0; M.ball.vy = 0;
  M.ball.trail = [];
  if (server === 'me') { M.ball.x = M.pp.x; M.ball.y = M.ppY - 18; }
  else { M.ball.x = M.opP.x; M.ball.y = M.opY + 18; }
  $('#serveTip').innerHTML = `${server === 'me' ? '你' : '对方'} 发球<small>${M.cfg.doubles ? '混双 · 注意搭档抢球' : '保持专注'}</small>`;
  setTimeout(() => {
    if (!M || M.over) return;
    $('#serveTip').innerHTML = '';
  }, 700);
}

function launchServe() {
  const dir = M.server === 'me' ? -1 : 1;
  const sp = M.base * 0.82 * M.speedMult;
  M.ball.vx = rand(-0.16, 0.16) * sp;
  M.ball.vy = dir * sp;
  M.state = 'rally';
  M.hitCd = 0.12;
  M.whiff = false;
  beep(700, 0.05, 0.035);
}

function point(who) {
  if (!M || M.over) return;
  if (M.state === 'point' || M.state === 'over') return;
  M.state = 'point';
  M.pointTimer = 0.85;
  if (who === 'me') { M.me++; flashPoint('得 分'); beep(880, 0.09, 0.05); beep(1180, 0.1, 0.04); }
  else { M.op++; flashPoint('失 分'); beep(220, 0.14, 0.05); }
  updateScore();
  const lead = Math.abs(M.me - M.op);
  if (M.me >= M.target && lead >= 2) return endMatch(true);
  if (M.op >= M.target && lead >= 2) return endMatch(false);
}

function endMatch(win) {
  if (!M || M.over) return;
  M.over = true;
  M.result = win;
  M.state = 'over';
  $('#qte').classList.remove('on');
  $('#serveTip').innerHTML = win ? '比 赛 结 束<small>你赢了</small>' : '比 赛 结 束<small>你输了</small>';
  beep(win ? 980 : 180, 0.5, 0.06);
  const st = M.st;
  setTimeout(() => {
    const m = M;
    M = null;
    applyMatchResult(st, win, m);
    show('vn');
    if (st.go) playBlock(st.go);
    else if (win && st.winGo) playBlock(st.winGo);
    else if (!win && st.loseGo) playBlock(st.loseGo);
    else runStep();
  }, 1600);
}

function applyMatchResult(st, win, m) {
  if (win) {
    S.matchWins += 1;
    const key = st.match;
    if (key === 'm1') { S.chem = clamp(S.chem + 5, 0, 100); S.focus = clamp(S.focus + 3, 0, 100); }
    if (key === 'm2') { S.focus = clamp(S.focus + 5, 0, 100); }
    if (key === 'm3') {
      S.finalWin = true;
      S.focus = clamp(S.focus + 6, 0, 100);
      S.chem = clamp(S.chem + 4, 0, 100);
    }
  } else {
    if (st.match === 'm2') S.focus = clamp(S.focus - 4, 0, 100);
    if (st.match === 'm3') S.finalWin = false;
  }
  if (m) {
    S.focus = clamp(Math.round((S.focus + m.focus) / 2), 0, 100);
    S.chem = clamp(S.chem + (m.result ? 2 : -2), 0, 100);
  }
  updateMeters();
}

/* ---------- 比赛主循环 ---------- */
function loop(now) {
  if (!M) return;
  const dt = Math.min(0.04, (now - M.last) / 1000 || 0);
  M.last = now;
  if (!M.paused && !M.over) {
    updateMatch(dt);
    drawMatch();
  }
  if (!M.over) requestAnimationFrame(loop);
}

function updateMatch(dt) {
  const m = M;
  updatePaddles(dt);
  if (m.cfg.doubles) updateDatou(dt);

  if (m.state === 'ready') {
    m.timer -= dt;
    if (m.timer <= 0) { $('#serveTip').innerHTML = ''; resetServe(); }
    return;
  }

  if (m.state === 'serve') {
    m.serveTimer -= dt;
    // 球跟着发球者的球拍
    if (m.server === 'me') { m.ball.x = m.pp.x; m.ball.y = m.ppY - 18; }
    else { m.ball.x = m.opP.x; m.ball.y = m.opY + 18; }
    if (m.serveTimer <= 0) launchServe();
    return;
  }

  if (m.state === 'point') {
    m.pointTimer -= dt;
    if (m.pointTimer <= 0) resetServe();
    return;
  }

  if (m.state === 'qte') {
    m.qteT -= dt;
    $('#qb').style.width = Math.max(0, (m.qteT / m.qteTotal) * 100) + '%';
    if (m.qte.flash) {
      m.flashT -= dt;
      if (m.flashT <= 0) { m.flashT = 0.32; whiteFlash(); }
    }
    if (m.qteT <= 0) resolveQTE(false);
    return;
  }

  if (m.state !== 'rally') return;

  m.rallyT += dt;
  m.hitCd = Math.max(0, m.hitCd - dt);

  // 干扰倒计时
  if (!m.qte && m.cfg.qteFirst !== null) {
    m.qteCd -= dt;
    if (m.qteCd <= 0 && m.ball.y > m.top + 80 && m.ball.y < m.bottom - 80 && m.rally >= 2) {
      triggerQTE();
      return;
    }
  }

  // 球运动
  const b = m.ball;
  b.x += b.vx * dt;
  b.y += b.vy * dt;
  b.trail.push({ x: b.x, y: b.y });
  if (b.trail.length > 10) b.trail.shift();

  // 左右边线
  if (b.x < m.left + m.r) { b.x = m.left + m.r; b.vx = Math.abs(b.vx); }
  if (b.x > m.right - m.r) { b.x = m.right - m.r; b.vx = -Math.abs(b.vx); }

  // 大头救球：玩家够不着的球，搭档真的去接（修：他的拍子现在接得到球）
  if (m.cfg.doubles && b.vy > 0 && m.hitCd <= 0 &&
      b.y > m.netY + 40 && b.y < m.ppY - 8) {
    const d = m.dp;
    const dw = Math.max(58, m.pp.w * 0.82);
    if (Math.abs(b.x - m.pp.x) > m.pp.w / 2 + m.r * 1.4 &&
        Math.abs(b.x - d.x) < dw / 2 + m.r * 1.6) {
      datouHit();
    }
  }
  // 玩家击球
  if (b.vy > 0 && m.hitCd <= 0 &&
      b.y + m.r >= m.ppY && b.y - m.r < m.ppY + 18 &&
      Math.abs(b.x - m.pp.x) < m.pp.w / 2 + m.r * 1.5) {
    hitBall('me');
  }
  // 对手击球
  if (b.vy < 0 && m.hitCd <= 0 && !m.whiff &&
      b.y - m.r <= m.opY && b.y + m.r > m.opY - 18 &&
      Math.abs(b.x - m.opP.x) < m.opP.w / 2 + m.r * 1.5) {
    if (Math.random() < m.cfg.error) {
      // 对手失误：这一拍只判一次，球直接漏过去
      m.whiff = true;
    } else {
      hitBall('op');
    }
  }
  // 出界
  if (b.y > m.bottom + 30) {
    point('op');
    return;
  }
  if (b.y < m.top - 30) {
    point('me');
  }
}

function hitBall(who) {
  const m = M, b = m.ball;
  const sp0 = Math.hypot(b.vx, b.vy);
  const speed = clamp(sp0 * 1.03, m.base * 0.75, m.base * 1.85) * m.speedMult;
  m.rally += 1;
  updateRally();
  beep(560 + Math.random() * 140, 0.03, 0.03);

  if (who === 'me') {
    const off = clamp((b.x - m.pp.x) / (m.pp.w / 2), -1, 1);
    let vx = off * speed * 0.72 + clamp(m.pp.vx, -600, 600) * 0.12;
    vx = clamp(vx, -speed * 0.85, speed * 0.85);
    b.vx = vx;
    b.vy = -Math.sqrt(Math.max(1, speed * speed - vx * vx));
    b.y = m.ppY - m.r;
  } else {
    const aim = rand(-0.55, 0.55);
    let vx = aim * speed * 0.62;
    b.vx = vx;
    b.vy = Math.sqrt(Math.max(1, speed * speed - vx * vx));
    b.y = m.opY + m.r;
  }
  m.hitCd = 0.07;
  m.whiff = false;
  // 大头在混双里偶尔伸拍碰球
  if (m.cfg.doubles && Math.random() < 0.08) {
    b.vx += rand(-150, 150);
    if (m.dp) m.dp.lunge = 0.4;
    beep(320, 0.03, 0.02);
  }
}

/* ---------- 大头救球 ---------- */
function datouHit() {
  const m = M, b = m.ball, d = m.dp;
  m.hitCd = 0.12;
  m.whiff = false;
  d.lunge = 0.6;
  const dw = Math.max(58, m.pp.w * 0.82);
  if (Math.random() < 0.78) {
    // 救球成功：从大头的拍位回击
    const sp0 = Math.hypot(b.vx, b.vy);
    const speed = clamp(sp0 * 1.03, m.base * 0.75, m.base * 1.85) * m.speedMult;
    m.rally += 1;
    updateRally();
    beep(640 + Math.random() * 120, 0.03, 0.03);
    const off = clamp((b.x - d.x) / (dw / 2), -1, 1);
    let vx = clamp(off * speed * 0.55, -speed * 0.8, speed * 0.8);
    b.vx = vx;
    b.vy = -Math.sqrt(Math.max(1, speed * speed - vx * vx));
    b.y = d.y - m.r;
    b.trail = [];
    S.chem = clamp(S.chem + 1, 0, 100);
    toast('大头一个箭步，把这球救了回来！');
  } else {
    // 手滑打飞
    const sp = m.base * 0.9;
    b.vx = (Math.random() < 0.5 ? -1 : 1) * sp * 0.85;
    b.vy = -sp * 0.4;
    b.y = d.y - m.r;
    b.trail = [];
    beep(300, 0.06, 0.03);
    toast('大头手一滑，球朝着奇怪的方向飞了出去……');
  }
}

/* ---------- 大头干扰 ---------- */
function updateDatou(dt) {
  const m = M;
  if (!m || !m.dp) return;
  const d = m.dp;
  d.lunge = Math.max(0, d.lunge - dt * 2.4);
  const inPlay = m.state === 'rally' || m.state === 'qte';
  // 纵向跟球：在下半场活动，像真的在跑位接球
  let ty = m.ppY + 42;
  if (inPlay) ty = clamp(m.ball.y, m.netY + 40, m.ppY - 18);
  d.y += clamp(ty - d.y, -m.H * 1.7 * dt, m.H * 1.7 * dt);
  d.y = clamp(d.y - d.lunge * 22, m.netY + 36, m.ppY + 42);
  // 横向追球（追得准，救得到球）
  let tx = m.pp.x + (m.pp.x > m.W / 2 ? -1 : 1) * 96;
  if (inPlay) tx = m.ball.x + Math.sin(performance.now() / 480) * 10;
  if (m.state === 'qte' && m.qte && m.qte.steal) tx = m.ball.x;
  const spd = m.W * 1.15;
  d.x += clamp(tx - d.x, -spd * dt, spd * dt);
  d.x = clamp(d.x, m.left + 70, m.right - 70);

  if (m.state === 'rally' && !m.qte) {
    d.cd -= dt;
    if (d.cd <= 0) {
      d.cd = rand(6, 10);
      d.lunge = 0.6;
      if (m.ball.vy > 0) {
        m.ball.vx += rand(-1, 1) * m.base * 0.35;
        toast('大头忽然伸拍抢球，球路被带偏了！');
        beep(360, 0.06, 0.03);
      }
    }
  }
}

function updatePaddles(dt) {
  const m = M;
  const spd = m.W * 1.5;
  let move = 0;
  if (keys['a'] || keys['arrowleft']) move -= 1;
  if (keys['d'] || keys['arrowright']) move += 1;
  if (move !== 0) {
    m.pp.x += move * spd * dt;
    m.pp.vx = move * spd;
  } else if (pointerX !== null) {
    const target = pointerX;
    const dx = target - m.pp.x;
    m.pp.x += clamp(dx * 14 * dt, -spd * dt, spd * dt);
    m.pp.vx = (dx * 14);
  } else {
    m.pp.vx *= 0.8;
  }
  m.pp.x = clamp(m.pp.x, m.left + m.pp.w / 2, m.right - m.pp.w / 2);

  let targetX = m.W / 2;
  if (m.state === 'rally' && m.ball.vy < 0) targetX = m.ball.x + Math.sin(performance.now() / 700) * 12;
  else if (m.state === 'serve' && m.server === 'op') targetX = m.ball.x;
  const k = clamp(m.cfg.speed * m.W * dt, 0, m.W);
  m.opP.x += clamp(targetX - m.opP.x, -k, k);
  m.opP.x = clamp(m.opP.x, m.left + m.opP.w / 2, m.right - m.opP.w / 2);
  m.opP.w = Math.min(130, Math.max(56, m.W * 0.14));
}

/* ---------- 干扰 QTE ---------- */
const DISTRACTIONS = [
  '看台有人喊：「莎莎配不上大头！」',
  '闪光灯连成一片，眼睛一阵发白。',
  '梦女举着灯牌，冲你比口型：滚。',
  '对手故意拖慢发球，裁判没有吹。',
  '有人在看台上喊你的名字，喊得很难听。',
  '大头在旁边小声说：「别听。」'
];

function triggerQTE() {
  const m = M;
  const steal = m.cfg.doubles && Math.random() < 0.62;
  const flash = !steal && Math.random() < 0.45;
  m.state = 'qte';
  m.qte = { steal, flash };
  m.qteTotal = steal ? 3.2 : 2.8;
  m.qteT = m.qteTotal;
  m.flashT = 0.18;
  $('#qt').textContent = steal ? '搭档抢球' : (flash ? '闪光灯白屏' : '看台干扰');
  $('#qm').textContent = steal
    ? '大头突然横插过来，要抢你拍下的球。'
    : (flash
      ? '看台的闪光灯连成一片——眼前一阵发白！'
      : DISTRACTIONS[Math.floor(Math.random() * DISTRACTIONS.length)]);
  $('#qteBtn').textContent = steal ? '喊「我的！」 · 空格' : '稳 住 · 空格';
  $('#qte').classList.add('on');
  $('#qb').style.width = '100%';
  beep(300, 0.08, 0.04);
  if (flash) whiteFlash();
}

function whiteFlash() {
  const w = $('#whiteFlash');
  if (!w) return;
  w.classList.remove('go');
  void w.offsetWidth;
  w.classList.add('go');
}

function resolveQTE(success) {
  const m = M;
  if (!m || m.state !== 'qte' || !m.qte) return;
  const steal = m.qte.steal;
  const flash = m.qte.flash;
  $('#qte').classList.remove('on');
  m.qte = null;
  m.qteCd = m.cfg.doubles ? rand(4.5, 7.5) : rand(9, 13);
  m.state = 'rally';

  if (success) {
    m.focus = clamp(m.focus + (steal ? 4 : 4), 0, 100);
    updateFocus();
    beep(920, 0.06, 0.04);
    toast(steal ? '「我的！」——你抢回了这一拍。' : '你稳住呼吸，把声音关在耳朵外面。');
  } else {
    if (flash) whiteFlash();
    if (steal) {
      m.focus = clamp(m.focus - 4, 0, 100);
      S.chem = clamp(S.chem - 1, 0, 100);
      updateFocus();
      toast('大头抢到球，一拍乱打了回去。');
      const b = m.ball;
      b.vy = -Math.abs(Math.max(Math.abs(b.vy), m.base * 0.6));
      b.vx = rand(-0.6, 0.6) * m.base * 0.5;
      b.trail = [];
      m.speedMult = Math.min(1.5, m.speedMult + 0.02);
    } else {
      m.focus = clamp(m.focus - 8, 0, 100);
      m.speedMult = Math.min(1.5, m.speedMult + 0.04);
      updateFocus();
      const v = $('#match');
      v.classList.remove('shake'); void v.offsetWidth; v.classList.add('shake');
      toast('心态被打乱了。球速变快了。');
      beep(180, 0.15, 0.05);
    }
  }
}

$('#qteBtn').addEventListener('click', () => resolveQTE(true));
$('#mQuit').addEventListener('click', () => {
  if (!M || M.over) return;
  if (confirm('退出将判定本局失利，确定？')) endMatch(false);
});

/* ---------- 绘制 ---------- */
function drawMatch() {
  const m = M, w = m.W, h = m.H;
  ctx.clearRect(0, 0, w, h);

  // 场馆背景
  const g = ctx.createLinearGradient(0, 0, 0, h);
  g.addColorStop(0, '#04070c');
  g.addColorStop(0.45, '#070c14');
  g.addColorStop(1, '#03060a');
  ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);

  // 顶灯
  const lg = ctx.createRadialGradient(w / 2, -h * 0.1, 10, w / 2, h * 0.2, h * 0.9);
  lg.addColorStop(0, 'rgba(120,170,210,.16)');
  lg.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = lg; ctx.fillRect(0, 0, w, h);

  // 观众席光点
  for (let i = 0; i < 26; i++) {
    const x = (i * 137.5) % w;
    const y = 30 + ((i * 71) % Math.max(60, m.top - 30));
    ctx.fillStyle = 'rgba(200,220,240,' + (0.05 + (i % 4) * 0.02) + ')';
    ctx.fillRect(x, y, 2, 2);
  }

  // 球台
  const tw = m.right - m.left;
  const tableG = ctx.createLinearGradient(0, m.top, 0, m.bottom);
  tableG.addColorStop(0, '#173e66');
  tableG.addColorStop(0.5, '#1d5285');
  tableG.addColorStop(1, '#123253');
  ctx.fillStyle = tableG;
  roundRect(m.left, m.top, tw, m.bottom - m.top, Math.min(18, w * 0.02));
  ctx.fill();

  // 台面高光
  ctx.fillStyle = 'rgba(255,255,255,.04)';
  ctx.fillRect(m.left + 6, m.top + 6, tw - 12, (m.bottom - m.top) * 0.22);

  // 白线
  ctx.strokeStyle = 'rgba(255,255,255,.55)';
  ctx.lineWidth = 2;
  ctx.strokeRect(m.left + 8, m.top + 8, tw - 16, m.bottom - m.top - 16);
  ctx.beginPath();
  ctx.moveTo(m.left + 8, m.netY); ctx.lineTo(m.right - 8, m.netY);
  ctx.strokeStyle = 'rgba(255,255,255,.5)';
  ctx.stroke();
  // 中线
  ctx.beginPath();
  ctx.moveTo(m.left + tw / 2, m.top + 8); ctx.lineTo(m.left + tw / 2, m.bottom - 8);
  ctx.strokeStyle = 'rgba(255,255,255,.18)';
  ctx.stroke();

  // 球网
  ctx.fillStyle = 'rgba(230,240,255,.16)';
  ctx.fillRect(m.left - 6, m.netY - 4, tw + 12, 8);
  ctx.strokeStyle = 'rgba(255,255,255,.35)';
  ctx.lineWidth = 1;
  for (let x = m.left - 4; x < m.right + 4; x += 8) {
    ctx.beginPath(); ctx.moveTo(x, m.netY - 4); ctx.lineTo(x, m.netY + 4); ctx.stroke();
  }
  ctx.fillStyle = 'rgba(255,255,255,.5)';
  ctx.fillRect(m.left - 8, m.netY - 7, 3, 14);
  ctx.fillRect(m.right + 5, m.netY - 7, 3, 14);

  // 球影
  const b = m.ball;
  ctx.beginPath();
  ctx.ellipse(b.x + 8, b.y + 12, m.r * 1.25, m.r * 0.7, 0, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.fill();

  // 球（拖尾）
  if (b.trail.length > 1) {
    for (let i = 0; i < b.trail.length; i++) {
      const t = b.trail[i];
      const a = (i / b.trail.length) * 0.22;
      ctx.beginPath();
      ctx.arc(t.x, t.y, m.r * (0.35 + i / b.trail.length * 0.6), 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255,246,220,' + a + ')';
      ctx.fill();
    }
  }
  const bg = ctx.createRadialGradient(b.x - m.r * 0.4, b.y - m.r * 0.4, 1, b.x, b.y, m.r);
  bg.addColorStop(0, '#fffdf6'); bg.addColorStop(1, '#e8ddc2');
  ctx.beginPath(); ctx.arc(b.x, b.y, m.r, 0, Math.PI * 2);
  ctx.fillStyle = bg; ctx.fill();
  ctx.beginPath(); ctx.arc(b.x, b.y, m.r + 4, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(255,240,200,.18)'; ctx.stroke();

  // 球拍
  drawPaddle(m.pp.x, m.ppY, m.pp.w, '#e5484d', '你');
  drawPaddle(m.opP.x, m.opY, m.opP.w, '#67c7d8', '对手');

  // 大头（混双）——会一直伸拍抢球
  if (m.cfg.doubles) {
    if (m.dp.lunge > 0.05) {
      ctx.beginPath();
      ctx.arc(m.dp.x, m.dp.y, Math.max(26, m.pp.w * 0.55), 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(232,192,122,' + (0.18 + m.dp.lunge * 0.3) + ')';
      ctx.lineWidth = 2; ctx.stroke();
    }
    drawPaddle(m.dp.x, m.dp.y, Math.max(58, m.pp.w * 0.82), '#e8c07a', '大头');
  }

  // 低专注红边
  if (m.focus < 35) {
    const vg = ctx.createRadialGradient(w / 2, h / 2, Math.min(w, h) * 0.28, w / 2, h / 2, Math.max(w, h) * 0.72);
    vg.addColorStop(0, 'rgba(229,72,77,0)');
    vg.addColorStop(1, 'rgba(130,10,20,.38)');
    ctx.fillStyle = vg; ctx.fillRect(0, 0, w, h);
  }
}

function drawPaddle(x, y, w, color, label) {
  ctx.save();
  ctx.shadowColor = color; ctx.shadowBlur = 18;
  ctx.fillStyle = color;
  roundRect(x - w / 2, y - 7, w, 14, 7);
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.fillStyle = 'rgba(255,255,255,.28)';
  roundRect(x - w / 2 + 3, y - 5, w - 6, 3, 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,.5)';
  ctx.font = '9px sans-serif'; ctx.textAlign = 'center';
  ctx.fillText(label, x, y + 26);
  ctx.restore();
}

function roundRect(x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

/* ---------- 输入 ---------- */
window.addEventListener('keydown', (e) => {
  const k = e.key.toLowerCase();
  keys[k] = true;
  if ([' ', 'enter'].includes(k)) {
    if ($('#match').classList.contains('active')) {
      e.preventDefault();
      if (M && M.state === 'qte') resolveQTE(true);
      return;
    }
    if ($('#vn').classList.contains('active')) {
      e.preventDefault();
      advance();
    }
  }
  if (['arrowleft', 'arrowright', 'a', 'd'].includes(k) && $('#match').classList.contains('active')) {
    e.preventDefault();
  }
});
window.addEventListener('keyup', (e) => { keys[e.key.toLowerCase()] = false; });
cv.addEventListener('pointerdown', (e) => { pointerX = e.clientX; cv.setPointerCapture(e.pointerId); });
cv.addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse' && e.buttons === 0) { pointerX = e.clientX; } else { pointerX = e.clientX; } });
cv.addEventListener('pointerup', () => { pointerX = null; });
cv.addEventListener('pointercancel', () => { pointerX = null; });

document.addEventListener('visibilitychange', () => {
  if (!M) return;
  if (document.hidden) { M.paused = true; }
  else { M.paused = false; M.last = performance.now(); }
});

/* ================= 结局 ================= */
function showEnding(force) {
  let id = force;
  if (!id) {
    if (S.finalWin && S.focus >= 60) id = 'solo';
    else if (S.heart >= 12) id = 'control';
    else id = 'focus';
  }
  const END = {
    focus: {
      kicker: 'NORMAL END · 一个人的球台',
      title: '她只看向球台',
      bg: 'assets/bg_training.jpg',
      text: '最后一场球结束，我收拾好球拍，一个人走回通道。\n有记者喊：「看这边，和大头合个影！」\n我没有回头。\n\n第二天早上六点四十，训练馆的灯还是我先开。\n球台另一头放着一只限量的包，和一张字条：\n「今天的球，也很好看。」\n\n我把包和字条一起送到了失物招领处。\n然后抛球，发球。\n\n我的生活里，还有下一个球。'
    },
    solo: {
      kicker: 'TRUE END · 独自美丽',
      title: '她不需要被谁写进故事',
      bg: 'assets/cg_trophy.jpg',
      text: '最后一分落地。我先看记分牌，不看台。\n\n混采区，话筒递过来：「和大头……？」\n「下一个问题。」\n「那你们——」\n「我说了，下一个问题。」\n\n那天晚上，热搜挂着「莎莎拒绝回应」「杀头CP 疑似BE」。\n我关了手机，睡了十个小时。\n\n第二天六点四十，训练馆的灯还是我先开。\n球台另一头没有人，也不需要有人。\n\n奖杯上刻的是我的名字。\n故事，也是我自己写的。'
    },
    control: {
      kicker: 'BAD END · 被接管的声音',
      title: '被接管的声音',
      bg: 'assets/cg_stare.jpg',
      text: '我输了。或者，我赢了，却什么都没说出口。\n\n混采区，话筒一支支递到他手里。\n「她累了。」\n「她今天不想说。」\n「有什么事冲我。」\n\n我张了张嘴，发现没有人再看我的嘴型。\n\n回到更衣室，我的球拍被换成了他买的那一把。\n凳子上那沓照片和门禁卡，也不见了。\n手机亮起：「你去哪，我都知道。」\n「别怕。我只是想让你，只看着我。」\n\n我盯着那行字看了很久。\n然后拿起自己的旧拍，走出那扇门。\n\n「你去哪？」\n「去打球。」\n\n他的消息停在屏幕上，我没再回。'
    }
  };
  const e = END[id] || END.focus;
  unlockEnding(id);
  $('#eKicker').textContent = e.kicker;
  $('#eTitle').textContent = e.title;
  $('#eBg').style.backgroundImage = `url('${e.bg}')`;
  $('#eText').textContent = e.text;
  $('#eStats').innerHTML = `
    <div>专注<b>${Math.round(S.focus)}</b></div>
    <div>纠缠<b>${Math.round(S.heart)}</b></div>
    <div>默契<b>${Math.round(S.chem)}</b></div>
    <div>混双胜场<b>${S.matchWins}</b></div>
    <div>CP热度<b>${Math.round(S.cp)}</b></div>`;
  clearSave();
  show('ending');
}

/* ================= 图鉴 ================= */
function openGallery() {
  const grid = $('#grid');
  grid.innerHTML = '';
  GALLERY_ORDER.forEach(k => {
    const [src, cap] = ART[k];
    const d = document.createElement('div');
    d.className = 'gitem';
    d.innerHTML = `<img src="${src}" alt=""><span>${cap}</span>`;
    d.addEventListener('click', () => {
      $('#lbImg').src = src;
      $('#lbCap').textContent = cap;
      $('#lightbox').classList.add('on');
    });
    grid.appendChild(d);
  });
  show('gallery');
}
$('#lightbox').addEventListener('click', () => $('#lightbox').classList.remove('on'));
$('#gClose').addEventListener('click', () => { $('#lightbox').classList.remove('on'); show('title'); });
$('#btnGallery').addEventListener('click', openGallery);
$('#eGallery').addEventListener('click', openGallery);

/* ================= 标题与启动 ================= */
const QUICK = new URLSearchParams(location.search).get('quick') === '1';
const JUMP = new URLSearchParams(location.search).get('jump');

function startGame(fresh) {
  if (fresh) {
    S = { ...DEFAULT_STATE };
    clearSave();
  }
  updateMeters();
  show('vn');
  playBlock(JUMP || (fresh ? 'start' : (S.block || 'start')));
}

$('#btnStart').addEventListener('click', () => startGame(true));
$('#btnContinue').addEventListener('click', () => {
  const sv = loadSave();
  if (!sv) return startGame(true);
  S = { ...DEFAULT_STATE, ...sv };
  updateMeters();
  show('vn');
  playBlock(S.block || 'start');
});
$('#btnHelp').addEventListener('click', () => $('#help').classList.add('on'));
$('#hClose').addEventListener('click', () => $('#help').classList.remove('on'));
$('#help').addEventListener('click', (e) => { if (e.target.id === 'help') $('#help').classList.remove('on'); });

$('#dialog').addEventListener('click', advance);
$('#eReplay').addEventListener('click', () => startGame(true));
$('#eTitleBtn').addEventListener('click', () => { show('title'); refreshTitle(); });

function refreshTitle() {
  const sv = loadSave();
  $('#btnContinue').style.display = sv ? '' : 'none';
}

/* 调试：?ending=focus|solo|control 直接预览结局 */
const FORCE_END = new URLSearchParams(location.search).get('ending');
if (FORCE_END) {
  const id = FORCE_END === 'cp' ? 'solo' : FORCE_END;
  S = { focus: 80, heart: id === 'control' ? 66 : 10, chem: 60, cp: 40, matchWins: 2, finalWin: id !== 'control' };
  showEnding(id);
} else {
  refreshTitle();
}

/* 调试：?autoplay=1 自动跑完整条剧情，用于回归测试 */
const AUTOPLAY = new URLSearchParams(location.search).get('autoplay') === '1';
if (AUTOPLAY) {
  window.addEventListener('error', (ev) => {
    const bar = document.createElement('div');
    bar.style.cssText = 'position:fixed;left:0;right:0;top:0;z-index:999;background:#8c1420;color:#fff;padding:8px 12px;font:12px monospace;white-space:pre-wrap';
    bar.textContent = 'JS ERROR: ' + ev.message + ' @ ' + (ev.filename || '') + ':' + (ev.lineno || '');
    document.body.appendChild(bar);
    document.title = 'ERROR: ' + ev.message;
  });
  setTimeout(() => {
    try { localStorage.removeItem(SAVE_KEY); } catch (e) {}
    const startBtn = $('#btnStart');
    if (startBtn) startBtn.click();
    let guard = 0;
    const timer = setInterval(() => {
      guard += 1;
      if (guard > 1500) { clearInterval(timer); document.title = 'AUTOPLAY STUCK'; return; }
      const act = (id) => $('#' + id).classList.contains('active');
      if (act('ending')) { clearInterval(timer); document.title = 'AUTOPLAY DONE'; return; }
      if (act('vn')) {
        const ch = $('#choices');
        if (ch.classList.contains('on')) {
          const b = ch.querySelector('button');
          if (b) b.click();
        } else {
          $('#dialog').click();
        }
      } else if (act('videoScreen')) {
        $('#vContinue').click();
      } else if (act('phone')) {
        const b = $('#pchoice button');
        if (b) b.click();
      }
    }, 110);
  }, 400);
}

/* 首次点击后解锁音频 */
document.addEventListener('pointerdown', () => { if (!AC) { try { AC = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) {} } }, { once: true });

})();
