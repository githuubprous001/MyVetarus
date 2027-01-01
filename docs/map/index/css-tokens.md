ساخته‌شده با make index؛ دستی ویرایش نشود

# css-tokens — متغیرهای CSS (custom properties)
> 148 متغیر، 314 تعریف در 11 فایل (ترتیب بارگذاری: fonts/fonts.css ← styles/legacy/styles.css ← styles/legacy/theme-v62.css ← styles/legacy/theme-v62-complete.css ← styles/legacy/theme-v64.css ← styles/legacy/theme-v646-light.css ← styles/tokens.css ← styles/features/profile.css ← styles/features/quiz.css ← styles/shared/report-sheet.css ← styles/shared/quiz-result.css). گروه = بخش اول نام پس از «--». محل همه‌ی تعریف‌های یک متغیر: `make css-find CLASS=--نام`.
> «تعریف» = فایل:خطِ اولین تعریف (به ترتیب بارگذاری) و مقدار آن؛ «×n» = تعداد کل تعریف‌ها (تم تیره/روشن و @media هم شمرده می‌شود)؛ «استفاده» = تعداد `var(--x)` در CSS.

## جدول متغیرها (به تفکیک گروه)

### accent (6)

| متغیر | مقدار | تعریف | استفاده |
|---|---|---|---|
| `--accent` | `#10b981` | styles/legacy/styles.css:46 ×5 | 201 |
| `--accent-2` | `#0ea5e9` | styles/legacy/styles.css:48 ×4 | 4 |
| `--accent-border` | `rgba(16, 185, 129, 0.3)` | styles/legacy/styles.css:50 ×5 | 31 |
| `--accent-glow` | `0 8px 24px rgba(16, 185, 129, 0.25)` | styles/legacy/styles.css:51 ×5 | 6 |
| `--accent-hover` | `#059669` | styles/legacy/styles.css:47 ×5 | 1 |
| `--accent-soft` | `rgba(16, 185, 129, 0.12)` | styles/legacy/styles.css:49 ×5 | 35 |

### aurora (15)

| متغیر | مقدار | تعریف | استفاده |
|---|---|---|---|
| `--aurora-cyan` | `#4bd8ff` | styles/legacy/theme-v62-complete.css:15 ×2 | 15 |
| `--aurora-ease` | `cubic-bezier(.2,.75,.25,1)` | styles/legacy/theme-v62-complete.css:20 | 4 |
| `--aurora-field` | `rgba(8, 10, 32, .84)` | styles/legacy/theme-v62-complete.css:11 ×3 | 1 |
| `--aurora-glow` | `0 0 26px rgba(128,82,255,.17)` | styles/legacy/theme-v62-complete.css:22 ×3 | 3 |
| `--aurora-line` | `rgba(150, 128, 255, .18)` | styles/legacy/theme-v62-complete.css:12 ×3 | 69 |
| `--aurora-line-strong` | `rgba(166, 139, 255, .35)` | styles/legacy/theme-v62-complete.css:13 ×3 | 34 |
| `--aurora-mint` | `#45dfbd` | styles/legacy/theme-v62-complete.css:16 ×2 | 1 |
| `--aurora-pink` | `#f184c7` | styles/legacy/theme-v62-complete.css:17 ×2 | 0 |
| `--aurora-radius` | `22px` | styles/legacy/theme-v62-complete.css:18 | 1 |
| `--aurora-radius-lg` | `28px` | styles/legacy/theme-v62-complete.css:19 | 0 |
| `--aurora-shadow` | `0 16px 42px rgba(0,0,0,.26), inset 0 1px 0 rgba(255,255,255,.035)` | styles/legacy/theme-v62-complete.css:21 ×3 | 6 |
| `--aurora-surface` | `rgba(17, 16, 48, .92)` | styles/legacy/theme-v62-complete.css:8 ×3 | 8 |
| `--aurora-surface-2` | `rgba(12, 12, 37, .96)` | styles/legacy/theme-v62-complete.css:9 ×3 | 4 |
| `--aurora-surface-3` | `rgba(29, 25, 75, .72)` | styles/legacy/theme-v62-complete.css:10 ×3 | 8 |
| `--aurora-violet` | `#a889ff` | styles/legacy/theme-v62-complete.css:14 ×2 | 16 |

### bg (6)

| متغیر | مقدار | تعریف | استفاده |
|---|---|---|---|
| `--bg` | `#070b14` | styles/legacy/styles.css:31 ×5 | 10 |
| `--bg-2` | `#101827` | styles/legacy/styles.css:33 ×5 | 27 |
| `--bg-3` | `#1a2536` | styles/legacy/styles.css:34 ×5 | 38 |
| `--bg-4` | `#233247` | styles/legacy/styles.css:35 ×5 | 6 |
| `--bg-elev` | `rgba(26, 37, 54, 0.75)` | styles/legacy/styles.css:36 ×5 | 20 |
| `--bg-rgb` | `7, 11, 20` | styles/legacy/styles.css:32 ×5 | 1 |

### blf (3)

| متغیر | مقدار | تعریف | استفاده |
|---|---|---|---|
| `--blf-ease` | `cubic-bezier(.65, 0, .35, 1)` | styles/legacy/theme-v64.css:1421 | 5 |
| `--blf-orb` | `46px` | styles/legacy/theme-v64.css:1421 | 2 |
| `--blf-pad` | `5px` | styles/legacy/theme-v64.css:1421 | 1 |

