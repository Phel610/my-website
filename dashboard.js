const header = document.querySelector("[data-header]");
function onScroll() {
  if (!header) return;
  header.dataset.scrolled = window.scrollY > 6 ? "true" : "false";
}
onScroll();
window.addEventListener("scroll", onScroll, { passive: true });

const navToggle = document.querySelector("[data-nav-toggle]");
const mobileNav = document.querySelector("[data-mobile-nav]");
function setMobileNav(open) {
  if (!navToggle || !mobileNav) return;
  mobileNav.dataset.open = open ? "true" : "false";
  navToggle.setAttribute("aria-expanded", open ? "true" : "false");
  navToggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
}
if (navToggle) {
  navToggle.addEventListener("click", () => {
    const isOpen = mobileNav?.dataset?.open === "true";
    setMobileNav(!isOpen);
  });
}

const yearEl = document.getElementById("year");
if (yearEl) yearEl.textContent = String(new Date().getFullYear());

// ----------------------------
// Demo data + rendering
// ----------------------------
const fmtGHS = new Intl.NumberFormat("en-GH", { style: "currency", currency: "GHS", maximumFractionDigits: 0 });

const base = {
  trend: [62, 58, 66, 70, 64, 73, 78, 75, 83, 88, 84, 92, 97, 90, 104, 112, 108, 120, 126, 119, 132, 140, 136, 148, 156, 150, 165, 172, 168, 180],
  orders: [24, 22, 25, 28, 27, 29, 31, 30, 33, 36, 34, 38, 41, 39, 45, 47, 46, 52, 55, 50, 57, 60, 58, 63, 66, 62, 70, 74, 72, 78],
  conversion: [2.1, 2.0, 2.2, 2.4, 2.3, 2.5, 2.6, 2.4, 2.7, 2.9, 2.8, 3.0, 3.1, 2.9, 3.2, 3.3, 3.2, 3.4, 3.6, 3.4, 3.7, 3.8, 3.6, 3.9, 4.0, 3.8, 4.1, 4.2, 4.0, 4.3],
  channels: {
    "walk-in": 38,
    delivery: 26,
    catering: 14,
    online: 22,
  },
  recentOrders: [
    { id: "AK-10482", customer: "Ama K.", channel: "walk-in", status: "Paid", total: 160 },
    { id: "AK-10483", customer: "Kojo B.", channel: "delivery", status: "Pending", total: 95 },
    { id: "AK-10484", customer: "Efua S.", channel: "catering", status: "Paid", total: 880 },
    { id: "AK-10485", customer: "Yaw N.", channel: "online", status: "Paid", total: 120 },
    { id: "AK-10486", customer: "Nana A.", channel: "delivery", status: "Paid", total: 140 },
    { id: "AK-10487", customer: "Akosua D.", channel: "walk-in", status: "Refunded", total: 70 },
    { id: "AK-10488", customer: "Kofi P.", channel: "online", status: "Paid", total: 110 },
    { id: "AK-10489", customer: "Adwoa M.", channel: "walk-in", status: "Pending", total: 85 },
    { id: "AK-10490", customer: "Kwame T.", channel: "delivery", status: "Paid", total: 130 },
    { id: "AK-10491", customer: "Esi R.", channel: "online", status: "Paid", total: 105 },
  ],
  products: [
    { name: "Jollof + grilled chicken", revenue: 5200, orders: 118 },
    { name: "Waakye", revenue: 4100, orders: 132 },
    { name: "Banku & tilapia", revenue: 3600, orders: 64 },
    { name: "Red-red", revenue: 2400, orders: 55 },
    { name: "Kelewele", revenue: 1700, orders: 98 },
  ],
};

const state = {
  range: "30d",
  channel: "all",
  metric: "revenue",
  query: "",
};

function sliceForRange(arr, range) {
  if (range === "7d") return arr.slice(-7);
  if (range === "30d") return arr.slice(-30);
  if (range === "90d") return arr.slice(-30); // demo data is 30 points
  if (range === "ytd") return arr.slice(-30);
  return arr;
}

function scaleByChannel(value, channel) {
  if (channel === "all") return value;
  const share = base.channels[channel] ?? 0;
  return value * (share / 100);
}

function sum(arr) {
  return arr.reduce((a, b) => a + b, 0);
}

function percentDelta(current, previous) {
  if (previous === 0) return 0;
  return ((current - previous) / previous) * 100;
}

function setDelta(el, pct) {
  if (!el) return;
  const rounded = Math.round(pct);
  el.textContent = `${rounded >= 0 ? "+" : ""}${rounded}%`;
  el.classList.toggle("up", rounded >= 0);
  el.classList.toggle("down", rounded < 0);
}

