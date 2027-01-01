ساخته‌شده با make index؛ دستی ویرایش نشود

# css-index — فهرست CSS بر پایه‌ی ماژول و پیشوند کلاس
> ترتیب بارگذاری (index.html؛ بعدی روی قبلی غلبه می‌کند): fonts/fonts.css (2 خط) ← styles/legacy/styles.css (1168 خط) ← styles/legacy/theme-v62.css (357 خط) ← styles/legacy/theme-v62-complete.css (541 خط) ← styles/legacy/theme-v64.css (1477 خط) ← styles/legacy/theme-v646-light.css (649 خط) ← styles/tokens.css (17 خط) ← styles/features/profile.css (19 خط) ← styles/features/quiz.css (16 خط).
> 2204 قاعده و 648 کلاسِ «موضوع» (کلاسِ آخرین بخشِ انتخاب‌گر که کلاس دارد؛ مثلاً در `.a .b svg` کلاس b). محل دقیق یک کلاس: `make css-find CLASS=نام`؛ متغیرها: css-tokens.md.
> بخش ۱ = کلاسی که فقط یک ماژول `features/` آن را لفظی در رشته‌های JS دارد؛ بخش ۲ = همین برای فایل‌های دیگر (app.js، ui/…)؛ بخش ۳ = کلاسِ مشترک بین چند فایل یا بدون کاربرد لفظی در JS (مثلاً نام‌سازی پویا) به تفکیک پیشوند (بخش پیش از اولین «-»)؛ بخش ۴ = قاعده‌ی بی‌کلاس.
> بازه‌ی `a-b` = از خط a تا b؛ بلوک‌های پیوسته (بدون قاعده‌ی دیگری در میان) ادغام شده‌اند؛ `[…]` = داخل @media/@supports. یک قاعده با چند کلاسِ موضوع در چند گروه می‌آید.

## ۱) ماژول‌های features/ (کلاس‌های اختصاصی)

### features/ai-chat.js — 16 کلاس، 73 قاعده
کلاس‌ها: bot, chat-empty, chat-empty-icon, chat-header, chat-header-btn, chat-input-area, chat-messages, chat-msg, chat-quick, chat-setup-body, chat-setup-desc, chat-setup-icon, chat-setup-title, chat-title, chat-toggle-row, connected
پیشوندها: chat-(14)
- styles/legacy/styles.css: 817, 842-843, 845-863, 866-885
- styles/legacy/theme-v62.css: 287
- styles/legacy/theme-v62-complete.css: 158-169, 281, 449-465
- styles/legacy/theme-v646-light.css: 225-236, 245-246, 565-572, 578-587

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
- styles/legacy/theme-v62-complete.css: 117-134, 220-224, 228-231, 233-235 ; [@media (max-width: 700px)] 499
- styles/legacy/theme-v64.css: 961, 1088, 1090, 1295-1297, 1300-1301, 1323, 1398-1399, 1401-1402
- styles/legacy/theme-v646-light.css: 129-176, 396-398, 400-403

### features/charts.js — 5 کلاس، 23 قاعده
کلاس‌ها: chart-container, chart-empty, chart-title, chart-wrap, v62-chart-svg
- styles/legacy/styles.css: 752-755
- styles/legacy/theme-v62.css: 141-159, 260, 339-341
- styles/legacy/theme-v62-complete.css: 117-128, 419-423 ; [@media (max-width: 700px)] 515-516
- styles/legacy/theme-v646-light.css: 129-170, 186-189, 494-495

### features/command-palette.js — 7 کلاس، 23 قاعده
کلاس‌ها: palette, palette-empty, palette-footer, palette-input, palette-item, palette-overlay, palette-results
- styles/legacy/styles.css: 770-775, 784, 786, 788-790
- styles/legacy/theme-v62-complete.css: 385-391
- styles/legacy/theme-v646-light.css: 99-100, 559-564, 569-572, 574-577

### features/developer.js — 9 کلاس، 32 قاعده
کلاس‌ها: dev-actions, dev-chip, dev-version, log-line, log-msg, log-time, log-type, log-viewer, warn
پیشوندها: log-(5) dev-(3)
- styles/legacy/styles.css: 722-735
- styles/legacy/theme-v62-complete.css: 430, 435-440 ; [@media (max-width: 700px)] 519-520
- styles/legacy/theme-v646-light.css: 542-550

### features/facts-view.js — 65 کلاس، 219 قاعده
کلاس‌ها: crumb, crumb-current, eye-ball, eye-iris, eye-lid, eye-pupil, eye-shine, eye-svg, eyes, fact-a, fact-anchor, fact-body, fact-cap, fact-card, fact-check, fact-dd, fact-filters, fact-foot, fact-grades, fact-head, fact-leech, fact-level, fact-list, fact-meta, fact-meta-tags, fact-mode, fact-pills, fact-q, fact-rel, fact-report-title, fact-results, fact-reveal, fact-row-hard, fact-row-sub, fact-row-sub-label, fact-row-sub-text, fact-search, fact-section, fact-sessions, fact-src, fact-src-warn, fact-terms, fc-report, fq-hit, fs-hit, has-sub, is-current, lesson-tab, lesson-tabs, no-pen, proposed, q-hit, q-pen, rel-body, rel-box-exception, rel-ico, rel-label, rel-txt, sheet-actions, sheet-crumbs, sheet-full-btn, sheet-full-txt, sheet-sec, term-chip, term-mn
پیشوندها: fact-(33) eye-(6) rel-(5) sheet-(5) lesson-(2) q-(2) term-(2)
- styles/legacy/styles.css: 1120-1123, 1125-1136, 1138, 1144, 1149, 1155-1156, 1163-1164 ; [@media (max-width: 480px)] 1150
- styles/legacy/theme-v62.css: 141-158, 209-211, 237-244, 248
- styles/legacy/theme-v62-complete.css: 117-134, 158-172, 196-210, 263, 278, 280-285, 287-302, 305, 313-314, 317-319 ; [@media (max-width: 700px)] 496, 499, 503 ; [@media (min-width: 900px)] 537
- styles/legacy/theme-v64.css: 93-95, 204, 266-271, 379-382, 440-441, 443-467, 480-483, 565, 920-923, 925-940, 955, 973-981, 983, 991, 996, 1005-1010, 1012-1013, 1048, 1052-1058, 1060-1063, 1072-1073, 1077-1086, 1117-1120, 1129-1133, 1135, 1318, 1327-1333, 1375-1376, 1387-1388, 1390, 1416-1422 ; [@media (prefers-reduced-motion: reduce)] 954, 1059, 1134
- styles/legacy/theme-v646-light.css: 129-170, 180-181, 225-242, 245-246, 308-330, 365-368, 405-408, 410-421, 452-455, 488-490, 569-573, 616-619

