import {
  prayerTimes, zonedDateParts, nextPrayer, nextAdhkar, adhkarMoments,
  PRAYER_KEYS, PRAYER_LABELS, METHOD,
} from './core/prayer.js';
import { TOTAL_PAGES, portionFor, advanceWird, khatmaProgress } from './core/wird.js';
import { dayKey, ensureToday, addRepetition, countFor, progress } from './core/adhkar.js';
import { storage } from './platform/storage.js';
import { notifier } from './platform/notifier.js';

const app = document.getElementById('app');
const topbar = document.querySelector('.topbar');
const tabbar = document.getElementById('tabbar');
const dateLabel = document.getElementById('today-date');

const AR_DIGITS = '٠١٢٣٤٥٦٧٨٩';
const arNum = (n) => String(n).replace(/\d/g, (d) => AR_DIGITS[Number(d)]);

const state = storage.load();
state.adhkar = ensureToday(state.adhkar, new Date());

let cache = { adhkar: null, quran: null, surahs: null, cities: null };
let wirdView = null;
let cityQuery = '';

function save() { storage.save(state); }

const city = () => state.location;

function arTime(date) {
  if (!date) return '—';
  return new Intl.DateTimeFormat('ar-EG', {
    hour: 'numeric', minute: '2-digit', timeZone: city()?.t || undefined,
  }).format(date);
}

function humanGap(ms) {
  if (ms <= 0) return 'دلوقتي';
  const mins = Math.round(ms / 60000);
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  if (h && m) return `${arNum(h)} ساعة و${arNum(m)} دقيقة`;
  if (h) return `${arNum(h)} ساعة`;
  return `${arNum(m)} دقيقة`;
}

async function loadAdhkar() {
  if (!cache.adhkar) cache.adhkar = await fetch('data/adhkar.json').then((r) => r.json());
  return cache.adhkar;
}
async function loadQuran() {
  if (!cache.quran) {
    const [q, s] = await Promise.all([
      fetch('data/quran.json').then((r) => r.json()),
      fetch('data/surahs.json').then((r) => r.json()),
    ]);
    cache.quran = { ...q, surahs: s };
    cache.surahs = s;
  }
  return cache.quran;
}
async function loadCities() {
  if (!cache.cities) cache.cities = await fetch('data/cities.json').then((r) => r.json());
  return cache.cities;
}

/* ------------------------------------------------------------------ views */

function bindCitySearch() {
  const input = document.getElementById('city-search');
  if (!input) return;
  input.addEventListener('input', (event) => {
    cityQuery = event.target.value;
    const caret = event.target.selectionStart ?? cityQuery.length;
    app.innerHTML = viewCity();
    bindCitySearch();
    const again = document.getElementById('city-search');
    if (!again) return;
    again.focus();
    try { again.setSelectionRange(caret, caret); } catch { /* not all inputs support it */ }
  });
}

const normArabic = (text) => text
  .replace(/[\u064B-\u0652\u0670\u0640]/g, '')
  .replace(/[\u0623\u0625\u0622\u0671]/g, '\u0627')
  .replace(/\u0649/g, '\u064a')
  .replace(/\u0629/g, '\u0647')
  .trim();

