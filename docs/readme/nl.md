<h1 align="center"><img src="../../src/public/xa.png" alt="" width="42" height="42" align="absmiddle"> XA Charts</h1>

<p align="center"><strong>Gratis cryptografieken en koersmeldingen voor Windows</strong><br>Vergelijk livekoersen van verschillende beurzen, bestudeer vier grafieken naast elkaar en stel koersmeldingen in die actief blijven nadat je het browsertabblad sluit.</p>

<p align="center"><a href="#market-data"><kbd>API-sleutels vereist · Nee</kbd></a> &nbsp; <a href="#market-data"><kbd>Registratie bij een beurs vereist · Nee</kbd></a> &nbsp; <a href="#market-data"><kbd>App-telemetrie · Geen</kbd></a> &nbsp; <a href="#license"><kbd>Kosten · Gratis</kbd></a></p>

<p align="center"><a href="https://xacharts.com/">xacharts.com</a> · <a href="https://github.com/xa-btc/xa-charts/releases/latest"><kbd>↓ Downloads voor Windows x64</kbd></a> · <a href="#get-started">Installatie</a> · <a href="#build-the-four-chart-view">Stapsgewijze uitleg</a> · <a href="#set-a-price-alert">Koersmeldingen</a> · <a href="#known-issues">Bekende problemen</a> · <a href="#build-from-source">Bouwen vanuit de broncode</a> · <a href="../../CHANGELOG.md">Wijzigingslogboek</a> · <a href="#languages">74 Talen</a> · <a href="../../README.md">English</a></p>

<p align="center"><a href="../../docs/workspace.png"><img src="../../docs/workspace.png" alt="Vier candlestickgrafieken met uurkaarsen voor BTC, ETH, SOL en HYPE naast een Coinbase-volglijst"></a></p>

<p align="center"><em>De schermafbeelding toont een persoonlijke bibliotheek met 2.519 indicatoren. Het Windows-pakket bevat <a href="../../Indicators/XA/">69 XA-indicatoren</a>.</em></p>

## Meer functies ontdekken

| Grafiek | Indicatoren | Markten |
| :--- | :--- | :--- |
| Chartindelingen (57) · 1×1 – 8×8 | <a href="../../Indicators/XA/">69 XA-indicatoren</a> | Vergelijk beurzen |
| Tekeningen | Volumeprofiel | Prijs alerts |
| Herhaal | Pine-editor | Gesimuleerd handelen |

- Kies <strong>Vergelijk beurzen</strong> in een USD-grafiek om de koers van dezelfde munt op verschillende beurzen te vergelijken.
- Voeg Bollinger Bands toe via <strong>Indicatoren</strong> of bekijk een script in de <strong>Pine-editor</strong>. De compatibiliteit met Pine verschilt per script.
- Oefen met <strong>Gesimuleerd handelen</strong> in je browser. Gesimuleerde orders worden nooit naar een broker gestuurd.

<strong>Kopieer .pine</strong> → <strong>Indicators/</strong> → <strong>Indicatoren</strong> → <strong>Verversen</strong>

<a name="get-started"></a>

## Aan de slag op Windows x64

Download via <a href="https://github.com/xa-btc/xa-charts/releases/latest">Downloads voor Windows</a> het installatieprogramma of het draagbare ZIP-bestand als die beschikbaar zijn. Je kunt de app ook <a href="#build-from-source">bouwen vanuit de broncode</a>. De Windows-pakketten zijn niet digitaal ondertekend. Controleer het bestand aan de hand van <code>SHA256SUMS.txt</code> voordat je het opent.

Beide Windows-pakketten bevatten Node.js. Je hoeft het niet apart te installeren.

1. Voer het installatieprogramma uit of pak het ZIP-bestand uit in een map waarin je mag schrijven. Houd <code>XA Charts.exe</code> en de bijbehorende bestanden bij elkaar.
2. Start <code>XA Charts.exe</code> één keer. Controleer de instellingen onder <strong>Datasources</strong> en kies daarna <strong>Grafiek openen</strong> als de browser niet automatisch wordt geopend. De standaard lokale poort is <code>4337</code>.
3. Open <strong>Volglijst</strong> en kies een beurs en een handelspaar, bijvoorbeeld <code>BTC-USD</code> op Coinbase.

