<h1 align="center"><img src="../../src/public/xa.png" alt="" width="42" height="42" align="absmiddle"> XA Charts</h1>

<p align="center"><strong>Ókeypis verðrit og verðviðvaranir fyrir rafmyntir í Windows</strong><br>Berðu saman verð í rauntíma á milli kauphalla, skoðaðu fjögur verðrit hlið við hlið og stilltu viðvaranir sem halda áfram að virka eftir að þú lokar flipanum í vafranum.</p>

<p align="center"><a href="#market-data"><kbd>Þarf API-lykla · Nei</kbd></a> &nbsp; <a href="#market-data"><kbd>Þarf að skrá sig í kauphöll · Nei</kbd></a> &nbsp; <a href="#market-data"><kbd>Fjarmælingar forritsins · Engar</kbd></a> &nbsp; <a href="#license"><kbd>Kostnaður · Ókeypis</kbd></a></p>

<p align="center"><a href="https://xacharts.com/">xacharts.com</a> · <a href="https://github.com/xa-btc/xa-charts/releases/latest"><kbd>↓ Niðurhal fyrir Windows x64</kbd></a> · <a href="#get-started">Uppsetning</a> · <a href="#build-the-four-chart-view">Leiðbeiningar skref fyrir skref</a> · <a href="#set-a-price-alert">Verðviðvaranir</a> · <a href="#known-issues">Þekkt vandamál</a> · <a href="#build-from-source">Þýðing úr frumkóða</a> · <a href="../../CHANGELOG.md">Breytingaskrá</a> · <a href="#languages">74 Tungumál</a> · <a href="../../README.md">English</a></p>

<p align="center"><a href="../../docs/workspace.png"><img src="../../docs/workspace.png" alt="Fjögur kertarit fyrir BTC, ETH, SOL og HYPE með klukkustundar löngum kertum við hliðina á vaktlista Coinbase"></a></p>

<p align="center"><em>Skjámyndin sýnir einkasafn með 2.519 vísum. Windows-pakkinn inniheldur <a href="../../Indicators/XA/">69 XA-vísa</a>.</em></p>

## Fleira sem þú getur prófað

| Línurit | Vísar | Markaðar |
| :--- | :--- | :--- |
| Chart útlög (57) · 1×1 – 8×8 | <a href="../../Indicators/XA/">69 XA-vísa</a> | Bera saman við skiptisvæði |
| Teikningar | Veltusnið | Verð varnar |
| Endurspilun | Pine-ritill | Sýndarviðskipti |

- Veldu <strong>Bera saman við skiptisvæði</strong> á verðriti í Bandaríkjadölum (USD) til að skoða verð sömu eignar í mismunandi kauphöllum.
- Bættu við Bollinger-böndum úr <strong>Vísar</strong> eða skoðaðu skriftu í <strong>Pine-ritill</strong>. Stuðningur við Pine er mismunandi eftir skriftum.
- Æfðu viðskipti í vafranum með <strong>Sýndarviðskipti</strong>. Hermdar pantanir eru aldrei sendar til miðlara.

<strong>Koppla .pine</strong> → <strong>Indicators/</strong> → <strong>Vísar</strong> → <strong>Uppfæra</strong>

<a name="get-started"></a>

## Fyrstu skrefin í Windows x64

Veldu uppsetningarforrit eða ZIP-skrá með færanlegri útgáfu undir <a href="https://github.com/xa-btc/xa-charts/releases/latest">Niðurhal fyrir Windows</a> ef það er í boði eða <a href="#build-from-source">þýddu forritið úr frumkóða</a>. Windows-pakkarnir eru óundirritaðir. Berðu gátsummu skrárinnar saman við gildið í <code>SHA256SUMS.txt</code> áður en þú opnar hana.

Báðir Windows-pakkarnir innihalda Node.js. Þú þarft ekki að setja það upp sérstaklega.

1. Keyrðu uppsetningarforritið eða afþjappaðu ZIP-skránni í möppu sem þú mátt skrifa í. Hafðu <code>XA Charts.exe</code> í sömu möppu og fylgiskrárnar.
2. Ræstu <code>XA Charts.exe</code> einu sinni. Farðu yfir stillingarnar undir <strong>Tökustjórar</strong> og veldu svo <strong>Opnað chart</strong> ef vafrinn opnast ekki sjálfkrafa. Sjálfgefið gáttarnúmer á tölvunni er <code>4337</code>.
3. Opnaðu <strong>Vöktunarlisti</strong> og veldu kauphöll og viðskiptapar, til dæmis <code>BTC-USD</code> í kauphöll Coinbase.

