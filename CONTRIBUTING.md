# 一起改 / Contributing

歡迎 issue 和 PR，中文、英文、日文都可以。Issues and pull requests are welcome in Chinese, English or Japanese.

## 流程

1. Fork，開一個分支。一個 PR 只做一件事。
2. `npm run build && npm test`。
3. 開 PR。GitHub 會自動建置，並測 26 個雪場和每一種語言，過了才能合併。
4. 合併到 `main` 之後，網站約 3 分鐘內自動更新。

## 檔案在哪

| 要改什麼 | 檔案 |
|---|---|
| 日場、夜滑時間 | `src/hours.json` |
| 官網纜車狀態的讀法 | `collector/collect.mjs`，測試在 `src/test_collect.mjs` |
| 官網名稱對到地圖上的線 | `src/liftlink.json` |
| 雪場清單、營業期間、車程 | `src/regions.json` |
| 雪票 | `src/tickets.json` |
| 平花玩家推薦 | `src/gt.py`，改完執行一次產生 `gt.json` |
| 去哪滑的判斷 | `src/go.js`、`src/hours.js` |
| 雪場地圖和動畫 | `src/resort.js`、`src/board.js` |
| 二世谷地圖和路線 | `src/template.html`、`src/journey.js` |
| 地標 | `src/poi.json` 和 `out/data.json` 都要改 |

## 規則

- **資料要有來源。** PR 裡附上官網連結和查看日期。官網沒寫就寫沒有，不要猜。
- **不認得的狀態是錯誤，不是停駛。** 讀官網時遇到沒看過的字，要報錯。
- **預報要寫明是預報。** 官方狀態和預報不能混在一起。
- 陣風 50 km/h 以上不推薦。平花練習段要超過 8°、連續 200 公尺以上，而且有平花玩家推薦並附來源。
- 不預設使用者住哪家飯店。沒設「我的地點」時，從 Welcome Center 算。
- 畫面用手機尺寸檢查（390 × 780）。動畫要看得到，也要尊重「減少動態效果」。
- 不要放金鑰、個人資料、私人位置。測試不要用真實的求救電話或聯絡人。
- 不繞過官網的防護或驗證碼。

## 中文和翻譯

程式裡直接寫中文，建置時會抽成編號。

1. `python src/i18n_source.py` 列出缺英文的句子，補進 `src/i18n/en.txt`（介面）或 `en_data.txt`（資料），再執行一次。
2. 其他語言放 `src/i18n/xx.json`。缺的句子會先顯示英文，所以沒有翻譯也可以開 PR。
3. 改了手寫看板的字，要重做字型：照 `src/fonts.py` 開頭的說明執行。測試會抓缺字。
4. 有相容 OpenAI 格式的模型時，可以設 `LLM_URL` 後執行 `python src/i18n_translate.py 900 ko de`。

## 開自己的一份

1. Settings → Pages → Source 選 **GitHub Actions**。
2. Settings → Environments 新增 `status-timer`，**Wait timer 設 4 分鐘**。再新增 `status-night`，**Wait timer 設 30 分鐘**。沒設的話，代讀只會照排程跑，不會自己接續，早上也可能晚幾小時才開始。
3. Actions 頁啟用 workflow，手動執行一次 `lift status`。網頁會自動讀你自己那份狀態。
4. `src/template.html` 裡的分享網址、原始碼連結改成你的。

統計預設不送。要用自己的 PostHog，設 repository variable `STATS_KEY`，並改 `src/stat.js` 的 `PH.h`。
