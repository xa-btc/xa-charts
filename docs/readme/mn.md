<h1 align="center"><img src="../../src/public/xa.png" alt="" width="42" height="42" align="absmiddle"> XA Charts</h1>

<p align="center"><strong>Windows-д зориулсан криптовалютын үнэгүй график, үнийн мэдэгдэл</strong><br>Биржүүдийн үнийг бодит цагт харьцуулж, дөрвөн графикийг зэрэгцүүлэн судалж, хөтчийн табыг хаасны дараа ч ажиллах үнийн мэдэгдэл тохируулаарай.</p>

<p align="center"><a href="#market-data"><kbd>API түлхүүр шаардлагатай эсэх · Үгүй</kbd></a> &nbsp; <a href="#market-data"><kbd>Биржид бүртгүүлэх шаардлагатай эсэх · Үгүй</kbd></a> &nbsp; <a href="#market-data"><kbd>Аппын телеметр · Байхгүй</kbd></a> &nbsp; <a href="#license"><kbd>Үнэ · Үнэгүй</kbd></a></p>

<p align="center"><a href="https://xacharts.com/">xacharts.com</a> · <a href="https://github.com/xa-btc/xa-charts/releases/latest"><kbd>↓ Windows x64-д зориулсан татах файлууд</kbd></a> · <a href="#get-started">Тохиргоо</a> · <a href="#build-the-four-chart-view">Алхамчилсан заавар</a> · <a href="#set-a-price-alert">Үнийн мэдэгдэл</a> · <a href="#known-issues">Мэдэгдэж буй асуудлууд</a> · <a href="#build-from-source">Эх кодоос хөрвүүлэх</a> · <a href="../../CHANGELOG.md">Өөрчлөлтийн түүх</a> · <a href="#languages">74 Хэл</a> · <a href="../../README.md">English</a></p>

<p align="center"><a href="../../docs/workspace.png"><img src="../../docs/workspace.png" alt="Coinbase-ийн хянах жагсаалтын хажууд BTC, ETH, SOL, HYPE-ийн нэг цагийн лаатай дөрвөн график харагдана"></a></p>

<p align="center"><em>Дэлгэцийн зурагт 2,519 индикатортой хувийн санг харуулсан. Windows-ийн багцад <a href="../../Indicators/XA/">XA-ийн 69 индикатор</a> багтсан.</em></p>

## Зах зээлийг судлах бусад арга

| График | Үзүүлэлтүүд | Базар |
| :--- | :--- | :--- |
| Хартийн хуваарийн тохиолдол (57) · 1×1 – 8×8 | <a href="../../Indicators/XA/">XA-ийн 69 индикатор</a> | Тогтох талбайг харьцуулах |
| Засварлах зүйлс | Хэмжээний тархалт | Үнэ мэдэгдлүүд |
| Дахин үзүүлэх | Pine засварлагч | ХУУВИЙН худалдаа |

- Нэг хөрөнгийн үнийг өөр өөр бирж дээр харьцуулахын тулд ам.доллароор үнэ харуулсан график дээр <strong>Тогтох талбайг харьцуулах</strong> товчийг дарна уу.
- <strong>Үзүүлэлтүүд</strong> хэсгээс Боллинжерийн зурвас (Bollinger Bands) нэмэх эсвэл <strong>Pine засварлагч</strong> хэсэгт скриптийг шалгаж үзээрэй. Pine-тай нийцэх байдал нь скрипт бүрд өөр байна.
- Хөтөч дээрээ <strong>ХУУВИЙН худалдаа</strong> горимыг ашиглан дадлага хийгээрэй. Туршилтын захиалгыг брокер руу хэзээ ч илгээдэггүй.

<strong>Хуулах .pine</strong> → <strong>Indicators/</strong> → <strong>Үзүүлэлтүүд</strong> → <strong>Шилжүүлэх</strong>

<a name="get-started"></a>

## Windows x64 дээр ашиглаж эхлэх

