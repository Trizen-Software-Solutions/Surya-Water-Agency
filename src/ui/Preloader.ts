export function initPreloader(onEnter: () => void) {
  const preloader = document.getElementById('preloader')!;
  const bar = document.getElementById('preloader-bar')!;
  const pct = document.getElementById('preloader-pct')!;
  const status = document.getElementById('preloader-status')!;
  const enterBtn = document.getElementById('enter-btn') as HTMLButtonElement;

  let progress = 0;
  const timer = window.setInterval(() => {
    progress = Math.min(100, progress + Math.floor(Math.random() * 18) + 12);
    bar.style.width = `${progress}%`;
    pct.textContent = `${String(progress).padStart(2, '0')}%`;

    if (progress >= 60) status.textContent = 'SHADERS COMPILED';
    if (progress >= 100) {
      window.clearInterval(timer);
      status.textContent = 'READY — NAGORE';
      enterBtn.disabled = false;
      enterBtn.classList.add('is-ready');
    }
  }, 75);

  const dismiss = () => {
    preloader.classList.add('is-done');
    document.body.classList.remove('is-loading');
    onEnter();
  };

  enterBtn.addEventListener('click', dismiss, { once: true });
}
