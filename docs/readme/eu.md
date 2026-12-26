<h1 align="center"><img src="../../src/public/xa.png" alt="" width="42" height="42" align="absmiddle"> XA Charts</h1>

<p align="center"><strong>Kriptomoneten grafikoak eta prezio-alertak doan Windowsen</strong><br>Alderatu truke-plataformetako prezioak zuzenean, aztertu lau grafiko elkarren ondoan eta ezarri arakatzailearen fitxa itxi ondoren ere lanean jarraituko duten alertak.</p>

<p align="center"><a href="#market-data"><kbd>API gakoak behar dira · Ez</kbd></a> &nbsp; <a href="#market-data"><kbd>Truke-plataforman erregistratu behar da · Ez</kbd></a> &nbsp; <a href="#market-data"><kbd>Aplikazioaren telemetria · Bat ere ez</kbd></a> &nbsp; <a href="#license"><kbd>Kostua · Doan</kbd></a></p>

<p align="center"><a href="https://xacharts.com/">xacharts.com</a> · <a href="https://github.com/xa-btc/xa-charts/releases/latest"><kbd>↓ Windows x64erako deskargak</kbd></a> · <a href="#get-started">Konfigurazioa</a> · <a href="#build-the-four-chart-view">Urratsez urratseko gida</a> · <a href="#set-a-price-alert">Prezio-alertak</a> · <a href="#known-issues">Arazo ezagunak</a> · <a href="#build-from-source">Konpilatu iturburu-kodetik</a> · <a href="../../CHANGELOG.md">Aldaketen erregistroa</a> · <a href="#languages">74 Hizkuntzak</a> · <a href="../../README.md">English</a></p>

<p align="center"><a href="../../docs/workspace.png"><img src="../../docs/workspace.png" alt="BTC, ETH, SOL eta HYPE aktiboen ordu bateko kandela-grafikoak, laurak Coinbaseko jarraipen-zerrendaren ondoan"></a></p>

<p align="center"><em>Pantaila-argazkian 2.519 adierazleko liburutegi pertsonal bat ageri da. Windowserako paketeak <a href="../../Indicators/XA/">XAren 69 adierazle</a> dakartza.</em></p>

## Aztertzen jarraitzeko aukerak

| Grafikoa | Adierazleak | Ekarpenak |
| :--- | :--- | :--- |
| Diseinuak (57) · 1×1 – 8×8 | <a href="../../Indicators/XA/">XAren 69 adierazle</a> | Konparatu enpresak |
| Marrazkiak | Bolumen-profila | Prezioaren abertzeak |
| Erreprodukzioa | Pine editorea | Papelaren merkataritza |

- USDtan adierazitako grafiko batean, hautatu <strong>Konparatu enpresak</strong> aktibo berak truke-plataforma bakoitzean zer prezio duen ikusteko.
- Gehitu Bollinger bandak <strong>Adierazleak</strong> ataletik edo aztertu script bat <strong>Pine editorea</strong> atalean. Pine lengoaiaren bateragarritasuna scriptaren araberakoa da.
- Egin praktikak arakatzailean <strong>Papelaren merkataritza</strong> erabiliz. Simulatutako aginduak ez zaizkio inoiz bitartekari bati bidaltzen.

<strong>Copiar .pine</strong> → <strong>Indicators/</strong> → <strong>Adierazleak</strong> → <strong>Berreskuratu</strong>

<a name="get-started"></a>

## Lehen urratsak Windows x64 sisteman

Aukeratu instalatzaile bat edo ZIP eramangarri bat <a href="https://github.com/xa-btc/xa-charts/releases/latest">Windowserako deskargak</a> atalean eskuragarri daudenean, edo <a href="#build-from-source">konpilatu iturburu-kodetik</a>. Windowserako paketeek ez dute sinadura digitalik. Fitxategia ireki aurretik, egiaztatu haren kontrol-batura <code>SHA256SUMS.txt</code> zerrendakoarekin bat datorrela.

Windows-erako bi paketeek Node.js dakarte. Ez duzu bereiz instalatu behar.

1. Exekutatu instalatzailea edo erauzi ZIP fitxategia idazteko baimena duzun karpeta batera. Gorde <code>XA Charts.exe</code> eta haren fitxategi osagarriak elkarrekin.
2. Abiarazi <code>XA Charts.exe</code> behin. Berrikusi <strong>Abiadura iturriak</strong> atala eta, arakatzailea automatikoki irekitzen ez bada, hautatu <strong>Abiurtu grafiko bat</strong>. Ataka lokal lehenetsia <code>4337</code> da.
3. Ireki <strong>Jarraipen-zerrenda</strong> eta aukeratu truke-plataforma bat eta bikote bat, adibidez, Coinbaseko <code>BTC-USD</code>.