<a href="https://github.com/xa-btc/xa-charts/releases/latest">Windows-д зориулсан татах файлууд</a> хэсэгт суулгагч эсвэл суулгахгүйгээр ашиглах ZIP архив байгаа бол аль нэгийг нь сонгоно уу. Та мөн <a href="#build-from-source">эх кодоос хөрвүүлэх</a> боломжтой. Windows-ийн багцууд тоон гарын үсэггүй. Файлыг нээхээсээ өмнө хяналтын нийлбэрийг нь <code>SHA256SUMS.txt</code> хэсгийн утгатай тулгаж шалгана уу.

Windows-ийн хоёр багцад хоёуланд нь Node.js багтсан тул тусад нь суулгах шаардлагагүй.

1. Суулгагчийг ажиллуулах эсвэл ZIP архивыг бичих эрхтэй хавтас руу задлана уу. <code>XA Charts.exe</code> файлыг дагалдах файлуудтай нь хамт байлгаарай.
2. <code>XA Charts.exe</code> файлыг нэг удаа ажиллуулна уу. <strong>Өгөгдлийн эх үүсвэрүүд</strong> хэсгийг шалгаад хөтөч автоматаар нээгдэхгүй бол <strong>График нээх</strong> сонголтыг дарна уу. Анхдагч дотоод порт нь <code>4337</code>.
3. <strong>Ажиглах жагсаалт</strong> хэсгийг нээгээд бирж болон арилжааны хосоо сонгоно уу. Жишээлбэл, Coinbase дээрх <code>BTC-USD</code> хосыг сонгож болно.

Та XA Charts ашиглаж байгаа юу? Файлуудаа солихын өмнө <a href="../../packaging/README.md#upgrade-a-workspace">ажлын орчноо нөөцөлж аваарай</a>.

<a name="build-the-four-chart-view"></a>

## Зурагт үзүүлсэн дөрвөн графикийг зэрэгцүүлж харах

Bitcoin-ийн үнэ Ether-ийнхээс түрүүлж өөрчлөгдсөн үү? Аль үнэ эхэлж өөрчлөгдсөнийг харахын тулд графикуудын лааг хугацаагаар нь тааруулна уу.

1. <strong>Графикийн зохион байгуулалт</strong> хэсгээс <code>2×2</code> сонголтыг сонгоно уу. Дөрвөн графикийг бүгдийг нь нэг бүлэгт байлгаарай.
2. <strong>Хамтдаа хадгалах байршуудад</strong> хэсэгт <strong>Хугацаа</strong>, <strong>Огнооны хүрээ</strong> болон <strong>Харилцан байгаа</strong> тохиргоог идэвхжүүлнэ үү. График бүр өөрийн хосыг харуулсаар байхын тулд <strong>Тэмдэглэгээ</strong> тохиргоог унтраалттай үлдээгээрэй.
3. График бүрийг ээлжлэн сонгож, Coinbase-ийн хянах жагсаалтаас <code>BTC-USD</code>, <code>ETH-USD</code>, <code>SOL-USD</code>, <code>HYPE-USD</code> хосыг тус тус сонгоно уу. Оронд нь жагсаалтад байгаа өөр ямар ч хосыг ашиглаж болно.
4. <code>1h</code> сонголтыг идэвхжүүлээд чагтан заагчийг хөдөлгөж дөрвөн график дээрх нэг агшны үнийг харьцуулна уу. Зураг хадгалахын тулд <strong>Зургийн хураангуй авах</strong> → <strong>Байрлалын PNG-д хадгалах</strong> гэж сонгоно уу.

Хугацаа нь лааны үргэлжлэх хугацааг, огнооны хүрээ нь томруулалтын түвшнийг ижил болгоно.

<a name="set-a-price-alert"></a>

### Үнийн мэдэгдэл тохируулах

