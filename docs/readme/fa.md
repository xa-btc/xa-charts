<h1 align="center"><img src="../../src/public/xa.png" alt="" width="42" height="42" align="absmiddle"> XA Charts</h1>

<div dir="rtl">

<p align="center"><strong>نمودار و هشدار قیمت رایگان برای رمزارزها در ویندوز</strong><br>قیمت‌های لحظه‌ای را در صرافی‌های مختلف مقایسه کنید، چهار نمودار را کنار هم بررسی کنید و هشدارهایی تنظیم کنید که پس از بستن زبانهٔ مرورگر هم فعال بمانند.</p>

<p align="center"><a href="#market-data"><kbd>نیاز به کلید API · خیر</kbd></a> &nbsp; <a href="#market-data"><kbd>نیاز به ثبت‌نام در صرافی · خیر</kbd></a> &nbsp; <a href="#market-data"><kbd>ارسال داده‌های کارکرد برنامه · ندارد</kbd></a> &nbsp; <a href="#license"><kbd>هزینه · رایگان</kbd></a></p>

<p align="center"><a href="https://xacharts.com/">xacharts.com</a> · <a href="https://github.com/xa-btc/xa-charts/releases/latest"><kbd>↓ دانلود برای ویندوز · Windows x64</kbd></a> · <a href="#get-started">راه‌اندازی</a> · <a href="#build-the-four-chart-view">راهنمای گام‌به‌گام</a> · <a href="#set-a-price-alert">هشدارهای قیمت</a> · <a href="#known-issues">مشکلات شناخته‌شده</a> · <a href="#build-from-source">ساخت از کد منبع</a> · <a href="../../CHANGELOG.md">تاریخچهٔ تغییرات</a> · <a href="#languages">74 زبان‌ها</a> · <a href="../../README.md">English</a></p>

<p align="center"><a href="../../docs/workspace.png"><img src="../../docs/workspace.png" alt="چهار نمودار شمعی یک‌ساعتهٔ BTC، ETH، SOL و HYPE در کنار فهرست پیگیری Coinbase"></a></p>

<p align="center"><em>در تصویر، مجموعه‌ای شخصی با ۲٬۵۱۹ اندیکاتور دیده می‌شود. بستهٔ ویندوز شامل <a href="../../Indicators/XA/">۶۹ اندیکاتور XA</a> است.</em></p>

## روش‌های بیشتر برای بررسی بازار

| نمودار | اندیکاتورها | بازارها |
| :--- | :--- | :--- |
| چیدمان‌های نمودار (57) · 1×1 – 8×8 | <a href="../../Indicators/XA/">۶۹ اندیکاتور XA</a> | مقایسه صیادها |
| نقاشی‌ها | پروفایل حجم | هشدارهای قیمت |
| بازپخش | ویرایشگر Pine | تجارت با کاغذ |

- در نموداری که قیمت را به دلار آمریکا نشان می‌دهد، <strong>مقایسه صیادها</strong> را انتخاب کنید تا قیمت همان دارایی را در صرافی‌های مختلف بررسی کنید.
- از بخش <strong>اندیکاتورها</strong> باندهای بولینگر را اضافه کنید یا در <strong>ویرایشگر Pine</strong> یک اسکریپت را بررسی کنید. میزان سازگاری با Pine به اسکریپت بستگی دارد.
- با <strong>تجارت با کاغذ</strong> در مرورگر تمرین کنید. سفارش‌های شبیه‌سازی‌شده هرگز برای کارگزار ارسال نمی‌شوند.

<strong>کپی .pine</strong> → <strong>Indicators/</strong> → <strong>اندیکاتورها</strong> → <strong>تازه‌سازی</strong>

<a name="get-started"></a>

## شروع کار در ویندوز x64

اگر فایل نصب یا نسخهٔ قابل‌حمل ZIP در <a href="https://github.com/xa-btc/xa-charts/releases/latest">دانلود برای ویندوز</a> موجود است، یکی را انتخاب کنید یا <a href="#build-from-source">برنامه را از کد منبع بسازید</a>. بسته‌های ویندوز امضای دیجیتال ندارند. پیش از باز کردن فایل، مقدار هش آن را با <code>SHA256SUMS.txt</code> مطابقت دهید.

هر دو بستهٔ ویندوز شامل Node.js هستند و نیازی به نصب جداگانهٔ آن نیست.

