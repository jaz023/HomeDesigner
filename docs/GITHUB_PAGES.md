# GitHub Pages 部署準備

Published and verified: https://jaz023.github.io/HomeDesigner/ . See the latest verification section below; authorization is working and Pages deployment succeeded.

## 架構

- SvelteKit 3 + 官方 `@sveltejs/adapter-static` 4.0.1。
- `npm run build:pages` 產生 `build-pages/`，含 `index.html`、SPA `404.html`、`.nojekyll` 及所有模型／材質。
- `HOME_DESIGNER_BASE=/HomeDesigner npm run build:pages` 支援專案子路徑；Windows PowerShell 可先設定 `$env:HOME_DESIGNER_BASE='/HomeDesigner'`。
- 路由連結使用 `$app/paths.resolve`，模型／材質使用 `$app/paths.asset`。favicon 使用 `%sveltekit.assets%`。
- GitHub Pages 深層網址重新整理時回傳 404 fallback，由瀏覽器接管路由；畫面可恢復，但 HTTP 狀態仍是 GitHub 的 404。首頁不受影響。
- 3D 使用本地打包 Three.js、GLB 與 WebP；未新增必須後端執行的 Web Worker。上游另有 render-lab 路由，非免費核心的必要服務。
- IndexedDB 在 HTTPS／localhost 的現代瀏覽器運作，資料屬該 origin；從 localhost 移轉到 Pages 要先 JSON 匯出再匯入。

## 後端功能處理

靜態輸出不包含 `/api/*`、`/agent-bridge/*`、`/mcp` 的 Node 後端。格局、家具、預算、儲存及匯出都使用本機替代方案。使用 JSON／專案 ZIP 交換，不使用雲端分享。analytics 預設不載入。

## 日後手動部署

1. 在自己管理的 repository 上準備本分支，保留 LICENSE 與第三方聲明。
2. repository Settings → Pages 選 GitHub Actions。
3. 手動執行 `Home Designer - manual Pages deployment`。
4. workflow 依 repository 名稱設定 base path，執行 npm ci／check／test／build:pages，再上傳 Pages artifact。
5. 若使用 `<owner>.github.io` 根站台或自訂網域，將 workflow 的 HOME_DESIGNER_BASE 改為空字串後重新建置。

這份 workflow 只有 `workflow_dispatch`，不會因本機 commit 或一般 push 自動發布。`.github/workflows/ci.yml` 是原版保留的廣泛測試流程，與 Pages 發布分開。

## 驗證界線

GitHub Pages HTTPS hosting has now been deployed and verified. See TEST_REPORT.md and the latest verification below. Physical iOS devices remain untested.


## GitHub Pages deployment verified: 2026-11-28

Published URL: https://jaz023.github.io/HomeDesigner/

Release commit: a2248bec1d51932894178535aa8a88df749b8356. Tree 737309359742e2de8d568218f87d1581e29311ea exactly matches local ceaf075. Actions run 46138224067 build and deploy succeeded: check, 184 test files / 1768 tests, build:pages passed. This result supersedes the earlier pending-login / pending-authorization notes above.

All four QA scripts passed against the live HTTPS site: 2D/3D WebGL demo, 25.29 ping, reload persistence, furniture size 125x45x180 cm / NT$8000 and CSV, budget edit / NT$25000 actual / overspend warning and CSV, JSON roundtrip / 2D PNG / 3D PNG / PDF downloads. No pageerror. Live smoke: homepage HTTP 200, 16 GLB/WebP resources loaded from this origin, 390px viewport had no horizontal overflow, no failed requests or offsite HTTP requests. Deep-link refresh returns HTTP404 and logs that network status before SPA restores the project successfully; this is the documented Pages fallback limitation.

Every device/browser has its own local project database. Transfer with JSON export/import; there is no automatic cross-device sync. Physical iOS and Windows remain untested. Full Web checks run 46138189406: build and two benchmarks passed; 18 browser shards are still in progress, not marked PASS. Actions emitted Node20 runtime deprecation warnings but ran successfully on Node24.

Publication: https://github.com/jaz023/HomeDesigner/actions/runs/46138224067 . Runtime evidence is retained in ignored output/deployed.
