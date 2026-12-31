(() => {
  const wine = document.querySelector('[aria-labelledby="wine-heading"]');
  const solo = document.getElementById('solo-notice');
  const banner = document.querySelector('.solo-banner');
  const start = Date.parse('2027-01-16T00:00:00+03:00');
  const end = Date.parse('2027-01-22T20:30:00+03:00');
  let timer;
  function refresh() {
    clearTimeout(timer);
    const now = Date.now();
    wine.hidden = now >= start;
    solo.hidden = now < start || now >= end;
    banner.hidden = now >= end;
    if (now < end) timer = setTimeout(refresh, Math.min(86400000, (now < start ? start : end) - now));
  }
  refresh();
  window.addEventListener('pageshow', refresh);
  document.addEventListener('visibilitychange', refresh);
})();
