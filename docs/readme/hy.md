<h1 align="center"><img src="../../src/public/xa.png" alt="" width="42" height="42" align="absmiddle"> XA Charts</h1>

<p align="center"><strong>Կրիպտոարժույթների անվճար գծապատկերներ և գների մասին ծանուցումներ Windows-ի համար</strong><br>Իրական ժամանակում համեմատեք տարբեր բորսաների գները, կողք կողքի ուսումնասիրեք չորս գծապատկեր և կարգավորեք ծանուցումներ, որոնք կշարունակեն գործել նաև դիտարկիչի ներդիրը փակելուց հետո։</p>

<p align="center"><a href="#market-data"><kbd>Պահանջվո՞ւմ են API բանալիներ · Ոչ</kbd></a> &nbsp; <a href="#market-data"><kbd>Պե՞տք է գրանցվել բորսայում · Ոչ</kbd></a> &nbsp; <a href="#market-data"><kbd>Հավելվածի հեռաչափություն · Չկա</kbd></a> &nbsp; <a href="#license"><kbd>Արժեք · Անվճար</kbd></a></p>

<p align="center"><a href="https://xacharts.com/">xacharts.com</a> · <a href="https://github.com/xa-btc/xa-charts/releases/latest"><kbd>↓ Ներբեռնումներ Windows x64-ի համար</kbd></a> · <a href="#get-started">Տեղադրում և կարգավորում</a> · <a href="#build-the-four-chart-view">Քայլ առ քայլ ուղեցույց</a> · <a href="#set-a-price-alert">Գների մասին ծանուցումներ</a> · <a href="#known-issues">Հայտնի խնդիրներ</a> · <a href="#build-from-source">Կառուցում սկզբնային կոդից</a> · <a href="../../CHANGELOG.md">Փոփոխությունների պատմություն</a> · <a href="#languages">74 Լեզուներ</a> · <a href="../../README.md">English</a></p>

<p align="center"><a href="../../docs/workspace.png"><img src="../../docs/workspace.png" alt="BTC-ի, ETH-ի, SOL-ի և HYPE-ի ժամային մոմերով չորս գծապատկեր՝ Coinbase-ի դիտացանկի կողքին"></a></p>

<p align="center"><em>Էկրանի նկարում երևում է 2 519 ցուցիչ պարունակող անձնական գրադարան։ Windows-ի փաթեթում ներառված է <a href="../../Indicators/XA/">XA-ի 69 ցուցիչ</a>։</em></p>

## Այլ հնարավորություններ

| Գծապատկեր | Ցուցիչներ | Մարկետներ |
| :--- | :--- | :--- |
| Գործառույթներ (57) · 1×1 – 8×8 | <a href="../../Indicators/XA/">XA-ի 69 ցուցիչ</a> | Համեմատել փոխարժեքներ |
| Նկարագրություններ | Ծավալի պրոֆիլ | Տոմսի զգուշացումներ |
| Վերադարձ | Pine խմբագրիչ | Վերլուծական առևտուր |

- ԱՄՆ դոլարով գները ցուցադրող գծապատկերում ընտրեք <strong>Համեմատել փոխարժեքներ</strong>՝ տարբեր բորսաներում նույն ակտիվի գինը ստուգելու համար։
- <strong>Ցուցիչներ</strong> բաժնից ավելացրեք Բոլինջերի գոտիները կամ ուսումնասիրեք որևէ սկրիպտ <strong>Pine խմբագրիչ</strong> բաժնում։ Pine-ի հետ համատեղելիությունը կախված է սկրիպտից։
- Դիտարկիչում փորձեք <strong>Վերլուծական առևտուր</strong> գործառույթը։ Մոդելավորված պատվերները երբեք չեն ուղարկվում բրոքերին։

<strong>Կոպի .pine</strong> → <strong>Indicators/</strong> → <strong>Ցուցիչներ</strong> → <strong>Վերափորձել</strong>

<a name="get-started"></a>

## Առաջին քայլերը Windows x64-ում

