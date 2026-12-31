// ============================================================
// tests/lib/physio1.mjs — فیزیو ۱ از «درس JSON» با همان شکل export قدیمی (برای تست‌ها و agent-eval)
// بخش‌ها: ۱) بارگذاری با loader برنامه  ۲) export های PHYSIO1 و PHYSIO1_FACTS
// ============================================================
import fs from 'node:fs';
import { loadLessonDir } from '../../content/lesson-json.js';
const d = await loadLessonDir('./data/lessons/physio1/', { subId: 'physio1', fetchJson: async u => JSON.parse(fs.readFileSync(new URL('../../' + u, import.meta.url), 'utf8')) });
export const PHYSIO1 = { terms: d.terms, stories: d.stories };
export const PHYSIO1_FACTS = { ...d.factsMeta, facts: d.facts };
