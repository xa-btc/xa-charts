<h1 align="center"><img src="../../src/public/xa.png" alt="" width="42" height="42" align="absmiddle"> XA Charts</h1>

<p align="center"><strong>Libreng mga chart ng crypto at alerto sa presyo para sa Windows</strong><br>Ihambing ang mga kasalukuyang presyo sa iba’t ibang exchange, suriin ang apat na chart nang magkakatabi at magtakda ng mga alertong patuloy na gagana kahit isara mo ang tab ng browser.</p>

<p align="center"><a href="#market-data"><kbd>Kailangan ng mga API key · Hindi</kbd></a> &nbsp; <a href="#market-data"><kbd>Kailangang magrehistro sa exchange · Hindi</kbd></a> &nbsp; <a href="#market-data"><kbd>Telemetriya ng app · Wala</kbd></a> &nbsp; <a href="#license"><kbd>Gastos · Libre</kbd></a></p>

<p align="center"><a href="https://xacharts.com/">xacharts.com</a> · <a href="https://github.com/xa-btc/xa-charts/releases/latest"><kbd>↓ Mga download para sa Windows x64</kbd></a> · <a href="#get-started">Pagse-set up</a> · <a href="#build-the-four-chart-view">Sunod-sunod na gabay</a> · <a href="#set-a-price-alert">Mga alerto sa presyo</a> · <a href="#known-issues">Mga kilalang isyu</a> · <a href="#build-from-source">Mag-build mula sa source code</a> · <a href="../../CHANGELOG.md">Talaan ng mga pagbabago</a> · <a href="#languages">74 Mga wika</a> · <a href="../../README.md">English</a></p>

<p align="center"><a href="../../docs/workspace.png"><img src="../../docs/workspace.png" alt="Apat na candlestick chart na may tig-iisang oras bawat candle para sa BTC, ETH, SOL at HYPE sa tabi ng watchlist ng Coinbase"></a></p>

<p align="center"><em>Makikita sa screenshot ang isang personal na koleksiyon ng 2,519 na indicator. Kasama sa package para sa Windows ang <a href="../../Indicators/XA/">69 na indicator ng XA</a>.</em></p>

## Iba pang puwedeng subukan

| Tsart | Mga indikador | Merkado |
| :--- | :--- | :--- |
| Mga layout ng Chart (57) · 1×1 – 8×8 | <a href="../../Indicators/XA/">69 na indicator ng XA</a> | I-compare ang exchanges |
| Mga drawing | Profile ng dami ng kalakalan | Mga alert ng presyo |
| I-play muli | Editor ng Pine | Kunwaring kalakalan |

- Sa chart na gumagamit ng USD, piliin ang <strong>I-compare ang exchanges</strong> para tingnan ang presyo ng parehong asset sa iba’t ibang exchange.
- Idagdag ang Bollinger Bands mula sa <strong>Mga indikador</strong> o suriin ang isang script sa <strong>Editor ng Pine</strong>. Depende sa script ang antas ng suporta para sa Pine.
- Magsanay gamit ang <strong>Kunwaring kalakalan</strong> sa browser mo. Hindi kailanman ipinapadala sa broker ang mga order sa simulation.

<strong>Kopyahin .pine</strong> → <strong>Indicators/</strong> → <strong>Mga indikador</strong> → <strong>I-refresh</strong>

<a name="get-started"></a>

## Pagsisimula sa Windows x64

Pumili ng installer o portable ZIP mula sa <a href="https://github.com/xa-btc/xa-charts/releases/latest">Mga download para sa Windows</a> kung mayroon, o <a href="#build-from-source">mag-build mula sa source code</a>. Walang digital signature ang mga package para sa Windows. Bago buksan ang file, ihambing ang checksum nito sa nakalista sa <code>SHA256SUMS.txt</code>.

Kasama na ang Node.js sa parehong pakete para sa Windows. Hindi mo na ito kailangang i-install nang hiwalay.

1. Patakbuhin ang installer o i-extract ang ZIP sa isang folder na puwede mong pagsulatan ng mga file. Panatilihing magkakasama ang <code>XA Charts.exe</code> at ang mga file na kailangan nito.
2. Patakbuhin nang isang beses ang <code>XA Charts.exe</code>. Suriin ang <strong>Pinagkunan ng datos</strong>, pagkatapos ay piliin ang <strong>Bukas ang chart</strong> kung hindi awtomatikong bumukas ang browser. Ang default na lokal na port ay <code>4337</code>.
3. Buksan ang <strong>Listahan ng sinusubaybayan</strong> at pumili ng exchange at trading pair, halimbawa, <code>BTC-USD</code> sa Coinbase.