### border (2)

| متغیر | مقدار | تعریف | استفاده |
|---|---|---|---|
| `--border` | `rgba(255, 255, 255, 0.08)` | styles/legacy/styles.css:37 ×5 | 78 |
| `--border-strong` | `rgba(255, 255, 255, 0.15)` | styles/legacy/styles.css:38 ×5 | 13 |

### crumb (3)

| متغیر | مقدار | تعریف | استفاده |
|---|---|---|---|
| `--crumb-fs` | `clamp(20px, 5vw, 26px)` | styles/legacy/theme-v64.css:240 | 3 |
| `--crumb-w-back` | `400` | styles/legacy/theme-v64.css:240 | 1 |
| `--crumb-w-title` | `900` | styles/legacy/theme-v64.css:240 | 1 |

### danger (3)

| متغیر | مقدار | تعریف | استفاده |
|---|---|---|---|
| `--danger` | `#f43f5e` | styles/legacy/styles.css:56 ×3 | 37 |
| `--danger-border` | `rgba(244, 63, 94, 0.4)` | styles/legacy/styles.css:56 ×3 | 23 |
| `--danger-soft` | `rgba(244, 63, 94, 0.15)` | styles/legacy/styles.css:56 ×3 | 21 |

### drawer (2)

| متغیر | مقدار | تعریف | استفاده |
|---|---|---|---|
| `--drawer-w` | `300px` | styles/legacy/styles.css:74 | 3 |
| `--drawer-w-collapsed` | `72px` | styles/legacy/styles.css:75 | 2 |

### dur (3)

| متغیر | مقدار | تعریف | استفاده |
|---|---|---|---|
| `--dur` | `250ms` | styles/legacy/styles.css:71 | 18 |
| `--dur-fast` | `150ms` | styles/legacy/styles.css:71 | 12 |
| `--dur-slow` | `350ms` | styles/legacy/styles.css:71 | 7 |

### ease (2)

| متغیر | مقدار | تعریف | استفاده |
|---|---|---|---|
| `--ease-in-out` | `cubic-bezier(.4,0,.2,1)` | styles/legacy/styles.css:70 | 3 |
| `--ease-out` | `cubic-bezier(.16,1,.3,1)` | styles/legacy/styles.css:69 | 15 |

### fs (9)

| متغیر | مقدار | تعریف | استفاده |
|---|---|---|---|
| `--fs-2xl` | `26px` | styles/legacy/styles.css:27 | 5 |
| `--fs-2xs` | `11px` | styles/legacy/styles.css:26 | 6 |
| `--fs-3xl` | `32px` | styles/legacy/styles.css:27 | 1 |
| `--fs-base` | `15px` | styles/legacy/styles.css:26 | 2 |
| `--fs-lg` | `18px` | styles/legacy/styles.css:27 | 4 |
| `--fs-md` | `16px` | styles/legacy/styles.css:27 | 11 |
| `--fs-sm` | `13.5px` | styles/legacy/styles.css:26 | 31 |
| `--fs-xl` | `22px` | styles/legacy/styles.css:27 | 2 |
| `--fs-xs` | `12px` | styles/legacy/styles.css:26 | 15 |

### gf (5)

| متغیر | مقدار | تعریف | استفاده |
|---|---|---|---|
| `--gf-a` | `@property` | styles/legacy/theme-v64.css:764 ×2 | 1 |
| `--gf-ease` | `cubic-bezier(.3,.8,.25,1)` | styles/legacy/theme-v64.css:765 | 3 |
| `--gf-gap` | `10px` | styles/legacy/theme-v64.css:765 ×2 | 2 |
| `--gf-h` | `48px` | styles/legacy/theme-v64.css:765 | 2 |
| `--gf-spring` | `cubic-bezier(.34,1.56,.64,1)` | styles/legacy/theme-v64.css:765 | 6 |

### grade (4)

| متغیر | مقدار | تعریف | استفاده |
|---|---|---|---|
| `--grade-gap` | `8px` | styles/legacy/theme-v64.css:377 ×2 | 2 |
| `--grade-h` | `0.7` | styles/legacy/theme-v64.css:377 | 2 |
| `--grade-text-k` | `1.15` | styles/legacy/theme-v64.css:377 ×2 | 5 |
| `--grade-w` | `0.91` | styles/legacy/theme-v64.css:377 ×2 | 1 |

### info (3)

| متغیر | مقدار | تعریف | استفاده |
|---|---|---|---|
| `--info` | `#3b82f6` | styles/legacy/styles.css:57 ×3 | 10 |
| `--info-border` | `rgba(59, 130, 246, 0.4)` | styles/legacy/styles.css:57 ×3 | 5 |
| `--info-soft` | `rgba(59, 130, 246, 0.15)` | styles/legacy/styles.css:57 ×3 | 5 |

### k (10)

