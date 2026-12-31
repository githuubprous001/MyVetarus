// ============================================================
// features/shell-nav.js — پوسته‌ی ناوبری: کشو (Drawer)، نوار بالا (Topbar) و منوی پایین (Bottom nav)؛ استخراج‌شده از app.js در V6.5.4.34 (فاز ۳، جابه‌جایی خالص)
// ============================================================
// بدنه دو بلوک پشت‌سرهم با یک خط خالی است: ۸۱ خط (کشو و نوار بالا زیر بنر «RENDER: Drawer») و ۳۰ خط (منوی پایین زیر بنر «BOTTOM NAV»)؛
// عیناً همان متن app.js، عمداً بدون ویرایش و بدون تورفتگی اضافه تا بایت‌به‌بایت قابل مقایسه بماند. بنرها در app.js ماندند.
// وابستگی‌ها: ۵ مورد با createShellNav(ctx) — `LESSON_VIEWS`، `appState`، `esc`، `findSub`، `ic` (همه ثابت و پیش از فراخوانی تعریف‌شده؛ بدون بازتخصیص)؛
//   import ندارد. `drawerTrapRelease` و `setDrawerOpen` (بخش «DRAWER HELPERS») عمداً در app.js ماندند (طبق تحلیل جدا).
// خروجی: { renderBottomNav, renderDrawer, renderTopbar } ← فقط تابع رندر صفحه در app.js (داخل تابع، زمان اجرا، نه eager).
// state/listener: `let` سطح‌بالا و listener ندارد ✅؛ رویدادهای این المان‌ها (hamburger، themeBtn، data-tab، …) در `bindEvents` در app.js می‌مانند.
// ⚠️ تست: سه تست `tests/v64.mjs` (V6.5.4.x: کشو/منوی پایین/نوار بالا) متن را با `indexOf` به نام این سه تابع برش می‌زنند؛ پس در این کامنت‌ها
//   عمداً عین رشته‌ی «تعریف تابع + نام» نیامده است (تکرارش در سرآیند برش را زودتر می‌بُرد).
// ============================================================

