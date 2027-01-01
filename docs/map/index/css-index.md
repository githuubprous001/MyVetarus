ساخته‌شده با make index؛ دستی ویرایش نشود

# css-index — فهرست CSS بر پایه‌ی ماژول و پیشوند کلاس
> ترتیب بارگذاری (index.html؛ بعدی روی قبلی غلبه می‌کند): fonts/fonts.css (2 خط) ← styles/legacy/styles.css (1158 خط) ← styles/legacy/theme-v62.css (357 خط) ← styles/legacy/theme-v62-complete.css (532 خط) ← styles/legacy/theme-v64.css (1468 خط) ← styles/legacy/theme-v646-light.css (641 خط) ← styles/tokens.css (23 خط) ← styles/features/profile.css (19 خط) ← styles/features/quiz.css (49 خط) ← styles/shared/report-sheet.css (22 خط) ← styles/shared/quiz-result.css (44 خط).
> 2240 قاعده و 677 کلاسِ «موضوع» (کلاسِ آخرین بخشِ انتخاب‌گر که کلاس دارد؛ مثلاً در `.a .b svg` کلاس b). محل دقیق یک کلاس: `make css-find CLASS=نام`؛ متغیرها: css-tokens.md.
> بخش ۱ = کلاسی که فقط یک ماژول `features/` آن را لفظی در رشته‌های JS دارد؛ بخش ۲ = همین برای فایل‌های دیگر (app.js، ui/…)؛ بخش ۳ = کلاسِ مشترک بین چند فایل یا بدون کاربرد لفظی در JS (مثلاً نام‌سازی پویا) به تفکیک پیشوند (بخش پیش از اولین «-»)؛ بخش ۴ = قاعده‌ی بی‌کلاس.
> بازه‌ی `a-b` = از خط a تا b؛ بلوک‌های پیوسته (بدون قاعده‌ی دیگری در میان) ادغام شده‌اند؛ `[…]` = داخل @media/@supports. یک قاعده با چند کلاسِ موضوع در چند گروه می‌آید.

## ۱) ماژول‌های features/ (کلاس‌های اختصاصی)

### features/ai-chat.js — 16 کلاس، 73 قاعده
کلاس‌ها: bot, chat-empty, chat-empty-icon, chat-header, chat-header-btn, chat-input-area, chat-messages, chat-msg, chat-quick, chat-setup-body, chat-setup-desc, chat-setup-icon, chat-setup-title, chat-title, chat-toggle-row, connected
پیشوندها: chat-(14)
- styles/legacy/styles.css: 807, 832-833, 835-853, 856-875
- styles/legacy/theme-v62.css: 287
- styles/legacy/theme-v62-complete.css: 158-169, 281, 443-459
- styles/legacy/theme-v646-light.css: 223-234, 243-244, 558-565, 571-580

### features/all-courses.js — 13 کلاس، 39 قاعده
کلاس‌ها: cc-badge, cc-d2, cc-d3, cc-kind, cc-ph-all, cc-ph-fact, cc-ph-term, cc-phase, cc-phases, cc-stats, cc-stats-kind, cc-top, course-card-name
پیشوندها: cc-(12)
- styles/legacy/styles.css: 281
- styles/legacy/theme-v62-complete.css: 193
- styles/legacy/theme-v64.css: 57-60, 67, 487-489, 636-640, 644-649, 657-659, 711-714, 729-732 ; [@media (max-width: 480px)] 198, 650 ; [@media (max-width: 520px)] 223, 225-227, 229, 716-717, 734-735 ; [@media (prefers-reduced-motion: reduce)] 643

### features/card.js — 16 کلاس، 50 قاعده
کلاس‌ها: card-actions, card-badges, card-badges-stack, card-hard-under, card-header, card-header-full, card-section, card-section-label, card-title-block, is-hard, is-problem, mnemonic, phrase, term-card, term-en-row, term-full-tools
پیشوندها: card-(9) term-(3) is-(2)
- styles/legacy/styles.css: 402-415, 429, 438, 444-445, 447-451
- styles/legacy/theme-v62.css: 237
- styles/legacy/theme-v62-complete.css: 117-134, 220-224, 228-231, 233-235 ; [@media (max-width: 700px)] 493
- styles/legacy/theme-v64.css: 961, 1088, 1090, 1286-1288, 1291-1292, 1314, 1389-1390, 1392-1393
- styles/legacy/theme-v646-light.css: 129-176, 394-396, 398-401

### features/charts.js — 5 کلاس، 23 قاعده
کلاس‌ها: chart-container, chart-empty, chart-title, chart-wrap, v62-chart-svg
- styles/legacy/styles.css: 742-745
- styles/legacy/theme-v62.css: 141-159, 260, 339-341
- styles/legacy/theme-v62-complete.css: 117-128, 413-417 ; [@media (max-width: 700px)] 508-509
- styles/legacy/theme-v646-light.css: 129-170, 186-189, 487-488

### features/command-palette.js — 7 کلاس، 23 قاعده
کلاس‌ها: palette, palette-empty, palette-footer, palette-input, palette-item, palette-overlay, palette-results
- styles/legacy/styles.css: 760-765, 774, 776, 778-780
- styles/legacy/theme-v62-complete.css: 379-385
- styles/legacy/theme-v646-light.css: 99-100, 552-557, 562-565, 567-570

### features/developer.js — 9 کلاس، 32 قاعده
کلاس‌ها: dev-actions, dev-chip, dev-version, log-line, log-msg, log-time, log-type, log-viewer, warn
پیشوندها: log-(5) dev-(3)
- styles/legacy/styles.css: 712-725
- styles/legacy/theme-v62-complete.css: 424, 429-434 ; [@media (max-width: 700px)] 512-513
- styles/legacy/theme-v646-light.css: 535-543

