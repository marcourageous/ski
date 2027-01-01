# 維護手冊

## 收到 PR

1. 看 `check` 有沒有綠燈。沒過就請對方看紀錄，不用自己先試。
2. 先看這幾個地方，它們影響最大：
   - `.github/`、`package.json`、`requirements.txt`：會不會多執行別的東西。第一次投稿的人，要你按「Approve and run」才會跑，先看完這些檔案再按。
   - `collector/`：是不是只讀官方網站。
   - `src/stat.js`、`src/rescue.js`、`src/place.js`：有沒有多送資料、有沒有動到求救。
3. 資料類的 PR，打開附的官網連結對一次。
4. 想看畫面：PR 的 Actions 執行頁下載 `github-pages`，解壓縮後用 `python -m http.server` 打開。
5. 用 **Squash and merge**。合併就會上線，約 3 分鐘。

## 上線後出問題

在那個 PR 按 **Revert**，合併還原的 PR，網站會回到前一版。不用動電腦。

## 每 5 分鐘的代讀

- 一次跑完會叫下一次，中間由 `status-timer` 等 4 分鐘。日本時間 6:00–22:00、11 月到 5 月。
- 22:00–6:00 不讀雪場，只由 `status-night` 每 30 分鐘接續一次，早上 6:00–6:30 自己開始讀。
- 停了的話，排程會重新接上，但 GitHub 的排程可能晚幾小時。急的話到 Actions → `lift status` → Run workflow。
- 某個雪場一整天讀不到，會自動開一張 issue；恢復後自動關閉。

## 每季開始前（11 月）

- [ ] 用手動執行確認 `lift status` 還開著。
- [ ] 逐一打開官網，看纜車狀態的寫法有沒有變。
- [ ] `lift status` 的紀錄裡 `noWx` 是讀不到雪況的雪場。官網改版的話，改 `collector/collect.mjs` 的 `W`，樣本加進 `src/test_collect.mjs`。
- [ ] 重查 `src/hours.json`、`src/regions.json` 的營業期間、`src/tickets.json`。
- [ ] 看一遍 `docs/guide.md` 和 `docs/guide-en.md`，跟 App 對得上嗎；按鈕改名要一起改。
- [ ] 重查接駁車時刻表、二世谷四區緊急電話。
- [ ] 執行 `python src/places.py` 重抓飯店和車站名單；有人回報找不到的中文說法，加進 `src/place_words.json`。

## 發新版

改 `package.json` 的 `version`，在 `CHANGELOG.md` 最上面加一段，合併。
