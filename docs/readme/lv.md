<h1 align="center"><img src="../../src/public/xa.png" alt="" width="42" height="42" align="absmiddle"> XA Charts</h1>

<p align="center"><strong>Bezmaksas kriptovalūtu cenu grafiki un paziņojumi par cenām operētājsistēmai Windows</strong><br>Salīdziniet cenas dažādās biržās reāllaikā, izpētiet četrus grafikus blakus un iestatiet paziņojumus, kas turpina darboties arī pēc pārlūka cilnes aizvēršanas.</p>

<p align="center"><a href="#market-data"><kbd>Nepieciešamas API atslēgas · Nē</kbd></a> &nbsp; <a href="#market-data"><kbd>Nepieciešama reģistrācija biržā · Nē</kbd></a> &nbsp; <a href="#market-data"><kbd>Lietotnes telemetrija · Nav</kbd></a> &nbsp; <a href="#license"><kbd>Cena · Bezmaksas</kbd></a></p>

<p align="center"><a href="https://xacharts.com/">xacharts.com</a> · <a href="https://github.com/xa-btc/xa-charts/releases/latest"><kbd>↓ Lejupielādes operētājsistēmai Windows x64</kbd></a> · <a href="#get-started">Iestatīšana</a> · <a href="#build-the-four-chart-view">Pamācība soli pa solim</a> · <a href="#set-a-price-alert">Paziņojumi par cenām</a> · <a href="#known-issues">Zināmās problēmas</a> · <a href="#build-from-source">Kompilēšana no pirmkoda</a> · <a href="../../CHANGELOG.md">Izmaiņu žurnāls</a> · <a href="#languages">74 Valodas</a> · <a href="../../README.md">English</a></p>

<p align="center"><a href="../../docs/workspace.png"><img src="../../docs/workspace.png" alt="Četri BTC, ETH, SOL un HYPE stundas sveču grafiki blakus Coinbase novērošanas sarakstam"></a></p>

<p align="center"><em>Ekrānuzņēmumā redzama personīgā bibliotēka ar 2519 indikatoriem. Windows pakotnē ir iekļauti <a href="../../Indicators/XA/">69 XA indikatori</a>.</em></p>

## Citas izpētes iespējas

| Grafiks | Indikatori | Nabaga |
| :--- | :--- | :--- |
| Izkārtojumi (57) · 1×1 – 8×8 | <a href="../../Indicators/XA/">69 XA indikatori</a> | Salīdzināt apmaiņas |
| Zīmējumi | Tirdzniecības apjoma profils | Cenas paziņojumi |
| Atkārtota spēle | Pine redaktors | Simulēta tirdzniecība |

- Grafikā, kurā cenas norādītas ASV dolāros (USD), izvēlieties <strong>Salīdzināt apmaiņas</strong>, lai pārbaudītu viena un tā paša aktīva cenu dažādās biržās.
- Sadaļā <strong>Indikatori</strong> pievienojiet Bolindžera joslas vai izpētiet skriptu redaktorā <strong>Pine redaktors</strong>. Saderība ar Pine ir atkarīga no skripta.
- Trenējieties pārlūkā, izmantojot <strong>Simulēta tirdzniecība</strong>. Simulētie rīkojumi nekad netiek nosūtīti brokerim.

<strong>Kopēt .pine</strong> → <strong>Indicators/</strong> → <strong>Indikatori</strong> → <strong>Atjaunināt</strong>

<a name="get-started"></a>

## Darba sākšana vidē Windows x64

Sadaļā <a href="https://github.com/xa-btc/xa-charts/releases/latest">Lejupielādes operētājsistēmai Windows</a> izvēlieties instalēšanas programmu vai portatīvās versijas ZIP arhīvu, ja tie ir pieejami, vai arī <a href="#build-from-source">kompilējiet lietotni no pirmkoda</a>. Windows pakotnēm nav ciparparaksta. Pirms faila atvēršanas salīdziniet tā kontrolsummu ar sadaļā <code>SHA256SUMS.txt</code> norādīto vērtību.

Abās Windows pakotnēs ir iekļauts Node.js. Tas nav jāinstalē atsevišķi.

