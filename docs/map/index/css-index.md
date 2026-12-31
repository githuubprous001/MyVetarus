ساخته‌شده با make index؛ دستی ویرایش نشود

# css-index — فهرست CSS بر پایه‌ی ماژول و پیشوند کلاس
> ترتیب بارگذاری (index.html؛ بعدی روی قبلی غلبه می‌کند): fonts/fonts.css (2 خط) ← styles/legacy/styles.css (1171 خط) ← styles/legacy/theme-v62.css (357 خط) ← styles/legacy/theme-v62-complete.css (541 خط) ← styles/legacy/theme-v64.css (1474 خط) ← styles/legacy/theme-v646-light.css (648 خط) ← styles/tokens.css (17 خط) ← styles/features/profile.css (19 خط).
> 2195 قاعده و 645 کلاسِ «موضوع» (کلاسِ آخرین بخشِ انتخاب‌گر که کلاس دارد؛ مثلاً در `.a .b svg` کلاس b). محل دقیق یک کلاس: `make css-find CLASS=نام`؛ متغیرها: css-tokens.md.
> بخش ۱ = کلاسی که فقط یک ماژول `features/` آن را لفظی در رشته‌های JS دارد؛ بخش ۲ = همین برای فایل‌های دیگر (app.js، ui/…)؛ بخش ۳ = کلاسِ مشترک بین چند فایل یا بدون کاربرد لفظی در JS (مثلاً نام‌سازی پویا) به تفکیک پیشوند (بخش پیش از اولین «-»)؛ بخش ۴ = قاعده‌ی بی‌کلاس.
> بازه‌ی `a-b` = از خط a تا b؛ بلوک‌های پیوسته (بدون قاعده‌ی دیگری در میان) ادغام شده‌اند؛ `[…]` = داخل @media/@supports. یک قاعده با چند کلاسِ موضوع در چند گروه می‌آید.

## ۱) ماژول‌های features/ (کلاس‌های اختصاصی)

### features/ai-chat.js — 16 کلاس، 73 قاعده
کلاس‌ها: bot, chat-empty, chat-empty-icon, chat-header, chat-header-btn, chat-input-area, chat-messages, chat-msg, chat-quick, chat-setup-body, chat-setup-desc, chat-setup-icon, chat-setup-title, chat-title, chat-toggle-row, connected
پیشوندها: chat-(14)
- styles/legacy/styles.css: 820, 845-846, 848-866, 869-888
- styles/legacy/theme-v62.css: 287
- styles/legacy/theme-v62-complete.css: 158-169, 281, 449-465
- styles/legacy/theme-v646-light.css: 225-236, 245-246, 564-571, 577-586

### features/all-courses.js — 13 کلاس، 39 قاعده
کلاس‌ها: cc-badge, cc-d2, cc-d3, cc-kind, cc-ph-all, cc-ph-fact, cc-ph-term, cc-phase, cc-phases, cc-stats, cc-stats-kind, cc-top, course-card-name
پیشوندها: cc-(12)
- styles/legacy/styles.css: 281
- styles/legacy/theme-v62-complete.css: 193
- styles/legacy/theme-v64.css: 57-60, 67, 486-488, 635-639, 643-648, 656-658, 710-713, 728-731 ; [@media (max-width: 480px)] 197, 649 ; [@media (max-width: 520px)] 222, 224-226, 228, 715-716, 733-734 ; [@media (prefers-reduced-motion: reduce)] 642

### features/card.js — 16 کلاس، 50 قاعده
کلاس‌ها: card-actions, card-badges, card-badges-stack, card-hard-under, card-header, card-header-full, card-section, card-section-label, card-title-block, is-hard, is-problem, mnemonic, phrase, term-card, term-en-row, term-full-tools
پیشوندها: card-(9) term-(3) is-(2)
- styles/legacy/styles.css: 405-418, 432, 441, 447-448, 450-454
- styles/legacy/theme-v62.css: 237
- styles/legacy/theme-v62-complete.css: 117-134, 220-224, 228-231, 233-235 ; [@media (max-width: 700px)] 499
- styles/legacy/theme-v64.css: 958, 1085, 1087, 1292-1294, 1297-1298, 1320, 1395-1396, 1398-1399
- styles/legacy/theme-v646-light.css: 129-176, 395-397, 399-402

### features/charts.js — 5 کلاس، 23 قاعده
کلاس‌ها: chart-container, chart-empty, chart-title, chart-wrap, v62-chart-svg
- styles/legacy/styles.css: 755-758
- styles/legacy/theme-v62.css: 141-159, 260, 339-341
- styles/legacy/theme-v62-complete.css: 117-128, 419-423 ; [@media (max-width: 700px)] 515-516
- styles/legacy/theme-v646-light.css: 129-170, 186-189, 493-494

### features/command-palette.js — 7 کلاس، 23 قاعده
کلاس‌ها: palette, palette-empty, palette-footer, palette-input, palette-item, palette-overlay, palette-results
- styles/legacy/styles.css: 773-778, 787, 789, 791-793
- styles/legacy/theme-v62-complete.css: 385-391
- styles/legacy/theme-v646-light.css: 99-100, 558-563, 568-571, 573-576

### features/developer.js — 9 کلاس، 32 قاعده
کلاس‌ها: dev-actions, dev-chip, dev-version, log-line, log-msg, log-time, log-type, log-viewer, warn
پیشوندها: log-(5) dev-(3)
- styles/legacy/styles.css: 725-738
- styles/legacy/theme-v62-complete.css: 430, 435-440 ; [@media (max-width: 700px)] 519-520
- styles/legacy/theme-v646-light.css: 541-549

