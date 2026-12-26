<h1 align="center"><img src="../../src/public/xa.png" alt="" width="42" height="42" align="absmiddle"> XA Charts</h1>

<p align="center"><strong>კრიპტოვალუტების უფასო გრაფიკები და ფასის შეტყობინებები Windows-ისთვის</strong><br>შეადარეთ ფასები სხვადასხვა ბირჟაზე რეალურ დროში, შეისწავლეთ ოთხი გრაფიკი გვერდიგვერდ და დააყენეთ შეტყობინებები, რომლებიც ბრაუზერის ჩანართის დახურვის შემდეგაც იმუშავებს.</p>

<p align="center"><a href="#market-data"><kbd>საჭიროა API გასაღებები? · არა</kbd></a> &nbsp; <a href="#market-data"><kbd>საჭიროა ბირჟაზე რეგისტრაცია? · არა</kbd></a> &nbsp; <a href="#market-data"><kbd>აპლიკაციის ტელემეტრია · არ არის</kbd></a> &nbsp; <a href="#license"><kbd>ღირებულება · უფასო</kbd></a></p>

<p align="center"><a href="https://xacharts.com/">xacharts.com</a> · <a href="https://github.com/xa-btc/xa-charts/releases/latest"><kbd>↓ ჩამოტვირთვა Windows x64-ისთვის</kbd></a> · <a href="#get-started">დაყენება</a> · <a href="#build-the-four-chart-view">ნაბიჯ-ნაბიჯ სახელმძღვანელო</a> · <a href="#set-a-price-alert">ფასის შეტყობინებები</a> · <a href="#known-issues">ცნობილი პრობლემები</a> · <a href="#build-from-source">აწყობა საწყისი კოდიდან</a> · <a href="../../CHANGELOG.md">ცვლილებების ისტორია</a> · <a href="#languages">74 ენები</a> · <a href="../../README.md">English</a></p>

<p align="center"><a href="../../docs/workspace.png"><img src="../../docs/workspace.png" alt="BTC-ის, ETH-ის, SOL-ისა და HYPE-ის ოთხი გრაფიკი ერთსაათიანი სანთლებით Coinbase-ის დაკვირვების სიის გვერდით"></a></p>

<p align="center"><em>ეკრანის სურათზე ჩანს პირადი ბიბლიოთეკა 2 519 ინდიკატორით. Windows-ის პაკეტში შედის <a href="../../Indicators/XA/">XA-ს 69 ინდიკატორი</a>.</em></p>

## სხვა შესაძლებლობები

| გრაფიკი | ინდიკატორები | რეიტინგები |
| :--- | :--- | :--- |
| გრაფიკის განლაგებები (57) · 1×1 – 8×8 | <a href="../../Indicators/XA/">XA-ს 69 ინდიკატორი</a> | შედარება ბირჟებს შორის |
| გრაფიკები | მოცულობის პროფილი | ფასის ალარტები |
| ისტორიის დაკვრა | Pine-ის რედაქტორი | Paper ტრეიდინგი |

- გრაფიკზე, სადაც ფასი აშშ დოლარშია მითითებული, აირჩიეთ <strong>შედარება ბირჟებს შორის</strong>, რათა სხვადასხვა ბირჟაზე ერთი და იმავე აქტივის ფასი შეამოწმოთ.
- განყოფილებიდან <strong>ინდიკატორები</strong> დაამატეთ ბოლინჯერის ზოლები ან განყოფილებაში <strong>Pine-ის რედაქტორი</strong> შეისწავლეთ სკრიპტი. Pine-თან თავსებადობა სკრიპტზეა დამოკიდებული.
- ბრაუზერში სავარჯიშოდ გამოიყენეთ <strong>Paper ტრეიდინგი</strong>. სიმულირებული ორდერები ბროკერთან არასოდეს იგზავნება.

<strong>კოპირება .pine</strong> → <strong>Indicators/</strong> → <strong>ინდიკატორები</strong> → <strong>განახლება</strong>

<a name="get-started"></a>

## პირველი ნაბიჯები Windows x64-ზე

