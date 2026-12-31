// ============================================================
// router.js — Hash-based router
// فرمت URL:
//   #/                        → home
//   #/study                   → study
//   #/study/physio1           → study با درس مشخص
//   #/study/physio1/2         → study جلسه‌ی ۲
//   #/quiz/gate1              → آزمون گیت ۱
//   #/stories, #/hard, ...    → سایر viewها
// ============================================================

export function parseHash() {
  const raw = (location.hash || '').replace(/^#\/?/, '');
  const parts = raw.split('/').filter(Boolean);
  if (!parts.length) return { view: 'home' };

  const [head, ...rest] = parts;

  if (head === 'study') {
    return {
      view: 'study',
      subId: rest[0] || null,
      sessionNum: rest[1] ? parseSession(rest[1]) : null
    };
  }

  // #/facts/<subId>[/<factId> | /learn | /review | /list | /sessions]            (قدیمی، بدون مبحث)
  // #/facts/<subId>/s<N>[/<level>[/<mode>[/<n>]]]                                  (V6.4: مبحث + سطح + حالت + جلسه)
  if (head === 'facts') {
    const MODES = ['learn', 'review', 'list', 'sessions'];
    const sec = /^s(\d+)$/.exec(rest[1] || '');
    if (sec) {
      const level = ['basic', 'challenge'].includes(rest[2]) ? rest[2] : 'basic';
      const mode = MODES.includes(rest[3]) ? (rest[3] === 'learn' ? 'sessions' : rest[3]) : 'sessions';
      const n = rest[4] !== undefined && /^\d+$/.test(rest[4]) ? parseInt(rest[4], 10) : null;
      return { view: 'facts', subId: rest[0] || null, factId: null, section: parseInt(sec[1], 10), level, mode, sessionN: n };
    }
    const mode = MODES.includes(rest[1]) ? rest[1] : null;
    return { view: 'facts', subId: rest[0] || null, factId: mode ? null : (rest[1] || null), mode, section: null };
  }

  // #/course/<courseId>[/<terms|facts>]
  if (head === 'course') return { view: 'course', courseId: rest[0] || null, tab: ['terms', 'facts'].includes(rest[1]) ? rest[1] : null };

  // #/results/<عبارت جستجو (URL-encoded)>
  if (head === 'results') { let q = ''; try { q = decodeURIComponent(rest.join('/')); } catch { q = rest.join('/'); } return { view: 'results', q }; }

  if (head === 'quiz') {
    return { view: rest[0] || 'gate1' };
  }

  return { view: head };
}

function parseSession(s) {
  if (s === 'all' || s === 'random') return s;
  const n = parseInt(s, 10);
  return Number.isFinite(n) ? n : null;
}

export function buildHash(view, opts = {}) {
  if (view === 'study') {
    const parts = ['study'];
    if (opts.subId) parts.push(opts.subId);
    if (opts.sessionNum !== undefined && opts.sessionNum !== null) {
      parts.push(String(opts.sessionNum));
    }
    return '#' + parts.join('/');
  }
  if (view === 'facts') {
    const parts = ['facts'];
    if (opts.subId) {
      parts.push(opts.subId);
      if (opts.section !== undefined && opts.section !== null) {
        parts.push('s' + opts.section, opts.level || 'basic', opts.mode || 'sessions');
        if (opts.sessionN !== undefined && opts.sessionN !== null) parts.push(String(opts.sessionN));
      } else if (opts.factId) parts.push(opts.factId); else if (opts.mode) parts.push(opts.mode);
    }                       // بدون subId، «mode» به‌اشتباه به‌جای subId پارس می‌شد
    return '#/' + parts.join('/');
  }
  if (view === 'course') return '#/course' + (opts.courseId ? '/' + opts.courseId + (opts.tab ? '/' + opts.tab : '') : '');
  if (view === 'results') return '#/results' + (opts.q ? '/' + encodeURIComponent(opts.q) : '');
  if (view === 'quiz' && opts.mode) {
    return `#/quiz/${opts.mode}`;
  }
  if (view === 'home') return '#/';
  return '#' + view;
}

export function navigate(view, opts = {}) {
  const hash = buildHash(view, opts);
  if (location.hash === hash) return false;
  location.hash = hash;
  return true;
}

// ثبت listener
export function onRouteChange(handler) {
  window.addEventListener('hashchange', handler);
  return () => window.removeEventListener('hashchange', handler);
}