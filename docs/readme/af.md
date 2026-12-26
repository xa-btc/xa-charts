<h1 align="center"><img src="../../src/public/xa.png" alt="" width="42" height="42" align="absmiddle"> XA Charts</h1>

<p align="center"><strong>Gratis kriptografieke en pryswaarskuwings vir Windows</strong><br>Vergelyk intydse pryse op verskillende beurse, bestudeer vier grafieke langs mekaar en stel waarskuwings op wat aktief bly nadat jy die blaaieroortjie toegemaak het.</p>

<p align="center"><a href="#market-data"><kbd>API-sleutels vereis · Nee</kbd></a> &nbsp; <a href="#market-data"><kbd>Registrasie by ’n beurs vereis · Nee</kbd></a> &nbsp; <a href="#market-data"><kbd>Toeptelemetrie · Geen</kbd></a> &nbsp; <a href="#license"><kbd>Koste · Gratis</kbd></a></p>

<p align="center"><a href="https://xacharts.com/">xacharts.com</a> · <a href="https://github.com/xa-btc/xa-charts/releases/latest"><kbd>↓ Aflaaie vir Windows x64</kbd></a> · <a href="#get-started">Opstelling</a> · <a href="#build-the-four-chart-view">Stap-vir-stap-gids</a> · <a href="#set-a-price-alert">Pryswaarskuwings</a> · <a href="#known-issues">Bekende probleme</a> · <a href="#build-from-source">Bou uit die bronkode</a> · <a href="../../CHANGELOG.md">Wysigingslogboek</a> · <a href="#languages">74 Tale</a> · <a href="../../README.md">English</a></p>

<p align="center"><a href="../../docs/workspace.png"><img src="../../docs/workspace.png" alt="Vier kandelaargrafieke met uurlikse kerse vir BTC, ETH, SOL en HYPE langs ’n Coinbase-dophoulys"></a></p>

<p align="center"><em>Die skermskoot wys ’n persoonlike biblioteek met 2 519 aanwysers. Die Windows-pakket bevat <a href="../../Indicators/XA/">69 XA-aanwysers</a>.</em></p>

## Ontdek meer funksies

| Grafiek | Aanwysers | Markte |
| :--- | :--- | :--- |
| Chartindelings (57) · 1×1 – 8×8 | <a href="../../Indicators/XA/">69 XA-aanwysers</a> | Vergelyk beurse |
| Tekenwerk | Volume profiel | Pris waarskuwings |
| Herhaal | Pine-redigeerder | Papiertjiehandel |

- Kies <strong>Vergelyk beurse</strong> op ’n USD-grafiek om die prys van dieselfde bate op verskillende beurse te vergelyk.
- Voeg Bollinger-bande via <strong>Aanwysers</strong> by of ondersoek ’n skrip in die <strong>Pine-redigeerder</strong>. Versoenbaarheid met Pine wissel van skrip tot skrip.
- Oefen met <strong>Papiertjiehandel</strong> in jou blaaier. Gesimuleerde orders word nooit na ’n makelaar gestuur nie.

<strong>Kopieer .pine</strong> → <strong>Indicators/</strong> → <strong>Aanwysers</strong> → <strong>Ververs</strong>

<a name="get-started"></a>

## Begin met Windows x64

Laai die installeerder of die draagbare ZIP-lêer via <a href="https://github.com/xa-btc/xa-charts/releases/latest">Aflaaie vir Windows</a> af indien beskikbaar, of <a href="#build-from-source">bou die toep uit die bronkode</a>. Die Windows-pakkette is nie digitaal onderteken nie. Kontroleer die lêer aan die hand van <code>SHA256SUMS.txt</code> voordat jy dit oopmaak.

Albei Windows-pakkette sluit Node.js in. Jy hoef dit nie apart te installeer nie.

