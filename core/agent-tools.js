// ============================================================
// agent-tools.js — Tool definitions for Mistral function calling
// Phase 1: read + filtered + computed + write (with confirm)
// ============================================================

export const TOOLS = [
  // ---------- Category 1: Raw reads ----------
  {
    type: 'function',
    function: {
      name: 'read_states',
      description: 'لیست stateهای اصطلاحات را برمی‌گرداند. هر state شامل: viewed (دیده شده), isHard (سخت), isProblem (مشکل‌دار), reviewCount (تعداد مرور), lastReview (آخرین مرور), gate (تاریخ پاسخ صحیح). برای بررسی وضعیت اصطلاحات از این ابزار استفاده کن.',
      parameters: {
        type: 'object',
        properties: {
          subId: { type: 'string', description: 'شناسه درس (مثلاً physio1). اگر خالی باشد همه درس‌ها.' },
          limit: { type: 'number', description: 'حداکثر تعداد رکورد. پیش‌فرض ۵۰.' }
        }
      }
    }
  },
  {
    type: 'function',
    function: {
      name: 'read_sessions',
      description: 'لیست جلسات آزمون را برمی‌گرداند. هر جلسه شامل: mode (gate1/gate2/gate3/bidirectional), sessionNum, round, startTime, endTime, totalQuestions, correctCount, wrongCount.',
      parameters: {
        type: 'object',
        properties: {
          subId: { type: 'string', description: 'شناسه درس' },
          mode: { type: 'string', description: 'نوع آزمون: gate1, gate2, gate3, bidirectional' },
          limit: { type: 'number', description: 'پیش‌فرض ۲۰' }
        }
      }
    }
  },
  {
    type: 'function',
    function: {
      name: 'read_answers',
      description: 'لیست پاسخ‌های کاربر به سوالات آزمون. هر پاسخ شامل: subId, termEn, correct (۱/۰), userAnswer, expectedAnswer, timeSpentMs, timestamp, mode.',
      parameters: {
        type: 'object',
        properties: {
          subId: { type: 'string', description: 'شناسه درس' },
          termEn: { type: 'string', description: 'فیلتر بر اساس اصطلاح انگلیسی' },
          limit: { type: 'number', description: 'پیش‌فرض ۵۰' }
        }
      }
    }
  },
  {
    type: 'function',
    function: {
      name: 'read_activity',
      description: 'لیست فعالیت‌های کاربر (لاگ). هر رکورد: type, payload (JSON), timestamp.',
      parameters: {
        type: 'object',
        properties: {
          type: { type: 'string', description: 'نوع فعالیت: term_reviewed, session_end, term_graded, tool_call' },
          limit: { type: 'number', description: 'پیش‌فرض ۵۰' }
        }
      }
    }
  },

  // ---------- Category 2: Filtered queries ----------
  {
    type: 'function',
    function: {
      name: 'get_hard_terms',
      description: 'اصطلاحاتی که کاربر به عنوان «سخت» علامت زده است.',
      parameters: {
        type: 'object',
        properties: {
          subId: { type: 'string', description: 'شناسه درس (اختیاری)' }
        }
      }
    }
  },
  {
    type: 'function',
    function: {
      name: 'get_problem_terms',
      description: 'اصطلاحاتی که کاربر در آن‌ها مشکل دارد (چند بار غلط زده).',
      parameters: {
        type: 'object',
        properties: {
          subId: { type: 'string', description: 'شناسه درس (اختیاری)' }
        }
      }
    }
  },

  // ---------- Category 3: Computed ----------
  {
    type: 'function',
    function: {
      name: 'get_streak',
      description: 'تعداد روزهای پیوسته مطالعه کاربر.',
      parameters: { type: 'object', properties: {} }
    }
  },
  {
    type: 'function',
    function: {
      name: 'get_achievements',
      description: 'لیست دستاوردهای بازشده و بازنشده کاربر.',
      parameters: { type: 'object', properties: {} }
    }
  },
  {
    type: 'function',
    function: {
      name: 'get_lesson_progress',
      description: 'درصد پیشرفت یک درس خاص (بر اساس جلسات مطالعه و گیت‌ها).',
      parameters: {
        type: 'object',
        properties: { subId: { type: 'string', description: 'شناسه درس' }, deck: { type: 'string', enum: ['terms', 'facts', 'all'], description: 'کدام دسته: اصطلاحات، چکیده‌ها یا هر دو (پیش‌فرض all)' } },
        required: ['subId']
      }
    }
  },
  {
    type: 'function',
    function: {
      name: 'get_all_courses_summary',
      description: 'خلاصه‌ی تمام درس‌ها: نام، درصد پیشرفت، تعداد دیده‌شده، سخت‌ها، مشکل‌دارها.',
      parameters: { type: 'object', properties: {} }
    }
  },
  {
    type: 'function',
    function: {
      name: 'get_mastery_summary',
      description: 'خلاصه تسلط بر اساس SM-2. تعداد اصطلاحات در هر سطح (new/learning/consolidated/mastered/relearning) و تعداد مرورهای موعد امروز.',
      parameters: {
        type: 'object',
        properties: { subId: { type: 'string', description: 'شناسه درس (اختیاری)' }, deck: { type: 'string', enum: ['terms', 'facts', 'all'], description: 'کدام دسته: اصطلاحات، چکیده‌ها یا هر دو (پیش‌فرض all)' } }
      }
    }
  },
  {
    type: 'function',
    function: {
      name: 'get_due_reviews',
      description: 'اصطلاحاتی که امروز موعد مرورشان رسیده است.',
      parameters: {
        type: 'object',
        properties: { subId: { type: 'string', description: 'شناسه درس (اختیاری)' }, deck: { type: 'string', enum: ['terms', 'facts', 'all'], description: 'کدام دسته: اصطلاحات، چکیده‌ها یا هر دو (پیش‌فرض all)' } }
      }
    }
  },

  // ---------- Category 4: Write (requires confirmation) ----------
  {
    type: 'function',
    function: {
      name: 'mark_as_hard',
      description: 'یک اصطلاح را به عنوان «سخت» علامت می‌زند. فقط با درخواست صریح کاربر.',
      parameters: {
        type: 'object',
        properties: {
          subId: { type: 'string', description: 'شناسه درس' },
          termEn: { type: 'string', description: 'اصطلاح انگلیسی' }
        },
        required: ['subId', 'termEn']
      }
    }
  },
  {
    type: 'function',
    function: {
      name: 'mark_as_problem',
      description: 'یک اصطلاح را به عنوان «مشکل‌دار» علامت می‌زند. فقط با درخواست صریح کاربر.',
      parameters: {
        type: 'object',
        properties: {
          subId: { type: 'string', description: 'شناسه درس' },
          termEn: { type: 'string', description: 'اصطلاح انگلیسی' }
        },
        required: ['subId', 'termEn']
      }
    }
  },
  {
    type: 'function',
    function: {
      name: 'unmark_term',
      description: 'علامت‌های سخت و مشکل‌دار یک اصطلاح را حذف می‌کند. فقط با درخواست صریح کاربر.',
      parameters: {
        type: 'object',
        properties: {
          subId: { type: 'string', description: 'شناسه درس' },
          termEn: { type: 'string', description: 'اصطلاح انگلیسی' }
        },
        required: ['subId', 'termEn']
      }
    }
  }
  ,
  // ---------- v6: محتوا (۸.۲) ----------
  {
    type: 'function',
    function: {
      name: 'search_content',
      description: 'جستجو در محتوای وِت (اصطلاحات و چکیده‌ها). فقط خلاصه برمی‌گرداند (حداکثر ۵ مورد: type, id, courseId, title, snippet). برای هر سؤال علمی اول این را صدا بزن، بعد get_content.',
      parameters: {
        type: 'object',
        properties: {
          query: { type: 'string', description: 'عبارت جستجو (فارسی یا انگلیسی یا شناسه مثل Phy-A012)' },
          types: { type: 'array', items: { type: 'string', enum: ['term', 'fact'] }, description: 'نوع نتیجه؛ پیش‌فرض هر دو' },
          courseId: { type: 'string', description: 'شناسه درس (اختیاری؛ پیش‌فرض درس فعلی)' },
          level: { type: 'string', enum: ['basic', 'challenge'], description: 'فقط برای چکیده' },
          limit: { type: 'number', description: 'حداکثر ۵' }
        },
        required: ['query']
      }
    }
  },
  {
    type: 'function',
    function: {
      name: 'get_content',
      description: 'متن کامل یک چکیده (q, a, anchor, sources, اصطلاحات مرتبط) یا یک اصطلاح (معنی، چکیده‌های مرتبط) با شناسه‌ی دقیق.',
      parameters: {
        type: 'object',
        properties: {
          type: { type: 'string', enum: ['fact', 'term'] },
          id: { type: 'string', description: 'شناسه، مثلاً Phy-A012 یا Phy-T027' }
        },
        required: ['type', 'id']
      }
    }
  },
  {
    type: 'function',
    function: {
      name: 'mark_fact_hard',
      description: 'یک چکیده را «سخت» علامت می‌زند (یا برمی‌دارد). فقط با درخواست صریح کاربر؛ تأیید کاربر لازم است.',
      parameters: {
        type: 'object',
        properties: {
          subId: { type: 'string', description: 'شناسه درس' },
          factId: { type: 'string', description: 'شناسه چکیده' },
          hard: { type: 'boolean', description: 'true = سخت، false = برداشتن علامت' }
        },
        required: ['subId', 'factId']
      }
    }
  }
];

