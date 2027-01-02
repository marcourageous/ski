# 雪場看板 Yukiban — 北海道滑雪地圖

![cover](src/cover.png)

**打開就能用 / Open the map: https://marcourageous.github.io/yukiban/**

**[使用說明](docs/guide.md) / [How to use it](docs/guide-en.md)**

這個地圖是整理來分享給大家用的。

北海道雪場的資訊散在各個官網，出發前要查今天哪裡有開、纜車狀態、夜滑時間、接駁車和天氣，常常要開很多頁面慢慢對。我把這些有用的資訊整理在同一個地方，希望大家行前準備的時候輕鬆一點，到了雪場也比較安心。

免費、可以離線、24 種語言。Free, no login, works offline, 24 languages.

## 手寫看板 The Board

![A hand-drawn snow report on a hotel whiteboard, filled in by guests](src/whiteboard.webp)

靈感來自二世谷一家滑雪旅館的白板。上面沒有人填數字，住客就自己寫上「龍捲風等級」和「最高！！」。

我很喜歡那種感覺，所以把數字補回來，塗鴉也留著：風越大，圈圈越多；接近 0 度，雪花裡會多一滴水。

*Inspired by a whiteboard in a Niseko ski lodge. Nobody had filled in the numbers, so guests filled it with "tornado level" and 最高!! We brought the numbers back, and kept the doodles.*

設好「我的地點」，打開就先看到離你最近的雪場看板；沒設就先看地圖。數字只用雪場官方回報，官方沒寫的地方，就寫「?」，不自己猜。

目前有 19 個看板：二世谷四區、留壽都、Kiroro、札幌國際、手稻、Onze、盤溪、藻岩山、富良野、Tomamu、Sahoro、神居、旭岳、黑岳、Mt. Racey 和函館七飯，左右滑就能換。

Set "My place" and the app opens on the board of your nearest ski area. Without it, the map comes first. Numbers come only from the official report; a blank stays a "?".

## 重點功能

### 出門前，先決定去哪

- **手寫看板**：積雪、氣溫、風、雪質，一眼看完。數字來自雪場官方回報，沒寫的就留「?」。
- **去哪滑**：今天哪座雪場有開、日場和夜滑到幾點。遇到暴風雪或陣風 50 km/h 以上的天氣，會提醒你，並列出附近可以考慮的替代雪場，方便行前調整計畫。
- **找粉雪**：哪裡新雪比較多，幫助決定今天往哪邊走。
- **行程表**：把幾天的安排排好，截圖帶著走。
- **雪票和教練**：一日券多少錢、怎麼買，也能找會說中文的教練。
- **第一次滑雪**：不知道從哪開始的人，先看這裡。

### 到了雪場，看現在的狀況

- **纜車和雪道**：23 個雪場的官方逐條纜車狀態，顏色跟官網一樣；雪道有難度、平均坡度和最陡坡度。禁區目前只標了二世谷的兩處，範圍是約略的，其他雪場看現場標示。旭之丘和 Canmore 的官網沒有逐條狀態。
- **狀態有多新**：二世谷在雪場時每分鐘直接讀官方看板；超過 15 分鐘沒讀到，就寫「未確認」，不拿舊資料裝即時。
- **怎麼回去**：二世谷四區的滑行、步行和接駁車路線，也會寫最晚幾點要出發。
- **現場需要的**：廁所、美食、休息逛逛、接駁車、即時影像，還有找平花適合的雪道。
- **離線也能看**：打開過的雪場地圖會存在手機裡，山上沒網路也能看；即時狀態需要網路。可以加到手機桌面，也有大字模式，戴手套比較好按。

### 萬一走丟或出事

- **緊急電話**：受傷打 119，迷路或受困打 110，有官方電話的雪場也可以直接打巡邏隊。只列官方公布的號碼，找不到的雪場會老實說，並請你打 119。
- **傳座標給朋友**：緊急頁面會顯示你的座標和定位時間，可以把位置傳給朋友，讓朋友知道你在哪裡；打電話求助時，也可以把座標唸給對方聽。
- **先講清楚**：這個地圖不會通知任何人，也不能救人。傳位置給朋友不是求救，真的出事請先打 119 或 110。

## English

This map brings useful Hokkaido ski information together in one place, so it's easier to prepare before a trip and easier to check conditions when you arrive.

