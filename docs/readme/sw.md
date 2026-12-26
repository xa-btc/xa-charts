<h1 align="center"><img src="../../src/public/xa.png" alt="" width="42" height="42" align="absmiddle"> XA Charts</h1>

<p align="center"><strong>Chati za sarafu za kidijitali na arifa za bei bila malipo kwa Windows</strong><br>Linganisha bei za sasa katika masoko mbalimbali, chunguza chati nne kwa pamoja na uweke arifa zinazoendelea kufanya kazi hata baada ya kufunga kichupo cha kivinjari.</p>

<p align="center"><a href="#market-data"><kbd>Funguo za API zinahitajika · Hapana</kbd></a> &nbsp; <a href="#market-data"><kbd>Usajili kwenye soko unahitajika · Hapana</kbd></a> &nbsp; <a href="#market-data"><kbd>Telemetria ya programu · Hakuna</kbd></a> &nbsp; <a href="#license"><kbd>Gharama · Bila malipo</kbd></a></p>

<p align="center"><a href="https://xacharts.com/">xacharts.com</a> · <a href="https://github.com/xa-btc/xa-charts/releases/latest"><kbd>↓ Vipakuliwa vya Windows x64</kbd></a> · <a href="#get-started">Usanidi</a> · <a href="#build-the-four-chart-view">Mwongozo wa hatua kwa hatua</a> · <a href="#set-a-price-alert">Arifa za bei</a> · <a href="#known-issues">Matatizo yanayojulikana</a> · <a href="#build-from-source">Unda programu kutoka kwa msimbo chanzo</a> · <a href="../../CHANGELOG.md">Kumbukumbu ya mabadiliko</a> · <a href="#languages">74 Lugha</a> · <a href="../../README.md">English</a></p>

<p align="center"><a href="../../docs/workspace.png"><img src="../../docs/workspace.png" alt="Chati nne za mishumaa za BTC, ETH, SOL na HYPE zenye vipindi vya saa moja kando ya orodha ya ufuatiliaji ya Coinbase"></a></p>

<p align="center"><em>Picha ya skrini inaonyesha maktaba binafsi yenye viashiria 2,519. Kifurushi cha Windows kina <a href="../../Indicators/XA/">viashiria 69 vya XA</a>.</em></p>

## Njia zaidi za kuchunguza soko

| Chati | Viashiria | Soko |
| :--- | :--- | :--- |
| Mwongozo wa chart (57) · 1×1 – 8×8 | <a href="../../Indicators/XA/">viashiria 69 vya XA</a> | Tafuta kwenye mabaki |
| Mabadiliko | Wasifu wa kiasi | Alamu za kiasi |
| Cheza tena | Kihariri cha Pine | Uchambuzi wa kipepeo |

- Kwenye chati ya USD, chagua <strong>Tafuta kwenye mabaki</strong> ili kuangalia bei ya mali ileile katika masoko tofauti.
- Ongeza Bollinger Bands kupitia <strong>Viashiria</strong> au chunguza hati ya programu katika <strong>Kihariri cha Pine</strong>. Kiwango cha utangamano na Pine hutegemea hati husika.
- Fanya mazoezi ukitumia <strong>Uchambuzi wa kipepeo</strong> kwenye kivinjari chako. Maagizo ya majaribio hayatumwi kamwe kwa dalali.

<strong>Nakopi .pine</strong> → <strong>Indicators/</strong> → <strong>Viashiria</strong> → <strong>Gawanya tena</strong>

<a name="get-started"></a>

## Anza kutumia XA Charts kwenye Windows x64

Chagua kisakinishi au faili la ZIP la programu inayotumika bila kusakinishwa kutoka <a href="https://github.com/xa-btc/xa-charts/releases/latest">Vipakuliwa vya Windows</a> ikiwa vinapatikana, au <a href="#build-from-source">unda programu kutoka kwa msimbo chanzo</a>. Vifurushi vya Windows havina sahihi ya kidijitali. Kabla ya kufungua faili, hakikisha thamani yake ya uthibitishaji inalingana na ile iliyo kwenye <code>SHA256SUMS.txt</code>.

Vifurushi vyote viwili vya Windows vinajumuisha Node.js. Huhitaji kuisakinisha kando.

