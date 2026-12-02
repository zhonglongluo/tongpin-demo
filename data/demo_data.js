// 「同频」v5 恋爱第一性原理引擎数据（黄金中值版：4 步 ~45 秒，零冗余、高区分度）
// 核心目标：纯粹以认真谈恋爱为目的，找出双方「最大公约数（共同点）＋ 最有化学反应的互补适配」
// 轻分类高区分度矩阵：出生季节(4类) / 12星座Top3 / 16型MBTI黄金互补 / 血型(4类可选) / 作息 / 约会电耗 / 爱的语言 / 吵架修复 / 共同雷点 / 恋爱红线一票否决

window.TONGPIN_MATRICES = {
  // 1. 出生季节配对矩阵（4 分类，极简却自带极强浪漫谈资与气质共鸣）
  seasonMatch: {
    spring: {
      label: "🌸 春生 (3-5月)",
      sameWhy: "同为春生，自带温柔生长感与相近的生日仪式季，审美节律很合拍",
      best: ["autumn"],
      compWhy: "春生明媚温柔 × 秋生沉静通透，四季最平衡的温润组合"
    },
    summer: {
      label: "☀️ 夏生 (6-8月)",
      sameWhy: "同为夏生，热烈坦诚、情绪浓度高，谈恋爱自带明朗生命力",
      best: ["winter"],
      compWhy: "夏生热烈鲜活 × 冬生冷静深情，经典冰火互补、彼此着迷"
    },
    autumn: {
      label: "🍁 秋生 (9-11月)",
      sameWhy: "同为秋生，细腻清醒、重质感与分寸感，相处久了越发耐人寻味",
      best: ["spring"],
      compWhy: "秋生沉稳通透 × 春生轻盈治愈，一起把日子过得松弛又浪漫"
    },
    winter: {
      label: "❄️ 冬生 (12-2月)",
      sameWhy: "同为冬生，慢热但极其深情专一，冬日生日季一起过特别有氛围",
      best: ["summer"],
      compWhy: "冬生深情克制 × 夏生明朗热烈，一个给安全感一个给烟火气"
    }
  },

  // 2. 12 星座 Top-3 恋爱黄金配对
  zodiacTop3: {
    "白羊": { top: ["狮子", "射手", "水瓶"], why: "火象热烈共振或风火助燃，恋爱直球不内耗" },
    "金牛": { top: ["处女", "摩羯", "巨蟹"], why: "土象长情踏实或水土滋养，越谈越安心" },
    "双子": { top: ["天秤", "水瓶", "白羊"], why: "风象高频同频，聊一整晚都不会冷场" },
    "巨蟹": { top: ["天蝎", "双鱼", "金牛"], why: "水象深层共情，给足被稳稳爱着的安全感" },
    "狮子": { top: ["射手", "白羊", "天秤"], why: "坦荡偏爱与高级审美互补，双向捧场" },
    "处女": { top: ["摩羯", "金牛", "天蝎"], why: "细节控懂细节控，认真恋爱里的顶配靠谱" },
    "天秤": { top: ["水瓶", "双子", "狮子"], why: "松弛感与审美双在线，恋爱体感极其舒服" },
    "天蝎": { top: ["巨蟹", "双鱼", "摩羯"], why: "灵魂深度与极高专一度，拒绝敷衍浅爱" },
    "射手": { top: ["白羊", "狮子", "水瓶"], why: "热爱自由又彼此吸引，不捆绑却黏得开心" },
    "摩羯": { top: ["金牛", "处女", "天蝎"], why: "长期主义与现实底盘极稳，偏爱落地行动" },
    "水瓶": { top: ["双子", "天秤", "射手"], why: "脑洞与边界感双重合，精神独立又灵魂相吸" },
    "双鱼": { top: ["天蝎", "巨蟹", "金牛"], why: "温柔敏感被稳稳接住，浪漫又不飘" }
  },

  // 3. 16 型 MBTI 荣格认知功能黄金互补（Golden Pairs）
  mbtiGolden: {
    "INTJ": { top: ["ENFP", "ENTP", "INFJ"], why: "Ni×Ne 灵魂闪电：沉稳深情遇见鲜活有趣" },
    "INTP": { top: ["ENTJ", "ENFJ", "INFJ"], why: "奇思妙想遇见笃定偏爱，精神世界极度互补" },
    "ENTJ": { top: ["INFP", "INTP", "ENFP"], why: "果断担当 × 细腻温柔，刚柔并济的双向奔赴" },
    "ENTP": { top: ["INFJ", "INTJ", "ISFJ"], why: "天马行空被深邃温柔稳稳接住" },
    "INFJ": { top: ["ENFP", "ENTP", "INTJ"], why: "高浓度精神共鸣，真正能读懂彼此潜台词" },
    "INFP": { top: ["ENFJ", "ENTJ", "INFJ"], why: "敏感内心被温暖看见与坚定偏爱" },
    "ENFJ": { top: ["INFP", "ISFP", "INTP"], why: "外向温度 × 内在真诚，天然高甜双向奔赴" },
    "ENFP": { top: ["INFJ", "INTJ", "ISTJ"], why: "鲜活热忱 × 沉稳底盘，一灵一稳绝配" },
    "ISTJ": { top: ["ESFP", "ESTP", "ENFP"], why: "靠谱承诺 × 鲜活松弛，过日子极度互补" },
    "ISFJ": { top: ["ESFP", "ESTP", "ENTP"], why: "细心照顾 × 乐观行动，极有生活烟火气" },
    "ESTJ": { top: ["ISFP", "ISTP", "INFP"], why: "清晰担当 × 温柔随性，刚柔互补" },
    "ESFJ": { top: ["ISFP", "ISTP", "INFP"], why: "热烈表达 × 安静长情，节奏刚刚好" },
    "ISTP": { top: ["ESFJ", "ESTJ", "ENFJ"], why: "酷感行动派 × 温暖陪伴力，不作不内耗" },
    "ISFP": { top: ["ENFJ", "ESFJ", "ESTJ"], why: "审美治愈力 × 坚定引导感，温柔契合" },
    "ESTP": { top: ["ISFJ", "ISTJ", "INFJ"], why: "当下热烈派 × 稳健守望者，一动一静" },
    "ESFP": { top: ["ISFJ", "ISTJ", "INTJ"], why: "把日子过热乎 × 给足专一安全感" }
  },

  // 4. 血型恋爱互补表（4 分类，纯自愿选填）
  bloodMatch: {
    "A": { top: ["O", "A"], why: "A型细腻专一 × O型直爽包容，天然减压恋爱组合" },
    "B": { top: ["AB", "B", "O"], why: "B型松弛自由 × AB/O型懂边界不束缚，相处极轻松" },
    "O": { top: ["A", "AB"], why: "O型热情果断 × A/AB型细致周全，节奏刚好互补" },
    "AB": { top: ["B", "AB", "A"], why: "AB型理性又浪漫 × B/AB型秒懂你的小世界" }
  },

  // 5. 爱好 1+1>2 约会咬合表（不止相同，还能直接组约会！）
  hobbySynergies: [
    { a: "photo", b: "exhibit_walk", label: "📸 摄影 × 🏛️ 看展漫步", why: "一个喜欢逛展散步，一个擅长把对方拍得发光，天生约会绝配" },
    { a: "cook", b: "food_drink", label: "🍳 爱下厨 × 🥃 探店微醺", why: "在家做一桌好菜＋周末一起找宝藏小馆，烟火气拉满" },
    { a: "sports", b: "food_drink", label: "⚽ 观赛运动 × 🥃 微醺夜宵", why: "一起看比赛/运动完喝杯小酒吃宵夜，松弛又上头" },
    { a: "music_pod", b: "exhibit_walk", label: "🎧 歌单电影 × 🏛️ 压马路看展", why: "共享一副耳机走完一条老街，最自然的心动方式" },
    { a: "outdoor", b: "photo", label: "🌿 露营徒步 × 📸 胶片记录", why: "一起逃离城市看日落，顺手定格彼此最放松的样子" },
    { a: "reading_think", b: "music_pod", label: "📚 书影思辨 × 🎧 播客音乐", why: "精神世界同频，从电影聊到人生根本停不下来" }
  ],

  // 6. 吵架/冲突修复适配（恋爱长久度第一预测因子：避开焦虑×回避死循环！）
  conflictScore(a, b) {
    if (a === "calm_talk" && b === "calm_talk") {
      return { bonus: 14, tag: "双安全型修复", why: "闹别扭能冷静后温柔说开，不冷战不撕扯，恋爱内耗最低" };
    }
    if (a === "calm_talk" || b === "calm_talk") {
      return { bonus: 9, tag: "稳态情感托底", why: "一方的温和稳定能有效安抚情绪，不容易把小事吵大" };
    }
    if ((a === "hug_now" && b === "space_first") || (a === "space_first" && b === "hug_now")) {
      return { bonus: -11, tag: "⚠️ 追哄×冷消化冲突", why: "一个急着当场哄好、一个需要独自消化，极易陷入焦虑×回避内耗，算法已提前降权并提示沟通边界" };
    }
    if (a === "hug_now" && b === "hug_now") {
      return { bonus: 10, tag: "直球当场和好", why: "都藏不住情绪、不隔夜冷战，抱一下就能翻篇" };
    }
    return { bonus: 6, tag: "默契缓冲修复", why: "双方都尊重彼此先冷静半天再复盘，不易说伤人狠话" };
  }
};

