# 實際測試報告

## Phase 0
詳見 UPSTREAM.md。原版 check / 1762 tests / build 成功；Chrome 載入編輯器無 pageerror。實體 iPad、iPhone、Windows 尚未驗證。

## Phase 1
- check：0 errors / 0 warnings。
- 單元測試：1762 passed；預設語系預期已改為 zh-TW。
- build：成功。
- Chrome：繁中首頁載入、切換英文已實際觀察；新增／儲存後狀態測試仍待收斂，尚未標示通過。

## Phase 2
- check：0 errors / 0 warnings；183 test files、1764 tests passed；build 成功。
- Playwright + macOS Chrome：從首頁建立示範住宅、2D 畫布、3D WebGL context、回到 2D、reload 後面積及資料保留；pageerror = 0。
- 示範住宅室內淨面積 83.59 m² / 25.29 坪；陽台另計；兩間浴室資料測試通過。
- 原版 mm/cm/m 轉換與 Home Designer 坪換算測試通過。

## Phase 3
- check：0 errors / 0 warnings；184 files / 1768 tests passed；build 成功。
- Chrome 實際新增「測試橡木櫃」，設定 125 × 45 × 180 cm、NT$ 8,000，手動儲存、reload 後內容相符；CSV 下載成功；pageerror = 0。
- 版本驗證、無效價格／網址拒絕、CSV 公式注入防護及舊版專案相容單元測試通過。

## Phase 4
- check：0 errors / 0 warnings；1768 tests passed；build 成功。
- Chrome 實際新增單價 2000 × 數量 5、實際 9000 的油漆項目；沙發連動實際支出填 16000；reload 後實際合計 25000、預計 251975，與輸入相符。
- 預算 CSV 下載、總預算改為 1000 後顯示超支提醒均已實際驗證；pageerror = 0。

## Phase 5
- check：0 errors / 0 warnings；1768 tests passed；build 成功。
- Chrome：JSON 匯出再匯入，14 面牆、HomeDesigner version 1、家具與預算擴充內容一致；2D PNG、3D PNG、7 頁 A4 設計報告 PDF 下載成功。
- 此流程 pageerror = 0、外部 HTTP 請求 = 0。
- PDF 經 Poppler 渲染 7 頁並檢視：繁中可讀，2D／3D／面積／家具／預算內容存在；文字以影像保存，不可搜尋。


## Phase 6 — 最終實際驗證（2026-11-28）

| 檢查 | 實際結果 |
|---|---|
| 型別檢查 | 0 errors / 0 warnings |
| 既有與新增單元測試 | 184 files，1768 tests passed |
| Node 正式 build | 成功 |
| adapter-static Pages build | 根目錄及 /HomeDesigner 子路徑皆成功 |
| 上游核心瀏覽器回歸 | 4 tests passed（23.4 秒） |
| 繪製牆壁、放置門窗 | 實際滑鼠操作通過；門寬及窗臺修改後資料相符 |
| 家具放置、旋轉／翻轉與 Undo／Redo | 上游回歸通過；3D 放置保留 catalog identity |
| 家具尺寸 | 自訂 125 × 45 × 180 cm，儲存與 reload 後相符 |
| 2D／3D | 示範可切換，WebGL 畫布已渲染；reload 後格局與面積仍在 |
| 面積／坪數 | 室內淨面積 83.59 m² / 25.29 坪；陽台 5.27 m² / 1.59 坪另計 |
| 預算 | 工程與家具實際支出合計 25000，統計、超支提醒與 reload 驗證通過 |
| JSON | 完整備份再匯入後，格局與 HomeDesigner version 1 擴充資料一致 |
| PNG／CSV／PDF | 2D／3D PNG、家具／預算 CSV、7 頁 A4 設計報告實際下載成功；PDF 已渲染檢查 |
| 全螢幕 | Chrome 實際進入／離開成功 |
| 子路徑資源 | 18 個模型／材質均在 /HomeDesigner 下；無失敗回應 |
| 子路徑重新整理 | 編輯器及家具頁正常恢復 |
| 響應式 | Chrome 模擬 1024×768、390×844，無文件橫向溢出，3D 可渲染 |
| 最終 Console | console.error 0；pageerror 0；外部 HTTP 請求 0 |
| 安全啟停 | 重複啟動沿用同一 PID／instance；停止後埠關閉；另一開發伺服器未受影響 |
| VS Code | 官方 arm64 壓縮檔完整性及 macOS 簽章通過；官方 CLI 開啟專案命令成功 |

### 已知提醒與未驗證範圍

- 擷取 WebGL 截圖時，Chrome 軟體 GPU 出現 ReadPixels / GPU stall 效能警告；無 JavaScript 錯誤，影像輸出成功。
- 上游仍有大於 500 kB chunk、config.alias 與開發模式 replaceState deprecated 提醒；未為了清除提醒改動核心引擎。
- 沒有執行全部上游 browser／效能 benchmark；四項核心回歸不可等同完整跨瀏覽器認證。
- Windows、Safari、實體 iPad／iPhone、觸控多指手勢、所有第一人稱／光源／材質／底圖校正／GLB 組合未逐一實測，不標示 PASS。
- 專案庫複製／刪除確認等原功能保留，未在此階段逐項自動化驗證。
- 部分進階英文尚未本地化；新增管理頁英文切換未完整。PDF 為影像頁面，文字不可搜尋。
- GitHub Pages deployment has since succeeded; live verification is recorded below.

### 可重現性

- `npm run check`、`npm test`、`npm run build`、`npm run build:pages`。
- 本機啟動靜態伺服器於 4188 後，`npm run test:home-core`。
- `tooling/qa/` 保留示範、家具、預算、備份／匯出的 UI 操作腳本。
- 執行紀錄存於本機 `.runtime/qa/`，圖片及範例 PDF 在 `output/`；這些測試產物不納入 Git。


## GitHub Pages deployment verified: 2026-11-28

Published URL: https://jaz023.github.io/HomeDesigner/

Release commit: a2248bec1d51932894178535aa8a88df749b8356. Tree 737309359742e2de8d568218f87d1581e29311ea exactly matches local ceaf075. Actions run 46138224067 build and deploy succeeded: check, 184 test files / 1768 tests, build:pages passed. This result supersedes the earlier pending-login / pending-authorization notes above.

All four QA scripts passed against the live HTTPS site: 2D/3D WebGL demo, 25.29 ping, reload persistence, furniture size 125x45x180 cm / NT$8000 and CSV, budget edit / NT$25000 actual / overspend warning and CSV, JSON roundtrip / 2D PNG / 3D PNG / PDF downloads. No pageerror. Live smoke: homepage HTTP 200, 16 GLB/WebP resources loaded from this origin, 390px viewport had no horizontal overflow, no failed requests or offsite HTTP requests. Deep-link refresh returns HTTP404 and logs that network status before SPA restores the project successfully; this is the documented Pages fallback limitation.

Every device/browser has its own local project database. Transfer with JSON export/import; there is no automatic cross-device sync. Physical iOS and Windows remain untested. Full Web checks run 46138189406: build and two benchmarks passed; 18 browser shards are still in progress, not marked PASS. Actions emitted Node20 runtime deprecation warnings but ran successfully on Node24.

Publication: https://github.com/jaz023/HomeDesigner/actions/runs/46138224067 . Runtime evidence is retained in ignored output/deployed.
