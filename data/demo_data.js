// 同频 v17 显性循证行为 × 隐性面容视觉与出生年月双阶段级联矩阵（所有隐性算法权重与专利模型仅在底层黑盒运行）

window.TONGPIN_MATRICES = {
  // ===== 隐性先验层 A：出生年月 -> 生肖 / 五行 / 季节底层自动推演（前端零暴露） =====
  birthYears: [1990, 1991, 1992, 1993, 1994, 1995, 1996, 1997, 1998, 1999, 2000, 2001, 2002, 2003, 2004],
  birthMonths: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12],
  animalsOrder: ["鼠", "牛", "虎", "兔", "龙", "蛇", "马", "羊", "猴", "鸡", "狗", "猪"],
  // 天干五行映射（以公历年份尾数近似对应甲乙木、丙丁火、戊己土、庚辛金、壬癸水）
  wuxingOrder: ["金", "金", "水", "水", "木", "木", "火", "火", "土", "土"],

  deriveBirthProfile(year, month) {
    const y = Number(year) || 1996;
    const m = Number(month) || 6;
    // 立春/春节月微调：1月出生按上一年农历生肖近似归属
    const lunarY = m === 1 ? y - 1 : y;
    const animalIdx = ((lunarY - 1900) % 12 + 12) % 12;
    const animal = this.animalsOrder[animalIdx];
    const wuxing = this.wuxingOrder[((lunarY % 10) + 10) % 10];
    const season = (m >= 3 && m <= 5) ? "spring" : (m >= 6 && m <= 8) ? "summer" : (m >= 9 && m <= 11) ? "autumn" : "winter";
    const age = Math.max(18, Math.min(45, 2026 - y));
    return { animal, wuxing, season, age };
  },

  // 12×12 生肖三合 / 六合 / 六冲犯冲 / 相害相刑底层矩阵（完全静默黑盒运行）
  shuxiangScore(a, b) {
    if (!a || !b) return { bonus: 0, tier: "neutral" };
    const pair = [a, b].sort().join("-");
    // 六合贵人局 (+11)
    const liuhe = ["牛-鼠", "猪-虎", "狗-兔", "鸡-龙", "猴-蛇", "羊-马"];
    if (liuhe.indexOf(pair) !== -1) return { bonus: 11, tier: "golden" };
    // 三合黄金局 (+10): 申子辰(猴鼠龙), 亥卯未(猪兔羊), 寅午戌(虎马狗), 巳酉丑(蛇鸡牛)
    const sanheGroups = [["猴", "鼠", "龙"], ["猪", "兔", "羊"], ["虎", "马", "狗"], ["蛇", "鸡", "牛"]];
    for (let i = 0; i < sanheGroups.length; i++) {
      if (a !== b && sanheGroups[i].indexOf(a) !== -1 && sanheGroups[i].indexOf(b) !== -1) {
        return { bonus: 10, tier: "golden" };
      }
    }
    // 六冲犯冲 (-9): 子午、丑未、寅申、卯酉、辰戌、巳亥
    const liuchong = ["马-鼠", "牛-羊", "猴-虎", "兔-鸡", "狗-龙", "猪-蛇"];
    if (liuchong.indexOf(pair) !== -1) return { bonus: -9, tier: "clash" };
    // 相害 / 相刑 (-5)
    const xinghai = ["羊-鼠", "牛-马", "蛇-虎", "兔-龙", "猪-猴", "狗-鸡", "兔-鼠", "狗-牛", "狗-羊", "牛-羊", "猴-蛇"];
    if (xinghai.indexOf(pair) !== -1) return { bonus: -5, tier: "friction" };
    if (a === b) return { bonus: 3, tier: "same" };
    return { bonus: 2, tier: "neutral" };
  },

  // 5×5 五行相生 / 同频 / 相克底层矩阵
  wuxingScore(a, b) {
    if (!a || !b) return { bonus: 0, tier: "neutral" };
    if (a === b) return { bonus: 4, tier: "same" };
    const sheng = { "木": "火", "火": "土", "土": "金", "金": "水", "水": "木" };
    const ke = { "木": "土", "土": "水", "水": "火", "火": "金", "金": "木" };
    if (sheng[a] === b || sheng[b] === a) return { bonus: 6, tier: "sheng" };
    if (ke[a] === b || ke[b] === a) return { bonus: -4, tier: "ke" };
    return { bonus: 1, tier: "neutral" };
  },

  // ===== 隐性先验层 B：人脸视觉气质原型 5×5 和谐与互补矩阵（夫妻相亲和 + 视觉张力互补） =====
  faceHarmonyScore(a, b, vecA, vecB) {
    const pair = [a || "calm_refined", b || "calm_refined"].sort().join("-");
    const table = {
      "sharp_cool-warm_soft":       { bonus: 11, tier: "visual_gold" }, // 清冷骨感 × 暖甜柔和
      "calm_refined-sunny_bright":  { bonus: 10, tier: "visual_gold" }, // 温润沉静 × 明朗阳光
      "warm_soft-warm_soft":        { bonus: 10, tier: "visual_gold" }, // 双暖甜柔和（高夫妻相）
      "calm_refined-calm_refined":  { bonus: 9,  tier: "visual_good" }, // 双书卷舒展（耐看夫妻相）
      "sunny_bright-warm_soft":     { bonus: 9,  tier: "visual_good" }, // 明朗 × 暖甜亲和
      "sharp_cool-vivid_charisma":  { bonus: 8,  tier: "visual_good" }, // 清冷 × 浓颜质感双强
      "calm_refined-sharp_cool":    { bonus: 7,  tier: "visual_ok" },
      "calm_refined-warm_soft":     { bonus: 8,  tier: "visual_good" },
      "sunny_bright-vivid_charisma":{ bonus: 8,  tier: "visual_good" },
      "vivid_charisma-warm_soft":   { bonus: 9,  tier: "visual_good" }, // 浓颜张力 × 暖甜柔和
      "sunny_bright-sunny_bright":  { bonus: 8,  tier: "visual_good" },
      "sharp_cool-sunny_bright":    { bonus: 8,  tier: "visual_good" },
      "calm_refined-vivid_charisma":{ bonus: 6,  tier: "visual_ok" },
      "vivid_charisma-vivid_charisma": { bonus: 4, tier: "visual_flat" },
      "sharp_cool-sharp_cool":      { bonus: 3,  tier: "visual_flat" }
    };
    const base = table[pair] || { bonus: 6, tier: "visual_ok" };
    // 连续 4 维人脸视觉几何向量余弦和谐度微调（-1.5 ~ +2.5）
    let vecAdj = 0;
    if (Array.isArray(vecA) && Array.isArray(vecB) && vecA.length === 4 && vecB.length === 4) {
      let dot = 0, na = 0, nb = 0;
      for (let i = 0; i < 4; i++) {
        dot += vecA[i] * vecB[i];
        na += vecA[i] * vecA[i];
        nb += vecB[i] * vecB[i];
      }
      const cos = dot / (Math.sqrt(na * nb) + 1e-6);
      vecAdj = (cos - 0.88) * 18;
    }
    return { bonus: base.bonus + Math.max(-2, Math.min(3, vecAdj)), tier: base.tier };
  },

  // 星座 -> 出生季节底层隐式映射（作为未填出生年月时的兜底）
  zodiacToSeason: {
    "白羊": "spring", "金牛": "spring", "双子": "spring",
    "巨蟹": "summer", "狮子": "summer", "处女": "summer",
    "天秤": "autumn", "天蝎": "autumn", "射手": "autumn",
    "摩羯": "winter", "水瓶": "winter", "双鱼": "winter"
  },
  seasonInfo: {
    spring: { label: "春生", best: ["autumn"], note: "一明一静，气场很合拍" },
    summer: { label: "夏生", best: ["winter"], note: "热烈遇上深情，自带反差吸引力" },
    autumn: { label: "秋生", best: ["spring"], note: "清醒通透遇上明朗温柔，相处不累" },
    winter: { label: "冬生", best: ["summer"], note: "沉稳专一遇上烟火气，越处越安心" }
  },

  // 1. 血型 4×4 性格节奏矩阵（全量启用，非摆设）
  bloodPairScore(a, b) {
    if (!a || !b || a === "unknown" || b === "unknown" || a === "skip" || b === "skip") {
      return { bonus: 0, tag: "", why: "" };
    }
    const pair = [a, b].sort().join("-");
    const table = {
      "A-O":  { bonus: 8, tag: "气场默契", why: "一个细腻周全、一个直爽包容，天然不内耗" },
      "AB-B": { bonus: 8, tag: "松弛同频", why: "都很懂分寸感，既聊得进脑洞又互不束缚" },
      "B-O":  { bonus: 7, tag: "热络好玩", why: "相处轻松直接，很少憋着不说的小情绪" },
      "AB-O": { bonus: 7, tag: "刚柔合拍", why: "务实担当撞上清冷细腻，彼此互补" },
      "A-A":  { bonus: 5, tag: "双倍靠谱", why: "都重承诺讲规矩，做事稳妥让人放心" },
      "AB-AB":{ bonus: 5, tag: "精神独立", why: "不粘腻不控制，各自精彩又能深度对话" },
      "A-AB": { bonus: 4, tag: "温和克制", why: "都偏理性体面，很少无理取闹" },
      "B-B":  { bonus: 4, tag: "自在随性", why: "都没那么多条条框框，在一起很放松" },
      "O-O":  { bonus: 5, tag: "直来直去", why: "有话直说不绕弯子，相处很爽快" },
      "A-B":  { bonus: -2, tag: "", why: "" }
    };
    return table[pair] || { bonus: 2, tag: "", why: "" };
  },

  // 2. 恋爱里的相处分工 4×4 黄金互补矩阵（纯恋爱过程：谁照顾安排、谁给情绪价值、怎么一起玩）
  datingRoleScore(a, b) {
    const pair = [a, b].sort().join("-");
    const table = {
      "lead_care-sweet_coop":       { bonus: 12, tag: "照顾×副驾绝配", why: "一个喜欢主动安排、把细节兜底让人省心，一个情绪价值拉满绝不扫兴，每次约会都超开心" },
      "equal_partner-equal_partner":{ bonus: 10, tag: "双强平权合拍",   why: "互相体谅、轮流策划、彼此托举，谈起恋爱平等又舒服" },
      "equal_partner-sweet_coop":   { bonus: 9,  tag: "轻松有回应",     why: "有来有往又懂给足情绪价值，相处零压力" },
      "lead_care-equal_partner":    { bonus: 8,  tag: "靠谱不内耗",     why: "一个主动兜底、一个懂体谅搭手，配合很默契" },
      "chill_companion-lead_care":  { bonus: 8,  tag: "松弛被照顾",     why: "一个把方向定好、一个松弛随性不挑刺，出门零摩擦" },
      "chill_companion-sweet_coop": { bonus: 7,  tag: "开心松弛搭子",   why: "都不爱赶行程，在一起压马路聊废话就很开心" },
      "chill_companion-equal_partner": { bonus: 7, tag: "自在合拍",    why: "既能认真安排约会，也能随时一起松弛放空" },
      "chill_companion-chill_companion": { bonus: 6, tag: "双随性漫游", why: "走到哪吃到哪，绝不为了行程表闹别扭" },
      "lead_care-lead_care":        { bonus: 2,  tag: "各有主见需轮班", why: "两人都很有想法爱操心，约定这周你定下周我安排会更舒服" },
      "sweet_coop-sweet_coop":      { bonus: 4,  tag: "双倍甜度搭子",   why: "都很会夸夸给情绪价值，点菜定地方记得猜拳决定" }
    };
    return table[pair] || { bonus: 5, tag: "相处舒服", why: "约会节奏比较合拍" };
  },

  // 3. 分享欲与吐槽回应本能 4×4 矩阵（源自 Gable 2004 Capitalization + 社媒「反扫兴/反爹味」痛点）
  shareRespScore(a, b) {
    const pair = [a, b].sort().join("-");
    const table = {
      "emote_first-emote_first":   { bonus: 11, tag: "双向情绪接满", why: "分享欲永远落地有声，互相夸夸站队绝不泼冷水" },
      "emote_first-tease_banter":  { bonus: 10, tag: "情绪×幽默绝配", why: "既能接住情绪又能逗你开心，相处气氛超松弛" },
      "calm_listen-emote_first":   { bonus: 9,  tag: "温暖倾听合拍", why: "一个热忱分享、一个温柔倾听不说教，很有被偏爱感" },
      "calm_listen-tease_banter":  { bonus: 8,  tag: "松弛有笑点",   why: "不爱说教也不沉闷，聊日常总是很舒服" },
      "solve_action-tease_banter": { bonus: 8,  tag: "扛事又有趣",   why: "既有务实解决方案，又懂用玩笑把压力化开" },
      "solve_action-solve_action": { bonus: 8,  tag: "双理性高效派", why: "说话直接重行动，遇事能迅速并肩解决问题" },
      "calm_listen-solve_action":  { bonus: 7,  tag: "稳重靠谱",     why: "一个静静倾听、一个踏实扛事，相处不浮躁" },
      "calm_listen-calm_listen":   { bonus: 7,  tag: "低耗温柔型",   why: "都不爱评判说教，给彼此很舒服的呼吸感" },
      "tease_banter-tease_banter": { bonus: 9,  tag: "双倍喜剧人",   why: "互相接梗停不下来，每天都能笑出声" },
      "emote_first-solve_action":  { bonus: -5, tag: "情绪vs方案差", why: "一个当下想先被抱抱站队、一个本能先帮分析方案，提前说清会少很多误会", isWarn: true }
    };
    return table[pair] || { bonus: 4, tag: "回应自然", why: "日常分享沟通比较顺畅" };
  },

  // 3b. 回消息节律与联系频率 4×4 矩阵（源自成人依恋理论 + X/小红书「失联焦虑 vs 查岗窒息」）
  replyRhythmScore(a, b) {
    const pair = [a, b].sort().join("-");
    const table = {
      "instant_ping-instant_ping": { bonus: 11, tag: "秒回有交代",   why: "都很看重消息回应与忙前报备，绝不让对方悬空干等" },
      "batch_deep-batch_deep":     { bonus: 10, tag: "晚间深聊同频", why: "白天各自专注做事，晚上专心长聊语音最舒服" },
      "voice_meet-voice_meet":     { bonus: 10, tag: "反手机内耗",   why: "都不爱在微信上干耗打字，直接电话或见面最真实" },
      "vibe_async-vibe_async":     { bonus: 9,  tag: "松弛异步同频", why: "都不绑架回消息速度，有兴致连聊、忙时各自静音不慌" },
      "batch_deep-instant_ping":   { bonus: 7,  tag: "稳健可预期",   why: "提前说好工作时段节奏，晚上都能稳稳接住彼此" },
      "batch_deep-voice_meet":     { bonus: 8,  tag: "高效低耗",     why: "不刷碎聊、下班直接语音或约见面，质感很高" },
      "batch_deep-vibe_async":     { bonus: 6,  tag: "互不打扰",     why: "白天都给足专注空间，晚上有空再自然聊" },
      "instant_ping-voice_meet":   { bonus: 6,  tag: "直接痛快",     why: "一个爱及时回应、一个爱直接电话见面，不会冷场失联" },
      "vibe_async-voice_meet":     { bonus: 7,  tag: "自由线下派",   why: "手机上零束缚，见了面聊得最尽兴" },
      "instant_ping-vibe_async":   { bonus: -9, tag: "失联焦虑风险", why: "一个看重及时报备秒回、一个习惯半天异步静音，容易陷入追逃内耗", isWarn: true }
    };
    return table[pair] || { bonus: 4, tag: "联系合拍", why: "日常消息节奏容易磨合" };
  },

  // 4. 恋爱消费与买单习惯 4×4 矩阵（纯恋爱相处体验）
  spendingStyleScore(a, b) {
    if (a === b) {
      const texts = {
        take_turns: "都喜欢有来有往自然互请，约会花销最舒服",
        pragmatic_save: "都看重性价比、把钱花在刀刃上，相处零虚荣压力",
        quality_treat: "都看重约会氛围与仪式感，舍得一起制造好回忆",
        clear_aa: "都偏爱清晰 AA、不欠人情，前期相处最轻松"
      };
      return { bonus: 9, tag: "消费习惯合拍", why: texts[a] || "约会消费节奏高度一致" };
    }
    const pair = [a, b].sort().join("-");
    const table = {
      "pragmatic_save-take_turns": { bonus: 8, tag: "务实互请合拍", why: "有来有往又不铺张浪费，约会轻松没负担" },
      "quality_treat-take_turns":  { bonus: 8, tag: "质感互请搭子", why: "你请一顿好餐厅我回请电影甜品，氛围感拉满" },
      "clear_aa-take_turns":       { bonus: 7, tag: "体面不计较",   why: "都不占便宜、不让对方吃亏，相处极度体面" },
      "clear_aa-pragmatic_save":   { bonus: 7, tag: "清爽无负担",   why: "清晰务实，谁也不给对方制造消费焦虑" },
      "clear_aa-quality_treat":    { bonus: 5, tag: "质感 AA 轻松", why: "一起打卡好餐厅各自买单，享受品质又没压力" },
      "pragmatic_save-quality_treat": { bonus: -6, tag: "消费节奏差异", why: "一个重性价比精打细算、一个重约会仪式感，选餐厅前记得提前对齐", isWarn: true }
    };
    return table[pair] || { bonus: 3, tag: "消费可磨合", why: "约会前沟通好预算就很顺畅" };
  },

  // 4b. 恋爱边界感与异性社交分寸 3×3 矩阵（高边界感 vs 自由不报备在 veto 直接硬隔离！）
  datingBoundaryScore(a, b) {
    if (a === b) {
      return {
        bonus: 9,
        tag: "恋爱边界一致",
        why: a === "strict_exclusive" ? "都很看重恋爱专一与异性分寸感，透明报备给足安全感" : a === "balanced_trust" ? "彼此信任又不藏着掖着，分寸拿捏得刚刚好" : "都不爱互相查岗束缚，各自保留舒服的社交自由"
      };
    }
    const pair = [a, b].sort().join("-");
    if (pair === "balanced_trust-strict_exclusive") return { bonus: 6, tag: "有分寸懂报备", why: "既尊重正常社交，又愿意主动给对方安全感" };
    if (pair === "balanced_trust-free_social") return { bonus: 5, tag: "松弛互信", why: "以信任打底，不会为无谓的小事频繁猜忌" };
    return { bonus: -8, tag: "社交边界冲突", why: "对恋爱后的异性社交与报备方式想法差异较大", isWarn: true };
  },

  // 4c. 线上聊多久约第一次见面 3×3 矩阵（直击 X/Threads「无限网聊 Soft Orbiting」痛点）
  meetPaceScore(a, b) {
    if (a === b) {
      const map = {
        fast_coffee: "都不爱手机干聊，聊顺了 1–3 天直接约杯短咖啡看真人眼缘",
        week_steady: "都习惯先聊 1 周摸清习惯，再体面约顿饭或逛展",
        slow_trust: "都偏慢热慎重，先多聊两周语音熟悉再见面最有安全感"
      };
      return { bonus: 9, tag: "奔现节奏同频", text: map[a] || "约见推进节奏一致" };
    }
    const pair = [a, b].sort().join("-");
    if (pair === "fast_coffee-week_steady") return { bonus: 6, tag: "自然落地约见", text: "线上不拖泥带水，聊得来很快就能约到线下" };
    if (pair === "slow_trust-week_steady") return { bonus: 6, tag: "稳妥升温", text: "不催促也不无限拖延，彼此都舒服" };
    return { bonus: -7, tag: "见面快慢差", text: "一个想 3 天内直接见咖啡、一个想先聊两周熟悉，提前说好节奏更安心", isWarn: true };
  },

  // 4d. 认知与聊天频道 4×4 多选集合矩阵（源自 Horwitz 2023 Nature Human Behaviour 强同质因子）
  chatDepthSetScore(listA, listB) {
    const a = Array.isArray(listA) ? listA : (listA ? [listA] : []);
    const b = Array.isArray(listB) ? listB : (listB ? [listB] : []);
    if (!a.length || !b.length) return { bonus: 0, tag: "", why: "" };
    const overlap = a.filter((x) => b.indexOf(x) !== -1);
    if (overlap.length > 0) {
      const key = overlap[0];
      const map = {
        deep_ideas: "精神频道高度同频，能聊进书影内核与人生思考",
        daily_banter: "接梗和分享日常超合拍，每天发废话都能笑出声",
        growth_career: "视野与上进心同频，能互相托举一起变好",
        aesthetic_life: "生活审美与探店品味在线，看展旅行永远聊不完"
      };
      return { bonus: Math.min(11, 7 + overlap.length * 2), tag: "聊得进同频道", why: map[key] || "平时最爱聊的话题高度一致" };
    }
    const bridge = (a.indexOf("aesthetic_life") !== -1 && b.indexOf("daily_banter") !== -1) ||
                   (b.indexOf("aesthetic_life") !== -1 && a.indexOf("daily_banter") !== -1) ||
                   (a.indexOf("deep_ideas") !== -1 && b.indexOf("aesthetic_life") !== -1) ||
                   (b.indexOf("deep_ideas") !== -1 && a.indexOf("aesthetic_life") !== -1);
    if (bridge) return { bonus: 6, tag: "视野互补有趣", why: "既有生活烟火气又有品味厚度，聊天很有新鲜感" };
    return { bonus: -3, tag: "聊天频道差异", why: "一个偏爱深度思辨/成长、一个偏爱轻松玩梗，聊天记得照顾彼此兴趣", isWarn: true };
  },

  // 4e. 周末充电方式 4×4 矩阵（源自 Horwitz 2023 行为节律 + 社媒「宅家回血 vs 户外放电」）
  weekendEnergyScore(a, b) {
    if (a === b) {
      const map = {
        cozy_home: "周末都爱宅家安静充电追剧做饭，互不折腾最舒服",
        city_chill: "都爱周末松弛逛展喝咖啡压马路，节奏刚刚好",
        outdoor_active: "都是户外运动派，周末一起徒步露营自驾超带劲",
        night_vibe: "都是夜猫氛围派，爱睡懒觉＋傍晚小酌看演出"
      };
      return { bonus: 9, tag: "周末节奏同频", text: map[a] || "周末放松方式高度一致" };
    }
    const pair = [a, b].sort().join("-");
    const map = {
      "city_chill-cozy_home":      { bonus: 7, tag: "动静刚刚好", text: "一半时间在家放松、一半时间出门喝杯咖啡逛小店" },
      "city_chill-outdoor_active": { bonus: 7, tag: "城郊皆可玩", text: "城里看展、周边徒步都能玩到一块" },
      "city_chill-night_vibe":     { bonus: 7, tag: "松弛夜色派", text: "午后咖啡接傍晚小酌，周末氛围感拉满" },
      "night_vibe-outdoor_active": { bonus: 5, tag: "活力玩乐派", text: "都很爱体验新鲜生活，周末绝不无聊" },
      "cozy_home-night_vibe":      { bonus: 4, tag: "松弛不早起", text: "都不爱大清早赶行程，相处节奏轻松" },
      "cozy_home-outdoor_active":  { bonus: -6, tag: "宅野周末差", text: "一个周末只想窝家回血、一个待不住想户外放电，提前约定各自安排会更舒服", isWarn: true }
    };
    return map[pair] || { bonus: 3, tag: "", text: "" };
  },

  // 4f. 恋爱升温与亲密节奏 4×4 矩阵（源自 Joel 2020 PNAS 亲密满意核心预测因子）
  intimacyPaceScore(a, b) {
    if (a === b) {
      const map = {
        slow_warm: "都偏慢热细水长流，在舒服的熟悉感里自然升温",
        natural_flow: "都喜欢顺其自然、双向心动就水到渠成",
        passionate_close: "都很爱直球表达偏爱与牵手贴贴，甜度拉满",
        clear_confirm: "都看重先明确专属关系再推进亲密，极有分寸安全感"
      };
      return { bonus: 9, tag: "升温步调一致", why: map[a] || "亲密升温节奏高度契合" };
    }
    const pair = [a, b].sort().join("-");
    const map = {
      "clear_confirm-slow_warm":        { bonus: 8, tag: "极有分寸感",   why: "彼此都尊重边界、不急于越界，安全感拉满" },
      "natural_flow-passionate_close":  { bonus: 8, tag: "自然高甜升温", why: "只要线下心动就毫不吝啬表达喜欢，氛围超甜" },
      "clear_confirm-natural_flow":     { bonus: 7, tag: "踏实有回应",   why: "既有心跳感，又把关系定位说得清清楚楚" },
      "natural_flow-slow_warm":         { bonus: 6, tag: "温和递进",     why: "顺着感觉慢慢靠近，不给彼此压迫感" },
      "clear_confirm-passionate_close": { bonus: 5, tag: "定名后超甜",   why: "明确专属恋爱关系后立刻开启高甜互动" },
      "passionate_close-slow_warm":     { bonus: -6, tag: "亲密快慢差",  why: "一个喜欢直球热情贴贴、一个需要慢热建立信任，前期记得尊重彼此节奏", isWarn: true }
    };
    return map[pair] || { bonus: 4, tag: "节奏可磨合", why: "相处中多沟通彼此舒适区就很顺畅" };
  },

  // 5. 委屈/不开心沟通信号 4×4 矩阵（源自 Gottman Repair + 社媒「反猜心思/反冷暴力」）
  upsetSignalScore(a, b) {
    const pair = [a, b].sort().join("-");
    const table = {
      "direct_say-direct_say":   { bonus: 12, tag: "零猜心思绝配", why: "两人都有话直说不憋着、绝不让对方猜，谈恋爱最省心" },
      "direct_say-sleep_over":   { bonus: 10, tag: "坦荡不翻旧账", why: "一个直球说清、一个大方翻篇，小别扭绝不过夜" },
      "cool_return-direct_say":  { bonus: 9,  tag: "有交代低内耗", why: "坦诚表达＋带报备的短暂冷静，既不失联也不说狠话" },
      "sleep_over-sleep_over":   { bonus: 9,  tag: "大心脏松弛派", why: "都不爱抓着鸡毛蒜皮内耗，吃顿好的就和好" },
      "cool_return-cool_return": { bonus: 8,  tag: "理性体面修复", why: "都习惯先冷静半小时再心平气和复盘，绝不情绪失控" },
      "cool_return-sleep_over":  { bonus: 8,  tag: "温和翻篇",     why: "给彼此一点缓冲空间，很快就能笑嘻嘻翻篇" },
      "soft_hint-soft_hint":     { bonus: 7,  tag: "细腻懂彼此",   why: "都很敏锐细腻，容易读懂对方语气里的小委屈" },
      "sleep_over-soft_hint":    { bonus: 6,  tag: "温和包容",     why: "一方给点小信号、一方大度哄一下就能顺势和好" },
      "direct_say-soft_hint":    { bonus: 4,  tag: "直球需懂暗示", why: "一个习惯直接说、一个习惯发撒娇信号等察觉，多问一句就很甜" },
      "cool_return-soft_hint":   { bonus: -8, tag: "猜心×冷静冲突", why: "一个委屈时等对方主动察觉来哄、一个本能先安静消化，极易互相误解", isWarn: true }
    };
    return table[pair] || { bonus: 4, tag: "沟通可磨合", why: "闹别扭时愿意互相沟通" };
  },

  // 6. 饮食口味 5×5 多选集合双向矩阵（支持多选交集 + 冲突检测）
  dietSetScore(listA, listB) {
    const a = Array.isArray(listA) ? listA : (listA ? [listA] : []);
    const b = Array.isArray(listB) ? listB : (listB ? [listB] : []);
    if (!a.length || !b.length) return { bonus: 0, tag: "", text: "" };
    const overlap = a.filter((x) => b.indexOf(x) !== -1);
    if (overlap.length > 0) {
      return { bonus: Math.min(7, 4 + overlap.length * 1.5), tag: "吃得到一块", text: overlap.length >= 2 ? "多种口味都对胃口，点菜零分歧" : "口味合拍，很容易约到同一张饭桌" };
    }
    if (a.indexOf("foodie") !== -1 || b.indexOf("foodie") !== -1) {
      return { bonus: 4, tag: "饭桌好搭子", text: "不挑食，川菜粤菜轻食都能一块吃" };
    }
    const hasCleanPair = (a.indexOf("clean") !== -1 && b.indexOf("fit_low_carb") !== -1) || (b.indexOf("clean") !== -1 && a.indexOf("fit_low_carb") !== -1);
    if (hasCleanPair) return { bonus: 4, tag: "清淡同频", text: "都偏爱清爽少油，吃得很舒服" };
    const pureConflict = (a.length === 1 && b.length === 1) && ((a[0] === "spicy" && b[0] === "fit_low_carb") || (b[0] === "spicy" && a[0] === "fit_low_carb"));
    if (pureConflict) return { bonus: -3, tag: "", text: "" };
    return { bonus: 1, tag: "", text: "" };
  },

  // 7. 恋爱期待 4×4 双向矩阵（纯恋爱过程，轻松自然）
  datingGoalScore(a, b) {
    if (a === b) return { bonus: 8, tag: "恋爱步调一致", text: "对这段感情的期待高度一致" };
    const pair = [a, b].sort().join("-");
    const map = {
      "serious_long-slow_know":      { bonus: 7, tag: "认真慢热合拍", text: "都奔着长久稳定走，愿意认真了解彼此" },
      "serious_long-spark_first":    { bonus: 5, tag: "真诚看眼缘",   text: "只要线下合拍就愿意认真谈下去" },
      "slow_know-spark_first":       { bonus: 5, tag: "自然升温",     text: "既重初见眼缘，也不急着仓促定性" },
      "light_companion-spark_first": { bonus: 5, tag: "轻松心动派",   text: "先开心约会看感觉，不给彼此太大压力" },
      "light_companion-slow_know":   { bonus: 3, tag: "慢热轻松聊",   text: "先从轻松见面开始慢慢处" },
      "light_companion-serious_long":{ bonus: -8, tag: "", text: "" }
    };
    return map[pair] || { bonus: 2, tag: "", text: "" };
  },

  // 7e. 吸烟/饮酒/宠物双向生活矩阵
  smokingPairScore(a, b) {
    if (a === "never" && b === "never") return { bonus: 5, tag: "清爽无烟", text: "双方均从不吸烟" };
    if (a === b) return { bonus: 3, tag: "习惯一致", text: "吸烟习惯一致，彼此不介意" };
    if (a === "never" || b === "never") return { bonus: -3, tag: "", text: "" };
    return { bonus: 1, tag: "", text: "" };
  },
  drinkingPairScore(a, b) {
    if (a === b) return { bonus: 5, tag: "饮酒合拍", text: a === "never" ? "都偏爱清醒茶咖局" : a === "micro" ? "都爱偶尔微醺小酌" : "酒局节奏很合拍" };
    const pair = [a, b].sort().join("-");
    if (pair === "bar_lover-micro" || pair === "micro-social" || pair === "bar_lover-social") {
      return { bonus: 3, tag: "偶尔小酌搭子", text: "下班或周末能一块轻松喝一杯" };
    }
    if (pair === "bar_lover-never") return { bonus: -3, tag: "", text: "" };
    return { bonus: 1, tag: "", text: "" };
  },
  petPairScore(a, b) {
    const hasA = a === "has_cat" || a === "has_dog" || a === "has_both";
    const hasB = b === "has_cat" || b === "has_dog" || b === "has_both";
    if (hasA && hasB) return { bonus: 5, tag: "毛孩子家庭", text: "家里都有毛孩子，超有共同话题" };
    if ((hasA && b === "love_none") || (hasB && a === "love_none")) return { bonus: 4, tag: "都喜欢萌宠", text: "一人养宠一人爱撸，天然合拍" };
    if (a === "allergic" && b === "allergic") return { bonus: 4, tag: "无宠清爽家", text: "都不养宠，居家干净省心" };
    return { bonus: 1, tag: "", text: "" };
  },

  // 8. 星座底层配对表
  zodiacTop3: {
    "白羊": { top: ["狮子", "射手", "水瓶"], why: "直爽热络不内耗，相处很有能量感" },
    "金牛": { top: ["处女", "摩羯", "巨蟹"], why: "长情踏实重细节，越处越觉得安心" },
    "双子": { top: ["天秤", "水瓶", "白羊"], why: "话题永远接得住，聊一整晚也不冷场" },
    "巨蟹": { top: ["天蝎", "双鱼", "金牛"], why: "细腻共情，给足被稳稳放在心上的踏实感" },
    "狮子": { top: ["射手", "白羊", "天秤"], why: "坦荡偏爱与审美双在线，相处大方体面" },
    "处女": { top: ["摩羯", "金牛", "天蝎"], why: "认真靠谱、把承诺落到实处" },
    "天秤": { top: ["水瓶", "双子", "狮子"], why: "松弛感与分寸感都在线，在一起不累" },
    "天蝎": { top: ["巨蟹", "双鱼", "摩羯"], why: "深情专一，讨厌敷衍浅尝辄止" },
    "射手": { top: ["白羊", "狮子", "水瓶"], why: "彼此自由又互相吸引，越玩越上头" },
    "摩羯": { top: ["金牛", "处女", "天蝎"], why: "长期主义底盘稳，偏爱落地行动" },
    "水瓶": { top: ["双子", "天秤", "射手"], why: "精神世界同频，既有脑洞又懂边界" },
    "双鱼": { top: ["天蝎", "巨蟹", "金牛"], why: "温柔细腻被稳稳接住，浪漫又不悬浮" }
  },

  // 9. MBTI 底层认知互补表
  mbtiGolden: {
    "INTJ": { top: ["ENFP", "ENTP", "INFJ"], why: "沉稳深情遇见鲜活有趣，一静一动很上头" },
    "INTP": { top: ["ENTJ", "ENFJ", "INFJ"], why: "奇思妙想遇见笃定偏爱，精神世界很合拍" },
    "ENTJ": { top: ["INFP", "INTP", "ENFP"], why: "果断担当遇上细腻温柔，刚柔并济" },
    "ENTP": { top: ["INFJ", "INTJ", "ISFJ"], why: "天马行空被深邃温柔稳稳接住" },
    "INFJ": { top: ["ENFP", "ENTP", "INTJ"], why: "不用说太满也能懂彼此的潜台词" },
    "INFP": { top: ["ENFJ", "ENTJ", "INFJ"], why: "敏感内心被温暖看见与坚定偏爱" },
    "ENFJ": { top: ["INFP", "ISFP", "INTP"], why: "外向温度遇上内在真诚，天然双向奔赴" },
    "ENFP": { top: ["INFJ", "INTJ", "ISTJ"], why: "鲜活热忱遇上沉稳底盘，相处很互补" },
    "ISTJ": { top: ["ESFP", "ESTP", "ENFP"], why: "靠谱承诺遇上鲜活松弛，过日子很稳" },
    "ISFJ": { top: ["ESFP", "ESTP", "ENTP"], why: "细心照顾遇上乐观行动，极有生活烟火气" },
    "ESTJ": { top: ["ISFP", "ISTP", "INFP"], why: "清晰担当遇上温柔随性，相处不累" },
    "ESFJ": { top: ["ISFP", "ISTP", "INFP"], why: "热烈表达遇上安静长情，节奏刚刚好" },
    "ISTP": { top: ["ESFJ", "ESTJ", "ENFJ"], why: "酷感行动派遇上温暖陪伴，不作不内耗" },
    "ISFP": { top: ["ENFJ", "ESFJ", "ESTJ"], why: "审美治愈力遇上坚定引导感，温柔契合" },
    "ESTP": { top: ["ISFJ", "ISTJ", "INFJ"], why: "当下热烈派遇上稳健守望者，一动一静" },
    "ESFP": { top: ["ISFJ", "ISTJ", "INTJ"], why: "把日子过热乎，又给足专一安全感" }
  },

  // 10. 爱好场景咬合表
  hobbySynergies: [
    { a: "photo", b: "exhibit_walk", label: "摄影 × 逛展", why: "一个爱逛展压马路，一个随手就能把对方拍得很好看" },
    { a: "cook", b: "food_drink", label: "下厨 × 探店", why: "在家能一起折腾拿手菜，周末又能满城找口碑小馆" },
    { a: "sports", b: "food_drink", label: "运动 × 宵夜", why: "打完球散完步去吃顿宵夜喝一杯，解压又开心" },
    { a: "music_pod", b: "exhibit_walk", label: "歌单 × 老街", why: "分一只耳机走完一条老街，气氛自然又放松" },
    { a: "outdoor", b: "photo", label: "户外 × 胶片", why: "周末逃离城市看日落，顺手把最松弛的样子拍下来" },
    { a: "film_show", b: "food_drink", label: "演出 × 小酌", why: "看完电影或脱口秀顺路喝一杯复盘，聊到停不下来" },
    { a: "roadtrip", b: "photo", label: "自驾 × 旅拍", why: "一个开车看路，一个管歌单和拍照，说走就走" },
    { a: "livehouse", b: "music_pod", label: "现场 × 歌单", why: "平时互相推冷门好歌，周末直接一起去现场听" }
  ],

  // 11. 跨行业生活磁场
  industrySynergies: [
    { a: "tech", b: "design", label: "跨界视野互补", why: "工作圈不重叠，下班彻底远离同行话题，一个务实一个有审美" },
    { a: "tech", b: "medical", label: "跨界温暖互补", why: "高强度工作之外，能聊进生活和情绪本身，彼此很有归宿感" },
    { a: "tech", b: "edu", label: "跨界沉静互补", why: "圈子干净不内卷，实战视角遇上书卷气，聊天很有新鲜感" },
    { a: "finance", b: "design", label: "理性×美学跨界", why: "一个懂现实规划，一个懂生活松弛感，刚好把日子过平衡" },
    { a: "gov", b: "free", label: "稳重×松弛跨界", why: "稳稳的安全感托底，配上自由鲜活的生活体验" },
    { a: "biz", b: "medical", label: "闯劲×治愈跨界", why: "外面冲锋陷阵，回到对方身边能彻底卸下防备" },
    { a: "edu", b: "biz", label: "深度×行动跨界", why: "沉静思考与果断执行互相滋养，既能深聊又能落地" }
  ]
};