// ---------- مورد ۲۸: فقط ابزارهای مرتبط با سؤال فرستاده شوند (برنامه و Worker هر دو از همین) ----------
const CONTENT_TOOLS = ['search_content', 'get_content'];
const TOOL_GROUPS = [
  [/علامت|بزن|بذار|بگذار|بردار|حذف|در ?آر|درار|خارج کن|اضافه|mark/i, ['mark_as_hard', 'mark_as_problem', 'unmark_term', 'mark_fact_hard']],
  [/سخت|دشوار|مشکل|علامت|hard/i, ['read_states', 'get_hard_terms', 'get_problem_terms']],
  [/مرور|امروز|موعد|سررسید|بخون|بخوان/, ['get_due_reviews', 'get_mastery_summary']],
  [/پیشرفت|آمار|درصد|تسلط|وضعیت|درس(م|ها)/, ['get_lesson_progress', 'get_all_courses_summary', 'get_mastery_summary']],
  [/آزمون|گیت|امتیاز|نمره|غلط|اشتباه|درست زدم|جواب(م|ها)/, ['read_sessions', 'read_answers']],
  [/فعالیت|تاریخچه|دیروز|هفته/, ['read_activity', 'read_sessions']],
  [/پشت ?سر ?هم|پیوسته|استریک|streak|دستاورد|مدال/i, ['get_streak', 'get_achievements']],
];
// سؤال شخصی که در هیچ گروهی نیفتاد → همه‌ی ابزارهای خواندنی (تا مدل داده نسازد)
const PERSONAL = /(^| )(من|خودم)( |$)|کردم|خوندم|خواندم|زدم|دارم|داشتم/;
const WRITE_TOOLS = new Set(TOOL_GROUPS[0][1]);

export function selectTools(question) {
  const q = String(question || '').replace(/ي/g, 'ی').replace(/ك/g, 'ک').replace(/\u200c/g, ' ');
  const names = new Set(CONTENT_TOOLS);
  let matched = false;
  for (const [re, list] of TOOL_GROUPS) if (re.test(q)) { matched = true; list.forEach(n => names.add(n)); }
  if (!matched && PERSONAL.test(q)) TOOLS.forEach(t => { if (!WRITE_TOOLS.has(t.function.name)) names.add(t.function.name); });
  return TOOLS.filter(t => names.has(t.function.name));
}

// سؤال = آخرین پیام کاربر پیش از دورهای ابزار؛ پاسخ کوتاه («آره انجام بده») پیام قبلی را هم می‌بیند
export function toolsForMessages(messages) {
  const firstTool = messages.findIndex(m => m.tool_calls?.length);
  const asked = (firstTool < 0 ? messages : messages.slice(0, firstTool)).filter(m => m.role === 'user').map(m => m.content || '');
  const last = asked.at(-1) || '';
  return selectTools(last.length < 25 ? `${asked.at(-2) || ''} ${last}` : last);
}