function viewCity() {
  const list = cache.cities || [];
  const q = cityQuery.trim();
  const nq = normArabic(q);
  const matches = q
    ? list.filter((c) => normArabic(c.n).includes(nq) || c.e.toLowerCase().includes(q.toLowerCase()))
    : [...list].sort((a, b) => (b.p || 0) - (a.p || 0)).slice(0, 60);
  const rows = matches.slice(0, 60).map((c, i) => `
    <button class="city-row" data-act="pick-city" data-lat="${c.lat}" data-lon="${c.lon}" data-name="${c.n}" data-e="${c.e}" data-tz="${c.t}">
      <span class="city-name">${c.n}</span>
      <span class="city-meta">${c.e}${c.c ? ` · ${c.c}` : ''}</span>
    </button>`).join('');

  return `
    <div class="list-head"><h1>${city() ? 'غيّر المدينة' : 'اختار مدينتك'}</h1></div>
    <div class="setting">
      <p style="margin-bottom:12px">مواقيت الصلاة بتتحسب لإحداثيات المدينة اللي تختارها. الاختيار بيتحفظ على جهازك بس، ومش بيتبعت لأي مكان.</p>
      <input id="city-search" class="search" type="search" inputmode="search" placeholder="اكتب اسم المدينة…" value="${q.replace(/"/g, '&quot;')}" autocomplete="off">
    </div>
    <div class="city-list">${rows || '<div class="empty">مفيش نتيجة، جرّب اسم تاني.</div>'}</div>
    <div class="note info" style="margin-top:14px">المواقيت بطريقة ${METHOD.name}، والعصر على مذهب الشافعي. لو مدينتك مش في القايمة، اختار أقرب مدينة ليك.</div>
  `;
}

function viewHome() {
  const now = new Date();
  const next = nextAdhkar(now, state.settings, city());
  const moments = adhkarMoments(next.day, state.settings, city());
  const times = prayerTimes(zonedDateParts(now, city().t), city());
  const np = nextPrayer(now, city());
  const morning = cache.adhkar?.morning ?? [];
  const evening = cache.adhkar?.evening ?? [];
  const pm = progress(state.adhkar, 'morning', morning);
  const pe = progress(state.adhkar, 'evening', evening);
  const portion = portionFor(state.wird);
  const khatma = Math.round(khatmaProgress(state.wird) * 100);
  const badge = (p) => (p.done === p.total && p.total ? 'تم ✓' : `${arNum(p.done)}/${arNum(p.total)}`);

  const pill = (key) => {
    const at = times[key];
    return `<div class="prayer${np.key === key ? ' now' : ''}"><span>${PRAYER_LABELS[key]}</span><b>${at ? arTime(at) : '—'}</b></div>`;
  };

  return `
    <section class="hero">
      <svg class="hero-mark" viewBox="0 0 64 64" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.1"><circle cx="32" cy="32" r="27"/><path d="M32 5l4.9 12.1L49 12l-4.9 12.1L56 32l-11.9 4.9L49 49l-12.1-4.9L32 56l-4.9-11.9L15 49l4.9-12.1L8 32l11.9-4.9L15 15l12.1 4.9z"/></svg>
      <div class="hero-top">
        <span class="hero-label">الذكر القادم</span>
        <span class="pill">${next.kind === 'morning' ? 'صباح' : 'مساء'}</span>
      </div>
      <h1>${next.kind === 'morning' ? 'أذكار الصباح' : 'أذكار المساء'}</h1>
      <div class="hero-count" id="next-count">بعد <b>${humanGap(next.at - now)}</b></div>
      <div class="hero-at" id="next-at">${next.kind === 'morning' ? 'الفجر' : 'العصر'} ${arTime(moments[next.kind])}</div>
      <a class="hero-cta" href="#/${next.kind}">ابدأ الأذكار
        <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M14 6l-6 6 6 6"/></svg>
      </a>
    </section>

    <div class="prayers">${PRAYER_KEYS.map(pill).join('')}</div>

    <div class="section-title"><h2>النهارده</h2><a href="#/city" style="font-size:.72rem;color:var(--ink-faint)">${city().n} · غيّر</a></div>
    <div class="actions">
      <a class="action${pm.done === pm.total ? ' done' : ''}" href="#/morning">
        <span class="badge">${badge(pm)}</span>
        <span class="ico"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><circle cx="12" cy="12.6" r="4"/><path d="M12 3.6v2.2M4.6 12.6H2.6M21.4 12.6h-2M6.8 7.4 5.4 6M17.2 7.4 18.6 6"/></svg></span>
        <h3>أذكار الصباح</h3>
        <p>${arNum(morning.length)} ذكر · بعد الفجر</p>
      </a>
      <a class="action${pe.done === pe.total ? ' done' : ''}" href="#/evening">
        <span class="badge">${badge(pe)}</span>
        <span class="ico"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M20 14.4A8.2 8.2 0 0 1 9.6 4a8.4 8.4 0 1 0 10.4 10.4z"/></svg></span>
        <h3>أذكار المساء</h3>
        <p>${arNum(evening.length)} ذكر · بعد العصر</p>
      </a>
      <a class="action" href="#/wird">
        <span class="badge">${arNum(khatma)}٪</span>
        <span class="ico"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"><path d="M12 6.6C10.4 5.2 8.3 4.5 5.4 4.5c-.8 0-1.5.1-2.2.2v13.1c.7-.1 1.4-.2 2.2-.2 2.9 0 5 .7 6.6 2.1 1.6-1.4 3.7-2.1 6.6-2.1.8 0 1.5.1 2.2.2V4.7c-.7-.1-1.4-.2-2.2-.2-2.9 0-5 .7-6.6 2.1z"/><path d="M12 6.6v13"/></svg></span>
        <h3>ورد القرآن</h3>
        <p>صفحة ${arNum(portion.start)}${portion.size > 1 ? ` إلى ${arNum(portion.end)}` : ''} · ${arNum(portion.size)} صفحة</p>
      </a>
    </div>

    <div class="section-title"><h2>وردك</h2><a href="#/wird">افتح المصحف</a></div>
    <div class="wird-card">
      <div class="wird-head">
        <h3>${state.wird.lastDoneDate === dayKey(now) ? 'خلصت ورد النهارده ✓' : 'ورد النهارده مستنيك'}</h3>
        <span class="pages">من صفحة ${arNum(portion.start)}</span>
      </div>
      <div class="progress"><i style="width:${Math.max(2, khatma)}%"></i></div>
      <div class="wird-foot">
        <span>${arNum(state.wird.completed ?? 0)} من ${arNum(TOTAL_PAGES)} صفحة</span>
        <span>${arNum(khatma)}٪ من الختمة</span>
      </div>
    </div>
  `;
}

