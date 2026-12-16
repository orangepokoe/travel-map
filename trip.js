/* =========================================================
 * 行程数据 —— 以后加行程只改这个文件
 * type: train | flight | transfer | spot | stay | walk
 * tz: 当地时区 (UTC+N)，用于跨时区计算航程时长
 * path: 地图上的折线经过点 [lat, lng]（可选，没有就直线）
 * ========================================================= */
window.TRIP = {
  title: "旅行手帐",
  subtitle: "Travel Journal · 2027",
  start: "2027-02-06",
  days: [
    {
      date: "2027-02-06",
      title: "大阪 → 北京",
      stamp: { top: "OSAKA", bottom: "BEIJING", mid: "KIX ✈ PEK" },
      items: [
        {
          type: "train",
          line: "JR 大阪环状线",
          color: "#d9573b",
          dep: { time: "05:31", place: "桃谷", en: "Momodani", ll: [34.6603, 135.5303], tz: 9 },
          arr: { place: "新今宫", en: "Shin-Imamiya", ll: [34.6505, 135.5012], tz: 9 },
          path: [
            [34.6603, 135.5303],
            [34.6478, 135.5233], // 寺田町
            [34.6466, 135.5136], // 天王寺
            [34.6505, 135.5012]
          ]
        },
        {
          type: "transfer",
          text: "新今宫 换乘 南海本线",
          ll: [34.6505, 135.5012]
        },
        {
          type: "train",
          line: "南海本线 · 机场急行",
          color: "#4f7f6a",
          dep: { place: "新今宫", en: "Shin-Imamiya", ll: [34.6505, 135.5012], tz: 9 },
          arr: { time: "06:28", place: "关西机场 T1", en: "Kansai Airport", ll: [34.4326, 135.2443], tz: 9 },
          path: [
            [34.6505, 135.5012],
            [34.6370, 135.4960], // 天下茶屋
            [34.5806, 135.4675], // 堺
            [34.5440, 135.4510], // 羽衣
            [34.4644, 135.3697], // 岸和田
            [34.4060, 135.3176], // 泉佐野
            [34.4105, 135.2970], // 临空城
            [34.4326, 135.2443]
          ]
        },
        {
          type: "flight",
          no: "CA162",
          airline: "中国国际航空",
          color: "#3f5f8a",
          dep: { time: "09:00", place: "关西国际机场", code: "KIX", en: "Kansai Intl.", ll: [34.4347, 135.2440], tz: 9 },
          arr: { time: "11:25", place: "北京首都国际机场", code: "PEK", en: "Beijing Capital", ll: [40.0799, 116.6031], tz: 8 }
        }
      ]
    }
  ]
};