1. Идэвхтэй график дээр <strong>+ Мэдээлэл</strong> товчийг дарна уу. <strong>Нөхцөл</strong> талбараас <strong>үнэ түвшнийг огтлох</strong> сонголтыг сонгож, үнээ оруулаад <strong>Илгээлт</strong> талбарт <strong>Алартын лог</strong> гэж тохируулна уу.
2. <strong>Аларт үүсгэх</strong> товчийг дарна уу. Үнэ таны тогтоосон түвшнийг огтлоход <strong>Сэрэмжлүүлгийн бүртгэл</strong> хэсгийг шалгаарай.

Компьютерын аппыг ажиллаж буй хэвээр нь үлдээж, компьютерыг унтах горимд оруулахгүй байгаарай. Дуут болон дэлгэц дээр гарч ирэх мэдэгдэлд хөтчийн таб нээлттэй байх шаардлагатай. Өгөгдлийн урсгал тасарвал зарим мэдэгдэл бүртгэгдэхгүй байж болно.

<a name="market-data"></a>

## Зах зээлийн өгөгдөл ба нууцлал

Бодит цагийн графикууд биржүүдийн нийтэд нээлттэй API-г ашигладаг. Та бүртгэлгүй, API түлхүүргүйгээр үнэ хянах боломжтой. <strong>Өгөгдлийн эх үүсвэрүүд</strong> хэсгээс холбогдохыг зөвшөөрөх өгөгдлийн эх сурвалжуудаа сонгоно уу.

XA Charts ашиглалтын статистик мэдээлэл илгээдэггүй. Өгөгдөл нийлүүлэгчид зах зээлийн өгөгдөл авах хүсэлтийг харна. Нэмэлт үйлчилгээ холбовол нэвтрэх мэдээлэл шаардаж, таны сонгосон хаяг руу мэдэгдэл илгээж болзошгүй.

<a name="known-issues"></a>

## Мэдэгдэж буй асуудлууд

Зарим бирж IP хаягийн улсаар хүсэлтийг хориглодог. Үйлчилгээ ч тасалдаж болно. Орон нутгийн хууль болон биржийн нөхцөл зөвшөөрсөн үед л VPN ашиглана уу.

1. <strong>XA Charts.exe</strong> → <strong>Өгөгдлийн эх үүсвэрүүд</strong> · <strong>◉ Шинж чанарын байдал</strong> → <strong>Өгөгдлийн эх үүсвэрүүд</strong>
2. <strong>Базар</strong> → <strong>Сайт эсвэл элсрийг хайх</strong> → `Coinbase`
3. Бирж → **Идэвхгүй болгох**

График болон дохиолол унтраасан эх сурвалжаас мэдээлэл авахаа болино. ↩ Өгөгдлийн эх үүсвэрүүд → Тухайн → Бирж → **Идэвхжүүлэх**

Энэ нь эхний үеийн хувилбар тул засаагүй эсвэл хараахан илрээгүй алдаа байж болно.

<a name="build-from-source"></a>

## Эх кодоос хөрвүүлэх

Windows x64 дээр эх кодын өөрчлөлт оруулаагүй шинэ хуулбарыг суулгаж ажиллуулсан аппуудаас тусдаа хавтсанд ашиглана уу. Node.js 26.15.1+ болон npm, Python 3.12+, MSVC-тэй Rust-ийн тогтвортой хувилбар, C++ болон Windows SDK бүхий Visual Studio Build Tools суулгана уу. Төслийн хавтаснаас PowerShell дээр дараах тушаалуудыг ажиллуулна уу.

```powershell
npm ci
npm test
python -B scripts/build.py --no-pause
& '.\XA Charts.exe'
```

Гүйцэтгэх файлыг солихын өмнө <a href="../../scripts/build.py">хөрвүүлэх скрипт</a> нь хамааралтай багцууд, системийн архитектур болон хувилбарыг шалгана. Rust-ийн хамааралтай багцуудын заасан хувилбарууд кэшэд байгаа бол <code>--offline</code> сонголтыг нэмнэ үү.

