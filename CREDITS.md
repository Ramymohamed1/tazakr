# المصادر · Credits and licences

كل محتوى في هذا المشروع جه من مصدر مكتوب. الصفحة دي بتقول كل حاجة جاية منين، وترخيصها إيه، وإيه اللي اتغيّر فيها.

Every piece of content here comes from a documented source. This page says where each one comes from, what its licence is, and what was changed.

---

## 1. الأذكار — Adhkar

**الكتاب:** حصن المسلم من أذكار الكتاب والسنة — سعيد بن علي بن وهف القحطاني.
**Chapter used:** «أذكار الصباح والمساء».

**البيانات المهيكلة:** [Seen-Arabic/Morning-And-Evening-Adhkar-DB](https://github.com/Seen-Arabic/Morning-And-Evening-Adhkar-DB) — ملف `ar.json`، رخصة **MIT**. المستودع ده بيقول إنه مجمّع من الكتاب المطبوع ومن شروحه، وكل ذكر فيه معاه `source` فيه اسم الكتاب ورقم الحديث.

**المقارنة:** كل ذكر قارنّاه مع نص فصل «أذكار الصباح والمساء» على [hisnmuslim.com](https://www.hisnmuslim.com) (واجهة الكتاب الرسمية). الذكر اللي مصدره فاضي أو مش متأكدين منه اتشال من التطبيق.

**اللي احنا عملناه:** اخترنا أذكار الصباح (٢٦) وأذكار المساء (٢٤) من الفصل، حافظنا على النص كما هو، وضفنا حقل `f` (الفضل) بس للعرض. مفيش نص اتكتب من عندنا.

**الترخيص:** بيانات المستودع MIT. الكتاب نفسه عمل منشور لمؤلفه، ولسه له حقوق؛ استخدامنا هنا لعرض الأذكار بمصادرها ونسبة النص لصاحبه، من غير إعادة نشر الكتاب ككتاب. اللي عايز يعيد استخدام النص لأغراض تجارية يراجع صاحب الحقوق.

**Note for reuse:** the *data file* is MIT. The *book* is a published work by its author; attribute it and do not present the compilation as your own.

---

## 2. نص القرآن — Quran text

**المصدر:** مشروع [تنزيل Tanzil](https://tanzil.net) — نص الرسم العثماني (`quran-uthmani`)، ٦٢٣٦ آية.
**طريقة الحصول عليه:** مرة واحدة، وقت بناء المشروع، من واجهة [alquran.cloud](https://alquran.cloud) (طبعة `quran-uthmani`)؛ النص بعدها محفوظ جوّه المشروع ومفيش أي اتصال بالشبكة وقت الاستخدام.
**الترقيم:** ٦٠٤ صفحة بترقيم المصحف المدني، و٣٠ جزءًا، و١١٤ سورة.

**اللي احنا عملناه:** تجميع الآيات في صفحات، وإضافة رقم السورة ورقم الآية لكل آية كبيانات. **حروف النص ما اتغيرتش**؛ البسملة اللي في أول كل سورة بتتعرض كسطر مستقل، وبتفضل آية رقم ١ في الفاتحة زي المصحف.

**الترخيص:** تنزيل بيقول في [صفحة الأسئلة](https://tanzil.net/docs/faq) إن موارد المشروع متاحة **لأغراض غير تجارية**، والنص لا يُعدَّل ويُنسب للمصدر. المشروع ده مجاني وغير تجاري، والنص منسوب لتنزيل في صفحة المصادر داخل الموقع وفي README.

**Note for reuse:** the Quran text must not be modified. Tanzil offers its resources for non-commercial use; a commercial product needs to check their terms first.

---

## 3. الخط — Font

**Amiri** by Khaled Hosny and the Amiri Project Authors — [aliftype/amiri](https://github.com/aliftype/amiri).
الرخصة: **SIL Open Font License 1.1** — النص الكامل في [`fonts/OFL.txt`](../fonts/OFL.txt).
ملفّان فقط (`Amiri-Regular.woff2`, `Amiri-Bold.woff2`) من حزمة [Fontsource](https://fontsource.org/fonts/amiri).

---

## 4. بيانات المدن — City data

**GeoNames** — [geonames.org](https://www.geonames.org), ملف `cities15000`, أسماء عربية من ملف `alternateNamesV2` (اللغات `ar` و`arz`).
الرخصة: **CC BY 4.0**.
اللي احنا عملناه: تصفية للمدن فوق ٢٠٠ ألف نسمة (و٥٠ ألف لمصر)، واختيار الاسم العربي المفضّل، وتقريب الإحداثيات لأربع خانات عشرية. ١٦٣٦ مدينة.

---

## 5. حساب المواقيت — Prayer time calculation

منطق مكتوب في المشروع (`js/core/prayer.js`)، بدون أي مكتبة خارجية:

- موقع الشمس (الميل ومعادلة الزمن) بالطرق الفلكية المعتادة.
- **الهيئة المصرية العامة للمساحة**: الفجر ١٩٫٥°، العشاء ١٧٫٥°.
- **العصر** على مذهب الشافعي (ظل المثل).
- **الشروق والمغرب**: ٠٫٨٣٣° تحت الأفق.

اتقارن الناتج بمكتبة [adhan-js](https://github.com/batoulapps/adhan-js) على ٢٤ تاريخًا في ٢٠٢٦: أقصى فرق أقل من دقيقة ونصف في كل الأوقات، وأقل من دقيقة في الفجر والعشاء والشروق والمغرب. الاختبار في `docs/prayer-times-check.md`.

**ملاحظة:** المواقيت حساب فلكي، وممكن تختلف دقيقة أو دقيقتين عن تقويم مسجدك. الأفضل تتأكد من مسجدك في أول أسبوع.

---

## 6. الكود — Code

MIT — see [`LICENSE`](../LICENSE). مفيش أي اعتماد على مكتبات خارجية وقت التشغيل: لا إطار عمل، ولا خطوط من CDN، ولا طلبات شبكة.
