<h1 align="center"><img src="../../src/public/xa.png" alt="" width="42" height="42" align="absmiddle"> XA Charts</h1>

<p align="center"><strong>Cairteacha criptea-airgeadraí agus foláirimh phraghais saor in aisce do Windows</strong><br>Déan comparáid idir praghsanna beo ar mhalartáin éagsúla, scrúdaigh ceithre chairt taobh le taobh agus socraigh foláirimh a leanfaidh ag obair tar éis duit cluaisín an bhrabhsálaí a dhúnadh.</p>

<p align="center"><a href="#market-data"><kbd>Eochracha API de dhíth · Níl</kbd></a> &nbsp; <a href="#market-data"><kbd>Clárú le malartán de dhíth · Níl</kbd></a> &nbsp; <a href="#market-data"><kbd>Teiliméadracht na haipe · Dada</kbd></a> &nbsp; <a href="#license"><kbd>Costas · Saor in aisce</kbd></a></p>

<p align="center"><a href="https://xacharts.com/">xacharts.com</a> · <a href="https://github.com/xa-btc/xa-charts/releases/latest"><kbd>↓ Íoslódálacha do Windows x64</kbd></a> · <a href="#get-started">Socrú</a> · <a href="#build-the-four-chart-view">Treoir céim ar chéim</a> · <a href="#set-a-price-alert">Foláirimh phraghais</a> · <a href="#known-issues">Fadhbanna aitheanta</a> · <a href="#build-from-source">Tógáil ón gcód foinseach</a> · <a href="../../CHANGELOG.md">Loga na n-athruithe</a> · <a href="#languages">74 Teangacha</a> · <a href="../../README.md">English</a></p>

<p align="center"><a href="../../docs/workspace.png"><img src="../../docs/workspace.png" alt="Ceithre chairt coinnleora in aghaidh na huaire do BTC, ETH, SOL agus HYPE taobh le liosta faire Coinbase"></a></p>

<p align="center"><em>Taispeánann an seat scáileáin leabharlann phearsanta ina bhfuil 2,519 táscaire. Tá <a href="../../Indicators/XA/">69 táscaire de chuid XA</a> sa phacáiste do Windows.</em></p>

## Tuilleadh bealaí leis na sonraí a iniúchadh

| Cairt | Táscairí | Margaí |
| :--- | :--- | :--- |
| Socruithe an chárta (57) · 1×1 – 8×8 | <a href="../../Indicators/XA/">69 táscaire de chuid XA</a> | Comparáil na n-athruithe |
| Cláir | Próifíl toirte | Athrógáin luach |
| Athsheinm | Eagarthóir Pine | Trádáil insamhlaithe |

- Ar chairt in USD, roghnaigh <strong>Comparáil na n-athruithe</strong> chun praghas na sócmhainne céanna a sheiceáil ar mhalartáin éagsúla.
- Cuir bandaí Bollinger leis ó <strong>Táscairí</strong> nó scrúdaigh script in <strong>Eagarthóir Pine</strong>. Braitheann an leibhéal comhoiriúnachta le Pine ar an script.
- Déan cleachtadh le <strong>Trádáil insamhlaithe</strong> i do bhrabhsálaí. Ní sheoltar orduithe ionsamhlaithe chuig bróicéir riamh.

<strong>Cóipeáil .pine</strong> → <strong>Indicators/</strong> → <strong>Táscairí</strong> → <strong>Athnuachan</strong>

<a name="get-started"></a>

## Tús a chur le XA Charts ar Windows x64

Roghnaigh suiteálaí nó comhad ZIP iniompartha ó <a href="https://github.com/xa-btc/xa-charts/releases/latest">Íoslódálacha do Windows</a> nuair a bheidh siad ar fáil, nó <a href="#build-from-source">tóg an aip ón gcód foinseach</a>. Níl síniú digiteach ar na pacáistí do Windows. Sula n-osclaíonn tú an comhad, cuir a shuim sheiceála i gcomparáid leis an luach comhfhreagrach in <code>SHA256SUMS.txt</code>.

Tá Node.js sa dá phacáiste do Windows. Ní gá duit é a shuiteáil ar leithligh.

1. Rith an suiteálaí nó bain inneachar an chomhaid ZIP amach i bhfillteán a bhfuil cead scríofa agat ann. Coinnigh <code>XA Charts.exe</code> in éineacht lena chomhaid tacaíochta.
2. Seol <code>XA Charts.exe</code> uair amháin. Seiceáil <strong>Foinsí sonraí</strong> agus ansin roghnaigh <strong>Slaod comhartha</strong> mura n-osclaíonn an brabhsálaí go huathoibríoch. Is é <code>4337</code> an port áitiúil réamhshocraithe.
3. Oscail <strong>Liosta faire</strong> agus roghnaigh malartán agus péire, mar shampla <code>BTC-USD</code> ar Coinbase.

