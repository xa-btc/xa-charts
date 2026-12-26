<h1 align="center"><img src="../../src/public/xa.png" alt="" width="42" height="42" align="absmiddle"> XA Charts</h1>

<p align="center"><strong>Tasuta krüptovaluutade hinnagraafikud ja hinnateavitused Windowsile</strong><br>Võrdle hindu eri börsidel reaalajas, uuri kõrvuti nelja graafikut ja seadista teavitused, mis töötavad ka pärast brauseri vahelehe sulgemist.</p>

<p align="center"><a href="#market-data"><kbd>API-võtmed vajalikud · Ei</kbd></a> &nbsp; <a href="#market-data"><kbd>Börsil registreerimine vajalik · Ei</kbd></a> &nbsp; <a href="#market-data"><kbd>Rakenduse telemeetria · Puudub</kbd></a> &nbsp; <a href="#license"><kbd>Hind · Tasuta</kbd></a></p>

<p align="center"><a href="https://xacharts.com/">xacharts.com</a> · <a href="https://github.com/xa-btc/xa-charts/releases/latest"><kbd>↓ Windows x64i allalaadimised</kbd></a> · <a href="#get-started">Seadistamine</a> · <a href="#build-the-four-chart-view">Üksikasjalik juhend</a> · <a href="#set-a-price-alert">Hinnateavitused</a> · <a href="#known-issues">Teadaolevad probleemid</a> · <a href="#build-from-source">Lähtekoodist kompileerimine</a> · <a href="../../CHANGELOG.md">Muudatuste logi</a> · <a href="#languages">74 Keeled</a> · <a href="../../README.md">English</a></p>

<p align="center"><a href="../../docs/workspace.png"><img src="../../docs/workspace.png" alt="BTC, ETH, SOL-i ja HYPE-i neli tunniste küünaldega graafikut Coinbase’i jälgimisloendi kõrval"></a></p>

<p align="center"><em>Kuvatõmmisel on näha isiklik kogu 2519 indikaatoriga. Windowsi pakett sisaldab <a href="../../Indicators/XA/">69 XA indikaatorit</a>.</em></p>

## Veel võimalusi

| Graafik | Indikaatorid | Marked |
| :--- | :--- | :--- |
| Graafu paigutused (57) · 1×1 – 8×8 | <a href="../../Indicators/XA/">69 XA indikaatorit</a> | Võrrelge vahetusi |
| Mõistlikud | Mahtude profiil | Hinna hoiatused |
| Uuesti mängimine | Pine’i redaktor | Simuleeritud kauplemine |

- Vali USD-graafikul <strong>Võrrelge vahetusi</strong>, et vaadata sama vara hinda eri börsidel.
- Lisa jaotisest <strong>Indikaatorid</strong> Bollingeri vööndid või uuri skripti redaktoris <strong>Pine’i redaktor</strong>. Pine’i ühilduvus oleneb skriptist.
- Harjuta brauseris funktsiooniga <strong>Simuleeritud kauplemine</strong>. Simuleeritud korraldusi ei saadeta kunagi maaklerile.

<strong>Kopeeri .pine</strong> → <strong>Indicators/</strong> → <strong>Indikaatorid</strong> → <strong>Värskenda</strong>

<a name="get-started"></a>

## Alustamine Windowsi x64-versioonis

Vali jaotisest <a href="https://github.com/xa-btc/xa-charts/releases/latest">Windowsi allalaadimised</a> installiprogramm või kaasaskantava versiooni ZIP-fail, kui need on saadaval, või <a href="#build-from-source">kompileeri rakendus lähtekoodist</a>. Windowsi paketid on digiallkirjata. Enne faili avamist kontrolli selle kontrollsummat loendi <code>SHA256SUMS.txt</code> järgi.

Mõlemad Windowsi paketid sisaldavad Node.js-i. Seda pole vaja eraldi installida.

