<h1 align="center"><img src="../../src/public/xa.png" alt="" width="42" height="42" align="absmiddle"> XA Charts</h1>

<p align="center"><strong>Jadawalin kuɗaɗen kirifto da sanarwar farashi kyauta a Windows</strong><br>Kwatanta farashin da ake samu a yanzu a kasuwannin musayar kuɗi daban-daban, bincika jadawalai huɗu jere da juna, sannan ka saita sanarwar da za ta ci gaba da aiki ko da ka rufe shafin burauza.</p>

<p align="center"><a href="#market-data"><kbd>Ana buƙatar maɓallan API · A’a</kbd></a> &nbsp; <a href="#market-data"><kbd>Ana buƙatar rajista a kasuwar musaya · A’a</kbd></a> &nbsp; <a href="#market-data"><kbd>Aika bayanan amfani da manhaja · Babu</kbd></a> &nbsp; <a href="#license"><kbd>Kuɗin amfani · Kyauta</kbd></a></p>

<p align="center"><a href="https://xacharts.com/">xacharts.com</a> · <a href="https://github.com/xa-btc/xa-charts/releases/latest"><kbd>↓ Fayilolin da za a sauke don Windows x64</kbd></a> · <a href="#get-started">Girkawa da saitawa</a> · <a href="#build-the-four-chart-view">Jagora mataki-mataki</a> · <a href="#set-a-price-alert">Sanarwar farashi</a> · <a href="#known-issues">Matsalolin da aka sani</a> · <a href="#build-from-source">Gina manhajar daga lambar tushe</a> · <a href="../../CHANGELOG.md">Tarihin sauye-sauye</a> · <a href="#languages">74 Harsuna</a> · <a href="../../README.md">English</a></p>

<p align="center"><a href="../../docs/workspace.png"><img src="../../docs/workspace.png" alt="Jadawalin kyandir huɗu na BTC, ETH, SOL da HYPE kusa da jerin abubuwan da ake sa ido a kansu a Coinbase, inda kowane kyandir ke wakiltar awa ɗaya"></a></p>

<p align="center"><em>Hoton allo yana nuna tarin manuniyar kasuwa na mutum ɗaya da ke ɗauke da manuniya 2,519. Kunshin Windows ya ƙunshi <a href="../../Indicators/XA/">manuniyar kasuwa 69 na XA</a>.</em></p>

## Ƙarin hanyoyin nazarin kasuwa

| Jadawali | Manuniya | Bazara |
| :--- | :--- | :--- |
| Tsarin ta alhaka (57) · 1×1 – 8×8 | <a href="../../Indicators/XA/">manuniyar kasuwa 69 na XA</a> | Tattaunawa tsakanin wuta |
| Abubuwan da aka sura | Tsarin girman ciniki | Gargarorin daraja |
| Sake kunnawa | Editan Pine | Cinikin gwaji |

- A jadawalin da ke nuna farashi a USD, zaɓi <strong>Tattaunawa tsakanin wuta</strong> don duba farashin kadara ɗaya a kasuwannin musaya daban-daban.
- Ƙara Bollinger Bands daga <strong>Manuniya</strong> ko ka bincika rubutun umarni a <strong>Editan Pine</strong>. Yadda Pine ke aiki ya danganta da kowane rubutun umarni.
- Yi atisayen ciniki da <strong>Cinikin gwaji</strong> a burauzarka. Ba a taɓa aika umarnin cinikin gwaji ga dillali.

<strong>Kwafi .pine</strong> → <strong>Indicators/</strong> → <strong>Manuniya</strong> → <strong>Sanyaye</strong>

<a name="get-started"></a>

## Fara amfani da manhajar a Windows x64

Idan suna samuwa, zaɓi shirin girkawa ko fayil ɗin ZIP da za a iya amfani da shi ba tare da girkawa ba daga <a href="https://github.com/xa-btc/xa-charts/releases/latest">Fayilolin da za a sauke don Windows</a>, ko kuma <a href="#build-from-source">gina manhajar daga lambar tushe</a>. Kunshin manhajar Windows ba su da sa hannun dijital. Kafin ka buɗe fayil ɗin, yi amfani da <code>SHA256SUMS.txt</code> don tabbatar da cewa bai sauya ba.

Dukkan fakitin Windows guda biyu sun ƙunshi Node.js. Ba sai ka girka shi dabam ba.

