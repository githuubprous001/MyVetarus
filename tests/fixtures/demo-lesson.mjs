// tests/fixtures/demo-lesson.mjs — یک «درس JSON» کوچک و کاملاً معتبر (۳ مبحث) روی physio2 (Phy)
// هم برای تست و هم به‌عنوان نمونه‌ی مرجع در docs/PROMPT-LESSON-JSON.md. demoFiles() → { 'relative/path.json': object }
export function demoFiles() {
  const T = (id, en, fa, type, tier, definition, usage, dict, factIds, extra = {}) => ({ id: `Phy-T${id}`, en, fa, type, tier, definition, usage, dict, factIds: factIds.map(n => `Phy-A${n}`), ...extra });
  const F = (id, level, q, a, anchor, sources, extra = {}) => ({ id: `Phy-A${id}`, level, q, a, anchor, sources, ...extra });

  const terms1 = [
    T('001', 'Integral protein', 'پروتئین انتگرال', 'semi', 1, 'پروتئینی که در درون غشا فرو رفته یا از عرض آن می‌گذرد؛ بسیاری از کانال‌ها و پمپ‌ها از این نوع‌اند.',
      'Many drugs target integral proteins in the cell membrane.', { many: 'بسیاری از', drugs: 'داروها', target: 'هدف', membrane: 'غشا' }, ['001'],
      { abbr: 'IP', aliases: ['Transmembrane protein'], audit: { rank: 43, why: 'مبحث «ساختار غشا» و پیوند با ۱ چکیده', sources: ['Guyton 13th ch.2'], scores: { syllabus: 3, weighted: 25 } } }),
    T('002', 'Diffusion', 'انتشار', 'transparent', 1, 'حرکت تصادفی مولکول‌ها از غلظت زیاد به کم، بدون مصرف انرژی.', 'Oxygen crosses the membrane by simple diffusion.', { oxygen: 'اکسیژن', crosses: 'عبور می‌کند' }, ['002']),
    T('003', 'Osmosis', 'اسمز', 'transparent', 1, 'حرکت خالص آب از طریق غشای نیمه‌تراوا به سمت محلول غلیظ‌تر.', 'Water moves by osmosis toward the more concentrated side.', { water: 'آب', moves: 'حرکت می‌کند' }, ['003']),
    T('004', 'Uniport', 'یونی‌پورت', 'opaque', 2, 'حامل غشایی که فقط یک ماده را در یک جهت جابه‌جا می‌کند.', 'Glucose enters muscle cells through a uniport carrier.', { glucose: 'گلوکز', enters: 'وارد می‌شود' }, []),
  ];
  const facts1 = [
    F('001', 'basic', 'پروتئین‌های انتگرال غشا چه نقشی دارند؟', 'کانال، حامل و پمپ‌اند؛ در ضخامت غشا قرار دارند.', 'انتگرال = داخل غشا', ['Guyton 13th, ch.4'], { clinical: ['هدف بسیاری از داروها'] }),
    F('002', 'basic', 'انتشار ساده به چه چیزی نیاز ندارد؟', 'به انرژی (ATP) نیاز ندارد.', 'شیب غلظت = موتور', ['Guyton 13th, ch.4']),
    F('003', 'basic', 'اسمز یعنی حرکت چه ماده‌ای؟', 'آب از غشای نیمه‌تراوا.', 'آب دنبال املاح', ['Guyton 13th, ch.4']),
    F('004', 'challenge', 'کدام عامل سرعت انتشار را کم می‌کند؟', 'افزایش ضخامت غشا.', 'ضخیم = کند', ['Ganong 25th, ch.1'], { exception: ['در کانال‌ها ضخامت اثر ندارد'] }),
  ];
  const terms2 = [
    T('005', 'Resting membrane potential', 'پتانسیل استراحت غشا', 'transparent', 1, 'اختلاف پتانسیل ثابت دو سوی غشای سلولِ تحریک‌نشده.', 'The resting membrane potential of a neuron is about -70 mV.', { neuron: 'نورون', about: 'حدود' }, ['005']),
    T('006', 'Depolarization', 'دپلاریزاسیون', 'semi', 1, 'کاهش منفی‌بودن پتانسیل داخل سلول نسبت به استراحت.', 'Sodium entry causes depolarization of the membrane.', { sodium: 'سدیم', entry: 'ورود' }, ['006', '005']),
    T('007', 'Repolarization', 'رپلاریزاسیون', 'semi', 2, 'بازگشت پتانسیل غشا به سمت مقدار استراحت پس از دپلاریزاسیون.', 'Potassium efflux drives repolarization.', { potassium: 'پتاسیم', efflux: 'خروج' }, ['007'],
      { moreSenses: [{ label: 'قلب', fa: 'فاز ۳ پتانسیل عمل قلبی', definition: 'بازگشت پتانسیل میوسیت قلبی به استراحت.' }] }),
  ];
  const facts2 = [
    F('005', 'basic', 'پتانسیل استراحت نورون تقریباً چند میلی‌ولت است؟', 'حدود ‎-70‎ میلی‌ولت.', 'هفتاد منفی', ['Guyton 13th, ch.5']),
    F('006', 'basic', 'دپلاریزاسیون با ورود کدام یون شروع می‌شود؟', 'سدیم (Na⁺).', 'سدیم می‌آید، مثبت می‌شود', ['Guyton 13th, ch.5']),
    F('007', 'challenge', 'رپلاریزاسیون با خروج کدام یون است؟', 'پتاسیم (K⁺).', 'پتاسیم می‌رود، برمی‌گردد', ['Guyton 13th, ch.5'], { clinical: ['هیپرکالمی رپلاریزاسیون را مختل می‌کند'] }),
  ];
  const terms3 = [
    T('008', 'Sarcomere', 'سارکومر', 'semi', 1, 'کوچک‌ترین واحد انقباضی عضله‌ی مخطط، بین دو خط Z.', 'Each sarcomere shortens during contraction.', { each: 'هر', shortens: 'کوتاه می‌شود' }, ['008']),
    T('009', 'Troponin', 'تروپونین', 'opaque', 1, 'پروتئین تنظیمی روی رشته‌ی نازک که کلسیم را می‌گیرد.', 'Calcium binds troponin to expose the myosin sites.', { calcium: 'کلسیم', binds: 'متصل می‌شود' }, ['009']),
    T('010', 'Cross-bridge', 'پل عرضی', 'transparent', 2, 'اتصال سر میوزین به اکتین که نیروی انقباض را می‌سازد.', 'Cross-bridge cycling requires ATP.', { cycling: 'چرخه', requires: 'نیاز دارد' }, ['010']),
  ];
  const facts3 = [
    F('008', 'basic', 'سارکومر بین کدام دو ساختار است؟', 'بین دو خط Z.', 'Z تا Z', ['Guyton 13th, ch.6']),
    F('009', 'basic', 'کلسیم در انقباض به کدام پروتئین می‌چسبد؟', 'تروپونین C.', 'کلسیم به C', ['Guyton 13th, ch.6']),
    F('010', 'challenge', 'چرخه‌ی پل عرضی چه چیزی مصرف می‌کند؟', 'ATP.', 'بدون ATP = سفتی', ['Guyton 13th, ch.6']),
  ];

  const topics = [
    { slug: 'cell-membrane-transport', name: 'غشای سلول و انتقال', nameEn: 'Cell membrane and transport', terms: terms1, facts: facts1 },
    { slug: 'membrane-potential', name: 'پتانسیل غشا و پتانسیل عمل', nameEn: 'Membrane and action potential', terms: terms2, facts: facts2 },
    { slug: 'muscle-contraction', name: 'انقباض عضله', nameEn: 'Muscle contraction', terms: terms3, facts: facts3 },
  ];
  const files = {};
  const manTopics = topics.map((t, i) => {
    const n = i + 1, nn = String(n).padStart(2, '0');
    files[`terms/${nn}-${t.slug}.json`] = { schema: 1, lesson: 'physio2', topic: `physio2.s${n}`, terms: t.terms };
    files[`facts/${nn}-${t.slug}.json`] = { schema: 1, lesson: 'physio2', topic: `physio2.s${n}`, facts: t.facts };
    return { slug: t.slug, name: t.name, nameEn: t.nameEn, terms: `terms/${nn}-${t.slug}.json`, facts: `facts/${nn}-${t.slug}.json`, counts: { terms: t.terms.length, facts: t.facts.length } };
  });
  files['lesson.json'] = {
    schema: 1, lesson: 'physio2', title: 'فیزیولوژی ۲', prefixes: { term: 'Phy', fact: 'Phy' }, topics: manTopics,
    counts: { topics: 3, terms: topics.reduce((a, t) => a + t.terms.length, 0), facts: topics.reduce((a, t) => a + t.facts.length, 0) },
  };
  return files;
}