### features/flashcard.js — 21 کلاس، 108 قاعده
کلاس‌ها: fc-badge, fc-labels, fc-related, fc-speak, fc-tool-wrap, flashcard-container, flashcard-face, flashcard-front, flashcard-mnemonic, flipped, grade-again, grade-btn, grade-easy, grade-good, grade-group, grade-hard, review-start, study-mode-toggle, term-list, term-row-en, term-row-fa
پیشوندها: grade-(6) fc-(5) flashcard-(4) term-(3)
- styles/legacy/styles.css: 382-391, 454-456, 474, 476-496, 517-524, 1048-1062 ; [@media (max-width: 600px)] 999
- styles/legacy/theme-v62.css: 212, 216, 221-230, 235 ; [@media (max-width: 600px)] 326-327
- styles/legacy/theme-v62-complete.css: 196-206, 237, 246-253, 258, 263-268 ; [@media (max-width: 700px)] 501, 503 ; [@media (min-width: 900px)] 536
- styles/legacy/theme-v64.css: 18-20, 22, 24, 88-89, 196, 203, 292, 303-304, 314-318, 338, 343-344, 379-382, 418-419, 432-435, 477-479, 483, 529-530, 539-543, 565, 878, 880, 886, 889, 966, 969, 1042, 1307-1308 ; [@media (prefers-reduced-motion: reduce)] 191 ; [@media (max-width: 760px)] 350-351 ; [@media (max-width: 700px)] 1312
- styles/legacy/theme-v646-light.css: 308-323, 342-347, 356, 359-360, 363, 373-392, 395, 609-615, 619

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
- styles/legacy/theme-v646-light.css: 129-170, 267-269, 299, 302-303

### features/onboarding.js — 7 کلاس، 13 قاعده
کلاس‌ها: onboarding-icon, onboarding-list, onboarding-modal, onboarding-step, onboarding-step-desc, onboarding-step-num, onboarding-step-title
- styles/legacy/styles.css: 793-799
- styles/legacy/theme-v62-complete.css: 476-478
- styles/legacy/theme-v646-light.css: 129-170, 554, 598-602

### features/persian-calendar.js — 4 کلاس، 16 قاعده
کلاس‌ها: calendar-day, calendar-dow, calendar-grid, today
- styles/legacy/styles.css: 293-301
- styles/legacy/theme-v62.css: 264-265
- styles/legacy/theme-v62-complete.css: 404-406
- styles/legacy/theme-v646-light.css: 496-501

### features/profile.js — 9 کلاس، 11 قاعده
کلاس‌ها: pf-card, pf-hint, pf-input, pf-label, pf-link, pf-row, pf-save, profile-body, profile-page
پیشوندها: pf-(7) profile-(2)
- styles/legacy/theme-v64.css: 206, 213
- styles/features/profile.css: 7-19

### features/progress.js — 26 کلاس، 87 قاعده
کلاس‌ها: achievement, achievements-list, ai-summary-card, ai-summary-content, ai-summary-header, ai-summary-icon, ai-summary-title, calendar-header, calendar-widget, mastery-bar, mastery-dot, mastery-legend, mastery-legend-item, mastery-overview, mastery-segment, mastery-summary, mastery-summary-label, mastery-summary-value, progress-block, progress-explainer, progress-page-title, stat-card, stat-label, stat-value, stats-grid, unlocked
پیشوندها: mastery-(9) ai-(5) progress-(3) stat-(3) calendar-(2)
- styles/legacy/styles.css: 286-291, 303-334, 336-346, 1065-1103 ; [@media (min-width: 640px)] 335 ; [@media (max-width: 600px)] 1000
- styles/legacy/theme-v62.css: 139-161, 261-263 ; [@media (max-width: 600px)] 330
- styles/legacy/theme-v62-complete.css: 56, 117-128, 394-397, 399-403, 407-418 ; [@media (max-width: 700px)] 512-514
- styles/legacy/theme-v646-light.css: 129-170, 183-189, 194-199, 502-509

### features/quiz-logic.js — 7 کلاس، 11 قاعده
کلاس‌ها: arrive, nudge, qc-cross, qc-svg, qc-tick, qx1, qx2
- styles/legacy/theme-v64.css: 1181-1187, 1191-1196, 1214 ; [@media (prefers-reduced-motion: reduce)] 1204

### features/quiz.js — 58 کلاس، 171 قاعده
کلاس‌ها: combo-badge, hint-text, is-new, is-open, option-desc, option-label, option-radio, qc-txt, quiz-actions, quiz-check, quiz-input, quiz-nav, quiz-next, quiz-options, quiz-progress, quiz-progress-bar, quiz-progress-fill, quiz-progress-text, quiz-question, quiz-review, quiz-review-title, quiz-step, quiz-sub, quiz-top, quiz-top-left, quiz-top-right, quiz-view, qz-actions, qz-bg, qz-field, qz-fields, qz-ico, qz-lock, qz-lock-big, qz-locked, qz-modes-label, qz-rest, qz-slot, qz-title, qz-view, review-answers, review-body, review-item, review-num, review-term, round-info, session-locked, session-locked-icon, session-locked-text, session-locked-title, slider, slider-label, slider-wrap, summary-grid, summary-item, summary-item-label, summary-item-value, timer-badge
پیشوندها: quiz-(19) qz-(13) review-(5) session-(4) summary-(4) option-(3) is-(2) slider-(2)
- styles/legacy/styles.css: 587-616, 629-637, 646, 648-664, 673-677, 683-690, 692-698 ; [@media (max-width: 600px)] 647, 994
- styles/legacy/theme-v62.css: 251-252, 256-257
- styles/legacy/theme-v62-complete.css: 117-134, 158-172, 323, 326-339, 345-346, 348-360, 364-366, 368, 370-373 ; [@media (max-width: 700px)] 505-508 ; [@media (max-width: 380px)] 531 ; [@media (min-width: 900px)] 535
- styles/legacy/theme-v64.css: 1150-1152, 1167, 1170-1180, 1187-1196, 1213, 1217-1237, 1245, 1248, 1262-1265, 1270, 1288-1289 ; [@media (prefers-reduced-motion: reduce)] 1204, 1285-1286 ; [@media (max-width: 380px)] 1283
- styles/legacy/theme-v646-light.css: 129-170, 182, 194-199, 225-242, 292-296, 442-443, 445-446, 452-455, 457-468, 481-490, 634-646
- styles/features/quiz.css: 11-16

