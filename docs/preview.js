// Shows the source article in a small window when hovering over a link with class "preview".
(() => {
  if (!matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  const W = 640, H = 560, GAP = 8;
  const PAGE = 1024; // Load the desktop layout and scale it down: the mobile menu needs scripts.
  let box, showTimer, hideTimer, current;

  const hide = () => {
    clearTimeout(showTimer);
    clearTimeout(hideTimer);
    if (box) box.remove();
    box = current = null;
  };
  const hideSoon = () => {
    clearTimeout(showTimer);
    clearTimeout(hideTimer);
    hideTimer = setTimeout(hide, 300);
  };
  const show = (link) => {
    if (current === link) return;
    hide();
    current = link;
    box = document.createElement('div');
    box.className = 'preview-box';
    const frame = document.createElement('iframe');
    frame.src = link.href;
    frame.title = 'Voorbeeld van het artikel bij ' + link.textContent;
    // No scripts: keeps the source's cookie pop-up and trackers from starting.
    frame.setAttribute('sandbox', 'allow-popups allow-popups-to-escape-sandbox');
    box.append(frame);
    const r = link.getBoundingClientRect();
    const h = Math.min(H, innerHeight - 2 * GAP);
    box.style.width = W + 'px';
    box.style.height = h + 'px';
    const scale = W / PAGE;
    frame.style.width = PAGE + 'px';
    frame.style.height = h / scale + 'px';
    frame.style.transform = `scale(${scale})`;
    box.style.left = Math.max(GAP, Math.min(r.right + GAP, innerWidth - W - GAP)) + 'px';
    box.style.top = Math.max(GAP, Math.min(r.top - h / 2, innerHeight - h - GAP)) + 'px';
    box.addEventListener('mouseenter', () => clearTimeout(hideTimer));
    box.addEventListener('mouseleave', hideSoon);
    document.body.append(box);
  };

  for (const link of document.querySelectorAll('a.preview')) {
    link.addEventListener('mouseenter', () => {
      clearTimeout(hideTimer);
      clearTimeout(showTimer);
      showTimer = setTimeout(() => show(link), 250);
    });
    link.addEventListener('mouseleave', hideSoon);
  }
  addEventListener('keydown', (e) => { if (e.key === 'Escape') hide(); });
  addEventListener('scroll', hide, { passive: true });
})();
