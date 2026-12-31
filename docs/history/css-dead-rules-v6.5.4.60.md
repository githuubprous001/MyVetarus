# قاعده‌های مرده‌ی CSS حذف‌شده — V6.5.4.60

> سابقه است؛ مرجع وضعیت فعلی نیست. شماره‌خط‌ها مربوط به **V6.5.4.59** (پیش از حذف) است؛ متن کامل قاعده‌ها در ZIP همان نسخه است.

## معیار

- مرده = انتخاب‌گری که کلاسی لازم دارد که در هیچ‌جای HTML، JS و داده ساخته نمی‌شود. نام‌های ترکیبی دستی بررسی شدند (`grade-`، `dot-`، `mastery-`، `content-`، `rel-box-`، `t-`، `cc-`، مقادیر `toast`/`badge`).
- ترکیب‌های ناممکنِ دو کلاسِ زنده و ساختار تو در تو بررسی نشد (محتاطانه مانده‌اند).

## شمارش

| فایل | حذف‌شده |
|---|---|
| `styles.css` | 57 |
| `theme-v62.css` | 96 |
| `theme-v62-complete.css` | 37 |
| `theme-v646-light.css` | 39 |
| **جمع** | **229** |

کل قاعده‌ی کاملاً مرده ۲۳۴ بود؛ ۵ تا در `theme-v64.css` ماند. علاوه بر این‌ها `@media (max-width: 360px)` در `theme-v62.css` (خط ۴۶۶) که خالی شد برداشته شد.

## نگه‌داشته‌شده

### `theme-v64.css` (دست نخورد)

- 95: `.fact-pos`
- 161: `.profile-card`
- 162: `.profile-name`
- 162: `.profile-user`
- 200: `.continue-arrow`

### محتاطانه

- `theme-v62-complete.css` خط ۵۲۳–۵۲۵: `.admin-shell`، `.admin-header`، `.admin-panel` — `admin.html` این کلاس‌ها را می‌سازد، هرچند این فایل CSS را بارگذاری نمی‌کند (استایل خودش را دارد).
- `@keyframes spin` (`styles.css`): تنها مصرف‌کننده‌اش `.loading-spinner` حذف شد و حالا بی‌مصرف است؛ انتخاب‌گرِ مرده نیست، ماند.
- کامنت‌های عنوان بخش که قاعده‌هایشان حذف شد، دست نخوردند.

### انتخاب‌گرهای چندتایی با بخش مرده (22 قاعده، 44 انتخاب‌گر)

`scripts/verify-ui-coverage.mjs` برای `.home-shortcut` (کلاسی که ساخته نمی‌شود) انتخاب‌گر CSS می‌خواهد؛ اکنون فقط همین انتخاب‌گرهای چندتایی آن را برآورده می‌کنند.