1. Voer die installeerder uit of pak die ZIP-lêer uit in ’n vouer waarin jy skryftoegang het. Hou <code>XA Charts.exe</code> en die gepaardgaande lêers bymekaar.
2. Begin <code>XA Charts.exe</code> een keer. Gaan die instellings onder <strong>Databronne</strong> na en kies dan <strong>Open grafiek</strong> as die blaaier nie outomaties oopmaak nie. Die verstekpoort op jou rekenaar is <code>4337</code>.
3. Maak <strong>Dophoulys</strong> oop en kies ’n beurs en ’n handelspaar, byvoorbeeld <code>BTC-USD</code> op Coinbase.

Gebruik jy reeds XA Charts? <a href="../../packaging/README.md#upgrade-a-workspace">Maak ’n rugsteun van jou werkruimte</a> voordat jy enige lêers vervang.

<a name="build-the-four-chart-view"></a>

## Stel die aansig met vier grafieke op

Het Bitcoin se prys voor dié van Ether beweeg? Bring die kerse op die tydas in lyn om te sien watter prys eerste verander het.

1. Kies <code>2×2</code> onder <strong>Grafiekuitleg</strong>. Hou al vier grafieke in dieselfde groep.
2. Skakel <strong>Tydperk</strong>, <strong>Datumspektrum</strong> en <strong>Kruislyn</strong> onder <strong>Sinkroniseer in ligging</strong> aan. Laat <strong>Simbool</strong> afgeskakel sodat elke grafiek sy eie handelspaar behou.
3. Kies die grafieke een vir een en kies onderskeidelik <code>BTC-USD</code>, <code>ETH-USD</code>, <code>SOL-USD</code> en <code>HYPE-USD</code> uit die Coinbase-dophoulys. Jy kan enige ander beskikbare handelspaar gebruik.
4. Kies <code>1h</code> en beweeg die kruishaar om dieselfde tydstip op al vier grafieke te vergelyk. Kies <strong>Maak &#x27;n skootfoto</strong> → <strong>Slaan ligging PNG op</strong> om ’n beeld te stoor.

Tydperk sinchroniseer die duur van kerse. Datumspektrum sinchroniseer die zoemvlak.

<a name="set-a-price-alert"></a>

### Stel ’n pryswaarskuwing op

1. Kies <strong>+ Alerte</strong> op die aktiewe grafiek. Stel <strong>Kondisie</strong> op <strong>prys kruis vlak</strong>, voer ’n prys in en stel <strong>Levering</strong> op <strong>Slegs waarskuislog</strong>.
2. Kies <strong>Maak waarskuwing aan</strong>. Kyk onder <strong>Waarskuwingslogboek</strong> sodra die prys bo jou vasgestelde vlak styg of daaronder daal.

Hou die rekenaartoep aan die gang en keer dat jou rekenaar in slaapmodus gaan. Die blaaieroortjie moet oop bly vir klanke en opspringvensters. Onderbrekings in die datastroom kan gapings in die waarskuwingslogboek laat.

<a name="market-data"></a>

## Markdata en privaatheid

Intydse grafieke gebruik beurse se openbare API’s. Jy kan pryse sonder ’n rekening of API-sleutel volg. Kies onder <strong>Databronne</strong> watter datastrome mag koppel.

XA Charts stuur geen gebruikstatistiek nie. Dataverskaffers sien versoeke vir markdata. Opsionele integrasies kan aanmeldbesonderhede vereis en waarskuwings stuur na die bestemmings wat jy kies.

<a name="known-issues"></a>

## Bekende probleme

Sommige beurse blokkeer versoeke volgens die land van jou IP-adres. Diensonderbrekings kan ook data stop. Gebruik ’n VPN slegs as plaaslike wetgewing en die beurs se voorwaardes dit toelaat.

1. <strong>XA Charts.exe</strong> → <strong>Databronne</strong> · <strong>◉ Voer status</strong> → <strong>Databronne</strong>
2. <strong>Markte</strong> → <strong>Soek sit of voer</strong> → `Coinbase`
3. Beurs → **Deaktiveer**

Grafieke en waarskuwings ontvang nie meer data van die afgeskakelde bron nie. ↩ Databronne → Af → Beurs → **Aktiveer**

Dit is ’n vroeë weergawe. Sommige foute is dalk nog nie reggestel of ontdek nie.

<a name="build-from-source"></a>

## Bou uit die bronkode

