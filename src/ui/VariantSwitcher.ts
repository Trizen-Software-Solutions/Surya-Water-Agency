import { Surya3DEngine } from '../3d/Engine';
import { COPY, Lang } from '../i18n/translations';

const WIPE_COLORS: Record<string, string> = {
  '500ml': '#18B888',
  '1l': '#0E8A64',
  '2l': '#39A7D3',
  '20l': '#E89B2D',
};

const KEYS: Record<string, { name: string; desc: string }> = {
  '500ml': { name: 'formats.f0Name', desc: 'formats.f0Desc' },
  '1l': { name: 'formats.f1Name', desc: 'formats.f1Desc' },
  '2l': { name: 'formats.f2Name', desc: 'formats.f2Desc' },
  '20l': { name: 'formats.f3Name', desc: 'formats.f3Desc' },
};

export function initVariantSwitcher(engine: Surya3DEngine, getLang: () => Lang) {
  const tabs = document.querySelectorAll<HTMLButtonElement>('.format-tab');
  const headline = document.getElementById('format-headline')!;
  const desc = document.getElementById('format-desc')!;

  tabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      const variant = tab.dataset.variant as '500ml' | '1l' | '2l' | '20l';
      if (!variant || tab.classList.contains('is-active')) return;

      tabs.forEach((t) => {
        t.classList.remove('is-active');
        t.setAttribute('aria-selected', 'false');
      });
      tab.classList.add('is-active');
      tab.setAttribute('aria-selected', 'true');

      const lang = getLang();
      const map = KEYS[variant];
      headline.dataset.i18n = map.name;
      desc.dataset.i18n = map.desc;
      headline.textContent = COPY[lang][map.name];
      desc.textContent = COPY[lang][map.desc];

      engine.switchVariant(variant, WIPE_COLORS[variant]);
    });
  });
}
