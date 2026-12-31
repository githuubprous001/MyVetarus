فایل زیر را با نام CHANGELOG.md (یا هر نام دلخواه دیگری مثل CHANGELOG-v4.md) در ریشه پروژه ذخیره کن. عنوانش فارسی است ولی محتوا انگلیسی و مرتب.

```markdown
# گزارش تغییرات نسخه ۴ — Changelog v4

> **Version:** 2.2.0  
> **Codename:** "Reliability & Retention"  
> **Release Date:** 2026-10-26  
> **Phases Included:** P1 (Critical bug fixes), P2 (Mobile & Accessibility), P3 (Spaced Repetition)  
> **Status:** Ready for testing  
> **Migration:** Automatic (from v3)  
> **Breaking Changes:** None

---

## Executive Summary

Version 4 is a major stability, accessibility, and learning-quality upgrade to the VET learning platform. It fixes several critical data-integrity bugs, modernizes mobile navigation, introduces a full SM-2 spaced repetition system, and redesigns the progress page to separate activity from mastery.

The release covers three coordinated workstreams:

| Phase | Focus | Impact |
|---|---|---|
| Phase 1 | P0 bug fixes + theme correctness | Data integrity, contrast, offline reliability |
| Phase 2 | Mobile UX + Accessibility | Bottom tabs, focus management, ARIA |
| Phase 3 | Spaced Repetition (SM-2) | Due queue, grading, mastery tracking |

**Total changes:** 2 new files, 5 modified files, ~800 lines changed in `app.js`, ~200 in `styles.css`.

---

## Table of Contents

1. Breaking Changes
2. New Files
3. Modified Files
4. Database Migration
5. Bug Fixes (Detailed)
6. New Features
7. Design System Changes
8. Accessibility Improvements
9. Service Worker & Offline
10. Testing Checklist
11. Rollback Instructions
12. Known Limitations
13. Files Summary

---

## Breaking Changes

**None.** All existing user data is preserved. The database schema is extended (not replaced) via Dexie's `.upgrade()` hook. Existing `states`, `sessions`, `answers`, `sessionProgress`, and `activity` tables are untouched.

---

## New Files

### 1. `srs.js` — Spaced Repetition Algorithm

A standalone SM-2-inspired algorithm module. No external dependencies.

**Exports:**

| Function | Purpose |
|---|---|
| `initialMastery()` | Returns a fresh mastery record |
| `applyReview(mastery, grade, now)` | Applies a grade and returns updated state |
| `isDue(mastery, now)` | Checks if a term is due for review |
| `gradeFromAnswer(correct, timeMs)` | Converts quiz answer → grade (1-4) |
| `masteryLevel(mastery)` | Returns human-readable level |
| `MASTERY_LABELS` | Persian labels for each level |

**Grades:** 1=Again, 2=Hard, 3=Good, 4=Easy

**Behavior:**
- Grade 1 (Again): resets reps, interval→0, next review in 10 min, EF decreases
- Grades 2-4: SM-2 formula, interval grows based on EF
- EF clamped to minimum 1.3

**Mastery states:**
- `new` — never reviewed
- `learning` — interval < 7 days
- `consolidated` — interval 7-20 days
- `mastered` — interval ≥ 21 days
- `relearning` — failed recall

### 2. `a11y.js` — Focus Management

A reusable focus trap utility. Replaces the old `trapFocus()`/`releaseFocus()` functions.

**Export:** `createFocusTrap(container, opts)`

**Features:**
- Tab cycles only inside the container
- Shift+Tab cycles backward
- `inert` attribute added to `#app` to block background
- Focus restored to previously-focused element on release
- Handles case where focus escapes via click outside

---

## Modified Files

### 1. `app.js` (v2.1.1 → v2.2.0)

The largest change. New imports, new state fields, and ~30 modified functions.

#### New imports

```javascript
import { applyReview, initialMastery, isDue, gradeFromAnswer, masteryLevel, MASTERY_LABELS } from './srs.js';
import { createFocusTrap } from './a11y.js';
```

New constants

```javascript
const STUDY_ACTIVITY_TYPES = new Set([
  'term_reviewed', 'session_viewed', 'session_start', 'session_end', 'term_graded'
]);
```

New appState fields

```javascript
randomQueue: null,
randomQueueSubId: null,
studySessionEnded: false,
sessionReviewedTerms: null,
sessionViewedLogged: false,
```

Database schema (new table)

```javascript
db.version(4).stores({
  // ... existing tables preserved ...
  mastery: 'key, subId, termEn, nextReview, state, stability'
}).upgrade(async tx => {
  // Migrate existing viewed=true states into mastery records
});
```

Modified functions — summary