Gebruik je XA Charts al? <a href="../../packaging/README.md#upgrade-a-workspace">Maak een back-up van je werkruimte</a> voordat je bestanden vervangt.

<a name="build-the-four-chart-view"></a>

## De weergave met vier grafieken instellen

Bewoog de koers van Bitcoin eerder dan die van Ether? Lijn de kaarsen op tijd uit om te zien welke koers het eerst veranderde.

1. Kies onder <strong>Grafiekindeling</strong> voor <code>2×2</code>. Houd alle vier de grafieken in dezelfde groep.
2. Schakel onder <strong>Synchroniseren in layout</strong> de opties <strong>Tijdsinterval</strong>, <strong>Datumbereik</strong> en <strong>Dradenkruis</strong> in. Laat <strong>Symbool</strong> uitgeschakeld zodat elke grafiek zijn eigen handelspaar behoudt.
3. Selecteer de grafieken één voor één en kies achtereenvolgens <code>BTC-USD</code>, <code>ETH-USD</code>, <code>SOL-USD</code> en <code>HYPE-USD</code> uit de Coinbase-volglijst. Je kunt elk paar vervangen door een ander beschikbaar handelspaar.
4. Kies <code>1h</code> en verplaats de kruisdraad om hetzelfde tijdstip in alle vier de grafieken te vergelijken. Kies <strong>Maak een snapshot</strong> → <strong>Bewaar lay-out PNG</strong> om een afbeelding op te slaan.

Tijdsinterval synchroniseert de duur van de candles. Datumbereik synchroniseert het zoomniveau.

<a name="set-a-price-alert"></a>

### Een koersmelding instellen

1. Kies <strong>+ Melding</strong> in de actieve grafiek. Stel <strong>Conditie</strong> in op <strong>prijs kruist niveau</strong>, voer een koers in en stel <strong>Levertijd</strong> in op <strong>Alleen alertlog</strong>.
2. Kies <strong>Alarm aanmaken</strong>. Kijk onder <strong>Waarschuwingslogboek</strong> zodra de koers boven of onder je ingestelde grens komt.

Laat de desktopapp draaien en voorkom dat je computer in de slaapstand gaat. Voor geluiden en pop-ups moet het browsertabblad open blijven. Als de gegevensfeed wordt onderbroken, kunnen er meldingen in het logboek ontbreken.

<a name="market-data"></a>

## Marktgegevens en privacy

Livegrafieken gebruiken de openbare API’s van beurzen. Je kunt koersen volgen zonder account of API-sleutel. Kies onder <strong>Datasources</strong> welke gegevensfeeds verbinding mogen maken.

XA Charts verstuurt geen gebruiksstatistieken. Gegevensleveranciers zien de aanvragen voor marktgegevens. Optionele integraties kunnen inloggegevens vereisen en meldingen sturen naar de bestemmingen die je kiest.

<a name="known-issues"></a>

## Bekende problemen

Sommige beurzen blokkeren verzoeken op basis van het land van je IP-adres. Ook storingen kunnen de gegevensstroom onderbreken. Gebruik een VPN alleen als de lokale wetgeving en de beursvoorwaarden dit toestaan.

1. <strong>XA Charts.exe</strong> → <strong>Datasources</strong> · <strong>◉ Feedstatus</strong> → <strong>Datasources</strong>
2. <strong>Markten</strong> → <strong>Zoeken site of feed</strong> → `Coinbase`
3. Beurs → **Uitschakelen**

Grafieken en meldingen ontvangen geen gegevens meer van de uitgeschakelde bron. ↩ Datasources → Uit → Beurs → **Inschakelen**

Dit is een vroege versie. Er kunnen nog onopgeloste of onbekende fouten zijn.

<a name="build-from-source"></a>

## Bouwen vanuit de broncode