It's a single-page map of 26 Hokkaido ski areas: official per-lift status for 23 of them, day and night closing times, run slopes, shuttle routes in Niseko, a powder forecast and who to call in an emergency. It runs on GitHub, with no server of our own.

- **Before you go**: which areas are open today and until when, where the fresh snow is, ticket prices, and a simple plan you can screenshot. When gusts of 50 km/h or more are forecast, it suggests other areas nearby.
- **At the resort**: lifts in the same colours as the official site, run steepness, toilets, food, shuttles and live cameras. If a status hasn't been read for over 15 minutes, it says so instead of showing old news as live.
- **If something goes wrong**: call 119 if you're injured, 110 if you're lost or stranded. The page lists ski patrol numbers only where the resort publishes one, and shows your coordinates so you can read them out. **The map does not alert anyone. Sending your location to a friend is not a call for help.**

Spotted a wrong time, status or phone number? [Open an issue](https://github.com/marcourageous/yukiban/issues/new/choose) and we'll fix it together.

## 怎麼運作

```
各雪場官網 ──每 5 分鐘──▶ GitHub Actions ──▶ status 分支 ──▶ 手機
原始碼 main ──合併後────▶ 建置、測試 ────────▶ GitHub Pages ──▶ 手機
```

- 二世谷四區：在雪場時，手機每分鐘直接讀官方看板；在家看的是 GitHub 代讀的共用檔，人再多也不會塞爆雪場的看板。
- Kiroro、Sahoro、Mt. Racey、盤溪：共用檔太舊時，手機會直接讀官方看板。
- 超過 15 分鐘沒讀到的狀態不算數，會寫「未確認」。
- 其他雪場的官網不允許別的網頁讀取，所以由 [`lift status`](.github/workflows/status.yml) 代讀。
- 風和雪的預報是 Open-Meteo，不是實測，出發前可以參考，到了現場還是要看實際天氣。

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

## 一起把資訊補好

如果發現時間、狀態或電話不對，歡迎[開一張 issue](https://github.com/marcourageous/yukiban/issues/new/choose)告訴我。雪場資訊會變，大家一起更新，這個地圖才會一直有用。

要改程式，先看 [CONTRIBUTING.md](CONTRIBUTING.md)。

## 隱私

這個專案沒有自己的伺服器，也不收集你的名字、位置、住處或行程，這些只存在你自己的手機。把座標傳給朋友，是你自己按下分享時才會傳出去。

有三種情況，手機會直接問外部服務，內容不經過我們：搜尋地址時，把輸入的字送到國土地理院和 Photon；設了「我的地點」時，把座標送到 OSRM 算開車路線、送到 Open-Meteo 查當地預報。不設就不會送。

正式網站有匿名統計：開啟、功能、看了哪個雪場、語言、地區、版本、分享代號。可以在 App 裡關掉；瀏覽器要求不追蹤時預設不送。原始碼不含統計金鑰，fork 不會送出任何資料。

## 安全

這不是官方 App，也不是雪場或救難單位的產品。**山上一律以現場標誌和巡邏隊指示為準。**

禁區範圍、行走時間、坡度都是約略值。緊急電話只是告訴你打給誰，這個 App 不會通知任何人，也不能救人。

This is not an official app. On the mountain, always follow signs and ski patrol.

## 授權

- **程式**：[AGPL-3.0](LICENSE)。可以自由使用和修改；改過之後公開給人用，也要公開你的原始碼。
- **地圖資料**：© OpenStreetMap 貢獻者，[ODbL](https://opendatacommons.org/licenses/odbl/)。包括 `src/maps/`、`src/roads.json` 和 `out/data.json` 裡的雪道、纜車、道路和地點。
- **地形**：[AWS Terrain Tiles](https://registry.opendata.aws/terrain-tiles/)，來源標示見[這裡](https://github.com/tilezen/joerd/blob/master/docs/attribution.md)。
- **雪場的名稱、時間、票價和狀態**屬於各雪場，這裡只整理公開資訊並附上來源。
- **手寫字型**：Yusei Magic、LXGW Marker Gothic、Gaegu、Itim、Kalam、Playpen Sans Arabic 的子集，[SIL OFL 1.1](src/fonts/OFL.txt)。