function viewAdhkar(kind) {
  const items = cache.adhkar?.[kind] ?? [];
  const title = kind === 'morning' ? 'أذكار الصباح' : 'أذكار المساء';
  const p = progress(state.adhkar, kind, items);
  const moment = adhkarMoments(zonedDateParts(new Date(), city().t), state.settings, city())[kind];

  const cards = items.map((item, i) => {
    const count = countFor(state.adhkar, kind, i);
    const done = count >= item.c;
    return `
      <article class="dhikr${done ? ' done' : ''}" data-index="${i}">
        <p class="dhikr-text">${item.t}</p>
        <div class="dhikr-foot">
          <button class="counter" data-act="rep" data-kind="${kind}" data-index="${i}" ${done ? 'disabled' : ''}>
            <span>${done ? 'تم ✓' : `${arNum(count)} من ${arNum(item.c)}`}</span>
          </button>
          <button class="source-toggle" data-act="source" aria-expanded="false">
            المصدر
            <svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9l6 6 6-6"/></svg>
          </button>
        </div>
        <div class="source">${item.s}</div>
      </article>`;
  }).join('');

  return `
    <div class="list-head">
      <h1>${title}</h1>
      <span class="count">${moment ? arTime(moment) : ''}</span>
    </div>
    <div class="sticky-progress">
      <div class="progress"><i id="adhkar-progress" style="width:${Math.max(1, p.ratio * 100)}%"></i></div>
      <div class="wird-foot"><span id="adhkar-progress-label">${arNum(p.done)} من ${arNum(p.total)}</span><span>اضغط العدّاد مع كل مرة</span></div>
    </div>
    ${cards || '<div class="empty">جارٍ التحميل…</div>'}
  `;
}