### features/renderer.js — 1 کلاس، 2 قاعده
کلاس‌ها: focus-exit
- styles/legacy/styles.css: 932-933

### features/search.js — 4 کلاس، 21 قاعده
کلاس‌ها: filter-input, gate-adv-label, gate-adv-wrap, semi
- styles/legacy/styles.css: 436, 739-743
- styles/legacy/theme-v62.css: 247
- styles/legacy/theme-v62-complete.css: 117-128, 158-172, 176, 383-384
- styles/legacy/theme-v646-light.css: 129-170, 177-178, 225-242, 258, 488-491

### features/session-bar.js — 4 کلاس، 10 قاعده
کلاس‌ها: gate-chip, gate-note, gc-name, gc-pct
- styles/legacy/theme-v64.css: 71-77
- styles/legacy/theme-v646-light.css: 336-339

### features/settings.js — 2 کلاس، 7 قاعده
کلاس‌ها: privacy-page, settings-actions
- styles/legacy/styles.css: 710
- styles/legacy/theme-v62-complete.css: 430, 441-443
- styles/legacy/theme-v646-light.css: 540-541, 598-602

### features/shell-nav.js — 18 کلاس، 80 قاعده
کلاس‌ها: accordion-body, accordion-header, bottom-tabs, chev, collapsed, drawer-brand, drawer-collapse-btn, drawer-footer, drawer-header, drawer-logo, drawer-nav, drawer-overlay, drawer-title, offline-badge, topbar, topbar-btn, topbar-spacer, topbar-title
پیشوندها: drawer-(8) topbar-(3) accordion-(2)
- styles/legacy/styles.css: 137-163, 175-181, 197-210, 213-225, 236-238, 925-930, 1004-1012 ; [@media (min-width: 1024px)] 951, 954, 956-977, 983 ; [@media (max-width: 899px)] 1014
- styles/legacy/theme-v62.css: 103-125, 132-134, 297-307 ; [@media (max-width: 600px)] 320-321, 331
- styles/legacy/theme-v62-complete.css: 65-81, 87-89, 91, 94, 99-107, 114 ; [@media (max-width: 700px)] 491-493, 525
- styles/legacy/theme-v64.css: 184-185
- styles/legacy/theme-v646-light.css: 87-96, 99-104, 107-109, 116-120

### features/stories.js — 4 کلاس، 18 قاعده
کلاس‌ها: story-content, story-sub, story-title, story-view
- styles/legacy/styles.css: 746-749 ; [@media (max-width: 600px)] 996
- styles/legacy/theme-v62.css: 141-158
- styles/legacy/theme-v62-complete.css: 117-128, 376-381 ; [@media (max-width: 700px)] 509-510
- styles/legacy/theme-v646-light.css: 129-170, 393-394

ماژول‌های بدون کلاس اختصاصی (کلاس‌هایشان مشترک است یا قاعده‌ای ندارند): features/events.js, features/export-import.js, features/hard-problem.js, features/term-full.js

## ۲) فایل‌های دیگر (کلاس‌های اختصاصی)

### app.js — 19 کلاس، 79 قاعده
کلاس‌ها: context, empty-state, empty-state-icon, fc-extras, fc-meaning, fc-meaning-def, fc-meaning-def-label, fc-meaning-main, fc-meaning-nomain, fc-meaning-rel, fc-sense, fc-sense-label, fc-x, literal, no-meaning, toast, tooltip-related, tooltip-section, word-active
پیشوندها: fc-(10) empty-(2) tooltip-(2)
- styles/legacy/styles.css: 758-759, 762-763, 765, 900-904, 909-911, 1168
- styles/legacy/theme-v62.css: 291
- styles/legacy/theme-v62-complete.css: 117-134, 472-473, 479-481
- styles/legacy/theme-v64.css: 508-512, 723-725, 878, 897-913, 1019-1039, 1141-1145, 1302-1304, 1320-1322, 1407-1410
- styles/legacy/theme-v646-light.css: 129-170, 177-179, 589-592

### core/liquid.js — 12 کلاس، 29 قاعده
کلاس‌ها: donut, donut-arc, donut-bar, donut-text, donut-track, liquid-body, liquid-fill, liquid-label, liquid-meta, liquid-pct, liquid-track, tick-ic
پیشوندها: liquid-(6) donut-(4)
- styles/legacy/theme-v64.css: 32-36, 39-42, 44, 51, 61-66, 174, 195, 372-373, 490, 516, 557, 655 ; [@media (prefers-reduced-motion: reduce)] 190 ; [@media (max-width: 520px)] 224, 228
- styles/legacy/theme-v646-light.css: 515-518

### index.html — 10 کلاس، 42 قاعده
کلاس‌ها: boot-skeleton, chat-fab, chat-panel, modal-overlay, sk-card, sk-line, toast-wrap, update-banner, update-banner-dismiss, update-banner-text
پیشوندها: update-(3) chat-(2) sk-(2)
- styles/legacy/styles.css: 803-817, 823-841, 888-890, 899, 917-919, 921-930, 937-939 ; [@media (min-width: 900px)] 820 ; [@media (max-width: 600px)] 995
- styles/legacy/theme-v62.css: 286, 292-294
- styles/legacy/theme-v62-complete.css: 446-448, 466, 471, 475 ; [@media (max-width: 700px)] 523-524
- styles/legacy/theme-v646-light.css: 126, 448-449, 557-564, 594-595, 597

