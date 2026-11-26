// 已合作影片清單
// 新增一場：複製一個 { ... } 區塊，填上日期（台灣時間）與 YouTube 影片 ID 即可。
// 順序不重要，網站會自動把最新的排在最上面。
//
// Twitch 存檔：加上 platform: "twitch"，videoId 填 twitch.tv/videos/ 後面的數字，
// thumbnail 填縮圖網址。主播備份到 YouTube 後，拿掉 platform 和 thumbnail，
// videoId 換成 YouTube 的影片 ID 即可。
window.COLLABS = [
  {
    date: "2026-11-23",
    name: "可樂月月 ColaMoon Ch.",
    channel: "https://www.youtube.com/@colamoonie",
    videoId: "1SWk7OrbPGY",
    title: "【Geoguessr】11/23 學會了以後就是一隻成熟的偵查犬🐶ft. @PingKak山葵冰角 | 可樂月月 ColaMoon",
  },
  {
    date: "2026-11-22",
    name: "Daidai Yoake 夜明橙",
    channel: "https://www.twitch.tv/daidai_yoake",
    platform: "twitch",
    videoId: "2937262269",
    thumbnail:
      "https://static-cdn.jtvnw.net/cf_vods/d3vd9lfkzbru3h/f11b1ef6316be53f1e6e_daidai_yoake_316747228401_1795352411//thumb/thumb0-640x360.jpg",
    title: "路痴挑戰 - GeoGuessr ft. @wasabi_pingkak (CN)",
  },
  {
    date: "2026-11-19",
    name: "余夢披曼☆(よむピーマンYomuPiiman)",
    channel: "https://www.youtube.com/@YomuPiiman",
    videoId: "66Kan4bY5lc",
    title:
      "【Geoguessr】不會看地圖的V挑戰從基礎開始玩 Ft. 山葵冰角 (初見大歓迎  Feel free to leave comments in your language)#vtuber #台V",
  },
  {
    date: "2026-11-16",
    name: "Adelie•Yugo Ch. 阿德利•悠果",
    channel: "https://www.youtube.com/@AdelieYugo",
    videoId: "VgWPpFK6sF8",
    title: "【聯動企劃】初次體驗當地理偵探！由熟練V朋朋來幫鵝長腦子！ft. PingKak 山葵冰角【GeoGuessr】",
  },
];