const bareWord = (w) => w
  .replace(/[\u064B-\u0652\u0670\u0640\u06D6-\u06ED\u08F0-\u08FF]/g, '')
  .replace(/[\u0671\u0623\u0625\u0622]/g, '\u0627');

const BISMILLAH_WORDS = ['\u0628\u0633\u0645', '\u0627\u0644\u0644\u0647', '\u0627\u0644\u0631\u062d\u0645\u0646', '\u0627\u0644\u0631\u062d\u064a\u0645'];

function startsWithBasmala(text) {
  const words = text.trim().split(/\s+/).slice(0, 4).map(bareWord);
  return words.length === 4 && BISMILLAH_WORDS.every((w, i) => words[i] === w);
}

function stripBasmala(text) {
  return startsWithBasmala(text) ? text.trim().split(/\s+/).slice(4).join(' ') : text;
}

function renderPage(page, quran) {
  let html = '';
  for (const a of page.ay) {
    if (a.a === 1) {
      const s = quran.surahs[a.s];
      const showBasmala = a.s !== 1 && a.s !== 9;
      html += `<div class="surah-head"><h3>${s?.name ?? ''}</h3>${showBasmala ? '<div class="bism">\u0628\u0650\u0633\u0645\u0650 \u0671\u0644\u0644\u064e\u0651\u0647\u0650 \u0671\u0644\u0631\u064e\u0651\u062d\u0652\u0645\u064e\u0670\u0646\u0650 \u0671\u0644\u0631\u064e\u0651\u062d\u0650\u064a\u0645\u0650</div>' : ''}</div>`;
    }
    const text = a.a === 1 && a.s !== 1 ? stripBasmala(a.t) : a.t;
    html += `${text}<span class="ayah-num">${arNum(a.a)}</span> `;
  }
  return html;
}

function viewWird(quran) {
  const portion = portionFor(state.wird);
  const current = wirdView ?? portion.start;
  const page = quran.pages.find((p) => p.n === current) ?? quran.pages[0];
  const doneToday = state.wird.lastDoneDate === dayKey(new Date());
  const names = [...new Set(page.ay.map((a) => quran.surahs[a.s]?.name).filter(Boolean))];

  return `
    <div class="list-head">
      <h1>وردي</h1>
      <span class="count">${doneToday ? 'خلصت النهارده ✓' : `من صفحة ${arNum(portion.start)}`}</span>
    </div>
    <div class="wird-card" style="margin-bottom:14px">
      <div class="wird-head">
        <h3>${portion.size > 1 ? `ورد اليوم: صفحات ${arNum(portion.start)}–${arNum(portion.end)}` : `ورد اليوم: صفحة ${arNum(portion.start)}`}</h3>
        <span class="pages">${arNum(portion.size)} صفحة</span>
      </div>
      <div class="progress"><i style="width:${Math.max(2, khatmaProgress(state.wird) * 100)}%"></i></div>
      <div class="wird-foot"><span>${arNum(state.wird.completed ?? 0)} من ${arNum(TOTAL_PAGES)} صفحة</span><span>${arNum(Math.round(khatmaProgress(state.wird) * 100))}٪</span></div>
      <div class="btn-row">
        <button class="btn primary" data-act="wird-done">${doneToday ? 'زَوِّد ورد كمان' : 'خلصت الورد'}</button>
        <button class="btn" data-act="wird-goto" data-page="${portion.start}">روح لأول ورد النهارده</button>
      </div>
    </div>

    <div class="reader">
      <div class="reader-meta">
        <span>صفحة ${arNum(current)} · الجزء ${arNum(page.j)}</span>
        <span>${names.join(' · ')}</span>
      </div>
      <div class="mushaf">${renderPage(page, quran)}</div>
      <div class="reader-nav">
        <button class="btn" data-act="wird-page" data-page="${current - 1}" ${current <= 1 ? 'disabled' : ''}>السابقة</button>
        <span style="font-size:.76rem;color:var(--ink-faint)">${arNum(current)} / ${arNum(TOTAL_PAGES)}</span>
        <button class="btn" data-act="wird-page" data-page="${current + 1}" ${current >= TOTAL_PAGES ? 'disabled' : ''}>التالية</button>
      </div>
    </div>
    <div class="note info" style="margin-top:14px">موضعك في الورد محفوظ على الجهاز، فلو قفلت الموقع أو ريستارت الموبايل هترجع لنفس الصفحة. نص المصحف بخط المصحف المدني (٦٠٤ صفحات) ومحفوظ جوّه التطبيق، يعني بيقرا بدون إنترنت.</div>
  `;
}

