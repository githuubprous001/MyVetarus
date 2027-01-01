// ============================================================
// core/ids.js — قالب شناسه‌ی اصطلاح و چکیده (خالص، بدون DOM)
// بخش‌ها: ۱) نوع قالب  ۲) الگوی معتبر
// قالب «رشته» (idStyle:'field'): اصطلاح Phy-T001 و چکیده Phy-A001؛ شماره در همه‌ی درس‌های آن رشته پیوسته است.
// قالب درسی (بقیه): اصطلاح T-<prefix>-001 و چکیده <factPrefix>-001.
// ============================================================

// ---------- ۱) نوع قالب ----------
export const isFieldId = sub => sub?.idStyle === 'field';

// ---------- ۲) الگوی معتبر ----------
export const termIdPattern = sub => new RegExp(isFieldId(sub) ? `^${sub.prefix}-T\\d{3,4}$` : `^T-${sub.prefix}-\\d{3}$`);
export const factIdPattern = sub => new RegExp(isFieldId(sub) ? `^${sub.factPrefix}-A\\d{3,4}$` : `^${sub.factPrefix}-\\d{3,4}$`);
export const termIdShape = sub => isFieldId(sub) ? `${sub.prefix}-Tnnn` : `T-${sub.prefix}-nnn`;
