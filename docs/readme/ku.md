<h1 align="center"><img src="../../src/public/xa.png" alt="" width="42" height="42" align="absmiddle"> XA Charts</h1>

<p align="center"><strong>Grafîkên krîptopereyan û hişyariyên bihayê ji bo Windowsê, hemû belaş</strong><br>Bihayên zindî li ser borsayên cuda berawird bikin, çar grafîkan li kêleka hev binirxînin û hişyariyan saz bikin ku piştî girtina hilpekîna gerokê jî bixebitin.</p>

<p align="center"><a href="#market-data"><kbd>Mifteyên API pêwîst in? · Na</kbd></a> &nbsp; <a href="#market-data"><kbd>Tomarbûna li borsayê pêwîst e? · Na</kbd></a> &nbsp; <a href="#market-data"><kbd>Telemetrîya sepanê · Nîne</kbd></a> &nbsp; <a href="#license"><kbd>Biha · Belaş</kbd></a></p>

<p align="center"><a href="https://xacharts.com/">xacharts.com</a> · <a href="https://github.com/xa-btc/xa-charts/releases/latest"><kbd>↓ Daxistin ji bo Windows x64ê</kbd></a> · <a href="#get-started">Sazkirin</a> · <a href="#build-the-four-chart-view">Rêberiya gav bi gav</a> · <a href="#set-a-price-alert">Hişyariyên bihayê</a> · <a href="#known-issues">Pirsgirêkên naskirî</a> · <a href="#build-from-source">Avakirin ji koda çavkanî</a> · <a href="../../CHANGELOG.md">Tomara guherînan</a> · <a href="#languages">74 Ziman</a> · <a href="../../README.md">English</a></p>

<p align="center"><a href="../../docs/workspace.png"><img src="../../docs/workspace.png" alt="Çar grafîkên bi mûmên yeksaetî ji bo BTC, ETH, SOL û HYPE li kêleka lîsteya şopandinê ya Coinbase"></a></p>

<p align="center"><em>Wêneya ekranê pirtûkxaneyeke kesane ya bi 2.519 nîşanderan nîşan dide. Di pakêta Windowsê de <a href="../../Indicators/XA/">69 nîşanderên XA</a> hene.</em></p>

## Rêyên din ên vekolînê

| Grafîk | Nîşander | Bazar |
| :--- | :--- | :--- |
| Pêşveçûnên grafîkê (57) · 1×1 – 8×8 | <a href="../../Indicators/XA/">69 nîşanderên XA</a> | Pêvajo bo sîsteman |
| Çizik | Profîla hecma bazirganiyê | Pêşbînîyên bîr |
| Dîslîstin | Edîtora Pine | Tirşandin |

- Li ser grafîkeke bi USD, <strong>Pêvajo bo sîsteman</strong> hilbijêrin da ku hûn bihayê heman sermayeyê li ser borsayên cuda bibînin.
- Ji beşa <strong>Nîşander</strong> bendên Bollinger lê zêde bikin an jî di beşa <strong>Edîtora Pine</strong> de skrîptekê binirxînin. Lihevhatina bi Pine re li gorî skrîptê diguhere.
- Di geroka xwe de bi <strong>Tirşandin</strong> pratîkê bikin. Fermanên kirîn û firotinê yên simulasyonê qet ji navbeynkarekî re nayên şandin.

<strong>Kopî bike .pine</strong> → <strong>Indicators/</strong> → <strong>Nîşander</strong> → <strong>Nûvekirin</strong>

<a name="get-started"></a>

## Destpêkirin li ser Windows x64

Heke di beşa <a href="https://github.com/xa-btc/xa-charts/releases/latest">Daxistin ji bo Windowsê</a> de berdest be, sazker an arşîva ZIP ya guhêzbar hilbijêrin, an jî <a href="#build-from-source">sepanê ji koda çavkanî ava bikin</a>. Pakêtên Windowsê bê îmzeya dîjîtal in. Berî ku hûn pelê vekin, nirxa kontrolê ya pelê bi nirxên di <code>SHA256SUMS.txt</code> de berawird bikin.

Di her du pakêtên Windowsê de Node.js heye. Ne hewce ye ku hûn wê cuda saz bikin.

