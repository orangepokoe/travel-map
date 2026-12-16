/* 航図ビューア：CHARTS のデータを MapLibre の淡色地図と SVG で描く */
(() => {
  const C = window.CHARTS || {};
  const $ = (s) => document.querySelector(s);
  const xy = (ll) => [ll[1], ll[0]];
  const KM_LAT = 111.32;
  const kmLng = (lat) => 111.32 * Math.cos(lat * Math.PI / 180);
  const offset = (ll, brgDeg, km) => {
    const b = brgDeg * Math.PI / 180;
    return [ll[0] + (km * Math.cos(b)) / KM_LAT, ll[1] + (km * Math.sin(b)) / kmLng(ll[0])];
  };
  const bearing = (a, b) => (Math.atan2((b[1] - a[1]) * kmLng(a[0]), (b[0] - a[0]) * KM_LAT) * 180 / Math.PI + 360) % 360;
  const dist = (a, b) => Math.hypot((b[1] - a[1]) * kmLng(a[0]), (b[0] - a[0]) * KM_LAT);

  const COL = { proc: "#1b3f8f", radial: "#1b3f8f", missed: "#c2185b", track: "#e07b00", loc: "#1b3f8f", rwy: "#1f1f1f", hold: "#c2185b" };

  let map = null, markers = [], ready = null, current = null;

  function buildModal() {
    const el = document.createElement("div");
    el.id = "chart-modal";
    el.hidden = true;
    el.innerHTML = `
      <div class="cm-sheet" role="dialog" aria-modal="true" aria-label="航図">
        <div class="cm-top">
          <div class="cm-tabs"></div>
          <button class="cm-close" aria-label="閉じる">✕</button>
        </div>
        <div class="cm-body">
          <div class="cm-main">
            <div class="cm-head"></div>
            <div class="cm-mapwrap"><div id="chart-map"></div><div class="cm-north">N<br>▲</div></div>
            <div class="cm-profile"></div>
          </div>
          <aside class="cm-side"></aside>
        </div>
        <div class="cm-nfn">NOT FOR NAVIGATION ／ 航法には使用しないでください（個人の旅行記録用の参考図）</div>
      </div>`;
    document.body.appendChild(el);
    el.addEventListener("click", (e) => { if (e.target === el) close(); });
    el.querySelector(".cm-close").onclick = close;
    document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !el.hidden) close(); });
    return el;
  }

  function initMap() {
    if (ready) return ready;
    ready = (async () => {
      let style = "https://tiles.openfreemap.org/styles/positron";
      try {
        const s = await (await fetch(style)).json();
        s.layers.forEach((l) => {
          if (l.type === "symbol" && l.layout && l.layout["text-field"]) {
            l.layout["text-field"] = ["coalesce", ["get", "name:ja"], ["get", "name:zh"], ["get", "name"]];
          }
        });
        style = s;
      } catch (e) { /* URL のまま使う */ }
      map = new maplibregl.Map({ container: "chart-map", style, center: [135, 34.5], zoom: 9, dragRotate: false, attributionControl: { compact: true } });
      map.touchZoomRotate.disableRotation();
      map.scrollZoom.setWheelZoomRate(1 / 120);
      map.scrollZoom.setZoomRate(1 / 40);
      map.addControl(new maplibregl.NavigationControl({ showCompass: false }), "top-left");
      map.addControl(new maplibregl.ScaleControl({ unit: "metric" }), "bottom-left");
      await new Promise((r) => map.once("load", r));
      map.addSource("chart", { type: "geojson", data: { type: "FeatureCollection", features: [] } });
      const f = (k) => ["==", ["get", "kind"], k];
      map.addLayer({ id: "c-feather", type: "fill", source: "chart", filter: f("feather"), paint: { "fill-color": COL.loc, "fill-opacity": ["get", "op"] } });
      map.addLayer({ id: "c-feather-line", type: "line", source: "chart", filter: f("feather"), paint: { "line-color": COL.loc, "line-width": 1 } });
      map.addLayer({ id: "c-loc", type: "line", source: "chart", filter: f("loc"), paint: { "line-color": COL.loc, "line-width": 1.2, "line-dasharray": [6, 3] } });
      map.addLayer({ id: "c-radial", type: "line", source: "chart", filter: f("radial"), paint: { "line-color": COL.radial, "line-width": 1.2, "line-dasharray": [4, 3] } });
      map.addLayer({ id: "c-track", type: "line", source: "chart", filter: f("track"), layout: { "line-cap": "round", "line-join": "round" }, paint: { "line-color": COL.track, "line-width": 2.5, "line-dasharray": [0.6, 1.6] } });
      map.addLayer({ id: "c-hold", type: "line", source: "chart", filter: f("hold"), paint: { "line-color": COL.hold, "line-width": 2 } });
      map.addLayer({ id: "c-proc", type: "line", source: "chart", filter: f("proc"), layout: { "line-cap": "round", "line-join": "round" }, paint: { "line-color": COL.proc, "line-width": 3.5 } });
      map.addLayer({ id: "c-missed", type: "line", source: "chart", filter: f("missed"), layout: { "line-join": "round" }, paint: { "line-color": COL.missed, "line-width": 3, "line-dasharray": [2.5, 1.5] } });
      map.addLayer({ id: "c-rwy", type: "line", source: "chart", filter: f("rwy"), layout: { "line-cap": "butt" },
        paint: { "line-color": COL.rwy, "line-width": ["interpolate", ["exponential", 2], ["zoom"], 8, 2.5, 12, 7, 15, 45] } });
    })();
    return ready;
  }

  const line = (kind, pts, props = {}) => ({ type: "Feature", properties: { kind, ...props }, geometry: { type: "LineString", coordinates: pts.map(xy) } });
  const poly = (kind, pts, props = {}) => ({ type: "Feature", properties: { kind, ...props }, geometry: { type: "Polygon", coordinates: [[...pts, pts[0]].map(xy)] } });

  function holdPts(h) {
    // 右旋回（R）の待機経路：インバウンド → フィックス → 旋回 → アウトバウンド → 旋回
    const side = h.turn === "L" ? -90 : 90, d = 3.4, n = 16, pts = [];
    const start = offset(h.fix, h.inboundDeg + 180, h.legKm);
    pts.push(start, h.fix);
    const c1 = offset(h.fix, h.inboundDeg + side, d / 2);
    for (let i = 1; i <= n; i++) pts.push(offset(c1, h.inboundDeg - side + (side * 2 * i) / n, d / 2));
    const outEnd = offset(start, h.inboundDeg + side, d);
    pts.push(outEnd);
    const c2 = offset(start, h.inboundDeg + side, d / 2);
    for (let i = 1; i <= n; i++) pts.push(offset(c2, h.inboundDeg + side + (side * 2 * i) / n, d / 2));
    return pts;
  }

  const addMk = (ll, html, anchor = "center") => {
    const el = document.createElement("div");
    el.innerHTML = html;
    markers.push(new maplibregl.Marker({ element: el, anchor }).setLngLat(xy(ll)).addTo(map));
  };
  const arrowHTML = (deg, color) => `<svg class="c-arrow" width="16" height="16" viewBox="-8 -8 16 16" style="transform:rotate(${deg}deg)"><path d="M0,-7 L5,5 L0,2 L-5,5 Z" fill="${color}"/></svg>`;
  const vorHTML = (n) => `<div class="c-vor"><svg width="30" height="30" viewBox="-15 -15 30 30"><polygon points="-7,-12 7,-12 14,0 7,12 -7,12 -14,0" fill="#fff" stroke="${COL.proc}" stroke-width="2"/><circle r="2.5" fill="${COL.proc}"/></svg><div class="c-box">${n.name}<br><b>${n.id}</b> ${n.freq}<br><small>${n.type}</small></div></div>`;
  const fixHTML = (f) => `<div class="c-fix"><svg width="18" height="16" viewBox="0 0 18 16"><polygon points="9,1 17,15 1,15" fill="#fff" stroke="${COL.proc}" stroke-width="2"/></svg><div class="c-label">${f.id}${f.note ? `<small>${f.note}</small>` : ""}</div></div>`;

  // 航図の線と記号をまとめて作る（メイン地図と航図ビューアで共用）
  function buildGeo(ch, opt = {}) {
    const feats = [], marks = [];
    const mk = (ll, html) => marks.push({ ll, html });
    ch.runways.forEach((r) => {
      feats.push(line("rwy", [r.a, r.b]));
      if (opt.rwyLabels) {
        const brg = bearing(r.a, r.b);
        mk(offset(r.a, brg + 180, 0.9), `<div class="c-rwy">${r.la}</div>`);
        mk(offset(r.b, brg, 0.9), `<div class="c-rwy">${r.lb}</div>`);
      }
    });
    if (ch.localizer) {
      const L = ch.localizer, back = bearing(L.end, L.thr);
      feats.push(line("loc", [L.thr, offset(L.thr, back, L.lengthKm)]));
      const fl = offset(L.thr, back, 14), w = 1.6;
      feats.push(poly("feather", [L.thr, offset(fl, back - 90, w), fl], { op: 0.35 }), poly("feather", [L.thr, fl, offset(fl, back + 90, w)], { op: 0.04 }));
      mk(offset(L.thr, back, 20), `<div class="c-note c-loclabel">ILS RWY 01<br>${Math.round(bearing(L.thr, L.end))}°（真方位）<br>降下角 3°</div>`);
    }
    ch.lines.forEach((l) => {
      if (l.kind === "track" && opt.skipTrack) return;
      feats.push(line(l.kind, l.pts));
      if (l.kind === "proc" || l.kind === "missed") {
        for (let i = 1; i < l.pts.length; i++) {
          if (dist(l.pts[i - 1], l.pts[i]) < 2.5) continue;
          mk([(l.pts[i - 1][0] + l.pts[i][0]) / 2, (l.pts[i - 1][1] + l.pts[i][1]) / 2], arrowHTML(bearing(l.pts[i - 1], l.pts[i]), COL[l.kind]));
        }
      }
      if (l.kind === "radial" && l.label) {
        mk([(l.pts[0][0] + l.pts[1][0]) / 2, (l.pts[0][1] + l.pts[1][1]) / 2], `<div class="c-radial" style="transform:rotate(${bearing(l.pts[0], l.pts[1]) - 90}deg)">${l.label}</div>`);
      }
    });
    if (ch.hold) feats.push(line("hold", holdPts(ch.hold)));
    ch.navaids.forEach((n) => mk(n.ll, vorHTML(n)));
    ch.fixes.forEach((f) => mk(f.ll, fixHTML(f)));
    if (opt.notes) ch.notes.forEach((n) => mk(n.ll, `<div class="c-note">${n.text}</div>`));
    return { feats, marks };
  }
  window.chartGeo = (id, opt) => buildGeo(C[id], opt);
  window.CHART_COL = COL;

  function render(id) {
    const ch = C[id];
    current = id;
    document.querySelectorAll(".cm-tab").forEach((t) => t.classList.toggle("active", t.dataset.id === id));

    // 見出し
    $(".cm-head").innerHTML = `
      <div class="cm-hbox cm-apt"><b>${ch.icao}</b> / ${ch.iata}<br><span>${ch.airport}</span></div>
      <div class="cm-hbox cm-title"><b>${ch.title}</b><br><span>${ch.subtitle}</span></div>
      <div class="cm-hbox"><span>標高</span><br><b>${ch.elev}</b></div>`;

    // 右側：ブリーフィング・凡例・出典
    $(".cm-side").innerHTML = `
      <h4>ブリーフィング</h4>
      <dl>${ch.briefing.map(([k, v]) => `<dt>${k}</dt><dd>${v}</dd>`).join("")}</dl>
      <h4>凡例</h4>
      <ul class="cm-legend">
        ${ch.lines.some((l) => l.kind === "proc") ? `<li><i style="border-top:3.5px solid ${COL.proc}"></i>出発方式（公開資料の記載）</li>` : ""}
        ${ch.localizer ? `<li><i style="border-top:2px dashed ${COL.loc}"></i>ILS 最終進入コース</li>` : ""}
        ${ch.lines.some((l) => l.kind === "radial") ? `<li><i style="border-top:2px dashed ${COL.radial}"></i>VOR 径線（ラジアル）</li>` : ""}
        ${ch.lines.some((l) => l.kind === "missed") ? `<li><i style="border-top:3px dashed ${COL.missed}"></i>復行（ゴーアラウンド）経路</li>` : ""}
        ${ch.hold ? `<li><i style="border-top:2px solid ${COL.hold}"></i>待機経路（模式）</li>` : ""}
        <li><i style="border-top:3px dotted ${COL.track}"></i>実際の航跡（ADS-B 12/16）</li>
        <li><span class="lg-vor">⬡</span>VOR/DME　<span class="lg-fix">△</span>ウェイポイント</li>
      </ul>
      <h4>出典</h4>
      <ul class="cm-src">${ch.sources.map((s) => `<li>${s}</li>`).join("")}</ul>`;

    // 地図
    initMap().then(() => {
      markers.forEach((m) => m.remove());
      markers = [];
      const g = buildGeo(ch, { notes: true, rwyLabels: true });
      const feats = g.feats;
      g.marks.forEach((m) => addMk(m.ll, m.html));
      map.getSource("chart").setData({ type: "FeatureCollection", features: feats });
      map.resize();
      // 方式・航跡・滑走路がすべて入るように表示範囲を合わせる
      const all = [...ch.runways.flatMap((r) => [r.a, r.b]), ...ch.navaids.map((n) => n.ll), ...ch.fixes.map((f) => f.ll),
        ...ch.lines.filter((l) => l.kind !== "track" || !ch.fitIgnoreTrack).flatMap((l) => (ch.fitPoints ? [] : l.pts)), ...(ch.fitPoints || [])];
      const bb = all.reduce((b, ll) => b.extend(xy(ll)), new maplibregl.LngLatBounds(xy(all[0]), xy(all[0])));
      map.fitBounds(bb, { padding: { top: 40, bottom: 40, left: 60, right: 60 }, duration: 0 });
    });

    // 断面図
    $(".cm-profile").innerHTML = ch.profile.type === "climb" ? climbSVG(ch.profile) : approachSVG(ch.profile);
  }

  /* ---------- 断面図（SVG） ---------- */
  const W = 760, H = 190, PL = 54, PR = 16, PT = 26, PB = 34;
  function axes(xMin, xMax, yMax, xLabel, xTicks, yTicks, flip) {
    const X = (v) => flip ? PL + (xMax - v) / (xMax - xMin) * (W - PL - PR) : PL + (v - xMin) / (xMax - xMin) * (W - PL - PR);
    const Y = (v) => H - PB - v / yMax * (H - PT - PB);
    let g = "";
    yTicks.forEach((t) => g += `<line x1="${PL}" x2="${W - PR}" y1="${Y(t)}" y2="${Y(t)}" class="grid"/><text x="${PL - 6}" y="${Y(t) + 4}" text-anchor="end">${t.toLocaleString()}m</text>`);
    xTicks.forEach((t) => g += `<line y1="${PT}" y2="${H - PB}" x1="${X(t)}" x2="${X(t)}" class="grid"/><text x="${X(t)}" y="${H - PB + 15}" text-anchor="middle">${t}</text>`);
    g += `<text x="${(W + PL) / 2}" y="${H - 4}" text-anchor="middle" class="ax">${xLabel}</text>`;
    g += `<line x1="${PL}" x2="${W - PR}" y1="${Y(0)}" y2="${Y(0)}" class="ground"/>`;
    return { X, Y, g };
  }

  function climbSVG(p) {
    let d = 0;
    const pts = p.pts.map((q, i) => { if (i) d += dist(p.pts[i - 1], q); return [d, q[2]]; });
    const xMax = Math.ceil(d / 10) * 10, yMax = 6000;
    const { X, Y, g } = axes(0, xMax, yMax, "離陸地点からの飛行距離（km）", Array.from({ length: xMax / 10 + 1 }, (_, i) => i * 10), [0, 2000, 4000, 6000]);
    const path = pts.map((q, i) => `${i ? "L" : "M"}${X(q[0]).toFixed(1)},${Y(q[1]).toFixed(1)}`).join("");
    const marks = (p.marks || []).map((m) => `<line x1="${X(pts[m.i][0])}" x2="${X(pts[m.i][0])}" y1="${Y(pts[m.i][1])}" y2="${H - PB}" class="mk"/><polygon points="${X(pts[m.i][0])},${Y(pts[m.i][1]) - 14} ${X(pts[m.i][0]) + 6},${Y(pts[m.i][1]) - 4} ${X(pts[m.i][0]) - 6},${Y(pts[m.i][1]) - 4}" fill="#fff" stroke="${COL.proc}" stroke-width="1.6"/><text x="${X(pts[m.i][0]) + 8}" y="${Y(pts[m.i][1]) - 8}" class="lbl">${m.label} ${pts[m.i][1].toLocaleString()}m</text>`).join("");
    return `<svg viewBox="0 0 ${W} ${H}" class="prof"><text x="${PL}" y="16" class="ttl">上昇プロファイル（ADS-B 実測 12/16）</text>${g}
      <path d="${path}" fill="none" stroke="${COL.track}" stroke-width="2.5"/>
      ${pts.map((q) => `<circle cx="${X(q[0])}" cy="${Y(q[1])}" r="2.6" fill="${COL.track}"/>`).join("")}
      <text x="${X(0) + 4}" y="${Y(0) - 6}" class="lbl">RWY 06L</text>${marks}</svg>`;
  }

  function approachSVG(p) {
    const xMax = 30, xMin = -8, yMax = 1600;
    const { X, Y, g } = axes(xMin, xMax, yMax, "滑走路 01 の進入端までの距離（km）　→ 着陸方向", [30, 25, 20, 15, 10, 5, 0, -5], [0, 400, 800, 1200, 1600], true);
    const gp = (km) => p.elev + km * 1000 * Math.tan(3 * Math.PI / 180);
    const obs = p.pts.map((q) => [Math.sign(p.thr[0] - q[0]) * dist(q, p.thr), q[2]]);
    const mapt = X(0);
    return `<svg viewBox="0 0 ${W} ${H}" class="prof"><text x="${PL}" y="16" class="ttl">進入プロファイル：3° パス（理論値）と ADS-B 実測</text>${g}
      <line x1="${X(28)}" y1="${Y(gp(28))}" x2="${X(0)}" y2="${Y(p.elev)}" stroke="${COL.loc}" stroke-width="2.5"/>
      <text x="${X(27)}" y="${Y(gp(27)) - 8}" class="lbl" fill="${COL.loc}">3° グライドパス</text>
      ${obs.map((q) => `<circle cx="${X(q[0])}" cy="${Y(q[1])}" r="3" fill="${COL.track}"/>`).join("")}
      <text x="${X(14)}" y="${Y(1000) - 4}" class="lbl" fill="${COL.track}">● 実測（気圧高度）</text>
      <rect x="${X(0)}" y="${Y(0) - 3}" width="${X(-3.8) - X(0)}" height="6" fill="${COL.rwy}"/>
      <text x="${X(0) - 4}" y="${Y(0) - 8}" class="lbl" text-anchor="end">THR 01</text>
      <path d="M${mapt},${Y(p.elev)} L${X(-5.8)},${Y(230)} L${X(-7.6)},${Y(1200)}" fill="none" stroke="${COL.missed}" stroke-width="2.5" stroke-dasharray="7 4"/>
      <polygon points="${X(-7.6)},${Y(1200) - 2} ${X(-7.6) - 7},${Y(1200) + 12} ${X(-7.6) + 5},${Y(1200) + 12}" fill="${COL.missed}"/>
      <text x="${X(-5.8) + 6}" y="${Y(230) + 4}" class="lbl" fill="${COL.missed}" text-anchor="end">AA497 230m↑</text>
      <text x="${X(-7.6) + 4}" y="${Y(1200) + 4}" class="lbl" fill="${COL.missed}" text-anchor="end">右旋回 → PEK 1,200m</text>
    </svg>`;
  }

  /* ---------- 開閉 ---------- */
  let modal = null;
  function open(id) {
    if (!modal) {
      modal = buildModal();
      const tabs = modal.querySelector(".cm-tabs");
      Object.entries(C).forEach(([k, v]) => {
        const b = document.createElement("button");
        b.className = "cm-tab";
        b.dataset.id = k;
        b.textContent = v.tab;
        b.onclick = () => render(k);
        tabs.appendChild(b);
      });
    }
    modal.hidden = false;
    document.body.style.overflow = "hidden";
    render(id || current || Object.keys(C)[0]);
  }
  function close() {
    modal.hidden = true;
    document.body.style.overflow = "";
  }
  window.openChart = open;
})();
