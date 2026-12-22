// Click a picture on the history page to see it large; click again (or Escape) to make it small.
(() => {
  const dialog = document.createElement('dialog');
  dialog.className = 'zoomed';
  dialog.tabIndex = -1;
  const big = document.createElement('img');
  const caption = document.createElement('p');
  dialog.append(big, caption);
  document.body.append(dialog);
  const duration = matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 260;
  let thumb = null;
  let closing = false;

  // Animate between the place of the small picture and the large one.
  const move = (direction) => {
    const a = thumb.getBoundingClientRect();
    const b = big.getBoundingClientRect();
    const small = { transform: `translate(${a.left - b.left}px, ${a.top - b.top}px) scale(${a.width / b.width})` };
    const timing = { duration, easing: 'ease-out', direction, fill: 'both' };
    dialog.animate([{ backgroundColor: 'transparent' }, {}], timing);
    caption.animate([{ opacity: 0 }, {}], timing);
    big.animate([small, { transform: 'none' }], timing);
  };
  const open = async (img) => {
    thumb = img;
    big.src = img.currentSrc || img.src;
    big.alt = img.alt;
    caption.replaceChildren(...(img.closest('figure').querySelector('figcaption')?.cloneNode(true).childNodes || []));
    await big.decode().catch(() => {});
    dialog.showModal();
    dialog.focus(); // keeps the focus ring off the source link
    move('normal');
  };
  const close = () => {
    if (closing) return;
    closing = true;
    move('reverse');
    setTimeout(() => {
      dialog.close();
      dialog.getAnimations({ subtree: true }).forEach((a) => a.cancel());
      closing = false;
    }, duration);
  };

  for (const img of document.querySelectorAll('.history figure img')) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'zoom';
    button.setAttribute('aria-label', `Vergroot: ${img.alt}`);
    img.replaceWith(button);
    button.append(img);
    button.addEventListener('click', () => open(img));
  }
  dialog.addEventListener('click', (e) => { if (!e.target.closest('a')) close(); });
  dialog.addEventListener('cancel', (e) => { e.preventDefault(); close(); });
})();