1. Käivita installiprogramm või paki ZIP-fail lahti kausta, kuhu sul on kirjutusõigus. Hoia <code>XA Charts.exe</code> koos selle tööks vajalike failidega.
2. Käivita <code>XA Charts.exe</code> üks kord. Vaata üle jaotis <strong>Andmeallikad</strong> ja kui brauser ei avane automaatselt, vali <strong>Avata graafik</strong>. Kohalik vaikeport on <code>4337</code>.
3. Ava <strong>Jälgimisloend</strong> ning vali börs ja kauplemispaar, näiteks <code>BTC-USD</code> Coinbase’is.

Kas kasutad juba rakendust XA Charts? <a href="../../packaging/README.md#upgrade-a-workspace">Tee oma tööruumist varukoopia</a> enne failide asendamist.

<a name="build-the-four-chart-view"></a>

## Loo sama nelja graafikuga vaade

Kas Bitcoini hind muutus enne Etheri hinda? Joonda küünlad ajaliselt, et näha, kumma hind muutus esimesena.

1. Jaotises <strong>Graafiku paigutus</strong> vali <code>2×2</code>. Hoia kõiki nelja graafikut ühes rühmas.
2. Jaotises <strong>Sünkroonimine paigutuses</strong> lülita sisse <strong>Ajavahemik</strong>, <strong>Kuupäevavahemik</strong> ja <strong>Ristkülik</strong>. Jäta <strong>Sümbol</strong> välja lülitatuks, et igale graafikule jääks oma kauplemispaar.
3. Vali graafikud ükshaaval ja määra neile Coinbase’i jälgimisloendist vastavalt <code>BTC-USD</code>, <code>ETH-USD</code>, <code>SOL-USD</code> ja <code>HYPE-USD</code>. Võid nende asemel kasutada mis tahes saadaolevat paari.
4. Vali <code>1h</code> ja liiguta sihikut, et võrrelda sama ajahetke kõigil neljal graafikul. Pildi salvestamiseks vali <strong>Võta pilt</strong> → <strong>Salvesta paigutus PNG</strong>.

Ajavahemik sünkroonib küünalde kestuse. Kuupäevavahemik sünkroonib suumi.

<a name="set-a-price-alert"></a>

### Hinnateavituse seadistamine

1. Vali aktiivsel graafikul <strong>+ Teade</strong>. Vali väljal <strong>tingimus</strong> väärtus <strong>hind ületab taseme</strong>, sisesta hind ja vali väljal <strong>Saamine</strong> väärtus <strong>Hoiustamine ainult logi</strong>.
2. Vali <strong>Loo hoiatus</strong>. Kui hind ületab sinu määratud taseme ühes või teises suunas, vaata jaotist <strong>Märguannete logi</strong>.

Hoia töölauarakendus töös ja ära lase arvutil unerežiimi minna. Helide ja hüpikakende jaoks peab brauseri vaheleht olema avatud. Andmevoo katkemisel võib teavituste logisse jääda lünki.

<a name="market-data"></a>

## Turuandmed ja privaatsus

Reaalajagraafikud kasutavad börside avalikke API-sid. Hindu saab jälgida ilma konto ja API-võtmeta. Jaotises <strong>Andmeallikad</strong> saad valida, millistel andmevoogudel on lubatud ühendus luua.

XA Charts ei saada kasutusstatistikat. Andmepakkujad näevad turuandmete päringuid. Valikulised integratsioonid võivad vajada sisselogimisandmeid ja saata teavitusi sinu valitud sihtkohtadesse.

<a name="known-issues"></a>

## Teadaolevad probleemid

Mõned börsid blokeerivad päringuid IP-aadressi riigi järgi. Võimalikud on ka teenusekatkestused. Kasuta VPN-i ainult siis, kui kohalikud seadused ja börsi tingimused seda lubavad.

1. <strong>XA Charts.exe</strong> → <strong>Andmeallikad</strong> · <strong>◉ Toitaja seis</strong> → <strong>Andmeallikad</strong>
2. <strong>Marked</strong> → <strong>Otsing sait või allikas</strong> → `Coinbase`
3. Börs → **Keela**

Graafikud ja teavitused ei saa enam andmeid väljalülitatud allikast. ↩ Andmeallikad → Välja → Börs → **Luba**

See on varajane versioon. Võib esineda parandamata või seni avastamata vigu.

<a name="build-from-source"></a>

## Lähtekoodist kompileerimine