Function Change
markTermViewed Now updates lastReview on every call, increments reviewCount once per session
computeStreak Uses localDateStr() instead of toISOString(), only counts study activities
getActiveDays Same as above
termsOfSession 'random' is now stable per-sub (uses appState.randomQueue)
nextCard On last card, sets studySessionEnded=true instead of doing nothing
handleAnswer MCQ now shows only selected-vs-correct; adds inline mastery update
finalizeSession Iterates all answers and updates mastery
handleRouteChange Confirms before cancelling active quiz on navigation
renderProgress Complete rewrite: Activity / Performance / Mastery sections
renderSettings Adds daily goals block (reviews, minutes, new cards)
renderDrawer Accordions are <button> with aria-expanded + aria-controls
renderHome Adds due-queue card when reviews are due
renderFlashcardActions Replaces single "next" with 4 grade buttons when flipped
bindFlashcardEvents Handles [data-grade] clicks
bindSessionBarEvents Resets random queue on random button click
setDrawerOpen Integrates createFocusTrap
render() Adds renderBottomNav()

New functions

Function Purpose
getMastery(subId, termEn) Fetch mastery record
putMastery(subId, termEn, m) Save mastery record
getAllMastery(subId) Fetch all mastery for a sub
getDueTerms(subId) Terms due for review
countDueToday(subId) Count of due reviews
localDateStr(ts) Local date as YYYY-MM-DD
renderStudyEndScreen(terms, stateMap) End-of-session summary
applyGradeAndAdvance(grade) Apply grade + move to next card
startReviewQueue() Start due-review session
renderBottomNav() Mobile bottom tabs
openModalWithFocus(overlay) New modal helper with trap
closeModal() New modal close with release

Removed functions

Function Reason
trapFocus(container) Replaced by createFocusTrap
releaseFocus() Replaced by trap release function

2. styles.css

Design tokens

· Added --bg-rgb (both dark and light themes) for valid rgba() usage
· Light theme --accent: #10b981 → #047857 (WCAG AA: ~4.95:1 on white)
· Light theme --accent-hover: → #065f46
· Light theme --accent-soft/--accent-border: updated to match new accent
· Light theme --grad-accent: #047857 → #0369a1 (was #10b981 → #0ea5e9)

Fixed

· .topbar background: rgba(var(--bg), 0.85) (invalid) → rgba(var(--bg-rgb), 0.85)
· @media (max-width: 600px) .content padding-bottom: 100px → calc(80px + env(safe-area-inset-bottom))

Touch targets (44x44 minimum)

· .topbar-btn: 42x42 → 44x44
· .chat-header-btn: 30x30 → 44x44
· .update-banner-dismiss: 28x28 → 44x44
· .term-pronounce: 32x32 → 44x44

New blocks

· .bottom-tabs and .bottom-tabs__item (visible ≤899px)
· .due-queue-card (home page)
· .grade-group and .grade-btn (+ .grade-again, .grade-hard, .grade-good, .grade-easy)
· .progress-v3, .progress-block, .mastery-bar, .mastery-segment, .mastery-legend, .mastery-dot, .mastery-summary

Focus mode

· body.focus-mode .bottom-tabs now hides bottom tabs

3. sw.js (v4 → v5)

· CACHE_VERSION: v4 → v5 (forces cache refresh for existing users)
· PRECACHE adds ./srs.js and ./a11y.js
· staleWhileRevalidate() rewritten:
  · Before: return cached || networkPromise — networkPromise is a Promise, always truthy, so returned even when network fails
  · After: if (cached) return cached; const network = await networkPromise; return network || new Response('', {status: 504})
· /data/ path detection:
  · Before: url.pathname.startsWith('/data/') — breaks under subpath
  · After: /\/data\/[^/]+\.js$/i.test(url.pathname) — works under any subpath

4. index.html

· <meta name="theme-color" content="#7c5cff"> → content="#059669" (matches brand accent)

5. manifest.json

· "theme_color": "#7c5cff" → "#059669"
· "background_color": "#0f1115" → "#070b14" (matches --bg)

---

Database Migration

Automatic migration from v3

On first load of v2.2.0, Dexie runs db.version(4).upgrade():

1. Reads all records from states where viewed === true
2. For each, creates a mastery record with:
   · reps = 1, interval = 1, stability = 1
   · lastReview = existing lastReview (or now)
   · nextReview = lastReview + 1 day
   · state = 'learning'
3. Existing states, sessions, answers, sessionProgress, activity are not touched

What this means for the user

· No data loss
· Existing "viewed" terms appear in the due queue tomorrow
· Old gate field is preserved but no longer primary signal
· New mastery records start conservative; accuracy improves over time

Export/Import

