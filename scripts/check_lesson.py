#!/usr/bin/env python3
"""بررسی سریع یک پوشه‌ی درس JSON — مستقل از پروژه. اجرا: python3 check_lesson.py data/lessons/<درس>"""
import json, re, sys, collections
root = sys.argv[1].rstrip('/')
man = json.load(open(f'{root}/lesson.json', encoding='utf-8'))
L, TP, FP = man['lesson'], man['prefixes']['term'], man['prefixes']['fact']
errs, terms, facts = [], {}, {}
LEG_T = {'facts', 'linkedFacts', 'relatedFactIds', 'factTitles', 'section', 'topic'}
LEG_F = {'terms', 'termIds', 'termsApproved', 'termsProposed', 'section', 'sectionIndex', 'contentHash', 'metaHash'}
for i, t in enumerate(man['topics'], 1):
    nn = f"{i:02d}"
    for kind in ('terms', 'facts'):
        if not t.get(kind): continue
        if t[kind] != f"{kind}/{nn}-{t['slug']}.json": errs.append(f"نام فایل {t[kind]} با ترتیب/slug نمی‌خواند")
        d = json.load(open(f"{root}/{t[kind]}", encoding='utf-8'))
        if d.get('topic') != f"{L}.s{i}" or d.get('lesson') != L: errs.append(f"سرفایل {t[kind]} اشتباه است")
        for x in d[kind]:
            store, rx, leg = (terms, (rf"{TP}-T\d{{3,4}}" if TP == 'Phy' else rf"T-{TP}-\d{{3}}"), LEG_T) if kind == 'terms' else (facts, (rf"{FP}-A\d{{3,4}}" if FP == 'Phy' else rf"{FP}-\d{{3,4}}"), LEG_F)
            if not re.fullmatch(rx, x['id']): errs.append(f"شناسه‌ی نادرست {x['id']}")
            if x['id'] in store: errs.append(f"شناسه‌ی تکراری {x['id']}")
            store[x['id']] = (i, x)
            for k in x:
                if k in leg: errs.append(f"{x['id']}: فیلد ممنوع «{k}»")
            for k, v in x.items():
                if v in ('', [], {}) and k not in ('dict', 'factIds'): errs.append(f"{x['id']}: فیلد خالی «{k}» (حذف کن)")
linked = collections.Counter()
for tid, (i, x) in terms.items():
    for fid in x.get('factIds', []):
        if fid not in facts: errs.append(f"{tid}: پیوند به فکت ناموجود {fid}")
        else: linked[fid] += 1
for k, n in (('topics', len(man['topics'])), ('terms', len(terms)), ('facts', len(facts))):
    if man['counts'].get(k) != n: errs.append(f"counts.{k} باید {n} باشد")
print(f"{L}: {len(man['topics'])} مبحث، {len(terms)} اصطلاح، {len(facts)} چکیده، {sum(linked.values())} پیوند | بدون‌فکت: {sum(1 for _, (i, x) in terms.items() if not x.get('factIds'))} اصطلاح، {len(facts) - len(linked)} فکت بدون اصطلاح")
for i, t in enumerate(man['topics'], 1):
    print(f"  {i:2d}. {t['name']}: {sum(1 for v in terms.values() if v[0] == i)} اصطلاح، {sum(1 for v in facts.values() if v[0] == i)} چکیده")
print('✓ بدون خطا' if not errs else f'✗ {len(errs)} خطا:\n  ' + '\n  '.join(errs[:40]))
sys.exit(1 if errs else 0)
