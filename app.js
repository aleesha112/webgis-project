// ============================================
// app.js — Leaflet Map + PostgreSQL Backend
// WebGIS Assignment 4
// ============================================

const API = 'http://localhost:3000/api';

// Static coordinates (geometry stays in frontend)
const routeCoords = {
  1: [[33.6844,73.0479],[34.5553,69.2075],[35.6892,51.3890]],
  2: [[24.8607,67.0011],[19.0760,72.8777],[24.7136,46.6753]],
  3: [[31.5204,74.3587],[28.6139,77.2090]],
};

const regionCoords = {
  1: { coords:[[23.5,60.5],[23.5,77.5],[37.5,77.5],[37.5,60.5]], color:'#2ecc71' },
  2: { coords:[[8.0,68.0],[8.0,89.0],[35.5,89.0],[35.5,68.0]],  color:'#f39c12' },
  3: { coords:[[22.0,44.0],[22.0,65.0],[40.0,65.0],[40.0,44.0]], color:'#e74c3c' },
  4: { coords:[[30.0,60.0],[30.0,75.0],[38.5,75.0],[38.5,60.0]], color:'#a29bfe' },
};

// ── Map Init ──
const map = L.map('map', { zoomControl: false }).setView([30, 65], 5);
L.control.zoom({ position: 'bottomright' }).addTo(map);

// ── Basemap Tiles ──
const tiles = {
  osm:  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
          { attribution: '© OpenStreetMap', maxZoom: 19 }),
  topo: L.tileLayer('https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png',
          { attribution: '© OpenTopoMap', maxZoom: 17 }),
  sat:  L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
          { attribution: '© ESRI', maxZoom: 19 }),
};
tiles.osm.addTo(map);
let currentBasemap = tiles.osm;

// ── Layer Groups ──
const layers = {
  points:   L.layerGroup(),
  lines:    L.layerGroup(),
  polygons: L.layerGroup(),
};
Object.values(layers).forEach(l => l.addTo(map));

// ============================================
//  LOAD DATA FROM BACKEND API
// ============================================
async function loadAllLayers() {
  setDbStatus('loading', '⏳ Connecting to database...');
  try {
    await Promise.all([loadCities(), loadRoutes(), loadRegions()]);
    setDbStatus('connected', '✅ PostgreSQL Connected');
  } catch (err) {
    setDbStatus('disconnected', '❌ Server offline — run: node server.js');
    console.error('Backend error:', err);
  }
}

// ── Cities (Points Layer) ──
async function loadCities() {
  const res  = await fetch(`${API}/cities`);
  const json = await res.json();

  layers.points.clearLayers();
  document.getElementById('stat-points').textContent = json.count;

  json.data.forEach(c => {
    const size = Math.max(10, Math.min(22, parseFloat(c.population) * 0.9 + 8));
    const icon = L.divIcon({
      className: '',
      html: `<div style="
        width:${size}px; height:${size}px; border-radius:50%;
        background:#2ecc71; border:2.5px solid #fff;
        box-shadow:0 0 0 3px rgba(46,204,113,.3);">
      </div>`,
      iconSize:   [size, size],
      iconAnchor: [size / 2, size / 2],
    });

    const popup = `
      <div class="popup-title">📍 ${c.name}</div>
      <div class="popup-row"><span class="key">Country</span>    <span class="val">${c.country}</span></div>
      <div class="popup-row"><span class="key">Type</span>       <span class="val">${c.city_type}</span></div>
      <div class="popup-row"><span class="key">Population</span> <span class="val">${c.population}M</span></div>
      <div class="popup-row"><span class="key">Coordinates</span><span class="val">${parseFloat(c.latitude).toFixed(2)}, ${parseFloat(c.longitude).toFixed(2)}</span></div>
      <div><span class="popup-badge">DB ID: ${c.id}</span></div>
    `;

    L.marker([c.latitude, c.longitude], { icon })
      .bindPopup(popup, { className: 'custom-popup', maxWidth: 260 })
      .addTo(layers.points);
  });

  populateTable(json.data);
}

