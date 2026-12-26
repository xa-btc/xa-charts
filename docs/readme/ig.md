<h1 align="center"><img src="../../src/public/xa.png" alt="" width="42" height="42" align="absmiddle"> XA Charts</h1>

<p align="center"><strong>Chaati ego dijitalụ na ọkwa gbasara ọnụ ahịa n’efu maka Windows</strong><br>Tụlee ọnụ ahịa dị ugbu a n’ebe mgbanwe ego dị iche iche, nyochaa chaati anọ n’akụkụ ibe ha ma hazie ọkwa ga-anọgide na-arụ ọrụ ọbụna mgbe ị mechiri taabụ ihe nchọgharị gị.</p>

<p align="center"><a href="#market-data"><kbd>A chọrọ igodo API · Mba</kbd></a> &nbsp; <a href="#market-data"><kbd>A chọrọ ndebanye aha n’ebe mgbanwe ego · Mba</kbd></a> &nbsp; <a href="#market-data"><kbd>Izipụ data gbasara ojiji ngwa · Ọ dịghị</kbd></a> &nbsp; <a href="#license"><kbd>Ọnụ ego · N’efu</kbd></a></p>

<p align="center"><a href="https://xacharts.com/">xacharts.com</a> · <a href="https://github.com/xa-btc/xa-charts/releases/latest"><kbd>↓ Faịlụ Windows x64 ị nwere ike ibudata</kbd></a> · <a href="#get-started">Nwụnye na nhazi</a> · <a href="#build-the-four-chart-view">Nduzi nzọụkwụ site na nzọụkwụ</a> · <a href="#set-a-price-alert">Ọkwa gbasara ọnụ ahịa</a> · <a href="#known-issues">Nsogbu ndị a maara</a> · <a href="#build-from-source">Jiri koodu isi wuo ngwa ahụ</a> · <a href="../../CHANGELOG.md">Ndekọ mgbanwe</a> · <a href="#languages">74 Asụsụ</a> · <a href="../../README.md">English</a></p>

<p align="center"><a href="../../docs/workspace.png"><img src="../../docs/workspace.png" alt="Chaati kandụl anọ nke BTC, ETH, SOL na HYPE n’akụkụ ndepụta nlekota Coinbase, nke kandụl ọ bụla na-anọchi anya otu awa"></a></p>

<p align="center"><em>Foto ihuenyo a na-egosi nchịkọta nkeonwe nwere ihe ngosi 2,519. Ngwugwu Windows nwere <a href="../../Indicators/XA/">ihe ngosi XA 69</a>.</em></p>

## Ụzọ ndị ọzọ ị ga-esi nyochaa ahịa

| Chaatị | Ihe ngosi | Agụrụ aka |
| :--- | :--- | :--- |
| Ntụzi ihe nke chart (57) · 1×1 – 8×8 | <a href="../../Indicators/XA/">ihe ngosi XA 69</a> | Nwalee ụlọ ọrụ |
| Ihe ndị na-akwado | Nkesa oke azụmahịa n’ọnụahịa dị iche iche | Nkwa |
| Megharịa | Ihe ndezi Pine | Ihe na-eme n'aka |

- Na chaati ọnụ ahịa dị na USD, họrọ <strong>Nwalee ụlọ ọrụ</strong> ka ị lelee ọnụ ahịa otu akụ ahụ n’ebe mgbanwe ego dị iche iche.
- Si na <strong>Ihe ngosi</strong> tinye Bollinger Bands ma ọ bụ nyochaa skrịptụ na <strong>Ihe ndezi Pine</strong>. Ogo nkwado Pine na-adabere na skrịptụ ọ bụla.
- Jiri <strong>Ihe na-eme n&#x27;aka</strong> mụọ ịzụ ahịa n’ihe nchọgharị gị. A naghị ezigara onye na-ere ahịa n’aha gị iwu ịzụ ma ọ bụ ire ndị a e ji amụ ihe.