| فایل:خط | بخش مرده |
|---|---|
| `styles.css:405` | `.achievements-widget` |
| `styles.css:1429` | `.beta-note` |
| `theme-v62.css:149` | `.widget`، `.achievements-widget`، `.recent-course-card`، `.daily-goal-card` |
| `theme-v62.css:158` | `[data-theme="light"] .widget`، `[data-theme="light"] .achievements-widget`، `[data-theme="light"] .recent-course-card`، `[data-theme="light"] .daily-goal-card` |
| `theme-v62.css:167` | `.widget` |
| `theme-v62.css:168` | `.widget-value` |
| `theme-v62.css:169` | `.widget-label` |
| `theme-v62.css:212` | `.home-eyebrow` |
| `theme-v62.css:334` | `.card` |
| `theme-v62.css:352` | `.question-card` |
| `theme-v62-complete.css:119` | `.card`، `.widget`، `.achievements-widget`، `.recent-course-card`، `.daily-goal-card` |
| `theme-v62-complete.css:131` | `[data-theme="light"] .card` |
| `theme-v62-complete.css:188` | `.home-eyebrow` |
| `theme-v62-complete.css:440` | `.achievements-widget` |
| `theme-v646-light.css:129` | `:root[data-theme="light"] .card`، `:root[data-theme="light"] .widget`، `:root[data-theme="light"] .achievements-widget`، `:root[data-theme="light"] .recent-course-card`، `:root[data-theme="light"] .daily-goal-card`، `:root[data-theme="light"] .home-shortcut`، `:root[data-theme="light"] .home-metric`، `:root[data-theme="light"] .question-card`، `:root[data-theme="light"] .profile-card` |
| `theme-v646-light.css:171` | `:root[data-theme="light"] .home-shortcut:hover`، `:root[data-theme="light"] .recent-course-card:hover` |
| `theme-v646-light.css:187` | `:root[data-theme="light"] .section-title` |
| `theme-v646-light.css:191` | `:root[data-theme="light"] .section-title .icon`، `:root[data-theme="light"] .section-title > .icon` |
| `theme-v646-light.css:195` | `:root[data-theme="light"] .widget-value` |
| `theme-v646-light.css:198` | `:root[data-theme="light"] .widget-label` |
| `theme-v646-light.css:321` | `:root[data-theme="light"] .home-goal-card .daily-goal-bar`، `:root[data-theme="light"] .daily-goal-bar`، `:root[data-theme="light"] .course-card-progress` |
| `theme-v646-light.css:564` | `:root[data-theme="light"] .profile-user` |

## حذف‌شده‌ها

دلیل = کلاسی که ساخته نمی‌شود.