1. فایل نصب را اجرا کنید یا محتوای ZIP را در پوشه‌ای استخراج کنید که اجازهٔ نوشتن در آن را دارید. <code>XA Charts.exe</code> را کنار فایل‌های مورد نیازش نگه دارید.
2. <code>XA Charts.exe</code> را یک بار اجرا کنید. تنظیمات <strong>منابع داده</strong> را بررسی کنید و اگر مرورگر خودکار باز نشد، <strong>نمودار باز شود</strong> را انتخاب کنید. درگاه محلی پیش‌فرض <code>4337</code> است.
3. <strong>فهرست پیگیری</strong> را باز کنید و یک صرافی و یک جفت معاملاتی انتخاب کنید، مثلاً <code>BTC-USD</code> در Coinbase.

از قبل از XA Charts استفاده می‌کنید؟ پیش از جایگزینی هر فایلی، <a href="../../packaging/README.md#upgrade-a-workspace">از فضای کاری خود نسخهٔ پشتیبان بگیرید</a>.

<a name="build-the-four-chart-view"></a>

## بازسازی نمای چهار نموداری

آیا قیمت بیت‌کوین زودتر از اتر تغییر کرد؟ شمع‌های دو نمودار را از نظر زمانی هم‌تراز کنید تا ببینید کدام قیمت اول تغییر کرد.

1. در بخش <strong>چیدمان نمودار</strong>، گزینهٔ <code>2×2</code> را انتخاب کنید. هر چهار نمودار را در یک گروه نگه دارید.
2. در بخش <strong>همگام‌سازی در چیدمان</strong>، گزینه‌های <strong>بازه زمانی</strong>، <strong>بازه تاریخ</strong> و <strong>خط‌کشی</strong> را فعال کنید. <strong>نماد</strong> را خاموش بگذارید تا هر نمودار جفت معاملاتی خودش را حفظ کند.
3. نمودارها را به نوبت انتخاب کنید و از فهرست پیگیری Coinbase به‌ترتیب <code>BTC-USD</code>، <code>ETH-USD</code>، <code>SOL-USD</code> و <code>HYPE-USD</code> را انتخاب کنید. می‌توانید هر جفت معاملاتی موجود دیگری را جایگزین کنید.
4. <code>1h</code> را انتخاب کنید و نشانگر متقاطع را حرکت دهید تا یک لحظهٔ مشخص را در هر چهار نمودار مقایسه کنید. برای ذخیرهٔ تصویر، ابتدا <strong>یک عکس بگیرید</strong> و سپس <strong>ذخیره چیدمان به فرمت PNG</strong> را انتخاب کنید.

بازه زمانی مدت هر کندل را هماهنگ می‌کند. بازه تاریخ میزان بزرگ‌نمایی را هماهنگ می‌کند.

<a name="set-a-price-alert"></a>

### تنظیم هشدار قیمت

1. در نمودار فعال، <strong>+ هشدار</strong> را انتخاب کنید. <strong>شرط</strong> را روی <strong>عبور قیمت از سطح</strong> بگذارید، قیمتی وارد کنید و <strong>تحویل</strong> را روی <strong>فقط ثبت لاگ هشدار</strong> تنظیم کنید.
2. <strong>ایجاد هشدار</strong> را انتخاب کنید. وقتی قیمت از سطح تعیین‌شده عبور کرد، <strong>گزارش هشدارها</strong> را بررسی کنید.

برنامهٔ دسکتاپ را در حال اجرا نگه دارید و نگذارید رایانه به حالت خواب برود. برای پخش صدا و نمایش اعلان‌های بازشو، زبانهٔ مرورگر باید باز باشد. اگر جریان داده قطع شود، ممکن است برخی هشدارها ثبت نشوند.

<a name="market-data"></a>

## داده‌های بازار و حریم خصوصی

نمودارهای زنده از APIهای عمومی صرافی‌ها استفاده می‌کنند. بدون حساب کاربری یا کلید API می‌توانید قیمت‌ها را دنبال کنید. در بخش <strong>منابع داده</strong> مشخص کنید اتصال به کدام منابع داده مجاز باشد.

XA Charts هیچ داده‌ای برای تحلیل نحوهٔ استفاده از برنامه ارسال نمی‌کند. ارائه‌دهندگان داده درخواست‌های دریافت اطلاعات بازار را می‌بینند. اتصال به سرویس‌های اختیاری ممکن است به اطلاعات ورود نیاز داشته باشد و هشدارها را به مقصدهایی بفرستد که انتخاب می‌کنید.

<a name="known-issues"></a>

## مشکلات شناخته‌شده

برخی صرافی‌ها درخواست‌ها را بر اساس کشور نشانی IP مسدود می‌کنند. اختلال سرویس هم ممکن است باعث قطع داده شود. فقط در صورت مجاز بودن در قوانین محلی و شرایط صرافی از VPN استفاده کنید.

1. <strong>XA Charts.exe</strong> → <strong>منابع داده</strong> · <strong>◉ وضعیت فید</strong> → <strong>منابع داده</strong>
2. <strong>بازارها</strong> → <strong>جستجوی سایت یا فید</strong> → `Coinbase`
3. صرافی → **غیرفعال‌سازی**