1. Palaidiet instalēšanas programmu vai izpakojiet ZIP arhīvu mapē, kurā jums ir rakstīšanas tiesības. Glabājiet <code>XA Charts.exe</code> kopā ar tā darbībai nepieciešamajiem failiem.
2. Vienreiz palaidiet <code>XA Charts.exe</code>. Pārskatiet sadaļu <strong>Datu avoti</strong> un izvēlieties <strong>Atvērt grafiku</strong>, ja pārlūks neatveras automātiski. Noklusējuma lokālais ports ir <code>4337</code>.
3. Atveriet <strong>Novērojumu saraksts</strong> un izvēlieties biržu un tirdzniecības pāri, piemēram, <code>BTC-USD</code> biržā Coinbase.

Vai jau izmantojat XA Charts? <a href="../../packaging/README.md#upgrade-a-workspace">Izveidojiet darbvietas rezerves kopiju</a> pirms jebkādu failu aizstāšanas.

<a name="build-the-four-chart-view"></a>

## Izveidojiet tādu pašu četru grafiku skatu

Vai Bitcoin cena mainījās pirms Ether cenas? Savietojiet sveces pēc laika, lai redzētu, kura cena mainījās pirmā.

1. Sadaļā <strong>Grafika izkārtojums</strong> izvēlieties <code>2×2</code>. Atstājiet visus četrus grafikus vienā grupā.
2. Sadaļā <strong>Sinhronizēt izklāstā</strong> ieslēdziet <strong>Laika intervāls</strong>, <strong>Datumu diapazons</strong> un <strong>Krusts</strong>. Atstājiet <strong>Simbols</strong> izslēgtu, lai katrā grafikā saglabātos savs pāris.
3. Secīgi atlasiet katru grafiku un Coinbase novērošanas sarakstā izvēlieties attiecīgi <code>BTC-USD</code>, <code>ETH-USD</code>, <code>SOL-USD</code> un <code>HYPE-USD</code>. Varat tos aizstāt ar jebkuru pieejamo pāri.
4. Izvēlieties <code>1h</code> un pārvietojiet krustveida kursoru, lai salīdzinātu vienu un to pašu brīdi visos četros grafikos. Lai saglabātu attēlu, izvēlieties <strong>Izveidot attēlu</strong> → <strong>Saglabāt redaktūra PNG</strong>.

Laika intervāls sinhronizē sveču ilgumu. Datumu diapazons sinhronizē tālummaiņu.

<a name="set-a-price-alert"></a>

### Iestatiet paziņojumu par cenu

1. Aktīvajā grafikā izvēlieties <strong>+ Brīdinājums</strong>. Laukā <strong>Nosacījums</strong> izvēlieties <strong>cena šķērso līmeni</strong>, ievadiet cenu un laukā <strong>Ievadīšana</strong> izvēlieties <strong>Alerta tikai žurnāls</strong>.
2. Izvēlieties <strong>Izveidot alert</strong>. Kad cena šķērso jūsu iestatīto līmeni, pārbaudiet sadaļu <strong>Brīdinājumu žurnāls</strong>.

Atstājiet darbvirsmas lietotni ieslēgtu un neļaujiet datoram pāriet miega režīmā. Skaņas signāli un uznirstošie logi darbojas tikai tad, ja pārlūka cilne ir atvērta. Ja datu plūsma pārtrūkst, paziņojumu žurnālā var trūkt ierakstu.

<a name="market-data"></a>

## Tirgus dati un privātums

Reāllaika grafiki izmanto biržu publiskās API. Cenām varat sekot bez konta un API atslēgas. Sadaļā <strong>Datu avoti</strong> izvēlieties, kuriem datu avotiem atļaut pieslēgties.

XA Charts nesūta lietošanas statistiku. Datu sniedzēji redz tirgus datu pieprasījumus. Papildu integrācijām var būt nepieciešami piekļuves dati, un tās var sūtīt paziņojumus uz jūsu izvēlētajiem galamērķiem.

<a name="known-issues"></a>

## Zināmās problēmas

Dažas biržas bloķē pieprasījumus pēc IP adreses valsts. Iespējami arī pakalpojuma pārtraukumi. Izmantojiet VPN tikai tad, ja to atļauj vietējie likumi un biržas noteikumi.

1. <strong>XA Charts.exe</strong> → <strong>Datu avoti</strong> · <strong>◉ Pārnesēja stāvoklis</strong> → <strong>Datu avoti</strong>
2. <strong>Nabaga</strong> → <strong>Meklēt vietni vai plūsmu</strong> → `Coinbase`
3. Birža → **Atspējot**