### features/facts-view.js — 62 کلاس، 200 قاعده
کلاس‌ها: crumb, crumb-current, eye-ball, eye-iris, eye-lid, eye-pupil, eye-shine, eye-svg, eyes, fact-a, fact-anchor, fact-body, fact-cap, fact-card, fact-check, fact-dd, fact-filters, fact-foot, fact-grades, fact-head, fact-leech, fact-level, fact-list, fact-meta, fact-meta-tags, fact-mode, fact-pills, fact-q, fact-rel, fact-results, fact-reveal, fact-row-hard, fact-row-sub, fact-row-sub-label, fact-row-sub-text, fact-search, fact-section, fact-sessions, fact-src, fact-src-warn, fact-terms, fq-hit, fs-hit, has-sub, is-current, lesson-tab, lesson-tabs, no-pen, proposed, q-hit, q-pen, rel-body, rel-box-exception, rel-ico, rel-label, rel-txt, sheet-crumbs, sheet-full-btn, sheet-full-txt, sheet-sec, term-chip, term-mn
پیشوندها: fact-(32) eye-(6) rel-(5) sheet-(4) lesson-(2) q-(2) term-(2)
- styles/legacy/styles.css: 1110-1113, 1115-1126, 1128, 1134, 1139, 1145-1146, 1153-1154 ; [@media (max-width: 480px)] 1140
- styles/legacy/theme-v62.css: 141-158, 209-211, 237-244, 248
- styles/legacy/theme-v62-complete.css: 117-134, 158-172, 196-210, 263, 278, 280-285, 287-302, 305, 313-314, 317-318 ; [@media (max-width: 700px)] 490, 493, 497 ; [@media (min-width: 900px)] 528
- styles/legacy/theme-v64.css: 93-95, 204, 266-271, 379-382, 440-441, 443-454, 467, 565, 920-923, 925-940, 955, 973-981, 983, 991, 996, 1005-1010, 1012-1013, 1048, 1052-1058, 1060-1063, 1072-1073, 1077-1086, 1117-1120, 1129-1133, 1135, 1309, 1318-1324, 1366-1367, 1378-1379, 1381, 1407-1413 ; [@media (prefers-reduced-motion: reduce)] 954, 1059, 1134
- styles/legacy/theme-v646-light.css: 129-170, 180-181, 223-240, 243-244, 306-328, 403-406, 408-419, 450-453, 481-483, 562-566

### features/flashcard.js — 21 کلاس، 108 قاعده
کلاس‌ها: fc-badge, fc-labels, fc-related, fc-speak, fc-tool-wrap, flashcard-container, flashcard-face, flashcard-front, flashcard-mnemonic, flipped, grade-again, grade-btn, grade-easy, grade-good, grade-group, grade-hard, review-start, study-mode-toggle, term-list, term-row-en, term-row-fa
پیشوندها: grade-(6) fc-(5) flashcard-(4) term-(3)
- styles/legacy/styles.css: 382-391, 454-456, 474, 476-496, 517-524, 1038-1052 ; [@media (max-width: 600px)] 989
- styles/legacy/theme-v62.css: 212, 216, 221-230, 235 ; [@media (max-width: 600px)] 326-327
- styles/legacy/theme-v62-complete.css: 196-206, 237, 246-253, 258, 263-268 ; [@media (max-width: 700px)] 495, 497 ; [@media (min-width: 900px)] 527
- styles/legacy/theme-v64.css: 18-20, 22, 24, 88-89, 196, 203, 292, 303-304, 314-318, 338, 343-344, 379-382, 418-419, 432-435, 477-479, 483, 529-530, 539-543, 565, 878, 880, 886, 889, 966, 969, 1042, 1298-1299 ; [@media (prefers-reduced-motion: reduce)] 191 ; [@media (max-width: 760px)] 350-351 ; [@media (max-width: 700px)] 1303
- styles/legacy/theme-v646-light.css: 306-321, 340-345, 354, 357-358, 361, 371-390, 393, 602-608, 612

### features/help.js — 7 کلاس، 8 قاعده
کلاس‌ها: help-desc, help-ic, help-item, help-list, help-modal, help-note, help-title
- styles/legacy/theme-v64.css: 356-363

### features/home.js — 12 کلاس، 34 قاعده
کلاس‌ها: continue-art, continue-card, continue-copy, continue-ic, continue-seg, continue-sep, continue-shade, home-review-action, home-review-actions, home-review-card, home-v62, home-v64
پیشوندها: continue-(7) home-(5)
- styles/legacy/styles.css: 245-257
- styles/legacy/theme-v62.css: 164, 198, 352, 354-357 ; [@media (min-width: 900px)] 315
- styles/legacy/theme-v62-complete.css: 54, 187-189
- styles/legacy/theme-v64.css: 146-151, 202, 742-744
- styles/legacy/theme-v646-light.css: 129-170, 265-267, 297, 300-301

### features/onboarding.js — 7 کلاس، 13 قاعده
کلاس‌ها: onboarding-icon, onboarding-list, onboarding-modal, onboarding-step, onboarding-step-desc, onboarding-step-num, onboarding-step-title
- styles/legacy/styles.css: 783-789
- styles/legacy/theme-v62-complete.css: 470-472
- styles/legacy/theme-v646-light.css: 129-170, 547, 591-595

### features/persian-calendar.js — 4 کلاس، 16 قاعده
کلاس‌ها: calendar-day, calendar-dow, calendar-grid, today
- styles/legacy/styles.css: 293-301
- styles/legacy/theme-v62.css: 264-265
- styles/legacy/theme-v62-complete.css: 398-400
- styles/legacy/theme-v646-light.css: 489-494

### features/profile.js — 9 کلاس، 11 قاعده
کلاس‌ها: pf-card, pf-hint, pf-input, pf-label, pf-link, pf-row, pf-save, profile-body, profile-page
پیشوندها: pf-(7) profile-(2)
- styles/legacy/theme-v64.css: 206, 213
- styles/features/profile.css: 7-19

### features/progress.js — 26 کلاس، 86 قاعده
کلاس‌ها: achievement, achievements-list, ai-summary-card, ai-summary-content, ai-summary-header, ai-summary-icon, ai-summary-title, calendar-header, calendar-widget, mastery-bar, mastery-dot, mastery-legend, mastery-legend-item, mastery-overview, mastery-segment, mastery-summary, mastery-summary-label, mastery-summary-value, progress-block, progress-explainer, progress-page-title, stat-card, stat-label, stat-value, stats-grid, unlocked
پیشوندها: mastery-(9) ai-(5) progress-(3) stat-(3) calendar-(2)
- styles/legacy/styles.css: 286-291, 303-334, 336-346, 1055-1093 ; [@media (min-width: 640px)] 335 ; [@media (max-width: 600px)] 990
- styles/legacy/theme-v62.css: 139-161, 261-263 ; [@media (max-width: 600px)] 330
- styles/legacy/theme-v62-complete.css: 56, 117-128, 388-391, 393-397, 401-412 ; [@media (max-width: 700px)] 505-507
- styles/legacy/theme-v646-light.css: 129-170, 183-189, 194-204, 495-502

### features/quiz-logic.js — 9 کلاس، 16 قاعده
کلاس‌ها: arrive, dim, picked, qc-cross, qc-svg, qc-tick, qx1, qx2, qz-tag
پیشوندها: qc-(3)
- styles/legacy/theme-v64.css: 1174-1187, 1205 ; [@media (prefers-reduced-motion: reduce)] 1195
- styles/features/quiz.css: 41-43, 45-46 ; [@media (prefers-reduced-motion: reduce)] 48

