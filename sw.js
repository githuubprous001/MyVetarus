// ============================================================
// sw.js — VET Learning PWA
// استراتژی‌ها:
//   - /api/* و هر درخواست دارای Authorization → عبور مستقیم (هرگز کش نمی‌شود)
//   - فایل‌های پیش‌کش و صفحه‌ی برنامه (./ و index.html) → فقط از کش همین نسخه؛
//     این کش فقط هنگام install نوشته می‌شود (نسخه‌ی تازه تا «بروزرسانی» یا بسته‌شدن همه‌ی تب‌ها اجرا نمی‌شود)
//   - سایر ناوبری‌ها (مثل admin.html) → network-first
//   - سایر فایل‌های خارج از فهرست پیش‌کش → فونت/تصویر: cache-first؛ بقیه: stale-while-revalidate
// این Service Worker به IndexedDB و localStorage دست نمی‌زند.
// فهرست پیش‌کش و CACHE_VERSION بین نشانگرهای PRECACHE با «make build» تولید می‌شود؛ دستی ویرایش نکن.
// ============================================================

/*PRECACHE:START*/
const CACHE_VERSION = 'cb83878f';
const PRECACHE_CORE = ["./","./index.html","./manifest.json","./app.js","./content/catalog.js","./content/lesson-json.js","./content/loader.js","./content/search.js","./content/topics.js","./core/agent-tools.js","./core/ai-client.js","./core/answer-eval.js","./core/backup.js","./core/course-art.js","./core/db.js","./core/fa-digits.js","./core/fact-srs.js","./core/hash.js","./core/ids.js","./core/liquid-wave.js","./core/liquid.js","./core/migrate-v7.js","./core/periods.js","./core/progress.js","./core/router.js","./core/srs.js","./core/study-store.js","./core/term-keys.js","./core/version.js","./ui/a11y.js","./ui/back-to-links.js","./ui/course-window.js","./ui/home.js","./ui/markdown.js","./ui/overlay-back.js","./ui/quiz-result.js","./ui/report-sheet.js","./ui/shared.js","./ui/stats.js","./ui/svg-icons.js","./features/ai-chat.js","./features/all-courses.js","./features/card.js","./features/charts.js","./features/command-palette.js","./features/developer.js","./features/events.js","./features/export-import.js","./features/facts-view.js","./features/flashcard.js","./features/hard-problem.js","./features/help.js","./features/home.js","./features/onboarding.js","./features/persian-calendar.js","./features/profile.js","./features/progress.js","./features/quiz-logic.js","./features/quiz.js","./features/renderer.js","./features/search.js","./features/session-bar.js","./features/settings.js","./features/shell-nav.js","./features/stories.js","./features/term-full.js","./styles/features/profile.css","./styles/features/quiz.css","./styles/legacy/styles.css","./styles/legacy/theme-v62-complete.css","./styles/legacy/theme-v62.css","./styles/legacy/theme-v64.css","./styles/legacy/theme-v646-light.css","./styles/shared/quiz-result.css","./styles/shared/report-sheet.css","./styles/tokens.css","./assets/home-horse.webp","./vendor/dexie.min.js","./fonts/fonts.css","./fonts/Vazirmatn.woff2","./icons/icon-192.png","./icons/icon-512.png","./icons/icon-maskable-512.png","./data/precache.json"];
const PRECACHE_DATA = ["./data/courses.js","./data/general-dict.js","./data/content-manifest.js","./data/topics.js","./data/daily-knowledge.js","./data/lessons/physio1/lesson.json","./data/lessons/physio1/terms/01-cell-physiology.json","./data/lessons/physio1/facts/01-cell-physiology.json","./data/lessons/physio1/terms/02-muscle-physiology.json","./data/lessons/physio1/facts/02-muscle-physiology.json","./data/lessons/physio1/terms/03-nerve-physiology.json","./data/lessons/physio1/facts/03-nerve-physiology.json","./data/lessons/physio1/stories.json","./data/lessons/physio2/lesson.json","./data/lessons/physio2/terms/01-cardiac-electrophysiology.json","./data/lessons/physio2/facts/01-cardiac-electrophysiology.json","./data/lessons/physio2/terms/02-cardiac-mechanics.json","./data/lessons/physio2/facts/02-cardiac-mechanics.json","./data/lessons/physio2/terms/03-hemodynamics-circulations.json","./data/lessons/physio2/facts/03-hemodynamics-circulations.json","./data/lessons/physio2/terms/04-blood-pressure-regulation.json","./data/lessons/physio2/facts/04-blood-pressure-regulation.json","./data/lessons/physio2/terms/05-heart-failure-shock.json","./data/lessons/physio2/facts/05-heart-failure-shock.json","./data/lessons/physio2/terms/06-lung-mechanics.json","./data/lessons/physio2/facts/06-lung-mechanics.json","./data/lessons/physio2/terms/07-gas-exchange-transport.json","./data/lessons/physio2/facts/07-gas-exchange-transport.json","./data/lessons/physio2/terms/08-respiratory-control.json","./data/lessons/physio2/facts/08-respiratory-control.json","./data/lessons/physio2/terms/09-hypoxia-respiratory-disorders.json","./data/lessons/physio2/facts/09-hypoxia-respiratory-disorders.json","./data/lessons/physio2/terms/10-kidney-filtration-assessment.json","./data/lessons/physio2/facts/10-kidney-filtration-assessment.json","./data/lessons/physio2/terms/11-tubular-function-urine.json","./data/lessons/physio2/facts/11-tubular-function-urine.json","./data/lessons/physio2/terms/12-renal-hormones-fluid-acidbase.json","./data/lessons/physio2/facts/12-renal-hormones-fluid-acidbase.json","./data/lessons/physio3/lesson.json","./data/lessons/physio3/terms/01-endocrine-principles-pituitary.json","./data/lessons/physio3/facts/01-endocrine-principles-pituitary.json","./data/lessons/physio3/terms/02-thyroid-calcium.json","./data/lessons/physio3/facts/02-thyroid-calcium.json","./data/lessons/physio3/terms/03-adrenal-pancreas-metabolism.json","./data/lessons/physio3/facts/03-adrenal-pancreas-metabolism.json","./data/lessons/physio3/terms/04-gi-structure-motility.json","./data/lessons/physio3/facts/04-gi-structure-motility.json","./data/lessons/physio3/terms/05-gi-secretion-digestion-absorption.json","./data/lessons/physio3/facts/05-gi-secretion-digestion-absorption.json","./data/lessons/physio3/terms/06-ruminant-hindgut-digestion.json","./data/lessons/physio3/facts/06-ruminant-hindgut-digestion.json","./data/lessons/physio3/terms/07-male-reproduction.json","./data/lessons/physio3/facts/07-male-reproduction.json","./data/lessons/physio3/terms/08-female-cycle-ovulation.json","./data/lessons/physio3/facts/08-female-cycle-ovulation.json","./data/lessons/physio3/terms/09-fertilization-pregnancy-parturition.json","./data/lessons/physio3/facts/09-fertilization-pregnancy-parturition.json","./data/lessons/physio3/terms/10-lactation.json","./data/lessons/physio3/facts/10-lactation.json","./data/lessons/physio3/terms/11-avian-reproduction.json","./data/lessons/physio3/facts/11-avian-reproduction.json"];
/*PRECACHE:END*/
const STATIC_CACHE  = `vet-static-${CACHE_VERSION}`;
const DATA_CACHE    = `vet-data-${CACHE_VERSION}`;
const FONT_CACHE    = `vet-fonts-${CACHE_VERSION}`;
const VALID_CACHES  = [STATIC_CACHE, DATA_CACHE, FONT_CACHE];

