const storageKey = "medAssetOSState.v1";
const facilities = ["North Tower", "West Wing", "South Clinic", "Ambulatory Practice"];

const demoState = {
  assets: [
    {
      id: "MA-1001",
      name: "Baxter Sigma Spectrum Pump",
      manufacturer: "Baxter",
      serial: "BX-48291",
      facility: "West Wing",
      location: "ICU / Room 304",
      status: "Ready",
      x: 31,
      y: 28,
    },
    {
      id: "MA-1002",
      name: "GE Vivid iq Ultrasound",
      manufacturer: "GE HealthCare",
      serial: "GE-77104",
      facility: "North Tower",
      location: "Cardiology / Bay 2",
      status: "Ready",
      x: 68,
      y: 24,
    },
    {
      id: "MA-1003",
      name: "Philips IntelliVue MX450",
      manufacturer: "Philips",
      serial: "PH-90412",
      facility: "South Clinic",
      location: "Exam Room 12",
      status: "PM Due",
      x: 45,
      y: 71,
    },
    {
      id: "MA-1004",
      name: "Stryker Secure II Bed",
      manufacturer: "Stryker",
      serial: "SY-33882",
      facility: "North Tower",
      location: "Med Surg / Room 510",
      status: "Broken",
      x: 74,
      y: 66,
    },
  ],
  shipments: [
    {
      id: "SHIP-5101",
      assetId: "MA-1003",
      fromSite: "South Clinic",
      toSite: "North Tower",
      priority: "Urgent",
      status: "Awaiting pickup",
    },
  ],
  tickets: [
    {
      id: "TCK-2201",
      assetId: "MA-1004",
      supplier: "Stryker Field Service",
      issue: "Bed brake alarm and side rail latch failure. Warranty check requested.",
      status: "Open",
    },
  ],
  consumables: [
    { id: "CON-01", item: "ECG electrodes, adult", supplier: "Medline", stock: 18, par: 60, unit: "cases" },
    { id: "CON-02", item: "Infusion pump tubing", supplier: "Baxter", stock: 42, par: 160, unit: "packs" },
    { id: "CON-03", item: "HEPA filter kit", supplier: "GE HealthCare", stock: 8, par: 20, unit: "kits" },
    { id: "CON-04", item: "BP cuff, adult reusable", supplier: "Welch Allyn", stock: 44, par: 36, unit: "each" },
  ],
  purchaseOrders: [],
  activity: ["Demo data loaded", "Supplier ticket opened for MA-1004", "Shipment SHIP-5101 awaiting pickup"],
};

let state = loadState();

const selectors = {
  views: document.querySelectorAll("[data-view-panel]"),
  sideItems: document.querySelectorAll(".side-item"),
  viewTitle: document.querySelector("#viewTitle"),
  assetSearch: document.querySelector("#assetSearch"),
  searchResults: document.querySelector("#searchResults"),
  aiSummary: document.querySelector("#aiSummary"),
  readyCount: document.querySelector("#readyCount"),
  serviceCount: document.querySelector("#serviceCount"),
  shipmentCount: document.querySelector("#shipmentCount"),
  lowStockCount: document.querySelector("#lowStockCount"),
  metricAssets: document.querySelector("#metricAssets"),
  metricService: document.querySelector("#metricService"),
  metricPOs: document.querySelector("#metricPOs"),
  assetTable: document.querySelector("#assetTable"),
  assetForm: document.querySelector("#assetForm"),
  shipmentForm: document.querySelector("#shipmentForm"),
  shipmentAssetSelect: document.querySelector("#shipmentAssetSelect"),
  shipmentList: document.querySelector("#shipmentList"),
  ticketForm: document.querySelector("#ticketForm"),
  ticketAssetSelect: document.querySelector("#ticketAssetSelect"),
  ticketList: document.querySelector("#ticketList"),
  consumableTable: document.querySelector("#consumableTable"),
  poList: document.querySelector("#poList"),
  facilityMap: document.querySelector("#facilityMap"),
  facilityFilter: document.querySelector("#facilityFilter"),
  mapAssetList: document.querySelector("#mapAssetList"),
  activityList: document.querySelector("#activityList"),
  todayDate: document.querySelector("#todayDate"),
  labelGrid: document.querySelector("#labelGrid"),
  qrModal: document.querySelector("#qrModal"),
};

