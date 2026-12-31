// ============================================================
// scripts/lib/lessons.mjs — اعتبارسنج «درس JSON» (data/lessons/<subId>/) + کمک‌های دیسک
// مرجع قوانین: docs/PROMPT-LESSON-JSON.md (همان کدهای M/T/F/B زیر در آن توضیح داده شده‌اند).
// اعتبارسنجی دو لایه است: (۱) بررسی خام فایل‌ها با پیام‌های دقیق  (۲) بارگذاری با همان loader برنامه (content/lesson-json.js)
// ============================================================
import fs from 'node:fs';
import path from 'node:path';
import { loadLessonDir, LESSON_SCHEMA, baseOf } from '../../content/lesson-json.js';
import { COURSES } from '../../data/courses.js';

export const ROOT = process.cwd();      // مثل بقیه‌ی اسکریپت‌ها: از ریشه‌ی پروژه اجرا شود (Makefile)

export const TERM_TYPES = ['transparent', 'semi', 'opaque'];
export const FACT_LEVELS = ['basic', 'challenge'];
export const TERM_REQUIRED = ['id', 'en', 'fa', 'type', 'tier', 'definition', 'usage', 'dict', 'factIds'];
export const TERM_OPTIONAL = ['contextMeaning', 'mnemonic', 'abbr', 'aliases', 'faAliases', 'plural', 'variants', 'forms', 'senseLabel', 'moreSenses', 'audit', 'curriculumRole', 'proposedFactIds'];
export const TERM_LEGACY = { facts: 'factIds', linkedFacts: 'factIds', relatedFactIds: 'factIds', factTitles: 'حذف شود (فقط factIds)', section: 'حذف شود (مبحث از فایل مشخص می‌شود)', topic: 'حذف شود (مبحث از فایل مشخص می‌شود)', sources: 'audit.sources' };
export const FACT_REQUIRED = ['id', 'level', 'q', 'a', 'anchor', 'sources'];
export const FACT_OPTIONAL = ['contrast', 'similar', 'children', 'clinical', 'exception', 'species', 'rev', 'reviewStatus', 'hashAliases', 'termOrder'];
export const FACT_FORBIDDEN = {
  terms: 'پیوند فقط سمت اصطلاح (factIds) ذخیره می‌شود', termIds: 'پیوند فقط سمت اصطلاح (factIds) ذخیره می‌شود', termsApproved: 'پیوند فقط سمت اصطلاح ذخیره می‌شود',
  termsProposed: 'پیوند فقط سمت اصطلاح ذخیره می‌شود', section: 'مبحث از فایل مشخص می‌شود', sectionIndex: 'مبحث از فایل مشخص می‌شود', contentHash: 'خودکار محاسبه می‌شود', metaHash: 'خودکار محاسبه می‌شود',
};
const ID_PREFIX = /^[A-Z][A-Z0-9]{0,3}$/;
const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const pad2 = n => String(n).padStart(2, '0');

// courses.js: status ردیف را عوض می‌کند؛ dirOnly=true فایل‌های قدیمی (terms/facts) را برمی‌دارد تا درس JSON جایگزین شود
export function setRowStatus(src, id, status, { dirOnly = false } = {}) {
  const re = new RegExp(`(\\{ id:'${id}'[^\\n]*?)content:\\{[^}]*\\}, status:'\\w+'`);
  const m = src.match(re); if (!m) throw new Error('ردیف درس در courses.js الگوی انتظار را ندارد');
  const content = dirOnly ? `content:{ dir:'./data/lessons/${id}/' }` : src.match(new RegExp(`\\{ id:'${id}'[^\\n]*?(content:\\{[^}]*\\})`))[1];
  return src.replace(re, `$1${content}, status:'${status}'`);
}
export const hasLegacy = sub => !!(sub.content?.terms || sub.content?.facts);

