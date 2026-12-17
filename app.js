(async () => {
  const T = window.TRIP;
  const $ = (s) => document.querySelector(s);
  const ICON = (n) => `url(assets/icons/${n}.svg)`;
  const TYPE = {
    train:    { icon: "train" },
    metro:    { icon: "train" },
    car:      { icon: "car" },
    ropeway:  { icon: "cable-car" },
    stroll:   { icon: "walk" },
    flight:   { icon: "plane-departure" },
    transfer: { icon: "transfer" },
    walk:     { icon: "walk" },
    spot:     { icon: "building-monument" },
    food:     { icon: "tools-kitchen-2" },
    stay:     { icon: "bed" },
    gap:      { icon: "clock" }
  };
  const PLACE = ["stay", "spot", "food"];
  const WEEK = "日月火水木金土";

  /* ---------- ユーティリティ ---------- */
  const pDate = (s) => { const [y, m, d] = s.split("-").map(Number); return new Date(y, m - 1, d); };
  const mins = (t) => { const [h, m] = t.split(":").map(Number); return h * 60 + m; };
  const utc = (time, tz) => (time ? mins(time) - (tz ?? 9) * 60 : null);
  const fmtDur = (m) => { const h = Math.floor(m / 60), r = m % 60; return (h ? h + "h" : "") + (r ? String(r).padStart(h ? 2 : 1, "0") + "m" : ""); };
  const fmtDurJP = (m) => { const h = Math.floor(m / 60), r = m % 60; return (h ? h + "時間" : "") + (r ? r + "分" : ""); };
  const km = (a, b) => {
    const R = 6371, rad = Math.PI / 180;
    const dLat = (b[0] - a[0]) * rad, dLng = (b[1] - a[1]) * rad;
    const x = Math.sin(dLat / 2) ** 2 + Math.cos(a[0] * rad) * Math.cos(b[0] * rad) * Math.sin(dLng / 2) ** 2;
    return Math.round(2 * R * Math.asin(Math.sqrt(x)));
  };
  const startPt = (it) => (it.dep ? it.dep : PLACE.includes(it.type) ? it : null);
  const endPt = (it) => (it.arr ? it.arr : PLACE.includes(it.type) ? it : null);
  // routes.js の実ルートを各区間に反映
  T.days.forEach((d) => d.items.forEach((it) => {
    const r = it.route && window.ROUTES && window.ROUTES[it.route];
    if (r) { it.path = r.path; it.est = it.est ?? r.min; it.km = it.km ?? r.km; }
  }));
  const xy = (ll) => [ll[1], ll[0]]; // データは [lat, lng]、MapLibre は [lng, lat]

  // Web メルカトル（0〜1 の正規化座標、y は下向き）
  const merc = ([lat, lng]) => [(lng + 180) / 360, (1 - Math.log(Math.tan(Math.PI / 4 + lat * Math.PI / 360)) / Math.PI) / 2];
  const unmerc = ([x, y]) => [Math.atan(Math.sinh(Math.PI * (1 - 2 * y))) * 180 / Math.PI, x * 360 - 180];

  /* ---------- 表紙 ---------- */
  document.title = `${T.title} · ${T.start.slice(0, 4)}`;
  $("#title").textContent = T.title;
  $("#subtitle").textContent = T.subtitle;
  const s = pDate(T.start);
  $("#ticket-date").textContent = `${s.getFullYear()}.${s.getMonth() + 1}.${s.getDate()} (${WEEK[s.getDay()]})`;
  const today = new Date(); today.setHours(0, 0, 0, 0);
  const left = Math.round((s - today) / 864e5);
  $("#countdown").textContent = left > 0 ? `あと ${left} 日` : left === 0 ? "今日出発！" : "旅の途中 ✿";

  /* ---------- 地図スタイル：水彩 + 日本語の地名 ---------- */
  const OSM = '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank">OpenStreetMap</a>';
  const style = {
    version: 8,
    glyphs: "https://tiles.openfreemap.org/fonts/{fontstack}/{range}.pbf",
    sources: {
      // Stamen Watercolor（スミソニアン Cooper Hewitt のミラー、登録不要）
      // WebGL は CORS が必要なので、画像プロキシ wsrv.nl（無料・登録不要）経由で読み込む
      watercolor: {
        type: "raster",
        tiles: ["https://wsrv.nl/?url=watercolormaps.collection.cooperhewitt.org/tile/watercolor/{z}/{x}/{y}.jpg&maxage=1y"],
        tileSize: 256,
        maxzoom: 16,
        attribution: '&copy; <a href="https://stamen.com" target="_blank">Stamen</a> (CC BY 3.0) / <a href="https://watercolormaps.collection.cooperhewitt.org/" target="_blank">Cooper Hewitt</a> · ' + OSM
      }
    },
    layers: [
      { id: "paper", type: "background", paint: { "background-color": "#f3ecdc" } },
      { id: "watercolor", type: "raster", source: "watercolor", paint: { "raster-saturation": -0.08, "raster-fade-duration": 150 } }
    ]
  };
  const LABEL_IDS = [];
  try {
    // 地名ラベル（OpenFreeMap、登録不要）
    const lib = await (await fetch("https://tiles.openfreemap.org/styles/liberty")).json();
    const KEEP = /^(label_|water_name|waterway_line_label|highway-name-(major|minor)|poi_transit|airport)/;
    style.sprite = lib.sprite;
    style.glyphs = lib.glyphs;
    style.sources.openmaptiles = {
      ...lib.sources.openmaptiles,
      attribution: '<a href="https://openfreemap.org" target="_blank">OpenFreeMap</a> · <a href="https://www.openmaptiles.org/" target="_blank">OpenMapTiles</a>'
    };
    lib.layers.filter((l) => l.type === "symbol" && KEEP.test(l.id)).forEach((l) => {
      l.layout = { ...l.layout, "text-field": ["coalesce", ["get", "name:ja"], ["get", "name:zh"], ["get", "name"]] };
      l.paint = { ...l.paint, "text-color": "#3b3226", "text-halo-color": "rgba(255,250,238,.92)", "text-halo-width": 1.6 };
      style.layers.push(l);
      LABEL_IDS.push(l.id);
    });
  } catch (e) { /* ラベルなしでも地図は表示する */ }

  /* ---------- 地図 ---------- */
  const map = new maplibregl.Map({
    container: "map",
    style,
    center: [128, 37],
    zoom: 4,
    maxZoom: 18,
    dragRotate: false,
    pitchWithRotate: false,
    attributionControl: { compact: true }
  });
  map.touchZoomRotate.disableRotation();
  map.keyboard.disableRotation();
  // ズームを速く（既定: ホイール 1/450、トラックパッド 1/100）
  map.scrollZoom.setWheelZoomRate(1 / 120);
  map.scrollZoom.setZoomRate(1 / 40);
  map.addControl(new maplibregl.NavigationControl({ showCompass: false }), "top-left");
  new ResizeObserver(() => map.resize()).observe($("#map")); // レイアウト確定後のサイズに合わせる

  await new Promise((r) => (map.loaded() ? r() : map.once("load", r)));

  // ルート用のソースとレイヤー
  map.addSource("route", { type: "geojson", data: { type: "FeatureCollection", features: [] } });
  const W = (base) => ["case", ["boolean", ["feature-state", "hl"], false], base + 3, base];
  map.addLayer({ id: "rail-casing", type: "line", source: "route", filter: ["==", ["get", "kind"], "rail"],
    layout: { "line-cap": "round", "line-join": "round" },
    paint: { "line-color": "#fffaf0", "line-width": W(9), "line-opacity": .9 } });
  map.addLayer({ id: "rail", type: "line", source: "route", filter: ["==", ["get", "kind"], "rail"],
    layout: { "line-cap": "round", "line-join": "round" },
    paint: { "line-color": ["get", "color"], "line-width": W(5) } });
  map.addLayer({ id: "car-casing", type: "line", source: "route", filter: ["==", ["get", "kind"], "car"],
    layout: { "line-cap": "round", "line-join": "round" },
    paint: { "line-color": "#fffaf0", "line-width": W(7), "line-opacity": .85 } });
  map.addLayer({ id: "car", type: "line", source: "route", filter: ["==", ["get", "kind"], "car"],
    layout: { "line-cap": "round", "line-join": "round" },
    paint: { "line-color": ["get", "color"], "line-width": W(4) } });
  map.addLayer({ id: "walk", type: "line", source: "route", filter: ["==", ["get", "kind"], "walk"],
    layout: { "line-cap": "round", "line-join": "round" },
    paint: { "line-color": ["get", "color"], "line-width": W(3.5), "line-dasharray": [0.2, 1.8] } });
  map.addLayer({ id: "flight", type: "line", source: "route", filter: ["==", ["get", "kind"], "flight"],
    paint: { "line-color": ["get", "color"], "line-width": W(3), "line-dasharray": [3, 3] } });
  map.addLayer({ id: "track", type: "line", source: "route", filter: ["==", ["get", "kind"], "track"],
    layout: { "line-cap": "round", "line-join": "round" },
    paint: { "line-color": ["get", "color"], "line-width": W(3), "line-opacity": .9 } });
  map.addLayer({ id: "link", type: "line", source: "route", filter: ["==", ["get", "kind"], "link"],
    layout: { "line-cap": "round" },
    paint: { "line-color": "#5a4a38", "line-opacity": .8, "line-width": W(2.5), "line-dasharray": [0.1, 2.6] } });
  // 簡易航図（出発方式・ILS・復行・待機・VOR など）。ズームすると表示、クリックで詳細
  map.addSource("charts", { type: "geojson", data: { type: "FeatureCollection", features: [] } });
  const CC = window.CHART_COL || {};
  const cf = (k) => ["==", ["get", "kind"], k];
  const CZ = 7.5;
  map.addLayer({ id: "ch-feather", type: "fill", source: "charts", minzoom: CZ, filter: cf("feather"), paint: { "fill-color": CC.loc, "fill-opacity": ["get", "op"] } });
  map.addLayer({ id: "ch-feather-line", type: "line", source: "charts", minzoom: CZ, filter: cf("feather"), paint: { "line-color": CC.loc, "line-width": 1 } });
  map.addLayer({ id: "ch-loc", type: "line", source: "charts", minzoom: CZ, filter: cf("loc"), paint: { "line-color": CC.loc, "line-width": 1.4, "line-dasharray": [6, 3] } });
  map.addLayer({ id: "ch-radial", type: "line", source: "charts", minzoom: CZ, filter: cf("radial"), paint: { "line-color": CC.radial, "line-width": 1.3, "line-dasharray": [4, 3] } });
  map.addLayer({ id: "ch-hold", type: "line", source: "charts", minzoom: CZ, filter: cf("hold"), paint: { "line-color": CC.hold, "line-width": 2.2 } });
  map.addLayer({ id: "ch-proc", type: "line", source: "charts", minzoom: CZ, filter: cf("proc"), layout: { "line-cap": "round", "line-join": "round" }, paint: { "line-color": CC.proc, "line-width": 3.5, "line-opacity": .9 } });
  map.addLayer({ id: "ch-missed", type: "line", source: "charts", minzoom: CZ, filter: cf("missed"), layout: { "line-join": "round" }, paint: { "line-color": CC.missed, "line-width": 3, "line-dasharray": [2.5, 1.5] } });
  map.addLayer({ id: "ch-rwy", type: "line", source: "charts", minzoom: 9, filter: cf("rwy"),
    paint: { "line-color": "#2b2b2b", "line-width": ["interpolate", ["exponential", 2], ["zoom"], 9, 2, 12, 6, 15, 40] } });
  // クリック判定を広げるための透明な太線
  map.addLayer({ id: "ch-hit", type: "line", source: "charts", minzoom: CZ, filter: ["in", ["get", "kind"], ["literal", ["proc", "missed", "hold", "loc", "radial"]]], paint: { "line-color": "#000", "line-opacity": 0, "line-width": 16 } });
  ["ch-hit", "ch-feather"].forEach((id) => {
    map.on("click", id, (e) => window.openChart && window.openChart(e.features[0].properties.chart));
    map.on("mouseenter", id, () => (map.getCanvas().style.cursor = "pointer"));
    map.on("mouseleave", id, () => (map.getCanvas().style.cursor = ""));
  });
  let chartMarkers = [];
  const syncChartMarkers = () => {
    const on = map.getZoom() >= CZ;
    chartMarkers.forEach((m) => (m.getElement().style.display = on ? "" : "none"));
  };
  map.on("zoom", syncChartMarkers);
  function drawCharts(ids) {
    chartMarkers.forEach((m) => m.remove());
    chartMarkers = [];
    const feats = [];
    if (window.chartGeo) ids.forEach((id) => {
      const ch = window.CHARTS[id];
      const g = window.chartGeo(id, { skipTrack: true });
      g.feats.forEach((f) => { f.properties.chart = id; feats.push(f); });
      const add = (ll, html, cls) => {
        const el = document.createElement("div");
        el.className = "chart-mk" + (cls ? " " + cls : "");
        el.innerHTML = html;
        el.addEventListener("click", (e) => { e.stopPropagation(); window.openChart(id); });
        chartMarkers.push(new maplibregl.Marker({ element: el, anchor: "center" }).setLngLat(xy(ll)).addTo(map));
      };
      g.marks.forEach((m) => add(m.ll, m.html));
      // 詳細を開くためのバッジ
      add(ch.badge || ch.view.center, `<button class="chart-badge">📐 ${ch.tab}<small>クリックで詳細</small></button>`, "badge");
    });
    map.getSource("charts").setData({ type: "FeatureCollection", features: feats });
    syncChartMarkers();
  }

  // 地名はルートの上に重ねる
  LABEL_IDS.forEach((id) => map.moveLayer(id));

  $("#btn-labels").onclick = (e) => {
    const on = e.currentTarget.classList.toggle("active");
    LABEL_IDS.forEach((id) => map.setLayoutProperty(id, "visibility", on ? "visible" : "none"));
  };

  // 航路の弧（メルカトル上の二次ベジェ曲線）
  function arc(a, b, bend = 0.18, n = 64) {
    const p0 = merc(a), p2 = merc(b);
    const dx = p2[0] - p0[0], dy = p2[1] - p0[1];
    const p1 = [(p0[0] + p2[0]) / 2 + dy * bend, (p0[1] + p2[1]) / 2 - dx * bend];
    const pts = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      pts.push(unmerc([u * u * p0[0] + 2 * u * t * p1[0] + t * t * p2[0], u * u * p0[1] + 2 * u * t * p1[1] + t * t * p2[1]]));
    }
    return { pts, mid: pts[n / 2], angle: Math.atan2(dy, dx) * 180 / Math.PI };
  }

  /* ---------- マーカー ---------- */
  let markers = [];
  const tip = new maplibregl.Popup({ className: "lbl", closeButton: false, closeOnClick: false, offset: 20 });
  function addMarker(ll, html, label, onTop) {
    const el = document.createElement("div");
    el.innerHTML = html;
    const m = new maplibregl.Marker({ element: el, anchor: "center" }).setLngLat(xy(ll)).addTo(map);
    if (onTop) el.style.zIndex = 2;
    if (label) {
      const show = () => tip.setLngLat(xy(ll)).setHTML(label).addTo(map);
      el.addEventListener("mouseenter", show);
      el.addEventListener("mouseleave", () => tip.remove());
      el.addEventListener("click", show);
    }
    markers.push(m);
  }
  const pinHTML = (color, icon, small) => `<div class="pin${small ? " small" : ""}" style="--c:${color};--icon:${ICON(icon)}"></div>`;

  /* ---------- 日付メニュー（目次） + 手帳 ---------- */
  const journal = $("#journal");
  const dnList = $("#dn-list"), dnCur = $("#dn-cur"), dnPrev = $("#dn-prev"), dnNext = $("#dn-next");
  let segs = [], dayBounds = null, areas = [];

  const md = (d) => { const dt = pDate(d.date); return `${dt.getMonth() + 1}/${dt.getDate()}`; };
  const wd = (d) => WEEK[pDate(d.date).getDay()];
  // その日のハイライト：便名・観光地・食事を最大4つ
  const highlights = (d) => {
    const hs = d.items.flatMap((it) =>
      it.type === "flight" ? [`✈ ${it.no}`] : it.type === "spot" || it.type === "food" ? [it.place.split(" ")[0]] : it.type === "stroll" ? [it.line.replace(/（.*）/, "")] : []);
    return hs.length ? hs.slice(0, 4).join(" · ") + (hs.length > 4 ? " …" : "") : d.blank ? d.blank[0] : "予定はまだ白紙";
  };

  T.days.forEach((d, i) => {
    const li = document.createElement("li");
    li.innerHTML = `<button class="dn-item" data-i="${i}">
        <b class="dn-no">D${i + 1}</b>
        <span class="dn-date">${md(d)}<small>(${wd(d)})</small></span>
        <span class="dn-body"><span class="dn-title">${d.title}</span><span class="dn-hl">${highlights(d)}</span></span>
        <span class="dn-count">${d.items.length ? `${d.items.length}件` : "未定"}</span>
      </button>`;
    li.firstElementChild.onclick = () => { toggleMenu(false); showDay(i, true); };
    dnList.appendChild(li);
  });
  function toggleMenu(open = dnList.hidden) {
    dnList.hidden = !open;
    dnCur.setAttribute("aria-expanded", open);
    // 開いた目次が画面の下にはみ出すなら、全部見えるところまでスクロール
    if (open) {
      const over = dnList.getBoundingClientRect().bottom - window.innerHeight + 12;
      if (over > 0) window.scrollBy({ top: over, behavior: "smooth" });
    }
  }
  dnCur.onclick = (e) => { e.stopPropagation(); toggleMenu(); };
  document.addEventListener("click", (e) => { if (!e.target.closest("#daynav")) toggleMenu(false); });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") toggleMenu(false);
    if (e.target.closest("input, textarea") || $("#chart-modal:not([hidden])")) return;
    if (e.key === "ArrowLeft" && curDay > 0) showDay(curDay - 1, true);
    if (e.key === "ArrowRight" && curDay < T.days.length - 1) showDay(curDay + 1, true);
  });
  dnPrev.onclick = () => curDay > 0 && showDay(curDay - 1, true);
  dnNext.onclick = () => curDay < T.days.length - 1 && showDay(curDay + 1, true);

  function withGaps(items) {
    // 移動のあと、次の予定まで 30 分以上あれば自動で表示
    const out = [];
    let lastArr = null;
    items.forEach((it) => {
      const st = startPt(it);
      if (st && lastArr != null) {
        const g = utc(st.time, st.tz) - lastArr;
        if (g >= 30) out.push({ type: "gap", text: `${it.type === "flight" ? "搭乗まで" : "次の予定まで"} ${fmtDurJP(g)}` });
      }
      out.push(it);
      if (it.arr) lastArr = utc(it.arr.time, it.arr.tz);
      else if (it.type !== "transfer") lastArr = null;
    });
    return out;
  }

  function cardHTML(it) {
    const c = it.color || "var(--ink)";
    const ico = (color) => `<div class="ico" style="--c:${color};--icon:${ICON(TYPE[it.type].icon)}"></div>`;

    if (it.type === "transfer" || it.type === "gap") {
      return `${ico(it.type === "gap" ? "var(--blue)" : "var(--mustard)")}<span class="note">${it.text}</span>`;
    }
    if (it.type === "walk") {
      const info = [it.est ? `約${it.est}分` : "", it.km ? `${it.km}km` : ""].filter(Boolean).join("・");
      return `${ico("#7a6c58")}<span class="note">${it.dep.time ? `<b>${it.dep.time}</b> ` : ""}徒歩${info ? ` ${info}` : ""}　${it.dep.place} → ${it.arr.place}${it.arr.time ? ` <b>${it.arr.time}</b>` : ""}${it.note ? `<br><small>${it.note}</small>` : ""}</span>`;
    }

    if (PLACE.includes(it.type)) {
      return `${ico(c)}
        <div class="card place" style="--c:${c}">
          ${it.time || it.end ? `<div class="t">${it.time || ""}${it.time && it.approx ? `<small class="approx">頃</small>` : ""}${it.end ? `<small>〜${it.end}</small>` : ""}</div>` : ""}
          <div class="body">
            ${it.lead ? `<div class="lead">${it.lead} →</div>` : ""}
            ${it.logos ? `<div class="logos place-logos">${it.logos.map((src) => `<img src="${src}" alt="">`).join("")}</div>` : ""}
            <span class="tag">${it.tag || ""}</span>
            <div class="p">${it.place}</div>
            <div class="e">${it.en || ""}</div>
            ${it.note ? `<div class="memo">${it.note}</div>` : ""}
          </div>
        </div>`;
    }

    const dep = it.dep || {}, arr = it.arr || {};
    let mid = dep.time && arr.time ? fmtDur(utc(arr.time, arr.tz) - utc(dep.time, dep.tz)) : it.est ? `約${it.est}分` : "";
    if ((it.type === "car" || it.type === "stroll") && it.km) mid = [mid, `${it.km}km`].filter(Boolean).join(" · ");
    if (it.type === "flight") mid = [mid, km(dep.ll, arr.ll).toLocaleString() + " km"].filter(Boolean).join(" · ");
    const tag = (it.type === "flight" ? `${it.no} · ${it.airline}` : it.line) + (it.suggest ? "（提案ルート）" : "");
    const leg = (p, cls) => `
      <div class="leg ${cls}">
        <div class="t ${p.time ? "" : "empty"}">${p.time || "--:--"}${p.time && it.approx ? `<small class="approx">頃</small>` : ""}</div>
        ${p.code ? `<div class="code">${p.code}</div>` : ""}
        <div class="p">${p.place}</div>
        <div class="e">${p.en || ""}</div>
      </div>`;
    const logos = it.logos ? `<div class="logos">${it.logos.map((src) => `<img src="${src}" alt="">`).join("")}</div>` : "";
    const info = it.info ? `
        <details class="info" onclick="event.stopPropagation()">
          <summary>フライト詳細（航路・滑走路・進入）</summary>
          <dl>${it.info.rows.map(([k, v]) => `<dt>${k}</dt><dd>${v}</dd>`).join("")}</dl>
          <p class="src">${it.info.source}</p>
        </details>` : "";
    return `${ico(c)}
      <div class="card" style="--c:${c}">
        <div class="card-head">${logos}<span class="tag">${tag}</span></div>
        <div class="legs">${leg(dep, "from")}<div class="arrow" style="--c:${c}">${mid}</div>${leg(arr, "to")}</div>
        ${it.note ? `<div class="memo">${it.note}</div>` : ""}
        ${it.charts && window.openChart ? `<div class="chart-btns">${it.charts.map(([id, label]) => `<button class="chart-btn" data-chart="${id}">📐 ${label}</button>`).join("")}</div>` : ""}
        ${info}
      </div>`;
  }

  let curDay = 0;
  function showDay(i, scroll) {
    curDay = i;
    const d = T.days[i];
    const dt = pDate(d.date);
    dnList.querySelectorAll(".dn-item").forEach((b) => b.classList.toggle("active", +b.dataset.i === i));
    dnCur.innerHTML = `<b>D${i + 1}</b><span class="dn-date">${md(d)}<small>(${wd(d)})</small></span><span class="dn-title">${d.title}</span><span class="dn-open">目次<i>▾</i></span>`;
    dnPrev.disabled = i === 0;
    dnNext.disabled = i === T.days.length - 1;

    const items = withGaps(d.items);
    journal.innerHTML = `
      <article class="day">
        <div class="day-head">
          <div class="day-num">D${i + 1}</div>
          <div class="day-meta">
            <div class="date">${dt.getFullYear()}.${dt.getMonth() + 1}.${dt.getDate()} · ${WEEK[dt.getDay()]}曜日</div>
            <h2>${d.title}</h2>
          </div>
          ${d.stamp ? `<div class="stamp"><span>${d.stamp.top}</span><i>${d.stamp.mid}</i><span>${d.stamp.bottom}</span></div>` : ""}
        </div>
        ${items.length ? "" : `<div class="blank-day"><b>${d.blank ? d.blank[0] : "この日はまだ白紙です"}</b><span>${d.blank ? d.blank[1] : "予定が決まったら書き込みましょう ✎"}</span></div>`}
        <ol class="timeline">
          ${items.map((it, k) => `<li class="item ${["transfer", "gap", "walk"].includes(it.type) ? "mini " + it.type : ""}" data-k="${k}">${cardHTML(it)}</li>`).join("")}
        </ol>
      </article>`;

    drawDay(items);
    journal.querySelectorAll(".item").forEach((li) => {
      const k = +li.dataset.k;
      li.addEventListener("click", (e) => {
        const cb = e.target.closest(".chart-btn");
        if (cb) { window.openChart(cb.dataset.chart); return; }
        focusSeg(k);
        // 手機：押したカードが上の地図に隠れていたら、地図のすぐ下まで少しだけ動かす
        if (window.matchMedia("(max-width: 860px)").matches) {
          const mapBottom = $("#daynav").getBoundingClientRect().bottom; // 地図＋日付メニューの下端
          const top = li.getBoundingClientRect().top;
          if (top < mapBottom + 8) window.scrollBy({ top: top - mapBottom - 8, behavior: "smooth" });
        }
      });
      li.addEventListener("mouseenter", () => hl(k, true));
      li.addEventListener("mouseleave", () => hl(k, false));
    });
    $("#map-caption").textContent = `D${i + 1} · ${d.title}`;
    if (!items.length && d.center) map.flyTo({ center: xy(d.center), zoom: d.zoom || 11, duration: 600 });
    // 日を切り替えたら、その日の見出しまで戻す
    if (scroll) journal.scrollIntoView({ block: "start", behavior: "smooth" });
  }

  const boundsOf = (lls) => lls.reduce((b, ll) => b.extend(xy(ll)), new maplibregl.LngLatBounds(xy(lls[0]), xy(lls[0])));

  function drawDay(items) {
    markers.forEach((m) => m.remove());
    markers = [];
    tip.remove();
    segs = [];
    const features = [];
    const placed = new Set();
    const all = [];
    let fid = 0;
    const addLine = (seg, kind, coords, color) => {
      const id = ++fid;
      features.push({ type: "Feature", id, properties: { kind, color }, geometry: { type: "LineString", coordinates: coords.map(xy) } });
      seg.ids.push(id);
      all.push(...coords);
    };
    const addPin = (p, color, icon, small, label) => {
      const key = p.ll.join(",");
      all.push(p.ll);
      if (placed.has(key)) return;
      placed.add(key);
      addMarker(p.ll, pinHTML(color, icon, small), `${p.time ? `<b>${p.time}</b>` : ""}${label || p.place}`, !small);
    };

    let prevEnd = null;
    items.forEach((it, k) => {
      const seg = { ids: [], lls: [] };

      // 場所どうしは点線でつなぐ（順路のイメージ、実際の経路ではない）
      const st = startPt(it);
      if (st && prevEnd && !it.dep && prevEnd.ll.join() !== st.ll.join()) {
        addLine(seg, "link", [prevEnd.ll, st.ll]);
        seg.lls.push(prevEnd.ll, st.ll);
      }

      if (["train", "metro", "car", "walk", "stroll", "ropeway"].includes(it.type)) {
        const pts = it.path || [it.dep.ll, it.arr.ll];
        addLine(seg, it.type === "walk" || it.type === "stroll" ? "walk" : it.type === "car" ? "car" : "rail", pts, it.color);
        (it.spots || []).forEach((sp) => {
          addMarker(sp.ll, `<div class="spot-mk" style="--c:${it.color}"><i></i><span>${sp.name}</span></div>`, sp.name);
          seg.lls.push(sp.ll);
        });
        seg.lls.push(...pts);
        if (it.type === "train" || it.type === "metro") {
          addPin(it.dep, it.color, "train", true, `${it.dep.place}駅`);
          addPin(it.arr, it.color, "train", true, `${it.arr.place}駅`);
        } else if (it.type === "car") {
          addPin(it.dep, it.color, "car", true);
        }
      } else if (it.type === "flight") {
        if (it.track) {
          // 実際の航跡。受信なしの区間は破線でつなぐ
          it.track.forEach((part, i) => {
            addLine(seg, "track", part, it.color);
            seg.lls.push(...part);
            const next = it.track[i + 1];
            if (next) addLine(seg, "flight", [part[part.length - 1], next[0]], it.color);
          });
          // いちばん長い区間の「距離の」まん中に飛行機を置く（点の数ではなく）
          const main = it.track.reduce((a, b) => (km(a[0], a[a.length - 1]) >= km(b[0], b[b.length - 1]) ? a : b));
          const segLen = main.slice(1).map((p, k) => km(main[k], p));
          let half = segLen.reduce((x, y) => x + y, 0) / 2, k = 0;
          while (k < segLen.length - 1 && half > segLen[k]) half -= segLen[k++];
          const t = segLen[k] ? half / segLen[k] : 0;
          const pos = [main[k][0] + (main[k + 1][0] - main[k][0]) * t, main[k][1] + (main[k + 1][1] - main[k][1]) * t];
          const p0 = merc(main[k]), p1 = merc(main[k + 1]);
          addMarker(pos, `<div class="plane-mk" style="transform:rotate(${Math.atan2(p1[1] - p0[1], p1[0] - p0[0]) * 180 / Math.PI}deg)"></div>`);
          [it.dep.rwy, it.arr.rwy].filter(Boolean).forEach((r) => addMarker(r.ll, `<div class="rwy">${r.name}</div>`));
        } else {
          const a = arc(it.dep.ll, it.arr.ll);
          addLine(seg, "flight", a.pts, it.color);
          seg.lls.push(...a.pts);
          addMarker(a.mid, `<div class="plane-mk" style="transform:rotate(${a.angle}deg)"></div>`);
        }
        addPin(it.dep, it.color, "plane-departure", false, `${it.dep.code} ${it.dep.place}`);
        addPin(it.arr, it.color, "plane-arrival", false, `${it.arr.code} ${it.arr.place}`);
      } else if (PLACE.includes(it.type)) {
        addPin(it, it.color || "#3b3226", TYPE[it.type].icon, false);
        seg.lls.push(it.ll);
      } else if (it.ll) {
        addPin({ ll: it.ll, place: it.text }, "#e3b04b", TYPE[it.type].icon, true);
        seg.lls.push(it.ll);
      }
      segs[k] = seg;

      const en = endPt(it);
      if (en) prevEnd = en;
    });

    // 航空便の前後でエリアを分ける（例：大阪 / 北京）
    areas = [];
    let cur = [];
    items.forEach((it, k) => {
      if (it.type === "flight") { if (cur.length) areas.push(cur); cur = []; return; }
      cur.push(...segs[k].lls);
    });
    if (cur.length) areas.push(cur);
    renderAreaChips();

    map.getSource("route").setData({ type: "FeatureCollection", features });
    drawCharts(items.flatMap((it) => (it.charts || []).map((c) => c[0])));
    dayBounds = all.length ? boundsOf(all) : null;
    fitAll();
  }

  function renderAreaChips() {
    const box = $("#area-chips");
    box.innerHTML = "";
    if (areas.length < 2) return;
    const d = T.days[curDay];
    const names = (d.areas || d.title.split("→").map((x) => x.trim()));
    areas.forEach((lls, i) => {
      const b = document.createElement("button");
      b.className = "chip";
      b.textContent = names[i] || `エリア${i + 1}`;
      b.onclick = () => {
        journal.querySelectorAll(".item").forEach((x) => x.classList.remove("active"));
        map.fitBounds(boundsOf(lls), { padding: pad(), maxZoom: 15, duration: 600 });
      };
      box.appendChild(b);
    });
  }

  const pad = () => (window.matchMedia("(max-width: 860px)").matches ? 40 : 70);
  function fitAll() {
    if (dayBounds) map.fitBounds(dayBounds, { padding: pad(), duration: 600 });
    journal.querySelectorAll(".item").forEach((x) => x.classList.remove("active"));
  }
  function focusSeg(k) {
    const sg = segs[k];
    journal.querySelectorAll(".item").forEach((x) => x.classList.toggle("active", +x.dataset.k === k));
    if (!sg || !sg.lls.length) return;
    const b = boundsOf(sg.lls);
    if (sg.lls.length === 1) map.flyTo({ center: xy(sg.lls[0]), zoom: 15, duration: 600 });
    else map.fitBounds(b, { padding: pad(), maxZoom: 15.5, duration: 600 });
  }
  function hl(k, on) {
    const sg = segs[k];
    if (sg) sg.ids.forEach((id) => map.setFeatureState({ source: "route", id }, { hl: on }));
  }

  $("#btn-all").onclick = fitAll;

  // 旅行中は今日の日を、それ以外は 1 日目を開く
  const todayStr = new Date().toLocaleDateString("sv");
  showDay(Math.max(0, T.days.findIndex((d) => d.date === todayStr)));
})();
