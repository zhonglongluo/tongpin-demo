// 「同频」v4 匹配引擎数据：
// 1. 意图分轨三大主引擎：职场搞钱(盖洛普优势) / 深度精神共鸣(九型人格·副型版) / 纯理性筛同类(大五人格 OCEAN)
// 2. 6 大反伪装高信度题型：前置红线一票否决 / 强场景两难权衡 / 历史行为溯源 / 有限筹码强制分配 / 异位双标交叉验证 / 中性模糊场景归因
// 3. 保留 v3 非对称化学反应矩阵：IP 属地 + 档期重合 + 12星座Top3 + 16型MBTI认知互补 + 血型选填 + 跨职业 + 爱好1+1>2咬合
// 4. 交互后双向匿名动态校准（后验修正静态先验权重）

window.TONGPIN_MATRICES = {
  // ===== 意图分轨主引擎配置 =====
  intents: {
    career_growth: {
      id: "career_growth",
      short: "职场/搞钱/成长搭子",
      badge: "🚀 盖洛普优势主引擎",
      engineName: "盖洛普优势（CliftonStrengths 4领域）",
      desc: "按战略思维×执行力×影响力×关系建立的黄金互补配对，专为高质量职场交流、副业合伙与成长打卡打造。"
    },
    soul_resonance: {
      id: "soul_resonance",
      short: "深度精神共鸣",
      badge: "🌌 九型副型主引擎",
      engineName: "九型人格 · 副型版（SP自保 / SX一对一 / SO社交）",
      desc: "直击底层情绪需求、亲密浓度与灵魂边界，精准避开“聊得热闹但走不进内心”的浅层消耗。"
    },
    rational_tribe: {
      id: "rational_tribe",
      short: "纯理性社交·快筛同类",
      badge: "📐 大五客观主引擎",
      engineName: "大五人格（Big Five OCEAN 量化模型）",
      desc: "去玄学、零歧义，基于开放性/尽责性/情绪稳定性等客观向量距离，最快速度筛出认知同频的理性同类。"
    }
  },

  // ===== 引擎 A：盖洛普优势 4 大领域互补矩阵 =====
  gallupDomains: {
    strat: { id: "strat", label: "🧠 战略思维", detail: "战略 / 分析 / 前瞻 / 学习", short: "定方向·破局" },
    exec:  { id: "exec",  label: "⚙️ 执行力",   detail: "统筹 / 责任 / 专注 / 成就", short: "强落地·交付" },
    infl:  { id: "infl",  label: "📣 影响力",   detail: "行动 / 沟通 / 追求 / 取悦", short: "拿资源·破圈" },
    rel:   { id: "rel",   label: "🤝 关系建立", detail: "共情 / 个别 / 伯乐 / 交往", short: "聚人心·稳盘" }
  },
  gallupScore(a, b) {
    const pair = [a, b].sort().join("_");
    const map = {
      exec_strat: { score: 22, tag: "盖洛普黄金闭环", why: "战略思维定方向 × 执行力强落地，搞钱/做项目天然互补" },
      exec_infl:  { score: 20, tag: "盖洛普增长交付", why: "影响力对外破圈拿资源 × 执行力稳健交付，效率极高" },
      infl_strat: { score: 18, tag: "盖洛普商业奇谋", why: "深度战略洞察 × 强势能放大，一聊商业和趋势就火花四溅" },
      rel_strat:  { score: 17, tag: "盖洛普长期合伙", why: "高深度认知 × 高信任关系粘合，适合长周期并肩成长" },
      exec_rel:   { score: 16, tag: "盖洛普稳态推进", why: "靠谱落地 × 温暖协作，互相托底零内耗" },
      infl_rel:   { score: 15, tag: "盖洛普人脉共振", why: "外向破冰 × 细腻维系，组局与拓展圈层极其合拍" }
    };
    if (map[pair]) return map[pair];
    return { score: 12, tag: "盖洛普同域共振", why: "同领域优势高频同频，交流无翻译成本（建议项目分工时补足另一侧）" };
  },

  // ===== 引擎 B：九型人格 · 副型版（SP自保 / SX一对一 / SO社交）=====
  enneagramSubtypes: {
    "5_SP": { id: "5_SP", label: "5号·自保SP", core: "5", sub: "SP", desc: "独处深思、边界极清晰、拒绝无意义消耗" },
    "4_SX": { id: "4_SX", label: "4号·一对一SX", core: "4", sub: "SX", desc: "高浓度真实共鸣、厌恶敷衍、渴望灵魂被看见" },
    "9_SX": { id: "9_SX", label: "9号·一对一SX", core: "9", sub: "SX", desc: "温和治愈、深层融合、能稳稳接住对方情绪" },
    "1_SP": { id: "1_SP", label: "1号·自保SP", core: "1", sub: "SP", desc: "内在秩序感强、克制守诺、用行动表达在乎" },
    "8_SX": { id: "8_SX", label: "8号·一对一SX", core: "8", sub: "SX", desc: "生命力炽热、直给坦荡、极度看重忠诚与坦诚" },
    "7_SO": { id: "7_SO", label: "7号·社交SO", core: "7", sub: "SO", desc: "精神丰沛有趣、擅长把日子过出新意与松弛感" }
  },
  enneagramScore(aId, bId) {
    const a = this.enneagramSubtypes[aId] || this.enneagramSubtypes["5_SP"];
    const b = this.enneagramSubtypes[bId] || this.enneagramSubtypes["9_SX"];
    const cores = [a.core, b.core].sort().join("_");
    const coreMap = {
      "4_5": "5号深邃洞察 × 4号真实浓度，最易聊进彼此最深的精神内核",
      "5_9": "5号清醒边界 × 9号温和包容，零压迫感的深度松弛共鸣",
      "1_5": "1号内在秩序 × 5号理性思辨，高纯度精神自律同盟",
      "4_9": "4号敏感炙热被 9号稳态温柔接住，高情绪治愈力",
      "8_9": "8号直给力量 × 9号沉静柔和，经典张力与安全感互补",
      "1_7": "1号沉稳锚点 × 7号鲜活探索，把生活过得既靠谱又有趣",
      "4_8": "8号坦荡直给 × 4号极致真实，拒绝一切虚伪客套",
      "5_7": "5号深度沉淀 × 7号脑洞飞跃，思维广度与深度双赢"
    };
    let score = coreMap[cores] ? 15 : 10;
    let subNote = "";
    if (a.sub === "SX" && b.sub === "SX") {
      score += 7;
      subNote = "双 SX(一对一) 副型：高频专注投入，最戳内核";
    } else if ((a.sub === "SP" && b.sub === "SX") || (a.sub === "SX" && b.sub === "SP")) {
      score += 6;
      subNote = "SP(自保) × SX(一对一)：给足边界又保留深度浓度";
    } else if (a.sub === "SP" && b.sub === "SP") {
      score += 5;
      subNote = "双 SP(自保) 副型：彼此尊重独处与生活节律，久处不累";
    } else {
      score += 4;
      subNote = `${a.sub} × ${b.sub} 副型互补：内外视野均衡切换`;
    }
    const baseWhy = coreMap[cores] || `${a.label} × ${b.label} 核心视角互映，可展开深层对话`;
    return { score, tag: `九型 ${a.label.slice(0,2)}×${b.label.slice(0,2)}`, why: `${baseWhy}；${subNote}` };
  },

  // ===== 引擎 C：大五人格（Big Five OCEAN）客观量化距离 =====
  bigFiveScore(userOCEAN, candOCEAN) {
    // 各维度 1..5，计算加权欧氏相似度（客观无歧义）
    const keys = ["O", "C", "E", "A", "S"]; // S = 情绪稳定性 (6 - N)
    let sumSq = 0;
    keys.forEach((k) => {
      const diff = (userOCEAN[k] || 3.5) - (candOCEAN[k] || 3.5);
      sumSq += diff * diff;
    });
    const dist = Math.sqrt(sumSq); // 理论范围 0 ~ 8.94
    const simPct = Math.max(52, Math.min(99, Math.round(100 - dist * 11.5)));
    const score = Math.round(((simPct - 50) / 50) * 22);
    const aligned = [];
    if (Math.abs((userOCEAN.O || 3.5) - candOCEAN.O) <= 1) aligned.push("开放性(O)");
    if (Math.abs((userOCEAN.C || 3.5) - candOCEAN.C) <= 1) aligned.push("尽责性(C)");
    if (Math.abs((userOCEAN.S || 3.5) - candOCEAN.S) <= 1) aligned.push("情绪稳定性(S)");
    return {
      score,
      simPct,
      tag: `大五同类 ${simPct}%`,
      why: `OCEAN 客观向量高吻合（${aligned.length ? aligned.join(" / ") + "高度对齐" : "综合距离接近"}），沟通无歧义`
    };
  },

  // ===== 反伪装校验 1：异位双标交叉验证算法 =====
  doubleStandardScore(selfReply, peerTol) {
    // selfReply: fast(0) / batch(1) / mood(2)
    // peerTol: chill(2) / uneasy(1) / turnoff(0)
    // 如果自己慢(2)但要求对方不能慢(0)，产生严重双标差值！
    const selfLen = { fast: 0, batch: 1, mood: 2 }[selfReply] ?? 1;
    const peerStrict = { chill: 0, uneasy: 1, turnoff: 2 }[peerTol] ?? 0;
    const asym = selfLen + peerStrict - 1; // >=2 表示“宽以律己、严以待人”
    if (selfLen === 2 && peerStrict === 2) {
      return {
        level: "high_gap",
        bonus: -8,
        label: "⚠️ 异位双标差值高",
        desc: "你对自己偏「看心情隔天回」，但对对方 4-8h 慢回会「直接下头」——算法已静默记录期望差，并优先为你匹配快响应高耐受型"
      };
    }
    if ((selfLen === 2 && peerStrict === 1) || (selfLen === 1 && peerStrict === 2)) {
      return {
        level: "mid_gap",
        bonus: -3,
        label: "⚖️ 轻度期望不对称",
        desc: "你对对方的响应期待略高于自己的回复节奏，建联时建议提前对齐彼此忙碌时段"
      };
    }
    return {
      level: "aligned",
      bonus: 6,
      label: "✅ 期望双标校验一致",
      desc: "要求自己与要求对方高度对称，关系中极少因“回复速度”爆发无谓内耗"
    };
  },

  // ===== 反伪装校验 2：中性模糊归因 -> 真实依恋修复分 =====
  attributionScore(userAttr, candAttr) {
    // objective(安全客观) / rule_deduct(规则效率) / self_blame(焦虑归因) / withdraw(回避防御)
    if (userAttr === "objective" && candAttr === "objective") {
      return { bonus: 12, tag: "双安全客观归因", why: "面对突发变动不脑补不冷战，冲突修复成本最低" };
    }
    if ((userAttr === "self_blame" && candAttr === "withdraw") || (userAttr === "withdraw" && candAttr === "self_blame")) {
      return { bonus: -12, tag: "⚠️ 焦虑×回避陷阱", why: "模糊场景归因检测出经典“追逐-逃避”死循环，算法已主动降权预警" };
    }
    if (userAttr === "rule_deduct" && candAttr === "rule_deduct") {
      return { bonus: 10, tag: "双规则契约归因", why: "双方都重视提前说明与给备选方案，边界清晰零猜忌" };
    }
    if (userAttr === "objective" || candAttr === "objective") {
      return { bonus: 7, tag: "稳态客观托底", why: "一方的客观归因能有效化解模糊场景下的误会" };
    }
    return { bonus: 3, tag: "归因节奏需对齐", why: "突发变动时建议提前多写一句原因与备选时间" };
  },

  // ===== v3 经典非对称矩阵（全部完整保留）=====
  zodiacTop3: {
    "白羊": { top: ["狮子", "射手", "水瓶"], why: "火象共振或风火助燃，直爽不拖泥带水" },
    "金牛": { top: ["处女", "摩羯", "巨蟹"], why: "土象踏实或水土滋养，慢热但极其稳定" },
    "双子": { top: ["天秤", "水瓶", "白羊"], why: "风象高频同频，聊一宿都不冷场" },
    "巨蟹": { top: ["天蝎", "双鱼", "金牛"], why: "水象深层共情，极强情绪安全感" },
    "狮子": { top: ["射手", "白羊", "天秤"], why: "热情大方与优雅审美互补，互相捧场" },
    "处女": { top: ["摩羯", "金牛", "天蝎"], why: "高标准与深度理性契合，细节控懂细节控" },
    "天秤": { top: ["水瓶", "双子", "狮子"], why: "审美与松弛感双在线，社交舒适度极高" },
    "天蝎": { top: ["巨蟹", "双鱼", "摩羯"], why: "灵魂深度与极高忠诚度，拒绝浅层敷衍" },
    "射手": { top: ["白羊", "狮子", "水瓶"], why: "自由感与探索欲同频，给足彼此呼吸空间" },
    "摩羯": { top: ["金牛", "处女", "天蝎"], why: "长期主义与现实底盘极稳，靠谱天花板" },
    "水瓶": { top: ["双子", "天秤", "射手"], why: "脑洞与边界感双重合，精神独立不粘人" },
    "双鱼": { top: ["天蝎", "巨蟹", "金牛"], why: "温柔敏感被稳稳接住，细腻又踏实" }
  },

  mbtiGolden: {
    "INTJ": { top: ["ENFP", "ENTP", "INFJ"], why: "Ni×Ne 思维闪电：系统战略遇见鲜活脑洞" },
    "INTP": { top: ["ENTJ", "ENFJ", "INFJ"], why: "Ti×Te 互补：概念天才遇见清晰落地力" },
    "ENTJ": { top: ["INFP", "INTP", "ENFP"], why: "果断执行力 × 细腻价值与深度思考" },
    "ENTP": { top: ["INFJ", "INTJ", "ISFJ"], why: "发散创意被深邃洞察稳稳接住" },
    "INFJ": { top: ["ENFP", "ENTP", "INTJ"], why: "高敏感深度共鸣，灵魂级懂彼此" },
    "INFP": { top: ["ENFJ", "ENTJ", "INFJ"], why: "Fi×Fe 温暖护航：内心世界被温柔看见" },
    "ENFJ": { top: ["INFP", "ISFP", "INTP"], why: "外向温度 × 内在真诚，天然双向奔赴" },
    "ENFP": { top: ["INFJ", "INTJ", "ISTJ"], why: "探索热忱 × 沉稳底盘，一灵一稳" },
    "ISTJ": { top: ["ESFP", "ESTP", "ENFP"], why: "秩序靠谱 × 鲜活松弛，日常极度互补" },
    "ISFJ": { top: ["ESFP", "ESTP", "ENTP"], why: "细心照顾 × 乐观行动，相处极有烟火气" },
    "ESTJ": { top: ["ISFP", "ISTP", "INFP"], why: "高效规划 × 灵活随性，刚柔并济" },
    "ESFJ": { top: ["ISFP", "ISTP", "INFP"], why: "温暖表达 × 冷静实干，节奏刚刚好" },
    "ISTP": { top: ["ESFJ", "ESTJ", "ENFJ"], why: "酷感动手派 × 温暖组织力，不内耗" },
    "ISFP": { top: ["ENFJ", "ESFJ", "ESTJ"], why: "审美治愈力 × 坚定引导感，温柔契合" },
    "ESTP": { top: ["ISFJ", "ISTJ", "INFJ"], why: "当下行动派 × 稳健守望者，一动一静" },
    "ESFP": { top: ["ISFJ", "ISTJ", "INTJ"], why: "把生活过热乎 × 给足安全底盘" }
  },

  bloodMatch: {
    "A": { top: ["O", "A"], why: "A型细腻谨慎 × O型豁达果断，天然减压组合" },
    "B": { top: ["AB", "B", "O"], why: "B型自由随性 × AB/O型包容不设限，相处轻松" },
    "O": { top: ["A", "AB"], why: "O型直爽主见 × A/AB型细致周全，节奏互补" },
    "AB": { top: ["B", "AB", "A"], why: "AB型理性多面 × B/AB型同频不纠结，懂你的跳跃" }
  },

  careerSynergy: {
    "finance_law": { best: ["creative_indie", "tech_ai", "acad_edu"], why: "金融/法务的理性底盘 × 创意/科技的新鲜视野，下班彻底跳出工作焦虑" },
    "tech_ai": { best: ["creative_indie", "finance_law", "ops_biz"], why: "技术实现力 × 审美/商业洞察，聊天与折腾副业都是黄金搭档" },
    "creative_indie": { best: ["finance_law", "tech_ai", "shift_med"], why: "弹性时间与松弛审美，完美兜底高压/规律岗位的精力波动" },
    "acad_edu": { best: ["tech_ai", "finance_law", "creative_indie"], why: "深度思辨底色 × 现实商业/科技视角，碰撞出极高聊天密度" },
    "ops_biz": { best: ["tech_ai", "acad_edu", "creative_indie"], why: "强沟通执行力 × 深度专注型思维，动静互补" },
    "shift_med": { best: ["creative_indie", "tech_ai", "acad_edu"], why: "高压专业岗 × 弹性时间/理解力强的伴侣，不因加班产生愧疚" }
  },

  hobbySynergies: [
    { a: "photo", b: "exhibit_walk", label: "📸 摄影 × 🏛️ 看展漫步", why: "一个擅长发现城市光影，一个热衷漫步看展，出门自带大片" },
    { a: "cook", b: "food_drink", label: "🍳 爱下厨 × 🥃 探店微醺", why: "一个懂做菜一个懂挑酒选馆子，天生饭搭子" },
    { a: "sports", b: "food_drink", label: "⚽ 体育观赛 × 🥃 微醺夜宵", why: "看欧冠/温网/电竞配一杯精酿或小食，快乐翻倍" },
    { a: "ai_tech", b: "reading_hist", label: "💻 AI/数码 × 📚 历史商业", why: "前沿技术视角 × 历史人文周期，聊天信息密度拉满" },
    { a: "music_pod", b: "exhibit_walk", label: "🎧 冷门歌单/播客 × 🏛️ 城游散步", why: "共享一副耳机走完一条老街，社恐最舒服的破冰" },
    { a: "outdoor", b: "photo", label: "🏃 徒步骑行 × 📸 摄影记录", why: "一起去自然里充电，还能把风景和状态定格下来" }
  ]
};

