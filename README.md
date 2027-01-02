# 北海道滑雪地圖 Hokkaido Ski Map

![cover](src/cover.png)

**打開就能用 / Open the map: https://marcourageous.github.io/ski/**

**[使用說明](docs/guide.md) / [How to use it](docs/guide-en.md)**

我是 Marcus。這東西一開始只是做給我自己用的。

我在二世谷滑雪的時候，常常搞不清楚今天哪條纜車有開、夜滑到幾點、錯過接駁車要怎麼辦。官網不是沒有寫，是我站在雪地裡、戴著手套，真的找不到。後來乾脆自己做一個，打開就看得到，不用登入，也不用先研究半天。

免費、可以離線、24 種語言。Free, no login, works offline, 24 languages.

## 手寫看板 The Board

![A hand-drawn snow report on a hotel whiteboard, filled in by guests](src/whiteboard.webp)

靈感來自二世谷一家滑雪旅館的白板。上面沒有人填數字，住客就自己寫上「龍捲風等級」和「最高！！」。

我很喜歡那種感覺，所以數字補回來了，塗鴉也留著：風越大，圈圈越多；接近 0 度，雪花裡會多一滴水。

*Inspired by a whiteboard in a Niseko ski lodge. Nobody had filled in the numbers, so guests filled it with "tornado level" and 最高!! We brought the numbers back, and kept the doodles.*

設好「我的地點」，打開就先看到離你最近的雪場看板；沒設就先看地圖。數字只用雪場官方回報，官方沒寫的地方，我就老實寫「?」，不幫它編。

目前有 19 個看板：二世谷四區、留壽都、Kiroro、札幌國際、手稻、Onze、盤溪、藻岩山、富良野、Tomamu、Sahoro、神居、旭岳、黑岳、Mt. Racey 和函館七飯，左右滑就能換。

Set "My place" and the app opens on the board of your nearest ski area. Without it, the map comes first. Numbers come only from the official report; a blank stays a "?".

## 它到底能幹嘛

- **今天去哪滑**：哪個雪場有開、日場和夜滑到幾點。陣風 50 km/h 以上，我就不推薦你硬上，會改列附近比較有機會的雪場。
- **纜車有沒有開**：23 個雪場的官方逐條狀態，顏色和斑馬紋跟官網一樣。旭之丘和 Canmore 的官網沒有逐條狀態，我也沒辦法變出來。
- **怎麼回去**：二世谷四區的滑行、步行和接駁車路線，連最晚幾點要出發都寫給你。滑太開心忘記時間，至少不要回不了飯店。
- **其他會用到的**：找平花、找粉雪、雪票、教練、美食、緊急電話。站在雪地裡需要什麼，就按什麼。

## English

I'm Marcus. I first made this for myself, because standing in the snow with gloves on, trying to work out which lifts were running and when the last shuttle left, was not working for me.

It's a single-page map of 26 Hokkaido ski areas: official per-lift status for 23 of them, day and night closing times, run slopes, shuttle routes in Niseko, a powder forecast and who to call in an emergency. It runs on GitHub alone. No server or home computer is involved.

## 怎麼運作

```
各雪場官網 ──每 5 分鐘──▶ GitHub Actions ──▶ status 分支 ──▶ 手機
原始碼 main ──合併後────▶ 建置、測試 ────────▶ GitHub Pages ──▶ 手機
```

- 二世谷四區：在雪場時，手機每分鐘直接讀官方看板；在家看的是 GitHub 代讀的共用檔，人再多也不會塞爆雪場的看板。
- Kiroro、Sahoro、Mt. Racey、盤溪：共用檔太舊時，手機會直接讀官方看板。
- 超過 15 分鐘沒讀到的狀態不算數，我會寫「未確認」。不知道就是不知道，不要裝知道。
- 其他雪場的官網不允許別的網頁讀取，所以由 [`lift status`](.github/workflows/status.yml) 代讀。
- 風和雪的預報是 Open-Meteo，不是實測。預報說有粉雪，不代表你下去一定有。

## 自己跑

需要 Node 22、Python 3.13。

```bash
npm ci
pip install -r requirements.txt
npm run build        # 產生 dist/
npm test             # 全部檢查；npm test -- all 測每一種語言
python -m http.server -d dist 8000
```

Fork 之後要自己開 Pages 和狀態代讀，步驟在 [CONTRIBUTING.md](CONTRIBUTING.md)。

## 發現我寫錯了

時間、狀態、電話不對，拜託直接[開一張 issue](https://github.com/marcourageous/ski/issues/new/choose)告訴我。雪場的資訊會變，我一個人盯不完所有官網。

要改程式，先看 [CONTRIBUTING.md](CONTRIBUTING.md)。

## 隱私

這個專案沒有自己的伺服器，也不收集你的名字、位置、住處或行程。那些東西留在你自己的手機就好，不用交給我。

有三種情況，手機會直接問外部服務，內容不經過我們：搜尋地址時，把輸入的字送到國土地理院和 Photon；設了「我的地點」時，把座標送到 OSRM 算開車路線、送到 Open-Meteo 查當地預報。不設就不會送。

正式網站有匿名統計：開啟、功能、看了哪個雪場、語言、地區、版本、分享代號。可以在 App 裡關掉；瀏覽器要求不追蹤時預設不送。原始碼不含統計金鑰，fork 不會送出任何資料。

## 安全，先講清楚

這不是官方 App，也不是雪場或救難單位的產品。**山上一律以現場標誌和巡邏隊指示為準。** App 寫有開，現場拉繩就是沒開，不要跟繩子吵架。

禁區範圍、行走時間、坡度都是約略值。緊急電話只是告訴你打給誰，這個 App 不會通知任何人，也不能救人。

This is not an official app. On the mountain, always follow signs and ski patrol.

## 授權

- **程式**：[AGPL-3.0](LICENSE)。可以自由使用和修改；改過之後公開給人用，也要公開你的原始碼。
- **地圖資料**：© OpenStreetMap 貢獻者，[ODbL](https://opendatacommons.org/licenses/odbl/)。包括 `src/maps/`、`src/roads.json` 和 `out/data.json` 裡的雪道、纜車、道路和地點。
- **地形**：[AWS Terrain Tiles](https://registry.opendata.aws/terrain-tiles/)，來源標示見[這裡](https://github.com/tilezen/joerd/blob/master/docs/attribution.md)。
- **雪場的名稱、時間、票價和狀態**屬於各雪場，這裡只整理公開資訊並附上來源。
- **手寫字型**：Yusei Magic、LXGW Marker Gothic、Gaegu、Itim、Kalam、Playpen Sans Arabic 的子集，[SIL OFL 1.1](src/fonts/OFL.txt)。
