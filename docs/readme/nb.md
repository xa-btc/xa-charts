<h1 align="center"><img src="../../src/public/xa.png" alt="" width="42" height="42" align="absmiddle"> XA Charts</h1>

<p align="center"><strong>Gratis kursgrafer og varsler for kryptovaluta for Windows</strong><br>Sammenlign sanntidskurser på tvers av børser, studer fire grafer side om side og sett opp varsler som fortsatt er aktive etter at du lukker nettleserfanen.</p>

<p align="center"><a href="#market-data"><kbd>Krever API-nøkler · Nei</kbd></a> &nbsp; <a href="#market-data"><kbd>Krever registrering på en børs · Nei</kbd></a> &nbsp; <a href="#market-data"><kbd>Telemetri fra appen · Ingen</kbd></a> &nbsp; <a href="#license"><kbd>Pris · Gratis</kbd></a></p>

<p align="center"><a href="https://xacharts.com/">xacharts.com</a> · <a href="https://github.com/xa-btc/xa-charts/releases/latest"><kbd>↓ Nedlastinger for Windows x64</kbd></a> · <a href="#get-started">Oppsett</a> · <a href="#build-the-four-chart-view">Trinn for trinn</a> · <a href="#set-a-price-alert">Kursvarsler</a> · <a href="#known-issues">Kjente problemer</a> · <a href="#build-from-source">Bygg fra kildekoden</a> · <a href="../../CHANGELOG.md">Endringslogg</a> · <a href="#languages">74 Språk</a> · <a href="../../README.md">English</a></p>

<p align="center"><a href="../../docs/workspace.png"><img src="../../docs/workspace.png" alt="Fire grafer med timeslys for BTC, ETH, SOL og HYPE ved siden av en overvåkingsliste fra Coinbase"></a></p>

<p align="center"><em>Skjermbildet viser et personlig bibliotek med 2 519 indikatorer. Windows-pakken inneholder <a href="../../Indicators/XA/">69 XA-indikatorer</a>.</em></p>

## Flere muligheter å utforske

| Diagram | Indikatorer | Markeder |
| :--- | :--- | :--- |
| Leggings (57) · 1×1 – 8×8 | <a href="../../Indicators/XA/">69 XA-indikatorer</a> | Jør børsene |
| Tegninger | Volumprofil | Kurs varslinger |
| Avspilling | Pine-redigering | Simulert handel |

- Velg <strong>Jør børsene</strong> i en graf i USD for å sammenligne kursen på samme eiendel på ulike børser.
- Legg til Bollinger-bånd fra <strong>Indikatorer</strong> eller undersøk et skript i <strong>Pine-redigering</strong>. Støtten for Pine varierer fra skript til skript.
- Øv deg med <strong>Simulert handel</strong> i nettleseren. Simulerte ordrer sendes aldri til en megler.

<strong>Kopier .pine</strong> → <strong>Indicators/</strong> → <strong>Indikatorer</strong> → <strong>Oppdater</strong>

<a name="get-started"></a>

## Kom i gang med Windows x64

Velg et installasjonsprogram eller en ZIP-fil med den portable versjonen fra <a href="https://github.com/xa-btc/xa-charts/releases/latest">Nedlastinger for Windows</a> når de er tilgjengelige, eller <a href="#build-from-source">bygg fra kildekoden</a>. Windows-pakkene er usignerte. Kontroller filen mot <code>SHA256SUMS.txt</code> før du åpner den.

Begge Windows-pakkene inneholder Node.js. Du trenger ikke å installere det separat.

1. Kjør installasjonsprogrammet eller pakk ut ZIP-filen i en mappe du har skrivetilgang til. Behold <code>XA Charts.exe</code> sammen med de tilhørende filene.
2. Start <code>XA Charts.exe</code> én gang. Gå gjennom <strong>Datakilder</strong> og velg deretter <strong>Åpne graf</strong> hvis nettleseren ikke åpnes automatisk. Standard lokal port er <code>4337</code>.
3. Åpne <strong>Overvåkingsliste</strong> og velg en børs og et handelspar, for eksempel <code>BTC-USD</code> på Coinbase.