1. Gudanar da shirin girkawa ko ka fitar da abin da ke cikin ZIP zuwa babban fayil da kake da izinin rubutu a ciki. Ajiye <code>XA Charts.exe</code> tare da fayilolin da yake amfani da su.
2. Buɗe <code>XA Charts.exe</code> sau ɗaya. Duba <strong>Abubuwan asali</strong>, sannan ka zaɓi <strong>Buka shirye</strong> idan burauza ba ta buɗe da kanta ba. Tashar sadarwar da aka saita tun farko a kwamfutarka ita ce <code>4337</code>.
3. Buɗe <strong>Jerin sa ido</strong> ka zaɓi kasuwar musaya da kuɗaɗe biyu da ake musayarsu, misali <code>BTC-USD</code> a Coinbase.

Kana amfani da XA Charts a yanzu? <a href="../../packaging/README.md#upgrade-a-workspace">Yi kwafin ajiyar wurin aikinka</a> kafin ka maye gurbin kowane fayil.

<a name="build-the-four-chart-view"></a>

## Shirya jadawalai huɗu kamar yadda suke a hoton

Shin farashin Bitcoin ya sauya kafin na Ether? Jera kyandirorinsu bisa lokaci don ganin farashin da ya fara sauyawa.

1. A <strong>Tsarin jadawali</strong>, zaɓi <code>2×2</code>. Bar jadawalan huɗu a rukuni ɗaya.
2. A ƙarƙashin <strong>Safar a tsarin</strong>, kunna <strong>Tazarar lokaci</strong>, <strong>Kewayon kwanan wata</strong> da <strong>Alamar giciye</strong>. Bar <strong>Alama</strong> a kashe don kowane jadawali ya riƙe kuɗaɗe biyun da aka zaɓa masa.
3. Zaɓi jadawalan ɗaya bayan ɗaya ka ɗauko <code>BTC-USD</code>, <code>ETH-USD</code>, <code>SOL-USD</code> da <code>HYPE-USD</code> bi da bi daga jerin abubuwan da kake sa ido a kansu a Coinbase. Za ka iya maye gurbin kowannensu da wasu kuɗaɗe biyu da ake musayarsu a wurin.
4. Zaɓi <code>1h</code> ka motsa alamar layukan da ke haɗuwa don kwatanta farashi a lokaci ɗaya a duk jadawalan huɗu. Don adana hoto, zaɓi <strong>Ɗauki hoton allo</strong> → <strong>Ajiye tsari a matsayin PNG</strong>.

Tazarar lokaci tana daidaita tsawon lokacin kyandirori. Kewayon kwanan wata yana daidaita zuƙowa.

<a name="set-a-price-alert"></a>

### Saita sanarwar farashi

1. A jadawalin da kake amfani da shi, zaɓi <strong>+ Chart</strong>. Saita <strong>Hali</strong> zuwa <strong>farashi ya ketare mataki</strong>, ka shigar da farashi sannan ka saita <strong>Gudun</strong> zuwa <strong>Kawai lissafi</strong>.
2. Zaɓi <strong>Lura alart</strong>. Idan farashin ya ƙetare matakin da ka saita, duba <strong>Tarihin faɗakarwa</strong>.

Bar manhajar kwamfuta tana aiki kuma kada ka bari kwamfutarka ta shiga yanayin barci. Dole ne shafin burauza ya kasance a buɗe don a ji sauti kuma a ga sanarwar da ke ɓullowa. Idan shigowar bayanai ta ɗan tsaya, wasu sanarwa na iya ɓacewa daga kundin sanarwa.

<a name="market-data"></a>

## Bayanan kasuwa da sirri

Jadawalan da ke nuna farashin yanzu suna amfani da API da kasuwannin musaya suka buɗe wa jama’a. Za ka iya bin diddigin farashi ba tare da asusu ko maɓallin API ba. A <strong>Abubuwan asali</strong>, zaɓi tushen bayanan da za ka ba izinin haɗuwa da manhajar.

XA Charts ba ta aika sakamakon nazarin yadda ake amfani da ita. Masu samar da bayanai suna ganin buƙatun samun bayanan kasuwa. Wasu ayyukan da za ka iya zaɓar haɗawa da manhajar na iya buƙatar bayanan shiga kuma su aika sanarwa zuwa wuraren da ka zaɓa.

<a name="known-issues"></a>

## Matsalolin da aka sani

Wasu kasuwannin musaya suna toshe buƙatu bisa ƙasar adireshin IP. Sabis ma na iya yankewa. Yi amfani da VPN kawai idan dokokin yankin da sharuɗɗan kasuwa sun yarda.

1. <strong>XA Charts.exe</strong> → <strong>Abubuwan asali</strong> · <strong>◉ Yanayin halin</strong> → <strong>Abubuwan asali</strong>
2. <strong>Bazara</strong> → <strong>Bincika wuri ko fadida</strong> → `Coinbase`
3. Kasuwar musaya → **Kashe**

