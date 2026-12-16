(() => {
  const T = window.TRIP;
  const $ = (s) => document.querySelector(s);
  const ICON = (n) => `url(assets/icons/${n}.svg)`;
  const TYPE = {
    train:    { icon: "train" },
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

  /* ---------- 表紙 ---------- */
  document.title = `${T.title} · ${T.start.slice(0, 4)}`;
  $("#title").textContent = T.title;
  $("#subtitle").textContent = T.subtitle;
  const s = pDate(T.start);
  $("#ticket-date").textContent = `${s.getFullYear()}.${s.getMonth() + 1}.${s.getDate()} (${WEEK[s.getDay()]})`;
  const today = new Date(); today.setHours(0, 0, 0, 0);
  const left = Math.round((s - today) / 864e5);
  $("#countdown").textContent = left > 0 ? `あと ${left} 日` : left === 0 ? "今日出発！" : "旅の途中 ✿";

  /* ---------- 地図 ---------- */
  const map = L.map("map", {
    zoomControl: true,
    zoomSnap: 0.25,
    zoomDelta: 0.5,
    wheelPxPerZoomLevel: 40,   // 既定 60：小さいほどホイールで速くズーム
    wheelDebounceTime: 10,     // 既定 40：ホイールへの反応を速く
    zoomAnimationThreshold: 8,
    maxZoom: 18
  }).setView([37, 128], 5);
  map.attributionControl.setPrefix(false);

  // 水彩：Stamen Watercolor（スミソニアン Cooper Hewitt のミラー、登録不要）
  L.tileLayer("https://watercolormaps.collection.cooperhewitt.org/tile/watercolor/{z}/{x}/{y}.jpg", {
    maxNativeZoom: 16,
    maxZoom: 18,
    className: "watercolor-tiles",
    attribution: '&copy; <a href="https://stamen.com">Stamen</a> (CC BY 3.0) / <a href="https://watercolormaps.collection.cooperhewitt.org/">Cooper Hewitt</a> · &copy; <a href="https://www.openstreetmap.org/copyright">OSM</a>'
  }).addTo(map);

  // 地名ラベルだけを重ねる（OpenFreeMap、登録不要）。日本語名を優先
  let labelLayer = null;
  map.createPane("labels");
  map.getPane("labels").style.zIndex = 350;      // 水彩(200) の上、ルート(400) の下
  map.getPane("labels").style.pointerEvents = "none";
  const KEEP = /^(label_|water_name|waterway_line_label|highway-name-(major|minor)|poi_transit|airport)/;
  fetch("https://tiles.openfreemap.org/styles/liberty")
    .then((r) => r.json())
    .then((style) => {
      style.layers = style.layers.filter((l) => l.type === "symbol" && KEEP.test(l.id)).map((l) => {
        l.layout = { ...l.layout, "text-field": ["coalesce", ["get", "name:ja"], ["get", "name:zh"], ["get", "name"]] };
        l.paint = { ...l.paint, "text-color": "#3b3226", "text-halo-color": "rgba(255,250,238,.92)", "text-halo-width": 1.6 };
        return l;
      });
      labelLayer = L.maplibreGL({
        style,
        pane: "labels",
        interactive: false,
        attribution: '<a href="https://openfreemap.org">OpenFreeMap</a> · <a href="https://www.openmaptiles.org/">OpenMapTiles</a>'
      }).addTo(map);
    })
    .catch(() => {});

  $("#btn-labels").onclick = (e) => {
    if (!labelLayer) return;
    const on = map.hasLayer(labelLayer);
    on ? map.removeLayer(labelLayer) : labelLayer.addTo(map);
    e.currentTarget.classList.toggle("active", !on);
  };

  const pinIcon = (color, icon, small) => L.divIcon({
    className: "",
    html: `<div class="pin${small ? " small" : ""}" style="--c:${color};--icon:${ICON(icon)}"></div>`,
    iconSize: small ? [22, 22] : [40, 40],
    iconAnchor: small ? [11, 11] : [20, 20]
  });

  // 航路の弧（メルカトル上の二次ベジェ曲線）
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
    const q0 = L.CRS.EPSG3857.latLngToPoint(L.latLng(a), 0), q2 = L.CRS.EPSG3857.latLngToPoint(L.latLng(b), 0);
    const angle = Math.atan2(q2.y - q0.y, q2.x - q0.x) * 180 / Math.PI;
    return { pts, mid: pts[n / 2], angle };
  }

  /* ---------- タブ + 手帳 ---------- */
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

    if (PLACE.includes(it.type)) {
      return `${ico(c)}
        <div class="card place" style="--c:${c}">
          <div class="t">${it.time || "--:--"}</div>
          <div class="body">
            ${it.lead ? `<div class="lead">${it.lead} →</div>` : ""}
            <span class="tag">${it.tag || ""}</span>
            <div class="p">${it.place}</div>
            <div class="e">${it.en || ""}</div>
            ${it.note ? `<div class="memo">${it.note}</div>` : ""}
          </div>
        </div>`;
    }

    const dep = it.dep || {}, arr = it.arr || {};
    let mid = dep.time && arr.time ? fmtDur(utc(arr.time, arr.tz) - utc(dep.time, dep.tz)) : "";
    if (it.type === "flight") mid = [mid, km(dep.ll, arr.ll).toLocaleString() + " km"].filter(Boolean).join(" · ");
    const tag = it.type === "flight" ? `${it.no} · ${it.airline}` : it.line;
    const leg = (p, cls) => `
      <div class="leg ${cls}">
        <div class="t ${p.time ? "" : "empty"}">${p.time || "--:--"}</div>
        ${p.code ? `<div class="code">${p.code}</div>` : ""}
        <div class="p">${p.place}</div>
        <div class="e">${p.en || ""}</div>
      </div>`;
    return `${ico(c)}
      <div class="card" style="--c:${c}">
        <span class="tag">${tag}</span>
        <div class="legs">${leg(dep, "from")}<div class="arrow" style="--c:${c}">${mid}</div>${leg(arr, "to")}</div>
        ${it.note ? `<div class="memo">${it.note}</div>` : ""}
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
            <div class="date">${dt.getFullYear()}.${dt.getMonth() + 1}.${dt.getDate()} · ${WEEK[dt.getDay()]}曜日</div>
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
    const addPin = (p, color, icon, small, label) => {
      const key = p.ll.join(",");
      if (placed.has(key)) return;
      placed.add(key);
      L.marker(p.ll, { icon: pinIcon(color, icon, small), zIndexOffset: small ? 0 : 500 })
        .bindTooltip(`${p.time ? `<b>${p.time}</b>` : ""}${label || p.place}`, { className: "lbl", direction: "top", offset: [0, -16] })
        .addTo(dayGroup);
    };

    let prevEnd = null;
    items.forEach((it, k) => {
      const seg = { k, layers: [], bounds: null };

      // 場所どうしは点線でつなぐ（順路のイメージ、実際の経路ではない）
      const st = startPt(it);
      if (st && prevEnd && !it.dep) {
        const link = L.polyline([prevEnd.ll, st.ll], { color: "#5a4a38", weight: 2.5, opacity: .75, dashArray: "2 7", lineCap: "round" }).addTo(dayGroup);
        seg.layers.push(link);
        seg.link = L.latLngBounds([prevEnd.ll, st.ll]);
      }

      if (it.type === "train" || it.type === "walk") {
        const pts = it.path || [it.dep.ll, it.arr.ll];
        L.polyline(pts, { color: "#fffaf0", weight: 9, opacity: .9 }).addTo(dayGroup);
        const line = L.polyline(pts, { color: it.color, weight: 5, opacity: .95, dashArray: it.type === "walk" ? "2 8" : null }).addTo(dayGroup);
        seg.layers.push(line); seg.bounds = line.getBounds();
        addPin(it.dep, it.color, "train", true);
        addPin(it.arr, it.color, "train", true);
      } else if (it.type === "flight") {
        const a = arc(it.dep.ll, it.arr.ll);
        const line = L.polyline(a.pts, { color: it.color, weight: 3, opacity: .9, dashArray: "8 8" }).addTo(dayGroup);
        L.marker(a.mid, {
          interactive: false,
          icon: L.divIcon({ className: "", html: `<div class="plane-mk" style="transform:rotate(${a.angle}deg)"></div>`, iconSize: [30, 30], iconAnchor: [15, 15] })
        }).addTo(dayGroup);
        seg.layers.push(line); seg.bounds = line.getBounds();
        addPin(it.dep, it.color, "plane-departure", false, `${it.dep.code} ${it.dep.place}`);
        addPin(it.arr, it.color, "plane-arrival", false, `${it.arr.code} ${it.arr.place}`);
      } else if (PLACE.includes(it.type)) {
        addPin(it, it.color || "#3b3226", TYPE[it.type].icon, false);
        seg.bounds = seg.link ? seg.link : L.latLngBounds([it.ll, it.ll]);
      } else if (it.ll) {
        addPin({ ll: it.ll, place: it.text }, "#e3b04b", TYPE[it.type].icon, true);
        seg.bounds = L.latLngBounds([it.ll, it.ll]);
      }
      seg.base = seg.layers.map((l) => l.options.weight);
      segs[k] = seg;

      const en = endPt(it);
      if (en) prevEnd = en;
    });
    fitAll();
  }

  const FLY = { duration: .55, easeLinearity: .4 };
  function fitAll() {
    if (dayGroup && dayGroup.getLayers().length) map.flyToBounds(dayGroup.getBounds(), { padding: [50, 50], ...FLY });
    journal.querySelectorAll(".item").forEach((x) => x.classList.remove("active"));
  }
  function focusSeg(k) {
    const sg = segs[k];
    journal.querySelectorAll(".item").forEach((x) => x.classList.toggle("active", +x.dataset.k === k));
    if (!sg || !sg.bounds) return;
    if (sg.bounds.getNorthEast().equals(sg.bounds.getSouthWest())) map.flyTo(sg.bounds.getCenter(), 16, FLY);
    else map.flyToBounds(sg.bounds, { padding: [70, 70], maxZoom: 16, ...FLY });
    if (window.matchMedia("(max-width: 860px)").matches) window.scrollTo({ top: 0, behavior: "smooth" });
  }
  function hl(k, on) {
    const sg = segs[k];
    if (!sg) return;
    sg.layers.forEach((l, i) => { l.setStyle({ weight: on ? sg.base[i] + 3 : sg.base[i] }); if (on) l.bringToFront(); });
  }

  $("#btn-all").onclick = fitAll;

  // 旅行中は今日の日を、それ以外は 1 日目を開く
  const todayStr = new Date().toLocaleDateString("sv");
  showDay(Math.max(0, T.days.findIndex((d) => d.date === todayStr)));
})();