An bhfuil XA Charts in úsáid agat cheana féin? <a href="../../packaging/README.md#upgrade-a-workspace">Déan cóip chúltaca de do spás oibre</a> sula gcuirfidh tú comhaid nua in áit na seanchomhad.

<a name="build-the-four-chart-view"></a>

## Leagan amach na gceithre chairt a athchruthú

Ar athraigh praghas Bitcoin roimh phraghas Ether? Ailínigh na coinnle lena fháil amach cén praghas a d’athraigh ar dtús.

1. Faoi <strong>Leagan amach na cairte</strong>, roghnaigh <code>2×2</code>. Coinnigh na ceithre chairt in aon ghrúpa amháin.
2. Faoi <strong>Sinc i suíomh</strong>, cumasaigh <strong>Achar ama</strong>, <strong>Raon dáta</strong> agus <strong>Crosóir</strong>. Fág <strong>Siombail</strong> díchumasaithe ionas go gcoinneoidh gach cairt a péire féin.
3. Roghnaigh na cairteacha ceann ar cheann agus roghnaigh <code>BTC-USD</code>, <code>ETH-USD</code>, <code>SOL-USD</code> agus <code>HYPE-USD</code> faoi seach ó liosta faire Coinbase. Is féidir leat aon phéire eile atá ar fáil a úsáid ina n-áit.
4. Roghnaigh <code>1h</code> agus bog an croschúrsóir chun an pointe céanna ama a chur i gcomparáid ar na ceithre chairt. Chun íomhá a shábháil, roghnaigh <strong>Glac pictiúr den scáileán</strong> → <strong>Sábháil an leagan amach mar PNG</strong>.

Sioncronaíonn an t-achar ama fad na gcoinnle. Sioncronaíonn an raon dátaí an súmáil.

<a name="set-a-price-alert"></a>

### Foláireamh praghais a shocrú

1. Ar an gcairt ghníomhach, roghnaigh <strong>+ Aonad</strong>. Roghnaigh <strong>trasnaíonn an praghas</strong> sa réimse <strong>Cónaidhm</strong>, cuir praghas isteach agus roghnaigh <strong>Log amháin</strong> sa réimse <strong>Cúiteamh</strong>.
2. Roghnaigh <strong>Cruthaigh athróg</strong>. Nuair a théann an praghas thar an leibhéal a shocraigh tú, féach faoi <strong>Loga foláireamh</strong>.

Coinnigh an aip deisce ar siúl agus an ríomhaire ina dhúiseacht. Caithfidh cluaisín an bhrabhsálaí a bheith ar oscailt chun fuaimeanna a chloisteáil agus preabfhuinneoga a fheiceáil. Má chuirtear isteach ar an bhfotha, d’fhéadfadh bearnaí a bheith i loga na bhfoláireamh.

<a name="market-data"></a>

## Sonraí margaidh agus príobháideachas

Úsáideann na cairteacha beo APIanna poiblí na malartán. Is féidir leat praghsanna a leanúint gan chuntas ná eochair API. Faoi <strong>Foinsí sonraí</strong>, roghnaigh na fothaí a bhfuil cead acu nascadh.

Ní sheolann XA Charts aon sonraí anailísíochta faoi úsáid na haipe. Feiceann soláthraithe sonraí na hiarratais ar shonraí margaidh. D’fhéadfadh dintiúir a bheith ag teastáil ó chomhtháthuithe roghnacha agus d’fhéadfaidís foláirimh a sheoladh chuig na cinn scríbe a roghnaíonn tú.

<a name="known-issues"></a>

## Fadhbanna aitheanta

Cuireann roinnt malartán bac ar iarratais de réir thír an tseolta IP. D’fhéadfadh briseadh seirbhíse tarlú freisin. Ná húsáid VPN ach má cheadaíonn an dlí áitiúil agus téarmaí an mhalartáin é.

1. <strong>XA Charts.exe</strong> → <strong>Foinsí sonraí</strong> · <strong>◉ Stádas an fheidhm</strong> → <strong>Foinsí sonraí</strong>
2. <strong>Margaí</strong> → <strong>Suim nó foinse lipéad</strong> → `Coinbase`
3. Malartán → **Díchumasaigh**

