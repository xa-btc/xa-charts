<h1 align="center"><img src="../../src/public/xa.png" alt="" width="42" height="42" align="absmiddle"> XA Charts</h1>

<div dir="rtl">

<p align="center"><strong>Windows کے لیے مفت کرپٹو چارٹ اور قیمت کے الرٹس</strong><br>مختلف ایکسچینجوں پر تازہ قیمتوں کا موازنہ کریں، چار چارٹ ساتھ ساتھ دیکھیں اور ایسے الرٹس لگائیں جو براؤزر کا ٹیب بند کرنے کے بعد بھی کام کرتے رہیں۔</p>

<p align="center"><a href="#market-data"><kbd>API کلیدیں درکار ہیں · نہیں</kbd></a> &nbsp; <a href="#market-data"><kbd>ایکسچینج پر رجسٹریشن ضروری ہے · نہیں</kbd></a> &nbsp; <a href="#market-data"><kbd>ایپ کی ٹیلی میٹری · کوئی نہیں</kbd></a> &nbsp; <a href="#license"><kbd>قیمت · مفت</kbd></a></p>

<p align="center"><a href="https://xacharts.com/">xacharts.com</a> · <a href="https://github.com/xa-btc/xa-charts/releases/latest"><kbd>↓ Windows x64 کے لیے ڈاؤن لوڈز</kbd></a> · <a href="#get-started">سیٹ اپ</a> · <a href="#build-the-four-chart-view">مرحلہ وار رہنمائی</a> · <a href="#set-a-price-alert">قیمت کے الرٹس</a> · <a href="#known-issues">معلوم مسائل</a> · <a href="#build-from-source">سورس کوڈ سے بلڈ کریں</a> · <a href="../../CHANGELOG.md">تبدیلیوں کی فہرست</a> · <a href="#languages">74 زبانیں</a> · <a href="../../README.md">English</a></p>

<p align="center"><a href="../../docs/workspace.png"><img src="../../docs/workspace.png" alt="Coinbase کی واچ لسٹ کے ساتھ BTC، ETH، SOL اور HYPE کے چار کینڈل اسٹک چارٹ، جن میں ہر کینڈل ایک گھنٹے کی ہے"></a></p>

<p align="center"><em>اسکرین شاٹ میں ایک ذاتی لائبریری دکھائی گئی ہے جس میں 2,519 انڈیکیٹرز ہیں۔ Windows پیکیج میں <a href="../../Indicators/XA/">XA کے 69 انڈیکیٹرز</a> شامل ہیں۔</em></p>

## مزید طریقے آزمائیں

| چارٹ | اشاریے | مارکیٹیں |
| :--- | :--- | :--- |
| چارت ترتیبات (57) · 1×1 – 8×8 | <a href="../../Indicators/XA/">XA کے 69 انڈیکیٹرز</a> | بازرگانیوں کا موازنہ |
| ڈرائنگز | حجم پروفائل | قیمت کے اعلانات |
| ری پلے | Pine ایڈیٹر | پاپر ٹریڈنگ |

- مختلف ایکسچینجوں پر ایک ہی اثاثے کی قیمت دیکھنے کے لیے USD چارٹ پر <strong>بازرگانیوں کا موازنہ</strong> منتخب کریں۔
- <strong>اشاریے</strong> سے بولنجر بینڈز شامل کریں یا <strong>Pine ایڈیٹر</strong> میں کسی اسکرپٹ کا جائزہ لیں۔ Pine کے ساتھ مطابقت ہر اسکرپٹ کے لیے مختلف ہو سکتی ہے۔
- اپنے براؤزر میں <strong>پاپر ٹریڈنگ</strong> کے ذریعے مشق کریں۔ مشق کے لیے دیے گئے آرڈرز کبھی کسی بروکر کو نہیں بھیجے جاتے۔

<strong>کاپی کریں .pine</strong> → <strong>Indicators/</strong> → <strong>اشاریے</strong> → <strong>تازہ کریں</strong>

<a name="get-started"></a>

## Windows x64 پر آغاز کریں