### ui/back-to-links.js — 5 کلاس، 19 قاعده
کلاس‌ها: back-links-fab, blf-ico, blf-label, blf-label-in, blf-orb
- styles/legacy/theme-v64.css: 1429-1443, 1446-1457, 1460-1471 ; [@media (prefers-reduced-motion: reduce)] 1474-1476

### ui/course-window.js — 4 کلاس، 7 قاعده
کلاس‌ها: cw-tab, cw-topic, cw-topics, is-last
- styles/legacy/theme-v64.css: 49-50, 52-53, 210
- styles/legacy/theme-v646-light.css: 520-521

### ui/home.js — 42 کلاس، 117 قاعده
کلاس‌ها: ac-arrow, ac-body, ac-box, ac-empty, ac-item, ac-sub, ac-title, ac-type, dk, dk-body, dk-card, dk-dot, dk-dots, dk-slide, dk-title, dk-track, dk-view, hero-avatar, hero-avatar-ic, hero-name, hero-profile, home-hero, home-hero-art, home-hero-shade, home-search, hs-box, hs-count, hs-ic, hs-input, rs-card, rs-chip, rs-chips, rs-count, rs-fa, rs-field, rs-list, rs-lv, rs-meta, rs-more, rs-title, rs-top, rs-type
پیشوندها: rs-(13) ac-(8) dk-(8) hero-(4) home-(4) hs-(4)
- styles/legacy/theme-v62.css: 165-196 ; [@media (min-width: 900px)] 316 ; [@media (max-width: 600px)] 322-324
- styles/legacy/theme-v62-complete.css: 183-184 ; [@media (max-width: 380px)] 529
- styles/legacy/theme-v64.css: 114-143, 154-159, 195, 205, 211-212, 217, 609-631, 674-704, 707, 750, 1098-1100, 1106, 1108, 1345-1349, 1356 ; [@media (prefers-reduced-motion: reduce)] 190, 706, 1107, 1355
- styles/legacy/theme-v646-light.css: 129-170, 266, 268-281, 529-535

### ui/markdown.js — 1 کلاس، 2 قاعده
کلاس‌ها: md-pre
- styles/legacy/styles.css: 864-865

### ui/shared.js — 15 کلاس، 74 قاعده
کلاس‌ها: crumb-arrow, crumb-back, crumb-head, crumb-title, ring-q, session-actions, session-ring, sk-bone, sk-card-box, sk-wrap, vdd-btn, vdd-chev, vdd-count, vdd-cur, vdd-list
پیشوندها: vdd-(5) crumb-(4) sk-(3) session-(2)
- styles/legacy/styles.css: 366-369, 925-930
- styles/legacy/theme-v62-complete.css: 217-218
- styles/legacy/theme-v64.css: 70, 100-103, 104-108, 179, 181, 194, 207, 240-242, 244-245, 745, 804-812, 815-821, 869-870, 986, 1238-1244, 1246-1247, 1249, 1252-1255, 1288-1289, 1338, 1368-1370 ; [@media (prefers-reduced-motion: reduce)] 189-190, 865-866, 1285-1286 ; [@media (max-width: 360px)] 863, 863
- styles/legacy/theme-v646-light.css: 274-275, 335, 447, 524-525, 624-628, 647-649

### ui/stats.js — 42 کلاس، 113 قاعده
کلاس‌ها: busy, done, gf, gf-bg, gf-cell, gf-grow, gf-input, gf-kind, gf-mode, gf-num, gf-numbox, gf-period, gf-r1, gf-r2, gf-r2-in, gf-r2-pad, gf-r3, gf-r3-in, gf-r3-pad, gf-save, gf-save-face, gf-save-ic, gf-save-idle, gf-save-ok, gf-unit, gf-unit-w, gl-bar, gl-hint, goals-page, hg-row, home-goal-card, home-goal-kicker, home-goal-link, home-goal-top, home-section-kicker, home-text-action, shake, stat6-face, stat6-flip, stat6-label, stat6-sub, stat6-value
پیشوندها: gf-(23) home-(6) stat6-(5) gl-(2)
- styles/legacy/theme-v62.css: 197, 201-206 ; [@media (max-width: 600px)] 325
- styles/legacy/theme-v62-complete.css: 182, 185-186
- styles/legacy/theme-v64.css: 169-174, 175-176, 195, 216, 753-756, 765-776, 781-800, 804-806, 811, 830-843, 847-850, 852-859, 861, 869-871, 1365-1367 ; [@media (prefers-reduced-motion: reduce)] 190, 865-867 ; [@media (max-width: 600px)] 757 ; [@media (max-width: 360px)] 863
- styles/legacy/theme-v646-light.css: 129-170, 284-291, 297, 510-511, 522-523, 622-624, 627, 630-631

### ui/svg-icons.js — 1 کلاس، 29 قاعده
کلاس‌ها: icon
- styles/legacy/styles.css: 131, 760-761, 785, 787, 1023-1024
- styles/legacy/theme-v62.css: 310-311
- styles/legacy/theme-v62-complete.css: 60, 96, 111-112, 398, 428
- styles/legacy/theme-v64.css: 258, 299, 345, 421, 551, 577, 675, 884, 964
- styles/legacy/theme-v646-light.css: 111-112, 114, 122, 124, 190-193

## ۳) پیشوند اصلی کلاس (کلاس‌های مشترک یا بدون کاربرد لفظی در JS)

### admin- — 3 کلاس، 4 قاعده
کلاس‌ها: admin-header, admin-panel, admin-shell
- styles/legacy/theme-v62-complete.css: 484-486
- styles/legacy/theme-v646-light.css: 129-170

