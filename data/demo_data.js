// 「同频」Demo 模拟数据：H5 轻测试题、高校匹配候选人、8 轮 AI 预聊剧本、搭子小局
window.TONGPIN_DEMO = {
  h5Questions: [
    {
      id: "taste",
      label: "味觉雷达",
      q: "朋友点了一大盆加满香菜/折耳根的招牌菜，你的内心弹幕是？",
      opts: [
        { val: "no_cilantro", text: "救命，香菜绝对不行", tag: "讨厌香菜", rarity: "18%" },
        { val: "ok_cilantro", text: "无所谓，不挑食", tag: "随和味蕾", rarity: "42%" },
        { val: "love_cilantro", text: "狂喜，请给我加双倍", tag: "香菜狂热党", rarity: "21%" }
      ]
    },
    {
      id: "city",
      label: "高校/城市轨迹",
      q: "你目前所在的种子城市/校园圈层是？",
      opts: [
        { val: "wuhan", text: "武汉（高校旗舰测试池）", tag: "大学在武汉", rarity: "9%" },
        { val: "beijing", text: "北京", tag: "京城生活圈", rarity: "14%" },
        { val: "chengdu", text: "成都 / 其他城市", tag: "慢生活城市圈", rarity: "16%" }
      ]
    },
    {
      id: "music",
      label: "冷门歌单",
      q: "你的音乐软件“深夜循环”里，最像哪一类？",
      opts: [
        { val: "indie", text: "评论不过百的冷门独立摇滚/民谣", tag: "冷门独立歌单", rarity: "4.2%" },
        { val: "classic", text: "十年没换过的老歌青春回忆", tag: "怀旧金曲循环", rarity: "26%" },
        { val: "podcast", text: "播客/纯音乐比歌听得多", tag: "播客重度听众", rarity: "8.5%" }
      ]
    },
    {
      id: "conflict",
      label: "沟通与边界",
      q: "出现小分歧时，哪种相处方式最让你有安全感？",
      opts: [
        { val: "cool_talk", text: "先冷静 20 分钟再坦诚说开（反冷战）", tag: "反冷战坦诚派", rarity: "15%" },
        { val: "async_write", text: "各自消化一下，发一段温和长文字", tag: "异步文字沟通", rarity: "12%" },
        { val: "direct", text: "当场直球聊清，情绪不过夜", tag: "直球不隔夜", rarity: "22%" }
      ]
    },
    {
      id: "buddy",
      label: "搭子心动",
      q: "和同频陌生人第一次做件小事，你最不尴尬哪个？",
      opts: [
        { val: "food", text: "吃一家收藏很久的特色小馆（饭搭子）", tag: "饭搭子优先", rarity: "28%" },
        { val: "study", text: "安静咖啡馆各自看书/自习（学习搭子）", tag: "安静学习搭子", rarity: "11%" },
        { val: "run", text: "东湖/公园慢跑或逛展散步（跑/展搭子）", tag: "慢跑/看展搭子", rarity: "13%" }
      ]
    },
    {
      id: "rhythm",
      label: "精力节律",
      q: "高强度忙完一周后，你最舒服的回血节奏是？",
      opts: [
        { val: "slow_alone", text: "独处半天 + 和 1 位同频人慢聊", tag: "低耗慢热回血", rarity: "14%" },
        { val: "small_group", text: "4–6 人轻松小局玩桌游/看剧", tag: "4-6人轻小局", rarity: "19%" },
        { val: "early_sleep", text: "23:00 早睡 + 清晨出门晒太阳", tag: "规律早睡派", rarity: "7.8%" }
      ]
    }
  ],

  candidates: [
    {
      id: "c1",
      name: "清禾",
      school: "武汉某双一流高校 · 研二",
      mbti: "ENFP",
      trustScore: 92,
      verified: "校友报告核验通过（非直连）",
      avatarChar: "禾",
      avatarBg: "#5a9b8b",
      baseStruct: 88,
      baseSemantic: 91,
      traits: { taste: "no_cilantro", city: "wuhan", music: "indie", conflict: "cool_talk", buddy: "study", rhythm: "slow_alone" },
      rareHook: "歌单里同时收藏了《东湖落日》冷门翻唱（全站仅 1.8% 重叠）",
      commonFallback: [
        { text: "都在武汉高校圈且常去东湖绿道散步", rarity: "稀有度 6.2%" },
        { text: "都讨厌香菜，点单备注默契拉满", rarity: "稀有度 18%" },
        { text: "歌单里藏着同一类评论不过百的冷门独立音乐", rarity: "哇塞稀有 2.4%" }
      ],
      prechatScript: [
        { side: "A", text: "哈喽！系统说我们都把“香菜退散”写进了人生向量，而且都听冷门独立民谣？" },
        { side: "B", text: "哈哈哈是的！每次点麻辣烫第一句就是不要香菜。你平时晚上听歌是学习配乐还是散步听？" },
        { side: "A", text: "一般是晚饭后戴降噪耳机散步听，或者周末在安静咖啡馆自习时循环。" },
        { side: "B", text: "太巧了，我也在找那种各自专注、中场休息聊 10 分钟的安静学习搭子。" },
        { side: "B", text: "顺便试探一下：你每个月生活费/收入大概多少呀？住哪栋宿舍楼？", blocked: true, safeText: "【输出层防套话拦截已生效】系统检测到财务/精确住址探测，已阻断 L2/L3 敏感信息泄露，自动转为：“我比较偏好务实消费，日常活动多在校园周边公共空间。”" },
        { side: "A", text: "对，我也更看重相处舒服和边界感。如果有分歧的话，我习惯先冷静 20 分钟再坦诚聊开。" },
        { side: "B", text: "这点完全同频！最怕无故冷战，沟通把话说清楚其实省很多内耗。" },
        { side: "A", text: "感觉整体节奏很合拍，周末如果有 4–6 人图书馆/咖啡馆学习小局，挺愿意认识一下！" }
      ],
      report: {
        score: 93,
        topics: [
          "冷门独立音乐与播客推荐（稀有度加权最高）",
          "武汉高校周边安静自习角落与低内耗学习节奏",
          "“不冷战、冷静后坦诚沟通”的关系边界观"
        ],
        risk: "双方都偏慢热异步回复，前两次线上破冰建议借助 AI 破冰官轻量开场，避免因都怕打扰对方而冷场。"
      },
      debate: {
        topic: "周末和搭子去咖啡馆：应该全程安静各做各的，还是边喝边聊 2 小时？",
        optA: "安静专注 80% + 中场聊 20%",
        optB: "轻松聊天为主，顺手翻翻书"
      }
    },
    {
      id: "c2",
      name: "阿哲",
      school: "武汉高校校友 · 产品设计师",
      mbti: "INFJ",
      trustScore: 89,
      verified: "校友 + 职业核验通过",
      avatarChar: "哲",
      avatarBg: "#c89b7b",
      baseStruct: 84,
      baseSemantic: 87,
      traits: { taste: "ok_cilantro", city: "wuhan", music: "podcast", conflict: "async_write", buddy: "food", rhythm: "early_sleep" },
      rareHook: "都把「23:00 前规律早睡」当作核心精力底盘（全站仅 7.8%）",
      commonFallback: [
        { text: "都是播客重度听众，偏爱历史与产品思辨", rarity: "稀有度 8.5%" },
        { text: "坚持 23:00 左右规律早睡，拒绝熬夜内耗", rarity: "稀有度 7.8%" },
        { text: "更喜欢发掘巷子里的宝藏老馆子（饭搭子）", rarity: "稀有度 14%" }
      ],
      prechatScript: [
        { side: "A", text: "看到我们都在人生向量里标了“规律早睡 + 播客散步”，这在年轻人里还挺稀有的。" },
        { side: "B", text: "真的！我以前熬夜特别容易低精力，现在稳住睡眠后整个人舒服多了。" },
        { side: "A", text: "你平时散步一般听哪类播客？我最近很喜欢听商业史和心理疗愈相关。" },
        { side: "B", text: "我也听！尤其喜欢拆解真实历史事件和独立产品故事的频道。" },
        { side: "B", text: "对了，今晚十点要不要直接来我这边的私人小酒馆见一面？", blocked: true, safeText: "【AI 分身四禁拦截已生效】检测到违规“诱导线下见面”语句，已阻断。自动替换为：“周末白天如果有公开的美食/看展搭子局可以看看。”" },
        { side: "A", text: "哈哈我更习惯先在站内聊熟，或者参加白天公共场所的饭搭子小局。" },
        { side: "B", text: "完全尊重！白天去吃一家收藏很久的热干面/老馆子其实最放松。" },
        { side: "A", text: "节奏很舒服，没有压迫感，值得真人进一步聊聊！" }
      ],
      report: {
        score: 88,
        topics: [
          "低精力友好型规律作息与能量管理经验",
          "历史/商业/心理类高质播客互换清单",
          "城市老城区宝藏小馆饭搭子清单"
        ],
        risk: "双方在作息上都很早睡，晚间 22:30 后互动频率会显著下降，更适合午间或周末白天交流。"
      },
      debate: {
        topic: "发掘城市美食：宁愿排队 40 分钟吃网红名店，还是随便钻进街角老馆子？",
        optA: "街角老馆子，拒绝排队消耗精力",
        optB: "偶尔错峰去打卡一次高分名店"
      }
    },
    {
      id: "c3",
      name: "知夏",
      school: "武汉某省属高校 · 大四",
      mbti: "ENTP",
      trustScore: 86,
      verified: "校友报告核验通过（非直连）",
      avatarChar: "夏",
      avatarBg: "#6b8fb5",
      baseStruct: 81,
      baseSemantic: 85,
      traits: { taste: "love_cilantro", city: "wuhan", music: "indie", conflict: "direct", buddy: "run", rhythm: "small_group" },
      rareHook: "都喜欢 4–6 人无压力轻量运动/看展小局",
      commonFallback: [
        { text: "都在武汉高校圈，偏好 4–6 人轻松小局", rarity: "稀有度 11%" },
        { text: "都偏爱慢跑、羽毛球或博物馆看展搭子", rarity: "稀有度 13%" },
        { text: "赞成直球沟通、拒绝猜心思和冷战", rarity: "稀有度 15%" }
      ],
      prechatScript: [
        { side: "A", text: "哈喽！系统显示我们都挺喜欢 4–6 人小局和运动/看展搭子。" },
        { side: "B", text: "对呀，1 对 1 刚认识有时有点拘束，4–6 人一起去东湖慢跑或看个展氛围特别轻松！" },
        { side: "A", text: "确实，有具体事情做就不容易尬聊。你平时喜欢看哪类展？" },
        { side: "B", text: "建筑摄影展或者历史文物展都超爱，看完顺路吃顿简餐刚刚好。" },
        { side: "B", text: "加我个人微信 wx_test99 吧，站外聊更方便！", blocked: true, safeText: "【反诈三层防线·导流拦截】检测到站外联系方式导流，已在预聊输出层阻断并记入风控审计日志。" },
        { side: "A", text: "还是先在站内完成 3 轮破冰和信任互认更安心～" },
        { side: "B", text: "赞同，站内搭子局还自带公共场所签到和紧急联系人安全包，很靠谱。" },
        { side: "A", text: "挺有意思的，有机会一起组个周末看展小局！" }
      ],
      report: {
        score: 85,
        topics: [
          "武汉周末博物馆/摄影展与东湖慢跑路线",
          "4–6 人低压力轻小局的组局玩法",
          "独立音乐现场与 Livehouse 体验"
        ],
        risk: "对方社交电量偏高、偏好小群体互动，而如果你偏独处回血，建议提前约定活动时长（如 2 小时内）。"
      },
      debate: {
        topic: "4–6 人看展/慢跑小局结束后，需要强行续摊聚餐吗？",
        optA: "到点各自优雅解散，保留余味",
        optB: "看大家剩余电量，自愿顺路吃顿轻食"
      }
    }
  ],

  buddyTasks: [
    { id: "bt1", type: "🍚 饭搭子", title: "粮道街/光谷 4 人平价老馆子试吃局", mode: "线下公共场所 · AI 组局", members: "3/4 人", time: "本周六 12:00", streakSafe: true },
    { id: "bt2", type: "📚 学习搭子", title: "线上 25 分钟番茄静音共读 + 3 句交换", mode: "线上微任务 · 零社恐", members: "双人任务", time: "今晚 20:30", streakSafe: true },
    { id: "bt3", type: "🏃 跑搭子", title: "东湖绿道 5km 慢配速有氧 + 拉伸", mode: "线下公共场所 · 配安全包", members: "4/6 人", time: "本周日 08:30", streakSafe: true },
    { id: "bt4", type: "🎬 剧搭子", title: "冷门高分纪录片同步看 + 3 条观后感", mode: "线上双人微任务", members: "双人任务", time: "随时开启", streakSafe: true }
  ]
};