Gebruik op Windows x64 een schone kopie van de broncode, apart van alle actieve installaties. Installeer Node.js 26.15.1 of hoger met npm, Python 3.12 of hoger, de stabiele versie van Rust met MSVC en Visual Studio Build Tools met C++ en de Windows SDK. Voer de volgende opdrachten in PowerShell uit vanuit de projectmap.

```powershell
npm ci
npm test
python -B scripts/build.py --no-pause
& '.\XA Charts.exe'
```

Het <a href="../../scripts/build.py">buildscript</a> controleert de afhankelijkheden, architectuur en versie voordat het uitvoerbare bestand wordt vervangen. Voeg <code>--offline</code> toe als de vastgelegde versies van de Rust-afhankelijkheden in de cache staan.

Voor Pine-berekeningen binnen een kaars controleert <code>npm run setup:intrabar</code> de runtime van het werkproces en downloadt het zo nodig een geverifieerde kopie. De <a href="../../packaging/README.md">Windows-pakketten</a> bevatten deze runtime al.

## Je werkruimte beschermen

Exporteer je lay-outs uit de browser, sluit de desktopapp en maak één back-up van <code>data/</code> en <code>Indicators/</code> samen. Gebruik bij het herstellen hetzelfde browserprofiel, dezelfde hostnaam en dezelfde poort. Ook de draagbare versie gebruikt browseropslag.

Vermeld bij een foutmelding de versie, indien beschikbaar de <code>buildId</code>, de stappen om het probleem te reproduceren, het verwachte resultaat en het werkelijke resultaat. Verwijder privégegevens, tokens en scripts uit schermafbeeldingen en logbestanden. Voeg nooit een database of installatiemap toe als bijlage.

<a name="license"></a>

## Licentie en dankwoord

XA Charts wordt uitgebracht onder de licentie <a href="../../LICENSE">AGPL-3.0-or-later</a>. Verspreid binaire bestanden samen met de bijbehorende broncode en behoud de <a href="../../notices/">kennisgevingen van derden</a>. Voor marktgegevens gelden de voorwaarden van de betreffende leverancier.

De grafieken gebruiken <a href="https://www.tradingview.com/lightweight-charts/">Lightweight Charts™ by TradingView</a>. XA Charts is onafhankelijk van TradingView.

<a name="languages"></a>

## 74 Talen

<p align="center" dir="ltr"><a href="af.md" lang="af" dir="auto">Afrikaans</a> · <a href="az.md" lang="az" dir="auto">Azərbaycanca</a> · <a href="id.md" lang="id" dir="auto">Bahasa Indonesia</a> · <a href="ms.md" lang="ms" dir="auto">Bahasa Melayu</a> · <a href="bs.md" lang="bs" dir="auto">Bosanski</a> · <a href="ca.md" lang="ca" dir="auto">Català</a> · <a href="cs.md" lang="cs" dir="auto">Čeština</a> · <a href="da.md" lang="da" dir="auto">Dansk</a> · <a href="de.md" lang="de" dir="auto">Deutsch</a> · <a href="et.md" lang="et" dir="auto">Eesti</a></p>

<p align="center" dir="ltr"><a href="../../README.md" lang="en" dir="auto">English</a> · <a href="es.md" lang="es" dir="auto">Español</a> · <a href="eu.md" lang="eu" dir="auto">Euskara</a> · <a href="fil.md" lang="fil" dir="auto">Filipino</a> · <a href="fr.md" lang="fr" dir="auto">Français</a> · <a href="ga.md" lang="ga" dir="auto">Gaeilge</a> · <a href="ha.md" lang="ha" dir="auto">Hausa</a> · <a href="hr.md" lang="hr" dir="auto">Hrvatski</a> · <a href="ig.md" lang="ig" dir="auto">Igbo</a> · <a href="is.md" lang="is" dir="auto">Íslenska</a></p>

