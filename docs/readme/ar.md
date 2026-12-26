<h1 align="center"><img src="../../src/public/xa.png" alt="" width="42" height="42" align="absmiddle"> XA Charts</h1>

<div dir="rtl">

<p align="center"><strong>رسوم بيانية وتنبيهات أسعار مجانية للعملات المشفرة على Windows</strong><br>قارن الأسعار المباشرة بين منصات التداول، وحلّل أربعة رسوم بيانية جنبًا إلى جنب، واضبط تنبيهات تستمر في العمل بعد إغلاق علامة تبويب المتصفح.</p>

<p align="center"><a href="#market-data"><kbd>هل يلزم توفير مفاتيح API؟ · لا</kbd></a> &nbsp; <a href="#market-data"><kbd>هل يلزم التسجيل في منصة تداول؟ · لا</kbd></a> &nbsp; <a href="#market-data"><kbd>بيانات القياس التي يرسلها التطبيق · لا توجد</kbd></a> &nbsp; <a href="#license"><kbd>التكلفة · مجاني</kbd></a></p>

<p align="center"><a href="https://xacharts.com/">xacharts.com</a> · <a href="https://github.com/xa-btc/xa-charts/releases/latest"><kbd>↓ تنزيلات Windows x64</kbd></a> · <a href="#get-started">الإعداد</a> · <a href="#build-the-four-chart-view">شرح خطوة بخطوة</a> · <a href="#set-a-price-alert">تنبيهات الأسعار</a> · <a href="#known-issues">المشكلات المعروفة</a> · <a href="#build-from-source">البناء من الشفرة المصدرية</a> · <a href="../../CHANGELOG.md">سجل التغييرات</a> · <a href="#languages">74 اللغات</a> · <a href="../../README.md">English</a></p>

<p align="center"><a href="../../docs/workspace.png"><img src="../../docs/workspace.png" alt="أربعة رسوم بيانية بشموع مدتها ساعة لكل من BTC وETH وSOL وHYPE بجانب قائمة متابعة Coinbase"></a></p>

<p align="center"><em>تُظهر لقطة الشاشة مكتبة شخصية تضم 2,519 مؤشرًا. تتضمن حزمة Windows <a href="../../Indicators/XA/">69 مؤشرًا من XA</a>.</em></p>

## طرق أخرى للاستكشاف

| الرسم البياني | المؤشرات | الأسواق |
| :--- | :--- | :--- |
| تخطيطات الرسم البياني (57) · 1×1 – 8×8 | <a href="../../Indicators/XA/">69 مؤشرًا من XA</a> | مقارنة البورصات |
| الرسم | ملف حجم التداول | تنبيهات السعر |
| إعادة التشغيل | محرر Pine | التداول الورقي |

- في رسم بياني يعرض الأسعار بالدولار الأمريكي، اختر <strong>مقارنة البورصات</strong> لمقارنة سعر الأصل نفسه عبر منصات تداول مختلفة.
- أضف نطاقات بولينجر من <strong>المؤشرات</strong> أو راجع نصًا برمجيًا في <strong>محرر Pine</strong>. يختلف مدى التوافق مع Pine من نص برمجي إلى آخر.
- تدرّب باستخدام <strong>التداول الورقي</strong> في متصفحك. لا تُرسل أوامر التداول التجريبية إلى أي وسيط.

<strong>نسخ .pine</strong> → <strong>Indicators/</strong> → <strong>المؤشرات</strong> → <strong>تحديث</strong>

<a name="get-started"></a>

## بدء الاستخدام على Windows x64

اختر برنامج التثبيت أو ملف ZIP للنسخة المحمولة من <a href="https://github.com/xa-btc/xa-charts/releases/latest">تنزيلات Windows</a> عند توفرهما، أو <a href="#build-from-source">ابنِ التطبيق من الشفرة المصدرية</a>. حزم Windows غير موقّعة رقميًا. تحقّق من سلامة الملف بمقارنة قيمة التحقق الخاصة به مع <code>SHA256SUMS.txt</code> قبل فتحه.

تتضمن حزمتا Windows برنامج Node.js، فلا حاجة إلى تثبيته بشكل منفصل.