function viewSettings() {
  const seg = (value, options, act) => options.map(([v, label]) =>
    `<button data-act="${act}" data-value="${v}" aria-pressed="${String(value) === String(v)}">${label}</button>`).join('');
  return `
    <div class="list-head"><h1>الإعدادات</h1></div>

    <div class="setting">
      <div class="setting-row">
        <div><h3>المدينة</h3><p>${city().n}${city().e ? ` — ${city().e}` : ''}</p></div>
        <a class="btn" href="#/city">غيّر</a>
      </div>
      <div class="note info" style="margin-top:10px">المواقيت محسوبة لإحداثيات ${city().lat.toFixed(3)}، ${city().lon.toFixed(3)} بطريقة ${METHOD.name}. الاختيار محفوظ على جهازك بس.</div>
    </div>

    <div class="setting">
      <h3>ورد القرآن يوميًا</h3>
      <p>كام صفحة تحب تقراها في اليوم.</p>
      <div class="seg" style="margin-top:10px">${seg(state.wird.pagesPerDay, [[1, 'صفحة'], [2, '٢ صفحات'], [4, '٤ صفحات']], 'pages')}</div>
    </div>

    <div class="setting">
      <h3>وقت أذكار الصباح</h3>
      <p>الأساس الفجر، وتقدر تأخّرها.</p>
      <div class="seg" style="margin-top:10px">${seg(state.settings.morningOffset, [[0, 'عند الفجر'], [15, 'بعد ١٥ د'], [30, 'بعد ٣٠ د']], 'morning-offset')}</div>
    </div>

    <div class="setting">
      <h3>وقت أذكار المساء</h3>
      <p>الأساس العصر، وتقدر تأخّرها.</p>
      <div class="seg" style="margin-top:10px">${seg(state.settings.eveningOffset, [[0, 'عند العصر'], [15, 'بعد ١٥ د'], [30, 'بعد ٣٠ د']], 'evening-offset')}</div>
    </div>

    <div class="setting">
      <h3>تثبيت على الشاشة</h3>
      <p>على أندرويد من كروم: قائمة النقط التلاتة ← «إضافة إلى الشاشة الرئيسية». على آيفون من سفاري: زر المشاركة ← «إضافة إلى الشاشة الرئيسية». بعدها بيفتح بدون إنترنت، وبيحافظ على موضعك في الورد أكتر.</p>
    </div>

    <div class="setting">
      <h3>المصادر والمنهج</h3>
      <p>الأذكار بمصادرها، ونص المصحف وطبعته، وطريقة حساب المواقيت.</p>
      <div class="btn-row"><a class="btn" href="#/sources">افتح صفحة المصادر</a></div>
    </div>

    <div class="setting">
      <h3>تصفير التقدّم</h3>
      <p>بيمسح عدّادات الأذكار وموضع الورد، وبيرجّع الورد لأول المصحف. المدينة بتفضل زي ما هي.</p>
      <div class="btn-row"><button class="btn" data-act="reset">امسح التقدّم</button></div>
    </div>
  `;
}