window.TONGPIN_DEMO = {
  // 纯恋爱过程期待（轻松自然）
  datingGoals: [
    { id: "serious_long", label: "💗 认真奔着长久稳定恋爱走", short: "认真长久恋爱" },
    { id: "slow_know", label: "🌱 慢热培养感情，从自然约会开始", short: "慢热自然培养" },
    { id: "spark_first", label: "✨ 重眼缘与心动，合拍就双向奔赴", short: "重眼缘双向奔赴" },
    { id: "light_companion", label: "☕ 先轻松约会相处，不给彼此太大压力", short: "轻松约会相处" }
  ],

  cities: ["武汉", "北京", "上海", "成都", "杭州", "深圳"],

  timeSlots: [
    { id: "wk_day", label: "周中白天 (轮休/自由)" },
    { id: "wk_eve", label: "周中晚 19-23点" },
    { id: "fri_eve", label: "周五晚 (下班小聚)" },
    { id: "wknd_day", label: "周末白天" },
    { id: "wknd_eve", label: "周末晚间" },
    { id: "late_night", label: "深夜 23-02点" },
    { id: "flex", label: "弹性随时可约" }
  ],

  // 线上聊多久约第一次见面（直击「无限网聊 Soft Orbiting」痛点）
  meetPaces: [
    { id: "fast_coffee", label: "⚡ 聊顺了 1–3 天直接约杯短咖啡，见面看真人眼缘最省时间", short: "1-3天约咖啡" },
    { id: "week_steady", label: "🗓️ 先认真聊 1 周摸清习惯，周末体面约顿饭或逛展", short: "聊1周稳约" },
    { id: "slow_trust", label: "🌱 偏慢热慎重，先多聊两周＋语音熟悉后再约线下见面", short: "慢热两周再见" }
  ],

  // 恋爱消费与买单习惯
  spendingStyles: [
    { id: "take_turns", label: "🤝 有来有往（你请吃饭我请咖啡/电影，自然互请最舒服）", short: "有来有往互请" },
    { id: "pragmatic_save", label: "🌿 务实重性价比（喜欢把钱花在刀刃上，不搞虚荣消费）", short: "务实重性价比" },
    { id: "quality_treat", label: "✨ 重约会仪式感（好餐厅和特别的日子舍得花钱买开心）", short: "重约会仪式感" },
    { id: "clear_aa", label: "⚖️ 清晰 AA 制（前期各自买单，谁也不欠人情最轻松）", short: "清晰AA零负担" }
  ],

  // 恋爱里的边界感与异性社交分寸
  datingBoundaries: [
    { id: "strict_exclusive", label: "🛡️ 高边界感（恋爱后与异性保持清晰距离，主动报备透明）", short: "高边界感透明" },
    { id: "balanced_trust", label: "🌿 信任为主（各自有正常社交，但重要场合不藏着掖着）", short: "信任有分寸" },
    { id: "free_social", label: "🕊️ 松弛自由派（不查岗不报备，允许保留完整异性朋友圈）", short: "自由不报备" }
  ],

  // 恋爱里的相处分工与约会角色
  datingRoles: [
    { id: "lead_care", label: "🧭 主动照顾派（爱提前挑店安排约会，把细节兜底让人省心）", short: "主动安排照顾" },
    { id: "sweet_coop", label: "✨ 情绪价值副驾（配合度高、爱夸夸分享，让约会超有气氛）", short: "情绪价值副驾" },
    { id: "equal_partner", label: "⚖️ 双强平权派（互相体谅、轮流策划、彼此平等托举）", short: "平权轮流策划" },
    { id: "chill_companion", label: "🚶 松弛随性派（不爱赶行程，在一起压马路聊废话就很开心）", short: "松弛随性漫游" }
  ],

  // 认知与聊天频道（多选 1–2 项，源自 Horwitz 2023 强同质因子）
  chatDepths: [
    { id: "deep_ideas", label: "🧠 深度思辨（聊人生感悟、书影内核、社会观察）", short: "深度思辨" },
    { id: "daily_banter", label: "😆 梗图烟火（分享沙雕日常、吐槽八卦、接梗互怼）", short: "日常接梗" },
    { id: "growth_career", label: "🚀 成长搞钱（聊职业视野、搞钱干货、互相托举进步）", short: "成长视野" },
    { id: "aesthetic_life", label: "🎨 审美体验（聊美食探店、看展摄影、旅行音乐品味）", short: "审美生活" }
  ],

  // 周末充电方式（源自 Horwitz 2023 行为节律 + 社媒「宅野矛盾」）
  weekendEnergies: [
    { id: "cozy_home", label: "🛋️ 宅家充电（追剧/做饭/撸猫，周末只想安静回血）", short: "宅家充电" },
    { id: "city_chill", label: "☕ 城市漫游（逛小展/喝咖啡/老街探店，松弛不赶场）", short: "城市漫游" },
    { id: "outdoor_active", label: "⛰️ 户外放电（徒步/打球/周边自驾/露营，待不住家）", short: "户外放电" },
    { id: "night_vibe", label: "🌃 夜猫氛围（睡到自然醒，傍晚小酌/Live/深夜宵夜）", short: "夜猫氛围" }
  ],

  // 恋爱升温与亲密节奏（源自 Joel 2020 PNAS 核心预测因子）
  intimacyPaces: [
    { id: "slow_warm", label: "🌱 慢热细水（先从朋友感自然熟悉，不急着亲密接触）", short: "慢热细水" },
    { id: "natural_flow", label: "💫 顺其自然（线下心动聊投机，牵手拥抱水到渠成）", short: "顺其自然" },
    { id: "passionate_close", label: "🔥 热烈贴贴（确认双向喜欢就直球爱意、爱牵手拥抱）", short: "热烈贴贴" },
    { id: "clear_confirm", label: "🛡️ 先定关系（明确专属恋爱关系前保持清晰分寸感）", short: "先定关系" }
  ],

  // 7 条循证社媒高频硬底线（全部绑定底层位掩码硬隔离）
  redlines: [
    { id: "no_smoke", label: "🚬 不接受抽烟/二手烟" },
    { id: "no_cold_war", label: "👻 零容忍断崖式冷暴力/失联" },
    { id: "no_lecturing", label: "🗣️ 零容忍扫兴泼冷水/爹味说教" },
    { id: "no_mind_game", label: "🧩 零容忍猜心思/阴阳怪气" },
    { id: "no_hot_cold", label: "🧊 零容忍敷衍单字回复/忽冷忽热" },
    { id: "no_ldr", label: "📍 不接受异地恋" },
    { id: "no_heavy_drink", label: "🍺 不接受酗酒/高频酒局" }
  ],

  bloodOptions: [
    { id: "A", label: "A 型" },
    { id: "B", label: "B 型" },
    { id: "O", label: "O 型" },
    { id: "AB", label: "AB 型" },
    { id: "unknown", label: "暂不清楚" }
  ],

  // 高区分度行为情境题 1：分享欲与吐槽回应本能
  shareResps: [
    { id: "emote_first", label: "💗 先站队夸夸/一起吐槽（先接住情绪，绝不泼冷水）", short: "共情接住派" },
    { id: "solve_action", label: "🧭 边安抚边直接给方案帮解决（务实扛事，快速落地）", short: "务实方案派" },
    { id: "tease_banter", label: "😄 幽默接梗/轻松逗笑把焦虑冲淡（松弛喜剧感）", short: "幽默接梗派" },
    { id: "calm_listen", label: "🌿 安静听完陪伴不乱评判（温和倾听不说教）", short: "温和倾听派" }
  ],

  // 高区分度行为情境题 2：日常回消息与联系节律
  replyRhythms: [
    { id: "instant_ping", label: "⚡ 看到必回，忙之前会提前报备一句（事事有回应）", short: "秒回报备派" },
    { id: "batch_deep", label: "🌙 白天专注做事少看手机，晚上集中长聊或语音", short: "晚间深聊派" },
    { id: "vibe_async", label: "🕊️ 有兴致高频连发，没话题各自静音半天不慌", short: "异步松弛派" },
    { id: "voice_meet", label: "☕ 懒得打字耗时间，更习惯直接打电话或约线下见", short: "电话线下派" }
  ],

  // 高区分度行为情境题 3：委屈/不开心时的沟通信号
  upsetSignals: [
    { id: "direct_say", label: "🎯 当场直球摊开说哪里不舒服，绝不让对方猜", short: "直球摊开说" },
    { id: "soft_hint", label: "🧸 语气变软或发个小信号，希望对方主动察觉哄一下", short: "发信号盼察觉" },
    { id: "cool_return", label: "⏳ 先明确说「静半小时」，消化完自己回来好好聊", short: "报备冷静回聊" },
    { id: "sleep_over", label: "🌤️ 吃顿好的睡一觉翻篇，不踩原则懒得翻旧账", short: "大度快速翻篇" }
  ],

  hobbies: [
    { id: "food_drink", label: "🥃 探店/小酌", short: "探店/小酌" },
    { id: "exhibit_walk", label: "🏛️ 看展/压马路", short: "看展/散步" },
    { id: "photo", label: "📸 摄影/胶片", short: "摄影/胶片" },
    { id: "film_show", label: "🎬 电影/话剧/脱口秀", short: "电影/演出" },
    { id: "cook", label: "🍳 下厨/手冲咖啡", short: "下厨/咖啡" },
    { id: "music_pod", label: "🎧 歌单/播客", short: "歌单/播客" },
    { id: "livehouse", label: "🎸 Livehouse/音乐节", short: "音乐现场" },
    { id: "outdoor", label: "🌿 徒步/骑行/露营", short: "徒步/露营" },
    { id: "roadtrip", label: "🚗 周边自驾", short: "周边自驾" },
    { id: "sports", label: "⚽ 球类/健身/看球", short: "运动/看球" },
    { id: "boardgame", label: "🎮 桌游/主机游戏", short: "桌游/游戏" },
    { id: "pet_park", label: "🐾 撸猫撸狗/逛公园", short: "萌宠/公园" }
  ],

  // 高区分度行业 + 避雷策略 + 生活底牌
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
    { id: "avoid_same", label: "🚫 尽量避开同行业（下班不想再聊工作）", short: "避开同行业" },
    { id: "cross_bonus", label: "🌐 偏爱不同行业的新鲜感", short: "偏爱跨行业" },
    { id: "same_ok", label: "🤝 同行也可以，不设行业限制", short: "行业不限" }
  ],
  smokingOpts: [
    { id: "never", label: "🚭 从不吸烟", short: "从不吸烟" },
    { id: "vape", label: "🌫️ 偶尔电子烟", short: "偶尔电子烟" },
    { id: "social", label: "💨 仅聚会应酬抽", short: "聚会偶抽" },
    { id: "regular", label: "🚬 日常吸烟", short: "日常吸烟" }
  ],
  drinkingOpts: [
    { id: "never", label: "🍵 滴酒不沾", short: "滴酒不沾" },
    { id: "micro", label: "🍷 偶尔微醺小酌", short: "微醺小酌" },
    { id: "social", label: "🍻 朋友聚会才喝", short: "聚会小喝" },
    { id: "bar_lover", label: "🥃 酒量好爱逛酒馆", short: "爱逛小酒馆" }
  ],
  petOpts: [
    { id: "has_cat", label: "🐱 家里有猫", short: "家里有猫" },
    { id: "has_dog", label: "🐶 家里有狗", short: "家里有狗" },
    { id: "has_both", label: "🐾 猫狗双全", short: "猫狗双全" },
    { id: "love_none", label: "💛 喜欢但暂未养", short: "喜欢萌宠" },
    { id: "allergic", label: "🚫 过敏/不养宠", short: "不养宠/过敏" }
  ],
  dietOpts: [
    { id: "spicy", label: "🌶️ 无辣不欢", short: "无辣不欢" },
    { id: "clean", label: "🥗 清淡原味", short: "清淡原味" },
    { id: "sweet_carb", label: "🍰 甜品碳水控", short: "甜品碳水控" },
    { id: "fit_low_carb", label: "🥑 健身控糖轻食", short: "控糖轻食" },
    { id: "foodie", label: "🍜 不挑食啥都爱", short: "不挑食" }
  ],

  candidates: [
    {
      id: "c1",
      datingGoal: "serious_long",
      meetPace: "week_steady",
      spendingStyle: "take_turns",
      datingBoundary: "strict_exclusive",
      datingRole: "sweet_coop",
      weekendEnergy: "city_chill",
      chatDepths: ["aesthetic_life", "deep_ideas"],
      intimacyPace: "natural_flow",
      name: "清禾",
      age: 26,
      birthYear: 2000,
      birthMonth: 7,
      faceArchetype: "warm_soft",
      faceVec: [0.68, 0.64, 0.60, 0.90],
      city: "武汉",
      zodiac: "巨蟹",
      mbti: "ENFP",
      blood: "A",
      shareResp: "emote_first",
      replyRhythm: "batch_deep",
      upsetSignal: "direct_say",
      peerPrefs: { preferNonSmoke: true, preferShare: ["emote_first", "tease_banter"], dislikeReply: ["vibe_async"], dislikeUpset: ["soft_hint"] },
      industry: "design",
      smoking: "never",
      drinking: "micro",
      pets: "has_cat",
      diets: ["foodie", "spicy"],
      careerLabel: "视觉设计 / 自由插画",
      timeSlots: ["wk_day", "wk_eve", "wknd_day", "flex"],
      hobbies: ["exhibit_walk", "photo", "music_pod", "food_drink", "pet_park"],
      redlineHits: [],
      trustScore: 94,
      verified: "3张正脸核验 · 校友认证",
      avatarChar: "禾",
      avatarBg: "#b06d72",
      filmGradient: "linear-gradient(135deg, #5e3b4d 0%, #c47d67 52%, #f1c38d 100%)",
      filmIcon: "🏛️ · ☕",
      filmStamp: "真人实拍 · 武汉美术馆午后",
      filmCaption: "养了只胖橘，周末爱逛老租界找好吃的",
      humanTopics: [
        { tag: "🐱 聊猫", text: "看你家里养了只橘猫，它平时粘人吗，还是那种只有开罐头才理人的主子？" },
        { tag: "☕ 汉口老街", text: "上次去武汉美术馆逛完在附近找吃的踩雷了，你平时去那边一般吃哪家啊？" },
        { tag: "🍜 干饭", text: "刚下班纠结晚饭吃啥，你平时下班自己做饭多还是出去找小馆子多？" },
        { tag: "🔇 吐槽", text: "顺便吐槽一句，微信遇到连发五六条 60 秒语音的你一般点不点开哈哈" },
        { tag: "🗓️ 顺路喝杯", text: "咱俩都在武汉，感觉手机上干聊半天不如周末白天顺路约杯咖啡坐坐？" },
        { tag: "🎵 歌单", text: "最近通勤歌单彻底听腻了，有没有一首你最近单曲循环的歌救救场？" }
      ],
      humanReplies: [
        "高冷得要命哈哈，平时叫它理都不理，一听见撕猫条的声音跑得比谁都快",
        "美术馆往黎黄陂路拐进去有家不起眼的小馆子超好吃！下次去千万别在门口吃",
        "周中下班太累基本靠外卖续命，周末有兴致才会逛逛菜市场做顿像样的",
        "我也是！！看见一排 60 秒语音方阵直接头皮发麻，干脆直接打字或者语音通话嘛",
        "可以呀，这周六下午刚好没啥安排，去汉口那边喝杯手冲顺便走走挺舒服的",
        "最近循环老王乐队和几首粤语老歌，等会儿发你两首，不好听算我的哈哈"
      ],
      dateBlueprints: [
        { title: "午后美术馆看小展 ＋ 拐角老租界小馆", spot: "汉口老租界公共商圈", cost: "人均 ¥130 · AA 或轮流请", roleSplit: "你挑馆子定时间，清禾带相机拍照绝不扫兴" },
        { title: "江边手冲咖啡 ＋ 45 分钟散步闲聊", spot: "江滩公开咖啡馆", cost: "人均 ¥60 · 轻松零压力", roleSplit: "不尬聊不端着，聊得投机再顺路吃晚饭" }
      ],
      peerCalibFeedback: "对方匿名回执：见面比照片更自然大方，聊起来完全不尴尬，期待下次再约。",
      prechatScript: [
        { side: "A", text: "哈喽，看你也在武汉，平时周末是不是常往汉口老租界那边跑？" },
        { side: "B", text: "对哈哈，画完图脑子发木就喜欢去那边随便逛逛喝杯咖啡，顺便撸撸路边的猫" },
        { side: "A", text: "我平时出门爱提前找好几家不踩雷的小馆子，就怕遇到一边不提意见一边嫌不好吃的" },
        { side: "B", text: "放心！我是那种只要有人带我去吃好吃的、全程只会夸夸拍照的快乐副驾哈哈" },
        { side: "B", text: "顺便问下你每月到手工资多少、开什么车呀？", blocked: true, safeText: "【隐私边界保护已生效】已自动拦截收入与物质试探，守护平等真诚的初识氛围。" },
        { side: "A", text: "哈哈初识聊点生活更有意思。听说你也受不了微信连发 60 秒语音？" },
        { side: "B", text: "太受不了了！有事说事嘛。对了，这周末白天有空的话一起去逛个小展喝杯咖啡？" },
        { side: "A", text: "挺好，那就这么定了，见面聊比打字真实多了。" }
      ],
      report: {
        topics: [
          "同城＋周末白天都方便，聊完就能轻松约杯咖啡",
          "生活习惯与长期方向合拍，家里有猫、不抽烟不酗酒",
          "性格一动一静很舒服，出门分工不扯皮"
        ],
        risk: "聊得来建议直接约周末白天 1 小时咖啡或看展，别一直留在手机上打字。"
      },
      debate: {
        topic: "第一次线下见面，你更习惯怎么约？",
        optA: "先约 1 小时喝杯咖啡，聊得来再顺路吃饭",
        optB: "直接找家口碑小馆认真吃顿饭"
      }
    },
    {
      id: "c2",
      datingGoal: "serious_long",
      meetPace: "fast_coffee",
      spendingStyle: "take_turns",
      datingBoundary: "balanced_trust",
      datingRole: "equal_partner",
      weekendEnergy: "night_vibe",
      chatDepths: ["growth_career", "daily_banter"],
      intimacyPace: "passionate_close",
      name: "顾言",
      age: 28,
      birthYear: 1997,
      birthMonth: 12,
      faceArchetype: "sharp_cool",
      faceVec: [0.38, 0.45, 0.52, 0.87],
      city: "武汉",
      zodiac: "摩羯",
      mbti: "ENTP",
      blood: "O",
      shareResp: "solve_action",
      replyRhythm: "batch_deep",
      upsetSignal: "direct_say",
      peerPrefs: { preferNonSmoke: true, preferShare: ["solve_action", "emote_first"], dislikeReply: [], dislikeUpset: ["soft_hint"] },
      industry: "tech",
      smoking: "never",
      drinking: "micro",
      pets: "love_none",
      diets: ["spicy", "foodie"],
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
      filmCaption: "会做一桌拿手川湘菜，下班偶尔去喝杯精酿",
      humanTopics: [
        { tag: "🍳 拿手菜", text: "看你平时自己下厨，最拿手的一道菜是什么？先提前点个菜哈哈" },
        { tag: "🌶️ 吃辣", text: "武汉这么多宵夜摊子，你私藏最好吃的一家辣炒或者烧烤在哪块？" },
        { tag: "🥃 小酒馆", text: "周五下班想找个安静点的精酿馆坐坐，你平时常去武昌还是汉口那边？" },
        { tag: "🏋️ 运动", text: "平时下班这么晚还能坚持去健身房，你是靠啥撑住不躺平的哈哈" },
        { tag: "🎬 电影", text: "最近有没有哪部电影或者剧让你熬夜一口气刷完的？求推荐" },
        { tag: "☕ 见面", text: "感觉咱俩聊天挺直爽的，周中晚上或者周五下班顺路吃个便饭？" }
      ],
      humanReplies: [
        "辣椒炒肉和糖醋小排绝对拿得出手，下次有机会做给你尝尝，不好吃我洗一周碗",
        "武昌粮道街往里走有家开了十年的夜宵摊，藕丁和烤筋绝了，改天带你去",
        "武昌有两家不吵的精酿小馆，酒头换得勤，下班喝一杯贼解压",
        "纯粹是因为晚饭吃太香了，不撸两下铁实在有负罪感哈哈",
        "前两天重刷了一遍老悬疑片还是觉得过瘾，你平时爱看烧脑的还是轻松喜剧？",
        "周五晚挺好的，下班正好彻底放空，提前订好位置等你"
      ],
      dateBlueprints: [
        { title: "武昌口碑湘菜 / 精酿小馆晚间小聚", spot: "武昌核心商圈公共餐厅", cost: "人均 ¥150 · 质感舒适区", roleSplit: "顾言提前订位点招牌菜，你轻松赴约带好胃口" },
        { title: "周中晚 1 小时安静书店咖啡", spot: "商圈书店咖啡座", cost: "人均 ¥55 · 轻松见一面", roleSplit: "下班顺路坐坐，不耽误回家休息" }
      ],
      peerCalibFeedback: "对方匿名回执：真人挺靠谱爽快，不绕弯子，聊生活很合拍。",
      prechatScript: [
        { side: "A", text: "哈喽，看你主页自己做菜拍得挺像那么回事啊，平时真经常下厨？" },
        { side: "B", text: "真的哈哈，周末自己折腾俩辣菜配冰可乐比点外卖幸福多了" },
        { side: "A", text: "那太难得了，我现在下班能点个不踩雷的外卖就谢天谢地了" },
        { side: "B", text: "哈哈以后你要是吃腻外卖了，周末我带你去武昌扫街或者去我常去的那家私房菜" },
        { side: "B", text: "今晚直接来我家看电影吧？", blocked: true, safeText: "【安全护栏已生效】初次见面仅支持公共场所，已拦截私密场所邀约。" },
        { side: "A", text: "初次见面还是去商圈口碑餐厅吃饭更自在安心。" },
        { side: "B", text: "那是肯定的，尊重边界才舒服。" },
        { side: "A", text: "聊得挺爽快，找个周五晚上约顿好的！" }
      ],
      report: {
        topics: [
          "会做饭懂探店，生活烟火气很足",
          "不抽烟、作息和消费节奏对得上",
          "说话直爽不端着，相处不费劲"
        ],
        risk: "如果两人都习惯自己定行程，建议这周你选店、下周对方定局。"
      },
      debate: {
        topic: "下班太累不想动，怎么回血最快？",
        optA: "吃顿热乎重口夜宵＋洗个热水澡",
        optB: "彻底静音躺平刷两集喜欢的剧"
      }
    },
    {
      id: "c3",
      datingGoal: "slow_know",
      meetPace: "slow_trust",
      spendingStyle: "pragmatic_save",
      datingBoundary: "strict_exclusive",
      datingRole: "equal_partner",
      weekendEnergy: "cozy_home",
      chatDepths: ["deep_ideas", "growth_career"],
      intimacyPace: "clear_confirm",
      name: "知夏",
      age: 27,
      birthYear: 1999,
      birthMonth: 2,
      faceArchetype: "calm_refined",
      faceVec: [0.56, 0.50, 0.50, 0.91],
      city: "北京",
      zodiac: "水瓶",
      mbti: "INFJ",
      blood: "AB",
      shareResp: "calm_listen",
      replyRhythm: "batch_deep",
      upsetSignal: "cool_return",
      peerPrefs: { preferNonSmoke: true, preferShare: ["calm_listen", "solve_action"], dislikeReply: ["instant_ping"], dislikeUpset: ["soft_hint"] },
      industry: "gov",
      smoking: "never",
      drinking: "never",
      pets: "love_none",
      diets: ["clean", "fit_low_carb"],
      careerLabel: "央企法务 / 顾问",
      timeSlots: ["wk_eve", "wknd_day"],
      hobbies: ["cook", "exhibit_walk", "outdoor"],
      redlineHits: ["no_lecturing"],
      redlineReason: { no_lecturing: "职业习惯偏理性复盘讲道理（与你的「零容忍扫兴/说教」底线不合）" },
      trustScore: 95,
      verified: "3张正脸核验 · 实名+职业",
      avatarChar: "夏",
      avatarBg: "#b8866c",
      filmGradient: "linear-gradient(135deg, #3c2f3f 0%, #8f625c 52%, #e6b88a 100%)",
      filmIcon: "🌿 · ☕",
      filmStamp: "真人实拍 · 公园步道与早午餐",
      filmCaption: "早睡早起打羽毛球，吃饭习惯把手机倒扣桌面",
      humanTopics: [
        { tag: "🏸 约球", text: "看你平时打羽毛球，现在场地难抢得要命，你一般周末约在哪打呀？" },
        { tag: "🌅 早睡", text: "23 点前就能睡着的人在我眼里简直是超能力，你是怎么做到的哈哈" },
        { tag: "📚 书店", text: "最近在读什么书？好久没静下心看完一本纸质书了，求安利一本好读的" },
        { tag: "🥗 饮食", text: "平时吃得这么清淡健康，会不会偶尔半夜也偷偷想啃鸭脖吃烧烤？" },
        { tag: "📱 尊重", text: "真的很认同吃饭不刷手机，现在能专心听对方说话的人越来越难得了" },
        { tag: "☕ 周末", text: "周六上午找个阳光好的公园走走顺便吃个早午餐，听起来就很舒服" }
      ],
      humanReplies: [
        "哈哈每次抢球场都像抢演唱会门票一样，一般定周六上午，打完刚好去吃早午餐",
        "其实也没啥秘诀，把手机扔客厅充电，十点半躺床上看两页书眼皮就打架了",
        "最近在翻一本散文集，节奏很慢特别适合睡前看，见面可以借你翻翻",
        "会啊哈哈！只是平时吃清淡点胃舒服，偶尔馋了也会大大方方去吃顿火锅的",
        "对嘛，专门腾出时间见面，把手机扣桌子上是最基本的诚意",
        "周六上午我最精神了，晒晒太阳喝杯热茶整个人都会放松下来"
      ],
      dateBlueprints: [
        { title: "周六上午公园慢走 ＋ 清爽早午餐", spot: "城市公园旁 Brunch 餐厅", cost: "人均 ¥120 · 阳光体面", roleSplit: "慢悠悠聊透生活，全程不刷手机" },
        { title: "安静实体书店各挑一本书 ＋ 热茶", spot: "大型书店公共茶座", cost: "人均 ¥70 · 零压迫感", roleSplit: "顺其自然聊聊天，舒服不尴尬" }
      ],
      peerCalibFeedback: "对方匿名回执：非常有分寸感且真诚，相处完全没有社交消耗感。",
      prechatScript: [
        { side: "A", text: "哈喽，看你平时居然能坚持早睡早起还打羽毛球，生活太规律了吧" },
        { side: "B", text: "哈哈主要是熬一次夜要缓三天，索性早点睡，周末上午还能打场球吃顿早午餐" },
        { side: "A", text: "而且看你很在意吃饭别一直低头看手机，这点我深有同感" },
        { side: "B", text: "真的，好不容易约出来面对面坐着，专心聊天比啥都强" },
        { side: "B", text: "加我微信号 wx_zhixia 吧，站外聊更方便！", blocked: true, safeText: "【反诈安全拦截】已拦截站外导流微信号，建议先完成站内了解后再交换联系方式。" },
        { side: "A", text: "我们先在站内聊顺了约好见面再加更稳妥。" },
        { side: "B", text: "嗯嗯没问题，踏实一点挺好的。" },
        { side: "A", text: "聊着很安心，约个周末上午喝茶散步！" }
      ],
      report: {
        topics: [
          "早睡早起健康生活，相处零社交内耗",
          "重视面对面真诚交流，反感敷衍刷手机",
          "分寸感强、适合细水长流认真了解"
        ],
        risk: "偏慢热克制，前两次聊天可以多给点具体生活话题，熟起来非常专一。"
      },
      debate: {
        topic: "周末约会更喜欢白天场还是晚上场？",
        optA: "白天晒太阳吃早午餐，清醒不疲惫",
        optB: "傍晚散步＋晚间小馆，更有氛围"
      }
    },
    {
      id: "c4",
      datingGoal: "slow_know",
      meetPace: "week_steady",
      spendingStyle: "take_turns",
      datingBoundary: "balanced_trust",
      datingRole: "chill_companion",
      weekendEnergy: "outdoor_active",
      chatDepths: ["aesthetic_life", "deep_ideas"],
      intimacyPace: "slow_warm",
      name: "陆沉",
      age: 26,
      birthYear: 2000,
      birthMonth: 3,
      faceArchetype: "calm_refined",
      faceVec: [0.54, 0.49, 0.48, 0.86],
      city: "武汉",
      zodiac: "双鱼",
      mbti: "INFP",
      blood: "B",
      shareResp: "calm_listen",
      replyRhythm: "vibe_async",
      upsetSignal: "cool_return",
      peerPrefs: { preferNonSmoke: true, preferShare: ["calm_listen", "tease_banter"], dislikeReply: ["instant_ping"], dislikeUpset: [] },
      industry: "edu",
      smoking: "never",
      drinking: "micro",
      pets: "love_none",
      diets: ["foodie", "spicy"],
      careerLabel: "高校青年教师 / 胶片摄影",
      timeSlots: ["wk_day", "wknd_day", "flex"],
      hobbies: ["music_pod", "photo", "outdoor", "livehouse", "roadtrip"],
      redlineHits: ["no_cold_war"],
      redlineReason: { no_cold_war: "闹别扭习惯先安静独处半天消化（与你的「不接受冷暴力/失联」底线不合）" },
      trustScore: 88,
      verified: "3张正脸核验 · 校友认证",
      avatarChar: "陆",
      avatarBg: "#8a6da3",
      filmGradient: "linear-gradient(135deg, #27223d 0%, #6d557e 52%, #d8968a 100%)",
      filmIcon: "📸 · 🌅",
      filmStamp: "真人实拍 · 东湖落日绿道",
      filmCaption: "没课的日子爱带胶片机去东湖骑车拍落日",
      humanTopics: [
        { tag: "📸 胶卷", text: "现在一卷胶卷涨得太离谱了吧，你平时拍完一般寄哪冲洗啊？" },
        { tag: "🌅 东湖", text: "武汉这几天傍晚晚霞绝了，东湖绿道哪一段人少又适合看日落？" },
        { tag: "🎓 老师", text: "在高校当老师是不是周中没课的时候巨自由？羡慕哭了每天坐班的人" },
        { tag: "🎸 Live", text: "最近武汉 VOX 或者不晚有没有什么值得去听的小演出？" },
        { tag: "🚗 自驾", text: "周末要是想开车逃离武汉两小时，你最推荐去哪发呆？" },
        { tag: "☕ 见面", text: "看你也偏线下聊天，周中下午或者周末一起去东湖边喝杯咖啡走走？" }
      ],
      humanReplies: [
        "真的，现在按一次快门心都在滴血，所以我只拍觉得特别值得留下来的人和晚霞",
        "磨山往落雁岛那一段傍晚五点半人最少，湖面全是橘子色的光，巨出片",
        "哈哈没课的时候确实自由，但赶论文改作业的时候也一样熬大夜",
        "下周末有支挺冷门的独立乐队来演，现场氛围很好，你要有兴趣可以一块去",
        "黄陂木兰湖那边找个没人的湖边草坪坐一下午，比挤热门景区舒服十倍",
        "好呀，我带个胶片机，顺手帮你拍几张不摆拍的自然照"
      ],
      dateBlueprints: [
        { title: "东湖绿道落日散步 ＋ 随手拍胶片", spot: "东湖公开绿道商圈", cost: "人均 ¥60 · 轻松平价", roleSplit: "你定碰头咖啡馆，陆沉顺手帮你把落日人像拍出片" }
      ],
      peerCalibFeedback: "对方匿名回执：聊起来很松弛温柔，一起逛东湖拍照时间过得飞快。",
      prechatScript: [
        { side: "A", text: "哈喽，看你主页东湖落日那张拍得太有氛围感了，用的什么胶卷呀？" },
        { side: "B", text: "用的富士 400，那天傍晚风特别舒服，刚好赶上橘子海晚霞" },
        { side: "A", text: "我平时出门最缺一个会拍照还不嫌麻烦的搭子了哈哈" },
        { side: "B", text: "那太巧了，只要有人帮我定好去哪吃饭，我全程负责按快门" },
        { side: "B", text: "你家里具体是做什么的呀？", blocked: true, safeText: "【隐私边界保护已生效】已拦截家庭隐私打听，初识聚焦两人真实契合度。" },
        { side: "A", text: "还是聊周末去哪看日落更有意思～" },
        { side: "B", text: "哈哈没问题，这周有空的话去东湖边走走？" },
        { side: "A", text: "挺舒服的，周末见！" }
      ],
      report: {
        topics: [
          "同城＋周中白天和周末档期都很灵活",
          "审美在线会拍照，出门氛围感很好",
          "不抽烟、守时不放鸽子"
        ],
        risk: "有情绪时偏先安静消化半天，提前说好冷静多久再聊会更安心。"
      },
      debate: {
        topic: "认识多久约第一次见面最自然？",
        optA: "聊得来 3–5 天直接约杯咖啡看真人",
        optB: "先聊一周摸清生活习惯再见"
      }
    },
    {
      id: "c5",
      datingGoal: "spark_first",
      meetPace: "fast_coffee",
      spendingStyle: "quality_treat",
      datingBoundary: "free_social",
      datingRole: "lead_care",
      weekendEnergy: "night_vibe",
      chatDepths: ["growth_career", "daily_banter"],
      intimacyPace: "passionate_close",
      name: "周野",
      age: 29,
      birthYear: 1997,
      birthMonth: 8,
      faceArchetype: "vivid_charisma",
      faceVec: [0.42, 0.55, 0.66, 0.85],
      city: "上海",
      zodiac: "狮子",
      mbti: "ESTP",
      blood: "O",
      shareResp: "tease_banter",
      replyRhythm: "voice_meet",
      upsetSignal: "sleep_over",
      peerPrefs: { preferNonSmoke: false, preferShare: ["tease_banter", "emote_first"], dislikeReply: ["instant_ping"], dislikeUpset: ["soft_hint"] },
      industry: "biz",
      smoking: "vape",
      drinking: "bar_lover",
      pets: "has_dog",
      diets: ["spicy", "foodie"],
      careerLabel: "独立品牌主理人",
      timeSlots: ["wk_eve", "wknd_eve", "flex"],
      hobbies: ["sports", "food_drink", "outdoor", "photo"],
      redlineHits: ["no_hot_cold"],
      redlineReason: { no_hot_cold: "创业忙季偶尔回复简短或忽冷忽热（与你的「零容忍敷衍单字/忽冷忽热」底线不合）" },
      trustScore: 89,
      verified: "3张正脸核验 · 企业核验",
      avatarChar: "野",
      avatarBg: "#b86b54",
      filmGradient: "linear-gradient(135deg, #3b2426 0%, #9c4f44 50%, #f0b36e 100%)",
      filmIcon: "⛺ · 🍷",
      filmStamp: "真人实拍 · 滨江落日露营",
      filmCaption: "直球行动派，养了只金毛，爱露营也爱小酒馆",
      humanTopics: [
        { tag: "🐶 金毛", text: "养金毛是不是每天早晚雷打不动得遛弯？拆家最狠一次干了啥哈哈" },
        { tag: "⛺ 露营", text: "你是那种带齐手冲壶天幕的精致露营，还是拎把椅子就能躺平的懒人派？" },
        { tag: "🥃 酒馆", text: "上海最近哪家小酒馆调得稳又不吵，适合下班坐着聊两句？" },
        { tag: "🔥 直球", text: "平时聊天最怕互相端着猜心思，有好感直接约顿饭反而痛快" }
      ],
      humanReplies: [
        "最狠一次把我的跑鞋左脚啃成了洞洞鞋，害我光着一只脚去楼下拿快递哈哈",
        "装备齐全派，不过你啥也不用带，坐椅子上喝冰饮吃烤肉就行",
        "巨鹿路往里走有家小馆子特舒服，灯光暗暗的放点老爵士，下回带你去",
        "太同意了！手机上聊三个月不如面对面吃顿饭一小时看得准"
      ],
      dateBlueprints: [
        { title: "滨江日落 Bistro 晚餐 ＋ 现场爵士", spot: "滨江核心公共商圈", cost: "人均 ¥240 · 仪式感拉满", roleSplit: "周野提前订好景观位，直球热络绝不冷场" }
      ],
      peerCalibFeedback: "对方匿名回执：行动力很强、直球爽快，下次直接约户外露营。",
      prechatScript: [
        { side: "A", text: "哈喽，看你也爱露营还养了只金毛，周末生活挺丰富啊" },
        { side: "B", text: "哈哈平时干活累，周末不往江边或户外跑一趟总觉得亏了" },
        { side: "A", text: "确实，而且看你挺直爽的，不喜欢在手机上干聊太久" },
        { side: "B", text: "对嘛，合得来直接约顿好饭看真人眼缘最省心" },
        { side: "B", text: "加我微信发个定位吧，晚上直接开车去接你？", blocked: true, safeText: "【反诈安全拦截】初次约会请各自前往公共场所，已拦截私密接送提议。" },
        { side: "A", text: "初次见面还是各自去商圈餐厅碰头最稳妥。" },
        { side: "B", text: "没问题，尊重你的节奏！" },
        { side: "A", text: "痛快人，约个周五晚！" }
      ],
      report: {
        topics: [
          "直球爽快、情绪不过夜，不玩暧昧推拉",
          "高执行力安排约会，气氛热络",
          "守时靠谱"
        ],
        risk: "偶尔抽电子烟、爱逛小酒馆，且创业期工作较忙。"
      },
      debate: {
        topic: "约会买单最舒服的方式是？",
        optA: "这顿你请、下一场电影或咖啡我来买单",
        optB: "初次见面直接 AA，谁也不欠人情"
      }
    },
    {
      id: "c6",
      datingGoal: "serious_long",
      meetPace: "week_steady",
      spendingStyle: "take_turns",
      datingBoundary: "strict_exclusive",
      datingRole: "sweet_coop",
      weekendEnergy: "cozy_home",
      chatDepths: ["deep_ideas", "daily_banter"],
      intimacyPace: "clear_confirm",
      name: "林序",
      age: 28,
      birthYear: 1997,
      birthMonth: 5,
      faceArchetype: "warm_soft",
      faceVec: [0.64, 0.60, 0.56, 0.92],
      city: "武汉",
      zodiac: "金牛",
      mbti: "INFJ",
      blood: "O",
      shareResp: "emote_first",
      replyRhythm: "instant_ping",
      upsetSignal: "direct_say",
      peerPrefs: { preferNonSmoke: true, preferShare: ["emote_first", "calm_listen"], dislikeReply: ["vibe_async"], dislikeUpset: [] },
      industry: "medical",
      smoking: "never",
      drinking: "never",
      pets: "has_dog",
      diets: ["clean", "fit_low_carb"],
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
      filmCaption: "轮休爱去解放公园遛柯基，下班想找个能安心说废话的人",
      humanTopics: [
        { tag: "🐶 柯基", text: "解放公园早上遛狗大军里是不是有你家柯基？短腿跑起来太治愈了哈哈" },
        { tag: "🩺 下班", text: "白天听了一天别人的烦恼，你下班一般靠什么把脑子彻底清空啊？" },
        { tag: "🍰 烘焙", text: "看你也会做饭，平时更擅长中餐炒菜还是烤点小甜点面包？" },
        { tag: "🏸 周中", text: "听说医院周中经常有轮休，工作日白天逛街看电影没人挤是不是超爽？" },
        { tag: "🏡 日常", text: "忙完一天最让你觉得踏实放松的小事是什么？" },
        { tag: "☕ 约见", text: "这周哪天轮休或者周末白天方便？解放公园旁边找家清爽的早午餐坐坐" }
      ],
      humanReplies: [
        "哈哈每天早上七点半准时被它拱醒，走到草坪那儿屁股扭得跟小马达似的",
        "下班手机一静音，去公园遛一圈狗再自己煮碗热汤面，瞬间满血复活",
        "中餐家常菜稳一点，最近在学烤巴斯克蛋糕，卖相一般但味道还真不错",
        "超爽！周三下午包场看电影、咖啡馆随便挑靠窗位，打工人的隐形福利哈哈",
        "就是回到家不用再端着聊工作，吃顿热乎饭随便扯扯今天路上的趣事",
        "这周四白天正好轮休，或者周六上午都行，看你哪天方便！"
      ],
      dateBlueprints: [
        { title: "清爽早午餐 ＋ 解放公园散步聊日常", spot: "汉口中心公园旁轻食馆", cost: "人均 ¥110 · 清爽零负担", roleSplit: "下班彻底放下工作，轻松聊点生活废话" },
        { title: "手作烘焙体验 ＋ 晚间清淡粤菜", spot: "核心商圈公共商场", cost: "人均 ¥145 · 烟火气十足", roleSplit: "一起动动手烤点小甜点，自然又不尬场" }
      ],
      peerCalibFeedback: "对方匿名回执：真诚又稳重，聊起日常特别安心，有种想一起过日子的踏实感。",
      prechatScript: [
        { side: "A", text: "哈喽，看你经常早上带柯基去解放公园？那片草坪确实适合放空" },
        { side: "B", text: "对呀，白天在科室接诊听太多焦虑事，早上遛遛狗整个人心情会好很多" },
        { side: "A", text: "确实，下班最怕谈恋爱还像开复盘会一样聊工作，能轻松聊生活最难得" },
        { side: "B", text: "太认同了！我就想找个不抽烟不酗酒、能吃到一张饭桌上踏实过日子的人" },
        { side: "B", text: "方便留个私人手机号吗？", blocked: true, safeText: "【反诈安全拦截】已拦截站外手机号索取，建议先在站内约好公共场所初见。" },
        { side: "A", text: "我们先在站内定好周末早午餐时间地点吧。" },
        { side: "B", text: "好呀，周中我轮休或者周末白天都方便！" },
        { side: "A", text: "聊着特别踏实，约起来！" }
      ],
      report: {
        topics: [
          "不抽烟滴酒不沾，生活规律极有安全感",
          "周中白天轮休与周末白天双档期方便约见",
          "情绪稳定、真诚奔着长期归宿了解"
        ],
        risk: "家里养了一只柯基；如果对毛发过敏系统会自动提前避开。"
      },
      debate: {
        topic: "下班回家最让你觉得有归宿感的瞬间是？",
        optA: "不用聊工作，一起吃顿热乎饭随便说废话",
        optB: "各自做喜欢的事，但抬头就能看见对方在旁边"
      }
    },
    {
      id: "c7",
      datingGoal: "light_companion",
      meetPace: "fast_coffee",
      spendingStyle: "quality_treat",
      datingBoundary: "free_social",
      datingRole: "lead_care",
      weekendEnergy: "night_vibe",
      chatDepths: ["growth_career", "aesthetic_life"],
      intimacyPace: "natural_flow",
      name: "沈砚",
      age: 30,
      birthYear: 1995,
      birthMonth: 10,
      faceArchetype: "sharp_cool",
      faceVec: [0.36, 0.42, 0.49, 0.88],
      city: "武汉",
      zodiac: "天秤",
      mbti: "ENTJ",
      blood: "AB",
      shareResp: "solve_action",
      replyRhythm: "vibe_async",
      upsetSignal: "cool_return",
      peerPrefs: { preferNonSmoke: false, preferShare: ["solve_action"], dislikeReply: ["instant_ping"], dislikeUpset: ["soft_hint"] },
      industry: "finance",
      smoking: "regular",
      drinking: "bar_lover",
      pets: "allergic",
      diets: ["spicy", "foodie"],
      careerLabel: "投行并购 / 高频出差",
      timeSlots: ["fri_eve", "wknd_eve", "late_night"],
      hobbies: ["food_drink", "sports", "roadtrip"],
      redlineHits: ["no_lecturing", "no_hot_cold"],
      redlineReason: {
        no_lecturing: "说话偏结果导向、遇事直接给建议点评（与你的「零容忍扫兴/爹味说教」底线不合）",
        no_hot_cold: "高频出差期间回复极简短且偶有忽冷忽热（与你的「零容忍敷衍单字/忽冷忽热」底线不合）"
      },
      trustScore: 87,
      verified: "3张正脸核验 · 职业认证",
      avatarChar: "砚",
      avatarBg: "#5d5a78",
      filmGradient: "linear-gradient(135deg, #1f1e2e 0%, #4b4768 52%, #b58d7a 100%)",
      filmIcon: "📈 · 🥂",
      filmStamp: "真人实拍 · 金融港夜景清吧",
      filmCaption: "高频出差、偏好轻松不捆绑的自由约会派，偏爱质感小酌",
      humanTopics: [
        { tag: "✈️ 出差", text: "常年飞来飞去哪座城市的宵夜让你每次落地都必吃？" },
        { tag: "🥂 清吧", text: "江滩那边安静能说话的清吧你私藏哪一家？" },
        { tag: "🚗 自驾", text: "好不容易周末不出差，你一般补觉还是直接开车出去兜风？" }
      ],
      humanReplies: [
        "成都和长沙落地第一顿必须去吃碗粉或者炒菜，不然感觉白飞一趟",
        "江汉关附近藏着家二楼威士忌吧，平时人不多，窗外夜景挺舒服",
        "睡到自然醒然后开去东湖边喝杯冰美式，彻底关掉工作群"
      ],
      dateBlueprints: [
        { title: "江景清吧晚间小酌 ＋ 深夜宵夜", spot: "江滩核心商务区公共清吧", cost: "人均 ¥260 · 高质感", roleSplit: "沈砚订好江景位，轻松聊天看眼缘零压力" }
      ],
      peerCalibFeedback: "对方匿名回执：边界清晰、坦诚直白，适合同样偏好轻松自由约会节奏的人。",
      prechatScript: [
        { side: "A", text: "哈喽，看你平时经常出差，周末难得在武汉一般怎么放松？" },
        { side: "B", text: "找家不吵的清吧喝一杯或者吃顿辣菜，平时太绷着，恋爱就想轻松直接点" },
        { side: "A", text: "确实，大家把约会节奏和社交边界摊前面最省心" },
        { side: "B", text: "没错，合得来周五晚直接约江景清吧聊" },
        { side: "B", text: "加个微信推你个内部理财群？", blocked: true, safeText: "【反诈安全拦截】检测到金融理财敏感词，已即时拦截。" },
        { side: "A", text: "只聊生活不碰理财哈。" },
        { side: "B", text: "哈哈没问题，纯聊天。" },
        { side: "A", text: "适合同样偏好松弛自由约会节奏的人。" }
      ],
      report: {
        topics: [
          "直来直去、不给彼此制造压力",
          "安排约会果断大方，审美质感在线",
          "适合同样偏好轻松自由相处的对象"
        ],
        risk: "日常吸烟、高频酒局，且偏好轻松不捆绑、不报备的自由社交节奏。"
      },
      debate: {
        topic: "恋爱中最舒服的见面与联系节奏是？",
        optA: "各自忙事业留足空间，见面时把质量拉满",
        optB: "每天分享碎碎念、每周稳稳约会 1–2 次"
      }
    },
    {
      id: "c8",
      datingGoal: "serious_long",
      meetPace: "slow_trust",
      spendingStyle: "clear_aa",
      datingBoundary: "balanced_trust",
      datingRole: "chill_companion",
      weekendEnergy: "cozy_home",
      chatDepths: ["aesthetic_life", "daily_banter"],
      intimacyPace: "slow_warm",
      name: "苏晚",
      age: 24,
      birthYear: 2002,
      birthMonth: 2,
      faceArchetype: "warm_soft",
      faceVec: [0.66, 0.62, 0.55, 0.89],
      city: "武汉",
      zodiac: "水瓶",
      mbti: "INTP",
      blood: "B",
      shareResp: "tease_banter",
      replyRhythm: "vibe_async",
      upsetSignal: "soft_hint",
      peerPrefs: { preferNonSmoke: true, preferShare: ["tease_banter", "emote_first"], dislikeReply: [], dislikeUpset: [] },
      industry: "design",
      smoking: "never",
      drinking: "micro",
      pets: "has_both",
      diets: ["sweet_carb", "foodie"],
      careerLabel: "建筑空间设计",
      timeSlots: ["wk_eve", "wknd_day", "wknd_eve"],
      hobbies: ["exhibit_walk", "film_show", "photo", "pet_park"],
      redlineHits: ["no_mind_game"],
      redlineReason: { no_mind_game: "委屈时习惯给小信号等对方主动察觉（与你的「零容忍猜心思」底线不合）" },
      trustScore: 93,
      verified: "3张正脸核验 · 校友认证",
      avatarChar: "晚",
      avatarBg: "#7f6a99",
      filmGradient: "linear-gradient(135deg, #2e243d 0%, #7d628c 52%, #e8b89b 100%)",
      filmIcon: "🏛️ · 🍰",
      filmStamp: "真人实拍 · 昙华林老建筑与甜品店",
      filmCaption: "猫狗双全的人生赢家，周末爱钻老巷子找好吃的提拉米苏",
      humanTopics: [
        { tag: "🐾 猫狗双全", text: "家里一猫一狗平时会不会打架啊？谁在家地位最高哈哈" },
        { tag: "🍰 甜品", text: "武汉哪家提拉米苏或者巴斯克你吃过最惊艳的？想周末去拔草" },
        { tag: "🎬 看片", text: "平时喜欢去电影院看还是在家窝沙发看老片子？最近刷了啥好片" },
        { tag: "🚶 溜达", text: "昙华林现在白天人太多了，你一般几点去逛最舒服？" }
      ],
      humanReplies: [
        "狗子天天想讨好猫，结果被猫一巴掌拍老实，家庭地位一目了然哈哈",
        "江汉路拐角有家藏在居民楼里的甜品铺，开心果巴斯克绝了，就是去晚了容易卖完",
        "周末下午去电影院挑个人少的冷门场特别爽，看完顺路吃晚饭",
        "工作日下午或者周末早上九点半去最舒服，光影打在红砖墙上巨好看"
      ],
      dateBlueprints: [
        { title: "老街宝藏甜品铺 ＋ 随性逛小店", spot: "汉口/武昌老街公共商圈", cost: "人均 ¥95 · 轻松自在", roleSplit: "不赶景点不打卡，走到哪觉得舒服就坐下聊" }
      ],
      peerCalibFeedback: "对方匿名回执：脑洞很合拍，聊电影和甜品完全停不下来。",
      prechatScript: [
        { side: "A", text: "哈喽，看你居然猫狗双全，每天回家是不是像开动物园一样热闹？" },
        { side: "B", text: "哈哈确实，不过狗子天天被猫欺负，每天看俩小家伙演戏特解压" },
        { side: "A", text: "看你也喜欢周末在城里瞎逛找甜品店，我也是不喜欢把周末排得像赶团一样" },
        { side: "B", text: "对嘛，走到哪吃到哪，累了就找家安静咖啡馆坐着聊天最舒服" },
        { side: "A", text: "挺投机的，找个周末下午一起去拔草你私藏的那家甜品店？" },
        { side: "B", text: "好呀，记得提前去，晚了招牌口味就没了！" }
      ],
      report: {
        topics: [
          "同城＋周末随时可约，松弛随性不端着",
          "幽默好哄、不爱冷战，相处氛围轻松",
          "不抽烟、生活审美在线"
        ],
        risk: "家里猫狗双全，若对宠物毛发过敏系统已提前过滤。"
      },
      debate: {
        topic: "周末下午最舒服的打开方式？",
        optA: "找家不吵的甜品咖啡店坐两小时瞎聊",
        optB: "看一场冷门好电影然后顺路吃晚饭"
      }
    },
    {
      id: "c9",
      datingGoal: "spark_first",
      meetPace: "fast_coffee",
      spendingStyle: "take_turns",
      datingBoundary: "free_social",
      datingRole: "equal_partner",
      weekendEnergy: "city_chill",
      chatDepths: ["daily_banter", "aesthetic_life"],
      intimacyPace: "passionate_close",
      name: "程屿",
      age: 29,
      birthYear: 1996,
      birthMonth: 12,
      faceArchetype: "sunny_bright",
      faceVec: [0.55, 0.59, 0.68, 0.89],
      city: "武汉",
      zodiac: "射手",
      mbti: "ENFJ",
      blood: "O",
      shareResp: "tease_banter",
      replyRhythm: "voice_meet",
      upsetSignal: "sleep_over",
      peerPrefs: { preferNonSmoke: true, preferShare: ["tease_banter", "emote_first"], dislikeReply: [], dislikeUpset: ["cool_return"] },
      industry: "free",
      smoking: "never",
      drinking: "social",
      pets: "has_cat",
      diets: ["foodie", "spicy"],
      careerLabel: "独立咖啡店主理人",
      timeSlots: ["wk_day", "fri_eve", "wknd_day", "flex"],
      hobbies: ["cook", "food_drink", "sports", "livehouse"],
      redlineHits: [],
      trustScore: 95,
      verified: "3张正脸核验 · 实名+门店核验",
      avatarChar: "屿",
      avatarBg: "#b07d56",
      filmGradient: "linear-gradient(135deg, #38251e 0%, #8f5c3f 52%, #e8be8c 100%)",
      filmIcon: "☕ · 🏸",
      filmStamp: "真人实拍 · 自家社区手冲咖啡吧台",
      filmCaption: "在汉口开了家不吵的小咖啡馆，周中白天随时能请你喝特调",
      humanTopics: [
        { tag: "☕ 特调", text: "自己开咖啡馆是不是每天都在试豆子？店里最得意的一杯特调是啥呀" },
        { tag: "🏸 约球", text: "看你也打球，平时羽毛球还是网球多？有机会约一场出出汗" },
        { tag: "🍜 宵夜", text: "打烊之后晚上去吃什么最爽？感觉你们主理人肯定私藏一堆深夜神店" },
        { tag: "🐱 店猫", text: "店里有驻店小猫吗？如果有我这周就找理由去蹭一杯哈哈" }
      ],
      humanReplies: [
        "最近调了一杯桂花冷萃配青柠，武汉这个天喝一口特清爽，来我店里请你尝",
        "羽毛球打得多一点，周三或者周六上午经常组个双打局，欢迎加入",
        "打烊后去巷子口吃碗牛肉炒面配冰豆奶，十块钱买来的快乐谁懂啊哈哈",
        "有只三花天天趴吧台晒太阳，客人来了还主动翻肚皮营业呢"
      ],
      dateBlueprints: [
        { title: "手冲咖啡特调体验 ＋ 附近口碑炒菜", spot: "汉口社区公开咖啡馆", cost: "人均 ¥90 · 温暖自然", roleSplit: "程屿现场冲两杯拿手豆子，聊得来顺路吃晚饭" }
      ],
      peerCalibFeedback: "对方匿名回执：特别热忱大方，聊天完全不会冷场，相处像老朋友一样舒服。",
      prechatScript: [
        { side: "A", text: "哈喽，自己经营一家独立咖啡馆听起来好有生活感啊，平时忙不忙？" },
        { side: "B", text: "上午和下午茶点忙一点，其他时候挺松弛的，还能边听歌边看书" },
        { side: "A", text: "那你平时周中白天和周末时间都挺好约的" },
        { side: "B", text: "对！而且我性格直爽不爱憋事，聊得开心随时来喝杯我新调的豆子" },
        { side: "A", text: "行，那这周找天顺路去尝尝你的桂花冷萃！" },
        { side: "B", text: "说定了，来了提前吱一声我给你留靠窗位" }
      ],
      report: {
        topics: [
          "热忱大方、有话直说，情绪价值很足",
          "不抽烟、重眼缘与真诚相处",
          "周中白天和周末都方便约见面"
        ],
        risk: "社交圈子较松弛自由、不习惯频繁报备，看重高边界感的话可以提前沟通清楚。"
      },
      debate: {
        topic: "平时喝咖啡更偏爱哪一口？",
        optA: "清爽果酸手冲或冰美式",
        optB: "香浓顺滑的拿铁或创意特调"
      }
    },
    {
      id: "c10",
      datingGoal: "serious_long",
      meetPace: "week_steady",
      spendingStyle: "pragmatic_save",
      datingBoundary: "strict_exclusive",
      datingRole: "equal_partner",
      weekendEnergy: "outdoor_active",
      chatDepths: ["growth_career", "daily_banter"],
      intimacyPace: "clear_confirm",
      name: "许明川",
      age: 27,
      birthYear: 1998,
      birthMonth: 4,
      faceArchetype: "sunny_bright",
      faceVec: [0.52, 0.56, 0.65, 0.91],
      city: "武汉",
      zodiac: "白羊",
      mbti: "ISFJ",
      blood: "A",
      shareResp: "solve_action",
      replyRhythm: "voice_meet",
      upsetSignal: "direct_say",
      peerPrefs: { preferNonSmoke: true, preferShare: ["emote_first", "solve_action"], dislikeReply: ["vibe_async"], dislikeUpset: ["soft_hint"] },
      industry: "medical",
      smoking: "never",
      drinking: "never",
      pets: "love_none",
      diets: ["fit_low_carb", "clean"],
      careerLabel: "运动康复治疗师",
      timeSlots: ["wk_day", "wk_eve", "wknd_day"],
      hobbies: ["sports", "outdoor", "cook", "roadtrip"],
      redlineHits: [],
      trustScore: 95,
      verified: "3张正脸核验 · 执业认证",
      avatarChar: "川",
      avatarBg: "#4c788a",
      filmGradient: "linear-gradient(135deg, #1b2f3b 0%, #446f82 52%, #c9b594 100%)",
      filmIcon: "🏃 · ⛰️",
      filmStamp: "真人实拍 · 东湖清晨 10 公里跑道",
      filmCaption: "专治打工人的肩颈腰酸，早睡早起靠谱行动派",
      humanTopics: [
        { tag: "🩺 肩颈", text: "打工人看到运动康复师两眼放光！天天低头敲键盘肩颈硬得像石头咋救哈哈" },
        { tag: "🏃 跑步", text: "东湖清晨跑步空气肯定绝了，你一般跑几公里，配速卷不卷呀？" },
        { tag: "🥑 轻食", text: "平时控糖吃得这么自律，周末出去约饭会不会陪吃顿火锅放纵一下？" },
        { tag: "⛰️ 徒步", text: "武汉周边有没有适合新手周末半天往返、风景又好看的轻徒步路线？" }
      ],
      humanReplies: [
        "哈哈教你两个工位上一分钟就能做的拉伸动作，坚持一周脖子就能轻松一大截",
        "不卷不卷，我平时慢跑六七公里出出汗就收工，周末跑完还能顺路买个热干面",
        "当然会！平时吃干净点就是为了周末陪喜欢的人放开吃顿火锅烤肉啊哈哈",
        "木兰山后山和江夏八分山都不累，傍晚登顶吹风看日落特别舒服"
      ],
      dateBlueprints: [
        { title: "公园轻徒步 / 散步 ＋ 高蛋白健康大餐", spot: "江滩/东湖附近口碑餐厅", cost: "人均 ¥130 · 清爽有活力", roleSplit: "明川提前看天气定好轻松路线，贴心周到不催促" }
      ],
      peerCalibFeedback: "对方匿名回执：特别稳重细心，说话实诚让人很有安全感。",
      prechatScript: [
        { side: "A", text: "哈喽，运动康复师也太加分了吧，我们这种天天坐电脑前的打工人最需要了哈哈" },
        { side: "B", text: "哈哈平时帮人松解肩颈习惯了，见面顺手教你两个办公室拉伸小动作" },
        { side: "A", text: "看你作息这么规律还不抽烟不喝酒，生活自律得让人佩服" },
        { side: "B", text: "习惯了早睡早起精力好，不过周末陪朋友吃顿好的也完全不扫兴" },
        { side: "A", text: "挺实在的，周末白天天气好一起去江边走走吃个午饭？" },
        { side: "B", text: "好呀，我提前看好哪家餐厅不排队！" }
      ],
      report: {
        topics: [
          "不抽烟滴酒不沾，早睡早起极度靠谱",
          "细心周到、遇事冷静沟通不冷战",
          "同城且奔着长期稳定关系认真了解"
        ],
        risk: "线上话相对精炼实在，见面聊反而特别真诚加分。"
      },
      debate: {
        topic: "放假两天更想怎么安排？",
        optA: "一天出门户外吸氧，一天在家好好睡懒觉",
        optB: "两天都松弛待在城里吃吃喝喝看电影"
      }
    }
  ],

  buddyTasks: [
    { id: "bt1", type: "🍚 探店饭局", cat: "饭", title: "周末口碑小馆轻约会局", mode: "线下公共场所 · 实名安全包", members: "双人/4人小局", time: "本周六 12:30" },
    { id: "bt2", type: "🏛️ 逛展局", cat: "逛展", title: "下午 2 小时安静逛展 ＋ 手冲咖啡", mode: "线下公共场所 · 轻松零尴尬", members: "双人轻约会", time: "本周日 14:30" },
    { id: "bt3", type: "🌿 落日漫步", cat: "漫步", title: "江边/公园落日 5km 慢走闲聊", mode: "线下公共场所 · 行程可共享", members: "双人轻约会", time: "本周六 17:00" },
    { id: "bt4", type: "🎬 同步观影", cat: "观影", title: "周中晚同步看部好电影 ＋ 语音复盘", mode: "线上零压力约会", members: "双人线上局", time: "周中晚 21:00" }
  ]
};