Bruker du allerede XA Charts? <a href="../../packaging/README.md#upgrade-a-workspace">Ta sikkerhetskopi av arbeidsområdet</a> før du erstatter filer.

<a name="build-the-four-chart-view"></a>

## Gjenskap visningen med fire grafer

Endret Bitcoin-kursen seg før Ether-kursen? Still lysene på linje for å se hvilken kurs som endret seg først.

1. Velg <code>2×2</code> under <strong>Leggings</strong>. Hold alle fire grafene i samme gruppe.
2. Slå på <strong>Tidsintervall</strong>, <strong>Datoområde</strong> og <strong>Korslinje</strong> under <strong>Synkroniser i layout</strong>. La <strong>Symbol</strong> være avslått slik at hver graf beholder sitt eget handelspar.
3. Velg én graf om gangen og velg henholdsvis <code>BTC-USD</code>, <code>ETH-USD</code>, <code>SOL-USD</code> og <code>HYPE-USD</code> fra overvåkingslisten for Coinbase. Du kan bytte dem ut med andre tilgjengelige handelspar.
4. Velg <code>1h</code> og flytt trådkorset for å sammenligne samme tidspunkt i alle fire grafene. Velg <strong>Ta et bilde</strong> → <strong>Lagre layout PNG</strong> for å lagre et bilde.

Tidsintervall synkroniserer varigheten på lysene. Datoområde synkroniserer zoomnivået.

<a name="set-a-price-alert"></a>

### Opprett et kursvarsel

1. Velg <strong>+ Varsel</strong> i den aktive grafen. Sett <strong>Vilkår</strong> til <strong>prisen krysser nivået</strong>, oppgi en kurs og sett <strong>Leveranse</strong> til <strong>Varsellog kun</strong>.
2. Velg <strong>Opprett varsel</strong>. Se i <strong>Varsellogg</strong> når kursen krysser nivået du har angitt.

La skrivebordsappen kjøre og sørg for at datamaskinen ikke går i hvilemodus. Lyder og sprettoppvinduer krever en åpen nettleserfane. Avbrudd i datastrømmen kan føre til hull i varselloggen.

<a name="market-data"></a>

## Markedsdata og personvern

Grafene bruker børsenes offentlige API-er til å vise sanntidskurser. Du kan følge kursene uten konto eller API-nøkkel. Under <strong>Datakilder</strong> velger du hvilke datakilder som kan koble seg til.

XA Charts sender ingen bruksstatistikk. Dataleverandørene ser forespørsler om markedsdata. Valgfrie integrasjoner kan kreve påloggingsopplysninger og sende varsler til mottakerne du velger.

<a name="known-issues"></a>

## Kjente problemer

Noen børser blokkerer forespørsler ut fra landet til IP-adressen. Tjenesten kan også ha driftsavbrudd. Bruk VPN bare hvis lokale lover og børsens vilkår tillater det.

1. <strong>XA Charts.exe</strong> → <strong>Datakilder</strong> · <strong>◉ Status for datastrøm</strong> → <strong>Datakilder</strong>
2. <strong>Markeder</strong> → <strong>Søk etter nettsted eller feed</strong> → `Coinbase`
3. Børs → **Deaktiver**

Diagrammer og varsler får ikke lenger data fra den deaktiverte kilden. ↩ Datakilder → Av → Børs → **Aktiver**

Dette er en tidlig versjon. Det kan fortsatt finnes uløste eller uoppdagede feil.

<a name="build-from-source"></a>

## Bygg fra kildekoden

Bruk en ren arbeidskopi av kildekoden på Windows x64, adskilt fra alle installasjoner som er i bruk. Installer Node.js 26.15.1+ med npm, Python 3.12+, stabil Rust med MSVC og Visual Studio Build Tools med C++ og Windows SDK. Kjør disse kommandoene i PowerShell fra prosjektmappen.