Ertu þegar að nota XA Charts? <a href="../../packaging/README.md#upgrade-a-workspace">Taktu öryggisafrit af vinnusvæðinu</a> áður en þú skiptir út skrám.

<a name="build-the-four-chart-view"></a>

## Settu upp sömu sýn með fjórum verðritum

Breyttist verð á Bitcoin á undan verði á Ether? Stilltu kertunum saman á tímaásnum til að sjá verð hvorrar myntar breyttist fyrst.

1. Veldu <code>2×2</code> undir <strong>Uppsetning línurits</strong>. Hafðu öll fjögur verðritin í sama hópi.
2. Virkjaðu <strong>Tímabil</strong>, <strong>Dagsetningarbil</strong> og <strong>Krosshair</strong> undir <strong>Samræmi í útlagi</strong>. Hafðu slökkt á <strong>Auðkenni</strong> svo að hvert verðrit haldi sínu viðskiptapari.
3. Veldu verðritin eitt af öðru og veldu <code>BTC-USD</code>, <code>ETH-USD</code>, <code>SOL-USD</code> og <code>HYPE-USD</code> af vaktlista Coinbase í sömu röð. Þú getur valið hvaða annað par sem er í boði.
4. Veldu <code>1h</code> og færðu krossbendilinn til að bera saman sama augnablik á öllum fjórum verðritunum. Veldu <strong>Taka mynd</strong> → <strong>Vista útlit PNG</strong> til að vista mynd.

Tímabil samstillir lengd kertanna. Dagsetningarbil samstillir aðdrátt.

<a name="set-a-price-alert"></a>

### Stilltu verðviðvörun

1. Veldu <strong>+ Viðvörun</strong> á virka verðritinu. Veldu <strong>verðið fer yfir mörkin</strong> undir <strong>Skilyrði</strong>, sláðu inn verð og veldu <strong>Viðbúar skráning</strong> undir <strong>Leif</strong>.
2. Veldu <strong>Búðu að varðveislu</strong>. Skoðaðu <strong>Viðvörunarskrá</strong> þegar verðið fer yfir eða undir mörkin sem þú settir.

Hafðu skjáborðsforritið í gangi og gættu þess að tölvan fari ekki í svefnstöðu. Flipinn í vafranum þarf að vera opinn til að hljóð og sprettigluggar virki. Rof á gagnastreymi getur valdið eyðum í viðvörunarskránni.

<a name="market-data"></a>

## Markaðsgögn og persónuvernd

Verðrit í rauntíma nota opin forritaskil kauphalla. Þú getur fylgst með verði án aðgangs eða API-lykils. Veldu í <strong>Tökustjórar</strong> hvaða gagnaveitur mega tengjast.

XA Charts sendir engar upplýsingar um notkun til greiningar. Gagnaveitur sjá beiðnir um markaðsgögn. Valkvæðar tengingar við aðrar þjónustur geta krafist auðkenningar og sent viðvaranir á þá áfangastaði sem þú velur.

<a name="known-issues"></a>

## Þekkt vandamál

Sumar kauphallir loka á beiðnir eftir landi IP-tölunnar. Þjónustan getur líka rofnað. Notaðu VPN aðeins ef lög á staðnum og skilmálar kauphallarinnar leyfa það.

1. <strong>XA Charts.exe</strong> → <strong>Tökustjórar</strong> · <strong>◉ Bætur status</strong> → <strong>Tökustjórar</strong>
2. <strong>Markaðar</strong> → <strong>Leita vefsíðu eða flæði</strong> → `Coinbase`
3. Kauphöll → **Óvirkja**

Gröf og viðvaranir fá ekki lengur gögn frá óvirku gagnaveitunni. ↩ Tökustjórar → Út → Kauphöll → **Virkja**

Þetta er snemmbúin útgáfa. Enn kunna að vera óleystar eða óþekktar villur.

<a name="build-from-source"></a>

## Þýðing úr frumkóða