export const subOf = id => COURSES.flatMap(c => c.subs.map(s => ({ ...s, courseId: c.id }))).find(s => s.id === id) || null;
export const allSubs = () => COURSES.flatMap(c => c.subs.map(s => ({ ...s, courseId: c.id })));
export const lessonPath = (sub, root = ROOT) => path.join(root, 'data', 'lessons', sub.id);
export const diskFetchJson = (root = ROOT) => async url => JSON.parse(fs.readFileSync(path.join(root, String(url).replace(/^\.\//, '')), 'utf8'));

// URLهای محتوای یک درس (برای precache/Gate): فقط فایل‌های موجود. قالب قدیمی هم در صورت وجود.
export function contentUrls(sub, root = ROOT) {
  const out = [];
  const c = sub.content || {};
  if (c.dir) {
    const base = baseOf(c.dir), man = path.join(root, base.replace(/^\.\//, ''), 'lesson.json');
    if (fs.existsSync(man)) {
      out.push(base + 'lesson.json');
      try {
        const m = JSON.parse(fs.readFileSync(man, 'utf8'));
        for (const t of m.topics || []) for (const f of [t.terms, t.facts]) if (f && fs.existsSync(path.join(root, base.replace(/^\.\//, ''), f))) out.push(base + f);
        if (m.stories && fs.existsSync(path.join(root, base.replace(/^\.\//, ''), m.stories))) out.push(base + m.stories);
      } catch { /* lesson.json خراب: اعتبارسنج گزارش می‌دهد */ }
    }
  }
  for (const k of ['terms', 'facts']) if (c[k] && fs.existsSync(path.join(root, c[k].replace(/^\.\//, '')))) out.push(c[k]);
  return [...new Set(out)];
}

const isStr = v => typeof v === 'string' && v.trim() !== '';
const isStrArr = v => Array.isArray(v) && v.every(x => typeof x === 'string' && x.trim() !== '');
const readJson = (file, add, code) => {
  try { return JSON.parse(fs.readFileSync(file, 'utf8')); } catch (e) { add('E', code, path.basename(file), `JSON نامعتبر است: ${e.message}`); return null; }
};

// → { id, state:'missing'|'error'|'ok', findings:[{sev,code,file,msg}], summary, lesson? }
export async function checkLesson(sub, { root = ROOT, loadApp = true } = {}) {
  const dir = lessonPath(sub, root);
  const findings = [];
  const add = (sev, code, file, msg) => findings.push({ sev, code, file, msg });
  const manPath = path.join(dir, 'lesson.json');
  if (!fs.existsSync(manPath)) return { id: sub.id, state: 'missing', findings, summary: null };
  const man = readJson(manPath, add, 'M01');
  if (!man) return { id: sub.id, state: 'error', findings, summary: null };

  // ---------- M: مانیفست ----------
  if (man.schema !== LESSON_SCHEMA) add('E', 'M02', 'lesson.json', `schema باید ${LESSON_SCHEMA} باشد`);
  if (man.lesson !== sub.id) add('E', 'M03', 'lesson.json', `lesson باید «${sub.id}» باشد (فعلاً «${man.lesson}»)`);
  const TP = sub.prefix, FP = sub.factPrefix;
  if (man.prefixes?.term !== TP) add('E', 'M04', 'lesson.json', `prefixes.term باید «${TP}» باشد (مطابق courses.js)`);
  if (man.prefixes?.fact !== FP) add('E', 'M04', 'lesson.json', `prefixes.fact باید «${FP}» باشد (مطابق courses.js)`);
  if (!isStr(man.title)) add('E', 'M04', 'lesson.json', 'title (نام فارسی درس) لازم است');
  const topics = Array.isArray(man.topics) ? man.topics : [];
  if (!topics.length) add('E', 'M05', 'lesson.json', 'topics خالی است');
  else if (topics.length < 4 || topics.length > 16) add('W', 'M05', 'lesson.json', `تعداد مبحث ${topics.length} است؛ معمولاً ۴ تا ۱۶ (مثلاً فیزیولوژی ≈ ۹)`);

  const names = new Set(), slugs = new Set();
  const listed = { terms: new Set(), facts: new Set() };
  const termFiles = [], factFiles = [];
  // M10: groups (اختیاری) — هر مبحث دقیقاً در یک گروه؛ گروه‌ها پشت‌سرهم و به ترتیب فایل‌ها
  if (man.groups != null) {
    const slugs = topics.map(t => t.slug), seen = [];
    if (!Array.isArray(man.groups)) add('E', 'M10', 'lesson.json', 'groups باید آرایه باشد');
    else for (const g of man.groups) {
      if (!g.name || !Array.isArray(g.slugs) || !g.slugs.length) add('E', 'M10', 'lesson.json › groups', 'هر گروه name و slugs می‌خواهد');
      for (const x of g.slugs || []) { if (!slugs.includes(x)) add('E', 'M10', 'lesson.json › groups', `slug «${x}» مبحثی با این نام ندارد`); else if (seen.includes(x)) add('E', 'M10', 'lesson.json › groups', `«${x}» در بیش از یک گروه است`); seen.push(x); }
    }
    if (Array.isArray(man.groups) && seen.length === slugs.length && seen.join() !== slugs.join()) add('E', 'M10', 'lesson.json › groups', 'ترتیب مبحث‌ها در گروه‌ها باید همان ترتیب topics باشد (شماره‌ی جلسه‌ها پیوسته بماند)');
    if (Array.isArray(man.groups) && seen.length !== slugs.length) add('W', 'M10', 'lesson.json › groups', 'بعضی مبحث‌ها در هیچ گروهی نیستند؛ جدا نمایش داده می‌شوند');
  }
  topics.forEach((t, i) => {
    const n = i + 1, where = `lesson.json › topics[${i}]`;
    if (t.n != null && t.n !== n) add('E', 'M06', where, `n باید ${n} باشد (ترتیب آرایه = ترتیب نمایش)`);
    if (t.id != null && t.id !== `${sub.id}.s${n}`) add('E', 'M06', where, `id باید «${sub.id}.s${n}» باشد یا حذف شود`);
    if (!isStr(t.name)) add('E', 'M06', where, 'name (نام فارسی مبحث) لازم است');
    else if (names.has(t.name)) add('E', 'M06', where, `نام مبحث تکراری: «${t.name}»`); else names.add(t.name);
    if (!SLUG.test(t.slug || '')) add('E', 'M06', where, `slug باید انگلیسیِ kebab-case باشد (فعلاً «${t.slug}»)`);
    else if (slugs.has(t.slug)) add('E', 'M06', where, `slug تکراری: «${t.slug}»`); else slugs.add(t.slug);
    for (const kind of ['terms', 'facts']) {
      const want = `${kind}/${pad2(n)}-${t.slug}.json`;
      if (t[kind] == null) { add('W', 'B01', where, `این مبحث فایل ${kind === 'terms' ? 'اصطلاحات' : 'چکیده‌ها'} ندارد`); continue; }
      if (t[kind] !== want) add('E', 'M06', where, `${kind} باید «${want}» باشد (شماره‌ی دو رقمی + slug)`);
      listed[kind].add(t[kind]);
      if (!fs.existsSync(path.join(dir, t[kind]))) add('E', 'M07', where, `فایل «${t[kind]}» وجود ندارد`);
      else (kind === 'terms' ? termFiles : factFiles).push({ n, topic: t, rel: t[kind] });
    }
  });
  // فایل‌های بی‌صاحب
  for (const kind of ['terms', 'facts']) {
    const d = path.join(dir, kind);
    if (!fs.existsSync(d)) { add('E', 'M07', kind + '/', `پوشه‌ی ${kind}/ وجود ندارد`); continue; }
    for (const f of fs.readdirSync(d)) if (f.endsWith('.json') && !listed[kind].has(`${kind}/${f}`)) add('W', 'M08', `${kind}/${f}`, 'این فایل در lesson.json فهرست نشده و خوانده نمی‌شود');
  }
  if (man.stories != null) {
    if (!fs.existsSync(path.join(dir, man.stories))) add('E', 'M10', 'lesson.json', `stories «${man.stories}» وجود ندارد`);
  }

  // ---------- T: اصطلاحات ----------
  const termIdRe = new RegExp(sub.termIds === 'legacy' ? `^${TP}-T\\d{3}$` : `^T-${TP}-\\d{3}$`), factIdRe = new RegExp(`^${FP}-\\d{3,4}$`);
  const terms = [], facts = [];
  const termTopic = new Map(), factTopic = new Map();
  for (const { n, topic, rel } of termFiles) {
    const doc = readJson(path.join(dir, rel), add, 'T01'); if (!doc) continue;
    if (doc.schema !== LESSON_SCHEMA || doc.lesson !== sub.id || doc.topic !== `${sub.id}.s${n}` || !Array.isArray(doc.terms))
      add('E', 'T01', rel, `سرفایل باید {schema:${LESSON_SCHEMA}, lesson:"${sub.id}", topic:"${sub.id}.s${n}", terms:[…]} باشد`);
    let seenTier2 = false;
    (doc.terms || []).forEach((t, i) => {
      const w = `${rel} › ${t?.id || `terms[${i}]`}`;
      if (!t || typeof t !== 'object') { add('E', 'T04', w, 'اصطلاح باید شیء باشد'); return; }
      for (const k of TERM_REQUIRED) if (t[k] === undefined) add('E', 'T04', w, `فیلد لازم «${k}» نیست`);
      for (const k of Object.keys(t)) {
        if (TERM_REQUIRED.includes(k) || TERM_OPTIONAL.includes(k)) continue;
        if (TERM_LEGACY[k]) add('E', 'T06', w, `فیلد قدیمی «${k}» → ${TERM_LEGACY[k]}`); else add('W', 'T07', w, `فیلد ناشناخته «${k}»`);
      }
      if (t.id !== undefined && !termIdRe.test(t.id)) add('E', 'T02', w, `شناسه باید ${sub.termIds === 'legacy' ? `${TP}-TNNN` : `T-${TP}-NNN`} باشد (فعلاً «${t.id}»)`);
      if (termTopic.has(t.id)) add('E', 'T03', w, `شناسه‌ی تکراری (قبلاً در «${termTopic.get(t.id)}»)`); else termTopic.set(t.id, rel);
      for (const k of ['en', 'fa', 'definition', 'usage']) if (t[k] !== undefined && !isStr(t[k])) add('E', 'T04', w, `«${k}» باید متن غیرخالی باشد`);
      if (t.type !== undefined && !TERM_TYPES.includes(t.type)) add('E', 'T05', w, `type باید یکی از ${TERM_TYPES.join('|')} باشد`);
      if (t.tier !== undefined && ![1, 2].includes(t.tier)) add('E', 'T05', w, 'tier باید عدد ۱ یا ۲ باشد');
      if (t.dict !== undefined && (typeof t.dict !== 'object' || Array.isArray(t.dict) || Object.values(t.dict).some(v => !isStr(v)))) add('E', 'T04', w, 'dict باید شیء {کلمه: معنی} باشد');
      if (t.factIds !== undefined && !isStrArr(t.factIds)) add('E', 'T08', w, 'factIds باید آرایه‌ای از شناسه‌ی فکت‌ها باشد');
      else for (const fid of t.factIds || []) if (!factIdRe.test(fid)) add('E', 'T08', w, `شناسه‌ی فکت «${fid}» باید ${FP}-NNN باشد`);
      if (t.factIds && new Set(t.factIds).size !== t.factIds.length) add('E', 'T08', w, 'factIds تکراری دارد');
      for (const k of ['aliases', 'faAliases', 'variants', 'forms']) {
        if (Array.isArray(t[k]) && !t[k].length) add('W', 'T15', w, `«${k}» خالی است؛ حذفش کن`);
        else if (t[k] !== undefined && !isStrArr(t[k])) add('E', 'T04', w, `«${k}» باید آرایه‌ی متن باشد`);
      }
      const abbrObj = k => k === 'abbr' && sub.termIds === 'legacy' && isStr(t.abbr?.short) && isStr(t.abbr?.full);
      for (const k of ['contextMeaning', 'mnemonic', 'abbr', 'plural', 'senseLabel']) {
        if (abbrObj(k)) continue;
        if (t[k] === '') add('W', 'T15', w, `«${k}» خالی است؛ فیلد را حذف کن`);
        else if (t[k] !== undefined && !isStr(t[k])) add('E', 'T04', w, `«${k}» اگر هست باید متن غیرخالی باشد (وگرنه حذفش کن)`);
      }
      if (t.contextMeaning !== undefined && t.contextMeaning === t.fa) add('W', 'T12', w, 'contextMeaning همان fa است؛ حذفش کن');
      if (t.definition && t.definition === t.fa) add('W', 'T12', w, 'definition همان fa است؛ تعریف واقعی بنویس');
      if (t.moreSenses !== undefined && (!Array.isArray(t.moreSenses) || t.moreSenses.some(m => !isStr(m?.label) || !isStr(m?.fa)))) add('E', 'T13', w, 'moreSenses باید آرایه‌ی {label, fa, definition?, usage?, contextMeaning?, dict?} باشد');
      if (t.audit !== undefined && (typeof t.audit !== 'object' || Array.isArray(t.audit))) add('E', 'T13', w, 'audit باید شیء باشد');
      else if (t.audit) for (const k of ['topic', 'factIds']) if (t.audit[k] !== undefined) add('W', 'T13', w, `audit.${k} حذف شود (${k === 'topic' ? 'مبحث از فایل مشخص می‌شود' : 'پیوند فقط در factIds خود اصطلاح'})`);
      if (t.tier === 2) seenTier2 = true; else if (t.tier === 1 && seenTier2) add('W', 'T11', w, 'اصطلاح tier ۱ بعد از tier ۲ آمده (در هر مبحث ابتدا tier ۱)');
      terms.push({ ...t, __n: n, __file: rel });
    });
  }
  const enSeen = new Map();
  for (const t of terms) { const k = String(t.en || '').toLowerCase().trim(); if (!k) continue; if (enSeen.has(k)) add('E', 'T14', t.__file, `واژه‌ی انگلیسی «${t.en}» دوبار در درس هست (${enSeen.get(k)} و ${t.id})`); else enSeen.set(k, t.id); }

  // ---------- F: چکیده‌ها ----------
  for (const { n, topic, rel } of factFiles) {
    const doc = readJson(path.join(dir, rel), add, 'F01'); if (!doc) continue;
    if (doc.schema !== LESSON_SCHEMA || doc.lesson !== sub.id || doc.topic !== `${sub.id}.s${n}` || !Array.isArray(doc.facts))
      add('E', 'F01', rel, `سرفایل باید {schema:${LESSON_SCHEMA}, lesson:"${sub.id}", topic:"${sub.id}.s${n}", facts:[…]} باشد`);
    (doc.facts || []).forEach((f, i) => {
      const w = `${rel} › ${f?.id || `facts[${i}]`}`;
      if (!f || typeof f !== 'object') { add('E', 'F04', w, 'فکت باید شیء باشد'); return; }
      for (const k of FACT_REQUIRED) if (f[k] === undefined) add('E', 'F04', w, `فیلد لازم «${k}» نیست`);
      for (const k of Object.keys(f)) {
        if (FACT_REQUIRED.includes(k) || FACT_OPTIONAL.includes(k)) continue;
        if (FACT_FORBIDDEN[k]) add('E', 'F06', w, `فیلد «${k}» ممنوع است: ${FACT_FORBIDDEN[k]}`); else add('W', 'F11', w, `فیلد ناشناخته «${k}»`);
      }
      if (f.id !== undefined && !factIdRe.test(f.id)) add('E', 'F02', w, `شناسه باید ${FP}-NNN باشد (فعلاً «${f.id}»)`);
      if (factTopic.has(f.id)) add('E', 'F03', w, `شناسه‌ی تکراری (قبلاً در «${factTopic.get(f.id)}»)`); else factTopic.set(f.id, rel);
      if (f.level !== undefined && !FACT_LEVELS.includes(f.level)) add('E', 'F05', w, `level باید basic یا challenge باشد`);
      for (const k of ['q', 'a']) if (f[k] !== undefined && !isStr(f[k])) add('E', 'F04', w, `«${k}» باید متن غیرخالی باشد`);
      if (f.anchor !== undefined && typeof f.anchor !== 'string') add('E', 'F04', w, 'anchor باید متن باشد');
      else if (f.anchor !== undefined && !f.anchor.trim()) add('W', 'F04', w, 'anchor (لنگر حافظه) خالی است');
      for (const k of ['sources', 'contrast', 'similar', 'children', 'clinical', 'exception']) if (f[k] !== undefined && !isStrArr(f[k])) add('E', 'F07', w, `«${k}» باید آرایه‌ی متن باشد`);
      if (Array.isArray(f.sources)) {
        if (!f.sources.length) add('E', 'F10', w, 'منبع ندارد (حداقل یک منبع لازم است — مثل قاعده‌ی L04 در md)');
        for (const s of f.sources) if (typeof s === 'string' && !/,\s*ch\.\s*\d+/i.test(s)) add('W', 'L04', w, `${f.id}: منبع ناقص «${s}» (فصل ندارد) — به شکل «Book 13th, ch.4»`);
      }
      facts.push({ ...f, __n: n, __file: rel });
    });
  }

  // ---------- پیوندها و پوشش ----------
  // proposedFactIds باید زیرمجموعه‌ی factIds باشد؛ termOrder باید دقیقاً همان اصطلاح‌های پیوندخورده به آن چکیده باشد
  for (const t of terms) if (t.proposedFactIds !== undefined && (!isStrArr(t.proposedFactIds) || t.proposedFactIds.some(x => !(t.factIds || []).includes(x))))
    add('E', 'T08', `${t.__file} › ${t.id}`, 'proposedFactIds باید آرایه‌ای از همان شناسه‌های factIds باشد');
  for (const f of facts) if (f.termOrder !== undefined) {
    const linked = terms.filter(t => (t.factIds || []).includes(f.id)).map(t => t.id);
    if (!isStrArr(f.termOrder) || f.termOrder.length !== linked.length || linked.some(x => !f.termOrder.includes(x)))
      add('E', 'F07', `${f.__file} › ${f.id}`, `termOrder باید دقیقاً اصطلاح‌های پیوندخورده باشد (${linked.join('، ')})`);
  }
  const factIds = new Set(facts.map(f => f.id));
  const linkedFacts = new Set(); let linkCount = 0, unlinkedTerms = 0;
  for (const t of terms) {
    for (const fid of t.factIds || []) { if (!factIds.has(fid)) add('E', 'T09', `${t.__file} › ${t.id}`, `پیوند به فکت ناموجود «${fid}»`); else { linkedFacts.add(fid); linkCount++; } }
    if (!(t.factIds || []).length) unlinkedTerms++;
    for (const k of ['prereq', 'learnedEarlier']) for (const x of t.audit?.[k] || []) if (typeof x === 'string' && /^T-/.test(x) && !termTopic.has(x)) add('W', 'T13', `${t.__file} › ${t.id}`, `audit.${k}: اصطلاح «${x}» وجود ندارد`);
  }
  const contiguity = (ids, label, rx) => {
    const nums = ids.map(i => +String(i).match(/(\d+)$/)?.[1]).filter(Number.isFinite).sort((a, b) => a - b);
    if (!nums.length) return;
    const miss = []; for (let x = nums[0]; x <= nums[nums.length - 1]; x++) if (!nums.includes(x)) miss.push(x);
    if (miss.length) add('W', label === 'اصطلاح' ? 'T10' : 'F09', 'lesson', `شماره‌های جاافتاده‌ی ${label}: ${miss.slice(0, 12).join('، ')}${miss.length > 12 ? ` … (${miss.length} مورد)` : ''}`);
    if (nums[0] !== 1) add('W', label === 'اصطلاح' ? 'T10' : 'F09', 'lesson', `شماره‌گذاری ${label} از ${nums[0]} شروع شده (انتظار: ۱)`);
  };
  contiguity([...termTopic.keys()], 'اصطلاح'); contiguity([...factTopic.keys()], 'فکت');

  // ---------- B: توازن مبحث‌ها ----------
  topics.forEach((t, i) => {
    const nt = terms.filter(x => x.__n === i + 1).length, nf = facts.filter(x => x.__n === i + 1).length;
    if (!nt && !nf) add('E', 'B01', `lesson.json › topics[${i}]`, `مبحث «${t.name}» نه اصطلاح دارد نه چکیده`);
    else if (!nt || !nf) add('W', 'B01', `lesson.json › topics[${i}]`, `مبحث «${t.name}» ${!nt ? 'اصطلاح' : 'چکیده'} ندارد`);
  });

  // ---------- M09: شمارش‌ها ----------
  const counts = { topics: topics.length, terms: terms.length, facts: facts.length };
  for (const k of Object.keys(counts)) if (man.counts?.[k] !== counts[k]) add('E', 'M09', 'lesson.json', `counts.${k} باید ${counts[k]} باشد (فعلاً ${man.counts?.[k] ?? 'ندارد'})`);
  topics.forEach((t, i) => {
    const c = { terms: terms.filter(x => x.__n === i + 1).length, facts: facts.filter(x => x.__n === i + 1).length };
    if (t.counts && (t.counts.terms !== c.terms || t.counts.facts !== c.facts)) add('E', 'M09', `lesson.json › topics[${i}]`, `counts مبحث باید {terms:${c.terms}, facts:${c.facts}} باشد`);
  });

  // ---------- X: همان loader برنامه ----------
  let lesson = null;
  if (loadApp && !findings.some(f => f.sev === 'E' && /^(M0[1-7]|T01|F01)$/.test(f.code))) {
    try { lesson = await loadLessonDir(`./data/lessons/${sub.id}/`, { fetchJson: diskFetchJson(root), subId: sub.id }); }
    catch (e) { add('E', 'X01', 'loader', `loader برنامه این درس را نخواند: ${e.message}`); }
  }

  const lv = k => facts.filter(f => f.level === k).length;
  const summary = {
    topics: topics.length, terms: terms.length, facts: facts.length, tier1: terms.filter(t => t.tier === 1).length, tier2: terms.filter(t => t.tier === 2).length,
    basic: lv('basic'), challenge: lv('challenge'), links: linkCount, termsWithoutFacts: unlinkedTerms, factsWithoutTerms: facts.length - linkedFacts.size,
    perTopic: topics.map((t, i) => ({ n: i + 1, name: t.name, terms: terms.filter(x => x.__n === i + 1).length, facts: facts.filter(x => x.__n === i + 1).length })),
  };
  const state = findings.some(f => f.sev === 'E') ? 'error' : 'ok';
  return { id: sub.id, state, findings, summary, lesson };
}

// گزارش هم‌شکل با reports/<sub>.lint.json (Readiness Gate همان را می‌خواند)
export function lintReport(sub, res) {
  const pick = sev => res.findings.filter(f => f.sev === sev).map(f => ({ code: f.code, file: f.file, msg: f.msg }));
  return { subId: sub.id, prefix: sub.factPrefix, format: 'lesson-json', counts: res.summary || {}, errors: pick('E'), warnings: pick('W'), changes: [] };
}
