// ⚠️ تولیدشده توسط scripts/build-facts.mjs — دستی ویرایش نکنید؛ md را ویرایش و دوباره بسازید.
export const PHYSIO1_FACTS = {
 "schemaVersion": 1,
 "subId": "physio1",
 "prefix": "PY1",
 "counts": {
  "facts": 191,
  "basic": 124,
  "challenge": 67,
  "incompleteSources": 0,
  "sections": 3,
  "proposedLinkFacts": 4,
  "approvedLinkFacts": 161
 },
 "facts": [
  {
   "id": "PY1-001",
   "level": "basic",
   "section": "مقدمات و فیزیولوژی سلول",
   "sectionIndex": 1,
   "q": "تفاوت انتقال فعال اولیه و ثانویه",
   "a": "اولیه: مصرف مستقیم ATP (پمپ Na-K) / ثانویه: استفاده از شیب غلظت (سیمپورت Na-گلوکز)",
   "anchor": "اولیه = ATP / ثانویه = شیب",
   "sources": [
    {
     "raw": "Guyton 13th, ch.4",
     "book": "Guyton 13th",
     "chapter": 4
    }
   ],
   "contrast": [
    "انتقال غیرفعال (بدون انرژی)"
   ],
   "similar": [
    "هر دو خلاف شیب غلظت"
   ],
   "children": [
    "پمپ Na-K",
    "پمپ Ca",
    "سیمپورت",
    "آنتی‌پورت"
   ],
   "clinical": [
    "هدف دیگوکسین (مهار پمپ Na-K)"
   ],
   "exception": [],
   "terms": [
    "PY1-T011",
    "PY1-T012",
    "PY1-T013"
   ],
   "termsApproved": [
    "PY1-T011",
    "PY1-T012",
    "PY1-T013"
   ],
   "termsProposed": [],
   "species": "unspecified",
   "contentHash": "66f00676",
   "metaHash": "a0ab2697",
   "rev": 1
  },
  {
   "id": "PY1-002",
   "level": "basic",
   "section": "مقدمات و فیزیولوژی سلول",
   "sectionIndex": 1,
   "q": "نقش پمپ سدیم-پتاسیم در حجم و پتانسیل سلول",
   "a": "۳ Na خروج + ۲ K ورود با مصرف ATP ← حفظ حجم سلول و پتانسیل استراحت (-۷۰mV)",
   "anchor": "۳ Na خروج، ۲ K ورود",
   "sources": [
    {
     "raw": "Guyton 13th, ch.4",
     "book": "Guyton 13th",
     "chapter": 4
    }
   ],
   "contrast": [
    "کانال‌های نشتی (خروج K)"
   ],
   "similar": [
    "پمپ Ca (ATP مصرف)"
   ],
   "children": [],
   "clinical": [
    "مهار با دیگوکسین ← افزایش Ca داخل سلول ← قدرت قلب"
   ],
   "exception": [],
   "terms": [
    "PY1-T015",
    "PY1-T020",
    "PY1-T119"
   ],
   "termsApproved": [
    "PY1-T015",
    "PY1-T020",
    "PY1-T119"
   ],
   "termsProposed": [],
   "species": "unspecified",
   "contentHash": "51ee5266",
   "metaHash": "29591b86",
   "rev": 1,
   "hashAliases": [
    "edb9b860"
   ]
  },
  {
   "id": "PY1-003",
   "level": "basic",
   "section": "مقدمات و فیزیولوژی سلول",
   "sectionIndex": 1,
   "q": "تفاوت انتشار ساده و تسهیل‌شده",
   "a": "ساده: مولکول کوچک و غیرقطبی (O2، CO2) / تسهیل‌شده: با پروتئین حامل (GLUT)",
   "anchor": "ساده = بدون حامل / تسهیل = با حامل",
   "sources": [
    {
     "raw": "Guyton 13th, ch.4",
     "book": "Guyton 13th",
     "chapter": 4
    }
   ],
   "contrast": [
    "انتقال فعال (مصرف ATP)"
   ],
   "similar": [
    "هر دو در جهت شیب غلظت"
   ],
   "children": [],
   "clinical": [
    "جذب گلوکز با GLUT (تسهیل‌شده) و SGLT (فعال ثانویه)"
   ],
   "exception": [
    "انتشار تسهیل‌شده اشباع‌پذیر است"
   ],
   "terms": [
    "PY1-T009",
    "PY1-T111"
   ],
   "termsApproved": [
    "PY1-T009",
    "PY1-T111"
   ],
   "termsProposed": [],
   "species": "unspecified",
   "contentHash": "10f1546f",
   "metaHash": "fe934a51",
   "rev": 1
  },
  {
   "id": "PY1-004",
   "level": "basic",
   "section": "مقدمات و فیزیولوژی سلول",
   "sectionIndex": 1,
   "q": "تفاوت اسمز و انتشار",
   "a": "اسمز: فقط آب از غشای نیمه‌تراوا / انتشار: همه مولکول‌ها",
   "anchor": "اسمز = فقط آب",
   "sources": [
    {
     "raw": "Guyton 13th, ch.4",
     "book": "Guyton 13th",
     "chapter": 4
    }
   ],
   "contrast": [
    "انتشار (همه مولکول‌ها)"
   ],
   "similar": [
    "هر دو غیرفعال"
   ],
   "children": [],
   "clinical": [
    "دهیدراتاسیون، ادم"
   ],
   "exception": [],
   "terms": [
    "PY1-T004",
    "PY1-T105"
   ],
   "termsApproved": [
    "PY1-T004",
    "PY1-T105"
   ],
   "termsProposed": [],
   "species": "unspecified",
   "contentHash": "d0165f43",
   "metaHash": "98c1170a",
   "rev": 1
  },
  {
   "id": "PY1-005",
   "level": "basic",
   "section": "مقدمات و فیزیولوژی سلول",
   "sectionIndex": 1,
   "q": "تفاوت محلول ایزوتونیک، هیپوتونیک و هایپرتونیک",
   "a": "ایزو: غلظت برابر (نرمال سالین) / هیپو: تورم سلول / هایپر: چروکیدگی",
   "anchor": "ایزو = برابر / هیپو = تورم / هایپر = چروک",
   "sources": [
    {
     "raw": "Cunningham 5th, ch.1",
     "book": "Cunningham 5th",
     "chapter": 1
    }
   ],
   "contrast": [],
   "similar": [],
   "children": [],
   "clinical": [
    "تزریق اشتباه آب مقطر = همولیز"
   ],
   "exception": [],
   "terms": [
    "PY1-T006",
    "PY1-T007"
   ],
   "termsApproved": [
    "PY1-T006",
    "PY1-T007"
   ],
   "termsProposed": [],
   "species": "unspecified",
   "contentHash": "eefadacd",
   "metaHash": "18cb25c9",
   "rev": 1
  },
  {
   "id": "PY1-006",
   "level": "basic",
   "section": "مقدمات و فیزیولوژی سلول",
   "sectionIndex": 1,
   "q": "نقش آکواپورین‌ها در بازجذب آب",
   "a": "کانال‌های آب — AQP2 در کلیه با ADH باز می‌شود؛ AQP3/4 در غشای بازال",
   "anchor": "AQP2 = ADH",
   "sources": [
    {
     "raw": "Ganong 25th, ch.38",
     "book": "Ganong 25th",
     "chapter": 38
    }
   ],
   "contrast": [
    "AQP1 (بدون ADH)"
   ],
   "similar": [],
   "children": [],
   "clinical": [
    "دیابت بی‌مزه نفروژنیک"
   ],
   "exception": [
    "AQP3 در غشای بازال (بدون ADH)"
   ],
   "terms": [],
   "termsApproved": [],
   "termsProposed": [],
   "species": "unspecified",
   "contentHash": "5e7bebba",
   "metaHash": "bf648947",
   "rev": 1
  },
  {
   "id": "PY1-007",
   "level": "basic",
   "section": "مقدمات و فیزیولوژی سلول",
   "sectionIndex": 1,
   "q": "نقش فشار انکوتیک در مویرگ‌ها",
   "a": "آلبومین آب را در عروق نگه می‌دارد (~۲۵ mmHg)",
   "anchor": "انکوتیک = آلبومین",
   "sources": [
    {
     "raw": "Guyton 13th, ch.16",
     "book": "Guyton 13th",
     "chapter": 16
    }
   ],
   "contrast": [
    "فشار هیدرواستاتیک (بیرون)"
   ],
   "similar": [],
   "children": [],
   "clinical": [
    "هیپوآلبومینمی ← ادم"
   ],
   "exception": [
    "سینوزوئید کبد: نفوذپذیری بالا، پروتئین آزادانه عبور می‌کند و گرادیان انکوتیک ناچیز است"
   ],
   "terms": [],
   "termsApproved": [],
   "termsProposed": [],
   "species": "unspecified",
   "contentHash": "dd572e78",
   "metaHash": "3f97f54b",
   "rev": 1,
   "hashAliases": [
    "e39dc885"
   ]
  },
  {
   "id": "PY1-008",
   "level": "basic",
   "section": "مقدمات و فیزیولوژی سلول",
   "sectionIndex": 1,
   "q": "ترکیب مایعات بدن",
   "a": "۶۰٪ وزن = آب (۴۰٪ ICF + ۲۰٪ ECF)",
   "anchor": "۶۰٪ = آب بدن",
   "sources": [
    {
     "raw": "Guyton 13th, ch.25",
     "book": "Guyton 13th",
     "chapter": 25
    }
   ],
   "contrast": [],
   "similar": [],
   "children": [
    "ICF",
    "ECF",
    "پلاسما",
    "مایع بین‌بافتی"
   ],
   "clinical": [
    "دهیدراتاسیون، ادم"
   ],
   "exception": [
    "نوزادان سگ و گربه تا ۸۰٪ آب دارند"
   ],
   "terms": [],
   "termsApproved": [],
   "termsProposed": [],
   "species": "unspecified",
   "contentHash": "ea1a7dbe",
   "metaHash": "79c5a464",
   "rev": 1
  },
  {
   "id": "PY1-009",
   "level": "basic",
   "section": "مقدمات و فیزیولوژی سلول",
   "sectionIndex": 1,
   "q": "یون اصلی داخل و خارج سلول",
   "a": "ICF: پتاسیم (K+) / ECF: سدیم (Na+)",
   "anchor": "K داخل / Na خارج",
   "sources": [
    {
     "raw": "Guyton 13th, ch.25",
     "book": "Guyton 13th",
     "chapter": 25
    }
   ],
   "contrast": [],
   "similar": [],
   "children": [],
   "clinical": [
    "هایپرکالمی = آریتمی، هیپوناترمی = تشنج"
   ],
   "exception": [],
   "terms": [],
   "termsApproved": [],
   "termsProposed": [],
   "species": "unspecified",
   "contentHash": "7ad315d2",
   "metaHash": "fca63a80",
   "rev": 1
  },
  {
   "id": "PY1-010",
   "level": "basic",
   "section": "مقدمات و فیزیولوژی سلول",
   "sectionIndex": 1,
   "q": "نقش کلیه در تنظیم حجم ECF",
   "a": "تنظیم دقیق حجم و ترکیب ECF با تغییر دفع ادرار",
   "anchor": "کلیه = تنظیم‌کننده",
   "sources": [
    {
     "raw": "Guyton 13th, ch.25",
     "book": "Guyton 13th",
     "chapter": 25
    }
   ],
   "contrast": [],
   "similar": [],
   "children": [],
   "clinical": [
    "نارسایی کلیه = عدم تعادل"
   ],
   "exception": [],
   "terms": [],
   "termsApproved": [],
   "termsProposed": [],
   "species": "unspecified",
   "contentHash": "f3bafd43",
   "metaHash": "fca63a80",
   "rev": 1
  },
  {
   "id": "PY1-011",
   "level": "basic",
   "section": "مقدمات و فیزیولوژی سلول",
   "sectionIndex": 1,
   "q": "تفاوت کانال و پمپ",
   "a": "کانال: انتقال غیرفعال سریع / پمپ: انتقال فعال کند با ATP",
   "anchor": "کانال = سریع، پمپ = کند",
   "sources": [
    {
     "raw": "Ganong 25th, ch.1",
     "book": "Ganong 25th",
     "chapter": 1
    }
   ],
   "contrast": [],
   "similar": [],
   "children": [
    "کانال‌های یونی",
    "پمپ‌ها"
   ],
   "clinical": [
    "کانالوپاتی‌ها"
   ],
   "exception": [
    "کانال‌ها اشباع‌پذیر نیستند"
   ],
   "terms": [],
   "termsApproved": [],
   "termsProposed": [],
   "species": "unspecified",
   "contentHash": "cc2281de",
   "metaHash": "478d8c7c",
   "rev": 1
  },
  {
   "id": "PY1-012",
   "level": "basic",
   "section": "مقدمات و فیزیولوژی سلول",
   "sectionIndex": 1,
   "q": "نقش کلسترول در غشای سلولی",
   "a": "تنظیم سیالیت غشا — در دمای بالا سفت، در دمای پایین روان",
   "anchor": "کلسترول = تنظیم سیالیت",
   "sources": [
    {
     "raw": "Cunningham 5th, ch.1",
     "book": "Cunningham 5th",
     "chapter": 1
    }
   ],
   "contrast": [],
   "similar": [],
   "children": [],
   "clinical": [],
   "exception": [
    "مایکوپلاسما دیواره ندارد و کلسترول را از میزبان می‌گیرد"
   ],
   "terms": [
    "PY1-T101",
    "PY1-T103",
    "PY1-T104"
   ],
   "termsApproved": [
    "PY1-T101",
    "PY1-T103",
    "PY1-T104"
   ],
   "termsProposed": [],
   "species": "unspecified",
   "contentHash": "954425fc",
   "metaHash": "02fa25f5",
   "rev": 1
  },
  {
   "id": "PY1-013",
   "level": "basic",
   "section": "مقدمات و فیزیولوژی سلول",
   "sectionIndex": 1,
   "q": "نقش گلیکوکالیکس",
   "a": "لایه قندی روی غشا — شناسایی سلولی، اتصال، محافظت",
   "anchor": "گلیکو = قند بیرونی",
   "sources": [
    {
     "raw": "Guyton 13th, ch.2",
     "book": "Guyton 13th",
     "chapter": 2
    }
   ],
   "contrast": [],
   "similar": [],
   "children": [],
   "clinical": [
    "گروه‌های خونی (ABO)"
   ],
   "exception": [],
   "terms": [
    "PY1-T003"
   ],
   "termsApproved": [
    "PY1-T003"
   ],
   "termsProposed": [],
   "species": "unspecified",
   "contentHash": "48fb14c8",
   "metaHash": "5f1a33ed",
   "rev": 1
  },
  {
   "id": "PY1-014",
   "level": "basic",
   "section": "مقدمات و فیزیولوژی سلول",
   "sectionIndex": 1,
   "q": "نقش پروتئین‌های حامل در انتقال",
   "a": "تغییر شکل برای عبور مولکول — اشباع‌پذیر",
   "anchor": "حامل = تغییر شکل",
   "sources": [
    {
     "raw": "Guyton 13th, ch.4",
     "book": "Guyton 13th",
     "chapter": 4
    }
   ],
   "contrast": [
    "کانال‌ها (بدون تغییر شکل)"
   ],
   "similar": [
    "آنزیم‌ها (اشباع‌پذیر)"
   ],
   "children": [],
   "clinical": [
    "رقابت دارویی"
   ],
   "exception": [],
   "terms": [
    "PY1-T009"
   ],
   "termsApproved": [
    "PY1-T009"
   ],
   "termsProposed": [],
   "species": "unspecified",
   "contentHash": "182150f4",
   "metaHash": "204f7aae",
   "rev": 1
  },
  {
   "id": "PY1-015",
   "level": "basic",
   "section": "مقدمات و فیزیولوژی سلول",
   "sectionIndex": 1,
   "q": "نقش cAMP به‌عنوان پیام‌رسان دوم",
   "a": "تولید توسط آدنیلات سیکلاز — فعال‌سازی PKA",
   "anchor": "cAMP = پیام‌رسان کلاسیک",
   "sources": [
    {
     "raw": "Guyton 13th, ch.75",
     "book": "Guyton 13th",
     "chapter": 75
    }
   ],
   "contrast": [
    "cGMP"
   ],
   "similar": [
    "IP3 و DAG"
   ],
   "children": [],
   "clinical": [
    "اثر آدرنالین روی قلب"
   ],
   "exception": [
    "در سم وبا، Gs فعال می‌شود"
   ],
   "terms": [
    "PY1-T018",
    "PY1-T029",
    "PY1-T030",
    "PY1-T131"
   ],
   "termsApproved": [
    "PY1-T018",
    "PY1-T029",
    "PY1-T030",
    "PY1-T131"
   ],
   "termsProposed": [],
   "species": "unspecified",
   "contentHash": "a6f45533",
   "metaHash": "373ef212",
   "rev": 1
  },
  {
   "id": "PY1-016",
   "level": "basic",
   "section": "مقدمات و فیزیولوژی سلول",
   "sectionIndex": 1,
   "q": "نقش G-protein در انتقال پیام",
   "a": "واسطه بین گیرنده و آنزیم — Gs تحریکی، Gi مهاری، Gq",
   "anchor": "G = واسطه",
   "sources": [
    {
     "raw": "Guyton 13th, ch.75",
     "book": "Guyton 13th",
     "chapter": 75
    }
   ],
   "contrast": [],
   "similar": [],
   "children": [],
   "clinical": [
    "سم وبا روی Gs"
   ],
   "exception": [],
   "terms": [
    "PY1-T028",
    "PY1-T029",
    "PY1-T131"
   ],
   "termsApproved": [
    "PY1-T028",
    "PY1-T029",
    "PY1-T131"
   ],
   "termsProposed": [],
   "species": "unspecified",
   "contentHash": "3119feff",
   "metaHash": "e83cfaff",
   "rev": 1
  },
  {
   "id": "PY1-017",
   "level": "basic",
   "section": "مقدمات و فیزیولوژی سلول",
   "sectionIndex": 1,
   "q": "نقش تیروزین کیناز در انتقال پیام",
   "a": "فسفریله کردن تیروزین — گیرنده انسولین",
   "anchor": "تیروزین = فسفریله",
   "sources": [
    {
     "raw": "Guyton 13th, ch.75",
     "book": "Guyton 13th",
     "chapter": 75
    }
   ],
   "contrast": [
    "G-protein coupled"
   ],
   "similar": [],
   "children": [],
   "clinical": [
    "گیرنده انسولین از این نوع"
   ],
   "exception": [],
   "terms": [
    "PY1-T135"
   ],
   "termsApproved": [
    "PY1-T135"
   ],
   "termsProposed": [],
   "species": "unspecified",
   "contentHash": "5a8d67a6",
   "metaHash": "a2146242",
   "rev": 1
  },
  {
   "id": "PY1-018",
   "level": "basic",
   "section": "مقدمات و فیزیولوژی سلول",
   "sectionIndex": 1,
   "q": "تفاوت اتصال شکافی و اتصال محکم",
   "a": "شکافی: منفذ بین سلول‌ها (عضله قلبی) / محکم: بستن فضا (سد خونی-مغزی)",
   "anchor": "شکافی = پل / محکم = بسته",
   "sources": [
    {
     "raw": "Cunningham 5th, ch.1",
     "book": "Cunningham 5th",
     "chapter": 1
    }
   ],
   "contrast": [],
   "similar": [
    "دسموزوم (استحکام)"
   ],
   "children": [
    "شکافی",
    "محکم",
    "دسموزوم"
   ],
   "clinical": [],
   "exception": [],
   "terms": [
    "PY1-T027"
   ],
   "termsApproved": [
    "PY1-T027"
   ],
   "termsProposed": [],
   "species": "unspecified",
   "contentHash": "d5a48f13",
   "metaHash": "84a55b49",
   "rev": 1
  },
  {
   "id": "PY1-019",
   "level": "basic",
   "section": "مقدمات و فیزیولوژی سلول",
   "sectionIndex": 1,
   "q": "نقش دسموزوم",
   "a": "اتصال مکانیکی سلول‌ها — استحکام بافتی",
   "anchor": "دسمو = بند",
   "sources": [
    {
     "raw": "Cunningham 5th, ch.1",
     "book": "Cunningham 5th",
     "chapter": 1
    }
   ],
   "contrast": [
    "اتصال شکافی (ارتباط)"
   ],
   "similar": [],
   "children": [],
   "clinical": [
    "پمفیگوس ولگاریس"
   ],
   "exception": [
    "در پوست و عضله قلبی"
   ],
   "terms": [],
   "termsApproved": [],
   "termsProposed": [],
   "species": "unspecified",
   "contentHash": "4418c377",
   "metaHash": "86cb869a",
   "rev": 1
  },
  {
   "id": "PY1-020",
   "level": "basic",
   "section": "مقدمات و فیزیولوژی سلول",
   "sectionIndex": 1,
   "q": "تفاوت اسمولاریته و تونسیته",
   "a": "اسمولاریته: غلظت کل ذرات / تونسیته: غلظت ذرات غیرنافذ",
   "anchor": "تونسیته = مؤثر",
   "sources": [
    {
     "raw": "Guyton 13th, ch.25",
     "book": "Guyton 13th",
     "chapter": 25
    }
   ],
   "contrast": [],
   "similar": [],
   "children": [],
   "clinical": [
    "اوره اسمولاریته بالا می‌برد ولی تونسیته نه"
   ],
   "exception": [],
   "terms": [
    "PY1-T005",
    "PY1-T006"
   ],
   "termsApproved": [
    "PY1-T005",
    "PY1-T006"
   ],
   "termsProposed": [],
   "species": "unspecified",
   "contentHash": "d39e9e8e",
   "metaHash": "ffb613ea",
   "rev": 1
  },
  {
   "id": "PY1-021",
   "level": "basic",
   "section": "مقدمات و فیزیولوژی سلول",
   "sectionIndex": 1,
   "q": "نقش بافر بی‌کربنات در تنظیم pH",
   "a": "CO2 + H2O ↔ H2CO3 ↔ H+ + HCO3- — بافر اصلی ECF",
   "anchor": "بی‌کربنات = بافر اصلی",
   "sources": [
    {
     "raw": "Guyton 13th, ch.31",
     "book": "Guyton 13th",
     "chapter": 31
    }
   ],
   "contrast": [
    "بافر فسفات (داخل سلول)"
   ],
   "similar": [],
   "children": [],
   "clinical": [
    "تفسیر ABG"
   ],
   "exception": [
    "در اسیدوز متابولیک، HCO3 کم"
   ],
   "terms": [],
   "termsApproved": [],
   "termsProposed": [],
   "species": "unspecified",
   "contentHash": "a31482a4",
   "metaHash": "8907c4a9",
   "rev": 1
  },
  {
   "id": "PY1-022",
   "level": "basic",
   "section": "مقدمات و فیزیولوژی سلول",
   "sectionIndex": 1,
   "q": "تفاوت ترانسودات و اگزودات",
   "a": "ترانسودات: مایع کم‌پروتئین (فشار انکوتیک) / اگزودات: مایع پرپروتئین (التهاب)",
   "anchor": "ترانس = کم‌پروتئین",
   "sources": [
    {
     "raw": "Cunningham 5th, ch.1",
     "book": "Cunningham 5th",
     "chapter": 1
    }
   ],
   "contrast": [],
   "similar": [],
   "children": [],
   "clinical": [
    "تشخیص پلورال افیوژن"
   ],
   "exception": [],
   "terms": [],
   "termsApproved": [],
   "termsProposed": [],
   "species": "unspecified",
   "contentHash": "4320e52a",
   "metaHash": "fca63a80",
   "rev": 1
  },
  {
   "id": "PY1-023",
   "level": "basic",
   "section": "مقدمات و فیزیولوژی سلول",
   "sectionIndex": 1,
   "q": "نقش اسید هیالورونیک در مایع بین‌بافتی",
   "a": "ویسکوزیته و مقاومت در برابر جریان را افزایش می‌دهد",
   "anchor": "هیالورونیک = چسبناک",
   "sources": [
    {
     "raw": "Guyton 13th, ch.16",
     "book": "Guyton 13th",
     "chapter": 16
    }
   ],
   "contrast": [],
   "similar": [],
   "children": [],
   "clinical": [
    "تزریق هیالورونیداز"
   ],
   "exception": [],
   "terms": [],
   "termsApproved": [],
   "termsProposed": [],
   "species": "unspecified",
   "contentHash": "1019b561",
   "metaHash": "fca63a80",
   "rev": 1
  },
  {
   "id": "PY1-024",
   "level": "basic",
   "section": "مقدمات و فیزیولوژی سلول",
   "sectionIndex": 1,
   "q": "تفاوت همولیز و کرنیشن (Crenation)",
   "a": "همولیز: ورود آب و ترکیدن گلبول در محیط هیپوتونیک / کرنیشن: چروکیدگی و خاردارشدن گلبول در محیط هیپرتونیک",
   "anchor": "همولیز = ترکیدن",
   "sources": [
    {
     "raw": "Guyton 13th, ch.25",
     "book": "Guyton 13th",
     "chapter": 25
    }
   ],
   "contrast": [],
   "similar": [],
   "children": [],
   "clinical": [
    "تزریق وریدی آب مقطر ← همولیز"
   ],
   "exception": [],
   "terms": [
    "PY1-T108"
   ],
   "termsApproved": [
    "PY1-T108"
   ],
   "termsProposed": [],
   "species": "unspecified",
   "contentHash": "b36f1a7a",
   "metaHash": "877ca2c0",
   "rev": 1
  },
  {
   "id": "PY1-025",
   "level": "basic",
   "section": "مقدمات و فیزیولوژی سلول",
   "sectionIndex": 1,
   "q": "نقش Na-K-2Cl (NKCC) در کلیه",
   "a": "کوترانسپورت در بخش صعودی هنله — برای تغلیظ ادرار",
   "anchor": "NKCC = تغلیظ",
   "sources": [
    {
     "raw": "Ganong 25th, ch.38",
     "book": "Ganong 25th",
     "chapter": 38
    }
   ],
   "contrast": [],
   "similar": [],
   "children": [],
   "clinical": [
    "هدف دیورتیک فوروزماید"
   ],
   "exception": [],
   "terms": [],
   "termsApproved": [],
   "termsProposed": [],
   "species": "unspecified",
   "contentHash": "da476a2a",
   "metaHash": "fca63a80",
   "rev": 1
  },
  {
   "id": "PY1-026",
   "level": "basic",
   "section": "مقدمات و فیزیولوژی سلول",
   "sectionIndex": 1,
   "q": "نقش کانال‌های نشتی (Leak channels)",
   "a": "باز همیشه — پتانسیل استراحت را حفظ می‌کنند",
   "anchor": "نشتی = همیشه باز",
   "sources": [
    {
     "raw": "Guyton 13th, ch.5",
     "book": "Guyton 13th",
     "chapter": 5
    }
   ],
   "contrast": [
    "کانال‌های دریچه‌دار"
   ],
   "similar": [],
   "children": [],
   "clinical": [
    "هایپرکالمی ← دپلاریزاسیون"
   ],
   "exception": [
    "کانال‌های K بیشتر از Na"
   ],
   "terms": [
    "PY1-T016",
    "PY1-T022"
   ],
   "termsApproved": [
    "PY1-T016",
    "PY1-T022"
   ],
   "termsProposed": [],
   "species": "unspecified",
   "contentHash": "010a1dbd",
   "metaHash": "84eaa1d3",
   "rev": 1,
   "hashAliases": [
    "f33da43f"
   ]
  },
  {
   "id": "PY1-027",
   "level": "basic",
   "section": "مقدمات و فیزیولوژی سلول",
   "sectionIndex": 1,
   "q": "تفاوت انتشار و فیلتراسیون",
   "a": "انتشار: شیب غلظت / فیلتراسیون: فشار هیدرواستاتیک",
   "anchor": "فیلتر = فشار",
   "sources": [
    {
     "raw": "Guyton 13th, ch.4",
     "book": "Guyton 13th",
     "chapter": 4
    }
   ],
   "contrast": [],
   "similar": [
    "هر دو غیرفعال"
   ],
   "children": [],
   "clinical": [
    "فیلتراسیون کلیوی"
   ],
   "exception": [],
   "terms": [
    "PY1-T010"
   ],
   "termsApproved": [
    "PY1-T010"
   ],
   "termsProposed": [],
   "species": "unspecified",
   "contentHash": "68bb06e9",
   "metaHash": "c8b351a0",
   "rev": 1
  },
  {
   "id": "PY1-028",
   "level": "basic",
   "section": "مقدمات و فیزیولوژی سلول",
   "sectionIndex": 1,
   "q": "نقش پروتئین‌های انتگرال و محیطی",
   "a": "انتگرال: از عرض غشا (کانال، پمپ) / محیطی: سطح داخلی یا خارجی",
   "anchor": "انتگرال = یکپارچه / محیطی = سطح",
   "sources": [
    {
     "raw": "Cunningham 5th, ch.1",
     "book": "Cunningham 5th",
     "chapter": 1
    }
   ],
   "contrast": [],
   "similar": [],
   "children": [
    "کانال",
    "پمپ",
    "گیرنده"
   ],
   "clinical": [
    "هدف داروها"
   ],
   "exception": [
    "پروتئین‌های محیطی به اسکلت سلولی متصل می‌شوند"
   ],
   "terms": [
    "PY1-T001",
    "PY1-T002",
    "PY1-T101"
   ],
   "termsApproved": [
    "PY1-T001",
    "PY1-T002",
    "PY1-T101"
   ],
   "termsProposed": [],
   "species": "unspecified",
   "contentHash": "da98d2c6",
   "metaHash": "1e053ff3",
   "rev": 1
  },
  {
   "id": "PY1-029",
   "level": "basic",
   "section": "مقدمات و فیزیولوژی سلول",
   "sectionIndex": 1,
   "q": "تفاوت پمپ Ca غشایی و SERCA",
   "a": "غشایی: Ca به خارج سلول / SERCA: Ca به داخل شبکه آندوپلاسمی یا سارکوپلاسمی",
   "anchor": "غشایی = بیرون / SERCA = داخل",
   "sources": [
    {
     "raw": "Ganong 25th, ch.1",
     "book": "Ganong 25th",
     "chapter": 1
    }
   ],
   "contrast": [],
   "similar": [
    "پمپ Na-K (ATP مصرف)"
   ],
   "children": [],
   "clinical": [
    "SERCA هدف داروهای قلبی"
   ],
   "exception": [
    "در عضله قلبی، SERCA مهم‌تر است"
   ],
   "terms": [
    "PY1-T114",
    "PY1-T116",
    "PY1-T117"
   ],
   "termsApproved": [
    "PY1-T114",
    "PY1-T116",
    "PY1-T117"
   ],
   "termsProposed": [],
   "species": "unspecified",
   "contentHash": "e455f1e5",
   "metaHash": "ebe67fa5",
   "rev": 1
  },
  {
   "id": "PY1-030",
   "level": "basic",
   "section": "مقدمات و فیزیولوژی سلول",
   "sectionIndex": 1,
   "q": "نقش اگزوسیتوز در ترشح",
   "a": "خروج مواد با ادغام وزیکول با غشا",
   "anchor": "اگزو = خارج",
   "sources": [
    {
     "raw": "Guyton 13th, ch.4",
     "book": "Guyton 13th",
     "chapter": 4
    }
   ],
   "contrast": [
    "اندوسیتوز"
   ],
   "similar": [],
   "children": [],
   "clinical": [
    "ترشح انسولین"
   ],
   "exception": [],
   "terms": [
    "PY1-T127"
   ],
   "termsApproved": [
    "PY1-T127"
   ],
   "termsProposed": [],
   "species": "unspecified",
   "contentHash": "d191fd3a",
   "metaHash": "0616b9a8",
   "rev": 1
  },
  {
   "id": "PY1-031",
   "level": "basic",
   "section": "مقدمات و فیزیولوژی سلول",
   "sectionIndex": 1,
   "q": "نقش اندوسیتوز در ورود مواد",
   "a": "ورود مواد با احاطه شدن توسط غشا",
   "anchor": "اندو = داخل",
   "sources": [
    {
     "raw": "Guyton 13th, ch.4",
     "book": "Guyton 13th",
     "chapter": 4
    }
   ],
   "contrast": [
    "اگزوسیتوز"
   ],
   "similar": [],
   "children": [
    "فاگوسیتوز",
    "پینوسیتوز"
   ],
   "clinical": [
    "ورود کلسترول LDL"
   ],
   "exception": [
    "در فاگوسیتوز، ذرات جامد"
   ],
   "terms": [],
   "termsApproved": [],
   "termsProposed": [],
   "species": "unspecified",
   "contentHash": "a914fba1",
   "metaHash": "b3175a9b",
   "rev": 1
  },
  {
   "id": "PY1-032",
   "level": "basic",
   "section": "مقدمات و فیزیولوژی سلول",
   "sectionIndex": 1,
   "q": "تفاوت فاگوسیتوز و پینوسیتوز",
   "a": "فاگوسیتوز: ذرات جامد / پینوسیتوز: مایعات",
   "anchor": "فاگو = خوردن / پینو = نوشیدن",
   "sources": [
    {
     "raw": "Guyton 13th, ch.4",
     "book": "Guyton 13th",
     "chapter": 4
    }
   ],
   "contrast": [],
   "similar": [
    "اندوسیتوز"
   ],
   "children": [],
   "clinical": [
    "فاگوسیتوز باکتری توسط ماکروفاژ"
   ],
   "exception": [
    "در ماکروفاژ، فاگوسیتوز غالب است"
   ],
   "terms": [
    "PY1-T123"
   ],
   "termsApproved": [
    "PY1-T123"
   ],
   "termsProposed": [],
   "species": "unspecified",
   "contentHash": "f78e971c",
   "metaHash": "81f6f78f",
   "rev": 1
  },
  {
   "id": "PY1-033",
   "level": "basic",
   "section": "مقدمات و فیزیولوژی سلول",
   "sectionIndex": 1,
   "q": "انتقال واسطه‌دار گیرنده (Receptor-mediated endocytosis)",
   "a": "لیگاند به گیرنده ← کلاسیرین ← وزیکول ← اندوزوم",
   "anchor": "RME = کلاسیرین",
   "sources": [
    {
     "raw": "Guyton 13th, ch.4",
     "book": "Guyton 13th",
     "chapter": 4
    }
   ],
   "contrast": [],
   "similar": [],
   "children": [
    "اندوسیتوز"
   ],
   "clinical": [
    "ورود LDL و آهن (ترانسفرین)"
   ],
   "exception": [],
   "terms": [
    "PY1-T124",
    "PY1-T125"
   ],
   "termsApproved": [
    "PY1-T124",
    "PY1-T125"
   ],
   "termsProposed": [],
   "species": "unspecified",
   "contentHash": "b8a32101",
   "metaHash": "7d28a0be",
   "rev": 1,
   "hashAliases": [
    "d1c6eeb6"
   ]
  },
  {
   "id": "PY1-034",
   "level": "basic",
   "section": "مقدمات و فیزیولوژی سلول",
   "sectionIndex": 1,
   "q": "نقش لیزوزوم و اتوفاژی",
   "a": "تجزیه مواد با آنزیم‌های هیدرولیتیک — اتوفاژی: خودخواری اجزای سلول",
   "anchor": "لیزوزوم = تجزیه",
   "sources": [
    {
     "raw": "Ganong 25th, ch.1",
     "book": "Ganong 25th",
     "chapter": 1
    }
   ],
   "contrast": [],
   "similar": [],
   "children": [],
   "clinical": [
    "بیماری‌های ذخیره‌ای لیزوزومی"
   ],
   "exception": [],
   "terms": [
    "PY1-T129"
   ],
   "termsApproved": [
    "PY1-T129"
   ],
   "termsProposed": [],
   "species": "unspecified",
   "contentHash": "bfa5c231",
   "metaHash": "230152f3",
   "rev": 1
  },
  {
   "id": "PY1-035",
   "level": "basic",
   "section": "مقدمات و فیزیولوژی سلول",
   "sectionIndex": 1,
   "q": "نقش شبکهٔ آندوپلاسمی خشن و دستگاه گلژی در ساخت و ترشح پروتئین",
   "a": "شبکهٔ آندوپلاسمی خشن (ریبوزوم‌دار): سنتز پروتئین‌های ترشحی و غشایی / گلژی: اصلاح (گلیکوزیلاسیون)، دسته‌بندی و بسته‌بندی در وزیکول‌های ترشحی",
   "anchor": "ER خشن = سنتز / گلژی = بسته‌بندی",
   "sources": [
    {
     "raw": "Guyton 13th, ch.2",
     "book": "Guyton 13th",
     "chapter": 2
    }
   ],
   "contrast": [
    "ER صاف (بدون ریبوزوم، سنتز لیپید)"
   ],
   "similar": [],
   "children": [],
   "clinical": [
    "سلول‌های ترشحی (پانکراس، پلاسماسل) ER خشن فراوان دارند"
   ],
   "exception": [],
   "terms": [],
   "termsApproved": [],
   "termsProposed": [],
   "species": "unspecified",
   "contentHash": "b000e637",
   "metaHash": "9dc2cb02",
   "rev": 2
  },
  {
   "id": "PY1-036",
   "level": "basic",
   "section": "مقدمات و فیزیولوژی سلول",
   "sectionIndex": 1,
   "q": "نقش میتوکندری در تولید ATP و آپوپتوز",
   "a": "زنجیره انتقال الکترون ← ATP؛ آزادسازی سیتوکروم C ← آپوپتوز",
   "anchor": "میتو = ATP + آپوپتوز",
   "sources": [
    {
     "raw": "Ganong 25th, ch.1",
     "book": "Ganong 25th",
     "chapter": 1
    }
   ],
   "contrast": [],
   "similar": [],
   "children": [],
   "clinical": [
    "سمیت دارویی با مهار زنجیره تنفسی"
   ],
   "exception": [],
   "terms": [],
   "termsApproved": [],
   "termsProposed": [],
   "species": "unspecified",
   "contentHash": "512acd96",
   "metaHash": "fca63a80",
   "rev": 1,
   "hashAliases": [
    "6777a449"
   ]
  },
  {
   "id": "PY1-037",
   "level": "basic",
   "section": "مقدمات و فیزیولوژی سلول",
   "sectionIndex": 1,
   "q": "نقش شبکهٔ آندوپلاسمی صاف در سلول",
   "a": "سنتز لیپید و هورمون‌های استروئیدی، سم‌زدایی دارو (آنزیم‌های کبدی) و ذخیرهٔ Ca²⁺ (در عضله = شبکهٔ سارکوپلاسمی)",
   "anchor": "ER صاف = لیپید / سم‌زدایی / Ca²⁺",
   "sources": [
    {
     "raw": "Guyton 13th, ch.2",
     "book": "Guyton 13th",
     "chapter": 2
    }
   ],
   "contrast": [
    "ER خشن (سنتز پروتئین)"
   ],
   "similar": [],
   "children": [],
   "clinical": [
    "القای ER صاف کبد با فنوباربیتال"
   ],
   "exception": [],
   "terms": [
    "PY1-T038"
   ],
   "termsApproved": [
    "PY1-T038"
   ],
   "termsProposed": [],
   "species": "unspecified",
   "contentHash": "43b1055b",
   "metaHash": "97aa3829",
   "rev": 2
  },
  {
   "id": "PY1-038",
   "level": "basic",
   "section": "مقدمات و فیزیولوژی سلول",
   "sectionIndex": 1,
   "q": "نقش پراکسی‌زوم در سلول",
   "a": "اکسیداسیون اسیدهای چرب با زنجیرهٔ بسیار بلند و تجزیهٔ H₂O₂ توسط کاتالاز؛ فراوان در کبد و کلیه",
   "anchor": "پراکسی‌زوم = اسید چرب بلند / کاتالاز",
   "sources": [
    {
     "raw": "Guyton 13th, ch.2",
     "book": "Guyton 13th",
     "chapter": 2
    }
   ],
   "contrast": [],
   "similar": [
    "لیزوزوم (اندامک تجزیه‌کننده با آنزیم‌های هیدرولاز اسیدی)"
   ],
   "children": [],
   "clinical": [],
   "exception": [],
   "terms": [],
   "termsApproved": [],
   "termsProposed": [],
   "species": "unspecified",
   "contentHash": "c04140cc",
   "metaHash": "634f23a2",
   "rev": 2
  },
  {
   "id": "PY1-039",
   "level": "basic",
   "section": "مقدمات و فیزیولوژی سلول",
   "sectionIndex": 1,
   "q": "معادله نرنست و پتانسیل تعادلی یون‌ها",
   "a": "E = ۶۱ log (غلظت خارج ÷ داخل) برای کاتیون تک‌ظرفیتی؛ تعادل K⁺ ≈ −۹۰ mV و Na⁺ ≈ +۶۰ mV",
   "anchor": "نرنست: K ≈ −90 / Na ≈ +60",
   "sources": [
    {
     "raw": "Guyton 13th, ch.5",
     "book": "Guyton 13th",
     "chapter": 5
    }
   ],
   "contrast": [],
   "similar": [],
   "children": [],
   "clinical": [
    "هیپرکالمی: پتانسیل استراحت کم‌منفی‌تر و دپلاریزاسیون"
   ],
   "exception": [],
   "terms": [
    "PY1-T020",
    "PY1-T021",
    "PY1-T120"
   ],
   "termsApproved": [
    "PY1-T020",
    "PY1-T021",
    "PY1-T120"
   ],
   "termsProposed": [],
   "species": "unspecified",
   "contentHash": "d9a870bc",
   "metaHash": "edd2c00b",
   "rev": 2
  },
  {
   "id": "PY1-040",
   "level": "basic",
   "section": "مقدمات و فیزیولوژی سلول",
   "sectionIndex": 1,
   "q": "قانون فیک در انتشار",
   "a": "سرعت انتشار ∝ (سطح × اختلاف غلظت) ÷ ضخامت غشا",
   "anchor": "فیک: سطح × ΔC ÷ ضخامت",
   "sources": [
    {
     "raw": "Guyton 13th, ch.4",
     "book": "Guyton 13th",
     "chapter": 4
    }
   ],
   "contrast": [
    "آکواپورین: افزایش نفوذپذیری آب"
   ],
   "similar": [],
   "children": [],
   "clinical": [
    "ادم ریوی: ضخامت↑ ← تبادل گاز↓"
   ],
   "exception": [],
   "terms": [
    "PY1-T010"
   ],
   "termsApproved": [
    "PY1-T010"
   ],
   "termsProposed": [],
   "species": "unspecified",
   "contentHash": "9bb9d5f7",
   "metaHash": "d5c8b449",
   "rev": 2,
   "hashAliases": [
    "45bef7c8"
   ]
  },
  {
   "id": "PY1-041",
   "level": "challenge",
   "section": "مقدمات و فیزیولوژی سلول",
   "sectionIndex": 1,
   "q": "مکانیسم مولکولی پمپ Na-K (چرخه E1/E2)",
   "a": "E1 به Na داخل سلول تمایل دارد؛ فسفریلاسیون ← E2 با تمایل به K خارج؛ بازگشت به E1 با ATP",
   "anchor": "E1 = Na / E2 = K",
   "sources": [
    {
     "raw": "Guyton 13th, ch.4",
     "book": "Guyton 13th",
     "chapter": 4
    }
   ],
   "contrast": [],
   "similar": [],
   "children": [],
   "clinical": [
    "دیگوکسین به E2 متصل می‌شود"
   ],
   "exception": [
    "اوابایین در گونه‌های مختلف حساسیت متفاوت دارد"
   ],
   "terms": [
    "PY1-T011",
    "PY1-T015",
    "PY1-T114",
    "PY1-T115"
   ],
   "termsApproved": [
    "PY1-T011",
    "PY1-T015",
    "PY1-T114",
    "PY1-T115"
   ],
   "termsProposed": [],
   "species": "unspecified",
   "contentHash": "89e3bcc6",
   "metaHash": "210fb8b8",
   "rev": 1,
   "hashAliases": [
    "dd86bfbd"
   ]
  },
  {
   "id": "PY1-042",
   "level": "challenge",
   "section": "مقدمات و فیزیولوژی سلول",
   "sectionIndex": 1,
   "q": "تفاوت سیمپورت و آنتی‌پورت",
   "a": "سیمپورت: هم‌جهت (Na-گلوکز) / آنتی‌پورت: خلاف‌جهت (Na-Ca)",
   "anchor": "سیمپورت = هم‌جهت / آنتی‌پورت = خلاف‌جهت",
   "sources": [
    {
     "raw": "Guyton 13th, ch.4",
     "book": "Guyton 13th",
     "chapter": 4
    }
   ],
   "contrast": [],
   "similar": [],
   "children": [
    "SGLT (سیمپورت)",
    "NCX (آنتی‌پورت)"
   ],
   "clinical": [
    "مهار SGLT2 در دیابت"
   ],
   "exception": [],
   "terms": [
    "PY1-T012",
    "PY1-T013",
    "PY1-T014"
   ],
   "termsApproved": [
    "PY1-T012",
    "PY1-T013",
    "PY1-T014"
   ],
   "termsProposed": [],
   "species": "unspecified",
   "contentHash": "1ce6cda3",
   "metaHash": "8dee3ed8",
   "rev": 1
  },
  {
   "id": "PY1-043",
   "level": "challenge",
   "section": "مقدمات و فیزیولوژی سلول",
   "sectionIndex": 1,
   "q": "انواع اتصالات سلولی و نقش هرکدام",
   "a": "Tight junction (سد)، Adherens (چسب اکتین)، Desmosome (استحکام)، Gap junction (ارتباط)، Hemidesmosome (اتصال به BM)",
   "anchor": "Tight = سد / Gap = ارتباط",
   "sources": [
    {
     "raw": "Cunningham 5th, ch.1",
     "book": "Cunningham 5th",
     "chapter": 1
    }
   ],
   "contrast": [],
   "similar": [],
   "children": [],
   "clinical": [
    "پمفیگوس (دسموزوم)، سد خونی-مغزی (tight)"
   ],
   "exception": [],
   "terms": [
    "PY1-T027"
   ],
   "termsApproved": [
    "PY1-T027"
   ],
   "termsProposed": [],
   "species": "unspecified",
   "contentHash": "9fb842f6",
   "metaHash": "3dea77bf",
   "rev": 1
  },
  {
   "id": "PY1-044",
   "level": "challenge",
   "section": "مقدمات و فیزیولوژی سلول",
   "sectionIndex": 1,
   "q": "نقش پمپ‌های ABC در مقاومت دارویی",
   "a": "پمپ‌های وابسته به ATP که دارو را از سلول خارج می‌کنند (MDR1/P-gp)",
   "anchor": "ABC = مقاومت",
   "sources": [
    {
     "raw": "Ganong 25th, ch.1",
     "book": "Ganong 25th",
     "chapter": 1
    }
   ],
   "contrast": [],
   "similar": [],
   "children": [],
   "clinical": [
    "مقاومت دارویی در تومورها"
   ],
   "exception": [],
   "terms": [
    "PY1-T018",
    "PY1-T118"
   ],
   "termsApproved": [
    "PY1-T018",
    "PY1-T118"
   ],
   "termsProposed": [],
   "species": "unspecified",
   "contentHash": "1ae6b936",
   "metaHash": "4815505a",
   "rev": 1
  },
  {
   "id": "PY1-045",
   "level": "challenge",
   "section": "مقدمات و فیزیولوژی سلول",
   "sectionIndex": 1,
   "q": "تفاوت کانال‌های دریچه‌دار ولتاژی، لیگاندی و مکانیکی",
   "a": "ولتاژی: تغییر پتانسیل / لیگاندی: اتصال ناقل / مکانیکی: کشش غشا",
   "anchor": "ولتاژ / لیگاند / مکانیک",
   "sources": [
    {
     "raw": "Ganong 25th, ch.4",
     "book": "Ganong 25th",
     "chapter": 4
    }
   ],
   "contrast": [],
   "similar": [],
   "children": [],
   "clinical": [
    "بی‌حسی موضعی (مهار کانال Na ولتاژی)"
   ],
   "exception": [],
   "terms": [
    "PY1-T017",
    "PY1-T019",
    "PY1-T113"
   ],
   "termsApproved": [
    "PY1-T017",
    "PY1-T019",
    "PY1-T113"
   ],
   "termsProposed": [],
   "species": "unspecified",
   "contentHash": "ef3bc09e",
   "metaHash": "4d233ff2",
   "rev": 1
  },
  {
   "id": "PY1-046",
   "level": "challenge",
   "section": "مقدمات و فیزیولوژی سلول",
   "sectionIndex": 1,
   "q": "نقش پمپ H+-K+ در معده و H+-ATPase در کلیه",
   "a": "معده: H⁺/K⁺-ATPase (هدف امپرازول) / کلیه: H⁺-ATPase در سلول‌های بین‌گذاری α (ترشح H⁺)",
   "anchor": "H-K = اسید معده",
   "sources": [
    {
     "raw": "Guyton 13th, ch.31",
     "book": "Guyton 13th",
     "chapter": 31
    }
   ],
   "contrast": [],
   "similar": [],
   "children": [],
   "clinical": [
    "اسیدوز توبولی دیستال (RTA): نقص ترشح H⁺"
   ],
   "exception": [],
   "terms": [],
   "termsApproved": [],
   "termsProposed": [],
   "species": "unspecified",
   "contentHash": "12a0fa92",
   "metaHash": "8dfdf8d1",
   "rev": 1
  },
  {
   "id": "PY1-047",
   "level": "challenge",
   "section": "مقدمات و فیزیولوژی سلول",
   "sectionIndex": 1,
   "q": "تنظیم حجم سلول (RVD و RVI)",
   "a": "RVD: خروج K/Cl و آب پس از تورم / RVI: ورود Na/Cl و آب پس از چروکیدگی",
   "anchor": "RVD = دفع / RVI = جذب",
   "sources": [
    {
     "raw": "Ganong 25th, ch.1",
     "book": "Ganong 25th",
     "chapter": 1
    }
   ],
   "contrast": [],
   "similar": [],
   "children": [],
   "clinical": [
    "اختلال در سلول‌های کلیه و گلبول قرمز"
   ],
   "exception": [],
   "terms": [
    "PY1-T109",
    "PY1-T110"
   ],
   "termsApproved": [
    "PY1-T109",
    "PY1-T110"
   ],
   "termsProposed": [],
   "species": "unspecified",
   "contentHash": "329a78b6",
   "metaHash": "8df3a3b2",
   "rev": 1
  },
  {
   "id": "PY1-048",
   "level": "challenge",
   "section": "مقدمات و فیزیولوژی سلول",
   "sectionIndex": 1,
   "q": "تنظیم pH داخل سلول",
   "a": "NHE (خروج H+ / ورود Na) و AE (خروج HCO3-) — ATP-وابسته",
   "anchor": "NHE = H خارج",
   "sources": [
    {
     "raw": "Guyton 13th, ch.31",
     "book": "Guyton 13th",
     "chapter": 31
    }
   ],
   "contrast": [],
   "similar": [],
   "children": [],
   "clinical": [
    "ایسکمی ← اسیدوز داخل سلولی"
   ],
   "exception": [],
   "terms": [],
   "termsApproved": [],
   "termsProposed": [],
   "species": "unspecified",
   "contentHash": "eff01395",
   "metaHash": "8dfdf8d1",
   "rev": 1,
   "hashAliases": [
    "c5819580"
   ]
  },
  {
   "id": "PY1-049",
   "level": "challenge",
   "section": "مقدمات و فیزیولوژی سلول",
   "sectionIndex": 1,
   "q": "مبدل Na⁺/Ca²⁺ (NCX) و خروج کلسیم از سلول",
   "a": "انتقال ثانویهٔ آنتی‌پورت: ۳Na⁺ به داخل در برابر ۱Ca²⁺ به خارج؛ انرژی از گرادیان Na⁺ تأمین می‌شود؛ مهار پمپ Na-K ← افزایش Na⁺ داخلی ← کاهش خروج Ca²⁺",
   "anchor": "NCX = ۳Na : ۱Ca / آنتی‌پورت",
   "sources": [
    {
     "raw": "Guyton 13th, ch.4",
     "book": "Guyton 13th",
     "chapter": 4
    }
   ],
   "contrast": [
    "سیمپورت (هم‌جهت)"
   ],
   "similar": [],
   "children": [],
   "clinical": [
    "دیگوکسین با مهار پمپ Na-K، Ca²⁺ داخل سلول قلبی را افزایش می‌دهد (اینوتروپ مثبت)"
   ],
   "exception": [],
   "terms": [
    "PY1-T012",
    "PY1-T014",
    "PY1-T015"
   ],
   "termsApproved": [
    "PY1-T012",
    "PY1-T014",
    "PY1-T015"
   ],
   "termsProposed": [],
   "species": "unspecified",
   "contentHash": "ce03ead9",
   "metaHash": "447916b5",
   "rev": 2,
   "hashAliases": [
    "f325ebb0"
   ]
  },
  {
   "id": "PY1-050",
   "level": "challenge",
   "section": "مقدمات و فیزیولوژی سلول",
   "sectionIndex": 1,
   "q": "پایان پیام cAMP و cGMP توسط فسفودی‌استراز (PDE)",
   "a": "PDE ها cAMP/cGMP را به ۵'-AMP/GMP تبدیل و پیام را خاموش می‌کنند؛ مهار PDE باعث افزایش پیام‌رسان می‌شود",
   "anchor": "PDE = تخریب cAMP / cGMP",
   "sources": [
    {
     "raw": "Guyton 13th, ch.75",
     "book": "Guyton 13th",
     "chapter": 75
    },
    {
     "raw": "Cunningham 5th, ch.1",
     "book": "Cunningham 5th",
     "chapter": 1
    }
   ],
   "contrast": [
    "آدنیلات‌سیکلاز (ساخت cAMP)"
   ],
   "similar": [],
   "children": [],
   "clinical": [
    "پیموبندان (مهار PDE3) در نارسایی قلبی سگ؛ تئوفیلین مهار PDE ← گشاد برونش"
   ],
   "exception": [],
   "terms": [
    "PY1-T030",
    "PY1-T137"
   ],
   "termsApproved": [
    "PY1-T030",
    "PY1-T137"
   ],
   "termsProposed": [],
   "species": "unspecified",
   "contentHash": "0db3bad9",
   "metaHash": "72a10d42",
   "rev": 2,
   "hashAliases": [
    "d2211b37"
   ]
  },
  {
   "id": "PY1-051",
   "level": "challenge",
   "section": "مقدمات و فیزیولوژی سلول",
   "sectionIndex": 1,
   "q": "نقش NO و cGMP در پیام‌رسانی",
   "a": "NO از اندوتلیوم ← فعال‌سازی گوانیلات سیکلاز ← افزایش cGMP ← گشاد شدن عروق",
   "anchor": "NO = cGMP",
   "sources": [
    {
     "raw": "Ganong 25th, ch.32",
     "book": "Ganong 25th",
     "chapter": 32
    }
   ],
   "contrast": [],
   "similar": [],
   "children": [],
   "clinical": [
    "نیتروگلیسیرین"
   ],
   "exception": [],
   "terms": [
    "PY1-T137"
   ],
   "termsApproved": [
    "PY1-T137"
   ],
   "termsProposed": [],
   "species": "unspecified",
   "contentHash": "8723143c",
   "metaHash": "6d64ca0b",
   "rev": 1,
   "hashAliases": [
    "22c8201e"
   ]
  },
  {
   "id": "PY1-052",
   "level": "challenge",
   "section": "مقدمات و فیزیولوژی سلول",
   "sectionIndex": 1,
   "q": "نقش کانکسین در اتصال شکافی",
   "a": "۶ کانکسین = یک کانکسون؛ دو کانکسون = منفذ بین سلولی",
   "anchor": "کانکسین = منفذ",
   "sources": [
    {
     "raw": "Cunningham 5th, ch.1",
     "book": "Cunningham 5th",
     "chapter": 1
    }
   ],
   "contrast": [],
   "similar": [],
   "children": [],
   "clinical": [
    "اختلال در اتصال شکافی قلبی ← آریتمی"
   ],
   "exception": [],
   "terms": [
    "PY1-T027",
    "PY1-T121"
   ],
   "termsApproved": [
    "PY1-T027",
    "PY1-T121"
   ],
   "termsProposed": [],
   "species": "unspecified",
   "contentHash": "72342838",
   "metaHash": "37593b36",
   "rev": 1,
   "hashAliases": [
    "98674bc1"
   ]
  },
  {
   "id": "PY1-053",
   "level": "challenge",
   "section": "مقدمات و فیزیولوژی سلول",
   "sectionIndex": 1,
   "q": "نقش کلادین و اکلودین در اتصال محکم",
   "a": "کلادین و اکلودین پروتئین‌های اصلی tight junction — تنظیم نفوذپذیری",
   "anchor": "کلادین = سد",
   "sources": [
    {
     "raw": "Cunningham 5th, ch.1",
     "book": "Cunningham 5th",
     "chapter": 1
    }
   ],
   "contrast": [],
   "similar": [],
   "children": [],
   "clinical": [
    "اختلال سد خونی-مغزی"
   ],
   "exception": [],
   "terms": [
    "PY1-T122"
   ],
   "termsApproved": [
    "PY1-T122"
   ],
   "termsProposed": [],
   "species": "unspecified",
   "contentHash": "5c9e9993",
   "metaHash": "78e3f768",
   "rev": 1
  },
  {
   "id": "PY1-054",
   "level": "challenge",
   "section": "مقدمات و فیزیولوژی سلول",
   "sectionIndex": 1,
   "q": "نقاط کنترل چرخه سلولی",
   "a": "G1/S (p53)، G2/M (Cyclin B/CDK1) — توقف در آسیب DNA",
   "anchor": "p53 = G1/S",
   "sources": [
    {
     "raw": "Ganong 25th, ch.1",
     "book": "Ganong 25th",
     "chapter": 1
    }
   ],
   "contrast": [],
   "similar": [],
   "children": [],
   "clinical": [
    "هدف شیمی‌درمانی در تومورها"
   ],
   "exception": [],
   "terms": [
    "PY1-T140"
   ],
   "termsApproved": [
    "PY1-T140"
   ],
   "termsProposed": [],
   "species": "unspecified",
   "contentHash": "f682ab3e",
   "metaHash": "a8b7d077",
   "rev": 1
  },
  {
   "id": "PY1-055",
   "level": "challenge",
   "section": "مقدمات و فیزیولوژی سلول",
   "sectionIndex": 1,
   "q": "نقش تلومر در پیری سلولی",
   "a": "کوتاه شدن تلومر ← توقف همانندسازی ← پیری سلول",
   "anchor": "تلومر = ساعت پیری",
   "sources": [
    {
     "raw": "Ganong 25th, ch.1",
     "book": "Ganong 25th",
     "chapter": 1
    }
   ],
   "contrast": [],
   "similar": [],
   "children": [],
   "clinical": [
    "تلومراز در سلول‌های توموری"
   ],
   "exception": [],
   "terms": [
    "PY1-T139"
   ],
   "termsApproved": [
    "PY1-T139"
   ],
   "termsProposed": [],
   "species": "unspecified",
   "contentHash": "114b36de",
   "metaHash": "7054f229",
   "rev": 1,
   "hashAliases": [
    "d253aa9a"
   ]
  },
  {
   "id": "PY1-056",
   "level": "challenge",
   "section": "مقدمات و فیزیولوژی سلول",
   "sectionIndex": 1,
   "q": "استرس شبکه آندوپلاسمی و UPR",
   "a": "تجمع پروتئین تاشده ← فعال‌سازی UPR ← توقف ترجمه یا آپوپتوز",
   "anchor": "UPR = پاسخ استرس",
   "sources": [
    {
     "raw": "Ganong 25th, ch.1",
     "book": "Ganong 25th",
     "chapter": 1
    }
   ],
   "contrast": [],
   "similar": [],
   "children": [],
   "clinical": [
    "استرس گرمایی در حمل‌ونقل دام"
   ],
   "exception": [],
   "terms": [
    "PY1-T130",
    "PY1-T138"
   ],
   "termsApproved": [
    "PY1-T130",
    "PY1-T138"
   ],
   "termsProposed": [],
   "species": "unspecified",
   "contentHash": "93f9a788",
   "metaHash": "c3a85847",
   "rev": 1,
   "hashAliases": [
    "e6bd560b"
   ]
  },
  {
   "id": "PY1-057",
   "level": "challenge",
   "section": "مقدمات و فیزیولوژی سلول",
   "sectionIndex": 1,
   "q": "معادلهٔ گلدمن (GHK) و پتانسیل استراحت",
   "a": "پتانسیل غشا میانگین وزنی پتانسیل تعادل یون‌هاست؛ وزن هر یون = نفوذپذیری نسبی آن (K⁺ >> Na⁺) ← RMP نزدیک تعادل K⁺ و برای Cl⁻ نیز لحاظ می‌شود",
   "anchor": "گلدمن = نفوذپذیری × تعادل / K⁺ غالب",
   "sources": [
    {
     "raw": "Guyton 13th, ch.5",
     "book": "Guyton 13th",
     "chapter": 5
    }
   ],
   "contrast": [
    "نرنست (تک‌یونی) / گلدمن (چندیونی)"
   ],
   "similar": [
    "معادلهٔ نرنست (فقط یک یون)"
   ],
   "children": [],
   "clinical": [],
   "exception": [],
   "terms": [
    "PY1-T021",
    "PY1-T022",
    "PY1-T120"
   ],
   "termsApproved": [
    "PY1-T021",
    "PY1-T022",
    "PY1-T120"
   ],
   "termsProposed": [],
   "species": "unspecified",
   "contentHash": "4c675cc4",
   "metaHash": "94082872",
   "rev": 2,
   "hashAliases": [
    "acecac68"
   ]
  },
  {
   "id": "PY1-058",
   "level": "challenge",
   "section": "مقدمات و فیزیولوژی سلول",
   "sectionIndex": 1,
   "q": "فشار اسمزی هر میلی‌اسمول",
   "a": "هر ۱ mOsm/L حدود ۱۹.۳ mmHg فشار اسمزی ایجاد می‌کند",
   "anchor": "۱ mOsm ≈ ۱۹٫۳ mmHg",
   "sources": [
    {
     "raw": "Guyton 13th, ch.4",
     "book": "Guyton 13th",
     "chapter": 4
    },
    {
     "raw": "Guyton 13th, ch.25",
     "book": "Guyton 13th",
     "chapter": 25
    }
   ],
   "contrast": [],
   "similar": [],
   "children": [],
   "clinical": [
    "فشار اسمزی پلاسما ≈ ۵۴۰۰ mmHg؛ تغییر کوچک اسمولاریته حرکت بزرگ آب ایجاد می‌کند"
   ],
   "exception": [],
   "terms": [
    "PY1-T004",
    "PY1-T005",
    "PY1-T106",
    "PY1-T107"
   ],
   "termsApproved": [
    "PY1-T004",
    "PY1-T005",
    "PY1-T106",
    "PY1-T107"
   ],
   "termsProposed": [],
   "species": "unspecified",
   "contentHash": "1a10d2a5",
   "metaHash": "d6b4958a",
   "rev": 2
  },
  {
   "id": "PY1-059",
   "level": "challenge",
   "section": "مقدمات و فیزیولوژی سلول",
   "sectionIndex": 1,
   "q": "اثر دانان (Gibbs-Donnan)",
   "a": "پروتئین‌های غیرنفوذپذیر داخل سلول ← توزیع نابرابر یون‌های نفوذپذیر و تمایل سلول به تورم؛ پمپ Na-K جبران می‌کند",
   "anchor": "دانان = پروتئین داخل ← تورم؛ پمپ جبران",
   "sources": [
    {
     "raw": "Guyton 13th, ch.4",
     "book": "Guyton 13th",
     "chapter": 4
    },
    {
     "raw": "Guyton 13th, ch.16",
     "book": "Guyton 13th",
     "chapter": 16
    }
   ],
   "contrast": [],
   "similar": [],
   "children": [],
   "clinical": [
    "ایسکمی: خرابی پمپ ← تورم سلول"
   ],
   "exception": [],
   "terms": [
    "PY1-T008"
   ],
   "termsApproved": [
    "PY1-T008"
   ],
   "termsProposed": [],
   "species": "unspecified",
   "contentHash": "5e29c93d",
   "metaHash": "2fd4184d",
   "rev": 2,
   "hashAliases": [
    "a466c291"
   ]
  },
  {
   "id": "PY1-060",
   "level": "basic",
   "section": "فیزیولوژی عضله",
   "sectionIndex": 2,
   "q": "ساختار فیبر عضلانی اسکلتی",
   "a": "فیبر عضلانی = سلول چندهسته‌ای استوانه‌ای؛ از رشته‌های موازی میوفیبریل پر شده که هر میوفیبریل زنجیره‌ای از سارکومرهاست؛ غشای آن = سارکولم",
   "anchor": "فیبر = چندهسته‌ای / میوفیبریل = سارکومر",
   "sources": [
    {
     "raw": "Guyton 13th, ch.6",
     "book": "Guyton 13th",
     "chapter": 6
    }
   ],
   "contrast": [
    "عضلهٔ صاف: تک‌هسته‌ای و فاقد سارکومر"
   ],
   "similar": [],
   "children": [
    "میوفیبریل ← سارکومر ← رشتهٔ اکتین و میوزین"
   ],
   "clinical": [],
   "exception": [],
   "terms": [
    "PY1-T031"
   ],
   "termsApproved": [
    "PY1-T031"
   ],
   "termsProposed": [],
   "species": "unspecified",
   "contentHash": "0459aba2",
   "metaHash": "1546610d",
   "rev": 2
  },
  {
   "id": "PY1-061",
   "level": "basic",
   "section": "فیزیولوژی عضله",
   "sectionIndex": 2,
   "q": "نقش سارکومر به‌عنوان واحد انقباضی",
   "a": "بین دو خط Z — شامل اکتین، میوزین، تروپومیوزین، تروپونین",
   "anchor": "سارکومر = واحد",
   "sources": [
    {
     "raw": "Guyton 13th, ch.6",
     "book": "Guyton 13th",
     "chapter": 6
    }
   ],
   "contrast": [],
   "similar": [],
   "children": [],
   "clinical": [],
   "exception": [
    "در عضله صاف، سارکومر وجود ندارد"
   ],
   "terms": [
    "PY1-T031",
    "PY1-T032",
    "PY1-T033",
    "PY1-T141"
   ],
   "termsApproved": [
    "PY1-T031",
    "PY1-T032",
    "PY1-T033",
    "PY1-T141"
   ],
   "termsProposed": [],
   "species": "unspecified",
   "contentHash": "340e1726",
   "metaHash": "04bd2d33",
   "rev": 1
  },
  {
   "id": "PY1-062",
   "level": "basic",
   "section": "فیزیولوژی عضله",
   "sectionIndex": 2,
   "q": "تفاوت رشته نازک و ضخیم",
   "a": "نازک: اکتین + تروپومیوزین + تروپونین / ضخیم: میوزین",
   "anchor": "نازک = اکتین / ضخیم = میوزین",
   "sources": [
    {
     "raw": "Guyton 13th, ch.6",
     "book": "Guyton 13th",
     "chapter": 6
    }
   ],
   "contrast": [],
   "similar": [
    "هر دو در سارکومر"
   ],
   "children": [],
   "clinical": [
    "تروپونین قلبی = نشانگر سکته"
   ],
   "exception": [],
   "terms": [
    "PY1-T032",
    "PY1-T033",
    "PY1-T042"
   ],
   "termsApproved": [
    "PY1-T032",
    "PY1-T033",
    "PY1-T042"
   ],
   "termsProposed": [],
   "species": "unspecified",
   "contentHash": "07056194",
   "metaHash": "0d892d61",
   "rev": 1
  },
  {
   "id": "PY1-063",
   "level": "basic",
   "section": "فیزیولوژی عضله",
   "sectionIndex": 2,
   "q": "نقش تروپومیوزین و تروپونین در انقباض",
   "a": "تروپومیوزین: پوشش اکتین / تروپونین: با اتصال Ca، تروپومیوزین را کنار می‌زند",
   "anchor": "تروپونین = کلید",
   "sources": [
    {
     "raw": "Guyton 13th, ch.6",
     "book": "Guyton 13th",
     "chapter": 6
    }
   ],
   "contrast": [
    "کالمودولین در عضله صاف"
   ],
   "similar": [],
   "children": [
    "TnC",
    "TnI",
    "TnT"
   ],
   "clinical": [
    "تروپونین قلبی = نشانگر سکته"
   ],
   "exception": [],
   "terms": [
    "PY1-T032",
    "PY1-T033"
   ],
   "termsApproved": [
    "PY1-T032",
    "PY1-T033"
   ],
   "termsProposed": [],
   "species": "unspecified",
   "contentHash": "2df2a1fa",
   "metaHash": "c594b933",
   "rev": 1
  },
  {
   "id": "PY1-064",
   "level": "basic",
   "section": "فیزیولوژی عضله",
   "sectionIndex": 2,
   "q": "چرخه پل متقاطع (Cross-bridge cycling)",
   "a": "اتصال سر میوزین به اکتین ← ضربه قدرت (آزاد شدن Pi/ADP) ← اتصال ATP و جدا شدن ← هیدرولیز ATP و آماده شدن مجدد سر میوزین",
   "anchor": "چسبیدن-کشیدن-جدا",
   "sources": [
    {
     "raw": "Guyton 13th, ch.7",
     "book": "Guyton 13th",
     "chapter": 7
    }
   ],
   "contrast": [],
   "similar": [],
   "children": [],
   "clinical": [
    "کمبود ATP = جمود"
   ],
   "exception": [
    "در عضله صاف، Latch mechanism"
   ],
   "terms": [
    "PY1-T043",
    "PY1-T058"
   ],
   "termsApproved": [
    "PY1-T043"
   ],
   "termsProposed": [
    "PY1-T058"
   ],
   "species": "unspecified",
   "contentHash": "ff7c47a8",
   "metaHash": "e09cf751",
   "rev": 1,
   "hashAliases": [
    "aac71303"
   ]
  },
  {
   "id": "PY1-065",
   "level": "basic",
   "section": "فیزیولوژی عضله",
   "sectionIndex": 2,
   "q": "نظریه لغزش رشته‌ها",
   "a": "رشته‌های نازک روی ضخیم می‌لغزند و سارکومر کوتاه می‌شود",
   "anchor": "لغزش = کوتاه شدن",
   "sources": [
    {
     "raw": "Guyton 13th, ch.7",
     "book": "Guyton 13th",
     "chapter": 7
    }
   ],
   "contrast": [],
   "similar": [],
   "children": [],
   "clinical": [
    "کشش بیش‌ازحد = اختلال در همپوشانی"
   ],
   "exception": [
    "در عضله صاف، بدون سارکومر"
   ],
   "terms": [
    "PY1-T031",
    "PY1-T042"
   ],
   "termsApproved": [
    "PY1-T031",
    "PY1-T042"
   ],
   "termsProposed": [],
   "species": "unspecified",
   "contentHash": "9ee49bef",
   "metaHash": "04cf62ef",
   "rev": 1
  },
  {
   "id": "PY1-066",
   "level": "basic",
   "section": "فیزیولوژی عضله",
   "sectionIndex": 2,
   "q": "نقش شبکه سارکوپلاسمی (SR)",
   "a": "ذخیره کلسیم در سلول عضلانی",
   "anchor": "SR = انبار Ca",
   "sources": [
    {
     "raw": "Guyton 13th, ch.7",
     "book": "Guyton 13th",
     "chapter": 7
    }
   ],
   "contrast": [],
   "similar": [],
   "children": [],
   "clinical": [
    "SERCA هدف داروهای قلبی"
   ],
   "exception": [
    "در عضله صاف، SR کمتر است"
   ],
   "terms": [
    "PY1-T038",
    "PY1-T143",
    "PY1-T116"
   ],
   "termsApproved": [
    "PY1-T038",
    "PY1-T143"
   ],
   "termsProposed": [
    "PY1-T116"
   ],
   "species": "unspecified",
   "contentHash": "eedaac1f",
   "metaHash": "5ad4a762",
   "rev": 1
  },
  {
   "id": "PY1-067",
   "level": "basic",
   "section": "فیزیولوژی عضله",
   "sectionIndex": 2,
   "q": "نقش لوله T (T-tubule)",
   "a": "پیام را از سطح به عمق عضله می‌برد",
   "anchor": "T = عمقی",
   "sources": [
    {
     "raw": "Guyton 13th, ch.7",
     "book": "Guyton 13th",
     "chapter": 7
    }
   ],
   "contrast": [],
   "similar": [],
   "children": [],
   "clinical": [
    "DHP receptor در لوله T"
   ],
   "exception": [
    "در عضله صاف، T-tubule کم است"
   ],
   "terms": [
    "PY1-T037",
    "PY1-T142"
   ],
   "termsApproved": [
    "PY1-T037",
    "PY1-T142"
   ],
   "termsProposed": [],
   "species": "unspecified",
   "contentHash": "da7f05ab",
   "metaHash": "c958101a",
   "rev": 1
  },
  {
   "id": "PY1-068",
   "level": "basic",
   "section": "فیزیولوژی عضله",
   "sectionIndex": 2,
   "q": "جفت‌شدگی تحریک-انقباض در عضله اسکلتی",
   "a": "تغییر ولتاژ لوله T ← آزادسازی Ca از SR ← انقباض",
   "anchor": "ولتاژ ← Ca",
   "sources": [
    {
     "raw": "Guyton 13th, ch.7",
     "book": "Guyton 13th",
     "chapter": 7
    }
   ],
   "contrast": [],
   "similar": [],
   "children": [],
   "clinical": [
    "هایپرترمی بدخیم"
   ],
   "exception": [
    "در عضله قلبی، Ca از خارج هم می‌آید"
   ],
   "terms": [
    "PY1-T037",
    "PY1-T038",
    "PY1-T041"
   ],
   "termsApproved": [
    "PY1-T037",
    "PY1-T038",
    "PY1-T041"
   ],
   "termsProposed": [],
   "species": "unspecified",
   "contentHash": "78926506",
   "metaHash": "7224c3f5",
   "rev": 1,
   "hashAliases": [
    "5ba0d97b"
   ]
  },
  {
   "id": "PY1-069",
   "level": "basic",
   "section": "فیزیولوژی عضله",
   "sectionIndex": 2,
   "q": "نقش واحد حرکتی (Motor unit)",
   "a": "یک نورون حرکتی + تمام فیبرهایی که کنترل می‌کند",
   "anchor": "واحد = نورون + فیبر",
   "sources": [
    {
     "raw": "Guyton 13th, ch.6",
     "book": "Guyton 13th",
     "chapter": 6
    }
   ],
   "contrast": [],
   "similar": [],
   "children": [],
   "clinical": [
    "بیماری‌های نورون حرکتی"
   ],
   "exception": [
    "در عضلات ظریف، واحد کوچک (چشم)"
   ],
   "terms": [
    "PY1-T051",
    "PY1-T154",
    "PY1-T181"
   ],
   "termsApproved": [
    "PY1-T051",
    "PY1-T154",
    "PY1-T181"
   ],
   "termsProposed": [],
   "species": "unspecified",
   "contentHash": "aa6d7a3f",
   "metaHash": "67ad29d5",
   "rev": 1
  },
  {
   "id": "PY1-070",
   "level": "basic",
   "section": "فیزیولوژی عضله",
   "sectionIndex": 2,
   "q": "تفاوت فیبر کندانقباض و تندانقباض",
   "a": "کند: مقاوم به خستگی، هوازی (نوع I) / تند: سریع خسته، بی‌هوازی (نوع II)",
   "anchor": "کند = مقاوم / تند = سریع",
   "sources": [
    {
     "raw": "Guyton 13th, ch.6",
     "book": "Guyton 13th",
     "chapter": 6
    }
   ],
   "contrast": [],
   "similar": [],
   "children": [
    "نوع I",
    "IIa",
    "IIb",
    "IIx"
   ],
   "clinical": [
    "عضلات وضعیتی = کند"
   ],
   "exception": [],
   "terms": [
    "PY1-T052",
    "PY1-T053"
   ],
   "termsApproved": [
    "PY1-T052",
    "PY1-T053"
   ],
   "termsProposed": [],
   "species": "unspecified",
   "contentHash": "188abfc1",
   "metaHash": "ef99d3cb",
   "rev": 1
  },
  {
   "id": "PY1-071",
   "level": "basic",
   "section": "فیزیولوژی عضله",
   "sectionIndex": 2,
   "q": "تون عضلانی (Muscle tone)",
   "a": "حالت انقباض خفیف و مداوم عضله در استراحت؛ ناشی از تخلیهٔ پایهٔ نورون‌های حرکتی α که توسط رفلکس کششی و دوک‌ها تنظیم می‌شود؛ قطع عصب ← هیپوتونی",
   "anchor": "تون = فعالیت پایهٔ نورون حرکتی / دوک",
   "sources": [
    {
     "raw": "Guyton 13th, ch.55",
     "book": "Guyton 13th",
     "chapter": 55
    },
    {
     "raw": "Cunningham 5th, ch.9",
     "book": "Cunningham 5th",
     "chapter": 9
    }
   ],
   "contrast": [
    "هیپرتونی (اسپاستیسیته)"
   ],
   "similar": [],
   "children": [],
   "clinical": [
    "ضایعهٔ نورون حرکتی تحتانی (LMN) ← کاهش تون و آتروفی؛ ضایعهٔ UMN ← افزایش تون"
   ],
   "exception": [],
   "terms": [
    "PY1-T054",
    "PY1-T181"
   ],
   "termsApproved": [
    "PY1-T054",
    "PY1-T181"
   ],
   "termsProposed": [],
   "species": "unspecified",
   "contentHash": "b750047e",
   "metaHash": "76210076",
   "rev": 2,
   "hashAliases": [
    "217e1972"
   ]
  },
  {
   "id": "PY1-072",
   "level": "basic",
   "section": "فیزیولوژی عضله",
   "sectionIndex": 2,
   "q": "تفاوت تتانی و تکان عضلانی",
   "a": "تتانی: انقباض پیوسته با تحریک‌های مکرر / تکان: یک انقباض کوتاه",
   "anchor": "تتانی = پیوسته",
   "sources": [
    {
     "raw": "Guyton 13th, ch.6",
     "book": "Guyton 13th",
     "chapter": 6
    }
   ],
   "contrast": [
    "تکان = تنها"
   ],
   "similar": [],
   "children": [
    "تتانی کامل",
    "ناقص"
   ],
   "clinical": [
    "با کزاز (بیماری) اشتباه نشود"
   ],
   "exception": [
    "در عضله قلبی، تتانی ممکن نیست"
   ],
   "terms": [
    "PY1-T048",
    "PY1-T049",
    "PY1-T050"
   ],
   "termsApproved": [
    "PY1-T048",
    "PY1-T049",
    "PY1-T050"
   ],
   "termsProposed": [],
   "species": "unspecified",
   "contentHash": "df1d316d",
   "metaHash": "dee4ee97",
   "rev": 1
  },
  {
   "id": "PY1-073",
   "level": "basic",
   "section": "فیزیولوژی عضله",
   "sectionIndex": 2,
   "q": "تفاوت انقباض کانسنتریک و اکسنتریک",
   "a": "کانسنتریک: عضله کوتاه می‌شود / اکسنتریک: عضله بلند می‌شود (با نیرو)",
   "anchor": "کان = کوتاه / اکس = بلند",
   "sources": [
    {
     "raw": "Guyton 13th, ch.6",
     "book": "Guyton 13th",
     "chapter": 6
    }
   ],
   "contrast": [],
   "similar": [
    "ایزوتونیک"
   ],
   "children": [],
   "clinical": [
    "آسیب اکسنتریک"
   ],
   "exception": [],
   "terms": [
    "PY1-T047",
    "PY1-T151",
    "PY1-T152"
   ],
   "termsApproved": [
    "PY1-T047",
    "PY1-T151",
    "PY1-T152"
   ],
   "termsProposed": [],
   "species": "unspecified",
   "contentHash": "4ab0dd64",
   "metaHash": "7ad48a9b",
   "rev": 1
  },
  {
   "id": "PY1-074",
   "level": "basic",
   "section": "فیزیولوژی عضله",
   "sectionIndex": 2,
   "q": "نقش دوک عضلانی (Muscle spindle)",
   "a": "گیرنده کشش در عضله — حس عمقی",
   "anchor": "دوک = حس کشش",
   "sources": [
    {
     "raw": "Guyton 13th, ch.6",
     "book": "Guyton 13th",
     "chapter": 6
    }
   ],
   "contrast": [
    "گیرنده تاندونی گلژی"
   ],
   "similar": [],
   "children": [],
   "clinical": [
    "رفلکس کششی"
   ],
   "exception": [],
   "terms": [
    "PY1-T054",
    "PY1-T099",
    "PY1-T182"
   ],
   "termsApproved": [
    "PY1-T054",
    "PY1-T099",
    "PY1-T182"
   ],
   "termsProposed": [],
   "species": "unspecified",
   "contentHash": "eb40a046",
   "metaHash": "5bfd073d",
   "rev": 1
  },
  {
   "id": "PY1-075",
   "level": "basic",
   "section": "فیزیولوژی عضله",
   "sectionIndex": 2,
   "q": "نقش گیرنده تاندونی گلژی",
   "a": "کشش تاندون را حس می‌کند و از آسیب جلوگیری می‌کند",
   "anchor": "گلژی = محافظ",
   "sources": [
    {
     "raw": "Guyton 13th, ch.6",
     "book": "Guyton 13th",
     "chapter": 6
    }
   ],
   "contrast": [
    "دوک عضلانی (کشش عضله)"
   ],
   "similar": [],
   "children": [],
   "clinical": [
    "رفلکس معکوس"
   ],
   "exception": [],
   "terms": [
    "PY1-T055"
   ],
   "termsApproved": [
    "PY1-T055"
   ],
   "termsProposed": [],
   "species": "unspecified",
   "contentHash": "2eea3a1d",
   "metaHash": "900e5fbb",
   "rev": 1
  },
  {
   "id": "PY1-076",
   "level": "basic",
   "section": "فیزیولوژی عضله",
   "sectionIndex": 2,
   "q": "نقش نورون حرکتی گاما (γ) در دوک عضلانی",
   "a": "γ-نورون‌ها فیبرهای داخل‌دوکی را عصب‌دهی و هنگام انقباض عضله کشش دوک را حفظ می‌کنند؛ هم‌فعال‌سازی α-γ حساسیت دوک را در طول انقباض نگه می‌دارد",
   "anchor": "γ = تنظیم دوک / هم‌فعالی α-γ",
   "sources": [
    {
     "raw": "Guyton 13th, ch.55",
     "book": "Guyton 13th",
     "chapter": 55
    }
   ],
   "contrast": [
    "نورون حرکتی α (فیبرهای خارج‌دوکی، ایجاد نیرو)"
   ],
   "similar": [],
   "children": [
    "فیبرهای داخل‌دوکی (کیسهٔ هسته‌ای و زنجیرهٔ هسته‌ای)"
   ],
   "clinical": [],
   "exception": [],
   "terms": [
    "PY1-T054",
    "PY1-T157",
    "PY1-T182"
   ],
   "termsApproved": [
    "PY1-T054",
    "PY1-T157",
    "PY1-T182"
   ],
   "termsProposed": [],
   "species": "unspecified",
   "contentHash": "42148a7e",
   "metaHash": "678e0759",
   "rev": 2
  },
  {
   "id": "PY1-077",
   "level": "basic",
   "section": "فیزیولوژی عضله",
   "sectionIndex": 2,
   "q": "مکانیزم انقباض عضله صاف",
   "a": "Ca ← کالمودولین ← فعال شدن MLCK ← فسفریله شدن میوزین ← انقباض",
   "anchor": "Ca-کالمودولین-MLCK",
   "sources": [
    {
     "raw": "Guyton 13th, ch.8",
     "book": "Guyton 13th",
     "chapter": 8
    }
   ],
   "contrast": [
    "مکانیزم عضله اسکلتی"
   ],
   "similar": [],
   "children": [],
   "clinical": [
    "کلسیم بلاکرها"
   ],
   "exception": [
    "در عضله صاف، Latch mechanism"
   ],
   "terms": [
    "PY1-T056",
    "PY1-T057",
    "PY1-T058"
   ],
   "termsApproved": [
    "PY1-T056",
    "PY1-T057"
   ],
   "termsProposed": [
    "PY1-T058"
   ],
   "species": "unspecified",
   "contentHash": "88ce3603",
   "metaHash": "9b6ea04b",
   "rev": 1,
   "hashAliases": [
    "c9b5fe38"
   ]
  },
  {
   "id": "PY1-078",
   "level": "basic",
   "section": "فیزیولوژی عضله",
   "sectionIndex": 2,
   "q": "نقش کلسیم در عضله صاف",
   "a": "از خارج سلول + SR — طولانی‌تر از عضله اسکلتی",
   "anchor": "صاف = کندتر",
   "sources": [
    {
     "raw": "Guyton 13th, ch.8",
     "book": "Guyton 13th",
     "chapter": 8
    }
   ],
   "contrast": [
    "عضله اسکلتی (فقط از SR)"
   ],
   "similar": [
    "عضله قلبی (از هر دو)"
   ],
   "children": [],
   "clinical": [
    "کلسیم بلاکرها"
   ],
   "exception": [
    "در عضله صاف عروق"
   ],
   "terms": [
    "PY1-T038",
    "PY1-T056",
    "PY1-T057"
   ],
   "termsApproved": [
    "PY1-T038",
    "PY1-T056",
    "PY1-T057"
   ],
   "termsProposed": [],
   "species": "unspecified",
   "contentHash": "1c61085a",
   "metaHash": "ce3f085b",
   "rev": 1
  },
  {
   "id": "PY1-079",
   "level": "basic",
   "section": "فیزیولوژی عضله",
   "sectionIndex": 2,
   "q": "تفاوت عضله قلبی با اسکلتی",
   "a": "قلبی: خودکار، سین‌سیشیوم عملکردی، فاز پلاتو، سلول‌های منفرد متصل با دیسک بینابینی / اسکلتی: ارادی، فیبر چندهسته‌ای، بدون پلاتو",
   "anchor": "قلب = خودکار",
   "sources": [
    {
     "raw": "Ganong 25th, ch.3",
     "book": "Ganong 25th",
     "chapter": 3
    }
   ],
   "contrast": [
    "اسکلتی = ارادی"
   ],
   "similar": [
    "عضله صاف در خودکاری"
   ],
   "children": [],
   "clinical": [
    "قلب نمی‌تواند تتانی کند"
   ],
   "exception": [],
   "terms": [],
   "termsApproved": [],
   "termsProposed": [],
   "species": "unspecified",
   "contentHash": "5c168437",
   "metaHash": "57c2c580",
   "rev": 1
  },
  {
   "id": "PY1-080",
   "level": "basic",
   "section": "فیزیولوژی عضله",
   "sectionIndex": 2,
   "q": "علت خستگی عضلانی",
   "a": "تجمع H⁺ و فسفات معدنی + کاهش ATP/کراتین فسفات + اختلال آزادسازی Ca از SR",
   "anchor": "لاکتیک = خستگی",
   "sources": [
    {
     "raw": "Guyton 13th, ch.6",
     "book": "Guyton 13th",
     "chapter": 6
    }
   ],
   "contrast": [],
   "similar": [],
   "children": [],
   "clinical": [
    "در فعالیت شدید"
   ],
   "exception": [
    "در عضله قلبی، خستگی کمتر"
   ],
   "terms": [
    "PY1-T038"
   ],
   "termsApproved": [
    "PY1-T038"
   ],
   "termsProposed": [],
   "species": "unspecified",
   "contentHash": "9c192218",
   "metaHash": "23b0de19",
   "rev": 1
  },
  {
   "id": "PY1-081",
   "level": "basic",
   "section": "فیزیولوژی عضله",
   "sectionIndex": 2,
   "q": "نقش کراتین فسفات در عضله",
   "a": "ذخیره انرژی سریع برای چند ثانیه اول فعالیت شدید",
   "anchor": "کراتین = فوری",
   "sources": [
    {
     "raw": "Guyton 13th, ch.6",
     "book": "Guyton 13th",
     "chapter": 6
    }
   ],
   "contrast": [
    "گلیکولیز (کندتر)"
   ],
   "similar": [
    "ATP"
   ],
   "children": [],
   "clinical": [
    "مکمل ورزشی"
   ],
   "exception": [],
   "terms": [
    "PY1-T156"
   ],
   "termsApproved": [
    "PY1-T156"
   ],
   "termsProposed": [],
   "species": "unspecified",
   "contentHash": "e1d4e794",
   "metaHash": "1bfc6345",
   "rev": 1
  },
  {
   "id": "PY1-082",
   "level": "basic",
   "section": "فیزیولوژی عضله",
   "sectionIndex": 2,
   "q": "علت جمود نعشی (Rigor mortis)",
   "a": "کاهش ATP ← میوزین از اکتین جدا نمی‌شود",
   "anchor": "ATP کم = جمود",
   "sources": [
    {
     "raw": "Guyton 13th, ch.7",
     "book": "Guyton 13th",
     "chapter": 7
    }
   ],
   "contrast": [],
   "similar": [],
   "children": [],
   "clinical": [
    "تعیین زمان مرگ"
   ],
   "exception": [
    "در عضله صاف، Latch"
   ],
   "terms": [],
   "termsApproved": [],
   "termsProposed": [],
   "species": "unspecified",
   "contentHash": "7089ff06",
   "metaHash": "fb7094a3",
   "rev": 1,
   "hashAliases": [
    "3ed4e52a"
   ]
  },
  {
   "id": "PY1-083",
   "level": "basic",
   "section": "فیزیولوژی عضله",
   "sectionIndex": 2,
   "q": "نقش سلول‌های اقماری (Satellite cells) در عضله اسکلتی",
   "a": "بین غشا و بازال لامینا — ترمیم و بازسازی عضله",
   "anchor": "اقماری = ترمیم",
   "sources": [
    {
     "raw": "Ganong 25th, ch.3",
     "book": "Ganong 25th",
     "chapter": 3
    }
   ],
   "contrast": [],
   "similar": [],
   "children": [],
   "clinical": [
    "دیستروفی عضلانی"
   ],
   "exception": [
    "در عضله قلبی، بازسازی ضعیف"
   ],
   "terms": [
    "PY1-T149"
   ],
   "termsApproved": [
    "PY1-T149"
   ],
   "termsProposed": [],
   "species": "unspecified",
   "contentHash": "dbf3738e",
   "metaHash": "57dae03b",
   "rev": 1
  },
  {
   "id": "PY1-084",
   "level": "basic",
   "section": "فیزیولوژی عضله",
   "sectionIndex": 2,
   "q": "نقش استیل‌کولین در صفحه انتهایی حرکتی",
   "a": "ACh به گیرنده نیکوتینیک متصل ← دپلاریزاسیون عضله",
   "anchor": "ACh = تحریک",
   "sources": [
    {
     "raw": "Guyton 13th, ch.7",
     "book": "Guyton 13th",
     "chapter": 7
    }
   ],
   "contrast": [],
   "similar": [],
   "children": [],
   "clinical": [
    "میاستنی گراویس"
   ],
   "exception": [
    "در عضله صاف، اتصالات متغیر"
   ],
   "terms": [
    "PY1-T023",
    "PY1-T034",
    "PY1-T035",
    "PY1-T036"
   ],
   "termsApproved": [
    "PY1-T023",
    "PY1-T034",
    "PY1-T035",
    "PY1-T036"
   ],
   "termsProposed": [],
   "species": "unspecified",
   "contentHash": "e9aed243",
   "metaHash": "74c9ee8a",
   "rev": 1,
   "hashAliases": [
    "b84f6475"
   ]
  },
  {
   "id": "PY1-085",
   "level": "basic",
   "section": "فیزیولوژی عضله",
   "sectionIndex": 2,
   "q": "نقش استیل‌کولین‌استراز (AChE)",
   "a": "آنزیمی که ACh را در شکاف سیناپسی تجزیه می‌کند",
   "anchor": "AChE = تجزیه ACh",
   "sources": [
    {
     "raw": "Guyton 13th, ch.7",
     "book": "Guyton 13th",
     "chapter": 7
    }
   ],
   "contrast": [],
   "similar": [],
   "children": [],
   "clinical": [
    "مهار با ارگانوفسفات"
   ],
   "exception": [
    "در گربه، AChE"
   ],
   "terms": [],
   "termsApproved": [],
   "termsProposed": [],
   "species": "unspecified",
   "contentHash": "d6bbd7d8",
   "metaHash": "fb7094a3",
   "rev": 1
  },
  {
   "id": "PY1-086",
   "level": "basic",
   "section": "فیزیولوژی عضله",
   "sectionIndex": 2,
   "q": "تفاوت گیرنده نیکوتینیک و موکارینیک",
   "a": "نیکوتینیک: کانال یونی (عضله، گانگلیون) / موکارینیک: G-protein (عضله صاف، قلب)",
   "anchor": "نیکوتین = کانال / موکارین = G-protein",
   "sources": [
    {
     "raw": "Ganong 25th, ch.3",
     "book": "Ganong 25th",
     "chapter": 3
    }
   ],
   "contrast": [],
   "similar": [],
   "children": [
    "Nn",
    "Nm",
    "M1-M5"
   ],
   "clinical": [
    "آتروپین = آنتاگونیست موکارینیک"
   ],
   "exception": [
    "در صفحه انتهایی، نیکوتینیک"
   ],
   "terms": [
    "PY1-T028"
   ],
   "termsApproved": [
    "PY1-T028"
   ],
   "termsProposed": [],
   "species": "unspecified",
   "contentHash": "a9e60a05",
   "metaHash": "90b21577",
   "rev": 1
  },
  {
   "id": "PY1-087",
   "level": "basic",
   "section": "فیزیولوژی عضله",
   "sectionIndex": 2,
   "q": "آزادسازی Ca در عضله قلبی",
   "a": "Ca از SR + خارج سلول (Ca-induced Ca release)",
   "anchor": "قلبی = از هر دو",
   "sources": [
    {
     "raw": "Ganong 25th, ch.3",
     "book": "Ganong 25th",
     "chapter": 3
    }
   ],
   "contrast": [
    "اسکلتی (فقط SR)"
   ],
   "similar": [],
   "children": [],
   "clinical": [
    "کلسیم بلاکرها در قلب"
   ],
   "exception": [],
   "terms": [
    "PY1-T038"
   ],
   "termsApproved": [
    "PY1-T038"
   ],
   "termsProposed": [],
   "species": "unspecified",
   "contentHash": "0a022aee",
   "metaHash": "4aa1ec14",
   "rev": 1
  },
  {
   "id": "PY1-088",
   "level": "basic",
   "section": "فیزیولوژی عضله",
   "sectionIndex": 2,
   "q": "نقش Latch mechanism در عضله صاف",
   "a": "انقباض طولانی با مصرف ATP کم — برای حفظ تونوس",
   "anchor": "Latch = تونوس",
   "sources": [
    {
     "raw": "Guyton 13th, ch.8",
     "book": "Guyton 13th",
     "chapter": 8
    }
   ],
   "contrast": [],
   "similar": [],
   "children": [],
   "clinical": [
    "اسپاسم عضله صاف"
   ],
   "exception": [
    "در عضله صاف احشایی"
   ],
   "terms": [
    "PY1-T058"
   ],
   "termsApproved": [
    "PY1-T058"
   ],
   "termsProposed": [],
   "species": "unspecified",
   "contentHash": "efeed7d2",
   "metaHash": "bae1c474",
   "rev": 1
  },
  {
   "id": "PY1-089",
   "level": "basic",
   "section": "فیزیولوژی عضله",
   "sectionIndex": 2,
   "q": "تفاوت عضله صاف تک‌واحدی و چندواحدی",
   "a": "تک‌واحدی: اتصال شکافی، خودکار (روده) / چندواحدی: جدا (عضله صاف چشم)",
   "anchor": "تک‌واحدی = خودکار",
   "sources": [
    {
     "raw": "Guyton 13th, ch.8",
     "book": "Guyton 13th",
     "chapter": 8
    }
   ],
   "contrast": [],
   "similar": [],
   "children": [],
   "clinical": [
    "هماهنگی انقباض روده"
   ],
   "exception": [],
   "terms": [
    "PY1-T027",
    "PY1-T059",
    "PY1-T060"
   ],
   "termsApproved": [
    "PY1-T027",
    "PY1-T059",
    "PY1-T060"
   ],
   "termsProposed": [],
   "species": "unspecified",
   "contentHash": "d0ed117b",
   "metaHash": "80fa98b2",
   "rev": 1
  },
  {
   "id": "PY1-090",
   "level": "basic",
   "section": "فیزیولوژی عضله",
   "sectionIndex": 2,
   "q": "تفاوت هیپرتروفی و هیپرپلازی عضله",
   "a": "هیپرتروفی: افزایش اندازه فیبر (اسکلتی) / هیپرپلازی: افزایش تعداد (صاف رحم)",
   "anchor": "تروفی = اندازه / پلازی = تعداد",
   "sources": [
    {
     "raw": "Ganong 25th, ch.3",
     "book": "Ganong 25th",
     "chapter": 3
    }
   ],
   "contrast": [],
   "similar": [],
   "children": [],
   "clinical": [
    "رحم آبستنی (هیپرپلازی)"
   ],
   "exception": [
    "در عضله اسکلتی بالغ، هیپرپلازی محدود"
   ],
   "terms": [],
   "termsApproved": [],
   "termsProposed": [],
   "species": "unspecified",
   "contentHash": "a79ebe45",
   "metaHash": "fb7094a3",
   "rev": 1
  },
  {
   "id": "PY1-091",
   "level": "basic",
   "section": "فیزیولوژی عضله",
   "sectionIndex": 2,
   "q": "رابطه نیرو-سرعت در عضله",
   "a": "هرچه بار بیشتر، سرعت کوتاه‌شدن کمتر",
   "anchor": "بار ↑ = سرعت ↓",
   "sources": [
    {
     "raw": "Guyton 13th, ch.6",
     "book": "Guyton 13th",
     "chapter": 6
    }
   ],
   "contrast": [],
   "similar": [],
   "children": [],
   "clinical": [
    "تفاوت تمرین قدرتی و سرعتی"
   ],
   "exception": [
    "در عضله قلبی، رابطه متفاوت"
   ],
   "terms": [
    "PY1-T046"
   ],
   "termsApproved": [
    "PY1-T046"
   ],
   "termsProposed": [],
   "species": "unspecified",
   "contentHash": "526052f9",
   "metaHash": "0630f65f",
   "rev": 1
  },
  {
   "id": "PY1-092",
   "level": "basic",
   "section": "فیزیولوژی عضله",
   "sectionIndex": 2,
   "q": "اصل اندازه هِنِمان (Henneman size principle)",
   "a": "واحدهای حرکتی کوچک ابتدا، سپس بزرگ‌ترها",
   "anchor": "کوچک ← بزرگ",
   "sources": [
    {
     "raw": "Guyton 13th, ch.6",
     "book": "Guyton 13th",
     "chapter": 6
    }
   ],
   "contrast": [],
   "similar": [],
   "children": [],
   "clinical": [
    "کنترل تدریجی نیرو"
   ],
   "exception": [
    "در عضلات ظریف، واحد کوچک"
   ],
   "terms": [
    "PY1-T154",
    "PY1-T155"
   ],
   "termsApproved": [
    "PY1-T154",
    "PY1-T155"
   ],
   "termsProposed": [],
   "species": "unspecified",
   "contentHash": "f3a475df",
   "metaHash": "3ec292ae",
   "rev": 1,
   "hashAliases": [
    "c4e3db27"
   ]
  },
  {
   "id": "PY1-093",
   "level": "basic",
   "section": "فیزیولوژی عضله",
   "sectionIndex": 2,
   "q": "نقش نبوین (Nebulin)",
   "a": "پروتئین طویل که طول اکتین را تنظیم می‌کند",
   "anchor": "نبوین = متر اکتین",
   "sources": [
    {
     "raw": "Ganong 25th, ch.3",
     "book": "Ganong 25th",
     "chapter": 3
    }
   ],
   "contrast": [
    "تیتین (برای میوزین)"
   ],
   "similar": [],
   "children": [],
   "clinical": [
    "جهش = میوپاتی"
   ],
   "exception": [
    "در عضله اسکلتی"
   ],
   "terms": [
    "PY1-T144"
   ],
   "termsApproved": [
    "PY1-T144"
   ],
   "termsProposed": [],
   "species": "unspecified",
   "contentHash": "044c6e4d",
   "metaHash": "d323e70c",
   "rev": 1
  },
  {
   "id": "PY1-094",
   "level": "basic",
   "section": "فیزیولوژی عضله",
   "sectionIndex": 2,
   "q": "نقش آلفا-اکتینین",
   "a": "اکتین را به خط Z وصل می‌کند",
   "anchor": "آلفا = چسب خط Z",
   "sources": [
    {
     "raw": "Guyton 13th, ch.6",
     "book": "Guyton 13th",
     "chapter": 6
    }
   ],
   "contrast": [],
   "similar": [
    "دسموزوم در سلول"
   ],
   "children": [],
   "clinical": [
    "استحکام سارکومر"
   ],
   "exception": [
    "در عضله قلبی"
   ],
   "terms": [
    "PY1-T141",
    "PY1-T145"
   ],
   "termsApproved": [
    "PY1-T141",
    "PY1-T145"
   ],
   "termsProposed": [],
   "species": "unspecified",
   "contentHash": "cd980ebc",
   "metaHash": "cdabe5ef",
   "rev": 1
  },
  {
   "id": "PY1-095",
   "level": "basic",
   "section": "فیزیولوژی عضله",
   "sectionIndex": 2,
   "q": "نقش کاوئول‌ها در عضله صاف",
   "a": "فرورفتگی غشا — تجمع کانال‌های Ca و گیرنده‌ها",
   "anchor": "کاوئول = تنظیم",
   "sources": [
    {
     "raw": "Ganong 25th, ch.3",
     "book": "Ganong 25th",
     "chapter": 3
    }
   ],
   "contrast": [],
   "similar": [],
   "children": [],
   "clinical": [
    "تنظیم انقباض عضله صاف"
   ],
   "exception": [
    "در عضله اسکلتی، T-tubule"
   ],
   "terms": [
    "PY1-T148",
    "PY1-T037"
   ],
   "termsApproved": [
    "PY1-T148"
   ],
   "termsProposed": [
    "PY1-T037"
   ],
   "species": "unspecified",
   "contentHash": "cbe18d93",
   "metaHash": "9eb15e2f",
   "rev": 1
  },
  {
   "id": "PY1-096",
   "level": "basic",
   "section": "فیزیولوژی عضله",
   "sectionIndex": 2,
   "q": "نقش CK (کراتین کیناز) در تشخیص",
   "a": "CK-MM (اسکلتی)، CK-MB (قلبی)، CK-BB (مغز)",
   "anchor": "CK = آسیب عضله",
   "sources": [
    {
     "raw": "Ganong 25th, ch.3",
     "book": "Ganong 25th",
     "chapter": 3
    }
   ],
   "contrast": [
    "تروپونین (اختصاصی‌تر قلبی)"
   ],
   "similar": [],
   "children": [],
   "clinical": [
    "رابدومیولیز، سکته"
   ],
   "exception": [],
   "terms": [],
   "termsApproved": [],
   "termsProposed": [],
   "species": "unspecified",
   "contentHash": "4984eb1c",
   "metaHash": "de9c6ede",
   "rev": 1
  },
  {
   "id": "PY1-097",
   "level": "basic",
   "section": "فیزیولوژی عضله",
   "sectionIndex": 2,
   "q": "هیپوکلسمی و عضله — تفاوت گونه‌ای",
   "a": "گاو (تب شیر): فلج شل (کاهش آزادسازی ACh و تون) / سگ و گربه (اکلامپسی): تتانی و لرزش",
   "anchor": "Ca↓: گاو = شل / سگ و گربه = تتانی",
   "sources": [
    {
     "raw": "Guyton 13th, ch.5",
     "book": "Guyton 13th",
     "chapter": 5
    },
    {
     "raw": "Cunningham 5th, ch.34",
     "book": "Cunningham 5th",
     "chapter": 34
    }
   ],
   "contrast": [],
   "similar": [],
   "children": [],
   "clinical": [
    "گاو افتاده پس از زایمان: Ca وریدی آهسته"
   ],
   "exception": [
    "سگ شیرده: اکلامپسی با لرزش و تشنج"
   ],
   "terms": [
    "PY1-T050"
   ],
   "termsApproved": [
    "PY1-T050"
   ],
   "termsProposed": [],
   "species": "unspecified",
   "contentHash": "b1a799eb",
   "metaHash": "e0f2a42e",
   "rev": 2
  },
  {
   "id": "PY1-098",
   "level": "challenge",
   "section": "فیزیولوژی عضله",
   "sectionIndex": 2,
   "q": "نقش DHP receptor در لوله T عضله اسکلتی",
   "a": "گیرنده ولتاژی که به RyR1 متصل می‌شود و آزادسازی Ca را تحریک می‌کند",
   "anchor": "DHP-RyR1 = جفت",
   "sources": [
    {
     "raw": "Ganong 25th, ch.3",
     "book": "Ganong 25th",
     "chapter": 3
    }
   ],
   "contrast": [],
   "similar": [],
   "children": [],
   "clinical": [
    "هدف داروهای فشار خون"
   ],
   "exception": [
    "در عضله قلبی، DHP کانال Ca است"
   ],
   "terms": [
    "PY1-T037",
    "PY1-T039",
    "PY1-T142"
   ],
   "termsApproved": [
    "PY1-T037",
    "PY1-T039",
    "PY1-T142"
   ],
   "termsProposed": [],
   "species": "unspecified",
   "contentHash": "35be76e4",
   "metaHash": "fc559157",
   "rev": 1
  },
  {
   "id": "PY1-099",
   "level": "challenge",
   "section": "فیزیولوژی عضله",
   "sectionIndex": 2,
   "q": "تفاوت ایزوفرم‌های RyR",
   "a": "RyR1: عضله اسکلتی / RyR2: عضله قلبی / RyR3: مغز",
   "anchor": "RyR1 = اسکلتی / RyR2 = قلبی",
   "sources": [
    {
     "raw": "Ganong 25th, ch.3",
     "book": "Ganong 25th",
     "chapter": 3
    }
   ],
   "contrast": [],
   "similar": [],
   "children": [],
   "clinical": [
    "هایپرترمی بدخیم (RyR1)"
   ],
   "exception": [
    "در عضله صاف، IP3 receptor"
   ],
   "terms": [
    "PY1-T040"
   ],
   "termsApproved": [
    "PY1-T040"
   ],
   "termsProposed": [],
   "species": "unspecified",
   "contentHash": "83e1c498",
   "metaHash": "f3729f25",
   "rev": 1
  },
  {
   "id": "PY1-100",
   "level": "challenge",
   "section": "فیزیولوژی عضله",
   "sectionIndex": 2,
   "q": "نقش کالسکوئسترین در شبکهٔ سارکوپلاسمی",
   "a": "پروتئین متصل‌شونده به Ca²⁺ با ظرفیت بالا و میل ترکیبی کم در سیسترن انتهایی SR؛ ذخیرهٔ Ca²⁺ برای آزادسازی سریع از کانال RyR",
   "anchor": "کالسکوئسترین = ذخیرهٔ Ca / سیسترن انتهایی",
   "sources": [
    {
     "raw": "Guyton 13th, ch.7",
     "book": "Guyton 13th",
     "chapter": 7
    },
    {
     "raw": "Cunningham 5th, ch.6",
     "book": "Cunningham 5th",
     "chapter": 6
    }
   ],
   "contrast": [
    "SERCA (بازجذب Ca به SR)"
   ],
   "similar": [],
   "children": [
    "کانال RyR در سیسترن انتهایی"
   ],
   "clinical": [],
   "exception": [],
   "terms": [
    "PY1-T038",
    "PY1-T040",
    "PY1-T143"
   ],
   "termsApproved": [
    "PY1-T038",
    "PY1-T040",
    "PY1-T143"
   ],
   "termsProposed": [],
   "species": "unspecified",
   "contentHash": "f391b6ac",
   "metaHash": "df2d0826",
   "rev": 2
  },
  {
   "id": "PY1-101",
   "level": "challenge",
   "section": "فیزیولوژی عضله",
   "sectionIndex": 2,
   "q": "تفاوت ایزوفرم‌های SERCA",
   "a": "SERCA1: عضله اسکلتی تند / SERCA2a: قلبی / SERCA2b: بافت‌های دیگر",
   "anchor": "SERCA1 = تند / SERCA2a = قلبی",
   "sources": [
    {
     "raw": "Ganong 25th, ch.3",
     "book": "Ganong 25th",
     "chapter": 3
    }
   ],
   "contrast": [],
   "similar": [],
   "children": [],
   "clinical": [
    "SERCA2a هدف درمان نارسایی قلب"
   ],
   "exception": [
    "در عضله صاف، SERCA کمتر"
   ],
   "terms": [
    "PY1-T116"
   ],
   "termsApproved": [
    "PY1-T116"
   ],
   "termsProposed": [],
   "species": "unspecified",
   "contentHash": "b65fe9b4",
   "metaHash": "669af44a",
   "rev": 1
  },
  {
   "id": "PY1-102",
   "level": "challenge",
   "section": "فیزیولوژی عضله",
   "sectionIndex": 2,
   "q": "تفاوت ایزوفرم‌های تروپونین",
   "a": "TnC، TnI، TnT — ایزوفرم قلبی (cTn) اختصاصی‌تر است",
   "anchor": "cTn = قلبی",
   "sources": [
    {
     "raw": "Ganong 25th, ch.3",
     "book": "Ganong 25th",
     "chapter": 3
    }
   ],
   "contrast": [],
   "similar": [],
   "children": [],
   "clinical": [
    "cTnI/cTnT نشانگر انفارکتوس"
   ],
   "exception": [
    "در عضله اسکلتی، TnI متفاوت"
   ],
   "terms": [
    "PY1-T033"
   ],
   "termsApproved": [
    "PY1-T033"
   ],
   "termsProposed": [],
   "species": "unspecified",
   "contentHash": "1ac17b92",
   "metaHash": "1c813eb1",
   "rev": 1
  },
  {
   "id": "PY1-103",
   "level": "challenge",
   "section": "فیزیولوژی عضله",
   "sectionIndex": 2,
   "q": "تفاوت ایزوفرم‌های میوزین (MHC)",
   "a": "MYH1/2/4/7 اسکلتی / MYH6 قلبی — سرعت ATPase متفاوت",
   "anchor": "MYH6 = قلبی",
   "sources": [
    {
     "raw": "Ganong 25th, ch.3",
     "book": "Ganong 25th",
     "chapter": 3
    }
   ],
   "contrast": [],
   "similar": [],
   "children": [],
   "clinical": [
    "تغییر ایزوفرم در نارسایی قلب"
   ],
   "exception": [
    "در عضله صاف، MHC متفاوت"
   ],
   "terms": [
    "PY1-T147"
   ],
   "termsApproved": [
    "PY1-T147"
   ],
   "termsProposed": [],
   "species": "unspecified",
   "contentHash": "2ecc0e07",
   "metaHash": "fe0fb2da",
   "rev": 1
  },
  {
   "id": "PY1-104",
   "level": "challenge",
   "section": "فیزیولوژی عضله",
   "sectionIndex": 2,
   "q": "تغییر نوع فیبر عضلانی با تمرین",
   "a": "تمرین استقامتی ← افزایش نوع I / تمرین قدرتی ← افزایش نوع IIa",
   "anchor": "استقامتی = I / قدرتی = IIa",
   "sources": [
    {
     "raw": "Guyton 13th, ch.6",
     "book": "Guyton 13th",
     "chapter": 6
    }
   ],
   "contrast": [],
   "similar": [],
   "children": [],
   "clinical": [
    "توان‌بخشی عضلانی"
   ],
   "exception": [],
   "terms": [
    "PY1-T052",
    "PY1-T053",
    "PY1-T147",
    "PY1-T150"
   ],
   "termsApproved": [
    "PY1-T052",
    "PY1-T053",
    "PY1-T147",
    "PY1-T150"
   ],
   "termsProposed": [],
   "species": "unspecified",
   "contentHash": "163095e8",
   "metaHash": "a26b6c90",
   "rev": 1,
   "hashAliases": [
    "84d3b711"
   ]
  },
  {
   "id": "PY1-105",
   "level": "challenge",
   "section": "فیزیولوژی عضله",
   "sectionIndex": 2,
   "q": "رسانایی کلر (ClC-1) در عضلهٔ اسکلتی و میوتونی",
   "a": "کانال ClC-1 بخش عمدهٔ رسانایی غشای عضله در استراحت است و پتانسیل را تثبیت می‌کند؛ کاهش آن ← میوتونی (شل‌شدن تأخیری پس از انقباض)",
   "anchor": "ClC-1 = رسانایی Cl⁻ / میوتونی",
   "sources": [
    {
     "raw": "Guyton 13th, ch.5",
     "book": "Guyton 13th",
     "chapter": 5
    },
    {
     "raw": "Cunningham 5th, ch.6",
     "book": "Cunningham 5th",
     "chapter": 6
    }
   ],
   "contrast": [
    "کانال Na⁺ (دپلاریزه‌کننده)"
   ],
   "similar": [],
   "children": [],
   "clinical": [
    "میوتونی مادرزادی در بز میوتونیک (fainting goat) و میکروسنوزر مینیاتوری"
   ],
   "exception": [],
   "terms": [],
   "termsApproved": [],
   "termsProposed": [],
   "species": "unspecified",
   "contentHash": "4f397808",
   "metaHash": "abbddae9",
   "rev": 2,
   "hashAliases": [
    "0c8bd33b"
   ]
  },
  {
   "id": "PY1-106",
   "level": "challenge",
   "section": "فیزیولوژی عضله",
   "sectionIndex": 2,
   "q": "درد عضلانی تأخیری (DOMS)",
   "a": "۲۴-۷۲ ساعت پس از تمرین اکسنتریک — التهاب و آسیب میکروفیبر",
   "anchor": "DOMS = تأخیری",
   "sources": [
    {
     "raw": "Ganong 25th, ch.3",
     "book": "Ganong 25th",
     "chapter": 3
    }
   ],
   "contrast": [],
   "similar": [],
   "children": [],
   "clinical": [],
   "exception": [
    "در اسب، رابدومیولیز"
   ],
   "terms": [
    "PY1-T152"
   ],
   "termsApproved": [
    "PY1-T152"
   ],
   "termsProposed": [],
   "species": "unspecified",
   "contentHash": "06ec127d",
   "metaHash": "3e00d31c",
   "rev": 1
  },
  {
   "id": "PY1-107",
   "level": "challenge",
   "section": "فیزیولوژی عضله",
   "sectionIndex": 2,
   "q": "اساس یونی فاز پلاتو در عضله قلبی",
   "a": "ورود Ca از کانال L-type + کاهش خروج K ← پلاتو و دوره تحریک‌ناپذیری طولانی",
   "anchor": "Ca L-type = پلاتو",
   "sources": [
    {
     "raw": "Ganong 25th, ch.3",
     "book": "Ganong 25th",
     "chapter": 3
    }
   ],
   "contrast": [],
   "similar": [],
   "children": [],
   "clinical": [
    "کلسیم بلاکرها"
   ],
   "exception": [
    "در عضله اسکلتی، پلاتو وجود ندارد"
   ],
   "terms": [],
   "termsApproved": [],
   "termsProposed": [],
   "species": "unspecified",
   "contentHash": "18823bd4",
   "metaHash": "15793a9c",
   "rev": 1,
   "hashAliases": [
    "cd2a9941"
   ]
  },
  {
   "id": "PY1-108",
   "level": "challenge",
   "section": "فیزیولوژی عضله",
   "sectionIndex": 2,
   "q": "نقش فسفریلاسیون زنجیره سبک تنظیمی میوزین (MLC2) در عضله قلبی",
   "a": "فسفریلاسیون MLC2 ← افزایش حساسیت به Ca و قدرت انقباض",
   "anchor": "MLC2 = قدرت",
   "sources": [
    {
     "raw": "Ganong 25th, ch.3",
     "book": "Ganong 25th",
     "chapter": 3
    }
   ],
   "contrast": [],
   "similar": [],
   "children": [],
   "clinical": [
    "هدف درمان نارسایی قلب"
   ],
   "exception": [
    "در عضله صاف، MLCK اصلی است"
   ],
   "terms": [
    "PY1-T057",
    "PY1-T160"
   ],
   "termsApproved": [
    "PY1-T057",
    "PY1-T160"
   ],
   "termsProposed": [],
   "species": "unspecified",
   "contentHash": "76a63397",
   "metaHash": "30300141",
   "rev": 1,
   "hashAliases": [
    "9b87fb00"
   ]
  },
  {
   "id": "PY1-109",
   "level": "challenge",
   "section": "فیزیولوژی عضله",
   "sectionIndex": 2,
   "q": "نقش Rho-kinase در عضله صاف",
   "a": "مهار MLC phosphatase ← انقباض طولانی‌تر",
   "anchor": "Rho = تونیک",
   "sources": [
    {
     "raw": "Ganong 25th, ch.3",
     "book": "Ganong 25th",
     "chapter": 3
    }
   ],
   "contrast": [
    "MLCK (کوتاه‌کننده)"
   ],
   "similar": [],
   "children": [],
   "clinical": [
    "داروهای ضد فشار خون"
   ],
   "exception": [
    "در عضله صاف عروق"
   ],
   "terms": [
    "PY1-T159"
   ],
   "termsApproved": [
    "PY1-T159"
   ],
   "termsProposed": [],
   "species": "unspecified",
   "contentHash": "49e9f890",
   "metaHash": "309592ca",
   "rev": 1,
   "hashAliases": [
    "b9f75442"
   ]
  },
  {
   "id": "PY1-110",
   "level": "challenge",
   "section": "فیزیولوژی عضله",
   "sectionIndex": 2,
   "q": "نقش پروتئین کیناز C در عضله صاف",
   "a": "با فعال شدن، حساسیت به Ca را افزایش می‌دهد (Ca sensitization)",
   "anchor": "PKC = حساس‌تر",
   "sources": [
    {
     "raw": "Ganong 25th, ch.3",
     "book": "Ganong 25th",
     "chapter": 3
    }
   ],
   "contrast": [
    "MLCK"
   ],
   "similar": [],
   "children": [],
   "clinical": [
    "اسپاسم عروق"
   ],
   "exception": [],
   "terms": [
    "PY1-T134",
    "PY1-T136"
   ],
   "termsApproved": [
    "PY1-T134",
    "PY1-T136"
   ],
   "termsProposed": [],
   "species": "unspecified",
   "contentHash": "ad9d0ef4",
   "metaHash": "f8f6ee56",
   "rev": 1
  },
  {
   "id": "PY1-111",
   "level": "challenge",
   "section": "فیزیولوژی عضله",
   "sectionIndex": 2,
   "q": "نقش اتصال شکافی در عضله صاف تک‌واحدی",
   "a": "انتقال الکتریکی بین سلول‌ها ← انقباض هماهنگ",
   "anchor": "شکافی = هماهنگ",
   "sources": [
    {
     "raw": "Guyton 13th, ch.8",
     "book": "Guyton 13th",
     "chapter": 8
    }
   ],
   "contrast": [],
   "similar": [],
   "children": [],
   "clinical": [
    "هماهنگی انقباض روده"
   ],
   "exception": [
    "در عضله صاف چندواحدی، اتصال کم"
   ],
   "terms": [
    "PY1-T027",
    "PY1-T059"
   ],
   "termsApproved": [
    "PY1-T027",
    "PY1-T059"
   ],
   "termsProposed": [],
   "species": "unspecified",
   "contentHash": "b0db6c62",
   "metaHash": "b4aa7966",
   "rev": 1,
   "hashAliases": [
    "f952b5ca"
   ]
  },
  {
   "id": "PY1-112",
   "level": "challenge",
   "section": "فیزیولوژی عضله",
   "sectionIndex": 2,
   "q": "نقش Myosin light chain phosphatase (MLCP)",
   "a": "فسفات میوزین را برمی‌دارد ← شل شدن؛ مهار آن = انقباض پایدار",
   "anchor": "MLCP = شل",
   "sources": [
    {
     "raw": "Ganong 25th, ch.3",
     "book": "Ganong 25th",
     "chapter": 3
    }
   ],
   "contrast": [
    "MLCK"
   ],
   "similar": [],
   "children": [],
   "clinical": [
    "تونوس عضله صاف"
   ],
   "exception": [
    "در عضله صاف، Latch"
   ],
   "terms": [
    "PY1-T160"
   ],
   "termsApproved": [
    "PY1-T160"
   ],
   "termsProposed": [],
   "species": "unspecified",
   "contentHash": "31795167",
   "metaHash": "f3eedad0",
   "rev": 1,
   "hashAliases": [
    "845c9111"
   ]
  },
  {
   "id": "PY1-113",
   "level": "challenge",
   "section": "فیزیولوژی عضله",
   "sectionIndex": 2,
   "q": "نقش تیتین (Titin) در سارکومر",
   "a": "پروتئین الاستیک که سارکومر را در حالت کشیده نگه می‌دارد",
   "anchor": "تیتین = فنر",
   "sources": [
    {
     "raw": "Ganong 25th, ch.3",
     "book": "Ganong 25th",
     "chapter": 3
    }
   ],
   "contrast": [
    "کلاژن (سختی)"
   ],
   "similar": [],
   "children": [],
   "clinical": [
    "جهش = کاردیومیوپاتی"
   ],
   "exception": [
    "بزرگ‌ترین پروتئین بدن"
   ],
   "terms": [
    "PY1-T031",
    "PY1-T044"
   ],
   "termsApproved": [
    "PY1-T031",
    "PY1-T044"
   ],
   "termsProposed": [],
   "species": "unspecified",
   "contentHash": "7afe0e36",
   "metaHash": "0dd3eaa5",
   "rev": 1
  },
  {
   "id": "PY1-114",
   "level": "challenge",
   "section": "فیزیولوژی عضله",
   "sectionIndex": 2,
   "q": "نقش دیستروفین (Dystrophin)",
   "a": "اتصال اسکلت داخلی به غشا — محافظت در برابر کشش",
   "anchor": "دیستروفین = محافظ عضله",
   "sources": [
    {
     "raw": "Ganong 25th, ch.3",
     "book": "Ganong 25th",
     "chapter": 3
    }
   ],
   "contrast": [],
   "similar": [
    "اسپکترین در گلبول قرمز"
   ],
   "children": [],
   "clinical": [
    "دیستروفی عضلانی دوشن"
   ],
   "exception": [
    "در سگ Golden Retriever هم دیده می‌شود"
   ],
   "terms": [
    "PY1-T146"
   ],
   "termsApproved": [
    "PY1-T146"
   ],
   "termsProposed": [],
   "species": "unspecified",
   "contentHash": "a36e18b6",
   "metaHash": "770cc7ec",
   "rev": 1
  },
  {
   "id": "PY1-115",
   "level": "challenge",
   "section": "فیزیولوژی عضله",
   "sectionIndex": 2,
   "q": "تفاوت فیبرهای داخل دوک عضلانی",
   "a": "Nuclear bag: حس سرعت کشش / Nuclear chain: حس طول",
   "anchor": "bag = سرعت / chain = طول",
   "sources": [
    {
     "raw": "Ganong 25th, ch.3",
     "book": "Ganong 25th",
     "chapter": 3
    }
   ],
   "contrast": [],
   "similar": [],
   "children": [],
   "clinical": [
    "رفلکس کششی"
   ],
   "exception": [],
   "terms": [
    "PY1-T054",
    "PY1-T157",
    "PY1-T158",
    "PY1-T182"
   ],
   "termsApproved": [
    "PY1-T054",
    "PY1-T157",
    "PY1-T158",
    "PY1-T182"
   ],
   "termsProposed": [],
   "species": "unspecified",
   "contentHash": "c535275f",
   "metaHash": "e0e2a13e",
   "rev": 1
  },
  {
   "id": "PY1-116",
   "level": "challenge",
   "section": "فیزیولوژی عضله",
   "sectionIndex": 2,
   "q": "تفاوت ایزوفرم‌های LDH در عضله",
   "a": "LDH-5 در عضله اسکلتی / LDH-1 در عضله قلبی",
   "anchor": "LDH-5 = اسکلتی",
   "sources": [
    {
     "raw": "Ganong 25th, ch.3",
     "book": "Ganong 25th",
     "chapter": 3
    }
   ],
   "contrast": [
    "CK-MB در قلب"
   ],
   "similar": [],
   "children": [],
   "clinical": [
    "تشخیص آسیب عضلانی"
   ],
   "exception": [],
   "terms": [],
   "termsApproved": [],
   "termsProposed": [],
   "species": "unspecified",
   "contentHash": "ebfe05e7",
   "metaHash": "3e2a7e3b",
   "rev": 1
  },
  {
   "id": "PY1-117",
   "level": "challenge",
   "section": "فیزیولوژی عضله",
   "sectionIndex": 2,
   "q": "سیستم‌های انرژی عضله",
   "a": "فسفاژن (ثانیه) ← گلیکولیز (دقیقه) ← اکسیداتیو (طولانی)",
   "anchor": "فسفاژن = فوری",
   "sources": [
    {
     "raw": "Guyton 13th, ch.6",
     "book": "Guyton 13th",
     "chapter": 6
    }
   ],
   "contrast": [],
   "similar": [],
   "children": [],
   "clinical": [
    "خستگی در فعالیت شدید"
   ],
   "exception": [
    "در عضله قلبی، هوازی غالب"
   ],
   "terms": [
    "PY1-T156"
   ],
   "termsApproved": [
    "PY1-T156"
   ],
   "termsProposed": [],
   "species": "unspecified",
   "contentHash": "e76bcfee",
   "metaHash": "cd11b16d",
   "rev": 1,
   "hashAliases": [
    "2349d192"
   ]
  },
  {
   "id": "PY1-118",
   "level": "challenge",
   "section": "فیزیولوژی عضله",
   "sectionIndex": 2,
   "q": "ترکیب فیبرهای عضله در نژادهای ورزشی",
   "a": "اسب Quarter و Greyhound: غلبه فیبر تند نوع IIx/IIa؛ اسب استقامتی: نوع I و IIa بیشتر",
   "anchor": "سرعتی = II / استقامتی = I",
   "sources": [
    {
     "raw": "Ganong 25th, ch.5",
     "book": "Ganong 25th",
     "chapter": 5
    },
    {
     "raw": "Cunningham 5th, ch.6",
     "book": "Cunningham 5th",
     "chapter": 6
    }
   ],
   "contrast": [],
   "similar": [],
   "children": [],
   "clinical": [
    "بیوپسی عضله برای ارزیابی توان ورزشی"
   ],
   "exception": [],
   "terms": [
    "PY1-T052",
    "PY1-T053",
    "PY1-T150"
   ],
   "termsApproved": [
    "PY1-T052",
    "PY1-T053",
    "PY1-T150"
   ],
   "termsProposed": [],
   "species": "unspecified",
   "contentHash": "e9b61fa2",
   "metaHash": "1b592aad",
   "rev": 2
  },
  {
   "id": "PY1-119",
   "level": "challenge",
   "section": "فیزیولوژی عضله",
   "sectionIndex": 2,
   "q": "طول بهینه سارکومر",
   "a": "تنش حداکثر در طول سارکومر ≈ ۲.۰-۲.۲ میکرومتر؛ کوتاه‌تر یا کشیده‌تر ← تنش کمتر",
   "anchor": "سارکومر بهینه ≈ ۲٫۱ µm",
   "sources": [
    {
     "raw": "Guyton 13th, ch.6",
     "book": "Guyton 13th",
     "chapter": 6
    }
   ],
   "contrast": [],
   "similar": [],
   "children": [],
   "clinical": [
    "قلب: کشش بیش‌ازحد (اتساع) خارج از ناحیه بهینه"
   ],
   "exception": [],
   "terms": [
    "PY1-T031",
    "PY1-T045"
   ],
   "termsApproved": [
    "PY1-T031",
    "PY1-T045"
   ],
   "termsProposed": [],
   "species": "unspecified",
   "contentHash": "61a4467f",
   "metaHash": "f01e797c",
   "rev": 2,
   "hashAliases": [
    "d52b7d0d"
   ]
  },
  {
   "id": "PY1-120",
   "level": "basic",
   "section": "فیزیولوژی اعصاب",
   "sectionIndex": 3,
   "q": "پتانسیل استراحت غشا",
   "a": "حدود -۷۰mV (داخل منفی)؛ در عضله قلبی حدود -۹۰mV",
   "anchor": "-۷۰ = پتانسیل استراحت",
   "sources": [
    {
     "raw": "Guyton 13th, ch.5",
     "book": "Guyton 13th",
     "chapter": 5
    }
   ],
   "contrast": [
    "پتانسیل عمل"
   ],
   "similar": [],
   "children": [],
   "clinical": [
    "هایپرکالمی ← دپلاریزاسیون"
   ],
   "exception": [],
   "terms": [
    "PY1-T022",
    "PY1-T120"
   ],
   "termsApproved": [
    "PY1-T022",
    "PY1-T120"
   ],
   "termsProposed": [],
   "species": "unspecified",
   "contentHash": "00534037",
   "metaHash": "92060565",
   "rev": 1,
   "hashAliases": [
    "cda99273"
   ]
  },
  {
   "id": "PY1-121",
   "level": "basic",
   "section": "فیزیولوژی اعصاب",
   "sectionIndex": 3,
   "q": "اثر غلظت K⁺ خارج‌سلولی بر پتانسیل استراحت",
   "a": "افزایش K⁺ خارج‌سلولی ← کاهش گرادیان ← دپلاریزاسیون و غیرفعال‌شدن کانال Na⁺ / کاهش K⁺ خارج‌سلولی ← هیپرپلاریزاسیون و کاهش تحریک‌پذیری",
   "anchor": "هیپرکالمی = دپلاریزه / هیپوکالمی = هیپرپلاریزه",
   "sources": [
    {
     "raw": "Guyton 13th, ch.5",
     "book": "Guyton 13th",
     "chapter": 5
    }
   ],
   "contrast": [
    "هیپرکالمی (دپلاریزاسیون) / هیپوکالمی (هیپرپلاریزاسیون)"
   ],
   "similar": [],
   "children": [],
   "clinical": [
    "ضعف عضلانی و گردن‌افتادگی در پلی‌میوپاتی هیپوکالمیک گربه"
   ],
   "exception": [],
   "terms": [
    "PY1-T022",
    "PY1-T023",
    "PY1-T025"
   ],
   "termsApproved": [
    "PY1-T022",
    "PY1-T023",
    "PY1-T025"
   ],
   "termsProposed": [],
   "species": "unspecified",
   "contentHash": "04c44055",
   "metaHash": "626ed398",
   "rev": 2,
   "hashAliases": [
    "0e17bd75"
   ]
  },
  {
   "id": "PY1-122",
   "level": "basic",
   "section": "فیزیولوژی اعصاب",
   "sectionIndex": 3,
   "q": "پتانسیل عمل (Action potential)",
   "a": "موج الکتریکی خودتقویت‌شونده در غشای تحریک‌پذیر",
   "anchor": "پتانسیل = موج",
   "sources": [
    {
     "raw": "Guyton 13th, ch.5",
     "book": "Guyton 13th",
     "chapter": 5
    }
   ],
   "contrast": [
    "پتانسیل استراحت"
   ],
   "similar": [],
   "children": [
    "دپلاریزاسیون",
    "ریپلاریزاسیون"
   ],
   "clinical": [
    "داروهای ضدآریتمی"
   ],
   "exception": [],
   "terms": [
    "PY1-T026"
   ],
   "termsApproved": [
    "PY1-T026"
   ],
   "termsProposed": [],
   "species": "unspecified",
   "contentHash": "9e83fd5f",
   "metaHash": "1671380b",
   "rev": 1
  },
  {
   "id": "PY1-123",
   "level": "basic",
   "section": "فیزیولوژی اعصاب",
   "sectionIndex": 3,
   "q": "تفاوت دپلاریزاسیون و ریپلاریزاسیون",
   "a": "دپلاریزاسیون: ورود Na ← کاهش بار منفی / ریپلاریزاسیون: خروج K ← برگشت",
   "anchor": "Na = دپلاریزاسیون / K = ریپلاریزاسیون",
   "sources": [
    {
     "raw": "Guyton 13th, ch.5",
     "book": "Guyton 13th",
     "chapter": 5
    }
   ],
   "contrast": [],
   "similar": [],
   "children": [],
   "clinical": [
    "اختلال کانال Na یا K = آریتمی"
   ],
   "exception": [],
   "terms": [
    "PY1-T023",
    "PY1-T024"
   ],
   "termsApproved": [
    "PY1-T023",
    "PY1-T024"
   ],
   "termsProposed": [],
   "species": "unspecified",
   "contentHash": "d6ef5590",
   "metaHash": "b379bf34",
   "rev": 1,
   "hashAliases": [
    "45da018e"
   ]
  },
  {
   "id": "PY1-124",
   "level": "basic",
   "section": "فیزیولوژی اعصاب",
   "sectionIndex": 3,
   "q": "آستانه (Threshold)",
   "a": "حداقل دپلاریزاسیون لازم برای پتانسیل عمل (حدود -۵۵mV)",
   "anchor": "آستانه = مرز",
   "sources": [
    {
     "raw": "Guyton 13th, ch.5",
     "book": "Guyton 13th",
     "chapter": 5
    }
   ],
   "contrast": [],
   "similar": [],
   "children": [],
   "clinical": [
    "کاهش آستانه = تحریک‌پذیری بالا"
   ],
   "exception": [],
   "terms": [
    "PY1-T023",
    "PY1-T026",
    "PY1-T061",
    "PY1-T162"
   ],
   "termsApproved": [
    "PY1-T023",
    "PY1-T026",
    "PY1-T061",
    "PY1-T162"
   ],
   "termsProposed": [],
   "species": "unspecified",
   "contentHash": "ace7566b",
   "metaHash": "842479c6",
   "rev": 1
  },
  {
   "id": "PY1-125",
   "level": "basic",
   "section": "فیزیولوژی اعصاب",
   "sectionIndex": 3,
   "q": "قانون همه یا هیچ (All-or-none)",
   "a": "پتانسیل عمل یا کامل ایجاد می‌شود یا اصلاً نه",
   "anchor": "همه یا هیچ",
   "sources": [
    {
     "raw": "Guyton 13th, ch.5",
     "book": "Guyton 13th",
     "chapter": 5
    }
   ],
   "contrast": [
    "پتانسیل‌های تدریجی (Graded)"
   ],
   "similar": [],
   "children": [],
   "clinical": [
    "پتانسیل تدریجی در سیناپس"
   ],
   "exception": [],
   "terms": [
    "PY1-T026",
    "PY1-T062"
   ],
   "termsApproved": [
    "PY1-T026",
    "PY1-T062"
   ],
   "termsProposed": [],
   "species": "unspecified",
   "contentHash": "5e3f1540",
   "metaHash": "ed244614",
   "rev": 1
  },
  {
   "id": "PY1-126",
   "level": "basic",
   "section": "فیزیولوژی اعصاب",
   "sectionIndex": 3,
   "q": "تفاوت دوره تحریک‌ناپذیری مطلق و نسبی",
   "a": "مطلق: هیچ محرکی پتانسیل جدید نمی‌سازد / نسبی: فقط محرک قوی‌تر",
   "anchor": "مطلق = هیچ / نسبی = قوی‌تر",
   "sources": [
    {
     "raw": "Guyton 13th, ch.5",
     "book": "Guyton 13th",
     "chapter": 5
    }
   ],
   "contrast": [],
   "similar": [],
   "children": [],
   "clinical": [
    "دوره طولانی در عضله قلبی = ضدتتانی"
   ],
   "exception": [],
   "terms": [
    "PY1-T062",
    "PY1-T067",
    "PY1-T068"
   ],
   "termsApproved": [
    "PY1-T062",
    "PY1-T067",
    "PY1-T068"
   ],
   "termsProposed": [],
   "species": "unspecified",
   "contentHash": "d1527abb",
   "metaHash": "a5f67834",
   "rev": 1
  },
  {
   "id": "PY1-127",
   "level": "basic",
   "section": "فیزیولوژی اعصاب",
   "sectionIndex": 3,
   "q": "نقش غلاف میلین",
   "a": "عایق آکسون — افزایش سرعت هدایت و کاهش مصرف انرژی",
   "anchor": "میلین = عایق",
   "sources": [
    {
     "raw": "Guyton 13th, ch.5",
     "book": "Guyton 13th",
     "chapter": 5
    }
   ],
   "contrast": [
    "آکسون بدون میلین"
   ],
   "similar": [],
   "children": [],
   "clinical": [
    "دمیلیناسیون = کاهش سرعت"
   ],
   "exception": [
    "در CNS میلین از الیگودندروسیت است"
   ],
   "terms": [
    "PY1-T069",
    "PY1-T161"
   ],
   "termsApproved": [
    "PY1-T069",
    "PY1-T161"
   ],
   "termsProposed": [],
   "species": "unspecified",
   "contentHash": "4c9496ab",
   "metaHash": "1bce841c",
   "rev": 1
  },
  {
   "id": "PY1-128",
   "level": "basic",
   "section": "فیزیولوژی اعصاب",
   "sectionIndex": 3,
   "q": "هدایت جهشی (Saltatory conduction)",
   "a": "پرش پیام از یک گره رانویه به گره بعدی — سرعت بالا",
   "anchor": "سالت = پرش",
   "sources": [
    {
     "raw": "Ganong 25th, ch.4",
     "book": "Ganong 25th",
     "chapter": 4
    }
   ],
   "contrast": [
    "هدایت پیوسته"
   ],
   "similar": [],
   "children": [],
   "clinical": [
    "دمیلیناسیون = هدایت پیوسته و کند"
   ],
   "exception": [],
   "terms": [
    "PY1-T069",
    "PY1-T070"
   ],
   "termsApproved": [
    "PY1-T069",
    "PY1-T070"
   ],
   "termsProposed": [],
   "species": "unspecified",
   "contentHash": "f3f1e1e7",
   "metaHash": "292e6d54",
   "rev": 1
  },
  {
   "id": "PY1-129",
   "level": "basic",
   "section": "فیزیولوژی اعصاب",
   "sectionIndex": 3,
   "q": "گره رانویه (Node of Ranvier)",
   "a": "فاصله بین بخش‌های میلین — تمرکز کانال‌های Na ولتاژی",
   "anchor": "گره = فاصله Na",
   "sources": [
    {
     "raw": "Guyton 13th, ch.5",
     "book": "Guyton 13th",
     "chapter": 5
    }
   ],
   "contrast": [],
   "similar": [],
   "children": [],
   "clinical": [
    "هدف آسیب ایمنی در GBS"
   ],
   "exception": [],
   "terms": [
    "PY1-T070"
   ],
   "termsApproved": [
    "PY1-T070"
   ],
   "termsProposed": [],
   "species": "unspecified",
   "contentHash": "8b6d0af3",
   "metaHash": "458f6db5",
   "rev": 1
  },
  {
   "id": "PY1-130",
   "level": "basic",
   "section": "فیزیولوژی اعصاب",
   "sectionIndex": 3,
   "q": "تفاوت سیناپس شیمیایی و الکتریکی",
   "a": "شیمیایی: با ناقل و تأخیر / الکتریکی: اتصال شکافی، مستقیم و سریع",
   "anchor": "شیمیایی = ناقل / الکتریکی = مستقیم",
   "sources": [
    {
     "raw": "Ganong 25th, ch.4",
     "book": "Ganong 25th",
     "chapter": 4
    }
   ],
   "contrast": [],
   "similar": [],
   "children": [],
   "clinical": [
    "اتصال شکافی در عضله قلبی"
   ],
   "exception": [],
   "terms": [
    "PY1-T027",
    "PY1-T071",
    "PY1-T072",
    "PY1-T174"
   ],
   "termsApproved": [
    "PY1-T027",
    "PY1-T071",
    "PY1-T072",
    "PY1-T174"
   ],
   "termsProposed": [],
   "species": "unspecified",
   "contentHash": "3d57b590",
   "metaHash": "27ed682c",
   "rev": 1
  },
  {
   "id": "PY1-131",
   "level": "basic",
   "section": "فیزیولوژی اعصاب",
   "sectionIndex": 3,
   "q": "نقش شکاف سیناپسی",
   "a": "فاصله ۲۰-۴۰ نانومتر بین پایانه پیش‌سیناپسی و غشای پس‌سیناپسی",
   "anchor": "شکاف = فاصله کوچک",
   "sources": [
    {
     "raw": "Guyton 13th, ch.45",
     "book": "Guyton 13th",
     "chapter": 45
    }
   ],
   "contrast": [],
   "similar": [],
   "children": [],
   "clinical": [
    "تجزیه ناقل در شکاف (AChE)"
   ],
   "exception": [],
   "terms": [
    "PY1-T071"
   ],
   "termsApproved": [
    "PY1-T071"
   ],
   "termsProposed": [],
   "species": "unspecified",
   "contentHash": "6728c07b",
   "metaHash": "7f75412e",
   "rev": 1
  },
  {
   "id": "PY1-132",
   "level": "basic",
   "section": "فیزیولوژی اعصاب",
   "sectionIndex": 3,
   "q": "نقش انتقال‌دهنده عصبی (Neurotransmitter)",
   "a": "ماده شیمیایی آزادشده از پایانه که پاسخ پس‌سیناپسی ایجاد می‌کند",
   "anchor": "ناقل = پیام‌بر",
   "sources": [
    {
     "raw": "Guyton 13th, ch.45",
     "book": "Guyton 13th",
     "chapter": 45
    }
   ],
   "contrast": [
    "هورمون (دوربرد)"
   ],
   "similar": [],
   "children": [
    "ACh",
    "نوراپی‌نفرین",
    "دوپامین",
    "GABA",
    "گلوتامات"
   ],
   "clinical": [
    "هدف داروهای روان‌پزشکی"
   ],
   "exception": [],
   "terms": [
    "PY1-T071"
   ],
   "termsApproved": [
    "PY1-T071"
   ],
   "termsProposed": [],
   "species": "unspecified",
   "contentHash": "a84348c3",
   "metaHash": "4139743d",
   "rev": 1
  },
  {
   "id": "PY1-133",
   "level": "basic",
   "section": "فیزیولوژی اعصاب",
   "sectionIndex": 3,
   "q": "نقش استیل‌کولین (ACh)",
   "a": "ناقل تحریکی در صفحه انتهایی حرکتی و گانگلیون خودکار",
   "anchor": "ACh = تحریکی",
   "sources": [
    {
     "raw": "Guyton 13th, ch.45",
     "book": "Guyton 13th",
     "chapter": 45
    }
   ],
   "contrast": [
    "GABA (مهاری)"
   ],
   "similar": [],
   "children": [],
   "clinical": [
    "میاستنی گراویس"
   ],
   "exception": [
    "در بعضی سیناپس‌های خودکار مهاری هم هست"
   ],
   "terms": [
    "PY1-T035"
   ],
   "termsApproved": [
    "PY1-T035"
   ],
   "termsProposed": [],
   "species": "unspecified",
   "contentHash": "fbb795e6",
   "metaHash": "94bbe269",
   "rev": 1
  },
  {
   "id": "PY1-134",
   "level": "basic",
   "section": "فیزیولوژی اعصاب",
   "sectionIndex": 3,
   "q": "تفاوت EPSP و IPSP",
   "a": "EPSP: دپلاریزاسیون کوچک (تحریکی) / IPSP: هایپرپلاریزاسیون (مهاری)",
   "anchor": "EPSP = تحریکی / IPSP = مهاری",
   "sources": [
    {
     "raw": "Guyton 13th, ch.45",
     "book": "Guyton 13th",
     "chapter": 45
    }
   ],
   "contrast": [],
   "similar": [],
   "children": [],
   "clinical": [
    "بنزودیازپین‌ها با GABA سبب IPSP می‌شوند"
   ],
   "exception": [],
   "terms": [
    "PY1-T023",
    "PY1-T025",
    "PY1-T063",
    "PY1-T077",
    "PY1-T078",
    "PY1-T082"
   ],
   "termsApproved": [
    "PY1-T023",
    "PY1-T025",
    "PY1-T063",
    "PY1-T077",
    "PY1-T078",
    "PY1-T082"
   ],
   "termsProposed": [],
   "species": "unspecified",
   "contentHash": "9c52a724",
   "metaHash": "06d3cda7",
   "rev": 1
  },
  {
   "id": "PY1-135",
   "level": "basic",
   "section": "فیزیولوژی اعصاب",
   "sectionIndex": 3,
   "q": "تفاوت جمع‌بندی مکانی و زمانی",
   "a": "مکانی: جمع EPSPها از نقاط مختلف / زمانی: جمع EPSPهای پشت سر هم",
   "anchor": "مکانی = فضا / زمانی = زمان",
   "sources": [
    {
     "raw": "Guyton 13th, ch.45",
     "book": "Guyton 13th",
     "chapter": 45
    }
   ],
   "contrast": [],
   "similar": [],
   "children": [],
   "clinical": [
    "جمع‌بندی برای رسیدن به آستانه لازم است"
   ],
   "exception": [],
   "terms": [
    "PY1-T077",
    "PY1-T079",
    "PY1-T080"
   ],
   "termsApproved": [
    "PY1-T077",
    "PY1-T079",
    "PY1-T080"
   ],
   "termsProposed": [],
   "species": "unspecified",
   "contentHash": "9088aab9",
   "metaHash": "c7fc4980",
   "rev": 1
  },
  {
   "id": "PY1-136",
   "level": "basic",
   "section": "فیزیولوژی اعصاب",
   "sectionIndex": 3,
   "q": "نقش صفحه انتهایی حرکتی",
   "a": "تماس آکسون حرکتی با فیبر عضلانی — انتقال ACh",
   "anchor": "صفحه = اتصال",
   "sources": [
    {
     "raw": "Ganong 25th, ch.4",
     "book": "Ganong 25th",
     "chapter": 4
    }
   ],
   "contrast": [],
   "similar": [],
   "children": [],
   "clinical": [
    "میاستنی گراویس (کاهش گیرنده ACh)"
   ],
   "exception": [
    "در عضله صاف اتصالات متغیر است"
   ],
   "terms": [
    "PY1-T034",
    "PY1-T035",
    "PY1-T036"
   ],
   "termsApproved": [
    "PY1-T034",
    "PY1-T035",
    "PY1-T036"
   ],
   "termsProposed": [],
   "species": "unspecified",
   "contentHash": "c968e18a",
   "metaHash": "95591467",
   "rev": 1
  },
  {
   "id": "PY1-137",
   "level": "basic",
   "section": "فیزیولوژی اعصاب",
   "sectionIndex": 3,
   "q": "نقش قوس بازتابی (Reflex arc)",
   "a": "گیرنده ← عصب حسی ← مرکز ← عصب حرکتی ← effector",
   "anchor": "قوس = مسیر",
   "sources": [
    {
     "raw": "Guyton 13th, ch.55",
     "book": "Guyton 13th",
     "chapter": 55
    }
   ],
   "contrast": [],
   "similar": [],
   "children": [],
   "clinical": [
    "رفلکس زانو"
   ],
   "exception": [],
   "terms": [
    "PY1-T091"
   ],
   "termsApproved": [
    "PY1-T091"
   ],
   "termsProposed": [],
   "species": "unspecified",
   "contentHash": "5c4487aa",
   "metaHash": "d7c9fc0d",
   "rev": 1,
   "hashAliases": [
    "413700f4"
   ]
  },
  {
   "id": "PY1-138",
   "level": "basic",
   "section": "فیزیولوژی اعصاب",
   "sectionIndex": 3,
   "q": "تفاوت سیستم عصبی خودکار و سوماتیک",
   "a": "خودکار: غیرارادی (اعضای داخلی) / سوماتیک: ارادی (عضلات اسکلتی)",
   "anchor": "خودکار = غیرارادی / سوماتیک = ارادی",
   "sources": [
    {
     "raw": "Guyton 13th, ch.61",
     "book": "Guyton 13th",
     "chapter": 61
    }
   ],
   "contrast": [],
   "similar": [],
   "children": [
    "سمپاتیک",
    "پاراسمپاتیک",
    "انتریک"
   ],
   "clinical": [
    "داروهای خودکار"
   ],
   "exception": [],
   "terms": [
    "PY1-T095"
   ],
   "termsApproved": [
    "PY1-T095"
   ],
   "termsProposed": [],
   "species": "unspecified",
   "contentHash": "c35aed05",
   "metaHash": "101f17e0",
   "rev": 1
  },
  {
   "id": "PY1-139",
   "level": "basic",
   "section": "فیزیولوژی اعصاب",
   "sectionIndex": 3,
   "q": "تفاوت سمپاتیک و پاراسمپاتیک",
   "a": "سمپاتیک: جنگ و گریز / پاراسمپاتیک: استراحت و گوارش",
   "anchor": "سمپاتیک = فرار / پارا = آرامش",
   "sources": [
    {
     "raw": "Guyton 13th, ch.61",
     "book": "Guyton 13th",
     "chapter": 61
    }
   ],
   "contrast": [
    "پاراسمپاتیک"
   ],
   "similar": [],
   "children": [],
   "clinical": [
    "آدرنالین، آتروپین"
   ],
   "exception": [],
   "terms": [
    "PY1-T095",
    "PY1-T096"
   ],
   "termsApproved": [
    "PY1-T095",
    "PY1-T096"
   ],
   "termsProposed": [],
   "species": "unspecified",
   "contentHash": "e0d0e4f5",
   "metaHash": "6939da9c",
   "rev": 1
  },
  {
   "id": "PY1-140",
   "level": "basic",
   "section": "فیزیولوژی اعصاب",
   "sectionIndex": 3,
   "q": "تفاوت ناقل سمپاتیک و پاراسمپاتیک",
   "a": "سمپاتیک: نوراپی‌نفرین (پس‌گانگلیونی) / پاراسمپاتیک: ACh (هر دو)",
   "anchor": "سمپاتیک = نورا / پارا = ACh",
   "sources": [
    {
     "raw": "Ganong 25th, ch.4",
     "book": "Ganong 25th",
     "chapter": 4
    }
   ],
   "contrast": [],
   "similar": [],
   "children": [],
   "clinical": [
    "هدف داروهای خودکار"
   ],
   "exception": [
    "غده آدرنال سمپاتیک با ACh"
   ],
   "terms": [
    "PY1-T096",
    "PY1-T097",
    "PY1-T098"
   ],
   "termsApproved": [
    "PY1-T096",
    "PY1-T097",
    "PY1-T098"
   ],
   "termsProposed": [],
   "species": "unspecified",
   "contentHash": "a3c2e8f6",
   "metaHash": "ca6cee7e",
   "rev": 1
  },
  {
   "id": "PY1-141",
   "level": "basic",
   "section": "فیزیولوژی اعصاب",
   "sectionIndex": 3,
   "q": "نقش گیرنده آلفا-۱",
   "a": "در عضله صاف عروق — انقباض (وازوکنستریکشن)",
   "anchor": "آلفا-۱ = انقباض",
   "sources": [
    {
     "raw": "Guyton 13th, ch.61",
     "book": "Guyton 13th",
     "chapter": 61
    }
   ],
   "contrast": [
    "بتا-۲ (شل)"
   ],
   "similar": [],
   "children": [],
   "clinical": [
    "هدف داروهای فشار خون"
   ],
   "exception": [],
   "terms": [],
   "termsApproved": [],
   "termsProposed": [],
   "species": "unspecified",
   "contentHash": "3d746921",
   "metaHash": "30fb2d26",
   "rev": 1
  },
  {
   "id": "PY1-142",
   "level": "basic",
   "section": "فیزیولوژی اعصاب",
   "sectionIndex": 3,
   "q": "نقش گیرنده بتا-۱",
   "a": "در قلب — افزایش ضربان و قدرت انقباض",
   "anchor": "بتا-۱ = قلب",
   "sources": [
    {
     "raw": "Guyton 13th, ch.61",
     "book": "Guyton 13th",
     "chapter": 61
    }
   ],
   "contrast": [
    "بتا-۲ (روده و ریه)"
   ],
   "similar": [],
   "children": [],
   "clinical": [
    "بتا-بلاکر (پروپرانولول)"
   ],
   "exception": [],
   "terms": [],
   "termsApproved": [],
   "termsProposed": [],
   "species": "unspecified",
   "contentHash": "d38565a4",
   "metaHash": "4940040d",
   "rev": 1
  },
  {
   "id": "PY1-143",
   "level": "basic",
   "section": "فیزیولوژی اعصاب",
   "sectionIndex": 3,
   "q": "مدولای آدرنال به‌عنوان گانگلیون سمپاتیک تغییریافته",
   "a": "الیاف پیش‌گانگلیونی کولینرژیک مستقیماً مدولا را عصب‌دهی می‌کنند؛ ACh (نیکوتینیک) ← ترشح اپی‌نفرین (عمدتاً) و نوراپی‌نفرین به خون",
   "anchor": "مدولا = پیش‌گانگلیونی مستقیم / اپی‌نفرین",
   "sources": [
    {
     "raw": "Guyton 13th, ch.61",
     "book": "Guyton 13th",
     "chapter": 61
    }
   ],
   "contrast": [],
   "similar": [],
   "children": [],
   "clinical": [
    "فئوکروموسیتوم: ترشح بیش از حد کاتکول‌آمین‌ها"
   ],
   "exception": [
    "تنها اندامی که الیاف پیش‌گانگلیونی سمپاتیک بدون گانگلیون واسط به آن می‌رسند"
   ],
   "terms": [
    "PY1-T095",
    "PY1-T097"
   ],
   "termsApproved": [
    "PY1-T095",
    "PY1-T097"
   ],
   "termsProposed": [],
   "species": "unspecified",
   "contentHash": "4f64f5bb",
   "metaHash": "537d095f",
   "rev": 2,
   "hashAliases": [
    "ce9e1bd8"
   ]
  },
  {
   "id": "PY1-144",
   "level": "basic",
   "section": "فیزیولوژی اعصاب",
   "sectionIndex": 3,
   "q": "سه نوع حس پیکری",
   "a": "مکانیکی، حرارتی، درد",
   "anchor": "۳ نوع حس پیکری",
   "sources": [
    {
     "raw": "Guyton 13th, ch.47",
     "book": "Guyton 13th",
     "chapter": 47
    }
   ],
   "contrast": [],
   "similar": [],
   "children": [
    "لامسه",
    "فشار",
    "درد",
    "حرارت",
    "حس عمقی"
   ],
   "clinical": [
    "اختلال حس در آسیب نخاع"
   ],
   "exception": [],
   "terms": [
    "PY1-T099",
    "PY1-T191"
   ],
   "termsApproved": [
    "PY1-T099",
    "PY1-T191"
   ],
   "termsProposed": [],
   "species": "unspecified",
   "contentHash": "08bc6ea7",
   "metaHash": "e99c5261",
   "rev": 1
  },
  {
   "id": "PY1-145",
   "level": "basic",
   "section": "فیزیولوژی اعصاب",
   "sectionIndex": 3,
   "q": "مسیر حس لامسه در نخاع",
   "a": "ستون خلفی-لمنسیکوس داخلی ← قشر حسی",
   "anchor": "خلفی = لامسه",
   "sources": [
    {
     "raw": "Guyton 13th, ch.47",
     "book": "Guyton 13th",
     "chapter": 47
    }
   ],
   "contrast": [
    "اسپاینوتالامیک (درد و حرارت)"
   ],
   "similar": [],
   "children": [],
   "clinical": [
    "آسیب ستون خلفی = آتاکسی حسی"
   ],
   "exception": [],
   "terms": [
    "PY1-T191"
   ],
   "termsApproved": [
    "PY1-T191"
   ],
   "termsProposed": [],
   "species": "unspecified",
   "contentHash": "d674b38f",
   "metaHash": "18ec876d",
   "rev": 1,
   "hashAliases": [
    "6b75ab07"
   ]
  },
  {
   "id": "PY1-146",
   "level": "basic",
   "section": "فیزیولوژی اعصاب",
   "sectionIndex": 3,
   "q": "تفاوت ناقل عصبی و هورمون",
   "a": "ناقل: محلی، سریع، سیناپس / هورمون: دوربرد، آهسته، خون",
   "anchor": "ناقل = سیناپس / هورمون = خون",
   "sources": [
    {
     "raw": "Ganong 25th, ch.4",
     "book": "Ganong 25th",
     "chapter": 4
    }
   ],
   "contrast": [],
   "similar": [
    "نوروهورمون هر دو نقش را دارد"
   ],
   "children": [],
   "clinical": [
    "نوراپی‌نفرین هر دو نقش"
   ],
   "exception": [],
   "terms": [
    "PY1-T085"
   ],
   "termsApproved": [
    "PY1-T085"
   ],
   "termsProposed": [],
   "species": "unspecified",
   "contentHash": "c6c1a429",
   "metaHash": "65c5e993",
   "rev": 1
  },
  {
   "id": "PY1-147",
   "level": "basic",
   "section": "فیزیولوژی اعصاب",
   "sectionIndex": 3,
   "q": "نقش مخچه در حرکت",
   "a": "هماهنگی، تعادل و تنظیم حرکات دقیق",
   "anchor": "مخچه = هماهنگی",
   "sources": [
    {
     "raw": "Guyton 13th, ch.57",
     "book": "Guyton 13th",
     "chapter": 57
    }
   ],
   "contrast": [
    "عقده‌های قاعده‌ای (شروع حرکت)"
   ],
   "similar": [],
   "children": [],
   "clinical": [
    "آتاکسی"
   ],
   "exception": [],
   "terms": [
    "PY1-T190"
   ],
   "termsApproved": [
    "PY1-T190"
   ],
   "termsProposed": [],
   "species": "unspecified",
   "contentHash": "440f660f",
   "metaHash": "1c763ccd",
   "rev": 1
  },
  {
   "id": "PY1-148",
   "level": "basic",
   "section": "فیزیولوژی اعصاب",
   "sectionIndex": 3,
   "q": "نقش عقده‌های قاعده‌ای",
   "a": "شروع و تنظیم حرکات ارادی و کنترل تون عضلانی",
   "anchor": "قاعده‌ای = شروع",
   "sources": [
    {
     "raw": "Guyton 13th, ch.57",
     "book": "Guyton 13th",
     "chapter": 57
    }
   ],
   "contrast": [
    "مخچه (هماهنگی)"
   ],
   "similar": [],
   "children": [],
   "clinical": [
    "پارکینسون"
   ],
   "exception": [],
   "terms": [
    "PY1-T189"
   ],
   "termsApproved": [
    "PY1-T189"
   ],
   "termsProposed": [],
   "species": "unspecified",
   "contentHash": "5c53d3b8",
   "metaHash": "509f667f",
   "rev": 1
  },
  {
   "id": "PY1-149",
   "level": "basic",
   "section": "فیزیولوژی اعصاب",
   "sectionIndex": 3,
   "q": "نقش دوپامین در جسم سیاه",
   "a": "مسیر نیگرواستریاتال — کنترل حرکت",
   "anchor": "جسم سیاه = حرکت",
   "sources": [
    {
     "raw": "Guyton 13th, ch.57",
     "book": "Guyton 13th",
     "chapter": 57
    }
   ],
   "contrast": [],
   "similar": [],
   "children": [],
   "clinical": [
    "پارکینسون (کمبود دوپامین)"
   ],
   "exception": [],
   "terms": [
    "PY1-T177",
    "PY1-T188"
   ],
   "termsApproved": [
    "PY1-T177",
    "PY1-T188"
   ],
   "termsProposed": [],
   "species": "unspecified",
   "contentHash": "72d376e5",
   "metaHash": "391cfa69",
   "rev": 1
  },
  {
   "id": "PY1-150",
   "level": "basic",
   "section": "فیزیولوژی اعصاب",
   "sectionIndex": 3,
   "q": "نقش GABA در CNS",
   "a": "ناقل مهاری اصلی مغز — ایجاد IPSP",
   "anchor": "GABA = مهاری",
   "sources": [
    {
     "raw": "Ganong 25th, ch.4",
     "book": "Ganong 25th",
     "chapter": 4
    }
   ],
   "contrast": [
    "گلوتامات (تحریکی)"
   ],
   "similar": [],
   "children": [],
   "clinical": [
    "بنزودیازپین و باربیتورات"
   ],
   "exception": [
    "در نخاع گلیسین هم مهاری است"
   ],
   "terms": [
    "PY1-T078",
    "PY1-T086"
   ],
   "termsApproved": [
    "PY1-T078",
    "PY1-T086"
   ],
   "termsProposed": [],
   "species": "unspecified",
   "contentHash": "12603c9f",
   "metaHash": "14225175",
   "rev": 1
  },
  {
   "id": "PY1-151",
   "level": "basic",
   "section": "فیزیولوژی اعصاب",
   "sectionIndex": 3,
   "q": "نقش گلیسین در نخاع",
   "a": "ناقل مهاری در نخاع و ساقه مغز",
   "anchor": "گلیسین = مهاری",
   "sources": [
    {
     "raw": "Ganong 25th, ch.4",
     "book": "Ganong 25th",
     "chapter": 4
    }
   ],
   "contrast": [
    "گلوتامات (تحریکی)"
   ],
   "similar": [],
   "children": [],
   "clinical": [
    "استریکنین آنتاگونیست گلیسین است"
   ],
   "exception": [
    "در نخاع گلیسین غالب است"
   ],
   "terms": [
    "PY1-T086"
   ],
   "termsApproved": [
    "PY1-T086"
   ],
   "termsProposed": [],
   "species": "unspecified",
   "contentHash": "be2e07ec",
   "metaHash": "b2aadf33",
   "rev": 1
  },
  {
   "id": "PY1-152",
   "level": "basic",
   "section": "فیزیولوژی اعصاب",
   "sectionIndex": 3,
   "q": "نقش نوروپپتید Y (NPY)",
   "a": "ناقل آهسته — تنظیم اشتها و درد",
   "anchor": "NPY = اشتها",
   "sources": [
    {
     "raw": "Ganong 25th, ch.4",
     "book": "Ganong 25th",
     "chapter": 4
    }
   ],
   "contrast": [
    "لپتین (سیری)"
   ],
   "similar": [],
   "children": [],
   "clinical": [
    "چاقی"
   ],
   "exception": [],
   "terms": [
    "PY1-T085",
    "PY1-T178"
   ],
   "termsApproved": [
    "PY1-T085",
    "PY1-T178"
   ],
   "termsProposed": [],
   "species": "unspecified",
   "contentHash": "993bb8c0",
   "metaHash": "b0d8158b",
   "rev": 1
  },
  {
   "id": "PY1-153",
   "level": "basic",
   "section": "فیزیولوژی اعصاب",
   "sectionIndex": 3,
   "q": "نقش سروتونین در خواب",
   "a": "ناقل در تنظیم خواب و خلق",
   "anchor": "سروتونین = خواب",
   "sources": [
    {
     "raw": "Ganong 25th, ch.4",
     "book": "Ganong 25th",
     "chapter": 4
    }
   ],
   "contrast": [
    "نوراپی‌نفرین (بیداری)"
   ],
   "similar": [],
   "children": [],
   "clinical": [
    "ضدافسردگی‌ها"
   ],
   "exception": [],
   "terms": [
    "PY1-T198"
   ],
   "termsApproved": [
    "PY1-T198"
   ],
   "termsProposed": [],
   "species": "unspecified",
   "contentHash": "2261a75b",
   "metaHash": "201645f3",
   "rev": 1
  },
  {
   "id": "PY1-154",
   "level": "basic",
   "section": "فیزیولوژی اعصاب",
   "sectionIndex": 3,
   "q": "نقش استیل‌کولین در بیداری",
   "a": "ناقل در سیستم فعال‌کننده مشبک (RAS)",
   "anchor": "ACh = بیداری",
   "sources": [
    {
     "raw": "Ganong 25th, ch.4",
     "book": "Ganong 25th",
     "chapter": 4
    }
   ],
   "contrast": [
    "GABA (خواب)"
   ],
   "similar": [],
   "children": [],
   "clinical": [
    "بیهوشی"
   ],
   "exception": [],
   "terms": [
    "PY1-T196"
   ],
   "termsApproved": [
    "PY1-T196"
   ],
   "termsProposed": [],
   "species": "unspecified",
   "contentHash": "0416a883",
   "metaHash": "2227b0c4",
   "rev": 1
  },
  {
   "id": "PY1-155",
   "level": "basic",
   "section": "فیزیولوژی اعصاب",
   "sectionIndex": 3,
   "q": "نقش نوراپی‌نفرین در بیداری",
   "a": "ناقل در لوکوس سرولئوس — بیداری و توجه",
   "anchor": "نورا = بیداری",
   "sources": [
    {
     "raw": "Ganong 25th, ch.4",
     "book": "Ganong 25th",
     "chapter": 4
    }
   ],
   "contrast": [
    "GABA (خواب)"
   ],
   "similar": [],
   "children": [],
   "clinical": [
    "بیهوشی"
   ],
   "exception": [],
   "terms": [
    "PY1-T196"
   ],
   "termsApproved": [
    "PY1-T196"
   ],
   "termsProposed": [],
   "species": "unspecified",
   "contentHash": "2a665c67",
   "metaHash": "2227b0c4",
   "rev": 1
  },
  {
   "id": "PY1-156",
   "level": "basic",
   "section": "فیزیولوژی اعصاب",
   "sectionIndex": 3,
   "q": "نقش دوپامین در پاداش",
   "a": "مسیر مزولیمبیک — پاداش و اعتیاد",
   "anchor": "دوپامین = پاداش",
   "sources": [
    {
     "raw": "Ganong 25th, ch.4",
     "book": "Ganong 25th",
     "chapter": 4
    }
   ],
   "contrast": [],
   "similar": [],
   "children": [],
   "clinical": [
    "آمفتامین و کوکائین مسیر دوپامینی پاداش را فعال می‌کنند"
   ],
   "exception": [],
   "terms": [],
   "termsApproved": [],
   "termsProposed": [],
   "species": "unspecified",
   "contentHash": "72ee91d5",
   "metaHash": "c6a675ad",
   "rev": 1
  },
  {
   "id": "PY1-157",
   "level": "basic",
   "section": "فیزیولوژی اعصاب",
   "sectionIndex": 3,
   "q": "نقش اندورفین در ورزش",
   "a": "افزایش در ورزش — احساس سرخوشی",
   "anchor": "اندورفین = ورزش",
   "sources": [
    {
     "raw": "Ganong 25th, ch.4",
     "book": "Ganong 25th",
     "chapter": 4
    }
   ],
   "contrast": [],
   "similar": [
    "انکفالین"
   ],
   "children": [],
   "clinical": [],
   "exception": [
    "در اسب اندورفین بالا می‌رود"
   ],
   "terms": [
    "PY1-T195"
   ],
   "termsApproved": [
    "PY1-T195"
   ],
   "termsProposed": [],
   "species": "unspecified",
   "contentHash": "80e3d2f2",
   "metaHash": "1667aefc",
   "rev": 1
  },
  {
   "id": "PY1-158",
   "level": "basic",
   "section": "فیزیولوژی اعصاب",
   "sectionIndex": 3,
   "q": "عوامل تعیین‌کننده سرعت هدایت آکسون",
   "a": "قطر آکسون، میلین، دما و دانسیته کانال Na",
   "anchor": "قطر + میلین = سرعت",
   "sources": [
    {
     "raw": "Ganong 25th, ch.4",
     "book": "Ganong 25th",
     "chapter": 4
    }
   ],
   "contrast": [],
   "similar": [],
   "children": [],
   "clinical": [
    "هیپوترمی = کاهش سرعت هدایت"
   ],
   "exception": [],
   "terms": [
    "PY1-T161",
    "PY1-T170"
   ],
   "termsApproved": [
    "PY1-T161",
    "PY1-T170"
   ],
   "termsProposed": [],
   "species": "unspecified",
   "contentHash": "7dea9402",
   "metaHash": "30d8e22c",
   "rev": 1
  },
  {
   "id": "PY1-159",
   "level": "basic",
   "section": "فیزیولوژی اعصاب",
   "sectionIndex": 3,
   "q": "مکانیزم سم کزاز (Tetanospasmin)",
   "a": "مهار نورون‌های مهاری نخاع ← اسپاسم",
   "anchor": "کزاز = بی‌مهار",
   "sources": [
    {
     "raw": "Ganong 25th, ch.4",
     "book": "Ganong 25th",
     "chapter": 4
    }
   ],
   "contrast": [
    "بوتولینوم (فلج شل)"
   ],
   "similar": [],
   "children": [],
   "clinical": [
    "واکسن کزاز"
   ],
   "exception": [
    "اسب بسیار حساس است"
   ],
   "terms": [
    "PY1-T050",
    "PY1-T086"
   ],
   "termsApproved": [
    "PY1-T050",
    "PY1-T086"
   ],
   "termsProposed": [],
   "species": "unspecified",
   "contentHash": "66b93cdf",
   "metaHash": "d4a8f0de",
   "rev": 1,
   "hashAliases": [
    "1a794cf3"
   ]
  },
  {
   "id": "PY1-160",
   "level": "basic",
   "section": "فیزیولوژی اعصاب",
   "sectionIndex": 3,
   "q": "نقش LTP در یادگیری",
   "a": "تقویت طولانی‌مدت سیناپس — وابسته به NMDA و ورود Ca",
   "anchor": "LTP = یادگیری",
   "sources": [
    {
     "raw": "Ganong 25th, ch.4",
     "book": "Ganong 25th",
     "chapter": 4
    }
   ],
   "contrast": [
    "LTD (ضعیف‌سازی)"
   ],
   "similar": [],
   "children": [],
   "clinical": [
    "آلزایمر"
   ],
   "exception": [
    "در هیپوکامپ بهترین مطالعه شده است"
   ],
   "terms": [
    "PY1-T087",
    "PY1-T171"
   ],
   "termsApproved": [
    "PY1-T087",
    "PY1-T171"
   ],
   "termsProposed": [],
   "species": "unspecified",
   "contentHash": "18103d5b",
   "metaHash": "3ae8c2d0",
   "rev": 1
  },
  {
   "id": "PY1-161",
   "level": "basic",
   "section": "فیزیولوژی اعصاب",
   "sectionIndex": 3,
   "q": "نقش LTD در حافظه",
   "a": "ضعیف‌سازی طولانی‌مدت سیناپس — وابسته به Ca و فسفاتازها",
   "anchor": "LTD = ضعیف‌سازی",
   "sources": [
    {
     "raw": "Ganong 25th, ch.4",
     "book": "Ganong 25th",
     "chapter": 4
    }
   ],
   "contrast": [
    "LTP"
   ],
   "similar": [],
   "children": [],
   "clinical": [
    "تنظیم حافظه و یادگیری"
   ],
   "exception": [],
   "terms": [
    "PY1-T172"
   ],
   "termsApproved": [
    "PY1-T172"
   ],
   "termsProposed": [],
   "species": "unspecified",
   "contentHash": "e20c7f1a",
   "metaHash": "ddf151b6",
   "rev": 1
  },
  {
   "id": "PY1-162",
   "level": "basic",
   "section": "فیزیولوژی اعصاب",
   "sectionIndex": 3,
   "q": "نقش autoreceptor آلفا-۲",
   "a": "مهار آزادسازی نوراپی‌نفرین از پایانه پیش‌سیناپسی",
   "anchor": "آلفا-۲ = بازخورد منفی",
   "sources": [
    {
     "raw": "Ganong 25th, ch.4",
     "book": "Ganong 25th",
     "chapter": 4
    }
   ],
   "contrast": [],
   "similar": [],
   "children": [],
   "clinical": [
    "آگونیست آلفا-۲ = کاهش فشار خون"
   ],
   "exception": [
    "در بعضی عروق آلفا-۲ انقباض می‌دهد"
   ],
   "terms": [
    "PY1-T179"
   ],
   "termsApproved": [
    "PY1-T179"
   ],
   "termsProposed": [],
   "species": "unspecified",
   "contentHash": "737512e6",
   "metaHash": "db0c622c",
   "rev": 1
  },
  {
   "id": "PY1-163",
   "level": "basic",
   "section": "فیزیولوژی اعصاب",
   "sectionIndex": 3,
   "q": "نقش هیپوتالاموس در تنظیم حرارت",
   "a": "مرکز تنظیم دما — پاسخ به سرما/گرما با لرز یا تعریق",
   "anchor": "هیپو = ترموستات",
   "sources": [
    {
     "raw": "Guyton 13th, ch.61",
     "book": "Guyton 13th",
     "chapter": 61
    }
   ],
   "contrast": [],
   "similar": [],
   "children": [],
   "clinical": [
    "تب و هایپرترمی"
   ],
   "exception": [],
   "terms": [],
   "termsApproved": [],
   "termsProposed": [],
   "species": "unspecified",
   "contentHash": "1e2f5c71",
   "metaHash": "c6a675ad",
   "rev": 1
  },
  {
   "id": "PY1-164",
   "level": "basic",
   "section": "فیزیولوژی اعصاب",
   "sectionIndex": 3,
   "q": "رفلکس‌های تک‌سیناپسی و چندسیناپسی",
   "a": "کششی (مثل پاتلا): تک‌سیناپسی، عصب حسی ← عصب حرکتی / فلکسور-پس‌کشیدن: چندسیناپسی با بین‌نورون؛ رفلکس اکستانسور متقاطع",
   "anchor": "کششی = ۱ سیناپس / فلکسور = چند",
   "sources": [
    {
     "raw": "Ganong 25th, ch.12",
     "book": "Ganong 25th",
     "chapter": 12
    }
   ],
   "contrast": [
    "رفلکس معکوس گلژی: مهار"
   ],
   "similar": [],
   "children": [],
   "clinical": [
    "معاینه عصبی: رفلکس پاتلا و پس‌کشیدن اندام"
   ],
   "exception": [],
   "terms": [
    "PY1-T091",
    "PY1-T092",
    "PY1-T183",
    "PY1-T184"
   ],
   "termsApproved": [
    "PY1-T091",
    "PY1-T092",
    "PY1-T183",
    "PY1-T184"
   ],
   "termsProposed": [],
   "species": "unspecified",
   "contentHash": "a326c6b0",
   "metaHash": "5be4ac0f",
   "rev": 2
  },
  {
   "id": "PY1-165",
   "level": "basic",
   "section": "فیزیولوژی اعصاب",
   "sectionIndex": 3,
   "q": "نشانه‌های نورون حرکتی فوقانی و تحتانی",
   "a": "UMN: هیپررفلکسی، اسپاستیسیته، آتروفی کم / LMN: شلی، هیپورفلکسی، آتروفی سریع",
   "anchor": "UMN = اسپاستیک / LMN = شل + آتروفی",
   "sources": [
    {
     "raw": "Ganong 25th, ch.12",
     "book": "Ganong 25th",
     "chapter": 12
    },
    {
     "raw": "Cunningham 5th, ch.9",
     "book": "Cunningham 5th",
     "chapter": 9
    }
   ],
   "contrast": [],
   "similar": [],
   "children": [],
   "clinical": [
    "ضایعه T3-L3 سگ: UMN اندام خلفی؛ L4-S3: LMN"
   ],
   "exception": [],
   "terms": [
    "PY1-T093",
    "PY1-T094",
    "PY1-T181"
   ],
   "termsApproved": [
    "PY1-T093",
    "PY1-T094",
    "PY1-T181"
   ],
   "termsProposed": [],
   "species": "unspecified",
   "contentHash": "317fa8ea",
   "metaHash": "6ea3d0b5",
   "rev": 2
  },
  {
   "id": "PY1-166",
   "level": "challenge",
   "section": "فیزیولوژی اعصاب",
   "sectionIndex": 3,
   "q": "حالات کانال Na ولتاژی",
   "a": "استراحت (بسته) ← فعال (باز) ← غیرفعال (بسته)؛ غیرفعالیت تا ریپلاریزاسیون ادامه دارد",
   "anchor": "Na = باز/غیرفعال",
   "sources": [
    {
     "raw": "Ganong 25th, ch.4",
     "book": "Ganong 25th",
     "chapter": 4
    }
   ],
   "contrast": [],
   "similar": [],
   "children": [],
   "clinical": [
    "بی‌حسی موضعی با مهار کانال Na"
   ],
   "exception": [
    "در عضله قلبی کانال Ca فاز پلاتو را می‌سازد"
   ],
   "terms": [
    "PY1-T017",
    "PY1-T024",
    "PY1-T064",
    "PY1-T065",
    "PY1-T113",
    "PY1-T168"
   ],
   "termsApproved": [
    "PY1-T017",
    "PY1-T024",
    "PY1-T064",
    "PY1-T065",
    "PY1-T113",
    "PY1-T168"
   ],
   "termsProposed": [],
   "species": "unspecified",
   "contentHash": "ff1cf03d",
   "metaHash": "63e22c2f",
   "rev": 1,
   "hashAliases": [
    "9a78902c"
   ]
  },
  {
   "id": "PY1-167",
   "level": "challenge",
   "section": "فیزیولوژی اعصاب",
   "sectionIndex": 3,
   "q": "نقش کانال K تأخیری (Delayed rectifier)",
   "a": "باز شدن کندتر در دپلاریزاسیون ← خروج K ← ریپلاریزاسیون",
   "anchor": "K تأخیری = ریپلاریزاسیون",
   "sources": [
    {
     "raw": "Ganong 25th, ch.4",
     "book": "Ganong 25th",
     "chapter": 4
    }
   ],
   "contrast": [],
   "similar": [],
   "children": [],
   "clinical": [
    "داروهای ضدآریتمی"
   ],
   "exception": [
    "در عضله قلبی فاز ۳ را می‌سازد"
   ],
   "terms": [
    "PY1-T023",
    "PY1-T024",
    "PY1-T066"
   ],
   "termsApproved": [
    "PY1-T023",
    "PY1-T024",
    "PY1-T066"
   ],
   "termsProposed": [],
   "species": "unspecified",
   "contentHash": "4d8acec0",
   "metaHash": "7036e911",
   "rev": 1,
   "hashAliases": [
    "e2b1066f"
   ]
  },
  {
   "id": "PY1-168",
   "level": "challenge",
   "section": "فیزیولوژی اعصاب",
   "sectionIndex": 3,
   "q": "ثابت طول (Length constant) و ثابت زمان (Time constant)",
   "a": "طول: هرچه مقاومت غشا بیشتر و مقاومت داخلی کمتر ← انتشار بیشتر / زمان: ظرفیت خازنی × مقاومت",
   "anchor": "طول = انتشار / زمان = سرعت تغییر",
   "sources": [
    {
     "raw": "Ganong 25th, ch.4",
     "book": "Ganong 25th",
     "chapter": 4
    }
   ],
   "contrast": [],
   "similar": [],
   "children": [],
   "clinical": [
    "آکسون ضخیم‌تر = طول ثابت بیشتر"
   ],
   "exception": [],
   "terms": [
    "PY1-T080",
    "PY1-T166",
    "PY1-T167"
   ],
   "termsApproved": [
    "PY1-T080",
    "PY1-T166",
    "PY1-T167"
   ],
   "termsProposed": [],
   "species": "unspecified",
   "contentHash": "f96dc7d2",
   "metaHash": "67ac79a3",
   "rev": 1,
   "hashAliases": [
    "7e1f077d"
   ]
  },
  {
   "id": "PY1-169",
   "level": "challenge",
   "section": "فیزیولوژی اعصاب",
   "sectionIndex": 3,
   "q": "وابستگی آزادسازی ناقل به Ca",
   "a": "ورود Ca از کانال ولتاژی پیش‌سیناپسی ← اگزوسیتوز وزیکول",
   "anchor": "Ca = آزادسازی",
   "sources": [
    {
     "raw": "Ganong 25th, ch.4",
     "book": "Ganong 25th",
     "chapter": 4
    }
   ],
   "contrast": [],
   "similar": [],
   "children": [],
   "clinical": [
    "کاهش Ca = کاهش آزادسازی ناقل"
   ],
   "exception": [
    "در سیناپس الکتریکی Ca لازم نیست"
   ],
   "terms": [
    "PY1-T073",
    "PY1-T173",
    "PY1-T174"
   ],
   "termsApproved": [
    "PY1-T073",
    "PY1-T173",
    "PY1-T174"
   ],
   "termsProposed": [],
   "species": "unspecified",
   "contentHash": "d806c348",
   "metaHash": "6d948a02",
   "rev": 1,
   "hashAliases": [
    "3109e2ed"
   ]
  },
  {
   "id": "PY1-170",
   "level": "challenge",
   "section": "فیزیولوژی اعصاب",
   "sectionIndex": 3,
   "q": "آزادسازی کوانتومی ناقل",
   "a": "هر وزیکول = یک کوانتوم؛ mEPP ناشی از آزادسازی تصادفی تک وزیکول است",
   "anchor": "کوانتوم = وزیکول",
   "sources": [
    {
     "raw": "Ganong 25th, ch.4",
     "book": "Ganong 25th",
     "chapter": 4
    }
   ],
   "contrast": [],
   "similar": [],
   "children": [],
   "clinical": [
    "میاستنی گراویس کاهش گیرنده پس‌سیناپسی است"
   ],
   "exception": [
    "در صفحه انتهایی حرکتی کوانتوم واضح است"
   ],
   "terms": [
    "PY1-T036",
    "PY1-T074",
    "PY1-T076"
   ],
   "termsApproved": [
    "PY1-T036",
    "PY1-T074",
    "PY1-T076"
   ],
   "termsProposed": [],
   "species": "unspecified",
   "contentHash": "da91aded",
   "metaHash": "decf7491",
   "rev": 1
  },
  {
   "id": "PY1-171",
   "level": "challenge",
   "section": "فیزیولوژی اعصاب",
   "sectionIndex": 3,
   "q": "مکانیزم سم بوتولینوم",
   "a": "تجزیه SNARE ← مهار آزادسازی ACh ← فلج شل",
   "anchor": "بوتولینوم = SNARE",
   "sources": [
    {
     "raw": "Ganong 25th, ch.4",
     "book": "Ganong 25th",
     "chapter": 4
    }
   ],
   "contrast": [
    "سم کزاز (مهار مهاری)"
   ],
   "similar": [],
   "children": [],
   "clinical": [
    "بوتولیسم در دام و بوتاکس"
   ],
   "exception": [
    "نوع A در درمان اسپاسم"
   ],
   "terms": [
    "PY1-T075"
   ],
   "termsApproved": [
    "PY1-T075"
   ],
   "termsProposed": [],
   "species": "unspecified",
   "contentHash": "66d6b123",
   "metaHash": "f0904a6d",
   "rev": 1,
   "hashAliases": [
    "1ffa5108"
   ]
  },
  {
   "id": "PY1-172",
   "level": "challenge",
   "section": "فیزیولوژی اعصاب",
   "sectionIndex": 3,
   "q": "تفاوت مهار پیش‌سیناپسی و پس‌سیناپسی",
   "a": "پیش: کاهش آزادسازی ناقل / پس: هایپرپلاریزاسیون یا کاهش تحریک‌پذیری",
   "anchor": "پیش = آزادسازی / پس = پاسخ",
   "sources": [
    {
     "raw": "Ganong 25th, ch.4",
     "book": "Ganong 25th",
     "chapter": 4
    }
   ],
   "contrast": [],
   "similar": [],
   "children": [],
   "clinical": [
    "GABA-B در مهار پیش‌سیناپسی"
   ],
   "exception": [
    "در نخاع هر دو دیده می‌شود"
   ],
   "terms": [
    "PY1-T025",
    "PY1-T081",
    "PY1-T082"
   ],
   "termsApproved": [
    "PY1-T025",
    "PY1-T081",
    "PY1-T082"
   ],
   "termsProposed": [],
   "species": "unspecified",
   "contentHash": "6f8043d5",
   "metaHash": "5eab0be0",
   "rev": 1
  },
  {
   "id": "PY1-173",
   "level": "challenge",
   "section": "فیزیولوژی اعصاب",
   "sectionIndex": 3,
   "q": "نقش مهار Mg در گیرنده NMDA",
   "a": "در حالت استراحت کانال با Mg مسدود است؛ دپلاریزاسیون + گلوتامات ← باز شدن",
   "anchor": "NMDA = Mg block",
   "sources": [
    {
     "raw": "Ganong 25th, ch.4",
     "book": "Ganong 25th",
     "chapter": 4
    }
   ],
   "contrast": [],
   "similar": [],
   "children": [],
   "clinical": [
    "صرع و آلزایمر"
   ],
   "exception": [
    "AMPA چنین مهار Mg ندارد"
   ],
   "terms": [
    "PY1-T023",
    "PY1-T087"
   ],
   "termsApproved": [
    "PY1-T023",
    "PY1-T087"
   ],
   "termsProposed": [],
   "species": "unspecified",
   "contentHash": "af41102f",
   "metaHash": "014223d1",
   "rev": 1,
   "hashAliases": [
    "33005837"
   ]
  },
  {
   "id": "PY1-174",
   "level": "challenge",
   "section": "فیزیولوژی اعصاب",
   "sectionIndex": 3,
   "q": "نقش AMPA در LTP",
   "a": "کانال Na سریع — دپلاریزاسیون اولیه برای رفع مهار Mg از NMDA",
   "anchor": "AMPA = سریع",
   "sources": [
    {
     "raw": "Ganong 25th, ch.4",
     "book": "Ganong 25th",
     "chapter": 4
    }
   ],
   "contrast": [
    "NMDA (آهسته)"
   ],
   "similar": [],
   "children": [],
   "clinical": [
    "هدف داروهای تقویت شناخت"
   ],
   "exception": [],
   "terms": [
    "PY1-T023",
    "PY1-T087",
    "PY1-T088",
    "PY1-T171"
   ],
   "termsApproved": [
    "PY1-T023",
    "PY1-T087",
    "PY1-T088",
    "PY1-T171"
   ],
   "termsProposed": [],
   "species": "unspecified",
   "contentHash": "54dece19",
   "metaHash": "8c59a86b",
   "rev": 1
  },
  {
   "id": "PY1-175",
   "level": "challenge",
   "section": "فیزیولوژی اعصاب",
   "sectionIndex": 3,
   "q": "تفاوت GABA-A و GABA-B",
   "a": "GABA-A: کانال Cl / GABA-B: G-protein و کانال K/Ca",
   "anchor": "A = Cl / B = G-protein",
   "sources": [
    {
     "raw": "Ganong 25th, ch.4",
     "book": "Ganong 25th",
     "chapter": 4
    }
   ],
   "contrast": [],
   "similar": [],
   "children": [],
   "clinical": [
    "بنزودیازپین روی GABA-A"
   ],
   "exception": [
    "GABA-B در مهار پیش‌سیناپسی"
   ],
   "terms": [
    "PY1-T028",
    "PY1-T176"
   ],
   "termsApproved": [
    "PY1-T028",
    "PY1-T176"
   ],
   "termsProposed": [],
   "species": "unspecified",
   "contentHash": "db73e6c8",
   "metaHash": "9fa62411",
   "rev": 1
  },
  {
   "id": "PY1-176",
   "level": "challenge",
   "section": "فیزیولوژی اعصاب",
   "sectionIndex": 3,
   "q": "زیرگروه‌های گیرنده گلوتامات",
   "a": "یونوتروپیک: NMDA، AMPA، کاینات / متابوتروپیک: mGluR",
   "anchor": "گلوتامات = NMDA/AMPA",
   "sources": [
    {
     "raw": "Ganong 25th, ch.4",
     "book": "Ganong 25th",
     "chapter": 4
    }
   ],
   "contrast": [],
   "similar": [],
   "children": [],
   "clinical": [
    "صرع و آسیب ایسکمی"
   ],
   "exception": [
    "mGluR آهسته است"
   ],
   "terms": [
    "PY1-T083",
    "PY1-T084",
    "PY1-T087",
    "PY1-T088",
    "PY1-T175"
   ],
   "termsApproved": [
    "PY1-T083",
    "PY1-T084",
    "PY1-T087",
    "PY1-T088",
    "PY1-T175"
   ],
   "termsProposed": [],
   "species": "unspecified",
   "contentHash": "78aa766c",
   "metaHash": "acf85a4c",
   "rev": 1
  },
  {
   "id": "PY1-177",
   "level": "challenge",
   "section": "فیزیولوژی اعصاب",
   "sectionIndex": 3,
   "q": "تفاوت سیگنالینگ D1 و D2 دوپامین",
   "a": "D1: Gs ← افزایش cAMP / D2: Gi ← کاهش cAMP",
   "anchor": "D1 = تحریکی / D2 = مهاری",
   "sources": [
    {
     "raw": "Ganong 25th, ch.4",
     "book": "Ganong 25th",
     "chapter": 4
    }
   ],
   "contrast": [],
   "similar": [],
   "children": [],
   "clinical": [
    "داروهای پارکینسون و اسکیزوفرنی"
   ],
   "exception": [],
   "terms": [
    "PY1-T029",
    "PY1-T030",
    "PY1-T177",
    "PY1-T189"
   ],
   "termsApproved": [
    "PY1-T029",
    "PY1-T030",
    "PY1-T177",
    "PY1-T189"
   ],
   "termsProposed": [],
   "species": "unspecified",
   "contentHash": "db92966f",
   "metaHash": "0828764d",
   "rev": 1,
   "hashAliases": [
    "10a0f706"
   ]
  },
  {
   "id": "PY1-178",
   "level": "challenge",
   "section": "فیزیولوژی اعصاب",
   "sectionIndex": 3,
   "q": "حساسیت افزایش‌یافته پس از دنرواسیون",
   "a": "قطع عصب ← افزایش گیرنده‌ها ← پاسخ شدید به ناقل",
   "anchor": "دنرواسیون = حساسیت",
   "sources": [
    {
     "raw": "Ganong 25th, ch.4",
     "book": "Ganong 25th",
     "chapter": 4
    }
   ],
   "contrast": [],
   "similar": [],
   "children": [],
   "clinical": [
    "سندرم هورنر و حساسیت به آگونیست"
   ],
   "exception": [],
   "terms": [
    "PY1-T187"
   ],
   "termsApproved": [
    "PY1-T187"
   ],
   "termsProposed": [],
   "species": "unspecified",
   "contentHash": "5c0c8253",
   "metaHash": "e6324270",
   "rev": 1,
   "hashAliases": [
    "c6c41c06"
   ]
  },
  {
   "id": "PY1-179",
   "level": "challenge",
   "section": "فیزیولوژی اعصاب",
   "sectionIndex": 3,
   "q": "مهار بازگشتی توسط سلول‌های رنشاو",
   "a": "شاخهٔ کولترال آکسون نورون حرکتی α، سلول رنشاو را فعال می‌کند؛ این بین‌نورون با گلیسین نورون حرکتی را مهار می‌کند؛ مهار گلیسین (استریکنین) ← اسپاسم و تشنج",
   "anchor": "رنشاو = مهار بازگشتی / گلیسین",
   "sources": [
    {
     "raw": "Guyton 13th, ch.55",
     "book": "Guyton 13th",
     "chapter": 55
    },
    {
     "raw": "Ganong 25th, ch.6",
     "book": "Ganong 25th",
     "chapter": 6
    }
   ],
   "contrast": [
    "مهار متقابل (آنتاگونیست‌ها)"
   ],
   "similar": [],
   "children": [],
   "clinical": [
    "مسمومیت با استریکنین (گیرندهٔ گلیسین را مهار می‌کند) ← تشنج و اسپاسم عضلانی"
   ],
   "exception": [],
   "terms": [
    "PY1-T090",
    "PY1-T181"
   ],
   "termsApproved": [
    "PY1-T090",
    "PY1-T181"
   ],
   "termsProposed": [],
   "species": "unspecified",
   "contentHash": "b3cb5b0b",
   "metaHash": "c4cd2e94",
   "rev": 2,
   "hashAliases": [
    "403fbde9"
   ]
  },
  {
   "id": "PY1-180",
   "level": "challenge",
   "section": "فیزیولوژی اعصاب",
   "sectionIndex": 3,
   "q": "رفلکس کمو‌رسپتور",
   "a": "کاهش PO2، افزایش PCO2 و H+ ← تحریک مرکز تنفسی",
   "anchor": "کمو = تنفس",
   "sources": [
    {
     "raw": "Guyton 13th, ch.61",
     "book": "Guyton 13th",
     "chapter": 61
    }
   ],
   "contrast": [],
   "similar": [],
   "children": [],
   "clinical": [
    "هیپوکسی مزمن در بیماری قلبی"
   ],
   "exception": [
    "کمو‌رسپتور مرکزی به PCO2 حساس است"
   ],
   "terms": [],
   "termsApproved": [],
   "termsProposed": [],
   "species": "unspecified",
   "contentHash": "b72cfc22",
   "metaHash": "85406853",
   "rev": 1,
   "hashAliases": [
    "c55b027f"
   ]
  },
  {
   "id": "PY1-181",
   "level": "challenge",
   "section": "فیزیولوژی اعصاب",
   "sectionIndex": 3,
   "q": "تطابق گیرنده‌های حسی: فازیک و تونیک",
   "a": "فازیک (سریع‌تطابق) مثل پاچینی: فقط شروع و پایان تحریک / تونیک (کندتطابق) مثل مرکل و دوک عضلانی: تحریک پایدار را گزارش می‌کنند",
   "anchor": "فازیک = تغییر / تونیک = پایدار",
   "sources": [
    {
     "raw": "Guyton 13th, ch.47",
     "book": "Guyton 13th",
     "chapter": 47
    },
    {
     "raw": "Ganong 25th, ch.8",
     "book": "Ganong 25th",
     "chapter": 8
    }
   ],
   "contrast": [
    "فازیک (سریع) / تونیک (کند)"
   ],
   "similar": [],
   "children": [],
   "clinical": [
    "حس ارتعاش (پاچینی) در معاینهٔ عصبی"
   ],
   "exception": [],
   "terms": [
    "PY1-T054"
   ],
   "termsApproved": [
    "PY1-T054"
   ],
   "termsProposed": [],
   "species": "unspecified",
   "contentHash": "6bad0f54",
   "metaHash": "363bb08d",
   "rev": 2
  },
  {
   "id": "PY1-182",
   "level": "challenge",
   "section": "فیزیولوژی اعصاب",
   "sectionIndex": 3,
   "q": "تفاوت مسیر اسپاینوتالامیک و اسپاینورتیکولار",
   "a": "اسپاینوتالامیک: درد تیز و موضعی / اسپاینورتیکولار: درد مبهم و عاطفی",
   "anchor": "تالامیک = تیز / رتیکولار = مبهم",
   "sources": [
    {
     "raw": "Guyton 13th, ch.47",
     "book": "Guyton 13th",
     "chapter": 47
    }
   ],
   "contrast": [],
   "similar": [],
   "children": [],
   "clinical": [
    "درد مزمن"
   ],
   "exception": [],
   "terms": [
    "PY1-T100",
    "PY1-T192"
   ],
   "termsApproved": [
    "PY1-T100",
    "PY1-T192"
   ],
   "termsProposed": [],
   "species": "unspecified",
   "contentHash": "abaf5ae3",
   "metaHash": "c0218f53",
   "rev": 1
  },
  {
   "id": "PY1-183",
   "level": "challenge",
   "section": "فیزیولوژی اعصاب",
   "sectionIndex": 3,
   "q": "مکانیزم درد ارجاعی (Referred pain)",
   "a": "هم‌گرایی ورودی احشایی و پوستی در نخاع ← مغز محل پوست را حس می‌کند",
   "anchor": "ارجاعی = هم‌گرایی",
   "sources": [
    {
     "raw": "Guyton 13th, ch.47",
     "book": "Guyton 13th",
     "chapter": 47
    }
   ],
   "contrast": [],
   "similar": [],
   "children": [],
   "clinical": [
    "درد قلبی در بازوی چپ"
   ],
   "exception": [
    "در دام درد ارجاعی کمتر توصیف می‌شود"
   ],
   "terms": [
    "PY1-T193"
   ],
   "termsApproved": [
    "PY1-T193"
   ],
   "termsProposed": [],
   "species": "unspecified",
   "contentHash": "b66c212c",
   "metaHash": "e334a329",
   "rev": 1,
   "hashAliases": [
    "2a56af35"
   ]
  },
  {
   "id": "PY1-184",
   "level": "challenge",
   "section": "فیزیولوژی اعصاب",
   "sectionIndex": 3,
   "q": "نظریه کنترل دروازه‌ای درد",
   "a": "تحریک فیبرهای Aβ مهاری interneuron را فعال ← کاهش انتقال درد",
   "anchor": "دروازه = Aβ",
   "sources": [
    {
     "raw": "Guyton 13th, ch.47",
     "book": "Guyton 13th",
     "chapter": 47
    }
   ],
   "contrast": [],
   "similar": [],
   "children": [],
   "clinical": [
    "TENS برای درد"
   ],
   "exception": [
    "در فیبرهای C دروازه باز می‌شود"
   ],
   "terms": [
    "PY1-T194"
   ],
   "termsApproved": [
    "PY1-T194"
   ],
   "termsProposed": [],
   "species": "unspecified",
   "contentHash": "c4d5460a",
   "metaHash": "ce03bff0",
   "rev": 1,
   "hashAliases": [
    "c32b3cab"
   ]
  },
  {
   "id": "PY1-185",
   "level": "challenge",
   "section": "فیزیولوژی اعصاب",
   "sectionIndex": 3,
   "q": "مسیر نزولی ضد درد",
   "a": "PAG ← رافه مگنوس ← نخاع خلفی ← مهار درد",
   "anchor": "PAG = ضد درد",
   "sources": [
    {
     "raw": "Ganong 25th, ch.4",
     "book": "Ganong 25th",
     "chapter": 4
    }
   ],
   "contrast": [
    "مسیر صعودی درد"
   ],
   "similar": [],
   "children": [],
   "clinical": [
    "تحریک الکتریکی PAG"
   ],
   "exception": [],
   "terms": [
    "PY1-T195"
   ],
   "termsApproved": [
    "PY1-T195"
   ],
   "termsProposed": [],
   "species": "unspecified",
   "contentHash": "91c37b5e",
   "metaHash": "4f8ae5e3",
   "rev": 1,
   "hashAliases": [
    "f608ea6b"
   ]
  },
  {
   "id": "PY1-186",
   "level": "challenge",
   "section": "فیزیولوژی اعصاب",
   "sectionIndex": 3,
   "q": "تفاوت گیرنده‌های اپیوئیدی mu، kappa و delta",
   "a": "mu: analgesia و تنفس / kappa: analgesia نخاعی / delta: تعدیل درد",
   "anchor": "mu = اصلی",
   "sources": [
    {
     "raw": "Ganong 25th, ch.4",
     "book": "Ganong 25th",
     "chapter": 4
    }
   ],
   "contrast": [],
   "similar": [],
   "children": [],
   "clinical": [
    "مورفین آگونیست mu"
   ],
   "exception": [],
   "terms": [
    "PY1-T195"
   ],
   "termsApproved": [
    "PY1-T195"
   ],
   "termsProposed": [],
   "species": "unspecified",
   "contentHash": "df7c377f",
   "metaHash": "c8838e15",
   "rev": 1
  },
  {
   "id": "PY1-187",
   "level": "challenge",
   "section": "فیزیولوژی اعصاب",
   "sectionIndex": 3,
   "q": "مراحل خواب و EEG",
   "a": "NREM (N1-N3) و REM؛ REM شبیه بیداری با آتونی عضلانی",
   "anchor": "REM = آتونی",
   "sources": [
    {
     "raw": "Ganong 25th, ch.4",
     "book": "Ganong 25th",
     "chapter": 4
    }
   ],
   "contrast": [],
   "similar": [],
   "children": [],
   "clinical": [
    "اختلال خواب"
   ],
   "exception": [],
   "terms": [
    "PY1-T197",
    "PY1-T198"
   ],
   "termsApproved": [
    "PY1-T197",
    "PY1-T198"
   ],
   "termsProposed": [],
   "species": "unspecified",
   "contentHash": "993f3e0d",
   "metaHash": "b626087c",
   "rev": 1
  },
  {
   "id": "PY1-188",
   "level": "challenge",
   "section": "فیزیولوژی اعصاب",
   "sectionIndex": 3,
   "q": "نقش سیستم فعال‌کننده مشبک (RAS)",
   "a": "تحریک RAS ← بیداری؛ آسیب آن ← coma",
   "anchor": "RAS = بیداری",
   "sources": [
    {
     "raw": "Guyton 13th, ch.61",
     "book": "Guyton 13th",
     "chapter": 61
    }
   ],
   "contrast": [],
   "similar": [],
   "children": [],
   "clinical": [
    "بیهوشی با مهار RAS"
   ],
   "exception": [],
   "terms": [
    "PY1-T196"
   ],
   "termsApproved": [
    "PY1-T196"
   ],
   "termsProposed": [],
   "species": "unspecified",
   "contentHash": "6698d42b",
   "metaHash": "8163a109",
   "rev": 1,
   "hashAliases": [
    "85d9f6e3"
   ]
  },
  {
   "id": "PY1-189",
   "level": "challenge",
   "section": "فیزیولوژی اعصاب",
   "sectionIndex": 3,
   "q": "نقش سد خونی-مغزی (BBB)",
   "a": "tight junction اندوتلیوم ← محدودیت عبور مولکول‌های بزرگ",
   "anchor": "BBB = tight junction",
   "sources": [
    {
     "raw": "Ganong 25th, ch.4",
     "book": "Ganong 25th",
     "chapter": 4
    }
   ],
   "contrast": [],
   "similar": [],
   "children": [],
   "clinical": [
    "مننژیت و داروهای عبورکننده"
   ],
   "exception": [
    "در ناحیه postrema BBB ندارد"
   ],
   "terms": [
    "PY1-T200"
   ],
   "termsApproved": [
    "PY1-T200"
   ],
   "termsProposed": [],
   "species": "unspecified",
   "contentHash": "f6a1a632",
   "metaHash": "23feb5ee",
   "rev": 1,
   "hashAliases": [
    "8a96a827"
   ]
  },
  {
   "id": "PY1-190",
   "level": "challenge",
   "section": "فیزیولوژی اعصاب",
   "sectionIndex": 3,
   "q": "تولید و گردش CSF",
   "a": "تولید توسط شبکه کوروئید ← بطن‌ها ← فضای زیرآراکنوئید ← جذب در ویلی‌های آراکنوئید",
   "anchor": "CSF = شبکه کوروئید",
   "sources": [
    {
     "raw": "Ganong 25th, ch.4",
     "book": "Ganong 25th",
     "chapter": 4
    }
   ],
   "contrast": [],
   "similar": [],
   "children": [],
   "clinical": [
    "هیدروسفالی"
   ],
   "exception": [
    "در برخی نژادهای سگ سندرم CSF شایع است"
   ],
   "terms": [
    "PY1-T199"
   ],
   "termsApproved": [
    "PY1-T199"
   ],
   "termsProposed": [],
   "species": "unspecified",
   "contentHash": "a81b1067",
   "metaHash": "92017e10",
   "rev": 1,
   "hashAliases": [
    "3f856ec3"
   ]
  },
  {
   "id": "PY1-191",
   "level": "challenge",
   "section": "فیزیولوژی اعصاب",
   "sectionIndex": 3,
   "q": "وضعیت شیف-شرینگتون",
   "a": "ضایعه حاد T3-L3: اکستانسور شدن اندام قدامی با فلج اندام خلفی؛ فلج نخاعی بدون از دست رفتن حس درد عمقی لزوماً",
   "anchor": "شیف-شرینگتون = اندام قدامی سفت + خلفی فلج",
   "sources": [
    {
     "raw": "Ganong 25th, ch.12",
     "book": "Ganong 25th",
     "chapter": 12
    },
    {
     "raw": "Cunningham 5th, ch.9",
     "book": "Cunningham 5th",
     "chapter": 9
    }
   ],
   "contrast": [],
   "similar": [],
   "children": [],
   "clinical": [
    "علامت ضایعه نخاعی حاد T3-L3؛ پیش‌آگهی به حس درد عمقی وابسته است"
   ],
   "exception": [],
   "terms": [
    "PY1-T185",
    "PY1-T186"
   ],
   "termsApproved": [
    "PY1-T185",
    "PY1-T186"
   ],
   "termsProposed": [],
   "species": "unspecified",
   "contentHash": "3683ea7a",
   "metaHash": "6133d042",
   "rev": 2
  }
 ]
};