Gebruik ’n skoon kopie van die bronkode op Windows x64, apart van enige installasie wat tans loop. Installeer Node.js 26.15.1 of nuwer met npm, Python 3.12 of nuwer, die stabiele weergawe van Rust met MSVC en Visual Studio Build Tools met C++ en die Windows SDK. Voer die volgende opdragte in PowerShell vanuit die projekvouer uit.

```powershell
npm ci
npm test
python -B scripts/build.py --no-pause
& '.\XA Charts.exe'
```

Die <a href="../../scripts/build.py">bouskrip</a> kontroleer die afhanklikhede, argitektuur en weergawe voordat dit die uitvoerbare lêer vervang. Voeg <code>--offline</code> by as die vasgelegde weergawes van die Rust-afhanklikhede in die kasgeheue is.

Vir Pine-berekeninge binne ’n kers kontroleer <code>npm run setup:intrabar</code> die werkerproses se looptydomgewing en laai dit indien nodig ’n geverifieerde kopie af. Die <a href="../../packaging/README.md">Windows-pakkette</a> sluit reeds die looptydomgewing in.

## Beskerm jou werkruimte

Voer jou uitlegte uit die blaaier uit, sluit die rekenaartoep en rugsteun <code>data/</code> en <code>Indicators/</code> saam. Gebruik dieselfde blaaierprofiel, gasheernaam en poort wanneer jy die rugsteun herstel. Die draagbare weergawe gebruik ook blaaierberging.

Meld die weergawe, die <code>buildId</code> indien beskikbaar, die stappe om die fout te herhaal, die verwagte resultaat en die werklike resultaat in jou foutverslag. Verwyder privaat besonderhede, tokens en skripte uit skermskote en loglêers. Moet nooit ’n databasis of installasievouer aanheg nie.

<a name="license"></a>

## Lisensie en erkennings

XA Charts word ingevolge die lisensie <a href="../../LICENSE">AGPL-3.0-or-later</a> versprei. Versprei binêre lêers saam met die ooreenstemmende bronkode en behou die <a href="../../notices/">kennisgewings van derde partye</a>. Elke verskaffer se bepalings geld vir sy markdata.

Die grafieke gebruik <a href="https://www.tradingview.com/lightweight-charts/">Lightweight Charts™ by TradingView</a>. XA Charts is onafhanklik van TradingView.

<a name="languages"></a>

## 74 Tale

<p align="center" dir="ltr"><a href="af.md" lang="af" dir="auto">Afrikaans</a> · <a href="az.md" lang="az" dir="auto">Azərbaycanca</a> · <a href="id.md" lang="id" dir="auto">Bahasa Indonesia</a> · <a href="ms.md" lang="ms" dir="auto">Bahasa Melayu</a> · <a href="bs.md" lang="bs" dir="auto">Bosanski</a> · <a href="ca.md" lang="ca" dir="auto">Català</a> · <a href="cs.md" lang="cs" dir="auto">Čeština</a> · <a href="da.md" lang="da" dir="auto">Dansk</a> · <a href="de.md" lang="de" dir="auto">Deutsch</a> · <a href="et.md" lang="et" dir="auto">Eesti</a></p>

<p align="center" dir="ltr"><a href="../../README.md" lang="en" dir="auto">English</a> · <a href="es.md" lang="es" dir="auto">Español</a> · <a href="eu.md" lang="eu" dir="auto">Euskara</a> · <a href="fil.md" lang="fil" dir="auto">Filipino</a> · <a href="fr.md" lang="fr" dir="auto">Français</a> · <a href="ga.md" lang="ga" dir="auto">Gaeilge</a> · <a href="ha.md" lang="ha" dir="auto">Hausa</a> · <a href="hr.md" lang="hr" dir="auto">Hrvatski</a> · <a href="ig.md" lang="ig" dir="auto">Igbo</a> · <a href="is.md" lang="is" dir="auto">Íslenska</a></p>

