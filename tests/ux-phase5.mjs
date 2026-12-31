// tests/ux-phase5.mjs — فاز ۵ چک‌لیست، موردهای ۴۰ و ۴۱ (رفتاری). مورد ۳۹ در e2e/v65480.py.
import assert from 'node:assert/strict';
import { gradeFromAnswer } from '../core/srs.js';
import { bidiHtml } from '../features/facts-view.js';
import { isolateLatinHtml } from '../content/search.js';
import { DAILY_KNOWLEDGE } from '../data/daily-knowledge.js';

let fail = 0;
const t = (name, fn) => { try { fn(); console.log('  ✓ ' + name); } catch (e) { fail++; console.log('  ✗ ' + name + ' — ' + e.message); } };
const RUN = '<bdi dir="ltr" class="ltr-run">4-MP</bdi>';

console.log('فاز ۵ — موردهای ۴۰ و ۴۱');
t('۴۰: «4-MP» در متن کارت علمی با رقم لاتین است', () => { const s = DAILY_KNOWLEDGE[0].text; assert.ok(s.includes('4-MP') && !s.includes('۴-MP')); });
t('۴۰: کارت و چکیده «4-MP» را یک تکه‌ی چپ‌به‌راست می‌کنند', () => assert.ok(bidiHtml('پادزهر 4-MP است', x => x).includes(RUN)));
t('۴۰: نتایج جستجو هم «4-MP» را یک تکه می‌کند', () => assert.ok(isolateLatinHtml('پادزهر 4-MP است').includes(RUN)));
t('۴۰: بازه‌ی عددی و عدد تنها دست نمی‌خورد', () => assert.equal(bidiHtml('3-4 روز و 10 بار', x => x), '3-4 روز و 10 بار'));
t('۴۱: چندگزینه‌ای، درست و زیر ۳ ثانیه ← خوب (۳)', () => assert.equal(gradeFromAnswer(true, 1000, { multipleChoice: true }), 3));
t('۴۱: تایپی، درست و زیر ۳ ثانیه ← آسان (۴) مثل قبل', () => assert.equal(gradeFromAnswer(true, 1000), 4));
t('۴۱: کند و غلط مثل قبل', () => { const o = { multipleChoice: true }; assert.deepEqual([gradeFromAnswer(true, 5000, o), gradeFromAnswer(true, 9000, o), gradeFromAnswer(false, 1000, o)], [3, 2, 1]); });
if (fail) process.exit(1);