| متغیر | مقدار | تعریف | استفاده |
|---|---|---|---|
| `--k-ans` | `0.7` | styles/legacy/theme-v64.css:876 | 43 |
| `--k-card` | `1.5` | styles/legacy/theme-v64.css:282 | 29 |
| `--k-fact-tool` | `0.65` | styles/legacy/theme-v64.css:549 | 5 |
| `--k-fc-icons` | `0.85` | styles/legacy/theme-v64.css:575 | 17 |
| `--k-grade` | `1.35` | styles/legacy/theme-v64.css:248 | 33 |
| `--k-list` | `0.6` | styles/legacy/theme-v64.css:415 | 9 |
| `--k-prof` | `1.15` | styles/legacy/theme-v64.css:1335 | 11 |
| `--k-sess` | `0.75` | styles/legacy/theme-v64.css:523 ×2 | 1 |
| `--k-term-fa` | `1.35` | styles/legacy/theme-v64.css:1111 | 1 |
| `--k-text` | `1.5` | styles/legacy/theme-v64.css:336 | 26 |

### lh (4)

| متغیر | مقدار | تعریف | استفاده |
|---|---|---|---|
| `--lh-loose` | `2` | styles/legacy/styles.css:28 | 0 |
| `--lh-normal` | `1.6` | styles/legacy/styles.css:28 | 1 |
| `--lh-relaxed` | `1.8` | styles/legacy/styles.css:28 | 11 |
| `--lh-tight` | `1.35` | styles/legacy/styles.css:28 | 2 |

### lt (3)

| متغیر | مقدار | تعریف | استفاده |
|---|---|---|---|
| `--lt-hover` | `#f1effd` | styles/legacy/theme-v646-light.css:67 | 8 |
| `--lt-ph` | `#6c6a8e` | styles/legacy/theme-v646-light.css:69 | 1 |
| `--lt-row` | `#f7f7fc` | styles/legacy/theme-v646-light.css:68 | 9 |

### nav (4)

| متغیر | مقدار | تعریف | استفاده |
|---|---|---|---|
| `--nav-gap` | `9px` | styles/legacy/theme-v64.css:377 | 2 |
| `--nav-h` | `0.65` | styles/legacy/theme-v64.css:377 | 1 |
| `--nav-text-k` | `1.265` | styles/legacy/theme-v64.css:564 | 2 |
| `--nav-w` | `0.8775` | styles/legacy/theme-v64.css:377 ×2 | 1 |

### prof (3)

| متغیر | مقدار | تعریف | استفاده |
|---|---|---|---|
| `--prof-bar` | `1.92px` | styles/legacy/theme-v64.css:1335 | 5 |
| `--prof-bar-max` | `4.8px` | styles/legacy/theme-v64.css:1335 | 1 |
| `--prof-bright` | `#3fe6d4` | styles/legacy/theme-v64.css:1335 | 1 |

### quiz (2)

| متغیر | مقدار | تعریف | استفاده |
|---|---|---|---|
| `--quiz-bad-fill` | `linear-gradient(120deg, #7d0c16, #b3121f)` | styles/tokens.css:22 | 1 |
| `--quiz-good-fill` | `linear-gradient(120deg, #139a58, #25c476)` | styles/tokens.css:21 | 1 |

### qz (2)

| متغیر | مقدار | تعریف | استفاده |
|---|---|---|---|
| `--qz-ease` | `cubic-bezier(.3,.8,.25,1)` | styles/legacy/theme-v64.css:1208 | 6 |
| `--qz-spring` | `cubic-bezier(.34,1.56,.64,1)` | styles/legacy/theme-v64.css:1208 | 7 |

### r (6)

| متغیر | مقدار | تعریف | استفاده |
|---|---|---|---|
| `--r-full` | `9999px` | styles/legacy/styles.css:23 | 2 |
| `--r-lg` | `24px` | styles/legacy/styles.css:23 ×2 | 1 |
| `--r-md` | `16px` | styles/legacy/styles.css:22 ×2 | 1 |
| `--r-sm` | `12px` | styles/legacy/styles.css:22 ×2 | 4 |
| `--r-xl` | `32px` | styles/legacy/styles.css:23 ×2 | 0 |
| `--r-xs` | `8px` | styles/legacy/styles.css:22 ×2 | 4 |

### s (10)

| متغیر | مقدار | تعریف | استفاده |
|---|---|---|---|
| `--s-1` | `4px` | styles/legacy/styles.css:17 | 7 |
| `--s-10` | `40px` | styles/legacy/styles.css:18 | 1 |
| `--s-12` | `48px` | styles/legacy/styles.css:19 | 0 |
| `--s-16` | `64px` | styles/legacy/styles.css:19 | 1 |
| `--s-2` | `8px` | styles/legacy/styles.css:17 | 55 |
| `--s-3` | `12px` | styles/legacy/styles.css:17 | 66 |
| `--s-4` | `16px` | styles/legacy/styles.css:17 | 32 |
| `--s-5` | `20px` | styles/legacy/styles.css:18 | 27 |
| `--s-6` | `24px` | styles/legacy/styles.css:18 | 6 |
| `--s-8` | `32px` | styles/legacy/styles.css:18 | 3 |

### shadow (4)

| متغیر | مقدار | تعریف | استفاده |
|---|---|---|---|
| `--shadow-lg` | `0 16px 40px rgba(0,0,0,.4)` | styles/legacy/styles.css:65 ×5 | 7 |
| `--shadow-md` | `0 8px 24px rgba(0,0,0,.3)` | styles/legacy/styles.css:64 ×5 | 8 |
| `--shadow-sm` | `0 2px 8px rgba(0,0,0,.2)` | styles/legacy/styles.css:63 ×5 | 5 |
| `--shadow-xl` | `0 24px 64px rgba(0,0,0,.5)` | styles/legacy/styles.css:66 ×5 | 9 |