განყოფილებიდან <a href="https://github.com/xa-btc/xa-charts/releases/latest">ჩამოტვირთვა Windows-ისთვის</a> აირჩიეთ საინსტალაციო ფაილი ან პორტატული ვერსიის ZIP არქივი, თუ ხელმისაწვდომია, ან <a href="#build-from-source">ააწყვეთ პროგრამა საწყისი კოდიდან</a>. Windows-ის პაკეტებს ციფრული ხელმოწერა არ აქვს. გახსნამდე ფაილის საკონტროლო ჯამი შეადარეთ სიაში <code>SHA256SUMS.txt</code> მითითებულ შესაბამის მნიშვნელობას.

Windows-ის ორივე პაკეტში შედის Node.js. მისი ცალკე დაყენება საჭირო არ არის.

1. გაუშვით საინსტალაციო ფაილი ან ამოიღეთ ZIP არქივის შიგთავსი საქაღალდეში, სადაც ჩაწერის უფლება გაქვთ. ფაილი <code>XA Charts.exe</code> მის დამხმარე ფაილებთან ერთად შეინახეთ.
2. ერთხელ გაუშვით <code>XA Charts.exe</code>. გადახედეთ განყოფილებას <strong>დონორები</strong> და თუ ბრაუზერი ავტომატურად არ გაიხსნა, აირჩიეთ <strong>გაიხსნა გრაფიკი</strong>. ნაგულისხმევი ლოკალური პორტია <code>4337</code>.
3. გახსენით <strong>დაკვირვების სია</strong> და აირჩიეთ ბირჟა და სავაჭრო წყვილი, მაგალითად, <code>BTC-USD</code> Coinbase-ზე.

უკვე იყენებთ XA Charts-ს? <a href="../../packaging/README.md#upgrade-a-workspace">შექმენით სამუშაო სივრცის სარეზერვო ასლი</a>, სანამ რომელიმე ფაილს ჩაანაცვლებთ.

<a name="build-the-four-chart-view"></a>

## განალაგეთ ოთხი გრაფიკი ისე, როგორც სურათზეა

შეიცვალა თუ არა ბიტკოინის ფასი ეთერის ფასზე ადრე? სანთლები დროის მიხედვით გაასწორეთ, რათა დაინახოთ, რომელი ფასი შეიცვალა პირველი.

1. განყოფილებაში <strong>გრაფიკის განლაგება</strong> აირჩიეთ <code>2×2</code>. ოთხივე გრაფიკი ერთ ჯგუფში დატოვეთ.
2. განყოფილებაში <strong>სინქრონიზაცია განლაგების ფარგლებში</strong> ჩართეთ <strong>დროის ინტერვალი</strong>, <strong>თარიღის დიაპაზონი</strong> და <strong>კრასჰაირი</strong>. პარამეტრი <strong>სიმბოლო</strong> გამორთული დატოვეთ, რათა თითოეულ გრაფიკზე თავისი წყვილი დარჩეს.
3. რიგრიგობით მონიშნეთ გრაფიკები და Coinbase-ის დაკვირვების სიიდან მათთვის შესაბამისად აირჩიეთ <code>BTC-USD</code>, <code>ETH-USD</code>, <code>SOL-USD</code> და <code>HYPE-USD</code>. მათ ნაცვლად შეგიძლიათ ნებისმიერი ხელმისაწვდომი წყვილი გამოიყენოთ.
4. აირჩიეთ <code>1h</code> და გადაადგილეთ ჯვრისებრი კურსორი, რათა ოთხივე გრაფიკზე ერთი და იმავე მომენტის მონაცემები შეადაროთ. სურათის შესანახად აირჩიეთ <strong>სურათის გადაჭრა</strong> → <strong>განლაგების PNG-ის შენახვა</strong>.

ინტერვალი ასინქრონებს სანთლების ხანგრძლივობას, თარიღების დიაპაზონი კი — მასშტაბს.

<a name="set-a-price-alert"></a>

### დააყენეთ ფასის შეტყობინება

