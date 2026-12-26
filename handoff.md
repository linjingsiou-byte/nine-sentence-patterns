# 交接檔（handoff.md）

> 任何 Agent、任何電腦接手前**必讀**；收工時**必更新**。本檔只放交接必需的精簡資訊，詳細脈絡放 Obsidian（若有 L3）。

## ⏯️ 目前做到哪
1. 完整擷取「九大句型」Padlet 看板 59 張圖卡（總覽圖、9 張李衿綺老師積木概念圖、49 張漫畫句型海報）並壓縮轉換為輕量 WebP（`images/`，9.93 MB）。
2. 建置完成手帳風格互動簡報全站：`index.html`（總選單與口訣速查表）、`unit1_v1.html`～`unit9_v1.html`（九大複句獨立簡報頁）、`quiz_v1.html`（18 題綜合挑戰測驗）。
3. 使用 Edge-TTS 合成全部 242 支雙師台灣國語 MP3 音檔（`zh-TW-HsiaoYuNeural` ＋ `zh-TW-HsiaoChenNeural`），並通過本地瀏覽器互動與字級驗收（全域 ≧ 12pt / 16px，0 console error）。
4. 已推送至 GitHub 並發布到個人教學網站 `https://linjingsiou-byte.github.io/nine-sentence-patterns/`。

## 🚦 目前狀態
網站功能與線上部署已完成，可供課堂投影與學生課後複習使用。

## ➡️ 下一步
1. 若後續需針對個別單元微調文字或新增題庫，請修改 `assets/js/units-data.js` 或另存 `*_v2.html` 版本後推送更新即可。

## ⚠️ 注意事項
- 雙師台灣國語配音因微軟 Edge-TTS 端 `zh-TW-YunJheNeural` 連線中斷，已採用穩定的 `zh-TW-HsiaoYuNeural`（曉雨老師講解）與 `zh-TW-HsiaoChenNeural`（曉臻老師朗讀例句）合作配音，並保留瀏覽器 Web Speech 備援。
- GitHub Pages 為公開靜態網站（`linjingsiou-byte/nine-sentence-patterns` `master` 分支根目錄），請勿於 repo 中加入任何金鑰或學生真實個資。

## 🕐 最後更新
- 時間：2026-12-26 22:47
- 更新者：Antigravity (Gemini Hydrogen High) @ LAPTOP-C73KGKMS
- Git push：✅ 已推