دستیاب ہونے پر <a href="https://github.com/xa-btc/xa-charts/releases/latest">Windows کے لیے ڈاؤن لوڈز</a> سے انسٹالر یا پورٹیبل ZIP منتخب کریں یا <a href="#build-from-source">سورس کوڈ سے بلڈ کریں</a>۔ Windows پیکیجز پر ڈیجیٹل دستخط نہیں ہیں۔ فائل کھولنے سے پہلے اس کا چیک سم <code>SHA256SUMS.txt</code> سے ملا کر تصدیق کریں۔

Windows کے دونوں پیکیجز میں Node.js شامل ہے۔ اسے الگ سے انسٹال کرنے کی ضرورت نہیں ہے۔

1. انسٹالر چلائیں یا ZIP سے فائلیں کسی ایسے فولڈر میں نکالیں جہاں آپ کو فائلیں لکھنے کی اجازت ہو۔ <code>XA Charts.exe</code> کو اس کی معاون فائلوں کے ساتھ رکھیں۔
2. <code>XA Charts.exe</code> ایک بار چلائیں۔ <strong>ڈیٹا ذرائع</strong> کا جائزہ لیں، پھر اگر براؤزر خود نہ کھلے تو <strong>چارٹ کھولیں</strong> منتخب کریں۔ ڈیفالٹ مقامی پورٹ <code>4337</code> ہے۔
3. <strong>نگرانی کی فہرست</strong> کھولیں اور ایک ایکسچینج اور تجارتی جوڑی منتخب کریں، مثلاً Coinbase پر <code>BTC-USD</code>۔

کیا آپ پہلے سے XA Charts استعمال کر رہے ہیں؟ کوئی بھی فائل تبدیل کرنے سے پہلے <a href="../../packaging/README.md#upgrade-a-workspace">اپنے ورک اسپیس کا بیک اپ لیں</a>۔

<a name="build-the-four-chart-view"></a>

## چار چارٹ والا منظر دوبارہ بنائیں

کیا Bitcoin کی قیمت Ether سے پہلے بدلی؟ دونوں کی کینڈلز کو وقت کے لحاظ سے ایک سیدھ میں لا کر دیکھیں کہ کس کی قیمت پہلے بدلی۔

1. <strong>چارت ترتیب</strong> میں <code>2×2</code> منتخب کریں۔ چاروں چارٹ ایک ہی گروپ میں رکھیں۔
2. <strong>لی آؤٹ میں سنک</strong> کے تحت <strong>وقت کا وقفہ</strong>، <strong>تاریخ کا دائرہ</strong> اور <strong>کراس ہائر</strong> فعال کریں۔ <strong>علامت</strong> کو بند رکھیں تاکہ ہر چارٹ پر اس کی اپنی جوڑی برقرار رہے۔
3. باری باری ہر چارٹ منتخب کریں اور Coinbase کی واچ لسٹ سے بالترتیب <code>BTC-USD</code>، <code>ETH-USD</code>، <code>SOL-USD</code> اور <code>HYPE-USD</code> چنیں۔ آپ ان کی جگہ کوئی بھی دستیاب جوڑی منتخب کر سکتے ہیں۔
4. <code>1h</code> منتخب کریں اور چاروں چارٹ پر ایک ہی لمحے کا موازنہ کرنے کے لیے کراس ہیئر حرکت دیں۔ تصویر محفوظ کرنے کے لیے <strong>ایک تصویر لیں</strong> → <strong>PNG میں ترتیب محفوظ کریں</strong> منتخب کریں۔

وقت کا وقفہ کینڈلز کا دورانیہ یکساں رکھتا ہے۔ تاریخ کا دائرہ زوم کی سطح یکساں رکھتا ہے۔

<a name="set-a-price-alert"></a>

### قیمت کا الرٹ لگائیں