### features/facts-view.js — 65 کلاس، 219 قاعده
کلاس‌ها: crumb, crumb-current, eye-ball, eye-iris, eye-lid, eye-pupil, eye-shine, eye-svg, eyes, fact-a, fact-anchor, fact-body, fact-cap, fact-card, fact-check, fact-dd, fact-filters, fact-foot, fact-grades, fact-head, fact-leech, fact-level, fact-list, fact-meta, fact-meta-tags, fact-mode, fact-pills, fact-q, fact-rel, fact-report-title, fact-results, fact-reveal, fact-row-hard, fact-row-sub, fact-row-sub-label, fact-row-sub-text, fact-search, fact-section, fact-sessions, fact-src, fact-src-warn, fact-terms, fc-report, fq-hit, fs-hit, has-sub, is-current, lesson-tab, lesson-tabs, no-pen, proposed, q-hit, q-pen, rel-body, rel-box-exception, rel-ico, rel-label, rel-txt, sheet-actions, sheet-crumbs, sheet-full-btn, sheet-full-txt, sheet-sec, term-chip, term-mn
پیشوندها: fact-(33) eye-(6) rel-(5) sheet-(5) lesson-(2) q-(2) term-(2)
- styles/legacy/styles.css: 1123-1126, 1128-1139, 1141, 1147, 1152, 1158-1159, 1166-1167 ; [@media (max-width: 480px)] 1153
- styles/legacy/theme-v62.css: 141-158, 209-211, 237-244, 248
- styles/legacy/theme-v62-complete.css: 117-134, 158-172, 196-210, 263, 278, 280-285, 287-302, 305, 313-314, 317-319 ; [@media (max-width: 700px)] 496, 499, 503 ; [@media (min-width: 900px)] 537
- styles/legacy/theme-v64.css: 92-94, 203, 265-270, 378-381, 439-440, 442-466, 479-482, 564, 917-920, 922-937, 952, 970-978, 980, 988, 993, 1002-1007, 1009-1010, 1045, 1049-1055, 1057-1060, 1069-1070, 1074-1083, 1114-1117, 1126-1130, 1132, 1315, 1324-1330, 1372-1373, 1384-1385, 1387, 1413-1419 ; [@media (prefers-reduced-motion: reduce)] 951, 1056, 1131
- styles/legacy/theme-v646-light.css: 129-170, 180-181, 225-242, 245-246, 308-330, 364-367, 404-407, 409-420, 451-454, 487-489, 568-572, 615-618

### features/flashcard.js — 21 کلاس، 108 قاعده
کلاس‌ها: fc-badge, fc-labels, fc-related, fc-speak, fc-tool-wrap, flashcard-container, flashcard-face, flashcard-front, flashcard-mnemonic, flipped, grade-again, grade-btn, grade-easy, grade-good, grade-group, grade-hard, review-start, study-mode-toggle, term-list, term-row-en, term-row-fa
پیشوندها: grade-(6) fc-(5) flashcard-(4) term-(3)
- styles/legacy/styles.css: 385-394, 457-459, 477, 479-499, 520-527, 1051-1065 ; [@media (max-width: 600px)] 1002
- styles/legacy/theme-v62.css: 212, 216, 221-230, 235 ; [@media (max-width: 600px)] 326-327
- styles/legacy/theme-v62-complete.css: 196-206, 237, 246-253, 258, 263-268 ; [@media (max-width: 700px)] 501, 503 ; [@media (min-width: 900px)] 536
- styles/legacy/theme-v64.css: 18-20, 22, 24, 87-88, 195, 202, 291, 302-303, 313-317, 337, 342-343, 378-381, 417-418, 431-434, 476-478, 482, 528-529, 538-542, 564, 875, 877, 883, 886, 963, 966, 1039, 1304-1305 ; [@media (prefers-reduced-motion: reduce)] 190 ; [@media (max-width: 760px)] 349-350 ; [@media (max-width: 700px)] 1309
- styles/legacy/theme-v646-light.css: 308-323, 341-346, 355, 358-359, 362, 372-391, 394, 608-614, 618

### features/help.js — 7 کلاس، 8 قاعده
کلاس‌ها: help-desc, help-ic, help-item, help-list, help-modal, help-note, help-title
- styles/legacy/theme-v64.css: 355-362

### features/home.js — 12 کلاس، 34 قاعده
کلاس‌ها: continue-art, continue-card, continue-copy, continue-ic, continue-seg, continue-sep, continue-shade, home-review-action, home-review-actions, home-review-card, home-v62, home-v64
پیشوندها: continue-(7) home-(5)
- styles/legacy/styles.css: 245-257
- styles/legacy/theme-v62.css: 164, 198, 352, 354-357 ; [@media (min-width: 900px)] 315
- styles/legacy/theme-v62-complete.css: 54, 187-189
- styles/legacy/theme-v64.css: 145-150, 201, 741-743
- styles/legacy/theme-v646-light.css: 129-170, 267-269, 299, 302-303

### features/onboarding.js — 7 کلاس، 13 قاعده
کلاس‌ها: onboarding-icon, onboarding-list, onboarding-modal, onboarding-step, onboarding-step-desc, onboarding-step-num, onboarding-step-title
- styles/legacy/styles.css: 796-802
- styles/legacy/theme-v62-complete.css: 476-478
- styles/legacy/theme-v646-light.css: 129-170, 553, 597-601

### features/persian-calendar.js — 4 کلاس، 16 قاعده
کلاس‌ها: calendar-day, calendar-dow, calendar-grid, today
- styles/legacy/styles.css: 293-301
- styles/legacy/theme-v62.css: 264-265
- styles/legacy/theme-v62-complete.css: 404-406
- styles/legacy/theme-v646-light.css: 495-500

### features/profile.js — 9 کلاس، 11 قاعده
کلاس‌ها: pf-card, pf-hint, pf-input, pf-label, pf-link, pf-row, pf-save, profile-body, profile-page
پیشوندها: pf-(7) profile-(2)
- styles/legacy/theme-v64.css: 205, 212
- styles/features/profile.css: 7-19

### features/progress.js — 26 کلاس، 87 قاعده
کلاس‌ها: achievement, achievements-list, ai-summary-card, ai-summary-content, ai-summary-header, ai-summary-icon, ai-summary-title, calendar-header, calendar-widget, mastery-bar, mastery-dot, mastery-legend, mastery-legend-item, mastery-overview, mastery-segment, mastery-summary, mastery-summary-label, mastery-summary-value, progress-block, progress-explainer, progress-page-title, stat-card, stat-label, stat-value, stats-grid, unlocked
پیشوندها: mastery-(9) ai-(5) progress-(3) stat-(3) calendar-(2)
- styles/legacy/styles.css: 286-291, 303-334, 336-346, 1068-1106 ; [@media (min-width: 640px)] 335 ; [@media (max-width: 600px)] 1003
- styles/legacy/theme-v62.css: 139-161, 261-263 ; [@media (max-width: 600px)] 330
- styles/legacy/theme-v62-complete.css: 56, 117-128, 394-397, 399-403, 407-418 ; [@media (max-width: 700px)] 512-514
- styles/legacy/theme-v646-light.css: 129-170, 183-189, 194-199, 501-508

### features/quiz-logic.js — 7 کلاس، 11 قاعده
کلاس‌ها: arrive, nudge, qc-cross, qc-svg, qc-tick, qx1, qx2
- styles/legacy/theme-v64.css: 1178-1184, 1188-1193, 1211 ; [@media (prefers-reduced-motion: reduce)] 1201