Jadawali da sanarwa ba za su ƙara samun bayanai daga tushen da aka kashe ba. ↩ Abubuwan asali → A kashe → Kasuwar musaya → **Kunna**

Wannan sigar farko ce. Wasu kurakurai na iya kasancewa ba a gyara ko gano su ba tukuna.

<a name="build-from-source"></a>

## Gina manhajar daga lambar tushe

Yi amfani da sabon kwafin lambar aikin na Windows x64 wanda ba a yi wa gyara ba, a keɓe daga duk wata manhajar da aka girka kuma take aiki. Girka Node.js 26.15.1 ko sama da haka tare da npm, Python 3.12 ko sama da haka, sigar Rust mai karko tare da MSVC, da Visual Studio Build Tools tare da C++ da Windows SDK. Daga babban fayil ɗin aikin, gudanar da waɗannan umarni a PowerShell.

```powershell
npm ci
npm test
python -B scripts/build.py --no-pause
& '.\XA Charts.exe'
```

<a href="../../scripts/build.py">Rubutun umarnin gina manhaja</a> yana bincika sauran shirye-shiryen da ake buƙata, tsarin kwamfuta da sigar manhajar kafin ya maye gurbin fayil ɗin da ke ƙaddamar da manhajar. Ƙara <code>--offline</code> idan an riga an adana takamaiman sigogin abubuwan da Rust ya dogara da su a ma’adanar wucin gadi.

Don lissafin Pine da ake yi yayin da kyandir ɗaya ke samuwa, <code>npm run setup:intrabar</code> yana duba muhallin gudanar da shirin da ke aiki a ɓoye sannan ya sauke kwafin da aka tabbatar da ingancinsa idan akwai buƙata. <a href="../../packaging/README.md">Kunshin Windows</a> sun riga sun ƙunshi wannan muhallin.

## Kare wurin aikinka

Fitar da tsarin jadawalanka daga burauza, rufe manhajar kwamfuta sannan ka yi kwafin ajiyar <code>data/</code> da <code>Indicators/</code> tare. Lokacin maidowa, yi amfani da bayanan martabar burauza, sunan kwamfutar da ke karɓar haɗin da tashar sadarwa iri ɗaya da na da. Sigar da ake amfani da ita ba tare da girkawa ba ita ma tana amfani da ma’adanar burauza.

Idan za ka kai rahoton matsala, saka sigar manhajar, <code>buildId</code> idan yana samuwa, matakan da za a bi don sake samun matsalar, sakamakon da ka yi tsammani da wanda ka samu. Cire bayanan sirri, lambobin ba da izinin shiga da rubutun umarni daga hotunan allo da kundin bayanai. Kada ka taɓa haɗa ma’ajiyar bayanai ko babban fayil ɗin da aka girka manhajar a ciki da rahoton.

<a name="license"></a>

## Lasisi da godiya

An ba da lasisin XA Charts a ƙarƙashin <a href="../../LICENSE">AGPL-3.0-or-later</a>. Idan za ka rarraba fayilolin manhajar da aka gina, haɗa su da lambar tushen da aka yi amfani da ita wajen gina su kuma ka bar <a href="../../notices/">sanarwar wasu ɓangarori</a> yadda suke. Sharuɗɗan kowane mai samar da bayanai sun shafi bayanan kasuwar da yake bayarwa.

Jadawalan suna amfani da <a href="https://www.tradingview.com/lightweight-charts/">Lightweight Charts™ by TradingView</a>. XA Charts tana aiki da kanta ba tare da dogaro da TradingView ba.

<a name="languages"></a>

## 74 Harsuna

<p align="center" dir="ltr"><a href="af.md" lang="af" dir="auto">Afrikaans</a> · <a href="az.md" lang="az" dir="auto">Azərbaycanca</a> · <a href="id.md" lang="id" dir="auto">Bahasa Indonesia</a> · <a href="ms.md" lang="ms" dir="auto">Bahasa Melayu</a> · <a href="bs.md" lang="bs" dir="auto">Bosanski</a> · <a href="ca.md" lang="ca" dir="auto">Català</a> · <a href="cs.md" lang="cs" dir="auto">Čeština</a> · <a href="da.md" lang="da" dir="auto">Dansk</a> · <a href="de.md" lang="de" dir="auto">Deutsch</a> · <a href="et.md" lang="et" dir="auto">Eesti</a></p>

<p align="center" dir="ltr"><a href="../../README.md" lang="en" dir="auto">English</a> · <a href="es.md" lang="es" dir="auto">Español</a> · <a href="eu.md" lang="eu" dir="auto">Euskara</a> · <a href="fil.md" lang="fil" dir="auto">Filipino</a> · <a href="fr.md" lang="fr" dir="auto">Français</a> · <a href="ga.md" lang="ga" dir="auto">Gaeilge</a> · <a href="ha.md" lang="ha" dir="auto">Hausa</a> · <a href="hr.md" lang="hr" dir="auto">Hrvatski</a> · <a href="ig.md" lang="ig" dir="auto">Igbo</a> · <a href="is.md" lang="is" dir="auto">Íslenska</a></p>

