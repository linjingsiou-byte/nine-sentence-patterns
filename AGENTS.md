# 九大句型手帳風互動簡報（專案藍圖）

> 本檔為跨 Agent 通用的專案藍圖（AGENTS.md 開放標準）。任何 Agent 的每個 session 都應先讀本檔＋`handoff.md`。

## 專案簡介
將「九大句型」Padlet 看板（`https://padlet.com/nehsptsp/padlet-7hngv2031n29jwgj`）貼文內容，參考 `115上_三上南一國語寫作_互動簡報` 的手帳貼紙風格與互動架構，重新製作為可於課堂大屏投影與學生自學的「手帳風格互動簡報網頁」，並獨立部署至 `https://linjingsiou-byte.github.io/nine-sentence-patterns/`。

## 關鍵時程
- 專案初始化：2026-12-26
- 上線發布：2026-12-26

## 目標與路線圖
- [x] 階段一：專案初始化（L1 本地藍圖與交接檔、L2 GitHub 遠端建立）
- [x] 階段二：擷取與解析「九大句型」Padlet 看板共 59 則貼文與圖卡（1 總覽＋9 積木圖＋49 句型海報）
- [x] 階段三：設計與建置手帳風格互動簡報網頁（總選單 `index.html`、`unit1_v1.html`～`unit9_v1.html`、`quiz_v1.html`）
- [x] 階段四：整合課堂輔助工具（大屏放大、畫筆／螢光筆／雷射筆／聚光燈、倒數計時器、雙師台灣國語 MP3 朗讀、造句關聯詞金牌雷達、全域 ≧ 12pt/16px 檢核）
- [x] 階段五：本地預覽瀏覽器驗收測試與部署至個人教學網站（GitHub Pages）

## 資料夾結構
```text
13_九大句型/
├── .gitignore
├── AGENTS.md
├── handoff.md
├── index.html                   # 九大句型授課總選單大廳
├── quiz_v1.html                 # 九大句型綜合互動挑戰測驗（18 題）
├── unit1_v1.html ～ unit9_v1.html # 九大複句獨立手帳風互動簡報頁
├── assets/
│   ├── css/deck.css             # 統一手帳風樣式表（全域字級 >= 16px）
│   └── js/
│       ├── units-data.js        # 九大複句與 49 組子句型完整資料庫
│       └── deck-engine.js       # 分頁、燈箱、語音、造句雷達與畫筆雷射引擎
├── images/                      # 59 張輕量高畫質 WebP 圖卡（總計 ~9.9MB）
└── audio/u1/ ～ u9/             # Edge-TTS 雙師台灣國語 MP3 音檔（共 242 支）
```

## 同步層級（本專案初始化至第 2 層級）

| 層級 | 平台 | 位置 | 讀取時機 |
|------|------|------|---------|
| L1 | 本地（雲端硬碟資料夾） | `AGENTS.md`＋`handoff.md` | 每個 session |
| L2 | GitHub | `linjingsiou-byte/nine-sentence-patterns`（已啟用 GitHub Pages） | 指定時 |
| L3 | Obsidian | 未啟用（目前環境無 Obsidian MCP） | 有需要時 |

## 工作約定
- 任何 Agent、任何電腦：**開工先讀 `handoff.md`，收工必更新 `handoff.md`**
- 修改共用檔案前先讀最新內容，避免覆蓋其他 Agent 的變更
- 所有回應與文件使用繁體中文
- 參考風格來源：`H:\我的雲端硬碟\Antigravity\01_教學教案\12_作文教材padlet\115上_三上南一國語寫作_互動簡報`
- 網頁文字字型大小須符合全域規範（正文與所有文字元素 ≧ 12pt / 16px）
- 檔案修改與版本管理採新版本命名（`*_v1.html`、`*_v2.html`），不直接覆蓋既有檔案

## 安全與隱私（不可違反）
- **不把 API key、密碼、憑證寫進 repo**，也不要貼進 `AGENTS.md`／`handoff.md`；一律放 `.env` 並列入 `.gitignore`
- **學生資料只用座號**，不出現姓名、學號、班級以外的個資、照片或聯絡方式
- 要公開分享前，先確認檔案裡沒有上述兩類內容
