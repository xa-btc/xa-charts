<h1 align="center"><img src="../../src/public/xa.png" alt="" width="42" height="42" align="absmiddle"> XA Charts</h1>

<p align="center"><strong>Gratis kursgrafer og alarmer for kryptovaluta til Windows</strong><br>Sammenlign kurser i realtid på tværs af børser, undersøg fire grafer side om side, og opret alarmer, der fortsat er aktive, når du lukker browserfanen.</p>

<p align="center"><a href="#market-data"><kbd>Kræver API-nøgler · Nej</kbd></a> &nbsp; <a href="#market-data"><kbd>Kræver registrering på en børs · Nej</kbd></a> &nbsp; <a href="#market-data"><kbd>Telemetri fra appen · Ingen</kbd></a> &nbsp; <a href="#license"><kbd>Pris · Gratis</kbd></a></p>

<p align="center"><a href="https://xacharts.com/">xacharts.com</a> · <a href="https://github.com/xa-btc/xa-charts/releases/latest"><kbd>↓ Downloads til Windows x64</kbd></a> · <a href="#get-started">Opsætning</a> · <a href="#build-the-four-chart-view">Trin for trin</a> · <a href="#set-a-price-alert">Kursalarmer</a> · <a href="#known-issues">Kendte problemer</a> · <a href="#build-from-source">Byg fra kildekoden</a> · <a href="../../CHANGELOG.md">Ændringslog</a> · <a href="#languages">74 Sprog</a> · <a href="../../README.md">English</a></p>

<p align="center"><a href="../../docs/workspace.png"><img src="../../docs/workspace.png" alt="Fire grafer med timelys for BTC, ETH, SOL og HYPE ved siden af en overvågningsliste fra Coinbase"></a></p>

<p align="center"><em>Skærmbilledet viser et personligt bibliotek med 2.519 indikatorer. Windows-pakken indeholder <a href="../../Indicators/XA/">69 XA-indikatorer</a>.</em></p>

## Flere muligheder at udforske

| Diagram | Indikatorer | Markeder |
| :--- | :--- | :--- |
| Chartlayouts (57) · 1×1 – 8×8 | <a href="../../Indicators/XA/">69 XA-indikatorer</a> | Sammenlign børs |
| Tegninger | Volumen profil | Pris advarsler |
| Afspilning | Pine-editor | Simuleret handel |

- Vælg <strong>Sammenlign børs</strong> på en graf i USD for at sammenligne kursen på det samme aktiv på tværs af børser.
- Tilføj Bollinger-bånd fra <strong>Indikatorer</strong>, eller gennemgå et script i <strong>Pine-editor</strong>. Understøttelsen af Pine varierer fra script til script.
- Øv dig med <strong>Simuleret handel</strong> i browseren. Simulerede ordrer sendes aldrig til en mægler.

<strong>Kopier .pine</strong> → <strong>Indicators/</strong> → <strong>Indikatorer</strong> → <strong>Opdater</strong>

<a name="get-started"></a>

## Kom i gang på Windows x64

Vælg et installationsprogram eller en ZIP-fil med den portable version fra <a href="https://github.com/xa-btc/xa-charts/releases/latest">Downloads til Windows</a>, hvis de er tilgængelige, eller <a href="#build-from-source">byg fra kildekoden</a>. Windows-pakkerne er ikke digitalt signeret. Kontrollér filen ved hjælp af <code>SHA256SUMS.txt</code>, før du åbner den.

Begge Windows-pakker indeholder Node.js. Du behøver ikke installere det separat.

1. Kør installationsprogrammet, eller pak ZIP-filen ud i en mappe, du har skriveadgang til. Behold <code>XA Charts.exe</code> sammen med de tilhørende filer.
2. Start <code>XA Charts.exe</code> én gang. Gennemgå <strong>Datakilder</strong>, og vælg derefter <strong>Åbn graf</strong>, hvis browseren ikke åbner automatisk. Den lokale standardport er <code>4337</code>.
3. Åbn <strong>Overvågningsliste</strong>, og vælg en børs og et handelspar, f.eks. <code>BTC-USD</code> på Coinbase.