1. Sazkerê bimeşînin an jî naveroka arşîva ZIP derxin peldankeke ku hûn dikarin tê de binivîsin. Pelê <code>XA Charts.exe</code> û pelên alîkar ên wî di heman peldankê de bihêlin.
2. Pelê <code>XA Charts.exe</code> carekê bimeşînin. Li beşa <strong>Çavdêrîyên daneyan</strong> binêrin. Heke gerok bi xwe venebe, <strong>Grafîkê veke</strong> hilbijêrin. Porta herêmî ya pêşdestnîşankirî <code>4337</code> e.
3. Beşa <strong>Lîsteya şopandinê</strong> vekin û borsayekê û coteke bazirganiyê hilbijêrin, wek mînak <code>BTC-USD</code> li ser Coinbase.

Hûn jixwe XA Charts bi kar tînin? Berî ku hûn pelan biguherînin, vê gavê biavêjin – <a href="../../packaging/README.md#upgrade-a-workspace">Kopiyeke yedek a qada xebata xwe çêkin</a>.

<a name="build-the-four-chart-view"></a>

## Dîmena bi çar grafîkan ji nû ve çêkin

Gelo bihayê Bitcoin berî yê Ether guherî? Mûmên wan li gorî demê li ber hev rêz bikin da ku bibînin kîjan biha pêşî guherî.

1. Di beşa <strong>Rêxistina grafîkê</strong> de <code>2×2</code> hilbijêrin. Her çar grafîkan di heman komê de bihêlin.
2. Di beşa <strong>Synkoma di şablonê de</strong> de <strong>Navbera demê</strong>, <strong>Navbera dîrokan</strong> û <strong>Xêza çavdêrî</strong> çalak bikin. <strong>Sembol</strong> neçalak bihêlin da ku her grafîk cotê xwe biparêze.
3. Grafîkan yek bi yek hilbijêrin û ji lîsteya şopandinê ya Coinbase bi rêzê <code>BTC-USD</code>, <code>ETH-USD</code>, <code>SOL-USD</code> û <code>HYPE-USD</code> hilbijêrin. Li şûna wan hûn dikarin her coteke berdest bi kar bînin.
4. <code>1h</code> hilbijêrin û nîşankera xaçî bidin livandin da ku hûn heman kêliyê li ser her çar grafîkan berawird bikin. Ji bo tomarkirina wêneyekî, <strong>Wêneyê ekranê bigire</strong> → <strong>Rêzkirinê wek PNG tomar bike</strong> hilbijêrin.

Navbera demê dirêjahiya demê ya mûman hevdem dike. Navbera dîrokan mezin û biçûkkirinê hevdem dike.

<a name="set-a-price-alert"></a>

### Hişyariyeke bihayê saz bikin

1. Li ser grafîka çalak <strong>+ Pêşbînî</strong> hilbijêrin. Ji bo <strong>Şert</strong> vebijarka <strong>biha derbas dibe</strong> hilbijêrin, bihayekî binivîsin û ji bo <strong>Dahat</strong> vebijarka <strong>Tenê derxistina aler</strong> hilbijêrin.
2. <strong>Alart çêbikin</strong> hilbijêrin. Dema ku biha ji asta ku we destnîşan kiriye derbas bibe, li beşa <strong>Tomara hişyariyan</strong> binêrin.

Bihêlin ku sepana sermaseyê bixebite û nehêlin ku kompîutera we bikeve moda xewê. Ji bo dengan û pencereyên ku ji nişkê ve vedibin divê hilpekîneke gerokê vekirî be. Heke herikîna daneyan qut bibe, dibe ku hin hişyarî di tomarê de xuya nebin.

<a name="market-data"></a>

## Daneyên bazarê û nepenî

Grafîkên zindî APIyên giştî yên borsayan bi kar tînin. Hûn dikarin bêyî hesab an mifteya API bihayan bişopînin. Di beşa <strong>Çavdêrîyên daneyan</strong> de hilbijêrin ka kîjan çavkaniyên daneyan dikarin werin girêdan.

XA Charts tu daneyên analîza bikaranînê naşîne. Dabînkerên daneyan daxwazên ji bo daneyên bazarê dibînin. Dibe ku ji bo entegrasyonên bijarte agahiyên têketinê pêwîst bin û ew hişyariyan bişînin navnîşanên ku hûn hilbijêrin.

<a name="known-issues"></a>

## Pirsgirêkên naskirî

Hin borsayan li gorî welatê navnîşana IP daxwazan asteng dikin. Dibe ku xizmet jî qut bibe. Tenê dema ku qanûnên herêmî û şertên borsayê destûr didin VPN bi kar bîne.

1. <strong>XA Charts.exe</strong> → <strong>Çavdêrîyên daneyan</strong> · <strong>◉ Rewşa şert û merc</strong> → <strong>Çavdêrîyên daneyan</strong>
2. <strong>Bazar</strong> → <strong>Daxwazina cih an çavkanî</strong> → `Coinbase`
3. Borsa → **Neçalak bike**

