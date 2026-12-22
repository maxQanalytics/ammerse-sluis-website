// Builds the filter buttons from the data-tags of the items (comma separated).
(() => {
  const items = [...document.querySelectorAll('.item')];
  const bar = document.querySelector('.filters');
  const tagsOf = (item) => item.dataset.tags.split(',').map((t) => t.trim()).filter(Boolean);
  const tags = [...new Set(items.flatMap(tagsOf))].sort((a, b) => a.localeCompare(b, 'nl'));
  const select = (tag) => {
    for (const b of bar.children) b.setAttribute('aria-pressed', b.dataset.tag === tag);
    for (const item of items) item.hidden = tag !== '' && !tagsOf(item).includes(tag);
  };
  for (const tag of ['', ...tags]) {
    const b = document.createElement('button');
    b.type = 'button';
    b.dataset.tag = tag;
    b.textContent = tag || 'Alles';
    b.addEventListener('click', () => select(tag));
    bar.append(b);
  }
  bar.hidden = false;
  select('');
})();