1. فعال چارٹ پر <strong>+ آگاہی</strong> منتخب کریں۔ <strong>شرط</strong> کے لیے <strong>قیمت سطح عبور کرتی ہے</strong> چنیں، قیمت درج کریں اور <strong>تسلی</strong> کے لیے <strong>صرف اچتیار کا لاگ</strong> چنیں۔
2. <strong>Alert بنائیں</strong> منتخب کریں۔ جب قیمت آپ کی مقرر کردہ سطح عبور کرے تو <strong>انتباہات کا ریکارڈ</strong> دیکھیں۔

ڈیسک ٹاپ ایپ چلتی رکھیں اور کمپیوٹر کو سلیپ موڈ میں نہ جانے دیں۔ آوازوں اور پاپ اپس کے لیے براؤزر کا ٹیب کھلا ہونا ضروری ہے۔ فیڈ میں تعطل سے کچھ الرٹس لاگ میں درج ہونے سے رہ سکتے ہیں۔

<a name="market-data"></a>

## مارکیٹ کا ڈیٹا اور رازداری

لائیو چارٹ ایکسچینجوں کی عوامی APIs استعمال کرتے ہیں۔ آپ اکاؤنٹ یا API کلید کے بغیر قیمتوں پر نظر رکھ سکتے ہیں۔ <strong>ڈیٹا ذرائع</strong> میں منتخب کریں کہ کن فیڈز کو جڑنے کی اجازت ہے۔

XA Charts استعمال کے تجزیاتی اعداد و شمار نہیں بھیجتا۔ ڈیٹا فراہم کرنے والوں کو مارکیٹ کے ڈیٹا کی درخواستیں نظر آتی ہیں۔ اختیاری سروسز سے منسلک ہونے کے لیے لاگ اِن کی معلومات درکار ہو سکتی ہیں اور یہ سروسز آپ کی منتخب کردہ منزلوں پر الرٹس بھیج سکتی ہیں۔

<a name="known-issues"></a>

## معلوم مسائل

کچھ ایکسچینج IP پتے کے ملک کی بنیاد پر درخواستیں روک دیتے ہیں۔ سروس میں تعطل بھی ہو سکتا ہے۔ VPN صرف اس وقت استعمال کریں جب مقامی قانون اور ایکسچینج کی شرائط اجازت دیں۔

1. <strong>XA Charts.exe</strong> → <strong>ڈیٹا ذرائع</strong> · <strong>◉ فیڈ کی حیثیت</strong> → <strong>ڈیٹا ذرائع</strong>
2. <strong>مارکیٹیں</strong> → <strong>سائٹ یا فید تلاش کریں</strong> → `Coinbase`
3. ایکسچینج → **غیر فعال کریں**

چارٹس اور الرٹس کو بند کیے گئے ذریعے سے ڈیٹا ملنا رک جائے گا۔ ↩ ڈیٹا ذرائع → آف → ایکسچینج → **فعال کریں**

یہ ابتدائی ورژن ہے۔ کچھ خرابیاں ابھی حل نہیں ہوئی ہوں گی یا سامنے نہیں آئی ہوں گی۔

<a name="build-from-source"></a>

## سورس کوڈ سے بلڈ کریں

Windows x64 پر سورس کوڈ کی ایک صاف کاپی استعمال کریں اور اسے پہلے سے چلنے والی کسی بھی انسٹالیشن سے الگ رکھیں۔ npm کے ساتھ Node.js 26.15.1+، Python 3.12+، MSVC کے ساتھ Rust کا مستحکم ورژن اور C++ اور Windows SDK کے ساتھ Visual Studio Build Tools انسٹال کریں۔ پروجیکٹ فولڈر سے PowerShell میں یہ کمانڈز چلائیں۔

<div dir="ltr">

```powershell
npm ci
npm test
python -B scripts/build.py --no-pause
& '.\XA Charts.exe'
```

</div>

<a href="../../scripts/build.py">بلڈ اسکرپٹ</a> قابلِ اجرا فائل کو تبدیل کرنے سے پہلے انحصارات، آرکیٹیکچر اور ورژن کی جانچ کرتی ہے۔ اگر Rust کے لیے درکار پیکیجز کے مقررہ ورژن کیش میں موجود ہیں تو <code>--offline</code> شامل کریں۔