### card- — 2 کلاس، 7 قاعده
کلاس‌ها: card, card-section-content
- styles/legacy/styles.css: 446
- styles/legacy/theme-v62.css: 237
- styles/legacy/theme-v62-complete.css: 117-134, 232
- styles/legacy/theme-v646-light.css: 129-170, 399

### content- — 5 کلاس، 12 قاعده
کلاس‌ها: content, content-bidirectional, content-gate1, content-gate2, content-gate3
- styles/legacy/styles.css: 166-171, 931 ; [@media (min-width: 1024px)] 952 ; [@media (max-width: 600px)] 993 ; [@media (max-width: 899px)] 1015
- styles/legacy/theme-v62.css: 97-99 ; [@media (max-width: 600px)] 319
- styles/legacy/theme-v62-complete.css: 49-53 ; [@media (max-width: 700px)] 490 ; [@media (min-width: 900px)] 534
- styles/legacy/theme-v64.css: [@media (max-width: 899px)] 1209-1211
- styles/legacy/theme-v646-light.css: 83

### course- — 3 کلاس، 15 قاعده
کلاس‌ها: course-card, course-card-progress, course-window
- styles/legacy/styles.css: 271-280
- styles/legacy/theme-v62.css: 141-158, 237
- styles/legacy/theme-v62-complete.css: 117-128, 191-192 ; [@media (max-width: 700px)] 495
- styles/legacy/theme-v64.css: 47, 56 ; [@media (max-width: 520px)] 222
- styles/legacy/theme-v646-light.css: 129-176, 292-296

### daily- — 2 کلاس، 5 قاعده
کلاس‌ها: daily-goal-bar, daily-goal-card
- styles/legacy/theme-v62.css: 141-158
- styles/legacy/theme-v62-complete.css: 117-128
- styles/legacy/theme-v646-light.css: 129-170, 292-296

### dependency- — 2 کلاس، 10 قاعده
کلاس‌ها: dependency-alert, dependency-alert-icon
- styles/legacy/theme-v62.css: 342-351
- styles/legacy/theme-v646-light.css: 129-170, 603-606

### dot- — 6 کلاس، 11 قاعده
کلاس‌ها: dot, dot-consolidated, dot-learning, dot-mastered, dot-new, dot-relearning
- styles/legacy/styles.css: 844, 1147-1148
- styles/legacy/theme-v62-complete.css: 308-309
- styles/legacy/theme-v646-light.css: 430

### drawer- — 3 کلاس، 27 قاعده
کلاس‌ها: drawer, drawer-link, drawer-sub
- styles/legacy/styles.css: 183-195, 211, 227-235, 925-930 ; [@media (min-width: 1024px)] 953, 958-966, 978-982
- styles/legacy/theme-v62.css: 128-131, 134-136
- styles/legacy/theme-v62-complete.css: 82-86, 90, 95, 97-98
- styles/legacy/theme-v646-light.css: 98, 105, 108-110, 113

### due- — 5 کلاس، 14 قاعده
کلاس‌ها: due-queue-card, due-queue-icon, due-queue-info, due-queue-sub, due-queue-title
- styles/legacy/styles.css: 1027-1045
- styles/legacy/theme-v62.css: 199-200, 353
- styles/legacy/theme-v62-complete.css: 117-128
- styles/legacy/theme-v646-light.css: 129-170, 300-301, 304

### fact- — 7 کلاس، 38 قاعده
کلاس‌ها: fact, fact-count, fact-id, fact-pos, fact-row, fact-row-q, fact-rows
- styles/legacy/styles.css: 1123, 1145-1146
- styles/legacy/theme-v62.css: 237, 245-246, 356
- styles/legacy/theme-v62-complete.css: 286, 304, 306-307
- styles/legacy/theme-v64.css: 81-87, 96, 442, 990, 992-993, 997, 1013, 1050-1052, 1387, 1389-1391
- styles/legacy/theme-v646-light.css: 303, 405-409, 422-428

### fc- — 6 کلاس، 44 قاعده
کلاس‌ها: fc-bottom-row, fc-hard, fc-pill, fc-pill-label, fc-tool, fc-tools
- styles/legacy/theme-v64.css: 290-291, 293-302, 305-312, 322, 401, 403-408, 454, 475-476, 545, 550-552, 576-578, 604-605, 882-885, 887-888, 962-965, 967-968 ; [@media (prefers-reduced-motion: reduce)] 320
- styles/legacy/theme-v646-light.css: 358, 361-362

### filter- — 2 کلاس، 13 قاعده
کلاس‌ها: filter-grid, filter-select
- styles/legacy/styles.css: 738-740
- styles/legacy/theme-v62.css: 247
- styles/legacy/theme-v62-complete.css: 158-172, 382 ; [@media (max-width: 700px)] 511
- styles/legacy/theme-v646-light.css: 129-170, 180-181, 225-242

### flashcard- — 8 کلاس، 44 قاعده
کلاس‌ها: flashcard, flashcard-actions, flashcard-back, flashcard-nav-row, flashcard-progress, flashcard-progress-bar, flashcard-progress-fill, flashcard-usage
- styles/legacy/styles.css: 458-475, 497-502, 509-516, 527-535
- styles/legacy/theme-v62.css: 217-220, 232, 234 ; [@media (max-width: 600px)] 326, 328
- styles/legacy/theme-v62-complete.css: 238-245, 255, 257, 259-261 ; [@media (max-width: 700px)] 500, 502
- styles/legacy/theme-v64.css: 17, 21, 23, 337-338, 388-391, 468, 567, 878-879, 894
- styles/legacy/theme-v646-light.css: 292-296, 348, 353-355

### grade- — 4 کلاس، 16 قاعده
کلاس‌ها: grade-1, grade-2, grade-3, grade-4
- styles/legacy/styles.css: 1140-1143
- styles/legacy/theme-v62-complete.css: 265-268
- styles/legacy/theme-v646-light.css: 373-388

### home- — 3 کلاس، 4 قاعده
کلاس‌ها: home-eyebrow, home-metric, home-shortcut
- styles/legacy/theme-v62.css: 197
- styles/legacy/theme-v62-complete.css: 182
- styles/legacy/theme-v646-light.css: 129-176

