# GitHub Pages 部署準備

使用者已在後續訊息授權直接部署至 GitHub。目標帳號 jaz023；已完成網頁登入、建立公開 fork `jaz023/HomeDesigner`，並將 Pages Source 設為 GitHub Actions。尚未發布：Terminal 沒有 HTTPS 登入憑證，GitHub 連接器建立 tree 被回覆 403 Resource not accessible by integration；等待使用者重新授權寫入本倉庫及 workflow。不得將本機可用宣稱為遠端部署成功。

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

本機靜態版及子路徑瀏覽器驗證見 TEST_REPORT.md；實際 GitHub Pages hosting、HTTPS 分享連結及實體 iOS 裝置未部署／未測試。不可將本機測試當作實際部署成功。
