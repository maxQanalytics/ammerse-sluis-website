// Puts the photos of the page on a map: hover shows a preview, click opens the photo large (zoom.js).
// Each <figure> carries data-lat, data-lon and a <time datetime>; season and year come from that date.
(() => {
  const seasons = ['Winter', 'Lente', 'Zomer', 'Herfst'];
  const list = document.querySelector('.photos');
  const bar = document.querySelector('.filters');
  const empty = document.querySelector('.no-results');
  const photos = [...list.querySelectorAll('figure')].map((figure) => {
    const [year, month] = figure.querySelector('time').dateTime.split('-');
    return { figure, year, season: seasons[Math.floor((month % 12) / 3)] };
  });

  const box = document.querySelector('.map');
  box.hidden = false;
  list.hidden = true;
  const map = L.map(box, { minZoom: 12, maxZoom: 21, maxBounds: [[51.87, 4.70], [51.98, 4.94]] });
  map.attributionControl.setPrefix('<a href="https://leafletjs.com">Leaflet</a>');
  L.tileLayer('https://service.pdok.nl/hwh/luchtfotorgb/wmts/v1_0/Actueel_orthoHR/EPSG:3857/{z}/{x}/{y}.jpeg', {
    maxZoom: 21, attribution: 'Luchtfoto: <a href="https://www.pdok.nl">PDOK</a> / Beeldmateriaal.nl',
  }).addTo(map);
  map.setView([51.9219, 4.8126], box.clientWidth > 700 ? 17 : 16);

  // Pins that would overlap are pushed apart on the screen; zooming in brings them to their own spot.
  const size = 32;
  const spread = () => {
    const shown = photos.filter((p) => map.hasLayer(p.marker));
    for (const p of shown) {
      p.home = map.project(p.marker.getLatLng());
      p.at = p.home.clone();
    }
    for (let round = 0; round < 80; round++) {
      let moved = false;
      shown.forEach((a, i) => shown.slice(i + 1).forEach((b) => {
        const gap = b.at.subtract(a.at);
        const distance = Math.hypot(gap.x, gap.y);
        if (distance >= size - 0.5) return;
        const push = distance ? gap.multiplyBy((size - distance) / distance / 2) : L.point(size / 2, 0);
        a.at = a.at.subtract(push);
        b.at = b.at.add(push);
        moved = true;
      }));
      if (!moved) break;
    }
    for (const p of shown) {
      p.shift = p.at.subtract(p.home);
      const { style } = p.marker.getElement();
      style.marginLeft = `${p.shift.x - 15}px`;
      style.marginTop = `${p.shift.y - 15}px`;
    }
  };
  map.on('zoomend', spread);

  for (const p of photos) {
    const img = p.figure.querySelector('img');
    const caption = p.figure.querySelector('figcaption');
    const dot = img.cloneNode();
    const preview = document.createElement('div');
    preview.className = 'polaroid';
    preview.style.transform = `rotate(${[-4, 2.5, -1.5, 4.5, -3, 3.5, -5, 1.5][photos.indexOf(p) % 8]}deg)`;
    preview.append(img.cloneNode(), ...caption.cloneNode(true).childNodes);
    p.marker = L.marker([p.figure.dataset.lat, p.figure.dataset.lon], {
      icon: L.divIcon({ className: 'pin', html: dot, iconSize: [30, 30] }), alt: img.alt, riseOnHover: true,
    });
    const tip = L.tooltip({ className: 'preview', opacity: 1 }).setContent(preview);
    const show = () => {
      new Image().src = img.dataset.large; // fetch the large photo early, so a click opens it at once
      // Open beside the pin, on the side with the most room, and keep the whole preview inside the map.
      const at = map.latLngToContainerPoint(p.marker.getLatLng()).add(p.shift);
      const room = map.getSize();
      const right = at.x < room.x / 2;
      tip.options.direction = right ? 'right' : 'left';
      tip.setLatLng(map.containerPointToLatLng(at)).addTo(map);
      const half = tip.getElement().offsetHeight / 2 + 14;
      const y = Math.min(Math.max(at.y, half), Math.max(half, room.y - half));
      tip.options.offset = [right ? 25 : -25, y - at.y];
      tip.update();
    };
    const hide = () => tip.remove();
    p.marker.on('add', () => {
      const el = p.marker.getElement();
      el.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') show(); });
      el.addEventListener('pointerleave', hide);
      el.addEventListener('focus', () => { if (el.matches(':focus-visible')) show(); });
      el.addEventListener('blur', hide);
    });
    const open = () => { hide(); window.zoomPhoto(dot, caption); };
    p.marker.on('click', open);
    p.marker.on('keypress', (e) => { if (e.originalEvent.key === 'Enter') open(); });
  }

  let season = '';
  let year = '';
  const update = () => {
    for (const b of bar.querySelectorAll('button')) b.setAttribute('aria-pressed', b.dataset.season === season);
    let shown = 0;
    for (const p of photos) {
      const match = (!season || p.season === season) && (!year || p.year === year);
      if (match) { p.marker.addTo(map); shown++; } else p.marker.remove();
    }
    spread();
    empty.hidden = shown > 0;
  };
  for (const s of ['', ...['Lente', 'Zomer', 'Herfst', 'Winter'].filter((x) => photos.some((p) => p.season === x))]) {
    const b = document.createElement('button');
    b.type = 'button';
    b.dataset.season = s;
    b.textContent = s || 'Alles';
    b.addEventListener('click', () => { season = s; update(); });
    bar.append(b);
  }
  const select = document.createElement('select');
  select.setAttribute('aria-label', 'Jaar');
  select.add(new Option('Alle jaren', ''));
  for (const y of [...new Set(photos.map((p) => p.year))].sort().reverse()) select.add(new Option(y));
  select.addEventListener('change', () => { year = select.value; update(); });
  bar.append(select);
  bar.hidden = false;
  update();
})();
