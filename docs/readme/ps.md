<h1 align="center"><img src="../../src/public/xa.png" alt="" width="42" height="42" align="absmiddle"> XA Charts</h1>

<div dir="rtl">

<p align="center"><strong>د وینډوز لپاره د کریپټو اسعارو وړیا چارټونه او د بیو خبرتیاوې</strong><br>په بېلابېلو صرافیو کې روانې بیې پرتله کړئ، څلور چارټونه څنګ په څنګ وڅېړئ او داسې خبرتیاوې تنظیم کړئ چې د براوزر د ټب تر تړلو وروسته هم فعالې پاتې شي.</p>

<p align="center"><a href="#market-data"><kbd>د API کیلي اړینې دي؟ · نه</kbd></a> &nbsp; <a href="#market-data"><kbd>په صرافۍ کې نوملیکنه اړینه ده؟ · نه</kbd></a> &nbsp; <a href="#market-data"><kbd>د اپلېکېشن د کارونې د معلوماتو لېږد · هېڅ نشته</kbd></a> &nbsp; <a href="#license"><kbd>لګښت · وړیا</kbd></a></p>

<p align="center"><a href="https://xacharts.com/">xacharts.com</a> · <a href="https://github.com/xa-btc/xa-charts/releases/latest"><kbd>↓ د وینډوز لپاره ډاونلوډونه · Windows x64</kbd></a> · <a href="#get-started">نصب او تنظیم</a> · <a href="#build-the-four-chart-view">ګام په ګام لارښود</a> · <a href="#set-a-price-alert">د بیو خبرتیاوې</a> · <a href="#known-issues">پېژندل شوې ستونزې</a> · <a href="#build-from-source">له سرچینې کوډ څخه جوړول</a> · <a href="../../CHANGELOG.md">د بدلونونو لړلیک</a> · <a href="#languages">74 ژبې</a> · <a href="../../README.md">English</a></p>

<p align="center"><a href="../../docs/workspace.png"><img src="../../docs/workspace.png" alt="د Coinbase د څار لړلیک تر څنګ د BTC، ETH، SOL او HYPE څلور چارټونه چې هره شمع یې د یوه ساعت بیې ښيي"></a></p>

<p align="center"><em>د پردې په انځور کې د ۲٬۵۱۹ شاخصونو شخصي ټولګه ښکاري. د وینډوز په بسته کې <a href="../../Indicators/XA/">د XA ۶۹ شاخصونه</a> شامل دي.</em></p>

## د بازار د څېړلو نورې لارې

| چارټ | شاخصونه | بازار |
| :--- | :--- | :--- |
| چیدمان‌های چارت (57) · 1×1 – 8×8 | <a href="../../Indicators/XA/">د XA ۶۹ شاخصونه</a> | د تبادلې پرتله |
| ډاټا | د راکړې ورکړې د حجم وېش | هشدارهای قیمت |
| دوباره پلي کړئ | د Pine سمونګر | د کاغذ پورټفولۍ |

- په هغه چارټ کې چې بیې په امریکايي ډالرو ښيي، <strong>د تبادلې پرتله</strong> وټاکئ چې په بېلابېلو صرافیو کې د هماغې شتمنۍ بیه وګورئ.
- له <strong>شاخصونه</strong> څخه د بولینجر بانډونه ورزیات کړئ یا په <strong>د Pine سمونګر</strong> کې یو سکرېپټ وڅېړئ. له Pine سره د هر سکرېپټ د سازګارۍ کچه توپیر لري.
- په خپل براوزر کې له <strong>د کاغذ پورټفولۍ</strong> سره تمرین وکړئ. د تمرین د پېر او پلور امرونه هېڅکله دلال ته نه لېږل کېږي.

<strong>کاپي .pine</strong> → <strong>Indicators/</strong> → <strong>شاخصونه</strong> → <strong>تازه کول</strong>

<a name="get-started"></a>

## په وینډوز x64 کې کار پیل کړئ

که په <a href="https://github.com/xa-btc/xa-charts/releases/latest">د وینډوز لپاره ډاونلوډونه</a> کې د نصب فایل یا د لېږد وړ ZIP نسخه شته، یوه یې وټاکئ یا <a href="#build-from-source">اپلېکېشن له سرچینې کوډ څخه جوړ کړئ</a>. د وینډوز بستې ډیجیټلي لاسلیک نه لري. د فایل تر پرانیستلو مخکې یې د هش ارزښت له <code>SHA256SUMS.txt</code> سره پرتله کړئ.

د Windows په دواړو کڅوړو کې Node.js شامل دی. جلا نصبولو ته یې اړتیا نشته.