1. აქტიურ გრაფიკზე აირჩიეთ <strong>+ ალარტი</strong>. ველში <strong>პირობა</strong> აირჩიეთ <strong>ფასი კვეთს დონეს</strong>, შეიყვანეთ ფასი და ველში <strong>გაწვდომა</strong> აირჩიეთ <strong>მხოლოდ პიროვნების ჟურნალი</strong>.
2. აირჩიეთ <strong>ალარტის შექმნა</strong>. როცა ფასი თქვენ მიერ მითითებულ დონეს გადაკვეთს, შეამოწმეთ <strong>შეტყობინებების ჟურნალი</strong>.

დატოვეთ დესკტოპის აპლიკაცია გაშვებული და არ დაუშვათ კომპიუტერის ძილის რეჟიმში გადასვლა. ხმოვანი და ამომხტარი შეტყობინებებისთვის ბრაუზერის ჩანართი ღია უნდა იყოს. მონაცემთა ნაკადის შეფერხებისას შეტყობინებების ჟურნალში შესაძლოა ზოგიერთი ჩანაწერი გამოტოვებული იყოს.

<a name="market-data"></a>

## ბაზრის მონაცემები და კონფიდენციალურობა

გრაფიკების რეალურ დროში განსაახლებლად აპლიკაცია ბირჟების საჯარო API-ებს იყენებს. ფასებზე დაკვირვება ანგარიშისა და API გასაღების გარეშეც შეგიძლიათ. განყოფილებაში <strong>დონორები</strong> აირჩიეთ, მონაცემთა რომელ ნაკადებთან დაუშვებთ კავშირს.

XA Charts გამოყენების სტატისტიკას არ აგზავნის. მონაცემთა მომწოდებლები ხედავენ ბაზრის მონაცემებზე გაგზავნილ მოთხოვნებს. დამატებით ინტეგრაციებს შეიძლება დასჭირდეს შესვლის მონაცემები და შეუძლია შეტყობინებების გაგზავნა თქვენ მიერ არჩეულ მისამართებზე.

<a name="known-issues"></a>

## ცნობილი პრობლემები

ზოგი ბირჟა მოთხოვნებს IP მისამართის ქვეყნის მიხედვით ბლოკავს. შესაძლებელია სერვისის შეფერხებაც. გამოიყენეთ VPN მხოლოდ მაშინ, თუ ამას ადგილობრივი კანონი და ბირჟის პირობები უშვებს.

1. <strong>XA Charts.exe</strong> → <strong>დონორები</strong> · <strong>◉ სერვისის სტატუსი</strong> → <strong>დონორები</strong>
2. <strong>რეიტინგები</strong> → <strong>საიტის ან არხის ძიება</strong> → `Coinbase`
3. ბირჟა → **გამორთვა**

გრაფიკები და შეტყობინებები გათიშული წყაროდან მონაცემებს აღარ მიიღებენ. ↩ დონორები → გაქრეული → ბირჟა → **ჩართვა**

ეს ადრეული ვერსიაა. შესაძლოა დარჩენილი იყოს გამოუსწორებელი ან ჯერ უცნობი შეცდომები.

<a name="build-from-source"></a>

## აწყობა საწყისი კოდიდან

Windows x64-ზე გამოიყენეთ რეპოზიტორიის სუფთა სამუშაო ასლი, ყველა მოქმედი ინსტალაციისგან განცალკევებით. დააყენეთ Node.js 26.15.1+ npm-თან ერთად, Python 3.12+, Rust-ის სტაბილური ვერსია MSVC-თან ერთად და Visual Studio Build Tools C++-ისა და Windows SDK-ის მხარდაჭერით. PowerShell-ში გადადით პროექტის საქაღალდეში და გაუშვით შემდეგი ბრძანებები.

```powershell
npm ci
npm test
python -B scripts/build.py --no-pause
& '.\XA Charts.exe'
```

შესრულებადი ფაილის ჩანაცვლებამდე <a href="../../scripts/build.py">აწყობის სკრიპტი</a> ამოწმებს დამოკიდებულებებს, არქიტექტურასა და ვერსიას. თუ Rust-ის დამოკიდებულებების ფიქსირებული ვერსიები ქეშშია, დაამატეთ <code>--offline</code>.

