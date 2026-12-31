ساخته‌شده با make index؛ دستی ویرایش نشود

# facts-view-index — بخش‌ها و توابع features/facts-view.js
> features/facts-view.js: 812 خط؛ `createFactsView(ctx)` در خط 36-812. بنر داخلی = `// ---------- عنوان ----------`؛ بازه‌ی `a-b` = از خط a تا b (شماره‌خط ویرایشگر).
> هر ردیف `نام a-b` یک تابع داخلیِ هم‌سطح است (function یا const با arrow)؛ «متغیر» = const/let هم‌سطحِ غیرتابع. تابع‌های تودرتو ثبت نمی‌شوند.
> 8 بخش، 85 تابع داخلی.

## سطح فایل (بیرون از createFactsView)

### 1-22 سرآیند، importها و ثابت‌ها
- relLabel 17
  متغیر: LEVEL_LABEL, REL, SESSION_SIZE, REPORT_KINDS, STATUS_ORDER, STATUS_LABEL
### 24-34 Bidi: عبارت لاتین داخل متن فارسی ایزوله می‌شود (۶.۴)
- bidiHtml 26-34
  متغیر: LATIN

## داخل createFactsView

### 36-97 ابتدای تابع (وضعیت و کمک‌ها)
- subId 42
- facts 43
- lk 44
- termById 45
- factById 46
- B 47
- canon 48
- haystack 52-60
- factMatches 61-66
- hitHtml 70
- termStrings 74
- subSnippet 75-80
- subLine 82-97
  متغیر: db, appState, esc, toast, render, renderEmptyState, appVersion, navigate, showTermInList, termCardHtml, backLinks, study, S, hayCache, SUB_FIELDS, SUB_LEN, SUB_LEAD
### 99-174 داده
- refresh 100-107
- sectionSet 109
- lvFilter 110
- scope 112-120
- statusOf 121-124
- matches 125-138
- statusCounts 139-143
- sessionList 144
- buildQueue_ 145-156
- ensureTab 157-167
- urlFor 168-171
- syncUrl 172
- currentSession 173
- sessionFor 174
### 176-182 تب‌ها (برای سازگاری؛ رابط جدید از پنجره‌ی درس استفاده می‌کند)
- tabs 177-181
- renderTabsFor 182
### 184-499 کارت
- list 185
- srcText 186
- chips 189-194
- factPills 197-202
- cardHtml 204-233
- head 235-247
- filterActive 251
- sessionMatchCount 252-257
- sessionAria 258
- sessionBar 259-267
- syncSessionMarks 269-277
- sessionHtml 279-309
- doneHtml 310-317
- listHtml 319-322
- rowFlagHtml 324
- fitRowText 328-352
- resultsHtml 354-370
- renderFacts 372-377
- closeFull 381
- onFullKey 382
- clearHits 389
- wrapRanges 390-395
- wrapHits 396-409
- penPath 411-426
- reducedMotion 427
- drawPen 429-446
- armHits 447-462
- openFull 464-475
- showFactInList 482-488
- goTerm 492-499
  متغیر: FIT_MIN, fullEl, fullRel, fullPrev, HIT_DELAY, HIT_MS, hitsCleanup, EYE_SVG
### 502-537 V6.5.4.21 (بند ۷): «بازگشت به پیوندها»
- q1 504
- takeSnapshot 505-514
- armBack 515
- nextRender 516-519
- goBackToLinks 520-537
### 539-603 Related Sheet (۶.۵)
- crumbLabel 541
- closeSheets 542-547
- onSheetKey 548
- popSheet 549
- openSheet 550-556
- sheetBody 557-573
- paintSheet 574-603
  متغیر: sheetEl, sheetRelease, sheetOpener
### 605-632 گزارش خطا (۹.۸)
- report 606-632
### 634-668 کشوی آیکون‌های پایین کارت (V6.4.6 بند ۱۶) — همان رفتار فلش‌کارت اصطلاحات
- closePills 637-639
- onPill 640-644
- toggleHardFor 645-668
### 670-812 عمل‌ها
- grade 671-684
- reveal 686-692
- setFilter 693
- finishIfDone 695-700
- markReadCurrent 702-706
- nextQ 707
- prevQ 708
- bindRowFit 712-721
- bind 724-784
- applyRoute 787-794
  متغیر: fitRO, fitFontsBound, keyBound
