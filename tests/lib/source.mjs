// tests/lib/source.mjs — خوانشگر مرکزی متن منبع برای تست‌های ایستا (فاز ۲-ب)
//
// فهرست بخش‌ها:
//   ۱) هدف
//   ۲) فهرست صریح ماژول‌های استخراج‌شده از app.js (APP_MODULES)
//   ۳) خوانشگرها (readApp، readAppOnly، readModule، readSource)
//   ۴) راهنمای افزودن ماژول بعد از هر استخراج (فاز ۳)
//
// ───── ۱) هدف ─────
// تست‌های ایستا (tests/v64.mjs، scripts/verify-ui-coverage.mjs) متن app.js را با regex/includes می‌سنجند.
// بعد از استخراج هر بخش به features/<نام>.js، همان متن باید هنوز «دیده» شود. به‌جای چسباندن کورکورانه‌ی
// پوشه‌ها، ماژول‌ها اینجا **صریحاً** فهرست می‌شوند و هر ماژول خوانشگر خودش را دارد.
// تا وقتی ماژولی در فهرست نباشد، readApp() دقیقاً همان متن app.js است.
// هیچ assertion‌ای در تست‌ها با این فایل عوض نمی‌شود؛ فقط محل خواندن متن عوض می‌شود.
import fs from 'node:fs';

const ROOT = new URL('../../', import.meta.url);   // ریشه‌ی پروژه، مستقل از پوشه‌ی اجرا (cwd)
const readRoot = rel => fs.readFileSync(new URL(rel, ROOT), 'utf8');

// ───── ۲) فهرست صریح ماژول‌های استخراج‌شده ─────
// هر ورودی: { name: 'نام کوتاه', file: 'features/<نام>.js' }. تا اینجا استخراج‌شده: command-palette (V6.5.4.23)، onboarding (V6.5.4.24)، help (V6.5.4.25)، stories (V6.5.4.26)، hard-problem (V6.5.4.27)، charts (V6.5.4.28)، settings (V6.5.4.29)، search (V6.5.4.30)، ai-chat (V6.5.4.31)، persian-calendar (V6.5.4.32)، all-courses (V6.5.4.33)، shell-nav (V6.5.4.34)، home (V6.5.4.35)، progress (V6.5.4.36)، export-import (V6.5.4.37)، card (V6.5.4.38)، developer (V6.5.4.39)، session-bar (V6.5.4.41)، term-full (V6.5.4.42)، quiz-logic (V6.5.4.43)، quiz (V6.5.4.44)، flashcard (V6.5.4.45)، events (V6.5.4.46)، renderer (V6.5.4.47).
export const APP_MODULES = [
  { name: 'command-palette', file: 'features/command-palette.js' },   // V6.5.4.23 (فاز ۳)
  { name: 'onboarding', file: 'features/onboarding.js' },   // V6.5.4.24 (فاز ۳)
  { name: 'help', file: 'features/help.js' },   // V6.5.4.25 (فاز ۳)
  { name: 'stories', file: 'features/stories.js' },   // V6.5.4.26 (فاز ۳)
  { name: 'hard-problem', file: 'features/hard-problem.js' },   // V6.5.4.27 (فاز ۳)
  { name: 'charts', file: 'features/charts.js' },   // V6.5.4.28 (فاز ۳)
  { name: 'settings', file: 'features/settings.js' },   // V6.5.4.29 (فاز ۳)
  { name: 'search', file: 'features/search.js' },   // V6.5.4.30 (فاز ۳)
  { name: 'ai-chat', file: 'features/ai-chat.js' },   // V6.5.4.31 (فاز ۳)
  { name: 'persian-calendar', file: 'features/persian-calendar.js' },   // V6.5.4.32 (فاز ۳)
  { name: 'all-courses', file: 'features/all-courses.js' },   // V6.5.4.33 (فاز ۳)
  { name: 'shell-nav', file: 'features/shell-nav.js' },   // V6.5.4.34 (فاز ۳)
  { name: 'home', file: 'features/home.js' },   // V6.5.4.35 (فاز ۳)
  { name: 'progress', file: 'features/progress.js' },   // V6.5.4.36 (فاز ۳)
  { name: 'export-import', file: 'features/export-import.js' },   // V6.5.4.37 (فاز ۳)
  { name: 'card', file: 'features/card.js' },   // V6.5.4.38 (فاز ۳)
  { name: 'developer', file: 'features/developer.js' },   // V6.5.4.39 (فاز ۳)
  { name: 'session-bar', file: 'features/session-bar.js' },   // V6.5.4.41 (فاز ۳، گام ۱)
  { name: 'term-full', file: 'features/term-full.js' },   // V6.5.4.42 (فاز ۳، گام ۲)
  { name: 'quiz-logic', file: 'features/quiz-logic.js' },   // V6.5.4.43 (فاز ۳، گام ۳)
  { name: 'quiz', file: 'features/quiz.js' },   // V6.5.4.44 (فاز ۳، گام ۴)
  { name: 'flashcard', file: 'features/flashcard.js' },   // V6.5.4.45 (فاز ۳، گام ۵)
  { name: 'events', file: 'features/events.js' },   // V6.5.4.46 (فاز ۳، گام ۶)
  { name: 'renderer', file: 'features/renderer.js' },   // V6.5.4.47 (فاز ۳، گام ۷)
];