### features/quiz.js — 56 کلاس، 159 قاعده
کلاس‌ها: combo-badge, hint-text, is-new, is-open, option-desc, option-label, option-radio, quiz-actions, quiz-check, quiz-input, quiz-nav, quiz-next, quiz-options, quiz-prev, quiz-progress, quiz-progress-bar, quiz-progress-fill, quiz-progress-text, quiz-question, quiz-review, quiz-step, quiz-top, quiz-top-left, quiz-view, qz-actions, qz-answer, qz-bg, qz-end, qz-field, qz-fields, qz-finish, qz-hint-row, qz-ico, qz-leave, qz-lock, qz-lock-big, qz-locked, qz-modes-label, qz-rest, qz-slot, qz-title, qz-view, review-answers, review-body, review-item, review-num, review-term, round-info, session-locked, session-locked-icon, session-locked-text, session-locked-title, slider, slider-label, slider-wrap, timer-badge
پیشوندها: qz-(18) quiz-(17) review-(5) session-(4) option-(3) is-(2) slider-(2)
- styles/legacy/styles.css: 587-615, 628-643, 645-654, 663-667, 673-680, 682-688 ; [@media (max-width: 600px)] 984
- styles/legacy/theme-v62.css: 251-252, 256-257
- styles/legacy/theme-v62-complete.css: 117-134, 158-172, 323, 326-338, 344-347, 349-354, 358-360, 362, 364-367 ; [@media (max-width: 700px)] 499-501 ; [@media (min-width: 900px)] 526
- styles/legacy/theme-v64.css: 1150-1152, 1160, 1163-1173, 1182-1187, 1208-1228, 1236, 1239, 1253-1256, 1261, 1279-1280 ; [@media (prefers-reduced-motion: reduce)] 1195, 1276-1277 ; [@media (max-width: 380px)] 1274
- styles/legacy/theme-v646-light.css: 129-170, 182, 223-240, 290-294, 440-441, 443-444, 450-453, 455-466, 475-480, 627-638
- styles/features/quiz.css: 11-31, 33-38

### features/renderer.js — 1 کلاس، 2 قاعده
کلاس‌ها: focus-exit
- styles/legacy/styles.css: 922-923

### features/search.js — 4 کلاس، 21 قاعده
کلاس‌ها: filter-input, gate-adv-label, gate-adv-wrap, semi
- styles/legacy/styles.css: 436, 729-733
- styles/legacy/theme-v62.css: 247
- styles/legacy/theme-v62-complete.css: 117-128, 158-172, 176, 377-378
- styles/legacy/theme-v646-light.css: 129-170, 177-178, 223-240, 256, 481-484

### features/session-bar.js — 4 کلاس، 10 قاعده
کلاس‌ها: gate-chip, gate-note, gc-name, gc-pct
- styles/legacy/theme-v64.css: 71-77
- styles/legacy/theme-v646-light.css: 334-337

### features/settings.js — 2 کلاس، 7 قاعده
کلاس‌ها: privacy-page, settings-actions
- styles/legacy/styles.css: 700
- styles/legacy/theme-v62-complete.css: 424, 435-437
- styles/legacy/theme-v646-light.css: 533-534, 591-595

### features/shell-nav.js — 18 کلاس، 80 قاعده
کلاس‌ها: accordion-body, accordion-header, bottom-tabs, chev, collapsed, drawer-brand, drawer-collapse-btn, drawer-footer, drawer-header, drawer-logo, drawer-nav, drawer-overlay, drawer-title, offline-badge, topbar, topbar-btn, topbar-spacer, topbar-title
پیشوندها: drawer-(8) topbar-(3) accordion-(2)
- styles/legacy/styles.css: 137-163, 175-181, 197-210, 213-225, 236-238, 915-920, 994-1002 ; [@media (min-width: 1024px)] 941, 944, 946-967, 973 ; [@media (max-width: 899px)] 1004
- styles/legacy/theme-v62.css: 103-125, 132-134, 297-307 ; [@media (max-width: 600px)] 320-321, 331
- styles/legacy/theme-v62-complete.css: 65-81, 87-89, 91, 94, 99-107, 114 ; [@media (max-width: 700px)] 485-487, 518
- styles/legacy/theme-v64.css: 184-185
- styles/legacy/theme-v646-light.css: 87-96, 99-104, 107-109, 116-120

### features/stories.js — 4 کلاس، 18 قاعده
کلاس‌ها: story-content, story-sub, story-title, story-view
- styles/legacy/styles.css: 736-739 ; [@media (max-width: 600px)] 986
- styles/legacy/theme-v62.css: 141-158
- styles/legacy/theme-v62-complete.css: 117-128, 370-375 ; [@media (max-width: 700px)] 502-503
- styles/legacy/theme-v646-light.css: 129-170, 391-392

ماژول‌های بدون کلاس اختصاصی (کلاس‌هایشان مشترک است یا قاعده‌ای ندارند): features/events.js, features/export-import.js, features/hard-problem.js, features/term-full.js

## ۲) فایل‌های دیگر (کلاس‌های اختصاصی)

### app.js — 19 کلاس، 79 قاعده
کلاس‌ها: context, empty-state, empty-state-icon, fc-extras, fc-meaning, fc-meaning-def, fc-meaning-def-label, fc-meaning-main, fc-meaning-nomain, fc-meaning-rel, fc-sense, fc-sense-label, fc-x, literal, no-meaning, toast, tooltip-related, tooltip-section, word-active
پیشوندها: fc-(10) empty-(2) tooltip-(2)
- styles/legacy/styles.css: 748-749, 752-753, 755, 890-894, 899-901, 1158
- styles/legacy/theme-v62.css: 291
- styles/legacy/theme-v62-complete.css: 117-134, 466-467, 473-475
- styles/legacy/theme-v64.css: 508-512, 723-725, 878, 897-913, 1019-1039, 1141-1145, 1293-1295, 1311-1313, 1398-1401
- styles/legacy/theme-v646-light.css: 129-170, 177-179, 582-585

### core/liquid.js — 12 کلاس، 29 قاعده
کلاس‌ها: donut, donut-arc, donut-bar, donut-text, donut-track, liquid-body, liquid-fill, liquid-label, liquid-meta, liquid-pct, liquid-track, tick-ic
پیشوندها: liquid-(6) donut-(4)
- styles/legacy/theme-v64.css: 32-36, 39-42, 44, 51, 61-66, 174, 195, 372-373, 490, 516, 557, 655 ; [@media (prefers-reduced-motion: reduce)] 190 ; [@media (max-width: 520px)] 224, 228
- styles/legacy/theme-v646-light.css: 508-511