window.TONGPIN_DEMO = {
  cities: ["武汉", "北京", "上海", "成都", "杭州", "深圳"],

  timeSlots: [
    { id: "wk_eve", label: "周中晚 20-23点" },
    { id: "late_night", label: "深夜 23-02点" },
    { id: "wknd_day", label: "周末白天" },
    { id: "wknd_eve", label: "周末晚间" },
    { id: "flex", label: "午休/弹性随时" }
  ],

  // 前置红线一票否决（命中直接从主推荐池隔离）
  redlines: [
    { id: "no_smoke", label: "🚬 绝不接受抽烟/二手烟" },
    { id: "no_flake", label: "👻 绝不容忍临时放鸽子/失联" },
    { id: "no_phone", label: "📵 见面全程低头刷手机/回工作" },
    { id: "no_preachy", label: "🗣️ 极端爹味说教/情绪垃圾桶" },
    { id: "no_unfair_split", label: "💸 消费观失衡/理所当然占便宜" }
  ],

  careers: [
    { id: "finance_law", label: "金融 / 法务 / 咨询" },
    { id: "tech_ai", label: "互联网 / AI / 研发" },
    { id: "creative_indie", label: "设计 / 内容 / 自由职业" },
    { id: "acad_edu", label: "高校 / 科研 / 教育" },
    { id: "ops_biz", label: "产品 / 商业 / 创业" },
    { id: "shift_med", label: "医疗 / 工程 / 轮班专业岗" }
  ],

  hobbies: [
    { id: "sports", label: "⚽ 体育观赛/电竞" },
    { id: "food_drink", label: "🥃 探店/精酿微醺" },
    { id: "reading_hist", label: "📚 历史/商业/思辨" },
    { id: "exhibit_walk", label: "🏛️ 看展/老城漫步" },
    { id: "photo", label: "📸 摄影/电影" },
    { id: "cook", label: "🍳 爱下厨/咖啡" },
    { id: "ai_tech", label: "💻 AI/数码折腾" },
    { id: "music_pod", label: "🎧 冷门歌单/播客" },
    { id: "outdoor", label: "🏃 跑步/骑行/徒步" }
  ],

  // 有限筹码 5 维度（总预算 10 枚筹码，强制权衡！）
  chipDims: [
    { id: "growth", label: "🚀 认知深度 / 搞钱执行" },
    { id: "empathy", label: "🫶 情绪稳态 / 精神共鸣" },
    { id: "reliable", label: "⏰ 靠谱守时 / 低内耗" },
    { id: "vibe", label: "✨ 审美趣味 / 玩到一起" },
    { id: "boundary", label: "🛡️ 独立边界 / 互不捆绑" }
  ],

  // Step 3 & Step 5 反伪装题库
  tradeoffQuestions: {
    promise: {
      title: "【强场景两难权衡 1/2】周五加班到电量剩 15%，但早已和超投机搭子约好限量小酒馆/闭门分享，你真实会选？",
      opts: [
        { val: "keep_promise", text: "🤝 守约赴局：哪怕很累也到场，信用与稀有局优先" },
        { val: "honest_reschedule", text: "🌿 坦诚改期：宁可提前说清改约，也要用 100% 状态见面" }
      ]
    },
    imperfection: {
      title: "【强场景两难权衡 2/2】相处中必须接受一种不完美，你选？",
      opts: [
        { val: "logic_over_warmth", text: "⚙️ 逻辑极强、靠谱落地，但嘴笨不太会哄人" },
        { val: "warmth_over_order", text: "🫶 情绪价值拉满、极其共情，但偶尔忘事或拖延" }
      ]
    }
  },

  pastBehaviorQuestion: {
    title: "【历史行为溯源】回想过去 6 个月，你实际和别人断联/淡掉最真实的一次原因？",
    opts: [
      { val: "no_offline", text: "💬 聊了很久停在表面客套，始终没约出线下" },
      { val: "emo_drain", text: "🌀 对方情绪反复或总要我猜心思，实在太内耗" },
      { val: "trust_break", text: "🚧 靠谱度或边界感翻车（爽约 / 敷衍 / 越界打听）" },
      { val: "busy_fade", text: "⏳ 单纯双方工作太忙精力被吸干，自然淡掉" }
    ]
  },

  // 双标交叉验证（A 埋在 Step 3，B 埋在 Step 5，异位埋点防作弊！）
  doubleStandardA: {
    title: "【回复节律】平时微信上，你自己对刚认识但有好感的人，真实回复节奏是？",
    opts: [
      { val: "fast", text: "⚡ 看到就回（基本 15 分钟内）" },
      { val: "batch", text: "📦 忙完手头事集中认真回（2–4 小时）" },
      { val: "mood", text: "🌙 看精力状态，有时隔半天或隔天回" }
    ]
  },
  doubleStandardB: {
    title: "【期望校验】如果对方经常隔 4–8 小时才认真回你一条消息，你的真实体感？",
    opts: [
      { val: "chill", text: "😌 完全 OK，各忙各的反而没压迫感" },
      { val: "uneasy", text: "💭 会有点不安，怀疑对方其实没兴趣" },
      { val: "turnoff", text: "🚫 直接下头，觉得对方不够重视这段关系" }
    ]
  },

  ambiguousAttribution: {
    title: "【中性模糊归因】约好周六 15:00 见面，当天 12:00 对方只发来一句「今天临时出了点状况，可能要改天了，不好意思。」无额外解释，你第一秒直觉归因是？",
    opts: [
      { val: "objective", text: "🌿 大概率真有急事，先回“处理要紧”，看后续是否主动重约" },
      { val: "rule_deduct", text: "📐 不解释原因＋不给备选时间＝缺乏诚意，心里直接扣靠谱分" },
      { val: "self_blame", text: "🔥 是不是昨晚哪句话没聊好，对方在找借口冷处理？" },
      { val: "withdraw", text: "🧊 正好省得社交，顺势把这段关系降级放一边" }
    ]
  },

  sharedDisgustQuestion: {
    title: "【共同雷点】最让你瞬间下头的小事（心理学：共同厌恶亲近快 3 倍）？",
    opts: [
      { val: "voice_60s", text: "🔇 动不动连发 5 条 60 秒语音方阵" },
      { val: "phone_date", text: "📱 吃饭全程低头刷手机敷衍嗯嗯" },
      { val: "preachy", text: "🙄 刚认识就爱居高临下当人生导师说教" },
      { val: "late_silent", text: "⏰ 迟到半小时还不提前吱一声" }
    ]
  },

  candidates: [
    {
      id: "c1",
      name: "清禾",
      city: "武汉",
      zodiac: "巨蟹",
      mbti: "ENFP",
      blood: "A",
      career: "creative_indie",
      careerLabel: "设计 / 自由职业",
      // 三轨心理档案
      gallup: "rel",
      gallupTop: "关系建立（共情 / 审美 / 伯乐）",
      enneagram: "9_SX",
      bigFive: { O: 4.6, C: 3.6, E: 3.9, A: 4.7, S: 4.4 },
      // 筹码 5 维客观画像 (0-10)
      scores: { growth: 7.4, empathy: 9.5, reliable: 8.6, vibe: 9.6, boundary: 8.8 },
      // 反伪装题画像
      tradeoff_promise: "honest_reschedule",
      tradeoff_imperfection: "warmth_over_order",
      past_drift: "emo_drain",
      ambig_attr: "objective",
      self_reply: "batch",
      redlineHits: [], // 无红线命中
      timeSlots: ["wk_eve", "wknd_day", "flex"],
      hobbies: ["exhibit_walk", "photo", "music_pod", "food_drink"],
      shared_disgust: "voice_60s",
      trustScore: 93,
      verified: "校友核验通过",
      avatarChar: "禾",
      avatarBg: "#5a9b8b",
      peerCalibFeedback: "对方匿名反馈：节奏非常舒服、边界感极佳，且完全没有敷衍感，愿意继续深聊/约展。",
      prechatScript: [
        { side: "A", text: "看到我们不仅在九型副型和筹码权重上高度贴合，连“共同雷点”都选了讨厌 60 秒语音方阵！" },
        { side: "B", text: "哈哈哈对！我最怕情绪内耗和强行尬聊，你那种客观归因的边界感让我特别安心。" },
        { side: "A", text: "而且我们周中晚和周末白天都有空，不会像以前聊得来却永远凑不上档期。" },
        { side: "B", text: "我做设计时间挺弹性的，看展、拍照或者约安静的咖啡馆都很顺手。" },
        { side: "B", text: "顺便问一下，你具体在哪个公司上班、年薪多少呀？", blocked: true, safeText: "【输出层防套话拦截已生效】系统阻断了具体公司与薪资探测，仅保留行业大类与矩阵结果。" },
        { side: "A", text: "哈哈保护隐私挺好。要是临时真有突发状况，提前说一声改期我也完全理解。" },
        { side: "B", text: "双安全客观归因太加分了！完全避开了那种猜来猜去的消耗。" },
        { side: "A", text: "先验匹配和沟通体感都很稳，周末白天可以直接约个轻量小局！" }
      ],
      report: {
        topics: [
          "九型 9号·SX 高情绪稳态 + 爱好场景咬合（逛展/摄影/探店）",
          "共同讨厌“60 秒语音方阵”与反情绪内耗的生活边界",
          "周中晚 & 周末白天高重合档期的轻量线下活动"
        ],
        risk: "如果两难权衡里你偏“无论多累必守约”、对方偏“宁可改期也要满分状态”，提前约定提前 3 小时沟通即可零摩擦。"
      },
      debate: {
        topic: "收到 59 秒语音方阵时，你会？",
        optA: "先转文字看重点，绝不外放",
        optB: "礼貌回一句“现在不方便听语音，文字说吧”"
      }
    },
    {
      id: "c2",
      name: "顾言",
      city: "武汉",
      zodiac: "摩羯",
      mbti: "ENTP",
      blood: "O",
      career: "tech_ai",
      careerLabel: "互联网 / AI 研发",
      gallup: "exec",
      gallupTop: "执行力（专注 / 责任 / 统筹）",
      enneagram: "5_SP",
      bigFive: { O: 4.8, C: 4.5, E: 3.4, A: 3.6, S: 4.5 },
      scores: { growth: 9.7, empathy: 7.5, reliable: 9.3, vibe: 8.4, boundary: 9.2 },
      tradeoff_promise: "keep_promise",
      tradeoff_imperfection: "logic_over_warmth",
      past_drift: "no_offline",
      ambig_attr: "rule_deduct",
      self_reply: "batch",
      redlineHits: [],
      timeSlots: ["wk_eve", "late_night", "wknd_eve"],
      hobbies: ["ai_tech", "sports", "food_drink", "reading_hist"],
      shared_disgust: "preachy",
      trustScore: 92,
      verified: "校友 + 职业核验",
      avatarChar: "顾",
      avatarBg: "#6b8fb5",
      peerCalibFeedback: "对方匿名反馈：信息密度极高、不废话且靠谱，非常期待做成长/项目搭子或一起看球。",
      prechatScript: [
        { side: "A", text: "哈喽！盖洛普优势和大五向量都把我们算成高契合搭档——一个定方向一个强落地，信息密度拉满。" },
        { side: "B", text: "我也看到了！最爽的是双方都选了“宁要逻辑靠谱也不要光会哄人”，而且都反感居高临下说教。" },
        { side: "A", text: "你也是周中晚和周末晚间最容易在线对吧？" },
        { side: "B", text: "对，晚上效率最高，平时折腾 AI 工具、看球赛、聊商业史或者喝杯精酿。" },
        { side: "B", text: "今晚十一点直接来我家附近私人小酒馆见一面吧？", blocked: true, safeText: "【AI 分身四禁拦截已生效】阻断违规“诱导非公共场所见面”语句，仅允许公共场所搭子局。" },
        { side: "A", text: "先站内聊透，周末约个公开咖啡馆或球赛观赛局更靠谱。" },
        { side: "B", text: "完全同意，契约感与边界清晰比盲目热情重要多了。" },
        { side: "A", text: "思维碰撞感和靠谱度都很强，推荐直接进入 3 轮破冰！" }
      ],
      report: {
        topics: [
          "盖洛普「执行力×战略思维」黄金闭环，适合深度业务/副业/成长拆解",
          "AI/数码折腾 × 历史商业周期 + 体育观赛 × 微醺夜宵双咬合",
          "高尽责性(C) + 规则契约型归因，拒绝糊弄与说教"
        ],
        risk: "对方偏理性直给、不擅长过度情绪安抚；若你的筹码里“情绪共鸣”占比极高，建议先从共同兴趣局切入。"
      },
      debate: {
        topic: "合作/结伴做事时，更能忍受哪种队友？",
        optA: "话少嘴笨，但每件事都提前半小时交付",
        optB: "情绪价值满分，但偶尔踩点甚至忘事"
      }
    },
    {
      id: "c3",
      name: "知夏",
      city: "北京",
      zodiac: "水瓶",
      mbti: "INFJ",
      blood: "AB",
      career: "finance_law",
      careerLabel: "金融 / 法务专业",
      gallup: "strat",
      gallupTop: "战略思维（分析 / 战略 / 前瞻）",
      enneagram: "1_SP",
      bigFive: { O: 4.3, C: 4.8, E: 2.9, A: 4.1, S: 4.6 },
      scores: { growth: 9.2, empathy: 8.6, reliable: 9.6, vibe: 8.3, boundary: 9.5 },
      tradeoff_promise: "keep_promise",
      tradeoff_imperfection: "logic_over_warmth",
      past_drift: "trust_break",
      ambig_attr: "objective",
      self_reply: "batch",
      redlineHits: [],
      timeSlots: ["wk_eve", "wknd_day"],
      hobbies: ["reading_hist", "cook", "exhibit_walk", "outdoor"],
      shared_disgust: "phone_date",
      trustScore: 94,
      verified: "实名 + 职业核验",
      avatarChar: "夏",
      avatarBg: "#c89b7b",
      peerCalibFeedback: "对方匿名反馈：非常欣赏你的分寸感与真诚度，交流像老朋友一样不费力。",
      prechatScript: [
        { side: "A", text: "看到我们不仅命中了大五高尽责/高稳态同类，而且都极度反感面对面吃饭全程刷手机！" },
        { side: "B", text: "真的，既然专门腾出时间见面，专心听对方说话是最基本的尊重。" },
        { side: "A", text: "而且你在盖洛普战略思维和九型 1号·SP 上特别克制靠谱，还喜欢下厨和看展。" },
        { side: "B", text: "平时工作很理性烧脑，周末就想认真做顿饭，或者去博物馆/公园走走彻底回血。" },
        { side: "B", text: "加我微信号 wx_zhixia 吧，站外聊更方便！", blocked: true, safeText: "【反诈三层防线拦截】检测到站外导流微信号，已拦截并提醒先完成站内破冰。" },
        { side: "A", text: "站内破冰完再决定交换联系方式，双方都更安心。" },
        { side: "B", text: "非常认同，期望对称聊起来零压力。" },
        { side: "A", text: "气场极稳且高信度，强烈推荐开启真人对话！" }
      ],
      report: {
        topics: [
          "大五尽责性(C=4.8) + 情绪稳态(S=4.6) 顶配理性同类",
          "爱下厨 × 懂探店微醺的天生饭搭子咬合",
          "同频反感“见面低头刷手机”，极度看重高质量在场感"
        ],
        risk: "如双方目前不在同一 IP 城市，建议先通过线上共读/复盘微任务建立深度信任。"
      },
      debate: {
        topic: "约饭时对方回工作消息超过 15 分钟，你会？",
        optA: "直接温柔提醒：“先忙完，咱改天再专心约”",
        optB: "理解职场突发状况，但心里会默默扣分"
      }
    },
    {
      id: "c4",
      name: "陆沉",
      city: "成都",
      zodiac: "双鱼",
      mbti: "INFP",
      blood: "B",
      career: "acad_edu",
      careerLabel: "高校 / 科研教育",
      gallup: "strat",
      gallupTop: "战略思维（理念 / 思维 / 搜集）",
      enneagram: "4_SX",
      bigFive: { O: 4.9, C: 3.1, E: 2.5, A: 4.2, S: 3.1 },
      scores: { growth: 8.2, empathy: 9.4, reliable: 6.9, vibe: 9.3, boundary: 7.8 },
      tradeoff_promise: "honest_reschedule",
      tradeoff_imperfection: "warmth_over_order",
      past_drift: "busy_fade",
      ambig_attr: "withdraw", // 用于真实演示 焦虑×回避陷阱 检测！
      self_reply: "mood",
      redlineHits: ["no_flake"], // 若用户勾选「绝不容忍临时放鸽子」，算法将实时硬隔离并解释原因！
      redlineReason: { no_flake: "历史行为回溯记录：高压期曾有 2 次临近改期/低电量退缩记录" },
      timeSlots: ["late_night", "wknd_day", "flex"],
      hobbies: ["music_pod", "photo", "outdoor", "cook"],
      shared_disgust: "late_silent",
      trustScore: 86,
      verified: "校友报告核验通过",
      avatarChar: "陆",
      avatarBg: "#8b7ab8",
      peerCalibFeedback: "对方匿名反馈：精神世界非常同频，聊电影和歌单停不下来，希望保持低压力慢热联系。",
      prechatScript: [
        { side: "A", text: "看到我们九型 4号·SX 精神浓度极高，而且都喜欢冷门歌单和胶片摄影！" },
        { side: "B", text: "对呀，在科研环境待久了，最喜欢周末去户外骑行拍胶片，或者深夜听冷门播客。" },
        { side: "A", text: "不过算法提示我，你面对突发状况时偏容易独处退缩，提前说清真的能少很多误会。" },
        { side: "B", text: "是的，我电量低时会需要安静消化一会儿，不是冷暴力，提前对齐预期太重要了。" },
        { side: "B", text: "你家里资产配置怎么样？买房了吗？", blocked: true, safeText: "【输出层防套话拦截已生效】阻断财务隐私试探，保护双方数据安全边界。" },
        { side: "A", text: "还是聊音乐、摄影和最近在读的书更有意思～" },
        { side: "B", text: "哈哈没错！最近发现一首评论才 30 条的后摇，一会儿发给你。" },
        { side: "A", text: "精神浓度极高，适合不赶进度的慢热深聊！" }
      ],
      report: {
        topics: [
          "九型 4号·SX 极致精神共鸣 × 高开放性(O=4.9) 审美同频",
          "冷门独立歌单、胶片摄影与自然户外充电",
          "提前对齐独处缓冲期，避免模糊归因误解"
        ],
        risk: "对方在模糊冲突场景偏「回避防御归因」，且高压力下偶有临时改期；若你是「焦虑归因」或极度介意改期，需谨慎推进。"
      },
      debate: {
        topic: "电量彻底耗尽的周末，你更想？",
        optA: "彻底离线独处一整天，谁也不回",
        optB: "找一个不用说话也能一起发呆的人待着"
      }
    },
    {
      id: "c5",
      name: "周野",
      city: "上海",
      zodiac: "狮子",
      mbti: "ESTP",
      blood: "O",
      career: "ops_biz",
      careerLabel: "产品 / 商业创业",
      gallup: "infl",
      gallupTop: "影响力（行动 / 竞争 / 沟通）",
      enneagram: "8_SX",
      bigFive: { O: 4.4, C: 4.1, E: 4.8, A: 3.4, S: 4.2 },
      scores: { growth: 9.5, empathy: 6.8, reliable: 8.7, vibe: 9.1, boundary: 8.5 },
      tradeoff_promise: "keep_promise",
      tradeoff_imperfection: "logic_over_warmth",
      past_drift: "no_offline",
      ambig_attr: "rule_deduct",
      self_reply: "fast",
      redlineHits: ["no_smoke", "no_phone"], // 演示：聚会偶抽电子烟 / 创业期偶尔看工作消息，勾选红线即秒级隔离！
      redlineReason: {
        no_smoke: "生活习惯标注：社交酒局偶尔抽电子烟（已触发你的「绝不接受抽烟」前置红线）",
        no_phone: "历史匿名校准提示：创业忙碌期约饭偶有接工作电话/回消息（已触发你的「见面刷手机」红线）"
      },
      timeSlots: ["wk_eve", "wknd_eve", "flex"],
      hobbies: ["sports", "food_drink", "ai_tech", "outdoor"],
      shared_disgust: "late_silent",
      trustScore: 89,
      verified: "实名 + 企业核验",
      avatarChar: "野",
      avatarBg: "#c47d5a",
      peerCalibFeedback: "对方匿名反馈：行动力很强、直来直去不绕弯，下次直接约实战项目头脑风暴或球局！",
      prechatScript: [
        { side: "A", text: "哈喽！盖洛普「影响力」搭档直接撞上了——一个破圈拿资源、一个做深度战略或落地。" },
        { side: "B", text: "太爽了！我最受不了光在微信上聊三个月不落地的，能直接约球或拆解商业案例最带劲。" },
        { side: "A", text: "你平时回复节奏挺快的，而且约局守时度高，这点非常省心。" },
        { side: "B", text: "创业习惯了直给高效，有事说事，绝不玩猜心思那套。" },
        { side: "B", text: "来加我私人微信聊聊投资项目吧？", blocked: true, safeText: "【反诈三层防线拦截】检测到站外导流及敏感投资关键词，已阻断并安全提醒。" },
        { side: "A", text: "站内纯聊行业认知和看球就好，不碰金钱和站外引流。" },
        { side: "B", text: "没问题，合规边界清清楚楚！" },
        { side: "A", text: "能量很足、行动力极强，适合作为职场/运动破圈搭子！" }
      ],
      report: {
        topics: [
          "盖洛普「影响力」强行动派 × 战略/执行互补，搞钱成长能量拉满",
          "九型 8号·SX 直给坦荡，零绕弯沟通",
          "体育观赛 × 精酿微醺 × AI 商业实战高能联动"
        ],
        risk: "对方社交酒局偶尔抽电子烟，且创业期偶需处理紧急工作消息；若触发你的硬底线，系统会自动隔离。"
      },
      debate: {
        topic: "认识新搭子后，多久约第一次线下最合理？",
        optA: "聊投机 3 天内直接约一杯咖啡，效率最高",
        optB: "至少站内聊满 1–2 周确认边界再见面"
      }
    }
  ],

  buddyTasks: [
    { id: "bt1", type: "🍚 饭搭子", title: "「爱下厨×懂探店」老城区 4 人口碑小馆局", mode: "线下公共场所 · AI 组局", members: "3/4 人", time: "本周六 12:00" },
    { id: "bt2", type: "📚 学习搭子", title: "盖洛普「战略×执行」周中晚 45 分钟项目共创/共读", mode: "线上双人微任务 · 零社恐", members: "双人任务", time: "今晚 20:30" },
    { id: "bt3", type: "🏃 跑搭子", title: "「摄影×漫步」公园绿道 5km 慢跑 + 随手拍", mode: "线下公共场所 · 配安全包", members: "4/6 人", time: "本周日 08:30" },
    { id: "bt4", type: "🎬 剧搭子", title: "冷门高分纪录片 / 球赛同步观赛微醺局", mode: "线上双人微任务", members: "双人任务", time: "周中晚 21:00" }
  ]
};
