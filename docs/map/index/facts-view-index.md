ساخته‌شده با make index؛ دستی ویرایش نشود

# facts-view-index — بخش‌ها و توابع features/facts-view.js
> features/facts-view.js: 818 خط؛ `createFactsView(ctx)` در خط 36-818. بنر داخلی = `// ---------- عنوان ----------`؛ بازه‌ی `a-b` = از خط a تا b (شماره‌خط ویرایشگر).
> هر ردیف `نام a-b` یک تابع داخلیِ هم‌سطح است (function یا const با arrow)؛ «متغیر» = const/let هم‌سطحِ غیرتابع. تابع‌های تودرتو ثبت نمی‌شوند.
> 8 بخش، 86 تابع داخلی.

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
### 184-505 کارت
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
- showTerm 492-495
- goTerm 498-505
  متغیر: FIT_MIN, fullEl, fullRel, fullPrev, HIT_DELAY, HIT_MS, hitsCleanup, EYE_SVG
### 508-543 V6.5.4.21 (بند ۷): «بازگشت به پیوندها»
- q1 510
- takeSnapshot 511-520
- armBack 521
- nextRender 522-525
- goBackToLinks 526-543
### 545-609 Related Sheet (۶.۵)
- crumbLabel 547
- closeSheets 548-553
- onSheetKey 554
- popSheet 555
- openSheet 556-562
- sheetBody 563-579
- paintSheet 580-609
  متغیر: sheetEl, sheetRelease, sheetOpener
### 611-638 گزارش خطا (۹.۸)
- report 612-638
### 640-674 کشوی آیکون‌های پایین کارت (V6.4.6 بند ۱۶) — همان رفتار فلش‌کارت اصطلاحات
- closePills 643-645
- onPill 646-650
- toggleHardFor 651-674
### 676-818 عمل‌ها
- grade 677-690
- reveal 692-698
- setFilter 699
- finishIfDone 701-706
- markReadCurrent 708-712
- nextQ 713
- prevQ 714
- bindRowFit 718-727
- bind 730-790
- applyRoute 793-800
  متغیر: fitRO, fitFontsBound, keyBound