Kasuta Windows x64 keskkonnas puhast lähtekoodi koopiat, mis on töötavatest installidest eraldi. Paigalda Node.js 26.15.1+ koos npm-iga, Python 3.12+, Rusti stabiilne versioon koos MSVC-ga ning Visual Studio Build Tools koos C++ tööriistade ja Windows SDK-ga. Käivita järgmised käsud projekti kaustas PowerShellis.

```powershell
npm ci
npm test
python -B scripts/build.py --no-pause
& '.\XA Charts.exe'
```

Enne käivitatava faili asendamist kontrollib <a href="../../scripts/build.py">kompileerimisskript</a> sõltuvusi, arhitektuuri ja versiooni. Lisa <code>--offline</code>, kui Rusti sõltuvuste lukustatud versioonid on vahemälus.

Küünlasiseste Pine’i arvutuste jaoks kontrollib <code>npm run setup:intrabar</code> taustaprotsessi käituskeskkonda ja laadib vajaduse korral alla kontrollitud koopia. <a href="../../packaging/README.md">Windowsi paketid</a> sisaldavad seda juba.

## Kaitse oma tööruumi

Ekspordi brauseris salvestatud paigutused, sulge töölauarakendus ning varunda <code>data/</code> ja <code>Indicators/</code> koos. Taastamisel kasuta sama brauseriprofiili, hostinime ja porti. Ka kaasaskantav versioon kasutab brauseri salvestusruumi.

Veateates märgi versioon, võimaluse korral <code>buildId</code>, vea kordamise sammud ning oodatud ja tegelik tulemus. Eemalda kuvatõmmistelt ja logidest privaatsed andmed, pääsutõendid ja skriptid. Ära kunagi lisa andmebaasi ega installikausta.

<a name="license"></a>

## Litsents ja tänuavaldused

XA Charts on saadaval litsentsi <a href="../../LICENSE">AGPL-3.0-or-later</a> alusel. Levita binaarfaile koos vastava lähtekoodiga ja säilita <a href="../../notices/">kolmandate isikute teatised</a>. Iga teenusepakkuja turuandmetele kehtivad tema enda tingimused.

Graafikud kasutavad teeki <a href="https://www.tradingview.com/lightweight-charts/">Lightweight Charts™ by TradingView</a>. XA Charts on TradingView’st sõltumatu.

<a name="languages"></a>

## 74 Keeled

<p align="center" dir="ltr"><a href="af.md" lang="af" dir="auto">Afrikaans</a> · <a href="az.md" lang="az" dir="auto">Azərbaycanca</a> · <a href="id.md" lang="id" dir="auto">Bahasa Indonesia</a> · <a href="ms.md" lang="ms" dir="auto">Bahasa Melayu</a> · <a href="bs.md" lang="bs" dir="auto">Bosanski</a> · <a href="ca.md" lang="ca" dir="auto">Català</a> · <a href="cs.md" lang="cs" dir="auto">Čeština</a> · <a href="da.md" lang="da" dir="auto">Dansk</a> · <a href="de.md" lang="de" dir="auto">Deutsch</a> · <a href="et.md" lang="et" dir="auto">Eesti</a></p>

<p align="center" dir="ltr"><a href="../../README.md" lang="en" dir="auto">English</a> · <a href="es.md" lang="es" dir="auto">Español</a> · <a href="eu.md" lang="eu" dir="auto">Euskara</a> · <a href="fil.md" lang="fil" dir="auto">Filipino</a> · <a href="fr.md" lang="fr" dir="auto">Français</a> · <a href="ga.md" lang="ga" dir="auto">Gaeilge</a> · <a href="ha.md" lang="ha" dir="auto">Hausa</a> · <a href="hr.md" lang="hr" dir="auto">Hrvatski</a> · <a href="ig.md" lang="ig" dir="auto">Igbo</a> · <a href="is.md" lang="is" dir="auto">Íslenska</a></p>