### features/quiz.js — 56 کلاس، 170 قاعده
کلاس‌ها: combo-badge, hint-text, is-new, is-open, option-desc, option-label, option-radio, qc-txt, quiz-actions, quiz-check, quiz-input, quiz-nav, quiz-next, quiz-options, quiz-progress, quiz-progress-bar, quiz-progress-fill, quiz-progress-text, quiz-question, quiz-review, quiz-review-title, quiz-step, quiz-sub, quiz-top, quiz-top-left, quiz-top-right, quiz-view, qz-actions, qz-bg, qz-field, qz-fields, qz-ico, qz-modes-label, qz-rest, qz-slot, qz-title, qz-view, review-answers, review-body, review-item, review-num, review-term, round-info, session-locked, session-locked-icon, session-locked-text, session-locked-title, session-ready, slider, slider-label, slider-wrap, summary-grid, summary-item, summary-item-label, summary-item-value, timer-badge
پیشوندها: quiz-(19) qz-(10) review-(5) session-(5) summary-(4) option-(3) is-(2) slider-(2)
- styles/legacy/styles.css: 590-619, 632-640, 649, 651-667, 676-680, 686-701 ; [@media (max-width: 600px)] 650, 997
- styles/legacy/theme-v62.css: 251-252, 256-257
- styles/legacy/theme-v62-complete.css: 117-134, 158-172, 323, 326-339, 345-346, 348-360, 364-366, 368-373 ; [@media (max-width: 700px)] 505-508 ; [@media (max-width: 380px)] 531 ; [@media (min-width: 900px)] 535
- styles/legacy/theme-v64.css: 1147-1149, 1164, 1167-1177, 1184-1193, 1210, 1214-1234, 1242, 1245, 1259-1262, 1267, 1285-1286 ; [@media (prefers-reduced-motion: reduce)] 1201, 1282-1283 ; [@media (max-width: 380px)] 1280
- styles/legacy/theme-v646-light.css: 129-170, 182, 194-199, 225-242, 292-296, 441-445, 451-454, 456-467, 480-489, 633-645

### features/renderer.js — 1 کلاس، 2 قاعده
کلاس‌ها: focus-exit
- styles/legacy/styles.css: 935-936

### features/search.js — 4 کلاس، 21 قاعده
کلاس‌ها: filter-input, gate-adv-label, gate-adv-wrap, semi
- styles/legacy/styles.css: 439, 742-746
- styles/legacy/theme-v62.css: 247
- styles/legacy/theme-v62-complete.css: 117-128, 158-172, 176, 383-384
- styles/legacy/theme-v646-light.css: 129-170, 177-178, 225-242, 258, 487-490

### features/session-bar.js — 5 کلاس، 10 قاعده
کلاس‌ها: gate-chip, gate-note, gc-name, gc-pct, session-actions
- styles/legacy/styles.css: 928-933
- styles/legacy/theme-v62-complete.css: 218
- styles/legacy/theme-v64.css: 71-76
- styles/legacy/theme-v646-light.css: 336-338

### features/settings.js — 2 کلاس، 7 قاعده
کلاس‌ها: privacy-page, settings-actions
- styles/legacy/styles.css: 713
- styles/legacy/theme-v62-complete.css: 430, 441-443
- styles/legacy/theme-v646-light.css: 539-540, 597-601

### features/shell-nav.js — 18 کلاس، 80 قاعده
کلاس‌ها: accordion-body, accordion-header, bottom-tabs, chev, collapsed, drawer-brand, drawer-collapse-btn, drawer-footer, drawer-header, drawer-logo, drawer-nav, drawer-overlay, drawer-title, offline-badge, topbar, topbar-btn, topbar-spacer, topbar-title
پیشوندها: drawer-(8) topbar-(3) accordion-(2)
- styles/legacy/styles.css: 137-163, 175-181, 197-210, 213-225, 236-238, 928-933, 1007-1015 ; [@media (min-width: 1024px)] 954, 957, 959-980, 986 ; [@media (max-width: 899px)] 1017
- styles/legacy/theme-v62.css: 103-125, 132-134, 297-307 ; [@media (max-width: 600px)] 320-321, 331
- styles/legacy/theme-v62-complete.css: 65-81, 87-89, 91, 94, 99-107, 114 ; [@media (max-width: 700px)] 491-493, 525
- styles/legacy/theme-v64.css: 183-184
- styles/legacy/theme-v646-light.css: 87-96, 99-104, 107-109, 116-120

### features/stories.js — 4 کلاس، 18 قاعده
کلاس‌ها: story-content, story-sub, story-title, story-view
- styles/legacy/styles.css: 749-752 ; [@media (max-width: 600px)] 999
- styles/legacy/theme-v62.css: 141-158
- styles/legacy/theme-v62-complete.css: 117-128, 376-381 ; [@media (max-width: 700px)] 509-510
- styles/legacy/theme-v646-light.css: 129-170, 392-393

ماژول‌های بدون کلاس اختصاصی (کلاس‌هایشان مشترک است یا قاعده‌ای ندارند): features/events.js, features/export-import.js, features/hard-problem.js, features/term-full.js

## ۲) فایل‌های دیگر (کلاس‌های اختصاصی)

### app.js — 19 کلاس، 79 قاعده
کلاس‌ها: context, empty-state, empty-state-icon, fc-extras, fc-meaning, fc-meaning-def, fc-meaning-def-label, fc-meaning-main, fc-meaning-nomain, fc-meaning-rel, fc-sense, fc-sense-label, fc-x, literal, no-meaning, toast, tooltip-related, tooltip-section, word-active
پیشوندها: fc-(10) empty-(2) tooltip-(2)
- styles/legacy/styles.css: 761-762, 765-766, 768, 903-907, 912-914, 1171
- styles/legacy/theme-v62.css: 291
- styles/legacy/theme-v62-complete.css: 117-134, 472-473, 479-481
- styles/legacy/theme-v64.css: 507-511, 722-724, 875, 894-910, 1016-1036, 1138-1142, 1299-1301, 1317-1319, 1404-1407
- styles/legacy/theme-v646-light.css: 129-170, 177-179, 588-591

### core/liquid.js — 12 کلاس، 29 قاعده
کلاس‌ها: donut, donut-arc, donut-bar, donut-text, donut-track, liquid-body, liquid-fill, liquid-label, liquid-meta, liquid-pct, liquid-track, tick-ic
پیشوندها: liquid-(6) donut-(4)
- styles/legacy/theme-v64.css: 32-36, 39-42, 44, 51, 61-66, 173, 194, 371-372, 489, 515, 556, 654 ; [@media (prefers-reduced-motion: reduce)] 189 ; [@media (max-width: 520px)] 223, 227
- styles/legacy/theme-v646-light.css: 514-517

