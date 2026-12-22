// Geschiedenis: slide between the map of around 1900 and the aerial photo of today.
(() => {
  const box = document.querySelector('.then-now');
  if (!box || !window.L) return;
  box.closest('section').hidden = false;

  // Dutch national grid (RD), needed for the historical maps; formula of Schreutelkamp and Strang van Hees.
  const som = (t, a, b) => t.reduce((s, [p, q, k]) => s + k * a ** p * b ** q, 0);
  const RDproj = {
    project(l) { const f = .36 * (l.lat - 52.1551744), g = .36 * (l.lng - 5.38720621);
      return L.point(155000 + som([[0,1,190094.945],[1,1,-11832.228],[2,1,-114.221],[0,3,-32.391],[1,0,-.705],[3,1,-2.34],[1,3,-.608],[0,2,-.008],[2,3,.148]], f, g),
        463000 + som([[1,0,309056.544],[0,2,3638.893],[2,0,73.077],[1,2,-157.984],[3,0,59.788],[0,1,.433],[2,2,-6.439],[1,1,-.032],[0,4,.092],[1,4,-.054]], f, g)); },
    unproject(p) { const x = 1e-5 * (p.x - 155000), y = 1e-5 * (p.y - 463000);
      return L.latLng(52.1551744 + som([[0,1,3235.65389],[2,0,-32.58297],[0,2,-.2475],[2,1,-.84978],[0,3,-.0655],[2,2,-.01709],[1,0,-.00738],[4,0,.0053],[2,3,-.00039],[4,1,.00033],[1,1,-.00012]], x, y) / 3600,
        5.38720621 + som([[1,0,5260.52916],[1,1,105.94684],[1,2,2.45656],[3,0,-.81885],[1,3,.05594],[3,1,-.05607],[0,1,.01199],[3,2,-.00256],[1,4,.00128],[0,2,.00022],[2,0,-.00022],[5,0,.00026]], x, y) / 3600); },
    bounds: L.bounds([-285401, 22598], [595401, 903401]),
  };
  const RES = 3251.206502413005;
  const RD = L.extend({}, L.CRS, { code: 'EPSG:28992', projection: RDproj, transformation: new L.Transformation(1, 30515500, -1, 31112400),
    scale: z => 2 ** z / RES, zoom: s => Math.log2(s * RES), infinite: true });

  const start = () => {
    const map = L.map(box, { crs: RD, minZoom: 8, maxZoom: 13, zoomSnap: .5, scrollWheelZoom: false, dragging: !L.Browser.mobile })
      .setView([51.9216, 4.8132], box.clientWidth > 600 ? 11 : 10);
    map.attributionControl.setPrefix('');
    L.tileLayer('https://tiles.arcgis.com/tiles/nSZVuSZjHpEZZbRo/arcgis/rest/services/Historische_tijdreis_1900/MapServer/tile/{z}/{y}/{x}', {
      maxNativeZoom: 11, maxZoom: 13, attribution: 'Kaart: Kadaster / Esri Nederland',
    }).addTo(map);
    const now = map.createPane('now');
    now.style.zIndex = 250;
    L.tileLayer.wms('https://service.pdok.nl/hwh/luchtfotorgb/wms/v1_0', {
      layers: 'Actueel_orthoHR', format: 'image/jpeg', tileSize: 512, maxZoom: 13, pane: 'now', attribution: 'Luchtfoto: PDOK',
    }).addTo(map);

    box.insertAdjacentHTML('beforeend', '<b class="when">Rond 1900</b><b class="when today">Nu</b><i class="line"></i><input type="range" min="0" max="100" step=".1" value="50" aria-label="Schuif tussen rond 1900 en nu">');
    const slider = box.querySelector('input'), line = box.querySelector('.line');
    L.DomEvent.disableClickPropagation(slider);
    const cut = () => {
      const size = map.getSize(), knob = 48, x = knob / 2 + (size.x - knob) * slider.value / 100;
      const a = map.containerPointToLayerPoint([x, 0]), b = map.containerPointToLayerPoint(size);
      line.style.left = x + 'px';
      now.style.clip = `rect(${a.y}px,${b.x}px,${b.y}px,${a.x}px)`;
    };
    slider.addEventListener('input', cut);
    map.on('move zoomend resize viewreset', cut);
    cut();
  };
  // Load the maps only when the reader gets near them.
  new IntersectionObserver((seen, o) => { if (seen.some(s => s.isIntersecting)) { o.disconnect(); start(); } }, { rootMargin: '500px' }).observe(box);
})();