```powershell
npm ci
npm test
python -B scripts/build.py --no-pause
& '.\XA Charts.exe'
```

Dette <a href="../../scripts/build.py">byggeskriptet</a> kontrollerer avhengigheter, arkitektur og versjon før det erstatter den kjørbare filen. Legg til <code>--offline</code> hvis de låste versjonene av Rust-avhengighetene ligger i hurtigbufferen.

For Pine-beregninger innenfor samme kursstolpe kontrollerer <code>npm run setup:intrabar</code> kjøremiljøet til arbeidsprosessen og laster ned en verifisert kopi ved behov. Kjøremiljøet følger allerede med i <a href="../../packaging/README.md">Windows-pakkene</a>.

## Beskytt arbeidsområdet

Eksporter oppsettene fra nettleseren, lukk skrivebordsappen og sikkerhetskopier <code>data/</code> og <code>Indicators/</code> samlet. Bruk samme nettleserprofil, vertsnavn og port ved gjenoppretting. Den portable versjonen bruker også nettleserens lagringsplass.

Når du rapporterer en feil, oppgir du versjonen, <code>buildId</code> hvis tilgjengelig, fremgangsmåten for å gjenskape feilen samt forventet og faktisk resultat. Fjern private opplysninger, tokener og skript fra skjermbilder og logger. Legg aldri ved en database eller en installasjonsmappe.

<a name="license"></a>

## Lisens og kreditering

XA Charts er lisensiert under <a href="../../LICENSE">AGPL-3.0-or-later</a>. Distribuer binærfiler sammen med den tilhørende kildekoden og behold <a href="../../notices/">merknader fra tredjeparter</a>. Vilkårene til hver leverandør gjelder for leverandørens markedsdata.

Grafene bruker <a href="https://www.tradingview.com/lightweight-charts/">Lightweight Charts™ by TradingView</a>. XA Charts er uavhengig av TradingView.

<a name="languages"></a>

## 74 Språk

<p align="center" dir="ltr"><a href="af.md" lang="af" dir="auto">Afrikaans</a> · <a href="az.md" lang="az" dir="auto">Azərbaycanca</a> · <a href="id.md" lang="id" dir="auto">Bahasa Indonesia</a> · <a href="ms.md" lang="ms" dir="auto">Bahasa Melayu</a> · <a href="bs.md" lang="bs" dir="auto">Bosanski</a> · <a href="ca.md" lang="ca" dir="auto">Català</a> · <a href="cs.md" lang="cs" dir="auto">Čeština</a> · <a href="da.md" lang="da" dir="auto">Dansk</a> · <a href="de.md" lang="de" dir="auto">Deutsch</a> · <a href="et.md" lang="et" dir="auto">Eesti</a></p>

<p align="center" dir="ltr"><a href="../../README.md" lang="en" dir="auto">English</a> · <a href="es.md" lang="es" dir="auto">Español</a> · <a href="eu.md" lang="eu" dir="auto">Euskara</a> · <a href="fil.md" lang="fil" dir="auto">Filipino</a> · <a href="fr.md" lang="fr" dir="auto">Français</a> · <a href="ga.md" lang="ga" dir="auto">Gaeilge</a> · <a href="ha.md" lang="ha" dir="auto">Hausa</a> · <a href="hr.md" lang="hr" dir="auto">Hrvatski</a> · <a href="ig.md" lang="ig" dir="auto">Igbo</a> · <a href="is.md" lang="is" dir="auto">Íslenska</a></p>