export function createShellNav(ctx) {
  const { LESSON_VIEWS, appState, esc, findSub, ic } = ctx;
function renderDrawer() {
  const isInLesson = LESSON_VIEWS.includes(appState.view) && !!appState.currentSub;
  const hasLesson = !!appState.currentSub;
  const themeIcon = appState.theme === 'dark' ? ic('moon', 18) : ic('sun', 18);

  const link = (view, iconName, label) =>
    `<button class="drawer-link ${appState.view === view ? 'active' : ''}" data-view="${view}" ${appState.view === view ? 'aria-current="page"' : ''}>${ic(iconName, 18)} <span>${label}</span></button>`;

  const accHeader = (acc, iconName, label) =>
    `<button class="accordion-header" data-toggle aria-expanded="false" aria-controls="acc-${acc}">${ic(iconName, 18)} <span>${label}</span> <span class="chev">${ic('chevronDown', 16)}</span></button>`;

  const navContent = isInLesson ? `
    ${appState.lesson?.factsOnly ? '' : `<div class="accordion open" data-acc="study">
      ${accHeader('study', 'bookOpen', 'آزمون‌ها')}
      <div class="accordion-body" id="acc-study">
        ${link('gate1', 'circle1', 'گیت ۱')}
        ${link('gate2', 'circle2', 'گیت ۲')}
        ${link('gate3', 'circle3', 'گیت ۳')}
        ${link('bidirectional', 'arrowsLr', 'دوطرفه')}
      </div>
    </div>
    ${link('stories', 'bookMarked', 'داستان‌ها')}`}

    <div class="accordion" data-acc="manage">
      ${accHeader('manage', 'wrench', 'مدیریت')}
      <div class="accordion-body" id="acc-manage">
        ${appState.lesson?.factsOnly ? '' : `${link('hard', 'flag', 'اصطلاحات سخت')}
        ${link('problem', 'alertTriangle', 'مشکل‌دار')}
        ${link('search', 'search', 'جستجوی پیشرفته')}`}
      </div>
    </div>

    ${appState.lesson?.factsOnly ? '' : link('charts', 'barChart', 'نمودارها')}
    ${link('goals', 'target', 'هدف‌گذاری')}
  ` : `
    <div class="accordion open" data-acc="stats">
      ${accHeader('stats', 'settings', 'تنظیمات')}
      <div class="accordion-body" id="acc-stats">
        ${link('settings', 'settings', 'تنظیمات برنامه')}
        ${link('privacy', 'info', 'حریم خصوصی')}
        ${link('developer', 'flask', 'حالت توسعه‌دهنده')}
      </div>
    </div>
    ${link('goals', 'target', 'هدف‌گذاری')}
  `;

  return `
    <div class="drawer-overlay ${appState.drawerOpen ? 'show' : ''}" id="drawerOverlay"></div>
    <aside class="drawer ${appState.drawerOpen ? 'open' : ''} ${appState.sidebarCollapsed ? 'collapsed' : ''}">
      <div class="drawer-header">
        <div class="drawer-logo">وِت</div>
        <div class="drawer-brand">
          <div class="drawer-title">سیستم یادگیری</div>
          <div class="drawer-sub">${hasLesson ? esc(findSub(appState.currentSub).sub.name) : 'یک درس انتخاب کن'}</div>
        </div>
        <button class="topbar-btn" id="themeBtn" title="تغییر تم" aria-label="تغییر تم">${themeIcon}</button>
        <button class="topbar-btn drawer-collapse-btn" id="sidebarCollapse" title="${appState.sidebarCollapsed ? 'باز کردن منو' : 'جمع کردن منو'}" aria-label="${appState.sidebarCollapsed ? 'باز کردن منو' : 'جمع کردن منو'}">${ic(appState.sidebarCollapsed ? 'chevronLeft' : 'chevronRight', 18)}</button>
      </div>
      <nav class="drawer-nav">
        ${navContent}
      </nav>
      <div class="drawer-footer">
        <button class="btn ghost" id="focusModeBtn" style="width:100%;justify-content:center">${ic('target', 16)} <span>حالت تمرکز</span></button>
      </div>
    </aside>
  `;
}

function renderTopbar() {
  const titles = { home: '', course: 'درس', results: 'نتایج جستجو', profile: 'پروفایل کاربر', goals: 'هدف‌گذاری', facts: 'چکیده‌ها', study: 'مطالعه کارتی', gate1: 'آزمون‌ها', gate2: 'آزمون‌ها', gate3: 'آزمون‌ها', bidirectional: 'آزمون‌ها', stories: 'داستان‌ها', hard: 'اصطلاحات سخت', problem: 'مشکل‌دار', search: 'جستجوی پیشرفته', charts: 'نمودارها', settings: 'تنظیمات', developer: 'حالت توسعه‌دهنده', progress: 'پیشرفت من', 'all-courses': 'همه درس‌ها' };
  // این سه صفحه h1 خودشان را دارند؛ بقیه عنوان نوار بالا را h1 می‌گیرند
  const titleTag = ['goals', 'profile', 'privacy'].includes(appState.view) ? 'div' : 'h1';
  return `
    <header class="topbar">
      <button class="topbar-btn" id="hamburger" aria-label="منو">${ic('menu', 20)}</button>
      <${titleTag} class="topbar-title">${titles[appState.view] === '' ? '<span class="sr-only">خانه</span>' : titles[appState.view] ?? 'وِت'}</${titleTag}>
      <div class="topbar-spacer"></div>
      <div class="offline-badge" id="offlineBadge">${ic('wifiOff', 12)} آفلاین</div>
      <button class="topbar-btn ${appState.tts ? 'active' : ''}" id="ttsBtn" title="تلفظ صوتی" aria-label="تلفظ صوتی">${ic('volume2', 18)}</button>
      <button class="topbar-btn" id="helpBtn" title="راهنما" aria-label="راهنما">${ic('helpCircle', 18)}</button>
    </header>
  `;
}

function renderBottomNav() {
  // V6.5.4.10: منوی پایین در گیت‌ها و آزمون دوطرفه هم می‌ماند؛ فقط «حالت تمرکز» آن را پنهان می‌کند
  if (appState.focusMode) return '';

  // Array order in RTL renders right-to-left.
  // We want visual left-to-right: خانه، درس‌ها، مطالعه، پیشرفت، بیشتر
  // In RTL grid, array index 0 = rightmost.
  // So to have خانه on the LEFT, we put خانه LAST in array.
  const tabs = [
    { id: 'more', icon: 'menu', label: 'بیشتر' },          // rightmost
    { id: 'progress', icon: 'trendingUp', label: 'پیشرفت' },
    { id: 'study', icon: 'layers', label: 'مطالعه' },
    { id: 'all-courses', icon: 'bookOpen', label: 'درس‌ها' },
    { id: 'home', icon: 'home', label: 'خانه' }             // leftmost
  ];

  return `
    <nav class="bottom-tabs" aria-label="ناوبری اصلی">
      ${tabs.map(t => `
        <button class="bottom-tabs__item ${appState.view === t.id ? 'active' : ''}"
                data-tab="${t.id}"
                aria-label="${esc(t.label)}"
                ${appState.view === t.id ? 'aria-current="page"' : ''}>
          ${ic(t.icon, 22)}
          <span>${esc(t.label)}</span>
        </button>
      `).join('')}
    </nav>
  `;
}
  return { renderBottomNav, renderDrawer, renderTopbar };
}
