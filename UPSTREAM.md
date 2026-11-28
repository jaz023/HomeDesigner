# OpenPlan3D 上游基準

來源：https://github.com/laanlabs/openPlan3D
Commit：ec71074f872e98a0b1d0832966707ab7c2f22dfe
分支：homedesigner/v1-local-first
授權：MIT，保留原 LICENSE、MODEL_SOURCES.md、static 及 docs 中各項授權。
內部長度：公分（cm）；房間面積：平方公尺（m²）。
原版要求 Node 24、npm ci；沿用 package-lock.json。
原版使用 SvelteKit 3 / Svelte 5 / Three.js / IndexedDB / adapter-node。
後端 API 用於選用的雲端分享、AI bridge，核心編輯與 IndexedDB 不需後端。

## 修改前驗證（2026-11-28）
- Node v24.22.3，npm 11.11.0，macOS arm64。
- npm ci 成功，audit 0 vulnerabilities。
- npm run check：0 errors / 0 warnings。
- npm test：1762 passed。
- npm run build：成功，既有大 chunk 與 alias deprecated 提醒。
- Chrome / Playwright 開啟 /editor：儲存按鈕與 canvas 存在；pageerror 0。
- 完整瀏覽器回歸套件尚未執行，不能視為所有核心功能驗證通過。