<strong>Detuo .pine</strong> → <strong>Indicators/</strong> → <strong>Ihe ngosi</strong> → <strong>Nweta data ọhụrụ</strong>

<a name="get-started"></a>

## Bido na Windows x64

Mgbe ha dị, họrọ ihe nrụnye ma ọ bụ faịlụ ZIP ị pụrụ iji na-enweghị nrụnye na <a href="https://github.com/xa-btc/xa-charts/releases/latest">Faịlụ Windows ị nwere ike ibudata</a>, ma ọ bụ <a href="#build-from-source">jiri koodu isi wuo ngwa ahụ</a>. Ngwugwu Windows enweghị mbinye aka dijitalụ. Tupu ị mepee faịlụ ahụ, jiri <code>SHA256SUMS.txt</code> nyochaa na ọ dị ka e si wepụta ya.

Ngwugwu Windows abụọ ahụ nwere Node.js. Ọ dịghị mkpa ịwụnye ya iche.

1. Malite ihe nrụnye ma ọ bụ wepụ faịlụ ndị dị na ZIP tinye ha na folda ị nwere ike ideba faịlụ na ya. Debe <code>XA Charts.exe</code> na faịlụ ndị na-enyere ya aka n’otu ebe.
2. Malite <code>XA Charts.exe</code> otu ugboro. Lelee <strong>Otu ọrụ data</strong>, họrọzie <strong>Meepe akwụkwọ</strong> ma ọ bụrụ na ihe nchọgharị emepeghị n’onwe ya. Pọt ndabara dị na kọmputa gị bụ <code>4337</code>.
3. Mepee <strong>Ndepụta nlekọta</strong> ma họrọ ebe mgbanwe ego na ụzọ ego abụọ a na-agbanwerịta, dịka <code>BTC-USD</code> na Coinbase.

Ị na-eji XA Charts ugbua? <a href="../../packaging/README.md#upgrade-a-workspace">Chekwaa nnomi ndabere nke ebe ọrụ gị</a> tupu ị dochie faịlụ ọ bụla.

<a name="build-the-four-chart-view"></a>

## Hazie chaati anọ ka ha dị ka ndị dị na foto

Ọnụ ahịa Bitcoin ọ gbanwere tupu nke Ether? Dozie kandụl ha n’ahịrị ka ị hụ nke ọnụ ahịa ya bu ụzọ gbanwee.

1. Na <strong>Nhazi chaatị</strong>, họrọ <code>2×2</code>. Debe chaati anọ ahụ n’otu ìgwè.
2. N’okpuru <strong>Gbanwee n&#x27;usoro</strong>, gbanye <strong>Ogologo oge</strong>, <strong>Oke ụbọchị</strong> na <strong>Oghere</strong>. Hapụ <strong>Akara</strong> ka ọ gbanyụrụ ka chaati ọ bụla jide ụzọ ego nke ya.
3. Họrọ chaati ndị ahụ n’otu n’otu ma họọrọ ha <code>BTC-USD</code>, <code>ETH-USD</code>, <code>SOL-USD</code> na <code>HYPE-USD</code> n’usoro ahụ na ndepụta nlekota Coinbase. Ị nwere ike iji ụzọ ego ọ bụla ọzọ dị ebe ahụ dochie nke ọ bụla.
4. Họrọ <code>1h</code> ma bugharịa akara obe ka ị tụlee otu oge ahụ na chaati anọ ahụ. Iji chekwaa foto, họrọ <strong>Were foto ihuenyo</strong> → <strong>Chekwaa nhazi ka PNG</strong>.

Ogologo oge na-eme ka ogologo oge kandụl bụrụ otu. Oke ụbọchị na-eme ka ogo mbugharị bụrụ otu.

<a name="set-a-price-alert"></a>

### Hazie ọkwa gbasara ọnụ ahịa