1. د نصب فایل وچلوئ یا د ZIP منځپانګه داسې پوښۍ ته راوباسئ چې د لیکلو اجازه پکې لرئ. <code>XA Charts.exe</code> له خپلو اړینو فایلونو سره یو ځای وساتئ.
2. <code>XA Charts.exe</code> یو ځل وچلوئ. د <strong>منابع</strong> تنظیمات وګورئ او که براوزر په خپله خلاص نه شو، <strong>بازکړه چارټ</strong> وټاکئ. ډیفالټ ځايي پورټ <code>4337</code> دی.
3. <strong>د څار لېست</strong> پرانیزئ او یوه صرافي او یوه سوداګریزه جوړه وټاکئ، د بېلګې په توګه په Coinbase کې <code>BTC-USD</code>.

ایا له مخکې څخه XA Charts کاروئ؟ د کوم فایل تر بدلولو مخکې <a href="../../packaging/README.md#upgrade-a-workspace">د خپل کاري چاپېریال شاتړ واخلئ</a>.

<a name="build-the-four-chart-view"></a>

## د څلورو چارټونو بڼه بیا جوړه کړئ

ایا د بېټکوین بیه د ایتر تر بیې مخکې بدله شوه؟ د دواړو چارټونو شمعې د وخت له مخې سره برابرې کړئ چې وګورئ کومه بیه لومړی بدله شوه.

1. په <strong>چیدمان چارت</strong> کې <code>2×2</code> وټاکئ. څلور واړه چارټونه په یوه ډله کې وساتئ.
2. په <strong>همغږي په ترتیب کې</strong> کې <strong>د وخت واټن</strong>، <strong>د نېټو لړۍ</strong> او <strong>د کراس هار</strong> فعال کړئ. <strong>سمبول</strong> غیرفعال پرېږدئ چې هر چارټ خپله سوداګریزه جوړه وساتي.
3. هر چارټ په خپل وار وټاکئ او د Coinbase د څار له لړلیک څخه په ترتیب سره <code>BTC-USD</code>، <code>ETH-USD</code>، <code>SOL-USD</code> او <code>HYPE-USD</code> غوره کړئ. د هرې جوړې پر ځای بله شته جوړه هم ټاکلی شئ.
4. <code>1h</code> وټاکئ او متقاطع نښه وخوځوئ چې په څلورو واړو چارټونو کې د یوې شېبې بیې پرتله کړئ. د انځور خوندي کولو لپاره لومړی <strong>د نښې عکس کړئ</strong> او بیا <strong>ډیزاین په PNG کې ځای پر ځای کړئ</strong> وټاکئ.

د وخت واټن د شمعو موده یو شان کوي. د نېټو لړۍ د زوم کچه یو شان کوي.

<a name="set-a-price-alert"></a>

### د بیې خبرتیا تنظیم کړئ

1. په فعال چارټ کې <strong>+ هشدار</strong> وټاکئ. د <strong>شرایط</strong> لپاره <strong>بیه له کچې تېرېږي</strong> غوره کړئ، بیه ولیکئ او د <strong>تحویل</strong> لپاره <strong>فقط ثبت روزنامه هشدار</strong> وټاکئ.
2. <strong>د اړیکو جوړول</strong> وټاکئ. کله چې بیه له ټاکلې کچې تېره شي، <strong>د خبرتیاوو ثبت</strong> وګورئ.

د ډیسټاپ اپلېکېشن روان وساتئ او کمپیوټر مه پرېږدئ چې د خوب حالت ته لاړ شي. د غږونو او راڅرګندېدونکو خبرتیاوو لپاره باید د براوزر ټب خلاص وي. که د معلوماتو بهیر پرې شي، ښايي ځینې خبرتیاوې ثبت نه شي.

<a name="market-data"></a>

## د بازار معلومات او محرمیت

ژوندي چارټونه د صرافیو عامه API ګانې کاروي. له حساب یا د API له کیلي پرته هم بیې څارلی شئ. په <strong>منابع</strong> کې وټاکئ چې د معلوماتو له کومو سرچینو سره د نښلېدو اجازه ورکوئ.

XA Charts د کارونې د شننې لپاره هېڅ معلومات نه لېږي. د معلوماتو چمتو کوونکي د بازار د معلوماتو غوښتنې ویني. له اختیاري خدمتونو سره نښلېدل ښايي د ننوتلو معلوماتو ته اړتیا ولري او خبرتیاوې هغو پتو ته ولېږي چې تاسو یې ټاکئ.

<a name="known-issues"></a>

## پېژندل شوې ستونزې

ځینې صرافۍ د IP پتې د هېواد له مخې غوښتنې بندوي. خدمت هم ځنډېدلی شي. VPN یوازې هغه وخت وکاروئ چې ځايي قوانین او د صرافۍ شرایط اجازه ورکوي.

1. <strong>XA Charts.exe</strong> → <strong>منابع</strong> · <strong>◉ وضعیت فید</strong> → <strong>منابع</strong>
2. <strong>بازار</strong> → <strong>د سایت یا فید جستجو</strong> → `Coinbase`
3. د تبادلې بازار → **غیرفعالول**

