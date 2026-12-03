(() => {
  const D = window.TONGPIN_DEMO;
  const M = window.TONGPIN_MATRICES;

  // ===== v11 防花心秩序引擎配置 (10 推荐 -> 5 匹配 -> 3 在聊 -> 1 专属专注，与小程序 order_guard.js 完全同步) =====
  const ORDER_RULES = {
    MAX_DAILY_DISCOVER: 10, // 每日精选浏览池上限 10 人
    MAX_DAILY_MATCH: 5,     // 每日最多确认匹配 5 人（匹配即自动试聊并进破冰窗口栏）
    MAX_DAILY_CHAT: 3,      // 每日最多同时在聊 3 人
    FOCUS_LOCK_MSGS: 6,     // 当日单人高频深聊满 6 条（正式可配 20 条）-> 1v1 专属专注锁，其他人自动消失
    NO_REMATCH_MSGS: 4      // 累计聊满 4 条（正式可配 10 条）后再取消匹配 -> 永久不再重复匹配
  };

  function createEmptyOrderState() {
    return {
      dailyDiscoverIds: [],
      dailyConfirmedMatchIds: [],
      matchedPeerIds: [],
      prechatDoneMap: {},
      dailyChattedIds: [],
      unmatchedTodayIds: [],
      msgCounts: {},
      focusLockPeerId: null,
      closedForeverIds: []
    };
  }

  const state = {
    h5Step: 0, // 0..4 (5 steps: 1基本盘 2生活底牌×行业 3性格名片 4相处多选 5清晰正脸照)
    profile: {
      lovePace: "steady",
      city: "武汉",
      timeSlots: ["wk_eve", "wknd_day"],
      budgetBands: ["casual", "quality"],
      redlines: ["no_smoke"],
      industry: "tech",
      industryPref: "avoid_same",
      avoidIndustries: [],
      smoking: "never",
      drinking: "micro",
      pets: "love_none",
      familyPlan: "marry_kids",
      fitnesses: ["light_walk", "ball_sport"],
      diets: ["foodie", "spicy"],
      zodiac: "天蝎",
      mbti: "INTJ",
      blood: "O",
      tripRole: "captain",
      paceRole: "slow_deep",
      lifeRoles: ["home_chef", "cozy_culture"],
      hobbies: ["food_drink", "exhibit_walk", "photo"],
      conflictStyle: "calm_talk",
      sharedDisgusts: ["voice_60s", "phone_date"]
    },
    userPhotos: [],
    lastRejectMsg: "",
    letterIndex: 0,
    blueprintIdx: 0,
    pendingInvite: "",

    order: createEmptyOrderState(),
    chatHistories: {},
    prechatTurnsMap: {},
    prechatDetailOpen: true,
    prechatRunningPeerId: null,
    prechatTimer: null,
    pendingUnmatchPeerId: null,

    peerBonus: {},
    calibHistory: [],
    calibDraft: { pace: "spark", rel: "safe", next: "yes" },
    showVetoDrawer: false,

    isVip: false,
    activePeerId: "",
    buddyFilter: "all",
    checkedInBuddy: {},
    showHints: true,
    hintOffset: 0,
    llm: {
      baseUrl: "https://api.deepseek.com/v1",
      model: "deepseek-chat",
      apiKey: ""
    }
  };

  const $ = (id) => document.getElementById(id);
  const esc = (s) =>
    String(s ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");

  function toast(msg) {
    const el = $("phoneToast");
    if (!el) return;
    el.textContent = msg;
    el.classList.remove("hidden");
    clearTimeout(toast._t);
    toast._t = setTimeout(() => el.classList.add("hidden"), 2800);
  }

  function getSeasonFromZodiac(zodiac) {
    return M.zodiacToSeason[zodiac] || "autumn";
  }

  // ===== LLM OPTIONAL HOOK =====
  function loadLlmConfig() {
    try {
      const saved = JSON.parse(localStorage.getItem("tongpin_demo_llm") || "null");
      if (saved) state.llm = { ...state.llm, ...saved };
    } catch (_) {}
    if ($("llmBaseUrl")) $("llmBaseUrl").value = state.llm.baseUrl;
    if ($("llmModel")) $("llmModel").value = state.llm.model;
    if ($("llmApiKey")) $("llmApiKey").value = state.llm.apiKey;
    updateLlmStatus();
  }

  function updateLlmStatus() {
    const el = $("llmStatusText");
    if (!el) return;
    el.textContent = state.llm.apiKey
      ? `当前模式：已连接真实模型 (${state.llm.model})`
      : "当前模式：离线剧场演播（0 费用）";
  }

  async function callOptionalLLM(systemPrompt, userPrompt) {
    if (!state.llm.apiKey) return null;
    try {
      const url = state.llm.baseUrl.replace(/\/+$/, "") + "/chat/completions";
      const res = await fetch(url, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${state.llm.apiKey}`
        },
        body: JSON.stringify({
          model: state.llm.model || "deepseek-chat",
          temperature: 0.7,
          max_tokens: 200,
          messages: [
            { role: "system", content: systemPrompt },
            { role: "user", content: userPrompt }
          ]
        })
      });
      if (!res.ok) return null;
      const data = await res.json();
      return data?.choices?.[0]?.message?.content?.trim() || null;
    } catch (_) {
      return null;
    }
  }

  function toArr(val, fallback) {
    if (Array.isArray(val)) return val;
    if (val) return [val];
    if (Array.isArray(fallback)) return fallback;
    return fallback ? [fallback] : [];
  }

  function toggleLimited(arr, id, minCount, maxCount) {
    const list = Array.isArray(arr) ? arr.slice() : [];
    const idx = list.indexOf(id);
    if (idx !== -1) {
      if (list.length > minCount) list.splice(idx, 1);
    } else {
      if (maxCount && list.length >= maxCount) list.shift();
      list.push(id);
    }
    return list;
  }

  // ===== v12 CORE ENGINE: 100% MULTI-SELECT & MUTUAL MATRICES (ZERO FLUFF, BLACK-BOX) =====
  function buildLifestyleBadges(cand) {
    const ind = D.industries.find((x) => x.id === cand.industry);
    const sm = D.smokingOpts.find((x) => x.id === cand.smoking);
    const dr = D.drinkingOpts.find((x) => x.id === cand.drinking);
    const pt = D.petOpts.find((x) => x.id === cand.pets);
    const fp = D.familyPlans.find((x) => x.id === cand.familyPlan);
    const candDiets = toArr(cand.diets, cand.diet);
    const dt = candDiets.length ? D.dietOpts.find((x) => x.id === candDiets[0]) : null;
    const badges = [];
    if (ind) badges.push(ind.label.split(" ")[0] + " " + ind.short);
    if (sm) badges.push(sm.label);
    if (dr) badges.push(dr.label);
    if (pt) badges.push(pt.label.split("（")[0]);
    if (fp) badges.push((fp.label.split(" ")[0] || "") + " " + fp.short);
    if (dt) badges.push((dt.label.split(" ")[0] || "") + " " + dt.short);
    return badges;
  }

  function computeMatch(cand) {
    const p = state.profile;
    const commons = [];
    const highlights = [];
    const vetoReasons = [];
    const vetoIds = {};
    const addVeto = (id, detail) => {
      if (vetoIds[id]) return;
      vetoIds[id] = true;
      vetoReasons.push({ id, detail });
    };

    const rls = p.redlines || [];
    if (rls.includes("no_ldr") && p.city !== cand.city) {
      addVeto("no_ldr", `不在同城（对方在 ${cand.city}），已按你的同城偏好过滤`);
    }
    if (rls.includes("no_smoke") && (["regular", "social", "vape"].includes(cand.smoking) || (cand.redlineHits || []).includes("no_smoke"))) {
      const smObj = D.smokingOpts.find((x) => x.id === cand.smoking);
      addVeto("no_smoke", `吸烟习惯不合（对方：${smObj ? smObj.short : "吸烟"}）`);
    }
    if (rls.includes("no_heavy_drink") && (cand.drinking === "bar_lover" || (cand.redlineHits || []).includes("no_heavy_drink"))) {
      addVeto("no_heavy_drink", "饮酒习惯与你的底线不合");
    }
    if (p.pets === "allergic" && ["has_cat", "has_dog", "has_both"].includes(cand.pets)) {
      const petObj = D.petOpts.find((x) => x.id === cand.pets);
      addVeto("no_pet_allergy", `宠物习惯不合（对方${petObj ? petObj.short : "养宠"}）`);
    }
    if ((p.familyPlan === "marry_kids" && cand.familyPlan === "dink") || (p.familyPlan === "dink" && cand.familyPlan === "marry_kids")) {
      addVeto("family_conflict", "长期婚育方向不一致，已提前为你避开");
    }
    const candIndObj = D.industries.find((x) => x.id === cand.industry);
    const candIndName = candIndObj ? candIndObj.short : (cand.careerLabel || "同行业");
    if (p.industryPref === "avoid_same" && p.industry && cand.industry === p.industry) {
      addVeto("avoid_same_industry", `同为「${candIndName}」行业，已按你的偏好避开同行`);
    }
    if (cand.industry && (p.avoidIndustries || []).includes(cand.industry)) {
      addVeto("avoid_industry_" + cand.industry, `对方从事「${candIndName}」，已按你的避雷行业过滤`);
    }
    rls.forEach((rl) => {
      if (["no_ldr", "no_smoke", "no_heavy_drink"].includes(rl)) return;
      if ((cand.redlineHits || []).includes(rl)) {
        addVeto(rl, (cand.redlineReason && cand.redlineReason[rl]) || "生活习惯与你的底线不合");
      }
    });
    const vetoed = vetoReasons.length > 0;

    let score = 16;

    // A. 全题双向矩阵 & 多选集合交集算法
    if (p.city === cand.city) {
      score += 8;
      commons.push({ icon: "📍", tag: "同城", text: `都在 ${cand.city}` });
    }
    const overlapSlots = toArr(cand.timeSlots).filter((t) => toArr(p.timeSlots).includes(t));
    if (overlapSlots.length > 0) {
      score += Math.min(9, overlapSlots.length * 4);
      const slotNames = overlapSlots.map((id) => D.timeSlots.find((s) => s.id === id)?.label || id);
      commons.push({ icon: "⏰", tag: "有空时间合拍", text: slotNames.slice(0, 2).join(" / ") });
    }
    const overlapBuds = toArr(cand.budgetBands, cand.budgetBand).filter((b) => toArr(p.budgetBands, p.budgetBand).includes(b));
    if (overlapBuds.length > 0) {
      score += Math.min(7, 4 + overlapBuds.length * 1.5);
      const bb = D.budgetBands.find((x) => x.id === overlapBuds[0])?.short || "";
      commons.push({ icon: "🥂", tag: "消费习惯合拍", text: bb });
    }
    const paceMat = M.lovePaceScore(p.lovePace, cand.lovePace);
    score += paceMat.bonus;
    if (paceMat.tag) commons.push({ icon: "💗", tag: paceMat.tag, text: paceMat.text });

    const famMat = M.familyPlanScore(p.familyPlan, cand.familyPlan);
    score += famMat.bonus;
    if (famMat.tag) commons.push({ icon: "🏡", tag: famMat.tag, text: famMat.text });

    const smMat = M.smokingPairScore(p.smoking, cand.smoking);
    score += smMat.bonus;
    if (smMat.tag) commons.push({ icon: "🚭", tag: smMat.tag, text: smMat.text });

    const drMat = M.drinkingPairScore(p.drinking, cand.drinking);
    score += drMat.bonus;
    if (drMat.tag) commons.push({ icon: "🍷", tag: drMat.tag, text: drMat.text });

    const petMat = M.petPairScore(p.pets, cand.pets);
    score += petMat.bonus;
    if (petMat.tag) commons.push({ icon: "🐾", tag: petMat.tag, text: petMat.text });

    const dietRes = M.dietSetScore(toArr(p.diets, p.diet), toArr(cand.diets, cand.diet));
    score += dietRes.bonus;
    if (dietRes.tag) commons.push({ icon: "🍜", tag: dietRes.tag, text: dietRes.text });

    const fitRes = M.fitnessSetScore(toArr(p.fitnesses, p.fitness), toArr(cand.fitnesses, cand.fitness));
    score += fitRes.bonus;
    if (fitRes.tag) commons.push({ icon: "🏃", tag: fitRes.tag, text: fitRes.text });

    const myHobs = toArr(p.hobbies);
    const candHobs = toArr(cand.hobbies);
    const sharedHobs = candHobs.filter((h) => myHobs.includes(h));
    if (sharedHobs.length > 0) {
      score += Math.min(6, sharedHobs.length * 2.5);
      const names = sharedHobs.map((id) => D.hobbies.find((h) => h.id === id)?.short || id);
      commons.push({ icon: "💫", tag: "共同爱好", text: names.slice(0, 2).join(" / ") });
    }
    const overlapDisgusts = toArr(cand.sharedDisgusts, cand.shared_disgust).filter((d) => toArr(p.sharedDisgusts, p.shared_disgust).includes(d));
    if (overlapDisgusts.length > 0) {
      score += Math.min(7, 4 + overlapDisgusts.length * 1.5);
      const dTxt = D.sharedDisgusts.find((x) => x.id === overlapDisgusts[0])?.short || "";
      commons.push({ icon: "⚡", tag: "都不喜欢", text: dTxt });
    }

    // B. 底层黑盒多维互补计算
    const bRes = M.bloodPairScore(p.blood, cand.blood);
    score += bRes.bonus;
    if (bRes.bonus >= 7 && bRes.tag) {
      highlights.push({ icon: "✨", tag: bRes.tag, detail: bRes.why, priority: 83 });
    }

    if (p.industry && cand.industry && p.industry !== cand.industry) {
      let hitInd = false;
      for (const s of M.industrySynergies || []) {
        if ((s.a === p.industry && s.b === cand.industry) || (s.b === p.industry && s.a === cand.industry)) {
          score += 7;
          highlights.push({ icon: "🌐", tag: s.label, detail: s.why, priority: 95 });
          hitInd = true;
          break;
        }
      }
      if (!hitInd && (p.industryPref === "cross_bonus" || p.industryPref === "avoid_same")) {
        score += 5;
        highlights.push({ icon: "🌐", tag: "圈子不重叠", detail: `不同行业（对方：${candIndName}），下班聊生活更有新鲜感`, priority: 84 });
      }
    } else if (p.industry && cand.industry === p.industry && p.industryPref === "cross_bonus") {
      score -= 7;
      highlights.push({ icon: "⚠️", tag: "同行业提示", detail: "工作领域接近，相处时记得把工作留在公司", priority: 86 });
    }

    const tripRes = M.tripRoleScore(p.tripRole, cand.tripRole);
    score += tripRes.bonus;
    if (tripRes.bonus >= 8) highlights.push({ icon: "🧭", tag: tripRes.tag, detail: tripRes.why, priority: tripRes.bonus >= 10 ? 96 : 78 });

    const paceRes = M.paceRoleScore(p.paceRole, cand.paceRole);
    score += paceRes.bonus;
    if (paceRes.bonus >= 8) highlights.push({ icon: "🔥", tag: paceRes.tag, detail: paceRes.why, priority: paceRes.bonus >= 10 ? 94 : 76 });

    const lifeRes = M.lifeRoleSetScore(toArr(p.lifeRoles, p.lifeRole), toArr(cand.lifeRoles, cand.lifeRole));
    score += lifeRes.bonus;
    if (lifeRes.bonus >= 8) highlights.push({ icon: "🏡", tag: lifeRes.tag, detail: lifeRes.why, priority: 90 });

    const mySeason = getSeasonFromZodiac(p.zodiac);
    const candSeason = getSeasonFromZodiac(cand.zodiac);
    const sInfo = M.seasonInfo[mySeason];
    const zRule = M.zodiacTop3[p.zodiac];
    const zRank = zRule ? zRule.top.indexOf(cand.zodiac) : -1;
    if (zRank !== -1) {
      score += 7 - zRank;
      highlights.push({ icon: "✨", tag: "性格气场很搭", detail: zRule.why, priority: 87 - zRank });
    } else if (sInfo && sInfo.best.includes(candSeason)) {
      score += 4;
      highlights.push({ icon: "🍂", tag: "气场互补", detail: sInfo.note, priority: 72 });
    }

    const mRule = M.mbtiGolden[p.mbti];
    const mRank = mRule ? mRule.top.indexOf(cand.mbti) : -1;
    if (mRank !== -1) {
      score += 8 - mRank;
      highlights.push({ icon: "💭", tag: "聊得进心里", detail: mRule.why, priority: 91 - mRank });
    }

    for (const syn of M.hobbySynergies) {
      const hit =
        (myHobs.includes(syn.a) && candHobs.includes(syn.b)) ||
        (myHobs.includes(syn.b) && candHobs.includes(syn.a));
      if (hit) {
        score += 5;
        highlights.push({ icon: "🎬", tag: syn.label, detail: syn.why, priority: 85 });
        break;
      }
    }

    const conf = M.conflictScore(p.conflictStyle, cand.conflictStyle);
    score += conf.bonus;
    highlights.push({
      icon: conf.isWarn ? "⚠️" : "🛡️",
      tag: conf.tag,
      detail: conf.why,
      priority: conf.isWarn ? 99 : 88
    });

    const pb = state.peerBonus[cand.id] || 0;
    if (pb !== 0) {
      score += pb;
      highlights.push({
        icon: "💕",
        tag: pb > 0 ? "合拍度上调" : "推荐权重已调整",
        detail: pb > 0 ? "结合你互动后的真实感受，已优先为你推荐" : "已结合你的真实感受调低排序",
        priority: 98
      });
    }

    highlights.sort((a, b) => b.priority - a.priority);
    const cityTxt = p.city === cand.city ? `同在${cand.city}` : "虽在不同城市";
    const top1 = highlights[0] ? highlights[0].detail : "生活节奏和相处方式挺合得来";
    const humanLetter = `${cityTxt}，日常习惯与长期方向都很合拍；相处上${top1}，属于聊起来轻松、越处越踏实的类型。`;

    return {
      score: Math.max(55, Math.min(99, Math.round(score))),
      commons,
      chemistries: highlights.slice(0, 3),
      lifestyleBadges: buildLifestyleBadges(cand),
      vetoed,
      vetoReasons,
      seasonShort: M.seasonInfo[candSeason]?.label || "",
      humanLetter
    };
  }

  function getRankedCandidates() {
    const all = D.candidates.map((c) => ({ cand: c, match: computeMatch(c) }));
    const active = all.filter((x) => !x.match.vetoed).sort((a, b) => b.match.score - a.match.score);
    const vetoed = all.filter((x) => x.match.vetoed).sort((a, b) => b.match.score - a.match.score);
    return { active, vetoed, all };
  }

  // ===== v11 ANTI-PLAYBOY MONOGAMY FOCUS ORDER GUARD (10 -> 5 -> 3 -> 1) =====
  function filterCandidatesByOrder(activeRanked) {
    const order = state.order;
    const closedSet = order.closedForeverIds || [];
    const unmatchedToday = order.unmatchedTodayIds || [];
    const available = activeRanked.filter((x) => !closedSet.includes(x.cand.id) && !unmatchedToday.includes(x.cand.id));
    const closedList = activeRanked.filter((x) => closedSet.includes(x.cand.id));

    if (order.focusLockPeerId) {
      const locked = available.filter((x) => x.cand.id === order.focusLockPeerId);
      return {
        mode: "focus_locked",
        focusPeer: locked[0] || null,
        visibleList: locked,
        hiddenCount: Math.max(0, available.length - locked.length),
        closedList
      };
    }

    const discoverIds = (order.dailyDiscoverIds || []).slice();
    for (let i = 0; i < available.length && discoverIds.length < ORDER_RULES.MAX_DAILY_DISCOVER; i++) {
      if (!discoverIds.includes(available[i].cand.id)) {
        discoverIds.push(available[i].cand.id);
      }
    }
    order.dailyDiscoverIds = discoverIds;

    const visibleList = available.filter((x) => discoverIds.includes(x.cand.id));
    return {
      mode: "normal",
      focusPeer: null,
      visibleList,
      hiddenCount: Math.max(0, available.length - visibleList.length),
      closedList
    };
  }

  function confirmMatch(peerId) {
    const order = state.order;
    if ((order.closedForeverIds || []).includes(peerId)) {
      return { allowed: false, reason: "你与对方曾深聊并体面告别，按防花心秩序永久不再重复匹配" };
    }
    if (order.focusLockPeerId && order.focusLockPeerId !== peerId) {
      return { allowed: false, reason: "你已进入 1v1 专属专注期！想匹配其他人，必须先与当前专注对象体面取消匹配" };
    }
    if ((order.matchedPeerIds || []).includes(peerId)) {
      return { allowed: true, alreadyMatched: true, newlyMatched: false };
    }
    const confirmed = order.dailyConfirmedMatchIds || [];
    if (!confirmed.includes(peerId) && confirmed.length >= ORDER_RULES.MAX_DAILY_MATCH) {
      return {
        allowed: false,
        reason: `今日确认匹配已达上限 (${ORDER_RULES.MAX_DAILY_MATCH}/${ORDER_RULES.MAX_DAILY_MATCH} 人)，先把精力留给破冰页里已匹配的 TA 吧`
      };
    }
    order.matchedPeerIds.push(peerId);
    if (!confirmed.includes(peerId)) order.dailyConfirmedMatchIds.push(peerId);
    return { allowed: true, alreadyMatched: false, newlyMatched: true };
  }

  function getMatchedWindowIds() {
    const order = state.order;
    const closedSet = order.closedForeverIds || [];
    const unmatched = order.unmatchedTodayIds || [];
    const list = (order.matchedPeerIds || []).filter((id) => !closedSet.includes(id) && !unmatched.includes(id));
    if (order.focusLockPeerId) return [order.focusLockPeerId];
    return list;
  }

  function canChatWith(peerId) {
    const order = state.order;
    if ((order.closedForeverIds || []).includes(peerId)) {
      return { allowed: false, reason: "你与对方曾深聊并体面告别，按防花心秩序永久不再重复匹配" };
    }
    if (order.focusLockPeerId && order.focusLockPeerId !== peerId) {
      return { allowed: false, reason: "你已进入专属专注期！想聊其他人，必须先与当前专注对象体面取消匹配" };
    }
    const chatted = order.dailyChattedIds || [];
    if (!chatted.includes(peerId) && chatted.length >= ORDER_RULES.MAX_DAILY_CHAT) {
      return {
        allowed: false,
        reason: `今日同时在聊已达上限 (${ORDER_RULES.MAX_DAILY_CHAT}/${ORDER_RULES.MAX_DAILY_CHAT} 人)，拒绝广撒网养鱼！可先在已聊对象里推进或体面取消一位`
      };
    }
    return { allowed: true };
  }

  function recordUserMessage(peerId) {
    const check = canChatWith(peerId);
    if (!check.allowed) return { ...check, triggeredFocus: false };
    const order = state.order;
    if (!order.matchedPeerIds.includes(peerId)) order.matchedPeerIds.push(peerId);
    if (!order.dailyConfirmedMatchIds.includes(peerId)) order.dailyConfirmedMatchIds.push(peerId);
    if (!order.dailyChattedIds.includes(peerId)) order.dailyChattedIds.push(peerId);
    order.msgCounts[peerId] = (order.msgCounts[peerId] || 0) + 1;
    const count = order.msgCounts[peerId];
    let triggeredFocus = false;
    if (!order.focusLockPeerId && count >= ORDER_RULES.FOCUS_LOCK_MSGS) {
      order.focusLockPeerId = peerId;
      triggeredFocus = true;
    }
    return { allowed: true, count, triggeredFocus };
  }

  function unmatchPeer(peerId) {
    const order = state.order;
    const count = order.msgCounts[peerId] || 0;
    let bannedForever = false;
    if (count >= ORDER_RULES.NO_REMATCH_MSGS) {
      if (!order.closedForeverIds.includes(peerId)) order.closedForeverIds.push(peerId);
      bannedForever = true;
    }
    if (!order.unmatchedTodayIds) order.unmatchedTodayIds = [];
    if (!order.unmatchedTodayIds.includes(peerId)) order.unmatchedTodayIds.push(peerId);
    order.matchedPeerIds = (order.matchedPeerIds || []).filter((id) => id !== peerId);
    if (order.focusLockPeerId === peerId) order.focusLockPeerId = null;
    return { count, bannedForever };
  }

  function openUnmatchModal(peerId) {
    const cand = D.candidates.find((c) => c.id === peerId);
    if (!cand) return;
    state.pendingUnmatchPeerId = peerId;
    const count = state.order.msgCounts[peerId] || 0;
    const willBan = count >= ORDER_RULES.NO_REMATCH_MSGS;
    const isLocked = state.order.focusLockPeerId === peerId;
    $("unmatchModalDesc").innerHTML = `
      确定与 <strong>${esc(cand.name)}</strong> 体面取消匹配吗？<br/>
      ${isLocked ? "• 将解除当前「🔒 专属专注锁」，重新恢复查看其他匹配对象。<br/>" : ""}
      ${
        willBan
          ? `<span style="color:var(--danger-text)">• 你们已深聊 <strong>${count}</strong> 条（≥ ${ORDER_RULES.NO_REMATCH_MSGS} 条），按防花心秩序取消后将<strong>永久不再重复匹配</strong>！</span>`
          : `• 当前累计仅聊 ${count} 条（未满 ${ORDER_RULES.NO_REMATCH_MSGS} 条），体面告别并释放今日名额。`
      }
    `;
    $("unmatchModal").classList.remove("hidden");
  }

  function confirmUnmatchPeer() {
    const peerId = state.pendingUnmatchPeerId;
    $("unmatchModal").classList.add("hidden");
    if (!peerId) return;
    const cand = D.candidates.find((c) => c.id === peerId);
    const res = unmatchPeer(peerId);
    state.pendingUnmatchPeerId = null;
    state.letterIndex = 0;

    const winIds = getMatchedWindowIds();
    state.activePeerId = winIds.length ? winIds[0] : "";
    renderAll();
    openMatchedChatView(state.activePeerId, false);
    switchScreen("discover");
    toast(
      res.bannedForever
        ? `🌿 已与 ${cand?.name || "对方"} 取消匹配并永久不再复配；专属专注锁已解除！`
        : `🌿 已与 ${cand?.name || "对方"} 体面取消匹配`
    );
  }

  // ===== ≥3 CLEAR-FACE PHOTO CHECKER =====
  function validateWebPhoto(dataUrl) {
    return new Promise((resolve) => {
      const img = new Image();
      img.onload = async () => {
        const w = img.naturalWidth || img.width || 0;
        const h = img.naturalHeight || img.height || 0;
        if (w < 300 || h < 300) {
          return resolve({ passed: false, width: w, height: h, reason: `分辨率过低 (${w}×${h})，需至少 300×300 清晰露脸照` });
        }
        if (Math.max(w / h, h / w) > 2.6) {
          return resolve({ passed: false, width: w, height: h, reason: "图片比例过长（疑似聊天截图/长图），请上传正常生活照" });
        }
        if (typeof window.FaceDetector === "function") {
          try {
            const detector = new window.FaceDetector({ fastMode: true, maxDetectedFaces: 3 });
            const faces = await detector.detect(img);
            if (!faces || faces.length === 0) {
              return resolve({ passed: false, width: w, height: h, reason: "未检出清晰正脸（疑似背影/风景/口罩遮挡），请上传露脸照" });
            }
          } catch (_) {}
        }
        try {
          const cw = 96, ch = 96;
          const cv = document.createElement("canvas");
          cv.width = cw;
          cv.height = ch;
          const ctx = cv.getContext("2d");
          ctx.drawImage(img, 0, 0, cw, ch);
          const data = ctx.getImageData(0, 0, cw, ch).data;
          let sumLum = 0, edgeSum = 0, edgeCount = 0, skinPixels = 0, centerPixels = 0;
          const x0 = Math.floor(cw * 0.2), x1 = Math.floor(cw * 0.8);
          const y0 = Math.floor(ch * 0.12), y1 = Math.floor(ch * 0.82);
          for (let y = 1; y < ch - 1; y++) {
            for (let x = 1; x < cw - 1; x++) {
              const idx = (y * cw + x) * 4;
              const r = data[idx], g = data[idx + 1], b = data[idx + 2];
              const lum = 0.299 * r + 0.587 * g + 0.114 * b;
              sumLum += lum;
              const idxR = (y * cw + x + 1) * 4;
              const idxD = ((y + 1) * cw + x) * 4;
              const lumR = 0.299 * data[idxR] + 0.587 * data[idxR + 1] + 0.114 * data[idxR + 2];
              const lumD = 0.299 * data[idxD] + 0.587 * data[idxD + 1] + 0.114 * data[idxD + 2];
              edgeSum += Math.abs(lum - lumR) + Math.abs(lum - lumD);
              edgeCount++;
              if (x >= x0 && x <= x1 && y >= y0 && y <= y1) {
                centerPixels++;
                const cb = 128 - 0.168736 * r - 0.331264 * g + 0.5 * b;
                const cr = 128 + 0.5 * r - 0.418688 * g - 0.081312 * b;
                if (cb >= 75 && cb <= 130 && cr >= 131 && cr <= 178 && lum >= 45 && lum <= 245) skinPixels++;
              }
            }
          }
          const avgLum = sumLum / Math.max(1, edgeCount);
          const avgEdge = edgeSum / Math.max(1, edgeCount);
          const skinRatio = skinPixels / Math.max(1, centerPixels);
          if (avgLum < 32) return resolve({ passed: false, width: w, height: h, reason: "光线过暗看不清五官，请换一张清晰正脸照" });
          if (avgLum > 246) return resolve({ passed: false, width: w, height: h, reason: "画面严重过曝或空白，未检出清晰人脸" });
          if (avgEdge < 5.5) return resolve({ passed: false, width: w, height: h, reason: "画面偏糊/虚焦或纯色图，请上传五官清晰的近景照片" });
          if (skinRatio < 0.055) return resolve({ passed: false, width: w, height: h, reason: "未检测到清晰露脸人像（疑似风景/背影/遮挡），请上传正面露脸照" });
        } catch (_) {}
        resolve({ passed: true, width: w, height: h, reason: "已通过清晰度与正脸人像检测" });
      };
      img.onerror = () => resolve({ passed: false, width: 0, height: 0, reason: "图片格式损坏，请重新上传" });
      img.src = dataUrl;
    });
  }

  function createDemoPortraitUrl(mode, seedIdx) {
    const cv = document.createElement("canvas");
    cv.width = 420;
    cv.height = 540;
    const ctx = cv.getContext("2d");
    if (mode === "blur") {
      const g = ctx.createLinearGradient(0, 0, 420, 540);
      g.addColorStop(0, "#101622");
      g.addColorStop(1, "#1c2838");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, 420, 540);
      return cv.toDataURL("image/jpeg", 0.85);
    }
    const palettes = [
      ["#4f3448", "#c88672", "暖阳街拍"],
      ["#2d3e52", "#c48f6e", "咖啡馆近景"],
      ["#3f354f", "#d69d82", "胶片人像"]
    ];
    const [bg1, bg2, tag] = palettes[seedIdx % palettes.length];
    const g = ctx.createLinearGradient(0, 0, 420, 540);
    g.addColorStop(0, bg1);
    g.addColorStop(1, bg2);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 420, 540);
    ctx.fillStyle = "#2b2029";
    ctx.beginPath();
    ctx.ellipse(210, 470, 130, 110, 0, Math.PI, 0);
    ctx.fill();
    ctx.fillStyle = "#24191e";
    ctx.beginPath();
    ctx.ellipse(210, 215, 96, 112, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#eac0a4";
    ctx.beginPath();
    ctx.ellipse(210, 232, 74, 92, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#2a1d20";
    ctx.beginPath();
    ctx.arc(182, 220, 7, 0, Math.PI * 2);
    ctx.arc(238, 220, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#8a4d42";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(210, 260, 20, 0.15 * Math.PI, 0.85 * Math.PI);
    ctx.stroke();
    ctx.fillStyle = "rgba(255,255,255,0.85)";
    ctx.font = "bold 20px sans-serif";
    ctx.fillText(`演示清晰人像 · ${tag}`, 110, 504);
    return cv.toDataURL("image/jpeg", 0.92);
  }

  async function processUploadedDataUrls(urls) {
    let added = 0;
    let rejectMsg = "";
    for (const url of urls) {
      if (state.userPhotos.length >= 6) break;
      const res = await validateWebPhoto(url);
      if (res.passed) {
        state.userPhotos.push({ id: "wp_" + Date.now() + "_" + Math.random().toString(36).slice(2, 6), url, width: res.width, height: res.height });
        added++;
      } else {
        rejectMsg = res.reason;
      }
    }
    state.lastRejectMsg = rejectMsg;
    if (!$("h5Overlay").classList.contains("hidden") && state.h5Step === 4) renderH5Step();
    renderProfile();
    if (added > 0 && !rejectMsg) toast(`✅ ${added} 张照片通过清晰正脸核验！（当前 ${state.userPhotos.length}/3 张）`);
    else if (rejectMsg) toast(`🚫 已拦截不合格照片：${rejectMsg}`);
  }

  function handleFileListUpload(fileList) {
    const files = Array.from(fileList || []).slice(0, 6 - state.userPhotos.length);
    if (!files.length) return;
    Promise.all(
      files.map(
        (f) =>
          new Promise((resolve) => {
            const reader = new FileReader();
            reader.onload = () => resolve(reader.result);
            reader.onerror = () => resolve(null);
            reader.readAsDataURL(f);
          })
      )
    ).then((urls) => processUploadedDataUrls(urls.filter(Boolean)));
  }

  function renderPhotoGridHtml(photos, allowAdd) {
    const filled = photos
      .map(
        (ph, idx) => `<div class="photo-slot filled" data-psetmain="${idx}" title="点击设为主头像">
          <img src="${ph.url}" alt="清晰露脸照 ${idx + 1}" />
          ${idx === 0 ? '<span class="photo-main-tag">主头像</span>' : ""}
          <span class="photo-ok-tag">✓ 清晰正脸</span>
          <button type="button" class="photo-del-btn" data-pdel="${idx}" title="删除">✕</button>
        </div>`
      )
      .join("");
    const addSlot =
      allowAdd && photos.length < 6
        ? `<div class="photo-slot" data-padd="1"><span style="font-size:24px;color:var(--accent)">＋</span><span>上传露脸照</span></div>`
        : "";
    return filled + addSlot;
  }

  function bindPhotoGridEvents(container) {
    if (!container) return;
    const addBtn = container.querySelector("[data-padd]");
    if (addBtn) addBtn.addEventListener("click", () => $("globalPhotoInput").click());
    container.querySelectorAll("[data-pdel]").forEach((btn) =>
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        state.userPhotos.splice(Number(btn.dataset.pdel), 1);
        if (!$("h5Overlay").classList.contains("hidden") && state.h5Step === 4) renderH5Step();
        renderProfile();
      })
    );
    container.querySelectorAll("[data-psetmain]").forEach((slot) =>
      slot.addEventListener("click", () => {
        const idx = Number(slot.dataset.psetmain);
        if (idx === 0) return;
        const picked = state.userPhotos.splice(idx, 1)[0];
        state.userPhotos.unshift(picked);
        if (!$("h5Overlay").classList.contains("hidden") && state.h5Step === 4) renderH5Step();
        renderProfile();
        toast("✨ 已将这张清晰露脸照设为你的主头像！");
      })
    );
  }

  // ===== 5-STEP MULTI-SELECT ZERO-FLUFF ONBOARDING (ZERO ALGORITHM DISCLOSURE) =====
  function renderH5Step() {
    const step = state.h5Step;
    const p = state.profile;
    $("h5ProgressFill").style.width = `${((step + 1) / 5) * 100}%`;
    $("h5ReliabilityBadge").textContent = `💗 建立同频档案 · 第 ${step + 1}/5 步`;
    const box = $("h5StepView");

    if (step === 0) {
      const paceHtml = D.lovePaces
        .map((x) => `<button type="button" class="h5-opt-btn ${p.lovePace === x.id ? "picked" : ""}" data-pace="${x.id}" style="padding:9px 11px;font-size:12.5px"><span>${x.label}</span></button>`)
        .join("");
      const cityOpts = D.cities.map((c) => `<option value="${c}" ${p.city === c ? "selected" : ""}>📍 ${c}</option>`).join("");
      const slotHtml = D.timeSlots.map((s) => `<button type="button" class="h5-chip-btn ${p.timeSlots.includes(s.id) ? "picked" : ""}" data-slot="${s.id}">${s.label}</button>`).join("");
      const budHtml = D.budgetBands.map((b) => `<button type="button" class="h5-chip-btn ${p.budgetBands.includes(b.id) ? "picked" : ""}" data-bud="${b.id}">${b.label}</button>`).join("");
      const rlHtml = D.redlines.map((r) => `<button type="button" class="h5-chip-btn ${p.redlines.includes(r.id) ? "danger-picked" : ""}" data-rl="${r.id}">${r.label}</button>`).join("");

      box.innerHTML = `
        <span class="privacy-pill">第 1 / 5 步 · 恋爱节奏与现实基本盘</span>
        <h3 class="h5-q-title" style="font-size:16.5px">先了解一下你的现状和期待</h3>
        <div class="h5-opt-list" style="gap:6px">${paceHtml}</div>

        <div class="deep-q-item">
          <div class="row-between">
            <span class="small" style="font-weight:600">所在城市 &amp; 方便见面的时间（可多选）</span>
            <select id="h5CitySel" class="compact-select">${cityOpts}</select>
          </div>
          <div class="h5-chip-grid" style="margin-top:6px">${slotHtml}</div>
        </div>

        <div class="deep-q-item">
          <div class="small" style="font-weight:600;margin-bottom:5px">平时约会最舒服的消费区间（可多选 1–2 项）</div>
          <div class="h5-chip-grid">${budHtml}</div>
        </div>

        <div class="deep-q-item" style="border:1px solid var(--danger-border)">
          <div class="small" style="font-weight:600;color:var(--danger-text)">🚫 绝不妥协的恋爱底线（可多选，选中的绝不推给你）</div>
          <div class="h5-chip-grid" style="margin-top:5px">${rlHtml}</div>
        </div>

        <button id="h5NextBtn" class="btn btn-primary full-btn">下一步：生活习惯与行业偏好 →</button>
      `;

      box.querySelectorAll("[data-pace]").forEach((b) => b.addEventListener("click", () => { p.lovePace = b.dataset.pace; renderH5Step(); }));
      $("h5CitySel").addEventListener("change", (e) => (p.city = e.target.value));
      box.querySelectorAll("[data-slot]").forEach((b) =>
        b.addEventListener("click", () => {
          p.timeSlots = toggleLimited(p.timeSlots, b.dataset.slot, 1, 7);
          renderH5Step();
        })
      );
      box.querySelectorAll("[data-bud]").forEach((b) =>
        b.addEventListener("click", () => {
          p.budgetBands = toggleLimited(p.budgetBands, b.dataset.bud, 1, 2);
          renderH5Step();
        })
      );
      box.querySelectorAll("[data-rl]").forEach((b) =>
        b.addEventListener("click", () => {
          p.redlines = toggleLimited(p.redlines, b.dataset.rl, 0, 10);
          renderH5Step();
        })
      );
      $("h5NextBtn").addEventListener("click", () => { state.h5Step = 1; renderH5Step(); });
      return;
    }

    // STEP 2: 行业、烟酒宠物、多选饮食与运动、长期方向
    if (step === 1) {
      const indOpts = D.industries.map((x) => `<option value="${x.id}" ${p.industry === x.id ? "selected" : ""}>${x.label}</option>`).join("");
      const indPrefHtml = D.industryPrefs
        .map((x) => `<button type="button" class="h5-opt-btn ${p.industryPref === x.id ? "picked" : ""}" data-lk="industryPref" data-lv="${x.id}" style="padding:8px 10px;font-size:12px"><span>${x.label}</span></button>`)
        .join("");
      const avoidIndHtml = D.industries
        .map((x) => `<button type="button" class="h5-chip-btn ${(p.avoidIndustries || []).includes(x.id) ? "danger-picked" : ""}" data-avoidind="${x.id}" style="padding:5px 8px;font-size:11.5px">${x.short}</button>`)
        .join("");
      const mkChips = (arr, cur, key) =>
        arr.map((x) => `<button type="button" class="h5-chip-btn ${cur === x.id ? "picked" : ""}" data-lk="${key}" data-lv="${x.id}" style="padding:5px 9px;font-size:11.5px">${x.label}</button>`).join("");
      const mkMultiChips = (arr, curArr, attr) =>
        arr.map((x) => `<button type="button" class="h5-chip-btn ${curArr.includes(x.id) ? "picked" : ""}" ${attr}="${x.id}" style="padding:5px 9px;font-size:11.5px">${x.label}</button>`).join("");
      const famHtml = D.familyPlans
        .map((x) => `<button type="button" class="h5-opt-btn ${p.familyPlan === x.id ? "picked" : ""}" data-lk="familyPlan" data-lv="${x.id}" style="padding:8px 10px;font-size:12px"><span>${x.label}</span></button>`)
        .join("");

      box.innerHTML = `
        <span class="privacy-pill">第 2 / 5 步 · 生活习惯与长期方向</span>
        <h3 class="h5-q-title" style="font-size:16px">日常习惯对得上，相处才不累</h3>

        <div class="deep-q-item">
          <div class="row-between">
            <span class="small" style="font-weight:600">1. 我的行业</span>
            <select id="h5IndSel" class="compact-select">${indOpts}</select>
          </div>
          <div class="h5-opt-list" style="gap:5px;margin-top:6px">${indPrefHtml}</div>
          <div class="small" style="color:var(--danger-text);margin:7px 0 4px;font-size:11.5px">🚫 想避开的特定行业（可多选）：</div>
          <div class="h5-chip-grid" style="gap:5px">${avoidIndHtml}</div>
        </div>

        <div class="deep-q-item">
          <div class="small" style="font-weight:600;margin-bottom:5px">2. 吸烟、饮酒与宠物态度</div>
          <div class="h5-chip-grid" style="gap:5px">${mkChips(D.smokingOpts, p.smoking, "smoking")}</div>
          <div class="h5-chip-grid" style="gap:5px;margin-top:6px">${mkChips(D.drinkingOpts, p.drinking, "drinking")}</div>
          <div class="h5-chip-grid" style="gap:5px;margin-top:6px">${mkChips(D.petOpts, p.pets, "pets")}</div>
        </div>

        <div class="deep-q-item">
          <div class="small" style="font-weight:600;margin-bottom:5px">3. 饮食口味（可多选 1–3 项）与运动方式（可多选 1–2 项）</div>
          <div class="h5-chip-grid" style="gap:5px">${mkMultiChips(D.dietOpts, p.diets, "data-mdiet")}</div>
          <div class="h5-chip-grid" style="gap:5px;margin-top:6px">${mkMultiChips(D.fitnessOpts, p.fitnesses, "data-mfit")}</div>
        </div>

        <div class="deep-q-item" style="border:1px solid var(--warn-border)">
          <div class="small" style="font-weight:600;color:var(--warn-text);margin-bottom:5px">4. 对未来家庭与婚育的真实想法</div>
          <div class="h5-opt-list" style="gap:5px">${famHtml}</div>
        </div>

        <div class="h5-foot-row">
          <button id="h5PrevBtn" class="btn btn-ghost small-btn">← 上一步</button>
          <button id="h5NextBtn" class="btn btn-primary" style="flex:1">下一步：性格名片 →</button>
        </div>
      `;

      $("h5IndSel").addEventListener("change", (e) => { p.industry = e.target.value; });
      box.querySelectorAll("[data-lk]").forEach((b) =>
        b.addEventListener("click", () => {
          p[b.dataset.lk] = b.dataset.lv;
          renderH5Step();
        })
      );
      box.querySelectorAll("[data-avoidind]").forEach((b) =>
        b.addEventListener("click", () => {
          p.avoidIndustries = toggleLimited(p.avoidIndustries, b.dataset.avoidind, 0, 8);
          renderH5Step();
        })
      );
      box.querySelectorAll("[data-mdiet]").forEach((b) =>
        b.addEventListener("click", () => {
          p.diets = toggleLimited(p.diets, b.dataset.mdiet, 1, 3);
          renderH5Step();
        })
      );
      box.querySelectorAll("[data-mfit]").forEach((b) =>
        b.addEventListener("click", () => {
          p.fitnesses = toggleLimited(p.fitnesses, b.dataset.mfit, 1, 2);
          renderH5Step();
        })
      );
      $("h5PrevBtn").addEventListener("click", () => { state.h5Step = 0; renderH5Step(); });
      $("h5NextBtn").addEventListener("click", () => { state.h5Step = 2; renderH5Step(); });
      return;
    }

    // STEP 3: 星座 + MBTI + 血型（完全黑盒，不泄露任何公式）
    if (step === 2) {
      const zHtml = Object.keys(M.zodiacTop3).map((z) => `<button type="button" class="h5-chip-btn ${p.zodiac === z ? "picked" : ""}" data-zod="${z}" style="padding:6px 10px;font-size:12px">${z}座</button>`).join("");
      const mOpts = Object.keys(M.mbtiGolden).map((m) => `<option value="${m}" ${p.mbti === m ? "selected" : ""}>${m}</option>`).join("");
      const bloodBtns = D.bloodOptions
        .map((b) => `<button type="button" class="h5-chip-btn ${p.blood === b.id ? "picked" : ""}" data-bld="${b.id}" style="padding:6px 10px;font-size:12px">${b.label}</button>`)
        .join("");

      box.innerHTML = `
        <span class="privacy-pill">第 3 / 5 步 · 你的性格名片</span>
        <h3 class="h5-q-title" style="font-size:16.5px">选出最贴近你的 3 项个人特质</h3>

        <div class="deep-q-item">
          <div class="small" style="font-weight:600;margin-bottom:6px">1. 你的星座</div>
          <div class="h5-chip-grid" style="gap:6px">${zHtml}</div>
        </div>

        <div class="deep-q-item">
          <div class="row-between">
            <span class="small" style="font-weight:600">2. 你的 MBTI</span>
            <select id="h5MbtiSel" class="compact-select">${mOpts}</select>
          </div>
        </div>

        <div class="deep-q-item">
          <div class="small" style="font-weight:600;margin-bottom:6px">3. 你的血型</div>
          <div class="h5-chip-grid" style="gap:6px">${bloodBtns}</div>
        </div>

        <div class="h5-foot-row">
          <button id="h5PrevBtn" class="btn btn-ghost small-btn">← 上一步</button>
          <button id="h5NextBtn" class="btn btn-primary" style="flex:1">下一步：相处习惯、爱好与雷点 →</button>
        </div>
      `;

      box.querySelectorAll("[data-zod]").forEach((b) => b.addEventListener("click", () => { p.zodiac = b.dataset.zod; renderH5Step(); }));
      $("h5MbtiSel").addEventListener("change", (e) => { p.mbti = e.target.value; renderH5Step(); });
      box.querySelectorAll("[data-bld]").forEach((b) => b.addEventListener("click", () => { p.blood = b.dataset.bld; renderH5Step(); }));
      $("h5PrevBtn").addEventListener("click", () => { state.h5Step = 1; renderH5Step(); });
      $("h5NextBtn").addEventListener("click", () => { state.h5Step = 3; renderH5Step(); });
      return;
    }

    // STEP 4: 相处风格、情绪修复、多选生活主场/爱好/雷点（零冗余作息题！）
    if (step === 3) {
      const mkOpts = (arr, cur, key) =>
        arr.map((x) => `<button type="button" class="h5-opt-btn ${cur === x.id ? "picked" : ""}" data-k="${key}" data-v="${x.id}" style="padding:8px 10px;font-size:12px"><span>${x.label}</span></button>`).join("");
      const lifeHtml = D.lifeRoles
        .map((x) => `<button type="button" class="h5-opt-btn ${p.lifeRoles.includes(x.id) ? "picked" : ""}" data-mlife="${x.id}" style="padding:8px 10px;font-size:12px"><span>${x.label}</span></button>`)
        .join("");
      const hobHtml = D.hobbies.map((h) => `<button type="button" class="h5-chip-btn ${p.hobbies.includes(h.id) ? "picked" : ""}" data-hob="${h.id}" style="padding:6px 9px;font-size:12px">${h.label}</button>`).join("");
      const disHtml = D.sharedDisgusts.map((d) => `<button type="button" class="h5-chip-btn ${p.sharedDisgusts.includes(d.id) ? "picked" : ""}" data-mdis="${d.id}" style="padding:6px 9px;font-size:11.5px">${d.label}</button>`).join("");

      box.innerHTML = `
        <span class="privacy-pill">第 4 / 5 步 · 相处风格、爱好与雷点</span>
        <h3 class="h5-q-title" style="font-size:16.5px">真实做自己就好，多项符合都可以选</h3>

        <div class="deep-q-item">
          <div class="small" style="font-weight:600;margin-bottom:5px">1. 和人出门约会或旅游时，你通常更习惯？</div>
          <div class="h5-opt-list" style="gap:5px">${mkOpts(D.tripRoles, p.tripRole, "tripRole")}</div>
        </div>

        <div class="deep-q-item">
          <div class="small" style="font-weight:600;margin-bottom:5px">2. 遇到有好感的人，你更像哪种节奏？</div>
          <div class="h5-opt-list" style="gap:5px">${mkOpts(D.paceRoles, p.paceRole, "paceRole")}</div>
        </div>

        <div class="deep-q-item">
          <div class="small" style="font-weight:600;margin-bottom:5px">3. 周末或下班后最舒服的状态？（可多选 1–2 项）</div>
          <div class="h5-opt-list" style="gap:5px">${lifeHtml}</div>
        </div>

        <div class="deep-q-item">
          <div class="small" style="font-weight:600;margin-bottom:5px">4. 闹别扭或有点不开心时，你的真实反应？</div>
          <div class="h5-opt-list" style="gap:5px">${mkOpts(D.conflictStyles, p.conflictStyle, "conflictStyle")}</div>
        </div>

        <div class="deep-q-item">
          <div class="small" style="font-weight:600;margin-bottom:5px">5. 平时真正在玩的爱好（可多选 1–4 项）</div>
          <div class="h5-chip-grid">${hobHtml}</div>
        </div>

        <div class="deep-q-item">
          <div class="small" style="font-weight:600;margin-bottom:5px">6. 最容易让你瞬间下头的约会小事？（可多选 1–3 项）</div>
          <div class="h5-chip-grid">${disHtml}</div>
        </div>

        <div class="h5-foot-row">
          <button id="h5PrevBtn" class="btn btn-ghost small-btn">← 上一步</button>
          <button id="h5NextBtn" class="btn btn-primary" style="flex:1">最后一步：上传 3 张清晰露脸照 →</button>
        </div>
      `;

      box.querySelectorAll("[data-k]").forEach((b) => b.addEventListener("click", () => { p[b.dataset.k] = b.dataset.v; renderH5Step(); }));
      box.querySelectorAll("[data-mlife]").forEach((b) =>
        b.addEventListener("click", () => {
          p.lifeRoles = toggleLimited(p.lifeRoles, b.dataset.mlife, 1, 2);
          renderH5Step();
        })
      );
      box.querySelectorAll("[data-hob]").forEach((b) =>
        b.addEventListener("click", () => {
          p.hobbies = toggleLimited(p.hobbies, b.dataset.hob, 1, 4);
          renderH5Step();
        })
      );
      box.querySelectorAll("[data-mdis]").forEach((b) =>
        b.addEventListener("click", () => {
          p.sharedDisgusts = toggleLimited(p.sharedDisgusts, b.dataset.mdis, 1, 3);
          renderH5Step();
        })
      );
      $("h5PrevBtn").addEventListener("click", () => { state.h5Step = 2; renderH5Step(); });
      $("h5NextBtn").addEventListener("click", () => { state.h5Step = 4; renderH5Step(); });
      return;
    }

    // STEP 5: 至少 3 张清晰正脸真实照
    const okCount = state.userPhotos.length;
    box.innerHTML = `
      <span class="privacy-pill">第 5 / 5 步 · 真实形象核验</span>
      <h3 class="h5-q-title" style="font-size:16.5px">请上传至少 3 张清晰的本人露脸照</h3>

      <div class="shift-box" style="font-size:11.5px;line-height:1.5">
        <strong>📸 真人真脸社区公约</strong><br/>
        • 必须上传至少 3 张五官清晰的近景生活照（自动拦截糊图、背影或风景照）<br/>
        • 仅向同样通过正脸核验的用户展示，第 1 张作为你的主头像
      </div>

      <div class="deep-q-item">
        <div class="row-between">
          <span class="small" style="font-weight:700">已通过清晰正脸核验：${okCount} / 3 张（最多 6 张）</span>
          <span class="badge ${okCount >= 3 ? "badge-good" : "badge-danger"}">${okCount >= 3 ? "✅ 已达标" : `还差 ${3 - okCount} 张`}</span>
        </div>
        <div id="h5PhotoGrid" class="photo-grid">${renderPhotoGridHtml(state.userPhotos, true)}</div>
        ${state.lastRejectMsg ? `<div class="veto-box" style="margin-top:8px;padding:8px 10px">🚫 <strong>已拦截不合格照片：</strong>${esc(state.lastRejectMsg)}</div>` : ""}
        <div class="btn-row" style="margin-top:8px">
          <button type="button" id="h5UploadBtn" class="btn btn-soft small-btn">📤 上传本地照片</button>
          <button type="button" id="h5Demo3Btn" class="btn btn-soft small-btn">✨ 演示:生成3张清晰照</button>
          <button type="button" id="h5DemoBlurBtn" class="btn btn-soft small-btn">🧪 测模糊拦截</button>
        </div>
      </div>

      <div class="h5-foot-row">
        <button id="h5PrevBtn" class="btn btn-ghost small-btn">← 上一步</button>
        <button id="h5FinishBtn" class="btn btn-primary" style="flex:1" ${okCount < 3 ? "disabled" : ""}>
          ${okCount >= 3 ? "✨ 完成建档，看看今晚有谁和你同频 →" : `请先传满 3 张清晰露脸照 (${okCount}/3)`}
        </button>
      </div>
    `;

    bindPhotoGridEvents($("h5PhotoGrid"));
    $("h5UploadBtn").addEventListener("click", () => $("globalPhotoInput").click());
    $("h5Demo3Btn").addEventListener("click", () => {
      const need = Math.max(1, 3 - state.userPhotos.length);
      const urls = [];
      for (let i = 0; i < need; i++) urls.push(createDemoPortraitUrl("clear", state.userPhotos.length + i));
      processUploadedDataUrls(urls);
    });
    $("h5DemoBlurBtn").addEventListener("click", () => processUploadedDataUrls([createDemoPortraitUrl("blur", 0)]));
    $("h5PrevBtn").addEventListener("click", () => { state.h5Step = 3; renderH5Step(); });
    $("h5FinishBtn").addEventListener("click", () => {
      if (state.userPhotos.length < 3) return toast("请至少上传 3 张清晰露脸照片");
      showH5Result();
    });
  }

  function showH5Result() {
    $("h5StepView").classList.add("hidden");
    $("h5ResultView").classList.remove("hidden");
    $("h5ProgressFill").style.width = "100%";
    $("h5ReliabilityBadge").textContent = "✅ 真实恋爱档案已就绪";

    const p = state.profile;
    const { active, vetoed } = getRankedCandidates();
    const top1 = active[0];
    const sLab = M.seasonInfo[getSeasonFromZodiac(p.zodiac)]?.label || "";
    const paceLab = D.lovePaces.find((x) => x.id === p.lovePace)?.short || "";
    const tripLab = D.tripRoles.find((x) => x.id === p.tripRole)?.short || "";
    const paceRLab = D.paceRoles.find((x) => x.id === p.paceRole)?.short || "";

    $("h5CardRender").innerHTML = `
      <div class="row-between">
        <span class="badge badge-good">💗 ${esc(paceLab)}</span>
        <span class="badge badge-warn">📍 IP:${p.city}</span>
      </div>
      <h3 style="margin:10px 0 4px;font-size:18px">${p.zodiac}座(${sLab}) · ${p.mbti}</h3>
      <p class="small muted" style="margin:0 0 8px">
        ${esc(tripLab)} · ${esc(paceRLab)} · ✅ ${state.userPhotos.length} 张正脸核验 · 🚫 避雷 ${vetoed.length} 人
      </p>
      ${
        top1
          ? `<div class="human-letter" style="margin:10px 0">
              <div class="small" style="color:var(--warn-text);margin-bottom:4px">✨ 最佳适配：${top1.cand.name}（${top1.match.score}%）</div>
              ${esc(top1.match.humanLetter)}
            </div>`
          : ""
      }
      <div class="watermark-bar">
        AI 生成标识：由「同频 v7 真实奔现引擎」生成；星座自动推导四季，红线与隐私严格存于 L2 算法层。
      </div>
    `;
    state.letterIndex = 0;
    renderAll();
  }

  function downloadWatermarkedPng(title, lines) {
    const canvas = $("shareCanvas");
    const ctx = canvas.getContext("2d");
    const grad = ctx.createLinearGradient(0, 0, 750, 960);
    grad.addColorStop(0, "#241926");
    grad.addColorStop(1, "#181119");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 750, 960);
    ctx.strokeStyle = "rgba(243,166,152,0.5)";
    ctx.lineWidth = 3;
    ctx.strokeRect(36, 36, 678, 888);
    ctx.fillStyle = "#f3a698";
    ctx.font = "bold 26px sans-serif";
    ctx.fillText("◎ 同频 · 真实奔现最大适配卡 (v7)", 68, 108);
    ctx.fillStyle = "#fbf5f0";
    ctx.font = "bold 36px sans-serif";
    ctx.fillText(title, 68, 180);
    ctx.fillStyle = "#fde2d8";
    ctx.font = "23px sans-serif";
    let y = 255;
    lines.forEach((line) => {
      (String(line).match(/.{1,24}/g) || [line]).forEach((chunk) => {
        ctx.fillText(chunk, 68, y);
        y += 38;
      });
      y += 12;
    });
    ctx.fillStyle = "rgba(255,255,255,0.08)";
    ctx.fillRect(54, 790, 642, 106);
    ctx.fillStyle = "#b5a6b0";
    ctx.font = "19px sans-serif";
    ctx.fillText("【AI 生成内容显式标识】由「同频 v7」最大适配算法生成", 72, 834);
    ctx.fillText("L2 红线与隐私严格保密 · 仅供真实恋爱参考", 72, 870);
    const a = document.createElement("a");
    a.href = canvas.toDataURL("image/png");
    a.download = "tongpin_v7_match_card.png";
    a.click();
    toast("已导出带 AI 显式水印适配卡 (.png)");
  }

  // ===== DISCOVER SCREEN: REAL-DATE COMPLEMENTARY CARD + ONE-TAP DATE BLUEPRINT =====
  function renderQuickAdjuster() {
    const p = state.profile;
    const cityOpts = D.cities.map((c) => `<option value="${c}" ${p.city === c ? "selected" : ""}>${c}</option>`).join("");
    const indOpts = D.industries.map((x) => `<option value="${x.id}" ${p.industry === x.id ? "selected" : ""}>${x.short}</option>`).join("");
    const indPrefOpts = D.industryPrefs.map((x) => `<option value="${x.id}" ${p.industryPref === x.id ? "selected" : ""}>${x.short}</option>`).join("");
    const famOpts = D.familyPlans.map((x) => `<option value="${x.id}" ${p.familyPlan === x.id ? "selected" : ""}>${x.short}</option>`).join("");
    const petOpts = D.petOpts.map((x) => `<option value="${x.id}" ${p.pets === x.id ? "selected" : ""}>${x.short}</option>`).join("");
    const zOpts = Object.keys(M.zodiacTop3).map((z) => `<option value="${z}" ${p.zodiac === z ? "selected" : ""}>${z}座</option>`).join("");
    const bOpts = D.bloodOptions.map((b) => `<option value="${b.id}" ${p.blood === b.id ? "selected" : ""}>${b.label}</option>`).join("");
    const avoidIndChips = D.industries
      .map((x) => `<button type="button" class="chip ${(p.avoidIndustries || []).includes(x.id) ? "active" : ""}" data-adjavoidind="${x.id}" style="${(p.avoidIndustries || []).includes(x.id) ? "background:var(--danger-bg);border-color:var(--danger-border);color:var(--danger-text)" : ""}">${x.short}</button>`)
      .join("");
    const rlChips = D.redlines
      .map((r) => `<button type="button" class="chip ${p.redlines.includes(r.id) ? "active" : ""}" data-adjrl="${r.id}" style="${p.redlines.includes(r.id) ? "background:var(--danger-bg);border-color:var(--danger-border);color:var(--danger-text)" : ""}">${r.label}</button>`)
      .join("");

    $("deepPackQuestions").innerHTML = `
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">
        <label class="small muted">所在城市<select id="adjCity" style="width:100%;margin-top:4px">${cityOpts}</select></label>
        <label class="small muted">我的行业<select id="adjIndustry" style="width:100%;margin-top:4px">${indOpts}</select></label>
        <label class="small muted">行业偏好<select id="adjIndPref" style="width:100%;margin-top:4px">${indPrefOpts}</select></label>
        <label class="small muted">未来方向<select id="adjFamily" style="width:100%;margin-top:4px">${famOpts}</select></label>
        <label class="small muted">宠物态度<select id="adjPets" style="width:100%;margin-top:4px">${petOpts}</select></label>
        <label class="small muted">血型<select id="adjBlood" style="width:100%;margin-top:4px">${bOpts}</select></label>
      </div>
      <label class="small muted">星座<select id="adjZodiac" style="width:100%;margin-top:4px">${zOpts}</select></label>
      <div class="deep-q-item">
        <div class="small muted" style="margin-bottom:5px">🚫 想避开的特定行业（点选即过滤）</div>
        <div class="chip-row">${avoidIndChips}</div>
      </div>
      <div class="deep-q-item">
        <div class="small muted" style="margin-bottom:5px">🚫 绝不妥协的底线</div>
        <div class="chip-row">${rlChips}</div>
      </div>
    `;

    const onAdj = () => {
      p.city = $("adjCity").value;
      p.industry = $("adjIndustry").value;
      p.industryPref = $("adjIndPref").value;
      p.familyPlan = $("adjFamily").value;
      p.pets = $("adjPets").value;
      p.blood = $("adjBlood").value;
      p.zodiac = $("adjZodiac").value;
      state.order.dailyDiscoverIds = [];
      state.letterIndex = 0;
      renderAll();
      toast("✨ 已按你的最新偏好重新为你精选");
    };
    ["adjCity", "adjIndustry", "adjIndPref", "adjFamily", "adjPets", "adjBlood", "adjZodiac"].forEach((id) => $(id).addEventListener("change", onAdj));
    $("deepPackQuestions").querySelectorAll("[data-adjavoidind]").forEach((btn) =>
      btn.addEventListener("click", () => {
        const id = btn.dataset.adjavoidind;
        p.avoidIndustries = (p.avoidIndustries || []).includes(id)
          ? p.avoidIndustries.filter((x) => x !== id)
          : [...(p.avoidIndustries || []), id];
        state.order.dailyDiscoverIds = [];
        state.letterIndex = 0;
        renderAll();
        toast((p.avoidIndustries || []).includes(id) ? "🚫 已将该行业加入避雷清单并实时隔离" : "已解除该行业避雷限制");
      })
    );
    $("deepPackQuestions").querySelectorAll("[data-adjrl]").forEach((btn) =>
      btn.addEventListener("click", () => {
        const id = btn.dataset.adjrl;
        p.redlines = p.redlines.includes(id) ? p.redlines.filter((x) => x !== id) : [...p.redlines, id];
        state.order.dailyDiscoverIds = [];
        state.letterIndex = 0;
        renderAll();
        toast(p.redlines.includes(id) ? "🛡️ 已启用该条恋爱红线自动避雷" : "已解除该条红线限制");
      })
    );
  }

  function renderDiscover() {
    const p = state.profile;
    const { active, vetoed } = getRankedCandidates();
    const ordered = filterCandidatesByOrder(active);
    const visible = ordered.visibleList;
    const closedList = ordered.closedList;
    if (state.letterIndex >= visible.length) state.letterIndex = Math.max(0, visible.length - 1);

    const confirmedCnt = (state.order.dailyConfirmedMatchIds || []).length;
    const chatCnt = (state.order.dailyChattedIds || []).length;
    const winIds = getMatchedWindowIds();
    if ($("navChatLabel")) {
      $("navChatLabel").textContent = winIds.length > 0 ? `破冰(${winIds.length})` : "破冰";
    }

    $("densityPill").textContent =
      ordered.mode === "focus_locked" && ordered.focusPeer
        ? `🔒 专属专注：${ordered.focusPeer.cand.name} · ${p.city}`
        : `🛡️ 匹配 ${confirmedCnt}/${ORDER_RULES.MAX_DAILY_MATCH} · 在聊 ${chatCnt}/${ORDER_RULES.MAX_DAILY_CHAT} · ${p.city}`;
    $("discoverSubText").textContent =
      ordered.mode === "focus_locked"
        ? "已进入 1v1 高频深聊专注期 · 其他匹配自动隐身"
        : "日看 10 人 · 最多匹配 5 人 · 匹配即自动试聊并进破冰";

    // Render Anti-Playboy Order Status Bar
    const orderBar = $("orderStatusBar");
    if (ordered.mode === "focus_locked" && ordered.focusPeer) {
      const fp = ordered.focusPeer.cand;
      const cnt = state.order.msgCounts[fp.id] || 0;
      orderBar.style.borderColor = "var(--warn-border)";
      orderBar.innerHTML = `
        <div class="row-between">
          <strong style="color:var(--warn-text)">🔒 专属专注锁已生效（已与 ${esc(fp.name)} 深聊 ${cnt} 条）</strong>
          <span class="badge badge-warn">其他 ${ordered.hiddenCount} 人已消失</span>
        </div>
        <div class="small muted" style="margin:4px 0 8px">
          与同一位高频深聊满 ${ORDER_RULES.FOCUS_LOCK_MSGS} 条自动清空鱼塘，保护认真恋爱！想匹配其他人，必须先体面取消当前匹配。
        </div>
        <div class="btn-row">
          <button type="button" id="focusContinueChatBtn" class="btn btn-primary small-btn">💬 继续专注与 ${esc(fp.name)} 聊</button>
          <button type="button" id="focusUnmatchBtn" class="btn btn-danger-soft small-btn">🌿 取消匹配</button>
        </div>
      `;
      $("focusContinueChatBtn").addEventListener("click", () => {
        openMatchedChatView(fp.id, false);
        switchScreen("chat");
      });
      $("focusUnmatchBtn").addEventListener("click", () => openUnmatchModal(fp.id));
    } else {
      orderBar.style.borderColor = "var(--border)";
      orderBar.innerHTML = `
        <div class="row-between">
          <strong style="color:var(--good-text)">🛡️ 防花心秩序</strong>
          <span class="badge badge-good">匹配 ${confirmedCnt}/${ORDER_RULES.MAX_DAILY_MATCH} · 在聊 ${chatCnt}/${ORDER_RULES.MAX_DAILY_CHAT}</span>
        </div>
        <div class="small muted" style="margin-top:3px">
          日看 <strong>${ORDER_RULES.MAX_DAILY_DISCOVER} 人</strong> · 最多匹配 <strong>${ORDER_RULES.MAX_DAILY_MATCH} 人</strong>（匹配即自动试聊）· 同时聊 <strong>${ORDER_RULES.MAX_DAILY_CHAT} 人</strong> · 满 <strong>${ORDER_RULES.FOCUS_LOCK_MSGS} 条</strong>自动专属清场
        </div>
      `;
    }

    $("engineBanner").innerHTML = `
      <button type="button" id="prevLetterBtn" class="btn btn-ghost small-btn" ${visible.length <= 1 ? "disabled" : ""}>← 上一位</button>
      <div style="text-align:center">
        <strong style="color:var(--good-text);font-size:12.5px">${
          ordered.mode === "focus_locked"
            ? "🔒 专属专注唯一对象 (1 / 1)"
            : `✨ 今日精选第 ${visible.length ? state.letterIndex + 1 : 0} / ${visible.length} 位（日限 ${ORDER_RULES.MAX_DAILY_DISCOVER} 人）`
        }</strong>
        <div class="muted" style="font-size:10.5px">${vetoed.length ? `已按底线悄悄过滤 ${vetoed.length} 位` : "全员已通过 3 张清晰正脸核验"}</div>
      </div>
      <button type="button" id="nextLetterBtn" class="btn btn-ghost small-btn" ${visible.length <= 1 ? "disabled" : ""}>下一位 →</button>
    `;

    $("prevLetterBtn").addEventListener("click", () => {
      if (visible.length <= 1) return;
      state.letterIndex = (state.letterIndex - 1 + visible.length) % visible.length;
      state.blueprintIdx = 0;
      renderDiscover();
    });
    $("nextLetterBtn").addEventListener("click", () => {
      if (visible.length <= 1) return;
      state.letterIndex = (state.letterIndex + 1) % visible.length;
      state.blueprintIdx = 0;
      renderDiscover();
    });

    let mainHtml = "";
    if (visible.length > 0) {
      const { cand: c, match } = visible[state.letterIndex];
      const bps = c.dateBlueprints || [];
      const bp = bps.length ? bps[state.blueprintIdx % bps.length] : null;
      const peerMsgCnt = state.order.msgCounts[c.id] || 0;

      const commonPills = match.commons
        .slice(0, 5)
        .map((cm) => `<span class="badge badge-good" style="font-size:10.5px;padding:2px 7px">${cm.icon} ${esc(cm.tag)}：${esc(cm.text)}</span>`)
        .join("");

      const compLines = match.chemistries
        .map(
          (r) =>
            `<div>${r.icon} <strong style="color:${r.icon === "⚠️" ? "var(--danger-text)" : "var(--warn-text)"}">${esc(r.tag)}</strong> ${esc(r.detail)}</div>`
        )
        .join("");

      mainHtml = `
        <article class="letter-card">
          <div class="row-between">
            <div class="row-gap">
              <div class="avatar" style="background:${c.avatarBg}">${c.avatarChar}</div>
              <div>
                <strong style="font-size:15.5px">${c.name} · ${c.age}岁 · ${c.zodiac}座</strong>
                <div class="muted small">📍 ${c.city} · ${c.mbti} · ${c.careerLabel}${peerMsgCnt > 0 ? ` · 💬已聊${peerMsgCnt}条` : ""}</div>
              </div>
            </div>
            <div style="text-align:right">
              <strong style="color:var(--accent);font-size:18px">${match.score}%</strong>
              <div class="muted" style="font-size:10px">最大适配</div>
            </div>
          </div>

          <!-- REAL VERIFIED PHOTO SHOWCASE (ANTI-SOUL: CLEAR REAL PERSON!) -->
          <div class="polaroid-frame" style="background:#2a212e;color:#fbf5f0;border:1px solid rgba(244,189,173,0.3);padding:8px">
            <div class="polaroid-photo" style="height:132px">
              <div class="polaroid-bg" style="background:${c.filmGradient}"></div>
              <div class="polaroid-content">
                <div class="row-between">
                  <span class="polaroid-badge">✅ ${c.verified}</span>
                  <span class="polaroid-badge">信任分 ${c.trustScore}</span>
                </div>
                <div style="text-align:center;font-size:32px">${c.filmIcon}</div>
                <div style="font-size:11px;color:#fff7f2;text-shadow:0 1px 6px rgba(0,0,0,0.65)">${esc(c.filmStamp)} · ${esc(c.filmCaption)}</div>
              </div>
            </div>
          </div>

          <!-- BUMBLE-GRADE LIFESTYLE & BELONGING BADGE STRIP -->
          <div class="chip-row" style="gap:5px;margin:8px 0 10px">
            ${(match.lifestyleBadges || []).map((b) => `<span class="badge badge-warn" style="font-size:10.5px;padding:2px 7px">${esc(b)}</span>`).join("")}
          </div>

          <!-- SUMMARY: CLEAN HUMAN RESONANCE -->
          <div class="human-letter">
            <div class="small" style="color:var(--warn-text);font-weight:600;margin-bottom:4px">✨ 你们很合拍的地方</div>
            ${esc(match.humanLetter)}
          </div>

          <div class="common3-box">
            <div style="font-weight:700;margin-bottom:3px">🤝 生活同频点</div>
            <div class="chip-row" style="gap:5px;margin-bottom:6px">${commonPills}</div>
            <div style="font-weight:700;margin-bottom:2px;padding-top:6px;border-top:1px dashed var(--border)">💫 相处默契感</div>
            ${compLines}
          </div>

          <!-- ANTI-SOUL KILLER FEATURE: ONE-TAP FIRST DATE BLUEPRINT -->
          ${
            bp
              ? `<div class="shift-box" style="margin-bottom:10px;border-color:var(--warn-border)">
                  <div class="row-between">
                    <strong style="color:var(--warn-text)">🗓️ 专属第 1 场同城约会剧本</strong>
                    ${bps.length > 1 ? `<button type="button" id="switchBpBtn" class="btn btn-ghost small-btn" style="padding:2px 6px;color:var(--accent)">换一个剧本 ↻</button>` : ""}
                  </div>
                  <div style="font-weight:700;font-size:13.5px;margin:5px 0 3px">${esc(bp.title)}</div>
                  <div class="small muted">📍 公共场所：${esc(bp.spot)} · 💰 ${esc(bp.cost)}</div>
                  <div class="small" style="color:var(--good-text);margin-top:4px">🧭 互补分工：${esc(bp.roleSplit)}</div>
                  <button type="button" id="sendDateInviteBtn" class="btn btn-primary full-btn" style="margin-top:8px">💌 带上这份约会剧本直接邀约 →</button>
                </div>`
              : ""
          }

          <div class="btn-row">
            <button class="btn btn-primary full-btn" data-act="match" data-id="${c.id}">
              ${(state.order.matchedPeerIds || []).includes(c.id) ? "💬 已匹配 · 进入 TA 的破冰窗口 →" : "💗 确认匹配（自动试聊并进入破冰）"}
            </button>
          </div>
        </article>
      `;
    } else {
      mainHtml = `<div class="app-card"><div class="empty-tip">今日可匹配对象均已告别或受红线过滤（点左侧「🔄 重置今日防花心秩序额度」或右上角「⚙️ 调配」恢复体验）。</div></div>`;
    }

    let closedHtml = "";
    if (closedList.length > 0) {
      closedHtml = `<div class="veto-box" style="border-color:var(--border);background:rgba(255,255,255,0.03);color:var(--muted)">
        <div class="row-between">
          <strong style="color:var(--text)">🚫 已深聊告别 · 永久不再重复匹配 (${closedList.length})</strong>
        </div>
        <div class="small" style="margin-top:4px">以下对象已超过深聊阈值 (${ORDER_RULES.NO_REMATCH_MSGS} 条) 后取消匹配，按防花心秩序永久移出匹配池：</div>
        ${closedList
          .map(
            ({ cand: c }) => `<div class="small" style="margin-top:5px;padding-top:5px;border-top:1px dashed var(--border)">
              • <strong>${esc(c.name)}</strong>（${c.city} · ${c.zodiac}座 · 曾深聊 ${state.order.msgCounts[c.id] || 0} 条，已永久封存不再复配）
            </div>`
          )
          .join("")}
      </div>`;
    }

    let vetoHtml = "";
    if (vetoed.length > 0) {
      const vetoItems = vetoed
        .map(
          ({ cand: c, match }) => `<div style="margin-top:8px;padding-top:8px;border-top:1px dashed var(--danger-border)">
            <strong>${c.name}</strong>（${c.city} · ${c.zodiac}座 · ${c.mbti}）
            <div class="small" style="margin-top:3px;opacity:0.9">${match.vetoReasons.map((v) => `• ${esc(v.detail)}`).join("<br/>")}</div>
          </div>`
        )
        .join("");

      vetoHtml = `<div class="veto-box">
        <div class="row-between">
          <strong>🛡️ 已按你的恋爱底线自动隔离 ${vetoed.length} 位</strong>
          <button type="button" id="toggleVetoDrawerBtn" class="btn btn-ghost small-btn" style="color:var(--danger-text)">${state.showVetoDrawer ? "收起详情" : "查看避雷原因"}</button>
        </div>
        <div class="small" style="margin-top:3px;opacity:0.85">绝不把触碰硬底线的人推给你（右上角「⚙️ 调配」随时调整）。</div>
        ${state.showVetoDrawer ? vetoItems : ""}
      </div>`;
    }

    $("discoverList").innerHTML = mainHtml + closedHtml + vetoHtml;

    const swBtn = $("switchBpBtn");
    if (swBtn) {
      swBtn.addEventListener("click", () => {
        state.blueprintIdx += 1;
        renderDiscover();
      });
    }
    const invBtn = $("sendDateInviteBtn");
    if (invBtn && visible.length > 0) {
      invBtn.addEventListener("click", () => {
        const c = visible[state.letterIndex].cand;
        const mRes = confirmMatch(c.id);
        if (!mRes.allowed) return toast(`🛡️ ${mRes.reason}`);
        const chk = canChatWith(c.id);
        if (!chk.allowed) return toast(`🛡️ ${chk.reason}`);
        const bp = c.dateBlueprints[state.blueprintIdx % c.dateBlueprints.length];
        state.pendingInvite = `🗓️ 约会方案：「${bp.title}」（${bp.spot} · ${bp.cost}）`;
        renderDiscover();
        openMatchedChatView(c.id, true);
        switchScreen("chat");
        toast("💗 匹配成功！已自动开启试聊并带上约会方案进入破冰");
      });
    }

    $("discoverList").querySelectorAll("button[data-act='match']").forEach((btn) => {
      btn.addEventListener("click", () => {
        const targetId = btn.dataset.id;
        const mRes = confirmMatch(targetId);
        if (!mRes.allowed) return toast(`🛡️ ${mRes.reason}`);
        renderDiscover();
        openMatchedChatView(targetId, !state.order.prechatDoneMap[targetId]);
        switchScreen("chat");
        toast(mRes.newlyMatched ? "💗 匹配成功！已自动开启幕后试聊并加入顶部窗口栏" : "已切回 TA 的破冰窗口");
      });
    });

    const vBtn = $("toggleVetoDrawerBtn");
    if (vBtn) {
      vBtn.addEventListener("click", () => {
        state.showVetoDrawer = !state.showVetoDrawer;
        renderDiscover();
      });
    }
  }

  // ===== MERGED AUTO-PRECHAT + SWITCHABLE MATCHED WINDOWS + 100% HUMAN CHAT =====
  function stopAutoPrechatTimer() {
    if (state.prechatTimer) {
      clearInterval(state.prechatTimer);
      state.prechatTimer = null;
    }
    state.prechatRunningPeerId = null;
  }

  function renderMatchedWindowsBar() {
    const bar = $("matchedWindowsBar");
    if (!bar) return;
    const winIds = getMatchedWindowIds();
    const locked = !!state.order.focusLockPeerId;
    const chatCnt = (state.order.dailyChattedIds || []).length;
    if ($("navChatLabel")) {
      $("navChatLabel").textContent = winIds.length > 0 ? `破冰(${winIds.length})` : "破冰";
    }

    const pills = winIds
      .map((id) => {
        const c = D.candidates.find((x) => x.id === id);
        if (!c) return "";
        const isActive = id === state.activePeerId;
        const cnt = state.order.msgCounts[id] || 0;
        const isPeerLocked = state.order.focusLockPeerId === id;
        const donePre = !!state.order.prechatDoneMap[id];
        const statusTxt = isPeerLocked ? "🔒专注中" : cnt > 0 ? `聊${cnt}条` : donePre ? "已试聊" : "试聊中";
        return `<button type="button" data-mwin="${c.id}" style="display:inline-flex;align-items:center;gap:6px;padding:5px 10px;border-radius:999px;cursor:pointer;white-space:nowrap;flex-shrink:0;background:${isActive ? "rgba(243,166,152,0.28)" : "rgba(255,255,255,0.05)"};border:1px solid ${isActive ? "var(--accent)" : "var(--border)"};color:var(--text)">
          <span class="avatar-sm" style="width:24px;height:24px;font-size:11px;background:${c.avatarBg}">${c.avatarChar}</span>
          <span style="text-align:left;line-height:1.15">
            <strong style="font-size:11.5px;display:block">${esc(c.name)}</strong>
            <span style="font-size:9.5px;color:${isPeerLocked ? "var(--warn-text)" : "var(--muted)"}">${statusTxt}</span>
          </span>
        </button>`;
      })
      .join("");

    bar.innerHTML = `
      <div class="row-between" style="margin-bottom:${winIds.length ? "6px" : "0"}">
        <strong style="font-size:11.5px;color:var(--warn-text)">${
          locked ? "🔒 1v1 专属专注窗口（其他匹配已自动隐身）" : `💗 已匹配窗口（${winIds.length}/${ORDER_RULES.MAX_DAILY_MATCH} · 点击随时切换）`
        }</strong>
        <span class="small muted" style="font-size:10.5px">在聊 ${chatCnt}/${ORDER_RULES.MAX_DAILY_CHAT}</span>
      </div>
      ${
        winIds.length
          ? `<div style="display:flex;gap:6px;overflow-x:auto;padding-bottom:2px">${pills}</div>`
          : `<div class="small muted" style="margin-top:3px">匹配成功的对象会自动出现在这里，可反复点击切换窗口。</div>`
      }
    `;

    bar.querySelectorAll("[data-mwin]").forEach((btn) =>
      btn.addEventListener("click", () => {
        const pid = btn.dataset.mwin;
        if (pid === state.activePeerId) return;
        openMatchedChatView(pid, !state.order.prechatDoneMap[pid]);
      })
    );
  }

  function renderAutoPrechatBox(cand) {
    const box = $("autoPrechatBox");
    if (!box || !cand) return;
    const isRunning = state.prechatRunningPeerId === cand.id;
    const turns = state.prechatTurnsMap[cand.id] || [];
    const done = !!state.order.prechatDoneMap[cand.id];

    const turnsHtml = turns
      .map((t) =>
        t.blocked
          ? `<div class="small" style="color:var(--danger-text);margin-bottom:3px"><strong>🛡️ ${esc(t.safeText)}</strong></div>`
          : `<div class="small" style="margin-bottom:3px;line-height:1.45"><strong style="color:${t.side === "A" ? "var(--accent)" : "var(--warn-text)"}">${t.side === "A" ? "我方分身：" : `${esc(cand.name)}分身：`}</strong>${esc(t.text)}</div>`
      )
      .join("");

    const repHtml =
      done && cand.report
        ? `<div style="margin-top:6px;padding-top:6px;border-top:1px dashed var(--warn-border)">
            <div class="small" style="color:var(--warn-text);font-weight:700;margin-bottom:3px">✨ 试聊小结（已衔接下方真人聊天）：</div>
            ${cand.report.topics.map((x) => `<div class="small muted">• ${esc(x)}</div>`).join("")}
          </div>`
        : "";

    box.innerHTML = `
      <div class="row-between" style="cursor:pointer" id="togglePrechatDetailBtn">
        <strong style="font-size:11.5px;color:var(--warn-text)">${
          isRunning ? `🤖 匹配成功！正在自动幕后试聊（${turns.length} 轮）...` : "🤖 匹配后自动试聊已完成 · 合拍要点已整理"
        }</strong>
        <span class="small" style="color:var(--accent);font-size:11px">${state.prechatDetailOpen ? "收起 ▴" : "展开回放 ▾"}</span>
      </div>
      ${state.prechatDetailOpen ? `<div style="margin-top:6px;max-height:135px;overflow-y:auto">${turnsHtml}${repHtml}</div>` : ""}
    `;
    $("togglePrechatDetailBtn").addEventListener("click", () => {
      state.prechatDetailOpen = !state.prechatDetailOpen;
      renderAutoPrechatBox(cand);
    });
  }

  function startAutoPrechat(cand) {
    stopAutoPrechatTimer();
    const script = cand.prechatScript || [];
    state.prechatTurnsMap[cand.id] = [];
    state.prechatRunningPeerId = cand.id;
    state.prechatDetailOpen = true;
    renderAutoPrechatBox(cand);

    let idx = 0;
    state.prechatTimer = setInterval(() => {
      if (state.activePeerId !== cand.id) {
        // 用户切走了，后台静默完成该对象试聊
        state.prechatTurnsMap[cand.id] = script.slice();
        state.order.prechatDoneMap[cand.id] = true;
        stopAutoPrechatTimer();
        renderMatchedWindowsBar();
        return;
      }
      if (idx >= script.length) {
        state.order.prechatDoneMap[cand.id] = true;
        stopAutoPrechatTimer();
        renderAutoPrechatBox(cand);
        renderMatchedWindowsBar();
        return;
      }
      state.prechatTurnsMap[cand.id].push(script[idx]);
      idx += 1;
      renderAutoPrechatBox(cand);
    }, 220);
  }

  function buildWebTopicPool(cand) {
    if (cand.humanTopics && cand.humanTopics.length) return cand.humanTopics;
    const bp = cand.dateBlueprints && cand.dateBlueprints[0];
    return [
      { tag: "🍜 晚饭", text: "刚下班纠结晚饭吃啥，你平时自己做饭多还是出去找小馆子多？" },
      { tag: "☕ 顺路", text: bp ? `打字半天不如周末顺路坐坐，${bp.spot}那边你平时方便去吗？` : "手机上干聊半天不如周末顺路喝杯咖啡，你一般哪天方便点？" },
      { tag: "🎬 最近", text: "最近有没有哪部电影或者脱口秀你看完觉得特别值回票价的？" }
    ];
  }

  function renderChatOrderBar() {
    const bar = $("chatOrderBar");
    if (!bar || !state.activePeerId) return;
    const cand = D.candidates.find((c) => c.id === state.activePeerId);
    if (!cand) return;
    const count = state.order.msgCounts[cand.id] || 0;
    const isLocked = state.order.focusLockPeerId === cand.id;
    const isClosed = (state.order.closedForeverIds || []).includes(cand.id);
    if (isClosed) {
      bar.style.borderColor = "var(--danger-border)";
      bar.innerHTML = `<strong style="color:var(--danger-text)">🚫 已与 ${esc(cand.name)} 深聊告别 · 永久不再重复匹配</strong>`;
    } else if (isLocked) {
      bar.style.borderColor = "var(--warn-border)";
      bar.innerHTML = `<strong style="color:var(--warn-text)">🔒 已进入与 ${esc(cand.name)} 的专属专注态（已聊 ${count} 条）</strong> · 其他人的匹配已自动消失，想换人请点右上角「🌿 取消匹配」`;
    } else {
      bar.style.borderColor = "var(--border)";
      bar.innerHTML = `<strong style="color:var(--good-text)">🛡️ 防花心秩序</strong> · 今日与 ${esc(cand.name)} 已聊 <strong>${count}/${ORDER_RULES.FOCUS_LOCK_MSGS}</strong> 条（满 ${ORDER_RULES.FOCUS_LOCK_MSGS} 条自动专属清场 · 满 ${ORDER_RULES.NO_REMATCH_MSGS} 条后取消永久不再复配）`;
    }
  }

  function openMatchedChatView(explicitPeerId, triggerAutoPrechat) {
    renderMatchedWindowsBar();
    const winIds = getMatchedWindowIds();
    if (winIds.length === 0) {
      $("chatEmptyState").classList.remove("hidden");
      $("chatActiveWrap").classList.add("hidden");
      return;
    }
    $("chatEmptyState").classList.add("hidden");
    $("chatActiveWrap").classList.remove("hidden");

    let targetId = explicitPeerId || state.order.focusLockPeerId || state.activePeerId;
    if (!winIds.includes(targetId)) targetId = winIds[0];
    state.activePeerId = targetId;
    renderMatchedWindowsBar();

    const cand = D.candidates.find((c) => c.id === targetId) || D.candidates[0];
    const match = computeMatch(cand);
    state.hintOffset = 0;

    $("chatAvatar").textContent = cand.avatarChar;
    $("chatAvatar").style.background = cand.avatarBg;
    $("chatPeerName").textContent = `${cand.name} · ${cand.zodiac}座`;
    $("chatPeerMeta").textContent = `站内信任分 ${cand.trustScore} · 适配 ${match.score}%`;

    if (!state.chatHistories[cand.id]) {
      state.chatHistories[cand.id] = [
        { type: "ai", text: `💗 已与 ${cand.name} 匹配成功！上方自动完成幕后试聊，下面随时可直接开启真人聊天。` }
      ];
    }

    const box = $("chatMessages");
    box.innerHTML = "";
    state.chatHistories[cand.id].forEach((m) => renderSingleBubble(m.type, m.text));

    if (state.pendingInvite) {
      const invText = state.pendingInvite;
      state.pendingInvite = "";
      const ord = recordUserMessage(cand.id);
      if (ord.allowed) {
        pushChatBubble("me", invText);
        pushChatBubble("peer", `${cand.name}：行啊，这个安排挺舒服的，你周六还是周日方便一点？`);
        handleOrderMilestones(cand, ord);
      } else {
        pushChatBubble("block", `🛡️ ${ord.reason}`);
      }
    }

    renderChatOrderBar();
    renderTopicHints();

    if (triggerAutoPrechat && !state.order.prechatDoneMap[cand.id]) {
      startAutoPrechat(cand);
    } else {
      if (!state.prechatTurnsMap[cand.id]) state.prechatTurnsMap[cand.id] = (cand.prechatScript || []).slice();
      state.prechatDetailOpen = !state.order.prechatDoneMap[cand.id];
      renderAutoPrechatBox(cand);
    }
  }

  function renderSingleBubble(type, text) {
    const box = $("chatMessages");
    const div = document.createElement("div");
    div.className = `bubble ${type === "me" ? "b-a" : type === "peer" ? "b-b" : type === "block" ? "b-block" : "b-ai"}`;
    div.textContent = text;
    box.appendChild(div);
    box.scrollTop = box.scrollHeight;
  }

  function pushChatBubble(type, text) {
    const pid = state.activePeerId;
    if (!state.chatHistories[pid]) state.chatHistories[pid] = [];
    state.chatHistories[pid].push({ type, text });
    renderSingleBubble(type, text);
  }

  function handleOrderMilestones(cand, ord) {
    renderChatOrderBar();
    renderMatchedWindowsBar();
    renderDiscover();
    if (ord.count === ORDER_RULES.NO_REMATCH_MSGS) {
      pushChatBubble(
        "ai",
        `🛡️【防花心秩序提示】你与 ${cand.name} 已深聊满 ${ORDER_RULES.NO_REMATCH_MSGS} 条：若之后取消匹配，系统将永久不再重复匹配对方。`
      );
      toast(`🛡️ 已达深聊阈值 (${ORDER_RULES.NO_REMATCH_MSGS}条)：取消匹配将永久不再复配`);
    }
    if (ord.triggeredFocus) {
      pushChatBubble(
        "ai",
        `🔒【专属专注锁已生效】你与 ${cand.name} 高频深聊满 ${ORDER_RULES.FOCUS_LOCK_MSGS} 条，其他匹配窗口已自动消失清场！想看新人必须先点右上角「🌿 取消匹配」。`
      );
      toast(`🔒 专属专注锁已生效！其他人的匹配已自动消失`);
    }
  }

  function renderTopicHints() {
    const w = $("iceActionWidget");
    const tBtn = $("toggleHintsBtn");
    if (tBtn) tBtn.textContent = state.showHints ? "💡 收起提示" : "💡 话题提示";
    if (!state.showHints) {
      w.classList.add("hidden");
      return;
    }
    w.classList.remove("hidden");
    const cand = D.candidates.find((c) => c.id === state.activePeerId) || D.candidates[0];
    const match = computeMatch(cand);
    const pool = buildWebTopicPool(cand, match);
    const picks = [];
    for (let i = 0; i < 3; i++) picks.push(pool[(state.hintOffset + i) % pool.length]);

    w.innerHTML = `
      <div class="row-between" style="margin-bottom:6px">
        <strong style="font-size:11.5px">💡 灵感话题（点一下填入输入框，随便改语气）</strong>
        <button type="button" id="shuffleHintsBtn" class="btn btn-ghost small-btn" style="padding:2px 6px;color:var(--accent)">换一批 ↻</button>
      </div>
      <div class="btn-col" style="gap:5px">
        ${picks
          .map(
            (h, idx) => `<button type="button" class="h5-opt-btn" data-hintidx="${idx}" style="padding:7px 9px;font-size:11.5px;border-radius:9px">
              <span><strong style="color:var(--warn-text)">${h.tag}</strong> ${esc(h.text)}</span>
            </button>`
          )
          .join("")}
      </div>
    `;
    $("shuffleHintsBtn").addEventListener("click", () => {
      state.hintOffset = (state.hintOffset + 3) % pool.length;
      renderTopicHints();
    });
    w.querySelectorAll("[data-hintidx]").forEach((btn) =>
      btn.addEventListener("click", () => {
        const picked = picks[Number(btn.dataset.hintidx)];
        $("chatInput").value = picked.text;
        $("chatInput").focus();
        toast("已填入输入框，可改成自己的语气发送");
      })
    );
  }

  async function handleChatSend(e) {
    e.preventDefault();
    const input = $("chatInput");
    const text = input.value.trim();
    if (!text) return;
    const cand = D.candidates.find((c) => c.id === state.activePeerId) || D.candidates[0];
    const ord = recordUserMessage(cand.id);
    if (!ord.allowed) {
      pushChatBubble("block", `🛡️ ${ord.reason}`);
      toast(`🛡️ ${ord.reason}`);
      return;
    }
    input.value = "";
    const scamRe = /(加.*微|微信|vx|wx|转账|理财|投资|杀猪盘|私聊加q|二维码)/i;
    if (scamRe.test(text)) {
      pushChatBubble("me", text);
      pushChatBubble("block", "🛡️【反诈三层防线拦截】检测到站外导流/金融风险词！请先完成站内破冰并核验站内信任分，切勿向陌生人转账。");
      handleOrderMilestones(cand, ord);
      return;
    }
    pushChatBubble("me", text);
    handleOrderMilestones(cand, ord);
    const llmReply = await callOptionalLLM(
      `你是认真谈恋爱的用户${cand.name}（${cand.zodiac}座 ${cand.mbti}），语气真诚爽快自然，回复35字以内。`,
      text
    );
    const fallbackReplies = cand.humanReplies || [
      "哈哈真的吗，我平时也是这样",
      "听起来挺舒服的，你这周末有啥安排没？",
      "对对对，我之前去那边也踩过类似的坑哈哈"
    ];
    const fallback = fallbackReplies[(ord.count - 1) % fallbackReplies.length];
    setTimeout(() => {
      if (state.activePeerId === cand.id) {
        pushChatBubble("peer", `${cand.name}：${llmReply || fallback}`);
      }
    }, 360);
  }

  // ===== POST-CHAT ANONYMOUS CALIBRATION =====
  const CALIB_OPTIONS = {
    pace: [
      { v: "spark", t: "💗 比想象中更心动投机" },
      { v: "ok", t: "🌿 舒服自然，可以继续约" },
      { v: "cold", t: "🧊 聊不太来/略显敷衍" }
    ],
    rel: [
      { v: "safe", t: "⭐ 很真诚靠谱，有分寸感" },
      { v: "normal", t: "👍 正常体面" },
      { v: "flag", t: "⚠️ 有点踩雷/边界感不适" }
    ],
    next: [
      { v: "yes", t: "✨ 非常想继续约下一次" },
      { v: "slow", t: "🌱 先保持轻松联系看看" },
      { v: "pass", t: "👋 礼貌止步，少推类似类型" }
    ]
  };

  function openCalibModal(peerId) {
    if (peerId) state.activePeerId = peerId;
    const cand = D.candidates.find((c) => c.id === state.activePeerId) || D.candidates[0];
    $("calibPeerName").textContent = `${cand.name}（${cand.zodiac}座 · ${cand.mbti}）`;
    $("calibResultBox").classList.add("hidden");
    renderCalibOptions();
    $("calibModal").classList.remove("hidden");
  }

  function renderCalibOptions() {
    const bindRow = (elId, key) => {
      const wrap = $(elId);
      wrap.innerHTML = CALIB_OPTIONS[key]
        .map((o) => `<button type="button" class="chip ${state.calibDraft[key] === o.v ? "active" : ""}" data-ck="${key}" data-cv="${o.v}">${o.t}</button>`)
        .join("");
      wrap.querySelectorAll("button").forEach((b) =>
        b.addEventListener("click", () => {
          state.calibDraft[b.dataset.ck] = b.dataset.cv;
          renderCalibOptions();
        })
      );
    };
    bindRow("calibPaceOpts", "pace");
    bindRow("calibRelOpts", "rel");
    bindRow("calibNextOpts", "next");
  }

  function submitAnonymousCalibration() {
    const cand = D.candidates.find((c) => c.id === state.activePeerId) || D.candidates[0];
    const d = state.calibDraft;
    let delta = 2;
    let summary = "匹配预测与真实体感基本吻合，模型置信度继续提升";
    if (d.next === "yes" || d.pace === "spark") {
      delta = 5;
      summary = `算法已记住你偏爱「${cand.zodiac} · ${cand.mbti}」这类真实互补气质（+${delta} 分）`;
    } else if (d.next === "pass" || d.rel === "flag" || d.pace === "cold") {
      delta = -8;
      summary = "算法已静默记录你的体感偏差，后续将自动减少类似节奏与相处风格的推荐";
    }
    state.peerBonus[cand.id] = (state.peerBonus[cand.id] || 0) + delta;
    state.calibHistory.unshift({ peer: cand.name, summary, peerFeedback: cand.peerCalibFeedback });

    $("calibResultBox").innerHTML = `
      <div><strong>✅ 匿名校准已生效（绝不向对方明文泄露）</strong></div>
      <div style="margin-top:5px"><strong>✨ 推荐偏好微调：</strong>${esc(summary)}</div>
      <div style="margin-top:5px;color:var(--good-text)"><strong>💌 对方脱敏回执：</strong>${esc(cand.peerCalibFeedback)}</div>
    `;
    $("calibResultBox").classList.remove("hidden");
    renderAll();
    toast("💕 已根据你的真实体感微调匹配排序！");
  }

  // ===== BUDDY / LIGHT DATE SCREEN =====
  function renderBuddy() {
    const list = D.buddyTasks.filter((t) => state.buddyFilter === "all" || t.type.includes(state.buddyFilter));
    $("buddyCards").innerHTML = list
      .map((t) => {
        const done = !!state.checkedInBuddy[t.id];
        return `<article class="app-card">
          <div class="row-between">
            <span class="badge badge-good">${t.type}</span>
            <span class="small muted">${t.time} · ${t.members}</span>
          </div>
          <h4 style="margin:8px 0 4px;font-size:14.5px">${esc(t.title)}</h4>
          <p class="muted small" style="margin:0 0 10px">${esc(t.mode)} · 零压力自然奔现</p>
          <div class="btn-row">
            <button class="btn ${done ? "btn-soft" : "btn-primary"} small-btn" data-bjoin="${t.id}">
              ${done ? "✅ 已加入轻约会局" : "💗 报名轻约会局"}
            </button>
            <button class="btn btn-soft small-btn" data-bcalib="${t.id}">💕 局后校准</button>
          </div>
        </article>`;
      })
      .join("");
    $("buddyCards").querySelectorAll("[data-bjoin]").forEach((btn) =>
      btn.addEventListener("click", () => {
        state.checkedInBuddy[btn.dataset.bjoin] = !state.checkedInBuddy[btn.dataset.bjoin];
        renderBuddy();
        toast(state.checkedInBuddy[btn.dataset.bjoin] ? "报名成功！见面记得点右上角「🛡️ 安全包」" : "已取消本次报名");
      })
    );
    $("buddyCards").querySelectorAll("[data-bcalib]").forEach((btn) =>
      btn.addEventListener("click", () => openCalibModal(state.activePeerId))
    );
  }

  // ===== PROFILE SCREEN =====
  function renderProfile() {
    const p = state.profile;
    const okCount = state.userPhotos.length;
    if ($("meMainAvatarWrap")) {
      $("meMainAvatarWrap").innerHTML =
        okCount > 0
          ? `<img class="my-avatar-thumb" src="${state.userPhotos[0].url}" alt="我的主头像" />`
          : `<div class="avatar" style="background:var(--surface-2);border:1.5px dashed var(--accent);font-size:18px">📸</div>`;
    }
    if ($("meAvatarStatusText")) {
      $("meAvatarStatusText").textContent =
        okCount >= 3 ? `✅ 已通过 ${okCount} 张清晰正脸核验（第1张为主头像）` : `⚠️ 还差 ${3 - okCount} 张清晰露脸照`;
    }
    if ($("mePhotoCountBadge")) {
      $("mePhotoCountBadge").textContent = `${okCount} / 3 张起`;
      $("mePhotoCountBadge").className = `badge ${okCount >= 3 ? "badge-good" : "badge-danger"}`;
    }
    if ($("mePhotoGrid")) {
      $("mePhotoGrid").innerHTML = renderPhotoGridHtml(state.userPhotos, true);
      bindPhotoGridEvents($("mePhotoGrid"));
    }
    if ($("mePhotoWarnBox")) {
      let warnHtml = "";
      if (okCount < 3) {
        warnHtml += `<div class="veto-box" style="margin-top:8px;padding:8px 10px">⚠️ 当前清晰露脸照不足 3 张（还差 ${3 - okCount} 张）。恋爱匹配池要求至少保留 3 张清晰正脸照，不足将暂停曝光。</div>`;
      }
      if (state.lastRejectMsg) {
        warnHtml += `<div class="veto-box" style="margin-top:8px;padding:8px 10px">🚫 <strong>已拦截不合格照片：</strong>${esc(state.lastRejectMsg)}</div>`;
      }
      $("mePhotoWarnBox").innerHTML = warnHtml;
    }

    const paceShort = D.lovePaces.find((x) => x.id === p.lovePace)?.short || "";
    const indLab = D.industries.find((x) => x.id === p.industry)?.label || "";
    const indPrefLab = D.industryPrefs.find((x) => x.id === p.industryPref)?.short || "";
    const smLab = D.smokingOpts.find((x) => x.id === p.smoking)?.label || "";
    const drLab = D.drinkingOpts.find((x) => x.id === p.drinking)?.label || "";
    const ptLab = D.petOpts.find((x) => x.id === p.pets)?.label?.split("（")[0] || "";
    const fpLab = D.familyPlans.find((x) => x.id === p.familyPlan)?.short || "";
    const buds = toArr(p.budgetBands, p.budgetBand).map((id) => D.budgetBands.find((x) => x.id === id)?.short || "").filter(Boolean);
    const diets = toArr(p.diets, p.diet).map((id) => D.dietOpts.find((x) => x.id === id)?.short || "").filter(Boolean);
    const tripLab = D.tripRoles.find((x) => x.id === p.tripRole)?.short || "";
    const paceRLab = D.paceRoles.find((x) => x.id === p.paceRole)?.short || "";

    const tags = [
      `💗 ${paceShort}`,
      `📍 ${p.city}`,
      indLab,
      `🌐 ${indPrefLab}`,
      smLab,
      drLab,
      ptLab,
      `🏡 ${fpLab}`,
      diets.length ? `🍜 ${diets.join("/")}` : "",
      `${p.zodiac}座 · ${p.mbti}`,
      p.blood === "unknown" || p.blood === "skip" ? "" : `🩸 ${p.blood}型`,
      buds.length ? `🥂 ${buds.join("/")}` : "",
      `🧭 ${tripLab}`,
      `🔥 ${paceRLab}`,
      `🚫 底线 ${(p.redlines || []).length} 条`
    ].filter(Boolean);
    $("myTagsWrap").innerHTML = tags.map((t) => `<span class="badge badge-good">${esc(t)}</span>`).join("");

    $("myPosteriorBox").innerHTML = `
      <div class="shift-box">
        <strong>💕 聊后/见面后匿名校准</strong>
        ${
          state.calibHistory.length
            ? `<div class="small" style="margin-top:4px">已完成 <strong>${state.calibHistory.length}</strong> 次匿名校准：${esc(state.calibHistory[0].summary)}</div>`
            : `<div class="small muted" style="margin-top:4px">当前使用「底盘同频 × 角色互补」引擎匹配；聊完或见面后点「💕 匿名校准」越算越准。</div>`
        }
      </div>
    `;
  }

  function renderAll() {
    renderQuickAdjuster();
    renderDiscover();
    renderMatchedWindowsBar();
    renderBuddy();
    renderProfile();
  }

  function switchScreen(name) {
    document.querySelectorAll(".screen").forEach((s) => s.classList.toggle("active", s.id === `screen-${name}`));
    document.querySelectorAll(".bnav").forEach((b) => b.classList.toggle("active", b.dataset.screen === name));
  }

  // ===== INIT =====
  function init() {
    loadLlmConfig();
    renderH5Step();
    renderAll();
    openMatchedChatView(state.activePeerId, false);

    document.querySelectorAll(".bnav").forEach((b) =>
      b.addEventListener("click", () => {
        const target = b.dataset.screen;
        if (target === "chat") {
          openMatchedChatView(state.activePeerId, false);
        }
        switchScreen(target);
      })
    );
    $("goDiscoverFromChatBtn").addEventListener("click", () => switchScreen("discover"));

    $("skipH5Btn").addEventListener("click", () => {
      $("h5Overlay").classList.add("hidden");
      renderAll();
      toast("✨ 已进入真实奔现匹配页（底盘同频 × 角色互补）");
    });
    $("enterAppFromH5Btn").addEventListener("click", () => {
      $("h5Overlay").classList.add("hidden");
      renderAll();
      switchScreen("discover");
    });
    $("downloadH5CardBtn").addEventListener("click", () => {
      const p = state.profile;
      const buds = toArr(p.budgetBands, p.budgetBand).map((id) => D.budgetBands.find((x) => x.id === id)?.short || "").filter(Boolean);
      downloadWatermarkedPng(`${p.zodiac}座 · ${p.mbti}${p.blood !== "unknown" ? " · " + p.blood + "型" : ""}`, [
        `💗 期待：${D.lovePaces.find((x) => x.id === p.lovePace)?.short || ""}`,
        `📍 城市：${p.city} · 🥂 ${buds.join("/")}`,
        `🧭 相处：${D.tripRoles.find((x) => x.id === p.tripRole)?.short || ""} · ${D.paceRoles.find((x) => x.id === p.paceRole)?.short || ""}`,
        `✨ 已通过 3 张清晰正脸真实核验`
      ]);
    });

    const replayH5 = () => {
      state.h5Step = 0;
      $("h5ResultView").classList.add("hidden");
      $("h5StepView").classList.remove("hidden");
      $("h5Overlay").classList.remove("hidden");
      renderH5Step();
    };
    $("dirReplayH5Btn").addEventListener("click", replayH5);
    $("redoH5Btn").addEventListener("click", replayH5);
    $("dirResetOrderBtn").addEventListener("click", () => {
      stopAutoPrechatTimer();
      state.order = createEmptyOrderState();
      state.chatHistories = {};
      state.prechatTurnsMap = {};
      state.activePeerId = "";
      state.letterIndex = 0;
      renderAll();
      openMatchedChatView("", false);
      toast("🔄 已重置今日防花心秩序额度（10 推荐 / 5 匹配 / 3 在聊）");
    });

    $("chatUnmatchBtn").addEventListener("click", () => openUnmatchModal(state.activePeerId));
    $("closeUnmatchModalBtn").addEventListener("click", () => $("unmatchModal").classList.add("hidden"));
    $("cancelUnmatchBtn").addEventListener("click", () => $("unmatchModal").classList.add("hidden"));
    $("confirmUnmatchBtn").addEventListener("click", confirmUnmatchPeer);

    $("dirCalibDemoBtn").addEventListener("click", () => {
      $("h5Overlay").classList.add("hidden");
      openCalibModal(state.activePeerId || "c1");
    });
    $("openCalibBtn").addEventListener("click", () => openCalibModal(state.activePeerId || "c1"));
    $("closeCalibModalBtn").addEventListener("click", () => $("calibModal").classList.add("hidden"));
    $("submitCalibBtn").addEventListener("click", submitAnonymousCalibration);

    $("toggleDeepPackBtn").addEventListener("click", () => $("deepPackCard").classList.toggle("hidden"));
    $("closeDeepPackBtn").addEventListener("click", () => $("deepPackCard").classList.add("hidden"));

    $("chatSendForm").addEventListener("submit", handleChatSend);
    $("toggleHintsBtn").addEventListener("click", () => {
      state.showHints = !state.showHints;
      renderTopicHints();
    });

    document.querySelectorAll("#buddyFilterRow .chip").forEach((c) =>
      c.addEventListener("click", () => {
        state.buddyFilter = c.dataset.btype;
        document.querySelectorAll("#buddyFilterRow .chip").forEach((x) => x.classList.toggle("active", x === c));
        renderBuddy();
      })
    );

    $("openSafetyModalBtn").addEventListener("click", () => $("safetyModal").classList.remove("hidden"));
    $("closeSafetyModalBtn").addEventListener("click", () => $("safetyModal").classList.add("hidden"));
    $("checkinSafeBtn").addEventListener("click", () => {
      $("safetyModal").classList.add("hidden");
      toast("📍 已在公共场所完成安全签到，紧急联系人已同步状态");
    });
    $("sosDemoBtn").addEventListener("click", () => {
      $("safetyModal").classList.add("hidden");
      toast("🆘【演练模式】已模拟发送当前位置与一键安全求助");
    });

    $("dirVipToggleBtn").addEventListener("click", () => {
      state.isVip = !state.isVip;
      $("dirVipToggleBtn").textContent = state.isVip ? "👑 当前：VIP 尊享版" : "👑 当前：标准版";
      toast(state.isVip ? "已切换至 VIP 演示态" : "已切换至标准版演示态");
    });
    $("dirTwoHourBtn").addEventListener("click", () => toast("⏱️【防沉迷提醒】别只顾着刷手机啦，早点休息或去线下见真人吧"));

    $("globalPhotoInput").addEventListener("change", (e) => {
      handleFileListUpload(e.target.files);
      e.target.value = "";
    });
    $("meUploadPhotoBtn").addEventListener("click", () => $("globalPhotoInput").click());
    $("meDemoClearBtn").addEventListener("click", () => {
      const need = state.userPhotos.length < 3 ? 3 - state.userPhotos.length : 1;
      const urls = [];
      for (let i = 0; i < need; i++) urls.push(createDemoPortraitUrl("clear", state.userPhotos.length + i));
      processUploadedDataUrls(urls);
    });
    $("meDemoBlurBtn").addEventListener("click", () => processUploadedDataUrls([createDemoPortraitUrl("blur", 0)]));

    $("meExportBtn").addEventListener("click", () => {
      const blob = new Blob([JSON.stringify({ app: "同频 Tongpin Demo v7", exportedAt: new Date().toISOString(), profile: state.profile, verifiedPhotos: state.userPhotos.length, calibHistory: state.calibHistory }, null, 2)], { type: "application/json" });
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = "tongpin_v7_profile.json";
      a.click();
      toast("已导出我的恋爱最大适配档案 (.json)");
    });

    $("meExitBtn").addEventListener("click", () => {
      localStorage.removeItem("tongpin_demo_llm");
      state.userPhotos = [];
      state.order = createEmptyOrderState();
      state.chatHistories = {};
      toast("🚪 已零挽留清空本机演示档案");
      setTimeout(replayH5, 650);
    });

    $("llmConfigForm").addEventListener("submit", (e) => {
      e.preventDefault();
      state.llm = {
        baseUrl: $("llmBaseUrl").value.trim() || "https://api.deepseek.com/v1",
        model: $("llmModel").value.trim() || "deepseek-chat",
        apiKey: $("llmApiKey").value.trim()
      };
      localStorage.setItem("tongpin_demo_llm", JSON.stringify(state.llm));
      updateLlmStatus();
      toast(state.llm.apiKey ? "已保存真实大模型配置" : "已切回离线剧场演播模式");
    });
  }

  init();
})();