1. Endesha kisakinishi au toa yaliyomo kwenye faili la ZIP na uyaweke kwenye folda unayoweza kuandikia. Weka <code>XA Charts.exe</code> pamoja na faili zake saidizi.
2. Fungua <code>XA Charts.exe</code> mara moja. Kagua <strong>Mabara ya data</strong>, kisha chagua <strong>Chapa ya kuanza</strong> ikiwa kivinjari hakifunguki chenyewe. Lango chaguomsingi la kompyuta yako ni <code>4337</code>.
3. Fungua <strong>Orodha ya ufuatiliaji</strong> na uchague soko na jozi ya sarafu, kwa mfano <code>BTC-USD</code> kwenye Coinbase.

Tayari unatumia XA Charts? <a href="../../packaging/README.md#upgrade-a-workspace">Hifadhi nakala rudufu ya nafasi yako ya kazi</a> kabla ya kubadilisha faili zozote.

<a name="build-the-four-chart-view"></a>

## Panga chati nne kama zilivyo kwenye picha

Je, bei ya Bitcoin ilibadilika kabla ya ile ya Ether? Pangilia mishumaa yake kulingana na muda ili uone bei iliyobadilika kwanza.

1. Katika <strong>Mwongozo wa chart</strong>, chagua <code>2×2</code>. Weka chati zote nne katika kundi moja.
2. Chini ya <strong>Fanya katika muundo</strong>, washa <strong>Kipindi</strong>, <strong>Masafa ya tarehe</strong> na <strong>Mchanga</strong>. Acha <strong>Alama</strong> ikiwa imezimwa ili kila chati ibaki na jozi yake.
3. Chagua chati moja baada ya nyingine na uweke <code>BTC-USD</code>, <code>ETH-USD</code>, <code>SOL-USD</code> na <code>HYPE-USD</code> kutoka kwenye orodha ya ufuatiliaji ya Coinbase. Unaweza kutumia jozi nyingine yoyote inayopatikana.
4. Chagua <code>1h</code> na usogeze kishale cha msalaba ili kulinganisha bei za wakati mmoja kwenye chati zote nne. Ili kuhifadhi picha, chagua <strong>Nenda picha</strong> → <strong>Hifadhi muundo PNG</strong>.

Kipindi husawazisha muda wa mishumaa. Masafa ya tarehe husawazisha kiwango cha kukuza.

<a name="set-a-price-alert"></a>

### Weka arifa ya bei

1. Kwenye chati inayotumika, chagua <strong>Alama</strong>. Katika <strong>Hali</strong>, chagua <strong>bei inavuka kiwango</strong>, ingiza bei, kisha katika <strong>Utoaji</strong>, chagua <strong>Alamu pekee ya kurekodi</strong>.
2. Chagua <strong>Andika mawasiliano</strong>. Bei inapovuka kiwango ulichoweka, angalia <strong>Kumbukumbu ya arifa</strong>.

Acha programu ya kompyuta ikiendelea kufanya kazi na uhakikishe kompyuta haiingii katika hali ya usingizi. Sauti na arifa ibukizi zinahitaji kichupo cha kivinjari kiwe wazi. Mtiririko wa data ukikatika, baadhi ya arifa huenda zisirekodiwe.

<a name="market-data"></a>

## Data ya soko na faragha

Chati zinazoonyesha bei za sasa hutumia API za masoko zilizo wazi kwa umma. Unaweza kufuatilia bei bila akaunti au ufunguo wa API. Katika <strong>Mabara ya data</strong>, chagua vyanzo vya data vinavyoruhusiwa kuunganishwa.

XA Charts haitumi takwimu za matumizi. Watoa huduma za data huona maombi ya data ya soko. Ukiunganisha huduma za ziada, huenda zikahitaji taarifa za kuingia na kutuma arifa mahali unapochagua.

<a name="known-issues"></a>

## Matatizo yanayojulikana

Baadhi ya masoko huzuia maombi kulingana na nchi ya anwani ya IP. Huduma pia inaweza kukatika. Tumia VPN tu ikiwa sheria za eneo lako na masharti ya soko yanaruhusu.

1. <strong>XA Charts.exe</strong> → <strong>Mabara ya data</strong> · <strong>◉ Hali ya mabano</strong> → <strong>Mabara ya data</strong>
2. <strong>Soko</strong> → <strong>Tafuta tovuti au mifumo</strong> → `Coinbase`
3. Soko la ubadilishaji → **Zima**

Chati na arifa hazitapokea tena data kutoka kwenye chanzo kilichozimwa. ↩ Mabara ya data → Ndiyo → Soko la ubadilishaji → **Washa**