### index.html — 10 کلاس، 42 قاعده
کلاس‌ها: boot-skeleton, chat-fab, chat-panel, modal-overlay, sk-card, sk-line, toast-wrap, update-banner, update-banner-dismiss, update-banner-text
پیشوندها: update-(3) chat-(2) sk-(2)
- styles/legacy/styles.css: 806-820, 826-844, 891-893, 902, 920-922, 924-933, 940-942 ; [@media (min-width: 900px)] 823 ; [@media (max-width: 600px)] 998
- styles/legacy/theme-v62.css: 286, 292-294
- styles/legacy/theme-v62-complete.css: 446-448, 466, 471, 475 ; [@media (max-width: 700px)] 523-524
- styles/legacy/theme-v646-light.css: 126, 447-448, 556-563, 593-594, 596

### ui/back-to-links.js — 5 کلاس، 19 قاعده
کلاس‌ها: back-links-fab, blf-ico, blf-label, blf-label-in, blf-orb
- styles/legacy/theme-v64.css: 1426-1440, 1443-1454, 1457-1468 ; [@media (prefers-reduced-motion: reduce)] 1471-1473

### ui/course-window.js — 4 کلاس، 7 قاعده
کلاس‌ها: cw-tab, cw-topic, cw-topics, is-last
- styles/legacy/theme-v64.css: 49-50, 52-53, 209
- styles/legacy/theme-v646-light.css: 519-520

### ui/home.js — 42 کلاس، 117 قاعده
کلاس‌ها: ac-arrow, ac-body, ac-box, ac-empty, ac-item, ac-sub, ac-title, ac-type, dk, dk-body, dk-card, dk-dot, dk-dots, dk-slide, dk-title, dk-track, dk-view, hero-avatar, hero-avatar-ic, hero-name, hero-profile, home-hero, home-hero-art, home-hero-shade, home-search, hs-box, hs-count, hs-ic, hs-input, rs-card, rs-chip, rs-chips, rs-count, rs-fa, rs-field, rs-list, rs-lv, rs-meta, rs-more, rs-title, rs-top, rs-type
پیشوندها: rs-(13) ac-(8) dk-(8) hero-(4) home-(4) hs-(4)
- styles/legacy/theme-v62.css: 165-196 ; [@media (min-width: 900px)] 316 ; [@media (max-width: 600px)] 322-324
- styles/legacy/theme-v62-complete.css: 183-184 ; [@media (max-width: 380px)] 529
- styles/legacy/theme-v64.css: 113-142, 153-158, 194, 204, 210-211, 216, 608-630, 673-703, 706, 749, 1095-1097, 1103, 1105, 1342-1346, 1353 ; [@media (prefers-reduced-motion: reduce)] 189, 705, 1104, 1352
- styles/legacy/theme-v646-light.css: 129-170, 266, 268-281, 528-534

### ui/markdown.js — 1 کلاس، 2 قاعده
کلاس‌ها: md-pre
- styles/legacy/styles.css: 867-868

### ui/shared.js — 14 کلاس، 72 قاعده
کلاس‌ها: crumb-arrow, crumb-back, crumb-head, crumb-title, ring-q, session-ring, sk-bone, sk-card-box, sk-wrap, vdd-btn, vdd-chev, vdd-count, vdd-cur, vdd-list
پیشوندها: vdd-(5) crumb-(4) sk-(3)
- styles/legacy/styles.css: 369-372
- styles/legacy/theme-v62-complete.css: 217
- styles/legacy/theme-v64.css: 70, 99-102, 103-107, 178, 180, 193, 206, 239-241, 243-244, 744, 803-811, 814-820, 866-867, 983, 1235-1241, 1243-1244, 1246, 1249-1252, 1285-1286, 1335, 1365-1367 ; [@media (prefers-reduced-motion: reduce)] 188-189, 862-863, 1282-1283 ; [@media (max-width: 360px)] 860, 860
- styles/legacy/theme-v646-light.css: 274-275, 335, 446, 523-524, 623-627, 646-648

### ui/stats.js — 42 کلاس، 111 قاعده
کلاس‌ها: busy, done, gf, gf-bg, gf-cell, gf-grow, gf-input, gf-kind, gf-mode, gf-num, gf-numbox, gf-period, gf-r1, gf-r2, gf-r2-in, gf-r2-pad, gf-r3, gf-r3-in, gf-r3-pad, gf-save, gf-save-face, gf-save-ic, gf-save-idle, gf-save-ok, gf-unit, gf-unit-w, gl-bar, gl-hint, goals-page, hg-row, home-goal-card, home-goal-kicker, home-goal-link, home-goal-top, home-section-kicker, home-text-action, shake, stat6-face, stat6-flip, stat6-label, stat6-sub, stat6-value
پیشوندها: gf-(23) home-(6) stat6-(5) gl-(2)
- styles/legacy/theme-v62.css: 197, 201-206 ; [@media (max-width: 600px)] 325
- styles/legacy/theme-v62-complete.css: 182, 185-186
- styles/legacy/theme-v64.css: 168-173, 174-175, 194, 215, 752-755, 764-775, 780-799, 803-805, 810, 829-840, 844-847, 849-856, 858, 866-868, 1362-1364 ; [@media (prefers-reduced-motion: reduce)] 189, 862-864 ; [@media (max-width: 600px)] 756 ; [@media (max-width: 360px)] 860
- styles/legacy/theme-v646-light.css: 129-170, 284-291, 297, 509-510, 521-522, 621-623, 626, 629-630

### ui/svg-icons.js — 1 کلاس، 29 قاعده
کلاس‌ها: icon
- styles/legacy/styles.css: 131, 763-764, 788, 790, 1026-1027
- styles/legacy/theme-v62.css: 310-311
- styles/legacy/theme-v62-complete.css: 60, 96, 111-112, 398, 428
- styles/legacy/theme-v64.css: 257, 298, 344, 420, 550, 576, 674, 881, 961
- styles/legacy/theme-v646-light.css: 111-112, 114, 122, 124, 190-193

## ۳) پیشوند اصلی کلاس (کلاس‌های مشترک یا بدون کاربرد لفظی در JS)

### admin- — 3 کلاس، 4 قاعده
کلاس‌ها: admin-header, admin-panel, admin-shell
- styles/legacy/theme-v62-complete.css: 484-486
- styles/legacy/theme-v646-light.css: 129-170