ایک ہی بار کے اندر Pine کے حسابات کے لیے <code>npm run setup:intrabar</code> ورکر رن ٹائم کی جانچ کرتا ہے اور ضرورت پڑنے پر تصدیق شدہ کاپی ڈاؤن لوڈ کرتا ہے۔ یہ <a href="../../packaging/README.md">Windows پیکیجز</a> میں پہلے سے شامل ہے۔

## اپنے ورک اسپیس کی حفاظت کریں

براؤزر کے لے آؤٹس ایکسپورٹ کریں، ڈیسک ٹاپ ایپ بند کریں اور <code>data/</code> اور <code>Indicators/</code> کا ایک ساتھ بیک اپ لیں۔ بحالی کے لیے وہی براؤزر پروفائل، ہوسٹ نیم اور پورٹ استعمال کریں۔ پورٹیبل ورژن بھی براؤزر کی اسٹوریج استعمال کرتا ہے۔

بگ کی رپورٹ میں ورژن، دستیاب ہونے پر <code>buildId</code>، مسئلہ دہرانے کے مراحل، متوقع نتیجہ اور اصل نتیجہ شامل کریں۔ اسکرین شاٹس اور لاگز سے نجی تفصیلات، ٹوکنز اور اسکرپٹس ہٹا دیں۔ کبھی بھی ڈیٹابیس یا انسٹالیشن فولڈر منسلک نہ کریں۔

<a name="license"></a>

## لائسنس اور اعترافِ خدمات

XA Charts کا لائسنس <a href="../../LICENSE">AGPL-3.0-or-later</a> کے تحت جاری کیا گیا ہے۔ بائنری فائلوں کے ساتھ ان کا متعلقہ سورس کوڈ بھی تقسیم کریں اور <a href="../../notices/">تیسرے فریق کے نوٹس</a> برقرار رکھیں۔ ہر فراہم کنندہ کے مارکیٹ ڈیٹا پر اس کی اپنی شرائط لاگو ہوتی ہیں۔

چارٹ میں <a href="https://www.tradingview.com/lightweight-charts/">Lightweight Charts™ by TradingView</a> استعمال ہوتی ہے۔ XA Charts، TradingView سے آزاد ہے۔

</div>

<a name="languages"></a>

## 74 زبانیں

<p align="center" dir="ltr"><a href="af.md" lang="af" dir="auto">Afrikaans</a> · <a href="az.md" lang="az" dir="auto">Azərbaycanca</a> · <a href="id.md" lang="id" dir="auto">Bahasa Indonesia</a> · <a href="ms.md" lang="ms" dir="auto">Bahasa Melayu</a> · <a href="bs.md" lang="bs" dir="auto">Bosanski</a> · <a href="ca.md" lang="ca" dir="auto">Català</a> · <a href="cs.md" lang="cs" dir="auto">Čeština</a> · <a href="da.md" lang="da" dir="auto">Dansk</a> · <a href="de.md" lang="de" dir="auto">Deutsch</a> · <a href="et.md" lang="et" dir="auto">Eesti</a></p>

<p align="center" dir="ltr"><a href="../../README.md" lang="en" dir="auto">English</a> · <a href="es.md" lang="es" dir="auto">Español</a> · <a href="eu.md" lang="eu" dir="auto">Euskara</a> · <a href="fil.md" lang="fil" dir="auto">Filipino</a> · <a href="fr.md" lang="fr" dir="auto">Français</a> · <a href="ga.md" lang="ga" dir="auto">Gaeilge</a> · <a href="ha.md" lang="ha" dir="auto">Hausa</a> · <a href="hr.md" lang="hr" dir="auto">Hrvatski</a> · <a href="ig.md" lang="ig" dir="auto">Igbo</a> · <a href="is.md" lang="is" dir="auto">Íslenska</a></p>