نمودارها و هشدارها دیگر از منبع غیرفعال‌شده داده دریافت نمی‌کنند. ↩ منابع داده → خاموش → صرافی → **فعال‌سازی**

این نسخه اولیه است و ممکن است خطاهایی هنوز برطرف یا شناسایی نشده باشند.

<a name="build-from-source"></a>

## ساخت از کد منبع

در ویندوز x64 از یک نسخهٔ دست‌نخورده از کد مخزن در پوشه‌ای جدا از هر نصب در حال اجرا استفاده کنید. Node.js نسخهٔ ۲۶٫۱۵٫۱ یا بالاتر همراه با npm، پایتون (Python) نسخهٔ ۳٫۱۲ یا بالاتر، نسخهٔ پایدار Rust همراه با MSVC و Visual Studio Build Tools همراه با C++ و Windows SDK را نصب کنید. این فرمان‌ها را از پوشهٔ پروژه در PowerShell اجرا کنید.

<div dir="ltr">

```powershell
npm ci
npm test
python -B scripts/build.py --no-pause
& '.\XA Charts.exe'
```

</div>

<a href="../../scripts/build.py">اسکریپت ساخت</a> پیش از جایگزینی فایل اجرایی، وابستگی‌ها، معماری و نسخه را بررسی می‌کند. اگر نسخه‌های تعیین‌شدهٔ وابستگی‌های Rust در حافظهٔ پنهان موجودند، <code>--offline</code> را به فرمان اضافه کنید.

برای محاسبات Pine درون هر شمع، <code>npm run setup:intrabar</code> محیط اجرای پردازشگر پس‌زمینه را بررسی می‌کند و در صورت نیاز نسخه‌ای تأییدشده را دانلود می‌کند. این محیط از قبل در <a href="../../packaging/README.md">بسته‌های ویندوز</a> موجود است.

## محافظت از فضای کاری

از چیدمان‌های مرورگر خروجی بگیرید، برنامهٔ دسکتاپ را ببندید و از <code>data/</code> و <code>Indicators/</code> با هم نسخهٔ پشتیبان بگیرید. برای بازیابی از همان نمایهٔ مرورگر، نام میزبان و درگاه استفاده کنید. نسخهٔ قابل‌حمل هم از فضای ذخیره‌سازی مرورگر استفاده می‌کند.

در گزارش خطا، نسخه، <code>buildId</code> در صورت دسترسی، مراحل بازتولید خطا، نتیجهٔ مورد انتظار و نتیجهٔ واقعی را ذکر کنید. اطلاعات خصوصی، توکن‌ها و اسکریپت‌ها را از تصاویر صفحه و گزارش‌ها حذف کنید. هرگز پایگاه داده یا پوشهٔ نصب را پیوست نکنید.

<a name="license"></a>

## مجوز و قدردانی

XA Charts تحت مجوز <a href="../../LICENSE">AGPL-3.0-or-later</a> عرضه می‌شود. فایل‌های باینری را همراه با کد منبع همان نسخه توزیع کنید و <a href="../../notices/">اطلاعیه‌های حقوقی اشخاص ثالث</a> را نگه دارید. داده‌های بازار هر ارائه‌دهنده تابع شرایط همان ارائه‌دهنده است.

نمودارها از <a href="https://www.tradingview.com/lightweight-charts/">Lightweight Charts™ by TradingView</a> استفاده می‌کنند. XA Charts مستقل از TradingView است.

</div>

<a name="languages"></a>

## 74 زبان‌ها

<p align="center" dir="ltr"><a href="af.md" lang="af" dir="auto">Afrikaans</a> · <a href="az.md" lang="az" dir="auto">Azərbaycanca</a> · <a href="id.md" lang="id" dir="auto">Bahasa Indonesia</a> · <a href="ms.md" lang="ms" dir="auto">Bahasa Melayu</a> · <a href="bs.md" lang="bs" dir="auto">Bosanski</a> · <a href="ca.md" lang="ca" dir="auto">Català</a> · <a href="cs.md" lang="cs" dir="auto">Čeština</a> · <a href="da.md" lang="da" dir="auto">Dansk</a> · <a href="de.md" lang="de" dir="auto">Deutsch</a> · <a href="et.md" lang="et" dir="auto">Eesti</a></p>

