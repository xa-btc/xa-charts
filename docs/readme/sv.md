<h1 align="center"><img src="../../src/public/xa.png" alt="" width="42" height="42" align="absmiddle"> XA Charts</h1>

<p align="center"><strong>Gratis kryptodiagram och kurslarm för Windows</strong><br>Jämför kurser i realtid på olika börser, studera fyra diagram sida vid sida och ställ in larm som fortsätter att fungera när du har stängt webbläsarfliken.</p>

<p align="center"><a href="#market-data"><kbd>Kräver API-nycklar · Nej</kbd></a> &nbsp; <a href="#market-data"><kbd>Kräver registrering på en börs · Nej</kbd></a> &nbsp; <a href="#market-data"><kbd>Telemetri från appen · Ingen</kbd></a> &nbsp; <a href="#license"><kbd>Pris · Gratis</kbd></a></p>

<p align="center"><a href="https://xacharts.com/">xacharts.com</a> · <a href="https://github.com/xa-btc/xa-charts/releases/latest"><kbd>↓ Hämtningar för Windows x64</kbd></a> · <a href="#get-started">Konfiguration</a> · <a href="#build-the-four-chart-view">Steg för steg</a> · <a href="#set-a-price-alert">Kurslarm</a> · <a href="#known-issues">Kända problem</a> · <a href="#build-from-source">Bygg från källkoden</a> · <a href="../../CHANGELOG.md">Ändringslogg</a> · <a href="#languages">74 Språk</a> · <a href="../../README.md">English</a></p>

<p align="center"><a href="../../docs/workspace.png"><img src="../../docs/workspace.png" alt="Fyra ljusstakediagram med en timme per ljusstake för BTC, ETH, SOL och HYPE bredvid en bevakningslista från Coinbase"></a></p>

<p align="center"><em>Skärmbilden visar ett personligt bibliotek med 2 519 indikatorer. Windows-paketet innehåller <a href="../../Indicators/XA/">69 XA-indikatorer</a>.</em></p>

## Mer att utforska

| Diagram | Indikatorer | Marknader |
| :--- | :--- | :--- |
| Layouter (57) · 1×1 – 8×8 | <a href="../../Indicators/XA/">69 XA-indikatorer</a> | Jämför exchanger |
| Teckningar | Volymprofil | Prisvarningar |
| Återspelning | Pine-redigerare | Simulerad handel |

- Välj <strong>Jämför exchanger</strong> i ett diagram i USD för att jämföra kursen för samma tillgång på olika börser.
- Lägg till Bollingerband från <strong>Indikatorer</strong> eller granska ett skript i <strong>Pine-redigerare</strong>. Stödet för Pine varierar mellan skript.
- Öva med <strong>Simulerad handel</strong> i webbläsaren. Simulerade order skickas aldrig till en mäklare.

<strong>Kopiera .pine</strong> → <strong>Indicators/</strong> → <strong>Indikatorer</strong> → <strong>Uppdatera</strong>

<a name="get-started"></a>

## Kom igång med Windows x64

Välj ett installationsprogram eller en ZIP-fil med den portabla versionen från <a href="https://github.com/xa-btc/xa-charts/releases/latest">Hämtningar för Windows</a> när de finns tillgängliga, eller <a href="#build-from-source">bygg från källkoden</a>. Windows-paketen är osignerade. Kontrollera filen mot <code>SHA256SUMS.txt</code> innan du öppnar den.

Båda Windows-paketen innehåller Node.js. Du behöver inte installera det separat.

1. Kör installationsprogrammet eller packa upp ZIP-filen i en mapp där du har skrivbehörighet. Låt <code>XA Charts.exe</code> ligga kvar tillsammans med tillhörande filer.
2. Starta <code>XA Charts.exe</code> en gång. Gå igenom <strong>Datakällor</strong> och välj sedan <strong>Öppna chart</strong> om webbläsaren inte öppnas automatiskt. Den lokala standardporten är <code>4337</code>.
3. Öppna <strong>Bevakningslista</strong> och välj en börs och ett handelspar, till exempel <code>BTC-USD</code> på Coinbase.

Använder du redan XA Charts? <a href="../../packaging/README.md#upgrade-a-workspace">Säkerhetskopiera arbetsytan</a> innan du ersätter några filer.

<a name="build-the-four-chart-view"></a>

## Återskapa vyn med fyra diagram

Rörde sig Bitcoin-kursen före Ether-kursen? Rikta in ljusstakarna mot varandra för att se vilken kurs som ändrades först.

