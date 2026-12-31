// ============================================================
// ui/course-window.js — پنجره‌ی هر درس (بخش ۲ و ۳): دو تب «اصطلاحات | چکیده‌ها» + فهرست یکسان مبحث‌ها
// ساختار «درس ← مبحث»؛ هیچ «فیزیولوژی ۱/۲/۳» یا نام فایلی نمایش داده نمی‌شود.
// ترتیب مبحث‌ها در هر دو تب دقیقاً یکی است (هر دو از model.topics با همان ترتیب).
// ============================================================
import { liquidBar } from '../core/liquid.js';
import { topicProgress, topicItemProgress, itemsProgress, isSessionDone } from '../core/progress.js';
import { escH, crumbHtml } from './shared.js';

export function createCourseWindow(ctx) {
  const { catalog, getStudyState, navigate, renderEmptyState } = ctx;
  const memo = { tab: 'terms', lastTopic: null };   // آخرین مبحث انتخاب‌شده بین تب‌ها حفظ می‌شود (بخش ۱.۳)

  async function render(courseId, tab) {
    const model = await catalog.model(courseId);
    if (!model) return `<div class="container">${renderEmptyState({ icon: 'inbox', title: 'این درس هنوز محتوایی ندارد', description: 'به‌زودی اضافه می‌شود.', action: { label: 'بازگشت', id: 'gotoHome' } })}</div>`;
    tab = tab === 'facts' ? 'facts' : (tab === 'terms' ? 'terms' : memo.tab); memo.tab = tab;
    const state = await getStudyState();
    const course = model.course;
    // V6.4.3: پرشدگی و درصد بر پایه‌ی تک‌تک اصطلاح/چکیده‌ی مطالعه‌شده (نه جلسه)؛ درصد سمت چپ مستطیل
    const mainTab = (id, label, kind, n, unit) => liquidBar({ tag: 'button', p: itemsProgress(model.topics, kind, state).p, showPct: !!n, cls: `cw-tab${tab === id ? ' active' : ''}`,
      attrs: `type="button" role="tab" aria-selected="${tab === id}" data-cw-tab="${id}"`, label: escH(label), meta: n ? `${n} ${unit}` : 'محتوایی ندارد' });
    const rows = model.topics.map(t => {
      const kind = tab === 'terms' ? 'term' : 'fact';
      const pr = topicProgress(t, kind, state), ip = topicItemProgress(t, kind, state); const count = kind === 'term' ? t.terms.length : t.facts.length;
      const has = pr.total > 0;
      return `<li>${liquidBar({ tag: 'button', p: ip.p, showPct: true, cls: `cw-topic${has ? '' : ' empty'}${memo.lastTopic === t.id ? ' is-last' : ''}`,
        attrs: `type="button" data-cw-topic="${escH(t.id)}" data-kind="${kind}" ${memo.lastTopic === t.id ? 'aria-current="true"' : ''} ${has ? '' : 'disabled aria-disabled="true"'}`,
        label: escH(t.name), meta: has ? `${count} ${kind === 'term' ? 'اصطلاح' : 'چکیده'} · ${pr.done} از ${pr.total} جلسه` : 'برای این بخش محتوایی نیست' })}</li>`;
    }).join('');
    return `<div class="container course-window" data-course-window="${escH(courseId)}">
      ${crumbHtml({ backAttrs: 'data-act-back-courses', backLabel: 'درس‌ها', aria: 'بازگشت به همه درس‌ها', title: course.name, titleTag: 'h1' })}
      <div class="cw-tabs" role="tablist" aria-label="نوع محتوا">
        ${mainTab('terms', 'اصطلاحات', 'term', model.totals.terms, 'اصطلاح')}${mainTab('facts', 'چکیده‌ها', 'fact', model.totals.facts, 'چکیده')}
      </div>
      <ul class="cw-topics" aria-label="مبحث‌ها">${rows}</ul>
    </div>`;
  }

  // مقصد کلیک روی مبحث: اولین جلسه‌ی ناتمام (یا اولین جلسه)
  async function openTopic(courseId, topicId, kind) {
    const model = await catalog.model(courseId); const t = model?.topics.find(x => x.id === topicId); if (!t) return;
    memo.lastTopic = topicId;
    const state = await getStudyState();
    if (kind === 'term') {
      const next = t.termSessions.find(s => !isSessionDone(state, s)) || t.termSessions[0]; if (!next) return;
      navigate('study', { subId: t.subId, sessionNum: next.sessionNum });
    } else {
      navigate('facts', { subId: t.subId, section: t.factSection, level: 'basic', mode: 'sessions' });
    }
  }
  function bind() {
    document.addEventListener('click', e => {
      const root = e.target.closest('[data-course-window]'); if (!root) return;
      const tab = e.target.closest('[data-cw-tab]'); if (tab) { navigate('course', { courseId: root.dataset.courseWindow, tab: tab.dataset.cwTab }); return; }
      const topic = e.target.closest('[data-cw-topic]'); if (topic && !topic.disabled) { openTopic(root.dataset.courseWindow, topic.dataset.cwTopic, topic.dataset.kind); return; }
      if (e.target.closest('[data-act-back-courses]')) navigate('all-courses');
    });
  }
  return { render, bind, openTopic };
}