<p align="center" dir="ltr"><a href="it.md" lang="it" dir="auto">Italiano</a> · <a href="sw.md" lang="sw" dir="auto">Kiswahili</a> · <a href="ku.md" lang="ku" dir="auto">Kurdî</a> · <a href="lv.md" lang="lv" dir="auto">Latviešu</a> · <a href="lt.md" lang="lt" dir="auto">Lietuvių</a> · <a href="hu.md" lang="hu" dir="auto">Magyar</a> · <a href="nl.md" lang="nl" dir="auto">Nederlands</a> · <a href="nb.md" lang="nb" dir="auto">Norsk bokmål</a> · <a href="pl.md" lang="pl" dir="auto">Polski</a> · <a href="pt-BR.md" lang="pt-BR" dir="auto">Português (Brasil)</a></p>

<p align="center" dir="ltr"><a href="pt-PT.md" lang="pt-PT" dir="auto">Português (Portugal)</a> · <a href="ro.md" lang="ro" dir="auto">Română</a> · <a href="sq.md" lang="sq" dir="auto">Shqip</a> · <a href="sk.md" lang="sk" dir="auto">Slovenčina</a> · <a href="sl.md" lang="sl" dir="auto">Slovenščina</a> · <a href="fi.md" lang="fi" dir="auto">Suomi</a> · <a href="sv.md" lang="sv" dir="auto">Svenska</a> · <a href="vi.md" lang="vi" dir="auto">Tiếng Việt</a> · <a href="tr.md" lang="tr" dir="auto">Türkçe</a> · <a href="el.md" lang="el" dir="auto">Ελληνικά</a></p>

<p align="center" dir="ltr"><a href="be.md" lang="be" dir="auto">Беларуская</a> · <a href="bg.md" lang="bg" dir="auto">Български</a> · <a href="mk.md" lang="mk" dir="auto">Македонски</a> · <a href="mn.md" lang="mn" dir="auto">Монгол</a> · <a href="ru.md" lang="ru" dir="auto">Русский</a> · <a href="sr.md" lang="sr" dir="auto">Српски</a> · <a href="uk.md" lang="uk" dir="auto">Українська</a> · <a href="kk.md" lang="kk" dir="auto">Қазақша</a> · <a href="hy.md" lang="hy" dir="auto">Հայերեն</a> · <a href="he.md" lang="he" dir="auto">עברית</a></p>

<p align="center" dir="ltr"><a href="ur.md" lang="ur" dir="auto">اردو</a> · <a href="ar.md" lang="ar" dir="auto">العربية</a> · <a href="fa.md" lang="fa" dir="auto">فارسی</a> · <a href="ps.md" lang="ps" dir="auto">پښتو</a> · <a href="ne.md" lang="ne" dir="auto">नेपाली</a> · <a href="mr.md" lang="mr" dir="auto">मराठी</a> · <a href="hi.md" lang="hi" dir="auto">हिन्दी</a> · <a href="bn.md" lang="bn" dir="auto">বাংলা</a> · <a href="pa.md" lang="pa" dir="auto">ਪੰਜਾਬੀ</a> · <a href="gu.md" lang="gu" dir="auto">ગુજરાતી</a></p>

<p align="center" dir="ltr"><a href="ta.md" lang="ta" dir="auto">தமிழ்</a> · <a href="te.md" lang="te" dir="auto">తెలుగు</a> · <a href="kn.md" lang="kn" dir="auto">ಕನ್ನಡ</a> · <a href="ml.md" lang="ml" dir="auto">മലയാളം</a> · <a href="th.md" lang="th" dir="auto">ไทย</a> · <a href="lo.md" lang="lo" dir="auto">ລາວ</a> · <a href="my.md" lang="my" dir="auto">မြန်မာ</a> · <a href="ka.md" lang="ka" dir="auto">ქართული</a> · <a href="ko.md" lang="ko" dir="auto">한국어</a> · <a href="am.md" lang="am" dir="auto">አማርኛ</a></p>

<p align="center" dir="ltr"><a href="km.md" lang="km" dir="auto">ខ្មែរ</a> · <a href="ja.md" lang="ja" dir="auto">日本語</a> · <a href="zh-Hans.md" lang="zh-Hans" dir="auto">简体中文</a> · <a href="zh-Hant.md" lang="zh-Hant" dir="auto">繁體中文</a></p>
