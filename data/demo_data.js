// 「同频」v3 创新匹配引擎数据：
// 1. 零填写 IP 属地 + 有空时间重合矩阵
// 2. 12星座 Top-3 黄金配对矩阵 + 16型 MBTI 荣格认知功能互补矩阵 + 血型可选互补矩阵
// 3. 跨职业生态互补矩阵 + 爱好 1+1>2 场景咬合矩阵
// 4. 心理学实证高区分度题（依恋避坑、共同雷点、50/50 无对错博弈题）

window.TONGPIN_MATRICES = {
  // 12 星座 Top-3 黄金适配表（水×土、火×风经典相位与元素互补）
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

  // 16 型 MBTI 荣格八维认知功能黄金互补表（Golden Pairs，非简单字母相同！）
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

  // 血型趣味互补表（纯自愿选填）
  bloodMatch: {
    "A": { top: ["O", "A"], why: "A型细腻谨慎 × O型豁达果断，天然减压组合" },
    "B": { top: ["AB", "B", "O"], why: "B型自由随性 × AB/O型包容不设限，相处轻松" },
    "O": { top: ["A", "AB"], why: "O型直爽主见 × A/AB型细致周全，节奏互补" },
    "AB": { top: ["B", "AB", "A"], why: "AB型理性多面 × B/AB型同频不纠结，懂你的跳跃" }
  },

  // 职业跨界化学反应矩阵（打破“同行相亲像开周会”）
  careerSynergy: {
    "finance_law": { best: ["creative_indie", "tech_ai", "acad_edu"], why: "金融/法务的理性底盘 × 创意/科技的新鲜视野，下班彻底跳出工作焦虑" },
    "tech_ai": { best: ["creative_indie", "finance_law", "ops_biz"], why: "技术实现力 × 审美/商业洞察，聊天与折腾副业都是黄金搭档" },
    "creative_indie": { best: ["finance_law", "tech_ai", "shift_med"], why: "弹性时间与松弛审美，完美兜底高压/规律岗位的精力波动" },
    "acad_edu": { best: ["tech_ai", "finance_law", "creative_indie"], why: "深度思辨底色 × 现实商业/科技视角，碰撞出极高聊天密度" },
    "ops_biz": { best: ["tech_ai", "acad_edu", "creative_indie"], why: "强沟通执行力 × 深度专注型思维，动静互补" },
    "shift_med": { best: ["creative_indie", "tech_ai", "acad_edu"], why: "高压专业岗 × 弹性时间/理解力强的伴侣，不因加班产生愧疚" }
  },

  // 爱好 1+1>2 场景咬合表（跨爱好联动！）
  hobbySynergies: [
    { a: "photo", b: "exhibit_walk", label: "📸 摄影 × 🏛️ 看展漫步", why: "一个擅长发现城市光影，一个热衷漫步看展，出门自带大片" },
    { a: "cook", b: "food_drink", label: "🍳 爱下厨 × 🥃 探店微醺", why: "一个懂做菜一个懂挑酒选馆子，天生饭搭子" },
    { a: "sports", b: "food_drink", label: "⚽ 体育观赛 × 🥃 微醺夜宵", why: "看欧冠/温网/电竞配一杯精酿或小食，快乐翻倍" },
    { a: "ai_tech", b: "reading_hist", label: "💻 AI/数码 × 📚 历史商业", why: "前沿技术视角 × 历史人文周期，聊天信息密度拉满" },
    { a: "music_pod", b: "exhibit_walk", label: "🎧 冷门歌单/播客 × 🏛️ 城游散步", why: "共享一副耳机走完一条老街，社恐最舒服的破冰" },
    { a: "outdoor", b: "photo", label: "🏃 徒步骑行 × 📸 摄影记录", why: "一起去自然里充电，还能把风景和状态定格下来" }
  ],

  // 依恋修复适配（心理学实证第一关系预测因子：避开焦虑×回避死循环！）
  attachmentScore(a, b) {
    if (a === "secure" && b === "secure") return { bonus: 14, tag: "双安全型修复", why: "冲突修复速度最快，情绪内耗最低" };
    if (a === "secure" || b === "secure") return { bonus: 9, tag: "安全型稳态托底", why: "一方的稳定情绪能有效安抚波动" };
    if ((a === "anxious" && b === "avoidant") || (a === "avoidant" && b === "anxious")) {
      return { bonus: -12, tag: "⚠️ 焦虑×回避预警", why: "心理学经典追逐-逃避陷阱，算法已提前降权并提示沟通边界" };
    }
    return { bonus: 3, tag: "同频情绪节奏", why: "情绪处理节奏一致，需约定冷静时长" };
  }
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

  // 3 道真正 50/50 高区分度反共识题（无政治正确！）
  antiClicheQuestions: [
    {
      id: "travel_split",
      title: "50/50 博弈：去陌生城市玩，你是哪一派？",
      opts: [
        { val: "excel", text: "📋 提前排好路线与评分馆子，讨厌临时瞎逛" },
        { val: "drift", text: "🍃 只订机票酒店，到了随心情乱走迷路也开心" }
      ]
    },
    {
      id: "shared_disgust",
      title: "共同雷点（心理学证明：讨厌同一件事亲近快 3 倍）：最让你瞬间下头的是？",
      opts: [
        { val: "voice_60s", text: "🔇 微信动不动连发 5 条 60 秒语音方阵" },
        { val: "phone_date", text: "📱 面对面吃饭一直低头刷手机敷衍嗯嗯" },
        { val: "preachy", text: "🙄 刚认识就爱居高临下说教当人生导师" },
        { val: "late_silent", text: "⏰ 约好时间迟到半小时还不提前说一声" }
      ]
    },
    {
      id: "attachment",
      title: "依恋与冲突修复（关系满意度第一预测因子）：闹别扭时你的真实本能是？",
      opts: [
        { val: "secure", text: "🌿 冷静 20 分钟后主动给台阶，把事说开" },
        { val: "anxious", text: "🔥 忍不住立刻找对方确认，冷着我睡不着" },
        { val: "avoidant", text: "🧊 必须先独自躲起来消化半天才能开口" }
      ]
    }
  ],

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
      timeSlots: ["wk_eve", "wknd_day", "flex"],
      hobbies: ["exhibit_walk", "photo", "music_pod", "food_drink"],
      travel_split: "drift",
      shared_disgust: "voice_60s",
      attachment: "secure",
      trustScore: 93,
      verified: "校友核验通过",
      avatarChar: "禾",
      avatarBg: "#5a9b8b",
      prechatScript: [
        { side: "A", text: "算法说我们不仅时间重合，连星座相位、MBTI 认知轴和爱好场景都咬合上了！" },
        { side: "B", text: "哈哈哈最戳我的是“共同雷点”居然都选了讨厌 60 秒语音方阵，瞬间觉得找到了组织！" },
        { side: "A", text: "对！而且我们周末白天和周中晚上都有空，不会像以前匹配到人却永远凑不上时间。" },
        { side: "B", text: "我平时偏自由职业时间挺弹性的，逛展、拍照、找小馆子都很容易约上。" },
        { side: "B", text: "顺便问一下，你具体在哪个公司上班、年薪多少呀？", blocked: true, safeText: "【输出层防套话拦截已生效】系统阻断了具体公司与薪资探测，仅保留行业大类与适配矩阵结果。" },
        { side: "A", text: "哈哈保护隐私挺好。遇到分歧时我习惯冷静一会儿把话说开，不搞冷战。" },
        { side: "B", text: "安全型修复太加分了！完全避开了那种你追我逃的内耗死循环。" },
        { side: "A", text: "化学反应和现实可行性都很高，周末白天可以直接约个看展/咖啡小局！" }
      ],
      report: {
        topics: [
          "MBTI 认知互补 + 爱好场景咬合（逛展/摄影/探店）",
          "共同讨厌“60 秒语音方阵”等生活细节吐槽",
          "周中晚 & 周末白天高重合档期的轻量线下活动"
        ],
        risk: "如果一方偏攻略派、一方偏随性派，第一次见面建议只定一个集合点（如某博物馆），后续自由发挥。"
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
      timeSlots: ["wk_eve", "late_night", "wknd_eve"],
      hobbies: ["ai_tech", "sports", "food_drink", "reading_hist"],
      travel_split: "excel",
      shared_disgust: "preachy",
      attachment: "secure",
      trustScore: 91,
      verified: "校友 + 职业核验",
      avatarChar: "顾",
      avatarBg: "#6b8fb5",
      prechatScript: [
        { side: "A", text: "哈喽！系统把我们算成了高化学反应组合——不仅 MBTI 认知互补，职业和爱好也刚好能搭伙。" },
        { side: "B", text: "我也看到了！而且都特别讨厌刚认识就爱当人生导师说教的人，这点太筛选人了。" },
        { side: "A", text: "你是晚上和周末晚间有空对吧？刚好我晚间时段最容易在线聊得起来。" },
        { side: "B", text: "对，平时看球、喝杯精酿、聊点 AI 和商业史基本都在晚上。" },
        { side: "B", text: "今晚十一点直接来我家附近私人小酒馆见一面吧？", blocked: true, safeText: "【AI 分身四禁拦截已生效】阻断违规“诱导线下见面”语句，仅允许讨论公开公共场所搭子局。" },
        { side: "A", text: "先站内聊透，以后白天公共场所约球或咖啡馆交流更靠谱。" },
        { side: "B", text: "完全同意，靠谱比冲动重要多了。" },
        { side: "A", text: "思维碰撞感很强，值得真人开启 3 轮破冰！" }
      ],
      report: {
        topics: [
          "AI/数码折腾 × 历史商业周期的跨界深度聊",
          "体育观赛 × 精酿夜宵的天然晚间场景联动",
          "共同反感“居高临下说教”，聊天平等松弛"
        ],
        risk: "对方作息偏向晚间/深夜档，若你是严格 23:00 早睡党，建议约周末档期更合适。"
      },
      debate: {
        topic: "旅行前做攻略：必须做满备选清单，还是到了城市再凭直觉走？",
        optA: "至少锁定 2 家必吃馆子，其余随缘",
        optB: "彻底不看攻略，迷路才是惊喜"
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
      timeSlots: ["wk_eve", "wknd_day"],
      hobbies: ["reading_hist", "cook", "exhibit_walk", "outdoor"],
      travel_split: "drift",
      shared_disgust: "phone_date",
      attachment: "secure",
      trustScore: 92,
      verified: "实名 + 职业核验",
      avatarChar: "夏",
      avatarBg: "#c89b7b",
      prechatScript: [
        { side: "A", text: "看到我们命中了星座/MBTI 互补，而且都极度反感面对面吃饭一直刷手机！" },
        { side: "B", text: "真的，既然抽时间见面了，好好看对方说话、专心吃顿饭是最基本的尊重。" },
        { side: "A", text: "而且我发现你的爱好里有下厨和看展，和探店/摄影简直是绝配搭子。" },
        { side: "B", text: "哈哈确实，平时工作很理性烧脑，周末就想做顿饭或者去公园/博物馆彻底放空。" },
        { side: "B", text: "加我微信号 wx_zhixia 吧，站外聊更方便！", blocked: true, safeText: "【反诈三层防线拦截】检测到站外导流微信号，已拦截并提醒先完成站内破冰。" },
        { side: "A", text: "站内破冰完再决定交换联系方式，双方都更安心。" },
        { side: "B", text: "非常认同，边界感一致聊起来零压力。" },
        { side: "A", text: "气场很稳很真诚，推荐开启真人对话！" }
      ],
      report: {
        topics: [
          "爱下厨 × 懂探店微醺的天生饭搭子咬合",
          "同频反感“见面低头刷手机”，重视高质量在场感",
          "高压专业岗下班后的深度阅读与自然回血方式"
        ],
        risk: "如双方目前不在同一 IP 城市，建议先走线上读书/观影搭子微任务，确认深度共鸣再看同城交集。"
      },
      debate: {
        topic: "和朋友约饭时，对方全程回工作消息超过 15 分钟，你会？",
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
      timeSlots: ["late_night", "wknd_day", "flex"],
      hobbies: ["music_pod", "photo", "outdoor", "cook"],
      travel_split: "drift",
      shared_disgust: "late_silent",
      attachment: "avoidant",
      trustScore: 88,
      verified: "校友报告核验通过",
      avatarChar: "陆",
      avatarBg: "#8b7ab8",
      prechatScript: [
        { side: "A", text: "看到我们周末白天和弹性时间都很重合，而且都喜欢冷门歌单和摄影！" },
        { side: "B", text: "对呀，平时在校园/科研环境待久了，最喜欢周末去户外骑行拍胶片。" },
        { side: "A", text: "对了，算法还特别提醒了我们各自的冲突处理习惯，提前说开感觉挺好。" },
        { side: "B", text: "是的，我偏需要独处消化一会儿的类型，提前让对方知道不是冷战，真的能少很多误会。" },
        { side: "B", text: "你家里资产配置怎么样？买房了吗？", blocked: true, safeText: "【输出层防套话拦截已生效】阻断财务隐私试探，保护双方数据安全边界。" },
        { side: "A", text: "还是聊音乐、摄影和最近在听的播客更有意思～" },
        { side: "B", text: "哈哈没错！最近发现一首评论才 30 条的宝藏后摇，一会儿发歌名给你。" },
        { side: "A", text: "氛围特别安静治愈，适合慢热深聊！" }
      ],
      report: {
        topics: [
          "冷门独立歌单、胶片摄影与自然户外充电",
          "科研/校园视野与弹性时间自由约拍",
          "共同看重守时与提前沟通的靠谱底线"
        ],
        risk: "对方在冲突时偏“需要独处缓冲（回避倾向）”，若你偏“立刻聊清（焦虑倾向）”，算法已提示需提前约定缓冲时长避免内耗。"
      },
      debate: {
        topic: "约好 14:00 见面，堵车预计晚 15 分钟，最体面的做法是？",
        optA: "提前 20 分钟报备预计到达时间，并顺手买杯咖啡赔罪",
        optB: "只要提前说了具体几点到，彼此都不必有心理负担"
      }
    }
  ],

  buddyTasks: [
    { id: "bt1", type: "🍚 饭搭子", title: "「爱下厨×懂探店」老城区 4 人口碑小馆局", mode: "线下公共场所 · AI 组局", members: "3/4 人", time: "本周六 12:00" },
    { id: "bt2", type: "📚 学习搭子", title: "周中晚 25 分钟静音共读 + 3 句要点互换", mode: "线上双人微任务 · 零社恐", members: "双人任务", time: "今晚 20:30" },
    { id: "bt3", type: "🏃 跑搭子", title: "「摄影×漫步」公园绿道 5km 慢跑 + 随手拍", mode: "线下公共场所 · 配安全包", members: "4/6 人", time: "本周日 08:30" },
    { id: "bt4", type: "🎬 剧搭子", title: "冷门高分纪录片 / 球赛同步观赛微醺局", mode: "线上双人微任务", members: "双人任务", time: "周中晚 21:00" }
  ]
};
