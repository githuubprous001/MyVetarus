"""تسک ۶ — گزارش مشکل اصطلاح (ترتیب آیکون‌ها، پنجره‌ی تلگرام، Esc و میانبرها). اجرا: python3 tests/e2e/v65485.py

فهرست بخش‌ها: ۱) فلش‌کارت  ۲) پنجره‌ی کارت از لیست
"""
import os, sys
from urllib.parse import unquote
sys.path.insert(0, os.path.dirname(__file__))
from harness import Session
fails = []
def case(name):
    def deco(fn):
        try:
            with Session(mobile=True) as s: fn(s)
            print('PASS ' + name)
        except Exception as e:
            fails.append(name); print(f'FAIL {name}: {e!r}'[:400])
    return deco
ORDER = "s => [...document.querySelector(s).children].map(e => ['fc-speak','fc-related','fc-report','fc-hard'].find(c => e.matches('.'+c) || e.querySelector('.'+c)))"

def check_dialog(p, scope):
    order = p.evaluate(ORDER, f'{scope} .fc-tools')
    assert [x for x in order if x != 'fc-related'] == ['fc-speak', 'fc-report', 'fc-hard'], order
    if 'fc-related' in order: assert order.index('fc-related') == 1, order
    p.click(f'{scope} .fc-report'); assert not p.query_selector('[data-sheet=report]'), 'کلیک اول فقط کشو'
    p.click(f'{scope} .fc-report'); p.wait_for_selector('[data-sheet=report]')
    p.fill('#rpNote', 'معنی اشتباه')
    url = unquote(p.get_attribute('.report-send', 'href'))
    assert url.startswith('https://t.me/MyVetarus?text=') and 'بخش اصطلاحات' in url and 'Phy-T' in url and url.endswith('معنی اشتباه'), url

# ───────────── ۱) فلش‌کارت ─────────────
@case('تسک ۶: فلش‌کارت — آیکون گزارش و پنجره؛ کلیدها کارت را تکان نمی‌دهند')
def _(s):
    p = s.page; p.goto(s.base + '/index.html#/study/physio1/1'); p.wait_for_selector('.flashcard')
    p.click('[data-study-mode=flashcard]'); p.click('.flashcard .term-en'); p.wait_for_selector('.flashcard.flipped')
    check_dialog(p, '.flashcard-back')
    p.focus('[data-rp-cancel]'); p.keyboard.press('ArrowLeft'); p.keyboard.press('Escape')
    assert not p.query_selector('[data-sheet=report]') and p.query_selector('.flashcard.flipped'), 'کارت دست نخورد'
    assert not s.errors, s.errors

# ───────────── ۲) پنجره‌ی کارت از لیست ─────────────
@case('تسک ۶: پنجره‌ی کارت — Esc فقط گزارش را می‌بندد')
def _(s):
    p = s.page; p.goto(s.base + '/index.html#/study/physio1/1'); p.wait_for_selector('[data-study-mode=list]')
    p.click('[data-study-mode=list]'); p.click('.term-row'); p.wait_for_selector('[data-sheet=term-full]')
    check_dialog(p, '[data-sheet=term-full]')
    p.keyboard.press('Escape')
    assert not p.query_selector('[data-sheet=report]') and p.query_selector('[data-sheet=term-full]')
    assert not s.errors, s.errors

print('FAILS:', len(fails))
sys.exit(1 if fails else 0)