Bruger du allerede XA Charts? <a href="../../packaging/README.md#upgrade-a-workspace">Sikkerhedskopiér dit arbejdsområde</a>, før du erstatter filer.

<a name="build-the-four-chart-view"></a>

## Genskab visningen med fire grafer

Ændrede kursen på Bitcoin sig før kursen på Ether? Justér graferne, så lysene flugter, og se, hvilken kurs der ændrede sig først.

1. Vælg <code>2×2</code> under <strong>Diagramlayout</strong>. Hold alle fire grafer i samme gruppe.
2. Slå <strong>Tidsinterval</strong>, <strong>Datoområde</strong> og <strong>Korslinje</strong> til under <strong>Synkroniser i layout</strong>. Lad <strong>Symbol</strong> være slået fra, så hver graf beholder sit eget handelspar.
3. Vælg graferne én ad gangen, og vælg henholdsvis <code>BTC-USD</code>, <code>ETH-USD</code>, <code>SOL-USD</code> og <code>HYPE-USD</code> fra overvågningslisten på Coinbase. Du kan erstatte dem med andre tilgængelige handelspar.
4. Vælg <code>1h</code>, og flyt krydsmarkøren for at sammenligne samme tidspunkt på alle fire grafer. Vælg <strong>Tag et skærmbillede</strong> → <strong>Gem layout som PNG</strong> for at gemme et billede.

Tidsinterval synkroniserer lysenes varighed. Datoområde synkroniserer zoom.

<a name="set-a-price-alert"></a>

### Opret en kursalarm

1. Vælg <strong>+ Advarsel</strong> på den aktive graf. Sæt <strong>Betingelse</strong> til <strong>prisen krydser niveauet</strong>, angiv en kurs, og sæt <strong>Levering</strong> til <strong>Advarsel kun i log</strong>.
2. Vælg <strong>Opret advarsel</strong>. Se i <strong>Alarmlog</strong>, når kursen krydser det valgte niveau.

Lad skrivebordsappen køre, og sørg for, at computeren ikke går i slumretilstand. Lyde og pop op-vinduer kræver en åben browserfane. Afbrydelser i datastrømmen kan give huller i alarmloggen.

<a name="market-data"></a>

## Markedsdata og privatliv

Graferne bruger børsernes offentlige API’er til at vise kurser i realtid. Du kan følge kurserne uden en konto eller API-nøgle. Vælg i <strong>Datakilder</strong>, hvilke datakilder der må oprette forbindelse.

XA Charts sender ingen brugsstatistik. Dataleverandørerne kan se forespørgsler om markedsdata. Valgfrie integrationer kan kræve loginoplysninger og sende alarmer til de destinationer, du vælger.

<a name="known-issues"></a>

## Kendte problemer

Nogle børser blokerer forespørgsler ud fra IP-adressens land. Der kan også være driftsstop. Brug kun VPN, hvis lokal lovgivning og børsens vilkår tillader det.

1. <strong>XA Charts.exe</strong> → <strong>Datakilder</strong> · <strong>◉ Datakildens status</strong> → <strong>Datakilder</strong>
2. <strong>Markeder</strong> → <strong>Søg site eller feed</strong> → `Coinbase`
3. Børs → **Deaktivér**

Grafer og alarmer modtager ikke længere data fra den deaktiverede kilde. ↩ Datakilder → Fra → Børs → **Aktivér**

Dette er en tidlig udgave. Der kan være uløste eller endnu ukendte fejl.

<a name="build-from-source"></a>

## Byg fra kildekoden

Brug en ren arbejdskopi af kildekoden på Windows x64, og hold den adskilt fra alle kørende installationer. Installér Node.js 26.15.1+ med npm, Python 3.12+, den stabile version af Rust med MSVC samt Visual Studio Build Tools med C++ og Windows SDK. Kør disse kommandoer i PowerShell fra projektmappen.

