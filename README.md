# Home Designer V1.0

在 2D 設計住宅，在 3D 瀏覽同一份格局。繁體中文（台灣）、本機優先、免費核心功能，以 MIT 授權的 OpenPlan3D 二次開發；未重寫繪圖引擎。

## 在這台 Mac 開啟

雙擊 `Start-HomeDesigner.command`。腳本檢查 Node.js 24、必要套件，建置純靜態網站、啟動本機伺服器並開啟瀏覽器與 VS Code。

網址：**http://127.0.0.1:5173/**。首頁按「開啟示範住宅」，或建立自己的專案。

雙擊 `Stop-HomeDesigner.command` 停止本專案。它核對伺服器 instance、PID 與本機 HTTP 回應，透過自己的停止端點關閉服務，不使用 `killall`、`pkill` 或任意 PID kill。連接埠被占用時不停止別人的服務。

Node.js 24 與 npm 已存於 `.tools`（本機工具不納入 Git）；VS Code 安裝於 `.tools/vscode/Visual Studio Code.app`，不需要管理員權限。

## 操作流程

1. 在首頁新增、重新命名、複製住宅專案；刪除前會確認。最近修改的專案排在前面。
2. 用左側「繪製牆壁」或 W 建立格局；新增門窗、家具、尺寸與房間名稱。
3. 選取物件修改尺寸、旋轉與材質。原始核心保留網格／吸附、圖層、底圖匯入及比例校正、Undo／Redo、第一人稱與光源控制；新增全螢幕入口。
4. 按上方「3D 預覽」瀏覽，按「2D 編輯」回到設計。資料只有一份，不需另建 3D 模型。
5. 「家具清單」管理品牌、型號、分類、房間、尺寸、材質、數量、價格、商品網址及備註；自訂家具沿用既有模型。修改尺寸會同步至 2D／3D。
6. 「裝潢預算」設定總預算與工程項目，家具預估支出自動連動；家具實際付款直接在預算表輸入。分類比例依預估金額，剩餘預算依實際支出，兩者分開標示。
7. 上方「設計報告 PDF」在本機擷取 2D／3D，匯出面積、家具及預算報告。「匯出」選單保留原版 PNG、SVG、PDF、JSON 等功能。

## 本機資料與備份

- 使用上游 IndexedDB，無需帳號。編輯器、家具及預算皆可自動／手動儲存。
- **清除瀏覽器資料可能刪除專案**；請定期匯出 JSON。瀏覽器、使用者設定檔、網址 origin 與連接埠不同，資料庫亦不同。
- JSON 備份含完整格局及 HomeDesigner 擴充資料；首頁可備份／還原整個專案庫。
- 舊 OpenPlan3D 專案可直接讀取；`homeDesigner.version = 1` 為選用擴充。未知擴充版本、無效金額／網址及破損格局會拒絕匯入。
- Analytics 預設關閉。靜態版沒有後端；上游的雲端分享、遠端掃描碼與本機 agent bridge 不屬於靜態版可用功能，改用 JSON／ZIP 本機交換。
- 核心不需要付費 API。上游保留的選用 AI 設定不是免費核心功能，本次未輸入金鑰或呼叫。

## 尺寸與面積

內部長度保持 **cm**，輸入接受 **mm／cm／m**。面積為 **m²**；**坪 = m² × 0.3025**。

工具列顯示室內淨面積；面積摘要及設計報告區分淨面積、陽台／室外及全部繪製中心線面積。淨面積沿用上游牆體扣除算法，門洞亦保留牆體占地。**任何繪製面積都不是房屋權狀坪數。**

示範「木日宅」為合成可編輯資料：室內淨面積約 **83.59 m²／25.29 坪**、三房兩廳、雙衛浴、廚房及另計陽台。原始備份：`static/home-designer-demo.json`。

## 開發與其他平台

使用 Node.js 24 及 npm：

```sh
npm ci
npm run dev -- --host 127.0.0.1
npm run check
npm test
npm run build
npm run build:pages
npm run start:local
npm run stop:local
```

macOS／Windows 的現代瀏覽器可執行；iPad／iPhone 透過靜態網站使用。localhost 僅限此 Mac，尚未對區域網路開放。跨平台原始碼已保留；實體 Windows／iOS 裝置未測試，不宣稱通過。

瀏覽器核心回歸：先在 4188 啟動本機靜態伺服器，再 `npm run test:home-core`；本機測試使用已安裝 Chrome。`tooling/qa/` 保留家具、預算、匯出等 UI 驗證腳本。

## GitHub Pages

已發布至 **https://jaz023.github.io/HomeDesigner/**。公開網站實測結果與部署方式見 [部署說明](docs/GITHUB_PAGES.md)。

## 目前限制

- 主要原版介面已繁中化，進階工具仍有英文；新增家具／預算／報告以繁中為主，尚未完成所有英文切換。
- 設計報告 PDF 以系統中文字型繪成影像，中文字可讀但不可搜尋／選取。
- 示範格局為功能測試用合成住宅，門位、動線及家具配置仍可自行調整，非施工圖。
- 上游模型外觀、GPU 效能及第一人稱操作依瀏覽器／硬體而異；本機已驗證 Chrome，實體 Safari／Windows／iPad／iPhone 尚未驗證。
- GLB／GLTF 沿用原版匯入架構；本次未重新驗證所有格式組合，未下載或散布品牌模型。
- 未執行全部上游瀏覽器／效能測試；實際結果與未測項目見 [TEST_REPORT.md](TEST_REPORT.md)。

## 授權與來源

保留 [LICENSE](LICENSE)（MIT）、[MODEL_SOURCES.md](MODEL_SOURCES.md)、原模型／材質授權與第三方聲明。基準與 commit 見 [UPSTREAM.md](UPSTREAM.md)，套件授權見 [THIRD_PARTY_LICENSES.md](THIRD_PARTY_LICENSES.md)。上游 README 保留為 [README.upstream.md](README.upstream.md)。


## GitHub Pages deployment verified: 2026-11-28

Published URL: https://jaz023.github.io/HomeDesigner/

Release commit: a2248bec1d51932894178535aa8a88df749b8356. Tree 737309359742e2de8d568218f87d1581e29311ea exactly matches local ceaf075. Actions run 46138224067 build and deploy succeeded: check, 184 test files / 1768 tests, build:pages passed. This result supersedes the earlier pending-login / pending-authorization notes above.

All four QA scripts passed against the live HTTPS site: 2D/3D WebGL demo, 25.29 ping, reload persistence, furniture size 125x45x180 cm / NT$8000 and CSV, budget edit / NT$25000 actual / overspend warning and CSV, JSON roundtrip / 2D PNG / 3D PNG / PDF downloads. No pageerror. Live smoke: homepage HTTP 200, 16 GLB/WebP resources loaded from this origin, 390px viewport had no horizontal overflow, no failed requests or offsite HTTP requests. Deep-link refresh returns HTTP404 and logs that network status before SPA restores the project successfully; this is the documented Pages fallback limitation.

Every device/browser has its own local project database. Transfer with JSON export/import; there is no automatic cross-device sync. Physical iOS and Windows remain untested. Full Web checks run 46138189406: build and two benchmarks passed; 18 browser shards are still in progress, not marked PASS. Actions emitted Node20 runtime deprecation warnings but ran successfully on Node24.

Publication: https://github.com/jaz023/HomeDesigner/actions/runs/46138224067 . Runtime evidence is retained in ignored output/deployed.