const absolute  = (u) => new URL(u, self.location).href;
const CORE_URLS = new Set(PRECACHE_CORE.map(absolute));
const DATA_URLS = new Set(PRECACHE_DATA.map(absolute));
const HOME_URL  = absolute('./');
const INDEX_URL = absolute('./index.html');
// نام کش نسخه‌ای که این آدرس در آن پیش‌کش شده؛ null = پیش‌کش نیست
const precacheOf = (href) => (CORE_URLS.has(href) ? STATIC_CACHE : DATA_URLS.has(href) ? DATA_CACHE : null);

// ---------- نصب ----------
// همه یا هیچ: اگر حتی یک فایل نرسد، نصب رد می‌شود و نسخه‌ی قبلی کامل می‌ماند؛ مرورگر بعداً دوباره تلاش می‌کند.
self.addEventListener('install', (e) => {
  const fill = async (name, urls) => (await caches.open(name)).addAll(urls.map((url) => new Request(url, { cache: 'reload' })));
  e.waitUntil(Promise.all([fill(STATIC_CACHE, PRECACHE_CORE), fill(DATA_CACHE, PRECACHE_DATA)]));
  // عمداً skipWaiting نمی‌کنیم — منتظر تأیید کاربر می‌مانیم
});

// ---------- فعال‌سازی ----------
self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys.filter((k) => !VALID_CACHES.includes(k)).map((k) => caches.delete(k))
        )
      )
      .then(() => self.clients.claim())
  );
});