Եթե հասանելի են, <a href="https://github.com/xa-btc/xa-charts/releases/latest">Ներբեռնումներ Windows-ի համար</a> բաժնից ընտրեք տեղադրիչը կամ շարժական տարբերակի ZIP արխիվը, կամ <a href="#build-from-source">կառուցեք ծրագիրը սկզբնային կոդից</a>։ Windows-ի փաթեթները թվային ստորագրություն չունեն։ Ֆայլը բացելուց առաջ դրա ստուգիչ գումարը համեմատեք <code>SHA256SUMS.txt</code> ցանկի համապատասխան արժեքի հետ։

Windows-ի երկու փաթեթներն էլ ներառում են Node.js-ը։ Այն առանձին տեղադրելու կարիք չկա։

1. Գործարկեք տեղադրիչը կամ ZIP արխիվի պարունակությունն արտահանեք մի պանակ, որտեղ գրելու իրավունք ունեք։ <code>XA Charts.exe</code> ֆայլն ու դրա օժանդակ ֆայլերը պահեք միասին։
2. Մեկ անգամ գործարկեք <code>XA Charts.exe</code> ֆայլը։ Ստուգեք <strong>Տվյալների աղբյուրներ</strong> բաժնի կարգավորումները, ապա ընտրեք <strong>Բացել գրաֆիկ</strong>, եթե դիտարկիչն ինքնաբերաբար չի բացվում։ Լռելյայն տեղային պորտը <code>4337</code> է։
3. Բացեք <strong>Դիտացանկ</strong> բաժինը և ընտրեք բորսան ու առևտրային զույգը, օրինակ՝ <code>BTC-USD</code> զույգը Coinbase-ում։

Արդեն օգտվո՞ւմ եք XA Charts-ից։ <a href="../../packaging/README.md#upgrade-a-workspace">Ստեղծեք ձեր աշխատանքային տարածքի պահուստային պատճենը</a>՝ նախքան որևէ ֆայլ փոխարինելը։

<a name="build-the-four-chart-view"></a>

## Վերստեղծեք չորս գծապատկերով տեսքը

Արդյո՞ք Bitcoin-ի գինը փոխվեց Ether-ի գնից շուտ։ Համադրեք դրանց մոմերն ըստ ժամանակի՝ տեսնելու համար, թե որ գինն է առաջինը փոխվել։

1. <strong>Գծապատկերի դասավորություն</strong> բաժնում ընտրեք <code>2×2</code>։ Բոլոր չորս գծապատկերները պահեք նույն խմբում։
2. <strong>Սինխրոնացում դասավորության մեջ</strong> բաժնում միացրեք <strong>Ժամանակահատված</strong>, <strong>Ամսաթվի տիրույթ</strong> և <strong>Ցանց</strong> ընտրանքները։ <strong>Նշան</strong> ընտրանքը թողեք անջատված, որպեսզի յուրաքանչյուր գծապատկեր պահպանի իր զույգը։
3. Հերթով ընտրեք գծապատկերները և Coinbase-ի դիտացանկից դրանց համար ընտրեք համապատասխանաբար <code>BTC-USD</code>, <code>ETH-USD</code>, <code>SOL-USD</code> և <code>HYPE-USD</code> զույգերը։ Դրանց փոխարեն կարող եք ընտրել ցանկացած հասանելի զույգ։
4. Ընտրեք <code>1h</code> և շարժեք խաչաձև ցուցիչը՝ բոլոր չորս գծապատկերներում նույն պահի տվյալները համեմատելու համար։ Պատկերը պահելու համար ընտրեք <strong>Ստանալ նկար</strong> → <strong>Սուրբ դասավորությունը PNG</strong>։

Միջակայքը համաժամեցնում է մոմերի տևողությունը, իսկ ամսաթվերի տիրույթը՝ խոշորացման աստիճանը։

<a name="set-a-price-alert"></a>

### Կարգավորեք գնի մասին ծանուցում

