import './styles/reset.css';
import './styles/tokens.css';
import './styles/layout.css';
import './styles/motion.css';

import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';

import { Surya3DEngine } from './3d/Engine';
import { applyLanguage, Lang } from './i18n/translations';
import { initPreloader } from './ui/Preloader';
import { initVariantSwitcher } from './ui/VariantSwitcher';
import { initOrderForm } from './ui/OrderDrawer';
import { initCustomCursor } from './ui/CustomCursor';

gsap.registerPlugin(ScrollTrigger);

let currentLang: Lang = 'en';

const canvas = document.getElementById('webgl-canvas') as HTMLCanvasElement;
const engine = new Surya3DEngine(canvas);

// Smooth scroll synced frame-locked to GSAP + Three.js
const lenis = new Lenis({
  lerp: 0.085,
  smoothWheel: true,
});

lenis.on('scroll', ScrollTrigger.update);

// Telemetry rail DOM refs
const railIndex = document.getElementById('rail-index')!;
const railFill = document.getElementById('rail-fill')!;

engine.choreographer.bindScroll((chapter, progress) => {
  railIndex.textContent = chapter;
  railFill.style.height = `${(progress * 100).toFixed(1)}%`;
});

// Anatomy interactive camera focus buttons
const specRows = document.querySelectorAll<HTMLButtonElement>('.spec-row');
specRows.forEach((row) => {
  row.addEventListener('click', () => {
    specRows.forEach((r) => r.classList.remove('is-active'));
    row.classList.add('is-active');
    const part = row.dataset.focus as 'cap' | 'label' | 'grip';
    engine.choreographer.focusAnatomy(part);
  });
});

// Language Toggle (EN / தமிழ்)
const langBtn = document.getElementById('lang-toggle')!;
langBtn.addEventListener('click', () => {
  currentLang = currentLang === 'en' ? 'ta' : 'en';
  langBtn.textContent = currentLang === 'en' ? 'தமிழ்' : 'EN';
  applyLanguage(currentLang);
});

// Smooth anchor links via Lenis
document.querySelectorAll<HTMLAnchorElement>('a[href^="#"]').forEach((anchor) => {
  anchor.addEventListener('click', (e) => {
    const id = anchor.getAttribute('href');
    if (id && id.length > 1) {
      e.preventDefault();
      lenis.scrollTo(id, { duration: 1.2 });
    }
  });
});

initVariantSwitcher(engine, () => currentLang);
initOrderForm();
initCustomCursor();

// Pause Lenis until preloader gate is cleared
lenis.stop();
initPreloader(() => {
  lenis.start();
  gsap.from('.hero-headline-wrap > *', {
    y: 42,
    opacity: 0,
    duration: 1.05,
    stagger: 0.12,
    ease: 'power3.out',
  });
});

// Unified single-ticker loop
gsap.ticker.add((time) => {
  lenis.raf(time * 1000);
  engine.render(time);
});
gsap.ticker.lagSmoothing(0);
