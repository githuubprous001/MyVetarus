// ============================================================
// a11y.js — Focus management utilities
// - createFocusTrap(container): traps focus inside container
// - Uses `inert` on #app to block interaction with background
// - Restores focus to previously focused element on release
// ============================================================

// V6.4.6: پشته‌ی تله‌های فعال. وقتی دو پنجره‌ی مودال هم‌زمان باز است (مثل فرم «گزارش خطا» روی برگه‌ی کامل)،
// فقط بالاترین تله فوکوس را نگه می‌دارد؛ قبلاً هر دو تله فوکوس را به پنجره‌ی خودشان برمی‌گرداندند و
// «Maximum call stack size exceeded» رخ می‌داد.
const activeTraps = [];

const FOCUSABLE = [
  'a[href]',
  'button:not([disabled])',
  'input:not([disabled])',
  'select:not([disabled])',
  'textarea:not([disabled])',
  '[tabindex]:not([tabindex="-1"])',
  'details > summary'
].join(', ');

/**
 * Trap focus inside `container`.
 * @param {HTMLElement} container - the modal/drawer element
 * @param {object} opts - { initialFocus: () => HTMLElement }
 * @returns {Function} release function to call when closing
 */
export function createFocusTrap(container, { initialFocus = null } = {}) {
  if (!container) return () => {};

  const previouslyFocused = document.activeElement;
  const app = document.getElementById('app');
  const me = {};

  function getFocusable() {
    return [...container.querySelectorAll(FOCUSABLE)].filter(el => {
      // Must be visible
      return el.offsetParent !== null &&
             el.getAttribute('aria-hidden') !== 'true';
    });
  }

  function onKeydown(e) {
    if (e.key !== 'Tab') return;
    const items = getFocusable();
    if (!items.length) {
      e.preventDefault();
      return;
    }
    const first = items[0];
    const last = items[items.length - 1];
    const active = document.activeElement;

    if (e.shiftKey && (active === first || !container.contains(active))) {
      e.preventDefault();
      last.focus({ preventScroll: true });
    } else if (!e.shiftKey && active === last) {
      e.preventDefault();
      first.focus({ preventScroll: true });
    }
  }

  function onFocusIn(e) {
    if (activeTraps[activeTraps.length - 1] !== me) return;   // تله‌ی زیرین موقتاً غیرفعال است
    if (!container.contains(e.target)) {
      const items = getFocusable();
      (items[0] || container).focus({ preventScroll: true });
    }
  }

  activeTraps.push(me);
  container.addEventListener('keydown', onKeydown);
  document.addEventListener('focusin', onFocusIn);

  // Block background interaction
  if (app && container !== app && !app.contains(container)) {
    app.setAttribute('inert', '');
  }

  // Make container focusable as fallback
  if (!container.hasAttribute('tabindex')) {
    container.setAttribute('tabindex', '-1');
  }

  // Focus initial element on next frame
  requestAnimationFrame(() => {
    const target = (typeof initialFocus === 'function' ? initialFocus() : null)
                   || getFocusable()[0]
                   || container;
    try { target.focus({ preventScroll: true }); } catch (e) {}
  });

  // Release function
  return function release() {
    container.removeEventListener('keydown', onKeydown);
    document.removeEventListener('focusin', onFocusIn);
    const i = activeTraps.indexOf(me); if (i >= 0) activeTraps.splice(i, 1);

    if (app && !activeTraps.length) app.removeAttribute('inert');   // تا وقتی پنجره‌ی دیگری باز است، پس‌زمینه inert می‌ماند

    // Restore focus
    if (previouslyFocused && typeof previouslyFocused.focus === 'function') {
      try { previouslyFocused.focus({ preventScroll: true }); } catch (e) {}
    }
  };
}