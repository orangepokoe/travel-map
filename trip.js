/* =========================================================
 * 旅程データ —— 予定を追加するときはこのファイルだけ編集
 * type:
 *   train / metro / car / walk / flight / stroll / ropeway : 移動（dep → arr）
 *     route: routes.js のキー（道路・徒歩の実ルート）  est: 目安の所要分  suggest: 提案ルート
 *   transfer              : 乗り換えメモ
 *   stay / spot / food    : 場所（time・place・ll）
 * tz : 現地のタイムゾーン（UTC+N）。時差をまたぐ所要時間の計算に使う
 * path : 地図上の経由点 [lat, lng]（省略すると直線）
 * 日の center / zoom : 予定が空のとき地図に表示する場所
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
          logos: ["assets/logos/jr-west.svg"],
          color: "#d9573b",
          dep: { time: "05:31", place: "桃谷", en: "Momodani", ll: [34.6603, 135.5303], tz: 9 },
          arr: { time: "05:38", place: "新今宮", en: "Shin-Imamiya", ll: [34.6505, 135.5012], tz: 9 },
          path: [
            [34.6603, 135.5303],
            [34.6478, 135.5233], // 寺田町
            [34.6466, 135.5136], // 天王寺
            [34.6505, 135.5012]
          ]
        },
        {
          type: "transfer",
          text: "新今宮で 南海本線 に乗り換え（9分）",
          ll: [34.6505, 135.5012]
        },
        {
          type: "train",
          line: "南海本線・空港急行",
          logos: ["assets/logos/nankai.svg"],
          color: "#4f7f6a",
          dep: { time: "05:47", place: "新今宮", en: "Shin-Imamiya", ll: [34.6505, 135.5012], tz: 9 },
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
          logos: ["assets/logos/air-china.svg"],
          charts: [["KIX-06L", "出発図 KIX 06L"], ["PEK-01", "進入図 PEK 01・復行"]],
          color: "#3f5f8a",
          dep: { time: "09:00", place: "関西国際空港 T1", code: "KIX", en: "Kansai Intl.", ll: [34.4347, 135.2440], tz: 9,
                 rwy: { name: "RWY 06L", ll: [34.4285, 135.2062] } },
          arr: { time: "11:25", place: "北京首都国際空港 T3", code: "PEK", en: "Beijing Capital", ll: [40.0530, 116.6105], tz: 8,
                 rwy: { name: "RWY 01", ll: [40.0589, 116.6176] } },
          // 実際の航跡（FlightAware ADS-B、2026/12/16 の CCA162）。黄海上は受信なしの区間
          track: [
            [[34.4447,135.2303], [34.4636,135.2469], [34.4761,135.2412], [34.4867,135.2127], [34.5860,135.0728], [34.6104,134.9979], [34.6250,134.7859], [34.5903,134.2686], [34.5917,134.2280], [34.6018,134.1980], [35.5291,132.7750], [35.5682,132.6953], [35.5851,132.6399], [35.6808,131.9185], [35.9111,130.0352], [36.3383,128.8498], [37.3293,127.0825], [37.3793,126.9809], [37.3993,126.9131], [37.4115,126.8319], [37.4110,126.3858], [37.3814,124.4976], [37.3707,124.4313], [37.3301,124.3178], [36.8962,123.4658], [36.8698,123.3475], [36.8681,123.2319], [36.9292,122.9487]],
            [[38.8612,117.6256], [39.3872,117.0234], [39.5963,116.9284], [39.6220,116.9193], [39.7439,116.9006], [39.7607,116.8858], [39.7647,116.8611], [39.7193,116.7772], [39.7142,116.7302], [39.7208,116.7152], [39.7667,116.6730], [39.7808,116.6626], [39.8034,116.6577], [40.0426,116.6201]]
          ],
          info: {
            source: "FlightAware の ADS-B 実績（2026年12月2日〜16日）をもとに作成",
            rows: [
              ["機材", "Airbus A321neo（この期間は毎日同じ機種）"],
              ["出発", "関西空港 第1ターミナル（12/16 は 36番スポット）。地上走行 約14分"],
              ["離陸滑走路", "B滑走路を使用。北東風の日は <b>06L</b>（12/14・15・16）、南西風の日は <b>24R</b>（12/12）"],
              ["上昇", "06L から離陸後すぐ左へ旋回し、大阪湾を北西へ。神戸沖・明石海峡付近から西へ向かう"],
              ["航路", "岡山・島根上空 → 日本海 → 韓国 安東付近 → ソウル南方 → 仁川沖 → 黄海 → 天津付近から北京へ"],
              ["巡航高度", "約9,100〜9,800m（30,000〜32,000ft）"],
              ["降下・進入", "天津上空を北西へ降下し、北京の南東で西へ回り込む。着陸の約30km手前で最終進入コース（磁方位 約353°）に乗る長い直線進入。ILS 進入とみられる"],
              ["着陸滑走路", "多くの日は東側の <b>01</b>（T3 に近い）。12/14 は <b>36R</b>"],
              ["到着", "北京首都 第3ターミナル。地上走行 約6分"],
              ["飛行時間", "離陸〜着陸 2時間51分〜3時間14分。実際の飛行距離 1,911km（直線 1,763km）"],
              ["注意", "SID・STAR などの手順名は無料の公開データでは確認できないため、実際の航跡から読み取れる内容のみ記載"]
            ]
          }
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
          logos: ["assets/logos/beijing-subway.svg", "assets/logos/bjs-line2.svg"],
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
          logos: ["assets/logos/beijing-subway.svg", "assets/logos/bjs-line1.svg"],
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
          logos: ["assets/logos/chnm-gold.png"],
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
          logos: ["assets/logos/tiananmen.svg"],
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
          logos: ["assets/logos/beijing-subway.svg", "assets/logos/bjs-line8.svg"],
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
          end: "20:00",
          place: "南門涮肉 什刹海店",
          en: "Nanmen Shuanrou",
          note: "羊肉のしゃぶしゃぶ（涮羊肉）",
          ll: [39.9357, 116.3859],
          color: "#7a5a9a"
        },
        {
          type: "stroll",
          line: "什刹海さんぽ（提案コース）",
          color: "#2a8c8c",
          route: "shichahai-stroll",
          dep: { time: "20:00", place: "南門涮肉", ll: [39.9357, 116.3859], tz: 8 },
          arr: { time: "21:00", place: "鼓楼前", en: "Drum Tower", ll: [39.9385, 116.3898], tz: 8 },
          spots: [
            { name: "銀錠橋", ll: [39.93761, 116.38717] },
            { name: "後海（湖畔のバー街）", ll: [39.9408, 116.3795] },
            { name: "煙袋斜街", ll: [39.93768, 116.38860] },
            { name: "鼓楼", ll: [39.93931, 116.38974] }
          ],
          note: "前海の北岸 → 銀錠橋 → 後海をぐるっと一周 → 煙袋斜街 → 鼓楼。ゆっくり歩いて写真を撮りながら1時間ほど"
        },
        {
          type: "car",
          line: "配車アプリ（DiDi など）",
          suggest: true,
          color: "#8a6d3b",
          route: "gulou-hotel",
          dep: { time: "21:00", place: "鼓楼前", en: "Drum Tower", ll: [39.9385, 116.3898], tz: 8 },
          arr: { place: "西直門のホテル", en: "Xizhimen", ll: [39.9400, 116.3525], tz: 8 },
          note: "約5km、夜は空いていれば15分ほど。地下鉄なら 8号線 什刹海 → 鼓楼大街で 2号線 に乗り換え → 西直門（2駅）"
        }
      ]
    },
    {
      date: "2027-02-07",
      title: "牛街 · 天壇 · 故宮",
      stamp: { top: "BEIJING", bottom: "春節", mid: "天壇 · 故宮" },
      center: [39.915, 116.39], zoom: 11.5,
      items: [
        {
          type: "walk", route: "hotel-xzm",
          dep: { time: "08:00", place: "ホテル", ll: [39.9400, 116.3525], tz: 8 },
          arr: { place: "西直門駅", en: "Xizhimen Sta.", ll: [39.93922, 116.34923], tz: 8 }
        },
        {
          type: "metro",
          line: "地下鉄 4号線",
          logos: ["assets/logos/beijing-subway.svg", "assets/logos/bjs-line4.svg"],
          color: "#0e7d8d", est: 16, approx: true,
          dep: { place: "西直門", en: "Xizhimen", ll: [39.93922, 116.34923], tz: 8 },
          arr: { place: "菜市口", en: "Caishikou", ll: [39.88799, 116.36822], tz: 8 },
          path: [[39.93922, 116.34923], [39.93943, 116.36127], [39.9323, 116.3665], [39.92255, 116.36681], [39.91478, 116.36727], [39.9070, 116.3673], [39.89839, 116.36801], [39.88799, 116.36822]],
          note: "南行き（公益西橋方面）・7駅"
        },
        { type: "transfer", text: "菜市口で 7号線（西行き）に乗り換え" },
        {
          type: "metro",
          line: "地下鉄 7号線",
          logos: ["assets/logos/beijing-subway.svg", "assets/logos/bjs-line7.svg"],
          color: "#e39b2f", est: 2,
          dep: { place: "菜市口", en: "Caishikou", ll: [39.88799, 116.36822], tz: 8 },
          arr: { place: "広安門内", en: "Guang'anmennei", ll: [39.88857, 116.35173], tz: 8 },
          note: "1駅"
        },
        { type: "walk", route: "gam-niujie", dep: { place: "広安門内駅", ll: [39.88857, 116.35173], tz: 8 }, arr: { place: "牛街", ll: [39.8857, 116.3571], tz: 8 } },
        {
          type: "food",
          time: "08:45", end: "09:30", approx: true,
          tag: "朝ごはん",
          place: "牛街（回族の街）で朝ごはん",
          en: "Niujie",
          ll: [39.8857, 116.3571],
          color: "#7a5a9a",
          note: "清真（イスラム）の小吃が集まる通り。焼餅・炸糕・羊雑湯・豆汁など。店は未定、牛街清真超市のまわりで探す。春節2日目なので休みの店もありそう（要確認）"
        },
        { type: "walk", route: "niujie-gam", dep: { time: "09:30", place: "牛街", ll: [39.8857, 116.3571], tz: 8 }, arr: { place: "広安門内駅", ll: [39.88857, 116.35173], tz: 8 } },
        {
          type: "metro",
          line: "地下鉄 7号線",
          logos: ["assets/logos/beijing-subway.svg", "assets/logos/bjs-line7.svg"],
          color: "#e39b2f", est: 11,
          dep: { place: "広安門内", en: "Guang'anmennei", ll: [39.88857, 116.35173], tz: 8 },
          arr: { place: "磁器口", en: "Ciqikou", ll: [39.8917, 116.41262], tz: 8 },
          path: [[39.88857, 116.35173], [39.88799, 116.36822], [39.8884, 116.37748], [39.8891, 116.39231], [39.89128, 116.40225], [39.8917, 116.41262]],
          note: "東行き・5駅"
        },
        { type: "transfer", text: "磁器口で 5号線（南行き）に乗り換え" },
        {
          type: "metro",
          line: "地下鉄 5号線",
          logos: ["assets/logos/beijing-subway.svg", "assets/logos/bjs-line5.svg"],
          color: "#a4185c", est: 2,
          dep: { place: "磁器口", en: "Ciqikou", ll: [39.8917, 116.41262], tz: 8 },
          arr: { time: "10:00", place: "天壇東門", en: "Tiantan Dongmen", ll: [39.88226, 116.41457], tz: 8 },
          note: "1駅。A2出口からすぐ東門"
        },
        {
          type: "spot",
          time: "10:00", end: "11:30", approx: true,
          tag: "観光",
          place: "天壇公園",
          en: "Temple of Heaven",
          logos: ["assets/logos/tiantan.svg"],
          ll: [39.88225, 116.40662],
          color: "#1f4e79",
          note: "祈年殿・回音壁・圜丘に入るには「聯票」が必要。パスポートで購入（料金は要確認）"
        },
        {
          type: "stroll",
          line: "天壇めぐり（提案コース）",
          color: "#1f4e79",
          route: "tiantan-stroll",
          dep: { place: "東門", ll: [39.88226, 116.41457], tz: 8 },
          arr: { place: "東門", ll: [39.8826, 116.4127], tz: 8 },
          spots: [
            { name: "祈年殿", ll: [39.88225, 116.40662] },
            { name: "回音壁", ll: [39.8786, 116.4066] },
            { name: "圜丘", ll: [39.8756, 116.40695] }
          ],
          note: "東門 → 長廊 → 祈年殿 → 丹陛橋を南へ → 回音壁 → 圜丘 → 東門へ戻る"
        },
        { type: "walk", route: "tt-cqk", dep: { time: "11:30", place: "天壇 東門", ll: [39.8826, 116.4127], tz: 8 }, arr: { place: "磁器口", ll: [39.8925, 116.4135], tz: 8 } },
        {
          type: "food",
          time: "11:50", end: "12:10", approx: true,
          tag: "昼ごはん",
          place: "磁器口あたりで小吃",
          en: "Ciqikou",
          ll: [39.8925, 116.4135],
          color: "#7a5a9a",
          note: "天壇の北東、磁器口は豆汁・炒肝・焦圏・爆肚などの老舗小吃が多いエリア。店は未定（位置は概略）。故宮に13時に着くため長居はしない"
        },
        {
          type: "metro",
          line: "地下鉄 5号線",
          logos: ["assets/logos/beijing-subway.svg", "assets/logos/bjs-line5.svg"],
          color: "#a4185c", est: 4,
          dep: { time: "12:10", place: "磁器口", en: "Ciqikou", ll: [39.8917, 116.41262], tz: 8 },
          arr: { place: "東単", en: "Dongdan", ll: [39.90686, 116.41263], tz: 8 },
          path: [[39.8917, 116.41262], [39.89974, 116.41196], [39.90686, 116.41263]],
          note: "北行き・2駅"
        },
        { type: "transfer", text: "東単で 1号線（西行き）に乗り換え" },
        {
          type: "metro",
          line: "地下鉄 1号線",
          logos: ["assets/logos/beijing-subway.svg", "assets/logos/bjs-line1.svg"],
          color: "#c23a30", est: 4,
          dep: { place: "東単", en: "Dongdan", ll: [39.90686, 116.41263], tz: 8 },
          arr: { place: "天安門東", en: "Tian'anmen East", ll: [39.90633, 116.39492], tz: 8 },
          path: [[39.90686, 116.41263], [39.90695, 116.40528], [39.90633, 116.39492]],
          note: "2駅"
        },
        {
          type: "walk", route: "tamd-wumen",
          dep: { place: "天安門東駅", ll: [39.90633, 116.39492], tz: 8 },
          arr: { place: "午門", ll: [39.91212, 116.39159], tz: 8 },
          note: "天安門の手荷物検査 → 端門 → 午門。春節は検査の列が長いかも"
        },
        {
          type: "spot",
          time: "13:00", end: "16:30",
          tag: "観光・午後の部",
          place: "故宮博物院",
          en: "The Palace Museum",
          logos: ["assets/logos/gugong.svg"],
          ll: [39.91594, 116.39081],
          color: "#9a2a20",
          note: "午門から入り、北の神武門から出る一方通行。チケットは公式ミニプログラムで7日前20時から実名予約（パスポート）。冬は15:30に入場終了・16:30に閉館。午後の部の入場時間の決まりは出典によって違うので要確認"
        },
        {
          type: "walk", route: "swm-xsk",
          dep: { time: "16:30", place: "神武門", ll: [39.92094, 116.39057], tz: 8 },
          arr: { place: "西什庫教堂", ll: [39.92393, 116.37253], tz: 8 },
          note: "景山前街を西へ → 北海と中海の間の橋（金鰲玉蝀橋）を渡る → 西什庫。疲れていたらタクシーで5分ほど"
        },
        {
          type: "stroll",
          line: "西四・白塔寺ぶらぶら（提案コース）",
          color: "#c0663a",
          route: "xisi-stroll",
          approx: true,
          dep: { time: "17:00", place: "西什庫教堂", en: "Xishiku Cathedral", ll: [39.92393, 116.37253], tz: 8 },
          arr: { time: "18:30", place: "紫光園", en: "Ziguangyuan", ll: [39.92095, 116.36914], tz: 8 },
          spots: [
            { name: "西什庫教堂（北堂）", ll: [39.92393, 116.37253] },
            { name: "正陽書局・万松老人塔", ll: [39.92074, 116.36701] },
            { name: "白塔寺", ll: [39.92356, 116.35704] }
          ],
          note: "西什庫教堂はゴシック様式の古い教会で、夕方の外観がきれい。砖塔胡同の正陽書局は万松老人塔の中にある北京の古本・地図の本屋で、塔を見ながら本を眺められる。白塔寺のまわり（宮門口あたり）は古い胡同に小さなカフェや雑貨・文創の店がある。阜成門内大街を東へ戻って晩ごはん"
        },
        {
          type: "food",
          time: "18:30", approx: true,
          tag: "晩ごはん",
          place: "紫光園 西安門大街店",
          en: "Ziguangyuan",
          ll: [39.92095, 116.36914],
          color: "#7a5a9a",
          note: "北京ダックと清真の北京料理。小吊梨湯にする場合、いちばん近い店は三里河東路（月壇のあたり）で、ここからタクシー10分ほど。店舗の場所は地図データから、営業時間・春節の営業は要確認"
        },
        {
          type: "walk", route: "zgy-xisi",
          dep: { time: "20:00", place: "紫光園", ll: [39.92095, 116.36914], tz: 8 },
          arr: { place: "西四駅", ll: [39.92255, 116.36681], tz: 8 }
        },
        {
          type: "metro",
          line: "地下鉄 4号線",
          logos: ["assets/logos/beijing-subway.svg", "assets/logos/bjs-line4.svg"],
          color: "#0e7d8d", est: 6,
          dep: { place: "西四", en: "Xisi", ll: [39.92255, 116.36681], tz: 8 },
          arr: { place: "西直門", en: "Xizhimen", ll: [39.93922, 116.34923], tz: 8 },
          path: [[39.92255, 116.36681], [39.9323, 116.3665], [39.93943, 116.36127], [39.93922, 116.34923]],
          note: "北行き・3駅、乗り換えなし。タクシーなら10分ほど"
        },
        {
          type: "walk", route: "hotel-xzm",
          dep: { place: "西直門駅", ll: [39.93922, 116.34923], tz: 8 },
          arr: { place: "ホテル", ll: [39.9400, 116.3525], tz: 8 }
        }
      ]
    },
    {
      date: "2027-02-08",
      title: "八達嶺長城 · 鳥の巣 · 三里屯",
      stamp: { top: "BADALING", bottom: "長城", mid: "G7831 · 北線" },
      center: [40.15, 116.2], zoom: 9.5,
      items: [
        {
          type: "walk", route: "hotel-bjn",
          dep: { time: "07:05", place: "ホテル", ll: [39.9400, 116.3525], tz: 8 },
          arr: { place: "北京北駅", ll: [39.94107, 116.34791], tz: 8 },
          note: "西直門のすぐ北。高鉄は改札・手荷物検査があるので発車の20分前には駅へ"
        },
        {
          type: "train",
          line: "高鉄 G7831（京張高鉄）",
          logos: ["assets/logos/china-railway.svg"],
          color: "#2a6fb0",
          dep: { time: "07:29", place: "北京北", en: "Beijing North", ll: [39.94107, 116.34791], tz: 8 },
          arr: { time: "08:04", place: "八達嶺長城", en: "Badaling Great Wall", ll: [40.35818, 116.0051], tz: 8 },
          path: [[39.94107, 116.34791], [40.03988, 116.30888], [40.12406, 116.25908], [40.18871, 116.18829], [40.245, 116.13], [40.30, 116.06], [40.35818, 116.0051]],
          note: "清河に停車（07:45）。2等席は約31元。乗車券は12306でパスポートを使って購入。人気の列車で売り切れやすいので発売日に買う（地図の線路は概略）"
        },
        {
          type: "spot",
          time: "08:04", approx: true,
          tag: "駅",
          place: "八達嶺長城駅（地下102m）",
          en: "Badaling Great Wall Sta.",
          ll: [40.35818, 116.0051],
          color: "#2a6fb0",
          note: "世界でいちばん深い高鉄駅のひとつ。ホームから地上まで長いエスカレーターで10〜15分かかる。地上に出ると北線ロープウェイの乗り場がすぐ近く"
        },
        {
          type: "ropeway",
          line: "北線ロープウェイ（索道）",
          color: "#8a6d3b",
          est: 8,
          dep: { time: "08:30", place: "滾天溝（下の駅）", en: "Guntiangou", ll: [40.35826, 116.00537], tz: 8 },
          arr: { place: "北八楼付近（上の駅）", en: "North Tower 8", ll: [40.3605, 116.0152], tz: 8 },
          path: [[40.35826, 116.00537], [40.3605, 116.0152]],
          approx: true,
          note: "約8分で好漢坡（北八楼）の近くまで。冬の運行時間・料金・当日の運休は要確認（駅の位置は概略）"
        },
        {
          type: "spot",
          time: "08:45", end: "11:30", approx: true,
          tag: "観光",
          place: "八達嶺長城・北線",
          en: "Badaling Great Wall (North)",
          logos: ["assets/logos/badaling.svg"],
          ll: [40.36093, 116.01593],
          color: "#6b4f2a",
          note: "入場券はパスポートで事前に実名予約。北八楼（標高888m、「好漢坡」）が北線の一番高い所。2月の朝は氷点下で風が強いので、手袋・帽子・すべりにくい靴を"
        },
        {
          type: "stroll",
          line: "北線を歩いて下る（提案コース）",
          color: "#6b4f2a",
          approx: true,
          est: 90, km: 1.6,
          dep: { time: "09:00", place: "北八楼", en: "North Tower 8", ll: [40.36093, 116.01593], tz: 8 },
          arr: { time: "11:00", place: "関城", en: "Guancheng", ll: [40.35405, 116.00688], tz: 8 },
          path: [[40.36093, 116.01593], [40.36021, 116.01351], [40.35953, 116.01366], [40.35805, 116.01381], [40.35648, 116.01175], [40.35582, 116.0094], [40.35536, 116.00801], [40.35405, 116.00688]],
          spots: [
            { name: "北八楼（好漢坡）", ll: [40.36093, 116.01593] },
            { name: "北七楼", ll: [40.36021, 116.01351] },
            { name: "北五楼", ll: [40.35805, 116.01381] },
            { name: "北四楼", ll: [40.35648, 116.01175] },
            { name: "関城", ll: [40.35405, 116.00688] }
          ],
          note: "ロープウェイで上まで登り、城壁を北八楼 → 北四楼 → 関城へ下るのがいちばん楽。北四〜北八楼の間は急な坂と階段が続くので、写真を撮りながらゆっくり。下りは凍っている所に注意"
        },
        {
          type: "walk",
          est: 15, km: 0.6,
          dep: { time: "11:00", place: "関城", ll: [40.35405, 116.00688], tz: 8 },
          arr: { place: "八達嶺長城駅", ll: [40.35818, 116.0051], tz: 8 },
          path: [[40.35405, 116.00688], [40.3560, 116.0060], [40.35818, 116.0051]],
          note: "駅の入口から地下ホームまでまた10〜15分。D1134 まで1時間ほどあるので、昼ごはんは関城のまわりで軽く"
        },
        {
          type: "train",
          line: "動車 D1134",
          logos: ["assets/logos/china-railway.svg"],
          color: "#2a6fb0",
          dep: { time: "12:37", place: "八達嶺長城", en: "Badaling Great Wall", ll: [40.35818, 116.0051], tz: 8 },
          arr: { time: "12:57", place: "清河", en: "Qinghe", ll: [40.03988, 116.30888], tz: 8 },
          path: [[40.35818, 116.0051], [40.30, 116.06], [40.245, 116.13], [40.18871, 116.18829], [40.12406, 116.25908], [40.03988, 116.30888]],
          note: "臨汾西発・清河止まり（北京北には行かない）。2等席は約20元。時刻は乗換サイトの情報なので12306で要確認"
        },
        { type: "transfer", text: "清河駅で 地下鉄13号線 に乗り換え" },
        {
          type: "metro",
          line: "地下鉄 13号線",
          logos: ["assets/logos/beijing-subway.svg", "assets/logos/bjs-line13.svg"],
          color: "#e0b800", est: 22,
          dep: { place: "清河", en: "Qinghe", ll: [40.03988, 116.30888], tz: 8 },
          arr: { place: "西直門", en: "Xizhimen", ll: [39.93922, 116.34923], tz: 8 },
          path: [[40.03988, 116.30888], [40.03176, 116.31408], [39.99148, 116.3317], [39.9763, 116.3393], [39.96611, 116.33783], [39.93922, 116.34923]],
          note: "南行き・西直門まで乗り換えなし。13号線の清河駅のりばは要確認"
        },
        { type: "walk", route: "hotel-xzm", dep: { place: "西直門駅", ll: [39.93922, 116.34923], tz: 8 }, arr: { place: "ホテル", ll: [39.9400, 116.3525], tz: 8 } },
        {
          type: "stay",
          time: "13:35", end: "15:00", approx: true,
          tag: "休憩",
          place: "西直門のホテルでひと休み",
          en: "Xizhimen",
          ll: [39.9400, 116.3525],
          color: "#8a6d3b",
          note: "長城で冷えた体を温めて、着替え・充電など"
        },
        { type: "walk", route: "hotel-xzm", dep: { time: "15:00", place: "ホテル", ll: [39.9400, 116.3525], tz: 8 }, arr: { place: "西直門駅", ll: [39.93922, 116.34923], tz: 8 } },
        {
          type: "metro",
          line: "地下鉄 2号線",
          logos: ["assets/logos/beijing-subway.svg", "assets/logos/bjs-line2.svg"],
          color: "#0065b3", est: 5,
          dep: { place: "西直門", en: "Xizhimen", ll: [39.93922, 116.34923], tz: 8 },
          arr: { place: "鼓楼大街", en: "Guloudajie", ll: [39.94754, 116.38792], tz: 8 },
          path: [[39.93922, 116.34923], [39.9475, 116.3727], [39.94754, 116.38792]],
          note: "積水潭方面・2駅"
        },
        { type: "transfer", text: "鼓楼大街で 8号線（北行き）に乗り換え" },
        {
          type: "metro",
          line: "地下鉄 8号線",
          logos: ["assets/logos/beijing-subway.svg", "assets/logos/bjs-line8.svg"],
          color: "#009b6b", est: 9,
          dep: { place: "鼓楼大街", en: "Guloudajie", ll: [39.94754, 116.38792], tz: 8 },
          arr: { place: "奥体中心", en: "Olympic Sports Center", ll: [39.98413, 116.38758], tz: 8 },
          path: [[39.94754, 116.38792], [39.95549, 116.38855], [39.96711, 116.3884], [39.9764, 116.38793], [39.98413, 116.38758]],
          note: "4駅"
        },
        {
          type: "spot",
          time: "15:35", end: "17:00", approx: true,
          tag: "観光",
          place: "オリンピック公園（鳥の巣・水立方）",
          en: "Olympic Green",
          logos: ["assets/logos/olympic-park.svg"],
          ll: [39.9914, 116.39029],
          color: "#9a5a2a",
          note: "2008年北京五輪のメイン会場。外から眺めるだけなら無料。鳥の巣・水立方の中に入る場合はそれぞれ入場券が必要（料金・冬の開館時間は要確認）。日没は17時半ごろなので、帰る頃にライトアップが始まるかも"
        },
        {
          type: "stroll",
          line: "オリンピック公園さんぽ（提案コース）",
          color: "#9a5a2a",
          route: "oly-stroll",
          dep: { place: "奥体中心駅", en: "Olympic Sports Center", ll: [39.98413, 116.38758], tz: 8 },
          arr: { time: "17:00", place: "奥林匹克公園駅", en: "Olympic Green Sta.", ll: [40.00089, 116.38534], tz: 8 },
          spots: [
            { name: "鳥の巣（国家体育場）", ll: [39.9914, 116.39029] },
            { name: "水立方（国家水泳センター）", ll: [39.99158, 116.38417] }
          ],
          note: "奥体中心駅から北へ。鳥の巣と水立方の間の広い中軸線の広場を歩いて、北の奥林匹克公園駅へ"
        },
        {
          type: "metro",
          line: "地下鉄 8号線",
          logos: ["assets/logos/beijing-subway.svg", "assets/logos/bjs-line8.svg"],
          color: "#009b6b", est: 5,
          dep: { time: "17:00", place: "奥林匹克公園", en: "Olympic Green", ll: [40.00089, 116.38534], tz: 8 },
          arr: { place: "北土城", en: "Beitucheng", ll: [39.9764, 116.38793], tz: 8 },
          path: [[40.00089, 116.38534], [39.98413, 116.38758], [39.9764, 116.38793]],
          note: "南行き・2駅"
        },
        { type: "transfer", text: "北土城で 10号線（東行き）に乗り換え" },
        {
          type: "metro",
          line: "地下鉄 10号線",
          logos: ["assets/logos/beijing-subway.svg", "assets/logos/bjs-line10.svg"],
          color: "#178abb", est: 20,
          dep: { place: "北土城", en: "Beitucheng", ll: [39.9764, 116.38793], tz: 8 },
          arr: { place: "団結湖", en: "Tuanjiehu", ll: [39.9322, 116.45561], tz: 8 },
          path: [[39.9764, 116.38793], [39.97531, 116.39905], [39.97596, 116.41136], [39.97595, 116.42974], [39.97129, 116.44119], [39.95971, 116.45148], [39.94826, 116.45627], [39.94025, 116.45617], [39.9322, 116.45561]],
          note: "8駅。三元橋〜団結湖は南向きに走る"
        },
        { type: "walk", route: "tjh-tgl", dep: { place: "団結湖駅", ll: [39.9322, 116.45561], tz: 8 }, arr: { place: "三里屯太古里", ll: [39.93355, 116.4482], tz: 8 } },
        {
          type: "stroll",
          line: "三里屯ぶらぶら（提案コース）",
          color: "#c0663a",
          route: "tgl-stroll",
          approx: true,
          dep: { time: "17:45", place: "太古里 南区", en: "Taikoo Li South", ll: [39.93355, 116.4482], tz: 8 },
          arr: { time: "18:45", place: "三里屯", en: "Sanlitun", ll: [39.9361, 116.44881], tz: 8 },
          spots: [
            { name: "太古里 南区", ll: [39.93355, 116.4482] },
            { name: "太古里 北区", ll: [39.93713, 116.4483] }
          ],
          note: "南区は人気ブランドの旗艦店やカフェが並ぶにぎやかなエリア、北区はデザイナーズブランドやセレクトショップが多くて少し落ち着いている。夜はライトアップがきれい"
        },
        {
          type: "food",
          time: "18:45", end: "19:50", approx: true,
          tag: "晩ごはん",
          place: "三里屯のあたりで晩ごはん",
          en: "Sanlitun",
          ll: [39.9361, 116.44881],
          color: "#7a5a9a",
          note: "店は未定。太古里の南区・北区にはレストランがたくさんある（位置は概略）"
        },
        { type: "walk", route: "slt-tjh", dep: { time: "20:00", place: "三里屯", ll: [39.9361, 116.44881], tz: 8 }, arr: { place: "団結湖駅", ll: [39.9322, 116.45561], tz: 8 } },
        {
          type: "metro",
          line: "地下鉄 10号線",
          logos: ["assets/logos/beijing-subway.svg", "assets/logos/bjs-line10.svg"],
          color: "#178abb", est: 2,
          dep: { place: "団結湖", en: "Tuanjiehu", ll: [39.9322, 116.45561], tz: 8 },
          arr: { place: "呼家楼", en: "Hujialou", ll: [39.9221, 116.4555], tz: 8 },
          path: [[39.9322, 116.45561], [39.9221, 116.4555]],
          note: "南行き・1駅"
        },
        { type: "transfer", text: "呼家楼で 6号線（西行き）に乗り換え" },
        {
          type: "metro",
          line: "地下鉄 6号線",
          logos: ["assets/logos/beijing-subway.svg", "assets/logos/bjs-line6.svg"],
          color: "#b5861b", est: 18,
          dep: { place: "呼家楼", en: "Hujialou", ll: [39.9221, 116.4555], tz: 8 },
          arr: { place: "車公荘", en: "Chegongzhuang", ll: [39.93116, 116.34934], tz: 8 },
          path: [[39.9221, 116.4555], [39.92148, 116.44556], [39.92306, 116.42795], [39.9243, 116.4174], [39.93164, 116.39669], [39.9318, 116.38004], [39.9323, 116.3665], [39.93116, 116.34934]],
          note: "7駅"
        },
        { type: "transfer", text: "車公荘で 2号線 に乗り換え" },
        {
          type: "metro",
          line: "地下鉄 2号線",
          logos: ["assets/logos/beijing-subway.svg", "assets/logos/bjs-line2.svg"],
          color: "#0065b3", est: 2,
          dep: { place: "車公荘", en: "Chegongzhuang", ll: [39.93116, 116.34934], tz: 8 },
          arr: { place: "西直門", en: "Xizhimen", ll: [39.93922, 116.34923], tz: 8 },
          path: [[39.93116, 116.34934], [39.93922, 116.34923]],
          note: "1駅"
        },
        { type: "walk", route: "hotel-xzm", dep: { place: "西直門駅", ll: [39.93922, 116.34923], tz: 8 }, arr: { place: "ホテル", ll: [39.9400, 116.3525], tz: 8 }, note: "21時ごろホテル着の目安" }
      ]
    },
    {
      date: "2027-02-09",
      title: "天津・武清 · 国貿で海底撈",
      stamp: { top: "WUQING", bottom: "国貿", mid: "C2007 · C2620" },
      center: [39.65, 116.7], zoom: 9.5,
      items: [
        {
          type: "walk", route: "hotel-xzm",
          dep: { time: "08:00", place: "ホテル", ll: [39.9400, 116.3525], tz: 8 },
          arr: { place: "西直門駅", en: "Xizhimen Sta.", ll: [39.93922, 116.34923], tz: 8 }
        },
        {
          type: "metro",
          line: "地下鉄 4号線",
          logos: ["assets/logos/beijing-subway.svg", "assets/logos/bjs-line4.svg"],
          color: "#0e7d8d", est: 20, approx: true,
          dep: { place: "西直門", en: "Xizhimen", ll: [39.93922, 116.34923], tz: 8 },
          arr: { place: "北京南站", en: "Beijing South Sta.", ll: [39.86348, 116.3724], tz: 8 },
          path: [[39.93922, 116.34923], [39.93943, 116.36127], [39.9323, 116.3665], [39.92255, 116.36681], [39.91478, 116.36727], [39.9070, 116.3673], [39.89839, 116.36801], [39.88799, 116.36822], [39.87744, 116.3682], [39.86348, 116.3724]],
          note: "南行き（公益西橋方面）・9駅。乗り換えなしで北京南駅の地下に着く"
        },
        {
          type: "spot",
          time: "08:30", approx: true,
          tag: "駅",
          place: "北京南駅で手荷物検査・改札",
          en: "Beijing South Railway Sta.",
          ll: [39.86348, 116.3724],
          color: "#2a6fb0",
          note: "地下鉄から上がって2階の出発ロビーへ。とても大きな駅なので、改札番号（検票口）を電光掲示板で確認。パスポートで改札を通る"
        },
        {
          type: "train",
          line: "城際 C2007（京津城際）",
          logos: ["assets/logos/china-railway.svg"],
          color: "#2a6fb0",
          dep: { time: "09:10", place: "北京南", en: "Beijing South", ll: [39.86348, 116.3724], tz: 8 },
          arr: { time: "09:31", place: "武清", en: "Wuqing", ll: [39.37106, 117.0099], tz: 8 },
          path: [[39.86348, 116.3724], [39.8565, 116.4300], [39.83, 116.52], [39.81176, 116.59629], [39.73, 116.70], [39.65288, 116.78849], [39.52, 116.90], [39.37106, 117.0099]],
          approx: true,
          note: "天津行き（武清で2分停車、終点の天津は09:47着）。最高時速350kmの城際列車で約20分。2等席は武清まで約30元（要確認）。乗車券は12306でパスポートを使って購入（地図の線路は概略）"
        },
        {
          type: "walk",
          route: "wq-outlet",
          dep: { place: "武清駅", ll: [39.37106, 117.0099], tz: 8 },
          arr: { place: "佛羅倫薩小鎮", ll: [39.37522, 117.00993], tz: 8 },
          note: "駅を出てすぐ北側。歩いて10分ほど（道順は概略）"
        },
        {
          type: "spot",
          time: "09:50", end: "14:30", approx: true,
          tag: "観光・買い物",
          place: "佛羅倫薩小鎮（フロレンティア・ヴィレッジ）",
          en: "Florentia Village Tianjin",
          ll: [39.37522, 117.00993],
          color: "#9a5a2a",
          note: "イタリアの街並みを再現した大型アウトレット。運河や橋、広場がある街並みの中に高級ブランドからスポーツブランドまで200店ほど。開店は10時ごろ（春節期間の営業時間は要確認）。屋外を歩くので防寒をしっかり"
        },
        {
          type: "food",
          time: "12:00", end: "13:00", approx: true,
          tag: "昼ごはん",
          place: "小鎮の中で昼ごはん",
          en: "Florentia Village",
          ll: [39.37522, 117.00993],
          color: "#7a5a9a",
          note: "店は未定。小鎮の中にイタリアン・カフェ・中華のレストランやフードコートがある"
        },
        {
          type: "walk",
          route: "outlet-wq",
          dep: { time: "14:30", place: "佛羅倫薩小鎮", ll: [39.37522, 117.00993], tz: 8 },
          arr: { place: "武清駅", ll: [39.37106, 117.0099], tz: 8 },
          note: "武清駅は小さい駅だけど、手荷物検査があるので発車の20〜30分前には駅へ"
        },
        {
          type: "train",
          line: "城際 C2620（京津城際）",
          logos: ["assets/logos/china-railway.svg"],
          color: "#2a6fb0",
          dep: { time: "15:13", place: "武清", en: "Wuqing", ll: [39.37106, 117.0099], tz: 8 },
          arr: { time: "15:35", place: "北京南", en: "Beijing South", ll: [39.86348, 116.3724], tz: 8 },
          path: [[39.37106, 117.0099], [39.52, 116.90], [39.65288, 116.78849], [39.73, 116.70], [39.81176, 116.59629], [39.83, 116.52], [39.8565, 116.4300], [39.86348, 116.3724]],
          approx: true,
          note: "天津西発（14:56）・北京南行き。武清で2分停車。2等席は約30元（要確認）。時刻は乗換サイトの情報なので12306で要確認"
        },
        {
          type: "metro",
          line: "地下鉄 4号線",
          logos: ["assets/logos/beijing-subway.svg", "assets/logos/bjs-line4.svg"],
          color: "#0e7d8d", est: 20, approx: true,
          dep: { place: "北京南站", en: "Beijing South Sta.", ll: [39.86348, 116.3724], tz: 8 },
          arr: { place: "西直門", en: "Xizhimen", ll: [39.93922, 116.34923], tz: 8 },
          path: [[39.86348, 116.3724], [39.87744, 116.3682], [39.88799, 116.36822], [39.89839, 116.36801], [39.9070, 116.3673], [39.91478, 116.36727], [39.92255, 116.36681], [39.9323, 116.3665], [39.93943, 116.36127], [39.93922, 116.34923]],
          note: "北行き（安河橋北方面）・9駅"
        },
        { type: "walk", route: "hotel-xzm", dep: { place: "西直門駅", ll: [39.93922, 116.34923], tz: 8 }, arr: { place: "ホテル", ll: [39.9400, 116.3525], tz: 8 } },
        {
          type: "stay",
          time: "16:15", end: "17:15", approx: true,
          tag: "休憩",
          place: "西直門のホテルでひと休み",
          en: "Xizhimen",
          ll: [39.9400, 116.3525],
          color: "#8a6d3b",
          note: "買った物を置いて身軽に。火鍋に備えておなかを空けておく"
        },
        { type: "walk", route: "hotel-xzm", dep: { time: "17:15", place: "ホテル", ll: [39.9400, 116.3525], tz: 8 }, arr: { place: "西直門駅", ll: [39.93922, 116.34923], tz: 8 } },
        {
          type: "metro",
          line: "地下鉄 2号線",
          logos: ["assets/logos/beijing-subway.svg", "assets/logos/bjs-line2.svg"],
          color: "#0065b3", est: 8,
          dep: { place: "西直門", en: "Xizhimen", ll: [39.93922, 116.34923], tz: 8 },
          arr: { place: "復興門", en: "Fuxingmen", ll: [39.90595, 116.35051], tz: 8 },
          path: [[39.93922, 116.34923], [39.93116, 116.34934], [39.92231, 116.35007], [39.90595, 116.35051]],
          note: "内回り・3駅"
        },
        { type: "transfer", text: "復興門で 1号線（東行き）に乗り換え" },
        {
          type: "metro",
          line: "地下鉄 1号線",
          logos: ["assets/logos/beijing-subway.svg", "assets/logos/bjs-line1.svg"],
          color: "#c23a30", est: 18,
          dep: { place: "復興門", en: "Fuxingmen", ll: [39.90595, 116.35051], tz: 8 },
          arr: { place: "国貿", en: "Guomao", ll: [39.90788, 116.45599], tz: 8 },
          path: [[39.90595, 116.35051], [39.90574, 116.3682], [39.90597, 116.38516], [39.90633, 116.39492], [39.90695, 116.40528], [39.90686, 116.41263], [39.90716, 116.42923], [39.9071, 116.44415], [39.90788, 116.45599]],
          note: "東行き・8駅。長安街の真下を走る。夕方は帰宅ラッシュで混む"
        },
        {
          type: "walk", route: "gm-hdl",
          dep: { place: "国貿駅", ll: [39.90788, 116.45599], tz: 8 },
          arr: { place: "海底撈", ll: [39.91038, 116.458], tz: 8 }
        },
        {
          type: "food",
          time: "18:00", end: "19:30", approx: true,
          tag: "晩ごはん",
          place: "国貿の海底撈（火鍋）",
          en: "Haidilao Hot Pot · Guomao",
          ll: [39.91038, 116.458],
          color: "#c23a30",
          note: "どの店舗に行くかは未定（地図の位置は概略）。夕方は混むので、海底撈のアプリや微信のミニプログラムで先に予約・順番待ちの整理券を取っておくと安心。スープは2〜4種類を選べる鍋（鴛鴦鍋など）が楽しい。待ち時間のネイル・お菓子サービスも名物"
        },
        {
          type: "stroll",
          line: "CBDの夜景さんぽ（提案コース）",
          color: "#3f5f8a",
          route: "cbd-stroll",
          approx: true,
          dep: { time: "19:30", place: "海底撈", ll: [39.91038, 116.458], tz: 8 },
          arr: { time: "19:50", place: "金台夕照駅", en: "Jintaixizhao Sta.", ll: [39.91596, 116.45553], tz: 8 },
          spots: [
            { name: "中国尊（中信大厦・528m）", ll: [39.9115, 116.46024] }
          ],
          note: "食後の腹ごなしに、北京でいちばん高いビル・中国尊の足もとへ。夜のCBDの高層ビル群はライトアップがきれい"
        },
        {
          type: "metro",
          line: "地下鉄 10号線",
          logos: ["assets/logos/beijing-subway.svg", "assets/logos/bjs-line10.svg"],
          color: "#178abb", est: 2,
          dep: { place: "金台夕照", en: "Jintaixizhao", ll: [39.91596, 116.45553], tz: 8 },
          arr: { place: "呼家楼", en: "Hujialou", ll: [39.9221, 116.4555], tz: 8 },
          path: [[39.91596, 116.45553], [39.9221, 116.4555]],
          note: "北行き・1駅"
        },
        { type: "transfer", text: "呼家楼で 6号線（西行き）に乗り換え" },
        {
          type: "metro",
          line: "地下鉄 6号線",
          logos: ["assets/logos/beijing-subway.svg", "assets/logos/bjs-line6.svg"],
          color: "#b5861b", est: 18,
          dep: { place: "呼家楼", en: "Hujialou", ll: [39.9221, 116.4555], tz: 8 },
          arr: { place: "車公荘", en: "Chegongzhuang", ll: [39.93116, 116.34934], tz: 8 },
          path: [[39.9221, 116.4555], [39.92148, 116.44556], [39.92306, 116.42795], [39.9243, 116.4174], [39.93164, 116.39669], [39.9318, 116.38004], [39.9323, 116.3665], [39.93116, 116.34934]],
          note: "7駅"
        },
        { type: "transfer", text: "車公荘で 2号線 に乗り換え" },
        {
          type: "metro",
          line: "地下鉄 2号線",
          logos: ["assets/logos/beijing-subway.svg", "assets/logos/bjs-line2.svg"],
          color: "#0065b3", est: 2,
          dep: { place: "車公荘", en: "Chegongzhuang", ll: [39.93116, 116.34934], tz: 8 },
          arr: { place: "西直門", en: "Xizhimen", ll: [39.93922, 116.34923], tz: 8 },
          path: [[39.93116, 116.34934], [39.93922, 116.34923]],
          note: "1駅"
        },
        { type: "walk", route: "hotel-xzm", dep: { place: "西直門駅", ll: [39.93922, 116.34923], tz: 8 }, arr: { place: "ホテル", ll: [39.9400, 116.3525], tz: 8 }, note: "20時半ごろホテル着の目安。明日は5時出発なので早めに寝る" }
      ]
    },
    {
      date: "2027-02-10",
      title: "北京 → 大阪",
      stamp: { top: "BEIJING", bottom: "OSAKA", mid: "PEK ✈ KIX" },
      items: [
        {
          type: "car",
          line: "配車アプリ（DiDi など）",
          color: "#8a6d3b",
          route: "pek-hotel", est: 40,
          dep: { time: "05:00", place: "西直門のホテル", en: "Xizhimen", ll: [39.9400, 116.3525], tz: 8 },
          arr: { place: "北京首都国際空港 T3", en: "PEK Terminal 3", ll: [40.0530, 116.6105], tz: 8 },
          note: "約30km。早朝で空いていれば30〜40分。前の晩に配車アプリで予約しておくと安心"
        },
        {
          type: "spot",
          time: "05:40", approx: true,
          tag: "出国",
          place: "首都空港 T3 でチェックイン・出国審査",
          en: "PEK Terminal 3",
          ll: [40.0530, 116.6105],
          color: "#3f5f8a",
          note: "国際線のチェックインは出発の1時間前に締め切り（要確認）。手荷物検査と出国審査で混むことがあるので、2〜3時間前には着いておく"
        },
        {
          type: "flight",
          no: "CA927",
          airline: "中国国際航空",
          logos: ["assets/logos/air-china.svg"],
          color: "#3f5f8a",
          dep: { time: "08:40", place: "北京首都国際空港 T3", code: "PEK", en: "Beijing Capital", ll: [40.0530, 116.6105], tz: 8,
                 rwy: { name: "RWY 01", ll: [40.058914, 116.617599] } },
          arr: { time: "12:40", place: "関西国際空港 T1", code: "KIX", en: "Kansai Intl.", ll: [34.4347, 135.2440], tz: 9,
                 rwy: { name: "RWY 24L", ll: [34.4372, 135.2590] } },
          // 実際の航跡（FlightAware ADS-B、2026/12/17 の CCA927）。渤海〜黄海の上は受信なしの区間
          track: [
            [[40.0589,116.6176], [40.1001,116.6116], [40.1683,116.6632], [40.1947,116.9754], [40.1675,117.0471], [39.4591,117.1862], [39.1365,117.4567], [39.0959,117.5823], [39.0639,118.0763], [38.8727,119.2464]],
            [[37.52,123.2434], [37.18,123.8114], [37.1096,124.105], [37.2104,126.8591], [37.6665,128.626], [37.65,128.8516], [35.7018,132.76], [34.9745,134.0254], [34.91,134.0695], [34.2841,134.2068], [34.2546,134.2426], [34.3198,134.8639], [34.6024,135.1982], [34.5817,135.3763], [34.4951,135.3444], [34.4372,135.2590]]
          ],
          info: {
            source: "FlightAware の ADS-B 実績（2026年12月3日〜17日の運航記録、航跡は12月17日）をもとに作成",
            rows: [
              ["機材", "Airbus A330（-200 と -300 が日によって交代）。CA162 の A321neo より大きいワイドボディ機"],
              ["出発", "北京首都 第3ターミナル。実際の出発（ゲートを離れた時刻）は 08:45〜09:32、多くの日は 9時前後"],
              ["離陸滑走路", "12/17 は東側の <b>01</b> から北へ離陸"],
              ["上昇", "離陸後すぐ右へ旋回して東へ、順義の北を通ってから南へ向きを変え、天津の東へ"],
              ["航路", "天津沖 → 渤海 → 黄海（受信なし約28分）→ 韓国 ソウル南方 → 江陵付近から日本海 → 島根 → 岡山 → 小豆島付近 → 明石海峡 → 大阪湾"],
              ["巡航高度", "約10,100〜11,900m（33,000〜39,000ft）。東向きは CA162 より高い"],
              ["降下・進入", "神戸沖から堺の沖へ回り込み、北東から南西向きにまっすぐ進入"],
              ["着陸滑走路", "12/17 は A滑走路の <b>24L</b>（第1ターミナル側）"],
              ["到着", "関西空港 第1ターミナル。実際の到着は 12:01〜12:49、予定より早く着く日が多い"],
              ["飛行時間", "2時間13分〜2時間29分（偏西風の追い風で、行きの CA162 より約40分短い）"],
              ["注意", "離着陸の滑走路は風向きで毎日変わる。ここに書いたのは1日分の実績"]
            ]
          }
        },
        {
          type: "spot",
          time: "12:40",
          tag: "ただいま",
          place: "関西空港 到着",
          en: "Kansai Intl. T1",
          ll: [34.4347, 135.2440],
          color: "#d9573b",
          note: "入国審査・税関を通って、おかえりなさい"
        }
      ]
    }
  ]
};