1. شغّل برنامج التثبيت أو فك ضغط ملف ZIP في مجلد لديك صلاحية الكتابة فيه. أبقِ <code>XA Charts.exe</code> مع ملفاته المساعدة.
2. شغّل <code>XA Charts.exe</code> مرة واحدة. راجع <strong>مصادر البيانات</strong>، ثم اختر <strong>فتح الرسوم البيانية</strong> إذا لم يفتح المتصفح تلقائيًا. المنفذ المحلي الافتراضي هو <code>4337</code>.
3. افتح <strong>قائمة المراقبة</strong> واختر منصة تداول وزوجًا للتداول، مثل <code>BTC-USD</code> على Coinbase.

هل تستخدم XA Charts بالفعل؟ <a href="../../packaging/README.md#upgrade-a-workspace">أنشئ نسخة احتياطية من مساحة عملك</a> قبل استبدال أي ملفات.

<a name="build-the-four-chart-view"></a>

## إعادة إنشاء عرض الرسوم البيانية الأربعة

هل تحرّك سعر بيتكوين قبل سعر إيثر؟ حاذِ شموع العملتين زمنيًا لمعرفة أي السعرين تغيّر أولًا.

1. في <strong>تخطيط الرسم البياني</strong>، اختر <code>2×2</code>. أبقِ الرسوم البيانية الأربعة في مجموعة واحدة.
2. ضمن <strong>مزامنة في التخطيط</strong>، فعّل <strong>الإطار الزمني</strong> و<strong>نطاق التاريخ</strong> و<strong>مؤشر متقاطع</strong>. اترك <strong>الرمز</strong> معطّلًا ليحتفظ كل رسم بياني بزوج التداول الخاص به.
3. حدّد الرسوم البيانية واحدًا تلو الآخر واختر لها بالترتيب <code>BTC-USD</code> و<code>ETH-USD</code> و<code>SOL-USD</code> و<code>HYPE-USD</code> من قائمة متابعة Coinbase. يمكنك استبدال أي منها بزوج آخر متاح.
4. اختر <code>1h</code> وحرّك المؤشر المتقاطع لمقارنة الأسعار في اللحظة نفسها على الرسوم الأربعة. لحفظ صورة، اختر <strong>أخذ لقطة</strong> ثم <strong>حفظ التخطيط بصيغة PNG</strong>.

يزامن الإطار الزمني مدة الشموع، ويزامن نطاق التاريخ مستوى التكبير والتصغير.

<a name="set-a-price-alert"></a>

### ضبط تنبيه للسعر

1. في الرسم البياني النشط، اختر <strong>+ تنبيه</strong>. اضبط <strong>شرط</strong> على <strong>السعر يعبر المستوى</strong>، وأدخل سعرًا، ثم اضبط <strong>التسليم</strong> على <strong>سجل التنبيهات فقط</strong>.
2. اختر <strong>إنشاء تنبيه</strong>. عندما يعبر السعر المستوى الذي حدّدته، راجع <strong>سجل التنبيهات</strong>.

أبقِ تطبيق سطح المكتب قيد التشغيل وتأكد من عدم دخول الكمبيوتر في وضع السكون. تتطلب الأصوات والنوافذ المنبثقة إبقاء علامة تبويب المتصفح مفتوحة. قد يؤدي انقطاع تدفق البيانات إلى فجوات في سجل التنبيهات.

<a name="market-data"></a>

## بيانات السوق والخصوصية

تستخدم الرسوم البيانية المباشرة واجهات برمجة التطبيقات العامة لمنصات التداول. يمكنك متابعة الأسعار دون حساب أو مفتاح API. حدّد مصادر البيانات المسموح بالاتصال بها في <strong>مصادر البيانات</strong>.

لا يرسل XA Charts أي تحليلات للاستخدام. يطّلع مزوّدو البيانات على طلبات بيانات السوق. قد تتطلب عمليات التكامل الاختيارية بيانات اعتماد وقد ترسل تنبيهات إلى الوجهات التي تختارها.

<a name="known-issues"></a>

## المشكلات المعروفة

تحظر بعض المنصات الطلبات حسب البلد المرتبط بعنوان IP. وقد ينقطع تدفق البيانات بسبب عطل في الخدمة. استخدم VPN فقط إذا سمحت به القوانين المحلية وشروط المنصة.

1. <strong>XA Charts.exe</strong> → <strong>مصادر البيانات</strong> · <strong>◉ حالة التغذية</strong> → <strong>مصادر البيانات</strong>
2. <strong>الأسواق</strong> → <strong>بحث الموقع أو المصدر</strong> → `Coinbase`
3. البورصة → **تعطيل**

تتوقف الرسوم البيانية والتنبيهات عن تلقي البيانات من المصدر المعطّل. ↩ مصادر البيانات → إيقاف → البورصة → **تفعيل**