### index.html — 10 کلاس، 42 قاعده
کلاس‌ها: boot-skeleton, chat-fab, chat-panel, modal-overlay, sk-card, sk-line, toast-wrap, update-banner, update-banner-dismiss, update-banner-text
پیشوندها: update-(3) chat-(2) sk-(2)
- styles/legacy/styles.css: 793-807, 813-831, 878-880, 889, 907-909, 911-920, 927-929 ; [@media (min-width: 900px)] 810 ; [@media (max-width: 600px)] 985
- styles/legacy/theme-v62.css: 286, 292-294
- styles/legacy/theme-v62-complete.css: 440-442, 460, 465, 469 ; [@media (max-width: 700px)] 516-517
- styles/legacy/theme-v646-light.css: 126, 446-447, 550-557, 587-588, 590

### ui/back-to-links.js — 5 کلاس، 19 قاعده
کلاس‌ها: back-links-fab, blf-ico, blf-label, blf-label-in, blf-orb
- styles/legacy/theme-v64.css: 1420-1434, 1437-1448, 1451-1462 ; [@media (prefers-reduced-motion: reduce)] 1465-1467

### ui/course-window.js — 4 کلاس، 7 قاعده
کلاس‌ها: cw-tab, cw-topic, cw-topics, is-last
- styles/legacy/theme-v64.css: 49-50, 52-53, 210
- styles/legacy/theme-v646-light.css: 513-514

### ui/home.js — 42 کلاس، 117 قاعده
کلاس‌ها: ac-arrow, ac-body, ac-box, ac-empty, ac-item, ac-sub, ac-title, ac-type, dk, dk-body, dk-card, dk-dot, dk-dots, dk-slide, dk-title, dk-track, dk-view, hero-avatar, hero-avatar-ic, hero-name, hero-profile, home-hero, home-hero-art, home-hero-shade, home-search, hs-box, hs-count, hs-ic, hs-input, rs-card, rs-chip, rs-chips, rs-count, rs-fa, rs-field, rs-list, rs-lv, rs-meta, rs-more, rs-title, rs-top, rs-type
پیشوندها: rs-(13) ac-(8) dk-(8) hero-(4) home-(4) hs-(4)
- styles/legacy/theme-v62.css: 165-196 ; [@media (min-width: 900px)] 316 ; [@media (max-width: 600px)] 322-324
- styles/legacy/theme-v62-complete.css: 183-184 ; [@media (max-width: 380px)] 522
- styles/legacy/theme-v64.css: 114-143, 154-159, 195, 205, 211-212, 217, 609-631, 674-704, 707, 750, 1098-1100, 1106, 1108, 1336-1340, 1347 ; [@media (prefers-reduced-motion: reduce)] 190, 706, 1107, 1346
- styles/legacy/theme-v646-light.css: 129-170, 264, 266-279, 522-528

### ui/markdown.js — 1 کلاس، 2 قاعده
کلاس‌ها: md-pre
- styles/legacy/styles.css: 854-855

### ui/quiz-result.js — 19 کلاس، 32 قاعده
کلاس‌ها: bad, down, good, qr, qr-arc, qr-chart, qr-delta, qr-donut, qr-hero, qr-note, qr-pane, qr-row, qr-rows, qr-score, qr-side, qr-sub, qr-tabs, qr-title, qr-track
پیشوندها: qr-(15)
- styles/shared/quiz-result.css: 7-44

### ui/report-sheet.js — 5 کلاس، 11 قاعده
کلاس‌ها: fact-report-title, report-code, report-hint, report-msg, report-send
- styles/legacy/theme-v64.css: 464-465
- styles/legacy/theme-v646-light.css: 366
- styles/shared/report-sheet.css: 7-15 ; [@media (prefers-reduced-motion: reduce)] 22

### ui/shared.js — 15 کلاس، 74 قاعده
کلاس‌ها: crumb-arrow, crumb-back, crumb-head, crumb-title, ring-q, session-actions, session-ring, sk-bone, sk-card-box, sk-wrap, vdd-btn, vdd-chev, vdd-count, vdd-cur, vdd-list
پیشوندها: vdd-(5) crumb-(4) sk-(3) session-(2)
- styles/legacy/styles.css: 366-369, 915-920
- styles/legacy/theme-v62-complete.css: 217-218
- styles/legacy/theme-v64.css: 70, 100-103, 104-108, 179, 181, 194, 207, 240-242, 244-245, 745, 804-812, 815-821, 869-870, 986, 1229-1235, 1237-1238, 1240, 1243-1246, 1279-1280, 1329, 1359-1361 ; [@media (prefers-reduced-motion: reduce)] 189-190, 865-866, 1276-1277 ; [@media (max-width: 360px)] 863, 863
- styles/legacy/theme-v646-light.css: 272-273, 333, 445, 517-518, 617-621, 639-641

### ui/stats.js — 42 کلاس، 113 قاعده
کلاس‌ها: busy, done, gf, gf-bg, gf-cell, gf-grow, gf-input, gf-kind, gf-mode, gf-num, gf-numbox, gf-period, gf-r1, gf-r2, gf-r2-in, gf-r2-pad, gf-r3, gf-r3-in, gf-r3-pad, gf-save, gf-save-face, gf-save-ic, gf-save-idle, gf-save-ok, gf-unit, gf-unit-w, gl-bar, gl-hint, goals-page, hg-row, home-goal-card, home-goal-kicker, home-goal-link, home-goal-top, home-section-kicker, home-text-action, shake, stat6-face, stat6-flip, stat6-label, stat6-sub, stat6-value
پیشوندها: gf-(23) home-(6) stat6-(5) gl-(2)
- styles/legacy/theme-v62.css: 197, 201-206 ; [@media (max-width: 600px)] 325
- styles/legacy/theme-v62-complete.css: 182, 185-186
- styles/legacy/theme-v64.css: 169-174, 175-176, 195, 216, 753-756, 765-776, 781-800, 804-806, 811, 830-843, 847-850, 852-859, 861, 869-871, 1356-1358 ; [@media (prefers-reduced-motion: reduce)] 190, 865-867 ; [@media (max-width: 600px)] 757 ; [@media (max-width: 360px)] 863
- styles/legacy/theme-v646-light.css: 129-170, 282-289, 295, 503-504, 515-516, 615-617, 620, 623-624

### ui/svg-icons.js — 1 کلاس، 29 قاعده
کلاس‌ها: icon
- styles/legacy/styles.css: 131, 750-751, 775, 777, 1013-1014
- styles/legacy/theme-v62.css: 310-311
- styles/legacy/theme-v62-complete.css: 60, 96, 111-112, 392, 422
- styles/legacy/theme-v64.css: 258, 299, 345, 421, 551, 577, 675, 884, 964
- styles/legacy/theme-v646-light.css: 111-112, 114, 122, 124, 190-193