· exportJSON() now includes mastery table
· importJSON() writes to mastery if present
· Version field bumped from 3 to 4
· Backward compatible: importing an old v3 JSON works (mastery table just stays empty until first review)

---

Bug Fixes (Detailed)

P0-1: Re-review counting

Before: markTermViewed() returned early if state.viewed === true. So a user could review the same card 100 times and the daily counter never moved.

After: Always updates lastReview and increments reviewCount once per session (tracked in appState.sessionReviewedTerms).

P0-2: Streak accuracy

Before: computeStreak() used toISOString() (UTC) and counted any activity including app_open, lesson_open, etc.

After: Uses localDateStr() (browser local time). Only counts STUDY_ACTIVITY_TYPES (review, session start/end, grade). Also handles "yesterday counts if today has no study" correctly.

P0-3: Random queue stability

Before: termsOfSession('random') called shuffle() on every invocation, so the current card could change mid-session.

After: Queue is cached in appState.randomQueue + appState.randomQueueSubId. Only reshuffled when user clicks the random button.

P0-4: End-of-session button

Before: nextCard() only advanced if currentCardIndex < length - 1. On the last card, the "پایان جلسه" button did nothing.

After: On last card, nextCard() sets appState.studySessionEnded = true and render() shows renderStudyEndScreen().

P0-5: MCQ feedback

Before: All non-correct options got .wrong class, so user saw multiple red options even when they answered correctly.

After: Only the selected option gets .wrong (if wrong). The correct option always gets .correct. Other options stay neutral.

P0-6: Silent quiz cancellation

Before: handleRouteChange() silently cancelled active quiz when user pressed back. All in-progress answers were deleted.

After: Prompts user with confirm(). If user cancels, history.replaceState restores quiz URL. If user confirms, finalizeSession() saves results before clearing.

P1-1: Invalid CSS

Before: background: rgba(var(--bg), 0.85) — --bg is hex, so this declaration is invalid. Header had no background.

After: background: rgba(var(--bg-rgb), 0.85) with --bg-rgb: 7, 11, 20.

P1-2: Service worker stale-while-revalidate

Before: return cached || networkPromise — networkPromise is a Promise (always truthy), so if cache was empty and network failed, a Promise was returned instead of a Response.

After: await the network promise and fall back to Response('', {status: 504}).

P1-3: Subpath data detection

Before: url.pathname.startsWith('/data/') — fails when deployed at /vet/data/....

After: regex /\/data\/[^/]+\.js$/i matches any subpath.

---

New Features

Spaced Repetition (SM-2)

· Every reviewed term gets a mastery record
· Each grade (quiz answer or manual flashcard grade) updates the record
· Due terms appear on home page
· "Start review" card launches a focused review session
· Review sessions don't count toward session progress (they're supplementary)

Flashcard Grading

When a card is flipped, 4 buttons appear:

Button Grade Next review
۱ · فراموش 1 (Again) 10 minutes
۲ · سخت 2 (Hard) SM-2 with q=3
۳ · خوب 3 (Good) SM-2 with q=4
۴ · آسان 4 (Easy) SM-2 with q=5

Progress Page Redesign

Now split into three sections:

1. Activity — streak, active days, due count, achievements, calendar
2. Performance — accuracy, total answers, correct/wrong
3. Mastery — 5-segment bar (new / learning / consolidated / mastered / relearning), percentage in long-term memory

Mobile Bottom Navigation

Visible ≤899px. Hides during quiz and focus mode. 5 items:

1. خانه (Home)
2. درس‌ها (Courses)
3. مطالعه (Study)
4. پیشرفت (Progress)
5. بیشتر (More → Settings)

Daily Goals

Three configurable numbers in Settings:

· Reviews per day (default 10)
· Study minutes per day (default 15)
· New cards per session (default 10)

Used for the daily goal card on home page.

---

Design System Changes

Contrast fixes (WCAG AA)

Element Before After Ratio
Light theme accent on white #10b981 #047857 2.54:1 → 4.95:1
Light theme accent on bg #10b981 #047857 2.42:1 → 4.72:1
Gradient end (light) #0ea5e9 #0369a1 2.77:1 → 5.93:1

Touch targets (44x44 minimum)

All interactive controls on mobile now meet the 44x44 CSS px minimum recommended by WCAG 2.2. This includes icon buttons that were previously 28-32px.

Color harmony

· theme-color in HTML/manifest: #7c5cff (purple) → #059669 (brand green)
· background_color in manifest: #0f1115 → #070b14 (matches app background)

---

Accessibility Improvements

Screen reader

· Accordions use <button> with aria-expanded and aria-controls
· Drawer links have aria-current="page" when active
· Bottom tabs have aria-current="page" when active

