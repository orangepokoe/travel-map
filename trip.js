/* =========================================================
 * 旅程データ —— 予定を追加するときはこのファイルだけ編集
 * type:
 *   train / walk / flight : 移動（dep → arr）
 *   transfer              : 乗り換えメモ
 *   stay / spot / food    : 場所（time・place・ll）
 * tz : 現地のタイムゾーン（UTC+N）。時差をまたぐ所要時間の計算に使う
 * path : 地図上の経由点 [lat, lng]（省略すると直線）
 * ========================================================= */
window.TRIP = {
  title: "旅の手帳",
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
          line: "JR 大阪環状線",
          color: "#d9573b",
          dep: { time: "05:31", place: "桃谷", en: "Momodani", ll: [34.6603, 135.5303], tz: 9 },
          arr: { place: "新今宮", en: "Shin-Imamiya", ll: [34.6505, 135.5012], tz: 9 },
          path: [
            [34.6603, 135.5303],
            [34.6478, 135.5233], // 寺田町
            [34.6466, 135.5136], // 天王寺
            [34.6505, 135.5012]
          ]
        },
        {
          type: "transfer",
          text: "新今宮で 南海本線 に乗り換え",
          ll: [34.6505, 135.5012]
        },
        {
          type: "train",
          line: "南海本線・空港急行",
          color: "#4f7f6a",
          dep: { place: "新今宮", en: "Shin-Imamiya", ll: [34.6505, 135.5012], tz: 9 },
          arr: { time: "06:28", place: "関西空港 T1", en: "Kansai Airport", ll: [34.4326, 135.2443], tz: 9 },
          path: [
            [34.6505, 135.5012],
            [34.6370, 135.4960], // 天下茶屋
            [34.5806, 135.4675], // 堺
            [34.5440, 135.4510], // 羽衣
            [34.4644, 135.3697], // 岸和田
            [34.4060, 135.3176], // 泉佐野
            [34.4105, 135.2970], // りんくうタウン
            [34.4326, 135.2443]
          ]
        },
        {
          type: "flight",
          no: "CA162",
          airline: "中国国際航空",
          color: "#3f5f8a",
          dep: { time: "09:00", place: "関西国際空港", code: "KIX", en: "Kansai Intl.", ll: [34.4347, 135.2440], tz: 9 },
          arr: { time: "11:25", place: "北京首都国際空港", code: "PEK", en: "Beijing Capital", ll: [40.0799, 116.6031], tz: 8 }
        },
        {
          type: "stay",
          time: "13:00",
          tz: 8,
          tag: "チェックイン",
          place: "西直門のホテル",
          en: "Xizhimen",
          ll: [39.9405, 116.3555],
          color: "#a0674b"
        },
        {
          type: "spot",
          time: "14:00",
          tz: 8,
          tag: "見学",
          lead: "ホテルを出発",
          place: "中国国家博物館",
          en: "National Museum of China",
          ll: [39.9037, 116.3954],
          color: "#b5832a"
        },
        {
          type: "spot",
          time: "16:00",
          tz: 8,
          tag: "見学",
          place: "天安門広場",
          en: "Tiananmen Square",
          ll: [39.9027, 116.3914],
          color: "#c0463a"
        },
        {
          type: "food",
          time: "18:00",
          tz: 8,
          tag: "夕食",
          place: "南門涮肉",
          en: "Nanmen Shuanrou",
          note: "羊肉のしゃぶしゃぶ（涮羊肉）",
          ll: [39.9357, 116.3859], // 什刹海店（仮）
          color: "#7a5a9a"
        }
      ]
    }
  ]
};