function viewSources() {
  return `
    <div class="list-head"><h1>المصادر</h1></div>
    <div class="setting">
      <h3>الأذكار</h3>
      <ul class="sources-list">
        <li><b>حصن المسلم من أذكار الكتاب والسنة</b> — سعيد بن علي بن وهف القحطاني. أذكار الصباح والمساء، وكل ذكر تحته مصدره بالكتاب ورقم الحديث.</li>
        <li>النص منسوخ من الكتاب ومنسَّق في قاعدة بيانات <b>Morning-And-Evening-Adhkar-DB</b> (رخصة MIT)، ومقارَن ذكرًا بذكر مع نص الفصل على <b>hisnmuslim.com</b>.</li>
        <li>اللي مش اتأكدنا من مصدره اتشال، مش اتكتب بالتخمين.</li>
      </ul>
    </div>
    <div class="setting">
      <h3>القرآن الكريم</h3>
      <ul class="sources-list">
        <li><b>الرسم العثماني</b> بنص مشروع تنزيل (Tanzil)، ٦٢٣٦ آية، ٦٠٤ صفحات بترقيم المصحف المدني.</li>
        <li>النص محفوظ جوّه التطبيق، يعني بيقرا بدون إنترنت ومن غير أي تعديل على الحروف.</li>
      </ul>
    </div>
    <div class="setting">
      <h3>مواقيت الصلاة</h3>
      <ul class="sources-list">
        <li>محسوبة على الجهاز لإحداثيات المدينة اللي تختارها، من غير أي اتصال بالإنترنت.</li>
        <li>طريقة <b>${METHOD.name}</b>: الفجر ١٩٫٥°، العشاء ١٧٫٥°، والعصر على مذهب الشافعي.</li>
        <li>الأوقات بتوقيت المدينة المختارة، فالتوقيت الصيفي بيتظبط لوحده.</li>
      </ul>
    </div>
    <div class="setting">
      <h3>الخصوصية</h3>
      <p>مفيش حسابات، ومفيش تحليلات، ومفيش أي طلب لسيرفر خارجي وقت الاستخدام. كل حاجة — المدينة وعدّادات الأذكار وموضع الورد — محفوظة على جهازك.</p>
    </div>
  `;
}

/* ---------------------------------------------------------------- routing */

