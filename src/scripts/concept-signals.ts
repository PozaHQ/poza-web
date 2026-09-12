/** Static print-like marks. Decorative rhythm, not a market-price chart. */
function mountSignalField(canvas: HTMLCanvasElement) {
  const context = canvas.getContext('2d');
  if (!context) return;
  const rhythm = canvas.dataset.signalField === 'rhythm';
  function draw() {
    if (!context) return;
    const { width, height } = canvas.getBoundingClientRect();
    if (!width || !height) return;
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
    context.clearRect(0, 0, width, height);
    if (rhythm) {
      // Repeated ink bands: the changing lengths make one continuous composition.
      const rows = height > 200 ? 27 : 11;
      const pitch = height / (rows + 2);
      const inset = width * .055;
      context.fillStyle = '#123c42';
      context.fillRect(0, 0, width, height);
      for (let row = 0; row < rows; row++) {
        const phase = row / (rows - 1);
        const shift = Math.sin(phase * Math.PI * 1.6) * width * .11;
        const y = pitch * (row + 1);
        const start = inset + width * .09 + shift;
        const end = width * .82 - Math.cos(phase * Math.PI * 2) * width * .08;
        context.fillStyle = '#e6d9bc';
        context.fillRect(start, y, Math.max(0, end - start), Math.max(2, pitch * .39));
        context.fillStyle = '#ed704d';
        context.fillRect(width * .57 - shift * .65, y, width * .15, Math.max(2, pitch * .39));
        context.fillStyle = '#e6d9bc';
        context.beginPath(); context.arc(inset, y + pitch * .19, Math.max(1.5, pitch * .15), 0, Math.PI * 2); context.fill();
      }
    } else {
      const rows = Math.max(4, Math.min(8, Math.floor(height / 16)));
      const pitch = 18;
      const cols = Math.ceil(width / pitch);
      const top = (height - (rows - 1) * 12) / 2;
      for (let row = 0; row < rows; row++) for (let col = 0; col < cols; col++) {
        const seed = (col * 17 + row * 29 + Math.floor(col / 11) * 13) % 31;
        // Space between clusters is as intentional as the marks themselves.
        if (seed < 10 || (col % 23 > 17 && row % 3 !== 0)) continue;
        const x = col * pitch + 5;
        const y = top + row * 12;
        const accent = col / cols > .56 && col / cols < .7;
        context.fillStyle = accent ? '#bd4833' : row % 3 === 0 ? '#748278' : '#314b4b';
        if (seed % 3 === 0) {
          context.beginPath(); context.arc(x, y, 2, 0, Math.PI * 2); context.fill();
        } else {
          context.fillRect(x, y - 1.4, seed % 4 === 0 ? 11 : 5, 2.8);
        }
      }
    }
    canvas.dataset.rendered = 'true';
  }
  const observer = new ResizeObserver(draw);
  observer.observe(canvas);
  draw();
  window.addEventListener('pagehide', event => { if (!event.persisted) observer.disconnect(); });
}
document.querySelectorAll<HTMLCanvasElement>('[data-signal-field]').forEach(mountSignalField);