<p align="center" dir="ltr"><a href="it.md" lang="it" dir="auto">Italiano</a> · <a href="sw.md" lang="sw" dir="auto">Kiswahili</a> · <a href="ku.md" lang="ku" dir="auto">Kurdî</a> · <a href="lv.md" lang="lv" dir="auto">Latviešu</a> · <a href="lt.md" lang="lt" dir="auto">Lietuvių</a> · <a href="hu.md" lang="hu" dir="auto">Magyar</a> · <a href="nl.md" lang="nl" dir="auto">Nederlands</a> · <a href="nb.md" lang="nb" dir="auto">Norsk bokmål</a> · <a href="pl.md" lang="pl" dir="auto">Polski</a> · <a href="pt-BR.md" lang="pt-BR" dir="auto">Português (Brasil)</a></p>

<p align="center" dir="ltr"><a href="pt-PT.md" lang="pt-PT" dir="auto">Português (Portugal)</a> · <a href="ro.md" lang="ro" dir="auto">Română</a> · <a href="sq.md" lang="sq" dir="auto">Shqip</a> · <a href="sk.md" lang="sk" dir="auto">Slovenčina</a> · <a href="sl.md" lang="sl" dir="auto">Slovenščina</a> · <a href="fi.md" lang="fi" dir="auto">Suomi</a> · <a href="sv.md" lang="sv" dir="auto">Svenska</a> · <a href="vi.md" lang="vi" dir="auto">Tiếng Việt</a> · <a href="tr.md" lang="tr" dir="auto">Türkçe</a> · <a href="el.md" lang="el" dir="auto">Ελληνικά</a></p>

<p align="center" dir="ltr"><a href="be.md" lang="be" dir="auto">Беларуская</a> · <a href="bg.md" lang="bg" dir="auto">Български</a> · <a href="mk.md" lang="mk" dir="auto">Македонски</a> · <a href="mn.md" lang="mn" dir="auto">Монгол</a> · <a href="ru.md" lang="ru" dir="auto">Русский</a> · <a href="sr.md" lang="sr" dir="auto">Српски</a> · <a href="uk.md" lang="uk" dir="auto">Українська</a> · <a href="kk.md" lang="kk" dir="auto">Қазақша</a> · <a href="hy.md" lang="hy" dir="auto">Հայերեն</a> · <a href="he.md" lang="he" dir="auto">עברית</a></p>

<p align="center" dir="ltr"><a href="ur.md" lang="ur" dir="auto">اردو</a> · <a href="ar.md" lang="ar" dir="auto">العربية</a> · <a href="fa.md" lang="fa" dir="auto">فارسی</a> · <a href="ps.md" lang="ps" dir="auto">پښتو</a> · <a href="ne.md" lang="ne" dir="auto">नेपाली</a> · <a href="mr.md" lang="mr" dir="auto">मराठी</a> · <a href="hi.md" lang="hi" dir="auto">हिन्दी</a> · <a href="bn.md" lang="bn" dir="auto">বাংলা</a> · <a href="pa.md" lang="pa" dir="auto">ਪੰਜਾਬੀ</a> · <a href="gu.md" lang="gu" dir="auto">ગુજરાતી</a></p>

<p align="center" dir="ltr"><a href="ta.md" lang="ta" dir="auto">தமிழ்</a> · <a href="te.md" lang="te" dir="auto">తెలుగు</a> · <a href="kn.md" lang="kn" dir="auto">ಕನ್ನಡ</a> · <a href="ml.md" lang="ml" dir="auto">മലയാളം</a> · <a href="th.md" lang="th" dir="auto">ไทย</a> · <a href="lo.md" lang="lo" dir="auto">ລາວ</a> · <a href="my.md" lang="my" dir="auto">မြန်မာ</a> · <a href="ka.md" lang="ka" dir="auto">ქართული</a> · <a href="ko.md" lang="ko" dir="auto">한국어</a> · <a href="am.md" lang="am" dir="auto">አማርኛ</a></p>

<p align="center" dir="ltr"><a href="km.md" lang="km" dir="auto">ខ្មែរ</a> · <a href="ja.md" lang="ja" dir="auto">日本語</a> · <a href="zh-Hans.md" lang="zh-Hans" dir="auto">简体中文</a> · <a href="zh-Hant.md" lang="zh-Hant" dir="auto">繁體中文</a></p>
