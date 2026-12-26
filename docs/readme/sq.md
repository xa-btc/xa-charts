<h1 align="center"><img src="../../src/public/xa.png" alt="" width="42" height="42" align="absmiddle"> XA Charts</h1>

<p align="center"><strong>Grafikë dhe njoftime çmimesh falas për kriptomonedhat në Windows</strong><br>Krahaso çmimet në kohë reale në disa bursa, analizo katër grafikë krah për krah dhe cakto njoftime që mbeten aktive edhe pasi të mbyllësh skedën e shfletuesit.</p>

<p align="center"><a href="#market-data"><kbd>Kërkohen çelësa API · Jo</kbd></a> &nbsp; <a href="#market-data"><kbd>Kërkohet regjistrim në bursë · Jo</kbd></a> &nbsp; <a href="#market-data"><kbd>Telemetria e aplikacionit · Asnjë</kbd></a> &nbsp; <a href="#license"><kbd>Kostoja · Falas</kbd></a></p>

<p align="center"><a href="https://xacharts.com/">xacharts.com</a> · <a href="https://github.com/xa-btc/xa-charts/releases/latest"><kbd>↓ Shkarkime për Windows x64</kbd></a> · <a href="#get-started">Konfigurimi</a> · <a href="#build-the-four-chart-view">Udhëzues hap pas hapi</a> · <a href="#set-a-price-alert">Njoftimet për çmimet</a> · <a href="#known-issues">Probleme të njohura</a> · <a href="#build-from-source">Kompilimi nga kodi burimor</a> · <a href="../../CHANGELOG.md">Historiku i ndryshimeve</a> · <a href="#languages">74 Gjuhët</a> · <a href="../../README.md">English</a></p>

<p align="center"><a href="../../docs/workspace.png"><img src="../../docs/workspace.png" alt="Katër grafikë me qirinj njëorësh për BTC, ETH, SOL dhe HYPE pranë një liste vëzhgimi të Coinbase"></a></p>

<p align="center"><em>Pamja e ekranit tregon një bibliotekë personale me 2 519 tregues. Paketa për Windows përfshin <a href="../../Indicators/XA/">69 tregues XA</a>.</em></p>

## Mënyra të tjera për të eksploruar

| Grafiku | Treguesit | Tregu |
| :--- | :--- | :--- |
| Shërbimet e grafikut (57) · 1×1 – 8×8 | <a href="../../Indicators/XA/">69 tregues XA</a> | Krahasonim burimet të ndryshme |
| Zbërthime | Profili i vëllimit | Alertet e kërkesës |
| Riluaj | Redaktuesi Pine | Tregtim i simuluar |

- Në një grafik në USD, zgjidh <strong>Krahasonim burimet të ndryshme</strong> për të kontrolluar çmimin e të njëjtit aktiv në bursa të ndryshme.
- Shto brezat Bollinger nga <strong>Treguesit</strong> ose shqyrto një skript te <strong>Redaktuesi Pine</strong>. Përputhshmëria me Pine ndryshon sipas skriptit.
- Ushtrohu në shfletues me <strong>Tregtim i simuluar</strong>. Urdhrat e simuluar nuk i dërgohen kurrë një ndërmjetësi.

<strong>Kopjo .pine</strong> → <strong>Indicators/</strong> → <strong>Treguesit</strong> → <strong>Rishfryto</strong>

<a name="get-started"></a>

## Hapat e parë në Windows x64

Te <a href="https://github.com/xa-btc/xa-charts/releases/latest">Shkarkime për Windows</a>, zgjidh programin e instalimit ose arkivin ZIP të versionit portativ, sipas disponueshmërisë, ose <a href="#build-from-source">kompilo aplikacionin nga kodi burimor</a>. Paketat për Windows nuk kanë nënshkrim digjital. Para se ta hapësh skedarin, krahaso shumën e tij të kontrollit me vlerën te <code>SHA256SUMS.txt</code>.

Të dyja paketat për Windows përfshijnë Node.js. Nuk është e nevojshme ta instaloni veçmas.