// ── Routes (Lines Layer) ──
async function loadRoutes() {
  const res  = await fetch(`${API}/routes`);
  const json = await res.json();

  layers.lines.clearLayers();
  document.getElementById('stat-lines').textContent = json.count;

  json.data.forEach(r => {
    const coords = routeCoords[r.id];
    if (!coords) return;

    const line = L.polyline(coords, {
      color: '#f39c12', weight: 3,
      opacity: .9, dashArray: '8, 4',
    });

    const popup = `
      <div class="popup-title">🛣 ${r.name}</div>
      <div class="popup-row"><span class="key">Type</span>        <span class="val">${r.route_type}</span></div>
      <div class="popup-row"><span class="key">Description</span> <span class="val">${r.description}</span></div>
      <div><span class="popup-badge" style="border-color:#f39c12; color:#f39c12">DB ID: ${r.id}</span></div>
    `;

    line.bindPopup(popup, { className: 'custom-popup' }).addTo(layers.lines);
  });
}

// ── Regions (Polygons Layer) ──
async function loadRegions() {
  const res  = await fetch(`${API}/regions`);
  const json = await res.json();

  layers.polygons.clearLayers();
  document.getElementById('stat-polygons').textContent = json.count;

  json.data.forEach(r => {
    const geo = regionCoords[r.id];
    if (!geo) return;

    const poly = L.polygon(geo.coords, {
      color:       geo.color,
      weight:      2,
      fillColor:   geo.color,
      fillOpacity: .12,
      dashArray:   '5, 5',
    });

    const popup = `
      <div class="popup-title">🗺 ${r.name}</div>
      <div class="popup-row"><span class="key">Area</span>    <span class="val">${r.area_km2}</span></div>
      <div class="popup-row"><span class="key">Capital</span> <span class="val">${r.capital}</span></div>
      <div><span class="popup-badge" style="border-color:${geo.color}; color:${geo.color}">DB ID: ${r.id}</span></div>
    `;

    poly.bindPopup(popup, { className: 'custom-popup' }).addTo(layers.polygons);
  });
}

// ============================================
//  UI CONTROLS
// ============================================
function toggleLayer(name, chk) {
  if (chk.checked) map.addLayer(layers[name]);
  else             map.removeLayer(layers[name]);
}

function switchBasemap(key, el) {
  map.removeLayer(currentBasemap);
  currentBasemap = tiles[key];
  map.addLayer(currentBasemap);
  document.querySelectorAll('.basemap-item')
          .forEach(x => x.classList.remove('active'));
  el.classList.add('active');
}

// ── Search (calls backend API) ──
async function searchFeature() {
  const q = document.getElementById('searchInput').value.trim();
  if (!q) return;

  try {
    const res  = await fetch(`${API}/search?q=${encodeURIComponent(q)}`);
    const json = await res.json();

    if (json.count > 0) {
      const c = json.data[0];
      map.setView([c.latitude, c.longitude], 8, { animate: true });
      layers.points.eachLayer(l => {
        const ll = l.getLatLng();
        if (Math.abs(ll.lat - c.latitude) < 0.01) l.openPopup();
      });
      showToast(`✅ Found: ${c.name}, ${c.country}`);
    } else {
      showToast(`❌ "${q}" not found in database`);
    }
  } catch {
    showToast('❌ Search failed — is the server running?');
  }
}

document.getElementById('searchInput')
        .addEventListener('keydown', e => { if (e.key === 'Enter') searchFeature(); });

function showToast(msg) {
  const el = document.getElementById('toast');
  el.textContent   = msg;
  el.style.display = 'block';
  setTimeout(() => el.style.display = 'none', 3000);
}

function setDbStatus(type, msg) {
  const el = document.getElementById('db-status');
  el.className  = type;
  el.textContent = msg;
}

function populateTable(data) {
  const tbody = document.getElementById('dbBody');
  tbody.innerHTML = '';
  data.forEach(c => {
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td>${c.id}</td>
      <td>${c.name}</td>
      <td style="color:var(--text-muted)">${c.city_type}</td>
      <td>${c.population}</td>
    `;
    tbody.appendChild(tr);
  });
}

// ── Start ──
loadAllLayers();