<p align="center" dir="ltr"><a href="it.md" lang="it" dir="auto">Italiano</a> · <a href="sw.md" lang="sw" dir="auto">Kiswahili</a> · <a href="ku.md" lang="ku" dir="auto">Kurdî</a> · <a href="lv.md" lang="lv" dir="auto">Latviešu</a> · <a href="lt.md" lang="lt" dir="auto">Lietuvių</a> · <a href="hu.md" lang="hu" dir="auto">Magyar</a> · <a href="nl.md" lang="nl" dir="auto">Nederlands</a> · <a href="nb.md" lang="nb" dir="auto">Norsk bokmål</a> · <a href="pl.md" lang="pl" dir="auto">Polski</a> · <a href="pt-BR.md" lang="pt-BR" dir="auto">Português (Brasil)</a></p>

<p align="center" dir="ltr"><a href="pt-PT.md" lang="pt-PT" dir="auto">Português (Portugal)</a> · <a href="ro.md" lang="ro" dir="auto">Română</a> · <a href="sq.md" lang="sq" dir="auto">Shqip</a> · <a href="sk.md" lang="sk" dir="auto">Slovenčina</a> · <a href="sl.md" lang="sl" dir="auto">Slovenščina</a> · <a href="fi.md" lang="fi" dir="auto">Suomi</a> · <a href="sv.md" lang="sv" dir="auto">Svenska</a> · <a href="vi.md" lang="vi" dir="auto">Tiếng Việt</a> · <a href="tr.md" lang="tr" dir="auto">Türkçe</a> · <a href="el.md" lang="el" dir="auto">Ελληνικά</a></p>

<p align="center" dir="ltr"><a href="be.md" lang="be" dir="auto">Беларуская</a> · <a href="bg.md" lang="bg" dir="auto">Български</a> · <a href="mk.md" lang="mk" dir="auto">Македонски</a> · <a href="mn.md" lang="mn" dir="auto">Монгол</a> · <a href="ru.md" lang="ru" dir="auto">Русский</a> · <a href="sr.md" lang="sr" dir="auto">Српски</a> · <a href="uk.md" lang="uk" dir="auto">Українська</a> · <a href="kk.md" lang="kk" dir="auto">Қазақша</a> · <a href="hy.md" lang="hy" dir="auto">Հայերեն</a> · <a href="he.md" lang="he" dir="auto">עברית</a></p>

<p align="center" dir="ltr"><a href="ur.md" lang="ur" dir="auto">اردو</a> · <a href="ar.md" lang="ar" dir="auto">العربية</a> · <a href="fa.md" lang="fa" dir="auto">فارسی</a> · <a href="ps.md" lang="ps" dir="auto">پښتو</a> · <a href="ne.md" lang="ne" dir="auto">नेपाली</a> · <a href="mr.md" lang="mr" dir="auto">मराठी</a> · <a href="hi.md" lang="hi" dir="auto">हिन्दी</a> · <a href="bn.md" lang="bn" dir="auto">বাংলা</a> · <a href="pa.md" lang="pa" dir="auto">ਪੰਜਾਬੀ</a> · <a href="gu.md" lang="gu" dir="auto">ગુજરાતી</a></p>

<p align="center" dir="ltr"><a href="ta.md" lang="ta" dir="auto">தமிழ்</a> · <a href="te.md" lang="te" dir="auto">తెలుగు</a> · <a href="kn.md" lang="kn" dir="auto">ಕನ್ನಡ</a> · <a href="ml.md" lang="ml" dir="auto">മലയാളം</a> · <a href="th.md" lang="th" dir="auto">ไทย</a> · <a href="lo.md" lang="lo" dir="auto">ລາວ</a> · <a href="my.md" lang="my" dir="auto">မြန်မာ</a> · <a href="ka.md" lang="ka" dir="auto">ქართული</a> · <a href="ko.md" lang="ko" dir="auto">한국어</a> · <a href="am.md" lang="am" dir="auto">አማርኛ</a></p>

<p align="center" dir="ltr"><a href="km.md" lang="km" dir="auto">ខ្មែរ</a> · <a href="ja.md" lang="ja" dir="auto">日本語</a> · <a href="zh-Hans.md" lang="zh-Hans" dir="auto">简体中文</a> · <a href="zh-Hant.md" lang="zh-Hant" dir="auto">繁體中文</a></p>