1. Ակտիվ գծապատկերում ընտրեք <strong>+ Նախազգուշացում</strong>։ <strong>Պայման</strong> դաշտում ընտրեք <strong>գինը հատում է մակարդակը</strong>, մուտքագրեք գինը, ապա <strong>Տարադրում</strong> դաշտում ընտրեք <strong>Նշանակում՝ թվային օրագիր միայն</strong>։
2. Ընտրեք <strong>Ստեղծել անհրաժեշտություն</strong>։ Երբ գինը հատի ձեր նշած մակարդակը, ստուգեք <strong>Ծանուցումների մատյան</strong> բաժինը։

Թողեք աշխատասեղանի հավելվածն աշխատի և թույլ մի տվեք, որ համակարգիչն անցնի քնի ռեժիմի։ Ձայնային և ելնող ծանուցումների համար դիտարկիչի ներդիրը պետք է բաց լինի։ Տվյալների հոսքի ընդհատման դեպքում ծանուցումների մատյանում որոշ գրառումներ կարող են բացակայել։

<a name="market-data"></a>

## Շուկայական տվյալներ և գաղտնիություն

Գծապատկերներն իրական ժամանակում թարմացնելու համար հավելվածն օգտվում է բորսաների հանրային API-ներից։ Գներին կարող եք հետևել առանց հաշվի կամ API բանալու։ <strong>Տվյալների աղբյուրներ</strong> բաժնում ընտրեք, թե տվյալների որ հոսքերին թույլատրել միանալ։

XA Charts-ը օգտագործման վերաբերյալ վերլուծական տվյալներ չի ուղարկում։ Տվյալների մատակարարները տեսնում են շուկայական տվյալների հարցումները։ Լրացուցիչ ինտեգրումները կարող են պահանջել մուտքի տվյալներ և ծանուցումներ ուղարկել ձեր ընտրած հասցեներին։

<a name="known-issues"></a>

## Հայտնի խնդիրներ

Որոշ բորսաներ արգելափակում են հարցումները՝ ըստ IP հասցեի երկրի։ Հնարավոր են նաև ծառայության խափանումներ։ VPN օգտագործեք միայն եթե դա թույլ են տալիս տեղական օրենքներն ու բորսայի պայմանները։

1. <strong>XA Charts.exe</strong> → <strong>Տվյալների աղբյուրներ</strong> · <strong>◉ Տրամադրիչի վիճակ</strong> → <strong>Տվյալների աղբյուրներ</strong>
2. <strong>Մարկետներ</strong> → <strong>Փնտրել կայք կամ ֆեդ</strong> → `Coinbase`
3. Բորսա → **Անջատել**

Գծապատկերներն ու ծանուցումները այլևս տվյալներ չեն ստանա անջատված աղբյուրից։ ↩ Տվյալների աղբյուրներ → Տարածված → Բորսա → **Միացնել**

Սա վաղ տարբերակ է։ Կարող են լինել դեռ չշտկված կամ չբացահայտված սխալներ։

<a name="build-from-source"></a>

## Կառուցում սկզբնային կոդից

Windows x64-ում օգտագործեք շտեմարանի մաքուր աշխատանքային պատճեն՝ գործող տեղադրումներից առանձին։ Տեղադրեք Node.js 26.15.1+՝ npm-ով, Python 3.12+, Rust-ի կայուն տարբերակը՝ MSVC-ով, և Visual Studio Build Tools՝ C++-ով ու Windows SDK-ով։ PowerShell-ում անցեք նախագծի պանակ և գործարկեք հետևյալ հրամանները։

```powershell
npm ci
npm test
python -B scripts/build.py --no-pause
& '.\XA Charts.exe'
```

Նախքան գործարկվող ֆայլը փոխարինելը <a href="../../scripts/build.py">կառուցման սկրիպտը</a> ստուգում է կախվածությունները, ճարտարապետությունը և տարբերակը։ Ավելացրեք <code>--offline</code>, եթե Rust-ի կախվածությունների ամրագրված տարբերակներն արդեն քեշում են։

