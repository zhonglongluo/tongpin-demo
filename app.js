(() => {
  const D = window.TONGPIN_DEMO;
  const M = window.TONGPIN_MATRICES;

  const state = {
    h5Step: 0, // 0..3 (4 steps ~45s: Golden Middle)
    profile: {
      lovePace: "steady",
      city: "武汉",
      timeSlots: ["wk_eve", "wknd_day"],
      redlines: ["no_smoke"],
      // 轻分类高区分度“天生密码”
      season: "autumn",
      zodiac: "天蝎",
      mbti: "INTJ",
      blood: "skip",
      // 恋爱生活最大公约数
      sleepStyle: "normal",
      dateVibe: "city_walk",
      petStyle: "cat",
      hobbies: ["food_drink", "exhibit_walk", "photo"],
      // 恋爱相处核心 3 问
      loveLang: "time",
      conflictStyle: "calm_talk",
      shared_disgust: "voice_60s"
    },
    // 聊后轻量双向匿名校准
    peerBonus: {},
    calibHistory: [],
    calibDraft: { pace: "spark", rel: "safe", next: "yes" },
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

  // ===== CORE v5 ENGINE: DATING FIRST-PRINCIPLES (COMMON GROUND + ASYMMETRIC CHEMISTRY + HARD VETO) =====
  function computeMatch(cand) {
    const p = state.profile;
    const commons = [];     // 最大公约数（共同点）
    const chemistries = []; // 最佳适配（非对称化学反应）

    // 0. 恋爱底线一票否决（含不接受异地恋！）
    const vetoReasons = [];
    if (p.redlines.includes("no_ldr") && p.city !== cand.city) {
      vetoReasons.push({
        id: "no_ldr",
        detail: `IP 城市不同（你在 ${p.city}，对方在 ${cand.city}），已触发你的「不接受异地恋」底线`
      });
    }
    p.redlines.forEach((rl) => {
      if (rl === "no_ldr") return;
      if ((cand.redlineHits || []).includes(rl)) {
        const label = D.redlines.find((x) => x.id === rl)?.label || rl;
        vetoReasons.push({
          id: rl,
          detail: (cand.redlineReason && cand.redlineReason[rl]) || `触发恋爱底线：${label}`
        });
      }
    });
    const vetoed = vetoReasons.length > 0;

    let score = 34;

    // 1. 客观硬同步：IP 同城 + 约会档期重合 + 恋爱节奏
    const sameCity = p.city === cand.city;
    if (sameCity) {
      score += 10;
      commons.push({ icon: "📍", tag: "IP同城", text: `同在 ${cand.city}，随时能见面` });
    }
    const overlapSlots = cand.timeSlots.filter((t) => p.timeSlots.includes(t));
    if (overlapSlots.length > 0) {
      score += Math.min(10, overlapSlots.length * 5);
      const slotNames = overlapSlots.map((id) => D.timeSlots.find((s) => s.id === id)?.label || id);
      commons.push({ icon: "⏰", tag: `重合${overlapSlots.length}档期`, text: slotNames.slice(0, 2).join(" / ") });
    }
    if (p.lovePace === cand.lovePace) {
      score += 7;
      const paceShort = D.lovePaces.find((x) => x.id === p.lovePace)?.short || "";
      commons.push({ icon: "💗", tag: "恋爱同频", text: `都想「${paceShort}」` });
    }

    // 2. 轻分类“天生密码”适配：出生季节(4类) + 12星座Top3 + 16MBTI黄金互补 + 血型(4类可选)
    const sRule = M.seasonMatch[p.season];
    if (p.season === cand.season) {
      score += 7;
      commons.push({ icon: "🌿", tag: "同季出生", text: `都是${sRule.label.split(" ")[0]}生，生日季与气质同频` });
      chemistries.push({ icon: "🌸", tag: "同季共鸣", detail: sRule.sameWhy, priority: 78 });
    } else if (sRule && sRule.best.includes(cand.season)) {
      score += 8;
      chemistries.push({ icon: "🍂", tag: "四季绝配", detail: sRule.compWhy, priority: 84 });
    }

    const zRule = M.zodiacTop3[p.zodiac];
    const zRank = zRule ? zRule.top.indexOf(cand.zodiac) : -1;
    if (zRank !== -1) {
      score += 9 - zRank;
      chemistries.push({
        icon: "✨",
        tag: `星座Top${zRank + 1}`,
        detail: `${p.zodiac}座 × ${cand.zodiac}座：${zRule.why}`,
        priority: 88 - zRank
      });
    } else if (p.zodiac === cand.zodiac) {
      score += 5;
      commons.push({ icon: "✨", tag: "同星座", text: `同为${p.zodiac}座，秒懂彼此小心思` });
    }

    const mRule = M.mbtiGolden[p.mbti];
    const mRank = mRule ? mRule.top.indexOf(cand.mbti) : -1;
    if (mRank !== -1) {
      score += 10 - mRank;
      chemistries.push({
        icon: "🧠",
        tag: "MBTI黄金互补",
        detail: `${p.mbti} × ${cand.mbti}：${mRule.why}`,
        priority: 92 - mRank
      });
    } else if (p.mbti === cand.mbti) {
      score += 5;
      commons.push({ icon: "🧠", tag: "同MBTI", text: `都是 ${p.mbti}，脑回路零障碍` });
    }

    if (p.blood !== "skip") {
      const bRule = M.bloodMatch[p.blood];
      if (bRule && bRule.top.includes(cand.blood)) {
        score += 5;
        chemistries.push({
          icon: "🩸",
          tag: "血型互补",
          detail: `${p.blood}型 × ${cand.blood}型：${bRule.why}`,
          priority: 70
        });
      }
    }

    // 3. 恋爱生活最大公约数（作息 + 周末约会电耗 + 猫狗气息 + 爱好相同/咬合）
    if (p.sleepStyle === cand.sleepStyle) {
      score += 6;
      const sl = D.sleepStyles.find((x) => x.id === p.sleepStyle)?.label.split(" ")[1] || "同作息";
      commons.push({ icon: "🌙", tag: "同作息", text: `同属${sl}，聊天说晚安超合拍` });
    }
    if (p.dateVibe === cand.dateVibe) {
      score += 6;
      const dv = D.dateVibes.find((x) => x.id === p.dateVibe)?.label || "";
      commons.push({ icon: "🎈", tag: "约会同电耗", text: dv.replace(/^[^\u4e00-\u9fa5]+/, "") });
    }
    if (p.petStyle === cand.petStyle) {
      score += 4;
      const ps = D.petStyles.find((x) => x.id === p.petStyle)?.label || "";
      commons.push({ icon: "🐾", tag: "同生活气息", text: ps.replace(/^[^\u4e00-\u9fa5]+/, "") });
    }

    const sharedHobs = cand.hobbies.filter((h) => p.hobbies.includes(h));
    if (sharedHobs.length > 0) {
      score += Math.min(8, sharedHobs.length * 4);
      const names = sharedHobs.map((id) => D.hobbies.find((h) => h.id === id)?.label.replace(/^[^\u4e00-\u9fa5]+/, "") || id);
      commons.push({ icon: "💫", tag: `${sharedHobs.length}项共同爱好`, text: names.slice(0, 2).join(" / ") });
    }
    for (const syn of M.hobbySynergies) {
      const hit =
        (p.hobbies.includes(syn.a) && cand.hobbies.includes(syn.b)) ||
        (p.hobbies.includes(syn.b) && cand.hobbies.includes(syn.a));
      if (hit) {
        score += 7;
        chemistries.push({ icon: "🔥", tag: "约会1+1>2", detail: `${syn.label}：${syn.why}`, priority: 86 });
        break;
      }
    }

    // 4. 恋爱相处核心：爱的语言 + 吵架修复 + 共同雷点
    if (p.loveLang === cand.loveLang) {
      score += 6;
      const ll = D.loveLangs.find((x) => x.id === p.loveLang)?.label.replace(/^[^\u4e00-\u9fa5]+/, "") || "";
      commons.push({ icon: "💌", tag: "同频爱语", text: `最吃「${ll}」` });
    }
    const conf = M.conflictScore(p.conflictStyle, cand.conflictStyle);
    score += conf.bonus;
    chemistries.push({
      icon: conf.bonus < 0 ? "⚠️" : "🛡️",
      tag: conf.tag,
      detail: conf.why,
      priority: conf.bonus < 0 ? 99 : 89
    });

    if (p.shared_disgust === cand.shared_disgust) {
      score += 7;
      const dTxt = D.sharedDisgusts.find((x) => x.id === p.shared_disgust)?.label.replace(/^[^\u4e00-\u9fa5]+/, "") || "";
      commons.push({ icon: "⚡", tag: "共同雷点", text: `都讨厌「${dTxt}」` });
      chemistries.push({
        icon: "⚡",
        tag: "共同雷点共振",
        detail: `都瞬间下头「${dTxt}」（心理学：讨厌同一件事亲近快 3 倍）`,
        priority: 90
      });
    }

    // 5. 聊后匿名体感微调
    const pb = state.peerBonus[cand.id] || 0;
    if (pb !== 0) {
      score += pb;
      chemistries.push({
        icon: "💕",
        tag: pb > 0 ? "聊后体感加分" : "聊后体感降权",
        detail: pb > 0 ? `基于你互动后的匿名体感，已动态上调 +${pb} 分` : `已根据你的匿名体感调低推荐排序`,
        priority: 98
      });
    }

    chemistries.sort((a, b) => b.priority - a.priority);
    return {
      score: Math.max(55, Math.min(99, Math.round(score))),
      commons,
      chemistries: chemistries.slice(0, 3),
      vetoed,
      vetoReasons,
      sameCity,
      overlapCount: overlapSlots.length
    };
  }

  function getRankedCandidates() {
    const all = D.candidates.map((c) => ({ cand: c, match: computeMatch(c) }));
    const active = all.filter((x) => !x.match.vetoed).sort((a, b) => b.match.score - a.match.score);
    const vetoed = all.filter((x) => x.match.vetoed).sort((a, b) => b.match.score - a.match.score);
    return { active, vetoed, all };
  }

  // ===== 4-STEP (~45s) GOLDEN-MIDDLE DATING ONBOARDING =====
  function renderH5Step() {
    const step = state.h5Step;
    const p = state.profile;
    $("h5ProgressFill").style.width = `${((step + 1) / 4) * 100}%`;
    $("h5ReliabilityBadge").textContent = `💗 45秒恋爱建档 · 第 ${step + 1}/4 步`;
    const box = $("h5StepView");

    if (step === 0) {
      // STEP 1: 恋爱节奏 + 同城档期 + 4条恋爱红线
      const paceHtml = D.lovePaces
        .map(
          (x) => `<button type="button" class="h5-opt-btn ${p.lovePace === x.id ? "picked" : ""}" data-pace="${x.id}" style="padding:10px 12px;font-size:13px">
            <span>${x.label}</span>
          </button>`
        )
        .join("");
      const cityOpts = D.cities
        .map((c) => `<option value="${c}" ${p.city === c ? "selected" : ""}>📍 IP自动定城：${c}</option>`)
        .join("");
      const slotHtml = D.timeSlots
        .map((s) => `<button type="button" class="h5-chip-btn ${p.timeSlots.includes(s.id) ? "picked" : ""}" data-slot="${s.id}">${s.label}</button>`)
        .join("");
      const rlHtml = D.redlines
        .map((r) => `<button type="button" class="h5-chip-btn ${p.redlines.includes(r.id) ? "danger-picked" : ""}" data-rl="${r.id}">${r.label}</button>`)
        .join("");

      box.innerHTML = `
        <span class="privacy-pill">第 1 / 4 步 · 恋爱节奏 ＋ 约会硬条件（约 10 秒）</span>
        <h3 class="h5-q-title" style="font-size:17px">你现在期待怎样的恋爱节奏？</h3>
        <div class="h5-opt-list" style="gap:7px">${paceHtml}</div>

        <div class="deep-q-item">
          <div class="row-between">
            <span class="small" style="font-weight:600">IP 所在城 + 有空约会时段</span>
            <select id="h5CitySel" class="compact-select">${cityOpts}</select>
          </div>
          <div class="h5-chip-grid" style="margin-top:7px">${slotHtml}</div>
        </div>

        <div class="deep-q-item" style="border:1px solid var(--danger-border)">
          <div class="small" style="font-weight:600;color:var(--danger-text)">🚫 恋爱底线一票否决（选了直接帮你避开）</div>
          <div class="h5-chip-grid" style="margin-top:6px">${rlHtml}</div>
        </div>

        <button id="h5NextBtn" class="btn btn-primary full-btn">下一步：选你的天生适配密码 →</button>
      `;

      box.querySelectorAll("[data-pace]").forEach((b) =>
        b.addEventListener("click", () => {
          p.lovePace = b.dataset.pace;
          renderH5Step();
        })
      );
      $("h5CitySel").addEventListener("change", (e) => (p.city = e.target.value));
      box.querySelectorAll("[data-slot]").forEach((b) =>
        b.addEventListener("click", () => {
          const id = b.dataset.slot;
          if (p.timeSlots.includes(id)) {
            if (p.timeSlots.length > 1) p.timeSlots = p.timeSlots.filter((x) => x !== id);
          } else {
            p.timeSlots.push(id);
          }
          renderH5Step();
        })
      );
      box.querySelectorAll("[data-rl]").forEach((b) =>
        b.addEventListener("click", () => {
          const id = b.dataset.rl;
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
      // STEP 2: 轻分类高区分度天生密码（出生季节4类 + 星座Top3 + MBTI黄金互补 + 血型4类选填）
      const seasonHtml = D.seasons
        .map(
          (s) => `<button type="button" class="h5-chip-btn ${p.season === s.id ? "picked" : ""}" data-season="${s.id}" style="flex:1 1 46%;text-align:center">${s.label}</button>`
        )
        .join("");
      const zHtml = Object.keys(M.zodiacTop3)
        .map((z) => `<button type="button" class="h5-chip-btn ${p.zodiac === z ? "picked" : ""}" data-zod="${z}" style="padding:6px 10px;font-size:12px">${z}座</button>`)
        .join("");
      const mOpts = Object.keys(M.mbtiGolden)
        .map((m) => `<option value="${m}" ${p.mbti === m ? "selected" : ""}>${m}</option>`)
        .join("");
      const bloodBtns = ["skip", "A", "B", "O", "AB"]
        .map(
          (b) => `<button type="button" class="h5-chip-btn ${p.blood === b ? "picked" : ""}" data-bld="${b}" style="padding:6px 10px;font-size:12px">${b === "skip" ? "跳过不填" : b + "型"}</button>`
        )
        .join("");

      const zBest = M.zodiacTop3[p.zodiac]?.top.join(" / ") || "";
      const mBest = M.mbtiGolden[p.mbti]?.top.join(" / ") || "";

      box.innerHTML = `
        <span class="privacy-pill">第 2 / 4 步 · 轻分类天生密码（约 12 秒）</span>
        <h3 class="h5-q-title" style="font-size:17px">分类不多，但最能算出你们的恋爱化学反应</h3>

        <div class="deep-q-item">
          <div class="small" style="font-weight:600;margin-bottom:6px">1. 你的出生季节（同季共鸣 / 春秋·夏冬绝配）</div>
          <div class="h5-chip-grid">${seasonHtml}</div>
        </div>

        <div class="deep-q-item">
          <div class="row-between" style="margin-bottom:6px">
            <span class="small" style="font-weight:600">2. 你的星座</span>
            <span class="small" style="color:var(--accent)">Top3 绝配：${zBest}</span>
          </div>
          <div class="h5-chip-grid" style="gap:6px">${zHtml}</div>
        </div>

        <div class="deep-q-item">
          <div class="row-between">
            <span class="small" style="font-weight:600">3. MBTI（按认知互补配对）</span>
            <select id="h5MbtiSel" class="compact-select">${mOpts}</select>
          </div>
          <div class="small muted" style="margin-top:4px">黄金互补 Top3：<strong style="color:var(--good-text)">${mBest}</strong></div>
        </div>

        <div class="deep-q-item">
          <div class="small" style="font-weight:600;margin-bottom:6px">4. 血型趣味配对（纯选填，可跳过）</div>
          <div class="h5-chip-grid" style="gap:6px">${bloodBtns}</div>
        </div>

        <div class="h5-foot-row">
          <button id="h5PrevBtn" class="btn btn-ghost small-btn">← 上一步</button>
          <button id="h5NextBtn" class="btn btn-primary" style="flex:1">下一步：恋爱日常最大公约数 →</button>
        </div>
      `;

      box.querySelectorAll("[data-season]").forEach((b) =>
        b.addEventListener("click", () => {
          p.season = b.dataset.season;
          renderH5Step();
        })
      );
      box.querySelectorAll("[data-zod]").forEach((b) =>
        b.addEventListener("click", () => {
          p.zodiac = b.dataset.zod;
          renderH5Step();
        })
      );
      $("h5MbtiSel").addEventListener("change", (e) => {
        p.mbti = e.target.value;
        renderH5Step();
      });
      box.querySelectorAll("[data-bld]").forEach((b) =>
        b.addEventListener("click", () => {
          p.blood = b.dataset.bld;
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
      // STEP 3: 恋爱生活最大公约数（作息 + 周末电耗 + 猫狗气息 + 1-3爱好）
      const mkChips = (arr, cur, attr) =>
        arr
          .map(
            (x) => `<button type="button" class="h5-chip-btn ${cur === x.id ? "picked" : ""}" ${attr}="${x.id}" style="padding:7px 10px;font-size:12.5px">${x.label}</button>`
          )
          .join("");

      const hobHtml = D.hobbies
        .map(
          (h) => `<button type="button" class="h5-chip-btn ${p.hobbies.includes(h.id) ? "picked" : ""}" data-hob="${h.id}" style="padding:7px 10px;font-size:12.5px">${h.label}</button>`
        )
        .join("");

      box.innerHTML = `
        <span class="privacy-pill">第 3 / 4 步 · 恋爱日常最大公约数（约 12 秒）</span>
        <h3 class="h5-q-title" style="font-size:17px">谈恋爱天天要面对的生活习惯，合拍才不累</h3>

        <div class="deep-q-item">
          <div class="small" style="font-weight:600;margin-bottom:6px">1. 你的作息生物钟</div>
          <div class="h5-chip-grid">${mkChips(D.sleepStyles, p.sleepStyle, "data-sleep")}</div>
        </div>

        <div class="deep-q-item">
          <div class="small" style="font-weight:600;margin-bottom:6px">2. 周末最舒服的约会方式</div>
          <div class="h5-chip-grid">${mkChips(D.dateVibes, p.dateVibe, "data-vibe")}</div>
        </div>

        <div class="deep-q-item">
          <div class="small" style="font-weight:600;margin-bottom:6px">3. 你的生活气息倾向</div>
          <div class="h5-chip-grid">${mkChips(D.petStyles, p.petStyle, "data-pet")}</div>
        </div>

        <div class="deep-q-item">
          <div class="small" style="font-weight:600;margin-bottom:6px">4. 常玩爱好（选 1–3 项，算共同点 ＋ 1+1&gt;2 约会咬合）</div>
          <div class="h5-chip-grid">${hobHtml}</div>
        </div>

        <div class="h5-foot-row">
          <button id="h5PrevBtn" class="btn btn-ghost small-btn">← 上一步</button>
          <button id="h5NextBtn" class="btn btn-primary" style="flex:1">最后一步：恋爱相处 3 个关键 →</button>
        </div>
      `;

      box.querySelectorAll("[data-sleep]").forEach((b) =>
        b.addEventListener("click", () => {
          p.sleepStyle = b.dataset.sleep;
          renderH5Step();
        })
      );
      box.querySelectorAll("[data-vibe]").forEach((b) =>
        b.addEventListener("click", () => {
          p.dateVibe = b.dataset.vibe;
          renderH5Step();
        })
      );
      box.querySelectorAll("[data-pet]").forEach((b) =>
        b.addEventListener("click", () => {
          p.petStyle = b.dataset.pet;
          renderH5Step();
        })
      );
      box.querySelectorAll("[data-hob]").forEach((b) =>
        b.addEventListener("click", () => {
          const id = b.dataset.hob;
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
        state.h5Step = 1;
        renderH5Step();
      });
      $("h5NextBtn").addEventListener("click", () => {
        state.h5Step = 3;
        renderH5Step();
      });
      return;
    }

    // STEP 4: 恋爱相处核心 3 问（爱的语言 + 吵架修复 + 共同雷点）
    const mkOpts = (arr, cur, key) =>
      arr
        .map(
          (x) => `<button type="button" class="h5-opt-btn ${cur === x.id ? "picked" : ""}" data-k="${key}" data-v="${x.id}" style="padding:9px 11px;font-size:12.5px">
            <span>${x.label}</span>
          </button>`
        )
        .join("");

    box.innerHTML = `
      <span class="privacy-pill">第 4 / 4 步 · 恋爱相处核心 3 问（约 11 秒）</span>
      <h3 class="h5-q-title" style="font-size:17px">最后 3 个直击感情长久度的关键</h3>

      <div class="deep-q-item">
        <div class="small" style="font-weight:600;margin-bottom:6px">1. 恋爱里哪种方式最让你感到“被深深爱着”？（爱的语言）</div>
        <div class="h5-chip-grid">
          ${D.loveLangs
            .map((x) => `<button type="button" class="h5-chip-btn ${p.loveLang === x.id ? "picked" : ""}" data-k="loveLang" data-v="${x.id}" style="flex:1 1 46%;text-align:left;font-size:12.5px">${x.label}</button>`)
            .join("")}
        </div>
      </div>

      <div class="deep-q-item">
        <div class="small" style="font-weight:600;margin-bottom:6px">2. 吵架/闹别扭时你的真实本能？（避开焦虑×回避内耗）</div>
        <div class="h5-opt-list" style="gap:6px">${mkOpts(D.conflictStyles, p.conflictStyle, "conflictStyle")}</div>
      </div>

      <div class="deep-q-item">
        <div class="small" style="font-weight:600;margin-bottom:6px">3. 最让你瞬间下头的约会小事？（讨厌同一件事亲近快 3 倍）</div>
        <div class="h5-opt-list" style="gap:6px">${mkOpts(D.sharedDisgusts, p.shared_disgust, "shared_disgust")}</div>
      </div>

      <div class="h5-foot-row">
        <button id="h5PrevBtn" class="btn btn-ghost small-btn">← 上一步</button>
        <button id="h5FinishBtn" class="btn btn-primary" style="flex:1">💗 生成恋爱同频密码并看最配的人 →</button>
      </div>
    `;

    box.querySelectorAll("[data-k]").forEach((b) =>
      b.addEventListener("click", () => {
        p[b.dataset.k] = b.dataset.v;
        renderH5Step();
      })
    );
    $("h5PrevBtn").addEventListener("click", () => {
      state.h5Step = 2;
      renderH5Step();
    });
    $("h5FinishBtn").addEventListener("click", showH5Result);
  }

  function showH5Result() {
    $("h5StepView").classList.add("hidden");
    $("h5ResultView").classList.remove("hidden");
    $("h5ProgressFill").style.width = "100%";
    $("h5ReliabilityBadge").textContent = "✅ 45 秒恋爱同频档案已生成";

    const p = state.profile;
    const { active, vetoed } = getRankedCandidates();
    const top1 = active[0];
    const seasonLab = M.seasonMatch[p.season]?.label || "";
    const paceLab = D.lovePaces.find((x) => x.id === p.lovePace)?.short || "";
    const zTop = M.zodiacTop3[p.zodiac]?.top.join(" / ") || "";
    const mTop = M.mbtiGolden[p.mbti]?.top.join(" / ") || "";

    $("h5CardRender").innerHTML = `
      <div class="row-between">
        <span class="badge badge-good">💗 ${esc(paceLab)}</span>
        <span class="badge badge-warn">📍 IP:${p.city}</span>
      </div>
      <h3 style="margin:10px 0 4px;font-size:18px">${esc(seasonLab)} · ${p.zodiac}座 · ${p.mbti}</h3>
      <p class="small muted" style="margin:0 0 8px">
        ${p.blood === "skip" ? "血型已隐藏" : p.blood + "型"} · 🚫 红线自动避雷 ${vetoed.length} 人
      </p>
      <div class="common3-box" style="margin:8px 0">
        <div><strong>✨ 你的星座 Top-3 绝配：</strong>${zTop}</div>
        <div><strong>🧠 你的 MBTI 黄金互补：</strong>${mTop}</div>
        ${
          top1
            ? `<div><strong>💘 当前最同频：</strong>${top1.cand.name}（${top1.match.score}% · 命中 ${top1.match.commons.length} 个共同点）</div>`
            : ""
        }
      </div>
      <div class="watermark-bar">
        AI 生成标识：本恋爱同频密码卡由「同频 v5」算法生成，红线与隐私仅存于 L2 算法层。
      </div>
    `;
    renderAll();
  }

  function downloadWatermarkedPng(title, lines) {
    const canvas = $("shareCanvas");
    const ctx = canvas.getContext("2d");
    const grad = ctx.createLinearGradient(0, 0, 750, 960);
    grad.addColorStop(0, "#142228");
    grad.addColorStop(1, "#2a1d2b");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 750, 960);

    ctx.strokeStyle = "rgba(110,231,183,0.45)";
    ctx.lineWidth = 3;
    ctx.strokeRect(36, 36, 678, 888);

    ctx.fillStyle = "#6ee7b7";
    ctx.font = "bold 26px sans-serif";
    ctx.fillText("◎ 同频 · 恋爱同频密码卡 (v5)", 68, 108);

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
    ctx.fillText("【AI 生成内容显式标识】由「同频」恋爱算法辅助生成", 72, 834);
    ctx.fillText("L2 红线与隐私严格保密 · 仅供恋爱匹配参考", 72, 870);

    const a = document.createElement("a");
    a.href = canvas.toDataURL("image/png");
    a.download = "tongpin_love_card.png";
    a.click();
    toast("已导出带 AI 显式水印恋爱密码卡 (.png)");
  }

  // ===== DISCOVER SCREEN =====
  function renderQuickAdjuster() {
    const p = state.profile;
    const cityOpts = D.cities.map((c) => `<option value="${c}" ${p.city === c ? "selected" : ""}>${c}</option>`).join("");
    const seasonOpts = D.seasons.map((s) => `<option value="${s.id}" ${p.season === s.id ? "selected" : ""}>${s.label}</option>`).join("");
    const zOpts = Object.keys(M.zodiacTop3).map((z) => `<option value="${z}" ${p.zodiac === z ? "selected" : ""}>${z}座</option>`).join("");
    const mOpts = Object.keys(M.mbtiGolden).map((m) => `<option value="${m}" ${p.mbti === m ? "selected" : ""}>${m}</option>`).join("");
    const bOpts = ["skip", "A", "B", "O", "AB"]
      .map((b) => `<option value="${b}" ${p.blood === b ? "selected" : ""}>${b === "skip" ? "血型:跳过" : b + "型"}</option>`)
      .join("");
    const rlChips = D.redlines
      .map((r) => `<button type="button" class="chip ${p.redlines.includes(r.id) ? "active" : ""}" data-adjrl="${r.id}" style="${p.redlines.includes(r.id) ? "background:var(--danger-bg);border-color:var(--danger-border);color:var(--danger-text)" : ""}">${r.label}</button>`)
      .join("");

    $("deepPackQuestions").innerHTML = `
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">
        <label class="small muted">IP 城市<select id="adjCity" style="width:100%;margin-top:4px">${cityOpts}</select></label>
        <label class="small muted">出生季节<select id="adjSeason" style="width:100%;margin-top:4px">${seasonOpts}</select></label>
        <label class="small muted">星座<select id="adjZodiac" style="width:100%;margin-top:4px">${zOpts}</select></label>
        <label class="small muted">MBTI<select id="adjMbti" style="width:100%;margin-top:4px">${mOpts}</select></label>
      </div>
      <label class="small muted">血型（纯选填）<select id="adjBlood" style="width:100%;margin-top:4px">${bOpts}</select></label>
      <div class="deep-q-item">
        <div class="small muted" style="margin-bottom:5px">🚫 恋爱红线一票否决（试试点「不接受异地恋」秒看隔离效果）</div>
        <div class="chip-row">${rlChips}</div>
      </div>
    `;

    const onAdj = () => {
      p.city = $("adjCity").value;
      p.season = $("adjSeason").value;
      p.zodiac = $("adjZodiac").value;
      p.mbti = $("adjMbti").value;
      p.blood = $("adjBlood").value;
      renderAll();
      toast("💗 已按你的恋爱密码实时重算共同点与适配度！");
    };
    ["adjCity", "adjSeason", "adjZodiac", "adjMbti", "adjBlood"].forEach((id) => $(id).addEventListener("change", onAdj));
    $("deepPackQuestions").querySelectorAll("[data-adjrl]").forEach((btn) =>
      btn.addEventListener("click", () => {
        const id = btn.dataset.adjrl;
        p.redlines = p.redlines.includes(id) ? p.redlines.filter((x) => x !== id) : [...p.redlines, id];
        renderAll();
        toast(p.redlines.includes(id) ? "🛡️ 已启用该条恋爱红线自动避雷" : "已解除该条红线限制");
      })
    );
  }

  function renderDiscover() {
    const p = state.profile;
    const { active, vetoed } = getRankedCandidates();
    const paceShort = D.lovePaces.find((x) => x.id === p.lovePace)?.short || "认真恋爱";
    const calibCount = state.calibHistory.length;

    $("densityPill").textContent = `💗 ${paceShort} · IP:${p.city}`;
    $("discoverSubText").textContent = "恋爱最大公约数 ＋ 季节/星座/MBTI/约会咬合";

    $("engineBanner").innerHTML = `
      <div>
        <strong style="color:var(--good-text)">💗 恋爱同频池 ${active.length} 人</strong>
        <span class="muted">${vetoed.length ? ` · 红线已避雷 ${vetoed.length} 人` : " · 无红线冲突"}</span>
      </div>
      <span class="badge ${calibCount ? "badge-good" : "badge-warn"}">${calibCount ? `聊后校准 ×${calibCount}` : `${M.seasonMatch[p.season].label.slice(0,3)} · ${p.zodiac}·${p.mbti}`}</span>
    `;

    const cardsHtml = active
      .map(({ cand: c, match }) => {
        const seasonTag = M.seasonMatch[c.season]?.label.split(" ")[0] || "";
        const commonPills = match.commons
          .slice(0, 5)
          .map((cm) => `<span class="badge badge-good" style="font-size:10.5px;padding:2px 7px">${cm.icon} ${esc(cm.tag)}：${esc(cm.text)}</span>`)
          .join("");

        const chemLines = match.chemistries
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
                <strong>${c.name} · ${c.age}岁 · ${seasonTag}生</strong>
                <div class="muted small">📍 IP:${c.city} · ${c.zodiac}座 · ${c.mbti} · ${c.careerLabel}</div>
              </div>
            </div>
            <div style="text-align:right">
              <strong style="color:var(--accent);font-size:17px">${match.score}%</strong>
              <div class="muted" style="font-size:10.5px">恋爱适配</div>
            </div>
          </div>

          <div class="chip-row" style="margin-top:8px">
            <span class="badge" style="border-color:var(--border);color:var(--muted)">信任分 ${c.trustScore} · ${c.verified}</span>
            <span class="badge badge-warn">🤝 ${match.commons.length} 个共同点</span>
          </div>

          <div class="common3-box">
            <div style="font-weight:700;margin-bottom:3px">🤝 我们的最大公约数（共同点）：</div>
            <div class="chip-row" style="gap:5px;margin-bottom:6px">${commonPills || '<span class="small muted">探索你们的互补火花</span>'}</div>
            <div style="font-weight:700;margin-bottom:2px;padding-top:6px;border-top:1px dashed rgba(110,231,183,0.3)">✨ 恋爱化学适配（最佳互补）：</div>
            ${chemLines}
          </div>

          <div class="btn-row">
            <button class="btn btn-primary" data-act="prechat" data-id="${c.id}">🤖 AI 分身预聊</button>
            <button class="btn btn-soft" data-act="chat" data-id="${c.id}">💬 直接心动破冰</button>
          </div>
        </article>`;
      })
      .join("");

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
        <div class="small" style="margin-top:3px;opacity:0.85">绝不把触碰硬底线的人硬塞给你（点右上角「调配参数」可随时调整红线）。</div>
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
      .map(({ cand: c, match }) => `<option value="${c.id}" ${c.id === state.activePeerId ? "selected" : ""}>${c.name}（${c.zodiac}·${c.mbti} · ${match.score}%）</option>`)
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

    const match = computeMatch(cand);
    const liveOpening = await callOptionalLLM(
      "你是恋爱社交App的用户AI分身，温暖真诚不油腻，严禁打听隐私或诱导去私密场所，写一句35字以内的开场白。",
      `对方是${cand.name}（${cand.zodiac}座 ${cand.mbti}，共同点：${match.commons.map((x) => x.tag).join("、")}）。`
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
        <strong>💗 恋爱预聊报告 · 适配 ${match.score}%</strong>
        <span class="badge badge-good">命中 ${match.commons.length} 个共同点</span>
      </div>
      <div class="small" style="margin-top:8px"><strong>✅ 心动共鸣点：</strong></div>
      <ul class="compact-list">${r.topics.map((t) => `<li>${esc(t)}</li>`).join("")}</ul>
      <div class="small" style="margin-top:8px;color:var(--warn-text)"><strong>💡 相处小提示：</strong>${esc(r.risk)}</div>
      <div class="watermark-bar">
        AI 生成内容标识：本恋爱预聊评估由「同频 v5」辅助生成，不含隐私敏感数据。
      </div>
      <div class="btn-row" style="margin-top:10px">
        <button id="dlReportPngBtn" class="btn btn-soft small-btn">🖼️ 保存报告卡</button>
        <button id="goRealChatBtn" class="btn btn-primary small-btn">💬 确认进入真人破冰 →</button>
      </div>
    `;
    repCard.classList.remove("hidden");
    $("dlReportPngBtn").addEventListener("click", () =>
      downloadWatermarkedPng(`与 ${cand.name} 恋爱适配 ${match.score}%`, [
        `🤝 命中 ${match.commons.length} 个共同点：${match.commons.slice(0, 3).map((x) => x.tag).join(" / ")}`,
        ...match.chemistries.slice(0, 2).map((x) => `${x.tag}：${x.detail}`),
        `💡 提示：${r.risk}`
      ])
    );
    $("goRealChatBtn").addEventListener("click", () => {
      resetChatForPeer(cand.id);
      switchScreen("chat");
    });
  }

  // ===== REAL CHAT: 3-ROUND AI ICEBREAKER + ANTI-SCAM + LIGHT CALIBRATION =====
  function resetChatForPeer(peerId) {
    const cand = D.candidates.find((c) => c.id === peerId) || D.candidates[0];
    const match = computeMatch(cand);
    state.activePeerId = cand.id;
    state.iceRound = 1;
    state.iceAiUsed = 1;
    state.silenceTriggered = false;

    $("chatAvatar").textContent = cand.avatarChar;
    $("chatAvatar").style.background = cand.avatarBg;
    $("chatPeerName").textContent = `${cand.name} · ${cand.zodiac}·${cand.mbti}`;
    $("chatPeerMeta").textContent = `站内信任分 ${cand.trustScore} · 适配 ${match.score}%`;

    const topCommonStr = match.commons.slice(0, 3).map((x) => `${x.icon} ${x.tag}`).join(" · ");
    const topChem = match.chemistries[0];
    $("pinned3Box").innerHTML = `
      <strong>📌 置顶恋爱同频卡（${match.commons.length} 个共同点）：</strong><br/>
      ${topCommonStr || "互相了解进行中"}<br/>
      ${topChem ? `${topChem.icon} ${esc(topChem.tag)}：${esc(topChem.detail)}` : ""}
    `;

    $("chatMessages").innerHTML = "";
    pushChatBubble(
      "ai",
      `🤖 AI 破冰官已上线（严格≤3次发言）：你们命中了 ${match.commons.length} 个恋爱共同点，第 1 轮先来个 3 秒默契开场！`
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
        <div><strong>💗 Round 1 · 默契速配：</strong>理想中的周末下午，你更想和喜欢的人一起？</div>
        <div class="btn-row" style="margin-top:7px">
          <button class="btn btn-soft small-btn" data-r1="A">🏛️ 逛展压马路顺路拍照</button>
          <button class="btn btn-soft small-btn" data-r1="B">🍳 买菜做饭窝着看老电影</button>
        </div>`;
      w.querySelectorAll("[data-r1]").forEach((b) =>
        b.addEventListener("click", () => {
          pushChatBubble("me", b.textContent);
          setTimeout(() => {
            pushChatBubble("peer", `${cand.name}：哈哈我也超喜欢这样！不用硬找话题就已经觉得很舒服了～`);
            state.iceRound = 2;
            state.iceAiUsed = 2;
            pushChatBubble("ai", `🤖 AI 破冰官（第2/3次）：进入 Round 2 轻恋爱观小对话，看看彼此的相处默契！`);
            renderIceState();
          }, 360);
        })
      );
    } else if (state.iceRound === 2) {
      w.innerHTML = `
        <div><strong>💬 Round 2 · 恋爱观互选：</strong>${esc(cand.debate.topic)}</div>
        <div class="btn-col" style="margin-top:7px">
          <button class="btn btn-soft small-btn" data-r2="A">A. ${esc(cand.debate.optA)}</button>
          <button class="btn btn-soft small-btn" data-r2="B">B. ${esc(cand.debate.optB)}</button>
        </div>`;
      w.querySelectorAll("[data-r2]").forEach((b) =>
        b.addEventListener("click", () => {
          pushChatBubble("me", `我选：${b.textContent}`);
          setTimeout(() => {
            pushChatBubble("peer", `${cand.name}：哇这个想法跟我一模一样，认真谈恋爱真的就需要这种同频！`);
            state.iceRound = 3;
            state.iceAiUsed = 3;
            pushChatBubble("ai", `🤖 AI 破冰官（第3/3次）：进入 Round 3「轻约会提议」，发起后我将自动退场把空间留给你们！`);
            renderIceState();
          }, 360);
        })
      );
    } else if (state.iceRound === 3) {
      w.innerHTML = `
        <div><strong>✨ Round 3 · 发起零压力轻约会：</strong>把线上好感自然带进现实</div>
        <div class="btn-row" style="margin-top:7px">
          <button class="btn btn-primary small-btn" id="acceptMicroTaskBtn">💗 约周末公共场所咖啡 / 逛展轻见面</button>
        </div>`;
      $("acceptMicroTaskBtn").addEventListener("click", () => {
        pushChatBubble("me", "聊得超开心！周末下午要不要约个商圈咖啡馆或看展轻松见一面？");
        setTimeout(() => {
          pushChatBubble("peer", `${cand.name}：好呀！刚好我们周末档期重合，那说好啦～`);
          state.iceRound = 4;
          pushChatBubble("ai", "🤖 AI 破冰官已自动退场：祝你们约会愉快！聊完可随时点「💕 匿名校准」，悄悄帮系统更懂你的心动点。");
          renderIceState();
        }, 360);
      });
    } else {
      w.innerHTML = `
        <div class="row-between">
          <span>✅ <strong>AI 已退场</strong> · 聊完可做 10 秒匿名体感校准</span>
          <button type="button" id="widgetCalibBtn" class="btn btn-primary small-btn">💕 匿名校准</button>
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
      `你是认真谈恋爱的用户${cand.name}（${cand.zodiac}座 ${cand.mbti}），语气温暖真诚自然，回复35字以内。`,
      text
    );
    setTimeout(() => {
      pushChatBubble("peer", `${cand.name}：${llmReply || "哈哈说到我心坎里了！感觉我们好多生活小细节都对得上～"}`);
    }, 420);
  }

  // ===== LIGHTWEIGHT POST-CHAT ANONYMOUS CALIBRATION =====
  const CALIB_OPTIONS = {
    pace: [
      { v: "spark", t: "💗 比想象中更心动投机" },
      { v: "ok", t: "🌿 舒服自然，可以继续了解" },
      { v: "cold", t: "🧊 聊不太来/略显敷衍" }
    ],
    rel: [
      { v: "safe", t: "⭐ 很真诚靠谱，有分寸感" },
      { v: "normal", t: "👍 正常体面" },
      { v: "flag", t: "⚠️ 有点踩雷/边界感不适" }
    ],
    next: [
      { v: "yes", t: "✨ 非常想继续约见面" },
      { v: "slow", t: "🌱 先保持轻松聊天看看" },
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
    let delta = 0;
    let summary = "";
    if (d.next === "yes" || d.pace === "spark") {
      delta = 5;
      summary = `算法已记住你偏爱「${M.seasonMatch[cand.season].label.slice(0,3)} · ${cand.zodiac} · ${cand.mbti}」这类真诚同频气质（+${delta} 分）`;
    } else if (d.next === "pass" || d.rel === "flag" || d.pace === "cold") {
      delta = -8;
      summary = "算法已静默记录你的体感偏差，后续将自动减少类似节奏与相处风格的推荐";
    } else {
      delta = 2;
      summary = "匹配预测与真实体感基本吻合，模型置信度继续提升";
    }

    state.peerBonus[cand.id] = (state.peerBonus[cand.id] || 0) + delta;
    state.calibHistory.unshift({
      peer: cand.name,
      summary,
      peerFeedback: cand.peerCalibFeedback
    });

    $("calibResultBox").innerHTML = `
      <div><strong>✅ 匿名校准已生效（绝不向对方明文泄露）</strong></div>
      <div style="margin-top:5px"><strong>✨ 推荐偏好微调：</strong>${esc(summary)}</div>
      <div style="margin-top:5px;color:var(--good-text)"><strong>💌 对方脱敏回执：</strong>${esc(cand.peerCalibFeedback)}</div>
    `;
    $("calibResultBox").classList.remove("hidden");
    renderAll();
    toast("💕 已根据你的真实体感微调恋爱推荐！");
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
          <p class="muted small" style="margin:0 0 10px">${esc(t.mode)} · 零压力自然升温</p>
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
    const paceShort = D.lovePaces.find((x) => x.id === p.lovePace)?.short || "";
    const seasonLab = M.seasonMatch[p.season]?.label.split(" ")[0] || "";
    const sleepLab = D.sleepStyles.find((x) => x.id === p.sleepStyle)?.label.split(" ")[1] || "";
    const vibeLab = D.dateVibes.find((x) => x.id === p.dateVibe)?.label.replace(/^[^\u4e00-\u9fa5]+/, "") || "";
    const langLab = D.loveLangs.find((x) => x.id === p.loveLang)?.label.replace(/^[^\u4e00-\u9fa5]+/, "") || "";

    const tags = [
      `💗 ${paceShort}`,
      `📍 IP:${p.city}`,
      `${seasonLab}生`,
      `${p.zodiac}座 · ${p.mbti}`,
      p.blood === "skip" ? "血型:已隐藏" : `${p.blood}型`,
      `🌙 ${sleepLab}`,
      `🎈 ${vibeLab}`,
      `💌 ${langLab}`,
      `🚫 底线 ${p.redlines.length} 条`
    ];
    $("myTagsWrap").innerHTML = tags.map((t) => `<span class="badge badge-good">${esc(t)}</span>`).join("");

    $("myPosteriorBox").innerHTML = `
      <div class="shift-box">
        <strong>💕 聊后匿名体感自学习</strong>
        ${
          state.calibHistory.length
            ? `<div class="small" style="margin-top:4px">已完成 <strong>${state.calibHistory.length}</strong> 次匿名校准：${esc(state.calibHistory[0].summary)}</div>`
            : `<div class="small muted" style="margin-top:4px">当前使用 45 秒恋爱同频密码匹配；聊天/见面后点「💕 匿名校准」即可让算法越用越懂你。</div>`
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
      toast("已进入恋爱同频发现页（随时可点右上角「调配参数」体验）");
    });
    $("enterAppFromH5Btn").addEventListener("click", () => {
      $("h5Overlay").classList.add("hidden");
      renderAll();
      switchScreen("discover");
    });
    $("downloadH5CardBtn").addEventListener("click", () => {
      const p = state.profile;
      downloadWatermarkedPng(`${M.seasonMatch[p.season].label.split(" ")[0]}生 · ${p.zodiac}座 · ${p.mbti}`, [
        `💗 目标：${D.lovePaces.find((x) => x.id === p.lovePace)?.short || ""}`,
        `📍 IP: ${p.city} · 🚫 恋爱底线 ${p.redlines.length} 条`,
        `✨ 星座 Top3 绝配：${M.zodiacTop3[p.zodiac].top.join(" / ")}`,
        `🧠 MBTI 黄金互补：${M.mbtiGolden[p.mbti].top.join(" / ")}`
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
      pushChatBubble("ai", "❄️【冷场救场】可以聊聊各自出生季节最难忘的一次生日，或者约会里最让你心动的小细节～");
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
      toast("⏱️【防沉迷提醒】已互动满 2 小时，早点休息，好感情慢慢来");
    });

    $("meExportBtn").addEventListener("click", () => {
      const blob = new Blob(
        [
          JSON.stringify(
            {
              app: "同频 Tongpin Demo v5",
              exportedAt: new Date().toISOString(),
              profile: state.profile,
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
      a.download = "tongpin_v5_love_profile.json";
      a.click();
      toast("已导出我的恋爱同频档案 (.json)");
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