### card- — 2 کلاس، 7 قاعده
کلاس‌ها: card, card-section-content
- styles/legacy/styles.css: 449
- styles/legacy/theme-v62.css: 237
- styles/legacy/theme-v62-complete.css: 117-134, 232
- styles/legacy/theme-v646-light.css: 129-170, 398

### content- — 5 کلاس، 12 قاعده
کلاس‌ها: content, content-bidirectional, content-gate1, content-gate2, content-gate3
- styles/legacy/styles.css: 166-171, 934 ; [@media (min-width: 1024px)] 955 ; [@media (max-width: 600px)] 996 ; [@media (max-width: 899px)] 1018
- styles/legacy/theme-v62.css: 97-99 ; [@media (max-width: 600px)] 319
- styles/legacy/theme-v62-complete.css: 49-53 ; [@media (max-width: 700px)] 490 ; [@media (min-width: 900px)] 534
- styles/legacy/theme-v64.css: [@media (max-width: 899px)] 1206-1208
- styles/legacy/theme-v646-light.css: 83

### course- — 3 کلاس، 15 قاعده
کلاس‌ها: course-card, course-card-progress, course-window
- styles/legacy/styles.css: 271-280
- styles/legacy/theme-v62.css: 141-158, 237
- styles/legacy/theme-v62-complete.css: 117-128, 191-192 ; [@media (max-width: 700px)] 495
- styles/legacy/theme-v64.css: 47, 56 ; [@media (max-width: 520px)] 221
- styles/legacy/theme-v646-light.css: 129-176, 292-296

### daily- — 2 کلاس، 5 قاعده
کلاس‌ها: daily-goal-bar, daily-goal-card
- styles/legacy/theme-v62.css: 141-158
- styles/legacy/theme-v62-complete.css: 117-128
- styles/legacy/theme-v646-light.css: 129-170, 292-296

### dependency- — 2 کلاس، 10 قاعده
کلاس‌ها: dependency-alert, dependency-alert-icon
- styles/legacy/theme-v62.css: 342-351
- styles/legacy/theme-v646-light.css: 129-170, 602-605

### dot- — 6 کلاس، 11 قاعده
کلاس‌ها: dot, dot-consolidated, dot-learning, dot-mastered, dot-new, dot-relearning
- styles/legacy/styles.css: 847, 1150-1151
- styles/legacy/theme-v62-complete.css: 308-309
- styles/legacy/theme-v646-light.css: 429

### drawer- — 3 کلاس، 27 قاعده
کلاس‌ها: drawer, drawer-link, drawer-sub
- styles/legacy/styles.css: 183-195, 211, 227-235, 928-933 ; [@media (min-width: 1024px)] 956, 961-969, 981-985
- styles/legacy/theme-v62.css: 128-131, 134-136
- styles/legacy/theme-v62-complete.css: 82-86, 90, 95, 97-98
- styles/legacy/theme-v646-light.css: 98, 105, 108-110, 113

### due- — 5 کلاس، 14 قاعده
کلاس‌ها: due-queue-card, due-queue-icon, due-queue-info, due-queue-sub, due-queue-title
- styles/legacy/styles.css: 1030-1048
- styles/legacy/theme-v62.css: 199-200, 353
- styles/legacy/theme-v62-complete.css: 117-128
- styles/legacy/theme-v646-light.css: 129-170, 300-301, 304

### fact- — 7 کلاس، 38 قاعده
کلاس‌ها: fact, fact-count, fact-id, fact-pos, fact-row, fact-row-q, fact-rows
- styles/legacy/styles.css: 1126, 1148-1149
- styles/legacy/theme-v62.css: 237, 245-246, 356
- styles/legacy/theme-v62-complete.css: 286, 304, 306-307
- styles/legacy/theme-v64.css: 80-86, 95, 441, 987, 989-990, 994, 1010, 1047-1049, 1384, 1386-1388
- styles/legacy/theme-v646-light.css: 303, 404-408, 421-427

### fc- — 6 کلاس، 44 قاعده
کلاس‌ها: fc-bottom-row, fc-hard, fc-pill, fc-pill-label, fc-tool, fc-tools
- styles/legacy/theme-v64.css: 289-290, 292-301, 304-311, 321, 400, 402-407, 453, 474-475, 544, 549-551, 575-577, 603-604, 879-882, 884-885, 959-962, 964-965 ; [@media (prefers-reduced-motion: reduce)] 319
- styles/legacy/theme-v646-light.css: 357, 360-361

### filter- — 2 کلاس، 13 قاعده
کلاس‌ها: filter-grid, filter-select
- styles/legacy/styles.css: 741-743
- styles/legacy/theme-v62.css: 247
- styles/legacy/theme-v62-complete.css: 158-172, 382 ; [@media (max-width: 700px)] 511
- styles/legacy/theme-v646-light.css: 129-170, 180-181, 225-242

### flashcard- — 8 کلاس، 44 قاعده
کلاس‌ها: flashcard, flashcard-actions, flashcard-back, flashcard-nav-row, flashcard-progress, flashcard-progress-bar, flashcard-progress-fill, flashcard-usage
- styles/legacy/styles.css: 461-478, 500-505, 512-519, 530-538
- styles/legacy/theme-v62.css: 217-220, 232, 234 ; [@media (max-width: 600px)] 326, 328
- styles/legacy/theme-v62-complete.css: 238-245, 255, 257, 259-261 ; [@media (max-width: 700px)] 500, 502
- styles/legacy/theme-v64.css: 17, 21, 23, 336-337, 387-390, 467, 566, 875-876, 891
- styles/legacy/theme-v646-light.css: 292-296, 347, 352-354

### grade- — 4 کلاس، 16 قاعده
کلاس‌ها: grade-1, grade-2, grade-3, grade-4
- styles/legacy/styles.css: 1143-1146
- styles/legacy/theme-v62-complete.css: 265-268
- styles/legacy/theme-v646-light.css: 372-387

### home- — 3 کلاس، 4 قاعده
کلاس‌ها: home-eyebrow, home-metric, home-shortcut
- styles/legacy/theme-v62.css: 197
- styles/legacy/theme-v62-complete.css: 182
- styles/legacy/theme-v646-light.css: 129-176

### lg- — 4 کلاس، 10 قاعده
کلاس‌ها: lg, lg-count, lg-done, lg-tick
- styles/legacy/theme-v62-complete.css: 152
- styles/legacy/theme-v64.css: 116, 327-330, 595-596
- styles/legacy/theme-v646-light.css: 430-433, 436