1. Ekzekuto programin e instalimit ose nxirr përmbajtjen e arkivit ZIP në një dosje ku ke leje shkrimi. Mbaje <code>XA Charts.exe</code> bashkë me skedarët ndihmës.
2. Nise <code>XA Charts.exe</code> një herë. Kontrollo <strong>Burimet e të dhënave</strong>, pastaj zgjidh <strong>Hapëru grafikun</strong> nëse shfletuesi nuk hapet automatikisht. Porta lokale e parazgjedhur është <code>4337</code>.
3. Hap <strong>Lista e ndjekjes</strong> dhe zgjidh një bursë dhe një çift tregtimi, për shembull <code>BTC-USD</code> në Coinbase.

Po e përdor tashmë XA Charts? <a href="../../packaging/README.md#upgrade-a-workspace">Krijo një kopje rezervë të hapësirës së punës</a> para se të zëvendësosh ndonjë skedar.

<a name="build-the-four-chart-view"></a>

## Rikrijo pamjen me katër grafikë

A ndryshoi çmimi i Bitcoin para atij të Ether? Rreshto qirinjtë për të parë se cili çmim ndryshoi i pari.

1. Te <strong>Paraqitja e grafikut</strong>, zgjidh <code>2×2</code>. Mbaji të katër grafikët në të njëjtin grup.
2. Te <strong>Sinkronizimi në hapësirën e punës</strong>, aktivizo <strong>Intervali</strong>, <strong>Intervali i datës</strong> dhe <strong>Kryq</strong>. Lëre të çaktivizuar opsionin <strong>Simboli</strong> që çdo grafik të ruajë çiftin e vet.
3. Përzgjidh secilin grafik me radhë dhe nga lista e vëzhgimit të Coinbase zgjidh përkatësisht <code>BTC-USD</code>, <code>ETH-USD</code>, <code>SOL-USD</code> dhe <code>HYPE-USD</code>. Mund të përdorësh në vend të tyre çdo çift të disponueshëm.
4. Zgjidh <code>1h</code> dhe lëviz kursorin në formë kryqi për të krahasuar të njëjtin çast në të katër grafikët. Për të ruajtur një imazh, zgjidh <strong>Bëni një fotografi</strong> → <strong>Ruaj shpërndarjen si PNG</strong>.

Intervali sinkronizon kohëzgjatjen e qirinjve. Diapazoni i datave sinkronizon zmadhimin.

<a name="set-a-price-alert"></a>

### Cakto një njoftim për çmimin

1. Në grafikun aktiv, zgjidh <strong>+ Alarm</strong>. Te <strong>Kondicion</strong> zgjidh <strong>çmimi kalon pragun</strong>, vendos një çmim dhe te <strong>Dërgimi</strong> zgjidh <strong>Të vetëm logu i alertit</strong>.
2. Zgjidh <strong>Krijo alarm</strong>. Kur çmimi të kalojë pragun që caktove, kontrollo <strong>Regjistri i njoftimeve</strong>.

Mbaje aplikacionin për kompjuter në punë dhe mos e lër kompjuterin të kalojë në gjendje gjumi. Për tingujt dhe njoftimet kërcyese duhet ta mbash hapur skedën e shfletuesit. Ndërprerja e rrjedhës së të dhënave mund të lërë boshllëqe në regjistrin e njoftimeve.

<a name="market-data"></a>

## Të dhënat e tregut dhe privatësia

Grafikët në kohë reale përdorin API-të publike të bursave. Mund t’i ndjekësh çmimet pa llogari ose çelës API. Te <strong>Burimet e të dhënave</strong>, zgjidh cilat burime të dhënash lejohen të lidhen.

XA Charts nuk dërgon statistika përdorimi. Ofruesit shohin kërkesat për të dhëna tregu. Integrimet opsionale mund të kërkojnë kredenciale dhe të dërgojnë njoftime në destinacionet që zgjedh ti.

<a name="known-issues"></a>

## Probleme të njohura

Disa bursa bllokojnë kërkesat sipas vendit të adresës IP. Edhe ndërprerjet e shërbimit mund të ndalin të dhënat. Përdor VPN vetëm kur lejohet nga ligji vendor dhe kushtet e bursës.

1. <strong>XA Charts.exe</strong> → <strong>Burimet e të dhënave</strong> · <strong>◉ Statusi i ushqimit</strong> → <strong>Burimet e të dhënave</strong>
2. <strong>Tregu</strong> → <strong>Kërko webfaqen ose kanalin</strong> → `Coinbase`
3. Bursa → **Çaktivizo**

Grafikët dhe sinjalizimet nuk marrin më të dhëna nga burimi i çaktivizuar. ↩ Burimet e të dhënave → Mbyllur → Bursa → **Aktivizo**