Gumagamit ka na ba ng XA Charts? <a href="../../packaging/README.md#upgrade-a-workspace">I-back up ang workspace mo</a> bago palitan ang anumang file.

<a name="build-the-four-chart-view"></a>

## Buuing muli ang tanaw na may apat na chart

Nauna bang gumalaw ang presyo ng Bitcoin kaysa sa Ether? Ihanay ang mga candle ng dalawa para makita kung aling presyo ang unang nagbago.

1. Sa <strong>Ayos ng tsart</strong>, piliin ang <code>2×2</code>. Panatilihin ang apat na chart sa iisang grupo.
2. Sa ilalim ng <strong>Sync sa layout</strong>, i-on ang <strong>Agwat ng oras</strong>, <strong>Saklaw ng petsa</strong> at <strong>Krus na panturo</strong>. Panatilihing naka-off ang <strong>Simbolo</strong> para manatili ang sariling trading pair ng bawat chart.
3. Isa-isang piliin ang mga chart at itakda ang mga ito sa <code>BTC-USD</code>, <code>ETH-USD</code>, <code>SOL-USD</code> at <code>HYPE-USD</code> mula sa watchlist ng Coinbase, ayon sa pagkakasunod. Puwede mong ipalit ang anumang available na trading pair.
4. Piliin ang <code>1h</code> at igalaw ang crosshair para maihambing ang apat na chart sa iisang sandali. Para mag-save ng larawan, piliin ang <strong>Kumuha ng screenshot</strong> → <strong>I-save ang layout bilang PNG</strong>.

Sini-sync ng Agwat ng oras ang tagal ng mga kandila. Sini-sync ng saklaw ng petsa ang pag-zoom.

<a name="set-a-price-alert"></a>

### Magtakda ng alerto sa presyo

1. Sa aktibong chart, piliin ang <strong>+ Abiso</strong>. Itakda ang <strong>Kondisyon</strong> sa <strong>tumatawid ang presyo sa antas</strong>, maglagay ng presyo at itakda ang <strong>Paglilipat</strong> sa <strong>Alert log lamang</strong>.
2. Piliin ang <strong>Gumawa ng alert</strong>. Kapag tumawid ang presyo sa antas na itinakda mo, tingnan ang <strong>Talaan ng mga abiso</strong>.

Panatilihing tumatakbo ang desktop app at huwag hayaang mag-sleep ang computer. Kailangang bukas ang tab ng browser para sa mga tunog at pop-up. Kapag naputol ang data feed, maaaring may mga alertong hindi maitala sa log.

<a name="market-data"></a>

## Data ng merkado at privacy

Gumagamit ang mga live chart ng mga pampublikong API ng mga exchange. Masusubaybayan mo ang mga presyo kahit walang account o API key. Sa <strong>Pinagkunan ng datos</strong>, piliin kung aling mga data feed ang puwedeng kumonekta.

Walang ipinapadalang datos tungkol sa paggamit ng app ang XA Charts. Nakikita ng mga provider ang mga kahilingan para sa data ng merkado. Maaaring mangailangan ng mga kredensiyal ang mga opsyonal na integrasyon at magpadala ng mga alerto sa mga destinasyong pipiliin mo.

<a name="known-issues"></a>

## Mga kilalang isyu

May mga palitang humaharang sa mga kahilingan batay sa bansa ng IP address. Maaari ring maputol ang serbisyo. Gumamit lang ng VPN kung pinapayagan ng lokal na batas at mga tuntunin ng palitan.

1. <strong>XA Charts.exe</strong> → <strong>Pinagkunan ng datos</strong> · <strong>◉ Status ng feed</strong> → <strong>Pinagkunan ng datos</strong>
2. <strong>Merkado</strong> → <strong>Hahanapin ang website o feed</strong> → `Coinbase`
3. Palitan → **I-disable**

Hindi na makakatanggap ng datos ang mga chart at alerto mula sa pinatay na source. ↩ Pinagkunan ng datos → I-off → Palitan → **Paganahin**