### lg- — 4 کلاس، 10 قاعده
کلاس‌ها: lg, lg-count, lg-done, lg-tick
- styles/legacy/theme-v62-complete.css: 152
- styles/legacy/theme-v64.css: 117, 328-331, 596-597
- styles/legacy/theme-v646-light.css: 431-434, 437

### liquid- — 2 کلاس، 12 قاعده
کلاس‌ها: liquid, liquid-wave
- styles/legacy/theme-v64.css: 27-31, 38, 43-44, 194 ; [@media (prefers-reduced-motion: reduce)] 189, 192
- styles/legacy/theme-v646-light.css: 514, 519

### list- — 2 کلاس، 12 قاعده
کلاس‌ها: list-group, list-progress
- styles/legacy/theme-v64.css: 91-92, 332, 340-342, 422-423, 534
- styles/legacy/theme-v646-light.css: 431-436

### mastery- — 5 کلاس، 10 قاعده
کلاس‌ها: mastery-consolidated, mastery-learning, mastery-mastered, mastery-new, mastery-relearning
- styles/legacy/styles.css: 1084-1088, 1096-1100

### modal- — 8 کلاس، 44 قاعده
کلاس‌ها: modal, modal-actions, modal-input, modal-label, modal-select, modal-status, modal-sub, modal-title
- styles/legacy/styles.css: 700-706, 715-719, 891-894, 1124, 1153, 1166
- styles/legacy/theme-v62.css: 247, 287-288
- styles/legacy/theme-v62-complete.css: 158-173, 279, 324-325, 434, 467-470 ; [@media (max-width: 700px)] 497
- styles/legacy/theme-v64.css: 1229-1230 ; [@media (max-width: 380px)] 1283
- styles/legacy/theme-v646-light.css: 225-243, 456-464, 551-553, 559-568, 598-602

### option- — 2 کلاس، 27 قاعده
کلاس‌ها: option-detail, option-row
- styles/legacy/styles.css: 667-672, 678-681
- styles/legacy/theme-v62.css: 141-158, 253-255
- styles/legacy/theme-v62-complete.css: 361-363, 366-367
- styles/legacy/theme-v64.css: 1266-1268
- styles/legacy/theme-v646-light.css: 129-170, 452-455, 457-464, 478-480
- styles/features/quiz.css: 8

### profile- — 3 کلاس، 5 قاعده
کلاس‌ها: profile-card, profile-name, profile-user
- styles/legacy/theme-v64.css: 162-163
- styles/legacy/theme-v646-light.css: 129-170, 522-523

### quiz- — 2 کلاس، 24 قاعده
کلاس‌ها: quiz-feedback, quiz-option
- styles/legacy/styles.css: 617-627, 639-642
- styles/legacy/theme-v62-complete.css: 340-344, 347
- styles/legacy/theme-v64.css: 1160-1164
- styles/legacy/theme-v646-light.css: 469-477

### rel- — 3 کلاس، 6 قاعده
کلاس‌ها: rel-box-children, rel-box-contrast, rel-box-similar
- styles/legacy/theme-v64.css: 1069-1071, 1074-1076

### session- — 8 کلاس، 49 قاعده
کلاس‌ها: session-bar, session-circle, session-circles, session-complete-actions, session-complete-card, session-complete-icon, session-num, session-ready
- styles/legacy/styles.css: 349-365, 370-379, 544-568, 687-691
- styles/legacy/theme-v62.css: 214-215
- styles/legacy/theme-v62-complete.css: 117-134, 211-216, 270-274, 368-369
- styles/legacy/theme-v64.css: 78, 427-428, 436, 538, 598, 669, 982, 1147
- styles/legacy/theme-v646-light.css: 129-170, 331-334, 440-444

### settings- — 3 کلاس، 13 قاعده
کلاس‌ها: settings-desc, settings-group, settings-title
- styles/legacy/styles.css: 708-709
- styles/legacy/theme-v62.css: 141-158
- styles/legacy/theme-v62-complete.css: 117-128, 426-427, 429 ; [@media (max-width: 700px)] 517
- styles/legacy/theme-v646-light.css: 129-170, 186-189, 538-539, 598-602

### sheet- — 4 کلاس، 22 قاعده
کلاس‌ها: sheet, sheet-body, sheet-overlay, sheet-title
- styles/legacy/styles.css: 1157-1158, 1162 ; [@media (prefers-reduced-motion: reduce)] 1160 ; [@media (min-width: 700px)] 1161
- styles/legacy/theme-v62.css: 289-290
- styles/legacy/theme-v62-complete.css: 310-312, 315-316 ; [@media (max-width: 700px)] 521-522
- styles/legacy/theme-v64.css: 970, 998-999 ; [@media (max-width: 480px)] 1000
- styles/legacy/theme-v646-light.css: 557-568, 598-602

### stat6- — 2 کلاس، 6 قاعده
کلاس‌ها: stat6, stat6-card
- styles/legacy/theme-v64.css: 167-168, 208 ; [@media (max-width: 480px)] 198
- styles/legacy/theme-v646-light.css: 129-170

### t- — 2 کلاس، 4 قاعده
کلاس‌ها: t-note, t-term
- styles/legacy/theme-v64.css: 141
- styles/legacy/theme-v646-light.css: 280-281

### term- — 6 کلاس، 51 قاعده
کلاس‌ها: term-en, term-fa, term-pronounce, term-row, term-row-hard, term-row-tags
- styles/legacy/styles.css: 417-427, 504-508, 1167 ; [@media (max-width: 600px)] 997
- styles/legacy/theme-v62.css: 231, 233
- styles/legacy/theme-v62-complete.css: 225-227, 254, 256
- styles/legacy/theme-v64.css: 82-86, 90, 283-289, 345, 402, 416-417, 421, 525-527, 544, 590, 877, 893, 1112, 1298-1299, 1306, 1309, 1400 ; [@media (max-width: 760px)] 349 ; [@media (max-width: 700px)] 532, 1311
- styles/legacy/theme-v646-light.css: 349-352, 369-370, 391-394, 422-427, 429