1. Na chaati ị na-eji ugbu a, họrọ <strong>+ Mgbakọ</strong>. Họrọ <strong>ọnụahịa gafere ọkwa</strong> maka <strong>Ihe</strong>, tinye ọnụ ahịa ma họrọ <strong>Oghere naanị</strong> maka <strong>Iji</strong>.
2. Họrọ <strong>Meezu ihe na-eme</strong>. Mgbe ọnụ ahịa gafere ogo ị họọrọ, lelee <strong>Ndekọ ịdọ aka ná ntị</strong>.

Hapụ ngwa kọmputa ka ọ na-arụ ọrụ ma hụ na kọmputa gị abanyeghị n’ọnọdụ ụra. Taabụ ihe nchọgharị ga-emeghe ka ị nụ ụda ma hụ ọkwa ndị na-apụta na ihuenyo. Ọ bụrụ na mbata data akwụsịtụ, ụfọdụ ọkwa nwere ike ịghara ịbanye na ndekọ.

<a name="market-data"></a>

## Data ahịa na nzuzo

Chaati ndị na-egosi ọnụ ahịa dị ugbu a na-eji API ebe mgbanwe ego mepere nye ọha. Ị nwere ike iso mgbanwe ọnụ ahịa na-enweghị akaụntụ ma ọ bụ igodo API. Na <strong>Otu ọrụ data</strong>, họrọ isi iyi data ndị ị ga-ekwe ka ha jikọọ.

XA Charts anaghị ezipụ data nyocha gbasara otu i si eji ya. Ndị na-eweta data na-ahụ arịrịọ maka data ahịa. Ọ bụrụ na ị họrọ ijikọ ọrụ ndị ọzọ, ha nwere ike ịchọ nkọwa nbanye ma zipụ ọkwa n’ebe ndị ị họọrọ.

<a name="known-issues"></a>

## Nsogbu ndị a maara

Ụfọdụ ahịa mgbanwe na-egbochi arịrịọ dabere na obodo adreesị IP. Ọrụ nwekwara ike ịkwụsị. Jiri VPN naanị ma iwu obodo na usoro ahịa ahụ kwere.

1. <strong>XA Charts.exe</strong> → <strong>Otu ọrụ data</strong> · <strong>◉ Status feed</strong> → <strong>Otu ọrụ data</strong>
2. <strong>Agụrụ aka</strong> → <strong>Chọọ ebe ma ọ bụ akwụkwọ</strong> → `Coinbase`
3. Ahịa mgbanwe → **Kwụsị ya ịrụ ọrụ**

Chaatị na ọkwa agaghịzi enweta data site na ebe ahụ ị gbanyụrụ. ↩ Otu ọrụ data → Agbanyụrụ → Ahịa mgbanwe → **Mee ka ọ rụọ ọrụ**

Nke a bụ ụdị mbụ. Ụfọdụ njehie nwere ike ịdị na-edozibeghị ma ọ bụ na-achọpụtabeghị.

<a name="build-from-source"></a>

## Jiri koodu isi wuo ngwa ahụ

Jiri nnomi koodu ọrụ dị ọcha maka Windows x64 nke dị iche na nrụnye ọ bụla na-arụ ọrụ ugbu a. Wụnye Node.js 26.15.1 ma ọ bụ nke ka ọhụrụ na npm, Python 3.12 ma ọ bụ nke ka ọhụrụ, ụdị Rust kwụsiri ike na MSVC, tinyere Visual Studio Build Tools nwere C++ na Windows SDK. Mepee PowerShell na folda ọrụ ahụ ma mee iwu ndị a.

```powershell
npm ci
npm test
python -B scripts/build.py --no-pause
& '.\XA Charts.exe'
```

<a href="../../scripts/build.py">Skrịptụ e ji ewu ngwa</a> na-enyocha ngwanrọ ndị a chọrọ, nhazi usoro kọmputa na ụdị ngwanrọ tupu ọ dochie faịlụ mmemme ahụ. Tinye <code>--offline</code> ma ọ bụrụ na e debere ụdị ngwanrọ ndị Rust chọrọ kpọmkwem na nchekwa nwa oge.

