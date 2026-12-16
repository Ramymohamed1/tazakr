# تذكّر · Tadhakkur

> أذكار الصباح والمساء بمصادرها، وورد قرآن يومي يفتكر الصفحة اللي وقفت عندها.
> Morning and evening adhkar with their references, and a daily Quran portion that remembers where you stopped.

موقع ثابت، بدون سيرفر: بيفتح بدون إنترنت بعد أول زيارة، وينفع يتثبّت على الشاشة الرئيسية. مفيش حسابات، مفيش تحليلات، ومفيش أي بيانات بتطلع من جهازك.

A static site with no server: it works offline after the first visit and can be installed to the home screen. No accounts, no analytics, and nothing leaves the device.

---

## إيه اللي بيعمله

- **أذكار الصباح والمساء** — ٢٦ ذكر للصباح و٢٤ للمساء، وكل ذكر تحته مصدره بالكتاب ورقم الحديث.
- **عدّاد لكل ذكر** — بتضغط مع كل مرة، والتقدّم بيتصفّر لوحده مع يوم جديد.
- **ورد قرآن يومي** — من ٦٠٤ صفحات بترقيم المصحف المدني، وبيبدأ من الصفحة اللي وقفت عندها، ولو فوّت يوم مش بيعدّي عليك.
- **مواقيت الصلاة** — لأي مدينة تختارها، ووقت أذكار الصباح والمساء مبني عليها.
- **أوفلاين** — كل حاجة محفوظة جوّه الموقع: النصوص والخط والمنطق.

## What it does

- **Morning and evening adhkar** — 26 morning and 24 evening remembrances, each with its own hadith reference.
- **A counter per dhikr**, reset daily.
- **A daily Quran portion** over the 604-page Madinah mushaf that resumes from the page you stopped on, and does not skip a page if you miss a day.
- **Prayer times** for the city you choose; the adhkar reminders are derived from them.
- **Offline**: text, fonts and logic all ship with the site.

---

## المصادر والتراخيص · Sources and licences

| المحتوى | المصدر | الترخيص |
| --- | --- | --- |
| الأذكار ومصادرها | **حصن المسلم من أذكار الكتاب والسنة** — سعيد بن علي بن وهف القحطاني، منقول من الكتاب ومنسَّق في [Morning-And-Evening-Adhkar-DB](https://github.com/Seen-Arabic/Morning-And-Evening-Adhkar-DB)، ومقارَن بفصل «أذكار الصباح والمساء» على [hisnmuslim.com](https://www.hisnmuslim.com) | بيانات المستودع: MIT. الكتاب نفسه عمل منشور لمؤلفه؛ الاستخدام هنا لعرض الأذكار بمصادرها مع نسبة النص لصاحبه |
| نص القرآن الكريم | **مشروع تنزيل** (Tanzil)، الرسم العثماني، ٦٢٣٦ آية في ٦٠٤ صفحات بترقيم المصحف المدني | موارد تنزيل متاحة للاستخدام **غير التجاري**، والنص لا يُعدَّل — [tanzil.net/docs/faq](https://tanzil.net/docs/faq) |
| الخط | **Amiri** (خالد حسني) | SIL Open Font License 1.1 — `fonts/OFL.txt` |
| بيانات المدن | **GeoNames** (`cities15000`) | CC BY 4.0 |
| الكود | هذا المستودع | MIT — `LICENSE` |

تفاصيل كل مصدر وما تغيّر فيه: [`CREDITS.md`](CREDITS.md).

**لمن يبني على المشروع:** نص القرآن لا يُعدَّل، ويُنسب إلى تنزيل؛ والاستخدام التجاري لنص تنزيل يحتاج مراجعة شروطهم أولًا. الأذكار تُنسب لصاحب الكتاب كما هي في `CREDITS.md`.

---

## الخصوصية · Privacy

- مفيش حسابات ولا تسجيل دخول.
- مفيش تحليلات ولا تتبّع ولا إعلانات.
- مفيش أي طلب لسيرفر خارجي وقت الاستخدام: الصفحة بتقرا من الكاش المحلي.
- المدينة اللي تختارها وعدّادات الأذكار وموضع الورد محفوظين في `localStorage` على جهازك، ومش بيتبعتوا لأي مكان.

## Running locally

The site uses ES modules and a service worker, so it needs to be served over HTTP (not opened as a `file://` path):

```bash
python3 -m http.server 8000
# then open http://localhost:8000
```

Any static server works; there is no build step and no dependencies.

## Deploying to GitHub Pages

Push the repository, then in **Settings → Pages** choose **Deploy from a branch**, the branch you want and the `/ (root)` folder. There is nothing to compile. All paths are relative, so it works from a project subpath such as `https://<user>.github.io/tadhakkur/`.

## بنية المشروع · Project layout

```
index.html              الصفحة الوحيدة
css/app.css             التنسيق
js/app.js               الواجهة والتوجيه (DOM فقط)
js/core/prayer.js       حساب المواقيت (منطق نقي، بدون DOM)
js/core/adhkar.js       منطق عدّادات الأذكار
js/core/wird.js         منطق الورد وموضع الوقوف
js/platform/storage.js  التخزين المحلي (الملف الوحيد اللي بيعرف فين البيانات)
js/platform/notifier.js طبقة التنبيه (قابلة للاستبدال أو الإزالة)
data/                   النصوص: الأذكار، المصحف، أسماء السور، المدن
fonts/                  خط Amiri + رخصته
sw.js                   كاش أوفلاين
```

`js/core/` مفيهوش أي اعتماد على المتصفح، فلو المشروع انتقل لتطبيق موبايل، المنطق ده ينتقل زي ما هو.

## إيه اللي مش بيعمله (بشكل مقصود) · What it deliberately does not do

- **مفيش تنبيهات جوّه الموقع خالص.** المتصفح مش بيسمح لموقع إنه يصحّي الجهاز والتطبيق مقفول، والتنبيه اللي بيفوّت أيام أسوأ من مفيش تنبيه. اللي عايز يضيف تنبيه لاحقًا يلاقي المدخل كله في `js/platform/notifier.js` (الواجهة موجودة وفاضية، ومفيش أي ملف تاني بيتأثر).
- **مفيش صوت ولا تفسير ولا ترجمة.** النصوص بس.
- **طريقة حساب واحدة** للمواقيت: الهيئة المصرية العامة للمساحة (الفجر ١٩٫٥°، العشاء ١٧٫٥°، العصر على مذهب الشافعي).
- **مفيش مزامنة بين الأجهزة**، لأن مفيش حسابات.
- **مفيش تطبيق متجر** — الموقع ده هو المنتج.
- **مفيش نص مش متأكدين من مصدره.** اللي مش بيتأكد بيتشال، مش بيتكتب بالتخمين.

## المساهمة · Contributing

أي تصحيح في نص ذكر لازم يرجّع لمصدره (الكتاب ورقم الحديث)، وأي تصحيح في نص القرآن لازم يطابق نسخة تنزيل. الاقتراحات على الكود والواجهة مرحّب بيها.

## License

الكود: MIT (see `LICENSE`). النصوص والخطوط والبيانات: كما هو مذكور في جدول المصادر أعلاه.