### tooltip- — 2 کلاس، 8 قاعده
کلاس‌ها: tooltip, tooltip-target
- styles/legacy/styles.css: 907-908, 912
- styles/legacy/theme-v62-complete.css: 474
- styles/legacy/theme-v64.css: 505, 510, 664
- styles/legacy/theme-v646-light.css: 593

### vdd- — 3 کلاس، 35 قاعده
کلاس‌ها: vdd, vdd-label, vdd-opt
- styles/legacy/theme-v64.css: 99, 103, 109-111, 803, 813-814, 822-825, 869, 1250-1251, 1256-1260, 1288, 1371 ; [@media (max-width: 360px)] 863 ; [@media (prefers-reduced-motion: reduce)] 865, 1285 ; [@media (max-width: 380px)] 1283
- styles/legacy/theme-v646-light.css: 526-528, 629
- styles/features/quiz.css: 7

### widget- — 3 کلاس، 9 قاعده
کلاس‌ها: widget, widget-label, widget-value
- styles/legacy/theme-v62.css: 141-161
- styles/legacy/theme-v62-complete.css: 117-128
- styles/legacy/theme-v646-light.css: 129-170, 194-199

### کلاس‌های تکیِ بدون پیشوند مشترک — 57 کلاس
- accordion — styles/legacy/theme-v62-complete.css 92-93 | styles/legacy/theme-v646-light.css 106
- achievements-widget — styles/legacy/styles.css 286-290 | styles/legacy/theme-v62.css 141-158 | styles/legacy/theme-v62-complete.css 117-128, 403 | styles/legacy/theme-v646-light.css 129-170
- active — styles/legacy/styles.css 153, 234, 299, 301, 378, 392-396, 786, 816, 1022, 1122 | styles/legacy/theme-v62.css 119-124, 135, 211, 213, 215, 264, 309 | styles/legacy/theme-v62-complete.css 81, 97-98, 109-110, 207-210, 214, 390, 406 | styles/legacy/theme-v64.css 50 | styles/legacy/theme-v646-light.css 94-95, 113, 123, 324-330, 332, 498-499, 520, 574-575
- api-key-row — styles/legacy/styles.css 711-714 | styles/legacy/theme-v62.css 287 | styles/legacy/theme-v62-complete.css 158-169, 432-433 | styles/legacy/theme-v646-light.css 225-236, 244
- badge — styles/legacy/styles.css 430-442 | styles/legacy/theme-v62-complete.css 174-179 | styles/legacy/theme-v64.css 339, 420, 528, 881, 1043-1044, 1089 | styles/legacy/theme-v646-light.css 256-262, 357
- beta-note — styles/legacy/styles.css 1156
- bottom-tabs__item — styles/legacy/styles.css 1017-1022 | styles/legacy/theme-v62.css 308-309 ; [@media (max-width: 600px)] 332 | styles/legacy/theme-v62-complete.css 108-110, 113 ; [@media (max-width: 700px)] 526 | styles/legacy/theme-v646-light.css 121, 123
- btn — styles/legacy/styles.css 536-539, 571-584, 764, 1139, 1165 ; [@media (min-width: 1024px)] 959-966, 984-988 ; [@media (max-width: 600px)] 998 | styles/legacy/theme-v62.css 236, 268-285 ; [@media (max-width: 600px)] 329 | styles/legacy/theme-v62-complete.css 135-153, 202-209, 262, 264, 303, 320, 431 ; [@media (max-width: 700px)] 504, 518 ; [@media (max-width: 380px)] 530 | styles/legacy/theme-v64.css 216, 250-252, 257, 272-279, 383-384, 392, 432-435, 496, 500, 539, 566, 568, 596-597, 1153-1158, 1271-1274, 1288 ; [@media (max-width: 700px)] 254, 386, 498 ; [@media (max-width: 600px)] 260, 394, 570 ; [@media (max-width: 380px)] 1206 ; [@media (prefers-reduced-motion: reduce)] 1285 | styles/legacy/theme-v646-light.css 202-224, 253, 314-330, 609-611
- calendar-title — styles/legacy/styles.css 292 | styles/legacy/theme-v646-light.css 500-501
- cards-grid — styles/legacy/styles.css 399 ; [@media (max-width: 600px)] 400 | styles/legacy/theme-v62-complete.css 219 ; [@media (max-width: 700px)] 498
- consolidated — styles/legacy/styles.css 440 | styles/legacy/theme-v62-complete.css 179 | styles/legacy/theme-v646-light.css 262
- container — styles/legacy/styles.css 172 | styles/legacy/theme-v62.css 100 | styles/legacy/theme-v62-complete.css 54-55
- continue-arrow — styles/legacy/theme-v64.css 201
- correct — styles/legacy/styles.css 625, 641, 656 | styles/legacy/theme-v62-complete.css 343, 352 | styles/legacy/theme-v646-light.css 472, 474-475, 483
- courses-grid — styles/legacy/styles.css 267 ; [@media (min-width: 640px)] 268 ; [@media (min-width: 900px)] 269 | styles/legacy/theme-v62-complete.css 190 ; [@media (max-width: 700px)] 494
- crumb-sep — styles/legacy/theme-v64.css 243, 924, 1011
- cw-tabs — styles/legacy/theme-v64.css 48
- danger — styles/legacy/styles.css 579-580 | styles/legacy/theme-v62-complete.css 149 | styles/legacy/theme-v646-light.css 216, 218
- disabled — styles/legacy/styles.css 235, 680-681
- empty — styles/legacy/theme-v64.css 43
- en — styles/legacy/styles.css 130
- err — styles/legacy/styles.css 718 | styles/legacy/theme-v646-light.css 476-477, 552
- error — styles/legacy/styles.css 854, 903 | styles/legacy/theme-v62-complete.css 457, 473 | styles/legacy/theme-v646-light.css 591
- flip — styles/legacy/theme-v64.css 208
- fullscreen — styles/legacy/styles.css 841 | styles/legacy/theme-v62-complete.css [@media (max-width: 700px)] 524
- gate — styles/legacy/styles.css 439 | styles/legacy/theme-v62-complete.css 117-134 | styles/legacy/theme-v646-light.css 129-170
- ghost — styles/legacy/styles.css 583 | styles/legacy/theme-v62.css 283 | styles/legacy/theme-v62-complete.css 148 | styles/legacy/theme-v646-light.css 214-215
- hard — styles/legacy/styles.css 441 | styles/legacy/theme-v62-complete.css 177 | styles/legacy/theme-v646-light.css 259-260
- info — styles/legacy/styles.css 904 | styles/legacy/theme-v62-complete.css 473 | styles/legacy/theme-v646-light.css 592
- is-opened — styles/legacy/theme-v64.css 86 | styles/legacy/theme-v646-light.css 426-427
- loading — styles/legacy/styles.css 719, 765, 855 | styles/legacy/theme-v646-light.css 553
- ltr-run — styles/legacy/styles.css 1154
- ok — styles/legacy/styles.css 717, 724 | styles/legacy/theme-v646-light.css 474-475, 544, 551
- on — styles/legacy/theme-v64.css 130, 140, 170, 306, 1058, 1063, 1330-1333 | styles/legacy/theme-v646-light.css 277-278, 362
- opaque — styles/legacy/styles.css 437 | styles/legacy/theme-v62-complete.css 177 | styles/legacy/theme-v646-light.css 259-260
- open — styles/legacy/styles.css 195, 840 | styles/legacy/theme-v62-complete.css 93 | styles/legacy/theme-v64.css 462, 479, 482, 803 | styles/legacy/theme-v646-light.css 106, 367, 615, 618
- page-title — styles/legacy/theme-v62-complete.css 56 | styles/legacy/theme-v64.css 164
- palette-section-title — styles/legacy/styles.css 776-783
- plain-word — styles/legacy/styles.css 913-914 | styles/legacy/theme-v64.css 506, 508-512 ; [@media (hover: hover)] 507
- primary — styles/legacy/styles.css 577-578 | styles/legacy/theme-v62.css 276-282 | styles/legacy/theme-v62-complete.css 146-147, 207-209 | styles/legacy/theme-v64.css 277-279 | styles/legacy/theme-v646-light.css 208-213, 220-224, 253, 324-330
- problem — styles/legacy/styles.css 442 | styles/legacy/theme-v62-complete.css 178 | styles/legacy/theme-v646-light.css 261
- qc-ico — styles/legacy/theme-v64.css 1168-1169
- question-card — styles/legacy/theme-v62.css 252 | styles/legacy/theme-v646-light.css 129-170
- recent-course-card — styles/legacy/theme-v62.css 141-158 | styles/legacy/theme-v62-complete.css 117-128 | styles/legacy/theme-v646-light.css 129-176
- section-title — styles/legacy/theme-v646-light.css 186-189
- selected — styles/legacy/styles.css 672 | styles/legacy/theme-v62.css 255 | styles/legacy/theme-v62-complete.css 342, 362 | styles/legacy/theme-v64.css 1268 | styles/legacy/theme-v646-light.css 471, 480
- show — styles/legacy/styles.css 163, 181, 640, 716, 742, 771, 889, 901, 908, 918 | styles/legacy/theme-v64.css 1164
- sm — styles/legacy/theme-v62-complete.css 151
- sr-only — styles/legacy/theme-v64.css 14
- success — styles/legacy/styles.css 902 | styles/legacy/theme-v62-complete.css 473 | styles/legacy/theme-v646-light.css 590
- transparent — styles/legacy/styles.css 435 | styles/legacy/theme-v62-complete.css 175 | styles/legacy/theme-v646-light.css 257
- two — styles/legacy/theme-v62-complete.css 261 | styles/legacy/theme-v64.css 388-391, 567
- update-banner-btn — styles/legacy/styles.css 920 | styles/legacy/theme-v646-light.css 596
- user — styles/legacy/styles.css 852 | styles/legacy/theme-v62-complete.css 456 | styles/legacy/theme-v646-light.css 581
- v64 — styles/legacy/theme-v64.css 56, 114 ; [@media (max-width: 520px)] 222
- warning — styles/legacy/styles.css 581-582 | styles/legacy/theme-v62.css 284 | styles/legacy/theme-v62-complete.css 149-150 | styles/legacy/theme-v646-light.css 217, 219
- wrong — styles/legacy/styles.css 626, 642, 657 | styles/legacy/theme-v62-complete.css 344, 353 | styles/legacy/theme-v646-light.css 473, 476-477, 484