Ky është një version i hershëm. Mund të ketë gabime ende të pazgjidhura ose të pazbuluara.

<a name="build-from-source"></a>

## Kompilimi nga kodi burimor

Në Windows x64, përdor një kopje të pastër të kodit burimor, të ndarë nga çdo instalim që po përdoret. Instalo Node.js 26.15.1+ me npm, Python 3.12+, versionin e qëndrueshëm të Rust me MSVC dhe Visual Studio Build Tools me C++ dhe Windows SDK. Ekzekuto këto komanda në PowerShell nga dosja e projektit.

```powershell
npm ci
npm test
python -B scripts/build.py --no-pause
& '.\XA Charts.exe'
```

Para se të zëvendësojë skedarin e ekzekutueshëm, <a href="../../scripts/build.py">skripti i kompilimit</a> kontrollon varësitë, arkitekturën dhe versionin. Shto <code>--offline</code> nëse versionet e fiksuara të varësive të Rust janë ruajtur në memorien e përkohshme.

Për llogaritjet e Pine brenda një qiriu, <code>npm run setup:intrabar</code> kontrollon mjedisin e ekzekutimit të procesit ndihmës dhe shkarkon një kopje të verifikuar nëse nevojitet. Ky mjedis është përfshirë tashmë te <a href="../../packaging/README.md">paketat për Windows</a>.

## Mbro hapësirën e punës

Eksporto paraqitjet e grafikëve nga shfletuesi, mbyll aplikacionin për kompjuter dhe ruaj bashkë <code>data/</code> dhe <code>Indicators/</code> në një kopje rezervë. Për rikthimin e të dhënave përdor të njëjtin profil shfletuesi, të njëjtin emër pritësi dhe të njëjtën portë. Edhe versioni portativ përdor hapësirën ruajtëse të shfletuesit.

Kur raporton një gabim, përfshi versionin, <code>buildId</code> nëse është i disponueshëm, hapat për të riprodhuar gabimin, rezultatin e pritur dhe atë të marrë. Hiq të dhënat private, tokenët dhe skriptet nga pamjet e ekranit dhe regjistrat. Mos bashkëngjit kurrë një bazë të dhënash ose një dosje instalimi.

<a name="license"></a>

## Licenca dhe kontributet

XA Charts shpërndahet sipas licencës <a href="../../LICENSE">AGPL-3.0-or-later</a>. Shpërndaji skedarët binarë bashkë me kodin burimor përkatës dhe ruaj <a href="../../notices/">njoftimet ligjore të palëve të treta</a>. Për të dhënat e tregut të secilit ofrues vlejnë kushtet e tij.

Grafikët përdorin <a href="https://www.tradingview.com/lightweight-charts/">Lightweight Charts™ by TradingView</a>. XA Charts është i pavarur nga TradingView.

<a name="languages"></a>

## 74 Gjuhët

<p align="center" dir="ltr"><a href="af.md" lang="af" dir="auto">Afrikaans</a> · <a href="az.md" lang="az" dir="auto">Azərbaycanca</a> · <a href="id.md" lang="id" dir="auto">Bahasa Indonesia</a> · <a href="ms.md" lang="ms" dir="auto">Bahasa Melayu</a> · <a href="bs.md" lang="bs" dir="auto">Bosanski</a> · <a href="ca.md" lang="ca" dir="auto">Català</a> · <a href="cs.md" lang="cs" dir="auto">Čeština</a> · <a href="da.md" lang="da" dir="auto">Dansk</a> · <a href="de.md" lang="de" dir="auto">Deutsch</a> · <a href="et.md" lang="et" dir="auto">Eesti</a></p>

<p align="center" dir="ltr"><a href="../../README.md" lang="en" dir="auto">English</a> · <a href="es.md" lang="es" dir="auto">Español</a> · <a href="eu.md" lang="eu" dir="auto">Euskara</a> · <a href="fil.md" lang="fil" dir="auto">Filipino</a> · <a href="fr.md" lang="fr" dir="auto">Français</a> · <a href="ga.md" lang="ga" dir="auto">Gaeilge</a> · <a href="ha.md" lang="ha" dir="auto">Hausa</a> · <a href="hr.md" lang="hr" dir="auto">Hrvatski</a> · <a href="ig.md" lang="ig" dir="auto">Igbo</a> · <a href="is.md" lang="is" dir="auto">Íslenska</a></p>

