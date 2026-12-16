# تذكّر

عملت الموقع ده لأن أذكار الصباح والمساء وورد القرآن حاجات محتاجها كل يوم، وكل اللي جرّبته كان يا إما مليان إعلانات، يا إما بيفتح صفحة ويب كل مرة، يا إما مش بيقول النص جاي منين. فده موقع صغير بيفتح على طول، بيشتغل من غير إنترنت، وكل ذكر فيه تحته مصدره.

اسمه تذكّر، وهو موقع مش تطبيق متجر. تثبته على شاشة موبايلك ويفتح زي أي تطبيق.

## بيعمل إيه

- **أذكار الصباح والمساء.** ٢٦ ذكر للصباح و٢٤ للمساء، وكل ذكر تحته اسم الكتاب ورقم الحديث.
- **عدّاد لكل ذكر.** بتضغط مع كل مرة، والتقدّم بيتصفّر لوحده مع اليوم الجديد.
- **ورد قرآن يومي.** ٦٠٤ صفحات بترقيم المصحف المدني، بيبدأ من الصفحة اللي وقفت عندها، ولو فوّت يوم مش بيعدّي عليك.
- **مواقيت الصلاة.** محسوبة على جهازك للمدينة اللي تختارها بطريقة الهيئة المصرية العامة للمساحة، ووقت أذكار الصباح والمساء مبني عليها.
- **بدون إنترنت.** بعد أول زيارة كل حاجة بتبقى على الجهاز: النصوص والخط والحساب.

## المحتوى جاي منين