### liquid- — 2 کلاس، 12 قاعده
کلاس‌ها: liquid, liquid-wave
- styles/legacy/theme-v64.css: 27-31, 38, 43-44, 193 ; [@media (prefers-reduced-motion: reduce)] 188, 191
- styles/legacy/theme-v646-light.css: 513, 518

### list- — 2 کلاس، 12 قاعده
کلاس‌ها: list-group, list-progress
- styles/legacy/theme-v64.css: 90-91, 331, 339-341, 421-422, 533
- styles/legacy/theme-v646-light.css: 430-435

### mastery- — 5 کلاس، 10 قاعده
کلاس‌ها: mastery-consolidated, mastery-learning, mastery-mastered, mastery-new, mastery-relearning
- styles/legacy/styles.css: 1087-1091, 1099-1103

### modal- — 8 کلاس، 44 قاعده
کلاس‌ها: modal, modal-actions, modal-input, modal-label, modal-select, modal-status, modal-sub, modal-title
- styles/legacy/styles.css: 703-709, 718-722, 894-897, 1127, 1156, 1169
- styles/legacy/theme-v62.css: 247, 287-288
- styles/legacy/theme-v62-complete.css: 158-173, 279, 324-325, 434, 467-470 ; [@media (max-width: 700px)] 497
- styles/legacy/theme-v64.css: 1226-1227 ; [@media (max-width: 380px)] 1280
- styles/legacy/theme-v646-light.css: 225-243, 455-463, 550-552, 558-567, 597-601

### option- — 2 کلاس، 26 قاعده
کلاس‌ها: option-detail, option-row
- styles/legacy/styles.css: 670-675, 681-684
- styles/legacy/theme-v62.css: 141-158, 253-255
- styles/legacy/theme-v62-complete.css: 361-363, 366-367
- styles/legacy/theme-v64.css: 1263-1265
- styles/legacy/theme-v646-light.css: 129-170, 451-454, 456-463, 477-479

### profile- — 3 کلاس، 5 قاعده
کلاس‌ها: profile-card, profile-name, profile-user
- styles/legacy/theme-v64.css: 161-162
- styles/legacy/theme-v646-light.css: 129-170, 521-522

### quiz- — 2 کلاس، 24 قاعده
کلاس‌ها: quiz-feedback, quiz-option
- styles/legacy/styles.css: 620-630, 642-645
- styles/legacy/theme-v62-complete.css: 340-344, 347
- styles/legacy/theme-v64.css: 1157-1161
- styles/legacy/theme-v646-light.css: 468-476

### rel- — 3 کلاس، 6 قاعده
کلاس‌ها: rel-box-children, rel-box-contrast, rel-box-similar
- styles/legacy/theme-v64.css: 1066-1068, 1071-1073

### session- — 7 کلاس، 45 قاعده
کلاس‌ها: session-bar, session-circle, session-circles, session-complete-actions, session-complete-card, session-complete-icon, session-num
- styles/legacy/styles.css: 349-368, 373-382, 547-571
- styles/legacy/theme-v62.css: 214-215
- styles/legacy/theme-v62-complete.css: 117-134, 211-216, 270-274
- styles/legacy/theme-v64.css: 77, 426-427, 435, 537, 597, 668, 979, 1144
- styles/legacy/theme-v646-light.css: 129-170, 331-334, 439-442

### settings- — 3 کلاس، 13 قاعده
کلاس‌ها: settings-desc, settings-group, settings-title
- styles/legacy/styles.css: 711-712
- styles/legacy/theme-v62.css: 141-158
- styles/legacy/theme-v62-complete.css: 117-128, 426-427, 429 ; [@media (max-width: 700px)] 517
- styles/legacy/theme-v646-light.css: 129-170, 186-189, 537-538, 597-601

### sheet- — 4 کلاس، 22 قاعده
کلاس‌ها: sheet, sheet-body, sheet-overlay, sheet-title
- styles/legacy/styles.css: 1160-1161, 1165 ; [@media (prefers-reduced-motion: reduce)] 1163 ; [@media (min-width: 700px)] 1164
- styles/legacy/theme-v62.css: 289-290
- styles/legacy/theme-v62-complete.css: 310-312, 315-316 ; [@media (max-width: 700px)] 521-522
- styles/legacy/theme-v64.css: 967, 995-996 ; [@media (max-width: 480px)] 997
- styles/legacy/theme-v646-light.css: 556-567, 597-601

### stat6- — 2 کلاس، 6 قاعده
کلاس‌ها: stat6, stat6-card
- styles/legacy/theme-v64.css: 166-167, 207 ; [@media (max-width: 480px)] 197
- styles/legacy/theme-v646-light.css: 129-170

### t- — 2 کلاس، 4 قاعده
کلاس‌ها: t-note, t-term
- styles/legacy/theme-v64.css: 140
- styles/legacy/theme-v646-light.css: 280-281

### term- — 6 کلاس، 51 قاعده
کلاس‌ها: term-en, term-fa, term-pronounce, term-row, term-row-hard, term-row-tags
- styles/legacy/styles.css: 420-430, 507-511, 1170 ; [@media (max-width: 600px)] 1000
- styles/legacy/theme-v62.css: 231, 233
- styles/legacy/theme-v62-complete.css: 225-227, 254, 256
- styles/legacy/theme-v64.css: 81-85, 89, 282-288, 344, 401, 415-416, 420, 524-526, 543, 589, 874, 890, 1109, 1295-1296, 1303, 1306, 1397 ; [@media (max-width: 760px)] 348 ; [@media (max-width: 700px)] 531, 1308
- styles/legacy/theme-v646-light.css: 348-351, 368-369, 390-393, 421-426, 428

### tooltip- — 2 کلاس، 8 قاعده
کلاس‌ها: tooltip, tooltip-target
- styles/legacy/styles.css: 910-911, 915
- styles/legacy/theme-v62-complete.css: 474
- styles/legacy/theme-v64.css: 504, 509, 663
- styles/legacy/theme-v646-light.css: 592

### vdd- — 3 کلاس، 34 قاعده
کلاس‌ها: vdd, vdd-label, vdd-opt
- styles/legacy/theme-v64.css: 98, 102, 108-110, 802, 812-813, 821-824, 866, 1247-1248, 1253-1257, 1285, 1368 ; [@media (max-width: 360px)] 860 ; [@media (prefers-reduced-motion: reduce)] 862, 1282 ; [@media (max-width: 380px)] 1280
- styles/legacy/theme-v646-light.css: 525-527, 628

