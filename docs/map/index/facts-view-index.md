ساخته‌شده با make index؛ دستی ویرایش نشود

# facts-view-index — بخش‌ها و توابع features/facts-view.js
> features/facts-view.js: 807 خط؛ `createFactsView(ctx)` در خط 36-807. بنر داخلی = `// ---------- عنوان ----------`؛ بازه‌ی `a-b` = از خط a تا b (شماره‌خط ویرایشگر).
> هر ردیف `نام a-b` یک تابع داخلیِ هم‌سطح است (function یا const با arrow)؛ «متغیر» = const/let هم‌سطحِ غیرتابع. تابع‌های تودرتو ثبت نمی‌شوند.
> 8 بخش، 87 تابع داخلی.

## سطح فایل (بیرون از createFactsView)

### 1-22 سرآیند، importها و ثابت‌ها
- relLabel 17
  متغیر: LEVEL_LABEL, REL, SESSION_SIZE, STATUS_ORDER, STATUS_LABEL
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
  متغیر: db, appState, esc, toast, render, renderEmptyState, navigate, showTermInList, termCardHtml, backLinks, study, S, hayCache, SUB_FIELDS, SUB_LEN, SUB_LEAD
### 99-176 داده
- refresh 100-107
- sectionSet 109
- lvFilter 110
- scope 112-120
- statusOf 121-124
- matches 125-138
- statusCounts 139-143
- sessionList 144
- buildQueue_ 145-156
- ensureTab 157-168
- urlFor 169-172
- syncUrl 173
- currentSession 174
- pickIds 175
- sessionFor 176
### 178-184 تب‌ها (برای سازگاری؛ رابط جدید از پنجره‌ی درس استفاده می‌کند)
- tabs 179-183
- renderTabsFor 184
### 186-512 کارت
- list 187
- srcText 188
- chips 191-196
- factPills 199-204
- cardHtml 206-235
- head 237-251
- filterActive 255
- sessionMatchCount 256-261
- sessionAria 262
- sessionBar 263-271
- syncSessionMarks 273-281
- sessionHtml 283-312
- doneHtml 313-320
- listHtml 322-325
- rowFlagHtml 327
- fitRowText 331-355
- resultsHtml 357-377
- renderFacts 379-384
- closeFull 388
- onFullKey 389
- clearHits 396
- wrapRanges 397-402
- wrapHits 403-416
- penPath 418-433
- reducedMotion 434
- drawPen 436-453
- armHits 454-469
- openFull 471-482
- showFactInList 489-495
- showTerm 499-502
- goTerm 505-512
  متغیر: FIT_MIN, fullEl, fullRel, fullPrev, HIT_DELAY, HIT_MS, hitsCleanup, EYE_SVG
### 515-550 V6.5.4.21 (بند ۷): «بازگشت به پیوندها»
- q1 517
- takeSnapshot 518-527
- armBack 528
- nextRender 529-532
- goBackToLinks 533-550
### 552-616 Related Sheet (۶.۵)
- crumbLabel 554
- closeSheets 555-560
- onSheetKey 561
- popSheet 562
- openSheet 563-569
- sheetBody 570-586
- paintSheet 587-616
  متغیر: sheetEl, sheetRelease, sheetOpener
### 618-621 گزارش خطا (۹.۸) — تسک ۶: پنجره‌ی مشترک تلگرام (ui/report-sheet.js)
- report 619-621
### 623-657 کشوی آیکون‌های پایین کارت (V6.4.6 بند ۱۶) — همان رفتار فلش‌کارت اصطلاحات
- closePills 626-628
- onPill 629-633
- toggleHardFor 634-657
### 659-807 عمل‌ها
- grade 660-673
- reveal 675-681
- setFilter 682
- finishIfDone 684-689
- markReadCurrent 691-695
- nextQ 696
- prevQ 697
- bindRowFit 701-710
- bind 713-778
- applyRoute 781-789
  متغیر: fitRO, fitFontsBound, keyBound