<p align="center" dir="ltr"><a href="../../README.md" lang="en" dir="auto">English</a> · <a href="es.md" lang="es" dir="auto">Español</a> · <a href="eu.md" lang="eu" dir="auto">Euskara</a> · <a href="fil.md" lang="fil" dir="auto">Filipino</a> · <a href="fr.md" lang="fr" dir="auto">Français</a> · <a href="ga.md" lang="ga" dir="auto">Gaeilge</a> · <a href="ha.md" lang="ha" dir="auto">Hausa</a> · <a href="hr.md" lang="hr" dir="auto">Hrvatski</a> · <a href="ig.md" lang="ig" dir="auto">Igbo</a> · <a href="is.md" lang="is" dir="auto">Íslenska</a></p>

<p align="center" dir="ltr"><a href="it.md" lang="it" dir="auto">Italiano</a> · <a href="sw.md" lang="sw" dir="auto">Kiswahili</a> · <a href="ku.md" lang="ku" dir="auto">Kurdî</a> · <a href="lv.md" lang="lv" dir="auto">Latviešu</a> · <a href="lt.md" lang="lt" dir="auto">Lietuvių</a> · <a href="hu.md" lang="hu" dir="auto">Magyar</a> · <a href="nl.md" lang="nl" dir="auto">Nederlands</a> · <a href="nb.md" lang="nb" dir="auto">Norsk bokmål</a> · <a href="pl.md" lang="pl" dir="auto">Polski</a> · <a href="pt-BR.md" lang="pt-BR" dir="auto">Português (Brasil)</a></p>

<p align="center" dir="ltr"><a href="pt-PT.md" lang="pt-PT" dir="auto">Português (Portugal)</a> · <a href="ro.md" lang="ro" dir="auto">Română</a> · <a href="sq.md" lang="sq" dir="auto">Shqip</a> · <a href="sk.md" lang="sk" dir="auto">Slovenčina</a> · <a href="sl.md" lang="sl" dir="auto">Slovenščina</a> · <a href="fi.md" lang="fi" dir="auto">Suomi</a> · <a href="sv.md" lang="sv" dir="auto">Svenska</a> · <a href="vi.md" lang="vi" dir="auto">Tiếng Việt</a> · <a href="tr.md" lang="tr" dir="auto">Türkçe</a> · <a href="el.md" lang="el" dir="auto">Ελληνικά</a></p>

<p align="center" dir="ltr"><a href="be.md" lang="be" dir="auto">Беларуская</a> · <a href="bg.md" lang="bg" dir="auto">Български</a> · <a href="mk.md" lang="mk" dir="auto">Македонски</a> · <a href="mn.md" lang="mn" dir="auto">Монгол</a> · <a href="ru.md" lang="ru" dir="auto">Русский</a> · <a href="sr.md" lang="sr" dir="auto">Српски</a> · <a href="uk.md" lang="uk" dir="auto">Українська</a> · <a href="kk.md" lang="kk" dir="auto">Қазақша</a> · <a href="hy.md" lang="hy" dir="auto">Հայերեն</a> · <a href="he.md" lang="he" dir="auto">עברית</a></p>

<p align="center" dir="ltr"><a href="ur.md" lang="ur" dir="auto">اردو</a> · <a href="ar.md" lang="ar" dir="auto">العربية</a> · <a href="fa.md" lang="fa" dir="auto">فارسی</a> · <a href="ps.md" lang="ps" dir="auto">پښتو</a> · <a href="ne.md" lang="ne" dir="auto">नेपाली</a> · <a href="mr.md" lang="mr" dir="auto">मराठी</a> · <a href="hi.md" lang="hi" dir="auto">हिन्दी</a> · <a href="bn.md" lang="bn" dir="auto">বাংলা</a> · <a href="pa.md" lang="pa" dir="auto">ਪੰਜਾਬੀ</a> · <a href="gu.md" lang="gu" dir="auto">ગુજરાતી</a></p>

<p align="center" dir="ltr"><a href="ta.md" lang="ta" dir="auto">தமிழ்</a> · <a href="te.md" lang="te" dir="auto">తెలుగు</a> · <a href="kn.md" lang="kn" dir="auto">ಕನ್ನಡ</a> · <a href="ml.md" lang="ml" dir="auto">മലയാളം</a> · <a href="th.md" lang="th" dir="auto">ไทย</a> · <a href="lo.md" lang="lo" dir="auto">ລາວ</a> · <a href="my.md" lang="my" dir="auto">မြန်မာ</a> · <a href="ka.md" lang="ka" dir="auto">ქართული</a> · <a href="ko.md" lang="ko" dir="auto">한국어</a> · <a href="am.md" lang="am" dir="auto">አማርኛ</a></p>

<p align="center" dir="ltr"><a href="km.md" lang="km" dir="auto">ខ្មែរ</a> · <a href="ja.md" lang="ja" dir="auto">日本語</a> · <a href="zh-Hans.md" lang="zh-Hans" dir="auto">简体中文</a> · <a href="zh-Hant.md" lang="zh-Hant" dir="auto">繁體中文</a></p>