<p align="center" dir="ltr"><a href="it.md" lang="it" dir="auto">Italiano</a> · <a href="sw.md" lang="sw" dir="auto">Kiswahili</a> · <a href="ku.md" lang="ku" dir="auto">Kurdî</a> · <a href="lv.md" lang="lv" dir="auto">Latviešu</a> · <a href="lt.md" lang="lt" dir="auto">Lietuvių</a> · <a href="hu.md" lang="hu" dir="auto">Magyar</a> · <a href="nl.md" lang="nl" dir="auto">Nederlands</a> · <a href="nb.md" lang="nb" dir="auto">Norsk bokmål</a> · <a href="pl.md" lang="pl" dir="auto">Polski</a> · <a href="pt-BR.md" lang="pt-BR" dir="auto">Português (Brasil)</a></p>

<p align="center" dir="ltr"><a href="pt-PT.md" lang="pt-PT" dir="auto">Português (Portugal)</a> · <a href="ro.md" lang="ro" dir="auto">Română</a> · <a href="sq.md" lang="sq" dir="auto">Shqip</a> · <a href="sk.md" lang="sk" dir="auto">Slovenčina</a> · <a href="sl.md" lang="sl" dir="auto">Slovenščina</a> · <a href="fi.md" lang="fi" dir="auto">Suomi</a> · <a href="sv.md" lang="sv" dir="auto">Svenska</a> · <a href="vi.md" lang="vi" dir="auto">Tiếng Việt</a> · <a href="tr.md" lang="tr" dir="auto">Türkçe</a> · <a href="el.md" lang="el" dir="auto">Ελληνικά</a></p>

<p align="center" dir="ltr"><a href="be.md" lang="be" dir="auto">Беларуская</a> · <a href="bg.md" lang="bg" dir="auto">Български</a> · <a href="mk.md" lang="mk" dir="auto">Македонски</a> · <a href="mn.md" lang="mn" dir="auto">Монгол</a> · <a href="ru.md" lang="ru" dir="auto">Русский</a> · <a href="sr.md" lang="sr" dir="auto">Српски</a> · <a href="uk.md" lang="uk" dir="auto">Українська</a> · <a href="kk.md" lang="kk" dir="auto">Қазақша</a> · <a href="hy.md" lang="hy" dir="auto">Հայերեն</a> · <a href="he.md" lang="he" dir="auto">עברית</a></p>

<p align="center" dir="ltr"><a href="ur.md" lang="ur" dir="auto">اردو</a> · <a href="ar.md" lang="ar" dir="auto">العربية</a> · <a href="fa.md" lang="fa" dir="auto">فارسی</a> · <a href="ps.md" lang="ps" dir="auto">پښتو</a> · <a href="ne.md" lang="ne" dir="auto">नेपाली</a> · <a href="mr.md" lang="mr" dir="auto">मराठी</a> · <a href="hi.md" lang="hi" dir="auto">हिन्दी</a> · <a href="bn.md" lang="bn" dir="auto">বাংলা</a> · <a href="pa.md" lang="pa" dir="auto">ਪੰਜਾਬੀ</a> · <a href="gu.md" lang="gu" dir="auto">ગુજરાતી</a></p>

<p align="center" dir="ltr"><a href="ta.md" lang="ta" dir="auto">தமிழ்</a> · <a href="te.md" lang="te" dir="auto">తెలుగు</a> · <a href="kn.md" lang="kn" dir="auto">ಕನ್ನಡ</a> · <a href="ml.md" lang="ml" dir="auto">മലയാളം</a> · <a href="th.md" lang="th" dir="auto">ไทย</a> · <a href="lo.md" lang="lo" dir="auto">ລາວ</a> · <a href="my.md" lang="my" dir="auto">မြန်မာ</a> · <a href="ka.md" lang="ka" dir="auto">ქართული</a> · <a href="ko.md" lang="ko" dir="auto">한국어</a> · <a href="am.md" lang="am" dir="auto">አማርኛ</a></p>

<p align="center" dir="ltr"><a href="km.md" lang="km" dir="auto">ខ្មែរ</a> · <a href="ja.md" lang="ja" dir="auto">日本語</a> · <a href="zh-Hans.md" lang="zh-Hans" dir="auto">简体中文</a> · <a href="zh-Hant.md" lang="zh-Hant" dir="auto">繁體中文</a></p>