<p align="center" dir="ltr"><a href="it.md" lang="it" dir="auto">Italiano</a> · <a href="sw.md" lang="sw" dir="auto">Kiswahili</a> · <a href="ku.md" lang="ku" dir="auto">Kurdî</a> · <a href="lv.md" lang="lv" dir="auto">Latviešu</a> · <a href="lt.md" lang="lt" dir="auto">Lietuvių</a> · <a href="hu.md" lang="hu" dir="auto">Magyar</a> · <a href="nl.md" lang="nl" dir="auto">Nederlands</a> · <a href="nb.md" lang="nb" dir="auto">Norsk bokmål</a> · <a href="pl.md" lang="pl" dir="auto">Polski</a> · <a href="pt-BR.md" lang="pt-BR" dir="auto">Português (Brasil)</a></p>

<p align="center" dir="ltr"><a href="pt-PT.md" lang="pt-PT" dir="auto">Português (Portugal)</a> · <a href="ro.md" lang="ro" dir="auto">Română</a> · <a href="sq.md" lang="sq" dir="auto">Shqip</a> · <a href="sk.md" lang="sk" dir="auto">Slovenčina</a> · <a href="sl.md" lang="sl" dir="auto">Slovenščina</a> · <a href="fi.md" lang="fi" dir="auto">Suomi</a> · <a href="sv.md" lang="sv" dir="auto">Svenska</a> · <a href="vi.md" lang="vi" dir="auto">Tiếng Việt</a> · <a href="tr.md" lang="tr" dir="auto">Türkçe</a> · <a href="el.md" lang="el" dir="auto">Ελληνικά</a></p>

<p align="center" dir="ltr"><a href="be.md" lang="be" dir="auto">Беларуская</a> · <a href="bg.md" lang="bg" dir="auto">Български</a> · <a href="mk.md" lang="mk" dir="auto">Македонски</a> · <a href="mn.md" lang="mn" dir="auto">Монгол</a> · <a href="ru.md" lang="ru" dir="auto">Русский</a> · <a href="sr.md" lang="sr" dir="auto">Српски</a> · <a href="uk.md" lang="uk" dir="auto">Українська</a> · <a href="kk.md" lang="kk" dir="auto">Қазақша</a> · <a href="hy.md" lang="hy" dir="auto">Հայերեն</a> · <a href="he.md" lang="he" dir="auto">עברית</a></p>

<p align="center" dir="ltr"><a href="ur.md" lang="ur" dir="auto">اردو</a> · <a href="ar.md" lang="ar" dir="auto">العربية</a> · <a href="fa.md" lang="fa" dir="auto">فارسی</a> · <a href="ps.md" lang="ps" dir="auto">پښتو</a> · <a href="ne.md" lang="ne" dir="auto">नेपाली</a> · <a href="mr.md" lang="mr" dir="auto">मराठी</a> · <a href="hi.md" lang="hi" dir="auto">हिन्दी</a> · <a href="bn.md" lang="bn" dir="auto">বাংলা</a> · <a href="pa.md" lang="pa" dir="auto">ਪੰਜਾਬੀ</a> · <a href="gu.md" lang="gu" dir="auto">ગુજરાતી</a></p>

<p align="center" dir="ltr"><a href="ta.md" lang="ta" dir="auto">தமிழ்</a> · <a href="te.md" lang="te" dir="auto">తెలుగు</a> · <a href="kn.md" lang="kn" dir="auto">ಕನ್ನಡ</a> · <a href="ml.md" lang="ml" dir="auto">മലയാളം</a> · <a href="th.md" lang="th" dir="auto">ไทย</a> · <a href="lo.md" lang="lo" dir="auto">ລາວ</a> · <a href="my.md" lang="my" dir="auto">မြန်မာ</a> · <a href="ka.md" lang="ka" dir="auto">ქართული</a> · <a href="ko.md" lang="ko" dir="auto">한국어</a> · <a href="am.md" lang="am" dir="auto">አማርኛ</a></p>

<p align="center" dir="ltr"><a href="km.md" lang="km" dir="auto">ខ្មែរ</a> · <a href="ja.md" lang="ja" dir="auto">日本語</a> · <a href="zh-Hans.md" lang="zh-Hans" dir="auto">简体中文</a> · <a href="zh-Hant.md" lang="zh-Hant" dir="auto">繁體中文</a></p>