1. Välj <code>2×2</code> under <strong>Layout</strong>. Behåll alla fyra diagrammen i samma grupp.
2. Aktivera <strong>Tidsintervall</strong>, <strong>Datumintervall</strong> och <strong>Korslinje</strong> under <strong>Synkronisera i layout</strong>. Låt <strong>Symbol</strong> vara avstängt så att varje diagram behåller sitt eget handelspar.
3. Välj ett diagram i taget och välj i tur och ordning <code>BTC-USD</code>, <code>ETH-USD</code>, <code>SOL-USD</code> och <code>HYPE-USD</code> från bevakningslistan för Coinbase. Du kan byta ut dem mot andra tillgängliga handelspar.
4. Välj <code>1h</code> och flytta hårkorset för att jämföra samma tidpunkt i alla fyra diagrammen. Välj <strong>Ta ett skärmdump</strong> → <strong>Spara layout PNG</strong> för att spara en bild.

Tidsintervall synkroniserar staplarnas längd i tid. Datumintervall synkroniserar zoomnivån.

<a name="set-a-price-alert"></a>

### Ställ in ett kurslarm

1. Välj <strong>+ Larm</strong> i det aktiva diagrammet. Ställ in <strong>Villkor</strong> på <strong>priset korsar nivån</strong>, ange en kurs och ställ in <strong>Leverans</strong> på <strong>Enda varningslog</strong>.
2. Välj <strong>Skapa alarm</strong>. Titta i <strong>Varningslogg</strong> när kursen passerar den nivå du angett.

Låt skrivbordsappen vara igång och se till att datorn inte går in i strömsparläge. Ljud och popupfönster kräver en öppen webbläsarflik. Avbrott i dataflödet kan ge luckor i larmloggen.

<a name="market-data"></a>

## Marknadsdata och integritet

Diagrammen använder börsernas offentliga API:er för att visa kurser i realtid. Du kan följa kurserna utan konto eller API-nyckel. Under <strong>Datakällor</strong> väljer du vilka datakällor som får ansluta.

XA Charts skickar ingen användningsstatistik. Dataleverantörerna ser förfrågningar om marknadsdata. Valfria integrationer kan kräva inloggningsuppgifter och skicka larm till de mottagare du väljer.

<a name="known-issues"></a>

## Kända problem

Vissa börser blockerar förfrågningar utifrån IP-adressens land. Även driftavbrott kan stoppa dataflödet. Använd VPN bara om lokala lagar och börsens villkor tillåter det.

1. <strong>XA Charts.exe</strong> → <strong>Datakällor</strong> · <strong>◉ Status för datakälla</strong> → <strong>Datakällor</strong>
2. <strong>Marknader</strong> → <strong>Sök webbplats eller feed</strong> → `Coinbase`
3. Börs → **Inaktivera**

Diagram och aviseringar får inte längre data från den avstängda källan. ↩ Datakällor → Av → Börs → **Aktivera**

Det här är en tidig version. Det kan finnas fel som ännu inte åtgärdats eller upptäckts.

<a name="build-from-source"></a>

## Bygg från källkoden

Använd en ren arbetskopia av källkoden på Windows x64 och håll den åtskild från alla installationer som körs. Installera Node.js 26.15.1+ med npm, Python 3.12+, den stabila versionen av Rust med MSVC samt Visual Studio Build Tools med C++ och Windows SDK. Kör följande kommandon i PowerShell från projektmappen.

```powershell
npm ci
npm test
python -B scripts/build.py --no-pause
& '.\XA Charts.exe'
```

Detta <a href="../../scripts/build.py">byggskript</a> kontrollerar beroenden, arkitektur och version innan det ersätter den körbara filen. Lägg till <code>--offline</code> om de låsta versionerna av Rust-beroendena finns i cacheminnet.

För Pine-beräkningar inom samma kursstapel kontrollerar <code>npm run setup:intrabar</code> arbetsprocessens körmiljö och hämtar en verifierad kopia vid behov. Körmiljön ingår redan i <a href="../../packaging/README.md">Windows-paketen</a>.

## Skydda arbetsytan

Exportera dina layouter från webbläsaren, stäng skrivbordsappen och säkerhetskopiera <code>data/</code> och <code>Indicators/</code> tillsammans. Använd samma webbläsarprofil, värdnamn och port vid återställning. Den portabla versionen använder också webbläsarens lagringsutrymme.

När du rapporterar ett fel ska du ange version, <code>buildId</code> om det finns, stegen för att återskapa felet samt förväntat och faktiskt resultat. Ta bort privata uppgifter, token och skript från skärmbilder och loggar. Bifoga aldrig en databas eller en installationsmapp.

<a name="license"></a>

## Licens och erkännanden

XA Charts är licensierat enligt <a href="../../LICENSE">AGPL-3.0-or-later</a>. Distribuera binärfiler tillsammans med motsvarande källkod och behåll <a href="../../notices/">meddelanden från tredje part</a>. Varje leverantörs villkor gäller för dess marknadsdata.

Diagrammen använder <a href="https://www.tradingview.com/lightweight-charts/">Lightweight Charts™ by TradingView</a>. XA Charts är oberoende av TradingView.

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
