# اعلان‌های بی‌اثر CSS حذف‌شده — V6.5.4.61

> سابقه است. شماره‌خط‌ها مربوط به V6.5.4.60 (پیش از حذف) است.

معیار: انتخاب‌گرِ عیناً یکسان؛ اعلانِ غالب بعدتر در ترتیب آبشار (یا با `!important` قوی‌تر)، بدون شرط یا در همان `@media`؛ در فهرست چندانتخاب‌گری، همه‌ی بخش‌ها پوشش دارند. اعلان‌های رنگی، متغیرها، پیشوندها و مقدار fallback دست نخوردند.

جمع: 621 اعلان (`styles.css` 535، `theme-v62.css` 58، `theme-v62-complete.css` 28)؛ قاعده‌ی کاملاً خالی‌شده و برداشته‌شده: 45. رنگیِ بی‌اثرِ نگه‌داشته: 488.

| فایل:خط | انتخاب‌گر | اعلان حذف‌شده | اعلان غالب |
|---|---|---|---|
| `styles.css:118` | `body` | `font-family: 'Vazirmatn', system-ui, sans-serif` | `theme-v62-complete.css:39` `font-family: Vazirmatn, IRANSans, system-ui, sans-serif` |
| `styles.css:129` | `button` | `font-family: inherit` | `theme-v62.css:95` `font: inherit` |
| `styles.css:130` | `input select textarea` | `font-family: inherit` | `theme-v62.css:95` `font: inherit` |
| `styles.css:139` | `.topbar` | `height: var(--topbar-h)` | `theme-v62.css:107` `height: auto` |
| `styles.css:150` | `.topbar-btn` | `width: 44px` | `theme-v62.css:117` `width: 42px` |
| `styles.css:150` | `.topbar-btn` | `height: 44px` | `theme-v62.css:117` `height: 42px` |
| `styles.css:150` | `.topbar-btn` | `border-radius: var(--r-sm)` | `theme-v62.css:118` `border-radius: 15px` |
| `styles.css:154` | `.topbar-btn` | `transition: all var(--dur-fast) var(--ease-out)` | `theme-v62-complete.css:79` `transition: transform .18s var(--aurora-ease), background .18s, border-color .18s, box-shadow .18s` |
| `styles.css:158` | `.topbar-title` | `font-weight: 800` | `theme-v62.css:115` `font-weight: 850` |
| `styles.css:158` | `.topbar-title` | `font-size: var(--fs-md)` | `theme-v62.css:115` `font-size: 17px` |
| `styles.css:158` | `.topbar-title` | `letter-spacing: -0.2px` | `theme-v62.css:115` `letter-spacing: -.35px` |
| `styles.css:163` | `.offline-badge` | `font-weight: 700` | `theme-v62-complete.css:114` `font-weight: 800` |
| `styles.css:165` | `.offline-badge` | `border-radius: var(--r-full)` | `theme-v62-complete.css:114` `border-radius: 99px` |
| `styles.css:202` | `.drawer-header` | `padding: var(--s-5)` | `theme-v62-complete.css:87` `padding: 20px 17px` |
| `styles.css:206` | `.drawer-logo` | `border-radius: var(--r-md)` | `theme-v62-complete.css:88` `border-radius: 15px` |
| `styles.css:214` | `.drawer-title` | `font-weight: 800` | `theme-v62-complete.css:89` `font-weight: 900` |
| `styles.css:215` | `.drawer-sub` | `font-size: var(--fs-xs)` | `theme-v62-complete.css:90` `font-size: 11px` |
| `styles.css:217` | `.drawer-nav` | `overflow-y: auto` | `theme-v64.css:183` `overflow-y: auto` |
| `styles.css:217` | `.drawer-nav` | `padding: var(--s-3)` | `theme-v62-complete.css:91` `padding: 12px` |
| `styles.css:218` | `.accordion` | `margin-bottom: var(--s-2)` | `theme-v62-complete.css:92` `margin-bottom: 9px` |
| `styles.css:221` | `.accordion-header` | `border-radius: var(--r-sm)` | `theme-v62.css:138` `border-radius: 13px` |
| `styles.css:222` | `.accordion-header` | `font-weight: 700` | `theme-v62-complete.css:94` `font-weight: 850` |
| `styles.css:234` | `.drawer-link` | `padding: var(--s-2) var(--s-3)` | `theme-v62-complete.css:95` `padding: 9px 12px` |
| `styles.css:234` | `.drawer-link` | `margin-bottom: 2px` | `theme-v62-complete.css:95` `margin: 3px 0` |
| `styles.css:235` | `.drawer-link` | `border-radius: var(--r-sm)` | `theme-v62.css:138` `border-radius: 13px` |
| `styles.css:236` | `.drawer-link` | `font-weight: 500` | `theme-v62-complete.css:95` `font-weight: 650` |
| `styles.css:253` | `.continue-card` | `border-radius: var(--r-lg)` | `theme-v64.css:145` `border-radius: 22px` |
| `styles.css:253` | `.continue-card` | `padding: var(--s-5)` | `theme-v64.css:145` `padding: 6.4px 18px` |
| `styles.css:254` | `.continue-card` | `margin-bottom: var(--s-5)` | `theme-v64.css:145` `margin-bottom: 14px` |
| `styles.css:254` | `.continue-card` | `cursor: pointer` | `theme-v64.css:145` `cursor: pointer` |
| `styles.css:257` | `.continue-card` | `display: flex` | `theme-v64.css:145` `display: flex` |
| `styles.css:257` | `.continue-card` | `align-items: center` | `theme-v64.css:145` `align-items: center` |
| `styles.css:257` | `.continue-card` | `gap: var(--s-4)` | `theme-v64.css:145` `gap: 5.6px` |
| `styles.css:258` | `.continue-card` | `position: relative` | `theme-v64.css:145` `position: relative` |
| `styles.css:258` | `.continue-card` | `overflow: hidden` | `theme-v64.css:145` `overflow: hidden` |
| `styles.css:276` | `.courses-grid` | `gap: var(--s-3)` | `theme-v62-complete.css:190` `gap: 14px` |
| `styles.css:283` | `.course-card` | `border-radius: var(--r-md)` | `theme-v62-complete.css:126` `border-radius: var(--aurora-radius)` |
| `styles.css:284` | `.course-card` | `padding: var(--s-4)` | `theme-v62-complete.css:191` `padding: 19px` |
| `styles.css:284` | `.course-card` | `cursor: pointer` | `theme-v62-complete.css:191` `cursor: pointer` |
| `styles.css:285` | `.course-card` | `transition: all var(--dur) var(--ease-out)` | `theme-v62-complete.css:191` `transition: transform .2s var(--aurora-ease), border-color .2s, box-shadow .2s` |
| `styles.css:289` | `.course-card:hover` | `transform: translateY(-3px)` | `theme-v62-complete.css:192` `transform: translateY(-4px)` |
| `styles.css:292` | `.course-card-name` | `font-size: var(--fs-sm)` | `theme-v62-complete.css:193` `font-size: 14px` |
| `styles.css:292` | `.course-card-name` | `font-weight: 800` | `theme-v62-complete.css:193` `font-weight: 900` |
| `styles.css:298` | `.calendar-widget .achievements-widget .ai-summary-card` | `border-radius: var(--r-md)` | `theme-v62.css:165` `border-radius: 21px`<br>`theme-v62-complete.css:126` `border-radius: var(--aurora-radius)` |
| `styles.css:299` | `.calendar-widget .achievements-widget .ai-summary-card` | `padding: var(--s-5)` | `theme-v62-complete.css:406` `padding: 17px` |
| `styles.css:304` | `.calendar-grid` | `gap: 4px` | `theme-v62-complete.css:407` `gap: 5px` |
| `styles.css:308` | `.calendar-day` | `border-radius: var(--r-xs)` | `theme-v62-complete.css:408` `border-radius: 11px` |
| `styles.css:314` | `.achievements-list` | `gap: var(--s-2)` | `theme-v62-complete.css:410` `gap: 8px` |
| `styles.css:316` | `.achievement` | `width: 48px` | `theme-v62-complete.css:411` `width: 48px` |
| `styles.css:316` | `.achievement` | `height: 48px` | `theme-v62-complete.css:411` `height: 48px` |
| `styles.css:316` | `.achievement` | `border-radius: var(--r-md)` | `theme-v62-complete.css:411` `border-radius: 15px` |
| `styles.css:333` | `.progress-page-title` | `font-weight: 900` | `theme-v62-complete.css:56` `font-weight: 900` |
| `styles.css:333` | `.progress-page-title` | `letter-spacing: -0.5px` | `theme-v62-complete.css:56` `letter-spacing: -.45px` |
| `styles.css:334` | `.progress-page-title` | `margin-bottom: var(--s-2)` | `theme-v62-complete.css:397` `margin: 2px 0 9px` |
| `styles.css:338` | `.progress-explainer` | `margin-bottom: var(--s-6)` | `theme-v62-complete.css:398` `margin-bottom: 19px` |
| `styles.css:339` | `.progress-explainer` | `padding: var(--s-3) var(--s-4)` | `theme-v62-complete.css:398` `padding: 13px 15px` |
| `styles.css:340` | `.progress-explainer` | `border-radius: var(--r-md)` | `theme-v62-complete.css:398` `border-radius: 17px` |
| `styles.css:345` | `.stats-grid` | `gap: var(--s-3)` | `theme-v62-complete.css:402` `gap: 9px` |
| `styles.css:351` | `.stat-card` | `border-radius: var(--r-md)` | `theme-v62.css:165` `border-radius: 21px` |
| `styles.css:351` | `.stat-card` | `padding: var(--s-4)` | `theme-v62-complete.css:403` `padding: 15px 9px` |
| `styles.css:359` | `.stat-label` | `font-size: var(--fs-2xs)` | `theme-v62-complete.css:405` `font-size: 10px` |
| `styles.css:363` | `.session-bar` | `gap: var(--s-3)` | `theme-v62-complete.css:211` `gap: 9px` |
| `styles.css:364` | `.session-bar` | `margin-bottom: var(--s-6)` | `theme-v62-complete.css:211` `margin-bottom: 12px` |
| `styles.css:364` | `.session-bar` | `padding: 4px` | `theme-v62-complete.css:211` `padding: 5px 2px 13px` |
| `styles.css:368` | `.session-circles` | `gap: var(--s-2)` | `theme-v62-complete.css:212` `gap: 8px` |
| `styles.css:372` | `.session-circle` | `min-width: 56px` | `theme-v62-complete.css:213` `min-width: 48px` |
| `styles.css:373` | `.session-circle` | `height: 56px` | `theme-v62-complete.css:213` `height: 48px` |
| `styles.css:374` | `.session-circle` | `border-radius: 50%` | `theme-v62.css:221` `border-radius: 18px` |
| `styles.css:391` | `.session-circle .session-num` | `font-size: var(--fs-sm)` | `theme-v62-complete.css:215` `font-size: 12px` |
| `styles.css:402` | `.study-mode-toggle` | `display: inline-flex` | `theme-v62-complete.css:197` `display: flex` |
| `styles.css:405` | `.study-mode-toggle` | `border-radius: var(--r-full)` | `theme-v62.css:219` `border-radius: 15px` |
| `styles.css:406` | `.study-mode-toggle` | `padding: 4px` | `theme-v62.css:219` `padding: 4px` |
| `styles.css:407` | `.study-mode-toggle` | `margin-bottom: var(--s-5)` | `theme-v62-complete.css:198` `margin: 0 0 17px` |
| `styles.css:408` | `.study-mode-toggle` | `gap: 2px` | `theme-v62-complete.css:197` `gap: 5px` |
| `styles.css:411` | `.study-mode-toggle button` | `display: inline-flex` | `theme-v62-complete.css:203` `display: inline-flex` |
| `styles.css:411` | `.study-mode-toggle button` | `align-items: center` | `theme-v62-complete.css:203` `align-items: center` |
| `styles.css:412` | `.study-mode-toggle button` | `padding: 6px 14px` | `theme-v62-complete.css:204` `padding: 8px 14px` |
| `styles.css:412` | `.study-mode-toggle button` | `border-radius: var(--r-full)` | `theme-v62-complete.css:204` `border-radius: 13px` |
| `styles.css:413` | `.study-mode-toggle button` | `font-size: var(--fs-xs)` | `theme-v62-complete.css:205` `font-size: 12px` |
| `styles.css:413` | `.study-mode-toggle button` | `font-weight: 700` | `theme-v62-complete.css:205` `font-weight: 850` |
| `styles.css:425` | `.cards-grid` | `display: grid` | `theme-v62-complete.css:219` `display: grid` |
| `styles.css:425` | `.cards-grid` | `gap: var(--s-4)` | `theme-v62-complete.css:219` `gap: 14px` |
| `styles.css:431` | `.term-card` | `border-radius: var(--r-lg)` | `theme-v62.css:246` `border-radius: 20px` |
| `styles.css:432` | `.term-card` | `padding: var(--s-5)` | `theme-v62-complete.css:220` `padding: 18px` |
| `styles.css:433` | `.term-card` | `transition: all var(--dur) var(--ease-out)` | `theme-v62-complete.css:220` `transition: transform .18s var(--aurora-ease),border-color .18s,box-shadow .18s` |
| `styles.css:437` | `.term-card:hover` | `transform: translateY(-2px)` | `theme-v62-complete.css:221` `transform: translateY(-2px)` |
| `styles.css:441` | `.card-header` | `align-items: flex-start` | `theme-v62-complete.css:224` `align-items: flex-start` |
| `styles.css:450` | `.term-pronounce` | `width: 44px` | `theme-v62-complete.css:227` `width: 36px` |
| `styles.css:450` | `.term-pronounce` | `height: 44px` | `theme-v62-complete.css:227` `height: 36px` |
| `styles.css:455` | `.term-fa` | `font-size: var(--fs-md)` | `theme-v62-complete.css:226` `font-size: 14px` |
| `styles.css:455` | `.term-fa` | `font-weight: 700` | `styles.css:1268` `font-weight: 800` |
| `styles.css:457` | `.card-badges` | `flex-direction: column` | `theme-v62-complete.css:228` `flex-direction: row` |
| `styles.css:457` | `.card-badges` | `gap: 6px` | `theme-v62-complete.css:228` `gap: 5px` |
| `styles.css:459` | `.badge` | `font-size: var(--fs-2xs)` | `theme-v62-complete.css:174` `font-size: 10px` |
| `styles.css:460` | `.badge` | `padding: 4px 10px` | `theme-v62-complete.css:174` `padding: 4px 9px` |
| `styles.css:460` | `.badge` | `border-radius: var(--r-full)` | `theme-v62-complete.css:174` `border-radius: 999px` |
| `styles.css:460` | `.badge` | `font-weight: 800` | `theme-v62-complete.css:174` `font-weight: 850` |
| `styles.css:473` | `.card-section` | `margin-top: var(--s-4)` | `theme-v62-complete.css:229` `margin-top: 13px` |
| `styles.css:473` | `.card-section` | `padding-top: var(--s-4)` | `theme-v62-complete.css:229` `padding: 11px 12px` |
| `styles.css:474` | `.card-section-label` | `font-size: var(--fs-2xs)` | `theme-v62-complete.css:231` `font-size: 10px` |
| `styles.css:474` | `.card-section-label` | `margin-bottom: var(--s-2)` | `theme-v62-complete.css:231` `margin-bottom: 5px` |
| `styles.css:474` | `.card-section-label` | `font-weight: 800` | `theme-v62-complete.css:231` `font-weight: 900` |
| `styles.css:475` | `.card-section-content` | `font-size: var(--fs-base)` | `theme-v62-complete.css:232` `font-size: 13px` |
| `styles.css:475` | `.card-section-content` | `line-height: var(--lh-loose)` | `theme-v62-complete.css:232` `line-height: 1.85` |
| `styles.css:478` | `.mnemonic` | `padding: var(--s-3)` | `theme-v62-complete.css:233` `padding: 10px 12px` |
| `styles.css:478` | `.mnemonic` | `border-radius: var(--r-xs)` | `theme-v62-complete.css:233` `border-radius: 12px` |
| `styles.css:481` | `.card-actions` | `margin-top: auto` | `theme-v62-complete.css:235` `margin-top: 13px` |
| `styles.css:481` | `.card-actions` | `padding-top: var(--s-4)` | `theme-v62-complete.css:235` `padding-top: 11px` |
| `styles.css:485` | `.flashcard-container` | `max-width: 640px` | `theme-v62.css:223` `max-width: 570px` |
| `styles.css:486` | `.flashcard-container` | `margin: 0 auto` | `theme-v62-complete.css:237` `margin: 0 auto` |
| `styles.css:491` | `.flashcard-progress` | `display: flex` | `theme-v62-complete.css:238` `display: flex` |
| `styles.css:491` | `.flashcard-progress` | `align-items: center` | `theme-v62-complete.css:238` `align-items: center` |
| `styles.css:491` | `.flashcard-progress` | `gap: var(--s-3)` | `theme-v62-complete.css:238` `gap: 12px` |
| `styles.css:492` | `.flashcard-progress` | `margin-bottom: var(--s-4)` | `theme-v62-complete.css:238` `margin: 3px 2px 17px` |
| `styles.css:493` | `.flashcard-progress` | `font-size: var(--fs-sm)` | `theme-v62-complete.css:238` `font-size: 12px` |
| `styles.css:493` | `.flashcard-progress` | `font-weight: 700` | `theme-v62-complete.css:238` `font-weight: 850` |
| `styles.css:496` | `.flashcard-progress-bar` | `flex: 1` | `theme-v62-complete.css:239` `flex: 1` |
| `styles.css:496` | `.flashcard-progress-bar` | `height: 6px` | `theme-v62.css:225` `height: 8px` |
| `styles.css:497` | `.flashcard-progress-bar` | `border-radius: var(--r-full)` | `theme-v62-complete.css:239` `border-radius: 99px` |
| `styles.css:497` | `.flashcard-progress-bar` | `overflow: hidden` | `theme-v62-complete.css:239` `overflow: hidden` |
| `styles.css:501` | `.flashcard-progress-fill` | `border-radius: var(--r-full)` | `theme-v62-complete.css:240` `border-radius: inherit` |
| `styles.css:506` | `.flashcard` | `position: relative` | `theme-v64.css:17` `position: relative` |
| `styles.css:507` | `.flashcard` | `min-height: 340px` | `theme-v62.css:227` `min-height: 390px` |
| `styles.css:508` | `.flashcard` | `transform-style: preserve-3d` | `theme-v64.css:17` `transform-style: flat !important` |
| `styles.css:510` | `.flashcard` | `transition: transform 500ms cubic-bezier(.4,0,.2,1)` | `theme-v64.css:17` `transition: none !important` |
| `styles.css:524` | `.flashcard-face` | `min-height: 340px` | `theme-v62.css:229` `min-height: 390px` |
| `styles.css:525` | `.flashcard-face` | `backface-visibility: hidden` | `theme-v62-complete.css:251` `backface-visibility: hidden` |
| `styles.css:530` | `.flashcard-face` | `border-radius: var(--r-lg)` | `theme-v62.css:235` `border-radius: 27px` |
| `styles.css:553` | `.flashcard-back .term-fa` | `font-size: var(--fs-xl)` | `theme-v62.css:241` `font-size: 25px` |
| `styles.css:554` | `.flashcard-back .term-fa` | `margin-bottom: var(--s-2)` | `theme-v64.css:890` `margin-bottom: 0` |
| `styles.css:558` | `.flashcard-usage` | `font-size: var(--fs-sm)` | `theme-v64.css:337` `font-size: calc(var(--fs-sm, 13.5px) * var(--k-text))` |
| `styles.css:558` | `.flashcard-usage` | `line-height: var(--lh-relaxed)` | `theme-v62-complete.css:257` `line-height: 1.95` |
| `styles.css:562` | `.flashcard-usage` | `border-radius: var(--r-sm)` | `theme-v62.css:242` `border-radius: 15px` |
| `styles.css:569` | `.flashcard-mnemonic` | `padding: var(--s-2) var(--s-3)` | `theme-v62-complete.css:258` `padding: 13px` |
| `styles.css:570` | `.flashcard-mnemonic` | `border-radius: var(--r-xs)` | `theme-v62.css:243` `border-radius: 12px` |
| `styles.css:571` | `.flashcard-mnemonic` | `font-size: var(--fs-sm)` | `theme-v64.css:337` `font-size: calc(var(--fs-sm, 13.5px) * var(--k-text))` |
| `styles.css:582` | `.flashcard-actions` | `gap: var(--s-2)` | `theme-v62-complete.css:259` `gap: 11px` |
| `styles.css:583` | `.flashcard-actions` | `margin-top: var(--s-5)` | `theme-v62.css:244` `margin-top: 18px` |
| `styles.css:588` | `.flashcard-nav-row` | `display: grid` | `theme-v62-complete.css:260` `display: grid` |
| `styles.css:589` | `.flashcard-nav-row` | `gap: var(--s-2)` | `theme-v62-complete.css:260` `gap: 9px` |
| `styles.css:592` | `.flashcard-nav-row.two` | `grid-template-columns: repeat(2, 1fr)` | `theme-v62-complete.css:261` `grid-template-columns: 1fr 1fr` |
| `styles.css:595` | `.flashcard-nav-row .btn` | `min-height: 48px` | `theme-v62.css:245` `min-height: 52px` |
| `styles.css:601` | `.flashcard` (@media (prefers-reduced-motion: reduce)) | `transition: none` | `theme-v64.css:17` `transition: none !important` |
| `styles.css:608` | `.session-complete-card` | `border-radius: var(--r-lg)` | `theme-v62-complete.css:126` `border-radius: var(--aurora-radius)` |
| `styles.css:612` | `.session-complete-card` | `text-align: center` | `theme-v62-complete.css:270` `text-align: center` |
| `styles.css:624` | `.session-complete-card h3` | `font-size: var(--fs-xl)` | `theme-v62-complete.css:272` `font-size: 22px` |
| `styles.css:625` | `.session-complete-card h3` | `font-weight: 800` | `theme-v62-complete.css:272` `font-weight: 900` |
| `styles.css:626` | `.session-complete-card h3` | `margin-bottom: var(--s-2)` | `theme-v62-complete.css:272` `margin: 12px 0 8px` |
| `styles.css:636` | `.session-complete-actions` | `display: flex` | `theme-v62-complete.css:274` `display: flex` |
| `styles.css:637` | `.session-complete-actions` | `gap: var(--s-3)` | `theme-v62-complete.css:274` `gap: 10px` |
| `styles.css:638` | `.session-complete-actions` | `justify-content: center` | `theme-v62-complete.css:274` `justify-content: center` |
| `styles.css:639` | `.session-complete-actions` | `flex-wrap: wrap` | `theme-v62-complete.css:274` `flex-wrap: wrap` |
| `styles.css:645` | `.btn` | `padding: var(--s-2) var(--s-4)` | `theme-v62-complete.css:136` `padding: 10px 15px` |
| `styles.css:645` | `.btn` | `border-radius: var(--r-sm)` | `theme-v62.css:281` `border-radius: 14px` |
| `styles.css:646` | `.btn` | `font-weight: 700` | `theme-v62.css:284` `font-weight: 750` |
| `styles.css:646` | `.btn` | `line-height: 1.4` | `theme-v62-complete.css:139` `line-height: 1.35` |
| `styles.css:647` | `.btn` | `transition: all var(--dur-fast) var(--ease-out)` | `theme-v62.css:285` `transition: transform .18s ease, background .18s ease, border-color .18s ease, box-shadow .18s ease` |
| `styles.css:648` | `.btn` | `gap: 6px` | `theme-v62-complete.css:136` `gap: 8px` |
| `styles.css:651` | `.btn:active` | `transform: translateY(0) scale(.97)` | `theme-v62.css:288` `transform: scale(.98)` |
| `styles.css:659` | `.btn.sm` | `padding: 6px 12px` | `theme-v62-complete.css:151` `padding: 7px 11px` |
| `styles.css:659` | `.btn.sm` | `font-size: var(--fs-xs)` | `theme-v62-complete.css:151` `font-size: 12px` |
| `styles.css:659` | `.btn.sm` | `border-radius: var(--r-xs)` | `theme-v62-complete.css:151` `border-radius: 12px` |
| `styles.css:660` | `.btn.lg` | `padding: var(--s-3) var(--s-6)` | `theme-v62-complete.css:152` `padding: 13px 20px` |
| `styles.css:660` | `.btn.lg` | `font-size: var(--fs-md)` | `theme-v62-complete.css:152` `font-size: 15px` |
| `styles.css:660` | `.btn.lg` | `border-radius: var(--r-md)` | `theme-v62-complete.css:152` `border-radius: 17px` |
| `styles.css:661` | `.btn:disabled` | `opacity: .5` | `theme-v62.css:298` `opacity: .45` |
| `styles.css:661` | `.btn:disabled` | `cursor: not-allowed` | `theme-v62.css:298` `cursor: not-allowed` |
| `styles.css:665` | `.quiz-view` | `margin: 0 auto` | `theme-v62-complete.css:326` `margin: 0 auto` |
| `styles.css:667` | `.quiz-view` | `border-radius: var(--r-lg)` | `theme-v62.css:261` `border-radius: 26px` |
| `styles.css:670` | `.quiz-top` | `display: flex` | `theme-v62-complete.css:329` `display: flex` |
| `styles.css:670` | `.quiz-top` | `align-items: center` | `theme-v62-complete.css:329` `align-items: center` |
| `styles.css:670` | `.quiz-top` | `justify-content: space-between` | `theme-v62-complete.css:329` `justify-content: space-between` |
| `styles.css:670` | `.quiz-top` | `gap: var(--s-3)` | `theme-v62-complete.css:329` `gap: 12px` |
| `styles.css:670` | `.quiz-top` | `flex-wrap: wrap` | `theme-v62-complete.css:329` `flex-wrap: wrap` |
| `styles.css:674` | `.timer-badge` | `padding: 6px 12px` | `theme-v62-complete.css:332` `padding: 8px 12px` |
| `styles.css:674` | `.timer-badge` | `border-radius: var(--r-sm)` | `theme-v62-complete.css:332` `border-radius: 99px` |
| `styles.css:675` | `.timer-badge` | `font-family: 'Inter', monospace` | `theme-v62-complete.css:332` `font: 800 13px/1.3 Inter,Vazirmatn,sans-serif` |
| `styles.css:675` | `.timer-badge` | `font-size: var(--fs-md)` | `theme-v62-complete.css:332` `font: 800 13px/1.3 Inter,Vazirmatn,sans-serif` |
| `styles.css:675` | `.timer-badge` | `font-weight: 800` | `theme-v62-complete.css:332` `font: 800 13px/1.3 Inter,Vazirmatn,sans-serif` |
| `styles.css:677` | `.quiz-progress` | `display: flex` | `theme-v62-complete.css:333` `display: flex` |
| `styles.css:677` | `.quiz-progress` | `align-items: center` | `theme-v62-complete.css:333` `align-items: center` |
| `styles.css:677` | `.quiz-progress` | `gap: var(--s-3)` | `theme-v62-complete.css:333` `gap: 11px` |
| `styles.css:677` | `.quiz-progress` | `margin-bottom: var(--s-6)` | `theme-v62-complete.css:333` `margin: 17px 0` |
| `styles.css:678` | `.quiz-progress-bar` | `flex: 1` | `theme-v62-complete.css:334` `flex: 1` |
| `styles.css:678` | `.quiz-progress-bar` | `height: 8px` | `theme-v62-complete.css:334` `height: 8px` |
| `styles.css:678` | `.quiz-progress-bar` | `border-radius: var(--r-full)` | `theme-v62-complete.css:334` `border-radius: 99px` |
| `styles.css:678` | `.quiz-progress-bar` | `overflow: hidden` | `theme-v62-complete.css:334` `overflow: hidden` |
| `styles.css:679` | `.quiz-progress-fill` | `height: 100%` | `theme-v62-complete.css:335` `height: 100%` |
| `styles.css:679` | `.quiz-progress-fill` | `border-radius: var(--r-full)` | `theme-v62-complete.css:335` `border-radius: inherit` |
| `styles.css:680` | `.quiz-progress-text` | `font-size: var(--fs-xs)` | `theme-v62-complete.css:336` `font-size: 11px` |
| `styles.css:680` | `.quiz-progress-text` | `font-weight: 800` | `theme-v62-complete.css:336` `font-weight: 850` |
| `styles.css:682` | `.quiz-step` | `font-size: var(--fs-2xs)` | `theme-v62-complete.css:337` `font-size: 11px` |
| `styles.css:682` | `.quiz-step` | `margin-bottom: var(--s-3)` | `theme-v62-complete.css:337` `margin: 0 0 13px` |
| `styles.css:682` | `.quiz-step` | `font-weight: 800` | `theme-v62-complete.css:337` `font-weight: 850` |
| `styles.css:683` | `.quiz-question` | `font-weight: 800` | `theme-v62-complete.css:339` `font-weight: 900` |
| `styles.css:683` | `.quiz-question` | `margin-bottom: var(--s-3)` | `theme-v62-complete.css:339` `margin: 14px 0` |
| `styles.css:683` | `.quiz-question` | `line-height: var(--lh-tight)` | `theme-v62-complete.css:339` `line-height: 1.8` |
| `styles.css:684` | `.quiz-sub` | `font-size: var(--fs-sm)` | `theme-v62-complete.css:341` `font-size: 12px` |
| `styles.css:684` | `.quiz-sub` | `margin-bottom: var(--s-5)` | `theme-v62-complete.css:341` `margin: 8px 0 15px` |
| `styles.css:692` | `.combo-badge` | `padding: 6px 12px` | `theme-v62-complete.css:338` `padding: 7px 12px` |
| `styles.css:693` | `.combo-badge` | `border-radius: var(--r-full)` | `theme-v62-complete.css:338` `border-radius: 99px` |
| `styles.css:694` | `.combo-badge` | `font-weight: 700` | `theme-v62-complete.css:338` `font-weight: 900` |
| `styles.css:695` | `.combo-badge` | `font-size: var(--fs-sm)` | `theme-v62-complete.css:338` `font-size: 11px` |
| `styles.css:696` | `.combo-badge` | `margin-bottom: var(--s-3)` | `theme-v62-complete.css:338` `margin: 0 auto 13px` |
| `styles.css:700` | `.quiz-options` | `display: grid` | `theme-v62-complete.css:342` `display: grid` |
| `styles.css:700` | `.quiz-options` | `gap: var(--s-3)` | `theme-v62-complete.css:342` `gap: 10px` |
| `styles.css:702` | `.quiz-option` | `padding: var(--s-4) var(--s-5)` | `theme-v62-complete.css:343` `padding: 13px` |
| `styles.css:703` | `.quiz-option` | `border-radius: var(--r-md)` | `theme-v62-complete.css:343` `border-radius: 16px` |
| `styles.css:705` | `.quiz-option` | `transition: all var(--dur-fast) var(--ease-out)` | `theme-v62-complete.css:343` `transition: transform .16s,border-color .16s,background .16s` |
| `styles.css:706` | `.quiz-option` | `font-weight: 600` | `theme-v62-complete.css:343` `font-weight: 800` |
| `styles.css:714` | `.quiz-input` | `width: 100%` | `theme-v62-complete.css:348` `width: 100%` |
| `styles.css:714` | `.quiz-input` | `padding: var(--s-4) var(--s-5)` | `theme-v62-complete.css:161` `padding: 11px 14px` |
| `styles.css:715` | `.quiz-input` | `border-radius: var(--r-md)` | `theme-v62-complete.css:160` `border-radius: 14px` |
| `styles.css:716` | `.quiz-input` | `font-size: var(--fs-lg)` | `theme-v62-complete.css:162` `font-size: 13px` |
| `styles.css:718` | `.quiz-input` | `text-align: center` | `theme-v62-complete.css:348` `text-align: center` |
| `styles.css:718` | `.quiz-input` | `font-weight: 700` | `theme-v62-complete.css:348` `font-weight: 800` |
| `styles.css:721` | `.hint-text` | `font-family: 'Inter', monospace` | `theme-v62-complete.css:349` `font: 800 18px/1.6 Inter,monospace` |
| `styles.css:721` | `.hint-text` | `letter-spacing: 8px` | `theme-v62-complete.css:349` `letter-spacing: 3px` |
| `styles.css:721` | `.hint-text` | `font-size: var(--fs-2xl)` | `theme-v62-complete.css:349` `font: 800 18px/1.6 Inter,monospace` |
| `styles.css:721` | `.hint-text` | `margin: var(--s-4) 0` | `theme-v62-complete.css:349` `margin: 12px 0` |
| `styles.css:721` | `.hint-text` | `text-align: center` | `theme-v62-complete.css:349` `text-align: center` |
| `styles.css:721` | `.hint-text` | `font-weight: 800` | `theme-v62-complete.css:349` `font: 800 18px/1.6 Inter,monospace` |
| `styles.css:723` | `.quiz-feedback` | `padding: var(--s-4)` | `theme-v62-complete.css:350` `padding: 12px 15px` |
| `styles.css:723` | `.quiz-feedback` | `border-radius: var(--r-md)` | `theme-v62-complete.css:350` `border-radius: 14px` |
| `styles.css:723` | `.quiz-feedback` | `font-size: var(--fs-sm)` | `theme-v62-complete.css:350` `font-size: 13px` |
| `styles.css:723` | `.quiz-feedback` | `font-weight: 700` | `theme-v62-complete.css:350` `font-weight: 800` |
| `styles.css:723` | `.quiz-feedback` | `margin-bottom: var(--s-4)` | `theme-v62-complete.css:350` `margin: 12px 0` |
| `styles.css:728` | `.quiz-actions` | `display: flex` | `theme-v62-complete.css:351` `display: flex` |
| `styles.css:728` | `.quiz-actions` | `gap: var(--s-3)` | `theme-v62-complete.css:351` `gap: 9px` |
| `styles.css:728` | `.quiz-actions` | `justify-content: flex-end` | `theme-v62-complete.css:351` `justify-content: space-between` |
| `styles.css:728` | `.quiz-actions` | `margin-top: var(--s-4)` | `theme-v62-complete.css:351` `margin-top: 17px` |
| `styles.css:728` | `.quiz-actions` | `flex-wrap: wrap` | `theme-v62-complete.css:351` `flex-wrap: wrap` |
| `styles.css:731` | `.summary-grid` | `display: grid` | `theme-v62-complete.css:360` `display: grid` |
| `styles.css:731` | `.summary-grid` | `gap: var(--s-2)` | `theme-v62-complete.css:360` `gap: 9px` |
| `styles.css:731` | `.summary-grid` | `margin: var(--s-4) 0` | `theme-v62-complete.css:360` `margin: 18px 0` |
| `styles.css:733` | `.summary-item` | `padding: var(--s-3)` | `theme-v62-complete.css:361` `padding: 15px 8px` |
| `styles.css:733` | `.summary-item` | `border-radius: var(--r-sm)` | `theme-v62-complete.css:361` `border-radius: 17px` |
| `styles.css:733` | `.summary-item` | `text-align: center` | `theme-v62-complete.css:361` `text-align: center` |
| `styles.css:734` | `.summary-item-value` | `font-size: var(--fs-xl)` | `theme-v62-complete.css:362` `font-size: 23px` |
| `styles.css:734` | `.summary-item-value` | `font-weight: 800` | `theme-v62-complete.css:362` `font-weight: 900` |
| `styles.css:735` | `.summary-item-label` | `font-size: var(--fs-2xs)` | `theme-v62-complete.css:363` `font-size: 10px` |
| `styles.css:735` | `.summary-item-label` | `font-weight: 600` | `theme-v62-complete.css:363` `font-weight: 800` |
| `styles.css:736` | `.round-info` | `font-size: var(--fs-xs)` | `theme-v62-complete.css:331` `font-size: 11px` |
| `styles.css:736` | `.round-info` | `font-weight: 700` | `theme-v62-complete.css:331` `font-weight: 800` |
| `styles.css:738` | `.quiz-review` | `margin-top: var(--s-5)` | `theme-v62-complete.css:352` `margin-top: 22px` |
| `styles.css:738` | `.quiz-review` | `padding-top: var(--s-4)` | `theme-v62-complete.css:352` `padding-top: 17px` |
| `styles.css:739` | `.quiz-review-title` | `font-weight: 800` | `theme-v62-complete.css:353` `font-weight: 900` |
| `styles.css:739` | `.quiz-review-title` | `margin-bottom: var(--s-3)` | `theme-v62-complete.css:353` `margin-bottom: 12px` |
| `styles.css:740` | `.review-item` | `display: flex` | `theme-v62-complete.css:354` `display: flex` |
| `styles.css:740` | `.review-item` | `gap: var(--s-2)` | `theme-v62-complete.css:354` `gap: 10px` |
| `styles.css:740` | `.review-item` | `padding: var(--s-2) var(--s-3)` | `theme-v62-complete.css:354` `padding: 12px` |
| `styles.css:740` | `.review-item` | `border-radius: var(--r-sm)` | `theme-v62.css:267` `border-radius: 13px` |
| `styles.css:740` | `.review-item` | `margin-bottom: var(--s-1)` | `theme-v62-complete.css:354` `margin-bottom: 8px` |
| `styles.css:743` | `.review-num` | `width: 24px` | `theme-v62-complete.css:357` `width: 28px` |
| `styles.css:743` | `.review-num` | `height: 24px` | `theme-v62-complete.css:357` `height: 28px` |
| `styles.css:743` | `.review-num` | `border-radius: 50%` | `theme-v62-complete.css:357` `border-radius: 10px` |
| `styles.css:743` | `.review-num` | `align-items: center` | `theme-v62-complete.css:357` `place-items: center` |
| `styles.css:743` | `.review-num` | `flex-shrink: 0` | `theme-v62-complete.css:357` `flex: 0 0 28px` |
| `styles.css:747` | `.review-term` | `font-weight: 700` | `theme-v62-complete.css:358` `font-weight: 850` |
| `styles.css:748` | `.review-answers` | `font-size: var(--fs-xs)` | `theme-v62-complete.css:359` `font-size: 11px` |
| `styles.css:753` | `.option-row` | `display: flex` | `theme-v62-complete.css:364` `display: flex` |
| `styles.css:753` | `.option-row` | `align-items: flex-start` | `theme-v62-complete.css:364` `align-items: flex-start` |
| `styles.css:753` | `.option-row` | `gap: var(--s-3)` | `theme-v62-complete.css:364` `gap: 12px` |
| `styles.css:754` | `.option-row` | `padding: var(--s-4)` | `theme-v62-complete.css:364` `padding: 14px` |
| `styles.css:755` | `.option-row` | `border-radius: var(--r-md)` | `theme-v62.css:263` `border-radius: 16px` |
| `styles.css:755` | `.option-row` | `margin-bottom: var(--s-3)` | `theme-v62-complete.css:364` `margin: 9px 0` |
| `styles.css:756` | `.option-row` | `cursor: pointer` | `theme-v62-complete.css:364` `cursor: pointer` |
| `styles.css:756` | `.option-row` | `transition: all var(--dur-fast)` | `theme-v62-complete.css:364` `transition: border-color .18s,background .18s,transform .18s` |
| `styles.css:760` | `.option-radio` | `flex-shrink: 0` | `theme-v62-complete.css:367` `flex: 0 0 21px` |
| `styles.css:760` | `.option-radio` | `margin-top: 2px` | `theme-v62-complete.css:367` `margin-top: 2px` |
| `styles.css:763` | `.option-label` | `font-weight: 800` | `theme-v62-complete.css:368` `font-weight: 900` |
| `styles.css:763` | `.option-label` | `font-size: var(--fs-md)` | `theme-v62-complete.css:368` `font-size: 14px` |
| `styles.css:764` | `.option-desc` | `font-size: var(--fs-sm)` | `theme-v62-complete.css:369` `font-size: 11px` |
| `styles.css:765` | `.option-detail` | `padding-top: var(--s-3)` | `theme-v62-complete.css:370` `padding-top: 11px` |
| `styles.css:775` | `.session-ready .session-locked` | `border-radius: var(--r-md)` | `theme-v62-complete.css:126` `border-radius: var(--aurora-radius)` |
| `styles.css:775` | `.session-ready .session-locked` | `padding: var(--s-3) var(--s-4)` | `theme-v62-complete.css:371` `padding: 15px` |
| `styles.css:776` | `.session-ready .session-locked` | `margin-top: var(--s-3)` | `theme-v62-complete.css:371` `margin: 13px 0` |
| `styles.css:778` | `.session-ready` | `font-weight: 700` | `theme-v62-complete.css:372` `font-weight: 900` |
| `styles.css:781` | `.session-locked` | `text-align: center` | `theme-v62-complete.css:371` `text-align: center` |
| `styles.css:784` | `.session-locked-title` | `font-weight: 800` | `theme-v62-complete.css:375` `font-weight: 900` |
| `styles.css:784` | `.session-locked-title` | `margin-bottom: 4px` | `theme-v62-complete.css:375` `margin-bottom: 6px` |
| `styles.css:785` | `.session-locked-text` | `font-size: var(--fs-sm)` | `theme-v62-complete.css:376` `font-size: 12px` |
| `styles.css:785` | `.session-locked-text` | `line-height: var(--lh-relaxed)` | `theme-v62-complete.css:376` `line-height: 1.9` |
| `styles.css:789` | `.modal-select .modal-input` | `padding: var(--s-3) var(--s-4)` | `theme-v62-complete.css:161` `padding: 11px 14px` |
| `styles.css:791` | `.modal-select .modal-input` | `border-radius: var(--r-sm)` | `theme-v62.css:300` `border-radius: 13px` |
| `styles.css:791` | `.modal-select .modal-input` | `font-size: var(--fs-sm)` | `theme-v62-complete.css:162` `font-size: 13px` |
| `styles.css:794` | `.modal-label` | `font-size: var(--fs-sm)` | `theme-v62-complete.css:173` `font-size: 12px` |
| `styles.css:794` | `.modal-label` | `font-weight: 700` | `theme-v62-complete.css:173` `font-weight: 850` |
| `styles.css:794` | `.modal-label` | `margin-bottom: var(--s-2)` | `theme-v62-complete.css:173` `margin: 17px 0 8px` |
| `styles.css:794` | `.modal-label` | `margin-top: var(--s-4)` | `theme-v62-complete.css:173` `margin: 17px 0 8px` |
| `styles.css:796` | `.settings-group` | `border-radius: var(--r-md)` | `theme-v62-complete.css:126` `border-radius: var(--aurora-radius)` |
| `styles.css:796` | `.settings-group` | `margin-bottom: var(--s-4)` | `theme-v62-complete.css:429` `margin: 14px 0` |
| `styles.css:797` | `.settings-title` | `font-size: var(--fs-md)` | `theme-v62-complete.css:430` `font-size: 15px` |
| `styles.css:797` | `.settings-title` | `font-weight: 800` | `theme-v62-complete.css:430` `font-weight: 900` |
| `styles.css:797` | `.settings-title` | `margin-bottom: var(--s-1)` | `theme-v62-complete.css:430` `margin-bottom: 10px` |
| `styles.css:797` | `.settings-title` | `display: flex` | `theme-v62-complete.css:430` `display: flex` |
| `styles.css:797` | `.settings-title` | `align-items: center` | `theme-v62-complete.css:430` `align-items: center` |
| `styles.css:797` | `.settings-title` | `gap: var(--s-2)` | `theme-v62-complete.css:430` `gap: 9px` |
| `styles.css:798` | `.settings-desc` | `font-size: var(--fs-sm)` | `theme-v62-complete.css:432` `font-size: 12px` |
| `styles.css:798` | `.settings-desc` | `line-height: var(--lh-relaxed)` | `theme-v62-complete.css:432` `line-height: 1.9` |
| `styles.css:799` | `.settings-actions` | `gap: var(--s-2)` | `theme-v62-complete.css:433` `gap: 8px` |
| `styles.css:800` | `.api-key-row` | `gap: var(--s-2)` | `theme-v62-complete.css:435` `gap: 8px` |
| `styles.css:802` | `.api-key-row button` | `border-radius: var(--r-sm)` | `theme-v62-complete.css:436` `border-radius: 13px` |
| `styles.css:804` | `.modal-status` | `padding: var(--s-2) var(--s-3)` | `theme-v62-complete.css:437` `padding: 10px 13px` |
| `styles.css:804` | `.modal-status` | `border-radius: var(--r-sm)` | `theme-v62-complete.css:437` `border-radius: 13px` |
| `styles.css:811` | `.dev-version` | `gap: var(--s-2)` | `theme-v62-complete.css:438` `gap: 8px` |
| `styles.css:812` | `.dev-chip` | `padding: 4px 10px` | `theme-v62-complete.css:439` `padding: 9px 11px` |
| `styles.css:812` | `.dev-chip` | `border-radius: var(--r-full)` | `theme-v62-complete.css:439` `border-radius: 12px` |
| `styles.css:812` | `.dev-chip` | `font-size: var(--fs-2xs)` | `theme-v62-complete.css:439` `font-size: 11px` |
| `styles.css:815` | `.dev-actions` | `gap: var(--s-2)` | `theme-v62-complete.css:433` `gap: 8px` |
| `styles.css:816` | `.log-viewer` | `border-radius: var(--r-sm)` | `theme-v62-complete.css:441` `border-radius: 15px` |
| `styles.css:816` | `.log-viewer` | `padding: var(--s-3)` | `theme-v62-complete.css:441` `padding: 12px` |
| `styles.css:817` | `.log-line` | `gap: 8px` | `theme-v62-complete.css:442` `gap: 9px` |
| `styles.css:817` | `.log-line` | `padding-bottom: 4px` | `theme-v62-complete.css:442` `padding: 7px 0` |
| `styles.css:820` | `.log-type` | `min-width: 100px` | `theme-v62-complete.css:443` `min-width: 0` |
| `styles.css:827` | `.filter-grid` | `gap: var(--s-2)` | `theme-v62-complete.css:385` `gap: 9px` |
| `styles.css:828` | `.filter-input .filter-select` | `padding: var(--s-2) var(--s-3)` | `theme-v62-complete.css:161` `padding: 11px 14px` |
| `styles.css:828` | `.filter-input .filter-select` | `border-radius: var(--r-sm)` | `theme-v62.css:257` `border-radius: 13px` |
| `styles.css:828` | `.filter-input .filter-select` | `font-size: var(--fs-sm)` | `theme-v62-complete.css:162` `font-size: 13px` |
| `styles.css:830` | `.gate-adv-wrap` | `gap: var(--s-2)` | `theme-v62-complete.css:386` `gap: 10px` |
| `styles.css:830` | `.gate-adv-wrap` | `padding: var(--s-4)` | `theme-v62-complete.css:386` `padding: 14px` |
| `styles.css:830` | `.gate-adv-wrap` | `border-radius: var(--r-md)` | `theme-v62-complete.css:126` `border-radius: var(--aurora-radius)` |
| `styles.css:835` | `.story-view` | `max-width: 880px` | `theme-v62-complete.css:379` `max-width: 880px` |
| `styles.css:835` | `.story-view` | `border-radius: var(--r-lg)` | `theme-v62-complete.css:126` `border-radius: var(--aurora-radius)` |
| `styles.css:836` | `.story-title` | `font-weight: 800` | `theme-v62-complete.css:380` `font-weight: 900` |
| `styles.css:837` | `.story-sub` | `font-weight: 600` | `theme-v62-complete.css:381` `font-weight: 800` |
| `styles.css:838` | `.story-content` | `font-size: var(--fs-lg)` | `theme-v62-complete.css:382` `font-size: 15px` |
| `styles.css:838` | `.story-content` | `line-height: var(--lh-loose)` | `theme-v62-complete.css:382` `line-height: 2` |
| `styles.css:839` | `.story-content p` | `margin-bottom: var(--s-4)` | `theme-v62-complete.css:383` `margin: 0 0 17px` |
| `styles.css:842` | `.chart-container` | `border-radius: var(--r-md)` | `theme-v62.css:165` `border-radius: 21px` |
| `styles.css:842` | `.chart-container` | `padding: var(--s-5)` | `theme-v62-complete.css:422` `padding: 17px` |
| `styles.css:842` | `.chart-container` | `margin-bottom: var(--s-4)` | `theme-v62-complete.css:422` `margin: 15px 0` |
| `styles.css:843` | `.chart-title` | `font-size: var(--fs-md)` | `theme-v62.css:271` `font-size: 16px` |
| `styles.css:843` | `.chart-title` | `font-weight: 800` | `theme-v62-complete.css:423` `font-weight: 900` |
| `styles.css:844` | `.chart-wrap` | `height: 280px` | `theme-v62.css:358` `height: auto` |
| `styles.css:845` | `.chart-empty` | `text-align: center` | `theme-v62.css:360` `text-align: center` |
| `styles.css:845` | `.chart-empty` | `padding: var(--s-8)` | `theme-v62-complete.css:426` `padding: 22px` |
| `styles.css:845` | `.chart-empty` | `font-size: var(--fs-sm)` | `theme-v62.css:360` `font-size: 13px` |
| `styles.css:848` | `.empty-state` | `padding: var(--s-16) var(--s-5)` | `theme-v62-complete.css:483` `padding: 32px 20px` |
| `styles.css:849` | `.empty-state-icon` | `opacity: 0.5` | `theme-v62-complete.css:484` `opacity: .9` |
| `styles.css:862` | `.palette` | `border-radius: var(--r-lg)` | `theme-v62-complete.css:389` `border-radius: 23px` |
| `styles.css:874` | `.palette-item` | `border-radius: var(--r-sm)` | `theme-v62-complete.css:392` `border-radius: 13px` |
| `styles.css:886` | `.onboarding-step` | `border-radius: var(--r-md)` | `theme-v62-complete.css:481` `border-radius: 16px` |
| `styles.css:897` | `.chat-fab` | `border-radius: 50%` | `theme-v62-complete.css:450` `border-radius: 19px` |
| `styles.css:924` | `.chat-panel` | `border-radius: var(--r-lg)` | `theme-v62-complete.css:451` `border-radius: 25px` |
| `styles.css:927` | `.chat-panel` | `overflow: hidden` | `theme-v62-complete.css:451` `overflow: hidden` |
| `styles.css:935` | `.chat-header` | `padding: var(--s-3) var(--s-4)` | `theme-v62-complete.css:453` `padding: 13px 14px` |
| `styles.css:936` | `.chat-title` | `font-weight: 800` | `theme-v62-complete.css:454` `font-weight: 900` |
| `styles.css:938` | `.chat-header-btn` | `width: 44px` | `theme-v62-complete.css:455` `width: 36px` |
| `styles.css:938` | `.chat-header-btn` | `height: 44px` | `theme-v62-complete.css:455` `height: 36px` |
| `styles.css:938` | `.chat-header-btn` | `border-radius: var(--r-xs)` | `theme-v62-complete.css:455` `border-radius: 12px` |
| `styles.css:940` | `.chat-toggle-row` | `font-size: var(--fs-xs)` | `theme-v62-complete.css:456` `font-size: 11px` |
| `styles.css:940` | `.chat-toggle-row` | `padding: var(--s-2) var(--s-4)` | `theme-v62-complete.css:456` `padding: 10px 14px` |
| `styles.css:941` | `.chat-toggle-row input` | `width: 16px` | `theme-v62-complete.css:281` `width: 18px` |
| `styles.css:941` | `.chat-toggle-row input` | `height: 16px` | `theme-v62-complete.css:281` `height: 18px` |
| `styles.css:943` | `.chat-messages` | `padding: var(--s-4)` | `theme-v62-complete.css:457` `padding: 13px` |
| `styles.css:943` | `.chat-messages` | `gap: var(--s-3)` | `theme-v62-complete.css:457` `gap: 10px` |
| `styles.css:944` | `.chat-msg` | `padding: var(--s-3) var(--s-4)` | `theme-v62-complete.css:458` `padding: 11px 13px` |
| `styles.css:944` | `.chat-msg` | `border-radius: var(--r-md)` | `theme-v62-complete.css:458` `border-radius: 16px` |
| `styles.css:944` | `.chat-msg` | `max-width: 88%` | `theme-v62-complete.css:458` `max-width: 88%` |
| `styles.css:944` | `.chat-msg` | `line-height: var(--lh-relaxed)` | `theme-v62-complete.css:458` `line-height: 1.85` |
| `styles.css:944` | `.chat-msg` | `font-size: var(--fs-sm)` | `theme-v62-complete.css:458` `font-size: 12px` |
| `styles.css:962` | `.chat-quick` | `gap: var(--s-2)` | `theme-v62-complete.css:462` `gap: 6px` |
| `styles.css:962` | `.chat-quick` | `padding: var(--s-2) var(--s-3)` | `theme-v62-complete.css:462` `padding: 9px 12px` |
| `styles.css:963` | `.chat-quick button` | `border-radius: var(--r-full)` | `theme-v62-complete.css:463` `border-radius: 999px` |
| `styles.css:966` | `.chat-input-area input` | `padding: var(--s-3) var(--s-4)` | `theme-v62-complete.css:161` `padding: 11px 14px` |
| `styles.css:966` | `.chat-input-area input` | `border-radius: var(--r-sm)` | `theme-v62.css:300` `border-radius: 13px` |
| `styles.css:966` | `.chat-input-area input` | `font-size: var(--fs-sm)` | `theme-v62-complete.css:162` `font-size: 13px` |
| `styles.css:968` | `.chat-input-area button` | `border-radius: var(--r-sm)` | `theme-v62-complete.css:465` `border-radius: 13px` |
| `styles.css:974` | `.chat-setup-body` | `padding: var(--s-6)` | `theme-v62-complete.css:466` `padding: 19px` |
| `styles.css:976` | `.chat-setup-title` | `font-weight: 800` | `theme-v62-complete.css:468` `font-weight: 900` |
| `styles.css:977` | `.chat-setup-desc` | `font-size: var(--fs-sm)` | `theme-v62-complete.css:469` `font-size: 12px` |
| `styles.css:983` | `.modal` | `border-radius: var(--r-lg)` | `theme-v62-complete.css:471` `border-radius: 25px` |
| `styles.css:984` | `.modal-title` | `font-weight: 800` | `theme-v62-complete.css:473` `font-weight: 900` |
| `styles.css:986` | `.modal-actions` | `gap: var(--s-2)` | `theme-v62-complete.css:474` `gap: 8px` |
| `styles.css:992` | `.toast` | `border-radius: var(--r-full)` | `theme-v62-complete.css:476` `border-radius: 15px` |
| `styles.css:999` | `.tooltip` | `z-index: 2000` | `theme-v64.css:663` `z-index: 4000` |
| `styles.css:999` | `.tooltip` | `border-radius: var(--r-sm)` | `theme-v62-complete.css:478` `border-radius: 14px` |
| `styles.css:1009` | `.update-banner` | `border-radius: var(--r-md)` | `theme-v62-complete.css:479` `border-radius: 17px` |
| `styles.css:1085` | `.content` (@media (max-width: 600px)) | `padding-bottom: calc(80px + env(safe-area-inset-bottom))` | `theme-v62.css:334` `padding: 13px 12px calc(100px + env(safe-area-inset-bottom))` |
| `styles.css:1086` | `.quiz-view` (@media (max-width: 600px)) | `border-radius: 0` | `theme-v62.css:261` `border-radius: 26px` |
| `styles.css:1088` | `.session-circle` (@media (max-width: 600px)) | `min-width: 48px` | `theme-v62-complete.css:213` `min-width: 48px` |
| `styles.css:1088` | `.session-circle` (@media (max-width: 600px)) | `height: 48px` | `theme-v62-complete.css:213` `height: 48px` |
| `styles.css:1089` | `.session-circle .session-num` (@media (max-width: 600px)) | `font-size: var(--fs-xs)` | `theme-v62-complete.css:215` `font-size: 12px` |
| `styles.css:1090` | `.story-view` (@media (max-width: 600px)) | `border-radius: 0` | `theme-v62-complete.css:379` `border-radius: 27px` |
| `styles.css:1091` | `.flashcard-face` (@media (max-width: 600px)) | `min-height: 280px` | `theme-v62.css:229` `min-height: 390px` |
| `styles.css:1091` | `.flashcard-face` (@media (max-width: 600px)) | `padding: var(--s-4)` | `theme-v62.css:343` `padding: 20px` |
| `styles.css:1092` | `.flashcard` (@media (max-width: 600px)) | `min-height: 300px` | `theme-v62.css:227` `min-height: 390px` |
| `styles.css:1093` | `.flashcard-back` (@media (max-width: 600px)) | `min-height: 300px` | `theme-v62.css:344` `min-height: 320px` |
| `styles.css:1095` | `.flashcard-nav-row .btn` (@media (max-width: 600px)) | `min-height: 44px` | `theme-v62.css:245` `min-height: 52px` |
| `styles.css:1104` | `.bottom-tabs` | `left: 0` | `theme-v62.css:312` `left: 10px` |
| `styles.css:1104` | `.bottom-tabs` | `right: 0` | `theme-v62.css:312` `right: 10px` |
| `styles.css:1108` | `.bottom-tabs` | `padding-bottom: env(safe-area-inset-bottom)` | `theme-v62.css:314` `padding: 7px 7px calc(7px + env(safe-area-inset-bottom))` |
| `styles.css:1116` | `.bottom-tabs__item` | `gap: 2px` | `theme-v62.css:322` `gap: 4px` |
| `styles.css:1117` | `.bottom-tabs__item` | `padding: 10px 4px` | `theme-v62.css:322` `padding: 6px 3px` |
| `styles.css:1118` | `.bottom-tabs__item` | `min-height: 56px` | `theme-v62.css:322` `min-height: 54px` |
| `styles.css:1120` | `.bottom-tabs__item` | `font-size: 10px` | `theme-v62.css:322` `font-size: 10px` |
| `styles.css:1120` | `.bottom-tabs__item` | `font-weight: 700` | `theme-v62-complete.css:108` `font-weight: 700` |
| `styles.css:1122` | `.bottom-tabs__item` | `transition: color var(--dur-fast)` | `theme-v62-complete.css:108` `transition: color .18s, background .18s, transform .18s` |
| `styles.css:1133` | `.due-queue-card` | `border-radius: var(--r-lg)` | `theme-v62-complete.css:126` `border-radius: var(--aurora-radius)` |
| `styles.css:1152` | `.grade-group` | `display: grid` | `theme-v62-complete.css:263` `display: grid` |
| `styles.css:1153` | `.grade-group` | `gap: 6px` | `theme-v62-complete.css:263` `gap: 8px` |
| `styles.css:1153` | `.grade-group` | `width: 100%` | `theme-v64.css:564` `width: 100%` |
| `styles.css:1157` | `.grade-btn` | `min-height: 48px` | `theme-v62-complete.css:264` `min-height: 52px` |
| `styles.css:1184` | `.mastery-bar` | `height: 14px` | `theme-v62-complete.css:414` `height: 12px` |
| `styles.css:1184` | `.mastery-bar` | `border-radius: var(--r-full)` | `theme-v62-complete.css:414` `border-radius: 99px` |
| `styles.css:1185` | `.mastery-bar` | `overflow: hidden` | `theme-v62-complete.css:414` `overflow: hidden` |
| `styles.css:1185` | `.mastery-bar` | `display: flex` | `theme-v62-complete.css:414` `display: flex` |
| `styles.css:1196` | `.mastery-legend` | `display: grid` | `theme-v62-complete.css:416` `display: grid` |
| `styles.css:1196` | `.mastery-legend` | `grid-template-columns: repeat(auto-fill, minmax(130px, 1fr))` | `theme-v62-complete.css:416` `grid-template-columns: repeat(2,minmax(0,1fr))` |
| `styles.css:1197` | `.mastery-legend` | `gap: var(--s-2)` | `theme-v62-complete.css:416` `gap: 9px` |
| `styles.css:1200` | `.mastery-legend-item` | `display: flex` | `theme-v62-complete.css:417` `display: flex` |
| `styles.css:1200` | `.mastery-legend-item` | `align-items: center` | `theme-v62-complete.css:417` `align-items: center` |
| `styles.css:1200` | `.mastery-legend-item` | `gap: 6px` | `theme-v62-complete.css:417` `gap: 7px` |
| `styles.css:1201` | `.mastery-legend-item` | `font-size: var(--fs-xs)` | `theme-v62-complete.css:417` `font-size: 11px` |
| `styles.css:1212` | `.mastery-summary` | `padding-top: var(--s-3)` | `theme-v62-complete.css:419` `padding: 14px` |
| `styles.css:1213` | `.mastery-summary-value` | `font-size: var(--fs-3xl)` | `theme-v62-complete.css:420` `font-size: 29px` |
| `styles.css:1213` | `.mastery-summary-value` | `font-weight: 900` | `theme-v62-complete.css:420` `font-weight: 900` |
| `styles.css:1214` | `.mastery-summary-label` | `font-size: var(--fs-sm)` | `theme-v62-complete.css:421` `font-size: 12px` |
| `styles.css:1231` | `* *::before *::after` (@media (prefers-reduced-motion: reduce)) | `animation-duration: 0.01ms !important` | `theme-v62.css:354` `animation-duration: .01ms !important` |
| `styles.css:1231` | `* *::before *::after` (@media (prefers-reduced-motion: reduce)) | `animation-iteration-count: 1 !important` | `theme-v62.css:354` `animation-iteration-count: 1 !important` |
| `styles.css:1231` | `* *::before *::after` (@media (prefers-reduced-motion: reduce)) | `transition-duration: 0.01ms !important` | `theme-v62.css:354` `transition-duration: .01ms !important` |
| `styles.css:1231` | `* *::before *::after` (@media (prefers-reduced-motion: reduce)) | `scroll-behavior: auto !important` | `theme-v62-complete.css:544` `scroll-behavior: auto !important` |
| `styles.css:1234` | `.lesson-tabs` | `display: flex` | `theme-v62-complete.css:197` `display: flex` |
| `styles.css:1234` | `.lesson-tabs` | `gap: var(--s-1)` | `theme-v62-complete.css:197` `gap: 5px` |
| `styles.css:1234` | `.lesson-tabs` | `padding: 4px` | `theme-v62-complete.css:198` `padding: 5px` |
| `styles.css:1234` | `.lesson-tabs` | `margin: 0 auto var(--s-4)` | `theme-v62-complete.css:198` `margin: 0 0 17px` |
| `styles.css:1234` | `.lesson-tabs` | `max-width: 420px` | `theme-v62.css:216` `max-width: 100%` |
| `styles.css:1234` | `.lesson-tabs` | `border-radius: var(--r-md)` | `theme-v62.css:216` `border-radius: 17px` |
| `styles.css:1235` | `.lesson-tab` | `flex: 1` | `theme-v62-complete.css:203` `flex: 1` |
| `styles.css:1235` | `.lesson-tab` | `padding: 10px 14px` | `theme-v62-complete.css:204` `padding: 8px 14px` |
| `styles.css:1235` | `.lesson-tab` | `border-radius: var(--r-sm)` | `theme-v62.css:217` `border-radius: 13px` |
| `styles.css:1235` | `.lesson-tab` | `font-weight: 700` | `theme-v62-complete.css:205` `font-weight: 850` |
| `styles.css:1235` | `.lesson-tab` | `min-height: 44px` | `theme-v62-complete.css:203` `min-height: 44px` |
| `styles.css:1238` | `.fact-filters` | `display: flex` | `theme-v64.css:93` `display: flex` |
| `styles.css:1238` | `.fact-filters` | `flex-wrap: wrap` | `theme-v64.css:93` `flex-wrap: wrap` |
| `styles.css:1238` | `.fact-filters` | `gap: var(--s-2) var(--s-3)` | `theme-v62-complete.css:278` `gap: 8px` |
| `styles.css:1238` | `.fact-filters` | `align-items: center` | `theme-v64.css:93` `align-items: center` |
| `styles.css:1238` | `.fact-filters` | `margin-bottom: var(--s-4)` | `theme-v64.css:93` `margin-bottom: 12px` |
| `styles.css:1240` | `.fact-check` | `display: inline-flex` | `theme-v62-complete.css:280` `display: flex` |
| `styles.css:1240` | `.fact-check` | `gap: 6px` | `theme-v62-complete.css:280` `gap: 8px` |
| `styles.css:1240` | `.fact-check` | `align-items: center` | `theme-v62-complete.css:280` `align-items: center` |
| `styles.css:1240` | `.fact-check` | `font-size: var(--fs-sm)` | `theme-v62-complete.css:280` `font-size: 12px` |
| `styles.css:1241` | `.fact-mode` | `display: flex` | `theme-v62-complete.css:197` `display: flex` |
| `styles.css:1241` | `.fact-mode` | `gap: var(--s-1)` | `theme-v62-complete.css:197` `gap: 5px` |
| `styles.css:1242` | `.fact-card` | `border-radius: var(--r-lg)` | `theme-v62.css:246` `border-radius: 20px` |
| `styles.css:1243` | `.fact-meta` | `display: flex` | `theme-v62-complete.css:285` `display: flex` |
| `styles.css:1243` | `.fact-meta` | `flex-wrap: wrap` | `theme-v62-complete.css:285` `flex-wrap: wrap` |
| `styles.css:1243` | `.fact-meta` | `gap: var(--s-2)` | `theme-v62-complete.css:285` `gap: 6px` |
| `styles.css:1243` | `.fact-meta` | `align-items: center` | `theme-v62-complete.css:285` `align-items: center` |
| `styles.css:1243` | `.fact-meta` | `margin-bottom: var(--s-3)` | `theme-v62-complete.css:285` `margin-bottom: 17px` |
| `styles.css:1244` | `.fact-id` | `margin-inline-start: auto` | `theme-v62-complete.css:287` `margin-inline-start: auto` |
| `styles.css:1244` | `.fact-id` | `font-family: ui-monospace, monospace` | `theme-v62-complete.css:287` `font: 10px/1.4 ui-monospace,monospace` |
| `styles.css:1244` | `.fact-id` | `direction: ltr` | `theme-v62-complete.css:287` `direction: ltr` |
| `styles.css:1245` | `.fact-q` | `line-height: var(--lh-relaxed)` | `theme-v62.css:253` `line-height: 1.85` |
| `styles.css:1245` | `.fact-q` | `font-weight: 800` | `theme-v62-complete.css:288` `font-weight: 900` |
| `styles.css:1245` | `.fact-q` | `margin: 0 0 var(--s-4)` | `theme-v62-complete.css:288` `margin: 6px 0 17px` |
| `styles.css:1246` | `.fact-a` | `line-height: var(--lh-loose)` | `theme-v62-complete.css:289` `line-height: 2` |
| `styles.css:1246` | `.fact-a` | `padding: var(--s-3) var(--s-4)` | `theme-v62-complete.css:289` `padding: 16px 17px` |
| `styles.css:1246` | `.fact-a` | `border-radius: var(--r-md)` | `theme-v62.css:254` `border-radius: 17px` |
| `styles.css:1247` | `.fact-anchor` | `margin-top: var(--s-3)` | `theme-v62-complete.css:290` `margin: 10px 0` |
| `styles.css:1247` | `.fact-anchor` | `padding: var(--s-2) var(--s-3)` | `theme-v62-complete.css:290` `padding: 11px 13px` |
| `styles.css:1247` | `.fact-anchor` | `font-size: var(--fs-sm)` | `theme-v62-complete.css:290` `font-size: 12px` |
| `styles.css:1248` | `.fact-rel` | `margin-top: var(--s-3)` | `theme-v62-complete.css:293` `margin: 12px 0` |
| `styles.css:1249` | `.fact-list` | `padding-inline-start: 1.2em` | `theme-v62-complete.css:295` `padding-inline-start: 20px` |
| `styles.css:1250` | `.fact-terms` | `display: flex` | `theme-v62-complete.css:297` `display: flex` |
| `styles.css:1250` | `.fact-terms` | `flex-wrap: wrap` | `theme-v62-complete.css:297` `flex-wrap: wrap` |
| `styles.css:1250` | `.fact-terms` | `gap: var(--s-2)` | `theme-v62-complete.css:297` `gap: 7px` |
| `styles.css:1250` | `.fact-terms` | `margin-top: var(--s-4)` | `theme-v62-complete.css:297` `margin: 13px 0` |
| `styles.css:1251` | `.term-chip` | `padding: 6px 12px` | `theme-v62-complete.css:298` `padding: 5px 10px` |
| `styles.css:1251` | `.term-chip` | `min-height: 36px` | `styles.css:1276` `min-height: 44px` |
| `styles.css:1251` | `.term-chip` | `border-radius: 99px` | `theme-v62-complete.css:298` `border-radius: 999px` |
| `styles.css:1251` | `.term-chip` | `font: inherit` | `theme-v62-complete.css:298` `font: 11px/1.4 Inter,Vazirmatn,sans-serif` |
| `styles.css:1251` | `.term-chip` | `font-size: var(--fs-xs)` | `theme-v62-complete.css:298` `font: 11px/1.4 Inter,Vazirmatn,sans-serif` |
| `styles.css:1251` | `.term-chip` | `font-weight: 700` | `theme-v62-complete.css:298` `font: 11px/1.4 Inter,Vazirmatn,sans-serif` |
| `styles.css:1251` | `.term-chip` | `direction: ltr` | `theme-v62-complete.css:298` `direction: ltr` |
| `styles.css:1252` | `.fact-src` | `margin-top: var(--s-4)` | `theme-v62-complete.css:300` `margin-top: 14px` |
| `styles.css:1252` | `.fact-src` | `font-size: var(--fs-xs)` | `theme-v62-complete.css:300` `font-size: 10px` |
| `styles.css:1253` | `.fact-reveal` | `width: 100%` | `theme-v62-complete.css:302` `width: 100%` |
| `styles.css:1253` | `.fact-reveal` | `min-height: 48px` | `theme-v62-complete.css:302` `min-height: 52px` |
| `styles.css:1254` | `kbd` | `padding: 1px 6px` | `theme-v62-complete.css:269` `padding: 2px 5px` |
| `styles.css:1254` | `kbd` | `border-radius: 4px` | `theme-v62-complete.css:269` `border-radius: 6px` |
| `styles.css:1255` | `.fact-grades` | `display: grid` | `theme-v62-complete.css:263` `display: grid` |
| `styles.css:1255` | `.fact-grades` | `gap: var(--s-2)` | `theme-v62-complete.css:263` `gap: 8px` |
| `styles.css:1255` | `.fact-grades` | `margin-top: var(--s-4)` | `theme-v62-complete.css:303` `margin-top: 13px` |
| `styles.css:1256` | `.fact-grades .btn` | `flex-direction: column` | `theme-v62-complete.css:264` `flex-direction: column` |
| `styles.css:1256` | `.fact-grades .btn` | `min-height: 56px` | `theme-v62-complete.css:264` `min-height: 52px` |
| `styles.css:1256` | `.fact-grades .btn` | `justify-content: center` | `theme-v62-complete.css:264` `justify-content: center` |
| `styles.css:1256` | `.fact-grades .btn` | `gap: 2px` | `theme-v62-complete.css:264` `gap: 2px` |
| `styles.css:1262` | `.fact-count` | `font-size: var(--fs-xs)` | `theme-v62-complete.css:305` `font-size: 11px` |
| `styles.css:1263` | `.fact-rows` | `list-style: none` | `theme-v62-complete.css:307` `list-style: none` |
| `styles.css:1263` | `.fact-rows` | `margin: 0` | `theme-v62-complete.css:307` `margin: 8px 0` |
| `styles.css:1263` | `.fact-rows` | `padding: 0` | `theme-v62-complete.css:307` `padding: 0` |
| `styles.css:1263` | `.fact-rows` | `display: grid` | `theme-v62-complete.css:307` `display: grid` |
| `styles.css:1263` | `.fact-rows` | `gap: var(--s-2)` | `theme-v62-complete.css:307` `gap: 7px` |
| `styles.css:1264` | `.fact-row` | `display: flex` | `theme-v62-complete.css:308` `display: flex` |
| `styles.css:1264` | `.fact-row` | `align-items: center` | `theme-v62-complete.css:308` `align-items: center` |
| `styles.css:1264` | `.fact-row` | `gap: var(--s-3)` | `theme-v62-complete.css:308` `gap: 10px` |
| `styles.css:1264` | `.fact-row` | `width: 100%` | `theme-v62-complete.css:308` `width: 100%` |
| `styles.css:1264` | `.fact-row` | `text-align: start` | `theme-v62-complete.css:308` `text-align: right` |
| `styles.css:1264` | `.fact-row` | `padding: 12px var(--s-3)` | `theme-v62-complete.css:308` `padding: 11px 13px` |
| `styles.css:1264` | `.fact-row` | `min-height: 48px` | `theme-v62-complete.css:308` `min-height: 58px` |
| `styles.css:1264` | `.fact-row` | `border-radius: var(--r-md)` | `theme-v62.css:246` `border-radius: 20px` |
| `styles.css:1264` | `.fact-row` | `font: inherit` | `theme-v64.css:81` `font: inherit` |
| `styles.css:1264` | `.fact-row` | `cursor: pointer` | `theme-v64.css:82` `cursor: pointer` |
| `styles.css:1265` | `.fact-row-q` | `flex: 1` | `theme-v62-complete.css:310` `flex: 1` |
| `styles.css:1265` | `.fact-row-q` | `line-height: 1.6` | `theme-v62-complete.css:310` `line-height: 1.7` |
| `styles.css:1268` | `.term-fa` | `font-weight: 800` | `theme-v62-complete.css:226` `font-weight: 850` |
| `styles.css:1268` | `.term-fa` | `margin-bottom: var(--s-3)` | `styles.css:1292` `margin-bottom: var(--s-2)` |
| `styles.css:1269` | `.fact-grades` (@media (max-width: 480px)) | `gap: 6px` | `theme-v62-complete.css:263` `gap: 8px` |
| `styles.css:1273` | `.fact-mode` | `margin: 0 0 var(--s-4)` | `theme-v62-complete.css:198` `margin: 0 0 17px` |
| `styles.css:1274` | `.fact-mode .btn` | `min-height: 44px` | `theme-v62-complete.css:203` `min-height: 44px` |
| `styles.css:1276` | `.term-chip` | `min-height: 44px` | `theme-v62-complete.css:298` `min-height: 32px` |
| `styles.css:1277` | `.term-chip.proposed` | `border-style: dashed` | `theme-v62-complete.css:299` `border-style: dashed` |
| `styles.css:1277` | `.term-chip.proposed` | `opacity: .85` | `theme-v62-complete.css:299` `opacity: .78` |
| `styles.css:1278` | `.fact-leech` | `margin-top: var(--s-3)` | `theme-v62-complete.css:290` `margin: 10px 0` |
| `styles.css:1278` | `.fact-leech` | `padding: var(--s-2) var(--s-3)` | `theme-v62-complete.css:290` `padding: 11px 13px` |
| `styles.css:1278` | `.fact-leech` | `border-radius: var(--r-md)` | `theme-v62-complete.css:290` `border-radius: 13px` |
| `styles.css:1278` | `.fact-leech` | `font-size: var(--fs-sm)` | `theme-v62-complete.css:290` `font-size: 12px` |
| `styles.css:1281` | `.sheet` | `border-radius: var(--r-lg) var(--r-lg) 0 0` | `theme-v62-complete.css:314` `border-radius: 27px 27px 18px 18px` |
| `styles.css:1281` | `.sheet` | `padding: var(--s-4) var(--s-5) calc(var(--s-4) + env(safe-area-inset-bottom, 0px))` | `theme-v62-complete.css:314` `padding: 22px` |
| `styles.css:1284` | `.sheet` (@media (min-width: 700px)) | `border-radius: var(--r-lg)` | `theme-v62-complete.css:314` `border-radius: 27px 27px 18px 18px` |
| `styles.css:1285` | `.sheet-title` | `margin: 0 0 var(--s-2)` | `theme-v62-complete.css:319` `margin: 5px 0 12px` |
| `styles.css:1285` | `.sheet-title` | `font-size: var(--fs-lg, 1.15rem)` | `theme-v62-complete.css:319` `font-size: 20px` |
| `styles.css:1286` | `.sheet-crumbs` | `display: flex` | `theme-v62-complete.css:316` `display: flex` |
| `styles.css:1286` | `.sheet-crumbs` | `flex-wrap: wrap` | `theme-v62-complete.css:316` `flex-wrap: wrap` |
| `styles.css:1286` | `.sheet-crumbs` | `gap: 4px` | `theme-v62-complete.css:316` `gap: 7px` |
| `styles.css:1286` | `.sheet-crumbs` | `align-items: center` | `theme-v62-complete.css:316` `align-items: center` |
| `styles.css:1286` | `.sheet-crumbs` | `font-size: var(--fs-xs)` | `theme-v62-complete.css:316` `font-size: 11px` |
| `styles.css:1286` | `.sheet-crumbs` | `margin-bottom: var(--s-3)` | `theme-v62-complete.css:316` `margin-bottom: 14px` |
| `styles.css:1288` | `.sheet-sec` | `margin-top: var(--s-4)` | `theme-v62-complete.css:320` `margin-top: 18px` |
| `styles.css:1289` | `.sheet-actions` | `display: flex` | `theme-v62-complete.css:322` `display: flex` |
| `styles.css:1289` | `.sheet-actions` | `gap: var(--s-2)` | `theme-v62-complete.css:322` `gap: 9px` |
| `styles.css:1289` | `.sheet-actions` | `margin-top: var(--s-4)` | `theme-v62-complete.css:322` `margin-top: 16px` |
| `styles.css:1290` | `.sheet-actions .btn` | `flex: 1` | `theme-v62-complete.css:323` `flex: 1` |
| `theme-v62.css:90` | `body::before` | `opacity: .36` | `theme-v62-complete.css:47` `opacity: .22` |
| `theme-v62.css:99` | `.content` | `padding: 22px clamp(14px, 3vw, 30px) calc(108px + env(safe-area-inset-bottom))` | `theme-v62-complete.css:51` `padding: clamp(14px,2vw,26px) clamp(12px,2.5vw,30px) calc(112px + env(safe-area-inset-bottom))` |
| `theme-v62.css:106` | `.topbar` | `min-height: 66px` | `theme-v62-complete.css:66` `min-height: 66px` |
| `theme-v62.css:115` | `.topbar-title` | `font-weight: 850` | `theme-v62-complete.css:74` `font-weight: 900` |
| `theme-v62.css:117` | `.topbar-btn` | `width: 42px` | `theme-v62-complete.css:76` `width: 42px` |
| `theme-v62.css:117` | `.topbar-btn` | `height: 42px` | `theme-v62-complete.css:76` `height: 42px` |
| `theme-v62.css:118` | `.topbar-btn` | `border-radius: 15px` | `theme-v62-complete.css:76` `border-radius: 15px` |
| `theme-v62.css:145` | `.progress-block` | `margin-bottom: 26px` | `theme-v62-complete.css:399` `margin: 22px 0` |
| `theme-v62.css:146` | `.progress-block h2` | `font-size: 17px` | `theme-v62-complete.css:400` `font-size: 16px` |
| `theme-v62.css:193` | `.home-hero-art` | `opacity: .82` | `theme-v62-complete.css:183` `opacity: .78` |
| `theme-v62.css:204` | `.home-eyebrow .home-section-kicker` | `letter-spacing: .15px` | `theme-v62-complete.css:182` `letter-spacing: .1px` |
| `theme-v62.css:209` | `.home-goal-card` | `border-radius: 21px` | `theme-v62-complete.css:185` `border-radius: 22px` |
| `theme-v62.css:213` | `.home-text-action` | `min-height: 36px` | `theme-v64.css:215` `min-height: 44px` |
| `theme-v62.css:216` | `.lesson-tabs` | `border-radius: 17px` | `theme-v62-complete.css:199` `border-radius: 18px` |
| `theme-v62.css:217` | `.lesson-tab` | `border-radius: 13px` | `theme-v62-complete.css:204` `border-radius: 13px` |
| `theme-v62.css:219` | `.study-mode-toggle` | `border-radius: 15px` | `theme-v62-complete.css:199` `border-radius: 18px` |
| `theme-v62.css:219` | `.study-mode-toggle` | `padding: 4px` | `theme-v62-complete.css:198` `padding: 5px` |
| `theme-v62.css:221` | `.session-circle` | `border-radius: 18px` | `theme-v62-complete.css:213` `border-radius: 16px` |
| `theme-v62.css:225` | `.flashcard-progress-bar` | `height: 8px` | `theme-v62-complete.css:239` `height: 8px` |
| `theme-v62.css:229` | `.flashcard-face` | `padding: clamp(22px, 5vw, 38px)` | `theme-v62-complete.css:247` `padding: clamp(22px,4vw,40px)` |
| `theme-v62.css:235` | `.flashcard-face` | `border-radius: 27px` | `theme-v62-complete.css:248` `border-radius: 27px` |
| `theme-v62.css:239` | `.flashcard-front .term-en` | `font-size: clamp(27px, 5vw, 38px)` | `theme-v62-complete.css:254` `font-size: clamp(27px,5vw,40px)` |
| `theme-v62.css:243` | `.flashcard-mnemonic` | `border-radius: 12px` | `theme-v62-complete.css:258` `border-radius: 15px` |
| `theme-v62.css:244` | `.flashcard-actions` | `margin-top: 18px` | `theme-v62-complete.css:259` `margin-top: 17px` |
| `theme-v62.css:245` | `.flashcard-nav-row .btn` | `min-height: 52px` | `theme-v62-complete.css:262` `min-height: 48px` |
| `theme-v62.css:248` | `.fact-card` | `padding: clamp(18px, 3vw, 26px)` | `theme-v62-complete.css:284` `padding: clamp(17px,3vw,25px)` |
| `theme-v62.css:253` | `.fact-q` | `font-size: clamp(18px, 3vw, 22px)` | `theme-v62-complete.css:288` `font-size: clamp(18px,2.8vw,23px)` |
| `theme-v62.css:253` | `.fact-q` | `line-height: 1.85` | `theme-v62-complete.css:288` `line-height: 1.75` |
| `theme-v62.css:254` | `.fact-a` | `border-radius: 17px` | `theme-v62-complete.css:289` `border-radius: 17px` |
| `theme-v62.css:261` | `.quiz-view` | `border-radius: 26px` | `theme-v62-complete.css:326` `border-radius: 27px` |
| `theme-v62.css:263` | `.option-row` | `border-radius: 16px` | `theme-v62-complete.css:364` `border-radius: 17px` |
| `theme-v62.css:267` | `.review-item` | `border-radius: 13px` | `theme-v62-complete.css:354` `border-radius: 15px` |
| `theme-v62.css:271` | `.chart-title` | `font-size: 16px` | `theme-v62-complete.css:423` `font-size: 15px` |
| `theme-v62.css:272` | `.mastery-overview` | `padding: 17px` | `theme-v62-complete.css:413` `padding: 17px` |
| `theme-v62.css:281` | `.btn` | `border-radius: 14px` | `theme-v62-complete.css:137` `border-radius: 15px` |
| `theme-v62.css:284` | `.btn` | `font-weight: 750` | `theme-v62-complete.css:139` `font-weight: 800` |
| `theme-v62.css:298` | `.btn:disabled` | `opacity: .45` | `theme-v62-complete.css:153` `opacity: .42` |
| `theme-v62.css:298` | `.btn:disabled` | `transform: none` | `styles.css:661` `transform: none !important` |
| `theme-v62.css:300` | `.modal-select .modal-input .api-key-row input .chat-input-area input` | `border-radius: 13px` | `theme-v62-complete.css:160` `border-radius: 14px` |
| `theme-v62.css:316` | `.bottom-tabs` | `border-radius: 24px` | `theme-v62-complete.css:103` `border-radius: 25px` |
| `theme-v62.css:322` | `.bottom-tabs__item` | `min-height: 54px` | `theme-v62-complete.css:108` `min-height: 52px` |
| `theme-v62.css:322` | `.bottom-tabs__item` | `border-radius: 16px` | `theme-v62-complete.css:108` `border-radius: 17px` |
| `theme-v62.css:329` | `.content` (@media (min-width: 900px)) | `padding: 30px clamp(28px, 4vw, 54px) 54px` | `theme-v62-complete.css:538` `padding: 28px clamp(26px,4vw,56px) 54px` |
| `theme-v62.css:335` | `.topbar` (@media (max-width: 600px)) | `min-height: 58px` | `theme-v62-complete.css:66` `min-height: 66px` |
| `theme-v62.css:337` | `.topbar-btn` (@media (max-width: 600px)) | `width: 39px` | `theme-v62-complete.css:76` `width: 42px` |
| `theme-v62.css:337` | `.topbar-btn` (@media (max-width: 600px)) | `height: 39px` | `theme-v62-complete.css:76` `height: 42px` |
| `theme-v62.css:345` | `.fact-grades` (@media (max-width: 600px)) | `gap: 6px` | `theme-v62-complete.css:263` `gap: 8px` |
| `theme-v62.css:348` | `.bottom-tabs` (@media (max-width: 600px)) | `border-radius: 21px` | `theme-v62-complete.css:103` `border-radius: 25px` |
| `theme-v62.css:349` | `.bottom-tabs__item` (@media (max-width: 600px)) | `min-height: 50px` | `theme-v62-complete.css:108` `min-height: 52px` |
| `theme-v62.css:354` | `* *::before *::after` (@media (prefers-reduced-motion: reduce)) | `animation-duration: .01ms !important` | `theme-v62-complete.css:544` `animation-duration: .01ms !important` |
| `theme-v62.css:354` | `* *::before *::after` (@media (prefers-reduced-motion: reduce)) | `animation-iteration-count: 1 !important` | `theme-v62-complete.css:544` `animation-iteration-count: 1 !important` |
| `theme-v62.css:354` | `* *::before *::after` (@media (prefers-reduced-motion: reduce)) | `transition-duration: .01ms !important` | `theme-v62-complete.css:544` `transition-duration: .01ms !important` |
| `theme-v62.css:358` | `.chart-wrap` | `height: auto` | `theme-v62-complete.css:424` `height: auto` |
| `theme-v62.css:358` | `.chart-wrap` | `min-height: 240px` | `theme-v62-complete.css:424` `min-height: 230px` |
| `theme-v62.css:360` | `.chart-empty` | `display: grid` | `theme-v62-complete.css:426` `display: grid` |
| `theme-v62.css:360` | `.chart-empty` | `place-items: center` | `theme-v62-complete.css:426` `place-items: center` |
| `theme-v62.css:360` | `.chart-empty` | `min-height: 150px` | `theme-v62-complete.css:426` `min-height: 140px` |
| `theme-v62.css:374` | `.home-review-action` | `border-radius: 12px` | `theme-v62-complete.css:189` `border-radius: 12px` |
| `theme-v62-complete.css:272` | `.session-complete-card h3` | `font-size: 22px` | `theme-v64.css:1144` `font-size: 28.6px` |
| `theme-v62-complete.css:278` | `.fact-filters` | `display: grid` | `theme-v64.css:93` `display: flex` |
| `theme-v62-complete.css:278` | `.fact-filters` | `gap: 8px` | `theme-v64.css:93` `gap: 12px` |
| `theme-v62-complete.css:280` | `.fact-check` | `display: flex` | `theme-v64.css:94` `display: inline-flex` |
| `theme-v62-complete.css:280` | `.fact-check` | `align-items: center` | `theme-v64.css:94` `align-items: center` |
| `theme-v62-complete.css:280` | `.fact-check` | `gap: 8px` | `theme-v64.css:94` `gap: 6px` |
| `theme-v62-complete.css:280` | `.fact-check` | `font-size: 12px` | `theme-v64.css:94` `font-size: 12px` |
| `theme-v62-complete.css:282` | `.fact-mode` | `margin: 0` | `theme-v64.css:267` `margin: 0 0 10px` |
| `theme-v62-complete.css:307` | `.fact-rows` | `list-style: none` | `theme-v64.css:80` `list-style: none` |
| `theme-v62-complete.css:307` | `.fact-rows` | `display: grid` | `theme-v64.css:80` `display: grid` |
| `theme-v62-complete.css:307` | `.fact-rows` | `gap: 7px` | `theme-v64.css:80` `gap: 8px` |
| `theme-v62-complete.css:307` | `.fact-rows` | `padding: 0` | `theme-v64.css:80` `padding: 0` |
| `theme-v62-complete.css:307` | `.fact-rows` | `margin: 8px 0` | `theme-v64.css:80` `margin: 0 0 14px` |
| `theme-v62-complete.css:308` | `.fact-row` | `width: 100%` | `theme-v64.css:81` `width: 100%` |
| `theme-v62-complete.css:308` | `.fact-row` | `min-height: 58px` | `theme-v64.css:82` `min-height: 52px` |
| `theme-v62-complete.css:308` | `.fact-row` | `display: flex` | `theme-v64.css:81` `display: flex` |
| `theme-v62-complete.css:308` | `.fact-row` | `align-items: center` | `theme-v64.css:81` `align-items: center` |
| `theme-v62-complete.css:308` | `.fact-row` | `gap: 10px` | `theme-v64.css:81` `gap: 10px` |
| `theme-v62-complete.css:308` | `.fact-row` | `text-align: right` | `theme-v64.css:81` `text-align: right` |
| `theme-v62-complete.css:308` | `.fact-row` | `padding: 11px 13px` | `theme-v64.css:81` `padding: 12px 14px` |
| `theme-v62-complete.css:308` | `.fact-row` | `border-radius: 15px` | `theme-v64.css:81` `border-radius: 14px` |
| `theme-v62-complete.css:308` | `.fact-row` | `transition: border-color .18s,transform .18s,background .18s` | `theme-v64.css:82` `transition: border-color .2s, background .2s` |
| `theme-v62-complete.css:310` | `.fact-row-q` | `flex: 1` | `theme-v64.css:86` `flex: 1` |
| `theme-v62-complete.css:310` | `.fact-row-q` | `min-width: 0` | `theme-v64.css:86` `min-width: 0` |
| `theme-v62-complete.css:310` | `.fact-row-q` | `line-height: 1.7` | `theme-v64.css:86` `line-height: 1.7` |
| `theme-v62-complete.css:310` | `.fact-row-q` | `font-size: 12px` | `theme-v64.css:86` `font-size: 14px` |
| `theme-v62-complete.css:447` | `.page-title` | `font-size: clamp(21px,3vw,29px)` | `theme-v64.css:163` `font-size: 22px` |
| `theme-v62-complete.css:447` | `.page-title` | `margin: 3px 0 18px` | `theme-v64.css:163` `margin: 0 0 14px` |