## ۳) پیشوند اصلی کلاس (کلاس‌های مشترک یا بدون کاربرد لفظی در JS)

### admin- — 3 کلاس، 4 قاعده
کلاس‌ها: admin-header, admin-panel, admin-shell
- styles/legacy/theme-v62-complete.css: 478-480
- styles/legacy/theme-v646-light.css: 129-170

### card- — 2 کلاس، 7 قاعده
کلاس‌ها: card, card-section-content
- styles/legacy/styles.css: 446
- styles/legacy/theme-v62.css: 237
- styles/legacy/theme-v62-complete.css: 117-134, 232
- styles/legacy/theme-v646-light.css: 129-170, 397

### content- — 5 کلاس، 12 قاعده
کلاس‌ها: content, content-bidirectional, content-gate1, content-gate2, content-gate3
- styles/legacy/styles.css: 166-171, 921 ; [@media (min-width: 1024px)] 942 ; [@media (max-width: 600px)] 983 ; [@media (max-width: 899px)] 1005
- styles/legacy/theme-v62.css: 97-99 ; [@media (max-width: 600px)] 319
- styles/legacy/theme-v62-complete.css: 49-53 ; [@media (max-width: 700px)] 484 ; [@media (min-width: 900px)] 525
- styles/legacy/theme-v64.css: [@media (max-width: 899px)] 1200-1202
- styles/legacy/theme-v646-light.css: 83

### course- — 3 کلاس، 15 قاعده
کلاس‌ها: course-card, course-card-progress, course-window
- styles/legacy/styles.css: 271-280
- styles/legacy/theme-v62.css: 141-158, 237
- styles/legacy/theme-v62-complete.css: 117-128, 191-192 ; [@media (max-width: 700px)] 489
- styles/legacy/theme-v64.css: 47, 56 ; [@media (max-width: 520px)] 222
- styles/legacy/theme-v646-light.css: 129-176, 290-294

### daily- — 2 کلاس، 5 قاعده
کلاس‌ها: daily-goal-bar, daily-goal-card
- styles/legacy/theme-v62.css: 141-158
- styles/legacy/theme-v62-complete.css: 117-128
- styles/legacy/theme-v646-light.css: 129-170, 290-294

### dependency- — 2 کلاس، 10 قاعده
کلاس‌ها: dependency-alert, dependency-alert-icon
- styles/legacy/theme-v62.css: 342-351
- styles/legacy/theme-v646-light.css: 129-170, 596-599

### dot- — 6 کلاس، 11 قاعده
کلاس‌ها: dot, dot-consolidated, dot-learning, dot-mastered, dot-new, dot-relearning
- styles/legacy/styles.css: 834, 1137-1138
- styles/legacy/theme-v62-complete.css: 308-309
- styles/legacy/theme-v646-light.css: 428

### drawer- — 3 کلاس، 27 قاعده
کلاس‌ها: drawer, drawer-link, drawer-sub
- styles/legacy/styles.css: 183-195, 211, 227-235, 915-920 ; [@media (min-width: 1024px)] 943, 948-956, 968-972
- styles/legacy/theme-v62.css: 128-131, 134-136
- styles/legacy/theme-v62-complete.css: 82-86, 90, 95, 97-98
- styles/legacy/theme-v646-light.css: 98, 105, 108-110, 113

### due- — 5 کلاس، 14 قاعده
کلاس‌ها: due-queue-card, due-queue-icon, due-queue-info, due-queue-sub, due-queue-title
- styles/legacy/styles.css: 1017-1035
- styles/legacy/theme-v62.css: 199-200, 353
- styles/legacy/theme-v62-complete.css: 117-128
- styles/legacy/theme-v646-light.css: 129-170, 298-299, 302

### fact- — 7 کلاس، 38 قاعده
کلاس‌ها: fact, fact-count, fact-id, fact-pos, fact-row, fact-row-q, fact-rows
- styles/legacy/styles.css: 1113, 1135-1136
- styles/legacy/theme-v62.css: 237, 245-246, 356
- styles/legacy/theme-v62-complete.css: 286, 304, 306-307
- styles/legacy/theme-v64.css: 81-87, 96, 442, 990, 992-993, 997, 1013, 1050-1052, 1378, 1380-1382
- styles/legacy/theme-v646-light.css: 301, 403-407, 420-426

### fc- — 7 کلاس، 59 قاعده
کلاس‌ها: fc-bottom-row, fc-hard, fc-pill, fc-pill-label, fc-report, fc-tool, fc-tools
- styles/legacy/theme-v64.css: 290-291, 293-302, 305-312, 322, 401, 403-408, 454-463, 475-476, 480-483, 545, 550-552, 576-578, 604-605, 882-885, 887-888, 962-965, 967-968 ; [@media (prefers-reduced-motion: reduce)] 320
- styles/legacy/theme-v646-light.css: 356, 359-360, 363-365, 609-612

### filter- — 2 کلاس، 13 قاعده
کلاس‌ها: filter-grid, filter-select
- styles/legacy/styles.css: 728-730
- styles/legacy/theme-v62.css: 247
- styles/legacy/theme-v62-complete.css: 158-172, 376 ; [@media (max-width: 700px)] 504
- styles/legacy/theme-v646-light.css: 129-170, 180-181, 223-240

### flashcard- — 8 کلاس، 44 قاعده
کلاس‌ها: flashcard, flashcard-actions, flashcard-back, flashcard-nav-row, flashcard-progress, flashcard-progress-bar, flashcard-progress-fill, flashcard-usage
- styles/legacy/styles.css: 458-475, 497-502, 509-516, 527-535
- styles/legacy/theme-v62.css: 217-220, 232, 234 ; [@media (max-width: 600px)] 326, 328
- styles/legacy/theme-v62-complete.css: 238-245, 255, 257, 259-261 ; [@media (max-width: 700px)] 494, 496
- styles/legacy/theme-v64.css: 17, 21, 23, 337-338, 388-391, 468, 567, 878-879, 894
- styles/legacy/theme-v646-light.css: 290-294, 346, 351-353

### grade- — 4 کلاس، 16 قاعده
کلاس‌ها: grade-1, grade-2, grade-3, grade-4
- styles/legacy/styles.css: 1130-1133
- styles/legacy/theme-v62-complete.css: 265-268
- styles/legacy/theme-v646-light.css: 371-386

### home- — 3 کلاس، 4 قاعده
کلاس‌ها: home-eyebrow, home-metric, home-shortcut
- styles/legacy/theme-v62.css: 197
- styles/legacy/theme-v62-complete.css: 182
- styles/legacy/theme-v646-light.css: 129-176