Grafîk û hişyarî êdî ji çavkaniya girtî daneyan nagirin. ↩ Çavdêrîyên daneyan → Dewam → Borsa → **Çalak bike**

Ev guhertoyeke destpêkê ye. Dibe ku hîn çewtiyên çaresernekirî an nedîtî hebin.

<a name="build-from-source"></a>

## Avakirin ji koda çavkanî

Li ser Windows x64 kopiyeke paqij a koda çavkanî bi kar bînin û wê ji her sazkirineke ku dixebite cuda bihêlin. Node.js 26.15.1 an guhertoyeke nûtir bi npm re, Python 3.12 an guhertoyeke nûtir, guhertoya aram a Rust bi MSVC re û Visual Studio Build Tools bi C++ û Windows SDK re saz bikin. Ji peldanka projeyê van fermanan di PowerShell de bimeşînin.

```powershell
npm ci
npm test
python -B scripts/build.py --no-pause
& '.\XA Charts.exe'
```

Berî guherandina pelê pêkanbar, <a href="../../scripts/build.py">skrîpta avakirinê</a> girêdayiyan, avahîsazî û guhertoyê kontrol dike. Heke guhertoyên diyarkirî yên girêdayiyên Rust di bîra demkî de bin, <code>--offline</code> lê zêde bikin.

Ji bo hesabên Pine yên ku di dema çêbûna mûmekê de tên kirin, <code>npm run setup:intrabar</code> hawîrdora xebatê ya pêvajoya paşperdeyê kontrol dike û heke pêwîst be kopiyeke piştrastkirî dadixe. Ev hawîrdor jixwe di nav <a href="../../packaging/README.md">pakêtên Windowsê</a> de heye.

## Qada xebata xwe biparêzin

Rêzkirinên grafîkan ji geroka xwe derxin, sepana sermaseyê bigirin û kopiyeke yedek a <code>data/</code> û <code>Indicators/</code> bi hev re çêkin. Ji bo vegerandinê heman profîla gerokê, heman navê mêvandar û heman portê bi kar bînin. Guhertoya guhêzbar jî cihê hilanînê yê gerokê bi kar tîne.

Dema ku hûn çewtiyekê radigihînin, guhertoyê, heke berdest be <code>buildId</code>, gavên dubarekirina çewtiyê, encama bendewar û encama rastîn diyar bikin. Agahiyên taybet, token û skrîptan ji wêneyên ekranê û tomaran jê bibin. Qet danegehekê an peldanka sazkirinê pêve nekin.

<a name="license"></a>

## Lîsans û spasdarî

XA Charts di bin lîsansa <a href="../../LICENSE">AGPL-3.0-or-later</a> de tê belavkirin. Pelên bînerî bi koda çavkanî ya têkildar re belav bikin û <a href="../../notices/">agahdariyên aliyên sêyem</a> biparêzin. Ji bo daneyên bazarê yên her dabînkerekî şertên wî dabînkerî derbas dibin.

Grafîk <a href="https://www.tradingview.com/lightweight-charts/">Lightweight Charts™ by TradingView</a> bi kar tînin. XA Charts ji TradingView serbixwe ye.

<a name="languages"></a>

## 74 Ziman

<p align="center" dir="ltr"><a href="af.md" lang="af" dir="auto">Afrikaans</a> · <a href="az.md" lang="az" dir="auto">Azərbaycanca</a> · <a href="id.md" lang="id" dir="auto">Bahasa Indonesia</a> · <a href="ms.md" lang="ms" dir="auto">Bahasa Melayu</a> · <a href="bs.md" lang="bs" dir="auto">Bosanski</a> · <a href="ca.md" lang="ca" dir="auto">Català</a> · <a href="cs.md" lang="cs" dir="auto">Čeština</a> · <a href="da.md" lang="da" dir="auto">Dansk</a> · <a href="de.md" lang="de" dir="auto">Deutsch</a> · <a href="et.md" lang="et" dir="auto">Eesti</a></p>

<p align="center" dir="ltr"><a href="../../README.md" lang="en" dir="auto">English</a> · <a href="es.md" lang="es" dir="auto">Español</a> · <a href="eu.md" lang="eu" dir="auto">Euskara</a> · <a href="fil.md" lang="fil" dir="auto">Filipino</a> · <a href="fr.md" lang="fr" dir="auto">Français</a> · <a href="ga.md" lang="ga" dir="auto">Gaeilge</a> · <a href="ha.md" lang="ha" dir="auto">Hausa</a> · <a href="hr.md" lang="hr" dir="auto">Hrvatski</a> · <a href="ig.md" lang="ig" dir="auto">Igbo</a> · <a href="is.md" lang="is" dir="auto">Íslenska</a></p>