Maka mgbakọ Pine a na-eme n’ime oge otu kandụl, <code>npm run setup:intrabar</code> na-enyocha gburugburu ebe mmemme na-arụ ọrụ n’azụ na-agba ma budata nnomi a nwalere ma ọ bụrụ na ọ dị mkpa. Ọ dịlarị na <a href="../../packaging/README.md">ngwugwu Windows</a>.

## Chebe ebe ọrụ gị

Bupụ nhazi chaati ndị dị n’ihe nchọgharị gị, mechie ngwa kọmputa ma chekwaa nnomi ndabere nke <code>data/</code> na <code>Indicators/</code> ọnụ. Mgbe ị na-eweghachi ha, jiri otu profaịlụ ihe nchọgharị, aha kọmputa nnabata na pọtụ nke i ji na mbụ. Ụdị a na-eji na-enweghị nrụnye na-ejikwa nchekwa ihe nchọgharị.

Mgbe ị na-akọ nsogbu, tinye ụdị ngwa, <code>buildId</code> ma ọ bụrụ na ọ dị, nzọụkwụ ndị ga-eme ka nsogbu ahụ pụta ọzọ, ihe ị tụrụ anya ya na ihe mere n’ezie. Wepụ ozi nzuzo, token na skrịptụ na foto ihuenyo na ndekọ. Etinyekwala nchekwa data ma ọ bụ folda nrụnye dịka mgbakwunye ma ọlị.

<a name="license"></a>

## Ikikere na ekele

A na-enye ikikere iji XA Charts n’okpuru <a href="../../LICENSE">AGPL-3.0-or-later</a>. Mgbe ị na-ekesa faịlụ mmemme a chịkọtara, tinyekwa koodu isi ha kwekọrọ ma debe <a href="../../notices/">ọkwa sitere n’aka ndị ọzọ</a>. Usoro onye ọ bụla na-eweta data metụtara data ahịa ọ na-enye.

Chaati na-eji <a href="https://www.tradingview.com/lightweight-charts/">Lightweight Charts™ by TradingView</a>. XA Charts na-arụ ọrụ n’adabereghị na TradingView.

<a name="languages"></a>

## 74 Asụsụ

<p align="center" dir="ltr"><a href="af.md" lang="af" dir="auto">Afrikaans</a> · <a href="az.md" lang="az" dir="auto">Azərbaycanca</a> · <a href="id.md" lang="id" dir="auto">Bahasa Indonesia</a> · <a href="ms.md" lang="ms" dir="auto">Bahasa Melayu</a> · <a href="bs.md" lang="bs" dir="auto">Bosanski</a> · <a href="ca.md" lang="ca" dir="auto">Català</a> · <a href="cs.md" lang="cs" dir="auto">Čeština</a> · <a href="da.md" lang="da" dir="auto">Dansk</a> · <a href="de.md" lang="de" dir="auto">Deutsch</a> · <a href="et.md" lang="et" dir="auto">Eesti</a></p>

<p align="center" dir="ltr"><a href="../../README.md" lang="en" dir="auto">English</a> · <a href="es.md" lang="es" dir="auto">Español</a> · <a href="eu.md" lang="eu" dir="auto">Euskara</a> · <a href="fil.md" lang="fil" dir="auto">Filipino</a> · <a href="fr.md" lang="fr" dir="auto">Français</a> · <a href="ga.md" lang="ga" dir="auto">Gaeilge</a> · <a href="ha.md" lang="ha" dir="auto">Hausa</a> · <a href="hr.md" lang="hr" dir="auto">Hrvatski</a> · <a href="ig.md" lang="ig" dir="auto">Igbo</a> · <a href="is.md" lang="is" dir="auto">Íslenska</a></p>

