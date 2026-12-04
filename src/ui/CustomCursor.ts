export function initCustomCursor() {
  const cursor = document.getElementById('custom-cursor');
  const label = cursor?.querySelector('.cursor-label');
  if (!cursor || !label) return;

  let tx = window.innerWidth / 2;
  let ty = window.innerHeight / 2;
  let cx = tx;
  let cy = ty;

  window.addEventListener('pointermove', (e) => {
    tx = e.clientX;
    ty = e.clientY;
    const target = e.target as HTMLElement;
    if (target.id === 'webgl-canvas') {
      cursor.classList.add('is-drag');
      label.textContent = 'DRAG';
    } else {
      cursor.classList.remove('is-drag');
      label.textContent = '';
    }
  });

  const tick = () => {
    cx += (tx - cx) * 0.16;
    cy += (ty - cy) * 0.16;
    cursor.style.transform = `translate3d(${cx}px, ${cy}px, 0) translate(-50%, -50%)`;
    requestAnimationFrame(tick);
  };
  tick();
}
