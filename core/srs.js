// ============================================================
// srs.js — Spaced Repetition System (SM-2 inspired)
// Algorithm: SM-2 with ease-factor adjustment
// Grades: 1=Again, 2=Hard, 3=Good, 4=Easy
// - Grade 1: reset reps, short interval (10 min), decrease EF
// - Grade 2-4: increase interval based on EF and current stage
// ============================================================

/**
 * Shape of mastery record:
 * {
 *   ef: number,          // ease factor (1.3 - 2.5+)
 *   reps: number,        // consecutive successful reviews
 *   lapses: number,      // total times forgotten after learning
 *   interval: number,    // current interval in days
 *   stability: number,   // rough memory stability (days)
 *   lastReview: number,  // timestamp of last review
 *   nextReview: number,  // timestamp when due
 *   state: 'new'|'learning'|'review'|'relearning'
 * }
 */

export function initialMastery() {
  return {
    ef: 2.5,
    reps: 0,
    lapses: 0,
    interval: 0,
    stability: 0,
    lastReview: 0,
    nextReview: 0,
    state: 'new'
  };
}

/**
 * Apply a review grade to mastery state.
 * @param {object} mastery - current mastery (or initial)
 * @param {1|2|3|4} grade - 1=Again, 2=Hard, 3=Good, 4=Easy
 * @param {number} now - timestamp (defaults to Date.now())
 * @returns {object} new mastery state
 */
export function applyReview(mastery, grade, now = Date.now()) {
  const m = { ...(mastery || initialMastery()) };

  if (grade === 1) {
    // Failed recall — reset to relearning
    m.lapses++;
    m.reps = 0;
    m.interval = 0;
    m.stability = Math.max(0.1, m.stability * 0.3);
    m.ef = Math.max(1.3, m.ef - 0.2);
    m.state = 'relearning';
    m.nextReview = now + 10 * 60 * 1000; // 10 minutes
  } else {
    // Successful recall — SM-2 EF update
    // Map grade 2→3, 3→4, 4→5 for SM-2 formula
    const sm2q = { 2: 3, 3: 4, 4: 5 }[grade] || 4;
    m.ef = Math.max(
      1.3,
      m.ef + (0.1 - (5 - sm2q) * (0.08 + (5 - sm2q) * 0.02))
    );
    m.reps++;

    if (m.reps === 1) {
      m.interval = 1;
    } else if (m.reps === 2) {
      m.interval = 6;
    } else {
      m.interval = Math.min(365, Math.round(m.interval * m.ef));
    }

    m.stability = m.interval;
    m.state = 'review';
    m.nextReview = now + m.interval * 86400000;
  }

  m.lastReview = now;
  return m;
}

/**
 * تنها معیار «مرور آماده» (اصطلاح و چکیده؛ شمارنده و صف هر دو):
 * کارت روزانه (interval ≥ ۱) از ابتدای روزِ سررسیدش آماده است؛ کارت «فراموشی» (interval = ۰) سرِ ساعتش (۱۰ دقیقه).
 */
export function isDue(mastery, now = Date.now()) {
  if (!mastery || !(mastery.nextReview > 0)) return false;
  const limit = mastery.interval >= 1 ? new Date(now).setHours(23, 59, 59, 999) : now;
  return mastery.nextReview <= limit;
}

/**
 * Convert a quiz/study answer to a grade.
 * @param {boolean} correct
 * @param {number} timeMs - time spent (in ms)
 * @param {{multipleChoice?: boolean}} [opts] - چندگزینه‌ای: ممکن است شانسی باشد؛ سقف «خوب»
 */
export function gradeFromAnswer(correct, timeMs, { multipleChoice = false } = {}) {
  if (!correct) return 1;
  if (timeMs < 3000) return multipleChoice ? 3 : 4;   // fast & correct = easy
  if (timeMs < 8000) return 3;   // normal
  return 2;                      // slow = hard
}

/**
 * Human-readable mastery level.
 * Returns: 'new' | 'learning' | 'consolidated' | 'mastered' | 'relearning'
 */
export function masteryLevel(mastery) {
  if (!mastery) return 'new';
  if (mastery.state === 'relearning') return 'relearning';   // «فراموشی» reps را صفر می‌کند؛ پس این بررسی باید پیش از «جدید» باشد
  if (!mastery.reps) return 'new';
  if (mastery.interval >= 21) return 'mastered';
  if (mastery.interval >= 7) return 'consolidated';
  return 'learning';
}

export const MASTERY_LABELS = {
  new: 'جدید',
  learning: 'در حال یادگیری',
  consolidated: 'تثبیت‌شده',
  mastered: 'مسلط',
  relearning: 'نیاز به مرور'
};