#!/usr/bin/env node
// build-manifest.mjs — data/content-manifest.js از خروجی Lint + شمارش‌ها (E1, E4, E12)
// وضعیت «ready» = همه‌ی releasePolicy.required برقرار و Lint بدون خطا. اعتبار علمی نشان جدا است، نه پله.
import fs from 'node:fs';
const imp = p => import('file://' + fs.realpathSync(p));
const { COURSES } = await imp('data/courses.js');
const code = f => new URL('../' + f, import.meta.url).href;
const { loadLessonDir } = await import(code('content/lesson-json.js'));
const { diskFetchJson, lessonPath } = await import(code('scripts/lib/lessons.mjs'));
// سیاست پیش‌فرض همه‌ی درس‌های غیرمخفی (قبلاً فقط physio1)
const DEFAULT_POLICY = { required: { facts: true, terms: true, media: false, stories: false }, sensitiveFactsRequire: 'none', defaultReviewStatus: 'self_reviewed' };
const out = {};
for (const sub of COURSES.flatMap(c => c.subs)) {
  if ((sub.status || 'ready') === 'hidden') continue;
  const pol = DEFAULT_POLICY, sid = sub.id;
  let terms = [], stories = [], facts = [], incompleteSources = 0;
  if (sub.content?.dir && !sub.content.terms && !sub.content.facts && fs.existsSync(`${lessonPath(sub)}/lesson.json`)) {
    const d = await loadLessonDir(`./data/lessons/${sid}/`, { fetchJson: diskFetchJson(), subId: sid });
    terms = d.terms; stories = d.stories; facts = d.facts; incompleteSources = d.factsMeta.counts.incompleteSources;
  } else if (sub.content?.facts || sub.content?.terms) {
    if (sub.content.facts) { const f = Object.values(await imp(sub.content.facts))[0]; facts = f.facts; incompleteSources = f.counts.incompleteSources; }
    if (sub.content.terms) { const l = Object.values(await imp(sub.content.terms))[0]; terms = l.terms; stories = l.stories || []; }
  }
  const lintPath = `reports/${sid}.lint.json`;
  const lint = fs.existsSync(lintPath) ? JSON.parse(fs.readFileSync(lintPath, 'utf8')) : null;
  const counts = { facts: facts.length, terms: terms.length, stories: stories.length };
  const have = { facts: counts.facts > 0, terms: counts.terms > 0, media: false, stories: counts.stories > 0 };
  const missing = Object.entries(pol.required).filter(([k, need]) => need && !have[k]).map(([k]) => k);
  if (!lint) missing.push('lint');
  const lintGreen = !!lint && lint.errors.length === 0;
  out[sid] = {
    schemaVersion: 1,
    status: missing.length === 0 && lintGreen ? 'ready' : 'hidden',
    ...(missing.length ? { missing } : {}),
    capabilities: { facts: have.facts, terms: have.terms, stories: have.stories, media: 'not_applicable_yet', advancedCards: false },
    review: {
      defaultReviewStatus: pol.defaultReviewStatus, expertReviewed: false,
      sourcesVerified: incompleteSources === 0,        // ← محاسبه می‌شود، دستی true نمی‌شود
      incompleteSources,
    },
    curriculumEvidence: { votes: 0, lastUpdated: null },
    releasePolicy: { required: pol.required, sensitiveFactsRequire: pol.sensitiveFactsRequire },
    counts,
    lint: { errors: lint?.errors.length ?? null, warnings: lint?.warnings.length ?? null },
  };
}
fs.writeFileSync('data/content-manifest.js', `// ⚠️ تولیدشده توسط scripts/build-manifest.mjs\nexport const CONTENT_MANIFEST = ${JSON.stringify(out, null, 1)};\n`);
console.log(JSON.stringify(out, null, 1));
