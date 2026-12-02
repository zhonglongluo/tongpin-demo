(function () {
  const LLM_KEY_STORE = "tongpin_demo_llm_cfg";

  const state = {
    step: 0, // 0: IP城+有空时间, 1: 星座+MBTI+血型(选填), 2: 职业+爱好联动, 3: 3道反共识心理学题, 4: 结果卡
    profile: {
      city: "武汉", // 模拟 IP 属地自动识别（城市级，不开 GPS）
      allowCrossCity: true,
      timeSlots: ["wk_eve", "wknd_day"],
      zodiac: "天蝎",
      mbti: "INTJ",
      blood: "", // 纯自愿选填："" | "A" | "B" | "O" | "AB"
      career: "finance_law",
      hobbies: ["food_drink", "reading_hist", "sports"],
      travel_split: "drift",
      shared_disgust: "voice_60s",
      attachment: "secure"
    },
    activeCandId: "c1",
    isVip: false,
    prechatUsed: 0,
    lastReport: null,
    iceRound: 1,
    iceBudget: 1,
    iceMsgs: [],
    buddyFilter: "all",
    joinedBuddies: [],
    llm: loadLlmCfg()
  };

  function loadLlmCfg() {
    try { return JSON.parse(localStorage.getItem(LLM_KEY_STORE) || "{}") || {}; }
    catch { return {}; }
  }

  function esc(s) {
    return String(s || "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  }

  function toast(msg) {
    const el = document.getElementById("phoneToast");
    el.textContent = msg;
    el.classList.remove("hidden");
    clearTimeout(toast._t);
    toast._t = setTimeout(() => el.classList.add("hidden"), 3400);
  }

  function switchScreen(name) {
    document.querySelectorAll(".screen").forEach((s) => s.classList.toggle("active", s.id === `screen-${name}`));
    document.querySelectorAll(".bnav").forEach((b) => b.classList.toggle("active", b.dataset.screen === name));
  }

  function getCand(id) {
    return window.TONGPIN_DEMO.candidates.find((c) => c.id === (id || state.activeCandId)) || window.TONGPIN_DEMO.candidates[0];
  }

  async function callOptionalLlm(systemPrompt, userPrompt) {
    if (!state.llm || !state.llm.apiKey) return null;
    const base = (state.llm.baseUrl || "https://api.deepseek.com/v1").replace(/\/$/, "");
    const model = state.llm.model || "deepseek-chat";
    try {
      const resp = await fetch(`${base}/chat/completions`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${state.llm.apiKey}` },
        body: JSON.stringify({
          model, max_tokens: 420, temperature: 0.7,
          messages: [{ role: "system", content: systemPrompt }, { role: "user", content: userPrompt }]
        })
      });
      if (!resp.ok) return null;
      const data = await resp.json();
      return data.choices && data.choices[0] && data.choices[0].message ? data.choices[0].message.content : null;
    } catch { return null; }
  }

  // =========================================================================
  // INNOVATIVE 7-MATRIX ASYMMETRIC CHEMISTRY ENGINE
  // =========================================================================
  function computeChemistry(cand) {
    const M = window.TONGPIN_MATRICES;
    const p = state.profile;
    let score = 46; // Base prior
    const hits = [];
    const warnings = [];

    // 1. IP 属地硬同步（城市级，零 GPS）
    const sameCity = p.city === cand.city;
    if (sameCity) {
      score += 12;
      hits.push({ badge: "📍 IP同城", text: `同在「${cand.city}」IP 属地圈，随时可低成本落地见面`, weight: 95 });
    } else {
      score += 3;
    }

    // 2. 有空时间重合网格（Availability Overlap）
    const overlapSlots = (p.timeSlots || []).filter((s) => (cand.timeSlots || []).includes(s));
    if (overlapSlots.length > 0) {
      score += Math.min(12, overlapSlots.length * 6);
      const slotNames = overlapSlots
        .map((id) => (window.TONGPIN_DEMO.timeSlots.find((x) => x.id === id) || {}).label || id)
        .join(" / ");
      hits.push({ badge: "⏰ 档期重合", text: `每周重合 ${overlapSlots.length} 个有空时段（${slotNames}），不用硬挤时间`, weight: 92 });
    } else {
      warnings.push("⏰ 双方常空时段错开，建议先异步文字聊再约周末档期");
    }

    // 3. 12 星座 Top-3 黄金配对矩阵
    const zRule = M.zodiacTop3[p.zodiac];
    if (zRule) {
      const rank = zRule.top.indexOf(cand.zodiac);
      if (rank >= 0) {
        score += rank === 0 ? 11 : 8;
        hits.push({
          badge: `✨ 星座Top${rank + 1}`,
          text: `${p.zodiac} × ${cand.zodiac}：${zRule.why}`,
          weight: 90 - rank * 3
        });
      }
    }

    // 4. 16 型 MBTI 荣格认知功能互补矩阵（Golden Pairs，非简单字母相同！）
    const mRule = M.mbtiGolden[p.mbti];
    if (mRule) {
      const rank = mRule.top.indexOf(cand.mbti);
      if (rank >= 0) {
        score += rank === 0 ? 12 : 9;
        hits.push({
          badge: "🧠 认知互补",
          text: `${p.mbti} × ${cand.mbti}（Golden Pair）：${mRule.why}`,
          weight: 94 - rank * 2
        });
      } else if (p.mbti === cand.mbti) {
        score += 4;
        hits.push({ badge: "🧠 同型镜像", text: `同为 ${p.mbti}，理解成本低但需注意主动破冰`, weight: 65 });
      }
    }

    // 5. 血型趣味互补（仅当用户自愿勾选血型时生效）
    if (p.blood && M.bloodMatch[p.blood]) {
      const bRule = M.bloodMatch[p.blood];
      if (bRule.top.includes(cand.blood)) {
        score += 5;
        hits.push({ badge: "🩸 血型互补", text: `${p.blood}型 × ${cand.blood}型：${bRule.why}`, weight: 76 });
      }
    }

    // 6. 职业跨界化学反应矩阵（打破同行像开周会）
    const cRule = M.careerSynergy[p.career];
    if (cRule && cRule.best.includes(cand.career)) {
      score += 8;
      hits.push({ badge: "💼 职业互补", text: cRule.why, weight: 84 });
    } else if (p.career === cand.career) {
      score += 4;
      hits.push({ badge: "💼 同行共鸣", text: `同处「${cand.careerLabel}」，秒懂彼此行业梗`, weight: 70 });
    }

    // 7. 爱好 1+1>2 场景咬合 + 相同爱好
    const myH = p.hobbies || [];
    const candH = cand.hobbies || [];
    M.hobbySynergies.forEach((syn) => {
      if ((myH.includes(syn.a) && candH.includes(syn.b)) || (myH.includes(syn.b) && candH.includes(syn.a))) {
        score += 7;
        hits.push({ badge: "🔥 爱好咬合", text: `${syn.label}：${syn.why}`, weight: 91 });
      }
    });
    const sameHobbies = myH.filter((h) => candH.includes(h));
    if (sameHobbies.length > 0) {
      score += Math.min(8, sameHobbies.length * 4);
      const hLabels = sameHobbies
        .map((id) => (window.TONGPIN_DEMO.hobbies.find((x) => x.id === id) || {}).label || id)
        .join("、");
      hits.push({ badge: "🎯 同好共振", text: `都热爱 ${hLabels}`, weight: 80 });
    }

    // 8. 心理学高区分度信号：共同雷点（亲近快 3 倍）+ 依恋修复避坑 + 50/50 博弈
    if (p.shared_disgust && p.shared_disgust === cand.shared_disgust) {
      score += 9;
      const dq = window.TONGPIN_DEMO.antiClicheQuestions[1].opts.find((o) => o.val === p.shared_disgust);
      hits.push({ badge: "⚡ 共同雷点", text: `都瞬间下头「${dq ? dq.text.slice(2) : p.shared_disgust}」（心理学：共同厌恶亲近快 3 倍）`, weight: 96 });
    }

    const att = M.attachmentScore(p.attachment, cand.attachment);
    score += att.bonus;
    if (att.bonus > 0) {
      hits.push({ badge: `🔬 ${att.tag}`, text: att.why, weight: 86 });
    } else {
      warnings.push(`${att.tag}：${att.why}`);
    }

    if (p.travel_split === cand.travel_split) {
      score += 5;
      hits.push({
        badge: "🧭 节奏一致",
        text: p.travel_split === "excel" ? "都是「行前攻略派」，绝不因临时变卦内耗" : "都是「随性漫游派」，拒绝特种兵打卡",
        weight: 78
      });
    } else {
      warnings.push("🧭 旅行节奏差异：一个偏攻略派、一个偏随性派，建议提前约定松紧度");
    }

    hits.sort((a, b) => b.weight - a.weight);
    const finalScore = Math.min(99, Math.max(52, Math.round(score)));
    return { score: finalScore, sameCity, overlapCount: overlapSlots.length, topHits: hits.slice(0, 4), allHits: hits, warnings };
  }

  function getRankedCandidates() {
    return window.TONGPIN_DEMO.candidates
      .map((cand) => ({ cand, chem: computeChemistry(cand) }))
      .sort((a, b) => b.chem.score - a.chem.score);
  }

  // === 4-STEP (25 SECONDS) ZERO-CLICHE ONBOARDING ===
  function renderStep() {
    const p = state.profile;
    const totalSteps = 4;
    document.getElementById("h5ProgressFill").style.width = `${Math.min(100, Math.round(((state.step + 1) / (totalSteps + 1)) * 100))}%`;

    if (state.step >= totalSteps) {
      document.getElementById("h5StepView").classList.add("hidden");
      document.getElementById("h5ResultView").classList.remove("hidden");
      document.getElementById("h5ProgressFill").style.width = "100%";
      renderResultCard();
      return;
    }

    document.getElementById("h5StepView").classList.remove("hidden");
    document.getElementById("h5ResultView").classList.add("hidden");
    const box = document.getElementById("h5StepView");

    if (state.step === 0) {
      box.innerHTML = `
        <div class="row-between">
          <span class="small" style="color:var(--accent)">第 1 / 4 步 · 客观硬同步</span>
          <span class="muted small">⏱️ 约剩 25 秒</span>
        </div>
        <span class="privacy-pill">📍 IP 属地自动识别（仅城市级，绝不采后台 GPS）</span>
        <h2 class="h5-q-title">确认同城 IP &amp; 点选你平时常有空的时间</h2>
        <div class="small muted">当前 IP 属地（Demo 可点切换测试）：</div>
        <div class="h5-chip-grid">
          ${window.TONGPIN_DEMO.cities.map((c) => `<button type="button" class="h5-chip-btn ${p.city === c ? "picked" : ""}" data-city="${c}">📍 ${c}</button>`).join("")}
        </div>
        <div class="small muted" style="margin-top:6px">⏰ 你一周最常有空聊天/约搭子的档期（多选）：</div>
        <div class="h5-chip-grid">
          ${window.TONGPIN_DEMO.timeSlots.map((t) => `<button type="button" class="h5-chip-btn ${p.timeSlots.includes(t.id) ? "picked" : ""}" data-slot="${t.id}">${t.label}</button>`).join("")}
        </div>
        <div class="h5-foot-row">
          <span class="muted small">决定能不能真的聊起来、约出来</span>
          <button type="button" class="btn btn-primary small-btn step-next">下一步 →</button>
        </div>
      `;
    } else if (state.step === 1) {
      const zodiacs = Object.keys(window.TONGPIN_MATRICES.zodiacTop3);
      const mbtis = Object.keys(window.TONGPIN_MATRICES.mbtiGolden);
      const bloods = [{ v: "", l: "跳过(护隐私)" }, { v: "A", l: "A型" }, { v: "B", l: "B型" }, { v: "O", l: "O型" }, { v: "AB", l: "AB型" }];
      box.innerHTML = `
        <div class="row-between">
          <span class="small" style="color:var(--accent)">第 2 / 4 步 · 化学反应三元密码</span>
          <span class="muted small">⏱️ 约剩 18 秒</span>
        </div>
        <span class="privacy-pill">🧬 按 Top-3 互补矩阵匹配（非简单相同）</span>
        <h2 class="h5-q-title">点选你的星座、MBTI 与血型（选填）</h2>
        <div class="small muted">✨ 星座（算法匹配你的 Top-3 黄金星座）：</div>
        <div class="h5-chip-grid">
          ${zodiacs.map((z) => `<button type="button" class="h5-chip-btn ${p.zodiac === z ? "picked" : ""}" data-zodiac="${z}" style="padding:5px 9px;font-size:12px">${z}</button>`).join("")}
        </div>
        <div class="small muted" style="margin-top:4px">🧠 MBTI（按荣格认知功能互补匹配）：</div>
        <div class="h5-chip-grid">
          ${mbtis.map((m) => `<button type="button" class="h5-chip-btn ${p.mbti === m ? "picked" : ""}" data-mbti="${m}" style="padding:4px 8px;font-size:11.5px">${m}</button>`).join("")}
        </div>
        <div class="small muted" style="margin-top:4px">🩸 血型趣味互补（纯自愿选填，可跳过）：</div>
        <div class="h5-chip-grid">
          ${bloods.map((b) => `<button type="button" class="h5-chip-btn ${p.blood === b.v ? "picked" : ""}" data-blood="${b.v}" style="padding:5px 9px;font-size:12px">${b.l}</button>`).join("")}
        </div>
        <div class="h5-foot-row">
          <button type="button" class="btn btn-ghost small-btn step-prev">← 上一步</button>
          <button type="button" class="btn btn-primary small-btn step-next">下一步 →</button>
        </div>
      `;
    } else if (state.step === 2) {
      box.innerHTML = `
        <div class="row-between">
          <span class="small" style="color:var(--accent)">第 3 / 4 步 · 跨界互补与场景咬合</span>
          <span class="muted small">⏱️ 约剩 12 秒</span>
        </div>
        <span class="privacy-pill">🔥 例如：摄影×看展、爱下厨×探店、金融×设计</span>
        <h2 class="h5-q-title">你的职业类型 &amp; 真实爱好（1+1&gt;2 联动）</h2>
        <div class="small muted">💼 职业生态（只选大类，不问公司薪资）：</div>
        <div class="h5-chip-grid">
          ${window.TONGPIN_DEMO.careers.map((c) => `<button type="button" class="h5-chip-btn ${p.career === c.id ? "picked" : ""}" data-career="${c.id}" style="padding:6px 10px;font-size:12px">${c.label}</button>`).join("")}
        </div>
        <div class="small muted" style="margin-top:6px">🎯 爱好（多选 1–3 项，算相同更算场景咬合）：</div>
        <div class="h5-chip-grid">
          ${window.TONGPIN_DEMO.hobbies.map((h) => `<button type="button" class="h5-chip-btn ${p.hobbies.includes(h.id) ? "picked" : ""}" data-hobby="${h.id}" style="padding:6px 10px;font-size:12px">${h.label}</button>`).join("")}
        </div>
        <div class="h5-foot-row">
          <button type="button" class="btn btn-ghost small-btn step-prev">← 上一步</button>
          <button type="button" class="btn btn-primary small-btn step-next">下一步 →</button>
        </div>
      `;
    } else {
      box.innerHTML = `
        <div class="row-between">
          <span class="small" style="color:var(--accent)">第 4 / 4 步 · 心理学高区分度反共识</span>
          <span class="muted small">⏱️ 最后 8 秒</span>
        </div>
        <span class="privacy-pill">🔬 无“政治正确”废话题，只筛真正决定长久相处的信号</span>
        <div class="card-stack">
          ${window.TONGPIN_DEMO.antiClicheQuestions
            .map(
              (q) => `
              <div class="deep-q-item">
                <div class="small"><strong>${esc(q.title)}</strong></div>
                <div class="deep-q-opts">
                  ${q.opts
                    .map((o) => `<button type="button" class="chip ${p[q.id] === o.val ? "active" : ""}" data-acq="${q.id}" data-val="${o.val}">${esc(o.text)}</button>`)
                    .join("")}
                </div>
              </div>`
            )
            .join("")}
        </div>
        <div class="h5-foot-row">
          <button type="button" class="btn btn-ghost small-btn step-prev">← 上一步</button>
          <button type="button" class="btn btn-primary small-btn step-next">🧬 立即计算我的化学反应匹配 →</button>
        </div>
      `;
    }
  }

  function renderResultCard() {
    const p = state.profile;
    const zTop = (window.TONGPIN_MATRICES.zodiacTop3[p.zodiac] || {}).top || [];
    const mTop = (window.TONGPIN_MATRICES.mbtiGolden[p.mbti] || {}).top || [];
    const topMatch = getRankedCandidates()[0];

    document.getElementById("h5CardRender").innerHTML = `
      <div class="small" style="color:var(--accent)">你的化学反应配对密码已生成（📍 ${esc(p.city)} IP）</div>
      <h3 style="margin:6px 0 8px;font-size:18px">${esc(p.zodiac)}座 · ${esc(p.mbti)}${p.blood ? ` · ${esc(p.blood)}型` : ""}</h3>
      <div class="small" style="color:var(--text);line-height:1.65">
        <div>✨ <strong>星座 Top-3 黄金配对：</strong>${zTop.join(" / ")}</div>
        <div>🧠 <strong>MBTI 认知互补：</strong>${mTop.join(" / ")}</div>
        <div>🏆 <strong>当前最高适配：</strong>「${esc(topMatch.cand.name)}」综合适配 <strong>${topMatch.chem.score}%</strong></div>
      </div>
      <div class="watermark-bar">
        显式标识：多维矩阵算法脱敏生成，仅供兴趣与社交参考<br/>
        隐式三要素：Producer=Tongpin-v3 · ID=CM-${Date.now().toString().slice(-5)}
      </div>
    `;
    renderMyTags();
  }

  // === SCREEN 1: DISCOVER + QUICK PARAMETER ADJUSTER ===
  function renderQuickAdjuster() {
    const p = state.profile;
    const zodiacs = Object.keys(window.TONGPIN_MATRICES.zodiacTop3);
    const mbtis = Object.keys(window.TONGPIN_MATRICES.mbtiGolden);
    document.getElementById("deepPackQuestions").innerHTML = `
      <div class="deep-q-item">
        <div class="row-between small">
          <span>📍 IP 城市</span>
          <select id="adjCity" class="compact-select">${window.TONGPIN_DEMO.cities.map((c) => `<option value="${c}" ${p.city === c ? "selected" : ""}>${c}</option>`).join("")}</select>
        </div>
        <div class="row-between small" style="margin-top:6px">
          <span>✨ 星座 / 🧠 MBTI / 🩸 血型</span>
          <div style="display:flex;gap:4px">
            <select id="adjZodiac" class="compact-select">${zodiacs.map((z) => `<option value="${z}" ${p.zodiac === z ? "selected" : ""}>${z}</option>`).join("")}</select>
            <select id="adjMbti" class="compact-select">${mbtis.map((m) => `<option value="${m}" ${p.mbti === m ? "selected" : ""}>${m}</option>`).join("")}</select>
            <select id="adjBlood" class="compact-select">
              <option value="" ${p.blood === "" ? "selected" : ""}>血型不填</option>
              <option value="A" ${p.blood === "A" ? "selected" : ""}>A型</option>
              <option value="B" ${p.blood === "B" ? "selected" : ""}>B型</option>
              <option value="O" ${p.blood === "O" ? "selected" : ""}>O型</option>
              <option value="AB" ${p.blood === "AB" ? "selected" : ""}>AB型</option>
            </select>
          </div>
        </div>
      </div>
    `;

    ["adjCity", "adjZodiac", "adjMbti", "adjBlood"].forEach((id) => {
      const el = document.getElementById(id);
      if (!el) return;
      el.addEventListener("change", () => {
        state.profile.city = document.getElementById("adjCity").value;
        state.profile.zodiac = document.getElementById("adjZodiac").value;
        state.profile.mbti = document.getElementById("adjMbti").value;
        state.profile.blood = document.getElementById("adjBlood").value;
        renderDiscover();
        renderMyTags();
        toast("🧬 已按新矩阵参数实时重排适配度！");
      });
    });
  }

  function renderDiscover() {
    document.getElementById("densityPill").textContent = `📍 IP:${state.profile.city} · 矩阵匹配已就绪`;
    const ranked = getRankedCandidates();
    document.getElementById("discoverList").innerHTML = ranked
      .map(({ cand: c, chem }) => {
        const warnHtml = chem.warnings.length
          ? `<div class="small" style="margin-bottom:8px;padding:7px 9px;border-radius:9px;background:var(--warn-bg);color:var(--warn-text)">${esc(chem.warnings[0])}</div>`
          : "";
        return `
          <article class="app-card">
            <div class="row-between">
              <div class="row-gap">
                <div class="avatar" style="background:${c.avatarBg}">${esc(c.avatarChar)}</div>
                <div>
                  <strong>${esc(c.name)} · ${esc(c.zodiac)}座 · ${esc(c.mbti)}${state.profile.blood ? ` · ${esc(c.blood)}型` : ""}</strong>
                  <div class="muted" style="font-size:11.5px">📍 IP:${esc(c.city)} · ${esc(c.careerLabel)}</div>
                </div>
              </div>
              <div style="text-align:right">
                <strong style="font-size:21px;color:var(--accent)">${chem.score}%</strong>
                <div class="muted" style="font-size:10.5px">化学适配度</div>
              </div>
            </div>

            <div class="chip-row" style="margin-top:8px">
              <span class="badge badge-good">站内信任分 ${c.trustScore}</span>
              <span class="badge" style="background:var(--surface-2);color:var(--muted)">${esc(c.verified)}</span>
              ${chem.overlapCount > 0 ? `<span class="badge badge-warn">⏰ 重合 ${chem.overlapCount} 档期</span>` : ""}
            </div>

            <div class="common3-box">
              <strong>🧬 为什么你们适配（非俗套矩阵命中）：</strong>
              ${chem.topHits.map((h) => `<div><span class="rarity-tag" style="margin:0 5px 0 0">${esc(h.badge)}</span>${esc(h.text)}</div>`).join("")}
            </div>

            ${warnHtml}

            <div class="btn-row">
              <button class="btn btn-primary small-btn to-prechat" data-cid="${c.id}">🤖 AI 分身预聊</button>
              <button class="btn btn-soft small-btn to-chat" data-cid="${c.id}">🎤 直接破冰</button>
            </div>
          </article>`;
      })
      .join("");
  }

  // === HTML5 CANVAS WATERMARKED SHARE IMAGE ===
  function downloadWatermarkedPng(heading, subtitle, bullets, footerId) {
    const canvas = document.getElementById("shareCanvas");
    const ctx = canvas.getContext("2d");
    const grad = ctx.createLinearGradient(0, 0, 750, 960);
    grad.addColorStop(0, "#131c24");
    grad.addColorStop(1, "#221c2a");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 750, 960);
    ctx.strokeStyle = "#6ee7b7";
    ctx.lineWidth = 3;
    ctx.strokeRect(28, 28, 694, 904);
    ctx.fillStyle = "#6ee7b7";
    ctx.font = "bold 24px -apple-system, PingFang SC, sans-serif";
    ctx.fillText("◎ 同频 v3 · 多维化学反应配对引擎", 56, 92);
    ctx.fillStyle = "#f8fafc";
    ctx.font = "bold 34px -apple-system, PingFang SC, sans-serif";
    ctx.fillText(heading.slice(0, 22), 56, 170);
    ctx.fillStyle = "#fbd38d";
    ctx.font = "22px -apple-system, PingFang SC, sans-serif";
    ctx.fillText(subtitle.slice(0, 34), 56, 224);
    ctx.fillStyle = "rgba(110, 231, 183, 0.12)";
    ctx.fillRect(56, 270, 638, 440);
    ctx.fillStyle = "#e2e8f0";
    ctx.font = "21px -apple-system, PingFang SC, sans-serif";
    bullets.slice(0, 6).forEach((b, i) => ctx.fillText(`• ${b.slice(0, 32)}`, 80, 336 + i * 62));
    ctx.fillStyle = "rgba(0,0,0,0.35)";
    ctx.fillRect(56, 755, 638, 136);
    ctx.fillStyle = "#94a3b8";
    ctx.font = "19px -apple-system, PingFang SC, sans-serif";
    ctx.fillText("【AI 显式水印】本卡片由多维匹配算法脱敏生成，仅供参考", 76, 800);
    ctx.fillText("仅含城市级 IP 与抽象维度，不含任何预聊原文或敏感隐私", 76, 834);
    ctx.fillText(`隐式三要素审计编号：${footerId} · ${new Date().toISOString().slice(0, 10)}`, 76, 868);
    const a = document.createElement("a");
    a.href = canvas.toDataURL("image/png");
    a.download = `${footerId}.png`;
    a.click();
    toast("✅ 已下载带显/隐双标水印的脱敏 PNG 卡片！");
  }

  // === SCREEN 2: AI PRE-CHAT ===
  function renderPrechatControls() {
    document.getElementById("prechatSelect").innerHTML = window.TONGPIN_DEMO.candidates
      .map((c) => `<option value="${c.id}" ${c.id === state.activeCandId ? "selected" : ""}>${esc(c.name)} · ${esc(c.zodiac)}/${esc(c.mbti)} (${esc(c.city)})</option>`)
      .join("");
    const cap = state.isVip ? 5 : 1;
    const left = Math.max(0, cap - state.prechatUsed);
    document.getElementById("prechatQuotaPill").textContent = state.isVip ? `会员 剩 ${left}/${cap}次` : `免费 剩 ${left}/${cap}次`;
    document.getElementById("dirVipToggleBtn").textContent = state.isVip ? "👑 当前：会员版 (5次/日预聊)" : "👑 当前：免费版 (1次/日预聊)";
  }

  async function runPrechat() {
    if (!document.getElementById("prechatConsent").checked) {
      toast("⚠️ 需先勾选单独授权才可启动 AI 分身预聊");
      return;
    }
    const cap = state.isVip ? 5 : 1;
    if (state.prechatUsed >= cap) {
      toast("🚦 今日预聊次数已用完（成本阀门生效），可在左侧演示台切换会员体验 5 次/日");
      return;
    }

    state.prechatUsed += 1;
    renderPrechatControls();

    const cand = getCand();
    const chem = computeChemistry(cand);
    const stream = document.getElementById("prechatStream");
    const reportEl = document.getElementById("prechatReportCard");
    reportEl.classList.add("hidden");
    stream.innerHTML = `<div class="bubble b-ai">🤖 已加载双 L1 摘要卡（含互补矩阵命中：${esc(chem.topHits.map((x) => x.badge).join(" / "))}），开始 8 轮预聊...</div>`;

    let liveLlmNote = null;
    if (state.llm && state.llm.apiKey) {
      liveLlmNote = await callOptionalLlm(
        "你是「同频」社交App的裁判模型。严格输出简短中文评价（80字内），禁止诱导线下见面或索取隐私。",
        `我方：${state.profile.zodiac}/${state.profile.mbti}/${state.profile.city}；对方：${cand.name}(${cand.zodiac}/${cand.mbti}/${cand.city})；矩阵命中：${chem.topHits.map((x) => x.text).join("；")}。给出《预聊报告》总结。`
      );
    }

    cand.prechatScript.forEach((item, i) => {
      setTimeout(() => {
        if (item.blocked) {
          stream.innerHTML += `<div class="bubble b-block"><strong>R${i + 1} [风控拦截]</strong> ${esc(item.safeText)}</div>`;
        } else {
          const cls = item.side === "A" ? "b-a" : "b-b";
          const who = item.side === "A" ? "我的分身" : `${cand.name}的分身`;
          stream.innerHTML += `<div class="bubble ${cls}"><strong>R${i + 1} ${esc(who)}：</strong>${esc(item.text)}</div>`;
        }
        stream.scrollTop = stream.scrollHeight;
        if (i === cand.prechatScript.length - 1) showPrechatReport(cand, chem, liveLlmNote);
      }, (i + 1) * 260);
    });
  }

  function showPrechatReport(cand, chem, liveLlmNote) {
    const r = cand.report;
    state.lastReport = { cand, r, chem };
    const box = document.getElementById("prechatReportCard");
    box.classList.remove("hidden");
    box.innerHTML = `
      <div class="row-between">
        <div>
          <div class="muted small">《预聊报告》· 与「${esc(cand.name)}」</div>
          <strong style="font-size:26px;color:var(--accent)">${chem.score} <span style="font-size:12px;color:var(--muted)">/ 100 化学适配</span></strong>
        </div>
        <span class="badge badge-good">✅ 防套话通过</span>
      </div>
      ${liveLlmNote ? `<div class="small" style="margin-top:8px;color:var(--good-text)">✨ 真实大模型裁判：${esc(liveLlmNote)}</div>` : ""}
      <div class="small" style="margin-top:8px">
        <strong>聊得来的 3 个现实话题：</strong>
        <ul class="compact-list">${r.topics.map((t) => `<li>${esc(t)}</li>`).join("")}</ul>
      </div>
      <div class="small" style="margin-top:8px;padding:8px;border-radius:9px;background:var(--warn-bg);color:var(--warn-text)">
        <strong>⚠️ 潜在雷区：</strong>${esc(chem.warnings[0] || r.risk)}
      </div>
      <div class="watermark-bar">
        AI 生成仅供参考｜预聊原文不可转发｜显隐双标 ID: PR-${Date.now().toString().slice(-6)}
      </div>
      <div class="btn-row" style="margin-top:10px">
        <button id="dlReportPngBtn" class="btn btn-soft small-btn">🖼️ 脱敏晒图 (.png)</button>
        <button id="goRealChatBtn" class="btn btn-primary small-btn">💬 满意 · 真人破冰</button>
      </div>
    `;
  }

  // === SCREEN 3: AI ICEBREAKER 3-ROUND CHAT ===
  function openIceChat(cid) {
    if (cid) state.activeCandId = cid;
    state.iceRound = 1;
    state.iceBudget = 1;
    state.iceMsgs = [
      { type: "ai", text: "🎤 [AI 破冰官 · R1/3] 顶部已固定你们最强的化学反应命中项！先来一轮零尴尬破冰吧～" }
    ];
    renderIceChat();
  }

  function renderIceChat() {
    const cand = getCand();
    const chem = computeChemistry(cand);
    document.getElementById("chatAvatar").textContent = cand.avatarChar;
    document.getElementById("chatAvatar").style.background = cand.avatarBg;
    document.getElementById("chatPeerName").textContent = `${cand.name} · ${cand.zodiac}/${cand.mbti}`;
    document.getElementById("chatPeerMeta").textContent = `📍 IP:${cand.city} · 站内信任分 ${cand.trustScore}`;
    document.getElementById("iceBudgetPill").textContent = `AI 预算 ${state.iceBudget}/3`;

    document.getElementById("pinned3Box").innerHTML = `
      <strong>📌 顶部固定化学反应依据：</strong>
      ${chem.topHits.slice(0, 3).map((x) => `${esc(x.badge)}`).join(" ｜ ")}
    `;

    document.querySelectorAll("#iceStepper .st").forEach((s) => s.classList.toggle("active", Number(s.dataset.r) === state.iceRound));

    const msgEl = document.getElementById("chatMessages");
    msgEl.innerHTML = state.iceMsgs
      .map((x) => `<div class="bubble ${x.type === "me" ? "b-a" : x.type === "peer" ? "b-b" : x.type === "block" ? "b-block" : "b-ai"}">${esc(x.text)}</div>`)
      .join("");
    msgEl.scrollTop = msgEl.scrollHeight;

    const w = document.getElementById("iceActionWidget");
    if (state.iceRound === 1) {
      const lead = chem.topHits[0] || { text: "高化学反应匹配" };
      w.innerHTML = `
        <strong>R1 化学反应破冰：</strong>系统算出你们命中了「${esc(lead.text)}」，你觉得准吗？
        <div class="btn-row" style="margin-top:8px">
          <button class="btn btn-soft small-btn ice-go" data-next="2" data-say="哈哈居然真挺准的！尤其是档期和雷点那块！">太准了，破冰很自然</button>
          <button class="btn btn-soft small-btn ice-go" data-next="2" data-say="有点意思，那咱们聊聊彼此最真实的一面验证一下！">聊聊验证下准不准</button>
        </div>`;
    } else if (state.iceRound === 2) {
      w.innerHTML = `
        <strong>R2 反共识轻辩论：</strong>${esc(cand.debate.topic)}
        <div class="btn-row" style="margin-top:8px">
          <button class="btn btn-soft small-btn ice-go" data-next="3" data-say="我站：${esc(cand.debate.optA)}">${esc(cand.debate.optA)}</button>
          <button class="btn btn-soft small-btn ice-go" data-next="3" data-say="我站：${esc(cand.debate.optB)}">${esc(cand.debate.optB)}</button>
        </div>`;
    } else if (state.iceRound === 3) {
      w.innerHTML = `
        <strong>R3 搭子微任务过渡：</strong>趁着有空档期重合，发起 1 个低压力搭子微任务？
        <div class="btn-row" style="margin-top:8px">
          <button class="btn btn-primary small-btn ice-go" data-next="4" data-say="发起微任务：重合档期里互换 1 份宝藏清单，或约个公共场所轻搭子局！">🎯 发起搭子微任务（完成破冰）</button>
        </div>`;
    } else {
      w.innerHTML = `✅ <strong>前 3 轮破冰完成，AI 破冰官已礼貌退场</strong>（不打扰真人自然相处）。`;
    }
  }

  // === SCREEN 4 & 5 ===
  function renderBuddies() {
    const items = window.TONGPIN_DEMO.buddyTasks.filter((b) => state.buddyFilter === "all" || b.type.includes(state.buddyFilter));
    document.getElementById("buddyCards").innerHTML = items
      .map((b) => {
        const joined = state.joinedBuddies.includes(b.id);
        return `
          <article class="app-card">
            <div class="row-between">
              <span class="badge badge-good">${esc(b.type)}</span>
              <span class="muted small">${esc(b.members)} · ${esc(b.time)}</span>
            </div>
            <div style="font-weight:700;margin:8px 0 4px;font-size:14px">${esc(b.title)}</div>
            <div class="muted small" style="margin-bottom:10px">${esc(b.mode)}</div>
            <button class="btn ${joined ? "btn-soft" : "btn-primary"} small-btn full-btn toggle-buddy" data-bid="${b.id}">
              ${joined ? "✓ 已报名小局（断签不清零）" : "+ 加入搭子任务"}
            </button>
          </article>`;
      })
      .join("");
  }

  function renderMyTags() {
    const p = state.profile;
    const careerLbl = (window.TONGPIN_DEMO.careers.find((c) => c.id === p.career) || {}).label || p.career;
    const tags = [
      `📍 IP:${p.city}`,
      `✨ ${p.zodiac}座`,
      `🧠 ${p.mbti}`,
      ...(p.blood ? [`🩸 ${p.blood}型`] : ["🩸 血型未填"]),
      `💼 ${careerLbl}`,
      ...p.hobbies.map((id) => (window.TONGPIN_DEMO.hobbies.find((h) => h.id === id) || {}).label || id)
    ];
    document.getElementById("myTagsWrap").innerHTML = tags.map((t) => `<span class="badge badge-good">${esc(t)}</span>`).join("");
  }

  // === EVENTS ===
  document.querySelectorAll(".bnav").forEach((b) => b.addEventListener("click", () => switchScreen(b.dataset.screen)));

  document.getElementById("h5StepView").addEventListener("click", (e) => {
    const p = state.profile;
    const cityBtn = e.target.closest("[data-city]");
    const slotBtn = e.target.closest("[data-slot]");
    const zBtn = e.target.closest("[data-zodiac]");
    const mBtn = e.target.closest("[data-mbti]");
    const bBtn = e.target.closest("[data-blood]");
    const cBtn = e.target.closest("[data-career]");
    const hBtn = e.target.closest("[data-hobby]");
    const acBtn = e.target.closest("[data-acq]");

    if (cityBtn) p.city = cityBtn.dataset.city;
    else if (slotBtn) {
      const id = slotBtn.dataset.slot;
      p.timeSlots = p.timeSlots.includes(id) ? p.timeSlots.filter((x) => x !== id) : [...p.timeSlots, id];
    } else if (zBtn) p.zodiac = zBtn.dataset.zodiac;
    else if (mBtn) p.mbti = mBtn.dataset.mbti;
    else if (bBtn) p.blood = bBtn.dataset.blood;
    else if (cBtn) p.career = cBtn.dataset.career;
    else if (hBtn) {
      const id = hBtn.dataset.hobby;
      if (p.hobbies.includes(id)) p.hobbies = p.hobbies.filter((x) => x !== id);
      else if (p.hobbies.length < 3) p.hobbies = [...p.hobbies, id];
      else toast("爱好最多选 3 项，保证高区分度场景咬合～");
    } else if (acBtn) {
      p[acBtn.dataset.acq] = acBtn.dataset.val;
    } else if (e.target.closest(".step-next")) {
      state.step += 1;
    } else if (e.target.closest(".step-prev")) {
      state.step = Math.max(0, state.step - 1);
    } else return;

    renderStep();
    renderQuickAdjuster();
    renderDiscover();
    renderMyTags();
  });

  document.getElementById("skipH5Btn").addEventListener("click", () => document.getElementById("h5Overlay").classList.add("hidden"));
  document.getElementById("enterAppFromH5Btn").addEventListener("click", () => {
    document.getElementById("h5Overlay").classList.add("hidden");
    switchScreen("discover");
    toast("🧬 已按 7 维化学反应矩阵实时排序！");
  });

  document.getElementById("downloadH5CardBtn").addEventListener("click", () => {
    const p = state.profile;
    const zTop = (window.TONGPIN_MATRICES.zodiacTop3[p.zodiac] || {}).top || [];
    const mTop = (window.TONGPIN_MATRICES.mbtiGolden[p.mbti] || {}).top || [];
    downloadWatermarkedPng(
      `${p.zodiac}座 · ${p.mbti}${p.blood ? ` · ${p.blood}型` : ""}`,
      `📍 ${p.city} IP · 我的 25 秒化学反应配对卡`,
      [
        `星座 Top-3 黄金配对：${zTop.join(" / ")}`,
        `MBTI 认知功能互补：${mTop.join(" / ")}`,
        `有空档期：${p.timeSlots.map((id) => (window.TONGPIN_DEMO.timeSlots.find((x) => x.id === id) || {}).label).join(" / ")}`
      ],
      `TP-CHEM-${Date.now().toString().slice(-6)}`
    );
  });

  document.getElementById("toggleDeepPackBtn").addEventListener("click", () => document.getElementById("deepPackCard").classList.toggle("hidden"));
  document.getElementById("closeDeepPackBtn").addEventListener("click", () => document.getElementById("deepPackCard").classList.add("hidden"));

  document.getElementById("discoverList").addEventListener("click", (e) => {
    const pBtn = e.target.closest(".to-prechat");
    const cBtn = e.target.closest(".to-chat");
    if (pBtn) { state.activeCandId = pBtn.dataset.cid; renderPrechatControls(); switchScreen("prechat"); }
    else if (cBtn) { openIceChat(cBtn.dataset.cid); switchScreen("chat"); }
  });

  document.getElementById("prechatSelect").addEventListener("change", (e) => { state.activeCandId = e.target.value; renderPrechatControls(); });
  document.getElementById("startPrechatBtn").addEventListener("click", runPrechat);

  document.getElementById("prechatReportCard").addEventListener("click", (e) => {
    if (e.target.id === "dlReportPngBtn" && state.lastReport) {
      const ok = confirm("【分享前二次确认】\n即将下载脱敏《预聊报告》晒图（仅含昵称与抽象话题，保留 AI 显隐双标，不含预聊原文）。确认？");
      if (ok) {
        const { cand, r, chem } = state.lastReport;
        downloadWatermarkedPng(
          `化学适配 ${chem.score} / 100`,
          `我与「${cand.name}」的 AI 分身预聊报告`,
          [...chem.topHits.slice(0, 3).map((x) => `${x.badge} ${x.text}`), ...r.topics.slice(0, 2)],
          `TP-REPORT-${Date.now().toString().slice(-6)}`
        );
      }
    } else if (e.target.id === "goRealChatBtn") {
      openIceChat(state.activeCandId);
      switchScreen("chat");
    }
  });

  document.getElementById("iceActionWidget").addEventListener("click", (e) => {
    const btn = e.target.closest(".ice-go");
    if (!btn) return;
    const cand = getCand();
    state.iceMsgs.push({ type: "me", text: btn.dataset.say });
    state.iceMsgs.push({ type: "peer", text: `${cand.name}：哈哈真的准，尤其是档期和雷点居然全中！` });
    const nextR = Number(btn.dataset.next);
    state.iceRound = nextR;
    if (nextR <= 3 && state.iceBudget < 3) {
      state.iceBudget += 1;
      state.iceMsgs.push({ type: "ai", text: `🎤 [AI 破冰官 · R${nextR}/3] 默契升温！已解锁下一张互动卡。` });
    } else if (nextR === 4) {
      state.iceMsgs.push({ type: "ai", text: "🎤 [AI 破冰官退场] 前 3 轮完成，空间交还给两位真人～" });
    }
    renderIceChat();
  });

  document.getElementById("silenceBtn").addEventListener("click", () => {
    if (state.iceBudget >= 3) { toast("🚦 AI 介入预算已满 (3/3)，停止主动打扰"); return; }
    state.iceBudget += 1;
    state.iceMsgs.push({ type: "ai", text: "🎤 [冷场检测 · 预算+1] 检测到安静：要不要互相吐个槽，说说最近遇到的最下头小事？" });
    renderIceChat();
  });

  document.getElementById("chatSendForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const inp = document.getElementById("chatInput");
    const txt = inp.value.trim();
    if (!txt) return;
    if (/微信|wx|加v|转账|投资|虚拟币|刷单/i.test(txt)) {
      state.iceMsgs.push({ type: "block", text: "🛡️ [反诈三层防线拦截] 检测到站外导流或资金风险词，已拦截并提醒注意反诈安全。" });
    } else {
      state.iceMsgs.push({ type: "me", text: txt });
    }
    inp.value = "";
    renderIceChat();
  });

  document.getElementById("buddyFilterRow").addEventListener("click", (e) => {
    const btn = e.target.closest("[data-btype]");
    if (!btn) return;
    state.buddyFilter = btn.dataset.btype;
    document.querySelectorAll("#buddyFilterRow .chip").forEach((c) => c.classList.toggle("active", c === btn));
    renderBuddies();
  });

  document.getElementById("buddyCards").addEventListener("click", (e) => {
    const btn = e.target.closest(".toggle-buddy");
    if (!btn) return;
    const id = btn.dataset.bid;
    state.joinedBuddies = state.joinedBuddies.includes(id) ? state.joinedBuddies.filter((x) => x !== id) : [...state.joinedBuddies, id];
    renderBuddies();
    toast("✅ 已更新搭子小局状态（断签不清零）");
  });

  document.getElementById("openSafetyModalBtn").addEventListener("click", () => document.getElementById("safetyModal").classList.remove("hidden"));
  document.getElementById("closeSafetyModalBtn").addEventListener("click", () => document.getElementById("safetyModal").classList.add("hidden"));
  document.getElementById("checkinSafeBtn").addEventListener("click", () => { document.getElementById("safetyModal").classList.add("hidden"); toast("📍 已在公共场所完成安全签到"); });
  document.getElementById("sosDemoBtn").addEventListener("click", () => toast("🆘 演示：已触发紧急联系人告警与安全客服介入"));

  document.getElementById("redoH5Btn").addEventListener("click", () => { state.step = 0; document.getElementById("h5Overlay").classList.remove("hidden"); renderStep(); });
  document.getElementById("dirReplayH5Btn").addEventListener("click", () => { state.step = 0; document.getElementById("h5Overlay").classList.remove("hidden"); renderStep(); });
  document.getElementById("dirVipToggleBtn").addEventListener("click", () => { state.isVip = !state.isVip; renderPrechatControls(); toast(state.isVip ? "👑 已切换会员权益 (5次/日)" : "已切回免费版 (1次/日)"); });
  document.getElementById("dirTwoHourBtn").addEventListener("click", () => alert("⏱️ 【防沉迷 2 小时提醒】\n你已连续使用「同频」2 小时，建议放下手机休息一会儿～"));

  document.getElementById("meExportBtn").addEventListener("click", () => {
    const blob = new Blob([JSON.stringify({ exportedAt: new Date().toISOString(), profile: state.profile }, null, 2)], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "tongpin-v3-archive.json";
    a.click();
    toast("📦 已导出个人脱敏档案 JSON");
  });
  document.getElementById("meExitBtn").addEventListener("click", () => alert("🚪 【零挽留退出】\n无挽留话术、无情感绑架，确认后立即删除全部档案并注销。"));

  if (state.llm.apiKey) {
    document.getElementById("llmBaseUrl").value = state.llm.baseUrl || "https://api.deepseek.com/v1";
    document.getElementById("llmModel").value = state.llm.model || "deepseek-chat";
    document.getElementById("llmApiKey").value = state.llm.apiKey;
    document.getElementById("llmStatusText").textContent = `✅ 已接入真实模型：${state.llm.model || "deepseek-chat"}`;
  }
  document.getElementById("llmConfigForm").addEventListener("submit", (e) => {
    e.preventDefault();
    state.llm = {
      baseUrl: document.getElementById("llmBaseUrl").value.trim(),
      model: document.getElementById("llmModel").value.trim(),
      apiKey: document.getElementById("llmApiKey").value.trim()
    };
    localStorage.setItem(LLM_KEY_STORE, JSON.stringify(state.llm));
    document.getElementById("llmStatusText").textContent = state.llm.apiKey ? `✅ 已接入真实模型：${state.llm.model || "deepseek-chat"}` : "当前模式：离线剧场演播（0 费用）";
    toast(state.llm.apiKey ? "🔌 已启用真实大模型裁判" : "🧪 已切回离线演播");
  });

  // Init
  renderStep();
  renderQuickAdjuster();
  renderDiscover();
  renderPrechatControls();
  openIceChat("c1");
  renderBuddies();
  renderMyTags();
})();