چارټونه او خبرتیاوې نور له بندې سرچینې معلومات نه ترلاسه کوي. ↩ منابع → خپور → د تبادلې بازار → **فعالول**

دا لومړنۍ نسخه ده. ښايي ځینې تېروتنې لا حل شوې یا موندل شوې نه وي.

<a name="build-from-source"></a>

## له سرچینې کوډ څخه جوړول

په وینډوز x64 کې د کوډ له زېرمتون څخه یوه بې‌بدلونه کاپي وکاروئ او د هرې روانې نصب شوې نسخې له پوښۍ یې جلا وساتئ. له npm سره د Node.js نسخه ۲۶٫۱۵٫۱ یا تر هغې نوې، د Python نسخه ۳٫۱۲ یا تر هغې نوې، له MSVC سره د Rust باثباته نسخه او له C++ او Windows SDK سره Visual Studio Build Tools نصب کړئ. د پروژې له پوښۍ څخه په PowerShell کې دا قوماندې وچلوئ.

<div dir="ltr">

```powershell
npm ci
npm test
python -B scripts/build.py --no-pause
& '.\XA Charts.exe'
```

</div>

<a href="../../scripts/build.py">د جوړولو سکرېپټ</a> د اجرا وړ فایل تر بدلولو مخکې اړینې کڅوړې، د سیسټم جوړښت او نسخه ګوري. که د Rust د اړینو کڅوړو ټاکلې نسخې په لنډمهاله زېرمه کې شته، قوماندې ته <code>--offline</code> ورزیات کړئ.

د هرې شمعې په موده کې د Pine د محاسبو لپاره <code>npm run setup:intrabar</code> د شالید د پروسې د اجرا چاپېریال ګوري او د اړتیا په صورت کې یې تایید شوې کاپي ډاونلوډوي. په <a href="../../packaging/README.md">د وینډوز بستو</a> کې دا چاپېریال له مخکې شته.

## خپل کاري چاپېریال خوندي کړئ

په براوزر کې د چارټونو ترتیبونه صادر کړئ، د ډیسټاپ اپلېکېشن وتړئ او د <code>data/</code> او <code>Indicators/</code> شاتړ یو ځای واخلئ. د بېرته راګرځولو لپاره د براوزر هماغه پروفایل، د کوربه هماغه نوم او هماغه پورټ وکاروئ. د لېږد وړ نسخه هم د براوزر زېرمه کاروي.

د تېروتنې په راپور کې نسخه، که شته وي <code>buildId</code>، د تېروتنې د بیا رامنځته کولو ګامونه، تمه کېدونکې پایله او اصلي پایله ولیکئ. د پردې له انځورونو او ثبت شویو راپورونو څخه شخصي معلومات، ټوکنونه او سکرېپټونه لرې کړئ. هېڅکله ډیټابېس یا د نصب پوښۍ مه ورسره نښلوئ.

<a name="license"></a>

## جواز او مننه

XA Charts د <a href="../../LICENSE">AGPL-3.0-or-later</a> جواز له مخې خپرېږي. باینري فایلونه د اړوندې نسخې له سرچینې کوډ سره یو ځای ووېشئ او <a href="../../notices/">د درېیمو خواوو حقوقي خبرتیاوې</a> وساتئ. د هر چمتو کوونکي د بازار پر معلوماتو د هماغه چمتو کوونکي شرطونه پلي کېږي.

چارټونه <a href="https://www.tradingview.com/lightweight-charts/">Lightweight Charts™ by TradingView</a> کاروي. XA Charts له TradingView څخه خپلواک دی.

</div>

<a name="languages"></a>

## 74 ژبې

<p align="center" dir="ltr"><a href="af.md" lang="af" dir="auto">Afrikaans</a> · <a href="az.md" lang="az" dir="auto">Azərbaycanca</a> · <a href="id.md" lang="id" dir="auto">Bahasa Indonesia</a> · <a href="ms.md" lang="ms" dir="auto">Bahasa Melayu</a> · <a href="bs.md" lang="bs" dir="auto">Bosanski</a> · <a href="ca.md" lang="ca" dir="auto">Català</a> · <a href="cs.md" lang="cs" dir="auto">Čeština</a> · <a href="da.md" lang="da" dir="auto">Dansk</a> · <a href="de.md" lang="de" dir="auto">Deutsch</a> · <a href="et.md" lang="et" dir="auto">Eesti</a></p>

