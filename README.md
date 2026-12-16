# 旅行手帐 · Travel Journal Map

一个手帐风格的旅行计划页面（日语界面）：左边是行程，右边是水彩地图。纯静态，部署在 GitHub Pages 上。

## 用到的免费服务（都没有用 Google）

| 用途 | 服务 | 要账号吗 |
| --- | --- | --- |
| 地图引擎 | [MapLibre GL JS](https://maplibre.org)（Mapbox GL 的开源分支，GPU 渲染） | 不用 |
| 水彩底图 | Stamen Watercolor（[Cooper Hewitt 镜像](https://watercolormaps.collection.cooperhewitt.org/)，经 [wsrv.nl](https://wsrv.nl) 代理补 CORS） | 不用 |
| 地名标注（日语优先） | [OpenFreeMap](https://openfreemap.org)（OpenStreetMap 数据） | 不用 |
| 中文字体 | [霞鹜文楷 LXGW WenKai](https://github.com/lxgw/LxgwWenKai)（jsDelivr） | 不用 |
| 英文手写字体 | Caveat（Fontsource / jsDelivr） | 不用 |
| 图标 | [Tabler Icons](https://tabler.io/icons)（MIT，已下载到 `assets/icons/`） | 不用 |
| 公司 / 线路 logo | Wikimedia Commons / Wikipedia，国家博物馆 logo 来自其官网（已下载到 `assets/logos/`；商标归各自所有，仅个人使用） | 不用 |
| 天安门图标 | 自己画的原创 SVG（`assets/logos/tiananmen.svg`） | 不用 |
| 航图 | 根据公开资料 + ADS-B 实测原创绘制（`charts.js` / `chartview.js`），**仅供参考，不可用于导航** | 不用 |
| 航班实际航迹 | [FlightAware](https://flightaware.com) 的 ADS-B 历史记录（手动查询后写进 `trip.js`） | 不用 |

## 加行程

只改 `trip.js`。每一天是 `days` 里的一项，每一段是 `items` 里的一项：

- `train` / `metro` / `car` / `walk`：`line` 线路名、`color` 颜色、`dep` / `arr` 出发和到达、`path` 地图上经过的点
  - `route`：引用 `routes.js` 里预先算好的道路 / 步行路线（OpenStreetMap + OSRM），`est` 目安分钟，`suggest: true` 标成「提案ルート」
- `flight`：`no` 航班号、`airline` 航空公司、`dep` / `arr` 里加 `code` 机场代码
- `transfer`：换乘提示
- `stay` / `spot` / `food`：住宿 / 景点 / 吃饭，写 `time`、`place`、`ll`，可选 `tag`、`lead`、`note`
- `dep` / `arr` 里的 `tz` 是时区（日本 9，中国 8），会用来算跨时区的航程时长

两段之间间隔 30 分钟以上，页面会自动显示「空档」。

## 本地预览

```sh
python3 -m http.server 8765
# 打开 http://localhost:8765
```