Ní fhaigheann cairteacha ná foláirimh sonraí ón bhfoinse dhíchumasaithe a thuilleadh. ↩ Foinsí sonraí → Múchta → Malartán → **Cumasaigh**

Is luathleagan é seo. D’fhéadfadh fabhtanna a bheith ann nár réitíodh nó nár aimsíodh fós.

<a name="build-from-source"></a>

## Tógáil ón gcód foinseach

Úsáid cóip ghlan den stór ar Windows x64, ar leithligh ó aon suiteáil atá ar siúl. Suiteáil Node.js 26.15.1 nó níos nuaí le npm, Python 3.12 nó níos nuaí, an leagan cobhsaí de Rust le MSVC agus Visual Studio Build Tools le C++ agus Windows SDK. Rith na horduithe seo in PowerShell ó fhillteán an tionscadail.

```powershell
npm ci
npm test
python -B scripts/build.py --no-pause
& '.\XA Charts.exe'
```

Seiceálann an <a href="../../scripts/build.py">script tógála</a> na spleáchais, an ailtireacht agus an leagan sula gcuireann sé comhad inrite nua in áit an tseanchomhaid. Cuir <code>--offline</code> leis má tá na leaganacha socraithe de spleáchais Rust sa taisce.

Le haghaidh ríomhanna Pine laistigh de bharra, seiceálann <code>npm run setup:intrabar</code> timpeallacht rite an phróisis oibre agus íoslódálann sé cóip fhíoraithe más gá. Tá sí sna <a href="../../packaging/README.md">pacáistí do Windows</a> cheana féin.

## Cosain do spás oibre

Easpórtáil do leaganacha amach ón mbrabhsálaí, dún an aip deisce agus déan cóip chúltaca de <code>data/</code> agus <code>Indicators/</code> le chéile. Úsáid an phróifíl bhrabhsálaí chéanna, an t-óstainm céanna agus an port céanna agus tú ag athchóiriú na sonraí. Úsáideann an leagan iniompartha stóras an bhrabhsálaí freisin.

Agus fabht á thuairisciú agat, luaigh an leagan, <code>buildId</code> má tá sé ar fáil, na céimeanna chun an fabht a atáirgeadh, an toradh a raibh tú ag súil leis agus an toradh a fuair tú. Bain sonraí príobháideacha, comharthaí rochtana agus scripteanna as seatanna scáileáin agus logaí. Ná ceangail bunachar sonraí ná fillteán suiteála leis an tuairisc riamh.

<a name="license"></a>

## Ceadúnas agus creidiúintí

Tá XA Charts ar fáil faoi cheadúnas <a href="../../LICENSE">AGPL-3.0-or-later</a>. Dáil na comhaid dhénártha leis an gcód foinseach comhfhreagrach agus coinnigh na <a href="../../notices/">fógraí ó thríú páirtithe</a>. Baineann téarmaí gach soláthraí lena chuid sonraí margaidh féin.

Úsáideann na cairteacha <a href="https://www.tradingview.com/lightweight-charts/">Lightweight Charts™ by TradingView</a>. Tá XA Charts neamhspleách ar TradingView.

<a name="languages"></a>

## 74 Teangacha

<p align="center" dir="ltr"><a href="af.md" lang="af" dir="auto">Afrikaans</a> · <a href="az.md" lang="az" dir="auto">Azərbaycanca</a> · <a href="id.md" lang="id" dir="auto">Bahasa Indonesia</a> · <a href="ms.md" lang="ms" dir="auto">Bahasa Melayu</a> · <a href="bs.md" lang="bs" dir="auto">Bosanski</a> · <a href="ca.md" lang="ca" dir="auto">Català</a> · <a href="cs.md" lang="cs" dir="auto">Čeština</a> · <a href="da.md" lang="da" dir="auto">Dansk</a> · <a href="de.md" lang="de" dir="auto">Deutsch</a> · <a href="et.md" lang="et" dir="auto">Eesti</a></p>

<p align="center" dir="ltr"><a href="../../README.md" lang="en" dir="auto">English</a> · <a href="es.md" lang="es" dir="auto">Español</a> · <a href="eu.md" lang="eu" dir="auto">Euskara</a> · <a href="fil.md" lang="fil" dir="auto">Filipino</a> · <a href="fr.md" lang="fr" dir="auto">Français</a> · <a href="ga.md" lang="ga" dir="auto">Gaeilge</a> · <a href="ha.md" lang="ha" dir="auto">Hausa</a> · <a href="hr.md" lang="hr" dir="auto">Hrvatski</a> · <a href="ig.md" lang="ig" dir="auto">Igbo</a> · <a href="is.md" lang="is" dir="auto">Íslenska</a></p>