Dagoeneko XA Charts erabiltzen duzu? <a href="../../packaging/README.md#upgrade-a-workspace">Egin zure lan-eremuaren babeskopia</a> fitxategirik ordezkatu aurretik.

<a name="build-the-four-chart-view"></a>

## Sortu berriro lau grafikoko ikuspegia

Bitcoinaren prezioa Etherraren aurretik aldatu al zen? Lerrokatu bi aktiboen kandelak zeinen prezioa aldatu zen lehenago ikusteko.

1. <strong>Grafikoaren diseinua</strong> atalean, aukeratu <code>2×2</code>. Mantendu lau grafikoak talde berean.
2. <strong>Sinatuza diseinuan</strong> atalean, gaitu <strong>Denbora-tartea</strong>, <strong>Data tartea</strong> eta <strong>Zeharkatzailea</strong>. Utzi <strong>Sinboloa</strong> desgaituta, grafiko bakoitzak bere bikoteari euts diezaion.
3. Hautatu grafikoak banan-banan eta aukeratu <code>BTC-USD</code>, <code>ETH-USD</code>, <code>SOL-USD</code> eta <code>HYPE-USD</code> Coinbaseko jarraipen-zerrendan, hurrenez hurren. Eskuragarri dagoen beste edozein bikote ere erabil dezakezu.
4. Hautatu <code>1h</code> eta mugitu kurtsore gurutzatua lau grafikoetan une bera alderatzeko. Irudi bat gordetzeko, aukeratu <strong>Irudi bat hartu</strong> → <strong>Taula PNG gisa gorde</strong>.

Tarteak kandelen iraupena sinkronizatzen du. Data-tarteak zooma sinkronizatzen du.

<a name="set-a-price-alert"></a>

### Ezarri prezio-alerta bat

1. Grafiko aktiboan, aukeratu <strong>+ Abide</strong>. Hautatu <strong>prezioak maila zeharkatzen du</strong> aukera <strong>Kondizioa</strong> eremuan, idatzi prezio bat eta hautatu <strong>Kako log bakarrik</strong> aukera <strong>Entrega</strong> eremuan.
2. Aukeratu <strong>Abiarazketa sortu</strong>. Prezioak ezarritako maila zeharkatzen duenean, begiratu <strong>Abisuen erregistroa</strong> atalean.

Utzi mahaigaineko aplikazioa martxan eta ez utzi ordenagailuari lo moduan sartzen. Soinuak entzuteko eta leiho gainerakorrak ikusteko, arakatzailearen fitxa irekita eduki behar duzu. Datu-jarioa eteten bada, hutsuneak gera daitezke alerten erregistroan.

<a name="market-data"></a>

## Merkatuko datuak eta pribatutasuna

Zuzeneko grafikoek truke-plataformen API publikoak erabiltzen dituzte. Konturik edo API gakorik gabe jarrai diezaiekezu prezioei. <strong>Abiadura iturriak</strong> atalean, aukeratu zer datu-iturriri eman konektatzeko baimena.

XA Charts aplikazioak ez du erabilerari buruzko estatistikarik bidaltzen. Datu-hornitzaileek merkatuko datuen eskaerak ikusten dituzte. Aukerako integrazioek kredentzialak behar izan ditzakete eta alertak zuk aukeratutako helmugetara bidal ditzakete.

<a name="known-issues"></a>

## Arazo ezagunak

Truke-plataforma batzuek eskaerak blokeatzen dituzte IP helbidearen herrialdearen arabera. Zerbitzua ere eten daiteke. Erabili VPN bat tokiko legeek eta plataformaren baldintzek baimentzen badute bakarrik.

1. <strong>XA Charts.exe</strong> → <strong>Abiadura iturriak</strong> · <strong>◉ Abiadura egoera</strong> → <strong>Abiadura iturriak</strong>
2. <strong>Ekarpenak</strong> → <strong>Webgunea edo abiadura bilatu</strong> → `Coinbase`
3. Truke-plataforma → **Desaktibatu**

Grafikoek eta alertek ez dute daturik jasoko desaktibatutako iturritik. ↩ Abiadura iturriak → Itzala → Truke-plataforma → **Aktibatu**

