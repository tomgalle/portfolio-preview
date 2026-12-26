(() => {
  const icon = document.querySelector('#site-favicon');
  if (!icon) return;
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 32;
  const context = canvas.getContext('2d');
  if (!context) return;
  const sheet = new Image();
  const durations = [70,60,70,70,60,70,70,60,70,70,60,70,70,60,70,70,60,70,70,60,70,70,60,70];
  const cycle = durations.reduce((sum, duration) => sum + duration, 0);
  let elapsed = 0;
  let previousTime = null;
  let timer;
  function draw() {
    const now = performance.now();
    if (previousTime !== null) elapsed += now - previousTime;
    previousTime = now;
    let position = elapsed % cycle;
    let frame = 0;
    while (position >= durations[frame] && frame < durations.length - 1) position -= durations[frame++];
    context.clearRect(0, 0, 32, 32);
    context.save();
    context.translate(16, 16);
    context.rotate(elapsed * Math.PI * 2 / 45000);
    context.drawImage(sheet, frame * 32, 0, 32, 32, -16, -16, 32, 32);
    context.restore();
    icon.type = 'image/png';
    icon.sizes = '32x32';
    icon.href = canvas.toDataURL('image/png');
  }
  function update() {
    clearInterval(timer);
    previousTime = null;
    if (reducedMotion.matches) {
      icon.type = 'image/png';
      icon.href = '/assets/icons/yin-yang-favicon.png';
    } else if (!document.hidden && sheet.complete && sheet.naturalWidth) {
      draw();
      timer = setInterval(draw, 100);
    }
  }
  sheet.onload = update;
  sheet.src = '/assets/icons/yin-yang-favicon-sheet.png';
  reducedMotion.addEventListener('change', update);
  document.addEventListener('visibilitychange', update);
  window.addEventListener('pagehide', () => clearInterval(timer));
  window.addEventListener('pageshow', update);
})();