<p align="center" dir="ltr"><a href="it.md" lang="it" dir="auto">Italiano</a> · <a href="sw.md" lang="sw" dir="auto">Kiswahili</a> · <a href="ku.md" lang="ku" dir="auto">Kurdî</a> · <a href="lv.md" lang="lv" dir="auto">Latviešu</a> · <a href="lt.md" lang="lt" dir="auto">Lietuvių</a> · <a href="hu.md" lang="hu" dir="auto">Magyar</a> · <a href="nl.md" lang="nl" dir="auto">Nederlands</a> · <a href="nb.md" lang="nb" dir="auto">Norsk bokmål</a> · <a href="pl.md" lang="pl" dir="auto">Polski</a> · <a href="pt-BR.md" lang="pt-BR" dir="auto">Português (Brasil)</a></p>

<p align="center" dir="ltr"><a href="pt-PT.md" lang="pt-PT" dir="auto">Português (Portugal)</a> · <a href="ro.md" lang="ro" dir="auto">Română</a> · <a href="sq.md" lang="sq" dir="auto">Shqip</a> · <a href="sk.md" lang="sk" dir="auto">Slovenčina</a> · <a href="sl.md" lang="sl" dir="auto">Slovenščina</a> · <a href="fi.md" lang="fi" dir="auto">Suomi</a> · <a href="sv.md" lang="sv" dir="auto">Svenska</a> · <a href="vi.md" lang="vi" dir="auto">Tiếng Việt</a> · <a href="tr.md" lang="tr" dir="auto">Türkçe</a> · <a href="el.md" lang="el" dir="auto">Ελληνικά</a></p>

<p align="center" dir="ltr"><a href="be.md" lang="be" dir="auto">Беларуская</a> · <a href="bg.md" lang="bg" dir="auto">Български</a> · <a href="mk.md" lang="mk" dir="auto">Македонски</a> · <a href="mn.md" lang="mn" dir="auto">Монгол</a> · <a href="ru.md" lang="ru" dir="auto">Русский</a> · <a href="sr.md" lang="sr" dir="auto">Српски</a> · <a href="uk.md" lang="uk" dir="auto">Українська</a> · <a href="kk.md" lang="kk" dir="auto">Қазақша</a> · <a href="hy.md" lang="hy" dir="auto">Հայերեն</a> · <a href="he.md" lang="he" dir="auto">עברית</a></p>

<p align="center" dir="ltr"><a href="ur.md" lang="ur" dir="auto">اردو</a> · <a href="ar.md" lang="ar" dir="auto">العربية</a> · <a href="fa.md" lang="fa" dir="auto">فارسی</a> · <a href="ps.md" lang="ps" dir="auto">پښتو</a> · <a href="ne.md" lang="ne" dir="auto">नेपाली</a> · <a href="mr.md" lang="mr" dir="auto">मराठी</a> · <a href="hi.md" lang="hi" dir="auto">हिन्दी</a> · <a href="bn.md" lang="bn" dir="auto">বাংলা</a> · <a href="pa.md" lang="pa" dir="auto">ਪੰਜਾਬੀ</a> · <a href="gu.md" lang="gu" dir="auto">ગુજરાતી</a></p>

<p align="center" dir="ltr"><a href="ta.md" lang="ta" dir="auto">தமிழ்</a> · <a href="te.md" lang="te" dir="auto">తెలుగు</a> · <a href="kn.md" lang="kn" dir="auto">ಕನ್ನಡ</a> · <a href="ml.md" lang="ml" dir="auto">മലയാളം</a> · <a href="th.md" lang="th" dir="auto">ไทย</a> · <a href="lo.md" lang="lo" dir="auto">ລາວ</a> · <a href="my.md" lang="my" dir="auto">မြန်မာ</a> · <a href="ka.md" lang="ka" dir="auto">ქართული</a> · <a href="ko.md" lang="ko" dir="auto">한국어</a> · <a href="am.md" lang="am" dir="auto">አማርኛ</a></p>

<p align="center" dir="ltr"><a href="km.md" lang="km" dir="auto">ខ្មែរ</a> · <a href="ja.md" lang="ja" dir="auto">日本語</a> · <a href="zh-Hans.md" lang="zh-Hans" dir="auto">简体中文</a> · <a href="zh-Hant.md" lang="zh-Hant" dir="auto">繁體中文</a></p>