<p align="center" dir="ltr"><a href="it.md" lang="it" dir="auto">Italiano</a> · <a href="sw.md" lang="sw" dir="auto">Kiswahili</a> · <a href="ku.md" lang="ku" dir="auto">Kurdî</a> · <a href="lv.md" lang="lv" dir="auto">Latviešu</a> · <a href="lt.md" lang="lt" dir="auto">Lietuvių</a> · <a href="hu.md" lang="hu" dir="auto">Magyar</a> · <a href="nl.md" lang="nl" dir="auto">Nederlands</a> · <a href="nb.md" lang="nb" dir="auto">Norsk bokmål</a> · <a href="pl.md" lang="pl" dir="auto">Polski</a> · <a href="pt-BR.md" lang="pt-BR" dir="auto">Português (Brasil)</a></p>

<p align="center" dir="ltr"><a href="pt-PT.md" lang="pt-PT" dir="auto">Português (Portugal)</a> · <a href="ro.md" lang="ro" dir="auto">Română</a> · <a href="sq.md" lang="sq" dir="auto">Shqip</a> · <a href="sk.md" lang="sk" dir="auto">Slovenčina</a> · <a href="sl.md" lang="sl" dir="auto">Slovenščina</a> · <a href="fi.md" lang="fi" dir="auto">Suomi</a> · <a href="sv.md" lang="sv" dir="auto">Svenska</a> · <a href="vi.md" lang="vi" dir="auto">Tiếng Việt</a> · <a href="tr.md" lang="tr" dir="auto">Türkçe</a> · <a href="el.md" lang="el" dir="auto">Ελληνικά</a></p>

<p align="center" dir="ltr"><a href="be.md" lang="be" dir="auto">Беларуская</a> · <a href="bg.md" lang="bg" dir="auto">Български</a> · <a href="mk.md" lang="mk" dir="auto">Македонски</a> · <a href="mn.md" lang="mn" dir="auto">Монгол</a> · <a href="ru.md" lang="ru" dir="auto">Русский</a> · <a href="sr.md" lang="sr" dir="auto">Српски</a> · <a href="uk.md" lang="uk" dir="auto">Українська</a> · <a href="kk.md" lang="kk" dir="auto">Қазақша</a> · <a href="hy.md" lang="hy" dir="auto">Հայերեն</a> · <a href="he.md" lang="he" dir="auto">עברית</a></p>

<p align="center" dir="ltr"><a href="ur.md" lang="ur" dir="auto">اردو</a> · <a href="ar.md" lang="ar" dir="auto">العربية</a> · <a href="fa.md" lang="fa" dir="auto">فارسی</a> · <a href="ps.md" lang="ps" dir="auto">پښتو</a> · <a href="ne.md" lang="ne" dir="auto">नेपाली</a> · <a href="mr.md" lang="mr" dir="auto">मराठी</a> · <a href="hi.md" lang="hi" dir="auto">हिन्दी</a> · <a href="bn.md" lang="bn" dir="auto">বাংলা</a> · <a href="pa.md" lang="pa" dir="auto">ਪੰਜਾਬੀ</a> · <a href="gu.md" lang="gu" dir="auto">ગુજરાતી</a></p>

<p align="center" dir="ltr"><a href="ta.md" lang="ta" dir="auto">தமிழ்</a> · <a href="te.md" lang="te" dir="auto">తెలుగు</a> · <a href="kn.md" lang="kn" dir="auto">ಕನ್ನಡ</a> · <a href="ml.md" lang="ml" dir="auto">മലയാളം</a> · <a href="th.md" lang="th" dir="auto">ไทย</a> · <a href="lo.md" lang="lo" dir="auto">ລາວ</a> · <a href="my.md" lang="my" dir="auto">မြန်မာ</a> · <a href="ka.md" lang="ka" dir="auto">ქართული</a> · <a href="ko.md" lang="ko" dir="auto">한국어</a> · <a href="am.md" lang="am" dir="auto">አማርኛ</a></p>

<p align="center" dir="ltr"><a href="km.md" lang="km" dir="auto">ខ្មែរ</a> · <a href="ja.md" lang="ja" dir="auto">日本語</a> · <a href="zh-Hans.md" lang="zh-Hans" dir="auto">简体中文</a> · <a href="zh-Hant.md" lang="zh-Hant" dir="auto">繁體中文</a></p>