Keyboard navigation

· All interactive elements reachable via Tab
· Escape priority: palette > modal > chat > drawer
· Focus trap prevents focus from escaping modal/drawer
· Focus restored on close

Focus visibility

· :focus-visible outlines on all controls
· Focus state preserved through re-renders (via trap)

Background blocking

· When modal/drawer open, #app gets inert attribute
· Prevents tab/click into background content
· Screen readers skip background

---

Service Worker & Offline

Cache version bump

· CACHE_VERSION: v4 → v5
· Old v4 caches automatically deleted on activate

New precache entries

· ./srs.js
· ./a11y.js

Fixed strategies

· staleWhileRevalidate: no longer returns Promise as Response
· Data files detected by regex (subpath-safe)
· Network failures return valid 504 Response

Manual offline prep

prepareOffline() includes the two new files in its CORE list.

---

Testing Checklist

Data integrity

☐ Existing user data loads without errors
☐ mastery table appears in IndexedDB
☐ Viewed terms have mastery records after upgrade
☐ Export JSON includes mastery array
☐ Import JSON restores mastery if present

Review flow

☐ Home shows due queue when reviews are due
☐ Click due queue → focused review session starts
☐ Flip card → 4 grade buttons appear
☐ Grade 1 (Again) → next review in ~10 min
☐ Grade 3 (Good) → next review in 1-6 days
☐ Progress page shows updated mastery bar

Quiz flow

☐ MCQ correct answer: only correct option is green
☐ MCQ wrong answer: selected option red, correct option green, others neutral
☐ After session ends, mastery updated in DB
☐ Back button on active quiz shows confirmation

Session end

☐ Last card → "پایان جلسه" finishes and shows end screen
☐ Restart button resets to card 1
☐ Home button returns to home

Mobile

☐ Bottom tabs visible ≤899px
☐ Bottom tabs hidden during quiz
☐ Bottom tabs hidden in focus mode
☐ "مطالعه" tab without lesson → redirects to courses

Accessibility

☐ Tab through modal, focus stays inside
☐ Escape on modal closes it
☐ Escape on chat closes it
☐ Escape on drawer closes it
☐ Escape on palette closes it
☐ Screen reader announces accordion state

Offline

☐ After first load, app works offline
☐ Downloaded lesson accessible offline
☐ New files (srs.js, a11y.js) cached

---

Rollback Instructions

If v2.2.0 causes issues, you can roll back to v2.1.1:

1. Keep a copy of the current app.js, styles.css, sw.js, index.html, manifest.json
2. Delete srs.js and a11y.js
3. Restore old files
4. In DevTools → Application → Storage → Clear site data
5. Reload

Note: Rolling back will leave the mastery table in IndexedDB unused. That's fine — it doesn't interfere with v2.1.1 behavior. If you want to remove it, delete the VetLearningDB and re-import an export from v2.1.1.

---

Known Limitations

· The gate field on states is still updated for legacy compatibility, but mastery is now the primary signal
· Mastery on quiz answers uses timeSpentMs which includes reading time; may grade slower than ideal
· No manual mastery override (e.g., "I know this well, skip ahead")
· Due queue on home only counts today; terms due tomorrow don't appear until tomorrow
· Bottom nav is 5 items max; adding more requires overflow menu
· The migration is one-shot; re-running doesn't merge new data (intentional)

---

Files Summary

New

File Lines Purpose
srs.js ~110 SM-2 spaced repetition
a11y.js ~90 Focus trap utility

Modified

File Lines changed (est.) Purpose
app.js ~800 All three phases
styles.css ~200 Theme, touch targets, new components
sw.js ~25 Cache + strategy fixes
index.html 1 theme-color
manifest.json 2 theme_color, background_color

Unchanged

router.js, markdown.js, svg-icons.js, server.py, data/* — no changes needed.

---

Credits

· SM-2 algorithm: SuperMemo 2 (Wozniak, 1987)
· WCAG 2.2 contrast guidance: W3C
· Focus trap pattern: adapted from common web a11y patterns

---

End of changelog

```

---

این فایل خلاصه‌ی کاملی از تمام تغییرات نسخه ۴ است. جای پیشنهادی برای ذخیره: ریشه پروژه، کنار `app.js` و `srs.js`. اگر پروژه گیت داری، می‌تونی `git tag v2.2.0` هم بزنی و همین فایل رو به release notes تبدیل کنی.

بعد از این که فایل رو ذخیره کردی، اگر خواستی می‌تونیم بریم سراغ فاز ۴ (تمایز دامپزشکی) یا اول تست کامل این نسخه رو انجام بدیم. کدوم رو ترجیح می‌دی؟