სანთლის ფორმირებისას Pine-ის გამოთვლების შესასრულებლად <code>npm run setup:intrabar</code> ამოწმებს დამხმარე პროცესის გაშვების გარემოს და საჭიროების შემთხვევაში ჩამოტვირთავს მის შემოწმებულ ასლს. <a href="../../packaging/README.md">Windows-ის პაკეტები</a> უკვე შეიცავს ამ გარემოს.

## დაიცავით თქვენი სამუშაო სივრცე

ბრაუზერიდან გაიტანეთ გრაფიკების განლაგებები, დახურეთ დესკტოპის აპლიკაცია და ერთ სარეზერვო ასლში შეინახეთ <code>data/</code> და <code>Indicators/</code>. აღდგენისას გამოიყენეთ ბრაუზერის იგივე პროფილი, ჰოსტის სახელი და პორტი. პორტატული ვერსიაც იყენებს ბრაუზერის საცავს.

შეცდომის შესახებ შეტყობინებაში მიუთითეთ ვერსია, <code>buildId</code> თუ ხელმისაწვდომია, შეცდომის გასამეორებელი ნაბიჯები, მოსალოდნელი და ფაქტობრივი შედეგები. ეკრანის სურათებიდან და ჟურნალებიდან წაშალეთ პირადი ინფორმაცია, წვდომის ტოკენები და სკრიპტები. არასოდეს დაურთოთ მონაცემთა ბაზა ან ინსტალაციის საქაღალდე.

<a name="license"></a>

## ლიცენზია და მადლობა

XA Charts ვრცელდება ლიცენზიით <a href="../../LICENSE">AGPL-3.0-or-later</a>. ბინარული ფაილები გაავრცელეთ შესაბამის საწყის კოდთან ერთად და შეინარჩუნეთ <a href="../../notices/">მესამე მხარეების სამართლებრივი შეტყობინებები</a>. თითოეული მომწოდებლის საბაზრო მონაცემებზე მისი პირობები ვრცელდება.

გრაფიკები იყენებს ბიბლიოთეკას <a href="https://www.tradingview.com/lightweight-charts/">Lightweight Charts™ by TradingView</a>. XA Charts დამოუკიდებელია TradingView-ისგან.

<a name="languages"></a>

## 74 ენები

<p align="center" dir="ltr"><a href="af.md" lang="af" dir="auto">Afrikaans</a> · <a href="az.md" lang="az" dir="auto">Azərbaycanca</a> · <a href="id.md" lang="id" dir="auto">Bahasa Indonesia</a> · <a href="ms.md" lang="ms" dir="auto">Bahasa Melayu</a> · <a href="bs.md" lang="bs" dir="auto">Bosanski</a> · <a href="ca.md" lang="ca" dir="auto">Català</a> · <a href="cs.md" lang="cs" dir="auto">Čeština</a> · <a href="da.md" lang="da" dir="auto">Dansk</a> · <a href="de.md" lang="de" dir="auto">Deutsch</a> · <a href="et.md" lang="et" dir="auto">Eesti</a></p>

<p align="center" dir="ltr"><a href="../../README.md" lang="en" dir="auto">English</a> · <a href="es.md" lang="es" dir="auto">Español</a> · <a href="eu.md" lang="eu" dir="auto">Euskara</a> · <a href="fil.md" lang="fil" dir="auto">Filipino</a> · <a href="fr.md" lang="fr" dir="auto">Français</a> · <a href="ga.md" lang="ga" dir="auto">Gaeilge</a> · <a href="ha.md" lang="ha" dir="auto">Hausa</a> · <a href="hr.md" lang="hr" dir="auto">Hrvatski</a> · <a href="ig.md" lang="ig" dir="auto">Igbo</a> · <a href="is.md" lang="is" dir="auto">Íslenska</a></p>