Diagrammas un brīdinājumi vairs nesaņem datus no izslēgtā avota. ↩ Datu avoti → Pieslēgts → Birža → **Iespējot**

Šī ir agrīna versija. Var būt vēl neizlabotas vai neatklātas kļūdas.

<a name="build-from-source"></a>

## Kompilēšana no pirmkoda

Vidē Windows x64 izmantojiet tīru pirmkoda kopiju atsevišķi no visām palaistajām lietotnes instalācijām. Instalējiet Node.js 26.15.1+ ar npm, Python 3.12+, stabilo Rust versiju ar MSVC un Visual Studio Build Tools ar C++ rīkiem un Windows SDK. Projekta mapē palaidiet šīs komandas, izmantojot PowerShell.

```powershell
npm ci
npm test
python -B scripts/build.py --no-pause
& '.\XA Charts.exe'
```

Pirms izpildfaila aizstāšanas <a href="../../scripts/build.py">kompilēšanas skripts</a> pārbauda atkarības, arhitektūru un versiju. Pievienojiet <code>--offline</code>, ja Rust atkarību fiksētās versijas ir kešatmiņā.

Lai veiktu Pine aprēķinus vienas sveces ietvaros, <code>npm run setup:intrabar</code> pārbauda fona procesa izpildvidi un vajadzības gadījumā lejupielādē pārbaudītu kopiju. <a href="../../packaging/README.md">Windows pakotnes</a> jau ietver šo izpildvidi.

## Aizsargājiet savu darbvietu

Eksportējiet pārlūkā saglabātos izkārtojumus, aizveriet darbvirsmas lietotni un izveidojiet kopīgu <code>data/</code> un <code>Indicators/</code> rezerves kopiju. Atjaunojot izmantojiet to pašu pārlūka profilu, resursdatora nosaukumu un portu. Arī portatīvā versija izmanto pārlūka krātuvi.

Kļūdas ziņojumā norādiet versiju, <code>buildId</code>, ja tas ir pieejams, kļūdas atkārtošanas darbības, gaidīto un faktisko rezultātu. No ekrānuzņēmumiem un žurnāliem izņemiet privāto informāciju, piekļuves marķierus un skriptus. Nekad nepievienojiet datubāzi vai instalācijas mapi.

<a name="license"></a>

## Licence un pateicības

XA Charts tiek izplatīta saskaņā ar licenci <a href="../../LICENSE">AGPL-3.0-or-later</a>. Bināros failus izplatiet kopā ar atbilstošo pirmkodu un saglabājiet <a href="../../notices/">trešo pušu paziņojumus</a>. Uz katra sniedzēja tirgus datiem attiecas tā noteikumi.

Grafikos tiek izmantota bibliotēka <a href="https://www.tradingview.com/lightweight-charts/">Lightweight Charts™ by TradingView</a>. XA Charts ir neatkarīga no TradingView.

<a name="languages"></a>

## 74 Valodas

<p align="center" dir="ltr"><a href="af.md" lang="af" dir="auto">Afrikaans</a> · <a href="az.md" lang="az" dir="auto">Azərbaycanca</a> · <a href="id.md" lang="id" dir="auto">Bahasa Indonesia</a> · <a href="ms.md" lang="ms" dir="auto">Bahasa Melayu</a> · <a href="bs.md" lang="bs" dir="auto">Bosanski</a> · <a href="ca.md" lang="ca" dir="auto">Català</a> · <a href="cs.md" lang="cs" dir="auto">Čeština</a> · <a href="da.md" lang="da" dir="auto">Dansk</a> · <a href="de.md" lang="de" dir="auto">Deutsch</a> · <a href="et.md" lang="et" dir="auto">Eesti</a></p>

<p align="center" dir="ltr"><a href="../../README.md" lang="en" dir="auto">English</a> · <a href="es.md" lang="es" dir="auto">Español</a> · <a href="eu.md" lang="eu" dir="auto">Euskara</a> · <a href="fil.md" lang="fil" dir="auto">Filipino</a> · <a href="fr.md" lang="fr" dir="auto">Français</a> · <a href="ga.md" lang="ga" dir="auto">Gaeilge</a> · <a href="ha.md" lang="ha" dir="auto">Hausa</a> · <a href="hr.md" lang="hr" dir="auto">Hrvatski</a> · <a href="ig.md" lang="ig" dir="auto">Igbo</a> · <a href="is.md" lang="is" dir="auto">Íslenska</a></p>