<p align="center" dir="ltr"><a href="it.md" lang="it" dir="auto">Italiano</a> · <a href="sw.md" lang="sw" dir="auto">Kiswahili</a> · <a href="ku.md" lang="ku" dir="auto">Kurdî</a> · <a href="lv.md" lang="lv" dir="auto">Latviešu</a> · <a href="lt.md" lang="lt" dir="auto">Lietuvių</a> · <a href="hu.md" lang="hu" dir="auto">Magyar</a> · <a href="nl.md" lang="nl" dir="auto">Nederlands</a> · <a href="nb.md" lang="nb" dir="auto">Norsk bokmål</a> · <a href="pl.md" lang="pl" dir="auto">Polski</a> · <a href="pt-BR.md" lang="pt-BR" dir="auto">Português (Brasil)</a></p>

<p align="center" dir="ltr"><a href="pt-PT.md" lang="pt-PT" dir="auto">Português (Portugal)</a> · <a href="ro.md" lang="ro" dir="auto">Română</a> · <a href="sq.md" lang="sq" dir="auto">Shqip</a> · <a href="sk.md" lang="sk" dir="auto">Slovenčina</a> · <a href="sl.md" lang="sl" dir="auto">Slovenščina</a> · <a href="fi.md" lang="fi" dir="auto">Suomi</a> · <a href="sv.md" lang="sv" dir="auto">Svenska</a> · <a href="vi.md" lang="vi" dir="auto">Tiếng Việt</a> · <a href="tr.md" lang="tr" dir="auto">Türkçe</a> · <a href="el.md" lang="el" dir="auto">Ελληνικά</a></p>

<p align="center" dir="ltr"><a href="be.md" lang="be" dir="auto">Беларуская</a> · <a href="bg.md" lang="bg" dir="auto">Български</a> · <a href="mk.md" lang="mk" dir="auto">Македонски</a> · <a href="mn.md" lang="mn" dir="auto">Монгол</a> · <a href="ru.md" lang="ru" dir="auto">Русский</a> · <a href="sr.md" lang="sr" dir="auto">Српски</a> · <a href="uk.md" lang="uk" dir="auto">Українська</a> · <a href="kk.md" lang="kk" dir="auto">Қазақша</a> · <a href="hy.md" lang="hy" dir="auto">Հայերեն</a> · <a href="he.md" lang="he" dir="auto">עברית</a></p>

<p align="center" dir="ltr"><a href="ur.md" lang="ur" dir="auto">اردو</a> · <a href="ar.md" lang="ar" dir="auto">العربية</a> · <a href="fa.md" lang="fa" dir="auto">فارسی</a> · <a href="ps.md" lang="ps" dir="auto">پښتو</a> · <a href="ne.md" lang="ne" dir="auto">नेपाली</a> · <a href="mr.md" lang="mr" dir="auto">मराठी</a> · <a href="hi.md" lang="hi" dir="auto">हिन्दी</a> · <a href="bn.md" lang="bn" dir="auto">বাংলা</a> · <a href="pa.md" lang="pa" dir="auto">ਪੰਜਾਬੀ</a> · <a href="gu.md" lang="gu" dir="auto">ગુજરાતી</a></p>

<p align="center" dir="ltr"><a href="ta.md" lang="ta" dir="auto">தமிழ்</a> · <a href="te.md" lang="te" dir="auto">తెలుగు</a> · <a href="kn.md" lang="kn" dir="auto">ಕನ್ನಡ</a> · <a href="ml.md" lang="ml" dir="auto">മലയാളം</a> · <a href="th.md" lang="th" dir="auto">ไทย</a> · <a href="lo.md" lang="lo" dir="auto">ລາວ</a> · <a href="my.md" lang="my" dir="auto">မြန်မာ</a> · <a href="ka.md" lang="ka" dir="auto">ქართული</a> · <a href="ko.md" lang="ko" dir="auto">한국어</a> · <a href="am.md" lang="am" dir="auto">አማርኛ</a></p>

<p align="center" dir="ltr"><a href="km.md" lang="km" dir="auto">ខ្មែរ</a> · <a href="ja.md" lang="ja" dir="auto">日本語</a> · <a href="zh-Hans.md" lang="zh-Hans" dir="auto">简体中文</a> · <a href="zh-Hant.md" lang="zh-Hant" dir="auto">繁體中文</a></p>