### lg- — 4 کلاس، 10 قاعده
کلاس‌ها: lg, lg-count, lg-done, lg-tick
- styles/legacy/theme-v62-complete.css: 152
- styles/legacy/theme-v64.css: 117, 328-331, 596-597
- styles/legacy/theme-v646-light.css: 429-432, 435

### liquid- — 2 کلاس، 12 قاعده
کلاس‌ها: liquid, liquid-wave
- styles/legacy/theme-v64.css: 27-31, 38, 43-44, 194 ; [@media (prefers-reduced-motion: reduce)] 189, 192
- styles/legacy/theme-v646-light.css: 507, 512

### list- — 2 کلاس، 12 قاعده
کلاس‌ها: list-group, list-progress
- styles/legacy/theme-v64.css: 91-92, 332, 340-342, 422-423, 534
- styles/legacy/theme-v646-light.css: 429-434

### mastery- — 5 کلاس، 10 قاعده
کلاس‌ها: mastery-consolidated, mastery-learning, mastery-mastered, mastery-new, mastery-relearning
- styles/legacy/styles.css: 1074-1078, 1086-1090

### modal- — 8 کلاس، 44 قاعده
کلاس‌ها: modal, modal-actions, modal-input, modal-label, modal-select, modal-status, modal-sub, modal-title
- styles/legacy/styles.css: 690-696, 705-709, 881-884, 1114, 1143, 1156
- styles/legacy/theme-v62.css: 247, 287-288
- styles/legacy/theme-v62-complete.css: 158-173, 279, 324-325, 428, 461-464 ; [@media (max-width: 700px)] 491
- styles/legacy/theme-v64.css: 1220-1221 ; [@media (max-width: 380px)] 1274
- styles/legacy/theme-v646-light.css: 223-241, 454-462, 544-546, 552-561, 591-595

### option- — 2 کلاس، 27 قاعده
کلاس‌ها: option-detail, option-row
- styles/legacy/styles.css: 657-662, 668-671
- styles/legacy/theme-v62.css: 141-158, 253-255
- styles/legacy/theme-v62-complete.css: 355-357, 360-361
- styles/legacy/theme-v64.css: 1257-1259
- styles/legacy/theme-v646-light.css: 129-170, 450-453, 455-462, 472-474
- styles/features/quiz.css: 8

### profile- — 3 کلاس، 5 قاعده
کلاس‌ها: profile-card, profile-name, profile-user
- styles/legacy/theme-v64.css: 162-163
- styles/legacy/theme-v646-light.css: 129-170, 515-516

### qc- — 2 کلاس، 3 قاعده
کلاس‌ها: qc-ico, qc-txt
- styles/legacy/theme-v64.css: 1161-1162, 1204

### quiz- — 3 کلاس، 25 قاعده
کلاس‌ها: quiz-option, quiz-review-title, quiz-sub
- styles/legacy/styles.css: 616-626, 644
- styles/legacy/theme-v62-complete.css: 339-343, 348
- styles/legacy/theme-v646-light.css: 455-462, 467-471, 481-483
- styles/features/quiz.css: 41-45 ; [@media (prefers-reduced-motion: reduce)] 48

### rel- — 3 کلاس، 6 قاعده
کلاس‌ها: rel-box-children, rel-box-contrast, rel-box-similar
- styles/legacy/theme-v64.css: 1069-1071, 1074-1076

### session- — 8 کلاس، 49 قاعده
کلاس‌ها: session-bar, session-circle, session-circles, session-complete-actions, session-complete-card, session-complete-icon, session-num, session-ready
- styles/legacy/styles.css: 349-365, 370-379, 544-568, 677-681
- styles/legacy/theme-v62.css: 214-215
- styles/legacy/theme-v62-complete.css: 117-134, 211-216, 270-274, 362-363
- styles/legacy/theme-v64.css: 78, 427-428, 436, 538, 598, 669, 982, 1147
- styles/legacy/theme-v646-light.css: 129-170, 329-332, 438-442

### settings- — 3 کلاس، 13 قاعده
کلاس‌ها: settings-desc, settings-group, settings-title
- styles/legacy/styles.css: 698-699
- styles/legacy/theme-v62.css: 141-158
- styles/legacy/theme-v62-complete.css: 117-128, 420-421, 423 ; [@media (max-width: 700px)] 510
- styles/legacy/theme-v646-light.css: 129-170, 186-189, 531-532, 591-595

### sheet- — 5 کلاس، 23 قاعده
کلاس‌ها: sheet, sheet-actions, sheet-body, sheet-overlay, sheet-title
- styles/legacy/styles.css: 1147-1148, 1152 ; [@media (prefers-reduced-motion: reduce)] 1150 ; [@media (min-width: 700px)] 1151
- styles/legacy/theme-v62.css: 289-290
- styles/legacy/theme-v62-complete.css: 310-312, 315-316, 319 ; [@media (max-width: 700px)] 514-515
- styles/legacy/theme-v64.css: 970, 998-999 ; [@media (max-width: 480px)] 1000
- styles/legacy/theme-v646-light.css: 550-561, 591-595

### stat6- — 2 کلاس، 6 قاعده
کلاس‌ها: stat6, stat6-card
- styles/legacy/theme-v64.css: 167-168, 208 ; [@media (max-width: 480px)] 198
- styles/legacy/theme-v646-light.css: 129-170

### t- — 2 کلاس، 4 قاعده
کلاس‌ها: t-note, t-term
- styles/legacy/theme-v64.css: 141
- styles/legacy/theme-v646-light.css: 278-279

### term- — 6 کلاس، 51 قاعده
کلاس‌ها: term-en, term-fa, term-pronounce, term-row, term-row-hard, term-row-tags
- styles/legacy/styles.css: 417-427, 504-508, 1157 ; [@media (max-width: 600px)] 987
- styles/legacy/theme-v62.css: 231, 233
- styles/legacy/theme-v62-complete.css: 225-227, 254, 256
- styles/legacy/theme-v64.css: 82-86, 90, 283-289, 345, 402, 416-417, 421, 525-527, 544, 590, 877, 893, 1112, 1289-1290, 1297, 1300, 1391 ; [@media (max-width: 760px)] 349 ; [@media (max-width: 700px)] 532, 1302
- styles/legacy/theme-v646-light.css: 347-350, 367-368, 389-392, 420-425, 427

### tooltip- — 2 کلاس، 8 قاعده
کلاس‌ها: tooltip, tooltip-target
- styles/legacy/styles.css: 897-898, 902
- styles/legacy/theme-v62-complete.css: 468
- styles/legacy/theme-v64.css: 505, 510, 664
- styles/legacy/theme-v646-light.css: 586