### success (3)

| متغیر | مقدار | تعریف | استفاده |
|---|---|---|---|
| `--success` | `#10b981` | styles/legacy/styles.css:54 ×3 | 40 |
| `--success-border` | `rgba(16, 185, 129, 0.4)` | styles/legacy/styles.css:54 ×3 | 15 |
| `--success-soft` | `rgba(16, 185, 129, 0.15)` | styles/legacy/styles.css:54 ×3 | 18 |

### term (3)

| متغیر | مقدار | تعریف | استفاده |
|---|---|---|---|
| `--term-row-h` | `38.27px` | styles/legacy/theme-v64.css:523 ×2 | 1 |
| `--term-row-pl` | `7px` | styles/legacy/theme-v64.css:589 | 1 |
| `--term-row-w` | `50%` | styles/legacy/theme-v64.css:415 ×3 | 2 |

### text (3)

| متغیر | مقدار | تعریف | استفاده |
|---|---|---|---|
| `--text` | `#f1f5f9` | styles/legacy/styles.css:41 ×5 | 110 |
| `--text-2` | `#cbd5e1` | styles/legacy/styles.css:42 ×5 | 100 |
| `--text-3` | `#94a3b8` | styles/legacy/styles.css:43 ×5 | 100 |

### v64 (2)

| متغیر | مقدار | تعریف | استفاده |
|---|---|---|---|
| `--v64-glass` | `rgba(255,255,255,.06)` | styles/legacy/theme-v64.css:9 ×3 | 9 |
| `--v64-glass-border` | `rgba(160,170,255,.22)` | styles/legacy/theme-v64.css:10 ×3 | 14 |

### warning (3)

| متغیر | مقدار | تعریف | استفاده |
|---|---|---|---|
| `--warning` | `#f59e0b` | styles/legacy/styles.css:55 ×3 | 35 |
| `--warning-border` | `rgba(245, 158, 11, 0.4)` | styles/legacy/styles.css:55 ×3 | 27 |
| `--warning-soft` | `rgba(245, 158, 11, 0.15)` | styles/legacy/styles.css:55 ×3 | 24 |

### wave (3)

| متغیر | مقدار | تعریف | استفاده |
|---|---|---|---|
| `--wave-k` | `3px` | styles/legacy/theme-v64.css:8 | 1 |
| `--wave-m` | `15px` | styles/legacy/theme-v64.css:8 | 2 |
| `--wave-r` | `10px` | styles/legacy/theme-v64.css:8 | 4 |

### سایر (گروه تک‌عضوی) (17)

| متغیر | مقدار | تعریف | استفاده |
|---|---|---|---|
| `--bottom-tabs-h` | `76px` | styles/legacy/styles.css:77 ×2 | 2 |
| `--cta-w` | `142px` | styles/legacy/theme-v64.css:596 | 1 |
| `--fc-gap-fa-usage` | `14px` | styles/legacy/theme-v64.css:876 | 1 |
| `--fm-line` | `color-mix(in srgb, var(--accent) 30%, transparent)` | styles/legacy/theme-v64.css:1019 | 2 |
| `--gh` | `calc(52px * var(--k-grade) * var(--grade-h))` | styles/legacy/theme-v64.css:496 ×2 | 2 |
| `--grad-accent` | `linear-gradient(135deg, #10b981 0%, #0ea5e9 100%)` | styles/legacy/styles.css:60 ×5 | 9 |
| `--hg-px` | `17px` | styles/legacy/theme-v64.css:756 ×2 | 2 |
| `--liquid-grad` | `linear-gradient(to left, #9c1a22 0.00%, #9c1a22 2.50%, #9e1d1f 5.00%,…` | styles/legacy/theme-v64.css:7 ×2 | 1 |
| `--mk` | `1` | styles/legacy/theme-v64.css:1019 ×2 | 11 |
| `--nh` | `calc(48px * var(--k-grade) * var(--nav-h))` | styles/legacy/theme-v64.css:500 | 2 |
| `--on-solid` | `#fff` | styles/tokens.css:19 | 3 |
| `--rel-c` | `#ff9f5a` | styles/legacy/theme-v64.css:1069 ×10 | 4 |
| `--review-w` | `105px` | styles/legacy/theme-v64.css:539 | 1 |
| `--ring-track` | `rgba(140,130,200,.22)` | styles/legacy/theme-v64.css:11 ×3 | 1 |
| `--sm-yellow` | `#ffd60a` | styles/legacy/theme-v64.css:981 | 1 |
| `--tg-fill` | `linear-gradient(120deg, #1d7fb8, #2aabee)` | styles/tokens.css:20 | 1 |
| `--topbar-h` | `64px` | styles/legacy/styles.css:76 | 0 |

## بازتعریف‌شده در چند فایل (56 متغیر)