<p align="center" dir="ltr"><a href="it.md" lang="it" dir="auto">Italiano</a> · <a href="sw.md" lang="sw" dir="auto">Kiswahili</a> · <a href="ku.md" lang="ku" dir="auto">Kurdî</a> · <a href="lv.md" lang="lv" dir="auto">Latviešu</a> · <a href="lt.md" lang="lt" dir="auto">Lietuvių</a> · <a href="hu.md" lang="hu" dir="auto">Magyar</a> · <a href="nl.md" lang="nl" dir="auto">Nederlands</a> · <a href="nb.md" lang="nb" dir="auto">Norsk bokmål</a> · <a href="pl.md" lang="pl" dir="auto">Polski</a> · <a href="pt-BR.md" lang="pt-BR" dir="auto">Português (Brasil)</a></p>

<p align="center" dir="ltr"><a href="pt-PT.md" lang="pt-PT" dir="auto">Português (Portugal)</a> · <a href="ro.md" lang="ro" dir="auto">Română</a> · <a href="sq.md" lang="sq" dir="auto">Shqip</a> · <a href="sk.md" lang="sk" dir="auto">Slovenčina</a> · <a href="sl.md" lang="sl" dir="auto">Slovenščina</a> · <a href="fi.md" lang="fi" dir="auto">Suomi</a> · <a href="sv.md" lang="sv" dir="auto">Svenska</a> · <a href="vi.md" lang="vi" dir="auto">Tiếng Việt</a> · <a href="tr.md" lang="tr" dir="auto">Türkçe</a> · <a href="el.md" lang="el" dir="auto">Ελληνικά</a></p>

<p align="center" dir="ltr"><a href="be.md" lang="be" dir="auto">Беларуская</a> · <a href="bg.md" lang="bg" dir="auto">Български</a> · <a href="mk.md" lang="mk" dir="auto">Македонски</a> · <a href="mn.md" lang="mn" dir="auto">Монгол</a> · <a href="ru.md" lang="ru" dir="auto">Русский</a> · <a href="sr.md" lang="sr" dir="auto">Српски</a> · <a href="uk.md" lang="uk" dir="auto">Українська</a> · <a href="kk.md" lang="kk" dir="auto">Қазақша</a> · <a href="hy.md" lang="hy" dir="auto">Հայերեն</a> · <a href="he.md" lang="he" dir="auto">עברית</a></p>

<p align="center" dir="ltr"><a href="ur.md" lang="ur" dir="auto">اردو</a> · <a href="ar.md" lang="ar" dir="auto">العربية</a> · <a href="fa.md" lang="fa" dir="auto">فارسی</a> · <a href="ps.md" lang="ps" dir="auto">پښتو</a> · <a href="ne.md" lang="ne" dir="auto">नेपाली</a> · <a href="mr.md" lang="mr" dir="auto">मराठी</a> · <a href="hi.md" lang="hi" dir="auto">हिन्दी</a> · <a href="bn.md" lang="bn" dir="auto">বাংলা</a> · <a href="pa.md" lang="pa" dir="auto">ਪੰਜਾਬੀ</a> · <a href="gu.md" lang="gu" dir="auto">ગુજરાતી</a></p>

<p align="center" dir="ltr"><a href="ta.md" lang="ta" dir="auto">தமிழ்</a> · <a href="te.md" lang="te" dir="auto">తెలుగు</a> · <a href="kn.md" lang="kn" dir="auto">ಕನ್ನಡ</a> · <a href="ml.md" lang="ml" dir="auto">മലയാളം</a> · <a href="th.md" lang="th" dir="auto">ไทย</a> · <a href="lo.md" lang="lo" dir="auto">ລາວ</a> · <a href="my.md" lang="my" dir="auto">မြန်မာ</a> · <a href="ka.md" lang="ka" dir="auto">ქართული</a> · <a href="ko.md" lang="ko" dir="auto">한국어</a> · <a href="am.md" lang="am" dir="auto">አማርኛ</a></p>

<p align="center" dir="ltr"><a href="km.md" lang="km" dir="auto">ខ្មែរ</a> · <a href="ja.md" lang="ja" dir="auto">日本語</a> · <a href="zh-Hans.md" lang="zh-Hans" dir="auto">简体中文</a> · <a href="zh-Hant.md" lang="zh-Hant" dir="auto">繁體中文</a></p>