## ۴) قاعده‌های عمومی (بدون کلاس: :root، عنصر، @keyframes، @font-face، ویژگی…)

### fonts/fonts.css
- 2 — @font-face

### styles/legacy/styles.css
- 15-129 — :root ; [data-theme="light"] ; * (+4)
- 134 — #app
- 767 — @keyframes spin
- 896-897 — @keyframes modalIn ; @keyframes popIn
- 936 — [hidden]
- 940-946 — @keyframes pulse ; ::-webkit-scrollbar ; ::-webkit-scrollbar-track (+2)
- 950[@media (min-width: 1024px)] — #app
- 955[@media (min-width: 1024px)] — #hamburger
- 1106-1116 — :focus-visible ; button:focus:not(:focus-visible)
- 1137 — kbd
- 1159 — @keyframes sheet-up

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
- 1197-1202 — @keyframes qcDraw ; @keyframes qcIconPop ; @keyframes qcGood (+3)
- 1275-1282 — @keyframes qzCardIn ; @keyframes qzTitleIn ; @keyframes qzFieldIn (+5)
- 1344 — :root
- 1350-1354 — @keyframes heroBlueBlink
- 1377-1383 — @keyframes sheet-eyelid-blink-v2
- 1444-1445 — @keyframes blfIn ; @keyframes blfOut
- 1458 — @keyframes blfPulse

### styles/legacy/theme-v646-light.css
- 14-82 — :root[data-theme="light"] ; :root[data-theme="light"] html ; :root[data-theme="light"] body (+2)
- 84 — :root[data-theme="light"] ::placeho…
- 247-252 — :root[data-theme="light"] button:fo… ; :root[data-theme="light"] kbd
- 282 — :root[data-theme="light"] mark
