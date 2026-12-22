// Click a picture to see it large. Clicking the large photo zooms in and out;
// clicking beside it, the cross or Escape closes it.
(() => {
  const dialog = document.createElement('dialog');
  dialog.className = 'zoomed';
  dialog.tabIndex = -1;
  const big = document.createElement('img');
  const caption = document.createElement('p');
  const frame = document.createElement('button');
  frame.type = 'button';
  frame.className = 'frame';
  frame.append(big);
  const cross = document.createElement('button');
  cross.type = 'button';
  cross.className = 'cross';
  cross.setAttribute('aria-label', 'Sluiten');
  dialog.append(frame, caption, cross);
  document.body.append(dialog);
  const duration = matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 260;
  let thumb = null;
  let closing = false;

  // Animate between the place of the small picture and the large one.
  const move = (direction) => {
    const a = thumb.getBoundingClientRect();
    const b = frame.getBoundingClientRect();
    const scale = a.width / b.width;
    // The lending pictures are cropped when small, so line up the middle.
    const top = a.top + (a.height - b.height * scale) / 2;
    const small = { transform: `translate(${a.left - b.left}px, ${top - b.top}px) scale(${scale})` };
    const timing = { duration, easing: 'ease-out', direction, fill: 'both' };
    dialog.animate([{ backgroundColor: 'transparent' }, {}], timing);
    caption.animate([{ opacity: 0 }, {}], timing);
    frame.animate([small, { transform: 'none' }], timing);
  };

  // Zoomed in, the photo moves inside its frame: it follows the mouse, or a finger that drags.
  const scale = 2.5;
  let spot = [0.5, 0.5];
  let finger = null;
  let dragged = false;
  const look = (x, y) => {
    spot = [x, y].map((v) => Math.min(1, Math.max(0, v)));
    big.style.transformOrigin = spot.map((v) => `${v * 100}%`).join(' ');
  };
  const isZoomed = () => frame.getAttribute('aria-pressed') === 'true';
  const zoom = (on) => {
    frame.setAttribute('aria-pressed', on);
    frame.setAttribute('aria-label', on ? 'Uitzoomen' : 'Inzoomen');
    big.style.transform = on ? `scale(${scale})` : '';
  };
  const inFrame = (e) => {
    const r = frame.getBoundingClientRect();
    return [(e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height];
  };
  frame.addEventListener('click', (e) => {
    if (dragged) { dragged = false; return; }
    if (!isZoomed()) look(...(e.detail ? inFrame(e) : [0.5, 0.5])); // the keyboard zooms on the middle
    zoom(!isZoomed());
  });
  frame.addEventListener('pointerdown', (e) => {
    dragged = false;
    finger = e.pointerType === 'mouse' ? null : { x: e.clientX, y: e.clientY, spot };
  });
  frame.addEventListener('pointermove', (e) => {
    if (!isZoomed()) return;
    if (e.pointerType === 'mouse') { look(...inFrame(e)); return; }
    if (!finger) return;
    const dx = e.clientX - finger.x;
    const dy = e.clientY - finger.y;
    if (Math.hypot(dx, dy) > 8) dragged = true;
    const { width, height } = frame.getBoundingClientRect();
    look(finger.spot[0] - dx / width / (scale - 1), finger.spot[1] - dy / height / (scale - 1));
  });

  const open = async (img, text = img.closest('figure, article').querySelector('figcaption, h3')) => {
    thumb = img;
    big.src = img.dataset.large || img.currentSrc || img.src;
    big.alt = img.alt;
    zoom(false);
    caption.replaceChildren(...(text?.cloneNode(true).childNodes || []));
    await big.decode().catch(() => {});
    dialog.showModal();
    dialog.focus(); // keeps the focus ring off the source link
    move('normal');
  };
  const close = () => {
    if (closing) return;
    closing = true;
    zoom(false);
    move('reverse');
    setTimeout(() => {
      dialog.close();
      dialog.getAnimations({ subtree: true }).forEach((a) => a.cancel());
      closing = false;
    }, duration);
  };

  window.zoomPhoto = open; // used by the map on the Beeld page

  for (const img of document.querySelectorAll('.history figure img, .lend article > img')) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'zoom';
    button.setAttribute('aria-label', `Vergroot: ${img.alt}`);
    img.replaceWith(button);
    button.append(img);
    button.addEventListener('click', () => open(img));
  }
  dialog.addEventListener('click', (e) => { if (!e.target.closest('a, .frame')) close(); });
  dialog.addEventListener('cancel', (e) => { e.preventDefault(); close(); });
})();
