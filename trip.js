/* =========================================================
 * 旅程データ —— 予定を追加するときはこのファイルだけ編集
 * type:
 *   train / metro / car / walk / flight : 移動（dep → arr）
 *     route: routes.js のキー（道路・徒歩の実ルート）  est: 目安の所要分  suggest: 提案ルート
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
          arr: { time: "11:25", place: "北京首都国際空港 T3", code: "PEK", en: "Beijing Capital", ll: [40.0530, 116.6105], tz: 8 }
        },
        {
          type: "car",
          line: "配車アプリ（DiDi など）",
          color: "#8a6d3b",
          route: "pek-hotel",
          dep: { place: "北京首都国際空港 T3", en: "PEK Terminal 3", ll: [40.0530, 116.6105], tz: 8 },
          arr: { time: "13:00", place: "西直門", en: "Xizhimen", ll: [39.9400, 116.3525], tz: 8 },
          note: "約30km。表示時間は渋滞なしの目安"
        },
        {
          type: "stay",
          tz: 8,
          tag: "チェックイン",
          place: "西直門のホテル",
          en: "Xizhimen",
          ll: [39.9400, 116.3525],
          color: "#a0674b"
        },
        {
          type: "walk",
          line: "徒歩",
          color: "#7a6c58",
          route: "hotel-xzm",
          dep: { time: "14:00", place: "ホテル", ll: [39.9400, 116.3525], tz: 8 },
          arr: { place: "西直門駅", en: "Xizhimen Sta.", ll: [39.93922, 116.34923], tz: 8 }
        },
        {
          type: "metro",
          line: "地下鉄 2号線",
          color: "#0065b3",
          est: 8,
          dep: { place: "西直門", en: "Xizhimen", ll: [39.93922, 116.34923], tz: 8 },
          arr: { place: "復興門", en: "Fuxingmen", ll: [39.90595, 116.35051], tz: 8 },
          path: [
            [39.93922, 116.34923],
            [39.93116, 116.34934], // 車公荘
            [39.92231, 116.35007], // 阜成門
            [39.90595, 116.35051]
          ],
          note: "内回り・3駅"
        },
        {
          type: "transfer",
          text: "復興門で 1号線 に乗り換え",
          ll: [39.90595, 116.35051]
        },
        {
          type: "metro",
          line: "地下鉄 1号線",
          color: "#c23a30",
          est: 7,
          dep: { place: "復興門", en: "Fuxingmen", ll: [39.90595, 116.35051], tz: 8 },
          arr: { place: "天安門東", en: "Tian'anmen East", ll: [39.90633, 116.39492], tz: 8 },
          path: [
            [39.90595, 116.35051],
            [39.90574, 116.36820], // 西単
            [39.90597, 116.38516], // 天安門西
            [39.90633, 116.39492]
          ],
          note: "東行き・3駅"
        },
        {
          type: "walk",
          line: "徒歩",
          color: "#7a6c58",
          route: "tame-museum",
          dep: { place: "天安門東駅", ll: [39.90633, 116.39492], tz: 8 },
          arr: { place: "中国国家博物館", ll: [39.9040, 116.3998], tz: 8 }
        },
        {
          type: "spot",
          tz: 8,
          tag: "見学",
          place: "中国国家博物館",
          en: "National Museum of China",
          note: "事前予約・パスポートが必要（最新情報を要確認）",
          ll: [39.9040, 116.3998],
          color: "#b5832a"
        },
        {
          type: "walk",
          line: "徒歩",
          color: "#7a6c58",
          route: "museum-sq",
          dep: { place: "中国国家博物館", ll: [39.9040, 116.3998], tz: 8 },
          arr: { time: "16:00", place: "天安門広場", ll: [39.9027, 116.3914], tz: 8 },
          note: "広場の入口で手荷物検査あり"
        },
        {
          type: "spot",
          tz: 8,
          tag: "見学",
          place: "天安門広場",
          en: "Tiananmen Square",
          ll: [39.9027, 116.3914],
          color: "#c0463a"
        },
        {
          type: "walk",
          line: "徒歩",
          color: "#7a6c58",
          route: "sq-qianmen",
          dep: { time: "18:00", place: "天安門広場", ll: [39.9027, 116.3914], tz: 8 },
          arr: { place: "前門駅", en: "Qianmen Sta.", ll: [39.89828, 116.39294], tz: 8 }
        },
        {
          type: "metro",
          line: "地下鉄 8号線",
          color: "#009b6b",
          est: 12,
          suggest: true,
          dep: { place: "前門", en: "Qianmen", ll: [39.89828, 116.39294], tz: 8 },
          arr: { place: "什刹海", en: "Shichahai", ll: [39.93595, 116.39006], tz: 8 },
          path: [
            [39.89828, 116.39294],
            [39.90695, 116.40528], // 王府井
            [39.91470, 116.40492], // 金魚胡同
            [39.92363, 116.40454], // 中国美術館
            [39.93164, 116.39669], // 南鑼鼓巷
            [39.93595, 116.39006]
          ],
          note: "北行き・乗り換えなし 5駅"
        },
        {
          type: "walk",
          line: "徒歩",
          color: "#7a6c58",
          route: "sch-nanmen",
          dep: { place: "什刹海駅", ll: [39.93595, 116.39006], tz: 8 },
          arr: { place: "南門涮肉 什刹海店", ll: [39.9357, 116.3859], tz: 8 }
        },
        {
          type: "food",
          tz: 8,
          tag: "夕食",
          place: "南門涮肉 什刹海店",
          en: "Nanmen Shuanrou",
          note: "羊肉のしゃぶしゃぶ（涮羊肉）",
          ll: [39.9357, 116.3859],
          color: "#7a5a9a"
        }
      ]
    }
  ]
};
