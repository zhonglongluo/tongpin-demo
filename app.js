(function () {
  const LLM_KEY_STORE = "tongpin_demo_llm_cfg";

  const state = {
    h5Index: 0,
    // 8 core high-density dimensions + optional 3 deepening dimensions
    answers: {
      hometown: "huazhong",
      upbringing: "indep_early",
      edu: "biz_fin",
      career: "finance_pro",
      hobbies: ["reading_hist", "food_drink", "sports_watch"],
      lifestyle: ["no_cilantro", "low_energy"],
      boundary: "cool_honest",
      intent: "deep_friend",
      travel: "",
      low_mood: "",
      life_3y: ""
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

  function allQuestions() {
    return [...window.TONGPIN_DEMO.h5Questions, ...window.TONGPIN_DEMO.deepeningQuestions];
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

  // === ANTI-IMPATIENCE 8-QUESTION FLOW (~40 SECONDS) ===
  function remainingSeconds(idx) {
    return window.TONGPIN_DEMO.h5Questions.slice(idx).reduce((a, q) => a + (q.sec || 5), 0);
  }

  function renderH5Step() {
    const qs = window.TONGPIN_DEMO.h5Questions;
    const pct = Math.round((state.h5Index / qs.length) * 100);
    document.getElementById("h5ProgressFill").style.width = `${Math.max(10, pct)}%`;

    if (state.h5Index >= qs.length) {
      document.getElementById("h5StepView").classList.add("hidden");
      document.getElementById("h5ResultView").classList.remove("hidden");
      document.getElementById("h5ProgressFill").style.width = "100%";
      renderH5ResultCard();
      return;
    }

    document.getElementById("h5StepView").classList.remove("hidden");
    document.getElementById("h5ResultView").classList.add("hidden");
    const q = qs[state.h5Index];
    const remSec = remainingSeconds(state.h5Index);

    if (q.type === "multi") {
      const pickedArr = Array.isArray(state.answers[q.id]) ? state.answers[q.id] : [];
      document.getElementById("h5StepView").innerHTML = `
        <div class="row-between">
          <span class="small" style="color:var(--accent)">第 ${state.h5Index + 1} / ${qs.length} 题 · ${esc(q.label)}</span>
          <span class="muted small">⏱️ 约剩 ${remSec} 秒</span>
        </div>
        <span class="privacy-pill">🔒 ${esc(q.privacy)}</span>
        <h2 class="h5-q-title">${esc(q.q)}</h2>
        <div class="h5-chip-grid">
          ${q.opts
            .map((o) => {
              const isPicked = pickedArr.includes(o.val);
              return `<button type="button" class="h5-chip-btn ${isPicked ? "picked" : ""}" data-mqid="${q.id}" data-val="${o.val}" data-max="${q.maxPick}">${esc(o.text)}</button>`;
            })
            .join("")}
        </div>
        <div class="h5-foot-row">
          ${state.h5Index > 0 ? `<button type="button" class="btn btn-ghost small-btn h5-prev">← 上一题</button>` : `<span></span>`}
          <div style="display:flex;gap:6px">
            <button type="button" class="btn btn-ghost small-btn h5-skip">跳过这题</button>
            <button type="button" class="btn btn-primary small-btn h5-next">选好了 (${pickedArr.length}/${q.maxPick}) →</button>
          </div>
        </div>
      `;
    } else {
      const curVal = state.answers[q.id];
      document.getElementById("h5StepView").innerHTML = `
        <div class="row-between">
          <span class="small" style="color:var(--accent)">第 ${state.h5Index + 1} / ${qs.length} 题 · ${esc(q.label)}</span>
          <span class="muted small">⏱️ 约剩 ${remSec} 秒 · 点选自动下一题</span>
        </div>
        <span class="privacy-pill">🔒 ${esc(q.privacy)}</span>
        <h2 class="h5-q-title">${esc(q.q)}</h2>
        <div class="h5-opt-list">
          ${q.opts
            .map(
              (o) => `
              <button type="button" class="h5-opt-btn ${curVal === o.val ? "picked" : ""}" data-qid="${q.id}" data-val="${o.val}">
                <span>${esc(o.text)}</span>
                <span class="rarity-tag">稀有 ${o.rarity}</span>
              </button>`
            )
            .join("")}
        </div>
        <div class="h5-foot-row">
          ${state.h5Index > 0 ? `<button type="button" class="btn btn-ghost small-btn h5-prev">← 上一题</button>` : `<span></span>`}
          <button type="button" class="btn btn-ghost small-btn h5-skip">这题不想答，跳过 →</button>
        </div>
      `;
    }
  }

  function getMyTags() {
    const tags = [];
    allQuestions().forEach((q) => {
      const ans = state.answers[q.id];
      if (!ans) return;
      if (Array.isArray(ans)) {
        ans.forEach((v) => {
          const o = q.opts.find((x) => x.val === v);
          if (o) tags.push(o.tag);
        });
      } else {
        const o = q.opts.find((x) => x.val === ans);
        if (o) tags.push(o.tag);
      }
    });
    return tags;
  }

  function getPuzzleSummary() {
    const tags = getMyTags();
    const hobs = state.answers.hobbies || [];
    const title =
      hobs.includes("reading_hist") && hobs.includes("food_drink")
        ? "#029 思辨寻味派 · 温和边界型"
        : hobs.includes("digital_ai") || hobs.includes("sports_watch")
        ? "#041 清醒极客派 · 务实同频型"
        : "#037 现实共鸣派 · 慢热靠谱型";
    return { title, tags, rarity: "3.4%" };
  }

  function renderH5ResultCard() {
    const sum = getPuzzleSummary();
    const topMatch = getRankedCandidates()[0];
    document.getElementById("h5CardRender").innerHTML = `
      <div class="small" style="color:var(--accent)">8 题 40 秒人格拼图完成（全站仅 ${sum.rarity} 同型）</div>
      <h3 style="margin:6px 0 8px;font-size:18px">${esc(sum.title)}</h3>
      <div class="chip-row" style="margin-bottom:10px">${sum.tags.slice(0, 8).map((t) => `<span class="badge badge-good">#${esc(t)}</span>`).join("")}</div>
      <div class="small" style="color:var(--text)">✨ 同城池中，已为你找到最高 <strong>${topMatch.match.score}% 重叠度</strong> 的同频人（直接命中 <strong>${topMatch.match.matchedCount} 个</strong> 现实共同点）。</div>
      <div class="watermark-bar">
        显式标识：算法脱敏生成，不含精确校名/公司/薪资（非诱导分享卡）<br/>
        隐式三要素：Producer=Tongpin-Demo · ID=H5-${Date.now().toString().slice(-5)}
      </div>
    `;
    renderMyTags();
  }

  // === MULTI-DIMENSION REAL-TIME MATCH ENGINE (8 CORE + 3 DEEPENING) ===
  function computeMatch(cand) {
    const hits = [];
    const qs = allQuestions();
    let totalWeight = 0;
    let earnedWeight = 0;

    qs.forEach((q) => {
      const mine = state.answers[q.id];
      const theirs = cand.traits[q.id];
      if (!mine || !theirs || (Array.isArray(mine) && !mine.length)) return;

      if (Array.isArray(mine) && Array.isArray(theirs)) {
        const overlap = mine.filter((v) => theirs.includes(v));
        totalWeight += 2.5;
        earnedWeight += overlap.length > 0 ? Math.min(2.5, overlap.length * 1.1) : 0;
        overlap.forEach((val) => {
          const opt = q.opts.find((x) => x.val === val);
          if (opt) {
            hits.push({
              cat: q.label.split("（")[0],
              text: `都偏好「${opt.tag}」`,
              rarity: opt.rarity,
              weight: 100 - parseFloat(opt.rarity)
            });
          }
        });
      } else if (mine === theirs) {
        const w = q.id === "boundary" || q.id === "upbringing" || q.id === "edu" ? 1.8 : 1.3;
        totalWeight += w;
        earnedWeight += w;
        const opt = q.opts.find((x) => x.val === mine);
        if (opt) {
          hits.push({
            cat: q.label,
            text: `同属「${opt.tag}」`,
            rarity: opt.rarity,
            weight: (100 - parseFloat(opt.rarity)) + (q.id === "upbringing" || q.id === "hometown" ? 12 : 0)
          });
        }
      } else {
        totalWeight += 1.0;
      }
    });

    hits.sort((a, b) => b.weight - a.weight);

    const dynamicRatio = totalWeight > 0 ? earnedWeight / totalWeight : 0.7;
    const structScore = Math.min(98, Math.round(cand.baseStruct * 0.45 + dynamicRatio * 55));
    const score = Math.min(98, Math.max(62, Math.round(structScore * 0.6 + cand.baseSemantic * 0.4)));

    // Guarantee at least 3 concrete common points even if user skipped many questions
    const displayHits = hits.length >= 3
      ? hits.slice(0, 5)
      : [
          ...hits,
          { cat: "相处共鸣", text: cand.rareHook, rarity: "稀有", weight: 80 },
          { cat: "社区圈层", text: "同处「同频」高质量实名验证圈层", rarity: "核验", weight: 50 }
        ].slice(0, 4);

    return { score, matchedCount: hits.length, commonPoints: displayHits };
  }

  function getRankedCandidates() {
    return window.TONGPIN_DEMO.candidates
      .map((cand) => ({ cand, match: computeMatch(cand) }))
      .sort((a, b) => b.match.score - a.match.score);
  }

  // === SCREEN 1: DISCOVER + PROGRESSIVE 3-QUESTION DEEPENING PACK ===
  function renderDeepPack() {
    const box = document.getElementById("deepPackQuestions");
    box.innerHTML = window.TONGPIN_DEMO.deepeningQuestions
      .map((q) => {
        const cur = state.answers[q.id];
        return `
          <div class="deep-q-item">
            <div class="small"><strong>${esc(q.label)}：</strong>${esc(q.q)}</div>
            <div class="deep-q-opts">
              ${q.opts
                .map(
                  (o) => `<button type="button" class="chip ${cur === o.val ? "active" : ""}" data-dqid="${q.id}" data-val="${o.val}">${esc(o.tag)}</button>`
                )
                .join("")}
            </div>
          </div>`;
      })
      .join("");
  }

  function renderDiscover() {
    const ranked = getRankedCandidates();
    document.getElementById("discoverList").innerHTML = ranked
      .map(({ cand: c, match: m }) => {
        return `
          <article class="app-card">
            <div class="row-between">
              <div class="row-gap">
                <div class="avatar" style="background:${c.avatarBg}">${esc(c.avatarChar)}</div>
                <div>
                  <strong>${esc(c.name)} · ${esc(c.mbti)}</strong>
                  <div class="muted" style="font-size:11.5px">${esc(c.meta)}</div>
                </div>
              </div>
              <div style="text-align:right">
                <strong style="font-size:20px;color:var(--accent)">${m.score}%</strong>
                <div class="muted" style="font-size:10.5px">命中 ${m.matchedCount} 项共同点</div>
              </div>
            </div>

            <div class="chip-row" style="margin-top:8px">
              <span class="badge badge-good">站内信任分 ${c.trustScore}</span>
              <span class="badge" style="background:var(--surface-2);color:var(--muted)">${esc(c.verified)}</span>
            </div>

            <div class="common3-box">
              <strong>✨ 你们的 ${m.commonPoints.length} 个现实共同点（已按隐私脱敏）：</strong>
              ${m.commonPoints
                .map((x, i) => `<div>${i + 1}. <strong>[${esc(x.cat)}]</strong> ${esc(x.text)}<span class="rarity-tag">稀有 ${esc(x.rarity)}</span></div>`)
                .join("")}
            </div>

            <div class="muted" style="font-size:11.5px;margin-bottom:10px">🌟 稀有哇塞点：${esc(c.rareHook)}</div>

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
    ctx.fillText("◎ 同频 · 没有陌生人，只有还没被发现的共同点", 56, 92);

    ctx.fillStyle = "#f8fafc";
    ctx.font = "bold 34px -apple-system, PingFang SC, sans-serif";
    ctx.fillText(heading.slice(0, 22), 56, 170);

    ctx.fillStyle = "#fbd38d";
    ctx.font = "22px -apple-system, PingFang SC, sans-serif";
    ctx.fillText(subtitle.slice(0, 34), 56, 224);

    ctx.fillStyle = "rgba(110, 231, 183, 0.12)";
    ctx.fillRect(56, 270, 638, 440);

    ctx.fillStyle = "#e2e8f0";
    ctx.font = "22px -apple-system, PingFang SC, sans-serif";
    bullets.slice(0, 6).forEach((b, i) => {
      ctx.fillText(`• ${b.slice(0, 30)}`, 80, 336 + i * 62);
    });

    ctx.fillStyle = "rgba(0,0,0,0.35)";
    ctx.fillRect(56, 755, 638, 136);
    ctx.fillStyle = "#94a3b8";
    ctx.font = "19px -apple-system, PingFang SC, sans-serif";
    ctx.fillText("【AI 显式水印】本卡片由 AI / 算法脱敏生成，仅供参考", 76, 800);
    ctx.fillText("已隐藏精确校名、公司、薪资与住址，不含预聊原文", 76, 834);
    ctx.fillText(`隐式三要素审计编号：${footerId} · ${new Date().toISOString().slice(0, 10)}`, 76, 868);

    const a = document.createElement("a");
    a.href = canvas.toDataURL("image/png");
    a.download = `${footerId}.png`;
    a.click();
    toast("✅ 已生成并下载带显/隐双标识水印的脱敏 PNG 卡片！");
  }

  // === SCREEN 2: AI PRE-CHAT ===
  function renderPrechatControls() {
    document.getElementById("prechatSelect").innerHTML = window.TONGPIN_DEMO.candidates
      .map((c) => `<option value="${c.id}" ${c.id === state.activeCandId ? "selected" : ""}>${esc(c.name)} · ${esc(c.mbti)}</option>`)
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
    const m = computeMatch(cand);
    const stream = document.getElementById("prechatStream");
    const reportEl = document.getElementById("prechatReportCard");
    reportEl.classList.add("hidden");
    stream.innerHTML = `<div class="bubble b-ai">🤖 已加载双 L1 摘要人格卡（≤1.5K token，已屏蔽精确公司/薪资/校名），开始 8 轮预聊...</div>`;

    let liveLlmNote = null;
    if (state.llm && state.llm.apiKey) {
      liveLlmNote = await callOptionalLlm(
        "你是「同频」社交App的裁判模型。严格输出简短中文评价（80字内），禁止诱导线下见面或索取隐私。",
        `用户标签：${getMyTags().join("、")}；对方：${cand.name}（${cand.meta}），命中共同点：${m.commonPoints.map((x) => x.text).join("；")}。请给出一句温和的《预聊报告》总结。`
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
        if (i === cand.prechatScript.length - 1) showPrechatReport(cand, m, liveLlmNote);
      }, (i + 1) * 260);
    });
  }

  function showPrechatReport(cand, m, liveLlmNote) {
    const r = cand.report;
    state.lastReport = { cand, r, m };
    const box = document.getElementById("prechatReportCard");
    box.classList.remove("hidden");
    box.innerHTML = `
      <div class="row-between">
        <div>
          <div class="muted small">《预聊报告》· 与「${esc(cand.name)}」</div>
          <strong style="font-size:26px;color:var(--accent)">${m.score} <span style="font-size:12px;color:var(--muted)">/ 100 同频指数</span></strong>
        </div>
        <span class="badge badge-good">✅ 防套话通过</span>
      </div>
      ${liveLlmNote ? `<div class="small" style="margin-top:8px;color:var(--good-text)">✨ 真实大模型裁判补充：${esc(liveLlmNote)}</div>` : ""}
      <div class="small" style="margin-top:8px">
        <strong>聊得来的 3 个现实话题：</strong>
        <ul class="compact-list">${r.topics.map((t) => `<li>${esc(t)}</li>`).join("")}</ul>
      </div>
      <div class="small" style="margin-top:8px;padding:8px;border-radius:9px;background:var(--warn-bg);color:var(--warn-text)">
        <strong>⚠️ 潜在雷区：</strong>${esc(r.risk)}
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
      { type: "ai", text: "🎤 [AI 破冰官 · R1/3] 顶部已固定你们最突出的现实共同点！先玩一题 5 秒默契快问快答热个身吧～" }
    ];
    renderIceChat();
  }

  function renderIceChat() {
    const cand = getCand();
    const m = computeMatch(cand);
    document.getElementById("chatAvatar").textContent = cand.avatarChar;
    document.getElementById("chatAvatar").style.background = cand.avatarBg;
    document.getElementById("chatPeerName").textContent = `${cand.name} · ${cand.mbti}`;
    document.getElementById("chatPeerMeta").textContent = `站内信任分 ${cand.trustScore} · ${cand.verified}`;
    document.getElementById("iceBudgetPill").textContent = `AI 预算 ${state.iceBudget}/3`;

    document.getElementById("pinned3Box").innerHTML = `
      <strong>📌 顶部固定共同点：</strong>
      ${m.commonPoints.slice(0, 3).map((x) => `✓ [${esc(x.cat)}] ${esc(x.text)}`).join(" ｜ ")}
    `;

    document.querySelectorAll("#iceStepper .st").forEach((s) => {
      s.classList.toggle("active", Number(s.dataset.r) === state.iceRound);
    });

    const msgEl = document.getElementById("chatMessages");
    msgEl.innerHTML = state.iceMsgs
      .map((x) => {
        const cls = x.type === "me" ? "b-a" : x.type === "peer" ? "b-b" : x.type === "block" ? "b-block" : "b-ai";
        return `<div class="bubble ${cls}">${esc(x.text)}</div>`;
      })
      .join("");
    msgEl.scrollTop = msgEl.scrollHeight;

    const w = document.getElementById("iceActionWidget");
    if (state.iceRound === 1) {
      w.innerHTML = `
        <strong>R1 默契问答：</strong>你们都命中了「${esc(m.commonPoints[0].text)}」，平时最常在什么场景触发？
        <div class="btn-row" style="margin-top:8px">
          <button class="btn btn-soft small-btn ice-go" data-next="2" data-say="我一般周末慢节奏时最常触发这个共同点！">周末午后</button>
          <button class="btn btn-soft small-btn ice-go" data-next="2" data-say="工作日晚上用来回血最管用！">工作日晚上</button>
        </div>`;
    } else if (state.iceRound === 2) {
      w.innerHTML = `
        <strong>R2 轻辩论卡：</strong>${esc(cand.debate.topic)}
        <div class="btn-row" style="margin-top:8px">
          <button class="btn btn-soft small-btn ice-go" data-next="3" data-say="我站：${esc(cand.debate.optA)}">${esc(cand.debate.optA)}</button>
          <button class="btn btn-soft small-btn ice-go" data-next="3" data-say="我站：${esc(cand.debate.optB)}">${esc(cand.debate.optB)}</button>
        </div>`;
    } else if (state.iceRound === 3) {
      w.innerHTML = `
        <strong>R3 搭子微任务过渡：</strong>聊得很顺！邀请「${esc(cand.name)}」一起完成 1 个零压力线上微任务？
        <div class="btn-row" style="margin-top:8px">
          <button class="btn btn-primary small-btn ice-go" data-next="4" data-say="发起双人微任务：今晚互换 1 个宝藏推荐（书/歌/小馆）或 25 分钟静音共读！">🎯 发起微任务（完成破冰）</button>
        </div>`;
    } else {
      w.innerHTML = `✅ <strong>前 3 轮破冰完成，AI 破冰官已礼貌退场</strong>（不打扰真人自然相处）。`;
    }
  }

  // === SCREEN 4: BUDDY TASKS ===
  function renderBuddies() {
    const items = window.TONGPIN_DEMO.buddyTasks.filter(
      (b) => state.buddyFilter === "all" || b.type.includes(state.buddyFilter)
    );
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

  // === SCREEN 5: PROFILE ===
  function renderMyTags() {
    const tags = getMyTags();
    document.getElementById("myTagsWrap").innerHTML = tags.map((t) => `<span class="badge badge-good">#${esc(t)}</span>`).join("");
  }

  // === EVENT WIRING ===
  document.querySelectorAll(".bnav").forEach((b) => b.addEventListener("click", () => switchScreen(b.dataset.screen)));

  document.getElementById("h5StepView").addEventListener("click", (e) => {
    const singleBtn = e.target.closest(".h5-opt-btn");
    const multiBtn = e.target.closest(".h5-chip-btn");
    if (singleBtn) {
      state.answers[singleBtn.dataset.qid] = singleBtn.dataset.val;
      state.h5Index += 1;
      renderH5Step();
      renderDiscover();
      renderMyTags();
    } else if (multiBtn) {
      const qid = multiBtn.dataset.mqid;
      const val = multiBtn.dataset.val;
      const maxP = Number(multiBtn.dataset.max) || 3;
      let arr = Array.isArray(state.answers[qid]) ? [...state.answers[qid]] : [];
      if (arr.includes(val)) arr = arr.filter((x) => x !== val);
      else if (arr.length < maxP) arr.push(val);
      else toast(`这一题最多选 ${maxP} 个，保持精准高信号～`);
      state.answers[qid] = arr;
      renderH5Step();
      renderDiscover();
      renderMyTags();
    } else if (e.target.closest(".h5-next")) {
      state.h5Index += 1;
      renderH5Step();
      renderDiscover();
    } else if (e.target.closest(".h5-skip")) {
      state.h5Index += 1;
      renderH5Step();
    } else if (e.target.closest(".h5-prev")) {
      state.h5Index = Math.max(0, state.h5Index - 1);
      renderH5Step();
    }
  });

  document.getElementById("skipH5Btn").addEventListener("click", () => {
    document.getElementById("h5Overlay").classList.add("hidden");
  });

  document.getElementById("enterAppFromH5Btn").addEventListener("click", () => {
    document.getElementById("h5Overlay").classList.add("hidden");
    switchScreen("discover");
    toast("✨ 8 大维度向量已生成，已按真实共同点重排同频人");
  });

  document.getElementById("downloadH5CardBtn").addEventListener("click", () => {
    const sum = getPuzzleSummary();
    downloadWatermarkedPng(
      sum.title,
      `8 题 40 秒人格拼图 · 全站仅 ${sum.rarity} 同型`,
      sum.tags.slice(0, 6).map((t) => `核心共鸣标签：#${t}`),
      `TP-H5-${Date.now().toString().slice(-6)}`
    );
  });

  // Progressive deepening pack toggle
  document.getElementById("toggleDeepPackBtn").addEventListener("click", () => {
    document.getElementById("deepPackCard").classList.toggle("hidden");
  });
  document.getElementById("closeDeepPackBtn").addEventListener("click", () => {
    document.getElementById("deepPackCard").classList.add("hidden");
  });
  document.getElementById("deepPackQuestions").addEventListener("click", (e) => {
    const btn = e.target.closest("[data-dqid]");
    if (!btn) return;
    const qid = btn.dataset.dqid;
    state.answers[qid] = state.answers[qid] === btn.dataset.val ? "" : btn.dataset.val;
    renderDeepPack();
    renderDiscover();
    renderMyTags();
    toast("✨ 已实时更新共同点与匹配排序！");
  });

  document.getElementById("discoverList").addEventListener("click", (e) => {
    const p = e.target.closest(".to-prechat");
    const c = e.target.closest(".to-chat");
    if (p) {
      state.activeCandId = p.dataset.cid;
      renderPrechatControls();
      switchScreen("prechat");
    } else if (c) {
      openIceChat(c.dataset.cid);
      switchScreen("chat");
    }
  });

  document.getElementById("prechatSelect").addEventListener("change", (e) => {
    state.activeCandId = e.target.value;
    renderPrechatControls();
  });

  document.getElementById("startPrechatBtn").addEventListener("click", runPrechat);

  document.getElementById("prechatReportCard").addEventListener("click", (e) => {
    if (e.target.id === "dlReportPngBtn" && state.lastReport) {
      const ok = confirm("【分享前二次确认】\n即将下载脱敏《预聊报告》晒图（仅含昵称与抽象话题，保留 AI 显隐双标，不含预聊原文）。确认？");
      if (ok) {
        const { cand, r, m } = state.lastReport;
        downloadWatermarkedPng(
          `同频指数 ${m.score} / 100`,
          `我与「${cand.name}」的 AI 分身预聊报告（脱敏版）`,
          [...r.topics, `温和提醒：${r.risk}`],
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
    state.iceMsgs.push({ type: "peer", text: `${cand.name}：太巧了哈哈，我也完全是这个节奏！有现实共同点开场真的不尴尬。` });
    const nextR = Number(btn.dataset.next);
    state.iceRound = nextR;
    if (nextR <= 3 && state.iceBudget < 3) {
      state.iceBudget += 1;
      state.iceMsgs.push({ type: "ai", text: `🎤 [AI 破冰官 · R${nextR}/3] 默契值上升！解锁下一张轻量互动卡。` });
    } else if (nextR === 4) {
      state.iceMsgs.push({ type: "ai", text: "🎤 [AI 破冰官退场] 前 3 轮顺利完成，空间完全交还给两位真人～" });
    }
    renderIceChat();
  });

  document.getElementById("silenceBtn").addEventListener("click", () => {
    if (state.iceBudget >= 3) {
      toast("🚦 AI 介入预算已满 (3/3)，停止主动打扰");
      return;
    }
    state.iceBudget += 1;
    state.iceMsgs.push({ type: "ai", text: "🎤 [冷场检测 · 预算+1] 检测到短暂安静：不如互相分享一个最近觉得很值的宝藏去处或播客？" });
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
    if (state.joinedBuddies.includes(id)) state.joinedBuddies = state.joinedBuddies.filter((x) => x !== id);
    else state.joinedBuddies.push(id);
    renderBuddies();
    toast("✅ 已更新搭子小局状态（断签不清零）");
  });

  document.getElementById("openSafetyModalBtn").addEventListener("click", () => document.getElementById("safetyModal").classList.remove("hidden"));
  document.getElementById("closeSafetyModalBtn").addEventListener("click", () => document.getElementById("safetyModal").classList.add("hidden"));
  document.getElementById("checkinSafeBtn").addEventListener("click", () => {
    document.getElementById("safetyModal").classList.add("hidden");
    toast("📍 已在公共场所完成安全签到并通知紧急联系人");
  });
  document.getElementById("sosDemoBtn").addEventListener("click", () => {
    toast("🆘 演示：已触发紧急联系人告警与安全客服人工介入通道");
  });

  document.getElementById("redoH5Btn").addEventListener("click", () => {
    state.h5Index = 0;
    document.getElementById("h5Overlay").classList.remove("hidden");
    renderH5Step();
  });
  document.getElementById("dirReplayH5Btn").addEventListener("click", () => {
    state.h5Index = 0;
    document.getElementById("h5Overlay").classList.remove("hidden");
    renderH5Step();
  });
  document.getElementById("dirVipToggleBtn").addEventListener("click", () => {
    state.isVip = !state.isVip;
    renderPrechatControls();
    toast(state.isVip ? "👑 已切换会员权益（5 次/日预聊）" : "已切回免费版（1 次/日预聊）");
  });
  document.getElementById("dirTwoHourBtn").addEventListener("click", () => {
    alert("⏱️ 【防沉迷 2 小时提醒】\n你已连续使用「同频」2 小时。建议放下手机休息一会儿，去真实世界走走～");
  });

  document.getElementById("meExportBtn").addEventListener("click", () => {
    const blob = new Blob([JSON.stringify({ exportedAt: new Date().toISOString(), l1_l2_vector: state.answers }, null, 2)], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "tongpin-my-archive.json";
    a.click();
    toast("📦 已导出个人脱敏社交档案 JSON");
  });
  document.getElementById("meExitBtn").addEventListener("click", () => {
    alert("🚪 【零挽留退出】\n无挽留弹窗、无情感绑架、无倒计时。确认后将立即删除全部个人档案并注销。");
  });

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
    document.getElementById("llmStatusText").textContent = state.llm.apiKey
      ? `✅ 已接入真实模型：${state.llm.model || "deepseek-chat"}`
      : "当前模式：离线剧场演播（0 费用）";
    toast(state.llm.apiKey ? "🔌 已启用真实大模型裁判接口" : "🧪 已切回离线演播模式");
  });

  // Init
  renderH5Step();
  renderDeepPack();
  renderDiscover();
  renderPrechatControls();
  openIceChat("c1");
  renderBuddies();
  renderMyTags();
})();