### widget- — 3 کلاس، 9 قاعده
کلاس‌ها: widget, widget-label, widget-value
- styles/legacy/theme-v62.css: 141-161
- styles/legacy/theme-v62-complete.css: 117-128
- styles/legacy/theme-v646-light.css: 129-170, 194-199

### کلاس‌های تکیِ بدون پیشوند مشترک — 57 کلاس
- accordion — styles/legacy/theme-v62-complete.css 92-93 | styles/legacy/theme-v646-light.css 106
- achievements-widget — styles/legacy/styles.css 286-290 | styles/legacy/theme-v62.css 141-158 | styles/legacy/theme-v62-complete.css 117-128, 403 | styles/legacy/theme-v646-light.css 129-170
- active — styles/legacy/styles.css 153, 234, 299, 301, 381, 395-399, 789, 819, 1025, 1125 | styles/legacy/theme-v62.css 119-124, 135, 211, 213, 215, 264, 309 | styles/legacy/theme-v62-complete.css 81, 97-98, 109-110, 207-210, 214, 390, 406 | styles/legacy/theme-v64.css 50 | styles/legacy/theme-v646-light.css 94-95, 113, 123, 324-330, 332, 497-498, 519, 573-574
- api-key-row — styles/legacy/styles.css 714-717 | styles/legacy/theme-v62.css 287 | styles/legacy/theme-v62-complete.css 158-169, 432-433 | styles/legacy/theme-v646-light.css 225-236, 244
- badge — styles/legacy/styles.css 433-445 | styles/legacy/theme-v62-complete.css 174-179 | styles/legacy/theme-v64.css 338, 419, 527, 878, 1040-1041, 1086 | styles/legacy/theme-v646-light.css 256-262, 356
- beta-note — styles/legacy/styles.css 1159
- bottom-tabs__item — styles/legacy/styles.css 1020-1025 | styles/legacy/theme-v62.css 308-309 ; [@media (max-width: 600px)] 332 | styles/legacy/theme-v62-complete.css 108-110, 113 ; [@media (max-width: 700px)] 526 | styles/legacy/theme-v646-light.css 121, 123
- btn — styles/legacy/styles.css 539-542, 574-587, 767, 1142, 1168 ; [@media (min-width: 1024px)] 962-969, 987-991 ; [@media (max-width: 600px)] 1001 | styles/legacy/theme-v62.css 236, 268-285 ; [@media (max-width: 600px)] 329 | styles/legacy/theme-v62-complete.css 135-153, 202-209, 262, 264, 303, 320, 431 ; [@media (max-width: 700px)] 504, 518 ; [@media (max-width: 380px)] 530 | styles/legacy/theme-v64.css 215, 249-251, 256, 271-278, 382-383, 391, 431-434, 495, 499, 538, 565, 567, 595-596, 1150-1155, 1268-1271, 1285 ; [@media (max-width: 700px)] 253, 385, 497 ; [@media (max-width: 600px)] 259, 393, 569 ; [@media (max-width: 380px)] 1203 ; [@media (prefers-reduced-motion: reduce)] 1282 | styles/legacy/theme-v646-light.css 202-224, 253, 314-330, 608-610
- calendar-title — styles/legacy/styles.css 292 | styles/legacy/theme-v646-light.css 499-500
- cards-grid — styles/legacy/styles.css 402 ; [@media (max-width: 600px)] 403 | styles/legacy/theme-v62-complete.css 219 ; [@media (max-width: 700px)] 498
- consolidated — styles/legacy/styles.css 443 | styles/legacy/theme-v62-complete.css 179 | styles/legacy/theme-v646-light.css 262
- container — styles/legacy/styles.css 172 | styles/legacy/theme-v62.css 100 | styles/legacy/theme-v62-complete.css 54-55
- continue-arrow — styles/legacy/theme-v64.css 200
- correct — styles/legacy/styles.css 628, 644, 659 | styles/legacy/theme-v62-complete.css 343, 352 | styles/legacy/theme-v646-light.css 471, 473-474, 482
- courses-grid — styles/legacy/styles.css 267 ; [@media (min-width: 640px)] 268 ; [@media (min-width: 900px)] 269 | styles/legacy/theme-v62-complete.css 190 ; [@media (max-width: 700px)] 494
- crumb-sep — styles/legacy/theme-v64.css 242, 921, 1008
- cw-tabs — styles/legacy/theme-v64.css 48
- danger — styles/legacy/styles.css 582-583 | styles/legacy/theme-v62-complete.css 149 | styles/legacy/theme-v646-light.css 216, 218
- disabled — styles/legacy/styles.css 235, 683-684
- empty — styles/legacy/theme-v64.css 43
- en — styles/legacy/styles.css 130
- err — styles/legacy/styles.css 721 | styles/legacy/theme-v646-light.css 475-476, 551
- error — styles/legacy/styles.css 857, 906 | styles/legacy/theme-v62-complete.css 457, 473 | styles/legacy/theme-v646-light.css 590
- flip — styles/legacy/theme-v64.css 207
- fullscreen — styles/legacy/styles.css 844 | styles/legacy/theme-v62-complete.css [@media (max-width: 700px)] 524
- gate — styles/legacy/styles.css 442 | styles/legacy/theme-v62-complete.css 117-134 | styles/legacy/theme-v646-light.css 129-170
- ghost — styles/legacy/styles.css 586 | styles/legacy/theme-v62.css 283 | styles/legacy/theme-v62-complete.css 148 | styles/legacy/theme-v646-light.css 214-215
- hard — styles/legacy/styles.css 444 | styles/legacy/theme-v62-complete.css 177 | styles/legacy/theme-v646-light.css 259-260
- info — styles/legacy/styles.css 907 | styles/legacy/theme-v62-complete.css 473 | styles/legacy/theme-v646-light.css 591
- is-opened — styles/legacy/theme-v64.css 85 | styles/legacy/theme-v646-light.css 425-426
- loading — styles/legacy/styles.css 722, 768, 858 | styles/legacy/theme-v646-light.css 552
- ltr-run — styles/legacy/styles.css 1157
- ok — styles/legacy/styles.css 720, 727 | styles/legacy/theme-v646-light.css 473-474, 543, 550
- on — styles/legacy/theme-v64.css 129, 139, 169, 305, 1055, 1060, 1327-1330 | styles/legacy/theme-v646-light.css 277-278, 361
- opaque — styles/legacy/styles.css 440 | styles/legacy/theme-v62-complete.css 177 | styles/legacy/theme-v646-light.css 259-260
- open — styles/legacy/styles.css 195, 843 | styles/legacy/theme-v62-complete.css 93 | styles/legacy/theme-v64.css 461, 478, 481, 802 | styles/legacy/theme-v646-light.css 106, 366, 614, 617
- page-title — styles/legacy/theme-v62-complete.css 56 | styles/legacy/theme-v64.css 163
- palette-section-title — styles/legacy/styles.css 779-786
- plain-word — styles/legacy/styles.css 916-917 | styles/legacy/theme-v64.css 505, 507-511 ; [@media (hover: hover)] 506
- primary — styles/legacy/styles.css 580-581 | styles/legacy/theme-v62.css 276-282 | styles/legacy/theme-v62-complete.css 146-147, 207-209 | styles/legacy/theme-v64.css 276-278 | styles/legacy/theme-v646-light.css 208-213, 220-224, 253, 324-330
- problem — styles/legacy/styles.css 445 | styles/legacy/theme-v62-complete.css 178 | styles/legacy/theme-v646-light.css 261
- qc-ico — styles/legacy/theme-v64.css 1165-1166
- question-card — styles/legacy/theme-v62.css 252 | styles/legacy/theme-v646-light.css 129-170
- recent-course-card — styles/legacy/theme-v62.css 141-158 | styles/legacy/theme-v62-complete.css 117-128 | styles/legacy/theme-v646-light.css 129-176
- section-title — styles/legacy/theme-v646-light.css 186-189
- selected — styles/legacy/styles.css 675 | styles/legacy/theme-v62.css 255 | styles/legacy/theme-v62-complete.css 342, 362 | styles/legacy/theme-v64.css 1265 | styles/legacy/theme-v646-light.css 470, 479
- show — styles/legacy/styles.css 163, 181, 643, 719, 745, 774, 892, 904, 911, 921 | styles/legacy/theme-v64.css 1161
- sm — styles/legacy/theme-v62-complete.css 151
- sr-only — styles/legacy/theme-v64.css 14
- success — styles/legacy/styles.css 905 | styles/legacy/theme-v62-complete.css 473 | styles/legacy/theme-v646-light.css 589
- transparent — styles/legacy/styles.css 438 | styles/legacy/theme-v62-complete.css 175 | styles/legacy/theme-v646-light.css 257
- two — styles/legacy/theme-v62-complete.css 261 | styles/legacy/theme-v64.css 387-390, 566
- update-banner-btn — styles/legacy/styles.css 923 | styles/legacy/theme-v646-light.css 595
- user — styles/legacy/styles.css 855 | styles/legacy/theme-v62-complete.css 456 | styles/legacy/theme-v646-light.css 580
- v64 — styles/legacy/theme-v64.css 56, 113 ; [@media (max-width: 520px)] 221
- warning — styles/legacy/styles.css 584-585 | styles/legacy/theme-v62.css 284 | styles/legacy/theme-v62-complete.css 149-150 | styles/legacy/theme-v646-light.css 217, 219
- wrong — styles/legacy/styles.css 629, 645, 660 | styles/legacy/theme-v62-complete.css 344, 353 | styles/legacy/theme-v646-light.css 472, 475-476, 483

