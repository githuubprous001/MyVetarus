// مرجع تست e2e V6.5.4.11: درس ← مبحث ← جلسه‌های اصطلاحِ واقعی از محتوای پروژه (همان مدلی که برنامه می‌سازد) → JSON در stdout
import fs from 'node:fs'; import path from 'node:path'; import { pathToFileURL } from 'node:url';
import { COURSES } from '../../data/courses.js';
import { createCatalog } from '../../content/catalog.js';
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '../..') + '/';
const cat = createCatalog({ courses: COURSES, fileExists: async p => fs.existsSync(root + p), importer: p => import(pathToFileURL(root + p).href), fetchJson: async p => JSON.parse(fs.readFileSync(root + p, 'utf8')) });
const out = (await cat.models()).map(m => ({ courseId: m.courseId, name: m.course.name,
  topics: m.topics.filter(t => t.termSessions.length).map(t => ({ id: t.id, name: t.name, subId: t.subId, sessions: t.termSessions.map(s => s.sessionNum) })) })).filter(c => c.topics.length);
console.log(JSON.stringify(out));
