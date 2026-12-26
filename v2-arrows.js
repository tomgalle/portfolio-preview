(() => {
  const nav = document.querySelector('#navigation');
  let frame;
  function align() {
    frame = null;
    if (!document.body.classList.contains('v2-home')) return;
    nav.querySelectorAll('.project-list a').forEach(row => {
      const title = row.querySelector('.index-project-title');
      const image = row.querySelector('.index-thumbnail');
      if (!title || !image) return;
      const r = row.getBoundingClientRect(), t = title.getBoundingClientRect(), i = image.getBoundingClientRect();
      row.style.setProperty('--arrow-start', (t.right - r.left + 12) + 'px');
      row.style.setProperty('--arrow-top', (t.top - r.top + t.height / 2) + 'px');
      row.style.setProperty('--arrow-end', (r.right - i.left + 16) + 'px');
    });
  }
  function schedule() { if (!frame) frame = requestAnimationFrame(align); }
  new ResizeObserver(schedule).observe(nav);
  window.addEventListener('hashchange', schedule);
  document.fonts.ready.then(schedule);
  schedule();
})();
