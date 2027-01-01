// ============================================================
// facts-view.js — «چکیده‌ها» (V6.4): جلسه‌ها | مرور | لیست + تب‌های سطح (پایه/چالشی) + Dropdown اختصاصی وضعیت
// + Related Sheet + گزارش خطا. وابستگی‌ها از app.js تزریق می‌شود (ctx). مبحث از ساختار «درس ← مبحث» می‌آید.
// ثبت مطالعه فقط از مسیر مرکزی core/study-store.js (ctx.study) انجام می‌شود.
// ============================================================
import { reviewFact, toggleHard, loadFactMaps, counters, wasRevised, GRADE_LABELS, isFactDue, countDueFactsToday } from '../core/fact-srs.js';
import { masteryLevel, MASTERY_LABELS } from '../core/srs.js';
import { createFocusTrap } from '../ui/a11y.js';
import { dropdownHtml, onDropdownChange, bindDropdowns, ringSvg, STUDY_COLOR, crumbHtml, sessionActionsHtml } from '../ui/shared.js';
import { normFa, collectStrings, matchRanges, highlightHtml, isolateLatinHtml } from '../content/search.js';
import { icon as ic } from '../ui/svg-icons.js';
import { createBackToLinks } from '../ui/back-to-links.js';

const LEVEL_LABEL = { basic: 'پایه', challenge: 'چالشی' };
// V6.4.7.34: به‌جای ایموجی، آیکون SVG مرتبطِ هر رابطه (متضاد = دو فلش مخالف، مشابه = علامت مساوی، زیرمجموعه = نمودار درختی، لنگر = لنگر کشتی) داخل کاشیِ رنگی
const REL = [['contrast', 'متضاد', 'relContrast'], ['similar', 'مشابه', 'relSimilar'], ['children', 'زیرمجموعه', 'relChildren']];
const relLabel = (kind, iconName, text) => `<b class="rel-label rel-${kind}"><span class="rel-ico" aria-hidden="true">${ic(iconName, 17)}</span><span class="rel-txt">${text}</span></b>`;
export const SESSION_SIZE = 10;
export const REPORT_KINDS = { scientific: 'علمی', typo: 'املایی', source: 'منبع', unclear: 'نامفهوم', other: 'دیگر' };
// هشت وضعیت بخش ۲.۳ (دسته‌های انحصاری نیستند؛ یک مورد می‌تواند هم «سررسید» و هم «دشوار» باشد)
export const STATUS_ORDER = ['all', 'new', 'due', 'learning', 'consolidated', 'mastered', 'hard', 'leech'];
const STATUS_LABEL = { all: 'همه‌ی وضعیت‌ها', new: 'جدید', due: 'سررسید', learning: 'در حال یادگیری', consolidated: 'تثبیت‌شده', mastered: 'مسلط', hard: 'دشوار', leech: 'مزاحم' };

// ----- Bidi: عبارت لاتین داخل متن فارسی ایزوله می‌شود (۶.۴) -----
const LATIN = /(?:[0-9]+-?(?=[A-Za-z]))?[A-Za-z][A-Za-z0-9_+\-'’./]*(?:\s+(?:[0-9]+(?=[A-Za-z]))?[A-Za-z][A-Za-z0-9_+\-'’./]*)*/g;
export function bidiHtml(text, esc) {
  const s = String(text ?? ''); let out = '', last = 0, m;
  LATIN.lastIndex = 0;
  while ((m = LATIN.exec(s))) {
    out += esc(s.slice(last, m.index)) + `<bdi dir="ltr" class="ltr-run">${esc(m[0])}</bdi>`;
    last = m.index + m[0].length;
  }
  return out + esc(s.slice(last));
}