Maagang bersyon ito. Maaaring may mga bug na hindi pa naaayos o natutuklasan.

<a name="build-from-source"></a>

## Mag-build mula sa source code

Sa Windows x64, gumamit ng malinis na kopya ng repository na hiwalay sa anumang kasalukuyang tumatakbong instalasyon. I-install ang Node.js 26.15.1 o mas bago kasama ang npm, Python 3.12 o mas bago, stable na bersiyon ng Rust na may MSVC at Visual Studio Build Tools na may C++ at Windows SDK. Patakbuhin ang mga sumusunod na command sa PowerShell mula sa folder ng proyekto.

```powershell
npm ci
npm test
python -B scripts/build.py --no-pause
& '.\XA Charts.exe'
```

Sinusuri ng <a href="../../scripts/build.py">build script</a> ang mga dependency, arkitektura at bersiyon bago palitan ang executable file. Idagdag ang <code>--offline</code> kung nasa cache na ang mga naka-lock na bersiyon ng mga dependency ng Rust.

Para sa mga kalkulasyon ng Pine sa loob ng isang bar, sinusuri ng <code>npm run setup:intrabar</code> ang runtime ng worker at nagda-download ng beripikadong kopya kung kailangan. Kasama na ito sa mga <a href="../../packaging/README.md">package para sa Windows</a>.

## Protektahan ang workspace mo

I-export ang mga layout mula sa browser, isara ang desktop app at sabay na i-back up ang <code>data/</code> at <code>Indicators/</code>. Gamitin ang parehong profile ng browser, hostname at port kapag nag-restore. Gumagamit din ang portable na bersiyon ng storage ng browser.

Kapag nag-uulat ng bug, isama ang bersiyon, <code>buildId</code> kung mayroon, mga hakbang para maulit ang problema, inaasahang resulta at aktuwal na resulta. Alisin ang mga pribadong detalye, token at script sa mga screenshot at log. Huwag kailanman mag-attach ng database o folder ng instalasyon.

<a name="license"></a>

## Lisensiya at pagkilala

Saklaw ng lisensiyang <a href="../../LICENSE">AGPL-3.0-or-later</a> ang XA Charts. Kapag namamahagi ng mga binary, isama ang katugmang source code at panatilihin ang <a href="../../notices/">mga abiso mula sa mga third party</a>. Ang mga tuntunin ng bawat provider ay nalalapat sa data ng merkado na ibinibigay nito.

Gumagamit ang mga chart ng <a href="https://www.tradingview.com/lightweight-charts/">Lightweight Charts™ by TradingView</a>. Walang opisyal na ugnayan ang XA Charts sa TradingView.

<a name="languages"></a>

## 74 Mga wika

<p align="center" dir="ltr"><a href="af.md" lang="af" dir="auto">Afrikaans</a> · <a href="az.md" lang="az" dir="auto">Azərbaycanca</a> · <a href="id.md" lang="id" dir="auto">Bahasa Indonesia</a> · <a href="ms.md" lang="ms" dir="auto">Bahasa Melayu</a> · <a href="bs.md" lang="bs" dir="auto">Bosanski</a> · <a href="ca.md" lang="ca" dir="auto">Català</a> · <a href="cs.md" lang="cs" dir="auto">Čeština</a> · <a href="da.md" lang="da" dir="auto">Dansk</a> · <a href="de.md" lang="de" dir="auto">Deutsch</a> · <a href="et.md" lang="et" dir="auto">Eesti</a></p>

<p align="center" dir="ltr"><a href="../../README.md" lang="en" dir="auto">English</a> · <a href="es.md" lang="es" dir="auto">Español</a> · <a href="eu.md" lang="eu" dir="auto">Euskara</a> · <a href="fil.md" lang="fil" dir="auto">Filipino</a> · <a href="fr.md" lang="fr" dir="auto">Français</a> · <a href="ga.md" lang="ga" dir="auto">Gaeilge</a> · <a href="ha.md" lang="ha" dir="auto">Hausa</a> · <a href="hr.md" lang="hr" dir="auto">Hrvatski</a> · <a href="ig.md" lang="ig" dir="auto">Igbo</a> · <a href="is.md" lang="is" dir="auto">Íslenska</a></p>

