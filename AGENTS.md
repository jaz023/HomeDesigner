# Home Designer 開發規則

- 限本專案；不得向上游推送、讀取憑證或私人檔案。僅已明確授權發布至 jaz023/HomeDesigner 與其 GitHub Pages；其他對外發布須另獲授權。
- 保留 OpenPlan3D 引擎及 MIT／第三方授權。
- Node 24 + npm ci；內部尺寸為 cm、面積 m²，坪 = m² × 0.3025。
- 本機優先，不自動傳送住宅資料、圖片或分析事件。
- 介面採台灣繁體中文；新增文字應透過 i18n 管理。
- 每階段執行 check、test、build，記錄真實結果；未測試不得寫 PASS。
- JSON 匯入必須驗證；HomeDesigner 擴充資料需版本與舊版相容。
- 不執行破壞性 Git；不刪除既有檔案；不委派其他 agent。
