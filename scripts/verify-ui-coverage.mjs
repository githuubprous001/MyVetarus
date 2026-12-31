#!/usr/bin/env node
import fs from 'node:fs';
import { readApp } from '../tests/lib/source.mjs';   // ۲-ب: app.js + ماژول‌های استخراج‌شده (فهرست صریح)

const read = p => fs.readFileSync(p, 'utf8');
const app = readApp();
const facts = read('features/facts-view.js');
const index = read('index.html');
const walkCss = d => (fs.existsSync(d) ? fs.readdirSync(d, { withFileTypes: true }).flatMap(e => (e.isDirectory() ? walkCss(`${d}/${e.name}`) : e.name.endsWith('.css') ? [`${d}/${e.name}`] : [])) : []);   // مرحله‌ی B: CSS بخش‌های تازه (styles/**) هم دیده شود
const styles = [...['styles.css', 'theme-v62.css', 'theme-v62-complete.css', 'theme-v64.css', 'theme-v646-light.css'].map(f => 'styles/legacy/' + f), ...walkCss('styles').filter(f => !f.startsWith('styles/legacy/'))].map(read).join('\n');
// سه فایل منتقل‌شده از ریشه (V6.5.4.49) مثل قبل بیرون از اسکن‌اند؛ کلاس‌های md-* هنوز CSS ندارند
const uiFiles = fs.readdirSync('ui').filter(f => f.endsWith('.js') && !['a11y.js', 'markdown.js', 'svg-icons.js'].includes(f)).map(f => read('ui/' + f)).join('\n');
const errors = [];

if (!index.includes('styles/legacy/theme-v62-complete.css')) errors.push('index.html does not load styles/legacy/theme-v62-complete.css');
if (!index.includes('styles/legacy/theme-v64.css')) errors.push('index.html does not load styles/legacy/theme-v64.css');
if (!index.includes('styles/legacy/theme-v646-light.css')) errors.push('index.html does not load styles/legacy/theme-v646-light.css');
if (!app.includes('data-view=') || !app.includes('<main class="content')) errors.push('main content route hook is missing');

const expectedRoutes = ['home','all-courses','course','results','profile','goals','facts','study','gate1','gate2','gate3','bidirectional','stories','hard','problem','search','charts','settings','privacy','developer','progress'];
for (const route of expectedRoutes) {
  if (!app.includes(`case '${route}'`) && !app.includes(`case '${route}':`)) errors.push(`route renderer missing: ${route}`);
}

const requiredComponents = [
  'home-hero','home-shortcut','course-card','lesson-tabs','session-circle','term-card',
  'flashcard','flashcard-face','grade-group','fact-card','fact-filters',
  'fact-row','sheet','quiz-view','quiz-question','quiz-option','quiz-progress',
  'summary-grid','story-view','filter-grid','chart-container','v62-chart-svg',
  'progress-block','stat-card','calendar-widget','mastery-overview','settings-group',
  'dev-version','log-viewer','drawer','bottom-tabs','modal','palette','chat-panel',
  'onboarding-step','toast','update-banner'
];
for (const name of requiredComponents) {
  if (!new RegExp(`\\.${name}(?![\\w-])`).test(styles)) errors.push(`required component has no CSS selector: .${name}`);
}

// All static template class names must at least have a base or theme selector.
const template = `${app}\n${facts}\n${uiFiles}`;
const classes = new Set();
for (const match of template.matchAll(/class=["']([^"']+)["']/g)) {
  if (match[1].includes('${')) continue; // dynamic template fragments are validated through the route/component registry
  for (const token of match[1].split(/\s+/)) {
    if (/^[A-Za-z_][\w-]*$/.test(token)) classes.add(token);
  }
}
const declared = new Set([...styles.matchAll(/\.([A-Za-z_][\w-]*)/g)].map(m => m[1]));
for (const name of classes) {
  if (!declared.has(name)) errors.push(`template class has no CSS selector: .${name}`);
}

if (errors.length) {
  console.error(`✗ UI coverage: ${errors.length} issue(s)`);
  for (const error of errors) console.error(`  - ${error}`);
  process.exit(1);
}
console.log(`✓ UI coverage: ${expectedRoutes.length} route families, ${requiredComponents.length} critical components, ${classes.size} static template classes checked`);