هذا إصدار مبكر وقد تبقى فيه أخطاء لم تُحل أو لم تُكتشف بعد.

<a name="build-from-source"></a>

## البناء من الشفرة المصدرية

استخدم نسخة نظيفة من مستودع المشروع على Windows x64 منفصلة عن أي تثبيت قيد التشغيل. ثبّت Node.js بإصدار 26.15.1 أو أحدث مع npm، وPython بإصدار 3.12 أو أحدث، والإصدار المستقر من Rust مع MSVC، وأدوات Visual Studio Build Tools مع مكونات C++ وحزمة Windows SDK. شغّل الأوامر التالية في PowerShell من مجلد المشروع.

<div dir="ltr">

```powershell
npm ci
npm test
python -B scripts/build.py --no-pause
& '.\XA Charts.exe'
```

</div>

يتحقق <a href="../../scripts/build.py">برنامج البناء النصي</a> من التبعيات والمعمارية والإصدار قبل استبدال الملف التنفيذي. أضف <code>--offline</code> إذا كانت الإصدارات المحددة من تبعيات Rust محفوظة في ذاكرة التخزين المؤقت.

لإجراء حسابات Pine أثناء تكوّن الشمعة، يتحقق <code>npm run setup:intrabar</code> من بيئة تشغيل العملية العاملة وينزّل نسخة موثّقة عند الحاجة. تتضمن <a href="../../packaging/README.md">حزم Windows</a> هذه البيئة بالفعل.

## حماية مساحة عملك

صدّر تخطيطاتك من المتصفح، وأغلق تطبيق سطح المكتب، وأنشئ نسخة احتياطية تضم <code>data/</code> و<code>Indicators/</code> معًا. عند الاستعادة، استخدم ملف تعريف المتصفح واسم المضيف والمنفذ نفسها. تستخدم النسخة المحمولة أيضًا مساحة تخزين المتصفح.

عند الإبلاغ عن خلل، اذكر الإصدار و<code>buildId</code> إن توفر، وخطوات إعادة حدوث الخلل، والنتيجتين المتوقعة والفعلية. احذف التفاصيل الخاصة ورموز الوصول والنصوص البرمجية من لقطات الشاشة والسجلات. لا ترفق أبدًا قاعدة بيانات أو مجلد تثبيت.

<a name="license"></a>

## الترخيص ونسب الحقوق

يخضع XA Charts لترخيص <a href="../../LICENSE">AGPL-3.0-or-later</a>. عند توزيع الملفات الثنائية، أرفق الشفرة المصدرية المطابقة واحتفظ بإشعارات الحقوق الواردة في <a href="../../notices/">إشعارات الجهات الخارجية</a>. تسري شروط كل مزوّد على بيانات السوق التي يقدّمها.

تستخدم الرسوم البيانية <a href="https://www.tradingview.com/lightweight-charts/">Lightweight Charts™ by TradingView</a>. تطبيق XA Charts مستقل عن TradingView.

</div>

<a name="languages"></a>

## 74 اللغات

<p align="center" dir="ltr"><a href="af.md" lang="af" dir="auto">Afrikaans</a> · <a href="az.md" lang="az" dir="auto">Azərbaycanca</a> · <a href="id.md" lang="id" dir="auto">Bahasa Indonesia</a> · <a href="ms.md" lang="ms" dir="auto">Bahasa Melayu</a> · <a href="bs.md" lang="bs" dir="auto">Bosanski</a> · <a href="ca.md" lang="ca" dir="auto">Català</a> · <a href="cs.md" lang="cs" dir="auto">Čeština</a> · <a href="da.md" lang="da" dir="auto">Dansk</a> · <a href="de.md" lang="de" dir="auto">Deutsch</a> · <a href="et.md" lang="et" dir="auto">Eesti</a></p>

<p align="center" dir="ltr"><a href="../../README.md" lang="en" dir="auto">English</a> · <a href="es.md" lang="es" dir="auto">Español</a> · <a href="eu.md" lang="eu" dir="auto">Euskara</a> · <a href="fil.md" lang="fil" dir="auto">Filipino</a> · <a href="fr.md" lang="fr" dir="auto">Français</a> · <a href="ga.md" lang="ga" dir="auto">Gaeilge</a> · <a href="ha.md" lang="ha" dir="auto">Hausa</a> · <a href="hr.md" lang="hr" dir="auto">Hrvatski</a> · <a href="ig.md" lang="ig" dir="auto">Igbo</a> · <a href="is.md" lang="is" dir="auto">Íslenska</a></p>