Notaðu hreint vinnueintak af frumkóðanum í Windows x64, aðskilið frá öllum uppsettum útgáfum sem eru í gangi. Settu upp Node.js 26.15.1 eða nýrra með npm, Python 3.12 eða nýrra, stöðuga útgáfu af Rust með MSVC og Visual Studio Build Tools með C++ og Windows SDK. Keyrðu þessar skipanir í PowerShell úr verkefnismöppunni.

```powershell
npm ci
npm test
python -B scripts/build.py --no-pause
& '.\XA Charts.exe'
```

Áður en keyrsluskránni er skipt út kannar <a href="../../scripts/build.py">þýðingarskriftan</a> hvort nauðsynlegur hugbúnaður sé til staðar og athugar örgjörvagerð og útgáfu. Bættu við <code>--offline</code> ef læstar útgáfur Rust-pakkanna eru í skyndiminni.

Fyrir Pine-útreikninga innan hvers kertis athugar <code>npm run setup:intrabar</code> keyrsluumhverfi bakgrunnsferlisins og sækir staðfest eintak ef þörf krefur. <a href="../../packaging/README.md">Windows-pakkarnir</a> innihalda það nú þegar.

## Verndaðu vinnusvæðið

Flyttu útlitsstillingarnar út úr vafranum, lokaðu skjáborðsforritinu og taktu sameiginlegt öryggisafrit af <code>data/</code> og <code>Indicators/</code>. Notaðu sama vafrasnið, sama vélarheiti og sömu gátt þegar þú endurheimtir gögnin. Færanlega útgáfan notar einnig geymslurými vafrans.

Þegar þú tilkynnir villu skaltu taka fram útgáfu og <code>buildId</code> ef það er tiltækt. Lýstu skrefunum til að endurtaka villuna, væntanlegri niðurstöðu og raunverulegri niðurstöðu. Fjarlægðu einkaupplýsingar, aðgangstákn og skriftur af skjámyndum og úr annálum. Láttu aldrei gagnagrunn eða uppsetningarmöppu fylgja með.

<a name="license"></a>

## Leyfi og þakkir

XA Charts er gefið út samkvæmt leyfinu <a href="../../LICENSE">AGPL-3.0-or-later</a>. Dreifðu tvíundarskrám ásamt samsvarandi frumkóða og varðveittu <a href="../../notices/">tilkynningar þriðju aðila</a>. Skilmálar hverrar gagnaveitu gilda um markaðsgögn hennar.

Verðritin nota safnið <a href="https://www.tradingview.com/lightweight-charts/">Lightweight Charts™ by TradingView</a>. XA Charts er óháð TradingView.

<a name="languages"></a>

## 74 Tungumál

<p align="center" dir="ltr"><a href="af.md" lang="af" dir="auto">Afrikaans</a> · <a href="az.md" lang="az" dir="auto">Azərbaycanca</a> · <a href="id.md" lang="id" dir="auto">Bahasa Indonesia</a> · <a href="ms.md" lang="ms" dir="auto">Bahasa Melayu</a> · <a href="bs.md" lang="bs" dir="auto">Bosanski</a> · <a href="ca.md" lang="ca" dir="auto">Català</a> · <a href="cs.md" lang="cs" dir="auto">Čeština</a> · <a href="da.md" lang="da" dir="auto">Dansk</a> · <a href="de.md" lang="de" dir="auto">Deutsch</a> · <a href="et.md" lang="et" dir="auto">Eesti</a></p>

<p align="center" dir="ltr"><a href="../../README.md" lang="en" dir="auto">English</a> · <a href="es.md" lang="es" dir="auto">Español</a> · <a href="eu.md" lang="eu" dir="auto">Euskara</a> · <a href="fil.md" lang="fil" dir="auto">Filipino</a> · <a href="fr.md" lang="fr" dir="auto">Français</a> · <a href="ga.md" lang="ga" dir="auto">Gaeilge</a> · <a href="ha.md" lang="ha" dir="auto">Hausa</a> · <a href="hr.md" lang="hr" dir="auto">Hrvatski</a> · <a href="ig.md" lang="ig" dir="auto">Igbo</a> · <a href="is.md" lang="is" dir="auto">Íslenska</a></p>