- **الأذكار:** من كتاب «حصن المسلم من أذكار الكتاب والسنة» لسعيد بن علي بن وهف القحطاني. النص منسوخ من الكتاب ومنسَّق في قاعدة بيانات [Morning-And-Evening-Adhkar-DB](https://github.com/Seen-Arabic/Morning-And-Evening-Adhkar-DB) (رخصة MIT)، ومقارَن ذكرًا بذكر مع فصل «أذكار الصباح والمساء» على [hisnmuslim.com](https://www.hisnmuslim.com).
- **القرآن:** نص [تنزيل](https://tanzil.net) بالرسم العثماني، ٦٢٣٦ آية في ٦٠٤ صفحات، محفوظ جوّه الموقع من غير أي تعديل على الحروف. تنزيل بتتيح مواردها للاستخدام غير التجاري، بشرط عدم التعديل ونسبة النص.
- **الخط:** Amiri (خالد حسني)، رخصة SIL Open Font License 1.1.
- **أسماء المدن وإحداثياتها:** GeoNames، رخصة CC BY 4.0.

مفيش نص واحد في الموقع مكتوب بالتخمين أو مولَّد. اللي مش متأكد من مصدره بيتشال بدل ما يتكتب.

## اللي مش بيعمله

- مفيش حسابات ولا تسجيل دخول.
- مفيش تحليلات ولا تتبّع ولا إعلانات.
- مفيش تنبيهات جوّه الموقع. المتصفح مش بيسمح لموقع يصحّي الموبايل وهو مقفول، والتنبيه اللي بيفوّت أيام أسوأ من مفيش تنبيه.
- مفيش أي طلب لسيرفر وقت الاستخدام. المدينة اللي تختارها وعدّادات الأذكار وموضع الورد محفوظين على جهازك، ومش بيتبعتوا لأي مكان.

## تشغيله محليًا

```bash
git clone https://github.com/Ramymohamed1/tazakr.git
cd tazakr
python3 -m http.server 8000
```

بعدها افتح `http://localhost:8000`. لازم يتفتح من سيرفر مش من `file://`، لأن الموقع بيستخدم وحدات JavaScript وservice worker.

## النشر

مفيش build ولا سيرفر. على GitHub Pages: Settings ← Pages ← Deploy from a branch ← البرانش اللي فيه الملفات ← `/ (root)`. كل المسارات نسبية، فالموقع بيشتغل من مسار فرعي زي `https://<user>.github.io/tazakr/` زي ما هو.

## لسه فيه حاجات ناقصة

- مفيش صوت للأذكار.
- مفيش تنبيه والتطبيق مقفول (شوف فوق).
- المواقيت حساب فلكي، فممكن تفرق دقيقة أو دقيقتين عن تقويم مسجدك. الأفضل تتأكد منه في أول أسبوع.
- قايمة المدن ١٦٣٦ مدينة. لو مدينتك مش موجودة اختار أقرب مدينة ليك، والمواقيت هتكون تقريبية.
- مفيش بحث جوّه نص القرآن، ولا تفسير، ولا ترجمة.
- على آيفون: لو الموقع مش مثبَّت على الشاشة، سفاري ممكن يمسح التخزين بعد حوالي أسبوع من عدم الاستخدام، وده بيمسح موضع الورد. لو مثبَّت على الشاشة بيبقى أحفظ.
- طريقة حساب واحدة للمواقيت.

## الترخيص والحقوق

الكود: MIT، شوف [`LICENSE`](LICENSE). النصوص والخط والبيانات لكل واحد ترخيصه زي ما هو مذكور فوق، والتفاصيل الكاملة في [`CREDITS.md`](CREDITS.md).

---

# Tazakr

I built this because I read the morning and evening adhkar and a portion of the Quran every day, and everything I tried was either full of ads, opened a web page each time, or never told me where the text came from. This is a small site that opens instantly, works without a connection, and shows the source under every dhikr.

It is a website, not a store app. Add it to your home screen and it opens like one.

## What it does

- **Morning and evening adhkar.** 26 for the morning, 24 for the evening, each one with the book and hadith number it comes from.
- **A counter per dhikr**, reset with the new day.
- **A daily Quran portion.** 604 pages in Madinah mushaf order, starting from the page you stopped on, and it does not skip a page if you miss a day.
- **Prayer times** computed on the device for the city you pick, using the Egyptian General Authority of Survey method, with the adhkar times derived from them.
- **Offline.** After the first visit the text, the font and the calculation all live on your device.

## Where the content comes from

- **Adhkar:** Hisn al-Muslim by Sa'id bin Ali bin Wahf al-Qahtani. The text is taken from the book, structured in [Morning-And-Evening-Adhkar-DB](https://github.com/Seen-Arabic/Morning-And-Evening-Adhkar-DB) (MIT), and checked dhikr by dhikr against the morning and evening chapter on [hisnmuslim.com](https://www.hisnmuslim.com).
- **Quran:** the [Tanzil](https://tanzil.net) Uthmani text, 6,236 ayahs over 604 pages, bundled unmodified. Tanzil offers its resources for non-commercial use, provided the text is not changed and the source is attributed.
- **Font:** Amiri by Khaled Hosny, SIL Open Font License 1.1.
- **City names and coordinates:** GeoNames, CC BY 4.0.

Nothing in it is generated or written from memory. Anything I could not verify was left out rather than approximated.

## What it deliberately does not do

- No accounts, no sign-in.
- No analytics, no tracking, no ads.
- No reminders inside the site. A browser cannot wake a closed phone, and a reminder that silently misses days is worse than none.
- No requests to any server while you use it. The city, the counters and your place in the Quran stay on your device.

## Running it locally

```bash
git clone https://github.com/Ramymohamed1/tazakr.git
cd tazakr
python3 -m http.server 8000
```

Then open `http://localhost:8000`. It has to be served over HTTP, not opened as a `file://` path, because it uses JavaScript modules and a service worker.

## Publishing

There is no build step. On GitHub Pages: Settings, Pages, Deploy from a branch, pick the branch and `/ (root)`. Every path is relative, so it works from a project subpath such as `https://<user>.github.io/tazakr/`.

## Still rough

- No audio for the adhkar.
- No reminder when the site is closed (see above).
- Prayer times are astronomical calculations, so they can differ by a minute or two from your mosque's timetable. Check against it in the first week.
- The city list has 1,636 entries. If your town is not there, pick the nearest one and treat the times as approximate.
- No search inside the Quran text, no tafsir, no translation.
- On iPhone, if the site is not added to the home screen, Safari can clear its storage after about a week of not opening it, which loses your place in the Quran. Installed, it holds.
- One calculation method only.

## Licence

Code: MIT, see [`LICENSE`](LICENSE). The texts, font and city data keep their own terms as listed above; full details in [`CREDITS.md`](CREDITS.md).