| فایل:خط | انتخاب‌گر | دلیل |
|---|---|---|
| `styles.css:247` | `.section-title` | section-title |
| `styles.css:254` | `.greeting-bar` | greeting-bar |
| `styles.css:259` | `.greeting-text` | greeting-text |
| `styles.css:263` | `.greeting-sub` | greeting-sub |
| `styles.css:264` | `.streak-badge` | streak-badge |
| `styles.css:290` | `.continue-icon` | continue-icon |
| `styles.css:295` | `.continue-info` | continue-info |
| `styles.css:296` | `.continue-label` | continue-label |
| `styles.css:297` | `.continue-title` | continue-title |
| `styles.css:298` | `.continue-sub` | continue-sub |
| `styles.css:301` | `.daily-goal-card` | daily-goal-card |
| `styles.css:308` | `.daily-goal-row` | daily-goal-row |
| `styles.css:312` | `.daily-goal-row .label` | daily-goal-row, label |
| `styles.css:313` | `.daily-goal-row .value` | daily-goal-row, value |
| `styles.css:314` | `.daily-goal-bar` | daily-goal-bar |
| `styles.css:318` | `.daily-goal-fill` | daily-goal-fill |
| `styles.css:325` | `.recent-courses` | recent-courses |
| `styles.css:326` | `.recent-course-card` | recent-course-card |
| `styles.css:333` | `.recent-course-card:hover` | recent-course-card |
| `styles.css:338` | `.recent-course-icon` | recent-course-icon |
| `styles.css:339` | `.recent-course-body` | recent-course-body |
| `styles.css:340` | `.recent-course-title` | recent-course-title |
| `styles.css:341` | `.recent-course-sub` | recent-course-sub |
| `styles.css:342` | `.recent-course-arrow` | recent-course-arrow |
| `styles.css:344` | `.all-courses-link` | all-courses-link |
| `styles.css:351` | `.all-courses-link:hover` | all-courses-link |
| `styles.css:354` | `.quick-stats` | quick-stats |
| `styles.css:362` | `.quick-stats-items` | quick-stats-items |
| `styles.css:363` | `.quick-stats-item` | quick-stats-item |
| `styles.css:367` | `.quick-stats-item .icon` | quick-stats-item |
| `styles.css:386` | `.course-card-icon` | course-card-icon |
| `styles.css:388` | `.course-card-sub` | course-card-sub |
| `styles.css:389` | `.course-card-progress` | course-card-progress |
| `styles.css:390` | `.course-card-progress-fill` | course-card-progress-fill |
| `styles.css:391` | `.course-card-meta` | course-card-meta |
| `styles.css:394` | `.bottom-widgets` | bottom-widgets |
| `styles.css:395` | `.widget` | widget |
| `styles.css:400` | `.widget-icon` | widget-icon |
| `styles.css:401` | `.widget-value` | widget-value |
| `styles.css:402` | `.widget-label` | widget-label |
| `styles.css:452` | `.progress-section` | progress-section |
| `styles.css:455` | `.progress-section h2` | progress-section |
| `styles.css:668` | `.flashcard-hint` | flashcard-hint |
| `styles.css:714` | `.flashcard-nav-row.three` | three |
| `styles.css:722` | `.flashcard-keyboard-hints` | flashcard-keyboard-hints |
| `styles.css:729` | `.flashcard-keyboard-hints kbd` | flashcard-keyboard-hints |
| `styles.css:993` | `.loading-spinner` | loading-spinner |
| `styles.css:1232` | `.bottom-widgets` (@media (max-width: 600px)) | bottom-widgets |
| `styles.css:1233` | `.widget` (@media (max-width: 600px)) | widget |
| `styles.css:1234` | `.widget-value` (@media (max-width: 600px)) | widget-value |
| `styles.css:1296` | `.due-queue-arrow` | due-queue-arrow |
| `styles.css:1390` | `.fact-pos` | fact-pos |
| `styles.css:1410` | `.fact-tools` | fact-tools |
| `styles.css:1418` | `.term-modal h3` | term-modal |
| `styles.css:1418` | `.term-usage` | term-usage |
| `styles.css:1430` | `.badge.beta` | beta |
| `styles.css:1445` | `.related-btn` | related-btn |
| `theme-v62-complete.css:117` | `.section-title` | section-title |
| `theme-v62-complete.css:118` | `.section-title > .icon` | section-title |
| `theme-v62-complete.css:184` | `.home-section` | home-section |
| `theme-v62-complete.css:185` | `.home-section-head` | home-section-head |
| `theme-v62-complete.css:186` | `.home-section-head h2` | home-section-head |
| `theme-v62-complete.css:187` | `.home-section-decoration` | home-section-decoration |
| `theme-v62-complete.css:189` | `.home-hero-copy h1` | home-hero-copy |
| `theme-v62-complete.css:190` | `.home-hero-copy p` | home-hero-copy |
| `theme-v62-complete.css:193` | `.home-metric` | home-metric |
| `theme-v62-complete.css:194` | `.home-metric-icon` | home-metric-icon |
| `theme-v62-complete.css:195` | `.home-metric strong` | home-metric |
| `theme-v62-complete.css:196` | `.home-primary-cta` | home-primary-cta |
| `theme-v62-complete.css:197` | `.home-shortcut` | home-shortcut |
| `theme-v62-complete.css:203` | `[data-theme="light"] .home-shortcut` | home-shortcut |
| `theme-v62-complete.css:204` | `.home-shortcut:hover` | home-shortcut |
| `theme-v62-complete.css:205` | `.shortcut-icon` | shortcut-icon |
| `theme-v62-complete.css:208` | `.home-empty-courses` | home-empty-courses |
| `theme-v62-complete.css:212` | `.home-footer-note` | home-footer-note |
| `theme-v62-complete.css:216` | `.course-card-icon` | course-card-icon |
| `theme-v62-complete.css:218` | `.course-card-sub` | course-card-sub |
| `theme-v62-complete.css:219` | `.course-card-progress` | course-card-progress |
| `theme-v62-complete.css:220` | `.course-card-progress-fill` | course-card-progress-fill |
| `theme-v62-complete.css:221` | `.course-card-meta` | course-card-meta |
| `theme-v62-complete.css:239` | `.beta-note` | beta-note |
| `theme-v62-complete.css:284` | `.flashcard-hint` | flashcard-hint |
| `theme-v62-complete.css:291` | `.flashcard-nav-row.three` | three |
| `theme-v62-complete.css:300` | `.flashcard-keyboard-hints` | flashcard-keyboard-hints |
| `theme-v62-complete.css:316` | `.fact-pos` | fact-pos |
| `theme-v62-complete.css:338` | `.fact-tools` | fact-tools |
| `theme-v62-complete.css:520` | `.loading-spinner` | loading-spinner |
| `theme-v62-complete.css:535` | `.course-card-icon` (@media (max-width: 700px)) | course-card-icon |
| `theme-v62-complete.css:543` | `.flashcard-nav-row.three` (@media (max-width: 700px)) | three |
| `theme-v62-complete.css:544` | `.flashcard-nav-row.three [data-flashcard-prev]` (@media (max-width: 700px)) | three |
| `theme-v62-complete.css:572` | `.home-hero-copy` (@media (max-width: 380px)) | home-hero-copy |
| `theme-v62-complete.css:573` | `.home-hero-copy h1` (@media (max-width: 380px)) | home-hero-copy |
| `theme-v62-complete.css:574` | `.home-hero-tags span` (@media (max-width: 380px)) | home-hero-tags |
| `theme-v62-complete.css:575` | `.home-metric strong` (@media (max-width: 380px)) | home-metric |
| `theme-v62.css:143` | `.section-title` | section-title |
| `theme-v62.css:144` | `.section-title .icon` | section-title |
| `theme-v62.css:206` | `.home-hero-head` | home-hero-head |
| `theme-v62.css:207` | `.home-brand` | home-brand |
| `theme-v62.css:208` | `.home-brand-mark` | home-brand-mark |
| `theme-v62.css:209` | `.home-brand small` | home-brand |
| `theme-v62.css:210` | `.home-date` | home-date |
| `theme-v62.css:211` | `.home-hero-copy` | home-hero-copy |
| `theme-v62.css:213` | `.home-hero-copy h1` | home-hero-copy |
| `theme-v62.css:214` | `.home-hero-copy h1 span` | home-hero-copy |
| `theme-v62.css:215` | `.home-hero-copy p` | home-hero-copy |
| `theme-v62.css:216` | `.home-hero-tags` | home-hero-tags |
| `theme-v62.css:217` | `.home-hero-tags span` | home-hero-tags |
| `theme-v62.css:218` | `.home-hero-tags .icon` | home-hero-tags |
| `theme-v62.css:219` | `.home-hero-glow` | home-hero-glow |
| `theme-v62.css:220` | `.home-metrics` | home-metrics |
| `theme-v62.css:221` | `.home-metric` | home-metric |
| `theme-v62.css:230` | `.home-metric-icon` | home-metric-icon |
| `theme-v62.css:231` | `.home-metric-progress .home-metric-icon` | home-metric-progress, home-metric-icon |
| `theme-v62.css:232` | `.home-metric-streak .home-metric-icon` | home-metric-streak, home-metric-icon |
| `theme-v62.css:233` | `.home-metric-activity .home-metric-icon` | home-metric-activity, home-metric-icon |
| `theme-v62.css:234` | `.home-metric strong` | home-metric |
| `theme-v62.css:235` | `.home-metric small` | home-metric |
| `theme-v62.css:236` | `.home-primary-cta` | home-primary-cta |
| `theme-v62.css:245` | `.home-primary-cta:hover` | home-primary-cta |
| `theme-v62.css:246` | `.home-primary-cta:active` | home-primary-cta |
| `theme-v62.css:247` | `.home-cta-icon` | home-cta-icon |
| `theme-v62.css:248` | `.home-cta-copy` | home-cta-copy |
| `theme-v62.css:249` | `.home-cta-copy b` | home-cta-copy |
| `theme-v62.css:250` | `.home-cta-copy small` | home-cta-copy |
| `theme-v62.css:251` | `.home-cta-arrow` | home-cta-arrow |
| `theme-v62.css:255` | `.home-section` | home-section |
| `theme-v62.css:256` | `.home-section-head` | home-section-head |
| `theme-v62.css:257` | `.home-section-head h2` | home-section-head |
| `theme-v62.css:259` | `.home-section-decoration` | home-section-decoration |
| `theme-v62.css:260` | `.home-shortcuts` | home-shortcuts |
| `theme-v62.css:261` | `.home-shortcut` | home-shortcut |
| `theme-v62.css:270` | `.home-shortcut:hover` | home-shortcut |
| `theme-v62.css:271` | `.home-shortcut:active` | home-shortcut |
| `theme-v62.css:272` | `.shortcut-icon` | shortcut-icon |
| `theme-v62.css:273` | `.shortcut-question .shortcut-icon` | shortcut-question, shortcut-icon |
| `theme-v62.css:274` | `.shortcut-cards .shortcut-icon` | shortcut-cards, shortcut-icon |
| `theme-v62.css:275` | `.shortcut-quiz .shortcut-icon` | shortcut-quiz, shortcut-icon |
| `theme-v62.css:276` | `.shortcut-facts .shortcut-icon` | shortcut-facts, shortcut-icon |
| `theme-v62.css:277` | `.shortcut-analytics .shortcut-icon` | shortcut-analytics, shortcut-icon |
| `theme-v62.css:278` | `.shortcut-ai .shortcut-icon` | shortcut-ai, shortcut-icon |
| `theme-v62.css:279` | `.home-shortcut b` | home-shortcut |
| `theme-v62.css:280` | `.home-shortcut small` | home-shortcut |
| `theme-v62.css:285` | `.home-goal-card .daily-goal-bar` | daily-goal-bar |
| `theme-v62.css:286` | `.home-goal-card .daily-goal-fill` | daily-goal-fill |
| `theme-v62.css:287` | `.home-goal-foot` | home-goal-foot |
| `theme-v62.css:289` | `.home-recent-section .recent-courses` | home-recent-section, recent-courses |
| `theme-v62.css:290` | `.home-recent-section .recent-course-card` | home-recent-section, recent-course-card |
| `theme-v62.css:291` | `.home-recent-section .recent-course-title` | home-recent-section, recent-course-title |
| `theme-v62.css:292` | `.home-recent-section .recent-course-sub` | home-recent-section, recent-course-sub |
| `theme-v62.css:293` | `.home-recent-section .recent-course-icon` | home-recent-section, recent-course-icon |
| `theme-v62.css:294` | `.home-empty-courses` | home-empty-courses |
| `theme-v62.css:295` | `.home-empty-courses > div` | home-empty-courses |
| `theme-v62.css:296` | `.home-empty-courses b` | home-empty-courses |
| `theme-v62.css:297` | `.home-empty-courses small` | home-empty-courses |
| `theme-v62.css:298` | `.home-empty-icon` | home-empty-icon |
| `theme-v62.css:299` | `.home-footer-note` | home-footer-note |
| `theme-v62.css:326` | `.flashcard-hint` | flashcard-hint |
| `theme-v62.css:333` | `.flashcard-keyboard-hints` | flashcard-keyboard-hints |
| `theme-v62.css:346` | `.course-card-progress, .daily-goal-bar` | course-card-progress, daily-goal-bar |
| `theme-v62.css:347` | `.course-card-progress-fill` | course-card-progress-fill |
| `theme-v62.css:362` | `.progress-section .stats-grid .stat-card` | progress-section |
| `theme-v62.css:423` | `.home-hero-copy` (@media (min-width: 900px)) | home-hero-copy |
| `theme-v62.css:424` | `.home-metrics` (@media (min-width: 900px)) | home-metrics |
| `theme-v62.css:425` | `.home-shortcuts` (@media (min-width: 900px)) | home-shortcuts |
| `theme-v62.css:426` | `.home-shortcut` (@media (min-width: 900px)) | home-shortcut |
| `theme-v62.css:436` | `.home-hero-copy` (@media (max-width: 600px)) | home-hero-copy |
| `theme-v62.css:437` | `.home-hero-copy h1` (@media (max-width: 600px)) | home-hero-copy |
| `theme-v62.css:438` | `.home-hero-copy p` (@media (max-width: 600px)) | home-hero-copy |
| `theme-v62.css:439` | `.home-brand` (@media (max-width: 600px)) | home-brand |
| `theme-v62.css:440` | `.home-brand small` (@media (max-width: 600px)) | home-brand |
| `theme-v62.css:441` | `.home-date` (@media (max-width: 600px)) | home-date |
| `theme-v62.css:442` | `.home-metrics` (@media (max-width: 600px)) | home-metrics |
| `theme-v62.css:443` | `.home-metric` (@media (max-width: 600px)) | home-metric |
| `theme-v62.css:444` | `.home-metric strong` (@media (max-width: 600px)) | home-metric |
| `theme-v62.css:445` | `.home-metric small` (@media (max-width: 600px)) | home-metric |
| `theme-v62.css:446` | `.home-primary-cta` (@media (max-width: 600px)) | home-primary-cta |
| `theme-v62.css:447` | `.home-cta-copy b` (@media (max-width: 600px)) | home-cta-copy |
| `theme-v62.css:448` | `.home-cta-copy small` (@media (max-width: 600px)) | home-cta-copy |
| `theme-v62.css:449` | `.home-shortcuts` (@media (max-width: 600px)) | home-shortcuts |
| `theme-v62.css:450` | `.home-shortcut` (@media (max-width: 600px)) | home-shortcut |
| `theme-v62.css:451` | `.shortcut-icon` (@media (max-width: 600px)) | shortcut-icon |
| `theme-v62.css:452` | `.home-shortcut b` (@media (max-width: 600px)) | home-shortcut |
| `theme-v62.css:453` | `.home-shortcut small` (@media (max-width: 600px)) | home-shortcut |
| `theme-v62.css:455` | `.home-goal-foot` (@media (max-width: 600px)) | home-goal-foot |
| `theme-v62.css:467` | `.home-hero-copy` (@media (max-width: 360px)) | home-hero-copy |
| `theme-v62.css:468` | `.home-hero-copy h1` (@media (max-width: 360px)) | home-hero-copy |
| `theme-v62.css:469` | `.home-hero-tags span` (@media (max-width: 360px)) | home-hero-tags |
| `theme-v62.css:470` | `.home-metric strong` (@media (max-width: 360px)) | home-metric |
| `theme-v62.css:471` | `.home-shortcuts` (@media (max-width: 360px)) | home-shortcuts |
| `theme-v62.css:472` | `.home-shortcut b` (@media (max-width: 360px)) | home-shortcut |
| `theme-v646-light.css:183` | `:root[data-theme="light"] .question-card` | question-card |
| `theme-v646-light.css:201` | `:root[data-theme="light"] .home-footer-note` | home-footer-note |
| `theme-v646-light.css:265` | `:root[data-theme="light"] .badge.beta` | beta |
| `theme-v646-light.css:287` | `:root[data-theme="light"] .home-section-head h2` | home-section-head |
| `theme-v646-light.css:289` | `:root[data-theme="light"] .home-section-decoration` | home-section-decoration |
| `theme-v646-light.css:292` | `:root[data-theme="light"] .home-primary-cta` | home-primary-cta |
| `theme-v646-light.css:297` | `:root[data-theme="light"] .home-cta-copy small` | home-cta-copy |
| `theme-v646-light.css:299` | `:root[data-theme="light"] .home-metric strong` | home-metric |
| `theme-v646-light.css:300` | `:root[data-theme="light"] .home-metric small` | home-metric |
| `theme-v646-light.css:301` | `:root[data-theme="light"] .home-metric-icon` | home-metric-icon |
| `theme-v646-light.css:302` | `:root[data-theme="light"] .home-metric-progress .home-metric-icon` | home-metric-progress, home-metric-icon |
| `theme-v646-light.css:303` | `:root[data-theme="light"] .home-metric-streak .home-metric-icon` | home-metric-streak, home-metric-icon |
| `theme-v646-light.css:304` | `:root[data-theme="light"] .home-metric-activity .home-metric-icon` | home-metric-activity, home-metric-icon |
| `theme-v646-light.css:306` | `:root[data-theme="light"] .home-shortcut` | home-shortcut |
| `theme-v646-light.css:307` | `:root[data-theme="light"] .home-shortcut b` | home-shortcut |
| `theme-v646-light.css:308` | `:root[data-theme="light"] .home-shortcut small` | home-shortcut |
| `theme-v646-light.css:309` | `:root[data-theme="light"] .shortcut-icon` | shortcut-icon |
| `theme-v646-light.css:310` | `:root[data-theme="light"] .shortcut-icon` | shortcut-icon |
| `theme-v646-light.css:311` | `:root[data-theme="light"] .shortcut-question .shortcut-icon` | shortcut-question, shortcut-icon |
| `theme-v646-light.css:312` | `:root[data-theme="light"] .shortcut-cards .shortcut-icon` | shortcut-cards, shortcut-icon |
| `theme-v646-light.css:313` | `:root[data-theme="light"] .shortcut-quiz .shortcut-icon` | shortcut-quiz, shortcut-icon |
| `theme-v646-light.css:314` | `:root[data-theme="light"] .shortcut-facts .shortcut-icon` | shortcut-facts, shortcut-icon |
| `theme-v646-light.css:315` | `:root[data-theme="light"] .shortcut-analytics .shortcut-icon` | shortcut-analytics, shortcut-icon |
| `theme-v646-light.css:316` | `:root[data-theme="light"] .shortcut-ai .shortcut-icon` | shortcut-ai, shortcut-icon |
| `theme-v646-light.css:320` | `:root[data-theme="light"] .home-goal-foot` | home-goal-foot |
| `theme-v646-light.css:326` | `:root[data-theme="light"] .home-goal-card .daily-goal-fill` | daily-goal-fill |
| `theme-v646-light.css:327` | `:root[data-theme="light"] .daily-goal-fill` | daily-goal-fill |
| `theme-v646-light.css:328` | `:root[data-theme="light"] .daily-goal-row .value` | daily-goal-row, value |
| `theme-v646-light.css:338` | `:root[data-theme="light"] .home-recent-section .recent-course-title` | home-recent-section, recent-course-title |
| `theme-v646-light.css:339` | `:root[data-theme="light"] .home-recent-section .recent-course-sub` | home-recent-section, recent-course-sub |
| `theme-v646-light.css:340` | `:root[data-theme="light"] .home-recent-section .recent-course-icon` | home-recent-section, recent-course-icon |
| `theme-v646-light.css:341` | `:root[data-theme="light"] .home-empty-courses` | home-empty-courses |
| `theme-v646-light.css:342` | `:root[data-theme="light"] .home-empty-icon` | home-empty-icon |
| `theme-v646-light.css:343` | `:root[data-theme="light"] .home-empty-courses small` | home-empty-courses |
| `theme-v646-light.css:377` | `:root[data-theme="light"] .beta-note` | beta-note |
| `theme-v646-light.css:391` | `:root[data-theme="light"] .flashcard-hint` | flashcard-hint |
| `theme-v646-light.css:396` | `:root[data-theme="light"] .flashcard-keyboard-hints` | flashcard-keyboard-hints |
| `theme-v646-light.css:445` | `:root[data-theme="light"] .fact-pos` | fact-pos |
| `theme-v646-light.css:553` | `:root[data-theme="light"] .loading-spinner` | loading-spinner |