### vdd- — 3 کلاس، 35 قاعده
کلاس‌ها: vdd, vdd-label, vdd-opt
- styles/legacy/theme-v64.css: 99, 103, 109-111, 803, 813-814, 822-825, 869, 1241-1242, 1247-1251, 1279, 1362 ; [@media (max-width: 360px)] 863 ; [@media (prefers-reduced-motion: reduce)] 865, 1276 ; [@media (max-width: 380px)] 1274
- styles/legacy/theme-v646-light.css: 519-521, 622
- styles/features/quiz.css: 7

### widget- — 3 کلاس، 8 قاعده
کلاس‌ها: widget, widget-label, widget-value
- styles/legacy/theme-v62.css: 141-161
- styles/legacy/theme-v62-complete.css: 117-128
- styles/legacy/theme-v646-light.css: 129-170, 194-204

### کلاس‌های تکیِ بدون پیشوند مشترک — 60 کلاس
- accordion — styles/legacy/theme-v62-complete.css 92-93 | styles/legacy/theme-v646-light.css 106
- achievements-widget — styles/legacy/styles.css 286-290 | styles/legacy/theme-v62.css 141-158 | styles/legacy/theme-v62-complete.css 117-128, 397 | styles/legacy/theme-v646-light.css 129-170
- active — styles/legacy/styles.css 153, 234, 299, 301, 378, 392-396, 776, 806, 1012, 1112 | styles/legacy/theme-v62.css 119-124, 135, 211, 213, 215, 264, 309 | styles/legacy/theme-v62-complete.css 81, 97-98, 109-110, 207-210, 214, 384, 400 | styles/legacy/theme-v64.css 50 | styles/legacy/theme-v646-light.css 94-95, 113, 123, 322-328, 330, 491-492, 513, 567-568
- api-key-row — styles/legacy/styles.css 701-704 | styles/legacy/theme-v62.css 287 | styles/legacy/theme-v62-complete.css 158-169, 426-427 | styles/legacy/theme-v646-light.css 223-234, 242
- badge — styles/legacy/styles.css 430-442 | styles/legacy/theme-v62-complete.css 174-179 | styles/legacy/theme-v64.css 339, 420, 528, 881, 1043-1044, 1089 | styles/legacy/theme-v646-light.css 254-260, 355
- beta-note — styles/legacy/styles.css 1146
- bottom-tabs__item — styles/legacy/styles.css 1007-1012 | styles/legacy/theme-v62.css 308-309 ; [@media (max-width: 600px)] 332 | styles/legacy/theme-v62-complete.css 108-110, 113 ; [@media (max-width: 700px)] 519 | styles/legacy/theme-v646-light.css 121, 123
- btn — styles/legacy/styles.css 536-539, 571-584, 754, 1129, 1155 ; [@media (min-width: 1024px)] 949-956, 974-978 ; [@media (max-width: 600px)] 988 | styles/legacy/theme-v62.css 236, 268-285 ; [@media (max-width: 600px)] 329 | styles/legacy/theme-v62-complete.css 135-153, 202-209, 262, 264, 303, 320, 425 ; [@media (max-width: 700px)] 498, 511 | styles/legacy/theme-v64.css 216, 250-252, 257, 272-279, 383-384, 392, 432-435, 496, 500, 539, 566, 568, 596-597, 1153-1158, 1262-1265, 1279 ; [@media (max-width: 700px)] 254, 386, 498 ; [@media (max-width: 600px)] 260, 394, 570 ; [@media (max-width: 380px)] 1197 ; [@media (prefers-reduced-motion: reduce)] 1276 | styles/legacy/theme-v646-light.css 194-222, 251, 312-328, 602-604 | styles/features/quiz.css 32
- calendar-title — styles/legacy/styles.css 292 | styles/legacy/theme-v646-light.css 493-494
- cards-grid — styles/legacy/styles.css 399 ; [@media (max-width: 600px)] 400 | styles/legacy/theme-v62-complete.css 219 ; [@media (max-width: 700px)] 492
- consolidated — styles/legacy/styles.css 440 | styles/legacy/theme-v62-complete.css 179 | styles/legacy/theme-v646-light.css 260
- container — styles/legacy/styles.css 172 | styles/legacy/theme-v62.css 100 | styles/legacy/theme-v62-complete.css 54-55
- continue-arrow — styles/legacy/theme-v64.css 201
- correct — styles/legacy/styles.css 624, 646 | styles/legacy/theme-v62-complete.css 342, 350 | styles/legacy/theme-v646-light.css 470, 477 | styles/features/quiz.css 42, 44 ; [@media (prefers-reduced-motion: reduce)] 48
- courses-grid — styles/legacy/styles.css 267 ; [@media (min-width: 640px)] 268 ; [@media (min-width: 900px)] 269 | styles/legacy/theme-v62-complete.css 190 ; [@media (max-width: 700px)] 488
- crumb-sep — styles/legacy/theme-v64.css 243, 924, 1011
- cw-tabs — styles/legacy/theme-v64.css 48
- danger — styles/legacy/styles.css 579-580 | styles/legacy/theme-v62-complete.css 149 | styles/legacy/theme-v646-light.css 214, 216
- disabled — styles/legacy/styles.css 235, 670-671
- empty — styles/legacy/theme-v64.css 43
- en — styles/legacy/styles.css 130 | styles/features/quiz.css 37
- err — styles/legacy/styles.css 708 | styles/legacy/theme-v646-light.css 545
- error — styles/legacy/styles.css 844, 893 | styles/legacy/theme-v62-complete.css 451, 467 | styles/legacy/theme-v646-light.css 584
- flip — styles/legacy/theme-v64.css 208
- fullscreen — styles/legacy/styles.css 831 | styles/legacy/theme-v62-complete.css [@media (max-width: 700px)] 517
- gate — styles/legacy/styles.css 439 | styles/legacy/theme-v62-complete.css 117-134 | styles/legacy/theme-v646-light.css 129-170
- ghost — styles/legacy/styles.css 583 | styles/legacy/theme-v62.css 283 | styles/legacy/theme-v62-complete.css 148 | styles/legacy/theme-v646-light.css 212-213
- hard — styles/legacy/styles.css 441 | styles/legacy/theme-v62-complete.css 177 | styles/legacy/theme-v646-light.css 257-258
- info — styles/legacy/styles.css 894 | styles/legacy/theme-v62-complete.css 467 | styles/legacy/theme-v646-light.css 585
- is-opened — styles/legacy/theme-v64.css 86 | styles/legacy/theme-v646-light.css 424-425
- loading — styles/legacy/styles.css 709, 755, 845 | styles/legacy/theme-v646-light.css 546
- ltr-run — styles/legacy/styles.css 1144
- ok — styles/legacy/styles.css 707, 714 | styles/legacy/theme-v646-light.css 537, 544
- on — styles/legacy/theme-v64.css 130, 140, 170, 306, 1058, 1063, 1321-1324 | styles/legacy/theme-v646-light.css 275-276, 360
- opaque — styles/legacy/styles.css 437 | styles/legacy/theme-v62-complete.css 177 | styles/legacy/theme-v646-light.css 257-258
- open — styles/legacy/styles.css 195, 830 | styles/legacy/theme-v62-complete.css 93 | styles/legacy/theme-v64.css 462, 479, 482, 803 | styles/legacy/theme-v646-light.css 106, 365, 608, 611
- page-title — styles/legacy/theme-v62-complete.css 56 | styles/legacy/theme-v64.css 164
- palette-section-title — styles/legacy/styles.css 766-773
- paused — styles/features/quiz.css 20-21
- plain-word — styles/legacy/styles.css 903-904 | styles/legacy/theme-v64.css 506, 508-512 ; [@media (hover: hover)] 507
- primary — styles/legacy/styles.css 577-578 | styles/legacy/theme-v62.css 276-282 | styles/legacy/theme-v62-complete.css 146-147, 207-209 | styles/legacy/theme-v64.css 277-279 | styles/legacy/theme-v646-light.css 206-211, 218-222, 251, 322-328
- problem — styles/legacy/styles.css 442 | styles/legacy/theme-v62-complete.css 178 | styles/legacy/theme-v646-light.css 259
- question-card — styles/legacy/theme-v62.css 252 | styles/legacy/theme-v646-light.css 129-170
- recent-course-card — styles/legacy/theme-v62.css 141-158 | styles/legacy/theme-v62-complete.css 117-128 | styles/legacy/theme-v646-light.css 129-176
- report-sheet — styles/shared/report-sheet.css 18-20 ; [@media (prefers-reduced-motion: reduce)] 22
- reveal — styles/features/quiz.css 41, 44 ; [@media (prefers-reduced-motion: reduce)] 48
- section-title — styles/legacy/theme-v646-light.css 186-189
- selected — styles/legacy/styles.css 662 | styles/legacy/theme-v62.css 255 | styles/legacy/theme-v62-complete.css 341, 356 | styles/legacy/theme-v64.css 1259 | styles/legacy/theme-v646-light.css 469, 474
- show — styles/legacy/styles.css 163, 181, 706, 732, 761, 879, 891, 898, 908
- sm — styles/legacy/theme-v62-complete.css 151
- sr-only — styles/legacy/theme-v64.css 14
- success — styles/legacy/styles.css 892 | styles/legacy/theme-v62-complete.css 467 | styles/legacy/theme-v646-light.css 583
- transparent — styles/legacy/styles.css 435 | styles/legacy/theme-v62-complete.css 175 | styles/legacy/theme-v646-light.css 255
- two — styles/legacy/theme-v62-complete.css 261 | styles/legacy/theme-v64.css 388-391, 567
- up — styles/shared/quiz-result.css 28
- update-banner-btn — styles/legacy/styles.css 910 | styles/legacy/theme-v646-light.css 589
- user — styles/legacy/styles.css 842 | styles/legacy/theme-v62-complete.css 450 | styles/legacy/theme-v646-light.css 574
- v64 — styles/legacy/theme-v64.css 56, 114 ; [@media (max-width: 520px)] 222
- warning — styles/legacy/styles.css 581-582 | styles/legacy/theme-v62.css 284 | styles/legacy/theme-v62-complete.css 149-150 | styles/legacy/theme-v646-light.css 215, 217
- wrong — styles/legacy/styles.css 625, 647 | styles/legacy/theme-v62-complete.css 343, 351 | styles/legacy/theme-v646-light.css 471, 478 | styles/features/quiz.css 43 ; [@media (prefers-reduced-motion: reduce)] 48