<p align="center" dir="ltr"><a href="it.md" lang="it" dir="auto">Italiano</a> · <a href="sw.md" lang="sw" dir="auto">Kiswahili</a> · <a href="ku.md" lang="ku" dir="auto">Kurdî</a> · <a href="lv.md" lang="lv" dir="auto">Latviešu</a> · <a href="lt.md" lang="lt" dir="auto">Lietuvių</a> · <a href="hu.md" lang="hu" dir="auto">Magyar</a> · <a href="nl.md" lang="nl" dir="auto">Nederlands</a> · <a href="nb.md" lang="nb" dir="auto">Norsk bokmål</a> · <a href="pl.md" lang="pl" dir="auto">Polski</a> · <a href="pt-BR.md" lang="pt-BR" dir="auto">Português (Brasil)</a></p>

<p align="center" dir="ltr"><a href="pt-PT.md" lang="pt-PT" dir="auto">Português (Portugal)</a> · <a href="ro.md" lang="ro" dir="auto">Română</a> · <a href="sq.md" lang="sq" dir="auto">Shqip</a> · <a href="sk.md" lang="sk" dir="auto">Slovenčina</a> · <a href="sl.md" lang="sl" dir="auto">Slovenščina</a> · <a href="fi.md" lang="fi" dir="auto">Suomi</a> · <a href="sv.md" lang="sv" dir="auto">Svenska</a> · <a href="vi.md" lang="vi" dir="auto">Tiếng Việt</a> · <a href="tr.md" lang="tr" dir="auto">Türkçe</a> · <a href="el.md" lang="el" dir="auto">Ελληνικά</a></p>

<p align="center" dir="ltr"><a href="be.md" lang="be" dir="auto">Беларуская</a> · <a href="bg.md" lang="bg" dir="auto">Български</a> · <a href="mk.md" lang="mk" dir="auto">Македонски</a> · <a href="mn.md" lang="mn" dir="auto">Монгол</a> · <a href="ru.md" lang="ru" dir="auto">Русский</a> · <a href="sr.md" lang="sr" dir="auto">Српски</a> · <a href="uk.md" lang="uk" dir="auto">Українська</a> · <a href="kk.md" lang="kk" dir="auto">Қазақша</a> · <a href="hy.md" lang="hy" dir="auto">Հայերեն</a> · <a href="he.md" lang="he" dir="auto">עברית</a></p>

<p align="center" dir="ltr"><a href="ur.md" lang="ur" dir="auto">اردو</a> · <a href="ar.md" lang="ar" dir="auto">العربية</a> · <a href="fa.md" lang="fa" dir="auto">فارسی</a> · <a href="ps.md" lang="ps" dir="auto">پښتو</a> · <a href="ne.md" lang="ne" dir="auto">नेपाली</a> · <a href="mr.md" lang="mr" dir="auto">मराठी</a> · <a href="hi.md" lang="hi" dir="auto">हिन्दी</a> · <a href="bn.md" lang="bn" dir="auto">বাংলা</a> · <a href="pa.md" lang="pa" dir="auto">ਪੰਜਾਬੀ</a> · <a href="gu.md" lang="gu" dir="auto">ગુજરાતી</a></p>

<p align="center" dir="ltr"><a href="ta.md" lang="ta" dir="auto">தமிழ்</a> · <a href="te.md" lang="te" dir="auto">తెలుగు</a> · <a href="kn.md" lang="kn" dir="auto">ಕನ್ನಡ</a> · <a href="ml.md" lang="ml" dir="auto">മലയാളം</a> · <a href="th.md" lang="th" dir="auto">ไทย</a> · <a href="lo.md" lang="lo" dir="auto">ລາວ</a> · <a href="my.md" lang="my" dir="auto">မြန်မာ</a> · <a href="ka.md" lang="ka" dir="auto">ქართული</a> · <a href="ko.md" lang="ko" dir="auto">한국어</a> · <a href="am.md" lang="am" dir="auto">አማርኛ</a></p>

<p align="center" dir="ltr"><a href="km.md" lang="km" dir="auto">ខ្មែរ</a> · <a href="ja.md" lang="ja" dir="auto">日本語</a> · <a href="zh-Hans.md" lang="zh-Hans" dir="auto">简体中文</a> · <a href="zh-Hant.md" lang="zh-Hant" dir="auto">繁體中文</a></p>
