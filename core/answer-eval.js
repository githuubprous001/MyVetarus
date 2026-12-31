// ============================================================
// core/answer-eval.js — ارزیابی دقیق پاسخ متنی گیت ۲، گیت ۳ و دوطرفه (بخش ۱۰)
// قاعده: correct فقط وقتی true است که پاسخ پس از «نرمال‌سازی فنی مجاز» دقیقاً با یکی از
// پاسخ‌های پذیرفته‌شده برابر باشد. هیچ fuzzy matching برای قبول‌کردن وجود ندارد.
// شباهت نوشتاری (similarity) فقط اطلاعات تشخیصی است و معیار قبولی نیست.
// ============================================================

// نرمال‌سازی مجاز: Unicode NFC، حذف فاصله‌ی ابتدا/انتها، فاصله‌های تکراری، نویسه‌های معادل فارسی/عربی،
// نیم‌فاصله ≡ فاصله، علائم جهت‌نما، کشیده، و حروف کوچک لاتین. حروف، کلمات و ترتیب تغییر نمی‌کنند.
export function normalizeAnswer(s) {
  return String(s ?? '')
    .normalize('NFC')
    .replace(/[\u200e\u200f\u202a-\u202e\u2066-\u2069\ufeff]/g, '')   // علائم جهت/BOM
    .replace(/\u0640/g, '')                                           // کشیده
    .replace(/[\u064b-\u065f\u0670]/g, '')                           // اعراب
    .replace(/ي|ى/g, 'ی').replace(/ك/g, 'ک').replace(/ۀ/g, 'ه')
    .replace(/[۰-۹]/g, d => '۰۱۲۳۴۵۶۷۸۹'.indexOf(d)).replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d))
    .replace(/[\u200c\u00a0]/g, ' ')                                  // نیم‌فاصله و NBSP ≡ فاصله
    .replace(/\s+/g, ' ').trim()
    .toLowerCase();
}

// فاصله‌ی ویرایشی (فقط برای نمایش شباهت تشخیصی)
function lev(a, b) {
  if (a === b) return 0; if (!a) return b.length; if (!b) return a.length;
  let prev = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const cur = [i];
    for (let j = 1; j <= b.length; j++) cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    prev = cur;
  }
  return prev[b.length];
}
export function similarityPercent(a, b) {
  const x = normalizeAnswer(a), y = normalizeAnswer(b); const m = Math.max(x.length, y.length);
  return m ? Math.round((1 - lev(x, y) / m) * 1000) / 10 : 100;
}

// accepted: پاسخ اصلی + فقط پاسخ‌های جایگزینی که در خود داده‌ی سؤال صریحاً «پذیرفته‌شده» تعریف شده‌اند
export function evaluateAnswer(input, accepted) {
  const list = (Array.isArray(accepted) ? accepted : [accepted]).filter(x => x !== null && x !== undefined && String(x).trim() !== '');
  const raw = String(input ?? ''); const normalized = normalizeAnswer(raw);
  const norms = list.map(normalizeAnswer);
  const idx = normalized ? norms.indexOf(normalized) : -1;
  const correct = idx >= 0;
  const best = list.length ? Math.max(...list.map(a => similarityPercent(raw, a))) : 0;
  return { correct, raw, normalized, matched: correct ? list[idx] : null, similarity: correct ? 100 : Math.min(best, 99.9) };
}

// پاسخ‌های پذیرفته‌شده‌ی یک اصطلاح؛ aliases عمداً خودکار پذیرفته نمی‌شوند (سیستم مترادف حدس نمی‌زند)
export const acceptedFor = (term, field) => {
  const main = field === 'fa' ? term.fa : term.en;
  const extra = field === 'fa' ? term.acceptedFa : term.acceptedEn;
  return [main, ...(Array.isArray(extra) ? extra : [])];
};
