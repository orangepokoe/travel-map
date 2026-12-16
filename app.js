(() => {
  const T = window.TRIP;
  const $ = (s) => document.querySelector(s);
  const ICON = (n) => `url(assets/icons/${n}.svg)`;
  const TYPE = {
    train:    { icon: "train",            label: "电车" },
    flight:   { icon: "plane-departure",  label: "航班" },
    transfer: { icon: "transfer",         label: "换乘" },
    walk:     { icon: "walk",             label: "步行" },
    spot:     { icon: "map-pin",          label: "景点" },
    stay:     { icon: "luggage",          label: "住宿" },
    gap:      { icon: "clock",            label: "空档" }
  };
  const WEEK = "日一二三四五六";

  /* ---------- 工具 ---------- */
  const pDate = (s) => { const [y, m, d] = s.split("-").map(Number); return new Date(y, m - 1, d); };
  const mins = (t) => { if (!t) return null; const [h, m] = t.split(":").map(Number); return h * 60 + m; };
  const utcMins = (pt) => (pt && pt.time ? mins(pt.time) - (pt.tz ?? 9) * 60 : null);
  const fmtDur = (m) => { const h = Math.floor(m / 60), r = m % 60; return (h ? h + "h" : "") + (r ? String(r).padStart(h ? 2 : 1, "0") + "m" : ""); };
  const fmtDurCN = (m) => { const h = Math.floor(m / 60), r = m % 60; return (h ? h + " 小时 " : "") + (r ? r + " 分" : ""); };
  const km = (a, b) => {
    const R = 6371, rad = Math.PI / 180;
    const dLat = (b[0] - a[0]) * rad, dLng = (b[1] - a[1]) * rad;
    const x = Math.sin(dLat / 2) ** 2 + Math.cos(a[0] * rad) * Math.cos(b[0] * rad) * Math.sin(dLng / 2) ** 2;
    return Math.round(2 * R * Math.asin(Math.sqrt(x)));
  };

  /* ---------- 封面 ---------- */
  document.title = `${T.title} · ${T.start.slice(0, 4)}`;
  $("#title").textContent = T.title;
  $("#subtitle").textContent = T.subtitle;
  const s = pDate(T.start);
  $("#ticket-date").textContent = `${s.getFullYear()}.${s.getMonth() + 1}.${s.getDate()} (${WEEK[s.getDay()]})`;
  const today = new Date(); today.setHours(0, 0, 0, 0);
  const left = Math.round((s - today) / 864e5);
  $("#countdown").textContent = left > 0 ? `${left} 天` : left === 0 ? "就是今天!" : "旅途中 ✿";

  /* ---------- 地图 ---------- */
  const map = L.map("map", { zoomControl: true, attributionControl: true, zoomSnap: 0.25 }).setView([35, 130], 4);
  // OpenFreeMap：免费、无需注册的 OSM 矢量地图 —— https://openfreemap.org
  const ofmAttr = '<a href="https://openfreemap.org" target="_blank">OpenFreeMap</a> &copy; <a href="https://www.openmaptiles.org/" target="_blank">OpenMapTiles</a> &copy; <a href="https://www.openstreetmap.org/copyright" target="_blank">OpenStreetMap</a>';
  const zhLabels = (layer) => {
    // 地名优先显示中文
    const gl = layer.getMaplibreMap();
    gl.on("load", () => gl.getStyle().layers.forEach((l) => {
      if (l.type === "symbol" && l.layout && l.layout["text-field"]) {
        gl.setLayoutProperty(l.id, "text-field", ["coalesce", ["get", "name:zh-Hans"], ["get", "name:zh"], ["get", "name"]]);
      }
    }));
    return layer;
  };
  const gl = (style, cls) => {
    const layer = L.maplibreGL({ style: `https://tiles.openfreemap.org/styles/${style}`, attribution: ofmAttr });
    layer.on("add", () => {
      const c = layer.getContainer && layer.getContainer();
      if (c) c.classList.toggle("paper-tiles", !!cls);
      if (!layer._zh) { layer._zh = true; zhLabels(layer); }
    });
    return layer;
  };
  const layers = {
    paper: gl("liberty", true),
    light: gl("positron", false),
    // 水彩：Stadia Maps 免费账号，需在后台登记 github.io 域名后才能在线上显示
    watercolor: L.tileLayer("https://tiles.stadiamaps.com/tiles/stamen_watercolor/{z}/{x}/{y}.jpg",
      { maxZoom: 16, attribution: '&copy; <a href="https://stadiamaps.com/">Stadia Maps</a> &copy; <a href="https://stamen.com/">Stamen</a> &copy; OpenStreetMap' })
  };
  let curLayer = layers.paper.addTo(map);
  document.querySelectorAll("#layer-switch .chip").forEach((b) => b.addEventListener("click", () => {
    map.removeLayer(curLayer);
    curLayer = layers[b.dataset.layer].addTo(map);
    document.querySelectorAll("#layer-switch .chip").forEach((x) => x.classList.toggle("active", x === b));
  }));

  const pinIcon = (color, icon, small) => L.divIcon({
    className: "",
    html: `<div class="pin${small ? " small" : ""}" style="--c:${color};--icon:${ICON(icon)}"></div>`,
    iconSize: small ? [22, 22] : [40, 40],
    iconAnchor: small ? [11, 11] : [20, 20]
  });

  // 航线弧线（二次贝塞尔，在墨卡托投影里画，看起来更像手绘）
  function arc(a, b, bend = 0.18, n = 64) {
    const P = (ll) => L.CRS.EPSG3857.project(L.latLng(ll));
    const U = (p) => L.CRS.EPSG3857.unproject(p);
    const p0 = P(a), p2 = P(b);
    const mx = (p0.x + p2.x) / 2, my = (p0.y + p2.y) / 2;
    const dx = p2.x - p0.x, dy = p2.y - p0.y;
    const p1 = L.point(mx - dy * bend, my + dx * bend);
    const pts = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      pts.push(U(L.point(u * u * p0.x + 2 * u * t * p1.x + t * t * p2.x, u * u * p0.y + 2 * u * t * p1.y + t * t * p2.y)));
    }
    // 中点切线方向 → 飞机朝向（用屏幕像素坐标，y 向下）
    const q0 = L.CRS.EPSG3857.latLngToPoint(L.latLng(a), 0), q2 = L.CRS.EPSG3857.latLngToPoint(L.latLng(b), 0);
    const angle = Math.atan2(q2.y - q0.y, q2.x - q0.x) * 180 / Math.PI;
    return { pts, mid: pts[n / 2], angle };
  }

  /* ---------- 页签 + 手帐 ---------- */
  const tabs = $("#tabs"), journal = $("#journal");
  let dayGroup = null, segs = [];

  T.days.forEach((d, i) => {
    const dt = pDate(d.date);
    const b = document.createElement("button");
    b.className = "tab";
    b.innerHTML = `<b>D${i + 1}</b><small>${dt.getMonth() + 1}/${dt.getDate()}</small>`;
    b.onclick = () => showDay(i);
    tabs.appendChild(b);
  });

  function withGaps(items) {
    // 两段之间自动插入"空档"提示（≥30 分钟）
    const out = [];
    let lastArr = null;
    items.forEach((it) => {
      if (it.dep && lastArr != null) {
        const g = utcMins(it.dep) - lastArr;
        if (g >= 30) out.push({ type: "gap", text: `空档 ${fmtDurCN(g)}`, auto: true });
      }
      out.push(it);
      if (it.arr) lastArr = utcMins(it.arr);
      else if (it.type !== "transfer") lastArr = null;
    });
    return out;
  }

  function cardHTML(it) {
    const c = it.color || "var(--ink)";
    if (it.type === "transfer" || it.type === "gap") {
      return `<div class="ico" style="--c:${it.type === "gap" ? "var(--blue)" : "var(--mustard)"};--icon:${ICON(TYPE[it.type].icon)}"></div>
              <span class="note">${it.text}</span>`;
    }
    const dep = it.dep || {}, arr = it.arr || {};
    let mid = "";
    const du = utcMins(arr) - utcMins(dep);
    if (dep.time && arr.time) mid = fmtDur(du);
    if (it.type === "flight") {
      mid = [mid, km(dep.ll, arr.ll).toLocaleString() + " km"].filter(Boolean).join(" · ");
    }
    const tag = it.type === "flight" ? `${it.no} · ${it.airline}` : it.line;
    const leg = (p, cls) => `
      <div class="leg ${cls}">
        <div class="t ${p.time ? "" : "empty"}">${p.time || "--:--"}</div>
        ${p.code ? `<div class="code">${p.code}</div>` : ""}
        <div class="p">${p.place}</div>
        <div class="e">${p.en || ""}</div>
      </div>`;
    return `<div class="ico" style="--c:${c};--icon:${ICON(TYPE[it.type].icon)}"></div>
      <div class="card" style="--c:${c}">
        <span class="tag">${tag}</span>
        <div class="legs">${leg(dep, "from")}<div class="arrow" style="--c:${c}">${mid}</div>${leg(arr, "to")}</div>
        ${it.note ? `<p class="hand" style="margin:6px 0 0">${it.note}</p>` : ""}
      </div>`;
  }

  function showDay(i) {
    const d = T.days[i];
    const dt = pDate(d.date);
    [...tabs.children].forEach((t, k) => t.classList.toggle("active", k === i));

    const items = withGaps(d.items);
    journal.innerHTML = `
      <article class="day">
        <div class="day-head">
          <div class="day-num">D${i + 1}</div>
          <div class="day-meta">
            <div class="date">${dt.getFullYear()}.${dt.getMonth() + 1}.${dt.getDate()} · 周${WEEK[dt.getDay()]}</div>
            <h2>${d.title}</h2>
          </div>
          ${d.stamp ? `<div class="stamp"><span>${d.stamp.top}</span><i>${d.stamp.mid}</i><span>${d.stamp.bottom}</span></div>` : ""}
        </div>
        <ol class="timeline">
          ${items.map((it, k) => `<li class="item ${["transfer", "gap"].includes(it.type) ? "mini " + it.type : ""}" data-k="${k}">${cardHTML(it)}</li>`).join("")}
        </ol>
      </article>`;

    drawDay(items);
    journal.querySelectorAll(".item").forEach((li) => {
      const k = +li.dataset.k;
      li.addEventListener("click", () => focusSeg(k));
      li.addEventListener("mouseenter", () => hl(k, true));
      li.addEventListener("mouseleave", () => hl(k, false));
    });
    $("#map-caption").textContent = `D${i + 1} · ${d.title}`;
  }

  function drawDay(items) {
    if (dayGroup) map.removeLayer(dayGroup);
    dayGroup = L.featureGroup().addTo(map);
    segs = [];
    const placed = new Set();
    const addPin = (p, color, icon, small) => {
      const key = p.ll.join(",");
      if (placed.has(key)) return;
      placed.add(key);
      L.marker(p.ll, { icon: pinIcon(color, icon, small), zIndexOffset: small ? 0 : 500 })
        .bindTooltip(`${p.time ? `<b>${p.time}</b>` : ""}${p.place}`, { className: "lbl", direction: "top", offset: [0, -16], permanent: false })
        .addTo(dayGroup);
    };

    items.forEach((it, k) => {
      const seg = { k, layers: [], bounds: null };
      if (it.type === "train" || it.type === "walk") {
        const pts = it.path || [it.dep.ll, it.arr.ll];
        const casing = L.polyline(pts, { color: "#fffaf0", weight: 9, opacity: .9 }).addTo(dayGroup);
        const line = L.polyline(pts, { color: it.color, weight: 5, opacity: .95, dashArray: it.type === "walk" ? "2 8" : null }).addTo(dayGroup);
        seg.layers = [line]; seg.base = 5; seg.bounds = line.getBounds();
        addPin(it.dep, it.color, "train", true);
        addPin(it.arr, it.color, "train", true);
      } else if (it.type === "flight") {
        const a = arc(it.dep.ll, it.arr.ll);
        const line = L.polyline(a.pts, { color: it.color, weight: 3, opacity: .9, dashArray: "8 8" }).addTo(dayGroup);
        L.marker(a.mid, {
          interactive: false,
          icon: L.divIcon({ className: "", html: `<div class="plane-mk" style="transform:rotate(${a.angle}deg)"></div>`, iconSize: [30, 30], iconAnchor: [15, 15] })
        }).addTo(dayGroup);
        seg.layers = [line]; seg.base = 3; seg.bounds = line.getBounds();
        addPin({ ...it.dep, place: `${it.dep.code} ${it.dep.place}` }, it.color, "plane-departure");
        addPin({ ...it.arr, place: `${it.arr.code} ${it.arr.place}` }, it.color, "plane-arrival");
      } else if (it.ll) {
        const c = it.type === "transfer" ? "#e3b04b" : (it.color || "#3b3226");
        addPin({ ll: it.ll, place: it.text || it.place }, c, TYPE[it.type].icon, false);
        seg.bounds = L.latLngBounds([it.ll, it.ll]);
      }
      segs[k] = seg;
    });
    fitAll();
  }

  function fitAll() {
    if (dayGroup && dayGroup.getLayers().length) map.flyToBounds(dayGroup.getBounds(), { padding: [50, 50], duration: .8 });
    journal.querySelectorAll(".item").forEach((x) => x.classList.remove("active"));
  }
  function focusSeg(k) {
    const sg = segs[k];
    journal.querySelectorAll(".item").forEach((x) => x.classList.toggle("active", +x.dataset.k === k));
    if (!sg || !sg.bounds) return;
    if (sg.bounds.getNorthEast().equals(sg.bounds.getSouthWest())) map.flyTo(sg.bounds.getCenter(), 15, { duration: .8 });
    else map.flyToBounds(sg.bounds, { padding: [60, 60], duration: .8, maxZoom: 15 });
    if (window.matchMedia("(max-width: 860px)").matches) window.scrollTo({ top: 0, behavior: "smooth" });
  }
  function hl(k, on) {
    const sg = segs[k];
    if (!sg) return;
    sg.layers.forEach((l) => { l.setStyle({ weight: on ? sg.base + 3 : sg.base }); if (on) l.bringToFront(); });
  }

  $("#btn-all").onclick = fitAll;

  // 默认打开：旅途中→今天那天，否则第一天
  const todayStr = new Date().toLocaleDateString("sv");
  const idx = Math.max(0, T.days.findIndex((d) => d.date === todayStr));
  showDay(idx);
})();
