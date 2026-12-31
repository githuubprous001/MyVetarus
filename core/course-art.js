// ============================================================
// core/course-art.js — پس‌زمینه‌ی علمیِ کم‌رنگ و اختصاصی هر درس برای کارت «ادامه مطالعه» (بخش ۷.۸)
// تصویرها SVG سبک و داخلی‌اند (آفلاین، بدون فایل خارجی). فقط پس‌زمینه‌اند؛ CSS آن‌ها را کم‌رنگ/محو می‌کند و
// لایه‌ی گرادیان تیره روی آن خوانایی متن را تضمین می‌کند. درس بدون تصویر اختصاصی، الگوی علمی عمومی می‌گیرد.
// ============================================================
const wrap = body => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 120" preserveAspectRatio="xMidYMid slice"><g fill="none" stroke="#9fb4ff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">${body}</g></svg>`;
const ART = {
  // سلول / بافت: غشا، هسته، اندامک‌ها
  physiology: wrap(`<ellipse cx="190" cy="60" rx="96" ry="50"/><ellipse cx="190" cy="60" rx="84" ry="39" stroke-dasharray="3 6"/><circle cx="178" cy="56" r="17"/><circle cx="178" cy="56" r="6"/><ellipse cx="222" cy="40" rx="15" ry="7" transform="rotate(-25 222 40)"/><ellipse cx="226" cy="80" rx="13" ry="6" transform="rotate(20 226 80)"/><path d="M150 84c10 8 20 8 30 2M208 62c8-4 14-3 20 3"/><circle cx="262" cy="62" r="3"/><circle cx="144" cy="38" r="3"/>`),
  // استخوان
  anatomy: wrap(`<path d="M80 92l150-64"/><path d="M70 82c-10-4-14-16-6-22 6-5 14-3 17 2 3-8 14-11 20-5 7 7 2 16-4 20"/><path d="M240 24c10 4 14 16 6 22-6 5-14 3-17-2-3 8-14 11-20 5-7-7-2-16 4-20"/><circle cx="270" cy="92" r="14"/><circle cx="270" cy="92" r="5"/>`),
  topo: wrap(`<path d="M30 90c40-50 80-50 120-10s80 30 140-30"/><path d="M30 70c40-50 80-50 120-10s80 30 140-30" opacity=".6"/><circle cx="150" cy="80" r="5"/><path d="M150 80v-26"/>`),
  // ساختار مولکولی
  pharma: wrap(`<path d="M120 80l30-26 36 10 28-28 30 20"/><path d="M150 54l-10-30M186 64l8 30"/><circle cx="120" cy="80" r="11"/><circle cx="150" cy="54" r="9"/><circle cx="186" cy="64" r="11"/><circle cx="214" cy="36" r="9"/><circle cx="244" cy="56" r="11"/><circle cx="140" cy="24" r="6"/><circle cx="194" cy="94" r="6"/>`),
  path: wrap(`<circle cx="190" cy="60" r="42"/><circle cx="190" cy="60" r="26"/><circle cx="190" cy="60" r="9"/><path d="M148 60h-30M232 60h30M190 18v-20M190 102v20"/>`),
  viro: wrap(`<circle cx="190" cy="60" r="30"/><path d="M190 30v-16M190 90v16M160 60h-16M220 60h16M169 39l-11-11M211 81l11 11M211 39l11-11M169 81l-11 11"/><circle cx="190" cy="12" r="4"/><circle cx="190" cy="108" r="4"/><circle cx="140" cy="60" r="4"/><circle cx="240" cy="60" r="4"/>`),
  immuno: wrap(`<path d="M190 20l36 14v28c0 20-16 34-36 40-20-6-36-20-36-40V34z"/><path d="M174 62l12 12 22-26"/>`),
  generic: wrap(`<path d="M190 18l38 22v44l-38 22-38-22V40z"/><path d="M190 40l18 10v20l-18 10-18-10V50z"/><path d="M228 40l38-22M152 40L114 18M190 106v-20" opacity=".6"/>`),
};
export const courseArtUrl = id => `url("data:image/svg+xml;utf8,${encodeURIComponent(ART[id] || ART.generic)}")`;