function route() {
  const hash = location.hash.replace(/^#\/?/, '');
  return hash.split('?')[0] || 'home';
}

async function render() {
  let r = route();
  if (!state.location && r !== 'city' && r !== 'sources') r = 'city';
  if (state.location && r === 'city' && !wirdView) { /* keep the picker open when chosen deliberately */ }

  tabbar.querySelectorAll('a').forEach((a) => {
    a.classList.toggle('active', a.dataset.tab === r);
  });
  const now = new Date();
  dateLabel.textContent = new Intl.DateTimeFormat('ar-EG', {
    weekday: 'long', day: 'numeric', month: 'long',
    timeZone: state.location?.t || undefined,
  }).format(now);

  if (r === 'city') {
    await loadCities();
    app.innerHTML = viewCity();
    bindCitySearch();
  } else if (r === 'morning' || r === 'evening') {
    await loadAdhkar();
    app.innerHTML = viewAdhkar(r);
  } else if (r === 'wird') {
    const quran = await loadQuran();
    app.innerHTML = viewWird(quran);
  } else if (r === 'settings') {
    app.innerHTML = viewSettings();
  } else if (r === 'sources') {
    app.innerHTML = viewSources();
  } else {
    await loadAdhkar();
    app.innerHTML = viewHome();
  }
}

/* --------------------------------------------------------------- behaviour */

function toast(message) {
  let t = document.querySelector('.toast');
  if (!t) { t = document.createElement('div'); t.className = 'toast'; document.body.appendChild(t); }
  t.textContent = message;
  requestAnimationFrame(() => t.classList.add('show'));
  clearTimeout(t._h);
  t._h = setTimeout(() => t.classList.remove('show'), 2400);
}

app.addEventListener('click', async (event) => {
  const target = event.target.closest('[data-act]');
  if (!target) return;
  const act = target.dataset.act;

  if (act === 'pick-city') {
    state.location = {
      n: target.dataset.name,
      e: target.dataset.e,
      lat: Number(target.dataset.lat),
      lon: Number(target.dataset.lon),
      t: target.dataset.tz,
    };
    save();
    if (location.hash && location.hash !== '#/' && location.hash !== '#') location.hash = '#/';
    await render();
    return;
  }

  if (act === 'rep') {
    const kind = target.dataset.kind;
    const index = Number(target.dataset.index);
    const items = cache.adhkar[kind];
    const item = items[index];
    const count = addRepetition(state.adhkar, kind, index, item.c);
    save();
    const card = target.closest('.dhikr');
    const done = count >= item.c;
    target.querySelector('span').textContent = done ? 'تم ✓' : `${arNum(count)} من ${arNum(item.c)}`;
    if (done) { card.classList.add('done'); target.disabled = true; }
    const p = progress(state.adhkar, kind, items);
    const bar = document.getElementById('adhkar-progress');
    const label = document.getElementById('adhkar-progress-label');
    if (bar) bar.style.width = `${Math.max(1, p.ratio * 100)}%`;
    if (label) label.textContent = `${arNum(p.done)} من ${arNum(p.total)}`;
    if (p.done === p.total) toast(`تمّت أذكار ${kind === 'morning' ? 'الصباح' : 'المساء'} ✓`);
    return;
  }

  if (act === 'source') {
    const source = target.closest('.dhikr').querySelector('.source');
    const open = source.classList.toggle('open');
    target.setAttribute('aria-expanded', String(open));
    return;
  }

  if (act === 'wird-done') {
    state.wird = advanceWird(state.wird, dayKey(new Date()));
    save();
    wirdView = state.wird.nextPage;
    await render();
    toast(`تم الورد ✓ نكمل من صفحة ${arNum(state.wird.nextPage)}`);
    return;
  }

  if (act === 'wird-page' || act === 'wird-goto') {
    wirdView = Number(target.dataset.page);
    await render();
    return;
  }

  if (act === 'pages') {
    state.wird.pagesPerDay = Number(target.dataset.value);
    save();
    await render();
    return;
  }

  if (act === 'morning-offset' || act === 'evening-offset') {
    state.settings[act === 'morning-offset' ? 'morningOffset' : 'eveningOffset'] = Number(target.dataset.value);
    save();
    await render();
    return;
  }

  if (act === 'reset') {
    const loc = state.location;
    storage.clear();
    Object.assign(state, storage.load());
    state.location = loc;
    state.adhkar = ensureToday(null, new Date());
    save();
    await render();
    toast('اتصفّر');
  }
});

window.addEventListener('hashchange', render);
window.addEventListener('scroll', () => topbar.classList.toggle('scrolled', window.scrollY > 4), { passive: true });

function tick() {
  const countEl = document.getElementById('next-count');
  if (!countEl || !state.location) return;
  const now = new Date();
  const next = nextAdhkar(now, state.settings, state.location);
  const moments = adhkarMoments(next.day, state.settings, state.location);
  countEl.innerHTML = `بعد <b>${humanGap(next.at - now)}</b>`;
  const atEl = document.getElementById('next-at');
  if (atEl) atEl.textContent = `${next.kind === 'morning' ? 'الفجر' : 'العصر'} ${arTime(moments[next.kind])}`;
}
setInterval(tick, 30000);
document.addEventListener('visibilitychange', () => { if (!document.hidden) tick(); });

/* ------------------------------------------------------------------- boot */
(async function boot() {
  document.documentElement.dataset.version = '2026-12-17';
  await notifier.init();
  await loadAdhkar();
  if (state.location) await loadCities();
  await render();
  if ('serviceWorker' in navigator) {
    let hadController = Boolean(navigator.serviceWorker.controller);
    navigator.serviceWorker.addEventListener('controllerchange', () => {
      if (!hadController) { hadController = true; return; }
      location.reload();
    });
    try {
      await navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' });
    } catch (error) {
      console.warn('service worker registration failed', error);
    }
  }
})();
