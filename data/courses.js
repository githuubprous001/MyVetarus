// فهرست درس‌ها. افزودن درس = محتوا + یک ردیف اینجا (قانون بخش ۲۲). تغییر app.js = علامت خطای معماری.
// status: ready | beta | hidden   — hidden در فهرست و Palette دیده نمی‌شود. ارتقا فقط با Readiness Gate (scripts/readiness-gate.mjs).
// content: { dir?: './data/lessons/<sub>/', terms?: './data/<sub>.js', facts?: './data/<sub>.facts.js' }  (قابلیت‌ها از محتوای بارگذاری‌شده محاسبه می‌شوند)
//   dir  = «درس JSON» (V6.5.0): lesson.json + terms/ + facts/ (اولویت‌دار). terms/facts = قالب قدیمی md→js که فقط تا جایگزینی درس می‌ماند.
//   prefix = پیشوند اصطلاح‌ها (T-<prefix>-001) | factPrefix = پیشوند چکیده‌ها (<factPrefix>-001) — هر دو مطابق فایل‌های ۲۰ درس.
//   idStyle:'field' (فیزیولوژی) = شناسه‌ی Phy-T001 و Phy-A001 با شماره‌ی پیوسته بین درس‌ها (core/ids.js)
//   abbrObject (فقط physio1) = abbr به شکل {short, full} هم پذیرفته می‌شود
//   افزودن درس: پوشه‌ی data/lessons/<sub>/ را بگذار ← node scripts/lessons.mjs check <sub> ← node scripts/lessons.mjs activate <sub>
export const COURSES = [
  { id:'physiology', name:'فیزیولوژی', icon:'🧬', subs:[
    { id:'physio1', name:'فیزیولوژی ۱', prefix:'Phy', factPrefix:'Phy', idStyle:'field', abbrObject:true, content:{ dir:'./data/lessons/physio1/' }, status:'beta' },
    { id:'physio2', name:'فیزیولوژی ۲', prefix:'Phy', factPrefix:'Phy', idStyle:'field', content:{ dir:'./data/lessons/physio2/' }, status:'beta' },
    { id:'physio3', name:'فیزیولوژی ۳', prefix:'Phy', factPrefix:'Phy', idStyle:'field', content:{ dir:'./data/lessons/physio3/' }, status:'beta' },
  ]},
  { id:'anatomy', name:'آناتومی سیستماتیک', icon:'🦴', subs:[
    { id:'anat1', name:'آناتومی ۱', prefix:'AN1', factPrefix:'A1', content:{ dir:'./data/lessons/anat1/' }, status:'hidden' },
    { id:'anat2', name:'آناتومی ۲', prefix:'AN2', factPrefix:'A2', content:{ dir:'./data/lessons/anat2/' }, status:'hidden' },
  ]},
  { id:'topo', name:'آناتومی توپوگرافیک', icon:'🗺', subs:[
    { id:'topo1', name:'آناتومی توپوگرافیک', prefix:'TP1', factPrefix:'AT', content:{ dir:'./data/lessons/topo1/' }, status:'hidden' },
  ]},
  { id:'pharma', name:'فارماکولوژی', icon:'💊', subs:[
    { id:'pharma1', name:'فارماکولوژی ۱', prefix:'PH1', factPrefix:'PH1', content:{ dir:'./data/lessons/pharma1/' }, status:'hidden' },
    { id:'pharma2', name:'فارماکولوژی ۲', prefix:'PH2', factPrefix:'PH2', content:{ dir:'./data/lessons/pharma2/' }, status:'hidden' },
  ]},
  { id:'path', name:'آسیب‌شناسی', icon:'🔬', subs:[
    { id:'path1', name:'آسیب‌شناسی عمومی', prefix:'PA1', factPrefix:'GP', content:{ dir:'./data/lessons/path1/' }, status:'hidden' },
    { id:'path2', name:'آسیب‌شناسی اختصاصی', prefix:'PA2', factPrefix:'SP', content:{ dir:'./data/lessons/path2/' }, status:'hidden' },
  ]},
  { id:'viro', name:'ویروس‌شناسی', icon:'🦠', subs:[
    { id:'viro1', name:'ویروس‌شناسی', prefix:'VR1', factPrefix:'VI', content:{ dir:'./data/lessons/viro1/' }, status:'hidden' },
  ]},
  { id:'immuno', name:'ایمنی‌شناسی', icon:'🛡', subs:[
    { id:'immuno1', name:'ایمنی‌شناسی بنیادی', prefix:'IM1', factPrefix:'IM', content:{ dir:'./data/lessons/immuno1/' }, status:'hidden' },
  ]},
  { id:'animal', name:'پرورش دام', icon:'🐄', subs:[
    { id:'animal1', name:'پرورش دام', prefix:'AB1', factPrefix:'AP', content:{ dir:'./data/lessons/animal1/' }, status:'hidden' },
  ]},
  { id:'poultry', name:'پرورش طیور', icon:'🐔', subs:[
    { id:'poultry1', name:'پرورش طیور', prefix:'PL1', factPrefix:'PL', content:{ dir:'./data/lessons/poultry1/' }, status:'hidden' },
  ]},
  { id:'helminth', name:'کرم‌شناسی', icon:'🪱', subs:[
    { id:'nematode', name:'کرم‌های گرد', prefix:'NM1', factPrefix:'NE', content:{ dir:'./data/lessons/nematode/' }, status:'hidden' },
    { id:'cestode', name:'کرم‌های پهن', prefix:'CS1', factPrefix:'CE', content:{ dir:'./data/lessons/cestode/' }, status:'hidden' },
  ]},
  { id:'protozoa', name:'تک‌یاخته و بندپایان', icon:'🦟', subs:[
    { id:'proto1', name:'تک‌یاخته‌ها', prefix:'PR1', factPrefix:'PZ', content:{ dir:'./data/lessons/proto1/' }, status:'hidden' },
    { id:'arthro', name:'بندپایان', prefix:'AR1', factPrefix:'AR', content:{ dir:'./data/lessons/arthro/' }, status:'hidden' },
  ]},
  { id:'fungi', name:'قارچ‌شناسی', icon:'🍄', subs:[
    { id:'fungi1', name:'قارچ و مایکوتوکسین', prefix:'FG1', factPrefix:'MY', content:{ dir:'./data/lessons/fungi1/' }, status:'hidden' },
  ]},
  { id:'bact', name:'باکتری‌شناسی', icon:'🧫', subs:[
    { id:'bact1', name:'باکتری‌شناسی اختصاصی', prefix:'BC1', factPrefix:'BC', content:{ dir:'./data/lessons/bact1/' }, status:'hidden' },
  ]},
];