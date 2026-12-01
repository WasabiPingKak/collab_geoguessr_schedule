# GeoGuessr 聯動企劃網站

🔗 **網站：https://wasabipingkak.github.io/collab_geoguessr_schedule/**

《今天開始當地理偵探》GeoGuessr Vtuber 聯動企劃的靜態網站，部署在 GitHub Pages。

三個分頁（網址可以直接帶 hash 分享）：

| 分頁 | 網址 |
|---|---|
| 企劃說明 | `#plan` |
| 合作紀錄 | `#collabs` |
| 可約時間 | `#calendar` |

## 檔案結構

```
index.html          企劃內文與頁面骨架
assets/style.css    樣式
assets/app.js       分頁切換、影片預覽、月曆繪製
data/collabs.js     ← 合作紀錄清單
data/schedule.js    ← 可約時間設定
data/calendar.js    ← 本月聯動月曆
tools/              聯動月曆輸出成 PNG 的腳本
```

日常更新只需要動 `data/` 底下的檔案。

## 新增合作紀錄

在 `data/collabs.js` 加一筆（YouTube）：

```js
{
  date: "2026-12-05",            // 直播日期（台灣時間）
  name: "頻道名稱",
  channel: "https://www.youtube.com/@xxx",
  videoId: "XXXXXXXXXXX",        // youtube.com/watch?v= 後面那串
  title: "直播標題",
},
```

順序不用管，網站會自動把最新的排最上面，並標上「最新」。

Twitch 存檔另外加上 `platform: "twitch"` 與 `thumbnail`（縮圖網址），`videoId` 填
`twitch.tv/videos/` 後面的數字。卡片會自動附上「備份到 YouTube 後會換連結」的說明。
Twitch 播放器只能在網站網域下嵌入，直接開本機檔案時會改成另開 Twitch 分頁。

## 標記不可約的時段

在 `data/schedule.js` 的 `unavailable` 加上日期：

```js
unavailable: {
  "2026-12-05": "all",          // 整天不可約
  "2026-12-06": ["evening"],    // 晚上不可約
  "2026-12-07": ["afternoon"],  // 下午不可約
},
```

- 被約走、私人行程、其他原因都一樣寫進 `unavailable`，網站上一律只顯示「不可約」
- 這個檔案是公開的，**不要寫原因或對象**（包含註解）
- `months`：開放的月份，開放下個月時加上 `"2027-01"` 並補上對應的 `unavailable`
- 已經過去的日期會自動變灰，月份整個過完就會自動隱藏

## 輸出聯動月曆圖片（發社群公告用）

改完 `data/calendar.js` 後，在 repo 根目錄用 Git Bash 執行：

```bash
bash tools/export-calendar.sh
# → exports/2026-12-collab-calendar.png（1920×1080）
```

- 用本機的 Edge（沒有就用 Chrome）無頭模式截圖，字型從 Google Fonts 載入，需要連網
- 同月份重跑會覆蓋舊圖，`exports/` 不進版控

## 本機預覽

```bash
python -m http.server 8000
# 打開 http://localhost:8000
```

## 部署

GitHub repo → Settings → Pages → Source 選 `Deploy from a branch`，Branch 選 `main` / `(root)`。
