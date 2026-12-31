// ============================================================
// features/command-palette.js — پالت فرمان (Ctrl/⌘+K)؛ استخراج‌شده از app.js در V6.5.4.23 (فاز ۳، جابه‌جایی خالص)
// ============================================================
// فهرست بخش‌ها (به ترتیب در بدنه):
//   ۱) state داخلی: paletteFiltered، paletteIndex، paletteItems
//   ۲) ساخت آیتم‌ها: buildPaletteItems (صفحه‌ها، درس‌ها، دستورها)، buildTermPaletteItems، buildFactPaletteItems
//   ۳) باز کردن پالت و رویدادهای ورودی/لایه: openPalette
//   ۴) رندر نتایج: renderPaletteItem، renderPaletteResults (click/mouseenter روی هر آیتم)
//   ۵) فعال‌سازی و بستن: activatePaletteItem، closePalette
//
// نکته‌ی جابه‌جایی: بدنه (از `let paletteFiltered` تا `closePalette`) عیناً همان ۲۴۵ خط COMMAND PALETTE در app.js است؛
// عمداً بدون هیچ ویرایش و بدون تورفتگی اضافه نگه داشته شده تا متن بایت‌به‌بایت قابل مقایسه بماند.
// وابستگی‌ها: `navigate` مستقیم از ../core/router.js؛ بقیه (۱۸ مورد) از app.js با createCommandPalette(ctx) (الگوی ui/home.js).
// خروجی به بیرون: فقط { openPalette, closePalette } (فراخوان‌ها: میانبرهای کیبورد در init() ← Ctrl/⌘+K و Esc).
// ============================================================
import { navigate } from '../core/router.js';

