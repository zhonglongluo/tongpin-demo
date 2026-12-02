(() => {
  const D = window.TONGPIN_DEMO;
  const M = window.TONGPIN_MATRICES;

  const state = {
    h5Step: 0, // 0..4 (5 steps ~75s)
    profile: {
      intent: "career_growth", // career_growth | soul_resonance | rational_tribe
      city: "武汉",
      timeSlots: ["wk_eve", "wknd_day"],
      redlines: ["no_smoke"],
      // 三轨分引擎主参数
      gallup: "strat",
      enneagram: "5_SP",
      bigFive: { O: 4.5, C: 4.5, E: 3.0, A: 3.8, S: 4.5 },
      // v3 非对称化学矩阵基底
      zodiac: "天蝎",
      mbti: "INTJ",
      blood: "skip",
      career: "finance_law",
      hobbies: ["sports", "reading_hist", "exhibit_walk"],
      // 6 大反伪装高信度题
      tradeoff_promise: "keep_promise",
      tradeoff_imperfection: "logic_over_warmth",
      past_drift: "emo_drain",
      self_reply: "batch",      // 双标埋点 A（Step 3）
      peer_reply_tol: "chill",  // 双标埋点 B（Step 5）
      chips: { growth: 3, empathy: 2, reliable: 2, vibe: 2, boundary: 1 }, // 总计 10 枚
      ambig_attr: "objective",  // 中性模糊归因
      shared_disgust: "voice_60s"
    },
    // 后验双向匿名动态校准偏移（交互后实时修正静态先验权重）
    posteriorShift: { growth: 0, empathy: 0, reliable: 0, vibe: 0, boundary: 0 },
    peerBonus: {},
    calibHistory: [],
    calibDraft: { pace: "match", rel: "super_reliable", next: "strong_yes" },
    showVetoDrawer: false,

    isVip: false,
    prechatUsedToday: 0,
    activePeerId: "c1",
    buddyFilter: "all",
    checkedInBuddy: {},
    iceRound: 1,
    iceAiUsed: 1,
    silenceTriggered: false,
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

  function sumChips(chips) {
    return Object.values(chips).reduce((a, b) => a + b, 0);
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
          max_tokens: 220,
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

  // ===== CORE v4 ENGINE: INTENT-ROUTED + HARD VETO + 10-CHIP + 6 ANTI-FAKING + CHEMISTRY =====
  function computeChemistry(cand) {
    const p = state.profile;
    const reasons = [];

    // 0. 前置红线一票否决（Hard Veto）
    const vetoReasons = [];
    (p.redlines || []).forEach((rl) => {
      if ((cand.redlineHits || []).includes(rl)) {
        const label = D.redlines.find((x) => x.id === rl)?.label || rl;
        const detail = (cand.redlineReason && cand.redlineReason[rl]) || `触发前置红线：${label}`;
        vetoReasons.push({ id: rl, label, detail });
      }
    });
    const vetoed = vetoReasons.length > 0;

    let score = 26;

    // 1. 意图分轨主引擎（核心最高权重）
    let primaryResult = null;
    if (p.intent === "career_growth") {
      const g = M.gallupScore(p.gallup, cand.gallup);
      score += g.score;
      primaryResult = g;
      const uLab = M.gallupDomains[p.gallup]?.label || p.gallup;
      const cLab = M.gallupDomains[cand.gallup]?.label || cand.gallup;
      reasons.push({
        icon: "🚀",
        tag: g.tag,
        detail: `${uLab} × ${cLab}：${g.why}`,
        priority: 100
      });
    } else if (p.intent === "soul_resonance") {
      const e = M.enneagramScore(p.enneagram, cand.enneagram);
      score += e.score;
      primaryResult = e;
      reasons.push({
        icon: "🌌",
        tag: e.tag,
        detail: e.why,
        priority: 100
      });
    } else {
      const bf = M.bigFiveScore(p.bigFive, cand.bigFive);
      score += bf.score;
      primaryResult = bf;
      reasons.push({
        icon: "📐",
        tag: bf.tag,
        detail: bf.why,
        priority: 100
      });
    }

    // 2. 有限筹码 10 枚权重向量 + 后验匿名校准偏移（动态个性化加权）
    const dims = ["growth", "empathy", "reliable", "vibe", "boundary"];
    const totalChips = Math.max(1, sumChips(p.chips));
    let wSum = 0;
    const effW = {};
    dims.forEach((k) => {
      effW[k] = Math.max(0.02, (p.chips[k] || 0) / totalChips + (state.posteriorShift[k] || 0));
      wSum += effW[k];
    });
    let weightedDot = 0;
    let topDim = "growth";
    let topDimVal = -1;
    dims.forEach((k) => {
      const normW = effW[k] / wSum;
      const contrib = normW * (cand.scores[k] || 7.5);
      weightedDot += contrib;
      if (normW > topDimVal) {
        topDimVal = normW;
        topDim = k;
      }
    });
    // weightedDot in ~6.5..9.6 -> map to 0..16 pts
    const chipBonus = Math.round(Math.max(2, Math.min(18, (weightedDot - 5.5) * 4.2)));
    score += chipBonus;
    const topDimLabel = D.chipDims.find((x) => x.id === topDim)?.label || topDim;
    const hasShift = Object.values(state.posteriorShift).some((v) => Math.abs(v) > 0.001);
    reasons.push({
      icon: "🎯",
      tag: hasShift ? "筹码+后验校准" : "10筹码权重命中",
      detail: `你押注最高的「${topDimLabel}」对方实测 ${(cand.scores[topDim] || 8).toFixed(1)}/10${hasShift ? "（已融合交互后匿名校准权重）" : ""}`,
      priority: 92
    });

    // 3. 中性模糊归因 -> 依恋修复机制（防焦虑×回避死循环）
    const attr = M.attributionScore(p.ambig_attr, cand.ambig_attr);
    score += attr.bonus;
    if (attr.bonus >= 7 || attr.bonus < 0) {
      reasons.push({
        icon: attr.bonus < 0 ? "⚠️" : "🛡️",
        tag: attr.tag,
        detail: attr.why,
        priority: attr.bonus < 0 ? 96 : 86
      });
    }

    // 4. 强场景两难权衡 + 历史断联避坑
    let antiFakeHits = [];
    if (p.tradeoff_imperfection === cand.tradeoff_imperfection) {
      score += 4;
      antiFakeHits.push(p.tradeoff_imperfection === "logic_over_warmth" ? "同属「靠谱逻辑优先派」" : "同属「情绪温度优先派」");
    }
    if (p.tradeoff_promise === cand.tradeoff_promise) {
      score += 3;
      antiFakeHits.push(p.tradeoff_promise === "keep_promise" ? "同重契约守约" : "同重满分状态坦诚改期");
    }
    if (p.past_drift === "emo_drain" && cand.ambig_attr === "objective") {
      score += 4;
      antiFakeHits.push("避开你过往「情绪内耗断联」痛点");
    } else if (p.past_drift === "no_offline" && cand.timeSlots.some((t) => p.timeSlots.includes(t))) {
      score += 4;
      antiFakeHits.push("档期可落地，破解「光聊不见」");
    } else if (p.past_drift === "trust_break" && cand.scores.reliable >= 9.0) {
      score += 4;
      antiFakeHits.push("高靠谱分托底，避开翻车");
    }
    if (antiFakeHits.length) {
      reasons.push({
        icon: "⚖️",
        tag: "两难/溯源校验",
        detail: antiFakeHits.join(" · "),
        priority: 82
      });
    }

    // 5. 异位双标交叉验证（期望对称性）
    const ds = M.doubleStandardScore(p.self_reply, p.peer_reply_tol);
    if (ds.level === "high_gap" && cand.self_reply === "fast") {
      score += 4; // 高响应者缓解双标期望差
    } else if (ds.level === "high_gap" && cand.self_reply === "mood") {
      score -= 8;
      reasons.push({
        icon: "⚠️",
        tag: "双标期望冲突",
        detail: "系统检测到你对慢回极敏感而对方偏随性回复，已主动降权避免开局内耗",
        priority: 94
      });
    } else if (ds.level === "aligned") {
      score += 3;
    }

    // 6. 客观硬同步：IP 同城 + 有空档期重合
    const sameCity = p.city === cand.city;
    if (sameCity) {
      score += 8;
      reasons.push({
        icon: "📍",
        tag: "IP同城",
        detail: `同在 ${cand.city}（IP 自动定位，无需开 GPS）`,
        priority: 76
      });
    }
    const overlapSlots = cand.timeSlots.filter((t) => p.timeSlots.includes(t));
    if (overlapSlots.length > 0) {
      score += Math.min(10, overlapSlots.length * 5);
      const slotNames = overlapSlots.map((id) => D.timeSlots.find((s) => s.id === id)?.label || id);
      reasons.push({
        icon: "⏰",
        tag: `档期重合${overlapSlots.length}段`,
        detail: `每周重合 ${slotNames.slice(0, 2).join(" / ")}，不用硬挤时间`,
        priority: 80
      });
    }

    // 7. v3 非对称化学反应矩阵（星座 Top3 + MBTI Golden + 血型 + 跨职业 + 爱好 1+1>2 + 共同雷点）
    const zRule = M.zodiacTop3[p.zodiac];
    const zRank = zRule ? zRule.top.indexOf(cand.zodiac) : -1;
    if (zRank !== -1) {
      score += 6 - zRank;
      reasons.push({
        icon: "✨",
        tag: `星座Top${zRank + 1}`,
        detail: `${p.zodiac} × ${cand.zodiac}：${zRule.why}`,
        priority: 72
      });
    }
    const mRule = M.mbtiGolden[p.mbti];
    const mRank = mRule ? mRule.top.indexOf(cand.mbti) : -1;
    if (mRank !== -1) {
      score += 7 - mRank;
      reasons.push({
        icon: "🧠",
        tag: "MBTI认知互补",
        detail: `${p.mbti} × ${cand.mbti} (Golden Pair)：${mRule.why}`,
        priority: 78
      });
    }
    if (p.blood !== "skip" && M.bloodMatch[p.blood]?.top.includes(cand.blood)) {
      score += 3;
      reasons.push({
        icon: "🩸",
        tag: "血型互补",
        detail: `${p.blood}型 × ${cand.blood}型：${M.bloodMatch[p.blood].why}`,
        priority: 55
      });
    }
    const cRule = M.careerSynergy[p.career];
    if (cRule && cRule.best.includes(cand.career)) {
      score += 4;
      reasons.push({
        icon: "💼",
        tag: "跨职业互补",
        detail: cRule.why,
        priority: 64
      });
    }
    for (const syn of M.hobbySynergies) {
      const hit =
        (p.hobbies.includes(syn.a) && cand.hobbies.includes(syn.b)) ||
        (p.hobbies.includes(syn.b) && cand.hobbies.includes(syn.a));
      if (hit) {
        score += 6;
        reasons.push({ icon: "🔥", tag: "爱好1+1>2", detail: `${syn.label}：${syn.why}`, priority: 75 });
        break;
      }
    }
    if (p.shared_disgust === cand.shared_disgust) {
      score += 6;
      const dText = D.sharedDisgustQuestion.opts.find((o) => o.val === p.shared_disgust)?.text || "";
      reasons.push({
        icon: "⚡",
        tag: "共同雷点",
        detail: `都瞬间下头「${dText.replace(/^[^\u4e00-\u9fa5A-Za-z0-9]+/, "")}」（亲近快 3 倍）`,
        priority: 84
      });
    }

    // 8. 后验匿名校准单独加减分
    const pb = state.peerBonus[cand.id] || 0;
    if (pb !== 0) {
      score += pb;
      reasons.push({
        icon: "🔁",
        tag: pb > 0 ? "后验校准加权" : "后验校准降权",
        detail: pb > 0 ? `基于你与对方交互后的双向匿名体感，系统已动态上调 +${pb} 分` : `基于交互后匿名体感，系统已自动调低排序优先级`,
        priority: 98
      });
    }

    reasons.sort((a, b) => b.priority - a.priority);
    return {
      score: Math.max(54, Math.min(99, Math.round(score))),
      reasons: reasons.slice(0, 4),
      allReasons: reasons,
      vetoed,
      vetoReasons,
      sameCity,
      overlapCount: overlapSlots.length,
      primaryResult,
      doubleStandard: ds
    };
  }

  function getRankedCandidates() {
    const all = D.candidates.map((c) => ({ cand: c, chem: computeChemistry(c) }));
    const active = all.filter((x) => !x.chem.vetoed).sort((a, b) => b.chem.score - a.chem.score);
    const vetoed = all.filter((x) => x.chem.vetoed).sort((a, b) => b.chem.score - a.chem.score);
    return { active, vetoed, all };
  }

  // ===== 5-STEP (~75s) HIGH-VALIDITY ANTI-FAKING ONBOARDING =====
  const RELIABILITY_BY_STEP = [45, 64, 79, 91, 97];

  function renderH5Step() {
    const total = 5;
    const step = state.h5Step;
    const p = state.profile;
    $("h5ProgressFill").style.width = `${((step + 1) / total) * 100}%`;
    $("h5ReliabilityBadge").textContent = `🧬 75秒反伪装测评 · 信度 ${RELIABILITY_BY_STEP[step]}%`;
    const box = $("h5StepView");

    if (step === 0) {
      // STEP 1: 意图分轨 + IP/档期硬同步 + 前置红线一票否决
      const intentHtml = Object.values(M.intents)
        .map(
          (it) => `<button type="button" class="intent-card ${p.intent === it.id ? "picked" : ""}" data-intent="${it.id}">
            <div class="ic-top"><span>${it.badge}</span><span class="small muted">${it.short}</span></div>
            <div class="ic-sub">${it.desc}</div>
          </button>`
        )
        .join("");

      const cityOpts = D.cities
        .map((c) => `<option value="${c}" ${p.city === c ? "selected" : ""}>📍 IP自动识别：${c}</option>`)
        .join("");

      const slotHtml = D.timeSlots
        .map((s) => `<button type="button" class="h5-chip-btn ${p.timeSlots.includes(s.id) ? "picked" : ""}" data-slot="${s.id}">${s.label}</button>`)
        .join("");

      const redlineHtml = D.redlines
        .map((r) => `<button type="button" class="h5-chip-btn ${p.redlines.includes(r.id) ? "danger-picked" : ""}" data-rl="${r.id}">${r.label}</button>`)
        .join("");

      box.innerHTML = `
        <span class="privacy-pill">第 1 / 5 步 · 意图分轨 ＋ 硬同步 ＋ 红线隔离（约 15 秒）</span>
        <h3 class="h5-q-title" style="font-size:16.5px">先定交友目标，系统将自动切换最准的主引擎</h3>
        <div class="card-stack" style="gap:7px">${intentHtml}</div>

        <div class="deep-q-item">
          <div class="row-between">
            <span class="small" style="font-weight:600">IP 定城 + 有空档期（硬同步）</span>
            <select id="h5CitySel" class="compact-select">${cityOpts}</select>
          </div>
          <div class="h5-chip-grid" style="margin-top:7px">${slotHtml}</div>
        </div>

        <div class="deep-q-item" style="border:1px solid var(--danger-border)">
          <div class="small" style="font-weight:600;color:var(--danger-text)">🚫 前置红线一票否决（选中即物理隔离，绝不强推）</div>
          <div class="h5-chip-grid" style="margin-top:6px">${redlineHtml}</div>
        </div>

        <button id="h5NextBtn" class="btn btn-primary full-btn">下一步：配置主引擎与化学密码 →</button>
      `;

      box.querySelectorAll("[data-intent]").forEach((btn) =>
        btn.addEventListener("click", () => {
          p.intent = btn.dataset.intent;
          renderH5Step();
        })
      );
      $("h5CitySel").addEventListener("change", (e) => {
        p.city = e.target.value;
      });
      box.querySelectorAll("[data-slot]").forEach((btn) =>
        btn.addEventListener("click", () => {
          const id = btn.dataset.slot;
          if (p.timeSlots.includes(id)) {
            if (p.timeSlots.length > 1) p.timeSlots = p.timeSlots.filter((x) => x !== id);
          } else {
            p.timeSlots.push(id);
          }
          renderH5Step();
        })
      );
      box.querySelectorAll("[data-rl]").forEach((btn) =>
        btn.addEventListener("click", () => {
          const id = btn.dataset.rl;
          p.redlines = p.redlines.includes(id) ? p.redlines.filter((x) => x !== id) : [...p.redlines, id];
          renderH5Step();
        })
      );
      $("h5NextBtn").addEventListener("click", () => {
        state.h5Step = 1;
        renderH5Step();
      });
      return;
    }

    if (step === 1) {
      // STEP 2: 分轨主引擎快标（盖洛普 / 九型副型 / 大五）+ 星座/MBTI/血型(选填)/职业/爱好
      let engineBlock = "";
      if (p.intent === "career_growth") {
        const gCards = Object.values(M.gallupDomains)
          .map(
            (g) => `<button type="button" class="h5-chip-btn ${p.gallup === g.id ? "picked" : ""}" data-gallup="${g.id}" style="flex:1 1 46%;text-align:left">
              <div><strong>${g.label}</strong></div>
              <div style="font-size:10.5px;opacity:0.85;margin-top:2px">${g.detail}</div>
            </button>`
          )
          .join("");
        engineBlock = `
          <div class="deep-q-item" style="border:1px solid var(--good-border)">
            <div class="small" style="font-weight:700;color:var(--good-text)">🚀 盖洛普优势主领域（职场/搞钱互补最准）</div>
            <div class="h5-chip-grid" style="margin-top:7px">${gCards}</div>
          </div>`;
      } else if (p.intent === "soul_resonance") {
        const eCards = Object.values(M.enneagramSubtypes)
          .map(
            (e) => `<button type="button" class="h5-chip-btn ${p.enneagram === e.id ? "picked" : ""}" data-enn="${e.id}" style="flex:1 1 46%;text-align:left">
              <div><strong>${e.label}</strong></div>
              <div style="font-size:10.5px;opacity:0.85;margin-top:2px">${e.desc}</div>
            </button>`
          )
          .join("");
        engineBlock = `
          <div class="deep-q-item" style="border:1px solid var(--good-border)">
            <div class="small" style="font-weight:700;color:var(--good-text)">🌌 九型人格 · 副型版（SP自保 / SX一对一 / SO社交）</div>
            <div class="h5-chip-grid" style="margin-top:7px">${eCards}</div>
          </div>`;
      } else {
        const axes = [
          { key: "O", name: "开放性 O（探索新事物）", opts: [[2.5, "偏稳妥"], [3.8, "适中"], [4.8, "高探索"]] },
          { key: "C", name: "尽责性 C（守时与秩序）", opts: [[2.5, "偏随性"], [3.8, "适中"], [4.8, "高靠谱"]] },
          { key: "S", name: "情绪稳定性 S（抗压不内耗）", opts: [[2.5, "偏敏感"], [3.8, "较稳"], [4.8, "极稳态"]] }
        ];
        const bfHtml = axes
          .map(
            (ax) => `<div class="row-between" style="margin-top:6px">
              <span class="small muted">${ax.name}</span>
              <div class="row-gap" style="gap:4px">
                ${ax.opts
                  .map(
                    ([v, lbl]) => `<button type="button" class="chip ${Math.abs((p.bigFive[ax.key] || 3.8) - v) < 0.5 ? "active" : ""}" data-bfk="${ax.key}" data-bfv="${v}" style="padding:3px 8px;font-size:11px">${lbl}</button>`
                  )
                  .join("")}
              </div>
            </div>`
          )
          .join("");
        engineBlock = `
          <div class="deep-q-item" style="border:1px solid var(--good-border)">
            <div class="small" style="font-weight:700;color:var(--good-text)">📐 大五人格 OCEAN 客观标定（去玄学、零歧义）</div>
            ${bfHtml}
          </div>`;
      }

      const zOpts = Object.keys(M.zodiacTop3).map((z) => `<option value="${z}" ${p.zodiac === z ? "selected" : ""}>${z}座</option>`).join("");
      const mOpts = Object.keys(M.mbtiGolden).map((m) => `<option value="${m}" ${p.mbti === m ? "selected" : ""}>${m}</option>`).join("");
      const bOpts = ["skip", "A", "B", "O", "AB"]
        .map((b) => `<option value="${b}" ${p.blood === b ? "selected" : ""}>${b === "skip" ? "血型:跳过" : b + "型"}</option>`)
        .join("");
      const cOpts = D.careers.map((c) => `<option value="${c.id}" ${p.career === c.id ? "selected" : ""}>${c.label}</option>`).join("");
      const hobHtml = D.hobbies
        .map((h) => `<button type="button" class="h5-chip-btn ${p.hobbies.includes(h.id) ? "picked" : ""}" data-hob="${h.id}" style="padding:6px 9px;font-size:12px">${h.label}</button>`)
        .join("");

      box.innerHTML = `
        <span class="privacy-pill">第 2 / 5 步 · 分轨内核 ＋ 非对称矩阵基底（约 15 秒）</span>
        <h3 class="h5-q-title" style="font-size:16px">标定你的主引擎内核与互补密码</h3>
        ${engineBlock}

        <div class="deep-q-item">
          <div class="small" style="font-weight:600;margin-bottom:6px">星座 Top3 × MBTI 认知互补 × 血型（纯选填）× 职业</div>
          <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:6px">
            <select id="h5ZodiacSel">${zOpts}</select>
            <select id="h5MbtiSel">${mOpts}</select>
            <select id="h5BloodSel">${bOpts}</select>
          </div>
          <select id="h5CareerSel" style="width:100%;margin-top:6px">${cOpts}</select>
        </div>

        <div class="deep-q-item">
          <div class="small" style="font-weight:600;margin-bottom:6px">常玩爱好（1–3 项，自动算 1+1&gt;2 场景咬合）</div>
          <div class="h5-chip-grid">${hobHtml}</div>
        </div>

        <div class="h5-foot-row">
          <button id="h5PrevBtn" class="btn btn-ghost small-btn">← 上一步</button>
          <button id="h5NextBtn" class="btn btn-primary" style="flex:1">下一步：两难权衡与行为溯源 →</button>
        </div>
      `;

      box.querySelectorAll("[data-gallup]").forEach((btn) =>
        btn.addEventListener("click", () => {
          p.gallup = btn.dataset.gallup;
          renderH5Step();
        })
      );
      box.querySelectorAll("[data-enn]").forEach((btn) =>
        btn.addEventListener("click", () => {
          p.enneagram = btn.dataset.enn;
          renderH5Step();
        })
      );
      box.querySelectorAll("[data-bfk]").forEach((btn) =>
        btn.addEventListener("click", () => {
          p.bigFive[btn.dataset.bfk] = parseFloat(btn.dataset.bfv);
          renderH5Step();
        })
      );
      $("h5ZodiacSel").addEventListener("change", (e) => (p.zodiac = e.target.value));
      $("h5MbtiSel").addEventListener("change", (e) => (p.mbti = e.target.value));
      $("h5BloodSel").addEventListener("change", (e) => (p.blood = e.target.value));
      $("h5CareerSel").addEventListener("change", (e) => (p.career = e.target.value));
      box.querySelectorAll("[data-hob]").forEach((btn) =>
        btn.addEventListener("click", () => {
          const id = btn.dataset.hob;
          if (p.hobbies.includes(id)) {
            if (p.hobbies.length > 1) p.hobbies = p.hobbies.filter((x) => x !== id);
          } else {
            if (p.hobbies.length >= 3) p.hobbies.shift();
            p.hobbies.push(id);
          }
          renderH5Step();
        })
      );
      $("h5PrevBtn").addEventListener("click", () => {
        state.h5Step = 0;
        renderH5Step();
      });
      $("h5NextBtn").addEventListener("click", () => {
        state.h5Step = 2;
        renderH5Step();
      });
      return;
    }

    if (step === 2) {
      // STEP 3: 强场景两难权衡 (Trade-off ×2) + 历史行为溯源 + 双标埋点 A (要求自己)
      const renderBlock = (q, key) => `
        <div class="deep-q-item">
          <div class="small" style="font-weight:600;line-height:1.45">${q.title}</div>
          <div class="h5-opt-list" style="margin-top:7px;gap:6px">
            ${q.opts
              .map(
                (o) => `<button type="button" class="h5-opt-btn ${p[key] === o.val ? "picked" : ""}" data-k="${key}" data-v="${o.val}" style="padding:9px 11px;font-size:12.5px">
                  <span>${o.text}</span>
                </button>`
              )
              .join("")}
          </div>
        </div>`;

      box.innerHTML = `
        <span class="privacy-pill">第 3 / 5 步 · 两难权衡 ＋ 历史行为溯源（约 15 秒）</span>
        <h3 class="h5-q-title" style="font-size:16px">不问“想要什么”，只看两难取舍与真实过往</h3>
        ${renderBlock(D.tradeoffQuestions.promise, "tradeoff_promise")}
        ${renderBlock(D.tradeoffQuestions.imperfection, "tradeoff_imperfection")}
        ${renderBlock(D.pastBehaviorQuestion, "past_drift")}
        ${renderBlock(D.doubleStandardA, "self_reply")}
        <div class="h5-foot-row">
          <button id="h5PrevBtn" class="btn btn-ghost small-btn">← 上一步</button>
          <button id="h5NextBtn" class="btn btn-primary" style="flex:1">下一步：10 枚有限筹码分配 →</button>
        </div>
      `;

      box.querySelectorAll("[data-k]").forEach((btn) =>
        btn.addEventListener("click", () => {
          p[btn.dataset.k] = btn.dataset.v;
          renderH5Step();
        })
      );
      $("h5PrevBtn").addEventListener("click", () => {
        state.h5Step = 1;
        renderH5Step();
      });
      $("h5NextBtn").addEventListener("click", () => {
        state.h5Step = 3;
        renderH5Step();
      });
      return;
    }

    if (step === 3) {
      // STEP 4: 有限筹码强制分配（10 枚预算，彻底杜绝“既要又要还要”）
      const used = sumChips(p.chips);
      const remain = 10 - used;
      const rowsHtml = D.chipDims
        .map((dim) => {
          const val = p.chips[dim.id] || 0;
          const dots = "●".repeat(val) + "○".repeat(Math.max(0, 5 - val));
          return `<div class="chip-alloc-row">
            <div>
              <div style="font-size:13px;font-weight:600">${dim.label}</div>
              <div class="small muted" style="letter-spacing:2px;color:var(--accent)">${dots}</div>
            </div>
            <div class="chip-stepper">
              <button type="button" class="chip-step-btn" data-cdim="${dim.id}" data-delta="-1">−</button>
              <span class="chip-val">${val}</span>
              <button type="button" class="chip-step-btn" data-cdim="${dim.id}" data-delta="1">＋</button>
            </div>
          </div>`;
        })
        .join("");

      box.innerHTML = `
        <span class="privacy-pill">第 4 / 5 步 · 有限筹码强制分配（约 15 秒）</span>
        <div class="row-between">
          <h3 class="h5-q-title" style="font-size:16px">你只有 10 枚筹码，不能既要又要</h3>
          <span class="badge ${remain === 0 ? "badge-good" : "badge-warn"}">剩 ${remain} / 10 枚</span>
        </div>
        <p class="muted small" style="margin:-6px 0 2px">你的筹码分配将直接变成专属算法权重向量；点下方快捷预设也可一键分配：</p>
        <div class="filter-pills">
          <button type="button" class="chip" data-preset="growth">🚀 搞钱高效流</button>
          <button type="button" class="chip" data-preset="soul">🌌 灵魂共鸣流</button>
          <button type="button" class="chip" data-preset="balanced">⚖️ 靠谱稳态流</button>
        </div>
        <div class="card-stack" style="gap:8px">${rowsHtml}</div>
        <div class="h5-foot-row">
          <button id="h5PrevBtn" class="btn btn-ghost small-btn">← 上一步</button>
          <button id="h5NextBtn" class="btn btn-primary" style="flex:1" ${remain !== 0 ? "disabled" : ""}>${remain === 0 ? "最后一步：模糊归因与异位校验 →" : `请先分配完剩余 ${remain} 枚筹码`}</button>
        </div>
      `;

      box.querySelectorAll("[data-cdim]").forEach((btn) =>
        btn.addEventListener("click", () => {
          const id = btn.dataset.cdim;
          const delta = parseInt(btn.dataset.delta, 10);
          const cur = p.chips[id] || 0;
          const curTotal = sumChips(p.chips);
          if (delta > 0 && curTotal < 10 && cur < 6) p.chips[id] = cur + 1;
          if (delta < 0 && cur > 0) p.chips[id] = cur - 1;
          renderH5Step();
        })
      );
      box.querySelectorAll("[data-preset]").forEach((btn) =>
        btn.addEventListener("click", () => {
          const k = btn.dataset.preset;
          if (k === "growth") p.chips = { growth: 4, empathy: 1, reliable: 3, vibe: 1, boundary: 1 };
          if (k === "soul") p.chips = { growth: 1, empathy: 4, reliable: 1, vibe: 2, boundary: 2 };
          if (k === "balanced") p.chips = { growth: 2, empathy: 2, reliable: 3, vibe: 1, boundary: 2 };
          renderH5Step();
        })
      );
      $("h5PrevBtn").addEventListener("click", () => {
        state.h5Step = 2;
        renderH5Step();
      });
      $("h5NextBtn").addEventListener("click", () => {
        if (sumChips(p.chips) !== 10) return toast("请先将 10 枚筹码分配完毕");
        state.h5Step = 4;
        renderH5Step();
      });
      return;
    }

    // STEP 5: 中性模糊归因 + 异位双标校验 B（要求对方）+ 共同雷点
    const renderBlock5 = (q, key) => `
      <div class="deep-q-item">
        <div class="small" style="font-weight:600;line-height:1.45">${q.title}</div>
        <div class="h5-opt-list" style="margin-top:7px;gap:6px">
          ${q.opts
            .map(
              (o) => `<button type="button" class="h5-opt-btn ${p[key] === o.val ? "picked" : ""}" data-k="${key}" data-v="${o.val}" style="padding:9px 11px;font-size:12.5px">
                <span>${o.text}</span>
              </button>`
            )
            .join("")}
        </div>
      </div>`;

    box.innerHTML = `
      <span class="privacy-pill">第 5 / 5 步 · 模糊归因 ＋ 异位双标校验 ＋ 共同雷点</span>
      <h3 class="h5-q-title" style="font-size:16px">最后 3 题，锁定真实依恋底色与期望对称性</h3>
      ${renderBlock5(D.ambiguousAttribution, "ambig_attr")}
      ${renderBlock5(D.doubleStandardB, "peer_reply_tol")}
      ${renderBlock5(D.sharedDisgustQuestion, "shared_disgust")}
      <div class="h5-foot-row">
        <button id="h5PrevBtn" class="btn btn-ghost small-btn">← 上一步</button>
        <button id="h5FinishBtn" class="btn btn-primary" style="flex:1">🧬 生成高信度画像并启动匹配 →</button>
      </div>
    `;

    box.querySelectorAll("[data-k]").forEach((btn) =>
      btn.addEventListener("click", () => {
        p[btn.dataset.k] = btn.dataset.v;
        renderH5Step();
      })
    );
    $("h5PrevBtn").addEventListener("click", () => {
      state.h5Step = 3;
      renderH5Step();
    });
    $("h5FinishBtn").addEventListener("click", showH5Result);
  }

  function showH5Result() {
    $("h5StepView").classList.add("hidden");
    $("h5ResultView").classList.remove("hidden");
    $("h5ProgressFill").style.width = "100%";
    $("h5ReliabilityBadge").textContent = "✅ 测评完成 · 综合信息信度 97%";

    const p = state.profile;
    const intentObj = M.intents[p.intent];
    const ds = M.doubleStandardScore(p.self_reply, p.peer_reply_tol);
    const { active, vetoed } = getRankedCandidates();
    const top1 = active[0];
    const slotNames = p.timeSlots.map((id) => D.timeSlots.find((s) => s.id === id)?.label || id);

    let coreLabel = "";
    if (p.intent === "career_growth") coreLabel = M.gallupDomains[p.gallup]?.label;
    else if (p.intent === "soul_resonance") coreLabel = M.enneagramSubtypes[p.enneagram]?.label;
    else coreLabel = `O:${p.bigFive.O} / C:${p.bigFive.C} / S:${p.bigFive.S}`;

    const chipSummary = D.chipDims
      .filter((d) => p.chips[d.id] > 0)
      .sort((a, b) => p.chips[b.id] - p.chips[a.id])
      .slice(0, 3)
      .map((d) => `${d.label.split(" ")[1] || d.label}(${p.chips[d.id]})`)
      .join(" · ");

    $("h5CardRender").innerHTML = `
      <div class="row-between">
        <span class="badge badge-good">${intentObj.badge}</span>
        <span class="badge ${ds.level === "aligned" ? "badge-good" : "badge-warn"}">${ds.label}</span>
      </div>
      <h3 style="margin:10px 0 4px;font-size:18px">${esc(coreLabel)} · ${p.zodiac}座 ${p.mbti}</h3>
      <p class="small muted" style="margin:0 0 8px">
        📍 IP: ${p.city} · ⏰ 档期: ${slotNames.slice(0, 2).join(" / ")} · 🚫 红线隔离: ${vetoed.length} 人
      </p>
      <div class="common3-box" style="margin:8px 0">
        <div><strong>🎯 你的 10 筹码核心权重：</strong>${esc(chipSummary)}</div>
        <div><strong>🔍 异位双标校验：</strong>${esc(ds.desc)}</div>
        ${
          top1
            ? `<div><strong>✨ 当前 Top 1 匹配：</strong>${top1.cand.name}（${top1.chem.score}%）— ${esc(top1.chem.reasons[0]?.detail || "")}</div>`
            : ""
        }
      </div>
      <div class="watermark-bar">
        AI 生成标识：本高信度画像由「同频 v4 分轨心理引擎」生成；双标/红线仅存于 L2 算法层，不向他人明文展示。
      </div>
    `;
    renderAll();
  }

  function downloadWatermarkedPng(title, lines) {
    const canvas = $("shareCanvas");
    const ctx = canvas.getContext("2d");
    const grad = ctx.createLinearGradient(0, 0, 750, 960);
    grad.addColorStop(0, "#142228");
    grad.addColorStop(1, "#231d2b");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 750, 960);

    ctx.strokeStyle = "rgba(110,231,183,0.45)";
    ctx.lineWidth = 3;
    ctx.strokeRect(36, 36, 678, 888);

    ctx.fillStyle = "#6ee7b7";
    ctx.font = "bold 26px sans-serif";
    ctx.fillText("◎ 同频 · v4 意图分轨高信度适配卡", 68, 108);

    ctx.fillStyle = "#f1f5f9";
    ctx.font = "bold 36px sans-serif";
    ctx.fillText(title, 68, 180);

    ctx.fillStyle = "#d1fae5";
    ctx.font = "23px sans-serif";
    let y = 255;
    lines.forEach((line) => {
      const wrapped = String(line).match(/.{1,24}/g) || [line];
      wrapped.forEach((chunk) => {
        ctx.fillText(chunk, 68, y);
        y += 38;
      });
      y += 12;
    });

    ctx.fillStyle = "rgba(255,255,255,0.08)";
    ctx.fillRect(54, 790, 642, 106);
    ctx.fillStyle = "#94a3b8";
    ctx.font = "19px sans-serif";
    ctx.fillText("【AI 生成内容显式标识】由「同频 v4」算法与 AI 辅助生成", 72, 834);
    ctx.fillText("L2 红线/双标/匿名校准严格保密 · 仅供社交匹配参考", 72, 870);

    const a = document.createElement("a");
    a.href = canvas.toDataURL("image/png");
    a.download = "tongpin_v4_card.png";
    a.click();
    toast("已导出带 AI 显式水印图片 (.png)");
  }

  // ===== DISCOVER SCREEN: ENGINE BANNER + QUICK ADJUSTER + HARD VETO ISOLATION =====
  function renderQuickAdjuster() {
    const p = state.profile;
    const intentOpts = Object.values(M.intents)
      .map((it) => `<option value="${it.id}" ${p.intent === it.id ? "selected" : ""}>${it.badge}（${it.short}）</option>`)
      .join("");
    const cityOpts = D.cities.map((c) => `<option value="${c}" ${p.city === c ? "selected" : ""}>${c}</option>`).join("");
    const zOpts = Object.keys(M.zodiacTop3).map((z) => `<option value="${z}" ${p.zodiac === z ? "selected" : ""}>${z}座</option>`).join("");
    const mOpts = Object.keys(M.mbtiGolden).map((m) => `<option value="${m}" ${p.mbti === m ? "selected" : ""}>${m}</option>`).join("");
    const bOpts = ["skip", "A", "B", "O", "AB"]
      .map((b) => `<option value="${b}" ${p.blood === b ? "selected" : ""}>${b === "skip" ? "血型:跳过" : b + "型"}</option>`)
      .join("");
    const rlChips = D.redlines
      .map((r) => `<button type="button" class="chip ${p.redlines.includes(r.id) ? "active" : ""}" data-adjrl="${r.id}" style="${p.redlines.includes(r.id) ? "background:var(--danger-bg);border-color:var(--danger-border);color:var(--danger-text)" : ""}">${r.label}</button>`)
      .join("");

    $("deepPackQuestions").innerHTML = `
      <div class="deep-q-item">
        <div class="small muted" style="margin-bottom:4px">切换意图分轨主引擎（盖洛普 / 九型副型 / 大五）</div>
        <select id="adjIntent" style="width:100%">${intentOpts}</select>
      </div>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">
        <label class="small muted">IP 城市<select id="adjCity" style="width:100%;margin-top:4px">${cityOpts}</select></label>
        <label class="small muted">星座<select id="adjZodiac" style="width:100%;margin-top:4px">${zOpts}</select></label>
        <label class="small muted">MBTI<select id="adjMbti" style="width:100%;margin-top:4px">${mOpts}</select></label>
        <label class="small muted">血型(选填)<select id="adjBlood" style="width:100%;margin-top:4px">${bOpts}</select></label>
      </div>
      <div class="deep-q-item">
        <div class="small muted" style="margin-bottom:5px">🚫 前置红线一票否决（点选立刻隔离/释放对应候选人）</div>
        <div class="chip-row">${rlChips}</div>
      </div>
    `;

    const onAdj = () => {
      p.intent = $("adjIntent").value;
      p.city = $("adjCity").value;
      p.zodiac = $("adjZodiac").value;
      p.mbti = $("adjMbti").value;
      p.blood = $("adjBlood").value;
      renderAll();
      toast(`🧬 已切换为「${M.intents[p.intent].badge}」并实时重算匹配池！`);
    };
    ["adjIntent", "adjCity", "adjZodiac", "adjMbti", "adjBlood"].forEach((id) => $(id).addEventListener("change", onAdj));
    $("deepPackQuestions").querySelectorAll("[data-adjrl]").forEach((btn) =>
      btn.addEventListener("click", () => {
        const id = btn.dataset.adjrl;
        p.redlines = p.redlines.includes(id) ? p.redlines.filter((x) => x !== id) : [...p.redlines, id];
        renderAll();
        toast(p.redlines.includes(id) ? "🛡️ 已启用红线硬隔离" : "已解除该条红线限制");
      })
    );
  }

  function renderDiscover() {
    const p = state.profile;
    const intentObj = M.intents[p.intent];
    const { active, vetoed } = getRankedCandidates();
    const calibCount = state.calibHistory.length;

    $("densityPill").textContent = `${intentObj.badge.split(" ")[0]} IP:${p.city} · ${calibCount ? `已校准${calibCount}次` : "反伪装就绪"}`;
    $("discoverSubText").textContent = `${intentObj.engineName.split("（")[0]} + 10筹码权重 + 红线隔离`;

    $("engineBanner").innerHTML = `
      <div>
        <strong style="color:var(--good-text)">${intentObj.badge}</strong>
        <span class="muted"> · 有效池 ${active.length} 人${vetoed.length ? ` · 红线已隔离 ${vetoed.length} 人` : ""}</span>
      </div>
      <span class="badge ${calibCount ? "badge-good" : "badge-warn"}">${calibCount ? `后验校准 ×${calibCount}` : "待交互校准"}</span>
    `;

    const cardsHtml = active
      .map(({ cand: c, chem }) => {
        const subMeta =
          p.intent === "career_growth"
            ? `盖洛普：${M.gallupDomains[c.gallup]?.label}`
            : p.intent === "soul_resonance"
            ? `九型：${M.enneagramSubtypes[c.enneagram]?.label}`
            : `大五 O${c.bigFive.O}/C${c.bigFive.C}/S${c.bigFive.S}`;

        const reasonLines = chem.reasons
          .map(
            (r) =>
              `<div>${r.icon} <strong style="color:${r.icon === "⚠️" ? "var(--danger-text)" : "var(--warn-text)"}">${esc(r.tag)}</strong> ${esc(r.detail)}</div>`
          )
          .join("");

        return `<article class="app-card">
          <div class="row-between">
            <div class="row-gap">
              <div class="avatar" style="background:${c.avatarBg}">${c.avatarChar}</div>
              <div>
                <strong>${c.name} · ${c.zodiac}座 · ${c.mbti}</strong>
                <div class="muted small">📍 IP:${c.city} · ${c.careerLabel}</div>
                <div class="small" style="color:var(--good-text);margin-top:1px">${esc(subMeta)}</div>
              </div>
            </div>
            <div style="text-align:right">
              <strong style="color:var(--accent);font-size:17px">${chem.score}%</strong>
              <div class="muted" style="font-size:10.5px">综合适配</div>
            </div>
          </div>

          <div class="chip-row" style="margin-top:8px">
            <span class="badge badge-good">站内信任分 ${c.trustScore}</span>
            <span class="badge" style="border-color:var(--border);color:var(--muted)">${c.verified}</span>
            ${chem.overlapCount ? `<span class="badge badge-warn">⏰ 重合 ${chem.overlapCount} 档期</span>` : ""}
          </div>

          <div class="common3-box">
            <div style="font-weight:700;margin-bottom:2px">🧬 高信度适配拆解（分轨引擎 + 筹码 + 矩阵）：</div>
            ${reasonLines}
          </div>

          <div class="btn-row">
            <button class="btn btn-primary" data-act="prechat" data-id="${c.id}">🤖 AI 分身预聊</button>
            <button class="btn btn-soft" data-act="chat" data-id="${c.id}">💬 直接破冰</button>
          </div>
        </article>`;
      })
      .join("");

    let vetoHtml = "";
    if (vetoed.length > 0) {
      const vetoItems = vetoed
        .map(
          ({ cand: c, chem }) => `<div style="margin-top:8px;padding-top:8px;border-top:1px dashed var(--danger-border)">
            <strong>${c.name}</strong>（${c.city} · ${c.careerLabel} · 若不设红线理论分 ${chem.score}%）
            <div class="small" style="margin-top:3px;opacity:0.9">${chem.vetoReasons.map((v) => `• ${esc(v.detail)}`).join("<br/>")}</div>
          </div>`
        )
        .join("");

      vetoHtml = `<div class="veto-box">
        <div class="row-between">
          <strong>🛡️ 前置红线已一票否决隔离 ${vetoed.length} 位候选人</strong>
          <button type="button" id="toggleVetoDrawerBtn" class="btn btn-ghost small-btn" style="color:var(--danger-text)">${state.showVetoDrawer ? "收起详情" : "查看隔离原因"}</button>
        </div>
        <div class="small" style="margin-top:3px;opacity:0.85">硬约束直接从主推荐流物理隔离，绝不强行撮合消耗精力（可在右上角「调配参数」随时调整红线）。</div>
        ${state.showVetoDrawer ? vetoItems : ""}
      </div>`;
    }

    $("discoverList").innerHTML = cardsHtml + vetoHtml;

    $("discoverList").querySelectorAll("button[data-act]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.activePeerId = btn.dataset.id;
        if (btn.dataset.act === "prechat") {
          $("prechatSelect").value = state.activePeerId;
          switchScreen("prechat");
        } else {
          resetChatForPeer(state.activePeerId);
          switchScreen("chat");
        }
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

  // ===== PRECHAT SCREEN =====
  function renderPrechatMeta() {
    const sel = $("prechatSelect");
    const { active, all } = getRankedCandidates();
    const list = active.length ? active : all;
    sel.innerHTML = list
      .map(({ cand: c, chem }) => `<option value="${c.id}" ${c.id === state.activePeerId ? "selected" : ""}>${c.name}（${c.zodiac}·${c.mbti} · ${chem.score}%）</option>`)
      .join("");
    const limit = state.isVip ? 99 : 1;
    $("prechatQuotaPill").textContent = state.isVip ? "VIP 无限预聊" : `剩 ${Math.max(0, limit - state.prechatUsedToday)}/1 次`;
  }

  async function runPrechat() {
    if (!$("prechatConsent").checked) return toast("请先勾选「单独授权」后再启动 AI 分身预聊");
    if (!state.isVip && state.prechatUsedToday >= 1) {
      return toast("免费版每日限 1 次分身预聊（点左侧演示开关可一键切换 VIP）");
    }
    const cand = D.candidates.find((c) => c.id === $("prechatSelect").value) || D.candidates[0];
    state.activePeerId = cand.id;
    state.prechatUsedToday += 1;
    renderPrechatMeta();

    const stream = $("prechatStream");
    const repCard = $("prechatReportCard");
    stream.innerHTML = "";
    repCard.classList.add("hidden");

    const chem = computeChemistry(cand);
    const liveOpening = await callOptionalLLM(
      "你是「同频」App的用户AI分身，严禁索要隐私或诱导线下见面，用自然口吻写一句35字以内的开场白。",
      `对方是${cand.name}（${cand.careerLabel}，命中：${chem.reasons.map((r) => r.tag).join("、")}）。`
    );

    const script = cand.prechatScript.map((item, idx) =>
      idx === 0 && liveOpening ? { ...item, text: liveOpening + " (实时大模型)" } : item
    );

    for (let i = 0; i < script.length; i++) {
      const turn = script[i];
      await new Promise((r) => setTimeout(r, 340));
      const div = document.createElement("div");
      if (turn.blocked) {
        div.className = "bubble b-block";
        div.innerHTML = `<strong>🛡️ ${turn.safeText}</strong>`;
      } else {
        div.className = `bubble ${turn.side === "A" ? "b-a" : "b-b"}`;
        div.innerHTML = `<strong>${turn.side === "A" ? "我的 AI 分身" : `${cand.name}的 AI 分身`}（第${i + 1}轮）：</strong>${esc(turn.text)}`;
      }
      stream.appendChild(div);
      stream.scrollTop = stream.scrollHeight;
    }

    const r = cand.report;
    repCard.innerHTML = `
      <div class="row-between">
        <strong>📊 双分身预聊报告 · 综合适配 ${chem.score}%</strong>
        <span class="badge badge-good">推荐真人破冰</span>
      </div>
      <div class="small" style="margin-top:8px"><strong>✅ 命中高信度共鸣点：</strong></div>
      <ul class="compact-list">${r.topics.map((t) => `<li>${esc(t)}</li>`).join("")}</ul>
      <div class="small" style="margin-top:8px;color:var(--warn-text)"><strong>⚠️ 差异与期望对齐提示：</strong>${esc(r.risk)}</div>
      <div class="watermark-bar">
        AI 生成内容标识：本预聊对话与评估由「同频 v4 分轨引擎」辅助生成，对话不含 L2/L3 敏感信息。
      </div>
      <div class="btn-row" style="margin-top:10px">
        <button id="dlReportPngBtn" class="btn btn-soft small-btn">🖼️ 保存报告卡</button>
        <button id="goRealChatBtn" class="btn btn-primary small-btn">💬 确认进入真人破冰 →</button>
      </div>
    `;
    repCard.classList.remove("hidden");
    $("dlReportPngBtn").addEventListener("click", () =>
      downloadWatermarkedPng(`与 ${cand.name} 综合适配 ${chem.score}%`, [
        `引擎：${M.intents[state.profile.intent].badge}`,
        ...chem.reasons.slice(0, 2).map((x) => `${x.tag}：${x.detail}`),
        `提示：${r.risk}`
      ])
    );
    $("goRealChatBtn").addEventListener("click", () => {
      resetChatForPeer(cand.id);
      switchScreen("chat");
    });
  }

  // ===== REAL CHAT: 3-ROUND AI ICEBREAKER + ANTI-SCAM + ANONYMOUS CALIBRATION =====
  function resetChatForPeer(peerId) {
    const cand = D.candidates.find((c) => c.id === peerId) || D.candidates[0];
    const chem = computeChemistry(cand);
    state.activePeerId = cand.id;
    state.iceRound = 1;
    state.iceAiUsed = 1;
    state.silenceTriggered = false;

    $("chatAvatar").textContent = cand.avatarChar;
    $("chatAvatar").style.background = cand.avatarBg;
    $("chatPeerName").textContent = `${cand.name} · ${cand.zodiac}·${cand.mbti}`;
    $("chatPeerMeta").textContent = `站内信任分 ${cand.trustScore} · 适配 ${chem.score}%`;

    $("pinned3Box").innerHTML = `
      <strong>📌 置顶高信度匹配卡（${M.intents[state.profile.intent].badge}）：</strong><br/>
      ${chem.reasons.slice(0, 3).map((r) => `${r.icon} ${esc(r.tag)}：${esc(r.detail)}`).join("<br/>")}
    `;

    $("chatMessages").innerHTML = "";
    pushChatBubble(
      "ai",
      `🤖 AI 破冰官已上线（严格≤3次发言）：基于「${M.intents[state.profile.intent].engineName.split("（")[0]}」与你们的 10 筹码偏好，第 1 轮先来个 3 秒轻破冰！`
    );
    renderIceState();
  }

  function pushChatBubble(type, text) {
    const box = $("chatMessages");
    const div = document.createElement("div");
    div.className = `bubble ${type === "me" ? "b-a" : type === "peer" ? "b-b" : type === "block" ? "b-block" : "b-ai"}`;
    div.textContent = text;
    box.appendChild(div);
    box.scrollTop = box.scrollHeight;
  }

  function renderIceState() {
    const cand = D.candidates.find((c) => c.id === state.activePeerId) || D.candidates[0];
    $("iceBudgetPill").textContent = state.iceRound >= 4 ? "AI 已退场" : `AI ${state.iceAiUsed}/3`;
    document.querySelectorAll("#iceStepper .st").forEach((el) => {
      el.classList.toggle("active", Number(el.dataset.r) === state.iceRound);
    });

    const w = $("iceActionWidget");
    if (state.iceRound === 1) {
      w.innerHTML = `
        <div><strong>🎯 Round 1 · 默契小游戏：</strong>先测一个反俗套默契——周末只剩半天电量，你选哪一局？</div>
        <div class="btn-row" style="margin-top:7px">
          <button class="btn btn-soft small-btn" data-r1="A">📚 深度聊透一个议题/看展</button>
          <button class="btn btn-soft small-btn" data-r1="B">🥃 找安静小馆吃顿好饭</button>
        </div>`;
      w.querySelectorAll("[data-r1]").forEach((b) =>
        b.addEventListener("click", () => {
          pushChatBubble("me", b.textContent);
          setTimeout(() => {
            pushChatBubble("peer", `${cand.name}：太巧了我也选这个！看来前面 75 秒反伪装测评真没白做～`);
            state.iceRound = 2;
            state.iceAiUsed = 2;
            pushChatBubble("ai", `🤖 AI 破冰官（第2/3次）：进入 Round 2 轻辩论，看看真实边界感是否合拍！`);
            renderIceState();
          }, 360);
        })
      );
    } else if (state.iceRound === 2) {
      w.innerHTML = `
        <div><strong>⚖️ Round 2 · 轻观点辩论：</strong>${esc(cand.debate.topic)}</div>
        <div class="btn-col" style="margin-top:7px">
          <button class="btn btn-soft small-btn" data-r2="A">A. ${esc(cand.debate.optA)}</button>
          <button class="btn btn-soft small-btn" data-r2="B">B. ${esc(cand.debate.optB)}</button>
        </div>`;
      w.querySelectorAll("[data-r2]").forEach((b) =>
        b.addEventListener("click", () => {
          pushChatBubble("me", `我选：${b.textContent}`);
          setTimeout(() => {
            pushChatBubble("peer", `${cand.name}：这个尺度我特别认同，能把边界提前聊清比客套舒服多了。`);
            state.iceRound = 3;
            state.iceAiUsed = 3;
            pushChatBubble("ai", `🤖 AI 破冰官（第3/3次）：进入 Round 3「轻搭子任务」，完成后我将自动退场！`);
            renderIceState();
          }, 360);
        })
      );
    } else if (state.iceRound === 3) {
      w.innerHTML = `
        <div><strong>🎯 Round 3 · 发起微搭子任务：</strong>把线上同频无缝转成低压力共同行动</div>
        <div class="btn-row" style="margin-top:7px">
          <button class="btn btn-primary small-btn" id="acceptMicroTaskBtn">✨ 发起 25 分钟共读/探店微任务</button>
        </div>`;
      $("acceptMicroTaskBtn").addEventListener("click", () => {
        pushChatBubble("me", "走起！我们约定一个 25 分钟线上微任务或周末公共场所轻小局吧～");
        setTimeout(() => {
          pushChatBubble("peer", `${cand.name}：已接单！期待我们第一次真实互动。`);
          state.iceRound = 4;
          pushChatBubble("ai", "🤖 AI 破冰官已自动退场：祝你们聊得开心！互动结束后别忘了点「🔁 匿名校准」，帮系统越算越准。");
          renderIceState();
        }, 360);
      });
    } else {
      w.innerHTML = `
        <div class="row-between">
          <span>✅ <strong>AI 已退场</strong> · 互动完可做 10 秒双向匿名校准</span>
          <button type="button" id="widgetCalibBtn" class="btn btn-primary small-btn">🔁 去做匿名校准</button>
        </div>`;
      $("widgetCalibBtn").addEventListener("click", () => openCalibModal(cand.id));
    }
  }

  async function handleChatSend(e) {
    e.preventDefault();
    const input = $("chatInput");
    const text = input.value.trim();
    if (!text) return;
    input.value = "";

    const scamRe = /(加.*微|微信|vx|wx|转账|理财|投资|杀猪盘|私聊加q|二维码)/i;
    if (scamRe.test(text)) {
      pushChatBubble("me", text);
      pushChatBubble("block", "🛡️【反诈三层防线拦截】检测到站外导流/金融风险词！建议先完成站内 3 轮破冰并核验站内信任分，切勿向陌生人转账。");
      return;
    }

    pushChatBubble("me", text);
    const cand = D.candidates.find((c) => c.id === state.activePeerId) || D.candidates[0];
    const llmReply = await callOptionalLLM(
      `你是社交软件里的真实用户${cand.name}（${cand.careerLabel}，${cand.mbti}），语气真诚自然不浮夸，回复35字以内。`,
      text
    );
    setTimeout(() => {
      pushChatBubble("peer", `${cand.name}：${llmReply || "哈哈这个角度很有共鸣！你平时这类话题也聊得挺深吧？"}`);
    }, 420);
  }

  // ===== POST-INTERACTION BIDIRECTIONAL ANONYMOUS CALIBRATION =====
  const CALIB_OPTIONS = {
    pace: [
      { v: "warmer", t: "🔥 比标签更热络投机" },
      { v: "match", t: "✅ 节奏刚好符合预期" },
      { v: "colder", t: "🧊 比预期冷淡/敷衍" }
    ],
    rel: [
      { v: "super_reliable", t: "⭐ 超预期靠谱守边界" },
      { v: "ok", t: "👍 正常体面" },
      { v: "boundary_issue", t: "⚠️ 踩到边界/不够靠谱" }
    ],
    next: [
      { v: "strong_yes", t: "🚀 强烈想续局深聊" },
      { v: "maybe", t: "🌿 可保持轻松联系" },
      { v: "polite_pass", t: "👋 礼貌止步，减少类似推荐" }
    ]
  };

  function openCalibModal(peerId) {
    if (peerId) state.activePeerId = peerId;
    const cand = D.candidates.find((c) => c.id === state.activePeerId) || D.candidates[0];
    $("calibPeerName").textContent = `${cand.name}（${cand.careerLabel}）`;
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

    // 计算后验权重偏移（根据对方特征 × 你的真实互动评价，动态修正隐性偏好！）
    const shiftNotes = [];
    let deltaPeer = 0;

    if (d.next === "strong_yes" || d.rel === "super_reliable") {
      deltaPeer += 5;
      // 找出该候选人最突出的 2 个客观维度，把用户隐性后验权重向其偏移！
      const sortedDims = Object.entries(cand.scores).sort((a, b) => b[1] - a[1]).slice(0, 2);
      sortedDims.forEach(([dimKey]) => {
        state.posteriorShift[dimKey] = Math.min(0.25, (state.posteriorShift[dimKey] || 0) + 0.07);
        const dimName = D.chipDims.find((x) => x.id === dimKey)?.label || dimKey;
        shiftNotes.push(`「${dimName}」隐性权重 +7%`);
      });
    } else if (d.next === "polite_pass" || d.rel === "boundary_issue" || d.pace === "colder") {
      deltaPeer -= 9;
      if (d.rel === "boundary_issue") {
        state.posteriorShift.reliable = Math.min(0.25, (state.posteriorShift.reliable || 0) + 0.09);
        state.posteriorShift.boundary = Math.min(0.25, (state.posteriorShift.boundary || 0) + 0.08);
        shiftNotes.push("「靠谱守时」+9%、「独立边界」+8%（后续自动过滤高风险画像）");
      } else {
        const sortedDims = Object.entries(cand.scores).sort((a, b) => b[1] - a[1]).slice(0, 1);
        const dimKey = sortedDims[0][0];
        state.posteriorShift[dimKey] = Math.max(-0.15, (state.posteriorShift[dimKey] || 0) - 0.06);
        const dimName = D.chipDims.find((x) => x.id === dimKey)?.label || dimKey;
        shiftNotes.push(`下调「${dimName}」权重 -6%，减少同类型静态高分推荐`);
      }
    } else {
      deltaPeer += 2;
      shiftNotes.push("静态先验与真实体感一致，模型置信度提升 +3%");
    }

    state.peerBonus[cand.id] = (state.peerBonus[cand.id] || 0) + deltaPeer;
    const record = {
      time: new Date().toLocaleTimeString("zh-CN", { hour: "2-digit", minute: "2-digit" }),
      peer: cand.name,
      shiftSummary: shiftNotes.join(" · "),
      peerFeedback: cand.peerCalibFeedback
    };
    state.calibHistory.unshift(record);

    $("calibResultBox").innerHTML = `
      <div><strong>✅ 双向匿名校准已完成（仅算法可见，绝不向对方明文泄露）</strong></div>
      <div style="margin-top:5px"><strong>📈 你的后验偏好动态修正：</strong>${esc(record.shiftSummary)}</div>
      <div style="margin-top:5px;color:var(--good-text)"><strong>🔄 对方匿名回执（脱敏聚合）：</strong>${esc(cand.peerCalibFeedback)}</div>
      <div class="small muted" style="margin-top:5px">「同频发现」推荐池已按后验权重实时重排！</div>
    `;
    $("calibResultBox").classList.remove("hidden");
    renderAll();
    toast("🔁 后验权重已动态修正，推荐排序已实时更新！");
  }

  // ===== BUDDY SCREEN =====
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
          <p class="muted small" style="margin:0 0 10px">${esc(t.mode)} · 断签不清零、零焦虑</p>
          <div class="btn-row">
            <button class="btn ${done ? "btn-soft" : "btn-primary"} small-btn" data-bjoin="${t.id}">
              ${done ? "✅ 已打卡加入（累计 +1）" : "🎯 轻量报名 / 打卡"}
            </button>
            <button class="btn btn-soft small-btn" data-bcalib="${t.id}">🔁 局后校准</button>
          </div>
        </article>`;
      })
      .join("");

    $("buddyCards").querySelectorAll("[data-bjoin]").forEach((btn) =>
      btn.addEventListener("click", () => {
        state.checkedInBuddy[btn.dataset.bjoin] = !state.checkedInBuddy[btn.dataset.bjoin];
        renderBuddy();
        toast(state.checkedInBuddy[btn.dataset.bjoin] ? "打卡成功！完成任务后可做匿名校准" : "已取消本次报名（不扣分、不清零）");
      })
    );
    $("buddyCards").querySelectorAll("[data-bcalib]").forEach((btn) =>
      btn.addEventListener("click", () => openCalibModal(state.activePeerId))
    );
  }

  // ===== PROFILE SCREEN =====
  function renderProfile() {
    const p = state.profile;
    const intentObj = M.intents[p.intent];
    const ds = M.doubleStandardScore(p.self_reply, p.peer_reply_tol);
    const careerLabel = D.careers.find((c) => c.id === p.career)?.label || p.career;
    const coreTag =
      p.intent === "career_growth"
        ? `盖洛普: ${M.gallupDomains[p.gallup]?.label}`
        : p.intent === "soul_resonance"
        ? `九型: ${M.enneagramSubtypes[p.enneagram]?.label}`
        : `大五 O${p.bigFive.O}/C${p.bigFive.C}/S${p.bigFive.S}`;

    const tags = [
      intentObj.badge,
      coreTag,
      `📍 IP:${p.city}`,
      `${p.zodiac}座 · ${p.mbti}`,
      p.blood === "skip" ? "血型:已隐藏" : `${p.blood}型`,
      `💼 ${careerLabel}`,
      `🚫 红线 ${p.redlines.length} 条`,
      ds.label
    ];
    $("myTagsWrap").innerHTML = tags.map((t) => `<span class="badge badge-good">${esc(t)}</span>`).join("");

    const shifts = D.chipDims
      .map((d) => ({ label: d.label, val: state.posteriorShift[d.id] || 0 }))
      .filter((x) => Math.abs(x.val) > 0.001);

    $("myPosteriorBox").innerHTML = `
      <div class="shift-box">
        <strong>📈 先验 10 筹码 vs 后验匿名校准状态</strong>
        ${
          shifts.length
            ? `<div class="small" style="margin-top:4px">已完成 <strong>${state.calibHistory.length}</strong> 次双向匿名校准，隐性偏好已自动偏移：${shifts
                .map((s) => `${s.label.split(" ")[1] || s.label} ${s.val > 0 ? "+" : ""}${Math.round(s.val * 100)}%`)
                .join(" · ")}</div>`
            : `<div class="small muted" style="margin-top:4px">当前使用 75 秒反伪装测评先验权重；完成一次聊天/搭子后的「🔁 匿名校准」即可开启后验自学习。</div>`
        }
      </div>
    `;
  }

  function renderAll() {
    renderQuickAdjuster();
    renderDiscover();
    renderPrechatMeta();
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
    resetChatForPeer(state.activePeerId);

    document.querySelectorAll(".bnav").forEach((b) =>
      b.addEventListener("click", () => switchScreen(b.dataset.screen))
    );

    $("skipH5Btn").addEventListener("click", () => {
      $("h5Overlay").classList.add("hidden");
      renderAll();
      toast("已载入默认「盖洛普分轨 + 反伪装」演示画像（可随时调参或重测）");
    });
    $("enterAppFromH5Btn").addEventListener("click", () => {
      $("h5Overlay").classList.add("hidden");
      renderAll();
      switchScreen("discover");
    });
    $("downloadH5CardBtn").addEventListener("click", () => {
      const p = state.profile;
      const ds = M.doubleStandardScore(p.self_reply, p.peer_reply_tol);
      downloadWatermarkedPng(`${M.intents[p.intent].badge} · ${p.zodiac}·${p.mbti}`, [
        `📍 IP: ${p.city} · 🚫 红线隔离 ${p.redlines.length} 项`,
        `🎯 10筹码：认知${p.chips.growth} / 共鸣${p.chips.empathy} / 靠谱${p.chips.reliable} / 趣味${p.chips.vibe} / 边界${p.chips.boundary}`,
        `🔍 ${ds.label}：${ds.desc}`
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
    $("dirCalibDemoBtn").addEventListener("click", () => {
      $("h5Overlay").classList.add("hidden");
      openCalibModal(state.activePeerId);
    });
    $("openCalibBtn").addEventListener("click", () => openCalibModal(state.activePeerId));
    $("closeCalibModalBtn").addEventListener("click", () => $("calibModal").classList.add("hidden"));
    $("submitCalibBtn").addEventListener("click", submitAnonymousCalibration);

    $("toggleDeepPackBtn").addEventListener("click", () => $("deepPackCard").classList.toggle("hidden"));
    $("closeDeepPackBtn").addEventListener("click", () => $("deepPackCard").classList.add("hidden"));

    $("startPrechatBtn").addEventListener("click", runPrechat);
    $("chatSendForm").addEventListener("submit", handleChatSend);
    $("silenceBtn").addEventListener("click", () => {
      if (state.silenceTriggered) return toast("本次对话 AI 救场已用完（绝不无限插话）");
      state.silenceTriggered = true;
      pushChatBubble("ai", "❄️【冷场检测触发】聊到两难权衡或近期最让你下头的一件小事，往往 30 秒就能重新点燃话头～");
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
      $("dirVipToggleBtn").textContent = state.isVip ? "👑 当前：VIP 版 (无限次预聊)" : "👑 当前：免费版 (1次/日预聊)";
      renderPrechatMeta();
      toast(state.isVip ? "已切换至 VIP 演示态" : "已切换至免费版演示态");
    });
    $("dirTwoHourBtn").addEventListener("click", () => {
      toast("⏱️【防沉迷提醒】已互动满 2 小时，建议起身喝口水，好关系不必急在一晚");
    });

    $("meExportBtn").addEventListener("click", () => {
      const blob = new Blob(
        [
          JSON.stringify(
            {
              app: "同频 Tongpin Demo v4",
              exportedAt: new Date().toISOString(),
              profile: state.profile,
              posteriorShift: state.posteriorShift,
              calibHistory: state.calibHistory
            },
            null,
            2
          )
        ],
        { type: "application/json" }
      );
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = "tongpin_v4_profile.json";
      a.click();
      toast("已导出完整高信度档案与后验校准记录 (.json)");
    });

    $("meExitBtn").addEventListener("click", () => {
      localStorage.removeItem("tongpin_demo_llm");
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