function spark(svgEl, values, color = "rgba(245,158,11,0.9)") {
  if (!(svgEl instanceof SVGElement)) return;
  const w = 120, h = 36, pad = 3;
  const min = Math.min(...values);
  const max = Math.max(...values);
  const span = Math.max(1e-6, max - min);
  const points = values.map((v, i) => {
    const x = pad + (i * (w - pad * 2)) / Math.max(1, values.length - 1);
    const y = h - pad - ((v - min) * (h - pad * 2)) / span;
    return [x, y];
  });
  const d = points.map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(2)} ${y.toFixed(2)}`).join(" ");
  svgEl.innerHTML = `
    <path d="${d}" fill="none" stroke="${color}" stroke-width="2.2" stroke-linecap="round" />
  `;
}

function lineChart(svgEl, values, stroke = "rgba(245,158,11,0.95)") {
  if (!(svgEl instanceof SVGElement)) return;
  const w = 560, h = 220;
  const padX = 18, padY = 18;
  const min = Math.min(...values);
  const max = Math.max(...values);
  const span = Math.max(1e-6, max - min);
  const pts = values.map((v, i) => {
    const x = padX + (i * (w - padX * 2)) / Math.max(1, values.length - 1);
    const y = h - padY - ((v - min) * (h - padY * 2)) / span;
    return [x, y];
  });

  const d = pts.map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(2)} ${y.toFixed(2)}`).join(" ");
  const area = `${d} L ${pts[pts.length - 1][0].toFixed(2)} ${(h - padY).toFixed(2)} L ${pts[0][0].toFixed(2)} ${(h - padY).toFixed(2)} Z`;

  const grid = Array.from({ length: 5 }).map((_, i) => {
    const y = padY + (i * (h - padY * 2)) / 4;
    return `<line x1="${padX}" y1="${y}" x2="${w - padX}" y2="${y}" stroke="rgba(255,255,255,0.06)" />`;
  }).join("");

  svgEl.innerHTML = `
    <defs>
      <linearGradient id="fill" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="${stroke}" stop-opacity="0.28" />
        <stop offset="1" stop-color="${stroke}" stop-opacity="0" />
      </linearGradient>
    </defs>
    ${grid}
    <path d="${area}" fill="url(#fill)" />
    <path d="${d}" fill="none" stroke="${stroke}" stroke-width="2.6" stroke-linecap="round" />
  `;
}

function barChart(svgEl, obj) {
  if (!(svgEl instanceof SVGElement)) return;
  const w = 560, h = 220;
  const pad = 22;
  const entries = Object.entries(obj);
  const max = Math.max(...entries.map(([, v]) => v), 1);
  const colors = {
    "walk-in": "rgba(245,158,11,0.95)",
    delivery: "rgba(96,165,250,0.95)",
    catering: "rgba(52,211,153,0.95)",
    online: "rgba(251,113,133,0.95)",
  };

  const gap = 16;
  const barW = (w - pad * 2 - gap * (entries.length - 1)) / entries.length;
  const bars = entries.map(([k, v], i) => {
    const x = pad + i * (barW + gap);
    const bh = ((h - pad * 2) * v) / max;
    const y = h - pad - bh;
    const labelY = h - 6;
    return `
      <rect x="${x}" y="${y}" width="${barW}" height="${bh}" rx="10" fill="${colors[k] || "rgba(255,255,255,0.6)"}" opacity="0.9" />
      <text x="${x + barW / 2}" y="${labelY}" text-anchor="middle" font-size="12" fill="rgba(255,255,255,0.68)">${k.replace("-", " ")}</text>
      <text x="${x + barW / 2}" y="${y - 8}" text-anchor="middle" font-size="12" fill="rgba(255,255,255,0.84)">${Math.round(v)}%</text>
    `;
  }).join("");

  svgEl.innerHTML = `
    <rect x="0" y="0" width="${w}" height="${h}" fill="transparent" />
    ${bars}
  `;
}

function renderOrders() {
  const body = document.getElementById("ordersBody");
  if (!body) return;

  const items = base.recentOrders
    .filter((o) => (state.channel === "all" ? true : o.channel === state.channel))
    .filter((o) => {
      if (!state.query) return true;
      const q = state.query.toLowerCase();
      return (
        o.id.toLowerCase().includes(q) ||
        o.customer.toLowerCase().includes(q) ||
        o.status.toLowerCase().includes(q) ||
        o.channel.toLowerCase().includes(q)
      );
    });

  body.innerHTML = items.map((o) => {
    const cls = o.status === "Paid" ? "b-paid" : o.status === "Pending" ? "b-pending" : "b-refund";
    return `
      <tr>
        <td><strong>${o.id}</strong></td>
        <td>${o.customer}</td>
        <td>${o.channel}</td>
        <td><span class="badge ${cls}">${o.status}</span></td>
        <td class="right"><strong>${fmtGHS.format(o.total)}</strong></td>
      </tr>
    `;
  }).join("");
}

function renderProducts() {
  const el = document.getElementById("productsList");
  if (!el) return;
  const max = Math.max(...base.products.map((p) => p.revenue), 1);

  el.innerHTML = base.products.map((p) => {
    const pct = Math.round((p.revenue / max) * 100);
    return `
      <div class="row">
        <div class="row-top">
          <div class="row-title">${p.name}</div>
          <div><strong>${fmtGHS.format(p.revenue)}</strong></div>
        </div>
        <div class="row-sub">${p.orders} orders</div>
        <div class="bar" aria-hidden="true"><span style="width:${pct}%"></span></div>
      </div>
    `;
  }).join("");
}

