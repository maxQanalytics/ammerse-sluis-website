// Filters the items on a page: tag buttons from data-tags (comma separated), plus a
// period dropdown when the items have a <time datetime="YYYY-MM-DD">. A counter shows how many
// items are visible; data-count on the bar holds the word for one and for more.
(() => {
  const items = [...document.querySelectorAll('[data-tags]')];
  const bar = document.querySelector('.filters');
  const empty = document.querySelector('.no-results');
  const tagsOf = (item) => item.dataset.tags.split(',').map((t) => t.trim()).filter(Boolean);
  const dateOf = (item) => item.querySelector('time')?.dateTime;
  const tags = [...new Set(items.flatMap(tagsOf))].sort((a, b) => a.localeCompare(b, 'nl'));

  const now = new Date();
  const year = now.getFullYear();
  const pad = (n) => String(n).padStart(2, '0');
  const month = `${year}-${pad(now.getMonth() + 1)}`;
  const fiveYearsAgo = `${year - 5}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
  const periods = [
    ['Alle datums', () => true],
    ['Deze maand', (d) => d.startsWith(month)],
    ['Dit jaar', (d) => d.startsWith(`${year}-`)],
    ['Vorig jaar', (d) => d.startsWith(`${year - 1}-`)],
    ['Afgelopen 5 jaar', (d) => d >= fiveYearsAgo],
  ];

  const [one, more] = bar.dataset.count.split(',');
  const count = document.createElement('span');
  count.className = 'count';
  count.setAttribute('role', 'status');

  let tag = '';
  let inPeriod = periods[0][1];
  const update = () => {
    for (const b of bar.querySelectorAll('button')) b.setAttribute('aria-pressed', b.dataset.tag === tag);
    let shown = 0;
    for (const item of items) {
      const match = (tag === '' || tagsOf(item).includes(tag)) && inPeriod(dateOf(item) || '');
      item.hidden = !match;
      if (match) shown++;
    }
    count.textContent = `${shown} ${shown === 1 ? one : more}`;
    if (empty) empty.hidden = shown > 0;
  };

  // When the bar is stuck to the top of the screen, go back to the first result.
  const toTop = () => {
    const start = bar.parentElement.getBoundingClientRect().top;
    const { position, top } = getComputedStyle(bar);
    if (position === 'sticky' && start < parseFloat(top)) window.scrollBy(0, start - parseFloat(top));
  };

  for (const t of ['', ...tags]) {
    const b = document.createElement('button');
    b.type = 'button';
    b.dataset.tag = t;
    b.textContent = t || 'Alles';
    b.addEventListener('click', () => { tag = t; update(); toTop(); bar.scrollTo({ left: b.offsetLeft - 60, behavior: 'smooth' }); });
    bar.append(b);
  }
  bar.append(count);
  if (items.some(dateOf)) {
    const select = document.createElement('select');
    select.setAttribute('aria-label', 'Periode');
    for (const [label] of periods) select.add(new Option(label));
    select.addEventListener('change', () => { inPeriod = periods[select.selectedIndex][1]; update(); toTop(); });
    bar.append(select);
  }
  bar.hidden = false;
  update();
})();