function loadState() {
  const saved = localStorage.getItem(storageKey);
  if (!saved) {
    localStorage.setItem(storageKey, JSON.stringify(demoState));
    return clone(demoState);
  }

  try {
    return JSON.parse(saved);
  } catch {
    localStorage.setItem(storageKey, JSON.stringify(demoState));
    return clone(demoState);
  }
}

function clone(value) {
  return JSON.parse(JSON.stringify(value));
}

function esc(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function saveState() {
  localStorage.setItem(storageKey, JSON.stringify(state));
}

function statusClass(status) {
  return status.toLowerCase().replaceAll(" ", "-");
}

function nextId(prefix, list) {
  const max = list.reduce((highest, item) => {
    const value = Number(String(item.id).split("-")[1]);
    return Number.isFinite(value) ? Math.max(highest, value) : highest;
  }, 1000);
  return `${prefix}-${max + 1}`;
}

function addActivity(message) {
  state.activity.unshift(message);
  state.activity = state.activity.slice(0, 8);
}

function assetById(id) {
  return state.assets.find((asset) => asset.id === id);
}

function renderAll() {
  renderKpis();
  renderAssets();
  renderSelects();
  renderShipments();
  renderTickets();
  renderConsumables();
  renderPOs();
  renderMap();
  renderActivity();
  renderLabels();
  runSearch();
}

function renderKpis() {
  const ready = state.assets.filter((asset) => asset.status === "Ready").length;
  const service = state.assets.filter((asset) => ["PM Due", "Broken"].includes(asset.status)).length;
  const lowStock = state.consumables.filter((item) => item.stock < item.par).length;

  selectors.readyCount.textContent = ready;
  selectors.serviceCount.textContent = service;
  selectors.shipmentCount.textContent = state.shipments.length;
  selectors.lowStockCount.textContent = lowStock;
  selectors.metricAssets.textContent = state.assets.length;
  selectors.metricService.textContent = service;
  selectors.metricPOs.textContent = state.purchaseOrders.length;
  selectors.todayDate.textContent = new Date().toLocaleDateString();
}

function renderAssets() {
  const rows = state.assets
    .map(
      (asset) => `
        <div class="table-row asset-row">
          <span class="asset-title">
            <strong>${esc(asset.name)}</strong>
            <small>${esc(asset.id)} | ${esc(asset.manufacturer)} | ${esc(asset.serial)}</small>
          </span>
          <span>${esc(asset.facility)}</span>
          <span>${esc(asset.location)}</span>
          <span class="status ${statusClass(asset.status)}">${asset.status}</span>
          <button class="row-action" data-ticket-asset="${asset.id}" type="button">Ticket</button>
        </div>
      `
    )
    .join("");

  selectors.assetTable.innerHTML = `
    <div class="table-row table-head asset-row">
      <span>Asset</span>
      <span>Facility</span>
      <span>Location</span>
      <span>Status</span>
      <span>Action</span>
    </div>
    ${rows}
  `;
}

function renderSelects() {
  const assetOptions = state.assets
    .map((asset) => `<option value="${asset.id}">${asset.id} - ${asset.name}</option>`)
    .join("");
  selectors.shipmentAssetSelect.innerHTML = assetOptions;
  selectors.ticketAssetSelect.innerHTML = assetOptions;
}

function renderShipments() {
  selectors.shipmentList.innerHTML = state.shipments
    .map((shipment) => {
      const asset = assetById(shipment.assetId);
      return `
        <div class="result-item">
          <span class="result-main">
            <strong>${esc(shipment.id)}: ${esc(asset?.name || shipment.assetId)}</strong>
            <small>${esc(shipment.fromSite)} to ${esc(shipment.toSite)} | ${esc(shipment.priority)} | ${esc(shipment.status)}</small>
          </span>
          <span class="status in-transit">Transfer</span>
        </div>
      `;
    })
    .join("");
}

function renderTickets() {
  selectors.ticketList.innerHTML = state.tickets
    .map((ticket) => {
      const asset = assetById(ticket.assetId);
      return `
        <div class="result-item">
          <span class="result-main">
            <strong>${esc(ticket.id)}: ${esc(ticket.supplier)}</strong>
            <small>${esc(asset?.name || ticket.assetId)} | ${esc(ticket.issue)}</small>
          </span>
          <span class="status broken">${ticket.status}</span>
        </div>
      `;
    })
    .join("");
}

function renderConsumables() {
  selectors.consumableTable.innerHTML = `
    <div class="table-row table-head consumable-row">
      <span>Item</span>
      <span>Stock</span>
      <span>Par</span>
      <span>Supplier</span>
    </div>
    ${state.consumables
      .map((item) => {
        const low = item.stock < item.par;
        return `
          <div class="table-row consumable-row">
            <span class="asset-title">
              <strong>${esc(item.item)}</strong>
              <small>${esc(item.id)} | ${esc(item.unit)}</small>
            </span>
            <span class="status ${low ? "pm-due" : "ready"}">${item.stock}</span>
            <span>${item.par}</span>
            <span>${esc(item.supplier)}</span>
          </div>
        `;
      })
      .join("")}
  `;
}

function renderPOs() {
  if (!state.purchaseOrders.length) {
    selectors.poList.innerHTML = `<div class="result-item"><span class="result-main"><strong>No draft POs yet</strong><small>Generate one from low-stock consumables.</small></span></div>`;
    return;
  }

  selectors.poList.innerHTML = state.purchaseOrders
    .map(
      (po) => `
        <div class="result-item">
          <span class="result-main">
            <strong>${esc(po.id)}: ${esc(po.supplier)}</strong>
            <small>${esc(po.lines.map((line) => `${line.qty} ${line.unit} ${line.item}`).join("; "))}</small>
          </span>
          <span class="status ready">Draft</span>
        </div>
      `
    )
    .join("");
}

function renderMap() {
  const selectedFacility = selectors.facilityFilter.value || "All Facilities";
  const assets = selectedFacility === "All Facilities"
    ? state.assets
    : state.assets.filter((asset) => asset.facility === selectedFacility);

  selectors.facilityMap.innerHTML = `
    <div class="room room-a">ICU</div>
    <div class="room room-b">OR</div>
    <div class="room room-c">Clinic</div>
    <div class="room room-d">Biomed</div>
    ${assets
      .map(
        (asset) => `
          <button
            class="map-pin"
            style="left: ${asset.x}%; top: ${asset.y}%"
            title="${esc(asset.id)}: ${esc(asset.name)}"
            type="button"
          >${asset.status === "Ready" ? "R" : "!"}</button>
        `
      )
      .join("")}
  `;

  selectors.mapAssetList.innerHTML = assets
    .map(
      (asset) => `
        <div class="result-item">
          <span class="result-main">
            <strong>${esc(asset.id)}: ${esc(asset.name)}</strong>
            <small>${esc(asset.facility)} | ${esc(asset.location)}</small>
          </span>
          <span class="status ${statusClass(asset.status)}">${asset.status}</span>
        </div>
      `
    )
    .join("");
}

function renderActivity() {
  selectors.activityList.innerHTML = state.activity
    .map(
      (item) => `
        <div class="activity-item">
          <span class="activity-dot"></span>
          <span>${esc(item)}<small>Updated in local demo workspace</small></span>
        </div>
      `
    )
    .join("");
}

function renderLabels() {
  selectors.labelGrid.innerHTML = state.assets
    .map(
      (asset) => `
        <article class="asset-label">
          <div class="label-header">
            <canvas class="qr-code" width="76" height="76" data-qr="${esc(asset.id)}|${esc(asset.serial)}"></canvas>
            <span>
              <strong>${esc(asset.id)}</strong>
              <small>${esc(asset.name)}</small>
              <small>${esc(asset.facility)} | ${esc(asset.location)}</small>
            </span>
          </div>
        </article>
      `
    )
    .join("");

  document.querySelectorAll(".qr-code").forEach((canvas) => drawQrLikeCode(canvas, canvas.dataset.qr));
}

function drawQrLikeCode(canvas, value) {
  const ctx = canvas.getContext("2d");
  const cells = 19;
  const size = canvas.width / cells;
  let seed = 0;

  for (const char of value) seed = (seed * 31 + char.charCodeAt(0)) >>> 0;

  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = "#17212b";

  const finder = (x, y) => {
    ctx.fillRect(x * size, y * size, size * 5, size * 5);
    ctx.fillStyle = "#ffffff";
    ctx.fillRect((x + 1) * size, (y + 1) * size, size * 3, size * 3);
    ctx.fillStyle = "#17212b";
    ctx.fillRect((x + 2) * size, (y + 2) * size, size, size);
  };

  finder(1, 1);
  finder(13, 1);
  finder(1, 13);

  for (let y = 0; y < cells; y += 1) {
    for (let x = 0; x < cells; x += 1) {
      const reserved = (x < 7 && y < 7) || (x > 11 && y < 7) || (x < 7 && y > 11);
      if (reserved) continue;
      seed = (seed * 1664525 + 1013904223) >>> 0;
      if (seed % 3 === 0) ctx.fillRect(x * size, y * size, size, size);
    }
  }
}

function runSearch() {
  const query = selectors.assetSearch.value.toLowerCase();
  const terms = query.split(/\s+/).filter(Boolean);
  const matches = state.assets.filter((asset) => {
    const haystack = `${asset.name} ${asset.manufacturer} ${asset.facility} ${asset.location} ${asset.status}`.toLowerCase();
    return terms.length === 0 || terms.some((term) => haystack.includes(term));
  });

  selectors.aiSummary.textContent = `${matches.length} asset${matches.length === 1 ? "" : "s"} matched your request. Suggested next action: ${matches[0]?.status === "Ready" ? "create a shipment request" : "open a supplier ticket"}.`;
  selectors.searchResults.innerHTML = matches
    .map(
      (asset) => `
        <div class="result-item">
          <span class="result-main">
            <strong>${esc(asset.id)}: ${esc(asset.name)}</strong>
            <small>${esc(asset.facility)} | ${esc(asset.location)} | ${esc(asset.manufacturer)}</small>
          </span>
          <span class="status ${statusClass(asset.status)}">${asset.status}</span>
        </div>
      `
    )
    .join("");
}

function showView(name) {
  selectors.views.forEach((view) => view.classList.toggle("active", view.dataset.viewPanel === name));
  selectors.sideItems.forEach((item) => item.classList.toggle("active", item.dataset.view === name));
  const titles = {
    overview: "Live asset command center",
    assets: "Asset registry and QR labels",
    map: "Facility map",
    shipments: "Shipment requests",
    suppliers: "Supplier service desk",
    procurement: "Consumables and purchase orders",
  };
  selectors.viewTitle.textContent = titles[name];
}

function createAsset(form) {
  const data = Object.fromEntries(new FormData(form));
  const asset = {
    id: nextId("MA", state.assets),
    name: data.name,
    manufacturer: data.manufacturer,
    serial: data.serial,
    facility: data.facility,
    location: data.location,
    status: data.status,
    x: 14 + Math.round(Math.random() * 72),
    y: 16 + Math.round(Math.random() * 68),
  };
  state.assets.unshift(asset);
  addActivity(`Asset ${asset.id} created and QR label generated`);
  saveState();
  form.reset();
  renderAll();
}

function createShipment(form) {
  const data = Object.fromEntries(new FormData(form));
  const shipment = {
    id: nextId("SHIP", state.shipments),
    assetId: data.assetId,
    fromSite: data.fromSite,
    toSite: data.toSite,
    priority: data.priority,
    status: "Requested",
  };
  state.shipments.unshift(shipment);
  const asset = assetById(data.assetId);
  if (asset) {
    asset.status = "In Transit";
    asset.facility = data.toSite;
  }
  addActivity(`${shipment.id} created from ${shipment.fromSite} to ${shipment.toSite}`);
  saveState();
  renderAll();
}

function createTicket(form) {
  const data = Object.fromEntries(new FormData(form));
  const ticket = {
    id: nextId("TCK", state.tickets),
    assetId: data.assetId,
    supplier: data.supplier,
    issue: data.issue,
    status: "Open",
  };
  state.tickets.unshift(ticket);
  const asset = assetById(data.assetId);
  if (asset) asset.status = "Broken";
  addActivity(`${ticket.id} opened with ${ticket.supplier}`);
  saveState();
  form.reset();
  renderAll();
}

function generatePO() {
  const lowItems = state.consumables.filter((item) => item.stock < item.par);
  if (!lowItems.length) return;

  const lines = lowItems.map((item) => ({
    item: item.item,
    supplier: item.supplier,
    qty: item.par - item.stock,
    unit: item.unit,
  }));

  const po = {
    id: nextId("PO", state.purchaseOrders),
    supplier: "Mixed approved suppliers",
    lines,
    status: "Draft",
  };

  state.purchaseOrders.unshift(po);
  addActivity(`${po.id} generated for ${lines.length} low-stock consumable lines`);
  saveState();
  renderAll();
}

function lookupAsset() {
  const id = window.prompt("Enter an asset ID from a QR label, such as MA-1001:");
  if (!id) return;
  const asset = assetById(id.trim().toUpperCase());
  selectors.assetSearch.value = asset ? asset.id : id;
  showView("overview");
  runSearch();
}

document.querySelectorAll("[data-view]").forEach((button) => {
  button.addEventListener("click", () => showView(button.dataset.view));
});

document.querySelectorAll("[data-open-view]").forEach((link) => {
  link.addEventListener("click", () => showView(link.dataset.openView));
});

selectors.assetSearch.addEventListener("input", runSearch);
document.querySelector("#runSearchButton").addEventListener("click", runSearch);
selectors.assetForm.addEventListener("submit", (event) => {
  event.preventDefault();
  createAsset(event.currentTarget);
});
selectors.shipmentForm.addEventListener("submit", (event) => {
  event.preventDefault();
  createShipment(event.currentTarget);
});
selectors.ticketForm.addEventListener("submit", (event) => {
  event.preventDefault();
  createTicket(event.currentTarget);
});
selectors.facilityFilter.addEventListener("change", renderMap);
document.querySelector("#generatePoButton").addEventListener("click", generatePO);
document.querySelector("#scanButton").addEventListener("click", lookupAsset);
document.querySelector("#printLabelsButton").addEventListener("click", () => {
  selectors.qrModal.classList.add("open");
  selectors.qrModal.setAttribute("aria-hidden", "false");
  renderLabels();
});
document.querySelector("#closeModalButton").addEventListener("click", () => {
  selectors.qrModal.classList.remove("open");
  selectors.qrModal.setAttribute("aria-hidden", "true");
});
document.querySelector("#printModalButton").addEventListener("click", () => window.print());
document.querySelector("#seedButton").addEventListener("click", () => {
  state = clone(demoState);
  saveState();
  renderAll();
});

document.addEventListener("click", (event) => {
  const button = event.target.closest("[data-ticket-asset]");
  if (!button) return;
  selectors.ticketAssetSelect.value = button.dataset.ticketAsset;
  showView("suppliers");
});

renderAll();