Hasierako bertsioa da. Oraindik zuzendu edo aurkitu gabeko akatsak egon daitezke.

<a name="build-from-source"></a>

## Konpilatu iturburu-kodetik

Windows x64 sisteman, erabili biltegiaren lan-kopia garbi bat, martxan dagoen edozein instalaziotatik bereizita. Instalatu Node.js 26.15.1 edo berriagoa npm-rekin, Python 3.12 edo berriagoa, Rust bertsio egonkorra MSVC-rekin eta Visual Studio Build Tools C++ eta Windows SDK osagaiekin. Proiektuaren karpetatik, exekutatu komando hauek PowerShellen.

```powershell
npm ci
npm test
python -B scripts/build.py --no-pause
& '.\XA Charts.exe'
```

<a href="../../scripts/build.py">Konpilazio-scripta</a> arduratzen da mendekotasunak, arkitektura eta bertsioa egiaztatzeaz exekutagarria ordezkatu aurretik. Rust mendekotasunen bertsio finkoak cachean badaude, gehitu <code>--offline</code>.

Kandela barruko Pine kalkuluetarako, <code>npm run setup:intrabar</code> tresnak atzeko planoko prozesuaren exekuzio-ingurunea egiaztatzen du eta, beharrezkoa bada, egiaztatutako kopia bat deskargatzen du. <a href="../../packaging/README.md">Windowserako paketeak</a> instalatuz gero, ingurune hori barne dator.

## Babestu zure lan-eremua

Esportatu arakatzaileko diseinuak, itxi mahaigaineko aplikazioa eta egin <code>data/</code> eta <code>Indicators/</code> elementuen babeskopia batera. Leheneratzean, erabili arakatzaileko profil, ostalari-izen eta ataka berak. Bertsio eramangarriak ere arakatzailearen biltegiratzea erabiltzen du.

Errore baten berri ematean, adierazi bertsioa, <code>buildId</code> eskuragarri badago, errorea errepikatzeko urratsak, espero zenuen emaitza eta lortutakoa. Kendu datu pribatuak, sarbide-tokenak eta scriptak pantaila-argazkietatik eta erregistroetatik. Ez erantsi inoiz datu-baserik edo instalazio-karpetarik.

<a name="license"></a>

## Lizentzia eta kredituak

XA Charts aplikazioari <a href="../../LICENSE">AGPL-3.0-or-later</a> lizentzia dagokio. Banatu bitarrak dagokien iturburu-kodearekin batera eta gorde <a href="../../notices/">hirugarrenen oharrak</a>. Hornitzaile bakoitzaren baldintzak haren merkatuko datuei aplikatzen zaizkie.

Grafikoek <a href="https://www.tradingview.com/lightweight-charts/">Lightweight Charts™ by TradingView</a> erabiltzen dute. XA Charts eta TradingView elkarrengandik independenteak dira.

<a name="languages"></a>

## 74 Hizkuntzak

<p align="center" dir="ltr"><a href="af.md" lang="af" dir="auto">Afrikaans</a> · <a href="az.md" lang="az" dir="auto">Azərbaycanca</a> · <a href="id.md" lang="id" dir="auto">Bahasa Indonesia</a> · <a href="ms.md" lang="ms" dir="auto">Bahasa Melayu</a> · <a href="bs.md" lang="bs" dir="auto">Bosanski</a> · <a href="ca.md" lang="ca" dir="auto">Català</a> · <a href="cs.md" lang="cs" dir="auto">Čeština</a> · <a href="da.md" lang="da" dir="auto">Dansk</a> · <a href="de.md" lang="de" dir="auto">Deutsch</a> · <a href="et.md" lang="et" dir="auto">Eesti</a></p>

<p align="center" dir="ltr"><a href="../../README.md" lang="en" dir="auto">English</a> · <a href="es.md" lang="es" dir="auto">Español</a> · <a href="eu.md" lang="eu" dir="auto">Euskara</a> · <a href="fil.md" lang="fil" dir="auto">Filipino</a> · <a href="fr.md" lang="fr" dir="auto">Français</a> · <a href="ga.md" lang="ga" dir="auto">Gaeilge</a> · <a href="ha.md" lang="ha" dir="auto">Hausa</a> · <a href="hr.md" lang="hr" dir="auto">Hrvatski</a> · <a href="ig.md" lang="ig" dir="auto">Igbo</a> · <a href="is.md" lang="is" dir="auto">Íslenska</a></p>