function renderKPIs() {
  const rev = sliceForRange(base.trend, state.range).map((v) => scaleByChannel(v * 100, state.channel)); // ₵
  const ord = sliceForRange(base.orders, state.range).map((v) => Math.round(scaleByChannel(v, state.channel)));
  const conv = sliceForRange(base.conversion, state.range).map((v) => (state.channel === "all" ? v : v * 0.92));
  const aov = rev.map((r, i) => (ord[i] ? r / ord[i] : 0));

  const half = Math.max(1, Math.floor(rev.length / 2));
  const revCur = sum(rev.slice(-half));
  const revPrev = sum(rev.slice(0, half));
  const ordCur = sum(ord.slice(-half));
  const ordPrev = sum(ord.slice(0, half));
  const aovCur = ordCur ? revCur / ordCur : 0;
  const aovPrev = ordPrev ? revPrev / ordPrev : 0;
  const convCur = conv.slice(-half).reduce((a, b) => a + b, 0) / half;
  const convPrev = conv.slice(0, half).reduce((a, b) => a + b, 0) / half;

  const revValue = document.getElementById("revValue");
  const ordValue = document.getElementById("ordValue");
  const aovValue = document.getElementById("aovValue");
  const convValue = document.getElementById("convValue");
  if (revValue) revValue.textContent = fmtGHS.format(revCur);
  if (ordValue) ordValue.textContent = String(ordCur);
  if (aovValue) aovValue.textContent = fmtGHS.format(aovCur);
  if (convValue) convValue.textContent = `${convCur.toFixed(1)}%`;

  setDelta(document.getElementById("revDelta"), percentDelta(revCur, revPrev));
  setDelta(document.getElementById("ordDelta"), percentDelta(ordCur, ordPrev));
  setDelta(document.getElementById("aovDelta"), percentDelta(aovCur, aovPrev));
  setDelta(document.getElementById("convDelta"), percentDelta(convCur, convPrev));

  spark(document.getElementById("revSpark"), rev, "rgba(245,158,11,0.95)");
  spark(document.getElementById("ordSpark"), ord, "rgba(96,165,250,0.95)");
  spark(document.getElementById("aovSpark"), aov, "rgba(52,211,153,0.95)");
  spark(document.getElementById("convSpark"), conv, "rgba(251,113,133,0.95)");

  const trendMetric = state.metric === "orders" ? ord : rev;
  lineChart(document.getElementById("trendChart"), trendMetric, state.metric === "orders" ? "rgba(96,165,250,0.95)" : "rgba(245,158,11,0.95)");

  const mix = Object.fromEntries(Object.entries(base.channels).map(([k, v]) => [k, state.channel === "all" ? v : (k === state.channel ? 100 : 0)]));
  barChart(document.getElementById("mixChart"), mix);
}

function setActiveRange(range) {
  state.range = range;
  document.querySelectorAll("[data-range]").forEach((b) => {
    if (!(b instanceof HTMLElement)) return;
    b.dataset.active = b.getAttribute("data-range") === range ? "true" : "false";
  });
}

function setActiveMetric(metric) {
  state.metric = metric;
  document.querySelectorAll("[data-metric]").forEach((b) => {
    if (!(b instanceof HTMLElement)) return;
    b.dataset.active = b.getAttribute("data-metric") === metric ? "true" : "false";
  });
}

document.querySelectorAll("[data-range]").forEach((b) => {
  b.addEventListener("click", () => {
    setActiveRange(b.getAttribute("data-range") || "30d");
    renderKPIs();
  });
});

document.querySelectorAll("[data-metric]").forEach((b) => {
  b.addEventListener("click", () => {
    setActiveMetric(b.getAttribute("data-metric") || "revenue");
    renderKPIs();
  });
});

setActiveRange("30d");
setActiveMetric("revenue");

const channelSelect = document.getElementById("channelSelect");
if (channelSelect instanceof HTMLSelectElement) {
  channelSelect.addEventListener("change", () => {
    state.channel = channelSelect.value;
    renderKPIs();
    renderOrders();
  });
}

const orderSearch = document.getElementById("orderSearch");
if (orderSearch instanceof HTMLInputElement) {
  orderSearch.addEventListener("input", () => {
    state.query = orderSearch.value.trim();
    renderOrders();
  });
}

const exportBtn = document.getElementById("exportBtn");
if (exportBtn instanceof HTMLButtonElement) {
  exportBtn.addEventListener("click", () => {
    const payload = {
      range: state.range,
      channel: state.channel,
      generatedAt: new Date().toISOString(),
      kpis: {
        revenue: document.getElementById("revValue")?.textContent || "",
        orders: document.getElementById("ordValue")?.textContent || "",
        aov: document.getElementById("aovValue")?.textContent || "",
        conversion: document.getElementById("convValue")?.textContent || "",
      },
      orders: base.recentOrders,
      products: base.products,
    };

    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `sales-dashboard-${state.range}-${state.channel}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  });
}

renderKPIs();
renderOrders();
renderProducts();

