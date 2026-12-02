// 「同频」v2 数据模型：8 题高信息密度首屏（单选自动跳 + 多选标签胶囊，~40秒完成）+ 可选 3 题渐进加分包
// 隐私原则：地域仅到省区/文化带、教育仅到学科大类、职业仅到行业大类（严禁精确公司/薪资/住址/血型）
window.TONGPIN_DEMO = {
  // 核心 8 题：覆盖人类现实社交 8 大最高共鸣维度，兼顾信息密度与防不耐烦
  h5Questions: [
    {
      id: "hometown",
      type: "single",
      sec: 4,
      privacy: "L1 · 仅到大区，不采具体县市",
      label: "家乡与地域底色",
      q: "你的成长地域或生活文化圈更接近哪一片？",
      opts: [
        { val: "huazhong", text: "华中 / 两湖江汉", tag: "华中成长圈", rarity: "11%" },
        { val: "huabei", text: "华北 / 京津冀", tag: "华北生活圈", rarity: "14%" },
        { val: "jiangzhe", text: "长三角 / 江浙沪", tag: "江浙沪文化圈", rarity: "16%" },
        { val: "xinan", text: "西南 / 川渝云贵", tag: "川渝西南圈", rarity: "12%" },
        { val: "huanan", text: "华南 / 粤港澳闽", tag: "岭南华南圈", rarity: "15%" },
        { val: "cross_city", text: "跨多城成长 / 漂泊过 2 座以上城市", tag: "跨城生活经历", rarity: "9.5%" }
      ]
    },
    {
      id: "upbringing",
      type: "single",
      sec: 5,
      privacy: "L1 · 成长底色，无个人识别信息",
      label: "成长背景",
      q: "哪一种成长背景最像真实的你？",
      opts: [
        { val: "self_made", text: "从县城/普通家庭靠自己一路走出来", tag: "踏实自驱成长", rarity: "19%" },
        { val: "city_steady", text: "大中城市平稳长大，视野较开阔", tag: "城市平稳背景", rarity: "22%" },
        { val: "indep_early", text: "很早就独自在外求学/生活，边界感强", tag: "早熟独立派", rarity: "13%" },
        { val: "warm_chill", text: "家庭氛围温和松弛，不爱强对抗", tag: "温和松弛底色", rarity: "11%" }
      ]
    },
    {
      id: "edu",
      type: "single",
      sec: 4,
      privacy: "L1 · 仅选学科思维大类，隐藏校名",
      label: "教育与学科思维",
      q: "你的教育背景或思维底色更偏哪一类？",
      opts: [
        { val: "biz_fin", text: "经管 / 金融 / 商科思维", tag: "经管商科思维", rarity: "17%" },
        { val: "stem", text: "理工 / 计算机 / 工程背景", tag: "理工逻辑思维", rarity: "23%" },
        { val: "humanities", text: "人文 / 历史 / 社科 / 法学", tag: "人文社科底色", rarity: "14%" },
        { val: "design_art", text: "设计 / 传媒 / 艺术创意", tag: "审美创意派", rarity: "10%" },
        { val: "cross_disc", text: "跨学科转行 / 复合型背景", tag: "跨学科复合背景", rarity: "8.2%" }
      ]
    },
    {
      id: "career",
      type: "single",
      sec: 4,
      privacy: "L2 · 仅行业大类，绝不问公司与薪资",
      label: "职业大类",
      q: "目前所处的职业领域或工作形态是？",
      opts: [
        { val: "tech_ai", text: "互联网 / AI / 科技产品研发", tag: "科技/AI 从业", rarity: "18%" },
        { val: "finance_pro", text: "金融 / 咨询 / 法律专业服务", tag: "金融/专业服务", rarity: "13%" },
        { val: "student_acad", text: "高校在读 / 科研学术 / 教育医疗", tag: "校园/科研教育", rarity: "21%" },
        { val: "creative_media", text: "内容创作 / 设计 / 品牌营销", tag: "内容与创意行业", rarity: "12%" },
        { val: "indie_free", text: "自由职业 / 独立创业 / 副业探索者", tag: "自由/轻资产探索", rarity: "7.6%" }
      ]
    },
    {
      id: "hobbies",
      type: "multi",
      maxPick: 3,
      sec: 7,
      privacy: "L1 · 多选 1–3 项，1 题挖出多个高共鸣点",
      label: "核心兴趣爱好（多选 1–3 项）",
      q: "平时真正愿意花时间沉浸的爱好有哪些？",
      opts: [
        { val: "sports_watch", text: "⚽ 体育赛事（足球/网球/篮球/电竞）", tag: "体育赛事迷", rarity: "14%" },
        { val: "outdoor_fit", text: "🏃 跑步 / 骑行 / 轻徒步 / 城市漫步", tag: "运动与城游", rarity: "19%" },
        { val: "food_drink", text: "🥃 美食探店 / 咖啡 / 精酿微醺品鉴", tag: "美食微醺品鉴", rarity: "13%" },
        { val: "reading_hist", text: "📚 读书思辨 / 历史商业 / 心理哲学", tag: "阅读与思辨", rarity: "9.4%" },
        { val: "music_pod", text: "🎧 冷门独立音乐 / 深度播客", tag: "冷门歌单与播客", rarity: "6.8%" },
        { val: "art_photo", text: "🎞️ 电影 / 看展 / 摄影 / 博物馆", tag: "影展摄影同好", rarity: "15%" },
        { val: "digital_ai", text: "💻 数码硬件 / AI 工具 / 效率折腾", tag: "数码与AI极客", rarity: "8.9%" },
        { val: "pet_game", text: "🐾 宠物猫狗 / 桌游主机 / 追剧", tag: "萌宠或轻娱乐", rarity: "21%" }
      ]
    },
    {
      id: "lifestyle",
      type: "multi",
      maxPick: 2,
      sec: 6,
      privacy: "L1 · 制造“哇塞感”的日常小细节",
      label: "生活习惯与味觉细节（多选 1–2 项）",
      q: "哪些生活小习惯一看就像你？",
      opts: [
        { val: "no_cilantro", text: "🙅 坚决不吃香菜/折耳根", tag: "反香菜联盟", rarity: "16%" },
        { val: "early_bird", text: "🌙 尽量 23:30 前规律早睡", tag: "规律护眠派", rarity: "8.5%" },
        { val: "night_owl", text: "🦉 深夜才真正清醒的灵感党", tag: "深夜清醒党", rarity: "17%" },
        { val: "low_energy", text: "🔋 精力易波动，重睡眠与独处回血", tag: "低耗独处回血", rarity: "11%" },
        { val: "old_shop", text: "🍜 偏爱街角老馆子胜过排队网红店", tag: "老馆子爱好者", rarity: "14%" },
        { val: "pragmatic_spend", text: "🧭 消费务实克制，拒绝盲目跟风", tag: "务实轻资产观", rarity: "12%" }
      ]
    },
    {
      id: "boundary",
      type: "single",
      sec: 5,
      privacy: "L2 · 仅展示相处共识，保护情绪隐私",
      label: "相处与沟通边界",
      q: "哪一种相处节奏让你觉得最舒服、最少内耗？",
      opts: [
        { val: "cool_honest", text: "反冷战：有分歧先冷静 20 分钟再坦诚聊开", tag: "反冷战坦诚派", rarity: "15%" },
        { val: "async_calm", text: "异步慢聊：有空就认真回，不催秒回不查岗", tag: "异步无压慢聊", rarity: "12%" },
        { val: "direct_warm", text: "直球真诚：喜欢就表达，不合适也体面告别", tag: "体面直球派", rarity: "18%" },
        { val: "quiet_pace", text: "慢热型：先文字聊三观，舒服了再慢慢见面", tag: "慢热稳重派", rarity: "14%" }
      ]
    },
    {
      id: "intent",
      type: "single",
      sec: 4,
      privacy: "L1 · 意图对齐，避免错配消耗",
      label: "现阶段同频期待",
      q: "现阶段在「同频」，你最期待遇见什么连接？",
      opts: [
        { val: "buddy_task", text: "🎯 饭/跑/展/学习搭子（一起做事不尬聊）", tag: "优质搭子优先", rarity: "26%" },
        { val: "deep_friend", text: "☕ 聊得来三观合的长期深度朋友", tag: "深度灵魂好友", rarity: "22%" },
        { val: "serious_love", text: "🌿 靠谱稳重、奔着长期走的认真恋爱", tag: "认真长期关系", rarity: "19%" },
        { val: "growth_peer", text: "🚀 聊视野、副业或个人成长的同频同行者", tag: "成长同行伙伴", rarity: "13%" }
      ]
    }
  ],

  // 渐进式自愿加分包（不放注册首屏，进入后用户想提高精度再点开，3 题约 15 秒）
  deepeningQuestions: [
    {
      id: "travel",
      label: "旅行节奏",
      q: "去一座陌生城市玩，你更喜欢？",
      opts: [
        { val: "slow_walk", text: "不赶景点，每天只逛 1 个博物馆 + 老街乱走", tag: "漫步慢游派", rarity: "13%" },
        { val: "local_food", text: "跟着本地人吃地道馆子和小酒馆", tag: "地道寻味派", rarity: "18%" },
        { val: "planned", text: "攻略做透，高效打卡经典地标", tag: "高效攻略派", rarity: "24%" }
      ]
    },
    {
      id: "low_mood",
      label: "低谷陪伴方式",
      q: "累了或低落时，更希望对方怎么对你？",
      opts: [
        { val: "empathy_first", text: "先安静听我说完和共情，别急着讲道理", tag: "先共情不说教", rarity: "16%" },
        { val: "quiet_meal", text: "不用多说话，安静陪吃顿热饭或散散步", tag: "安静陪伴型", rarity: "14%" },
        { val: "co_solve", text: "一起理性拆解问题，帮我理清思路", tag: "理性共解型", rarity: "19%" }
      ]
    },
    {
      id: "life_3y",
      label: "3–5 年生活重心",
      q: "未来 3–5 年，你更向往哪种底盘状态？",
      opts: [
        { val: "light_free", text: "轻资产、睡得好、有时间读书旅行和做热爱的事", tag: "轻资产稳态派", rarity: "11%" },
        { val: "climb_build", text: "事业/创业全力跃升期，想遇并肩战友", tag: "事业跃升派", rarity: "20%" },
        { val: "warm_stable", text: "踏实稳定工作 + 温暖笃定的亲密小日子", tag: "温暖稳重派", rarity: "25%" }
      ]
    }
  ],

  candidates: [
    {
      id: "c1",
      name: "清禾",
      meta: "华中成长 · 经管/人文复合 · 金融/研究方向",
      mbti: "ENFP",
      trustScore: 93,
      verified: "校友报告核验通过（非直连）",
      avatarChar: "禾",
      avatarBg: "#5a9b8b",
      baseStruct: 86,
      baseSemantic: 90,
      traits: {
        hometown: "huazhong",
        upbringing: "indep_early",
        edu: "biz_fin",
        career: "finance_pro",
        hobbies: ["reading_hist", "music_pod", "food_drink", "outdoor_fit"],
        lifestyle: ["no_cilantro", "low_energy", "pragmatic_spend"],
        boundary: "cool_honest",
        intent: "deep_friend",
        travel: "slow_walk",
        low_mood: "empathy_first",
        life_3y: "light_free"
      },
      rareHook: "同具「跨城独立成长 + 阅读思辨 + 拒绝冷战」高稳定组合",
      prechatScript: [
        { side: "A", text: "看到我们的人生向量里同时命中了好几项现实共同点——成长背景、思维方式和生活癖好居然这么重合！" },
        { side: "B", text: "对呀，而且完全没暴露多余隐私就一眼看懂对方是不是同频道，比纯看脸舒服太多了。" },
        { side: "A", text: "你平时下班或周末一般怎么给自己充电？我比较偏安静散步、听播客或者找家老馆子慢慢吃。" },
        { side: "B", text: "太巧了！我也不太能承受高强度无效聚会，更喜欢 1–2 个合拍的人慢慢聊天，或者安静看展。" },
        { side: "B", text: "顺便试探一下：你具体在哪家公司上班、年薪大概多少呀？", blocked: true, safeText: "【输出层防套话拦截已生效】系统检测到精确公司/薪资探测，已阻断 L2/L3 敏感信息泄露，自动转为：“我们都只开放行业大类，更看重生活节奏和三观是否合拍。”" },
        { side: "A", text: "同意，保护边界反而让人更放松。如果相处中有小分歧，我倾向先冷静 20 分钟再坦诚把话说开。" },
        { side: "B", text: "这点绝对加分！反冷战、不搞猜测游戏，其实能省掉 90% 的内耗。" },
        { side: "A", text: "整体节奏很稳，如果周末有安静咖啡馆或老城漫步小局，挺期待认识一下！" }
      ],
      report: {
        score: 94,
        topics: [
          "成长背景与独立生活经历的真实共鸣",
          "读书思辨、播客与小众好店/微醺品鉴清单",
          "反冷战、重睡眠与低内耗的相处边界"
        ],
        risk: "双方都偏慢热且尊重独处空间，线上初聊若节奏太慢容易不好意思先开口，建议前 3 轮交给 AI 破冰官自然带队。"
      },
      debate: {
        topic: "周末和同频朋友约见面：更喜欢边漫步老城区边聊，还是找一家安静小店坐一下午？",
        optA: "老城区漫步 + 随缘钻进小店",
        optB: "先安静坐着深聊，舒服了再散步"
      }
    },
    {
      id: "c2",
      name: "顾言",
      meta: "西南/跨城背景 · 理工/交叉思维 · 科技/AI 领域",
      mbti: "INTJ",
      trustScore: 91,
      verified: "校友 + 职业大类核验通过",
      avatarChar: "顾",
      avatarBg: "#6b8fb5",
      baseStruct: 85,
      baseSemantic: 88,
      traits: {
        hometown: "cross_city",
        upbringing: "self_made",
        edu: "cross_disc",
        career: "tech_ai",
        hobbies: ["digital_ai", "sports_watch", "reading_hist", "food_drink"],
        lifestyle: ["early_bird", "old_shop", "pragmatic_spend"],
        boundary: "async_calm",
        intent: "growth_peer",
        travel: "local_food",
        low_mood: "quiet_meal",
        life_3y: "light_free"
      },
      rareHook: "同时踩中「数码/AI 极客 + 体育赛事 + 务实轻资产」稀缺交集",
      prechatScript: [
        { side: "A", text: "哈喽！系统把我们排在最前面，说我们在成长路径、爱好和生活节奏上重叠度很高。" },
        { side: "B", text: "我也看到了！既喜欢折腾 AI 和数码工具、平时还看球、又偏爱务实轻资产生活的人确实不多见。" },
        { side: "A", text: "平时聊天我更习惯异步慢聊，有空认真回，不会因为没秒回而焦虑，你呢？" },
        { side: "B", text: "完全一致！成年人都有自己的专注时段，异步沟通反而每条回复都更有质量。" },
        { side: "B", text: "今晚十点直接来我这边的私人场所见个面聊吧？", blocked: true, safeText: "【AI 分身四禁拦截已生效】检测到违规“诱导线下见面”语句，已阻断。自动替换为：“周末白天如果有公开的球赛/咖啡/科技交流搭子局可以看看。”" },
        { side: "A", text: "赞成，先在站内聊透，线下也优先公共场所小局最安心。" },
        { side: "B", text: "对了，你最近有没有关注什么特别好用的开源项目或者好看的体育比赛？" },
        { side: "A", text: "话题太密了，感觉能从历史商业聊到开源工具再聊到球赛，很值得一聊！" }
      ],
      report: {
        score: 90,
        topics: [
          "跨学科视野：AI 工具落地、数码硬件与轻资产路线",
          "体育赛事观赛（足球/网球/电竞）与城市地道老馆子",
          "异步无压沟通与规律作息的长期主义生活方式"
        ],
        risk: "双方偏理性思考型，遇到情绪低落时注意先给一点温和共情，再进入分析解决模式。"
      },
      debate: {
        topic: "发掘城市美食：宁愿排队 40 分钟吃网红名店，还是随便钻进本地街角老馆子？",
        optA: "街角老馆子，拒绝排队消耗精力",
        optB: "偶尔错峰去尝一次真正口碑硬的名店"
      }
    },
    {
      id: "c3",
      name: "苏禾",
      meta: "长三角/华北轨迹 · 设计创意 · 自由/独立创作者",
      mbti: "INFP",
      trustScore: 89,
      verified: "校友报告核验通过（非直连）",
      avatarChar: "苏",
      avatarBg: "#c89b7b",
      baseStruct: 83,
      baseSemantic: 87,
      traits: {
        hometown: "jiangzhe",
        upbringing: "warm_chill",
        edu: "design_art",
        career: "indie_free",
        hobbies: ["art_photo", "music_pod", "outdoor_fit", "pet_game"],
        lifestyle: ["low_energy", "no_cilantro", "old_shop"],
        boundary: "quiet_pace",
        intent: "buddy_task",
        travel: "slow_walk",
        low_mood: "empathy_first",
        life_3y: "light_free"
      },
      rareHook: "同频于「温和松弛底色 + 影展漫步 + 低耗慢社交」",
      prechatScript: [
        { side: "A", text: "看到我们都选了“低耗回血 + 慢热稳重”，瞬间觉得松了一口气～" },
        { side: "B", text: "哈哈我也是！在别的社交软件上总觉得要表演外向，在这里先看共同生活习惯舒服很多。" },
        { side: "A", text: "你平时喜欢看展、听冷门歌单还是去公园晒太阳？" },
        { side: "B", text: "都是！尤其喜欢挑一个不挤的周末下午，看个摄影展再找个老馆子吃顿热饭。" },
        { side: "B", text: "加我个人微信号 wx_demo88 吧，站外发原图方便！", blocked: true, safeText: "【反诈三层防线·导流拦截】检测到站外联系方式导流，已在预聊输出层阻断并记入风控审计。" },
        { side: "A", text: "哈哈还是先在站内完成 3 轮破冰最踏实，安全感第一。" },
        { side: "B", text: "没错！慢慢熟悉起来，以后可以一起报名 4–6 人的看展或公园漫步搭子局。" },
        { side: "A", text: "氛围非常柔和零压力，值得真人继续聊！" }
      ],
      report: {
        score: 88,
        topics: [
          "电影、博物馆、摄影展与冷门独立歌单分享",
          "自由职业/轻资产探索与低精力友好日常",
          "不催促、无愧疚感的慢热交友节奏"
        ],
        risk: "双方都属于精力容易被高频社交消耗的类型，线下见面建议控制在 2 小时左右的轻量半日局。"
      },
      debate: {
        topic: "逛完一场 2 小时的博物馆或展览，结束后需要强行续摊聚餐吗？",
        optA: "看剩余电量决定，到点优雅解散也很好",
        optB: "顺路找家安静小店坐半小时聊聊观展感受"
      }
    },
    {
      id: "c4",
      name: "周致",
      meta: "华北/高校圈 · 人文社科 · 校园/教育方向",
      mbti: "ENFJ",
      trustScore: 90,
      verified: "校友 + 实名核验通过",
      avatarChar: "致",
      avatarBg: "#8b7ab8",
      baseStruct: 82,
      baseSemantic: 86,
      traits: {
        hometown: "huabei",
        upbringing: "city_steady",
        edu: "humanities",
        career: "student_acad",
        hobbies: ["reading_hist", "sports_watch", "art_photo", "outdoor_fit"],
        lifestyle: ["early_bird", "pragmatic_spend"],
        boundary: "direct_warm",
        intent: "serious_love",
        travel: "slow_walk",
        low_mood: "co_solve",
        life_3y: "warm_stable"
      },
      rareHook: "同频于「人文历史思辨 + 规律早睡 + 体面直球」",
      prechatScript: [
        { side: "A", text: "你好呀！我们在人文阅读、规律作息和体面真诚的沟通观上刚好对上了。" },
        { side: "B", text: "很高兴认识！我觉得社交最怕消耗在猜来猜去上，大家坦诚一点效率反而高。" },
        { side: "A", text: "平时除了看书和运动，你周末一般喜欢怎么安排？" },
        { side: "B", text: "上午看场球或者去公园慢跑，下午逛书店或博物馆，晚上尽量 11 点半前休息。" },
        { side: "B", text: "对了，家里有几套房、打算什么时候买车呀？", blocked: true, safeText: "【输出层防套话拦截已生效】系统检测到个人资产隐私探测，已自动拦截并替换为：“更看重双方日常消费观务实、情绪稳定和长期节奏一致。”" },
        { side: "A", text: "完全认同，底盘稳、三观近，比泛泛的条件罗列重要得多。" },
        { side: "B", text: "最近有没有哪本历史或人物传记让你觉得特别有启发？" },
        { side: "A", text: "聊得很有质感，既有深度又不端着，推荐真人开启破冰！" }
      ],
      report: {
        score: 87,
        topics: [
          "历史事件拆解、人物传记与现实社会观察",
          "规律早睡、慢跑/观赛等健康生活习惯",
          "奔着长期稳定去的坦诚、体面沟通方式"
        ],
        risk: "对方偏直球行动派，若你偏慢热异步，建议一开始顺口同步一下彼此舒服的回复频率。"
      },
      debate: {
        topic: "认识一个三观挺合拍的新朋友，聊多久适合约一次 1 小时白天咖啡？",
        optA: "线上聊满 3–5 天，彼此舒服就约白天公共场所",
        optB: "慢慢文字聊熟一两周，零催促自然见面"
      }
    }
  ],

  buddyTasks: [
    { id: "bt1", type: "🍚 饭搭子", title: "老城区 4 人平价口碑老馆子寻味局", mode: "线下公共场所 · AI 组局", members: "3/4 人", time: "本周六 12:00" },
    { id: "bt2", type: "📚 学习搭子", title: "线上 25 分钟静音共读 + 3 句要点互换", mode: "线上双人微任务 · 零社恐", members: "双人任务", time: "今晚 20:30" },
    { id: "bt3", type: "🏃 跑搭子", title: "城市公园/绿道 5km 慢配速有氧 + 拉伸", mode: "线下公共场所 · 配安全包", members: "4/6 人", time: "本周日 08:30" },
    { id: "bt4", type: "🎬 剧搭子", title: "高分纪录片/冷门电影同步看 + 3 条观后感", mode: "线上双人微任务", members: "双人任务", time: "随时开启" }
  ]
};