Մոմի ձևավորման ընթացքում Pine-ի հաշվարկները կատարելու համար <code>npm run setup:intrabar</code> գործիքը ստուգում է ֆոնային գործընթացի կատարման միջավայրը և անհրաժեշտության դեպքում ներբեռնում է ստուգված պատճենը։ <a href="../../packaging/README.md">Windows-ի փաթեթները</a> արդեն ներառում են այն։

## Պաշտպանեք ձեր աշխատանքային տարածքը

Արտահանեք դիտարկիչում պահված դասավորությունները, փակեք աշխատասեղանի հավելվածը և միասին պահուստավորեք <code>data/</code> և <code>Indicators/</code> տարրերը։ Վերականգնելիս օգտագործեք դիտարկիչի նույն պրոֆիլը, հոսթի նույն անունն ու նույն պորտը։ Շարժական տարբերակը նույնպես օգտագործում է դիտարկիչի պահոցը։

Սխալ հաղորդելիս նշեք տարբերակը, <code>buildId</code> նույնացուցիչը, եթե հասանելի է, սխալը վերարտադրելու քայլերը, ակնկալվող և փաստացի արդյունքները։ Էկրանի նկարներից և մատյաններից հեռացրեք անձնական տվյալները, մուտքի նշաններն ու սկրիպտները։ Երբեք մի կցեք տվյալների բազա կամ տեղադրման պանակ։

<a name="license"></a>

## Արտոնագիր և երախտիքի խոսք

XA Charts-ը տարածվում է <a href="../../LICENSE">AGPL-3.0-or-later</a> արտոնագրով։ Երկուական ֆայլերը տարածեք համապատասխան սկզբնային կոդի հետ և պահպանեք <a href="../../notices/">երրորդ կողմերի իրավական ծանուցումները</a>։ Յուրաքանչյուր մատակարարի շուկայական տվյալների վրա տարածվում են տվյալ մատակարարի պայմանները։

Գծապատկերներն օգտագործում են <a href="https://www.tradingview.com/lightweight-charts/">Lightweight Charts™ by TradingView</a> գրադարանը։ XA Charts-ն անկախ է TradingView-ից։

<a name="languages"></a>

## 74 Լեզուներ

<p align="center" dir="ltr"><a href="af.md" lang="af" dir="auto">Afrikaans</a> · <a href="az.md" lang="az" dir="auto">Azərbaycanca</a> · <a href="id.md" lang="id" dir="auto">Bahasa Indonesia</a> · <a href="ms.md" lang="ms" dir="auto">Bahasa Melayu</a> · <a href="bs.md" lang="bs" dir="auto">Bosanski</a> · <a href="ca.md" lang="ca" dir="auto">Català</a> · <a href="cs.md" lang="cs" dir="auto">Čeština</a> · <a href="da.md" lang="da" dir="auto">Dansk</a> · <a href="de.md" lang="de" dir="auto">Deutsch</a> · <a href="et.md" lang="et" dir="auto">Eesti</a></p>

<p align="center" dir="ltr"><a href="../../README.md" lang="en" dir="auto">English</a> · <a href="es.md" lang="es" dir="auto">Español</a> · <a href="eu.md" lang="eu" dir="auto">Euskara</a> · <a href="fil.md" lang="fil" dir="auto">Filipino</a> · <a href="fr.md" lang="fr" dir="auto">Français</a> · <a href="ga.md" lang="ga" dir="auto">Gaeilge</a> · <a href="ha.md" lang="ha" dir="auto">Hausa</a> · <a href="hr.md" lang="hr" dir="auto">Hrvatski</a> · <a href="ig.md" lang="ig" dir="auto">Igbo</a> · <a href="is.md" lang="is" dir="auto">Íslenska</a></p>