<p align="center" dir="ltr"><a href="it.md" lang="it" dir="auto">Italiano</a> · <a href="sw.md" lang="sw" dir="auto">Kiswahili</a> · <a href="ku.md" lang="ku" dir="auto">Kurdî</a> · <a href="lv.md" lang="lv" dir="auto">Latviešu</a> · <a href="lt.md" lang="lt" dir="auto">Lietuvių</a> · <a href="hu.md" lang="hu" dir="auto">Magyar</a> · <a href="nl.md" lang="nl" dir="auto">Nederlands</a> · <a href="nb.md" lang="nb" dir="auto">Norsk bokmål</a> · <a href="pl.md" lang="pl" dir="auto">Polski</a> · <a href="pt-BR.md" lang="pt-BR" dir="auto">Português (Brasil)</a></p>

<p align="center" dir="ltr"><a href="pt-PT.md" lang="pt-PT" dir="auto">Português (Portugal)</a> · <a href="ro.md" lang="ro" dir="auto">Română</a> · <a href="sq.md" lang="sq" dir="auto">Shqip</a> · <a href="sk.md" lang="sk" dir="auto">Slovenčina</a> · <a href="sl.md" lang="sl" dir="auto">Slovenščina</a> · <a href="fi.md" lang="fi" dir="auto">Suomi</a> · <a href="sv.md" lang="sv" dir="auto">Svenska</a> · <a href="vi.md" lang="vi" dir="auto">Tiếng Việt</a> · <a href="tr.md" lang="tr" dir="auto">Türkçe</a> · <a href="el.md" lang="el" dir="auto">Ελληνικά</a></p>

<p align="center" dir="ltr"><a href="be.md" lang="be" dir="auto">Беларуская</a> · <a href="bg.md" lang="bg" dir="auto">Български</a> · <a href="mk.md" lang="mk" dir="auto">Македонски</a> · <a href="mn.md" lang="mn" dir="auto">Монгол</a> · <a href="ru.md" lang="ru" dir="auto">Русский</a> · <a href="sr.md" lang="sr" dir="auto">Српски</a> · <a href="uk.md" lang="uk" dir="auto">Українська</a> · <a href="kk.md" lang="kk" dir="auto">Қазақша</a> · <a href="hy.md" lang="hy" dir="auto">Հայերեն</a> · <a href="he.md" lang="he" dir="auto">עברית</a></p>

<p align="center" dir="ltr"><a href="ur.md" lang="ur" dir="auto">اردو</a> · <a href="ar.md" lang="ar" dir="auto">العربية</a> · <a href="fa.md" lang="fa" dir="auto">فارسی</a> · <a href="ps.md" lang="ps" dir="auto">پښتو</a> · <a href="ne.md" lang="ne" dir="auto">नेपाली</a> · <a href="mr.md" lang="mr" dir="auto">मराठी</a> · <a href="hi.md" lang="hi" dir="auto">हिन्दी</a> · <a href="bn.md" lang="bn" dir="auto">বাংলা</a> · <a href="pa.md" lang="pa" dir="auto">ਪੰਜਾਬੀ</a> · <a href="gu.md" lang="gu" dir="auto">ગુજરાતી</a></p>

<p align="center" dir="ltr"><a href="ta.md" lang="ta" dir="auto">தமிழ்</a> · <a href="te.md" lang="te" dir="auto">తెలుగు</a> · <a href="kn.md" lang="kn" dir="auto">ಕನ್ನಡ</a> · <a href="ml.md" lang="ml" dir="auto">മലയാളം</a> · <a href="th.md" lang="th" dir="auto">ไทย</a> · <a href="lo.md" lang="lo" dir="auto">ລາວ</a> · <a href="my.md" lang="my" dir="auto">မြန်မာ</a> · <a href="ka.md" lang="ka" dir="auto">ქართული</a> · <a href="ko.md" lang="ko" dir="auto">한국어</a> · <a href="am.md" lang="am" dir="auto">አማርኛ</a></p>

<p align="center" dir="ltr"><a href="km.md" lang="km" dir="auto">ខ្មែរ</a> · <a href="ja.md" lang="ja" dir="auto">日本語</a> · <a href="zh-Hans.md" lang="zh-Hans" dir="auto">简体中文</a> · <a href="zh-Hant.md" lang="zh-Hant" dir="auto">繁體中文</a></p>