<p align="center" dir="ltr"><a href="it.md" lang="it" dir="auto">Italiano</a> · <a href="sw.md" lang="sw" dir="auto">Kiswahili</a> · <a href="ku.md" lang="ku" dir="auto">Kurdî</a> · <a href="lv.md" lang="lv" dir="auto">Latviešu</a> · <a href="lt.md" lang="lt" dir="auto">Lietuvių</a> · <a href="hu.md" lang="hu" dir="auto">Magyar</a> · <a href="nl.md" lang="nl" dir="auto">Nederlands</a> · <a href="nb.md" lang="nb" dir="auto">Norsk bokmål</a> · <a href="pl.md" lang="pl" dir="auto">Polski</a> · <a href="pt-BR.md" lang="pt-BR" dir="auto">Português (Brasil)</a></p>

<p align="center" dir="ltr"><a href="pt-PT.md" lang="pt-PT" dir="auto">Português (Portugal)</a> · <a href="ro.md" lang="ro" dir="auto">Română</a> · <a href="sq.md" lang="sq" dir="auto">Shqip</a> · <a href="sk.md" lang="sk" dir="auto">Slovenčina</a> · <a href="sl.md" lang="sl" dir="auto">Slovenščina</a> · <a href="fi.md" lang="fi" dir="auto">Suomi</a> · <a href="sv.md" lang="sv" dir="auto">Svenska</a> · <a href="vi.md" lang="vi" dir="auto">Tiếng Việt</a> · <a href="tr.md" lang="tr" dir="auto">Türkçe</a> · <a href="el.md" lang="el" dir="auto">Ελληνικά</a></p>

<p align="center" dir="ltr"><a href="be.md" lang="be" dir="auto">Беларуская</a> · <a href="bg.md" lang="bg" dir="auto">Български</a> · <a href="mk.md" lang="mk" dir="auto">Македонски</a> · <a href="mn.md" lang="mn" dir="auto">Монгол</a> · <a href="ru.md" lang="ru" dir="auto">Русский</a> · <a href="sr.md" lang="sr" dir="auto">Српски</a> · <a href="uk.md" lang="uk" dir="auto">Українська</a> · <a href="kk.md" lang="kk" dir="auto">Қазақша</a> · <a href="hy.md" lang="hy" dir="auto">Հայերեն</a> · <a href="he.md" lang="he" dir="auto">עברית</a></p>

<p align="center" dir="ltr"><a href="ur.md" lang="ur" dir="auto">اردو</a> · <a href="ar.md" lang="ar" dir="auto">العربية</a> · <a href="fa.md" lang="fa" dir="auto">فارسی</a> · <a href="ps.md" lang="ps" dir="auto">پښتو</a> · <a href="ne.md" lang="ne" dir="auto">नेपाली</a> · <a href="mr.md" lang="mr" dir="auto">मराठी</a> · <a href="hi.md" lang="hi" dir="auto">हिन्दी</a> · <a href="bn.md" lang="bn" dir="auto">বাংলা</a> · <a href="pa.md" lang="pa" dir="auto">ਪੰਜਾਬੀ</a> · <a href="gu.md" lang="gu" dir="auto">ગુજરાતી</a></p>

<p align="center" dir="ltr"><a href="ta.md" lang="ta" dir="auto">தமிழ்</a> · <a href="te.md" lang="te" dir="auto">తెలుగు</a> · <a href="kn.md" lang="kn" dir="auto">ಕನ್ನಡ</a> · <a href="ml.md" lang="ml" dir="auto">മലയാളം</a> · <a href="th.md" lang="th" dir="auto">ไทย</a> · <a href="lo.md" lang="lo" dir="auto">ລາວ</a> · <a href="my.md" lang="my" dir="auto">မြန်မာ</a> · <a href="ka.md" lang="ka" dir="auto">ქართული</a> · <a href="ko.md" lang="ko" dir="auto">한국어</a> · <a href="am.md" lang="am" dir="auto">አማርኛ</a></p>

<p align="center" dir="ltr"><a href="km.md" lang="km" dir="auto">ខ្មែរ</a> · <a href="ja.md" lang="ja" dir="auto">日本語</a> · <a href="zh-Hans.md" lang="zh-Hans" dir="auto">简体中文</a> · <a href="zh-Hant.md" lang="zh-Hant" dir="auto">繁體中文</a></p>
