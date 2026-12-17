// 本月聯動月曆（顯示在「合作紀錄」最上方）
// 換月份：改 year、month，events 換成新月份的場次。網站只顯示這裡寫的那一個月。
//
// 每一場的欄位：
//   date       必填，"YYYY-MM-DD"，一天只能放一場
//   time       必填，24 小時制 "HH:MM"，台灣時間
//   name       必填，主播名稱
//   platforms  開台平台，["youtube"]（預設，不顯示記號）、["twitch"]、["youtube", "twitch"]
//   links      選填，主播頻道網址 { youtube: "...", twitch: "..." }
//              名稱會連到 YouTube（沒有就連 Twitch），平台記號也能點到對應的頻道
//   period     選填，時間前面的「午／晚」，省略時自動判斷（12–17 點午，18 點起晚）
//   nameParts  選填，手動指定名稱怎麼斷行，例如 ["Mischeif Ch.", "蜜絲雪芙"]
//   tightName  選填，搭配 nameParts，段與段之間不留空白（原名中間沒有空格時用）
//
// 排定一場新聯動時，記得到 data/schedule.js 把那個時段改成不可約。
// 要發社群公告的圖：bash tools/export-calendar.sh → exports/YYYY-MM-collab-calendar.png
window.COLLAB_CALENDAR = {
  year: 2026,
  month: 12,
  events: [
    {
      date: "2026-12-05",
      time: "21:00",
      name: "Mischeif Ch. 蜜絲雪芙",
      nameParts: ["Mischeif Ch.", "蜜絲雪芙"],
      platforms: ["youtube"],
      links: { youtube: "https://www.youtube.com/@MischeifFu" },
    },
    {
      date: "2026-12-16",
      time: "15:00",
      name: "Relive_咲鼠 Sparky",
      nameParts: ["Relive_咲鼠", "Sparky"],
      platforms: ["youtube"],
      links: { youtube: "https://www.youtube.com/@Relive_Sparky" },
    },
    {
      date: "2026-12-17",
      time: "19:00",
      name: "芙森芙蕾亞 Ch.",
      platforms: ["youtube", "twitch"],
      links: {
        youtube: "https://www.youtube.com/@%E8%8A%99%E6%A3%AE%E8%8A%99%E8%95%BE%E4%BA%9E",
        twitch: "https://www.twitch.tv/crush_freya_",
      },
    },
    {
      date: "2026-12-27",
      time: "17:00",
      name: "HanaSaki ch. 花咲",
      platforms: ["youtube"],
      links: { youtube: "https://www.youtube.com/@HanaSakiCh" },
    },
    {
      date: "2026-12-30",
      time: "21:00",
      name: "Shigi西奇 ch.",
      nameParts: ["Shigi西奇", "ch."],
      platforms: ["youtube"],
      links: { youtube: "https://www.youtube.com/@shigipuhaha" },
    },
  ],
};