// ───── ۳) خوانشگرها ─────
/** فقط متن خودِ app.js (بدون ماژول‌ها). */
export const readAppOnly = () => readRoot('app.js');

/** متن ماژول فهرست‌شده با نام؛ نام ناشناخته خطا می‌دهد (چسباندن کورکورانه ممنوع). */
export const readModule = name => {
  const m = APP_MODULES.find(x => x.name === name);
  if (!m) throw new Error('ماژول در APP_MODULES نیست: ' + name);
  return readRoot(m.file);
};

/** متن کامل «برنامه»: app.js + همه‌ی ماژول‌های فهرست‌شده (به همین ترتیب فهرست). */
export const readApp = () => APP_MODULES.reduce((text, m) => text + '\n' + readRoot(m.file), readAppOnly());

/** خواندن یک فایل نسبت به ریشه؛ مسیر با '../' یا './' ابتدایی هم پذیرفته می‌شود. app.js ← readApp(). */
export const readSource = p => {
  const rel = p.replace(/^(\.\.\/|\.\/)+/, '');
  return rel === 'app.js' ? readApp() : readRoot(rel);
};

/** متن features/command-palette.js (پالت فرمان). */
export const readCommandPalette = () => readModule('command-palette');

/** متن features/onboarding.js (پنجره‌ی خوش‌آمدگویی). */
export const readOnboarding = () => readModule('onboarding');

/** متن features/help.js (پنجره‌ی راهنما). */
export const readHelp = () => readModule('help');

/** متن features/stories.js (صفحه‌ی داستان‌ها). */
export const readStories = () => readModule('stories');

/** متن features/hard-problem.js (صفحه‌های سخت و مشکل‌دار). */
export const readHardProblem = () => readModule('hard-problem');

/** متن features/charts.js (صفحه‌ی نمودارها). */
export const readCharts = () => readModule('charts');

/** متن features/settings.js (صفحه‌های تنظیمات و حریم خصوصی). */
export const readSettings = () => readModule('settings');

/** متن features/search.js (صفحه‌ی جستجو + جستجوی تأخیری). */
export const readSearch = () => readModule('search');

/** متن features/ai-chat.js (چت هوشمند + پنل چت). */
export const readAIChat = () => readModule('ai-chat');

/** متن features/persian-calendar.js (تقویم شمسی صفحه‌ی پیشرفت). */
export const readPersianCalendar = () => readModule('persian-calendar');

/** متن features/all-courses.js (صفحه‌ی همه‌ی درس‌ها). */
export const readAllCourses = () => readModule('all-courses');

/** متن features/shell-nav.js (کشو، نوار بالا و منوی پایین). */
export const readShellNav = () => readModule('shell-nav');

/** متن features/home.js (صفحه‌ی خانه: ترکیب‌کننده‌ی renderHome). */
export const readHome = () => readModule('home');

/** متن features/progress.js (صفحه‌ی «پیشرفت من»: renderProgress). */
export const readProgress = () => readModule('progress');

/** متن features/export-import.js (خروجی/ورودی پشتیبان: exportJSON، exportXLSX، importJSON). */
export const readExportImport = () => readModule('export-import');

/** متن features/card.js (کارت اصطلاح: renderCard). */
export const readCard = () => readModule('card');

/** متن features/developer.js (آماده‌سازی آفلاین و صفحه‌ی توسعه‌دهنده). */
export const readDeveloper = () => readModule('developer');

/** متن features/session-bar.js (نوار جلسه‌ها: renderSessionBar، refreshSessionBar، bindSessionBarEvents). */
export const readSessionBar = () => readModule('session-bar');

/** متن features/term-full.js (پنجره‌ی کارت کامل اصطلاح: openTermFull، closeTermFull، isTermFullFor). */
export const readTermFull = () => readModule('term-full');

/** متن features/quiz.js (صفحه‌ی آزمون: دیالوگ شروع، سه Dropdown، رندر سؤال و خلاصه). */
export const readQuiz = () => readModule('quiz');

/** متن features/flashcard.js (Flashcard: کارت چرخان، نمره، قبلی/بعدی، لیست، مرور، چیپ چکیده). */
export const readFlashcard = () => readModule('flashcard');

/** متن features/events.js (رویدادها: bindCardActions، bindEvents، بنر پشتیبان، پیام وضعیت، openLesson). */
export const readEvents = () => readModule('events');

/** متن features/renderer.js (رندر صفحه‌ها و پردازش مسیر: render، handleRouteChange). */
export const readRenderer = () => readModule('renderer');

// ───── ۴) راهنمای افزودن ماژول بعد از هر استخراج ─────
// ۱) ورودی را به APP_MODULES اضافه کن: { name: 'command-palette', file: 'features/command-palette.js' }
// ۲) خوانشگر همان ماژول را اینجا صادر کن: export const readCommandPalette = () => readModule('command-palette');
// ۳) تست‌هایی که ترتیب یا فاصله‌ی دو متن را در app می‌سنجند (indexOf/slice) را با خوانشگر همان ماژول بررسی کن؛
//    readApp() متن ماژول‌ها را بعد از app.js می‌چسباند.
