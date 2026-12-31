// ============================================================
// data/daily-knowledge.js — پنج مطلب علمی کاروسل صفحه‌ی اصلی (نام داخلی بخش؛ عنوان در رابط کاربری نوشته نمی‌شود)
// V6.4.7.15: این مطالب دیگر از چکیده‌های اپ برداشته نمی‌شوند؛ پنج نکته‌ی مستقل، کاربردی و جذاب در سطح دکتری عمومی دامپزشکی‌اند
// (مسمومیت‌های اورژانسی، جراحی پیشگیرانه، اورژانس الکترولیتی و سلامت دهان). فقط این آرایه عوض می‌شود، نه UI و نه ایندکس جستجو.
// منبع و بازبینی (V6.5.4.69): هر مطلب باید `sources` (عنوان + نشانی https) و `reviewStatus` داشته باشد (lint: DK01/DK02).
//   'draft' = بازبینی انسانی نشده (تطبیق اولیه با منبع‌ها را AI انجام داده)؛ فقط بعد از بازبینی خودت 'self_reviewed' یا 'expert_reviewed' بگذار.
//   با عوض‌کردن متن، reviewStatus دوباره 'draft' شود.
// هر مطلب: عنوان + متن؛ قد کارت با بلندترین مطلب تنظیم می‌شود و چیزی بریده نمی‌شود (باز هم کوتاه نگه دار).
// ============================================================
export const DAILY_KNOWLEDGE_SECTION = 'دانش روز دامپزشکی';

export const DAILY_KNOWLEDGE = [
  { id: 'DK-001', title: 'اتیلن‌گلیکول؛ ساعت‌شمارِ مرگ', text: 'ضدیخ در گربه حدود ۱٫۵ mL/kg کشنده است؛ پادزهر 4-MP (فومپیزول) فقط تا ۳ ساعت اول نجات می‌دهد (سگ تا ۸ ساعت)؛ بعدش نارسایی کلیه برگشت‌ناپذیر است.',
    reviewStatus: 'draft', sources: [
      { title: 'Merck Veterinary Manual — Ethylene Glycol Toxicosis in Animals', url: 'https://www.merckvetmanual.com/toxicology/ethylene-glycol-toxicosis/ethylene-glycol-toxicosis-in-animals' },
      { title: 'Pet Poison Helpline — Antifreeze', url: 'https://www.petpoisonhelpline.com/poison/antifreeze/' },
      { title: 'PubMed 20487247 — Fomepizole in cats', url: 'https://pubmed.ncbi.nlm.nih.gov/20487247' },
    ] },
  { id: 'DK-002', title: 'زایلیتول؛ شیرین‌کننده‌ی کشنده برای سگ', text: 'دوز ۰٫۱ g/kg با آزادسازی شدید انسولین هیپوگلیسمی می‌سازد و بالای ۰٫۵ g/kg نکروز کبدی؛ برای سگ کوچک چند آدامس بدون قند کافی است.',
    reviewStatus: 'draft', sources: [
      { title: 'Merck Veterinary Manual — Xylitol Toxicosis in Dogs', url: 'https://www.merckvetmanual.com/toxicology/food-hazards/xylitol-toxicosis-in-dogs' },
    ] },
  { id: 'DK-003', title: 'گاستروپکسی؛ بیمه‌ی عمر نژادهای بزرگ', text: 'بعد از GDV بدون گاستروپکسی حدود ۷۵٪ عود می‌کند و با آن زیر ۵٪؛ انجام همزمان با عقیم‌سازی، یک بیهوشی جدا را هم حذف می‌کند.',
    reviewStatus: 'draft', sources: [
      { title: 'Cornell Riney Canine Health Center — GDV', url: 'https://www.vet.cornell.edu/departments-centers-and-institutes/riney-canine-health-center/canine-health-topics/gastric-dilatation-volvulus-gdv-or-bloat' },
      { title: 'dvm360 — Gastric dilatation-volvulus: the twisted truth', url: 'https://www.dvm360.com/view/gastric-dilatation-volvulus-the-twisted-truth' },
    ] },
  { id: 'DK-004', title: 'انسداد پیشابراه گربه‌ی نر؛ قاتل، پتاسیم است', text: 'هیپرکالمی یعنی نبود موج P، T بلند و برادیکاردی؛ کلسیم گلوکونات ۱۰٪ وریدی آهسته در چند دقیقه قلب را محافظت می‌کند، پیش از کاتتر.',
    reviewStatus: 'draft', sources: [
      { title: "Clinician's Brief — Stabilization of cats with urethral obstruction", url: 'https://www.cliniciansbrief.com/article/cats-hyperkalemia-stabilization-cystocentesis-catheter' },
      { title: 'Merck Veterinary Manual — Obstructive Uropathy in Dogs and Cats', url: 'https://www.merckvetmanual.com/urinary-system/noninfectious-diseases-of-the-urinary-system-in-small-animals/obstructive-uropathy-in-small-animals' },
    ] },
  { id: 'DK-005', title: 'بیماری دندان؛ پنهان‌ترین درد، پایدارترین درآمد', text: 'بیش از ۸۰٪ سگ‌ها و ۷۰٪ گربه‌ها تا ۳ سالگی بیماری پریودنتال دارند و دردشان را پنهان می‌کنند؛ جرم‌گیری با رادیوگرافی دندان، خدمت پرتقاضای کلینیک است.',
    reviewStatus: 'draft', sources: [
      { title: 'Kansas State University — Pet dental care', url: 'https://www.k-state.edu/news/newsreleases/nov10/dentalcare111710.html' },
    ] },
];