<p align="center" dir="ltr"><a href="it.md" lang="it" dir="auto">Italiano</a> · <a href="sw.md" lang="sw" dir="auto">Kiswahili</a> · <a href="ku.md" lang="ku" dir="auto">Kurdî</a> · <a href="lv.md" lang="lv" dir="auto">Latviešu</a> · <a href="lt.md" lang="lt" dir="auto">Lietuvių</a> · <a href="hu.md" lang="hu" dir="auto">Magyar</a> · <a href="nl.md" lang="nl" dir="auto">Nederlands</a> · <a href="nb.md" lang="nb" dir="auto">Norsk bokmål</a> · <a href="pl.md" lang="pl" dir="auto">Polski</a> · <a href="pt-BR.md" lang="pt-BR" dir="auto">Português (Brasil)</a></p>

<p align="center" dir="ltr"><a href="pt-PT.md" lang="pt-PT" dir="auto">Português (Portugal)</a> · <a href="ro.md" lang="ro" dir="auto">Română</a> · <a href="sq.md" lang="sq" dir="auto">Shqip</a> · <a href="sk.md" lang="sk" dir="auto">Slovenčina</a> · <a href="sl.md" lang="sl" dir="auto">Slovenščina</a> · <a href="fi.md" lang="fi" dir="auto">Suomi</a> · <a href="sv.md" lang="sv" dir="auto">Svenska</a> · <a href="vi.md" lang="vi" dir="auto">Tiếng Việt</a> · <a href="tr.md" lang="tr" dir="auto">Türkçe</a> · <a href="el.md" lang="el" dir="auto">Ελληνικά</a></p>

<p align="center" dir="ltr"><a href="be.md" lang="be" dir="auto">Беларуская</a> · <a href="bg.md" lang="bg" dir="auto">Български</a> · <a href="mk.md" lang="mk" dir="auto">Македонски</a> · <a href="mn.md" lang="mn" dir="auto">Монгол</a> · <a href="ru.md" lang="ru" dir="auto">Русский</a> · <a href="sr.md" lang="sr" dir="auto">Српски</a> · <a href="uk.md" lang="uk" dir="auto">Українська</a> · <a href="kk.md" lang="kk" dir="auto">Қазақша</a> · <a href="hy.md" lang="hy" dir="auto">Հայերեն</a> · <a href="he.md" lang="he" dir="auto">עברית</a></p>

<p align="center" dir="ltr"><a href="ur.md" lang="ur" dir="auto">اردو</a> · <a href="ar.md" lang="ar" dir="auto">العربية</a> · <a href="fa.md" lang="fa" dir="auto">فارسی</a> · <a href="ps.md" lang="ps" dir="auto">پښتو</a> · <a href="ne.md" lang="ne" dir="auto">नेपाली</a> · <a href="mr.md" lang="mr" dir="auto">मराठी</a> · <a href="hi.md" lang="hi" dir="auto">हिन्दी</a> · <a href="bn.md" lang="bn" dir="auto">বাংলা</a> · <a href="pa.md" lang="pa" dir="auto">ਪੰਜਾਬੀ</a> · <a href="gu.md" lang="gu" dir="auto">ગુજરાતી</a></p>

<p align="center" dir="ltr"><a href="ta.md" lang="ta" dir="auto">தமிழ்</a> · <a href="te.md" lang="te" dir="auto">తెలుగు</a> · <a href="kn.md" lang="kn" dir="auto">ಕನ್ನಡ</a> · <a href="ml.md" lang="ml" dir="auto">മലയാളം</a> · <a href="th.md" lang="th" dir="auto">ไทย</a> · <a href="lo.md" lang="lo" dir="auto">ລາວ</a> · <a href="my.md" lang="my" dir="auto">မြန်မာ</a> · <a href="ka.md" lang="ka" dir="auto">ქართული</a> · <a href="ko.md" lang="ko" dir="auto">한국어</a> · <a href="am.md" lang="am" dir="auto">አማርኛ</a></p>

<p align="center" dir="ltr"><a href="km.md" lang="km" dir="auto">ខ្មែរ</a> · <a href="ja.md" lang="ja" dir="auto">日本語</a> · <a href="zh-Hans.md" lang="zh-Hans" dir="auto">简体中文</a> · <a href="zh-Hant.md" lang="zh-Hant" dir="auto">繁體中文</a></p>