// ---------- پیام‌ها ----------
self.addEventListener('message', (e) => {
  const data = e.data || {};
  if (data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
  if (data.type === 'CACHE_URLS' && Array.isArray(data.urls)) {
    const extra = data.urls.filter((u) => !precacheOf(absolute(u)));   // فایل پیش‌کش هرگز بازنویسی نمی‌شود
    e.waitUntil(
      caches.open(STATIC_CACHE).then((c) =>
        Promise.allSettled(extra.map((u) => c.add(u).catch(() => null)))
      )
    );
  }
});

// ---------- راهبردهای کش ----------
// فایل پیش‌کش: از کش همین نسخه. اگر کش پاک شده باشد از شبکه، بدون نوشتن.
async function fromPrecache(request, cacheName, href) {
  const cached = await (await caches.open(cacheName)).match(href, { ignoreVary: true });
  if (cached) return cached;
  try {
    return await fetch(request);
  } catch {
    return new Response('', { status: 504 });
  }
}

async function staleWhileRevalidate(request, cacheName, event) {
  const cache = await caches.open(cacheName);
  const cached = await cache.match(request);

  const networkPromise = fetch(request)
    .then((resp) => {
      if (resp && resp.ok) return cache.put(request, resp.clone()).then(() => resp, () => resp);
      return resp;
    })
    .catch(() => null);

  if (cached) {
    // بدون waitUntil، مرورگر ممکن است SW را قبل از پایان بروزرسانی پس‌زمینه متوقف کند
    event?.waitUntil(networkPromise);
    return cached;
  }

  const network = await networkPromise;
  if (network) return network;

  return new Response('', { status: 504 });
}

async function networkFirst(request, cacheName) {
  const cache = await caches.open(cacheName);
  try {
    const resp = await fetch(request);
    if (resp && resp.ok) cache.put(request, resp.clone()).catch(() => {});
    return resp;
  } catch {
    return (
      (await cache.match(request)) ||
      (await cache.match('./index.html')) ||
      new Response('', { status: 504 })
    );
  }
}

async function cacheFirst(request, cacheName) {
  const cache = await caches.open(cacheName);
  const cached = await cache.match(request);
  if (cached) return cached;
  try {
    const resp = await fetch(request);
    if (resp && resp.ok) cache.put(request, resp.clone()).catch(() => {});
    return resp;
  } catch {
    return new Response('', { status: 504 });
  }
}

// ---------- fetch ----------
self.addEventListener('fetch', (e) => {
  const { request } = e;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);

  // از دامنه‌های خارجی (Mistral API و...) عبور کن
  if (url.origin !== self.location.origin) return;

  // API وِت (مثلاً GET /api/me) و هر درخواست توکن‌دار نباید از کش جواب بگیرد؛
  // وگرنه سهمیه‌ی کهنه یا حتی پاسخ موفق توکنِ قبلی برای توکن نامعتبر برمی‌گشت.
  if (/\/api\//.test(url.pathname) || request.headers.has('authorization')) return;

  // فایل‌های پیش‌کش و صفحه‌ی برنامه: پیش از هر راهبردی که در کش می‌نویسد.
  // صفحه‌ی برنامه از مدخل «./» خوانده می‌شود، چون بعضی هاست‌ها index.html را ریدایرکت می‌کنند.
  const bare = url.origin + url.pathname;
  const isAppPage = request.mode === 'navigate' && (bare === HOME_URL || bare === INDEX_URL);
  const href = isAppPage ? HOME_URL : url.href;
  const precache = precacheOf(href);
  if (precache) {
    e.respondWith(fromPrecache(request, precache, href));
    return;
  }

  // سایر ناوبری‌ها: network-first با fallback به index
  if (request.mode === 'navigate') {
    e.respondWith(networkFirst(request, STATIC_CACHE));
    return;
  }

  // فونت‌ها و آیکون‌ها: cache-first
  if (
    request.destination === 'font' ||
    /\.(woff2?|ttf|otf|png|jpg|jpeg|svg|webp|ico)$/i.test(url.pathname)
  ) {
    // فونت داخلی پیش‌کش شده است؛ از همان کش ثابت خوانده شود تا بار اول آفلاین هم باشد
    e.respondWith(cacheFirst(request, url.pathname.endsWith('/fonts/Vazirmatn.woff2') ? STATIC_CACHE : FONT_CACHE));
    return;
  }

  // فایل‌های درس: stale-while-revalidate (سازگار با زیرمسیر)
  // V6.5.0: درس‌های JSON (data/lessons/<id>/lesson.json، terms/، facts/) هم همین راهبرد و همان کش داده را دارند
  if (/\/data\/(?:[^/]+\.js|lessons\/.+\.json)$/i.test(url.pathname)) {
    e.respondWith(staleWhileRevalidate(request, DATA_CACHE, e));
    return;
  }

  // کد و CSS: stale-while-revalidate
  if (/\.(js|css|mjs)$/i.test(url.pathname)) {
    e.respondWith(staleWhileRevalidate(request, STATIC_CACHE, e));
    return;
  }

  // بقیه: stale-while-revalidate
  e.respondWith(staleWhileRevalidate(request, STATIC_CACHE, e));
});