export function createFactsView(ctx) {
  const { db, appState, esc, toast, render, renderEmptyState, appVersion = '', navigate = () => {}, showTermInList = null, termCardHtml = null } = ctx;
  const backLinks = typeof document !== 'undefined' ? createBackToLinks() : null;   // V6.5.4.21 (بند ۷): دکمه‌ی «بازگشت به پیوندها»
  const study = ctx.study || {};          // { getState(), reveal(session, factId), open(session, factId), sessionOfFact(subId, factId), topic(subId, section) }
  const S = { tab: null, flipped: false, queue: [], qi: 0, level: 'basic', section: null, sessionN: null, status: 'all', hasTerms: false, q: '', pick: null, rand: [], pendingOpen: null, cache: null, busy: false, sheets: [], info: null, sState: null };

  const subId = () => appState.currentSub;
  const facts = () => appState.facts?.facts || [];
  const lk = () => appState.lookups || { factsById: new Map(), termsById: new Map(), termToFacts: new Map() };
  const termById = id => lk().termsById.get(id);
  const factById = id => lk().factsById.get(id);
  const B = t => bidiHtml(t, esc);
  const canon = f => (study.canonSection ? study.canonSection(subId(), f.sectionIndex) : f.sectionIndex);   // بخشِ چکیده ← شناسه‌ی مبحثی که آن را در خود دارد

  // V6.4.7.26 (بند ۱۶): کادر جستجوی لیست در همه‌ی محتوای چکیده + اصطلاح‌های مرتبط (واژه، معنی فارسی، کاربرد، یادیار، واژه‌نامه) می‌گردد
  const hayCache = new WeakMap();
  function haystack(f) {
    const tm = lk().termsById; const c = hayCache.get(f);
    if (c && c.tm === tm) return c.norm;
    const parts = [f.id, f.q, f.a, f.anchor, f.contrast, f.similar, f.children, f.clinical, f.exception, (f.sources || []).map(x => x?.raw ?? x)];
    // V6.5.4.5 (بند ۱۱): از اصطلاح‌های وصل‌شده فقط خودِ واژه (en) و معنی فارسی‌اش (fa) در جستجو می‌آید؛ تعریف، کاربرد، یادیار، واژه‌نامه و … نه
    for (const tid of f.terms || []) { const t = tm.get(tid); if (t) parts.push(t.en, t.fa); }
    const norm = normFa(collectStrings(parts).join(' ؛ '));
    hayCache.set(f, { tm, norm }); return norm;
  }
  function factMatches(f, q) {
    if (!q) return true;
    const h = haystack(f); if (h.includes(q)) return true;
    const toks = q.split(' ').filter(Boolean);
    return toks.length > 1 && toks.every(t => h.includes(t));
  }

  // V6.4.7.34 (بند ۱۳): هایلایت جستجو در ردیف‌های لیست — حروف جست‌وجوشده‌ی داخل سؤال «خط می‌خورند» (fq-hit) و اگر انطباق بیرون از سؤال بود
  // (پاسخ، لنگر، بالینی، استثنا، متضاد…، منبع یا اصطلاح مرتبط) خط دوم ردیف همان تکه را با حروفِ رنگی‌شده (fs-hit) نشان می‌دهد.
  const hitHtml = (text, q, cls) => (q && matchRanges(text, q).length) ? isolateLatinHtml(highlightHtml(text, q, cls)) : B(text);
  const SUB_FIELDS = [['a', 'پاسخ'], ['anchor', 'لنگر'], ['clinical', 'بالینی'], ['exception', 'استثنا'], ['contrast', 'متضاد'], ['similar', 'مشابه'], ['children', 'زیرمجموعه']];
  const SUB_LEN = 80, SUB_LEAD = 10;
  // V6.5.4.5 (بند ۱۱): فقط واژه و معنی فارسیِ اصطلاح قابل‌جستجوست (نه بقیه‌ی فیلدهایش)
  const termStrings = t => [t.en, t.fa].filter(x => typeof x === 'string' && x.trim());
  function subSnippet(text, q) {
    const s = String(text ?? '').replace(/\s+/g, ' ').trim(); const r = matchRanges(s, q); if (!r.length) return '';
    let start = Math.max(0, r[0][0] - SUB_LEAD); if (start > 0) { const sp = s.lastIndexOf(' ', start); start = sp >= 0 && r[0][0] - sp < SUB_LEAD + 12 ? sp + 1 : start; }
    const end = Math.min(s.length, Math.max(start + SUB_LEN, r[0][1] + 8));
    return (start > 0 ? '… ' : '') + s.slice(start, end) + (end < s.length ? ' …' : '');
  }
  // خط دوم ردیف: اولین جایی بیرون از سؤال که عبارت (یا یکی از واژه‌هایی که در سؤال نیست) در آن آمده؛ اگر کل عبارت داخل سؤال است خط دوم لازم نیست
  function subLine(f, rawQ) {
    const qn = normFa(rawQ); if (!qn) return '';
    const inQ = normFa(f.q); if (inQ.includes(qn)) return '';
    const toks = qn.split(' ').filter(Boolean);
    const need = toks.length > 1 ? toks.filter(x => !inQ.includes(x)) : [qn];
    const cands = [];
    for (const [k, label] of SUB_FIELDS) for (const s of [].concat(f[k] ?? [])) if (typeof s === 'string' && s) cands.push({ label: esc(label), text: s });
    for (const x of f.sources || []) { const raw = typeof x === 'string' ? x : x?.raw; if (raw) cands.push({ label: 'منبع', text: String(raw) }); }
    const tm = lk().termsById;
    for (const tid of f.terms || []) { const t = tm.get(tid); if (t) for (const s of termStrings(t)) cands.push({ label: `اصطلاح <bdi dir="ltr" class="ltr-run">${esc(t.en)}</bdi>`, text: s }); }
    const has = (c, x) => normFa(c.text).includes(x);
    const hit = cands.find(c => has(c, qn)) || cands.find(c => need.some(x => has(c, x)));
    if (!hit) return '';
    const snip = subSnippet(hit.text, rawQ); if (!snip) return '';
    return `<span class="fact-row-sub"><b class="fact-row-sub-label">${hit.label}</b><span class="fact-row-sub-text">${isolateLatinHtml(highlightHtml(snip, rawQ, 'fs-hit'))}</span></span>`;   // V6.5.4.20 (6): text in its own span so label and text are separated by a fixed gap
  }

  // ---------- داده ----------
  async function refresh(rebuild = true) {
    const maps = await loadFactMaps(db, subId());
    S.info = (study.topic && S.section != null) ? await study.topic(subId(), S.section) : null;
    if (S.info && S.info.topic.factSection !== S.section) S.section = S.info.topic.factSection;   // بخشِ عضوِ یک مبحثِ چندبخشی (پیوند قدیمی …/s2) ← شناسه‌ی خودِ مبحث
    S.sState = study.getState ? await study.getState() : null;
    S.cache = { ...maps, counters: counters(scope(false), maps.mastery), dueToday: await countDueFactsToday(db, subId()) };
    if (rebuild) buildQueue_();
  }
  // بخش‌های چکیدهِ مبحثِ جاری (فیزیولوژی ۱: ۳ بخش در یک مبحث)؛ سطح (پایه/چالشی) در هر سه تب «جلسه‌ها | مرور | لیست» اعمال می‌شود
  const sectionSet = () => (S.info && S.info.topic.factSection === S.section) ? S.info.topic.factSections : [S.section];
  const lvFilter = () => (S.level === 'all') ? 'any' : S.level;
  // محدوده‌ی جاری: مبحث (در صورت وجود) + سطح؛ وضعیت جدا اعمال می‌شود تا شمارنده‌ها از همین محدوده بیایند
  function scope(withStatus = true) {
    return facts().filter(f => {
      if (S.section != null && !sectionSet().includes(f.sectionIndex)) return false;
      if (S.section != null && lvFilter() !== 'any' && f.level !== lvFilter()) return false;
      if (S.hasTerms && !(f.terms || []).length) return false;
      if (withStatus && S.status !== 'all' && !matches(f, S.status)) return false;
      return true;
    });
  }
  function statusOf(f, now = Date.now()) {
    const m = S.cache.mastery.get(f.id), st = S.cache.states.get(f.id), lv = masteryLevel(m);
    return { lv, due: isFactDue(m, now), hard: !!st?.isHard, leech: !!st?.isLeech };
  }
  function matches(f, status, now = Date.now()) {
    const s = statusOf(f, now);
    switch (status) {
      case 'all': return true;
      case 'new': return s.lv === 'new';
      case 'due': return s.due;
      case 'learning': return s.lv === 'learning' || s.lv === 'relearning';
      case 'consolidated': return s.lv === 'consolidated';
      case 'mastered': return s.lv === 'mastered';
      case 'hard': return s.hard;
      case 'leech': return s.leech;
      default: return true;
    }
  }
  function statusCounts() {
    const base = scope(false), now = Date.now(), out = {};
    for (const k of STATUS_ORDER) out[k] = k === 'all' ? base.length : base.filter(f => matches(f, k, now)).length;
    return out;
  }
  const sessionList = () => (S.info && S.level !== 'all') ? (S.info.topic.factSessions[S.level] || []) : [];   // جلسه‌های سطحِ انتخاب‌شده (پایه یا چالشی)؛ هر سطح از ۱ شماره می‌خورد
  function buildQueue_() {
    const now = Date.now();
    if (S.tab === 'sessions') {
      const sess = S.pick ? { ids: pickIds() } : sessionList()[S.sessionN ?? 0];
      // V6.4.7.23 (بند ۱۰): «دارای اصطلاح مرتبط» و فیلتر «وضعیت» در تب جلسه‌ها هم اعمال می‌شوند (قبلاً فقط لیست/مرور فیلتر می‌شدند)
      S.queue = sess ? sess.ids.filter(id => { const f = factById(id); return f && (!S.hasTerms || (f.terms || []).length) && (S.status === 'all' || matches(f, S.status, now)); }) : [];
    } else if (S.tab === 'review') {
      S.queue = scope().filter(f => isFactDue(S.cache.mastery.get(f.id), now))
        .sort((a, b) => S.cache.mastery.get(a.id).nextReview - S.cache.mastery.get(b.id).nextReview).map(f => f.id);
    } else S.queue = [];
    S.qi = 0; S.flipped = false;
  }
  async function ensureTab() {
    if (!S.tab) S.tab = S.section != null ? 'sessions' : 'review';
    if (S.tab === 'sessions' && S.section == null) S.tab = 'review';
    if (!S.cache) await refresh(false);
    if (S.pendingOpen) { const k = sessionList().findIndex(s => s.ids.includes(S.pendingOpen)); if (k >= 0) { S.sessionN = k; S.pick = null; } }
    if (S.tab !== 'review' && S.sessionN == null) {
      const list = sessionList(); const st = S.sState;
      const firstUndone = list.findIndex(s => !(st?.sessions.has(`fact::${s.subId}::${s.key}`)));
      S.sessionN = firstUndone >= 0 ? firstUndone : 0;
    }
    if (!S.queue.length && S.tab !== 'list') buildQueue_();
  }
  const urlFor = () => {
    if (S.section == null) return `#/facts/${subId()}${S.tab ? '/' + S.tab : ''}`;
    return `#/facts/${subId()}/s${S.section}/${S.level}/${S.tab || 'sessions'}${S.tab === 'sessions' && S.sessionN != null ? '/' + S.sessionN : ''}`;
  };
  const syncUrl = () => { try { history.replaceState(null, '', urlFor()); } catch {} };
  const currentSession = () => (S.tab === 'sessions' && !S.pick ? sessionList()[S.sessionN ?? 0] : null);
  const pickIds = () => S.pick === 'random' ? S.rand : sessionList().flatMap(s => s.ids);
  const sessionFor = fid => S.tab === 'sessions' ? (S.pick ? sessionList().find(s => s.ids.includes(fid)) : currentSession()) : (study.sessionOfFact ? study.sessionOfFact(subId(), fid) : null);

  // ---------- تب‌ها (برای سازگاری؛ رابط جدید از پنجره‌ی درس استفاده می‌کند) ----------
  function tabs(active) {
    return `<div class="lesson-tabs" role="tablist">
      ${(appState.lesson?.terms || []).length ? `<button class="lesson-tab ${active === 'terms' ? 'active' : ''}" role="tab" aria-selected="${active === 'terms'}" data-lesson-tab="terms">اصطلاحات</button>` : ''}
      <button class="lesson-tab ${active === 'facts' ? 'active' : ''}" role="tab" aria-selected="${active === 'facts'}" data-lesson-tab="facts">چکیده‌ها</button></div>`;
  }
  function renderTabsFor(view) { return facts().length ? tabs(view) : ''; }

  // ---------- کارت ----------
  const list = arr => arr.length ? `<ul class="fact-list">${arr.map(x => `<li>${B(x)}</li>`).join('')}</ul>` : '';
  const srcText = s => (s.raw || '').replace(/,\s*ch\./i, ' · ch.');
  // V6.4.7.33: skip = اصطلاح‌هایی که همین الآن در مسیر پنجره‌ی «چکیده‌های مرتبط» باز هستند؛ چیپ‌شان بی‌اثر است (پنجره‌ی تکراری باز نمی‌شود)
  // V6.5.4.18 (بند ۵): در پنجره‌ی چکیده، اصطلاحی که از آن به این چکیده رسیده‌ایم (در مسیر پنجره است) غیرقابل‌کلیک و متمایز می‌شود؛ قبلاً skip در پنجره پاس داده نمی‌شد.
  const chips = (f, skip = null) => (f.terms || []).map(id => {
    const t = termById(id); if (!t) return '';
    const proposed = (f.termsProposed || []).includes(id);
    if (skip?.has(id)) return `<button type="button" class="term-chip is-current" disabled aria-disabled="true" title="${esc(t.fa)} — همین اصطلاح الآن باز است" aria-label="اصطلاح ${esc(t.en)} (همین اصطلاح باز است)">${esc(t.en)}</button>`;
    return `<button class="term-chip${proposed ? ' proposed' : ''}" data-act="term" data-term="${esc(t.id)}" title="${esc(t.fa)}${proposed ? ' — پیوند پیشنهادی (تأییدنشده)' : ''}" aria-label="اصطلاح ${esc(t.en)}، ${esc(t.fa)}">${esc(t.en)}</button>`;
  }).join('');

  // V6.4.6 (بند ۱۶): پایین پاسخ — منبع سمت چپ؛ آیکون‌های «گزارش خطا | سخت» سمت راست (همان کشوی آیکون‌های فلش‌کارت اصطلاحات)
  function factPills(f, hard) {
    return `<div class="fc-tools fact-pills" data-fc-tools dir="rtl">
      <button type="button" class="fc-tool fc-pill fc-report" data-act="pill" data-fc-pill="report" data-id="${esc(f.id)}" aria-expanded="false" aria-label="گزارش خطا در این چکیده">${ic('reportIssue', 30)}<span class="fc-pill-label">گزارش خطا</span></button>
      <button type="button" class="fc-tool fc-pill fc-hard${hard ? ' on' : ''}" data-act="pill" data-fc-pill="hard" data-id="${esc(f.id)}" aria-expanded="false" aria-label="${hard ? 'حذف علامت سخت' : 'علامت‌گذاری به‌عنوان سخت'}">${ic(hard ? 'flagOff' : 'flag', 30)}<span class="fc-pill-label">${hard ? 'حذف سخت' : 'سخت'}</span></button>
    </div>`;
  }

  function cardHtml(f, { revealed, state, compact = false, session = false, tools = false }) {
    const rel = REL.map(([k, label, ico]) => f[k]?.length ? `<div class="fact-rel rel-box-${k}">${relLabel(k, ico, label)}${list(f[k])}</div>` : '').join('');
    const incomplete = f.sources?.some(s => s.incomplete);
    const src = (f.sources || []).map(s => `<bdi dir="ltr" class="ltr-run">${esc(srcText(s))}</bdi>`).join(' ؛ ');
    const review = f.reviewStatus === 'expert_reviewed' ? '<span class="badge transparent" title="بازبینی متخصص">✔ متخصص</span>' : '';
    const revisedBadge = wasRevised(state, f) ? '<span class="badge hard" title="متن این چکیده بعد از آخرین مرور تو اصلاح شد">🔄 اصلاح شد</span>' : '';
    const stateBadge = state?.isLeech ? '<span class="badge problem">مزاحم</span>' : (state?.isHard && !tools) ? '<span class="badge problem">سخت</span>' : '';   // با آیکون «سخت» پایین کارت، نشان بالا لازم نیست
    return `
      <article class="fact-card${session ? ' fact-card-s' : ''}" aria-label="چکیده ${esc(f.id)}">
        ${session ? `${(review || revisedBadge || stateBadge) ? `<div class="fact-meta">${review}${revisedBadge}${stateBadge}</div>` : ''}
        <div class="fact-head"><h2 class="fact-q">${B(f.q)}</h2><span class="fact-id">${esc(f.id)}</span></div>` : `<div class="fact-meta">
          <span class="fact-section">${esc(f.section)}</span>
          ${review}
          ${revisedBadge}
          ${stateBadge}
          <span class="fact-meta-tags"><span class="badge ${f.level === 'basic' ? 'transparent' : 'opaque'}">${LEVEL_LABEL[f.level]}</span><span class="fact-id">${esc(f.id)}</span></span>
        </div>
        <h2 class="fact-q">${B(f.q)}</h2>`}
        ${revealed ? `
          <div class="fact-a">${B(f.a)}</div>
          ${f.anchor ? `<div class="fact-anchor">${relLabel('anchor', 'relAnchor', 'لنگر')}<div class="rel-body">${B(f.anchor)}</div></div>` : ''}
          ${state?.isLeech ? `<div class="fact-leech" role="note">این کارت چند بار فراموش شده؛ لنگر را بلند بخوان و اصطلاحات مرتبط را مرور کن.</div>` : ''}
          ${f.clinical?.length ? `<div class="fact-rel"><b>🩺 بالینی</b>${list(f.clinical)}</div>` : ''}
          ${f.exception?.length ? `<div class="fact-rel rel-box-exception">${relLabel('exception', 'relException', 'استثنا')}${list(f.exception)}</div>` : ''}
          ${rel}
          ${(f.terms?.length) ? `<div class="fact-terms" aria-label="اصطلاحات مرتبط">${chips(f)}</div>` : ''}
          ${(() => { const srcHtml = `<div class="fact-src">${src ? 'منبع: ' + src : ''}${incomplete && appState.dev ? ' <span class="fact-src-warn" title="شماره‌ی فصل ثبت نشده">⚠️</span>' : ''}</div>`; return tools ? `<div class="fact-foot">${srcHtml}${factPills(f, !!state?.isHard)}</div>` : srcHtml; })()}
        ` : (compact ? '' : `<button class="btn primary fact-reveal" data-act="flip" aria-keyshortcuts="Space">نمایش جواب${session ? '' : ' <kbd>Space</kbd>'}</button>`)}
      </article>`;
  }

  function head() {
    const t = S.info?.topic;
    const back = S.info ? crumbHtml({ backAttrs: 'data-act="course"', backLabel: S.info.courseName, aria: 'بازگشت به پنجره‌ی درس', title: t?.name || '', titleTag: 'h1' }) : '';
    const levelTabs = (S.level === 'all' || S.section == null) ? '' : `<div class="fact-level" role="tablist" aria-label="سطح">${['basic', 'challenge'].map(l => `<button class="btn sm ${S.level === l ? 'primary' : ''}" role="tab" aria-selected="${S.level === l}" data-act="level" data-level="${l}">${LEVEL_LABEL[l]}</button>`).join('')}</div>`;
    const modes = (S.section != null ? [['sessions', 'جلسه‌ها']] : []).concat([['review', 'مرور'], ['list', 'لیست']]);
    const counts = statusCounts();
    const dd = dropdownHtml({ id: 'factStatus', value: S.status, label: 'وضعیت', options: STATUS_ORDER.map(k => ({ value: k, label: STATUS_LABEL[k], count: counts[k] })) });
    const bar = (S.section != null && S.tab !== 'review') ? sessionBar() : '';
    return `${back}
      ${bar}
      ${levelTabs}
      <div class="fact-mode" role="tablist" aria-label="حالت مطالعه">${modes.map(([k, l]) => `<button class="btn sm ${S.tab === k ? 'primary' : ''}" role="tab" aria-selected="${S.tab === k}" data-act="tab" data-tab="${k}">${l}</button>`).join('')}</div>
      <div class="fact-filters"><div class="fact-dd">${dd}</div>
      <label class="fact-check"><input type="checkbox" data-act="hasTerms" ${S.hasTerms ? 'checked' : ''}> دارای اصطلاح مرتبط</label></div>`;
  }

  // V6.4.7.32 (بند ۶) / V6.5.4.17 (بند ۳): وقتی فیلتری فعال است (وضعیتِ غیر از «همه‌ی وضعیت‌ها» و/یا «دارای اصطلاح مرتبط»)، هر جلسه‌ای که دست‌کم یک چکیده‌ی مطابق فیلتر دارد
  // کلاس .has-match می‌گیرد و «کل حلقه‌اش» زرد خورشیدی می‌شود (فقط CSS؛ نوار زردِ جدا دور حلقه دیگر نیست).
  const filterActive = () => S.status !== 'all' || !!S.hasTerms;
  function sessionMatchCount(s, now = Date.now()) {
    if (!filterActive() || !s) return 0;
    let n = 0;
    for (const id of s.ids) { const f = factById(id); if (f && (!S.hasTerms || (f.terms || []).length) && (S.status === 'all' || matches(f, S.status, now))) n++; }
    return n;
  }
  const sessionAria = (i, done, mc) => `جلسه ${i + 1}${done ? ' — مطالعه‌شده' : ''}${mc ? ` — ${mc} چکیده‌ی مطابق فیلتر` : ''}`;
  function sessionBar() {
    const list = sessionList(); if (!list.length) return '';
    const now = Date.now();
    return `<div class="session-bar fact-sessions"><div class="session-circles" role="group" aria-label="جلسه‌های چکیده">${list.map((s, i) => {
      const done = !!S.sState?.sessions.has(`fact::${s.subId}::${s.key}`);
      const mc = sessionMatchCount(s, now);
      return `<button type="button" class="session-circle ${!S.pick && S.sessionN === i ? 'active' : ''}${mc ? ' has-match' : ''}" data-act="session" data-n="${i}" data-match="${mc}" aria-label="${sessionAria(i, done, mc)}" aria-pressed="${!S.pick && S.sessionN === i}">${ringSvg([{ color: STUDY_COLOR, filled: done }], {})}<span class="session-num">${i + 1}</span></button>`;
    }).join('')}</div>${sessionActionsHtml(S.pick, ic, k => `data-act="pick" data-pick="${k}"`)}</div>`;
  }
  // به‌روزرسانی جا‌به‌جا (بدون ساخت دوباره‌ی صفحه): مثلاً بعد از علامت «سخت» وقتی فیلتر «دشوار» فعال است
  function syncSessionMarks() {
    if (typeof document === 'undefined' || S.tab !== 'sessions') return;
    const list = sessionList(), now = Date.now();
    document.querySelectorAll('.fact-sessions .session-circle').forEach(el => {
      const i = +el.dataset.n, s = list[i]; if (!s) return;
      const mc = sessionMatchCount(s, now), done = !!S.sState?.sessions.has(`fact::${s.subId}::${s.key}`);
      el.classList.toggle('has-match', mc > 0); el.dataset.match = String(mc); el.setAttribute('aria-label', sessionAria(i, done, mc));
    });
  }

  function sessionHtml() {
    const c = S.cache.counters;
    if (!S.queue.length) {
      if (S.tab === 'review') {
        const nextDue = Math.min(...[...S.cache.mastery.values()].map(m => m.nextReview).filter(n => n > Date.now()), Infinity);
        const when = Number.isFinite(nextDue) ? `مرور بعدی: ${new Date(nextDue).toLocaleString('fa-IR', { dateStyle: 'short', timeStyle: 'short' })}` : '';
        return renderEmptyState({ icon: 'check', title: 'هیچ کارتی سررسید نیست 🎉', description: when });
      }
      if (S.tab === 'sessions' && (S.hasTerms || S.status !== 'all')) return renderEmptyState({ icon: 'inbox', title: 'در این جلسه چکیده‌ای با این فیلتر نیست', description: 'وضعیت یا تیک «دارای اصطلاح مرتبط» را تغییر بده یا جلسه‌ی دیگری را انتخاب کن.' });
      return renderEmptyState({ icon: 'check', title: 'چکیده‌ای برای نمایش نیست', description: 'سطح یا مبحث دیگری را امتحان کن.' });
    }
    if (S.qi >= S.queue.length) return doneHtml();
    const f = factById(S.queue[S.qi]); const st = S.cache.states.get(f.id);
    return `<div class="flashcard-progress" aria-live="polite">
        <span>${S.qi + 1} از ${S.queue.length}</span>
        <div class="flashcard-progress-bar">
          <div class="flashcard-progress-fill" style="width:${((S.qi + 1) / S.queue.length * 100)}%"></div>
        </div>
      </div>
      ${cardHtml(f, { revealed: S.flipped, state: st, session: S.tab === 'sessions', tools: true })}
      <div class="flashcard-actions fact-actions">
        ${S.flipped ? `<div class="fact-grades" role="group" aria-label="نمره‌ی یادآوری">
          ${[4, 3, 2, 1].map(g => `<button class="btn grade-${g}" data-act="grade" data-g="${g}" aria-label="نمره ${g}: ${GRADE_LABELS[g]}" aria-keyshortcuts="${g}"><span>${GRADE_LABELS[g]}</span></button>`).join('')}
        </div>` : ''}
        <div class="flashcard-nav-row two">
          <button class="btn" data-act="prev" ${S.qi === 0 ? 'disabled' : ''}>${ic('chevronRight', 16)} قبلی</button>
          <button class="btn primary" data-act="next">بعدی ${ic('chevronLeft', 16)}</button>
        </div>
      </div>`;
  }
  function doneHtml() {
    const sess = currentSession(); const done = sess && S.sState?.sessions.has(`fact::${sess.subId}::${sess.key}`);
    const hasNext = S.tab === 'sessions' && !S.pick && S.sessionN + 1 < sessionList().length;
    return `<div class="session-complete-card"><div class="session-complete-icon">✔</div>
      <h3>${done ? 'این جلسه مطالعه‌شده ثبت شد' : 'مرور این صف تمام شد'}</h3>
      <p>${S.tab === 'sessions' && !S.pick && !done ? ((S.hasTerms || S.status !== 'all') ? 'فقط چکیده‌های مطابق فیلتر نمایش داده شد؛ فیلتر را بردار تا کل جلسه ثبت شود.' : 'این جلسه هنوز ثبت نشده است؛ دوباره امتحان کن.') : 'نمره‌هایی که دادی مرور بعدی را تنظیم کردند.'}</p>
      <div class="session-complete-actions">${hasNext ? `<button class="btn primary lg" data-act="session" data-n="${S.sessionN + 1}">جلسه‌ی بعد</button>` : ''}<button class="btn ghost" data-act="restart">شروع دوباره</button></div></div>`;
  }

  function listHtml() {
    return `<input class="modal-input fact-search" type="search" placeholder="جستجو در این لیست…" value="${esc(S.q)}" data-act="search" aria-label="جستجو در لیست" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" enterkeyhint="search">
      <div class="fact-results">${resultsHtml()}</div>`;
  }
  // V6.4.7.32 (بند ۷): پرچم «سخت» ردیف لیست — سمت راستِ شناسه (راست‌چین: بعد از متن و قبل از شناسه)، فقط اگر چکیده «سخت» ذخیره شده باشد
  const rowFlagHtml = () => `<span class="fact-row-hard" title="سخت">${ic('flag', 14)}</span>`;
  // V6.4.7.32 (بند ۷): اگر متن سؤال در یک خطِ ردیف جا نشود، فونتش آن‌قدر کوچک می‌شود که داخل مستطیل بنشیند، ولی حداکثر ۳۰٪ (حداقل ۷۰٪ اندازه‌ی اصلی)؛
  // اگر باز هم جا نشد، با همان ۷۰٪ در چند خط می‌شکند. عرض متن خطی با اندازه‌ی فونت متناسب است، پس یک‌بار اندازه‌گیری (nowrap) کافی است.
  const FIT_MIN = 0.7;
  function fitRowText(scope) {
    if (typeof document === 'undefined') return;
    const qs = [...(scope || document).querySelectorAll('.fact-results .fact-row-q')]; if (!qs.length) return;
    for (const q of qs) q.style.fontSize = '';
    const avail = qs.map(q => q.clientWidth);                               // عرض واقعی جعبه‌ی متن (قبل از nowrap)
    const base = qs.map(q => parseFloat(getComputedStyle(q).fontSize) || 14);
    // عرضِ متن در یک خط: با یک کپیِ نامرئی و absolute (nowrap روی خودِ q عرض آیتمِ flex را عوض می‌کرد و اندازه‌گیری را خراب می‌کرد)
    const probes = qs.map(q => { const pr = document.createElement('span'); pr.setAttribute('aria-hidden', 'true'); pr.innerHTML = q.innerHTML; pr.style.cssText = 'position:absolute;visibility:hidden;white-space:nowrap;pointer-events:none;inset-inline-start:0;top:0'; q.appendChild(pr); return pr; });
    const need = probes.map(pr => pr.getBoundingClientRect().width);
    probes.forEach(pr => pr.remove());
    const redo = [];
    qs.forEach((q, i) => {
      delete q.dataset.fit;
      if (!(avail[i] > 0) || need[i] <= avail[i]) return;
      const k = Math.max(FIT_MIN, Math.floor(avail[i] / need[i] * 1000) / 1000 - 0.01);   // ۱٪ حاشیه‌ی ایمنی برای گردکردنِ پیکسل
      q.style.fontSize = `${(base[i] * k).toFixed(2)}px`; q.dataset.fit = k.toFixed(3); redo.push([q, base[i], k]);
    });
    // وارسی: اگر هنوز بیش از یک خط شد (و هنوز به کفِ ۷۰٪ نرسیده‌ایم)، دو درصد دیگر کوچک می‌شود
    for (const e of redo) {
      const [q, b] = e;
      for (let n = 0; n < 8 && e[2] > FIT_MIN && q.offsetHeight > parseFloat(getComputedStyle(q).lineHeight) * 1.5; n++) {
        e[2] = Math.max(FIT_MIN, e[2] - 0.02); q.style.fontSize = `${(b * e[2]).toFixed(2)}px`; q.dataset.fit = e[2].toFixed(3);
      }
    }
  }
  // فقط همین بخش با هر حرف تازه می‌شود؛ خودِ کادر جستجو هیچ‌وقت دوباره ساخته نمی‌شود (فوکوس، مکان نشانگر و اسکرول دست‌نخورده می‌ماند)
  function resultsHtml() {
    const q = normFa(S.q); const inScope = new Map(scope().filter(f => factMatches(f, q)).map(f => [f.id, f]));
    const opened = S.sState?.opened;
    // فهرست فقط جلسه‌ی انتخاب‌شده است؛ کتاب = همه‌ی جلسه‌ها، تاس = ۱۰ تصادفی؛ جستجو همیشه کل مبحث را می‌گردد
    const groups = !S.info ? [{ key: null, ids: [...inScope.keys()], n: 0 }]
      : (q || S.pick === 'all') ? sessionList()
      : S.pick === 'random' ? [{ key: null, ids: S.rand, n: 0, title: 'تصادفی ۱۰تایی' }]
      : sessionList().slice(S.sessionN ?? 0, (S.sessionN ?? 0) + 1);
    let total = 0;
    const html = groups.map(g => {
      const rows = g.ids.filter(id => inScope.has(id)); if (!rows.length) return ''; total += rows.length;
      const op = g.ids.filter(id => opened?.has(`fact::${subId()}::${id}`)).length;
      const done = g.key && S.sState?.sessions.has(`fact::${g.subId}::${g.key}`);
      return `${g.key ? `<h2 class="list-group">جلسه ${g.n + 1} <small class="lg-count">${op} از ${g.ids.length} باز شده</small>${done ? '<small class="lg-done"><span class="lg-tick" aria-hidden="true">✔</span>مطالعه‌شده</small>' : ''}</h2>` : g.title ? `<h2 class="list-group">${g.title}</h2>` : ''}
        <ul class="fact-rows">${rows.map(id => { const f = inScope.get(id); const lv = masteryLevel(S.cache.mastery.get(f.id)); const isOp = opened?.has(`fact::${subId()}::${f.id}`); const isHard = !!S.cache.states.get(f.id)?.isHard;
          const sub = S.q ? subLine(f, S.q) : '';   // V6.4.7.34: خط دوم (فقط وقتی انطباق بیرون از سؤال است)
          return `<li><button class="fact-row${isOp ? ' is-opened' : ''}${sub ? ' has-sub' : ''}" data-act="open" data-id="${esc(f.id)}" aria-label="${esc(f.q)}${isOp ? ' — باز شده' : ''}${isHard ? ' — سخت' : ''}">
            <span class="dot dot-${lv}" title="${MASTERY_LABELS[lv]}"></span><span class="fact-row-q">${hitHtml(f.q, S.q, 'fq-hit')}</span>${isHard ? rowFlagHtml() : ''}<span class="fact-id">${hitHtml(f.id, S.q, 'fq-hit')}</span>${sub}</button></li>`; }).join('')}</ul>`;
    }).join('');
    return `<div class="fact-count" role="status">${total} چکیده</div>${html || renderEmptyState({ icon: 'inbox', title: S.q ? 'نتیجه‌ای پیدا نشد' : 'موردی با این وضعیت نیست', description: S.q ? 'عبارت دیگری را امتحان کن.' : 'وضعیت دیگری را انتخاب کن.' })}`;
  }

  async function renderFacts() {
    if (!facts().length) return `<div class="container">${renderEmptyState({ icon: 'inbox', title: 'این درس چکیده‌ای ندارد', description: 'فایل چکیده‌های این درس هنوز اضافه نشده.' })}</div>`;
    await ensureTab();
    return `<div class="container" id="factsRoot">${head()}
      <div class="fact-body">${S.tab === 'list' ? listHtml() : sessionHtml()}</div></div>`;
  }

  // کارت کامل یک چکیده در صفحه‌ی باز (لیست)
  let fullEl = null, fullRel = null, fullPrev = null;
  function closeFull() { clearHits(); fullRel?.(); fullRel = null; fullEl?.remove(); fullEl = null; if (typeof document !== 'undefined') document.removeEventListener('keydown', onFullKey, true); if (typeof document === 'undefined' || !document.querySelector('.sheet-overlay')) fullPrev?.focus?.(); fullPrev = null; }   // V6.5.4.16: اگر پنجره‌ی دیگری باز است فوکوس از آن گرفته نمی‌شود
  function onFullKey(e) { if (e.key === 'Escape') { e.stopPropagation(); closeFull(); } }
  // V6.4.7.34 (بند ۱۳) ← V6.5.4.5 (بند ۱۳): پنجره‌ی چکیده بعد از کلیک روی ردیفِ نتیجه‌ی جستجو — ۰٫۵ ثانیه بعد از بالا آمدن پنجره، دورِ هر جست‌وجوشده‌ی «همین الآن دیده‌شده»
  // اول با یک خطِ دست‌نویس (مثل قلمی که انسان دورش می‌کشد؛ همان زردِ زیرخطِ لیست) دایره کشیده می‌شود و بعد از تمام‌شدنِ خط، رنگی (هایلایت) می‌شود؛ ۴ ثانیه بعد خط و رنگ محو می‌شوند.
  // دورِ چیپِ اصطلاحِ پایین هم همین‌طور: اگر معنی فارسیِ اصطلاح با جستجو جور باشد (مثلاً «سلول») دورِ واژه‌ی انگلیسی‌اش (cell) خط کشیده و هایلایت می‌شود.
  // مواردی که پایین‌ترند و هنوز دیده نشده‌اند از لحظه‌ی دیده‌شدن (اسکرول) نوبتِ خودشان را می‌گیرند؛ از قبل رنگی نمی‌شوند.
  const HIT_DELAY = 500, HIT_MS = 4000;
  let hitsCleanup = null;
  function clearHits() { hitsCleanup?.(); hitsCleanup = null; }
  function wrapRanges(n, rs, marks) {
    const s = n.nodeValue, frag = document.createDocumentFragment(); let pos = 0;
    for (const [a, b] of rs) { if (a > pos) frag.append(s.slice(pos, a)); const m = document.createElement('span'); m.className = 'q-hit'; m.textContent = s.slice(a, b); frag.append(m); marks.push(m); pos = b; }
    if (pos < s.length) frag.append(s.slice(pos));
    n.parentNode.replaceChild(frag, n);
  }
  function wrapHits(root, q) {
    const marks = []; if (!root || !normFa(q)) return marks;
    // چیپ‌های اصطلاح: اگر واژه‌ی انگلیسی خودش جور باشد همان بازه؛ اگر معنی فارسی‌اش جور باشد کلِ واژه‌ی انگلیسی (چیپ فقط واژه را نشان می‌دهد)
    for (const chip of root.querySelectorAll('[data-act="term"]')) {
      const t = termById(chip.dataset.term); const n = chip.firstChild; if (!t || !n || n.nodeType !== 3) continue;
      const rs = matchRanges(n.nodeValue, q);
      if (rs.length) wrapRanges(n, rs, marks); else if (matchRanges(t.fa, q).length) wrapRanges(n, [[0, n.nodeValue.length]], marks);
    }
    const nodes = [];
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, { acceptNode: n => (n.nodeValue.trim() && !n.parentElement?.closest('button, script, style, .fc-pill, .q-hit')) ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT });
    while (walker.nextNode()) nodes.push(walker.currentNode);
    for (const n of nodes) { const rs = matchRanges(n.nodeValue, q); if (rs.length) wrapRanges(n, rs, marks); }
    return marks;
  }
  // خطِ دست‌نویس: بیضیِ کمی لرزان که از پایین شروع می‌شود (V6.5.4.16)، یک دور کامل می‌چرخد و کمی از نقطه‌ی شروع رد می‌شود (مثل دایره‌کشیدنِ آدم با قلم)
  function penPath(w, h, padX, padY, seed) {
    let x = seed * 2654435761 >>> 0; const rnd = () => { x = (x * 1664525 + 1013904223) >>> 0; return x / 4294967296; };
    const cx = w / 2 + padX, cy = h / 2 + padY, rx = w / 2 + padX * .8, ry = h / 2 + padY * .8, ph = rnd() * 6.28, N = 34;
    const a0 = Math.PI / 2 + .55 + (rnd() - .5) * .3, turn = Math.PI * 2 * (1.1 + rnd() * .06), pts = [];
    for (let i = 0; i <= N; i++) {
      const u = i / N, a = a0 - turn * u;   // خلافِ جهتِ عقربه (راست‌دستی)
      const k = 1 + .035 * Math.sin(2 * a + ph) - .05 + .13 * u * u;   // مارپیچِ کم‌شیب: انتها کمی بیرونِ ابتداست
      pts.push([cx + rx * k * Math.cos(a) + (rnd() - .5) * 1.2, cy + ry * k * Math.sin(a) + (rnd() - .5) * 1.2]);
    }
    let d = `M${pts[0][0].toFixed(1)},${pts[0][1].toFixed(1)}`;
    for (let i = 0; i < pts.length - 1; i++) {   // Catmull-Rom ← Bézier
      const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(pts.length - 1, i + 2)];
      d += `C${(p1[0] + (p2[0] - p0[0]) / 6).toFixed(1)},${(p1[1] + (p2[1] - p0[1]) / 6).toFixed(1)} ${(p2[0] - (p3[0] - p1[0]) / 6).toFixed(1)},${(p2[1] - (p3[1] - p1[1]) / 6).toFixed(1)} ${p2[0].toFixed(1)},${p2[1].toFixed(1)}`;
    }
    return d;
  }
  const reducedMotion = () => (typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches) || document.documentElement.dataset.motion === 'reduce';
  // خط را روی m رسم می‌کند و مدتِ کشیدنش (ms) را برمی‌گرداند؛ در حالت «کاهش حرکت» یا اگر جا نبود ۰
  function drawPen(m, seed) {
    if (reducedMotion()) return 0;
    const r = m.getBoundingClientRect(); if (!r.width || !r.height || m.getClientRects().length > 1) return 0;   // کلمه‌ی چندخطی: فقط هایلایت
    // V6.5.4.20 (6): an English word (term chip, e.g. «Secondary active transport») is wide and short; the Persian padding made the ellipse cut through the text corners.
    // For Latin text the horizontal padding grows with the word width (the text box corners stay inside the ellipse) and the vertical padding is larger so the loop is rounder. Persian stays exactly as before (8/6).
    const latin = /[A-Za-z]/.test(m.textContent || '');
    const padX = latin ? 10 + r.width * 0.12 : 8, padY = latin ? 16 : 6, W = r.width + padX * 2, H = r.height + padY * 2, NS = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(NS, 'svg'); svg.setAttribute('class', 'q-pen'); svg.setAttribute('aria-hidden', 'true'); svg.setAttribute('focusable', 'false');
    svg.setAttribute('width', W.toFixed(1)); svg.setAttribute('height', H.toFixed(1)); svg.setAttribute('viewBox', `0 0 ${W.toFixed(1)} ${H.toFixed(1)}`);
    svg.style.left = `${-padX}px`; svg.style.top = `${-padY}px`;
    const path = document.createElementNS(NS, 'path'); path.setAttribute('d', penPath(r.width, r.height, padX, padY, seed)); svg.append(path); m.append(svg);
    const L = typeof path.getTotalLength === 'function' ? path.getTotalLength() : 0; if (!L) { svg.remove(); return 0; }
    const ms = Math.round(Math.min(900, Math.max(520, 380 + L * 1.6)));
    path.style.strokeDasharray = String(L); path.style.strokeDashoffset = String(L);
    void path.getBoundingClientRect();   // reflow
    path.style.transition = `stroke-dashoffset ${ms}ms cubic-bezier(.55,.1,.3,1)`; path.style.strokeDashoffset = '0';
    return ms;
  }
  function armHits(marks) {
    clearHits(); if (!marks.length) return;
    const timers = new Set(); let io = null, dead = false, seq = 0;
    const later = (fn, ms) => { const id = setTimeout(() => { timers.delete(id); if (!dead) fn(); }, ms); timers.add(id); };
    const show = m => {
      const ms = drawPen(m, ++seq * 7919 + 13);   // اول خط، بعد هایلایت
      if (!ms) m.classList.add('no-pen');   // V6.5.4.16: کلمه‌ی چندخطی/«کاهش حرکت» — فقط زیرخط
      later(() => { m.classList.add('on'); later(() => { m.classList.remove('on'); m.classList.add('pen-off'); }, HIT_MS); }, ms ? ms + 60 : 0);
    };
    later(() => {
      if (typeof IntersectionObserver === 'undefined') { marks.forEach(show); return; }
      io = new IntersectionObserver(entries => { for (const e of entries) if (e.isIntersecting && !e.target.dataset.hitDone) { e.target.dataset.hitDone = '1'; io.unobserve(e.target); show(e.target); } });
      marks.forEach(m => io.observe(m));
    }, HIT_DELAY);
    hitsCleanup = () => { dead = true; io?.disconnect(); timers.forEach(clearTimeout); timers.clear(); };
  }

  function openFull(id) {
    const f = factById(id); if (!f) return;
    if (fullEl && fullEl.isConnected && fullEl.dataset.fid === id) return;   // V6.5.4.16 (بند ۱۳): همین چکیده همین الآن باز است (از «مشاهده کامل»)؛ دوباره ساخته نمی‌شود
    closeFull(); fullPrev = document.activeElement;
    const ov = document.createElement('div'); ov.className = 'sheet-overlay'; ov.dataset.sheet = 'full'; ov.dataset.fid = id;
    ov.innerHTML = `<div class="sheet" role="dialog" aria-modal="true" tabindex="-1" aria-label="چکیده ${esc(f.id)}"><div class="sheet-body">${cardHtml(f, { revealed: true, state: S.cache?.states.get(f.id), tools: true })}</div></div>`;
    // V6.4.7.32 (بند ۹): دکمه‌ی «بستن» حذف شد؛ بستن با کلیک بیرون پنجره یا Esc (مثل پنجره‌ی کارت اصطلاح)
    ov.addEventListener('click', e => { if (e.target === ov) closeFull(); const r = e.target.closest('[data-act="report"]'); if (r) report(r.dataset.id); const pl = e.target.closest('[data-act="pill"]'); if (pl) onPill(pl); const ch = e.target.closest('[data-act="term"]'); if (ch) showTerm(ch.dataset.term); });
    document.body.appendChild(ov); fullEl = ov; document.addEventListener('keydown', onFullKey, true);
    fullRel = createFocusTrap(ov.querySelector('.sheet'), { initialFocus: () => ov.querySelector('.sheet') });
    if (S.tab === 'list' && S.q) armHits(wrapHits(ov.querySelector('.sheet-body'), S.q));   // V6.4.7.34
  }

  // V6.4.7.33: دو چشمِ دکمه‌ی «مشاهده کامل چکیده» — خودِ چشم (سفیدی و خط دورش) ثابت است؛ فقط مردمک حرکت می‌کند: یک بار چپ ← راست ← وسط ← پلک ← همان‌جا می‌ماند (css: .eye-pupil / .eye-lid)
  const EYE_SVG = '<svg class="eye-svg" viewBox="0 0 16 24" width="15" height="23" focusable="false" aria-hidden="true"><ellipse class="eye-ball" cx="8" cy="12" rx="6.6" ry="10.4"/><g class="eye-pupil"><ellipse class="eye-iris" cx="8" cy="13.5" rx="3.3" ry="4.4"/><circle class="eye-shine" cx="9.1" cy="11.6" r="1"/></g><ellipse class="eye-lid" cx="8" cy="12" rx="6.6" ry="10.4"/></svg>';

  // V6.4.7.33: «مشاهده کامل چکیده» ← صفحه‌ی چکیده‌های همان مبحث، تب سطحِ همان چکیده (پایه/چالشی)، حالت «لیست»؛ سپس همان چکیده از داخل لیست باز می‌شود
  // (مثل کلیک روی ردیفش). بازشدن واقعی بعد از ساخت صفحه در bind() انجام می‌شود (S.pendingOpen).
  function showFactInList(id) {
    const f = factById(id); if (!f) return;
    const route = { section: canon(f), level: f.level, mode: 'list' };
    S.status = 'all'; S.hasTerms = false; S.q = ''; S.pendingOpen = id;   // فیلترها پاک می‌شوند تا ردیف چکیده در لیست باشد
    if (!navigate('facts', { subId: subId(), ...route })) { applyRoute(route); render(); }   // اگر نشانی همین است، رویداد مسیر نمی‌آید
    openFull(id);   // V6.5.4.16 (بند ۱۳): پنجره‌ی کامل چکیده بلافاصله باز می‌شود و لیست در پس‌زمینه‌اش ساخته می‌شود (بعدش ردیف همان چکیده فقط ثبتِ «باز شده» را انجام می‌دهد)
  }

  // V6.4.7.34: «مشاهده کامل اصطلاح» ← صفحه‌ی اصطلاحاتِ همان مبحث، حالت «لیست»، و پنجره‌ی کارت همان اصطلاح (مثل کلیک روی ردیفش در لیست) باز می‌شود.
  // اگر ctx.showTermInList نبود (مثلاً تست واحد)، همان پنجره‌ی قدیمیِ «مسیر» باز می‌شود. چیپ‌های داخل پنجره‌ی مسیر (چکیده‌های مرتبط) دست‌نخورده‌اند.
  function showTerm(tid) {   // چیپ پایین چکیده: فقط پنجره‌ی کارت؛ صفحه‌ی پشت هیچ‌جا نمی‌رود
    if (!termById(tid)) return;
    return typeof ctx.openTermChip === 'function' ? ctx.openTermChip(tid) : openSheet('term', tid);
  }

  // «مشاهده کامل اصطلاح»
  function goTerm(tid) {
    if (!termById(tid)) return;
    if (typeof showTermInList !== 'function') return openSheet('term', tid);
    // V6.5.4.16 (بند ۱۳): پنجره‌ی کارت اصطلاح بلافاصله باز می‌شود و لیست در پس‌زمینه‌اش ساخته می‌شود؛ پنجره‌های قبلی بعد از آمدنِ پنجره‌ی تازه برداشته می‌شوند
    const done = () => { closeSheets(); closeFull(); };
    let p; try { p = showTermInList(tid); } catch (e) { done(); throw e; }
    Promise.resolve(p).then(done, done);
  }


  // ---------- V6.5.4.21 (بند ۷): «بازگشت به پیوندها» ----------
  // قبل از «مشاهده کامل …» از جای فعلی عکس می‌گیریم: نشانی صفحه، حالت مطالعه/فیلترها، اسکرول، پنجره‌ی کامل زیرِ پنجره‌ی پیوندها (اگر بود) و خودِ مسیر پنجره‌ی پیوندها.
  const q1 = sel => (typeof document === 'undefined' ? null : document.querySelector(sel));
  function takeSnapshot() {
    const m = q1('main.content');
    return {
      hash: typeof location !== 'undefined' ? location.hash : '', scroll: m ? m.scrollTop : 0, studyMode: appState.studyMode,
      filters: { status: S.status, hasTerms: S.hasTerms, q: S.q },
      under: q1('.sheet-overlay[data-sheet="full"]') ? { kind: 'fact', id: q1('.sheet-overlay[data-sheet="full"]').dataset.fid, over: q1('.sheet-overlay[data-sheet="term-full"]')?.dataset.tid || null }
        : q1('.sheet-overlay[data-sheet="term-full"]') ? { kind: 'term', id: q1('.sheet-overlay[data-sheet="term-full"]').dataset.tid } : null,
      sheets: S.sheets.map(x => ({ ...x })),
    };
  }
  function armBack(snap, match) { backLinks?.arm({ match, snapshot: snap, onBack: goBackToLinks }); }
  const nextRender = (ms = 2500) => new Promise(res => {
    let done = false; const fin = () => { if (done) return; done = true; document.removeEventListener('vet:rendered', fin); clearTimeout(t); requestAnimationFrame(() => res()); };
    const t = setTimeout(fin, ms); document.addEventListener('vet:rendered', fin);
  });
  async function goBackToLinks(snap) {
    if (!snap || !snap.sheets.length) return;
    // ۱) وضعیت صفحه‌ی قبلی (فیلتر چکیده‌ها، حالت لیست/فلش‌کارت) و نشانی‌اش؛ اگر چیزی عوض نشده بود فقط پنجره‌ها برمی‌گردند
    const modeChanged = snap.studyMode !== undefined && appState.studyMode !== snap.studyMode;
    const filtersChanged = S.status !== snap.filters.status || S.hasTerms !== snap.filters.hasTerms || S.q !== snap.filters.q;
    S.status = snap.filters.status; S.hasTerms = snap.filters.hasTerms; S.q = snap.filters.q;
    if (modeChanged) { appState.studyMode = snap.studyMode; try { localStorage.setItem('vet-study-mode', snap.studyMode); } catch { /* */ } }
    const sameHash = location.hash === snap.hash;
    if (!sameHash) { const w = nextRender(); location.hash = snap.hash; await w; }
    else if (modeChanged || filtersChanged) { const w = nextRender(); render(); await w; }
    const mc = q1('main.content'); if (mc && snap.scroll) { mc.style.scrollBehavior = 'auto'; mc.scrollTop = snap.scroll; mc.style.scrollBehavior = ''; }
    // ۲) پنجره‌ی زیرین (چکیده‌ی کامل یا کارت اصطلاح) و بعد پنجره‌ی پیوندها با همان مسیر؛ پنجره‌ی «کامل» فعلی در آخر برداشته می‌شود (هیچ‌وقت فریمِ بی‌پنجره نداریم)
    if (snap.under?.kind === 'fact') { openFull(snap.under.id); if (snap.under.over && typeof ctx.openTermCard === 'function') await ctx.openTermCard(snap.under.over); }   // تسک ۲: کارت اصطلاحِ روی چکیده هم برمی‌گردد
    else if (snap.under?.kind === 'term' && typeof ctx.openTermCard === 'function') await ctx.openTermCard(snap.under.id);
    S.sheets = snap.sheets.map(x => ({ ...x })); paintSheet();
    if (!(snap.under?.kind === 'fact' && fullEl?.dataset.fid === snap.under.id)) closeFull();
    if (!(snap.under?.kind === 'term' || snap.under?.over)) ctx.closeTermCard?.();
  }

  // ---------- Related Sheet (۶.۵) ----------
  let sheetEl = null, sheetRelease = null, sheetOpener = null;
  const crumbLabel = e => e.kind === 'fact' ? `چکیده ${e.id}` : `اصطلاح ${termById(e.id)?.en || e.id}`;   // kind: 'term' (مسیر) | 'termcard' (V6.5.4.15: کارت اصطلاح)
  function closeSheets() {
    if (typeof document === 'undefined') { S.sheets = []; return; }
    sheetRelease?.(); sheetRelease = null; sheetEl?.remove(); sheetEl = null; S.sheets = [];
    document.removeEventListener('keydown', onSheetKey, true);
    if (sheetOpener && document.contains(sheetOpener) && !document.querySelector('.sheet-overlay')) sheetOpener.focus({ preventScroll: true }); sheetOpener = null;
  }
  function onSheetKey(e) { if (e.key === 'Escape') { e.stopPropagation(); popSheet(); } }
  function popSheet() { S.sheets.pop(); if (S.sheets.length) paintSheet(); else closeSheets(); }
  function openSheet(kind, id) {
    if ((kind === 'term' || kind === 'termcard') && !termById(id)) return; if (kind === 'fact' && !factById(id)) return;
    // V6.4.7.33: موردی که همین الآن در مسیر پنجره هست (اصطلاح یا چکیده) دوباره باز نمی‌شود؛ وگرنه از یک اصطلاح/چکیده بی‌نهایت پنجره روی هم باز می‌شد
    if (S.sheets.some(e => e.kind === kind && e.id === id)) return;
    if (!S.sheets.length) sheetOpener = document.activeElement;
    S.sheets.push({ kind, id }); paintSheet();
  }
  function sheetBody(e) {
    if (e.kind === 'termcard') return '';   // V6.5.4.15: بدنه بعد از گرفتن وضعیت اصطلاح (async) پر می‌شود — paintSheet
    if (e.kind === 'term') {
      const t = termById(e.id), fids = lk().termToFacts.get(t.id) || [];
      const openF = new Set(S.sheets.filter(x => x.kind === 'fact').map(x => x.id));   // چکیده‌ی بازشده در مسیر: ردیفش بی‌اثر
      // V6.4.7.24 (بند ۱۳): بخش بالایی (خودِ اصطلاح تا جمله‌ی انگلیسی و معنی‌اش) حذف شد؛ پنجره فقط مسیر، یادیار و چکیده‌های مرتبط را نشان می‌دهد
      return `${t.mnemonic ? `<p class="term-mn">💡 ${B(t.mnemonic)}</p>` : ''}
        <div class="sheet-sec"><b>چکیده‌های مرتبط (${fids.length})</b>
          ${fids.length ? `<ul class="fact-rows">${fids.map(id => `<li><button class="fact-row${openF.has(id) ? ' is-current' : ''}" ${openF.has(id) ? 'disabled aria-disabled="true"' : `data-sheet-open="fact" data-id="${esc(id)}"`}><span class="fact-row-q">${B(factById(id).q)}</span><span class="fact-id">${esc(id)}</span></button></li>`).join('')}</ul>` : '<div class="fact-count">چکیده‌ای به این اصطلاح وصل نشده.</div>'}
        </div>`;
    }
    const f = factById(e.id); const st = S.cache?.states.get(f.id);
    return `<h3 class="sheet-title">${B(f.q)}</h3><div class="fact-a">${B(f.a)}</div>
      ${f.anchor ? `<div class="fact-anchor">${relLabel('anchor', 'relAnchor', 'لنگر')}<div class="rel-body">${B(f.anchor)}</div></div>` : ''}
      ${f.terms?.length ? `<div class="fact-terms">${chips(f, new Set(S.sheets.filter(x => x.kind === 'term' || x.kind === 'termcard').map(x => x.id)))}</div>` : ''}
      <div class="fact-src">${(f.sources || []).map(s => `<bdi dir="ltr" class="ltr-run">${esc(srcText(s))}</bdi>`).join(' ؛ ')}</div>${wasRevised(st, f) ? '<div class="fact-cap">🔄 این چکیده بعد از آخرین مرورت اصلاح شده است.</div>' : ''}`;
  }
  function paintSheet() {
    sheetRelease?.(); sheetEl?.remove();
    const top = S.sheets[S.sheets.length - 1];
    const ov = document.createElement('div'); ov.className = 'sheet-overlay'; ov.dataset.sheet = '1';
    ov.innerHTML = `<div class="sheet" role="dialog" aria-modal="true" aria-label="${esc(crumbLabel(top))}">
      <nav class="sheet-crumbs" aria-label="مسیر">${S.sheets.map((e, i) => i === S.sheets.length - 1 ? `<span class="crumb crumb-current" aria-current="page">${esc(crumbLabel(e))}</span>` : `<button class="crumb" data-sheet-jump="${i}">${esc(crumbLabel(e))}</button>`).join('<span class="crumb-sep" aria-hidden="true">›</span>')}</nav>
      <div class="sheet-body">${sheetBody(top)}</div>
      ${top.kind === 'fact' || top.kind === 'termcard' ? `<div class="sheet-actions sheet-actions-full"><button class="btn sheet-full-btn" data-sheet-full><span class="eyes" aria-hidden="true">${EYE_SVG}</span><span class="sheet-full-txt">${top.kind === 'fact' ? 'مشاهده کامل چکیده' : 'مشاهده کامل اصطلاح'}</span><span class="eyes" aria-hidden="true">${EYE_SVG}</span></button></div>` : ''}</div>`;
    ov.dataset.kind = top.kind;
    ov.addEventListener('click', e => {
      const t = e.target;
      if (t === ov) return closeSheets();
      const jump = t.closest('[data-sheet-jump]'); if (jump) { const to = +jump.dataset.sheetJump; if (to >= S.sheets.length - 1) return; S.sheets = S.sheets.slice(0, to + 1); return paintSheet(); }
      const so = t.closest('[data-sheet-open]'); if (so) return openSheet(so.dataset.sheetOpen, so.dataset.id);
      const ch = t.closest('[data-act="term"]'); if (ch) return typeof termCardHtml === 'function' ? openSheet('termcard', ch.dataset.term) : goTerm(ch.dataset.term);   // V6.5.4.15 (بند ۱۱): کارت اصطلاح داخل همین پنجره (مثل پنجره‌ی لیست)؛ «مشاهده کامل اصطلاح» به لیست اصطلاحات می‌رود
      if (t.closest('[data-sheet-full]')) {
        const e2 = S.sheets[S.sheets.length - 1];
        const snap = takeSnapshot();   // V6.5.4.21 (بند ۷): جای فعلی (صفحه + پنجره‌های زیرین + مسیر پنجره‌ی پیوندها) برای دکمه‌ی «بازگشت به پیوندها»
        if (e2.kind === 'fact') { armBack(snap, `.sheet-overlay[data-sheet="full"][data-fid="${CSS.escape(e2.id)}"]`); showFactInList(e2.id); closeSheets(); }   // V6.5.4.16 (بند ۱۳): اول پنجره‌ی تازه، بعد برداشتن پنجره‌ی مسیر
        else if (e2.kind === 'termcard') { armBack(snap, `.sheet-overlay[data-sheet="term-full"][data-tid="${CSS.escape(e2.id)}"]`); goTerm(e2.id); }   // goTerm خودش بعد از باز شدن پنجره‌ی کارت، پنجره‌ی مسیر را می‌بندد   // V6.5.4.15: «مشاهده کامل اصطلاح» ← لیست اصطلاحات + پنجره‌ی همان اصطلاح
        else { closeSheets(); const i = (appState.lesson?.terms || []).findIndex(t => t.id === e2.id); navigate('study', { subId: subId(), sessionNum: study.termSession ? study.termSession(subId(), e2.id) : Math.max(0, Math.floor(i / SESSION_SIZE)) }); }
      }
    });
    document.body.appendChild(ov); sheetEl = ov;
    if (top.kind === 'termcard' && typeof termCardHtml === 'function') {   // V6.5.4.15: کارت اصطلاح (async)؛ اگر در این فاصله پنجره عوض شد، چیزی نوشته نمی‌شود
      Promise.resolve(termCardHtml(top.id)).then(h => { if (sheetEl === ov && ov.isConnected) ov.querySelector('.sheet-body').innerHTML = h || ''; }).catch(() => {});
    }
    document.removeEventListener('keydown', onSheetKey, true); document.addEventListener('keydown', onSheetKey, true);
    sheetRelease = createFocusTrap(ov.querySelector('.sheet'), { initialFocus: () => ov.querySelector('[data-sheet-full], [data-sheet-jump], .fact-row') || ov.querySelector('.sheet') });
  }

  // ---------- گزارش خطا (۹.۸) ----------
  function report(id) {
    const f = factById(id); if (!f) return;
    const prev = document.activeElement;
    const ov = document.createElement('div'); ov.className = 'sheet-overlay';
    ov.innerHTML = `<div class="sheet" role="dialog" aria-modal="true" aria-label="گزارش خطا در ${esc(id)}">
      <h3 class="sheet-title fact-report-title">${ic('reportIssue', 22)} گزارش خطا — ${esc(id)}</h3>
      <label class="modal-label" for="rpKind">نوع مشکل</label>
      <select id="rpKind" class="modal-select">${Object.entries(REPORT_KINDS).map(([k, l]) => `<option value="${k}">${l}</option>`).join('')}</select>
      <label class="modal-label" for="rpNote">توضیح (حداکثر ۵۰۰ کاراکتر)</label>
      <textarea id="rpNote" class="modal-input" rows="4" maxlength="500"></textarea><div class="fact-count" id="rpCount">۰ / ۵۰۰</div>
      <p class="fact-count">فقط روی دستگاه ذخیره می‌شود و هنگام اتصال به سرور وِت (اگر توکن داری) ارسال می‌شود.</p>
      <div class="sheet-actions"><button class="btn" data-rp-cancel>انصراف</button><button class="btn primary" data-rp-send>ثبت</button></div></div>`;
    const release = () => { rel?.(); ov.remove(); prev?.focus?.(); };
    ov.addEventListener('click', async e => {
      if (e.target === ov || e.target.closest('[data-rp-cancel]')) return release();
      if (e.target.closest('[data-rp-send]')) {
        const note = ov.querySelector('#rpNote').value.trim().slice(0, 500);
        if (!note) { toast('توضیح کوتاهی بنویس', 'info'); return; }
        await db.outbox.add({ type: 'fact_error', kind: ov.querySelector('#rpKind').value, subId: subId(), factId: id, contentRev: f.rev ?? 1, contentHash: f.contentHash, appVersion, note, createdAt: Date.now(), sent: false });
        release(); toast('ثبت شد؛ هنگام اتصال ارسال می‌شود و در پشتیبان هم می‌ماند', 'success');
      }
    });
    ov.addEventListener('input', e => { if (e.target.id === 'rpNote') ov.querySelector('#rpCount').textContent = `${e.target.value.length} / 500`; });
    ov.addEventListener('keydown', e => { if (e.key === 'Escape') release(); });
    document.body.appendChild(ov);
    const rel = createFocusTrap(ov.querySelector('.sheet'), { initialFocus: () => ov.querySelector('#rpKind') });
  }

  // ---------- کشوی آیکون‌های پایین کارت (V6.4.6 بند ۱۶) — همان رفتار فلش‌کارت اصطلاحات ----------
  // کلیک اول: متن کنار آیکون باز می‌شود (کشو)؛ کلیک دوم روی همان کشو: کار انجام می‌شود؛ کلیک بیرون: بسته می‌شود
  // (بستن با کلیک بیرون در app.js، فاز capture). هیچ‌کدام کارت را نمی‌چرخانند و به کارت بعد نمی‌برند.
  function closePills(except) {
    document.querySelectorAll('.fc-pill[aria-expanded="true"]').forEach(b => { if (b !== except) { b.setAttribute('aria-expanded', 'false'); b.classList.remove('open'); } });
  }
  function onPill(b) {
    if (b.getAttribute('aria-expanded') !== 'true') { closePills(b); b.setAttribute('aria-expanded', 'true'); b.classList.add('open'); return; }
    if (b.dataset.fcPill === 'report') { closePills(); report(b.dataset.id); }
    else toggleHardFor(b.dataset.id);   // کشوی «سخت» بعد از ثبت باز می‌ماند؛ صفحه دوباره رندر نمی‌شود
  }
  async function toggleHardFor(id) {
    const f = factById(id); if (!f || S.busy) return; S.busy = true;
    try {
      const now = await toggleHard(db, subId(), f);
      await refresh(false);
      toast(now ? 'سخت علامت زده شد' : 'از سخت‌ها حذف شد', 'success');
      document.querySelectorAll('.fc-pill.fc-hard').forEach(b => {
        if (b.dataset.id !== String(id)) return;
        b.classList.toggle('on', now);
        b.setAttribute('aria-label', now ? 'حذف علامت سخت' : 'علامت‌گذاری به‌عنوان سخت');
        const svg = b.querySelector('svg'); if (svg) svg.outerHTML = ic(now ? 'flagOff' : 'flag', 30);
        const lab = b.querySelector('.fc-pill-label'); if (lab) lab.textContent = now ? 'حذف سخت' : 'سخت';
      });
      // V6.4.7.32: پرچم «سخت» ردیف همین چکیده در لیستِ زیر پنجره هم همان‌جا (بدون ساخت دوباره‌ی لیست) به‌روز می‌شود
      const row = document.querySelector(`.fact-results .fact-row[data-id="${CSS.escape(String(id))}"]`);
      if (row) {
        row.querySelector('.fact-row-hard')?.remove();
        if (now) row.querySelector('.fact-id')?.insertAdjacentHTML('beforebegin', rowFlagHtml());
        row.setAttribute('aria-label', (row.getAttribute('aria-label') || '').replace(' — سخت', '') + (now ? ' — سخت' : ''));
        fitRowText(row.closest('.fact-results') || document);
      }
      syncSessionMarks();
    } catch (e) { console.error(e); toast('ذخیره‌ی علامت ناموفق بود', 'error'); } finally { S.busy = false; }
  }

  // ---------- عمل‌ها ----------
  async function grade(g) {
    if (S.busy || !S.flipped) return; S.busy = true;
    try {
      const f = factById(S.queue[S.qi]);
      await reviewFact(db, subId(), f, g);
      await refresh(false);
      S.flipped = false;
      if (g === 1 && S.tab === 'review') S.queue.push(f.id);            // «فراموشی» → انتهای همان صف مرور
      S.qi++;
      await finishIfDone();
      await render({ keepScroll: true });   // V6.4.3: جای اسکرول حفظ می‌شود
      document.querySelector('.fact-card')?.scrollIntoView?.({ block: 'nearest' });
    } catch (e) { console.error(e); toast('ذخیره‌ی نمره ناموفق بود', 'error'); } finally { S.busy = false; }
  }
  // مشاهده‌ی پاسخ = مطالعه‌ی همان شناسه (idempotent)؛ جلسه فقط وقتی همه‌ی شناسه‌ها دیده شدند کامل می‌شود
  async function reveal() {
    if (S.flipped || !S.queue.length || S.qi >= S.queue.length) return;
    S.flipped = true;
    const fid = S.queue[S.qi]; const sess = sessionFor(fid);
    try { if (sess && study.reveal) { const r = await study.reveal(sess, fid); S.sState = await study.getState(); if (r?.newlyCompleted) toast('این جلسه مطالعه‌شده ثبت شد ✔', 'success'); } } catch (e) { console.error(e); }
    await render({ keepScroll: true }); document.querySelector('.fact-grades .btn')?.focus({ preventScroll: true });
  }
  async function setFilter(k, v) { S[k] = v; if (k === 'level') { S.sessionN = null; S.pick = null; } await refresh(true); if (k === 'level' && S.tab === 'sessions') { await ensureTab(); buildQueue_(); } syncUrl(); await render(); }
  // V6.4.7.6: تمام کردن چکیده‌های یک جلسه (رسیدن به صفحه‌ی پایان) در تب «جلسه‌ها» جلسه را مطالعه‌شده ثبت می‌کند، چه جواب‌ها باز شده باشند چه نه
  async function finishIfDone() {
    if (S.tab !== 'sessions' || !S.queue.length || S.qi < S.queue.length) return;
    const sess = currentSession(); if (!sess || !study.finish) return;
    if (S.queue.length < sess.ids.length) return;   // V6.4.7.23: صف با «دارای اصطلاح مرتبط» فیلتر شده؛ دیدن بخشی از جلسه، جلسه را کامل نمی‌کند (کامل‌شدن از مسیر reveal تک‌به‌تک می‌آید)
    try { const r = await study.finish(sess); S.sState = await study.getState(); if (r?.newlyCompleted) toast('این جلسه مطالعه‌شده ثبت شد ✔', 'success'); } catch (e) { console.error(e); }
  }
  // V6.4.7.13: رد شدن با «بعدی» (حتی بدون چرخاندن) هم مطالعه‌ی همان چکیده است، مثل «نمایش پاسخ»؛ ثبت یکتا و idempotent
  async function markReadCurrent() {
    const fid = S.queue[S.qi]; if (!fid || S.flipped) return;   // اگر چرخیده باشد، reveal() قبلاً ثبت کرده
    const sess = sessionFor(fid);
    try { if (sess && study.reveal) { const r = await study.reveal(sess, fid); S.sState = await study.getState(); if (r?.newlyCompleted) toast('این جلسه مطالعه‌شده ثبت شد ✔', 'success'); } } catch (e) { console.error(e); }
  }
  const nextQ = async () => { await markReadCurrent(); S.flipped = false; S.qi++; await finishIfDone(); await render({ keepScroll: true }); };
  const prevQ = async () => { if (S.qi <= 0) return; S.flipped = false; S.qi--; await render({ keepScroll: true }); };

  // برازش متن ردیف‌ها بعد از ساخت صفحه، بعد از بار شدن فونت‌ها و با هر تغییر عرض (چرخش گوشی، تغییر اندازه‌ی پنجره)
  let fitRO = null, fitFontsBound = false;
  function bindRowFit(root) {
    fitRowText(root);
    try { document.fonts?.ready?.then(() => { if (root.isConnected) fitRowText(root); }); } catch {}
    if (!fitFontsBound) { fitFontsBound = true; try { document.fonts?.addEventListener?.('loadingdone', () => { const r = document.getElementById('factsRoot'); if (r) fitRowText(r); }); } catch {} }
    try { fitRO?.disconnect(); } catch {}
    if (typeof ResizeObserver === 'undefined') return;
    let w = root.clientWidth;
    fitRO = new ResizeObserver(() => { if (!root.isConnected) { fitRO?.disconnect(); return; } if (root.clientWidth !== w) { w = root.clientWidth; fitRowText(root); } });
    fitRO.observe(root);
  }

  let keyBound = false;
  function bind() {
    bindDropdowns(); onDropdownChange('factStatus', v => setFilter('status', v));
    const root = document.getElementById('factsRoot'); if (!root) return;
    root.addEventListener('click', async e => {
      const el = e.target.closest('[data-act]'); if (!el) return;
      const a = el.dataset.act;
      if (a === 'flip') await reveal();
      else if (a === 'grade') await grade(+el.dataset.g);
      else if (a === 'skip' || a === 'next') await nextQ();
      else if (a === 'prev') await prevQ();
      else if (a === 'pill') onPill(el);
      else if (a === 'restart') { S.qi = 0; S.flipped = false; await render(); }
      else if (a === 'hardtoggle') { const f = factById(S.queue[S.qi]); await toggleHard(db, subId(), f); await refresh(false); await render({ keepScroll: true }); }
      else if (a === 'tab') { S.tab = el.dataset.tab; await refresh(true); await ensureTab(); buildQueue_(); syncUrl(); await render(); }
      else if (a === 'level') await setFilter('level', el.dataset.level);
      else if (a === 'session') { S.sessionN = +el.dataset.n; S.pick = null; await refresh(true); syncUrl(); await render({ keepScroll: true }); }
      else if (a === 'pick') {   // کلیک دوباره روی دکمه‌ی فعال ← برگشت به همان جلسه
        S.pick = S.pick === el.dataset.pick ? null : el.dataset.pick;
        if (S.pick === 'random') S.rand = sessionList().flatMap(s => s.ids).map(id => [Math.random(), id]).sort((a, b) => a[0] - b[0]).slice(0, SESSION_SIZE).map(x => x[1]);
        await refresh(true); syncUrl(); await render({ keepScroll: true });
      }
      else if (a === 'open') {
        const id = el.dataset.id, f = factById(id); if (!f) return;
        const sess = S.info ? sessionList().find(s => s.ids.includes(id)) : (study.sessionOfFact ? study.sessionOfFact(subId(), id) : null);
        el.classList.add('is-opened');
        openFull(id);
        try { if (sess && study.open) { const r = await study.open(sess, id); S.sState = await study.getState(); if (r?.newlyCompleted) toast('همه‌ی موارد جلسه باز شد؛ جلسه مطالعه‌شده ثبت شد ✔', 'success'); } } catch (err) { console.error(err); }
        await refresh(false);
      }
      else if (a === 'course') navigate('course', { courseId: S.info.courseId, tab: 'facts' });
      else if (a === 'term') showTerm(el.dataset.term);
      else if (a === 'report') report(el.dataset.id);
    });
    root.addEventListener('change', async e => { if (e.target.dataset.act === 'hasTerms') await setFilter('hasTerms', e.target.checked); });
    if (S.tab === 'list') bindRowFit(root);
    const searchEl = root.querySelector('[data-act="search"]');
    if (searchEl) {
      // V6.4.7.26 (بند ۱۶ و ۱۷): قبلاً با هر حرف کل صفحه دوباره ساخته می‌شد (کادر عوض می‌شد، صفحه می‌پرید و حرف‌های تایپ‌شده در فاصله‌ی ساخت گم می‌شدند)؛
      // حالا فقط ناحیه‌ی نتایج تازه می‌شود و جای اسکرول عیناً حفظ می‌شود.
      const paint = () => {
        const box = root.querySelector('.fact-results'); if (!box || !root.isConnected) return;
        const m = document.querySelector('main.content'); const top = m ? m.scrollTop : null;
        // اگر کاربر پایین‌تر از بالای صفحه است، طول ناحیه‌ی نتایج تا پاک‌شدن عبارت قفل می‌ماند تا کوتاه‌شدن لیست صفحه را به بالا نکشد
        if (!S.q) box.style.minHeight = ''; else if (top > 40 && !box.style.minHeight) box.style.minHeight = box.offsetHeight + 'px';
        box.innerHTML = resultsHtml(); fitRowText(box);
        if (m && top != null && m.scrollTop !== top) m.scrollTop = top;
      };
      searchEl.addEventListener('input', e => { S.q = e.target.value; clearTimeout(bind._t); bind._t = setTimeout(paint, 120); });
      searchEl.addEventListener('search', e => { S.q = e.target.value; clearTimeout(bind._t); paint(); });   // دکمه‌ی ✕ مرورگر
      searchEl.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); searchEl.blur(); } });
    }
    if (S.pendingOpen) {   // V6.4.7.33: بعد از «مشاهده کامل چکیده» — همان چکیده از داخل لیست باز می‌شود
      const id = S.pendingOpen; S.pendingOpen = null; syncUrl();
      const row = [...root.querySelectorAll('.fact-results .fact-row[data-id]')].find(r => r.dataset.id === id);
      if (row) { row.scrollIntoView?.({ block: 'center' }); row.click(); } else if (factById(id)) openFull(id);
    }
    if (!keyBound) {
      keyBound = true;
      document.addEventListener('keydown', e => {
        if (appState.view !== 'facts' || S.tab === 'list' || document.querySelector('.sheet-overlay')) return;
        if (e.target.closest('input,select,textarea,.vdd') || e.ctrlKey || e.metaKey || e.altKey) return;
        if (e.code === 'Space' && !S.flipped && S.queue.length) { e.preventDefault(); reveal(); }
        else if (S.flipped && ['1', '2', '3', '4'].includes(e.key)) grade(+e.key);
      });
    }
  }

  // مسیر: #/facts/<sub>/s<N>/<level>/<mode>/<n>  — محدوده‌ی مبحث را تنظیم می‌کند
  function applyRoute({ section = null, level = null, mode = null, sessionN = null } = {}) {
    const lv = section == null ? 'all' : (level === 'challenge' ? 'challenge' : 'basic');   // سطحِ نامعتبر (مثل «any» در پیوندهای V6.5.x) ← پایه
    const changed = section !== S.section || (level && lv !== S.level);
    S.section = section; S.level = lv;
    if (changed) S.pick = null;
    if (mode && ['sessions', 'review', 'list'].includes(mode)) S.tab = mode;
    S.sessionN = Number.isFinite(sessionN) ? sessionN : (changed ? null : S.sessionN);
    S.queue = []; S.cache = null; S.flipped = false;
  }

  return {
    renderFacts, bind, renderTabsFor, openSheet, closeSheets, report,
    reset() { closeSheets(); closeFull(); S.cache = null; S.queue = []; S.qi = 0; S.flipped = false; S.pendingOpen = null; S.q = ''; S.tab = null; S.level = 'basic'; S.section = null; S.sessionN = null; S.status = 'all'; S.hasTerms = false; S.info = null; S.pick = null; },
    applyRoute,
    clearFilters() { S.status = 'all'; S.hasTerms = false; S.q = ''; S.queue = []; },   // «مرور چکیده‌ها»ی خانه باید همان کارت‌هایی را باز کند که خانه شمرده
    // نشانی قدیمیِ «#/facts/<sub>/<factId>»: صفحه‌ی جدا برای چکیده حذف شد؛ مثل «مشاهده کامل چکیده» به لیست‌ِ مبحث و بازشدن همان چکیده می‌رود
    openDetail(id) {
      const f = factById(id);
      if (!f) { S.tab = 'list'; S.section = null; S.level = 'all'; S.queue = []; S.cache = null; return; }
      S.status = 'all'; S.hasTerms = false; S.q = ''; applyRoute({ section: canon(f), level: f.level, mode: 'list' }); S.pendingOpen = id;
    },
    setMode(m) { if (['sessions', 'learn', 'review', 'list'].includes(m)) { S.tab = m === 'learn' ? 'sessions' : m; S.queue = []; } },
    relatedCount: termId => (lk().termToFacts.get(termId) || []).length,
    stats: async () => { await refresh(false); return { ...S.cache.counters, dueToday: S.cache.dueToday }; },
    statusCounts: () => (S.cache ? statusCounts() : null), _S: S,
  };
}
