/**
 * Körs på alla sidor (laddas från sidhuvudet): visar antal varor i varukorgen
 * och en fast "Till kassan"-rad längst ner på mobilen när varukorgen inte är tom,
 * och sköter mobilmenyn.
 */
import { cartCount, onCartChange } from './cart.ts';
import { setupLanguageToggle, t, translatePage } from './i18n.ts';
import { captureSource } from './source.ts';

function render(): void {
  const count = cartCount();
  const link = document.getElementById('cart-link');
  const badge = document.getElementById('cart-count');
  if (link !== null && badge !== null) {
    badge.textContent = String(count);
    badge.hidden = count === 0;
    link.setAttribute(
      'aria-label',
      count === 0 ? t('Varukorg, tom') : t('Varukorg, {count} varor', { count }),
    );
  }
  const bar = document.getElementById('cart-bar');
  const barText = document.getElementById('cart-bar-text');
  if (bar !== null && barText !== null) {
    // Visas inte i kassan – där syns varukorgen redan.
    bar.hidden = count === 0 || window.location.pathname.startsWith('/kassa');
    barText.textContent =
      count === 1 ? t('1 vara i varukorgen') : t('{count} varor i varukorgen', { count });
  }
}

/**
 * Klick på loggan (sidhuvud och sidfot) glider mjukt upp till toppen av sidan.
 * Står man redan högst upp på en annan sida än startsidan går loggan till
 * startsidan, så att den fortfarande fungerar som "Hem".
 */
function setupScrollToTop(): void {
  for (const link of document.querySelectorAll<HTMLAnchorElement>('a[data-scroll-top]')) {
    link.addEventListener('click', (event) => {
      const atTop = window.scrollY < 8;
      const onHome = window.location.pathname === '/';
      if (atTop && !onHome && link.getAttribute('href') === '/') return; // vanlig länk till startsidan

      event.preventDefault();
      const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
      // Flytta tangentbordsfokus till sidans början, så att Tab fortsätter därifrån.
      const main = document.getElementById('main');
      if (main !== null) {
        main.setAttribute('tabindex', '-1');
        main.focus({ preventScroll: true });
      }
    });
  }
}

/**
 * Mobilmenyn: menyknappen fäller ut länkarna under sidhuvudet. Escape eller ett
 * klick på en länk stänger menyn. På bredare skärmar syns länkarna alltid (main.css).
 */
function setupMenu(): void {
  const header = document.getElementById('site-header');
  const toggle = document.getElementById('menu-toggle');
  if (header === null || toggle === null) return;
  const setOpen = (open: boolean): void => {
    header.toggleAttribute('data-menu-open', open);
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? t('Stäng menyn') : t('Meny'));
  };
  toggle.addEventListener('click', () => {
    setOpen(!header.hasAttribute('data-menu-open'));
  });
  header.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && header.hasAttribute('data-menu-open')) {
      setOpen(false);
      toggle.focus();
    }
  });
  for (const link of header.querySelectorAll('.site-nav a')) {
    link.addEventListener('click', () => {
      setOpen(false);
    });
  }
}

translatePage();
setupLanguageToggle();
setupMenu();
captureSource();
render();
onCartChange(render);
setupScrollToTop();
