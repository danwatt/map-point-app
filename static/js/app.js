/* global L */
(function() {
  const map = L.map('map').setView([20, 0], 2);
  let isFirstLoad = true;

  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    maxZoom: 19,
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
  }).addTo(map);

  const markers = new Map(); // id -> marker

  function refreshMarkers(points) {
    const seen = new Set();
    points.forEach(p => {
      seen.add(p.id);
      if (!markers.has(p.id)) {
        const label = p.label && p.label.trim() ? p.label : `Point ${p.id}`;
        const m = L.marker([p.lat, p.lng]).addTo(map).bindPopup(`<strong>${label}</strong><br/>(${p.lat.toFixed(5)}, ${p.lng.toFixed(5)})`);
        markers.set(p.id, m);
      }
    });
    // Remove markers that no longer exist (not expected here, but safe)
    for (const [id, m] of markers) {
      if (!seen.has(id)) {
        map.removeLayer(m);
        markers.delete(id);
      }
    }

    // On first load, zoom to fit all points
    if (isFirstLoad && markers.size > 0) {
      zoomToFitAllPoints();
      isFirstLoad = false;
    }
  }

  function zoomToFitAllPoints() {
    if (markers.size === 0) return;

    if (markers.size === 1) {
      // If only one point, center on it with a reasonable zoom level
      const marker = markers.values().next().value;
      map.setView(marker.getLatLng(), 12);
    } else {
      // Create a group of all markers and fit bounds
      const markerArray = Array.from(markers.values());
      const group = new L.featureGroup(markerArray);
      map.fitBounds(group.getBounds(), {
        padding: [20, 20] // Add 20px padding around the bounding box
      });
    }
  }

  async function loadPoints() {
    try {
      const res = await fetch('/api/points');
      if (!res.ok) return;
      const data = await res.json();
      refreshMarkers(data.points || []);
    } catch (e) {
      // ignore transient errors
    }
  }

  // Initial load and polling
  loadPoints();
  setInterval(loadPoints, 3000);

  // Click-to-add interaction
  map.on('click', function(ev) {
    const lat = ev.latlng.lat;
    const lng = ev.latlng.lng;
    document.getElementById('lat').value = lat.toFixed(6);
    document.getElementById('lng').value = lng.toFixed(6);
    document.getElementById('add-btn').disabled = false;
  });

  document.getElementById('point-form').addEventListener('submit', async function(e) {
    e.preventDefault();
    const latStr = document.getElementById('lat').value;
    const lngStr = document.getElementById('lng').value;
    if (!latStr || !lngStr) return;
    const label = document.getElementById('label').value || '';
    const payload = { lat: parseFloat(latStr), lng: parseFloat(lngStr), label };
    try {
      const res = await fetch('/api/points', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      if (res.ok) {
        document.getElementById('label').value = '';
        document.getElementById('lat').value = '';
        document.getElementById('lng').value = '';
        document.getElementById('add-btn').disabled = true;
        await loadPoints();
      }
    } catch (e) {
      // ignore for minimal demo
    }
  });
})();
