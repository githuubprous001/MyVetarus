// ============================================================
// content/catalog.js — فهرست محتوای کل برنامه (همه‌ی درس‌های قابل‌نمایش) برای کارت درس، آمار، جستجو و پنجره‌ی درس
// ماژول خالص: fileExists/importer/fetchJson از بیرون می‌آید؛ بدون DOM و Dexie. نتیجه کش می‌شود (invalidate برای محتوای تازه).
// ============================================================
import { visibleCourses, loadLessonContent } from './loader.js';
import { buildCourseTopics } from './topics.js';

export function createCatalog({ courses, fileExists, importer, fetchJson, dev = false, getCurriculum = () => 'default' }) {
  let lessonsP = null, modelsP = null, curKey = null;
  const visible = () => visibleCourses(courses, { dev });

  async function lessons() {
    if (!lessonsP) lessonsP = (async () => {
      // درس‌ها هم‌زمان بارگذاری می‌شوند (با ۲۰ درس، انتظار پشت‌سرهم شروع برنامه را کند می‌کرد)؛ ترتیب Map همان ترتیب courses.js می‌ماند
      const subs = visible().flatMap(c => c.subs);
      const loaded = await Promise.all(subs.map(async sub => {
        try { const l = await loadLessonContent(sub, { fileExists, importer, fetchJson }); l.name = sub.name; l.subId = sub.id; return [sub.id, l]; }
        catch (e) { if (e.code !== 'empty' && e.message !== 'empty') console.warn('catalog: load failed', sub.id, e); return null; }
      }));
      return new Map(loaded.filter(Boolean));
    })();
    return lessonsP;
  }
  async function models() {
    const cur = getCurriculum();
    if (!modelsP || curKey !== cur) { curKey = cur; modelsP = (async () => {
      const ls = await lessons(); const out = [];
      for (const c of visible()) { if (!c.subs.some(s => ls.has(s.id))) continue; const m = buildCourseTopics(c, ls, { curriculum: cur }); m.course = c; out.push(m); }
      return out;
    })(); }
    return modelsP;
  }
  return {
    lessons, models,
    async model(courseId) { return (await models()).find(m => m.courseId === courseId) || null; },
    invalidate() { lessonsP = null; modelsP = null; },
  };
}
