# 開發紀錄

## Phase 0 — 2026-11-28
完成來源、MIT、commit、架構、工具、cm/m² 單位及修改前檢查。詳見 UPSTREAM.md。未修改引擎。

## Phase 1
Home Designer 品牌、台灣繁中預設語系（284 個主介面詞條；進階文字仍回退英文）、英文切換、米白／灰綠樣式；沿用既有 IndexedDB 專案管理。Analytics 改為明確 opt-in，預設關閉。

## Phase 2
沿用 2D 引擎、3D viewer、cm/mm/m 輸入；面積另顯示坪。新增室內淨面積工具列、明確 2D 編輯／3D 預覽切換、三房兩廳合成示範。淨面積使用上游 interiorRoomArea，陽台 outdoor 另計。

## Phase 3
新增可擴充家具 metadata、分類、品牌／型號／尺寸／材質／數量／網址／單價，資料寫入同一 Project，透過原 IndexedDB 自動儲存。家具清單可新增既有程序模型為基礎的自訂家具、編輯尺寸同步 2D／3D、匯出 CSV。新增 HomeDesigner version=1 驗證；舊上游檔不需擴充資料亦可讀。Phase 2 發現全域 formatArea 影響舊 PDF 文字測試，改只在面積 UI 追加坪數，保留舊匯出格式。

## Phase 4
獨立 /budget 頁面、14 個預設類別、總預算／預估／實際／餘額／超支提醒、類別比例、房間統計、家具清單即時連動與實際支出記錄、CSV。與格局共用單一版本化 Project 及 IndexedDB 自動儲存，避免兩份資料失去同步。示範含明確標示的合成估價。

## Phase 5
沿用完整 JSON 備份／驗證匯入，HomeDesigner 擴充隨專案備份。新增本機設計報告 PDF，包含日期、2D 完整格局、3D 截圖、淨面積與坪數、家具與預算。沿用上游畫圖函式，新增可回傳 PNG 的 sink，原下載行為不變。中文報告使用系統字型繪製高解析頁面，無外部字型請求；PDF 文字為影像、不可搜尋。家具及預算 CSV 帶 UTF-8 BOM 與公式防護。

## Phase 6
新增 adapter-static 4.0.1、build:pages、可設定 base path、SPA 404 fallback 與 .nojekyll。保留 node build 及上游核心，靜態版不提供後端雲端分享／agent bridge。新增僅監聽 127.0.0.1 的靜態伺服器、instance 比對的安全啟停（不使用 killall 或 pkill）、本機工具啟動腳本、手動 GitHub Actions 部署設定。實際遠端部署未執行。


### Phase 6 驗證結果

最終 check 0/0、1768 tests passed、Node／Pages build 成功；純靜態版本 4 項核心 browser tests passed。完成子路徑、模型路徑、響應式、全螢幕、Console 與啟停驗證，詳見 TEST_REPORT。新增原始碼已使用 Prettier／Svelte plugin 排版，保留完整未壓縮來源。正式本機服務保留在 127.0.0.1:5173；獨立 Chrome 視窗顯示示範住宅，VS Code 官方 CLI 已開啟專案。

### GitHub 部署 — 使用者後續授權

使用者已明確要求直接部署至 GitHub，取代最初僅準備、不發布的限制。已確認連線帳號 jaz023；HomeDesigner 尚不存在，連接器沒有建立 repository／Pages 設定能力。已開啟 GitHub 建立頁，但網頁需要登入。等待使用者在瀏覽器登入，不讀取密碼、Token 或 SSH Key。上游 origin 的 push URL 保持 DISABLED。

## GitHub 部署進度

使用者已完成 GitHub 網頁登入。已建立 jaz023/HomeDesigner 公開 fork，Pages 使用 GitHub Actions。靜態 adapter 設定與 configure-pages@v5 已提交（5dcee1c）。Terminal push 無登入憑證；連接器 create_tree（包含及不包含 workflow 皆測試）回覆 403 Resource not accessible by integration，沒有更新遠端 main。等待重新授權後上傳、執行 workflow 並驗證公開站台；目前不得標記部署 PASS。


## GitHub Pages deployment verified: 2026-11-28

Published URL: https://jaz023.github.io/HomeDesigner/

Release commit: a2248bec1d51932894178535aa8a88df749b8356. Tree 737309359742e2de8d568218f87d1581e29311ea exactly matches local ceaf075. Actions run 46138224067 build and deploy succeeded: check, 184 test files / 1768 tests, build:pages passed. This result supersedes the earlier pending-login / pending-authorization notes above.

All four QA scripts passed against the live HTTPS site: 2D/3D WebGL demo, 25.29 ping, reload persistence, furniture size 125x45x180 cm / NT$8000 and CSV, budget edit / NT$25000 actual / overspend warning and CSV, JSON roundtrip / 2D PNG / 3D PNG / PDF downloads. No pageerror. Live smoke: homepage HTTP 200, 16 GLB/WebP resources loaded from this origin, 390px viewport had no horizontal overflow, no failed requests or offsite HTTP requests. Deep-link refresh returns HTTP404 and logs that network status before SPA restores the project successfully; this is the documented Pages fallback limitation.

Every device/browser has its own local project database. Transfer with JSON export/import; there is no automatic cross-device sync. Physical iOS and Windows remain untested. Full Web checks run 46138189406: build and two benchmarks passed; 18 browser shards are still in progress, not marked PASS. Actions emitted Node20 runtime deprecation warnings but ran successfully on Node24.

Publication: https://github.com/jaz023/HomeDesigner/actions/runs/46138224067 . Runtime evidence is retained in ignored output/deployed.