```powershell
npm ci
npm test
python -B scripts/build.py --no-pause
& '.\XA Charts.exe'
```

Dette <a href="../../scripts/build.py">buildscript</a> kontrollerer afhængigheder, arkitektur og version, før det erstatter den eksekverbare fil. Tilføj <code>--offline</code>, hvis de låste versioner af Rust-afhængighederne findes i cachen.

Til Pine-beregninger inden for samme kursstolpe kontrollerer <code>npm run setup:intrabar</code> arbejdsprocessens kørselsmiljø og henter om nødvendigt en verificeret kopi. Miljøet er allerede inkluderet i <a href="../../packaging/README.md">Windows-pakkerne</a>.

## Beskyt dit arbejdsområde

Eksportér dine layout fra browseren, luk skrivebordsappen, og sikkerhedskopiér <code>data/</code> og <code>Indicators/</code> samlet. Brug samme browserprofil, værtsnavn og port ved gendannelse. Den portable version bruger også browserens lager.

Når du rapporterer en fejl, skal du angive versionen, <code>buildId</code>, hvis det er tilgængeligt, trinene til at genskabe fejlen samt det forventede og det faktiske resultat. Fjern private oplysninger, tokens og scripts fra skærmbilleder og logfiler. Vedhæft aldrig en database eller en installationsmappe.

<a name="license"></a>

## Licens og kreditering

XA Charts er licenseret under <a href="../../LICENSE">AGPL-3.0-or-later</a>. Distribuér binære filer sammen med den tilhørende kildekode, og bevar <a href="../../notices/">meddelelser fra tredjeparter</a>. Hver leverandørs vilkår gælder for dennes markedsdata.

Graferne bruger <a href="https://www.tradingview.com/lightweight-charts/">Lightweight Charts™ by TradingView</a>. XA Charts er uafhængigt af TradingView.

<a name="languages"></a>

## 74 Sprog

<p align="center" dir="ltr"><a href="af.md" lang="af" dir="auto">Afrikaans</a> · <a href="az.md" lang="az" dir="auto">Azərbaycanca</a> · <a href="id.md" lang="id" dir="auto">Bahasa Indonesia</a> · <a href="ms.md" lang="ms" dir="auto">Bahasa Melayu</a> · <a href="bs.md" lang="bs" dir="auto">Bosanski</a> · <a href="ca.md" lang="ca" dir="auto">Català</a> · <a href="cs.md" lang="cs" dir="auto">Čeština</a> · <a href="da.md" lang="da" dir="auto">Dansk</a> · <a href="de.md" lang="de" dir="auto">Deutsch</a> · <a href="et.md" lang="et" dir="auto">Eesti</a></p>

<p align="center" dir="ltr"><a href="../../README.md" lang="en" dir="auto">English</a> · <a href="es.md" lang="es" dir="auto">Español</a> · <a href="eu.md" lang="eu" dir="auto">Euskara</a> · <a href="fil.md" lang="fil" dir="auto">Filipino</a> · <a href="fr.md" lang="fr" dir="auto">Français</a> · <a href="ga.md" lang="ga" dir="auto">Gaeilge</a> · <a href="ha.md" lang="ha" dir="auto">Hausa</a> · <a href="hr.md" lang="hr" dir="auto">Hrvatski</a> · <a href="ig.md" lang="ig" dir="auto">Igbo</a> · <a href="is.md" lang="is" dir="auto">Íslenska</a></p>

<p align="center" dir="ltr"><a href="it.md" lang="it" dir="auto">Italiano</a> · <a href="sw.md" lang="sw" dir="auto">Kiswahili</a> · <a href="ku.md" lang="ku" dir="auto">Kurdî</a> · <a href="lv.md" lang="lv" dir="auto">Latviešu</a> · <a href="lt.md" lang="lt" dir="auto">Lietuvių</a> · <a href="hu.md" lang="hu" dir="auto">Magyar</a> · <a href="nl.md" lang="nl" dir="auto">Nederlands</a> · <a href="nb.md" lang="nb" dir="auto">Norsk bokmål</a> · <a href="pl.md" lang="pl" dir="auto">Polski</a> · <a href="pt-BR.md" lang="pt-BR" dir="auto">Português (Brasil)</a></p>