Hili ni toleo la awali. Huenda bado kuna hitilafu ambazo hazijarekebishwa au kugunduliwa.

<a name="build-from-source"></a>

## Unda programu kutoka kwa msimbo chanzo

Kwenye Windows x64, tumia nakala mpya ya msimbo chanzo isiyobadilishwa, kando na programu yoyote iliyosakinishwa inayotumika. Sakinisha Node.js 26.15.1+ pamoja na npm, Python 3.12+, toleo thabiti la Rust pamoja na MSVC na Visual Studio Build Tools pamoja na C++ na Windows SDK. Endesha amri hizi katika PowerShell ukiwa kwenye folda ya mradi.

```powershell
npm ci
npm test
python -B scripts/build.py --no-pause
& '.\XA Charts.exe'
```

Kabla ya kubadilisha faili tekelezi, <a href="../../scripts/build.py">hati ya kuunda programu</a> hukagua vitegemezi, usanifu wa mfumo na toleo. Ongeza <code>--offline</code> ikiwa matoleo yaliyobainishwa ya vitegemezi vya Rust yamehifadhiwa kwenye kache.

Kwa hesabu za Pine zinazofanywa ndani ya kipindi cha mshumaa mmoja, <code>npm run setup:intrabar</code> hukagua mazingira ya kuendesha mchakato saidizi na kupakua nakala iliyothibitishwa ikihitajika. Mazingira hayo tayari yamo kwenye <a href="../../packaging/README.md">vifurushi vya Windows</a>.

## Linda nafasi yako ya kazi

Hamisha mipangilio ya chati kutoka kwenye kivinjari, funga programu ya kompyuta na uhifadhi nakala rudufu ya <code>data/</code> na <code>Indicators/</code> pamoja. Unaporejesha data, tumia wasifu uleule wa kivinjari, jina lilelile la seva pangishi na lango lilelile. Toleo linalotumika bila kusakinishwa pia hutumia hifadhi ya kivinjari.

Unaporipoti hitilafu, taja toleo, <code>buildId</code> ikiwa inapatikana, hatua za kurudia hitilafu, matokeo uliyotarajia na matokeo halisi. Ondoa taarifa za faragha, tokeni na hati za programu kwenye picha za skrini na kumbukumbu za matukio. Usiambatishe kamwe hifadhidata au folda ya usakinishaji.

<a name="license"></a>

## Leseni na shukrani

XA Charts inatolewa chini ya leseni ya <a href="../../LICENSE">AGPL-3.0-or-later</a>. Sambaza faili za programu zilizokusanywa pamoja na msimbo chanzo unaolingana nazo na uhifadhi <a href="../../notices/">taarifa za wahusika wengine</a>. Masharti ya kila mtoa huduma yanatumika kwa data yake ya soko.

Chati hutumia <a href="https://www.tradingview.com/lightweight-charts/">Lightweight Charts™ by TradingView</a>. XA Charts ni programu huru isiyohusiana na TradingView.

<a name="languages"></a>

## 74 Lugha

<p align="center" dir="ltr"><a href="af.md" lang="af" dir="auto">Afrikaans</a> · <a href="az.md" lang="az" dir="auto">Azərbaycanca</a> · <a href="id.md" lang="id" dir="auto">Bahasa Indonesia</a> · <a href="ms.md" lang="ms" dir="auto">Bahasa Melayu</a> · <a href="bs.md" lang="bs" dir="auto">Bosanski</a> · <a href="ca.md" lang="ca" dir="auto">Català</a> · <a href="cs.md" lang="cs" dir="auto">Čeština</a> · <a href="da.md" lang="da" dir="auto">Dansk</a> · <a href="de.md" lang="de" dir="auto">Deutsch</a> · <a href="et.md" lang="et" dir="auto">Eesti</a></p>

<p align="center" dir="ltr"><a href="../../README.md" lang="en" dir="auto">English</a> · <a href="es.md" lang="es" dir="auto">Español</a> · <a href="eu.md" lang="eu" dir="auto">Euskara</a> · <a href="fil.md" lang="fil" dir="auto">Filipino</a> · <a href="fr.md" lang="fr" dir="auto">Français</a> · <a href="ga.md" lang="ga" dir="auto">Gaeilge</a> · <a href="ha.md" lang="ha" dir="auto">Hausa</a> · <a href="hr.md" lang="hr" dir="auto">Hrvatski</a> · <a href="ig.md" lang="ig" dir="auto">Igbo</a> · <a href="is.md" lang="is" dir="auto">Íslenska</a></p>

