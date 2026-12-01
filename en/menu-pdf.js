(() => {
  const link = document.getElementById('english-food-menu');
  if (!link) return;
  const pdf = new URL('../Menu_EN_A3.pdf', location.href);
  fetch(pdf.href, { method: 'HEAD', credentials: 'same-origin', cache: 'no-cache' })
    .then(response => {
      if (!response.ok || !/^application\/pdf\b/i.test(response.headers.get('content-type') || '')) return;
      link.href = pdf.href;
      link.target = '_blank';
      link.rel = 'noopener';
    }).catch(() => {});
})();