Нэг лааны хугацаан доторх Pine тооцоололд зориулж <code>npm run setup:intrabar</code> нь туслах процессын ажиллах орчныг шалгаж, шаардлагатай бол баталгаажуулсан хуулбарыг татаж авна. <a href="../../packaging/README.md">Windows-ийн багцууд</a> ажиллах орчныг аль хэдийн агуулдаг.

## Ажлын орчноо хамгаалах

Хөтөч дэх графикийн байрлалын тохиргоогоо экспортолж, компьютерын аппыг хаагаад <code>data/</code> болон <code>Indicators/</code> хоёрыг хамтад нь нөөцөлнө үү. Сэргээхдээ өмнөх хөтчийн профайл, хостын нэр, портоо хэвээр нь ашиглаарай. Суулгахгүйгээр ашигладаг хувилбар ч хөтчийн хадгалах санг ашигладаг.

Алдаа мэдээлэхдээ хувилбар, боломжтой бол <code>buildId</code>, алдааг дахин үүсгэх алхмууд, хүлээж байсан болон бодит үр дүнгээ оруулна уу. Дэлгэцийн зураг болон бүртгэлээс хувийн мэдээлэл, токен, скриптүүдийг арилгаарай. Өгөгдлийн сан эсвэл суулгасан хавтсыг хэзээ ч бүү хавсаргаарай.

<a name="license"></a>

## Лиценз ба талархал

XA Charts нь <a href="../../LICENSE">AGPL-3.0-or-later</a> лицензтэй. Хөрвүүлсэн файлуудыг харгалзах эх кодын хамт түгээж, <a href="../../notices/">гуравдагч талын мэдэгдлүүд</a> хэсгийг хэвээр нь үлдээнэ үү. Нийлүүлэгч бүрийн зах зээлийн өгөгдөлд тухайн нийлүүлэгчийн нөхцөл үйлчилнэ.

Графикт <a href="https://www.tradingview.com/lightweight-charts/">Lightweight Charts™ by TradingView</a> санг ашигладаг. XA Charts нь TradingView-ээс хараат бус.

<a name="languages"></a>

## 74 Хэл

<p align="center" dir="ltr"><a href="af.md" lang="af" dir="auto">Afrikaans</a> · <a href="az.md" lang="az" dir="auto">Azərbaycanca</a> · <a href="id.md" lang="id" dir="auto">Bahasa Indonesia</a> · <a href="ms.md" lang="ms" dir="auto">Bahasa Melayu</a> · <a href="bs.md" lang="bs" dir="auto">Bosanski</a> · <a href="ca.md" lang="ca" dir="auto">Català</a> · <a href="cs.md" lang="cs" dir="auto">Čeština</a> · <a href="da.md" lang="da" dir="auto">Dansk</a> · <a href="de.md" lang="de" dir="auto">Deutsch</a> · <a href="et.md" lang="et" dir="auto">Eesti</a></p>

<p align="center" dir="ltr"><a href="../../README.md" lang="en" dir="auto">English</a> · <a href="es.md" lang="es" dir="auto">Español</a> · <a href="eu.md" lang="eu" dir="auto">Euskara</a> · <a href="fil.md" lang="fil" dir="auto">Filipino</a> · <a href="fr.md" lang="fr" dir="auto">Français</a> · <a href="ga.md" lang="ga" dir="auto">Gaeilge</a> · <a href="ha.md" lang="ha" dir="auto">Hausa</a> · <a href="hr.md" lang="hr" dir="auto">Hrvatski</a> · <a href="ig.md" lang="ig" dir="auto">Igbo</a> · <a href="is.md" lang="is" dir="auto">Íslenska</a></p>