export function createCommandPalette(ctx) {
  const { $, $$, ic, esc, toast, appState, render, toggleTheme, toggleTTS, currentTerms, termSessionNum, factsView, shownCourses, searchFacts, openChatPanel, cancelCurrentQuiz, openLesson, exportJSON } = ctx;
let paletteFiltered = [];
let paletteIndex = 0;
let paletteItems = [];

function buildPaletteItems() {
  const items = [];
  const views = [
    { id: 'home', icon: 'home', label: 'صفحه اصلی' },
    { id: 'progress', icon: 'trendingUp', label: 'پیشرفت من' },
    { id: 'settings', icon: 'settings', label: 'تنظیمات' },
    { id: 'developer', icon: 'flask', label: 'حالت توسعه‌دهنده' }
  ];
  const lessonViews = [
    { id: 'study', icon: 'fileText', label: 'مطالعه کارتی' },
    { id: 'facts', icon: 'layers', label: 'چکیده‌ها' },
    { id: 'gate1', icon: 'circle1', label: 'گیت ۱' },
    { id: 'gate2', icon: 'circle2', label: 'گیت ۲' },
    { id: 'gate3', icon: 'circle3', label: 'گیت ۳' },
    { id: 'bidirectional', icon: 'arrowsLr', label: 'آزمون دوطرفه' },
    { id: 'stories', icon: 'bookMarked', label: 'داستان‌ها' },
    { id: 'hard', icon: 'flag', label: 'اصطلاحات سخت' },
    { id: 'problem', icon: 'alertTriangle', label: 'اصطلاحات مشکل‌دار' },
    { id: 'search', icon: 'search', label: 'جستجوی پیشرفته' },
    { id: 'charts', icon: 'barChart', label: 'نمودارها' }
  ];
  const quizViews = ['gate1', 'gate2', 'gate3', 'bidirectional'];

  for (const v of views) {
    items.push({
      id: `nav-${v.id}`,
      icon: v.icon,
      label: v.label,
      keywords: `${v.label} ${v.id}`,
      action: () => navigate(v.id)
    });
  }

  for (const v of lessonViews) {
    items.push({
      id: `nav-${v.id}`,
      icon: v.icon,
      label: v.label,
      keywords: `${v.label} ${v.id}`,
      needsLesson: true,
      action: () => {
        if (!appState.currentSub) { toast('اول یک درس انتخاب کن', 'info'); return; }
        if (appState.session && quizViews.includes(v.id) && appState.session.mode !== v.id && !appState.session.endTime) {
          if (!confirm('آزمون فعلی لغو شود؟')) return;
          cancelCurrentQuiz();
        }
        if (quizViews.includes(v.id)) navigate('quiz', { mode: v.id });
        else if (v.id === 'facts') navigate('facts', { subId: appState.currentSub });
        else if (v.id === 'study' && appState.currentSub) navigate('study', { subId: appState.currentSub, sessionNum: appState.sessionNum });
        else navigate(v.id);
      }
    });
  }

  for (const c of shownCourses()) {
    for (const s of c.subs) {
      items.push({
        id: `sub-${s.id}`,
        icon: 'bookOpen',
        label: `${c.name} — ${s.name}`,
        keywords: `${c.name} ${s.name} ${s.id}`,
        action: async () => {
          try {
            await openLesson(s.id);
            appState.sessionNum = 0;
            navigate('study', { subId: s.id, sessionNum: 0 });
          } catch (e) { if (e.message !== 'empty') console.error(e); }
        }
      });
    }
  }

  items.push({ id: 'cmd-theme', icon: 'moon', label: 'تغییر تم', keywords: 'theme dark light تم', action: toggleTheme });
  items.push({ id: 'cmd-tts', icon: 'volume2', label: 'تغییر تلفظ صوتی', keywords: 'tts voice صدا تلفظ', action: toggleTTS });
  items.push({ id: 'cmd-chat', icon: 'sparkles', label: 'باز کردن دستیار هوشمند', keywords: 'chat ai assistant چت', action: () => openChatPanel() });
  items.push({ id: 'cmd-export', icon: 'download', label: 'خروجی JSON', keywords: 'export json خروجی', action: () => exportJSON() });
  items.push({ id: 'cmd-focus', icon: 'target', label: 'حالت تمرکز', keywords: 'focus تمرکز', action: () => { appState.focusMode = true; render(); } });

  return items;
}

function buildTermPaletteItems(q) {
  if (!appState.currentSub) return [];
  const terms = currentTerms();
  if (!terms.length) return [];
  const matches = terms.filter(t =>
    t.en.toLowerCase().includes(q) || t.fa.includes(q)
  ).slice(0, 10);
  return matches.map(t => ({
    id: `term-${t.en}`,
    icon: 'fileText',
    label: `${t.en} — ${t.fa}`,
    isTerm: true,
    action: async () => {
      const termSession = termSessionNum(appState.currentSub, t.id);
      navigate('study', { subId: appState.currentSub, sessionNum: termSession });
      appState.studyMode = 'list';
      localStorage.setItem('vet-study-mode', 'list');
      setTimeout(() => {
        try {
          const el = document.querySelector(`[data-term="${CSS.escape(t.en)}"]`);
          if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
        } catch (e) {}
      }, 200);
    }
  }));
}

function buildFactPaletteItems(q) {
  return searchFacts(q, 8).map(f => ({
    id: `fact-${f.id}`, icon: 'layers', label: `${f.id} — ${f.q}`, isFact: true,
    action: async () => { navigate('facts', { subId: appState.currentSub }); setTimeout(() => factsView.openSheet('fact', f.id), 150); }
  }));
}

function openPalette() {
  if (document.getElementById('paletteOverlay')) { closePalette(); return; }
  paletteItems = buildPaletteItems();
  paletteFiltered = paletteItems.slice(0, 20);
  paletteIndex = 0;

  const overlay = document.createElement('div');
  overlay.className = 'palette-overlay show';
  overlay.id = 'paletteOverlay';
  overlay.innerHTML = `
    <div class="palette" role="dialog" aria-modal="true" aria-label="پالت دستورات">
      <input class="palette-input" id="paletteInput" placeholder="جستجو یا دستور..." autocomplete="off" spellcheck="false">
      <div class="palette-results" id="paletteResults"></div>
      <div class="palette-footer">
        <span><kbd>↑</kbd><kbd>↓</kbd> پیمایش</span>
        <span><kbd>Enter</kbd> انتخاب</span>
        <span><kbd>Esc</kbd> بستن</span>
      </div>
    </div>
  `;
  document.body.appendChild(overlay);
  renderPaletteResults();

  const input = $('#paletteInput');
  input.focus();

  input.addEventListener('input', () => {
    const q = input.value.toLowerCase().trim();
    if (!q) {
      paletteFiltered = paletteItems.slice(0, 20);
    } else {
      const base = paletteItems.filter(it =>
        it.label.toLowerCase().includes(q) ||
        (it.keywords || '').toLowerCase().includes(q)
      );
      const termItems = buildTermPaletteItems(q);
      const factItems = buildFactPaletteItems(q);
      paletteFiltered = [...base, ...termItems, ...factItems].slice(0, 24);
    }
    paletteIndex = 0;
    renderPaletteResults();
  });

  input.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (!paletteFiltered.length) return;
      paletteIndex = (paletteIndex + 1) % paletteFiltered.length;
      renderPaletteResults();
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (!paletteFiltered.length) return;
      paletteIndex = (paletteIndex - 1 + paletteFiltered.length) % paletteFiltered.length;
      renderPaletteResults();
    } else if (e.key === 'Enter') {
      e.preventDefault();
      activatePaletteItem(paletteIndex);
    } else if (e.key === 'Escape') {
      e.preventDefault();
      closePalette();
    }
  });

  overlay.addEventListener('click', (e) => { if (e.target === overlay) closePalette(); });
}