<p align="center" dir="ltr"><a href="it.md" lang="it" dir="auto">Italiano</a> · <a href="sw.md" lang="sw" dir="auto">Kiswahili</a> · <a href="ku.md" lang="ku" dir="auto">Kurdî</a> · <a href="lv.md" lang="lv" dir="auto">Latviešu</a> · <a href="lt.md" lang="lt" dir="auto">Lietuvių</a> · <a href="hu.md" lang="hu" dir="auto">Magyar</a> · <a href="nl.md" lang="nl" dir="auto">Nederlands</a> · <a href="nb.md" lang="nb" dir="auto">Norsk bokmål</a> · <a href="pl.md" lang="pl" dir="auto">Polski</a> · <a href="pt-BR.md" lang="pt-BR" dir="auto">Português (Brasil)</a></p>

<p align="center" dir="ltr"><a href="pt-PT.md" lang="pt-PT" dir="auto">Português (Portugal)</a> · <a href="ro.md" lang="ro" dir="auto">Română</a> · <a href="sq.md" lang="sq" dir="auto">Shqip</a> · <a href="sk.md" lang="sk" dir="auto">Slovenčina</a> · <a href="sl.md" lang="sl" dir="auto">Slovenščina</a> · <a href="fi.md" lang="fi" dir="auto">Suomi</a> · <a href="sv.md" lang="sv" dir="auto">Svenska</a> · <a href="vi.md" lang="vi" dir="auto">Tiếng Việt</a> · <a href="tr.md" lang="tr" dir="auto">Türkçe</a> · <a href="el.md" lang="el" dir="auto">Ελληνικά</a></p>

<p align="center" dir="ltr"><a href="be.md" lang="be" dir="auto">Беларуская</a> · <a href="bg.md" lang="bg" dir="auto">Български</a> · <a href="mk.md" lang="mk" dir="auto">Македонски</a> · <a href="mn.md" lang="mn" dir="auto">Монгол</a> · <a href="ru.md" lang="ru" dir="auto">Русский</a> · <a href="sr.md" lang="sr" dir="auto">Српски</a> · <a href="uk.md" lang="uk" dir="auto">Українська</a> · <a href="kk.md" lang="kk" dir="auto">Қазақша</a> · <a href="hy.md" lang="hy" dir="auto">Հայերեն</a> · <a href="he.md" lang="he" dir="auto">עברית</a></p>

<p align="center" dir="ltr"><a href="ur.md" lang="ur" dir="auto">اردو</a> · <a href="ar.md" lang="ar" dir="auto">العربية</a> · <a href="fa.md" lang="fa" dir="auto">فارسی</a> · <a href="ps.md" lang="ps" dir="auto">پښتو</a> · <a href="ne.md" lang="ne" dir="auto">नेपाली</a> · <a href="mr.md" lang="mr" dir="auto">मराठी</a> · <a href="hi.md" lang="hi" dir="auto">हिन्दी</a> · <a href="bn.md" lang="bn" dir="auto">বাংলা</a> · <a href="pa.md" lang="pa" dir="auto">ਪੰਜਾਬੀ</a> · <a href="gu.md" lang="gu" dir="auto">ગુજરાતી</a></p>

<p align="center" dir="ltr"><a href="ta.md" lang="ta" dir="auto">தமிழ்</a> · <a href="te.md" lang="te" dir="auto">తెలుగు</a> · <a href="kn.md" lang="kn" dir="auto">ಕನ್ನಡ</a> · <a href="ml.md" lang="ml" dir="auto">മലയാളം</a> · <a href="th.md" lang="th" dir="auto">ไทย</a> · <a href="lo.md" lang="lo" dir="auto">ລາວ</a> · <a href="my.md" lang="my" dir="auto">မြန်မာ</a> · <a href="ka.md" lang="ka" dir="auto">ქართული</a> · <a href="ko.md" lang="ko" dir="auto">한국어</a> · <a href="am.md" lang="am" dir="auto">አማርኛ</a></p>

<p align="center" dir="ltr"><a href="km.md" lang="km" dir="auto">ខ្មែរ</a> · <a href="ja.md" lang="ja" dir="auto">日本語</a> · <a href="zh-Hans.md" lang="zh-Hans" dir="auto">简体中文</a> · <a href="zh-Hant.md" lang="zh-Hant" dir="auto">繁體中文</a></p>