<p align="center" dir="ltr"><a href="pt-PT.md" lang="pt-PT" dir="auto">Português (Portugal)</a> · <a href="ro.md" lang="ro" dir="auto">Română</a> · <a href="sq.md" lang="sq" dir="auto">Shqip</a> · <a href="sk.md" lang="sk" dir="auto">Slovenčina</a> · <a href="sl.md" lang="sl" dir="auto">Slovenščina</a> · <a href="fi.md" lang="fi" dir="auto">Suomi</a> · <a href="sv.md" lang="sv" dir="auto">Svenska</a> · <a href="vi.md" lang="vi" dir="auto">Tiếng Việt</a> · <a href="tr.md" lang="tr" dir="auto">Türkçe</a> · <a href="el.md" lang="el" dir="auto">Ελληνικά</a></p>

<p align="center" dir="ltr"><a href="be.md" lang="be" dir="auto">Беларуская</a> · <a href="bg.md" lang="bg" dir="auto">Български</a> · <a href="mk.md" lang="mk" dir="auto">Македонски</a> · <a href="mn.md" lang="mn" dir="auto">Монгол</a> · <a href="ru.md" lang="ru" dir="auto">Русский</a> · <a href="sr.md" lang="sr" dir="auto">Српски</a> · <a href="uk.md" lang="uk" dir="auto">Українська</a> · <a href="kk.md" lang="kk" dir="auto">Қазақша</a> · <a href="hy.md" lang="hy" dir="auto">Հայերեն</a> · <a href="he.md" lang="he" dir="auto">עברית</a></p>

<p align="center" dir="ltr"><a href="ur.md" lang="ur" dir="auto">اردو</a> · <a href="ar.md" lang="ar" dir="auto">العربية</a> · <a href="fa.md" lang="fa" dir="auto">فارسی</a> · <a href="ps.md" lang="ps" dir="auto">پښتو</a> · <a href="ne.md" lang="ne" dir="auto">नेपाली</a> · <a href="mr.md" lang="mr" dir="auto">मराठी</a> · <a href="hi.md" lang="hi" dir="auto">हिन्दी</a> · <a href="bn.md" lang="bn" dir="auto">বাংলা</a> · <a href="pa.md" lang="pa" dir="auto">ਪੰਜਾਬੀ</a> · <a href="gu.md" lang="gu" dir="auto">ગુજરાતી</a></p>

<p align="center" dir="ltr"><a href="ta.md" lang="ta" dir="auto">தமிழ்</a> · <a href="te.md" lang="te" dir="auto">తెలుగు</a> · <a href="kn.md" lang="kn" dir="auto">ಕನ್ನಡ</a> · <a href="ml.md" lang="ml" dir="auto">മലയാളം</a> · <a href="th.md" lang="th" dir="auto">ไทย</a> · <a href="lo.md" lang="lo" dir="auto">ລາວ</a> · <a href="my.md" lang="my" dir="auto">မြန်မာ</a> · <a href="ka.md" lang="ka" dir="auto">ქართული</a> · <a href="ko.md" lang="ko" dir="auto">한국어</a> · <a href="am.md" lang="am" dir="auto">አማርኛ</a></p>

<p align="center" dir="ltr"><a href="km.md" lang="km" dir="auto">ខ្មែរ</a> · <a href="ja.md" lang="ja" dir="auto">日本語</a> · <a href="zh-Hans.md" lang="zh-Hans" dir="auto">简体中文</a> · <a href="zh-Hant.md" lang="zh-Hant" dir="auto">繁體中文</a></p>