<p align="center" dir="ltr"><a href="it.md" lang="it" dir="auto">Italiano</a> · <a href="sw.md" lang="sw" dir="auto">Kiswahili</a> · <a href="ku.md" lang="ku" dir="auto">Kurdî</a> · <a href="lv.md" lang="lv" dir="auto">Latviešu</a> · <a href="lt.md" lang="lt" dir="auto">Lietuvių</a> · <a href="hu.md" lang="hu" dir="auto">Magyar</a> · <a href="nl.md" lang="nl" dir="auto">Nederlands</a> · <a href="nb.md" lang="nb" dir="auto">Norsk bokmål</a> · <a href="pl.md" lang="pl" dir="auto">Polski</a> · <a href="pt-BR.md" lang="pt-BR" dir="auto">Português (Brasil)</a></p>

<p align="center" dir="ltr"><a href="pt-PT.md" lang="pt-PT" dir="auto">Português (Portugal)</a> · <a href="ro.md" lang="ro" dir="auto">Română</a> · <a href="sq.md" lang="sq" dir="auto">Shqip</a> · <a href="sk.md" lang="sk" dir="auto">Slovenčina</a> · <a href="sl.md" lang="sl" dir="auto">Slovenščina</a> · <a href="fi.md" lang="fi" dir="auto">Suomi</a> · <a href="sv.md" lang="sv" dir="auto">Svenska</a> · <a href="vi.md" lang="vi" dir="auto">Tiếng Việt</a> · <a href="tr.md" lang="tr" dir="auto">Türkçe</a> · <a href="el.md" lang="el" dir="auto">Ελληνικά</a></p>

<p align="center" dir="ltr"><a href="be.md" lang="be" dir="auto">Беларуская</a> · <a href="bg.md" lang="bg" dir="auto">Български</a> · <a href="mk.md" lang="mk" dir="auto">Македонски</a> · <a href="mn.md" lang="mn" dir="auto">Монгол</a> · <a href="ru.md" lang="ru" dir="auto">Русский</a> · <a href="sr.md" lang="sr" dir="auto">Српски</a> · <a href="uk.md" lang="uk" dir="auto">Українська</a> · <a href="kk.md" lang="kk" dir="auto">Қазақша</a> · <a href="hy.md" lang="hy" dir="auto">Հայերեն</a> · <a href="he.md" lang="he" dir="auto">עברית</a></p>

<p align="center" dir="ltr"><a href="ur.md" lang="ur" dir="auto">اردو</a> · <a href="ar.md" lang="ar" dir="auto">العربية</a> · <a href="fa.md" lang="fa" dir="auto">فارسی</a> · <a href="ps.md" lang="ps" dir="auto">پښتو</a> · <a href="ne.md" lang="ne" dir="auto">नेपाली</a> · <a href="mr.md" lang="mr" dir="auto">मराठी</a> · <a href="hi.md" lang="hi" dir="auto">हिन्दी</a> · <a href="bn.md" lang="bn" dir="auto">বাংলা</a> · <a href="pa.md" lang="pa" dir="auto">ਪੰਜਾਬੀ</a> · <a href="gu.md" lang="gu" dir="auto">ગુજરાતી</a></p>

<p align="center" dir="ltr"><a href="ta.md" lang="ta" dir="auto">தமிழ்</a> · <a href="te.md" lang="te" dir="auto">తెలుగు</a> · <a href="kn.md" lang="kn" dir="auto">ಕನ್ನಡ</a> · <a href="ml.md" lang="ml" dir="auto">മലയാളം</a> · <a href="th.md" lang="th" dir="auto">ไทย</a> · <a href="lo.md" lang="lo" dir="auto">ລາວ</a> · <a href="my.md" lang="my" dir="auto">မြန်မာ</a> · <a href="ka.md" lang="ka" dir="auto">ქართული</a> · <a href="ko.md" lang="ko" dir="auto">한국어</a> · <a href="am.md" lang="am" dir="auto">አማርኛ</a></p>

<p align="center" dir="ltr"><a href="km.md" lang="km" dir="auto">ខ្មែរ</a> · <a href="ja.md" lang="ja" dir="auto">日本語</a> · <a href="zh-Hans.md" lang="zh-Hans" dir="auto">简体中文</a> · <a href="zh-Hant.md" lang="zh-Hant" dir="auto">繁體中文</a></p>