<p align="center" dir="ltr"><a href="it.md" lang="it" dir="auto">Italiano</a> · <a href="sw.md" lang="sw" dir="auto">Kiswahili</a> · <a href="ku.md" lang="ku" dir="auto">Kurdî</a> · <a href="lv.md" lang="lv" dir="auto">Latviešu</a> · <a href="lt.md" lang="lt" dir="auto">Lietuvių</a> · <a href="hu.md" lang="hu" dir="auto">Magyar</a> · <a href="nl.md" lang="nl" dir="auto">Nederlands</a> · <a href="nb.md" lang="nb" dir="auto">Norsk bokmål</a> · <a href="pl.md" lang="pl" dir="auto">Polski</a> · <a href="pt-BR.md" lang="pt-BR" dir="auto">Português (Brasil)</a></p>

<p align="center" dir="ltr"><a href="pt-PT.md" lang="pt-PT" dir="auto">Português (Portugal)</a> · <a href="ro.md" lang="ro" dir="auto">Română</a> · <a href="sq.md" lang="sq" dir="auto">Shqip</a> · <a href="sk.md" lang="sk" dir="auto">Slovenčina</a> · <a href="sl.md" lang="sl" dir="auto">Slovenščina</a> · <a href="fi.md" lang="fi" dir="auto">Suomi</a> · <a href="sv.md" lang="sv" dir="auto">Svenska</a> · <a href="vi.md" lang="vi" dir="auto">Tiếng Việt</a> · <a href="tr.md" lang="tr" dir="auto">Türkçe</a> · <a href="el.md" lang="el" dir="auto">Ελληνικά</a></p>

<p align="center" dir="ltr"><a href="be.md" lang="be" dir="auto">Беларуская</a> · <a href="bg.md" lang="bg" dir="auto">Български</a> · <a href="mk.md" lang="mk" dir="auto">Македонски</a> · <a href="mn.md" lang="mn" dir="auto">Монгол</a> · <a href="ru.md" lang="ru" dir="auto">Русский</a> · <a href="sr.md" lang="sr" dir="auto">Српски</a> · <a href="uk.md" lang="uk" dir="auto">Українська</a> · <a href="kk.md" lang="kk" dir="auto">Қазақша</a> · <a href="hy.md" lang="hy" dir="auto">Հայերեն</a> · <a href="he.md" lang="he" dir="auto">עברית</a></p>

<p align="center" dir="ltr"><a href="ur.md" lang="ur" dir="auto">اردو</a> · <a href="ar.md" lang="ar" dir="auto">العربية</a> · <a href="fa.md" lang="fa" dir="auto">فارسی</a> · <a href="ps.md" lang="ps" dir="auto">پښتو</a> · <a href="ne.md" lang="ne" dir="auto">नेपाली</a> · <a href="mr.md" lang="mr" dir="auto">मराठी</a> · <a href="hi.md" lang="hi" dir="auto">हिन्दी</a> · <a href="bn.md" lang="bn" dir="auto">বাংলা</a> · <a href="pa.md" lang="pa" dir="auto">ਪੰਜਾਬੀ</a> · <a href="gu.md" lang="gu" dir="auto">ગુજરાતી</a></p>

<p align="center" dir="ltr"><a href="ta.md" lang="ta" dir="auto">தமிழ்</a> · <a href="te.md" lang="te" dir="auto">తెలుగు</a> · <a href="kn.md" lang="kn" dir="auto">ಕನ್ನಡ</a> · <a href="ml.md" lang="ml" dir="auto">മലയാളം</a> · <a href="th.md" lang="th" dir="auto">ไทย</a> · <a href="lo.md" lang="lo" dir="auto">ລາວ</a> · <a href="my.md" lang="my" dir="auto">မြန်မာ</a> · <a href="ka.md" lang="ka" dir="auto">ქართული</a> · <a href="ko.md" lang="ko" dir="auto">한국어</a> · <a href="am.md" lang="am" dir="auto">አማርኛ</a></p>

<p align="center" dir="ltr"><a href="km.md" lang="km" dir="auto">ខ្មែរ</a> · <a href="ja.md" lang="ja" dir="auto">日本語</a> · <a href="zh-Hans.md" lang="zh-Hans" dir="auto">简体中文</a> · <a href="zh-Hant.md" lang="zh-Hant" dir="auto">繁體中文</a></p>