window.TONGPIN_DEMO = {
  lovePaces: [
    { id: "steady", label: "💗 认真奔着稳定恋爱走", short: "认真稳定恋爱" },
    { id: "slow_burn", label: "🌱 慢热培养感情，从聊得来自然过渡", short: "慢热自然发展" },
    { id: "spark_date", label: "✨ 先同频约会看眼缘，合拍就双向奔赴", short: "同频约会看眼缘" }
  ],

  cities: ["武汉", "北京", "上海", "成都", "杭州", "深圳"],

  timeSlots: [
    { id: "wk_eve", label: "周中晚 20-23点" },
    { id: "wknd_day", label: "周末白天" },
    { id: "wknd_eve", label: "周末晚间" },
    { id: "flex", label: "弹性随时可约" }
  ],

  // 4 条最高频恋爱硬底线（勾选即物理隔离，绝不强行撮合）
  redlines: [
    { id: "no_smoke", label: "🚬 不接受抽烟/二手烟" },
    { id: "no_cold_war", label: "👻 绝不容忍冷暴力/玩失联" },
    { id: "no_phone_date", label: "📱 约会全程低头刷手机" },
    { id: "no_ldr", label: "📍 不接受异地恋（仅看同城）" }
  ],

  seasons: [
    { id: "spring", label: "🌸 春生 (3-5月)" },
    { id: "summer", label: "☀️ 夏生 (6-8月)" },
    { id: "autumn", label: "🍁 秋生 (9-11月)" },
    { id: "winter", label: "❄️ 冬生 (12-2月)" }
  ],

  sleepStyles: [
    { id: "early", label: "🌅 早睡早起 (23点前)" },
    { id: "normal", label: "🌗 正常作息 (23:30左右)" },
    { id: "owl", label: "🦉 深夜猫头鹰 (0点后)" }
  ],

  dateVibes: [
    { id: "cozy_home", label: "🏠 宅家做饭看电影" },
    { id: "city_walk", label: "🏛️ 城里逛展探小馆" },
    { id: "nature_out", label: "🌿 户外徒步自驾放风" }
  ],

  petStyles: [
    { id: "cat", label: "🐱 猫派 · 安静治愈" },
    { id: "dog", label: "🐶 狗派 · 热情陪伴" },
    { id: "minimal", label: "🪴 植物/干净极简" }
  ],

  hobbies: [
    { id: "food_drink", label: "🥃 探店/精酿微醺" },
    { id: "exhibit_walk", label: "🏛️ 看展/压马路" },
    { id: "photo", label: "📸 摄影/看电影" },
    { id: "cook", label: "🍳 爱下厨/手冲咖啡" },
    { id: "music_pod", label: "🎧 歌单/播客" },
    { id: "outdoor", label: "🌿 徒步/骑行/露营" },
    { id: "sports", label: "⚽ 运动/看球赛" },
    { id: "reading_think", label: "📚 读书/聊人生" }
  ],

  loveLangs: [
    { id: "words", label: "💬 肯定与直球夸奖" },
    { id: "time", label: "⏳ 专心高质量陪伴" },
    { id: "gift", label: "🎁 记在心上的小惊喜" },
    { id: "acts", label: "🤝 默默把事安排妥帖" }
  ],

  conflictStyles: [
    { id: "calm_talk", label: "🌿 冷静 20 分钟后主动温柔说开" },
    { id: "hug_now", label: "🔥 情绪不过夜，当场抱一抱立刻哄好" },
    { id: "space_first", label: "🧊 各自安静半天消化完再好好聊" }
  ],

  sharedDisgusts: [
    { id: "voice_60s", label: "🔇 微信动不动连发 5 条 60 秒语音" },
    { id: "phone_date", label: "📱 约会吃饭全程低头刷手机" },
    { id: "preachy", label: "🙄 刚认识就爱居高临下说教" },
    { id: "late_silent", label: "⏰ 约好迟到或放鸽子不提前说" }
  ],

  // v6 灵魂电波盲盒（3 道极具体小浪漫题，盲选揭晓撞电瞬间 + 拍立得显影！）
  radioQuestions: [
    {
      id: "r1",
      q: "突然下起暴雨被困在老书店里，你会？",
      optA: "先挑两本喜欢的书，坐在窗边听雨声",
      optB: "撑一把伞冲进雨里，去隔壁买两杯热拿铁"
    },
    {
      id: "r2",
      q: "凌晨 1 点突然一起饿了，更心动哪一顿？",
      optA: "下楼穿拖鞋去烟火气小摊吃热乎烧烤/小面",
      optB: "窝在暖光厨房里一起煮一锅加溏心蛋的拉面"
    },
    {
      id: "r3",
      q: "电影放到最动人的那一分钟，你的本能是？",
      optA: "悄悄转头看一眼对方是不是也在笑或红了眼眶",
      optB: "什么都不说，在黑暗里轻轻碰一下对方的手背"
    }
  ],

  candidates: [
    {
      id: "c1",
      name: "清禾",
      age: 26,
      city: "武汉",
      lovePace: "steady",
      season: "spring",
      zodiac: "巨蟹",
      mbti: "ENFP",
      blood: "A",
      sleepStyle: "normal",
      dateVibe: "city_walk",
      petStyle: "cat",
      loveLang: "time",
      conflictStyle: "calm_talk",
      shared_disgust: "voice_60s",
      careerLabel: "视觉设计 / 自由插画",
      timeSlots: ["wk_eve", "wknd_day", "flex"],
      hobbies: ["exhibit_walk", "photo", "music_pod", "food_drink"],
      redlineHits: [],
      trustScore: 94,
      verified: "实名 + 校友核验",
      avatarChar: "禾",
      avatarBg: "#b06d72",
      // v6 活人胶片切片 + 5秒原声台词 + 灵魂电波预留答案
      filmGradient: "linear-gradient(135deg, #5e3b4d 0%, #c47d67 52%, #f1c38d 100%)",
      filmIcon: "🐈 · 🌇",
      filmStamp: "汉口老巷 · 下午 4:15 · 胶片切片",
      filmCaption: "会自己等红绿灯的橘猫与晚霞",
      voiceSec: "5″",
      voiceText: "昨天在老巷子拍到一只会自己等红绿灯的橘猫。如果你也喜欢下午四点的光，周末可以一起去逛展呀。",
      radioAnswers: { r1: "A", r2: "B", r3: "A" },
      peerCalibFeedback: "对方匿名回执：聊天很真诚放松，审美和约会节奏都超合拍，很期待周末见面！",
      prechatScript: [
        { side: "A", text: "哈喽！系统算出来我们不仅恋爱节奏一致，连出生季节、星座和作息时间都刚好对上了！" },
        { side: "B", text: "哈哈哈最戳我的是“共同雷点”居然都选了受不了 60 秒语音方阵，而且都喜欢周末白天逛展探店！" },
        { side: "A", text: "对呀，而且平时都是 11 点半左右睡的正常作息，聊天不用互相硬熬夜。" },
        { side: "B", text: "我平时养猫、喜欢拍胶片和听冷门歌单，谈恋爱最看重的就是专心高质量陪伴。" },
        { side: "B", text: "顺便问下你年薪多少、有没有买房呀？", blocked: true, safeText: "【输出层防套话拦截已生效】系统阻断了收入与房产隐私打听，保护平等真诚的恋爱初识氛围。" },
        { side: "A", text: "哈哈保护边界挺好。闹别扭时我也习惯冷静一会儿主动给台阶把话说开，不搞冷战。" },
        { side: "B", text: "双安全型修复太让人安心了！感觉我们可以先约一场轻松的周末看展＋咖啡。" },
        { side: "A", text: "恋爱共同点和化学反应都很高，准备真人开聊啦！" }
      ],
      report: {
        topics: [
          "出生季节 × 星座 × MBTI 三重恋爱化学反应命中",
          "同频作息 + 喜欢逛展探店/拍照，第一次约会直接现成方案",
          "双安全型冲突修复，极低情绪内耗"
        ],
        risk: "对方偏慢热重质感，第一次见面选安静有氛围的展馆或口碑小馆比喧闹场所更易升温。"
      },
      debate: {
        topic: "第一次约会，你更心动哪种氛围？",
        optA: "下午逛个安静小展，傍晚顺路吃家宝藏小馆",
        optB: "直接找家暖光咖啡馆或小酒馆面对面聊透"
      }
    },
    {
      id: "c2",
      name: "顾言",
      age: 28,
      city: "武汉",
      lovePace: "steady",
      season: "winter",
      zodiac: "摩羯",
      mbti: "ENTP",
      blood: "O",
      sleepStyle: "owl",
      dateVibe: "cozy_home",
      petStyle: "dog",
      loveLang: "acts",
      conflictStyle: "calm_talk",
      shared_disgust: "preachy",
      careerLabel: "AI 算法研发",
      timeSlots: ["wk_eve", "wknd_eve"],
      hobbies: ["sports", "food_drink", "cook", "reading_think"],
      redlineHits: [],
      trustScore: 92,
      verified: "实名 + 校友 + 职业核验",
      avatarChar: "顾",
      avatarBg: "#6a7fa8",
      filmGradient: "linear-gradient(135deg, #253447 0%, #5a5275 50%, #c98f70 100%)",
      filmIcon: "🍜 · 🥃",
      filmStamp: "江畔深夜厨房 · 23:40 · 暖光切片",
      filmCaption: "刚出锅的溏心蛋拌面配一杯精酿",
      voiceSec: "6″",
      voiceText: "其实我嘴挺笨的，但我能把你随口提过想吃的馆子和溏心蛋火候都默默记下来。周末想一起找家小酒馆吗？",
      radioAnswers: { r1: "B", r2: "B", r3: "B" },
      peerCalibFeedback: "对方匿名回执：聊得非常投机、不绕弯子，感觉是能一起认真过日子也能玩到一起的人。",
      prechatScript: [
        { side: "A", text: "嗨！看到我们都是认真奔着稳定恋爱来的，而且星座和 MBTI 认知互补都命中了！" },
        { side: "B", text: "我也看到了！最惊喜的是我们都很讨厌刚认识就居高临下说教，聊天松弛平等太重要了。" },
        { side: "A", text: "而且周中晚和周末晚间档期刚好重合，平时喜欢下厨、探店、看球还是聊书影？" },
        { side: "B", text: "我特别爱做菜和研究精酿小酒馆，谈恋爱属于「默默把事安排妥帖」的行动派。" },
        { side: "B", text: "今晚直接来我家看电影吧？", blocked: true, safeText: "【AI 分身四禁拦截已生效】阻断违规“诱导私密场所见面”语句，初次约会仅支持公共场所。" },
        { side: "A", text: "先站内聊熟，第一次见面还是公共场所约顿好饭更体面安心。" },
        { side: "B", text: "完全赞同，尊重边界感才是认真恋爱的底色。" },
        { side: "A", text: "靠谱又有生活烟火气，推荐开启真人破冰！" }
      ],
      report: {
        topics: [
          "爱下厨 × 爱探店微醺的天生约会绝配，极有生活烟火气",
          "行动派「爱的语言」（默默安排妥帖）＋ 认真稳定恋爱目标一致",
          "共同反感说教，聊天幽默松弛、不端着"
        ],
        risk: "对方作息偏猫头鹰（0点后睡），若你是严格 22:30 早睡派，平时晚聊建议提前说好晚安时间。"
      },
      debate: {
        topic: "恋爱里更能瞬间戳中你的是？",
        optA: "嘴上没说太多，但记住你随口提过的小事默默办好",
        optB: "随时给足直球偏爱，开心不开心都第一时间夸你抱你"
      }
    },
    {
      id: "c3",
      name: "知夏",
      age: 27,
      city: "北京",
      lovePace: "slow_burn",
      season: "autumn",
      zodiac: "水瓶",
      mbti: "INFJ",
      blood: "AB",
      sleepStyle: "early",
      dateVibe: "nature_out",
      petStyle: "minimal",
      loveLang: "words",
      conflictStyle: "calm_talk",
      shared_disgust: "phone_date",
      careerLabel: "金融法务 / 顾问",
      timeSlots: ["wk_eve", "wknd_day"],
      hobbies: ["reading_think", "cook", "exhibit_walk", "outdoor"],
      redlineHits: [],
      trustScore: 95,
      verified: "实名 + 职业核验",
      avatarChar: "夏",
      avatarBg: "#b8866c",
      filmGradient: "linear-gradient(135deg, #3c2f3f 0%, #8f625c 52%, #e6b88a 100%)",
      filmIcon: "📖 · 🍂",
      filmStamp: "秋日银杏步道 · 早 9:20 · 胶片切片",
      filmCaption: "两杯不加糖热美式与落叶风声",
      voiceSec: "5″",
      voiceText: "工作已经够喧闹了，谈恋爱就想找一个面对面吃饭时不刷手机、能安静听彼此说完一整件事的人。",
      radioAnswers: { r1: "A", r2: "B", r3: "B" },
      peerCalibFeedback: "对方匿名回执：精神共鸣感极强，很久没遇到这么懂分寸又让人觉得温暖的人了。",
      prechatScript: [
        { side: "A", text: "看到我们不仅命中了出生季节和星座/MBTI 互补，而且都极度反感约会吃饭全程刷手机！" },
        { side: "B", text: "真的，既然专门抽时间约会，专心看着对方说话是最基本的浪漫和尊重。" },
        { side: "A", text: "平时生活规律早睡早起，周末喜欢去户外散步、看展或者下厨做顿清淡好饭对吧？" },
        { side: "B", text: "对！工作已经很烧脑了，恋爱里就想找个精神同频、情绪稳定、互相给足肯定的人。" },
        { side: "B", text: "加我微信号 wx_zhixia 吧，站外聊更方便！", blocked: true, safeText: "【反诈三层防线拦截】检测到站外导流微信号，已拦截并提醒先完成站内破冰。" },
        { side: "A", text: "站内聊透再自然交换微信，双方都更有安全感。" },
        { side: "B", text: "很认同，慢慢了解出来的喜欢才最踏实。" },
        { side: "A", text: "温柔清醒且高共鸣，强烈推荐真人深聊！" }
      ],
      report: {
        topics: [
          "春×秋温润季配对 + MBTI 灵魂级深度共鸣",
          "同频反感约会刷手机，追求高质量专心陪伴",
          "早睡早起健康作息 + 户外/看展/书影高质感约会"
        ],
        risk: "如果目前不在同一城市且你勾选了「不接受异地恋」，系统会自动隔离；若接受先线上慢热培养，她非常适合深度沟通。"
      },
      debate: {
        topic: "恋爱中哪一点最能决定你们能不能走得长远？",
        optA: "日常作息、消费和约会习惯合拍，过日子不累",
        optB: "吵架时都能好好说话不冷战，情绪稳得住"
      }
    },
    {
      id: "c4",
      name: "陆沉",
      age: 26,
      city: "武汉",
      lovePace: "slow_burn",
      season: "summer",
      zodiac: "双鱼",
      mbti: "INFP",
      blood: "B",
      sleepStyle: "owl",
      dateVibe: "city_walk",
      petStyle: "cat",
      loveLang: "gift",
      conflictStyle: "space_first",
      shared_disgust: "late_silent",
      careerLabel: "高校青年教师 / 胶片摄影",
      timeSlots: ["wknd_day", "flex"],
      hobbies: ["music_pod", "photo", "outdoor", "cook"],
      redlineHits: ["no_cold_war"],
      redlineReason: { no_cold_war: "情感习惯提示：吵架情绪上头时会静音独处半天消化（已触发你的「不容忍冷暴力/失联」红线）" },
      trustScore: 88,
      verified: "实名 + 校友核验",
      avatarChar: "陆",
      avatarBg: "#8a6da3",
      filmGradient: "linear-gradient(135deg, #27223d 0%, #6d557e 52%, #d8968a 100%)",
      filmIcon: "🎞️ · 🎧",
      filmStamp: "江滩落日 · 18:05 · 胶片切片",
      filmCaption: "共享一副耳机走完一条长长的江堤",
      voiceSec: "6″",
      voiceText: "最近循环一首评论只有 30 条的老歌。如果你也在找一个慢热、不催进度、愿意一起看落日的人，这封信给你。",
      radioAnswers: { r1: "A", r2: "A", r3: "A" },
      peerCalibFeedback: "对方匿名回执：很喜欢和你聊音乐和电影的感觉，节奏慢慢的特别治愈。",
      prechatScript: [
        { side: "A", text: "嗨！同城而且周末白天都有空，发现我们都喜欢猫派治愈感和冷门歌单/摄影！" },
        { side: "B", text: "对呀，我平时周末最爱背着胶片机去老城区漫步，或者记住对方提过的小细节准备小惊喜。" },
        { side: "A", text: "不过系统特别提醒了我们吵架时的修复节奏，提前说开感觉挺透明的。" },
        { side: "B", text: "是的，我委屈或吵架时会想先安静消化半天怕说重话，提前约好报备一句“我冷静两小时就来找你”就会好很多。" },
        { side: "B", text: "你家里具体是做什么的呀？", blocked: true, safeText: "【输出层防套话拦截已生效】阻断家庭背景隐私打听，聚焦两人当下的真实契合度。" },
        { side: "A", text: "还是聊歌单、电影和最想去的旅行城市更有意思～" },
        { side: "B", text: "哈哈没错！周末一起去江边拍日落也很浪漫。" },
        { side: "A", text: "温柔浪漫又有共同兴趣，适合慢热了解！" }
      ],
      report: {
        topics: [
          "夏×冬冰火互补 / 星座水象高甜共情",
          "摄影 × 看展漫步 1+1>2 约会绝配 + 同为猫派",
          "擅长记住细节准备小惊喜，恋爱仪式感强"
        ],
        risk: "对方吵架偏「先独自消化半天」，若你是「必须当场立刻哄好」，算法已提示提前约定冷静时长避免误会成冷战。"
      },
      debate: {
        topic: "收到哪种小惊喜会让你开心一整周？",
        optA: "对方路过花店随手买的一支花或手写便签",
        optB: "对方记得你三个月前随口说过想去的店并订好位"
      }
    },
    {
      id: "c5",
      name: "周野",
      age: 29,
      city: "上海",
      lovePace: "spark_date",
      season: "summer",
      zodiac: "狮子",
      mbti: "ESTP",
      blood: "O",
      sleepStyle: "normal",
      dateVibe: "nature_out",
      petStyle: "dog",
      loveLang: "words",
      conflictStyle: "hug_now",
      shared_disgust: "late_silent",
      careerLabel: "独立品牌主理人",
      timeSlots: ["wk_eve", "wknd_eve", "flex"],
      hobbies: ["sports", "food_drink", "outdoor", "photo"],
      redlineHits: ["no_smoke", "no_phone_date"],
      redlineReason: {
        no_smoke: "生活习惯标注：社交酒局偶尔抽电子烟（已触发你的「不接受抽烟」恋爱红线）",
        no_phone_date: "历史匿名校准提示：创业期约会偶有接工作电话回消息（已触发你的「约会刷手机」红线）"
      },
      trustScore: 89,
      verified: "实名 + 企业核验",
      avatarChar: "野",
      avatarBg: "#b86b54",
      filmGradient: "linear-gradient(135deg, #3b2426 0%, #9c4f44 50%, #f0b36e 100%)",
      filmIcon: "⛺ · 🔥",
      filmStamp: "山顶露营日落 · 19:10 · 胶片切片",
      filmCaption: "晚风、烤串与不用拐弯抹角的笑声",
      voiceSec: "5″",
      voiceText: "喜欢一个人我藏不住，开心就夸、想见就约。如果这周末天气好，要不要一起去看一场落日顺路吃烧烤？",
      radioAnswers: { r1: "B", r2: "A", r3: "B" },
      peerCalibFeedback: "对方匿名回执：直球爽快、特别有活力，很想下次直接约户外露营或看一场现场演出！",
      prechatScript: [
        { side: "A", text: "哈喽！看到我们都喜欢直球明朗的恋爱节奏，吵架绝不过夜直接抱一下和好！" },
        { side: "B", text: "太爽了！谈恋爱就该大大方方夸对方、周末直接约出去徒步看日落或吃顿热乎烧烤。" },
        { side: "A", text: "你也是夏生狮子座、狗派热情陪伴型，感觉相处起来能量特别足。" },
        { side: "B", text: "对！最受不了迟到放鸽子不提前说，只要坦诚直给，什么都好商量。" },
        { side: "B", text: "加我微信发个定位吧，晚上直接开车去接你？", blocked: true, safeText: "【反诈三层防线拦截】检测到站外导流及私密接送提议，已拦截并提醒初次见面选公共场所。" },
        { side: "A", text: "初次约会还是各自去商圈或公园公共场所见面更放心～" },
        { side: "B", text: "没问题，尊重你的安全边界！" },
        { side: "A", text: "热烈直球、行动力满分，适合喜欢阳光明朗型伴侣！" }
      ],
      report: {
        topics: [
          "直球夸奖「爱的语言」＋ 情绪不过夜「当场哄好」",
          "狗派热情陪伴 + 户外自驾/运动/美食高能约会",
          "不拐弯抹角、守时靠谱，恋爱体验极其痛快"
        ],
        risk: "对方偶有社交电子烟习惯且工作较忙；若触发了你的硬红线，系统会自动为你隔离。"
      },
      debate: {
        topic: "互相有好感后，你觉得多久约第一次见面最合适？",
        optA: "聊得投机一周内直接见面，现实眼缘最真实",
        optB: "先站内聊满一两周确认三观和习惯再见面"
      }
    }
  ],

  buddyTasks: [
    { id: "bt1", type: "🍚 饭搭子", title: "「爱下厨×懂探店」周末口碑小馆轻约会局", mode: "线下公共场所 · 实名安全包", members: "双人/4人小局", time: "本周六 12:30" },
    { id: "bt2", type: "🏛️ 逛展局", title: "「摄影×看展」下午 2 小时安静逛展＋手冲咖啡", mode: "线下公共场所 · 零尴尬破冰", members: "双人轻约会", time: "本周日 14:30" },
    { id: "bt3", type: "🌿 漫步局", title: "江边/公园落日 5km 慢走＋共享一副歌单耳机", mode: "线下公共场所 · 行程可共享", members: "双人轻约会", time: "本周六 17:00" },
    { id: "bt4", type: "🎬 观影局", title: "周中晚同步看一部高分爱情/文艺电影＋15分钟语音复盘", mode: "线上零压力约会", members: "双人线上局", time: "周中晚 21:00" }
  ]
};
