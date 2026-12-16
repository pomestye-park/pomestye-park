(() => {
  const $ = sel => document.querySelector(sel);
  const all = sel => [...document.querySelectorAll(sel)];
  const rail = $('.rail'), links = all('.rail a'), sections = all('main section');
  const contents = $('#contents'), viewer = $('#viewer');
  const find = $('#find'), query = $('#query'), input = $('#query input');
  let active;
  function highlight() {
    const current = sections.filter(s => !s.hidden);
    const threshold = $('.toolbar').offsetHeight + 70;
    const atBottom = innerHeight + scrollY >= document.documentElement.scrollHeight - 3;
    const section = atBottom ? current.at(-1) :
      current.filter(s => s.getBoundingClientRect().top <= threshold).at(-1) || current[0];
    const next = section && links.find(a => a.hash === '#' + section.id);
    if (active === next) return;
    if (active) active.removeAttribute('aria-current');
    active = next;
    if (!active) return;
    active.setAttribute('aria-current', 'location');
    const left = active.getBoundingClientRect().left - rail.getBoundingClientRect().left;
    if (left < 0 || left + active.offsetWidth > rail.clientWidth - 28) {
      rail.scrollLeft += left + (active.offsetWidth - rail.clientWidth) / 2;
    }
  }
  let pending = false;
  function schedule() {
    if (pending) return;
    pending = true;
    requestAnimationFrame(() => { pending = false; highlight(); });
  }
  window.addEventListener('scroll', schedule, {passive:true});
  window.addEventListener('resize', schedule);
  window.addEventListener('pageshow', schedule);
  $('#open').hidden = false;
  $('#open').onclick = () => contents.showModal();
  for (const modal of [contents, viewer]) {
    modal.querySelector('button').onclick = () => modal.close();
    modal.addEventListener('click', e => {
      if (e.target === modal) modal.close();
    });
  }
  const normalize = s => s.toLowerCase().replace(/ё/g,'е').replace(/[^а-яa-z0-9]+/g,' ').trim();
  const dishes = all('article').map(el => [el, normalize([
    el.closest('section').querySelector('h2').firstChild.textContent,
    el.closest('.group').querySelector('h3')?.textContent,
    el.querySelector('h4').textContent
  ].join(' '))]);
  function filter() {
    const words = normalize(input.value).split(' ');
    for (const [el, text] of dishes) el.hidden = !words.every(w => text.includes(w));
    for (const el of all('.cards,.rows,.group,main section')) el.hidden = !el.querySelector('article:not([hidden])');
    $('#empty').hidden = sections.some(s => !s.hidden);
    schedule();
  }
  function showSearch(open) {
    query.hidden = !open;
    find.setAttribute('aria-expanded', String(open));
    if (open) {
      input.focus({preventScroll:true});
    } else {
      input.value = '';
      filter();
      find.focus({preventScroll:true});
    }
  }
  find.hidden = false;
  find.onclick = () => showSearch(query.hidden);
  $('#query button').onclick = () => showSearch(false);
  input.oninput = () => {
    filter();
    window.scrollTo(0, $('header').offsetHeight);
  };
  input.onkeydown = e => {
    if (e.key === 'Escape') showSearch(false);
    if (e.key === 'Enter') input.blur();
  };
  for (const a of all('.rail a, #contents a, .types a[href^="#"]')) {
    a.addEventListener('click', () => {
      if (contents.open) contents.close();
      if (!query.hidden) showSearch(false);
    });
  }
  const image = $('#viewer img'), swap = $('.swap');
  for (const link of all('.photo')) {
    link.addEventListener('click', e => {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || !viewer.showModal) return;
      e.preventDefault();
      const label = link.querySelector('img').alt;
      image.alt = label;
      image.src = link.href;
      $('#dish-name').textContent = label;
      swap.hidden = !link.dataset.extra;
      swap.onclick = () => { image.src = image.src === link.href ? link.dataset.extra : link.href; };
      viewer.showModal();
    });
  }
  viewer.onkeydown = e => {
    if (!swap.hidden && ['ArrowLeft','ArrowRight'].includes(e.key)) swap.click();
  };
  highlight();
})();