## ۴) قاعده‌های عمومی (بدون کلاس: :root، عنصر، @keyframes، @font-face، ویژگی…)

### fonts/fonts.css
- 2 — @font-face

### styles/legacy/styles.css
- 15-129 — :root ; [data-theme="light"] ; * (+4)
- 134 — #app
- 757 — @keyframes spin
- 886-887 — @keyframes modalIn ; @keyframes popIn
- 926 — [hidden]
- 930-936 — @keyframes pulse ; ::-webkit-scrollbar ; ::-webkit-scrollbar-track (+2)
- 940[@media (min-width: 1024px)] — #app
- 945[@media (min-width: 1024px)] — #hamburger
- 1096-1106 — :focus-visible ; button:focus:not(:focus-visible)
- 1127 — kbd
- 1149 — @keyframes sheet-up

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
- 531[@media (prefers-reduced-motion: reduce)] — *

### styles/legacy/theme-v64.css
- 6-13 — :root ; [data-theme="light"]
- 144 — mark
- 180 — @keyframes sk-shimmer
- 248 — :root
- 282 — :root
- 336 — :root
- 377 — :root
- 378[@media (max-width: 700px)] — :root
- 415 — :root
- 523 — :root
- 524[@media (max-width: 700px)] — :root
- 549 — :root
- 564 — :root
- 575 — :root
- 586-589 — :root
- 641-642 — @keyframes ccPhase ; @keyframes ccPhaseCut
- 705 — @keyframes hsTube
- 764 — @property --gf-a
- 777-779 — @keyframes gfIn ; @keyframes gfSpin ; @keyframes gfFloat
- 826-827 — @keyframes gfPop ; @keyframes gfOpt
- 844 — @keyframes gfShake
- 851 — @keyframes gfSheen
- 860 — @keyframes gfTick
- 876 — :root
- 941-953 — @keyframes sheet-pupil-look ; @keyframes sheet-eyelid-blink
- 1101-1105 — @keyframes heroBlueBlink
- 1111 — :root
- 1121-1126 — @keyframes sheet-pupil-look-v
- 1188-1193 — @keyframes qcDraw ; @keyframes qcIconPop ; @keyframes qcGood (+3)
- 1266-1273 — @keyframes qzCardIn ; @keyframes qzTitleIn ; @keyframes qzFieldIn (+5)
- 1335 — :root
- 1341-1345 — @keyframes heroBlueBlink
- 1368-1374 — @keyframes sheet-eyelid-blink-v2
- 1435-1436 — @keyframes blfIn ; @keyframes blfOut
- 1449 — @keyframes blfPulse

### styles/legacy/theme-v646-light.css
- 14-82 — :root[data-theme="light"] ; :root[data-theme="light"] html ; :root[data-theme="light"] body (+2)
- 84 — :root[data-theme="light"] ::placeho…
- 245-250 — :root[data-theme="light"] button:fo… ; :root[data-theme="light"] kbd
- 280 — :root[data-theme="light"] mark

### styles/tokens.css
- 18-23 — :root

### styles/shared/report-sheet.css
- 21 — @keyframes report-in