<p align="center" dir="ltr"><a href="it.md" lang="it" dir="auto">Italiano</a> · <a href="sw.md" lang="sw" dir="auto">Kiswahili</a> · <a href="ku.md" lang="ku" dir="auto">Kurdî</a> · <a href="lv.md" lang="lv" dir="auto">Latviešu</a> · <a href="lt.md" lang="lt" dir="auto">Lietuvių</a> · <a href="hu.md" lang="hu" dir="auto">Magyar</a> · <a href="nl.md" lang="nl" dir="auto">Nederlands</a> · <a href="nb.md" lang="nb" dir="auto">Norsk bokmål</a> · <a href="pl.md" lang="pl" dir="auto">Polski</a> · <a href="pt-BR.md" lang="pt-BR" dir="auto">Português (Brasil)</a></p>

<p align="center" dir="ltr"><a href="pt-PT.md" lang="pt-PT" dir="auto">Português (Portugal)</a> · <a href="ro.md" lang="ro" dir="auto">Română</a> · <a href="sq.md" lang="sq" dir="auto">Shqip</a> · <a href="sk.md" lang="sk" dir="auto">Slovenčina</a> · <a href="sl.md" lang="sl" dir="auto">Slovenščina</a> · <a href="fi.md" lang="fi" dir="auto">Suomi</a> · <a href="sv.md" lang="sv" dir="auto">Svenska</a> · <a href="vi.md" lang="vi" dir="auto">Tiếng Việt</a> · <a href="tr.md" lang="tr" dir="auto">Türkçe</a> · <a href="el.md" lang="el" dir="auto">Ελληνικά</a></p>

<p align="center" dir="ltr"><a href="be.md" lang="be" dir="auto">Беларуская</a> · <a href="bg.md" lang="bg" dir="auto">Български</a> · <a href="mk.md" lang="mk" dir="auto">Македонски</a> · <a href="mn.md" lang="mn" dir="auto">Монгол</a> · <a href="ru.md" lang="ru" dir="auto">Русский</a> · <a href="sr.md" lang="sr" dir="auto">Српски</a> · <a href="uk.md" lang="uk" dir="auto">Українська</a> · <a href="kk.md" lang="kk" dir="auto">Қазақша</a> · <a href="hy.md" lang="hy" dir="auto">Հայերեն</a> · <a href="he.md" lang="he" dir="auto">עברית</a></p>

<p align="center" dir="ltr"><a href="ur.md" lang="ur" dir="auto">اردو</a> · <a href="ar.md" lang="ar" dir="auto">العربية</a> · <a href="fa.md" lang="fa" dir="auto">فارسی</a> · <a href="ps.md" lang="ps" dir="auto">پښتو</a> · <a href="ne.md" lang="ne" dir="auto">नेपाली</a> · <a href="mr.md" lang="mr" dir="auto">मराठी</a> · <a href="hi.md" lang="hi" dir="auto">हिन्दी</a> · <a href="bn.md" lang="bn" dir="auto">বাংলা</a> · <a href="pa.md" lang="pa" dir="auto">ਪੰਜਾਬੀ</a> · <a href="gu.md" lang="gu" dir="auto">ગુજરાતી</a></p>

<p align="center" dir="ltr"><a href="ta.md" lang="ta" dir="auto">தமிழ்</a> · <a href="te.md" lang="te" dir="auto">తెలుగు</a> · <a href="kn.md" lang="kn" dir="auto">ಕನ್ನಡ</a> · <a href="ml.md" lang="ml" dir="auto">മലയാളം</a> · <a href="th.md" lang="th" dir="auto">ไทย</a> · <a href="lo.md" lang="lo" dir="auto">ລາວ</a> · <a href="my.md" lang="my" dir="auto">မြန်မာ</a> · <a href="ka.md" lang="ka" dir="auto">ქართული</a> · <a href="ko.md" lang="ko" dir="auto">한국어</a> · <a href="am.md" lang="am" dir="auto">አማርኛ</a></p>

<p align="center" dir="ltr"><a href="km.md" lang="km" dir="auto">ខ្មែរ</a> · <a href="ja.md" lang="ja" dir="auto">日本語</a> · <a href="zh-Hans.md" lang="zh-Hans" dir="auto">简体中文</a> · <a href="zh-Hant.md" lang="zh-Hant" dir="auto">繁體中文</a></p>