## ۴) قاعده‌های عمومی (بدون کلاس: :root، عنصر، @keyframes، @font-face، ویژگی…)

### fonts/fonts.css
- 2 — @font-face

### styles/legacy/styles.css
- 15-129 — :root ; [data-theme="light"] ; * (+4)
- 134 — #app
- 770 — @keyframes spin
- 899-900 — @keyframes modalIn ; @keyframes popIn
- 939 — [hidden]
- 943-949 — @keyframes pulse ; ::-webkit-scrollbar ; ::-webkit-scrollbar-track (+2)
- 953[@media (min-width: 1024px)] — #app
- 958[@media (min-width: 1024px)] — #hamburger
- 1109-1119 — :focus-visible ; button:focus:not(:focus-visible)
- 1140 — kbd
- 1162 — @keyframes sheet-up

### styles/legacy/theme-v62.css
- 6-96 — :root ; [data-theme="light"] ; html (+4)
- 335[@media (prefers-reduced-motion: reduce)] — html

### styles/legacy/theme-v62-complete.css
- 7-48 — :root ; [data-theme="light"] ; html (+3)
- 57-59 — h1 ; p ; small
- 61-62 — svg ; ::selection
- 154-157 — button:focus-visible ; input
- 269 — kbd
- 277 — #factsRoot
- 540[@media (prefers-reduced-motion: reduce)] — *

### styles/legacy/theme-v64.css
- 6-13 — :root ; [data-theme="light"]
- 143 — mark
- 179 — @keyframes sk-shimmer
- 247 — :root
- 281 — :root
- 335 — :root
- 376 — :root
- 377[@media (max-width: 700px)] — :root
- 414 — :root
- 522 — :root
- 523[@media (max-width: 700px)] — :root
- 548 — :root
- 563 — :root
- 574 — :root
- 585-588 — :root
- 640-641 — @keyframes ccPhase ; @keyframes ccPhaseCut
- 704 — @keyframes hsTube
- 763 — @property --gf-a
- 776-778 — @keyframes gfIn ; @keyframes gfSpin ; @keyframes gfFloat
- 825-826 — @keyframes gfPop ; @keyframes gfOpt
- 841 — @keyframes gfShake
- 848 — @keyframes gfSheen
- 857 — @keyframes gfTick
- 873 — :root
- 938-950 — @keyframes sheet-pupil-look ; @keyframes sheet-eyelid-blink
- 1098-1102 — @keyframes heroBlueBlink
- 1108 — :root
- 1118-1123 — @keyframes sheet-pupil-look-v
- 1194-1199 — @keyframes qcDraw ; @keyframes qcIconPop ; @keyframes qcGood (+3)
- 1272-1279 — @keyframes qzCardIn ; @keyframes qzTitleIn ; @keyframes qzFieldIn (+5)
- 1341 — :root
- 1347-1351 — @keyframes heroBlueBlink
- 1374-1380 — @keyframes sheet-eyelid-blink-v2
- 1441-1442 — @keyframes blfIn ; @keyframes blfOut
- 1455 — @keyframes blfPulse

### styles/legacy/theme-v646-light.css
- 14-82 — :root[data-theme="light"] ; :root[data-theme="light"] html ; :root[data-theme="light"] body (+2)
- 84 — :root[data-theme="light"] ::placeho…
- 247-252 — :root[data-theme="light"] button:fo… ; :root[data-theme="light"] kbd
- 282 — :root[data-theme="light"] mark