<p align="center" dir="ltr"><a href="../../README.md" lang="en" dir="auto">English</a> · <a href="es.md" lang="es" dir="auto">Español</a> · <a href="eu.md" lang="eu" dir="auto">Euskara</a> · <a href="fil.md" lang="fil" dir="auto">Filipino</a> · <a href="fr.md" lang="fr" dir="auto">Français</a> · <a href="ga.md" lang="ga" dir="auto">Gaeilge</a> · <a href="ha.md" lang="ha" dir="auto">Hausa</a> · <a href="hr.md" lang="hr" dir="auto">Hrvatski</a> · <a href="ig.md" lang="ig" dir="auto">Igbo</a> · <a href="is.md" lang="is" dir="auto">Íslenska</a></p>

<p align="center" dir="ltr"><a href="it.md" lang="it" dir="auto">Italiano</a> · <a href="sw.md" lang="sw" dir="auto">Kiswahili</a> · <a href="ku.md" lang="ku" dir="auto">Kurdî</a> · <a href="lv.md" lang="lv" dir="auto">Latviešu</a> · <a href="lt.md" lang="lt" dir="auto">Lietuvių</a> · <a href="hu.md" lang="hu" dir="auto">Magyar</a> · <a href="nl.md" lang="nl" dir="auto">Nederlands</a> · <a href="nb.md" lang="nb" dir="auto">Norsk bokmål</a> · <a href="pl.md" lang="pl" dir="auto">Polski</a> · <a href="pt-BR.md" lang="pt-BR" dir="auto">Português (Brasil)</a></p>

<p align="center" dir="ltr"><a href="pt-PT.md" lang="pt-PT" dir="auto">Português (Portugal)</a> · <a href="ro.md" lang="ro" dir="auto">Română</a> · <a href="sq.md" lang="sq" dir="auto">Shqip</a> · <a href="sk.md" lang="sk" dir="auto">Slovenčina</a> · <a href="sl.md" lang="sl" dir="auto">Slovenščina</a> · <a href="fi.md" lang="fi" dir="auto">Suomi</a> · <a href="sv.md" lang="sv" dir="auto">Svenska</a> · <a href="vi.md" lang="vi" dir="auto">Tiếng Việt</a> · <a href="tr.md" lang="tr" dir="auto">Türkçe</a> · <a href="el.md" lang="el" dir="auto">Ελληνικά</a></p>

<p align="center" dir="ltr"><a href="be.md" lang="be" dir="auto">Беларуская</a> · <a href="bg.md" lang="bg" dir="auto">Български</a> · <a href="mk.md" lang="mk" dir="auto">Македонски</a> · <a href="mn.md" lang="mn" dir="auto">Монгол</a> · <a href="ru.md" lang="ru" dir="auto">Русский</a> · <a href="sr.md" lang="sr" dir="auto">Српски</a> · <a href="uk.md" lang="uk" dir="auto">Українська</a> · <a href="kk.md" lang="kk" dir="auto">Қазақша</a> · <a href="hy.md" lang="hy" dir="auto">Հայերեն</a> · <a href="he.md" lang="he" dir="auto">עברית</a></p>

<p align="center" dir="ltr"><a href="ur.md" lang="ur" dir="auto">اردو</a> · <a href="ar.md" lang="ar" dir="auto">العربية</a> · <a href="fa.md" lang="fa" dir="auto">فارسی</a> · <a href="ps.md" lang="ps" dir="auto">پښتو</a> · <a href="ne.md" lang="ne" dir="auto">नेपाली</a> · <a href="mr.md" lang="mr" dir="auto">मराठी</a> · <a href="hi.md" lang="hi" dir="auto">हिन्दी</a> · <a href="bn.md" lang="bn" dir="auto">বাংলা</a> · <a href="pa.md" lang="pa" dir="auto">ਪੰਜਾਬੀ</a> · <a href="gu.md" lang="gu" dir="auto">ગુજરાતી</a></p>

<p align="center" dir="ltr"><a href="ta.md" lang="ta" dir="auto">தமிழ்</a> · <a href="te.md" lang="te" dir="auto">తెలుగు</a> · <a href="kn.md" lang="kn" dir="auto">ಕನ್ನಡ</a> · <a href="ml.md" lang="ml" dir="auto">മലയാളം</a> · <a href="th.md" lang="th" dir="auto">ไทย</a> · <a href="lo.md" lang="lo" dir="auto">ລາວ</a> · <a href="my.md" lang="my" dir="auto">မြန်မာ</a> · <a href="ka.md" lang="ka" dir="auto">ქართული</a> · <a href="ko.md" lang="ko" dir="auto">한국어</a> · <a href="am.md" lang="am" dir="auto">አማርኛ</a></p>

<p align="center" dir="ltr"><a href="km.md" lang="km" dir="auto">ខ្មែរ</a> · <a href="ja.md" lang="ja" dir="auto">日本語</a> · <a href="zh-Hans.md" lang="zh-Hans" dir="auto">简体中文</a> · <a href="zh-Hant.md" lang="zh-Hant" dir="auto">繁體中文</a></p>