- `--accent`: styles/legacy/styles.css:46 (:root) = #10b981 · styles/legacy/styles.css:98 ([data-theme="light"]) = #047857 · styles/legacy/theme-v62.css:18 (:root) = #9b72ff · styles/legacy/theme-v62.css:62 ([data-theme="light"]) = #7042df · styles/legacy/theme-v646-light.css:28 (:root[data-theme="light"]) = #5b30d6
- `--accent-2`: styles/legacy/styles.css:48 (:root) = #0ea5e9 · styles/legacy/theme-v62.css:20 (:root) = #21c8f6 · styles/legacy/theme-v62.css:64 ([data-theme="light"]) = #078dbb · styles/legacy/theme-v646-light.css:30 (:root[data-theme="light"]) = #0a6c9e
- `--accent-border`: styles/legacy/styles.css:50 (:root) = rgba(16, 185, 129, 0.3) · styles/legacy/styles.css:101 ([data-theme="light"]) = rgba(4, 120, 87, 0.3) · styles/legacy/theme-v62.css:22 (:root) = rgba(157, 111, 255, .46) · styles/legacy/theme-v62.css:66 ([data-theme="light"]) = rgba(112, 66, 223, .28) · styles/legacy/theme-v646-light.css:32 (:root[data-theme="light"]) = rgba(91, 48, 214, .30)
- `--accent-glow`: styles/legacy/styles.css:51 (:root) = 0 8px 24px rgba(16, 185, 129, 0.25) · styles/legacy/styles.css:102 ([data-theme="light"]) = 0 8px 24px rgba(4, 120, 87, 0.2) · styles/legacy/theme-v62.css:23 (:root) = 0 0 26px rgba(123, 72, 255, .30) · styles/legacy/theme-v62.css:67 ([data-theme="light"]) = 0 7px 22px rgba(112, 66, 223, .16) · styles/legacy/theme-v646-light.css:33 (:root[data-theme="light"]) = 0 6px 18px rgba(91, 48, 214, .16)
- `--accent-hover`: styles/legacy/styles.css:47 (:root) = #059669 · styles/legacy/styles.css:99 ([data-theme="light"]) = #065f46 · styles/legacy/theme-v62.css:19 (:root) = #b08dff · styles/legacy/theme-v62.css:63 ([data-theme="light"]) = #5e32ce · styles/legacy/theme-v646-light.css:29 (:root[data-theme="light"]) = #4a22b8
- `--accent-soft`: styles/legacy/styles.css:49 (:root) = rgba(16, 185, 129, 0.12) · styles/legacy/styles.css:100 ([data-theme="light"]) = rgba(4, 120, 87, 0.12) · styles/legacy/theme-v62.css:21 (:root) = rgba(135, 84, 255, .15) · styles/legacy/theme-v62.css:65 ([data-theme="light"]) = rgba(112, 66, 223, .10) · styles/legacy/theme-v646-light.css:31 (:root[data-theme="light"]) = rgba(91, 48, 214, .09)
- `--aurora-cyan`: styles/legacy/theme-v62-complete.css:15 (:root) = #4bd8ff · styles/legacy/theme-v646-light.css:54 (:root[data-theme="light"]) = #0a6a96
- `--aurora-field`: styles/legacy/theme-v62-complete.css:11 (:root) = rgba(8, 10, 32, .84) · styles/legacy/theme-v62-complete.css:29 ([data-theme="light"]) = rgba(255,255,255,.96) · styles/legacy/theme-v646-light.css:50 (:root[data-theme="light"]) = #ffffff
- `--aurora-glow`: styles/legacy/theme-v62-complete.css:22 (:root) = 0 0 26px rgba(128,82,255,.17) · styles/legacy/theme-v62-complete.css:33 ([data-theme="light"]) = 0 8px 22px rgba(110,76,210,.12) · styles/legacy/theme-v646-light.css:58 (:root[data-theme="light"]) = 0 6px 18px rgba(91, 48, 214, .14)
- `--aurora-line`: styles/legacy/theme-v62-complete.css:12 (:root) = rgba(150, 128, 255, .18) · styles/legacy/theme-v62-complete.css:30 ([data-theme="light"]) = rgba(89,69,169,.14) · styles/legacy/theme-v646-light.css:51 (:root[data-theme="light"]) = rgba(38, 36, 102, .12)
- `--aurora-line-strong`: styles/legacy/theme-v62-complete.css:13 (:root) = rgba(166, 139, 255, .35) · styles/legacy/theme-v62-complete.css:31 ([data-theme="light"]) = rgba(100,77,194,.28) · styles/legacy/theme-v646-light.css:52 (:root[data-theme="light"]) = rgba(38, 36, 102, .24)
- `--aurora-mint`: styles/legacy/theme-v62-complete.css:16 (:root) = #45dfbd · styles/legacy/theme-v646-light.css:55 (:root[data-theme="light"]) = #0b7a62
- `--aurora-pink`: styles/legacy/theme-v62-complete.css:17 (:root) = #f184c7 · styles/legacy/theme-v646-light.css:56 (:root[data-theme="light"]) = #b3267f
- `--aurora-shadow`: styles/legacy/theme-v62-complete.css:21 (:root) = 0 16px 42px rgba(0,0,0,.26), inset … · styles/legacy/theme-v62-complete.css:32 ([data-theme="light"]) = 0 12px 34px rgba(52,40,110,.09), in… · styles/legacy/theme-v646-light.css:57 (:root[data-theme="light"]) = 0 1px 2px rgba(28, 26, 84, .05), 0 …
- `--aurora-surface`: styles/legacy/theme-v62-complete.css:8 (:root) = rgba(17, 16, 48, .92) · styles/legacy/theme-v62-complete.css:26 ([data-theme="light"]) = rgba(255,255,255,.94) · styles/legacy/theme-v646-light.css:47 (:root[data-theme="light"]) = #ffffff
- `--aurora-surface-2`: styles/legacy/theme-v62-complete.css:9 (:root) = rgba(12, 12, 37, .96) · styles/legacy/theme-v62-complete.css:27 ([data-theme="light"]) = rgba(247,246,255,.97) · styles/legacy/theme-v646-light.css:48 (:root[data-theme="light"]) = #f7f7fc
- `--aurora-surface-3`: styles/legacy/theme-v62-complete.css:10 (:root) = rgba(29, 25, 75, .72) · styles/legacy/theme-v62-complete.css:28 ([data-theme="light"]) = rgba(235,231,255,.84) · styles/legacy/theme-v646-light.css:49 (:root[data-theme="light"]) = #eef0fa
- `--aurora-violet`: styles/legacy/theme-v62-complete.css:14 (:root) = #a889ff · styles/legacy/theme-v646-light.css:53 (:root[data-theme="light"]) = #5b30d6
- `--bg`: styles/legacy/styles.css:31 (:root) = #070b14 · styles/legacy/styles.css:84 ([data-theme="light"]) = #f8fafc · styles/legacy/theme-v62.css:7 (:root) = #070615 · styles/legacy/theme-v62.css:51 ([data-theme="light"]) = #f5f4ff · styles/legacy/theme-v646-light.css:15 (:root[data-theme="light"]) = #f4f5fb
- `--bg-2`: styles/legacy/styles.css:33 (:root) = #101827 · styles/legacy/styles.css:86 ([data-theme="light"]) = #ffffff · styles/legacy/theme-v62.css:9 (:root) = #0d0c27 · styles/legacy/theme-v62.css:53 ([data-theme="light"]) = #ffffff · styles/legacy/theme-v646-light.css:17 (:root[data-theme="light"]) = #ffffff
- `--bg-3`: styles/legacy/styles.css:34 (:root) = #1a2536 · styles/legacy/styles.css:87 ([data-theme="light"]) = #f1f5f9 · styles/legacy/theme-v62.css:10 (:root) = #151438 · styles/legacy/theme-v62.css:54 ([data-theme="light"]) = #efedff · styles/legacy/theme-v646-light.css:18 (:root[data-theme="light"]) = #eceef8
- `--bg-4`: styles/legacy/styles.css:35 (:root) = #233247 · styles/legacy/styles.css:88 ([data-theme="light"]) = #e2e8f0 · styles/legacy/theme-v62.css:11 (:root) = #211d4b · styles/legacy/theme-v62.css:55 ([data-theme="light"]) = #e2defb · styles/legacy/theme-v646-light.css:19 (:root[data-theme="light"]) = #dee1f0
- `--bg-elev`: styles/legacy/styles.css:36 (:root) = rgba(26, 37, 54, 0.75) · styles/legacy/styles.css:89 ([data-theme="light"]) = rgba(255, 255, 255, 0.85) · styles/legacy/theme-v62.css:12 (:root) = rgba(18, 17, 49, .82) · styles/legacy/theme-v62.css:56 ([data-theme="light"]) = rgba(255, 255, 255, .88) · styles/legacy/theme-v646-light.css:20 (:root[data-theme="light"]) = #ffffff
- `--bg-rgb`: styles/legacy/styles.css:32 (:root) = 7, 11, 20 · styles/legacy/styles.css:85 ([data-theme="light"]) = 248, 250, 252 · styles/legacy/theme-v62.css:8 (:root) = 7, 6, 21 · styles/legacy/theme-v62.css:52 ([data-theme="light"]) = 245, 244, 255 · styles/legacy/theme-v646-light.css:16 (:root[data-theme="light"]) = 244, 245, 251
- `--border`: styles/legacy/styles.css:37 (:root) = rgba(255, 255, 255, 0.08) · styles/legacy/styles.css:90 ([data-theme="light"]) = rgba(0, 0, 0, 0.06) · styles/legacy/theme-v62.css:13 (:root) = rgba(143, 121, 255, .16) · styles/legacy/theme-v62.css:57 ([data-theme="light"]) = rgba(91, 71, 176, .12) · styles/legacy/theme-v646-light.css:21 (:root[data-theme="light"]) = rgba(38, 36, 102, .11)
- `--border-strong`: styles/legacy/styles.css:38 (:root) = rgba(255, 255, 255, 0.15) · styles/legacy/styles.css:91 ([data-theme="light"]) = rgba(0, 0, 0, 0.12) · styles/legacy/theme-v62.css:14 (:root) = rgba(164, 145, 255, .34) · styles/legacy/theme-v62.css:58 ([data-theme="light"]) = rgba(91, 71, 176, .24) · styles/legacy/theme-v646-light.css:22 (:root[data-theme="light"]) = rgba(38, 36, 102, .22)
- `--bottom-tabs-h`: styles/legacy/styles.css:77 (:root) = 76px · styles/legacy/theme-v62.css:46 (:root) = 80px
- `--danger`: styles/legacy/styles.css:56 (:root) = #f43f5e · styles/legacy/theme-v62.css:30 (:root) = #ff668f · styles/legacy/theme-v646-light.css:38 (:root[data-theme="light"]) = #bf1d46
- `--danger-border`: styles/legacy/styles.css:56 (:root) = rgba(244, 63, 94, 0.4) · styles/legacy/theme-v62.css:32 (:root) = rgba(255, 102, 143, .32) · styles/legacy/theme-v646-light.css:38 (:root[data-theme="light"]) = rgba(191, 29, 70, .34)
- `--danger-soft`: styles/legacy/styles.css:56 (:root) = rgba(244, 63, 94, 0.15) · styles/legacy/theme-v62.css:31 (:root) = rgba(255, 102, 143, .12) · styles/legacy/theme-v646-light.css:38 (:root[data-theme="light"]) = rgba(191, 29, 70, .08)
- `--grad-accent`: styles/legacy/styles.css:60 (:root) = linear-gradient(135deg, #10b981 0%,… · styles/legacy/styles.css:103 ([data-theme="light"]) = linear-gradient(135deg, #047857 0%,… · styles/legacy/theme-v62.css:36 (:root) = linear-gradient(112deg, #5228e8 0%,… · styles/legacy/theme-v62.css:68 ([data-theme="light"]) = linear-gradient(112deg, #5e3bd5, #8… · styles/legacy/theme-v646-light.css:34 (:root[data-theme="light"]) = linear-gradient(112deg, #4b24d1 0%,…
- `--info`: styles/legacy/styles.css:57 (:root) = #3b82f6 · styles/legacy/theme-v62.css:33 (:root) = #48c8ff · styles/legacy/theme-v646-light.css:39 (:root[data-theme="light"]) = #1b5fc4
- `--info-border`: styles/legacy/styles.css:57 (:root) = rgba(59, 130, 246, 0.4) · styles/legacy/theme-v62.css:35 (:root) = rgba(72, 200, 255, .34) · styles/legacy/theme-v646-light.css:39 (:root[data-theme="light"]) = rgba(27, 95, 196, .32)
- `--info-soft`: styles/legacy/styles.css:57 (:root) = rgba(59, 130, 246, 0.15) · styles/legacy/theme-v62.css:34 (:root) = rgba(72, 200, 255, .12) · styles/legacy/theme-v646-light.css:39 (:root[data-theme="light"]) = rgba(27, 95, 196, .09)
- `--liquid-grad`: styles/legacy/theme-v64.css:7 (:root) = linear-gradient(to left, #9c1a22 0.… · styles/legacy/theme-v646-light.css:64 (:root[data-theme="light"]) = linear-gradient(to left, #9c1a22 0.…
- `--r-lg`: styles/legacy/styles.css:23 (:root) = 24px · styles/legacy/theme-v62.css:44 (:root) = 25px
- `--r-md`: styles/legacy/styles.css:22 (:root) = 16px · styles/legacy/theme-v62.css:43 (:root) = 19px
- `--r-sm`: styles/legacy/styles.css:22 (:root) = 12px · styles/legacy/theme-v62.css:42 (:root) = 14px
- `--r-xl`: styles/legacy/styles.css:23 (:root) = 32px · styles/legacy/theme-v62.css:45 (:root) = 32px
- `--r-xs`: styles/legacy/styles.css:22 (:root) = 8px · styles/legacy/theme-v62.css:41 (:root) = 10px
- `--ring-track`: styles/legacy/theme-v64.css:11 (:root) = rgba(140,130,200,.22) · styles/legacy/theme-v64.css:13 ([data-theme="light"]) = rgba(90,80,150,.18) · styles/legacy/theme-v646-light.css:63 (:root[data-theme="light"]) = rgba(38, 36, 102, .13)
- `--shadow-lg`: styles/legacy/styles.css:65 (:root) = 0 16px 40px rgba(0,0,0,.4) · styles/legacy/styles.css:107 ([data-theme="light"]) = 0 16px 40px rgba(0,0,0,.08) · styles/legacy/theme-v62.css:39 (:root) = 0 22px 56px rgba(0, 0, 0, .40) · styles/legacy/theme-v62.css:71 ([data-theme="light"]) = 0 18px 44px rgba(53, 38, 120, .13) · styles/legacy/theme-v646-light.css:43 (:root[data-theme="light"]) = 0 4px 10px rgba(28, 26, 84, .06), 0…
- `--shadow-md`: styles/legacy/styles.css:64 (:root) = 0 8px 24px rgba(0,0,0,.3) · styles/legacy/styles.css:106 ([data-theme="light"]) = 0 8px 24px rgba(0,0,0,.06) · styles/legacy/theme-v62.css:38 (:root) = 0 14px 34px rgba(0, 0, 0, .30) · styles/legacy/theme-v62.css:70 ([data-theme="light"]) = 0 12px 28px rgba(53, 38, 120, .10) · styles/legacy/theme-v646-light.css:42 (:root[data-theme="light"]) = 0 2px 4px rgba(28, 26, 84, .05), 0 …
- `--shadow-sm`: styles/legacy/styles.css:63 (:root) = 0 2px 8px rgba(0,0,0,.2) · styles/legacy/styles.css:105 ([data-theme="light"]) = 0 2px 8px rgba(0,0,0,.04) · styles/legacy/theme-v62.css:37 (:root) = 0 6px 18px rgba(0, 0, 0, .20) · styles/legacy/theme-v62.css:69 ([data-theme="light"]) = 0 5px 16px rgba(53, 38, 120, .07) · styles/legacy/theme-v646-light.css:41 (:root[data-theme="light"]) = 0 1px 2px rgba(28, 26, 84, .05), 0 …
- `--shadow-xl`: styles/legacy/styles.css:66 (:root) = 0 24px 64px rgba(0,0,0,.5) · styles/legacy/styles.css:108 ([data-theme="light"]) = 0 24px 64px rgba(0,0,0,.12) · styles/legacy/theme-v62.css:40 (:root) = 0 28px 78px rgba(0, 0, 0, .52) · styles/legacy/theme-v62.css:72 ([data-theme="light"]) = 0 24px 60px rgba(53, 38, 120, .16) · styles/legacy/theme-v646-light.css:44 (:root[data-theme="light"]) = 0 8px 18px rgba(28, 26, 84, .08), 0…
- `--success`: styles/legacy/styles.css:54 (:root) = #10b981 · styles/legacy/theme-v62.css:24 (:root) = #31d8b0 · styles/legacy/theme-v646-light.css:36 (:root[data-theme="light"]) = #0b7a5a
- `--success-border`: styles/legacy/styles.css:54 (:root) = rgba(16, 185, 129, 0.4) · styles/legacy/theme-v62.css:26 (:root) = rgba(49, 216, 176, .32) · styles/legacy/theme-v646-light.css:36 (:root[data-theme="light"]) = rgba(11, 122, 90, .34)
- `--success-soft`: styles/legacy/styles.css:54 (:root) = rgba(16, 185, 129, 0.15) · styles/legacy/theme-v62.css:25 (:root) = rgba(49, 216, 176, .12) · styles/legacy/theme-v646-light.css:36 (:root[data-theme="light"]) = rgba(11, 122, 90, .10)
- `--text`: styles/legacy/styles.css:41 (:root) = #f1f5f9 · styles/legacy/styles.css:93 ([data-theme="light"]) = #0f172a · styles/legacy/theme-v62.css:15 (:root) = #f6f4ff · styles/legacy/theme-v62.css:59 ([data-theme="light"]) = #17152d · styles/legacy/theme-v646-light.css:24 (:root[data-theme="light"]) = #14122e
- `--text-2`: styles/legacy/styles.css:42 (:root) = #cbd5e1 · styles/legacy/styles.css:94 ([data-theme="light"]) = #334155 · styles/legacy/theme-v62.css:16 (:root) = #c7c3e4 · styles/legacy/theme-v62.css:60 ([data-theme="light"]) = #484365 · styles/legacy/theme-v646-light.css:25 (:root[data-theme="light"]) = #3a385c
- `--text-3`: styles/legacy/styles.css:43 (:root) = #94a3b8 · styles/legacy/styles.css:95 ([data-theme="light"]) = #64748b · styles/legacy/theme-v62.css:17 (:root) = #9993c1 · styles/legacy/theme-v62.css:61 ([data-theme="light"]) = #777291 · styles/legacy/theme-v646-light.css:26 (:root[data-theme="light"]) = #5a5879
- `--v64-glass`: styles/legacy/theme-v64.css:9 (:root) = rgba(255,255,255,.06) · styles/legacy/theme-v64.css:13 ([data-theme="light"]) = rgba(255,255,255,.7) · styles/legacy/theme-v646-light.css:61 (:root[data-theme="light"]) = #ffffff
- `--v64-glass-border`: styles/legacy/theme-v64.css:10 (:root) = rgba(160,170,255,.22) · styles/legacy/theme-v64.css:13 ([data-theme="light"]) = rgba(90,80,170,.2) · styles/legacy/theme-v646-light.css:62 (:root[data-theme="light"]) = rgba(38, 36, 102, .16)
- `--warning`: styles/legacy/styles.css:55 (:root) = #f59e0b · styles/legacy/theme-v62.css:27 (:root) = #ffbd69 · styles/legacy/theme-v646-light.css:37 (:root[data-theme="light"]) = #8a5200
- `--warning-border`: styles/legacy/styles.css:55 (:root) = rgba(245, 158, 11, 0.4) · styles/legacy/theme-v62.css:29 (:root) = rgba(255, 189, 105, .34) · styles/legacy/theme-v646-light.css:37 (:root[data-theme="light"]) = rgba(170, 96, 0, .40)
- `--warning-soft`: styles/legacy/styles.css:55 (:root) = rgba(245, 158, 11, 0.15) · styles/legacy/theme-v62.css:28 (:root) = rgba(255, 189, 105, .12) · styles/legacy/theme-v646-light.css:37 (:root[data-theme="light"]) = rgba(217, 119, 6, .12)

## استفاده‌شده ولی بدون تعریف در CSS (5؛ احتمالاً از JS یا style درون‌خطی تنظیم می‌شوند)

`--blf-w` (1), `--course-art` (1), `--gc` (6), `--hard-col` (1), `--p` (2)
