# 旅行手帐 · Travel Journal Map

一个手帐风格的旅行计划页面：左边是行程，右边是地图。纯静态，部署在 GitHub Pages 上。

## 用到的免费服务（都没有用 Google）

| 用途 | 服务 | 要账号吗 |
| --- | --- | --- |
| 地图引擎 | [Leaflet](https://leafletjs.com) + [MapLibre GL](https://maplibre.org) | 不用 |
| 底图「手帐」「清爽」 | [OpenFreeMap](https://openfreemap.org)（OpenStreetMap 数据） | 不用 |
| 底图「水彩」 | [Stadia Maps](https://stadiamaps.com) · Stamen Watercolor | 免费账号，见下文 |
| 中文字体 | [霞鹜文楷 LXGW WenKai](https://github.com/lxgw/LxgwWenKai)（jsDelivr） | 不用 |
| 英文手写字体 | Caveat（Fontsource / jsDelivr） | 不用 |
| 图标 | [Tabler Icons](https://tabler.io/icons)（MIT，已下载到 `assets/icons/`） | 不用 |

## 加行程

只改 `trip.js`。每一天是 `days` 里的一项，每一段是 `items` 里的一项：

- `train` / `walk`：`line` 线路名、`color` 颜色、`dep` / `arr` 出发和到达、`path` 地图上经过的点
- `flight`：`no` 航班号、`airline` 航空公司、`dep` / `arr` 里加 `code` 机场代码
- `transfer`：换乘提示
- `dep` / `arr` 里的 `tz` 是时区（日本 9，中国 8），会用来算跨时区的航程时长

两段之间间隔 30 分钟以上，页面会自动显示「空档」。

## 打开「水彩」底图

本地预览（localhost）可以直接用。要在 GitHub Pages 上用：

1. 在 <https://client.stadiamaps.com/signup/> 注册免费账号
2. 新建一个 Property，在 Authentication 里加上域名 `<你的用户名>.github.io`

不用改代码。

## 本地预览

```sh
python3 -m http.server 8765
# 打开 http://localhost:8765
```
