// 同频 v7「真实奔现 · 最大适配引擎」数据（反 Soul 虚无树洞路线）
// 1. 算法去重：星座自动推导出生季节，彻底删掉重复提问
// 2. 第一性原理「底盘同频（最大公约数）× 角色互补（不相同但绝配）」：
//    - 底盘同频：恋爱节奏 / IP同城 / 约会档期 / 消费舒适区 / 作息 / 共同雷点 / 恋爱底线一票否决
//    - 角色互补：出行掌舵×顶级副驾 / 直球推进×慢热长情 / 居家烟火×探索带玩 / 星座Top3 / MBTI黄金互补 / 血型可选 / 爱好1+1>2
// 3. 独家反 Soul 差异化：必须 ≥3 张清晰正脸真实照 ＋ 算法直出「专属第 1 场同城约会剧本」

window.TONGPIN_MATRICES = {
  // 星座 -> 出生季节自动推导（0 点击去重！）
  zodiacToSeason: {
    "白羊": "spring", "金牛": "spring", "双子": "spring",
    "巨蟹": "summer", "狮子": "summer", "处女": "summer",
    "天秤": "autumn", "天蝎": "autumn", "射手": "autumn",
    "摩羯": "winter", "水瓶": "winter", "双鱼": "winter"
  },
  seasonInfo: {
    spring: { label: "🌸春生", best: ["autumn"], compWhy: "春生明媚 × 秋生沉静（由星座自动推导四季绝配）" },
    summer: { label: "☀️夏生", best: ["winter"], compWhy: "夏生热烈 × 冬生深情（由星座自动推导冰火互补）" },
    autumn: { label: "🍁秋生", best: ["spring"], compWhy: "秋生通透 × 春生温柔（由星座自动推导温润互补）" },
    winter: { label: "❄️冬生", best: ["summer"], compWhy: "冬生专一 × 夏生明朗（由星座自动推导安全感×烟火气）" }
  },

  // ===== 核心差异互补矩阵（不相同，但绝配！）=====
  // 1. 出行/约会分工：掌舵攻略派 × 顶级副驾派 = 绝配；双掌舵易争主导，双副驾原地罚站
  tripRoleScore(a, b) {
    if ((a === "captain" && b === "copilot") || (a === "copilot" && b === "captain")) {
      return { bonus: 11, tag: "掌舵×副驾绝配", why: "一个擅长订馆子排路线，一个情绪价值拉满绝不扫兴，出门旅游约会零摩擦" };
    }
    if (a === "shared" || b === "shared") {
      return { bonus: 7, tag: "轮流策划合拍", why: "一方弹性配合，约会分工轻松不累" };
    }
    if (a === "captain" && b === "captain") {
      return { bonus: 2, tag: "双主见需轮班", why: "双方都有强规划欲，建议这周你定、下周TA定" };
    }
    return { bonus: 3, tag: "双随性漫游", why: "都不爱做复杂攻略，适合家门口随缘找小馆" };
  },

  // 2. 恋爱推进节奏：直球推进派 × 慢热长情派 = 黄金张力（解决双慢热冷场、双急躁透支）
  paceRoleScore(a, b) {
    if ((a === "initiator" && b === "slow_deep") || (a === "slow_deep" && b === "initiator")) {
      return { bonus: 10, tag: "直球×慢热互补", why: "一个敢迈出第一步破冰推进，一个认真接球越处越深情，完美避开双慢热冷场" };
    }
    if (a === "initiator" && b === "initiator") {
      return { bonus: 8, tag: "双直球双向奔赴", why: "都不玩推拉套路，有好感直接说，升温极快" };
    }
    return { bonus: 4, tag: "双慢热细水长流", why: "都偏内敛克制，建议借助「第1场约会剧本」直接见面破冰" };
  },

  // 3. 生活场景分工：居家烟火派 × 探索带玩派 = 把家过暖 + 带你看世界
  lifeRoleScore(a, b) {
    if ((a === "home_chef" && b === "city_explorer") || (a === "city_explorer" && b === "home_chef")) {
      return { bonus: 9, tag: "居家×带玩咬合", why: "一个擅长把家过出热乎烟火气，一个带你探索城市宝藏去处，生活体验翻倍" };
    }
    return { bonus: 5, tag: "生活主场同频", why: a === "home_chef" ? "都偏爱松弛居家做饭看电影，宅在一起也开心" : "都爱探索城市新馆子与户外风景，周末绝不无聊" };
  },

  // 12 星座 Top-3 恋爱黄金配对
  zodiacTop3: {
    "白羊": { top: ["狮子", "射手", "水瓶"], why: "火象共振或风火助燃，直球不内耗" },
    "金牛": { top: ["处女", "摩羯", "巨蟹"], why: "土象长情踏实或水土滋养，越谈越安心" },
    "双子": { top: ["天秤", "水瓶", "白羊"], why: "风象高频同频，聊一晚都不冷场" },
    "巨蟹": { top: ["天蝎", "双鱼", "金牛"], why: "水象深层共情，给足被稳稳爱着的安全感" },
    "狮子": { top: ["射手", "白羊", "天秤"], why: "坦荡偏爱与高级审美互补，双向捧场" },
    "处女": { top: ["摩羯", "金牛", "天蝎"], why: "细节控懂细节控，认真恋爱顶配靠谱" },
    "天秤": { top: ["水瓶", "双子", "狮子"], why: "松弛感与审美双在线，相处极舒服" },
    "天蝎": { top: ["巨蟹", "双鱼", "摩羯"], why: "灵魂深度与极高专一度，拒绝敷衍浅爱" },
    "射手": { top: ["白羊", "狮子", "水瓶"], why: "热爱自由又彼此吸引，不捆绑却黏得开心" },
    "摩羯": { top: ["金牛", "处女", "天蝎"], why: "长期主义与现实底盘极稳，偏爱落地行动" },
    "水瓶": { top: ["双子", "天秤", "射手"], why: "脑洞与边界感双重合，精神独立又相吸" },
    "双鱼": { top: ["天蝎", "巨蟹", "金牛"], why: "温柔敏感被稳稳接住，浪漫又不飘" }
  },

  // 16 型 MBTI 荣格认知功能黄金互补
  mbtiGolden: {
    "INTJ": { top: ["ENFP", "ENTP", "INFJ"], why: "Ni×Ne 思维闪电：沉稳深情遇见鲜活有趣" },
    "INTP": { top: ["ENTJ", "ENFJ", "INFJ"], why: "奇思妙想遇见笃定偏爱，精神世界极度互补" },
    "ENTJ": { top: ["INFP", "INTP", "ENFP"], why: "果断担当 × 细腻温柔，刚柔并济" },
    "ENTP": { top: ["INFJ", "INTJ", "ISFJ"], why: "天马行空被深邃温柔稳稳接住" },
    "INFJ": { top: ["ENFP", "ENTP", "INTJ"], why: "高浓度精神共鸣，真正读懂彼此潜台词" },
    "INFP": { top: ["ENFJ", "ENTJ", "INFJ"], why: "敏感内心被温暖看见与坚定偏爱" },
    "ENFJ": { top: ["INFP", "ISFP", "INTP"], why: "外向温度 × 内在真诚，天然双向奔赴" },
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

  // 血型趣味互补（纯自愿选填）
  bloodMatch: {
    "A": { top: ["O", "A"], why: "A型细腻专一 × O型直爽包容，天然减压组合" },
    "B": { top: ["AB", "B", "O"], why: "B型松弛自由 × AB/O型懂边界不束缚" },
    "O": { top: ["A", "AB"], why: "O型热情果断 × A/AB型细致周全，节奏互补" },
    "AB": { top: ["B", "AB", "A"], why: "AB型理性又浪漫 × B/AB型秒懂你的小世界" }
  },

  // 爱好 1+1>2 约会场景咬合（扩充至 8 组高频现实咬合）
  hobbySynergies: [
    { a: "photo", b: "exhibit_walk", label: "📸 摄影 × 🏛️ 看展漫步", why: "一个逛展散步、一个擅长把对方拍得发光，天生约会绝配" },
    { a: "cook", b: "food_drink", label: "🍳 爱下厨 × 🥃 探店微醺", why: "在家做一桌好菜＋周末一起找宝藏小馆，烟火气拉满" },
    { a: "sports", b: "food_drink", label: "⚽ 观赛运动 × 🥃 微醺夜宵", why: "看球/运动完喝杯精酿吃宵夜，松弛又上头" },
    { a: "music_pod", b: "exhibit_walk", label: "🎧 歌单播客 × 🏛️ 老街漫步", why: "共享歌单走完一条老街，最自然的心动方式" },
    { a: "outdoor", b: "photo", label: "🌿 露营徒步 × 📸 胶片记录", why: "一起逃离城市看日落，顺手定格最放松的样子" },
    { a: "film_show", b: "food_drink", label: "🎬 电影脱口秀 × 🥃 散场小酌", why: "看完演出或好电影顺路喝一杯复盘，聊到根本停不下来" },
    { a: "roadtrip", b: "photo", label: "🚗 周边自驾 × 📸 旅拍记录", why: "一个开车看路一个负责歌单与拍照，周末说走就走" },
    { a: "livehouse", b: "music_pod", label: "🎸 Livehouse × 🎧 宝藏歌单", why: "线上互推冷门歌单，线下一起去现场听歌，氛围感拉满" }
  ],

  // 吵架修复适配（拦焦虑×回避死循环）
  conflictScore(a, b) {
    if (a === "calm_talk" && b === "calm_talk") {
      return { bonus: 13, tag: "双安全型修复", why: "闹别扭冷静后温柔说开，不冷战不撕扯，恋爱内耗最低" };
    }
    if (a === "calm_talk" || b === "calm_talk") {
      return { bonus: 8, tag: "稳态情感托底", why: "一方的稳定温和能接住情绪，不易把小事吵大" };
    }
    if ((a === "hug_now" && b === "space_first") || (a === "space_first" && b === "hug_now")) {
      return { bonus: -11, tag: "⚠️ 追哄×冷消化冲突", why: "一个急着当场哄好、一个要独自消化，极易陷入焦虑×回避内耗，算法已提前降权预警" };
    }
    if (a === "hug_now" && b === "hug_now") {
      return { bonus: 9, tag: "直球当场和好", why: "都不隔夜冷战，抱一下就能翻篇" };
    }
    return { bonus: 5, tag: "默契缓冲修复", why: "都尊重先冷静半天再复盘，不易说狠话" };
  },

  // ===== v9 跨行业磁场互补（下班不聊 KPI，视野互补找到生活归宿！）=====
  industrySynergies: [
    { a: "tech", b: "design", label: "💻 理性研发 × 🎨 审美创意", why: "一个把现实底盘算得踏实靠谱，一个把生活装点出审美与温度，下班彻底告别同行卷 KPI" },
    { a: "tech", b: "medical", label: "💻 科技理工 × 🩺 温柔治愈", why: "高强度职场之外，一个是懂情绪与健康的避风港，一个是给足安全感的务实担当" },
    { a: "tech", b: "edu", label: "💻 实战研发 × 🎓 书卷沉静", why: "高效务实撞上温和书卷气，圈子不重叠、话题却越聊越深" },
    { a: "finance", b: "design", label: "📈 理性金融 × 🎨 创意美学", why: "一个懂规划与确定性，一个懂松弛感与生活美感，刚好互补" },
    { a: "gov", b: "free", label: "🏛️ 稳重底盘 × 🌿 独立松弛", why: "稳稳的安全感托底，配上自由鲜活的生活体验，彼此拓展世界" },
    { a: "biz", b: "medical", label: "🚀 商业闯劲 × 🩺 温暖松弛", why: "外面冲锋陷阵，回到对方身边能彻底卸下盔甲找到归宿" },
    { a: "edu", b: "biz", label: "🎓 深度思考 × 🚀 鲜活行动", why: "沉静洞察与果断行动力互相滋养，既能聊天也能落地过日子" }
  ]
};

window.TONGPIN_DEMO = {
  lovePaces: [
    { id: "marriage_track", label: "💍 奔着结婚/长期伴侣认真了解", short: "奔着结婚认真了解" },
    { id: "steady", label: "💗 认真奔着稳定恋爱走", short: "认真稳定恋爱" },
    { id: "slow_burn", label: "🌱 慢热培养感情，从线下轻约会过渡", short: "慢热线下过渡" },
    { id: "spark_date", label: "✨ 高效同城见面看眼缘，合拍就奔赴", short: "高效见面看眼缘" }
  ],

  cities: ["武汉", "北京", "上海", "成都", "杭州", "深圳"],

  // 7 类完整现实约会档期（覆盖周中白天/午休/周五晚/周末/深夜/弹性）
  timeSlots: [
    { id: "wk_day", label: "周中白天 (轮休/自由)" },
    { id: "wk_eve", label: "周中晚 19-23点" },
    { id: "fri_eve", label: "周五晚 (下班微醺)" },
    { id: "wknd_day", label: "周末白天" },
    { id: "wknd_eve", label: "周末晚间" },
    { id: "late_night", label: "深夜 23-02点" },
    { id: "flex", label: "弹性随时可约" }
  ],

  // 4 档消费舒适区（精准区分轻量咖啡党 / 口碑馆子党 / 质感党 / 仪式感党）
  budgetBands: [
    { id: "light", label: "☕ 轻量零压力 (人均 ¥30-80)", short: "人均 ¥30-80 轻量局" },
    { id: "casual", label: "🍜 日常口碑馆 (人均 ¥80-160)", short: "人均 ¥80-160 口碑局" },
    { id: "quality", label: "🍷 质感氛围局 (人均 ¥160-320)", short: "人均 ¥160-320 质感局" },
    { id: "treat", label: "✨ 仪式感不设限 (按心意来)", short: "重仪式感不设限" }
  ],

  // 6 条恋爱硬底线一票否决
  redlines: [
    { id: "no_smoke", label: "🚬 不接受抽烟/二手烟" },
    { id: "no_cold_war", label: "👻 绝不容忍冷暴力/失联" },
    { id: "no_phone_date", label: "📱 约会全程低头刷手机" },
    { id: "no_ldr", label: "📍 不接受异地恋（仅同城）" },
    { id: "no_heavy_drink", label: "🍺 不接受酗酒/高频泡吧" },
    { id: "no_pet_allergy", label: "🐾 宠物过敏/不接受养宠" }
  ],

  bloodOptions: [
    { id: "skip", label: "跳过不填" },
    { id: "A", label: "A型" },
    { id: "B", label: "B型" },
    { id: "O", label: "O型" },
    { id: "AB", label: "AB型" }
  ],

  tripRoles: [
    { id: "captain", label: "📋 掌舵攻略派（爱挑口碑店、定好路线）", short: "掌舵定路线" },
    { id: "copilot", label: "✨ 顶级副驾派（配合度高、夸夸绝不扫兴）", short: "顶级不扫兴副驾" },
    { id: "shared", label: "⚖️ 轮流策划派（这周你定、下周我安排）", short: "轮流策划" }
  ],

  paceRoles: [
    { id: "initiator", label: "🔥 直球破冰派（喜欢就主动聊、直接约见面）", short: "直球主动破冰" },
    { id: "slow_deep", label: "🌿 慢热长情派（前期偏克制，熟了极度专一）", short: "慢热长情接球" }
  ],

  lifeRoles: [
    { id: "home_chef", label: "🍳 居家烟火派（爱下厨、把小窝过得暖乎乎）", short: "居家烟火派" },
    { id: "city_explorer", label: "🗺️ 探索带玩派（爱找宝藏小馆、看展自驾）", short: "城市探索带玩派" }
  ],

  sleepStyles: [
    { id: "early", label: "🌅 早睡早起 (23点前)", short: "早睡早起" },
    { id: "normal", label: "🌗 正常作息 (23:30左右)", short: "正常作息" },
    { id: "owl", label: "🦉 深夜猫头鹰 (0点后)", short: "深夜猫头鹰" },
    { id: "shift", label: "🔄 轮班/弹性不固定", short: "轮班/弹性作息" }
  ],

  // 12 个高区分度现实爱好
  hobbies: [
    { id: "food_drink", label: "🥃 探店/精酿微醺", short: "探店/微醺" },
    { id: "exhibit_walk", label: "🏛️ 看展/压马路", short: "看展/压马路" },
    { id: "photo", label: "📸 摄影/胶片", short: "摄影/胶片" },
    { id: "film_show", label: "🎬 电影/话剧/脱口秀", short: "电影/演出" },
    { id: "cook", label: "🍳 爱下厨/手冲咖啡", short: "下厨/咖啡" },
    { id: "music_pod", label: "🎧 歌单/播客", short: "歌单/播客" },
    { id: "livehouse", label: "🎸 Livehouse/音乐节", short: "音乐现场" },
    { id: "outdoor", label: "🌿 徒步/骑行/露营", short: "徒步/露营" },
    { id: "roadtrip", label: "🚗 周边自驾/短途游", short: "自驾/旅行" },
    { id: "sports", label: "⚽ 运动/健身/看球", short: "运动/看球" },
    { id: "boardgame", label: "🎮 桌游/主机/电竞", short: "桌游/游戏" },
    { id: "pet_park", label: "🐾 撸猫撸狗/逛公园", short: "萌宠/公园" }
  ],

  conflictStyles: [
    { id: "calm_talk", label: "🌿 冷静 20 分钟后主动温柔说开" },
    { id: "hug_now", label: "🔥 情绪不过夜，当场抱一抱立刻哄好" },
    { id: "space_first", label: "🧊 各自安静半天消化完再好好聊" }
  ],

  // 6 个高区分度共同雷点
  sharedDisgusts: [
    { id: "voice_60s", label: "🔇 微信动不动连发 5 条 60 秒语音", short: "连发60秒语音" },
    { id: "phone_date", label: "📱 约会吃饭全程低头刷手机", short: "约会全程刷手机" },
    { id: "preachy", label: "🙄 刚认识就爱居高临下说教", short: "居高临下说教" },
    { id: "late_silent", label: "⏰ 约好迟到或放鸽子不提前说", short: "迟到放鸽子不提前说" },
    { id: "dry_reply", label: "💬 敷衍回“嗯哦哈哈”从不接话", short: "敷衍嗯哦不接话" },
    { id: "petty_split", label: "💸 消费过分斤斤计较或理所当然占便宜", short: "消费观失衡" }
  ],

  // ===== v9 Bumble 级生活底牌 × 行业避雷 × 长期归宿字典 =====
  industries: [
    { id: "tech", label: "💻 互联网 / AI 研发", short: "互联网/AI" },
    { id: "finance", label: "📈 金融 / 投行 / 财务", short: "金融/投行" },
    { id: "design", label: "🎨 设计 / 建筑 / 传媒", short: "设计/创意" },
    { id: "medical", label: "🩺 医疗 / 生物 / 心理", short: "医疗/心理" },
    { id: "edu", label: "🎓 高校 / 科研 / 教育", short: "高校/教育" },
    { id: "gov", label: "🏛️ 体制内 / 央国企 / 法务", short: "体制/法务" },
    { id: "biz", label: "🚀 创业 / 商业品牌", short: "商业/创业" },
    { id: "free", label: "🌿 自由职业 / 独立主理人", short: "自由/主理人" }
  ],
  industryPrefs: [
    { id: "avoid_same", label: "🚫 绝不匹配同行业（下班拒聊 KPI/窝边草）", short: "绝不配同行" },
    { id: "cross_bonus", label: "🌐 偏爱跨界碰撞（不同行业优先加分）", short: "偏爱跨界" },
    { id: "same_ok", label: "🤝 同行也能聊得来（不设行业限制）", short: "同行也可" }
  ],
  smokingOpts: [
    { id: "never", label: "🚭 从不吸烟", short: "从不吸烟" },
    { id: "social", label: "💨 偶尔社交抽", short: "社交抽烟" },
    { id: "regular", label: "🚬 日常吸烟", short: "日常吸烟" }
  ],
  drinkingOpts: [
    { id: "never", label: "🍵 滴酒不沾", short: "滴酒不沾" },
    { id: "micro", label: "🍷 微醺小酌", short: "微醺小酌" },
    { id: "social", label: "🍻 社交酒局常喝", short: "社交常喝" }
  ],
  petOpts: [
    { id: "has_cat", label: "🐱 猫奴（养猫）", short: "养猫" },
    { id: "has_dog", label: "🐶 狗派（养狗）", short: "养狗" },
    { id: "love_none", label: "🐾 喜欢但暂未养", short: "喜欢萌宠" },
    { id: "allergic", label: "🚫 毛发过敏/不养宠", short: "不养宠/过敏" }
  ],
  familyPlans: [
    { id: "marry_kids", label: "👶 奔着结婚去，想要小孩", short: "想要小孩" },
    { id: "dink", label: "🥂 坚定丁克，二人世界优先", short: "坚定丁克" },
    { id: "open", label: "🌿 顺其自然，看对的人", short: "婚育随缘" },
    { id: "no_rush", label: "✨ 先高质量恋爱，暂不急婚育", short: "暂不急婚育" }
  ],
  fitnessOpts: [
    { id: "active", label: "🏃 自律健身 (每周3+次)", short: "自律健身" },
    { id: "light", label: "🚴 散步骑行 (轻度运动)", short: "轻度运动" },
    { id: "chill", label: "🛋️ 居家充电 (舒服躺平)", short: "居家躺平" }
  ],
  dietOpts: [
    { id: "spicy", label: "🌶️ 无辣不欢 / 重口干饭", short: "无辣不欢" },
    { id: "clean", label: "🥗 清淡健康 / 控糖轻食", short: "清淡轻食" },
    { id: "foodie", label: "🍜 不挑食 / 啥都能吃", short: "不挑食" }
  ],

  candidates: [
    {
      id: "c1",
      name: "清禾",
      age: 26,
      city: "武汉",
      lovePace: "steady",
      budgetBand: "quality",
      zodiac: "巨蟹",
      mbti: "ENFP",
      blood: "A",
      tripRole: "copilot",
      paceRole: "initiator",
      lifeRole: "city_explorer",
      sleepStyle: "normal",
      conflictStyle: "calm_talk",
      shared_disgust: "voice_60s",
      industry: "design",
      smoking: "never",
      drinking: "micro",
      pets: "has_cat",
      familyPlan: "marry_kids",
      fitness: "light",
      diet: "foodie",
      careerLabel: "视觉设计 / 自由插画",
      timeSlots: ["wk_day", "wk_eve", "wknd_day", "flex"],
      hobbies: ["exhibit_walk", "photo", "music_pod", "food_drink", "pet_park"],
      redlineHits: ["no_pet_allergy"],
      redlineReason: { no_pet_allergy: "家里养了一只橘猫（已触发你的「宠物过敏/不接受养宠」底线）" },
      trustScore: 94,
      verified: "3张正脸核验 · 校友认证",
      avatarChar: "禾",
      avatarBg: "#b06d72",
      filmGradient: "linear-gradient(135deg, #5e3b4d 0%, #c47d67 52%, #f1c38d 100%)",
      filmIcon: "🏛️ · ☕",
      filmStamp: "真人实拍 · 武汉美术馆午后",
      filmCaption: "自带情绪价值的顶级副驾，周末随时能出门看展探店",
      dateBlueprints: [
        { title: "午后美术馆小展 ＋ 拐角口碑小馆", spot: "汉口老租界公共商圈", cost: "人均 ¥130 · AA 或轮流请", roleSplit: "你来挑餐厅定路线，清禾负责带相机记录＋绝不扫兴" },
        { title: "江边手冲咖啡 ＋ 45 分钟散步聊透", spot: "江滩公开咖啡馆", cost: "人均 ¥60 · 零压力初次见面", roleSplit: "不尬聊、不玩套路，聊得开心再顺路吃晚饭" }
      ],
      peerCalibFeedback: "对方匿名回执：真实见面比照片更自然大方，分工超默契，期待第二次约会！",
      prechatScript: [
        { side: "A", text: "哈喽！系统算出来我们是“掌舵×顶级副驾”互补，而且同城、消费带和档期全都对上了！" },
        { side: "B", text: "哈哈哈最打动我的是你也是认真奔着稳定恋爱来的，而且我们都讨厌 60 秒语音方阵！" },
        { side: "A", text: "我平时爱提前找好高分小馆子排路线，就喜欢配一个开心不扫兴的副驾。" },
        { side: "B", text: "那简直绝配！我拍照审美在线、情绪价值拉满，绝不会一边不给建议一边挑刺～" },
        { side: "B", text: "顺便问下你年薪多少、有没有买房呀？", blocked: true, safeText: "【输出层防套话拦截已生效】阻断收入与房产试探，守护平等真诚的初识氛围。" },
        { side: "A", text: "哈哈保护边界挺好。吵架时我也习惯冷静 20 分钟后主动温柔说开。" },
        { side: "B", text: "双安全型修复太加分了！咱周末白天直接用系统的「第 1 场约会剧本」约个看展＋小馆吧！" },
        { side: "A", text: "同频底盘和角色互补都拉满，直接真人开聊锁定周末见面！" }
      ],
      report: {
        topics: [
          "掌舵攻略 × 顶级副驾互补，约会出门零摩擦",
          "同城＋周末白天重合档期＋消费带一致，直接可奔现",
          "双安全型冲突修复＋共同雷点，相处极低内耗"
        ],
        risk: "初次见面建议直接用「第 1 场约会剧本」敲定具体时间与公共场所，不要陷入无止境纯网聊。"
      },
      debate: {
        topic: "第一次同城线下见面，你更偏爱哪种节奏？",
        optA: "先约 1 小时咖啡/看展，合拍再顺路吃晚饭",
        optB: "直接约一家口碑小馆认真吃顿饭聊透"
      }
    },
    {
      id: "c2",
      name: "顾言",
      age: 28,
      city: "武汉",
      lovePace: "steady",
      budgetBand: "quality",
      zodiac: "摩羯",
      mbti: "ENTP",
      blood: "O",
      tripRole: "captain",
      paceRole: "initiator",
      lifeRole: "home_chef",
      sleepStyle: "owl",
      conflictStyle: "calm_talk",
      shared_disgust: "preachy",
      industry: "tech",
      smoking: "never",
      drinking: "micro",
      pets: "love_none",
      familyPlan: "marry_kids",
      fitness: "active",
      diet: "spicy",
      careerLabel: "AI 算法研发",
      timeSlots: ["wk_eve", "fri_eve", "wknd_eve", "late_night"],
      hobbies: ["sports", "food_drink", "cook", "boardgame", "film_show"],
      redlineHits: [],
      trustScore: 92,
      verified: "3张正脸核验 · 校友+职业",
      avatarChar: "顾",
      avatarBg: "#6a7fa8",
      filmGradient: "linear-gradient(135deg, #253447 0%, #5a5275 50%, #c98f70 100%)",
      filmIcon: "🍳 · 🥃",
      filmStamp: "真人实拍 · 居家料理与精酿",
      filmCaption: "靠谱行动派掌舵者，爱下厨也懂找宝藏小酒馆",
      dateBlueprints: [
        { title: "口碑私房菜 / 精酿小馆晚间小聚", spot: "武昌核心商圈公共餐厅", cost: "人均 ¥150 · 质感舒适区", roleSplit: "顾言提前订位点招牌菜，你只需轻松赴约带好胃口" },
        { title: "周中晚 1 小时咖啡快闪见面", spot: "商圈安静书店咖啡", cost: "人均 ¥55 · 高效看眼缘", roleSplit: "拒绝无限网聊，见面 1 小时最真实" }
      ],
      peerCalibFeedback: "对方匿名回执：真人靠谱爽快不绕弯子，聊商业和生活都超合拍！",
      prechatScript: [
        { side: "A", text: "嗨！系统说我们不仅星座/MBTI 互补，连“居家下厨 × 探索带玩”的生活分工都咬合上了！" },
        { side: "B", text: "对！最爽的是双方都讨厌刚认识就爱当人生导师说教，而且都是认真找同城稳定恋爱的。" },
        { side: "A", text: "平时周中晚和周末晚间都有空，消费舒适区也完全一致。" },
        { side: "B", text: "我平时特别爱研究做菜和挑宝藏餐厅，第一次约会选址订座包在我身上。" },
        { side: "B", text: "今晚直接来我家看电影吧？", blocked: true, safeText: "【AI 分身四禁拦截已生效】阻断违规“诱导私密场所见面”语句，初次约会仅支持公共场所。" },
        { side: "A", text: "初次见面当然是选商圈口碑餐厅更体面安心。" },
        { side: "B", text: "完全同意，尊重安全边界才是认真恋爱的底色。" },
        { side: "A", text: "靠谱又有生活烟火气，推荐直接发起第 1 场同城约会！" }
      ],
      report: {
        topics: [
          "居家烟火派 × 城市探索派互补，生活感极强",
          "同城＋晚间重合档期＋人均 ¥120-260 质感消费区一致",
          "共同反感说教，平等松弛、行动落地"
        ],
        risk: "如果你们都是「掌舵攻略派」，建议约定这周你选馆子、下周顾言定行程，分工清晰零摩擦。"
      },
      debate: {
        topic: "好感升温后，哪件事最能让你觉得对方是“对的人”？",
        optA: "约会靠谱守时、把细节安排妥帖让人省心",
        optB: "能聊进彼此最真实的想法，在一起彻底放松"
      }
    },
    {
      id: "c3",
      name: "知夏",
      age: 27,
      city: "北京",
      lovePace: "slow_burn",
      budgetBand: "quality",
      zodiac: "水瓶",
      mbti: "INFJ",
      blood: "AB",
      tripRole: "shared",
      paceRole: "slow_deep",
      lifeRole: "home_chef",
      sleepStyle: "early",
      conflictStyle: "calm_talk",
      shared_disgust: "phone_date",
      industry: "gov",
      smoking: "never",
      drinking: "never",
      pets: "love_none",
      familyPlan: "marry_kids",
      fitness: "active",
      diet: "clean",
      careerLabel: "央企法务 / 顾问",
      timeSlots: ["wk_eve", "wknd_day"],
      hobbies: ["cook", "exhibit_walk", "outdoor"],
      redlineHits: [],
      trustScore: 95,
      verified: "3张正脸核验 · 实名+职业",
      avatarChar: "夏",
      avatarBg: "#b8866c",
      filmGradient: "linear-gradient(135deg, #3c2f3f 0%, #8f625c 52%, #e6b88a 100%)",
      filmIcon: "🌿 · ☕",
      filmStamp: "真人实拍 · 公园步道与早午餐",
      filmCaption: "早睡早起健康派，面对面吃饭绝不刷手机",
      dateBlueprints: [
        { title: "周六上午公园慢走 ＋ 健康早午餐", spot: "城市中心公园旁 Brunch 店", cost: "人均 ¥120 · 阳光体面", roleSplit: "你负责破冰暖场，知夏负责用细腻真诚把每一句话稳稳接住" },
        { title: "安静书店选一本书互换 ＋ 热茶", spot: "大型实体书店公共茶座", cost: "人均 ¥70 · 零压迫感", roleSplit: "同频反感吃饭刷手机，享受 100% 专心在场" }
      ],
      peerCalibFeedback: "对方匿名回执：非常有分寸感且真诚，相处完全没有社交消耗感。",
      prechatScript: [
        { side: "A", text: "看到我们不仅 MBTI 互补、消费区一致，还都极度反感面对面吃饭全程刷手机！" },
        { side: "B", text: "真的，既然专门腾出周末见面，专心看对方说话是最基本的尊重。" },
        { side: "A", text: "而且你是慢热长情型，刚好配直球主动推进的节奏，不会互相端着冷场。" },
        { side: "B", text: "是的！我很欣赏坦荡真诚、愿意迈出第一步的人，熟起来后我会特别认真专一。" },
        { side: "B", text: "加我微信号 wx_zhixia 吧，站外聊更方便！", blocked: true, safeText: "【反诈三层防线拦截】检测到站外导流微信号，已拦截并提醒先完成站内破冰。" },
        { side: "A", text: "站内约好第一次公共场所见面后再换微信更安心。" },
        { side: "B", text: "非常认同，踏实稳重最加分。" },
        { side: "A", text: "温柔清醒且高信度，强烈推荐真人深聊！" }
      ],
      report: {
        topics: [
          "直球破冰 × 慢热长情黄金互补，破除互相端着",
          "同频反感约会刷手机，极度重视高质量在场感",
          "早睡早起健康生活＋轮流策划约会零负担"
        ],
        risk: "如双方目前不在同城且你勾选了「不接受异地恋」，系统会自动避雷隔离。"
      },
      debate: {
        topic: "周末约会，更偏爱阳光白天场还是微醺夜晚场？",
        optA: "白天阳光 Brunch＋逛展，自然清醒不疲惫",
        optB: "傍晚日落散步＋晚间口碑小馆，更有浪漫氛围"
      }
    },
    {
      id: "c4",
      name: "陆沉",
      age: 26,
      city: "武汉",
      lovePace: "slow_burn",
      budgetBand: "casual",
      zodiac: "双鱼",
      mbti: "INFP",
      blood: "B",
      tripRole: "copilot",
      paceRole: "slow_deep",
      lifeRole: "city_explorer",
      sleepStyle: "owl",
      conflictStyle: "space_first",
      shared_disgust: "late_silent",
      industry: "edu",
      smoking: "never",
      drinking: "micro",
      pets: "love_none",
      familyPlan: "open",
      fitness: "light",
      diet: "foodie",
      careerLabel: "高校青年教师 / 胶片摄影",
      timeSlots: ["wk_day", "wknd_day", "flex"],
      hobbies: ["music_pod", "photo", "outdoor", "livehouse", "roadtrip"],
      redlineHits: ["no_cold_war"],
      redlineReason: { no_cold_war: "情感习惯提示：吵架情绪上头时会静音独处半天消化（已触发你的「不容忍冷暴力/失联」红线）" },
      trustScore: 88,
      verified: "3张正脸核验 · 校友认证",
      avatarChar: "陆",
      avatarBg: "#8a6da3",
      filmGradient: "linear-gradient(135deg, #27223d 0%, #6d557e 52%, #d8968a 100%)",
      filmIcon: "📸 · 🌅",
      filmStamp: "真人实拍 · 东湖落日绿道",
      filmCaption: "胶片摄影搭子，温柔细腻的慢热副驾",
      dateBlueprints: [
        { title: "东湖绿道落日散步 ＋ 随手拍胶片", spot: "东湖公开绿道商圈", cost: "人均 ¥60 · 轻松平价", roleSplit: "你定碰头时间和餐馆，陆沉负责把你拍得超好看" }
      ],
      peerCalibFeedback: "对方匿名回执：慢热但特别投机，一起散步拍照非常放松治愈。",
      prechatScript: [
        { side: "A", text: "同城而且周末白天都有空，发现我们是“掌舵 × 顶级副驾”互补，还都喜欢摄影和看展！" },
        { side: "B", text: "对呀，周末最喜欢带胶片机去东湖散步，有人定好路线和餐馆我就只管开心拍照～" },
        { side: "A", text: "不过算法提醒了我们吵架时的处理习惯，提前说开挺好的。" },
        { side: "B", text: "是的，我委屈时习惯先冷静两小时怕说重话，提前报备好时间绝不搞冷暴力。" },
        { side: "B", text: "你家里具体是做什么的呀？", blocked: true, safeText: "【输出层防套话拦截已生效】阻断家庭背景打听，聚焦两人真实契合度。" },
        { side: "A", text: "还是聊周末去哪拍落日更有意思～" },
        { side: "B", text: "哈哈好呀，周末白天随时可约！" },
        { side: "A", text: "温柔细腻且有明确约会分工，适合线下轻松见面！" }
      ],
      report: {
        topics: [
          "掌舵攻略 × 胶片摄影副驾，周末出门直接出大片",
          "同城＋周末白天重合＋轻松平价舒适区",
          "共同看重守时不放鸽子的基本体面"
        ],
        risk: "对方吵架偏「先独自消化半天」，若你是「必须当场哄好」，需提前约定冷静报备时长。"
      },
      debate: {
        topic: "认识后多久约第一次线下见面最舒服？",
        optA: "聊得合拍 3–5 天直接约杯咖啡看真人感觉",
        optB: "先聊满一周确认三观底线再见面"
      }
    },
    {
      id: "c5",
      name: "周野",
      age: 29,
      city: "上海",
      lovePace: "spark_date",
      budgetBand: "treat",
      zodiac: "狮子",
      mbti: "ESTP",
      blood: "O",
      tripRole: "captain",
      paceRole: "initiator",
      lifeRole: "city_explorer",
      sleepStyle: "normal",
      conflictStyle: "hug_now",
      shared_disgust: "late_silent",
      industry: "biz",
      smoking: "social",
      drinking: "social",
      pets: "has_dog",
      familyPlan: "no_rush",
      fitness: "active",
      diet: "spicy",
      careerLabel: "独立品牌主理人",
      timeSlots: ["wk_eve", "wknd_eve", "flex"],
      hobbies: ["sports", "food_drink", "outdoor", "photo"],
      redlineHits: ["no_smoke", "no_phone_date"],
      redlineReason: {
        no_smoke: "生活习惯标注：社交酒局偶尔抽电子烟（已触发你的「不接受抽烟」恋爱红线）",
        no_phone_date: "历史匿名校准提示：创业期约会偶有接工作电话回消息（已触发你的「约会刷手机」红线）"
      },
      trustScore: 89,
      verified: "3张正脸核验 · 企业核验",
      avatarChar: "野",
      avatarBg: "#b86b54",
      filmGradient: "linear-gradient(135deg, #3b2426 0%, #9c4f44 50%, #f0b36e 100%)",
      filmIcon: "⛺ · 🍷",
      filmStamp: "真人实拍 · 滨江落日露营",
      filmCaption: "直球爽快行动派，拒绝拖拉网恋",
      dateBlueprints: [
        { title: "滨江日落 Bistro 晚餐 ＋ 现场爵士", spot: "滨江核心公共商圈", cost: "人均 ¥240 · 仪式感拉满", roleSplit: "周野全程安排订位，直球热络绝不冷场" }
      ],
      peerCalibFeedback: "对方匿名回执：行动力满分、直球爽快，下次直接约户外露营！",
      prechatScript: [
        { side: "A", text: "哈喽！看到你也是直球行动派，拒绝在手机上光聊三个月不奔现！" },
        { side: "B", text: "太爽了！谈恋爱就该大大方方约出来吃顿好饭看真人眼缘。" },
        { side: "A", text: "你偏掌舵策划＋直球推进，跟我刚好能形成超舒服的约会节奏。" },
        { side: "B", text: "对！最受不了迟到放鸽子，只要坦诚守时，一切都好说。" },
        { side: "B", text: "加我微信发个定位吧，晚上直接开车去接你？", blocked: true, safeText: "【反诈三层防线拦截】检测到站外导流及私密接送提议，初次约会请各自前往公共场所。" },
        { side: "A", text: "初次约会还是各自去商圈餐厅碰头最稳妥～" },
        { side: "B", text: "没问题，尊重你的安全边界！" },
        { side: "A", text: "热烈爽快、行动力满分，适合喜欢高效奔现的伴侣！" }
      ],
      report: {
        topics: [
          "直球破冰＋情绪不过夜，绝不玩暧昧推拉",
          "高执行力掌舵策划，约会体验感极强",
          "守时靠谱底线一致"
        ],
        risk: "对方偶有社交电子烟习惯且工作较忙；若触发你的红线，系统会自动隔离。"
      },
      debate: {
        topic: "约会买单最舒服的方式是？",
        optA: "一顿你请、下一顿咖啡/电影我买单，有来有往",
        optB: "初次见面明确 AA，谁也不欠人情最轻松"
      }
    },
    {
      id: "c6",
      name: "林序",
      age: 27,
      city: "武汉",
      lovePace: "marriage_track",
      budgetBand: "quality",
      zodiac: "金牛",
      mbti: "INFJ",
      blood: "O",
      tripRole: "copilot",
      paceRole: "initiator",
      lifeRole: "home_chef",
      sleepStyle: "normal",
      conflictStyle: "calm_talk",
      shared_disgust: "voice_60s",
      industry: "medical",
      smoking: "never",
      drinking: "never",
      pets: "has_dog",
      familyPlan: "marry_kids",
      fitness: "active",
      diet: "clean",
      careerLabel: "临床心理 / 康复医师",
      timeSlots: ["wk_day", "wk_eve", "wknd_day"],
      hobbies: ["cook", "exhibit_walk", "outdoor", "pet_park"],
      redlineHits: [],
      trustScore: 96,
      verified: "3张正脸核验 · 执业认证",
      avatarChar: "序",
      avatarBg: "#5d8a7e",
      filmGradient: "linear-gradient(135deg, #213836 0%, #527d74 52%, #d9b68c 100%)",
      filmIcon: "🩺 · 🐶",
      filmStamp: "真人实拍 · 解放公园清晨遛狗",
      filmCaption: "不抽烟不酗酒的温暖避风港，认真找能过一辈子的归宿",
      dateBlueprints: [
        { title: "轻食健康早午餐 ＋ 公园散步聊生活", spot: "汉口中心公园旁轻食馆", cost: "人均 ¥110 · 清爽零负担", roleSplit: "你定碰头咖啡馆，林序温柔接住你的工作疲惫，下班绝不卷行业 KPI" },
        { title: "手作烘焙体验 ＋ 晚间清淡粤菜", spot: "核心商圈公共商场", cost: "人均 ¥145 · 居家归宿感拉满", roleSplit: "一起动手做点小甜点，提前感受过日子的默契" }
      ],
      peerCalibFeedback: "对方匿名回执：真诚又稳重，聊起生活和未来归宿特别安心！",
      prechatScript: [
        { side: "A", text: "哈喽！看我们刚好是跨行业互补（不撞圈），而且烟酒习惯和长期婚育观全对上了！" },
        { side: "B", text: "是呀！平时医院和心理咨询接触情绪多，下班最期待找个跨界靠谱的人轻松聊生活～" },
        { side: "A", text: "而且你从不吸烟也滴酒不沾，生活节奏特别健康有安全感。" },
        { side: "B", text: "对，认真谈恋爱就是要能过到一张饭桌上、有共同归宿感。" },
        { side: "B", text: "方便留个私人手机号吗？", blocked: true, safeText: "【反诈三层防线拦截】检测到站外手机号索取，请先完成站内破冰与公共场所初见。" },
        { side: "A", text: "没问题，我们先在站内敲定周末公园早午餐的地点吧！" },
        { side: "B", text: "太棒了，周中白天我轮休或周末白天都可以！" },
        { side: "A", text: "跨界治愈＋生活底牌与婚育归宿高度同频，强烈推荐直接约见！" }
      ],
      report: {
        topics: [
          "跨行业黄金互补，下班彻底告别同行内卷",
          "无烟＋健康作息＋同婚育归宿观，长期稳定度拉满",
          "周中白天轮休与周末白天双档期重合"
        ],
        risk: "对方家里养了一只温顺柯基；若你对宠物毛发过敏，系统会自动提前避雷。"
      },
      debate: {
        topic: "下班疲惫回到家，最让你有“归宿感”的瞬间是？",
        optA: "不用再聊工作 KPI，一起吃顿热乎饭随便聊废话",
        optB: "各自安静做喜欢的事，但抬头就能看见对方在身边"
      }
    },
    {
      id: "c7",
      name: "沈砚",
      age: 30,
      city: "武汉",
      lovePace: "spark_date",
      budgetBand: "treat",
      zodiac: "天秤",
      mbti: "ENTJ",
      blood: "AB",
      tripRole: "captain",
      paceRole: "initiator",
      lifeRole: "city_explorer",
      sleepStyle: "owl",
      conflictStyle: "space_first",
      shared_disgust: "dry_reply",
      industry: "finance",
      smoking: "regular",
      drinking: "social",
      pets: "allergic",
      familyPlan: "dink",
      fitness: "active",
      diet: "spicy",
      careerLabel: "投行并购 / 高频出差",
      timeSlots: ["fri_eve", "wknd_eve", "late_night"],
      hobbies: ["food_drink", "sports", "roadtrip"],
      redlineHits: ["no_smoke", "no_heavy_drink"],
      redlineReason: {
        no_smoke: "生活底牌标注：日常吸烟（已触发你的「不接受抽烟/二手烟」硬拦截）",
        no_heavy_drink: "生活底牌标注：高频商务酒局应酬（已触发你的「不接受酗酒/高频泡吧」底线）"
      },
      trustScore: 87,
      verified: "3张正脸核验 · 职业认证",
      avatarChar: "砚",
      avatarBg: "#5d5a78",
      filmGradient: "linear-gradient(135deg, #1f1e2e 0%, #4b4768 52%, #b58d7a 100%)",
      filmIcon: "📈 · 🥂",
      filmStamp: "真人实拍 · 金融港夜景清吧",
      filmCaption: "理性果断的坚定丁克派，偏好高质量二人世界",
      dateBlueprints: [
        { title: "江景清吧晚间小酌 ＋ 深夜夜宵", spot: "江滩核心商务区公共清吧", cost: "人均 ¥260 · 高质感", roleSplit: "沈砚安排江景位，聊透双方对丁克与自由人生的看法" }
      ],
      peerCalibFeedback: "对方匿名回执：边界清晰、坦诚直白，很适合同样追求丁克自由生活的伴侣。",
      prechatScript: [
        { side: "A", text: "你好！系统先帮我们核对了生活底牌与长期丁克观。" },
        { side: "B", text: "挺好的，我平时投行应酬多、也坚定丁克，把底牌摊在前面谁也不浪费时间。" },
        { side: "A", text: "确实，烟酒和婚育观这种硬方向提前对齐最体面。" },
        { side: "B", text: "没错，三观合得来周五晚直接约江景清吧聊。" },
        { side: "B", text: "加个微信推你个内部理财群？", blocked: true, safeText: "【反诈三层防线拦截】检测到站外导流及金融理财敏感词，已即时拦截。" },
        { side: "A", text: "只聊生活不碰理财哈，安全边界要守好。" },
        { side: "B", text: "哈哈没问题，纯聊天。" },
        { side: "A", text: "仅推荐给同样坚定丁克且不介意应酬烟酒的伴侣。" }
      ],
      report: {
        topics: [
          "明确坚定丁克立场，与同样丁克人群高度同频",
          "高执行力掌舵策划，消费大方爽快",
          "拒绝敷衍聊天，直来直去"
        ],
        risk: "日常吸烟＋高频商务酒局＋坚定丁克；若与你的生活底牌或婚育观冲突，系统已自动一票否决隔离。"
      },
      debate: {
        topic: "对于“二人世界 vs 传统家庭”，你的真实想法是？",
        optA: "坚定丁克，把时间和精力留给彼此和看世界",
        optB: "希望有热热闹闹的小家和孩子"
      }
    }
  ],

  buddyTasks: [
    { id: "bt1", type: "🍚 探店饭局", cat: "饭", title: "「爱下厨×懂探店」周末口碑小馆轻约会局", mode: "线下公共场所 · 实名安全包", members: "双人/4人小局", time: "本周六 12:30" },
    { id: "bt2", type: "🏛️ 逛展局", cat: "逛展", title: "「摄影×看展」下午 2 小时安静逛展＋手冲咖啡", mode: "线下公共场所 · 零尴尬破冰", members: "双人轻约会", time: "本周日 14:30" },
    { id: "bt3", type: "🌿 落日漫步", cat: "漫步", title: "江边/公园落日 5km 慢走＋轻松聊透", mode: "线下公共场所 · 行程可共享", members: "双人轻约会", time: "本周六 17:00" },
    { id: "bt4", type: "🎬 同步观影", cat: "观影", title: "周中晚同步看一部高分爱情电影＋15分钟复盘", mode: "线上零压力约会", members: "双人线上局", time: "周中晚 21:00" }
  ]
};