<p align="center" dir="ltr"><a href="it.md" lang="it" dir="auto">Italiano</a> · <a href="sw.md" lang="sw" dir="auto">Kiswahili</a> · <a href="ku.md" lang="ku" dir="auto">Kurdî</a> · <a href="lv.md" lang="lv" dir="auto">Latviešu</a> · <a href="lt.md" lang="lt" dir="auto">Lietuvių</a> · <a href="hu.md" lang="hu" dir="auto">Magyar</a> · <a href="nl.md" lang="nl" dir="auto">Nederlands</a> · <a href="nb.md" lang="nb" dir="auto">Norsk bokmål</a> · <a href="pl.md" lang="pl" dir="auto">Polski</a> · <a href="pt-BR.md" lang="pt-BR" dir="auto">Português (Brasil)</a></p>

<p align="center" dir="ltr"><a href="pt-PT.md" lang="pt-PT" dir="auto">Português (Portugal)</a> · <a href="ro.md" lang="ro" dir="auto">Română</a> · <a href="sq.md" lang="sq" dir="auto">Shqip</a> · <a href="sk.md" lang="sk" dir="auto">Slovenčina</a> · <a href="sl.md" lang="sl" dir="auto">Slovenščina</a> · <a href="fi.md" lang="fi" dir="auto">Suomi</a> · <a href="sv.md" lang="sv" dir="auto">Svenska</a> · <a href="vi.md" lang="vi" dir="auto">Tiếng Việt</a> · <a href="tr.md" lang="tr" dir="auto">Türkçe</a> · <a href="el.md" lang="el" dir="auto">Ελληνικά</a></p>

<p align="center" dir="ltr"><a href="be.md" lang="be" dir="auto">Беларуская</a> · <a href="bg.md" lang="bg" dir="auto">Български</a> · <a href="mk.md" lang="mk" dir="auto">Македонски</a> · <a href="mn.md" lang="mn" dir="auto">Монгол</a> · <a href="ru.md" lang="ru" dir="auto">Русский</a> · <a href="sr.md" lang="sr" dir="auto">Српски</a> · <a href="uk.md" lang="uk" dir="auto">Українська</a> · <a href="kk.md" lang="kk" dir="auto">Қазақша</a> · <a href="hy.md" lang="hy" dir="auto">Հայերեն</a> · <a href="he.md" lang="he" dir="auto">עברית</a></p>

<p align="center" dir="ltr"><a href="ur.md" lang="ur" dir="auto">اردو</a> · <a href="ar.md" lang="ar" dir="auto">العربية</a> · <a href="fa.md" lang="fa" dir="auto">فارسی</a> · <a href="ps.md" lang="ps" dir="auto">پښتو</a> · <a href="ne.md" lang="ne" dir="auto">नेपाली</a> · <a href="mr.md" lang="mr" dir="auto">मराठी</a> · <a href="hi.md" lang="hi" dir="auto">हिन्दी</a> · <a href="bn.md" lang="bn" dir="auto">বাংলা</a> · <a href="pa.md" lang="pa" dir="auto">ਪੰਜਾਬੀ</a> · <a href="gu.md" lang="gu" dir="auto">ગુજરાતી</a></p>

<p align="center" dir="ltr"><a href="ta.md" lang="ta" dir="auto">தமிழ்</a> · <a href="te.md" lang="te" dir="auto">తెలుగు</a> · <a href="kn.md" lang="kn" dir="auto">ಕನ್ನಡ</a> · <a href="ml.md" lang="ml" dir="auto">മലയാളം</a> · <a href="th.md" lang="th" dir="auto">ไทย</a> · <a href="lo.md" lang="lo" dir="auto">ລາວ</a> · <a href="my.md" lang="my" dir="auto">မြန်မာ</a> · <a href="ka.md" lang="ka" dir="auto">ქართული</a> · <a href="ko.md" lang="ko" dir="auto">한국어</a> · <a href="am.md" lang="am" dir="auto">አማርኛ</a></p>

<p align="center" dir="ltr"><a href="km.md" lang="km" dir="auto">ខ្មែរ</a> · <a href="ja.md" lang="ja" dir="auto">日本語</a> · <a href="zh-Hans.md" lang="zh-Hans" dir="auto">简体中文</a> · <a href="zh-Hant.md" lang="zh-Hant" dir="auto">繁體中文</a></p>
