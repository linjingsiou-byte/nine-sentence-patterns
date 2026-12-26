/* ==========================================================================
   九大句型手帳風互動簡報 — 共用渲染與課堂互動引擎
   - 遵循 modern-web-guidance: tabs, search-hidden-content, dialog, light-dismiss, accordion
   - 雙聲台灣國語 MP3 朗讀（Edge-TTS 預錄）＋ Web Speech API 自動降級
   - 課堂畫筆 / 螢光筆 / 橡皮擦 / 簡報雷射筆 / 聚光燈 / 倒數計時器
   ========================================================================== */
(function () {
  const esc = (str) =>
    String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");

  function announce(msg) {
    const el = document.getElementById("liveAnnouncer");
    if (!el) return;
    el.textContent = "";
    setTimeout(() => { el.textContent = msg; }, 40);
  }

  function highlightConnectives(sentence, keywords) {
    let safe = esc(sentence);
    const sorted = [...(keywords || [])].sort((a, b) => b.length - a.length);
    for (const kw of sorted) {
      if (!kw) continue;
      const escapedKw = esc(kw).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      safe = safe.replace(new RegExp(escapedKw, "g"), `<mark class="hl-connective">${esc(kw)}</mark>`);
    }
    return safe;
  }

  function extractKeywordsFromPattern(pattern) {
    return String(pattern || "")
      .split(/[…\.、\s]+/)
      .map((s) => s.trim())
      .filter((s) => s.length >= 1);
  }

  function renderDeck(unit) {
    document.title = `${unit.title}｜九大句型手帳風互動簡報`;
    const navBrand = document.getElementById("navBrand");
    if (navBrand) navBrand.textContent = `${unit.icon} ${unit.shortTitle}`;

    const navPills = document.getElementById("navPills");
    if (navPills) {
      navPills.innerHTML = [
        { id: "station-concept", num: "1", label: "概念口訣" },
        { id: "station-patterns", num: "2", label: `句型家族(${unit.patterns.length})` },
        { id: "station-ladder", num: "3", label: "句子升級" },
        { id: "station-challenge", num: "4", label: "造句挑戰" },
      ]
        .map(
          (st) => `
          <a class="nav-pill" href="#${st.id}" data-station-link="${st.id}">
            <span class="nav-pill-num">${st.num}</span>
            <span>${st.label}</span>
          </a>`
        )
        .join("");
    }

    const patternTabsHtml = unit.patterns
      .map(
        (p, idx) => `
        <button
          type="button"
          role="tab"
          class="pattern-tab"
          id="tab-${unit.code}-${idx}"
          data-panel-id="panel-${unit.code}-${idx}"
          aria-selected="${idx === 0 ? "true" : "false"}"
          tabindex="${idx === 0 ? "0" : "-1"}"
          ${idx === 0 ? "focusgroupstart" : ""}
        >${idx + 1}. ${esc(p.pattern)}</button>`
      )
      .join("");

    const patternPanelsHtml = unit.patterns
      .map((p, idx) => {
        const keywords = p.keywords || extractKeywordsFromPattern(p.pattern);
        const examplesHtml = (p.examples || [])
          .map((ex, exIdx) => {
            const audioPath = `audio/${unit.code}/p${idx + 1}_ex${exIdx + 1}.mp3`;
            return `
            <article class="example-card">
              <div class="example-card-top">
                <span class="shape-badge" style="background:#cdeeff;">📌 ${esc(ex.scene || `情境 ${exIdx + 1}`)}</span>
                <button
                  type="button"
                  class="btn-tactile btn-tactile--pink btn-speak"
                  data-audio="${esc(audioPath)}"
                  data-speak="${esc(ex.sentence)}"
                >🔊 曉臻老師朗讀例句</button>
              </div>
              <p class="example-sentence">${highlightConnectives(ex.sentence, keywords)}</p>
              ${ex.dialogue ? `<p class="example-dialogue">💬 漫畫對話：${esc(ex.dialogue)}</p>` : ""}
            </article>`;
          })
          .join("");

        return `
        <div
          role="tabpanel"
          class="pattern-tabpanel"
          id="panel-${unit.code}-${idx}"
          aria-labelledby="tab-${unit.code}-${idx}"
          ${idx === 0 ? 'tabindex="0"' : 'hidden="until-found"'}
        >
          <div class="pattern-panel-card">
            <div class="pattern-head">
              <div>
                <h3 class="pattern-hero-title">${esc(p.pattern)}</h3>
                ${p.heroTheme ? `<span class="pattern-sub-theme">🦸 ${esc(p.heroTheme)}</span>` : ""}
              </div>
              <div style="display:flex;gap:8px;flex-wrap:wrap;">
                <button
                  type="button"
                  class="btn-tactile btn-tactile--blue btn-speak"
                  data-audio="audio/${unit.code}/p${idx + 1}_intro.mp3"
                  data-speak="${esc(p.pattern)}。${esc(p.formula)}"
                >🔊 曉雨老師講解句型</button>
                <button
                  type="button"
                  class="btn-tactile btn-tactile--orange btn-open-poster"
                  data-img="${esc(p.poster)}"
                  data-title="${esc(p.pattern)}｜原漫畫教學海報"
                  data-note="${esc(p.tip || p.formula || "")}"
                >🖼️ 放大看原海報</button>
              </div>
            </div>

            <div class="pattern-layout-grid">
              <div style="display:flex;flex-direction:column;gap:14px;">
                ${p.characterIntro ? `
                  <div class="pattern-box">
                    <h4 class="pattern-box-title">🎭 角色任務登場</h4>
                    <p style="margin:0;">${esc(p.characterIntro)}</p>
                  </div>
                ` : ""}
                <div class="pattern-box pattern-box--formula">
                  <h4 class="pattern-box-title">🧩 句型公式與用法</h4>
                  <p style="margin:0;font-weight:800;">${esc(p.formula)}</p>
                </div>
                <div>
                  <h4 class="block-heading">📖 生活情境漫畫例句（點擊 🔊 聽示範朗讀）</h4>
                  <div class="example-cards-list">${examplesHtml}</div>
                </div>
                ${p.tip ? `
                  <div class="pattern-box pattern-box--tip">
                    <span>⭐ 語法小提醒：${esc(p.tip)}</span>
                  </div>
                ` : ""}
              </div>

              <div>
                <button
                  type="button"
                  class="poster-preview-btn btn-open-poster"
                  data-img="${esc(p.poster)}"
                  data-title="${esc(p.pattern)}｜原漫畫教學海報"
                  data-note="${esc(p.tip || p.formula || "")}"
                >
                  <img src="${esc(p.poster)}" alt="${esc(p.pattern)}教學海報" loading="lazy" />
                  <span class="shape-badge" style="background:#fff2b2;align-self:center;">🔍 點擊開啟高畫質大屏海報燈箱</span>
                </button>
              </div>
            </div>
          </div>
        </div>`;
      })
      .join("");

    // 整理本單元所有海報裡的造句挑戰題
    const allChallenges = [];
    unit.patterns.forEach((p, pIdx) => {
      (p.challenges || []).forEach((ch, cIdx) => {
        allChallenges.push({
          id: `${unit.code}_p${pIdx + 1}_c${cIdx + 1}`,
          pattern: p.pattern,
          prompt: ch.prompt,
          hint: ch.hint,
          keywords: p.keywords || extractKeywordsFromPattern(p.pattern),
        });
      });
    });

    const ladderHtml = (unit.ladders || [])
      .map(
        (ex, exIdx) => `
        <article class="ladder-card" data-ladder-card="${exIdx}">
          <h4 style="margin:0 0 12px;font-size:var(--fs-h3);font-weight:900;">${esc(ex.title)}</h4>
          <div class="ladder-steps-bar" role="group" aria-label="${esc(ex.title)} 句型升級步驟">
            ${ex.steps
              .map(
                (st, stIdx) => `
              <button
                type="button"
                class="ladder-step-btn"
                data-ladder-step="${stIdx}"
                data-e="${exIdx}"
                aria-pressed="${stIdx === 0 ? "true" : "false"}"
              >${esc(st.label)}${stIdx === ex.steps.length - 1 ? " 🌟" : ""}</button>`
              )
              .join("")}
          </div>
          <div class="ladder-display">
            <p class="ladder-sentence" id="ladder-sent-${exIdx}">${ex.steps[0].html}</p>
            <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:10px;font-size:var(--fs-small);font-weight:800;color:var(--ink-muted);">
              <span id="ladder-note-${exIdx}">💬 ${esc(ex.steps[0].note)}</span>
              <button
                type="button"
                class="btn-tactile btn-tactile--blue btn-speak"
                id="ladder-speak-${exIdx}"
                data-audio="${esc(ex.steps[0].audio || "")}"
                data-speak="${esc(ex.steps[0].plain)}"
              >🔊 曉雨老師朗讀這句</button>
            </div>
          </div>
        </article>`
      )
      .join("");

    const prevLink = unit.prevUnit
      ? `<a class="roadmap-btn ${esc(unit.prevUnit.theme)}" href="${esc(unit.prevUnit.href)}">← ${esc(unit.prevUnit.label)}</a>`
      : "";
    const nextLink = unit.nextUnit
      ? `<a class="roadmap-btn ${esc(unit.nextUnit.theme)}" href="${esc(unit.nextUnit.href)}">${esc(unit.nextUnit.label)} →</a>`
      : "";

    const mainHtml = `
      <section class="scrap-card scrap-card--dark hero-card" id="hero">
        <div class="washi-tape ${esc(unit.tape)}" aria-hidden="true"></div>
        <div class="hero-badge" style="background:${esc(unit.badgeBg)}">${esc(unit.badge)}</div>
        <div class="hero-grid">
          <div>
            <h1 class="sticker-title" id="heroTitle" tabindex="-1">
              ${unit.stickerTitle
                .map((w) => `<span class="sticker-word" style="background:${esc(w.bg)}">${esc(w.text)}</span>`)
                .join("")}
            </h1>
            <p class="hero-subtitle">${esc(unit.definition)}</p>
            <p class="hero-meta">九大句型教學系列 ｜ 雙聲台灣國語引導 ＆ 積木視覺圖解 ＆ 造句實戰挑戰</p>
          </div>
          <button
            type="button"
            class="hero-concept-thumb btn-open-poster"
            data-img="${esc(unit.conceptImage)}"
            data-title="${esc(unit.shortTitle)}｜積木概念圖解"
            data-note="照片來源：台北市志清國小李衿綺老師分享"
          >
            <img src="${esc(unit.conceptImage)}" alt="${esc(unit.shortTitle)}積木概念圖" />
            <span class="hero-concept-cap">🧱 積木圖解（點我看大圖 🔍）</span>
          </button>
        </div>

        <div class="intro-story-box">
          <div class="intro-story-head">
            <h2 style="margin:0;font-size:var(--fs-h3);font-weight:900;">💌 老師的句型魔法導讀</h2>
            <div style="display:flex;gap:8px;flex-wrap:wrap;">
              <button
                type="button"
                class="btn-tactile btn-tactile--blue btn-speak"
                data-audio="audio/${unit.code}/intro.mp3"
                data-speak="${esc(unit.introText)}"
              >🔊 曉雨老師引導朗讀</button>
              <a class="btn-tactile" href="https://padlet.com/nehsptsp/padlet-7hngv2031n29jwgj" target="_blank" rel="noopener noreferrer">📌 同步 Padlet 看板 ↗</a>
            </div>
          </div>
          <p class="intro-story-text">${esc(unit.introText)}</p>
          <div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center;">
            <strong style="font-size:var(--fs-small);">🎵 記憶口訣：</strong>
            <span class="shape-badge" style="background:#fff2b2;">${esc(unit.rhyme)}</span>
          </div>
        </div>

        <div class="roadmap-row">
          <a class="roadmap-btn theme-cream" href="#station-concept">1 概念口訣</a>
          <a class="roadmap-btn theme-yellow" href="#station-patterns">2 句型家族 (${unit.patterns.length})</a>
          <a class="roadmap-btn theme-blue" href="#station-ladder">3 句子升級</a>
          <a class="roadmap-btn theme-mint" href="#station-challenge">4 造句挑戰</a>
        </div>
      </section>

      <section class="scrap-card ${esc(unit.theme)}" id="station-concept" data-station-section="station-concept">
        <div class="washi-tape ${esc(unit.tape)}" aria-hidden="true"></div>
        <header class="station-header">
          <div class="station-title-wrap">
            <div class="station-num-badge" aria-hidden="true">1</div>
            <h2 class="station-title">第一站：核心概念、積木圖解 ＆ 易混淆分辨</h2>
          </div>
          <span class="station-tag">🧱 圖像理解</span>
        </header>
        <div class="station-blocks">
          <div class="concept-grid">
            <article class="mini-card">
              <h4>🎯 什麼是「${esc(unit.shortTitle)}」？</h4>
              <p>${esc(unit.definition)}</p>
            </article>
            <article class="mini-card">
              <h4>🎵 朗朗上口記憶口訣</h4>
              <p style="font-weight:800;color:#1368b8;">${esc(unit.rhyme)}</p>
            </article>
            <article class="mini-card">
              <h4>🧐 老師的小提醒（容易搞混嗎？）</h4>
              <p>${esc(unit.distinction)}</p>
            </article>
          </div>
          <div class="gallery-grid">
            <button
              type="button"
              class="gallery-card btn-open-poster"
              data-img="${esc(unit.conceptImage)}"
              data-title="${esc(unit.shortTitle)}｜積木概念圖解"
              data-note="照片來源：台北市志清國小李衿綺老師分享"
            >
              <div class="gallery-thumb">
                <img src="${esc(unit.conceptImage)}" alt="${esc(unit.shortTitle)}積木視覺化圖卡" />
              </div>
              <div class="gallery-caption">
                <span>🧱 李衿綺老師積木圖解：${esc(unit.shortTitle)}</span>
                <span class="shape-badge" style="background:#fff2b2">放大看 🔍</span>
              </div>
            </button>
            <button
              type="button"
              class="gallery-card btn-open-poster"
              data-img="images/overview.webp"
              data-title="認識常見九大句型總覽大海報"
              data-note="九大句型口訣與代表例句總覽表"
            >
              <div class="gallery-thumb">
                <img src="images/overview.webp" alt="認識常見九大句型總覽圖表" />
              </div>
              <div class="gallery-caption">
                <span>🗺️ 認識常見九大句型總覽大海報</span>
                <span class="shape-badge" style="background:#cdeeff">對照看 🔍</span>
              </div>
            </button>
          </div>
        </div>
      </section>

      <section class="scrap-card theme-cream" id="station-patterns" data-station-section="station-patterns">
        <div class="washi-tape washi-tape--blue" aria-hidden="true"></div>
        <header class="station-header">
          <div class="station-title-wrap">
            <div class="station-num-badge" aria-hidden="true">2</div>
            <h2 class="station-title">第二站：${esc(unit.shortTitle)}家族全解析（共 ${unit.patterns.length} 組句型）</h2>
          </div>
          <span class="station-tag">🃏 分頁切換 × 雙聲朗讀</span>
        </header>
        <div class="station-blocks">
          <div>
            <p style="margin:0 0 12px;font-weight:800;">💡 點選下方任一個關聯詞分頁（支援鍵盤 ← → 切換與 Ctrl+F 搜尋），右側可隨時點開原版漫畫教學海報！</p>
            <div class="pattern-tablist" role="tablist" focusgroup="tablist nomemory" aria-label="${esc(unit.shortTitle)}子句型切換">
              ${patternTabsHtml}
            </div>
            <div class="pattern-panels-host">${patternPanelsHtml}</div>
          </div>
        </div>
      </section>

      <section class="scrap-card theme-blue" id="station-ladder" data-station-section="station-ladder">
        <div class="washi-tape washi-tape--yellow" aria-hidden="true"></div>
        <header class="station-header">
          <div class="station-title-wrap">
            <div class="station-num-badge" aria-hidden="true">3</div>
            <h2 class="station-title">第三站：句型魔法升級階梯 ＆ 小試身手</h2>
          </div>
          <span class="station-tag">🪄 從平淡句變複句大師</span>
        </header>
        <div class="station-blocks">
          ${ladderHtml}
          <div class="accordion-box" id="quickPracticeBox">
            <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:10px;">
              <strong style="font-size:var(--fs-h3);font-weight:900;">👀 課堂快問快答：點擊揭曉合適的關聯詞！</strong>
              <button type="button" class="btn-tactile btn-tactile--white btn-toggle-all-details" data-acc-target="quickPracticeBox" aria-expanded="false">展開全部</button>
            </div>
            ${(unit.quickChecks || [])
              .map(
                (qc, qIdx) => `
              <details class="accordion-item" ${qIdx === 0 ? "open" : ""}>
                <summary>
                  <span>題目 ${qIdx + 1}：${esc(qc.question)}</span>
                </summary>
                <div class="accordion-body">
                  <p style="margin:0;font-weight:900;color:#0f7a52;">✅ 參考答案：${esc(qc.answer)}</p>
                  <p style="margin:0;font-size:var(--fs-small);font-weight:700;">💡 解析：${esc(qc.explain)}</p>
                </div>
              </details>`
              )
              .join("")}
          </div>
        </div>
      </section>

      <section class="scrap-card theme-mint" id="station-challenge" data-station-section="station-challenge">
        <div class="washi-tape washi-tape--pink" aria-hidden="true"></div>
        <header class="station-header">
          <div class="station-title-wrap">
            <div class="station-num-badge" aria-hidden="true">4</div>
            <h2 class="station-title">第四站：造句任務實戰挑戰艙（自動存於本機）</h2>
          </div>
          <span class="station-tag">✍️ 即時檢核關聯詞</span>
        </header>
        <div class="station-blocks">
          <div class="workbench-card">
            <div class="punct-bar" role="group" aria-label="常用標點與關聯詞快捷插入">
              <strong style="font-size:var(--fs-small);">⌨️ 點一下插入標點或關聯詞：</strong>
              <button type="button" class="punct-btn" data-insert-text="，">，</button>
              <button type="button" class="punct-btn" data-insert-text="。">。</button>
              <button type="button" class="punct-btn" data-insert-text="！">！</button>
              <button type="button" class="punct-btn" data-insert-text="？">？</button>
              ${unit.patterns
                .map((p) => {
                  const kws = p.keywords || extractKeywordsFromPattern(p.pattern);
                  return `<button type="button" class="btn-tactile btn-tactile--blue btn-insert-kw" data-insert-text="${esc(kws.join("……"))}">${esc(p.pattern)}</button>`;
                })
                .join("")}
            </div>

            <div class="challenge-grid">
              ${allChallenges
                .slice(0, 6)
                .map(
                  (ch, cIdx) => `
                <div class="challenge-item">
                  <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;">
                    <span class="shape-badge" style="background:#fff2b2;">任務 ${cIdx + 1}｜${esc(ch.pattern)}</span>
                    <span class="shape-badge" style="background:#fff;" id="count-${ch.id}">0 字</span>
                  </div>
                  <p class="challenge-prompt">${esc(ch.prompt)}</p>
                  ${ch.hint ? `<p class="challenge-hint">💡 提示：${esc(ch.hint)}</p>` : ""}
                  <textarea
                    class="draft-textarea"
                    id="draft-${ch.id}"
                    data-draft-id="${ch.id}"
                    data-keywords="${esc((ch.keywords || []).join("|"))}"
                    placeholder="請完整寫出包含「${esc(ch.pattern)}」的句子..."
                  ></textarea>
                </div>`
                )
                .join("")}
              <div class="challenge-item">
                <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;">
                  <span class="shape-badge" style="background:#ffd9e4;">自由創作｜自選一種${esc(unit.shortTitle)}</span>
                  <span class="shape-badge" style="background:#fff;" id="count-${unit.code}_free">0 字</span>
                </div>
                <p class="challenge-prompt">寫一句生活中的「${esc(unit.shortTitle)}」（校園、家人或心情都可以喔！）</p>
                <textarea
                  class="draft-textarea"
                  id="draft-${unit.code}_free"
                  data-draft-id="${unit.code}_free"
                  placeholder="試著用今天學到的關聯詞造一個完整的句子！"
                ></textarea>
              </div>
            </div>

            <div class="diag-panel">
              <h4 style="margin:0;font-size:calc(1.1rem * var(--scale-ui));font-weight:900;">🏅 關聯詞使用偵測雷達（寫到就亮金牌！）</h4>
              <div class="medal-row">
                ${unit.patterns
                  .map(
                    (p, pIdx) =>
                      `<span class="medal-badge" id="medal-${unit.code}-${pIdx}">✨ ${esc(p.pattern)}</span>`
                  )
                  .join("")}
              </div>
              <p style="margin:0;font-size:var(--fs-small);font-weight:800;" id="diagSummary">✏️ 開始造句挑戰吧！記得句尾要加上標點符號「。」、「！」或「？」喔！</p>
            </div>

            <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:12px;">
              <div style="display:flex;gap:10px;flex-wrap:wrap;">
                <button type="button" class="btn-tactile" id="btnCopyDraft">📋 複製全部造句練習</button>
                <button type="button" class="btn-tactile btn-tactile--blue" id="btnDownloadTxt">💾 下載 .txt 學習單</button>
                <a class="btn-tactile btn-tactile--pink" href="https://padlet.com/nehsptsp/padlet-7hngv2031n29jwgj" target="_blank" rel="noopener noreferrer">📌 前往九大句型 Padlet ↗</a>
              </div>
              <button type="button" class="btn-tactile btn-tactile--white" id="btnClearDraft">清空練習</button>
            </div>
          </div>

          <div class="prompt-box">
            <div class="prompt-header">
              <span style="font-weight:900;">🤖 課後共學：一鍵複製「AI 句型小教練」提示詞</span>
              <button type="button" class="btn-tactile btn-copy-prompt" data-target="aiPromptText">📋 複製提示詞</button>
            </div>
            <pre class="prompt-code" id="aiPromptText">請扮演溫暖有耐心的「國小國語句型小教練」。孩子正在練習「${esc(unit.shortTitle)}」（${esc(unit.definition)}）。
請幫我檢查以下造句練習：
1. 關聯詞搭配是否正確、前後分句的邏輯是否符合「${esc(unit.shortTitle)}」？
2. 標點符號與字詞使用是否通順？
3. 請先具體稱讚 1 個寫得生動的地方，再提供 1 個小建議讓句子更精彩（請保留孩子的創意，不要直接改寫成大人語氣）。

【孩子的造句練習（不含真實姓名個資）】：
（請在此貼上複製好的造句內容）</pre>
          </div>
        </div>
      </section>

      <footer class="scrap-card scrap-card--dark deck-footer">
        <div class="footer-privacy">🔒 課堂提醒：公開分享造句作品時請只填「座號或暱稱」，保護個人隱私喔！</div>
        <div class="roadmap-row">
          <a class="roadmap-btn theme-yellow" href="index.html">🏠 回九大句型總選單</a>
          ${prevLink}
          ${nextLink}
          <a class="roadmap-btn theme-pink" href="quiz_v1.html">🎮 挑戰九大句型大富翁測驗</a>
        </div>
        <p class="footer-credit">
          九大句型手帳風互動簡報（${esc(unit.title)}）｜教材來源：九大句型 Padlet 看板（積木概念圖：台北市志清國小李衿綺老師分享）｜台灣國語配音：Edge-TTS
        </p>
      </footer>
    `;

    const deckMain = document.getElementById("deckMain");
    if (deckMain) deckMain.innerHTML = mainHtml;
  }

  function initInteractions(unit) {
    let lastFocusedTextarea = document.querySelector(".draft-textarea");

    const btnBigScreen = document.getElementById("btnBigScreen");
    btnBigScreen?.addEventListener("click", () => {
      const next = !document.body.classList.contains("is-bigscreen");
      document.body.classList.toggle("is-bigscreen", next);
      btnBigScreen.setAttribute("aria-pressed", String(next));
      btnBigScreen.textContent = next ? "📺 大屏放大：開" : "📺 大屏放大";
    });

    document.getElementById("btnPrint")?.addEventListener("click", () => window.print());

    let prePrintSelectedTabId = null;
    window.addEventListener("beforeprint", () => {
      const activeTab = document.querySelector('.pattern-tab[aria-selected="true"]');
      prePrintSelectedTabId = activeTab ? activeTab.id : null;
      document.querySelectorAll(".pattern-tabpanel").forEach((p) => p.removeAttribute("hidden"));
      document.querySelectorAll("details.accordion-item").forEach((d) => {
        d.dataset.wasOpen = String(d.open);
        d.open = true;
      });
    });
    window.addEventListener("afterprint", () => {
      if (prePrintSelectedTabId) {
        document.querySelectorAll(".pattern-tab").forEach((t) => {
          const p = document.getElementById(t.dataset.panelId);
          if (p && t.id !== prePrintSelectedTabId) p.setAttribute("hidden", "until-found");
        });
      }
      document.querySelectorAll("details.accordion-item").forEach((d) => {
        if (d.dataset.wasOpen !== undefined) {
          d.open = d.dataset.wasOpen === "true";
          delete d.dataset.wasOpen;
        }
      });
    });

    // 語音朗讀器
    const audioPlayer = new Audio();
    let activeSpeakBtn = null;

    function stopAllAudio() {
      audioPlayer.pause();
      audioPlayer.currentTime = 0;
      if ("speechSynthesis" in window) window.speechSynthesis.cancel();
      if (activeSpeakBtn) {
        activeSpeakBtn.textContent = activeSpeakBtn.dataset.origLabel || "🔊 朗讀";
        activeSpeakBtn.classList.remove("is-playing");
        activeSpeakBtn = null;
      }
    }

    function fallbackWebSpeech(text, btn) {
      if (!("speechSynthesis" in window)) {
        stopAllAudio();
        return;
      }
      const utter = new SpeechSynthesisUtterance(text);
      utter.lang = "zh-TW";
      utter.rate = 0.94;
      utter.onend = () => {
        if (activeSpeakBtn === btn && btn) {
          btn.textContent = btn.dataset.origLabel;
          btn.classList.remove("is-playing");
          activeSpeakBtn = null;
        }
      };
      utter.onerror = utter.onend;
      window.speechSynthesis.speak(utter);
    }

    function playAudioOrFallback(audioSrc, fallbackText, btn = null) {
      if (btn && activeSpeakBtn === btn) {
        stopAllAudio();
        return;
      }
      stopAllAudio();
      if (btn) {
        btn.dataset.origLabel = btn.textContent;
        btn.textContent = "⏹️ 停止朗讀";
        btn.classList.add("is-playing");
        activeSpeakBtn = btn;
      }
      if (audioSrc) {
        audioPlayer.src = audioSrc;
        audioPlayer.onended = () => {
          if (btn && activeSpeakBtn === btn) {
            btn.textContent = btn.dataset.origLabel;
            btn.classList.remove("is-playing");
            activeSpeakBtn = null;
          }
        };
        audioPlayer.onerror = () => fallbackWebSpeech(fallbackText, btn);
        audioPlayer.play().catch(() => fallbackWebSpeech(fallbackText, btn));
      } else {
        fallbackWebSpeech(fallbackText, btn);
      }
    }

    async function copyText(text) {
      try {
        if (navigator.clipboard && window.isSecureContext) {
          await navigator.clipboard.writeText(text);
          return true;
        }
      } catch (_) {}
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      let ok = false;
      try { ok = document.execCommand("copy"); } catch (_) {}
      ta.remove();
      return ok;
    }

    // Tabs 初始化（遵循 modern-web-guidance）
    const tablist = document.querySelector(".pattern-tablist");
    if (tablist) {
      const tabs = Array.from(tablist.querySelectorAll('[role="tab"]'));
      const panels = tabs.map((t) => document.getElementById(t.dataset.panelId));

      function selectTab(selectedTab, moveFocus = false) {
        stopAllAudio();
        tabs.forEach((tab, idx) => {
          const isSelected = tab === selectedTab;
          tab.setAttribute("aria-selected", String(isSelected));
          tab.setAttribute("tabindex", isSelected ? "0" : "-1");
          tab.toggleAttribute("focusgroupstart", isSelected);
          const panel = panels[idx];
          if (panel) {
            if (isSelected) {
              panel.removeAttribute("hidden");
              panel.setAttribute("tabindex", "0");
            } else {
              panel.setAttribute("hidden", "until-found");
              panel.removeAttribute("tabindex");
            }
          }
        });
        if (moveFocus) selectedTab.focus();
        try {
          selectedTab.scrollIntoView({ block: "nearest", inline: "nearest", container: "nearest" });
        } catch (_) {
          selectedTab.scrollIntoView({ block: "nearest", inline: "nearest" });
        }
      }

      tabs.forEach((tab, idx) => {
        tab.addEventListener("click", () => selectTab(tab, false));
        if (!Object.hasOwn(HTMLElement.prototype, "focusGroup")) {
          tab.addEventListener("keydown", (e) => {
            let nextIdx = null;
            if (e.key === "ArrowRight") nextIdx = (idx + 1) % tabs.length;
            else if (e.key === "ArrowLeft") nextIdx = (idx - 1 + tabs.length) % tabs.length;
            else if (e.key === "Home") nextIdx = 0;
            else if (e.key === "End") nextIdx = tabs.length - 1;
            if (nextIdx !== null) {
              e.preventDefault();
              selectTab(tabs[nextIdx], true);
            }
          });
        }
      });

      panels.forEach((panel, idx) => {
        panel?.addEventListener("beforematch", () => selectTab(tabs[idx], false));
      });
    }

    // 燈箱（遵循 modern-web-guidance: dialog + light-dismiss-a-dialog）
    const lightboxDialog = document.getElementById("lightboxDialog");
    if (lightboxDialog && !("closedBy" in HTMLDialogElement.prototype)) {
      const outside = (e, dlg) => {
        const r = dlg.getBoundingClientRect();
        return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
      };
      let pressedOutside = false;
      lightboxDialog.addEventListener("pointerdown", (e) => { pressedOutside = outside(e, lightboxDialog); });
      lightboxDialog.addEventListener("pointerup", (e) => {
        if (pressedOutside && outside(e, lightboxDialog)) lightboxDialog.close();
      });
    }

    document.addEventListener("click", async (e) => {
      const speakBtn = e.target.closest(".btn-speak");
      if (speakBtn) {
        playAudioOrFallback(speakBtn.dataset.audio || "", speakBtn.dataset.speak || "", speakBtn);
        return;
      }

      const posterBtn = e.target.closest(".btn-open-poster");
      if (posterBtn && lightboxDialog) {
        document.getElementById("lightboxTitle").textContent = posterBtn.dataset.title || "海報預覽";
        document.getElementById("lightboxNote").textContent = posterBtn.dataset.note || "";
        document.getElementById("lightboxStage").innerHTML = `<img src="${esc(posterBtn.dataset.img)}" alt="${esc(posterBtn.dataset.title || "")}" />`;
        lightboxDialog.showModal();
        return;
      }

      const copyBtn = e.target.closest(".btn-copy-prompt");
      if (copyBtn) {
        const pre = document.getElementById(copyBtn.dataset.target);
        if (!pre) return;
        const ok = await copyText(pre.textContent);
        const orig = copyBtn.textContent;
        copyBtn.textContent = ok ? "✓ 已複製！" : "請手動複製";
        copyBtn.classList.add("is-copied");
        setTimeout(() => { copyBtn.textContent = orig; copyBtn.classList.remove("is-copied"); }, 1800);
        return;
      }

      const accAllBtn = e.target.closest(".btn-toggle-all-details");
      if (accAllBtn) {
        const box = document.getElementById(accAllBtn.dataset.accTarget);
        if (!box) return;
        const expand = accAllBtn.getAttribute("aria-expanded") !== "true";
        box.querySelectorAll("details.accordion-item").forEach((d) => { d.open = expand; });
        accAllBtn.setAttribute("aria-expanded", String(expand));
        accAllBtn.textContent = expand ? "收合全部" : "展開全部";
        return;
      }

      const ladderBtn = e.target.closest(".ladder-step-btn");
      if (ladderBtn) {
        stopAllAudio();
        const eIdx = Number(ladderBtn.dataset.e);
        const stepIdx = Number(ladderBtn.dataset.ladderStep);
        const stepData = unit.ladders?.[eIdx]?.steps?.[stepIdx];
        if (!stepData) return;
        const card = ladderBtn.closest("[data-ladder-card]");
        card.querySelectorAll(".ladder-step-btn").forEach((b, idx) => b.setAttribute("aria-pressed", String(idx === stepIdx)));
        document.getElementById(`ladder-sent-${eIdx}`).innerHTML = stepData.html;
        document.getElementById(`ladder-note-${eIdx}`).textContent = `💬 ${stepData.note}`;
        const spk = document.getElementById(`ladder-speak-${eIdx}`);
        if (spk) {
          spk.dataset.speak = stepData.plain;
          spk.dataset.audio = stepData.audio || "";
        }
        return;
      }

      const insertBtn = e.target.closest("[data-insert-text]");
      if (insertBtn && lastFocusedTextarea) {
        const start = lastFocusedTextarea.selectionStart ?? lastFocusedTextarea.value.length;
        const end = lastFocusedTextarea.selectionEnd ?? lastFocusedTextarea.value.length;
        const txt = insertBtn.dataset.insertText;
        lastFocusedTextarea.value = lastFocusedTextarea.value.slice(0, start) + txt + lastFocusedTextarea.value.slice(end);
        const pos = start + txt.length;
        lastFocusedTextarea.focus();
        lastFocusedTextarea.setSelectionRange(pos, pos);
        updateDraftDiagnostics(true);
      }
    });

    document.addEventListener("toggle", (e) => {
      if (!(e.target instanceof HTMLDetailsElement) || !e.target.classList.contains("accordion-item")) return;
      const box = e.target.closest(".accordion-box");
      const btn = box?.querySelector(".btn-toggle-all-details");
      if (!btn) return;
      const allOpen = Array.from(box.querySelectorAll("details.accordion-item")).every((d) => d.open);
      btn.setAttribute("aria-expanded", String(allOpen));
      btn.textContent = allOpen ? "收合全部" : "展開全部";
    }, { capture: true });

    // 造句挑戰實戰與雷達診斷
    const draftTextareas = Array.from(document.querySelectorAll(".draft-textarea"));
    const storageKey = `nine_patterns_${unit.code}_v1`;
    draftTextareas.forEach((ta) => ta.addEventListener("focus", () => { lastFocusedTextarea = ta; }));

    function updateDraftDiagnostics(save = true) {
      if (draftTextareas.length === 0) return;
      const values = {};
      let totalChars = 0;
      draftTextareas.forEach((ta) => {
        const key = ta.dataset.draftId;
        const clean = ta.value.replace(/\s+/g, "");
        values[key] = ta.value;
        totalChars += clean.length;
        const badge = document.getElementById(`count-${key}`);
        if (badge) badge.textContent = `${clean.length} 字`;
      });

      if (save) {
        try { localStorage.setItem(storageKey, JSON.stringify(values)); } catch (_) {}
      }

      const allText = Object.values(values).join("\n");
      let earnedCount = 0;
      unit.patterns.forEach((p, idx) => {
        const kws = p.keywords || extractKeywordsFromPattern(p.pattern);
        const ok = kws.length > 0 && kws.every((k) => allText.includes(k));
        const el = document.getElementById(`medal-${unit.code}-${idx}`);
        if (el) el.classList.toggle("is-earned", ok);
        if (ok) earnedCount++;
      });

      const diag = document.getElementById("diagSummary");
      if (diag) {
        if (totalChars === 0) {
          diag.textContent = "✏️ 開始造句挑戰吧！記得句尾要加上標點符號「。」、「！」或「？」喔！";
        } else {
          diag.textContent = `🌟 目前共寫了 ${totalChars} 字，已點亮 ${earnedCount} / ${unit.patterns.length} 枚「${unit.shortTitle}」關聯詞金牌！`;
        }
      }
    }

    try {
      const saved = JSON.parse(localStorage.getItem(storageKey) || "null");
      if (saved) {
        draftTextareas.forEach((ta) => {
          const k = ta.dataset.draftId;
          if (typeof saved[k] === "string") ta.value = saved[k];
        });
      }
    } catch (_) {}
    draftTextareas.forEach((ta) => ta.addEventListener("input", () => updateDraftDiagnostics(true)));
    updateDraftDiagnostics(false);

    function buildExportText() {
      const lines = [`《${unit.title}》造句練習成果\n`];
      draftTextareas.forEach((ta, i) => {
        const prompt = ta.closest(".challenge-item")?.querySelector(".challenge-prompt")?.textContent || `第 ${i + 1} 題`;
        const val = ta.value.trim();
        if (val) lines.push(`${i + 1}. 【${prompt}】\n   → ${val}\n`);
      });
      return lines.join("\n");
    }

    document.getElementById("btnCopyDraft")?.addEventListener("click", async (e) => {
      const ok = await copyText(buildExportText());
      const btn = e.currentTarget;
      const orig = btn.textContent;
      btn.textContent = ok ? "✓ 已複製全部造句！" : "複製失敗";
      setTimeout(() => { btn.textContent = orig; }, 1800);
    });

    document.getElementById("btnDownloadTxt")?.addEventListener("click", () => {
      const blob = new Blob([buildExportText()], { type: "text/plain;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${unit.shortTitle}_造句練習.txt`;
      a.click();
      URL.revokeObjectURL(url);
    });

    document.getElementById("btnClearDraft")?.addEventListener("click", () => {
      if (!window.confirm("確定要清空本單元所有的造句練習嗎？")) return;
      draftTextareas.forEach((ta) => { ta.value = ""; });
      updateDraftDiagnostics(true);
    });

    // 導覽 Highlight 與進度條降級
    const links = new Map();
    document.querySelectorAll("[data-station-link]").forEach((a) => links.set(a.dataset.stationLink, a));
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            const id = entry.target.dataset.stationSection || "";
            links.forEach((el, key) => el.classList.toggle("is-active", key === id));
          }
        }
      },
      { rootMargin: "-25% 0px -60% 0px", threshold: 0.01 }
    );
    const heroEl = document.getElementById("hero");
    if (heroEl) io.observe(heroEl);
    document.querySelectorAll("[data-station-section]").forEach((sec) => io.observe(sec));

    if (!CSS.supports("animation-timeline", "scroll()")) {
      const fill = document.getElementById("progressFill");
      const updateProgress = () => {
        const scrollable = document.documentElement.scrollHeight - window.innerHeight;
        const ratio = scrollable > 0 ? Math.min(1, Math.max(0, window.scrollY / scrollable)) : 0;
        if (fill) fill.style.transform = `scaleX(${ratio})`;
      };
      window.addEventListener("scroll", updateProgress, { passive: true });
      updateProgress();
    }

    // 倒數計時器
    const fab = document.getElementById("timerFab");
    const panel = document.getElementById("timerPanel");
    const display = document.getElementById("timerDisplay");
    const startBtn = document.getElementById("timerStartBtn");
    const resetBtn = document.getElementById("timerResetBtn");
    const closeBtn = document.getElementById("timerCloseBtn");
    if (fab && panel && display) {
      let baseSeconds = 180;
      let remaining = 180;
      let timerId = null;
      const fmt = (sec) => `${String(Math.floor(sec / 60)).padStart(2, "0")}:${String(sec % 60).padStart(2, "0")}`;
      const chime = () => {
        try {
          const ctx = new (window.AudioContext || window.webkitAudioContext)();
          [523.25, 659.25, 783.99].forEach((freq, idx) => {
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            osc.type = "sine";
            osc.frequency.value = freq;
            gain.gain.setValueAtTime(0.12, ctx.currentTime + idx * 0.16);
            gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + idx * 0.16 + 0.45);
            osc.connect(gain).connect(ctx.destination);
            osc.start(ctx.currentTime + idx * 0.16);
            osc.stop(ctx.currentTime + idx * 0.16 + 0.46);
          });
        } catch (_) {}
      };
      const stopTimer = () => {
        if (timerId) { clearInterval(timerId); timerId = null; }
        startBtn.textContent = "▶ 開始";
        fab.classList.remove("is-running");
      };
      const renderTimer = () => { display.textContent = fmt(remaining); };
      fab.addEventListener("click", () => {
        const willShow = panel.hidden;
        panel.hidden = !willShow;
        fab.setAttribute("aria-expanded", String(willShow));
      });
      closeBtn.addEventListener("click", () => { panel.hidden = true; fab.setAttribute("aria-expanded", "false"); });
      panel.querySelectorAll("[data-seconds]").forEach((btn) => {
        btn.addEventListener("click", () => {
          stopTimer();
          baseSeconds = Number(btn.dataset.seconds);
          remaining = baseSeconds;
          renderTimer();
        });
      });
      startBtn.addEventListener("click", () => {
        if (timerId) { stopTimer(); return; }
        if (remaining <= 0) remaining = baseSeconds;
        startBtn.textContent = "⏸ 暫停";
        fab.classList.add("is-running");
        timerId = setInterval(() => {
          remaining -= 1;
          renderTimer();
          if (remaining <= 0) { stopTimer(); chime(); announce("倒數計時結束！"); }
        }, 1000);
      });
      resetBtn.addEventListener("click", () => { stopTimer(); remaining = baseSeconds; renderTimer(); });
      renderTimer();
    }
  }

  function initPresenterTools() {
    const fab = document.getElementById("presenterFab");
    const fabLabel = document.getElementById("presenterFabLabel");
    const panel = document.getElementById("presenterPanel");
    const closeBtn = document.getElementById("presenterCloseBtn");
    const canvas = document.getElementById("annotateCanvas");
    const laserCanvas = document.getElementById("laserCanvas");
    const spotlight = document.getElementById("spotlightOverlay");
    const btnSpot = document.getElementById("btnSpotlight");
    if (!fab || !canvas || !laserCanvas) return;

    const ctx = canvas.getContext("2d");
    const lctx = laserCanvas.getContext("2d");
    let dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    const strokes = [];
    let activeTool = "cursor";
    let isDrawing = false;
    let currentStroke = null;
    let spotlightOn = false;
    const laserPoints = [];
    let laserRaf = null;

    const TOOL_STYLES = {
      "pen-red": { label: "紅筆中", color: "#e62e5c", width: 4.5, alpha: 1, mode: "source-over" },
      "pen-blue": { label: "藍筆中", color: "#1470cc", width: 4.5, alpha: 1, mode: "source-over" },
      "pen-green": { label: "綠筆中", color: "#108f5a", width: 4.5, alpha: 1, mode: "source-over" },
      "highlighter": { label: "黃螢光", color: "#ffe633", width: 20, alpha: 0.36, mode: "source-over" },
      "eraser": { label: "橡皮擦", color: "#000000", width: 30, alpha: 1, mode: "destination-out" },
    };

    function resizeCanvases() {
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      const docW = document.documentElement.clientWidth;
      const docH = Math.max(document.documentElement.scrollHeight, window.innerHeight);
      canvas.style.width = docW + "px";
      canvas.style.height = docH + "px";
      canvas.width = Math.floor(docW * dpr);
      canvas.height = Math.floor(docH * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      redrawAllStrokes();

      laserCanvas.width = Math.floor(window.innerWidth * dpr);
      laserCanvas.height = Math.floor(window.innerHeight * dpr);
      lctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function drawStroke(st) {
      if (!st || st.points.length === 0) return;
      ctx.save();
      ctx.globalCompositeOperation = st.mode;
      ctx.globalAlpha = st.alpha;
      ctx.strokeStyle = st.color;
      ctx.lineWidth = st.width;
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.beginPath();
      ctx.moveTo(st.points[0].x, st.points[0].y);
      for (let i = 1; i < st.points.length; i++) ctx.lineTo(st.points[i].x, st.points[i].y);
      if (st.points.length === 1) ctx.lineTo(st.points[0].x + 0.1, st.points[0].y + 0.1);
      ctx.stroke();
      ctx.restore();
    }

    function redrawAllStrokes() {
      ctx.clearRect(0, 0, canvas.width / dpr, canvas.height / dpr);
      for (const st of strokes) drawStroke(st);
    }

    function setTool(tool) {
      activeTool = tool;
      document.body.classList.remove("tool-drawing", "tool-eraser");
      if (tool.startsWith("pen-") || tool === "highlighter") document.body.classList.add("tool-drawing");
      else if (tool === "eraser") document.body.classList.add("tool-eraser");

      panel.querySelectorAll("[data-ptool]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.ptool === tool)));
      const isActive = tool !== "cursor" || spotlightOn;
      fab.classList.toggle("has-active-tool", isActive);
      if (tool === "cursor") fabLabel.textContent = spotlightOn ? "聚光燈中" : "上課工具";
      else if (tool === "laser") fabLabel.textContent = "🔴 雷射筆";
      else fabLabel.textContent = TOOL_STYLES[tool]?.label || "畫筆中";
    }

    fab.addEventListener("click", () => {
      const willOpen = panel.hidden;
      panel.hidden = !willOpen;
      fab.setAttribute("aria-expanded", String(willOpen));
      if (willOpen) resizeCanvases();
    });
    closeBtn.addEventListener("click", () => { panel.hidden = true; fab.setAttribute("aria-expanded", "false"); });
    panel.querySelectorAll("[data-ptool]").forEach((btn) => btn.addEventListener("click", () => setTool(btn.dataset.ptool)));
    btnSpot.addEventListener("click", () => {
      spotlightOn = !spotlightOn;
      spotlight.hidden = !spotlightOn;
      btnSpot.setAttribute("aria-pressed", String(spotlightOn));
      setTool(activeTool);
    });
    document.getElementById("btnUndoStroke")?.addEventListener("click", () => { strokes.pop(); redrawAllStrokes(); });
    document.getElementById("btnClearCanvas")?.addEventListener("click", () => { strokes.length = 0; redrawAllStrokes(); });

    canvas.addEventListener("pointerdown", (e) => {
      if (!TOOL_STYLES[activeTool]) return;
      e.preventDefault();
      canvas.setPointerCapture(e.pointerId);
      isDrawing = true;
      const style = TOOL_STYLES[activeTool];
      currentStroke = { color: style.color, width: style.width, alpha: style.alpha, mode: style.mode, points: [{ x: e.pageX, y: e.pageY }] };
      drawStroke(currentStroke);
    });
    canvas.addEventListener("pointermove", (e) => {
      if (!isDrawing || !currentStroke) return;
      const pt = { x: e.pageX, y: e.pageY };
      const prev = currentStroke.points[currentStroke.points.length - 1];
      currentStroke.points.push(pt);
      ctx.save();
      ctx.globalCompositeOperation = currentStroke.mode;
      ctx.globalAlpha = currentStroke.alpha;
      ctx.strokeStyle = currentStroke.color;
      ctx.lineWidth = currentStroke.width;
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.beginPath();
      ctx.moveTo(prev.x, prev.y);
      ctx.lineTo(pt.x, pt.y);
      ctx.stroke();
      ctx.restore();
    });
    const endStroke = () => {
      if (isDrawing && currentStroke) { strokes.push(currentStroke); currentStroke = null; }
      isDrawing = false;
    };
    canvas.addEventListener("pointerup", endStroke);
    canvas.addEventListener("pointercancel", endStroke);

    function renderLaserLoop() {
      const now = performance.now();
      lctx.clearRect(0, 0, laserCanvas.width / dpr, laserCanvas.height / dpr);
      while (laserPoints.length && now - laserPoints[0].t > 520) laserPoints.shift();
      if (laserPoints.length > 1) {
        for (let i = 1; i < laserPoints.length; i++) {
          const p0 = laserPoints[i - 1], p1 = laserPoints[i];
          const life = Math.max(0, 1 - (now - p1.t) / 520);
          lctx.strokeStyle = `rgba(255, 42, 75, ${life * 0.85})`;
          lctx.lineWidth = 4 + life * 4;
          lctx.lineCap = "round";
          lctx.beginPath();
          lctx.moveTo(p0.x, p0.y);
          lctx.lineTo(p1.x, p1.y);
          lctx.stroke();
        }
      }
      if (laserPoints.length > 0 && activeTool === "laser") {
        const head = laserPoints[laserPoints.length - 1];
        lctx.save();
        lctx.fillStyle = "#ff1f44";
        lctx.shadowColor = "#ff1f44";
        lctx.shadowBlur = 16;
        lctx.beginPath();
        lctx.arc(head.x, head.y, 7.5, 0, Math.PI * 2);
        lctx.fill();
        lctx.fillStyle = "#ffffff";
        lctx.beginPath();
        lctx.arc(head.x, head.y, 2.8, 0, Math.PI * 2);
        lctx.fill();
        lctx.restore();
      }
      if (laserPoints.length > 0 || activeTool === "laser") laserRaf = requestAnimationFrame(renderLaserLoop);
      else laserRaf = null;
    }

    document.addEventListener("pointermove", (e) => {
      if (spotlightOn) {
        spotlight.style.setProperty("--spot-x", e.clientX + "px");
        spotlight.style.setProperty("--spot-y", e.clientY + "px");
      }
      if (activeTool === "laser") {
        laserPoints.push({ x: e.clientX, y: e.clientY, t: performance.now() });
        if (!laserRaf) laserRaf = requestAnimationFrame(renderLaserLoop);
      }
    });

    document.addEventListener("keydown", (e) => {
      if (e.target && (e.target.tagName === "TEXTAREA" || e.target.tagName === "INPUT")) return;
      if (e.key === "Escape") {
        if (spotlightOn) { spotlightOn = false; spotlight.hidden = true; btnSpot.setAttribute("aria-pressed", "false"); }
        setTool("cursor");
      } else if (e.key === "l" || e.key === "L") setTool(activeTool === "laser" ? "cursor" : "laser");
      else if (e.key === "p" || e.key === "P") setTool(activeTool === "pen-red" ? "cursor" : "pen-red");
      else if (e.key === "e" || e.key === "E") setTool(activeTool === "eraser" ? "cursor" : "eraser");
      else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "z" && strokes.length > 0) {
        e.preventDefault();
        strokes.pop();
        redrawAllStrokes();
      }
    });

    const ro = new ResizeObserver(() => resizeCanvases());
    const mainEl = document.getElementById("deckMain");
    if (mainEl) ro.observe(mainEl);
    window.addEventListener("resize", resizeCanvases);
    resizeCanvases();
  }

  window.NinePatternsEngine = {
    boot(unit) {
      renderDeck(unit);
      initInteractions(unit);
      initPresenterTools();
    },
  };
})();