<p align="center" dir="ltr"><a href="it.md" lang="it" dir="auto">Italiano</a> · <a href="sw.md" lang="sw" dir="auto">Kiswahili</a> · <a href="ku.md" lang="ku" dir="auto">Kurdî</a> · <a href="lv.md" lang="lv" dir="auto">Latviešu</a> · <a href="lt.md" lang="lt" dir="auto">Lietuvių</a> · <a href="hu.md" lang="hu" dir="auto">Magyar</a> · <a href="nl.md" lang="nl" dir="auto">Nederlands</a> · <a href="nb.md" lang="nb" dir="auto">Norsk bokmål</a> · <a href="pl.md" lang="pl" dir="auto">Polski</a> · <a href="pt-BR.md" lang="pt-BR" dir="auto">Português (Brasil)</a></p>

<p align="center" dir="ltr"><a href="pt-PT.md" lang="pt-PT" dir="auto">Português (Portugal)</a> · <a href="ro.md" lang="ro" dir="auto">Română</a> · <a href="sq.md" lang="sq" dir="auto">Shqip</a> · <a href="sk.md" lang="sk" dir="auto">Slovenčina</a> · <a href="sl.md" lang="sl" dir="auto">Slovenščina</a> · <a href="fi.md" lang="fi" dir="auto">Suomi</a> · <a href="sv.md" lang="sv" dir="auto">Svenska</a> · <a href="vi.md" lang="vi" dir="auto">Tiếng Việt</a> · <a href="tr.md" lang="tr" dir="auto">Türkçe</a> · <a href="el.md" lang="el" dir="auto">Ελληνικά</a></p>

<p align="center" dir="ltr"><a href="be.md" lang="be" dir="auto">Беларуская</a> · <a href="bg.md" lang="bg" dir="auto">Български</a> · <a href="mk.md" lang="mk" dir="auto">Македонски</a> · <a href="mn.md" lang="mn" dir="auto">Монгол</a> · <a href="ru.md" lang="ru" dir="auto">Русский</a> · <a href="sr.md" lang="sr" dir="auto">Српски</a> · <a href="uk.md" lang="uk" dir="auto">Українська</a> · <a href="kk.md" lang="kk" dir="auto">Қазақша</a> · <a href="hy.md" lang="hy" dir="auto">Հայերեն</a> · <a href="he.md" lang="he" dir="auto">עברית</a></p>

<p align="center" dir="ltr"><a href="ur.md" lang="ur" dir="auto">اردو</a> · <a href="ar.md" lang="ar" dir="auto">العربية</a> · <a href="fa.md" lang="fa" dir="auto">فارسی</a> · <a href="ps.md" lang="ps" dir="auto">پښتو</a> · <a href="ne.md" lang="ne" dir="auto">नेपाली</a> · <a href="mr.md" lang="mr" dir="auto">मराठी</a> · <a href="hi.md" lang="hi" dir="auto">हिन्दी</a> · <a href="bn.md" lang="bn" dir="auto">বাংলা</a> · <a href="pa.md" lang="pa" dir="auto">ਪੰਜਾਬੀ</a> · <a href="gu.md" lang="gu" dir="auto">ગુજરાતી</a></p>

<p align="center" dir="ltr"><a href="ta.md" lang="ta" dir="auto">தமிழ்</a> · <a href="te.md" lang="te" dir="auto">తెలుగు</a> · <a href="kn.md" lang="kn" dir="auto">ಕನ್ನಡ</a> · <a href="ml.md" lang="ml" dir="auto">മലയാളം</a> · <a href="th.md" lang="th" dir="auto">ไทย</a> · <a href="lo.md" lang="lo" dir="auto">ລາວ</a> · <a href="my.md" lang="my" dir="auto">မြန်မာ</a> · <a href="ka.md" lang="ka" dir="auto">ქართული</a> · <a href="ko.md" lang="ko" dir="auto">한국어</a> · <a href="am.md" lang="am" dir="auto">አማርኛ</a></p>

<p align="center" dir="ltr"><a href="km.md" lang="km" dir="auto">ខ្មែរ</a> · <a href="ja.md" lang="ja" dir="auto">日本語</a> · <a href="zh-Hans.md" lang="zh-Hans" dir="auto">简体中文</a> · <a href="zh-Hant.md" lang="zh-Hant" dir="auto">繁體中文</a></p>