function renderPaletteItem(it, i) {
  return `
    <div class="palette-item ${i === paletteIndex ? 'active' : ''}" data-index="${i}">
      ${ic(it.icon, 16)}
      <span>${esc(it.label)}</span>
    </div>
  `;
}

function renderPaletteResults() {
  const box = $('#paletteResults');
  if (!box) return;
  if (!paletteFiltered.length) {
    box.innerHTML = '<div class="palette-empty">نتیجه‌ای یافت نشد</div>';
    return;
  }
  const hasTerms = paletteFiltered.some(it => it.isTerm);
  const hasFacts = paletteFiltered.some(it => it.isFact);
  const hasNonTerms = paletteFiltered.some(it => !it.isTerm && !it.isFact);
  let html = '';
  if (hasNonTerms) {
    html += '<div class="palette-section-title">دستورها و صفحات</div>';
    paletteFiltered.forEach((it, i) => {
      if (!it.isTerm && !it.isFact) html += renderPaletteItem(it, i);
    });
  }
  if (hasFacts) {
    html += '<div class="palette-section-title">چکیده‌ها</div>';
    paletteFiltered.forEach((it, i) => { if (it.isFact) html += renderPaletteItem(it, i); });
  }
  if (hasTerms) {
    html += '<div class="palette-section-title">اصطلاحات</div>';
    paletteFiltered.forEach((it, i) => {
      if (it.isTerm) html += renderPaletteItem(it, i);
    });
  }
  box.innerHTML = html;

  $$('.palette-item', box).forEach(el => {
    el.addEventListener('click', () => activatePaletteItem(parseInt(el.dataset.index, 10)));
    el.addEventListener('mouseenter', () => {
      paletteIndex = parseInt(el.dataset.index, 10);
      $$('.palette-item', box).forEach(x => x.classList.toggle('active', x === el));
    });
  });

  const active = box.querySelector('.palette-item.active');
  if (active) active.scrollIntoView({ block: 'nearest' });
}

async function activatePaletteItem(index) {
  const item = paletteFiltered[index];
  if (!item) return;
  closePalette();
  try { await item.action(); } catch (e) { console.error(e); }
}

function closePalette() {
  document.getElementById('paletteOverlay')?.remove();
}
  return { openPalette, closePalette };
}
