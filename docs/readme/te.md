<h1 align="center"><img src="../../src/public/xa.png" alt="" width="42" height="42" align="absmiddle"> XA Charts</h1>

<p align="center"><strong>Windows కోసం ఉచిత క్రిప్టో చార్టులు, ధర హెచ్చరికలు</strong><br>వివిధ ఎక్స్ఛేంజీలలో తాజా ధరలను పోల్చండి. నాలుగు చార్టులను పక్కపక్కన ఉంచి విశ్లేషించండి. బ్రౌజర్ ట్యాబ్‌ను మూసిన తర్వాత కూడా పనిచేసేలా హెచ్చరికలను సెట్ చేసుకోండి.</p>

<p align="center"><a href="#market-data"><kbd>API కీలు అవసరమా? · లేదు</kbd></a> &nbsp; <a href="#market-data"><kbd>ఎక్స్ఛేంజీలో నమోదు అవసరమా? · లేదు</kbd></a> &nbsp; <a href="#market-data"><kbd>యాప్ టెలిమెట్రీ · ఏదీ లేదు</kbd></a> &nbsp; <a href="#license"><kbd>ధర · ఉచితం</kbd></a></p>

<p align="center"><a href="https://xacharts.com/">xacharts.com</a> · <a href="https://github.com/xa-btc/xa-charts/releases/latest"><kbd>↓ Windows x64 డౌన్‌లోడ్‌లు</kbd></a> · <a href="#get-started">ప్రారంభ సెటప్</a> · <a href="#build-the-four-chart-view">దశలవారీ మార్గదర్శిని</a> · <a href="#set-a-price-alert">ధర హెచ్చరికలు</a> · <a href="#known-issues">తెలిసిన సమస్యలు</a> · <a href="#build-from-source">సోర్స్ కోడ్ నుంచి బిల్డ్ చేయడం</a> · <a href="../../CHANGELOG.md">మార్పుల చిట్టా</a> · <a href="#languages">74 భాషలు</a> · <a href="../../README.md">English</a></p>

<p align="center"><a href="../../docs/workspace.png"><img src="../../docs/workspace.png" alt="Coinbase వాచ్‌లిస్ట్ పక్కన BTC, ETH, SOL, HYPE ధరలను గంటల వారీగా చూపించే నాలుగు క్యాండిల్‌స్టిక్ చార్టులు"></a></p>

<p align="center"><em>స్క్రీన్‌షాట్‌లో కనిపిస్తున్నది 2,519 సూచికలతో కూడిన వ్యక్తిగత లైబ్రరీ. Windows ప్యాకేజీలో <a href="../../Indicators/XA/">69 XA సూచికలు</a> ఉన్నాయి.</em></p>

## మరిన్ని సదుపాయాలు

| చార్ట్ | సూచికలు | మార్కెట్లు |
| :--- | :--- | :--- |
| చార్ట్ అమరికలు (57) · 1×1 – 8×8 | <a href="../../Indicators/XA/">69 XA సూచికలు</a> | ఎక్స్‌చేంజ్‌లను పోల్చండి |
| గ్రాఫింగ్ | వాల్యూం ప్రొఫైల్ | ధర అలర్ట్‌లు |
| రీప్లే | Pine ఎడిటర్ | పేపర్ ట్రేడింగ్ |

- ఒకే ఆస్తి ధరను వివిధ ఎక్స్ఛేంజీలలో పోల్చడానికి USD చార్టులో <strong>ఎక్స్‌చేంజ్‌లను పోల్చండి</strong> ఎంచుకోండి.
- <strong>సూచికలు</strong> విభాగం నుంచి Bollinger Bands సూచికను జోడించండి లేదా <strong>Pine ఎడిటర్</strong> విభాగంలో స్క్రిప్ట్‌ను పరిశీలించండి. Pine అనుకూలత స్క్రిప్ట్‌ను బట్టి మారుతుంది.
- బ్రౌజర్‌లో <strong>పేపర్ ట్రేడింగ్</strong> సదుపాయంతో సాధన చేయండి. సాధన కోసం పెట్టే అనుకరణ ఆర్డర్లు ఎప్పుడూ బ్రోకర్‌కు వెళ్లవు.

<strong>కాపీ చేయండి .pine</strong> → <strong>Indicators/</strong> → <strong>సూచికలు</strong> → <strong>మళ్ళీ తీసుకోండి</strong>

<a name="get-started"></a>

## Windows x64లో ప్రారంభించడం

<a href="https://github.com/xa-btc/xa-charts/releases/latest">Windows డౌన్‌లోడ్‌లు</a> పేజీలో ఇన్‌స్టాలర్ లేదా పోర్టబుల్ ZIP అందుబాటులో ఉంటే వాటిలో ఒకదాన్ని ఎంచుకోండి. లేదా <a href="#build-from-source">సోర్స్ కోడ్ నుంచి బిల్డ్ చేయండి</a>. Windows ప్యాకేజీలపై డిజిటల్ సంతకాలు లేవు. ఫైల్‌ను తెరవడానికి ముందు దాని చెక్‌సమ్‌ను <code>SHA256SUMS.txt</code> జాబితాలోని విలువతో పోల్చి నిర్ధారించుకోండి.

Windows కోసం అందించే రెండు ప్యాకేజీల్లోనూ Node.js ఉంది. దీన్ని విడిగా ఇన్‌స్టాల్ చేయాల్సిన అవసరం లేదు.

1. ఇన్‌స్టాలర్‌ను రన్ చేయండి లేదా ఫైళ్లను రాయడానికి అనుమతి ఉన్న ఫోల్డర్‌లోకి ZIP ఫైల్‌ను ఎక్స్‌ట్రాక్ట్ చేయండి. <code>XA Charts.exe</code> ఫైల్‌ను దానికి అవసరమైన ఇతర ఫైళ్లతో కలిపి ఉంచండి.
2. <code>XA Charts.exe</code> ఫైల్‌ను ఒకసారి రన్ చేయండి. <strong>డేటా మూలాలు</strong> విభాగాన్ని పరిశీలించండి. బ్రౌజర్ దానంతట అదే తెరుచుకోకపోతే <strong>చార్ట్ తెరవండి</strong> ఎంచుకోండి. డిఫాల్ట్ స్థానిక పోర్ట్ సంఖ్య <code>4337</code>.
3. <strong>వీక్షణ జాబితా</strong> తెరిచి ఒక ఎక్స్ఛేంజీని, ఒక ట్రేడింగ్ జతను ఎంచుకోండి. ఉదాహరణకు Coinbaseలో <code>BTC-USD</code> ఎంచుకోవచ్చు.

ఇప్పటికే XA Charts వాడుతున్నారా? ఏ ఫైల్‌నైనా మార్చే ముందు <a href="../../packaging/README.md#upgrade-a-workspace">మీ వర్క్‌స్పేస్‌ను బ్యాకప్ చేసుకోండి</a>.

<a name="build-the-four-chart-view"></a>

## చిత్రంలో ఉన్నట్లుగా నాలుగు చార్టులను అమర్చండి

ఈథర్ కంటే ముందే బిట్‌కాయిన్ ధర మారిందా? ఏ ధర ముందుగా మారిందో చూడటానికి రెండు చార్టుల్లోని క్యాండిళ్లను సమయం ప్రకారం ఒకే వరుసలో అమర్చండి.

1. <strong>చార్ట్ అమరిక</strong> విభాగంలో <code>2×2</code> ఎంచుకోండి. నాలుగు చార్టులనూ ఒకే గ్రూపులో ఉంచండి.
2. <strong>లెయౌట్‌లో సింక్ చేయండి</strong> విభాగంలో <strong>కాల వ్యవధి</strong>, <strong>తేదీ పరిధి</strong>, <strong>క్రాస్హైర్</strong> ఎంపికలను ఆన్ చేయండి. ప్రతి చార్టులో దాని సొంత ట్రేడింగ్ జత కొనసాగేలా <strong>సింబల్</strong> ఎంపికను ఆఫ్‌లోనే ఉంచండి.
3. ఒక్కో చార్టును వరుసగా ఎంచుకుని Coinbase వాచ్‌లిస్ట్ నుంచి వరుసగా <code>BTC-USD</code>, <code>ETH-USD</code>, <code>SOL-USD</code>, <code>HYPE-USD</code> జతలను ఎంచుకోండి. వీటి స్థానంలో అందుబాటులో ఉన్న ఏ జతనైనా ఉపయోగించవచ్చు.
4. <code>1h</code> ఎంచుకుని నాలుగు చార్టుల్లోనూ ఒకే సమయానికి ధరలను పోల్చడానికి క్రాస్‌హెయిర్‌ను కదపండి. చిత్రంగా సేవ్ చేయడానికి <strong>ఒక చిత్రం తీసుకోండి</strong> → <strong>అలైట్ PNG నిల్వ చేయండి</strong> ఎంచుకోండి.

కాల వ్యవధి క్యాండిళ్ల నిడివిని సమానంగా ఉంచుతుంది. తేదీ పరిధి జూమ్ స్థాయిని సమానంగా ఉంచుతుంది.

<a name="set-a-price-alert"></a>

### ధర హెచ్చరికను సెట్ చేయండి

1. ప్రస్తుతం ఎంచుకున్న చార్టులో <strong>+ అలర్ట్</strong> ఎంచుకోండి. <strong>సంస్థ</strong> కింద <strong>ధర స్థాయిని దాటుతుంది</strong> ఎంచుకుని ధరను నమోదు చేయండి. <strong>డెలివరీ</strong> కింద <strong>అలర్ట్ లాగ మాత్రమే</strong> ఎంచుకోండి.
2. <strong>Alert ను సృష్టించండి</strong> ఎంచుకోండి. ధర మీరు సెట్ చేసిన స్థాయిని దాటినప్పుడు <strong>హెచ్చరికల చరిత్ర</strong> విభాగంలో హెచ్చరికను చూడండి.

డెస్క్‌టాప్ యాప్‌ను నడుస్తూనే ఉంచండి. కంప్యూటర్ స్లీప్ మోడ్‌లోకి వెళ్లకుండా చూసుకోండి. శబ్దాలు వినిపించడానికి, పాప్‌అప్‌లు కనిపించడానికి బ్రౌజర్ ట్యాబ్ తెరిచి ఉండాలి. డేటా ఫీడ్‌కు అంతరాయం కలిగితే కొన్ని హెచ్చరికలు లాగ్‌లో నమోదు కాకపోవచ్చు.

<a name="market-data"></a>

## మార్కెట్ డేటా, గోప్యత

లైవ్ చార్టులు ఎక్స్ఛేంజీల పబ్లిక్ APIలను ఉపయోగిస్తాయి. ఖాతా లేదా API కీ లేకుండానే ధరలను గమనించవచ్చు. ఏ డేటా ఫీడ్‌లకు కనెక్ట్ అవ్వాలో <strong>డేటా మూలాలు</strong> విభాగంలో ఎంచుకోండి.

XA Charts యాప్ వినియోగానికి సంబంధించిన విశ్లేషణలను పంపదు. మార్కెట్ డేటా కోసం పంపే అభ్యర్థనలు డేటా ప్రదాతలకు కనిపిస్తాయి. మీరు అదనంగా అనుసంధానించే సేవలకు లాగిన్ వివరాలు అవసరం కావచ్చు. ఆ సేవలు మీరు ఎంచుకున్న గమ్యస్థానాలకు హెచ్చరికలు పంపవచ్చు.

<a name="known-issues"></a>

## తెలిసిన సమస్యలు

కొన్ని ఎక్స్ఛేంజీలు IP చిరునామా దేశాన్ని బట్టి అభ్యర్థనలను అడ్డుకుంటాయి. సేవకు అంతరాయం కూడా కలగవచ్చు. స్థానిక చట్టాలు, ఎక్స్ఛేంజీ నిబంధనలు అనుమతిస్తేనే VPN వాడండి.

1. <strong>XA Charts.exe</strong> → <strong>డేటా మూలాలు</strong> · <strong>◉ ఫీడ్ స్టేటస్</strong> → <strong>డేటా మూలాలు</strong>
2. <strong>మార్కెట్లు</strong> → <strong>సైట్ లేదా ఫీడ్‌ను అన్వేషించండి</strong> → `Coinbase`
3. ఎక్స్ఛేంజ్ → **నిలిపివేయండి**

నిలిపివేసిన మూలం నుంచి చార్ట్‌లు, అలర్ట్‌లకు డేటా అందదు. ↩ డేటా మూలాలు → ఆఫ్ → ఎక్స్ఛేంజ్ → **ప్రారంభించండి**

ఇది ప్రారంభ విడుదల. ఇంకా పరిష్కరించని లేదా గుర్తించని లోపాలు ఉండవచ్చు.

<a name="build-from-source"></a>

## సోర్స్ కోడ్ నుంచి బిల్డ్ చేయడం

Windows x64లో ప్రస్తుతం నడుస్తున్న ఇన్‌స్టాలేషన్‌కు వేరుగా, మార్పులు చేయని తాజా సోర్స్ కోడ్ కాపీని ఉపయోగించండి. npmతో పాటు Node.js 26.15.1 లేదా తదుపరి వెర్షన్, Python 3.12 లేదా తదుపరి వెర్షన్, MSVCతో పాటు Rust స్థిరమైన వెర్షన్, C++ మరియు Windows SDKతో పాటు Visual Studio Build Tools ఇన్‌స్టాల్ చేయండి. ప్రాజెక్ట్ ఫోల్డర్‌లో PowerShell తెరిచి ఈ ఆదేశాలను అమలు చేయండి.

```powershell
npm ci
npm test
python -B scripts/build.py --no-pause
& '.\XA Charts.exe'
```

ఎగ్జిక్యూటబుల్ ఫైల్‌ను భర్తీ చేయడానికి ముందు <a href="../../scripts/build.py">బిల్డ్ స్క్రిప్ట్</a> డిపెండెన్సీలు, ఆర్కిటెక్చర్, వెర్షన్‌ను తనిఖీ చేస్తుంది. నిర్ణీత వెర్షన్లలోని Rust డిపెండెన్సీలు క్యాష్‌లో ఉంటే <code>--offline</code> జోడించండి.

ఒక క్యాండిల్ ఏర్పడుతున్నప్పుడు జరిగే Pine గణనల కోసం <code>npm run setup:intrabar</code> వర్కర్ రన్‌టైమ్‌ను తనిఖీ చేసి, అవసరమైతే ధ్రువీకరించిన కాపీని డౌన్‌లోడ్ చేస్తుంది. <a href="../../packaging/README.md">Windows ప్యాకేజీలు</a> ఇప్పటికే ఈ రన్‌టైమ్‌ను కలిగి ఉన్నాయి.

## మీ వర్క్‌స్పేస్‌ను కాపాడుకోండి

బ్రౌజర్‌లోని లేఅవుట్లను ఎగుమతి చేసి, డెస్క్‌టాప్ యాప్‌ను మూసివేయండి. <code>data/</code> మరియు <code>Indicators/</code> రెండింటినీ కలిపి బ్యాకప్ చేసుకోండి. పునరుద్ధరించేటప్పుడు అదే బ్రౌజర్ ప్రొఫైల్, హోస్ట్ పేరు, పోర్ట్ ఉపయోగించండి. పోర్టబుల్ వెర్షన్ కూడా బ్రౌజర్ నిల్వను ఉపయోగిస్తుంది.

లోపాన్ని నివేదించేటప్పుడు వెర్షన్, అందుబాటులో ఉంటే <code>buildId</code>, లోపం మళ్లీ తలెత్తడానికి దారితీసే దశలు, ఆశించిన ఫలితం, వాస్తవంగా వచ్చిన ఫలితం చేర్చండి. స్క్రీన్‌షాట్‌లు, లాగ్‌ల నుంచి వ్యక్తిగత వివరాలు, టోకెన్‌లు, స్క్రిప్ట్‌లను తొలగించండి. డేటాబేస్‌ను లేదా ఇన్‌స్టాలేషన్ ఫోల్డర్‌ను ఎప్పుడూ జత చేయవద్దు.

<a name="license"></a>

## లైసెన్స్, కృతజ్ఞతలు

XA Chartsకు <a href="../../LICENSE">AGPL-3.0-or-later</a> కింద లైసెన్స్ మంజూరైంది. బైనరీ ఫైళ్లతో పాటు వాటికి సరిపోలే సోర్స్ కోడ్‌ను పంపిణీ చేయండి. <a href="../../notices/">మూడవ పక్షాల నోటీసులు</a> అలాగే ఉంచండి. ప్రతి ప్రదాత అందించే మార్కెట్ డేటాకు ఆ ప్రదాత నిబంధనలు వర్తిస్తాయి.

చార్టులు <a href="https://www.tradingview.com/lightweight-charts/">Lightweight Charts™ by TradingView</a> లైబ్రరీని ఉపయోగిస్తాయి. XA Charts అనేది TradingViewతో సంబంధం లేని స్వతంత్ర ప్రాజెక్ట్.

<a name="languages"></a>

## 74 భాషలు

<p align="center" dir="ltr"><a href="af.md" lang="af" dir="auto">Afrikaans</a> · <a href="az.md" lang="az" dir="auto">Azərbaycanca</a> · <a href="id.md" lang="id" dir="auto">Bahasa Indonesia</a> · <a href="ms.md" lang="ms" dir="auto">Bahasa Melayu</a> · <a href="bs.md" lang="bs" dir="auto">Bosanski</a> · <a href="ca.md" lang="ca" dir="auto">Català</a> · <a href="cs.md" lang="cs" dir="auto">Čeština</a> · <a href="da.md" lang="da" dir="auto">Dansk</a> · <a href="de.md" lang="de" dir="auto">Deutsch</a> · <a href="et.md" lang="et" dir="auto">Eesti</a></p>

<p align="center" dir="ltr"><a href="../../README.md" lang="en" dir="auto">English</a> · <a href="es.md" lang="es" dir="auto">Español</a> · <a href="eu.md" lang="eu" dir="auto">Euskara</a> · <a href="fil.md" lang="fil" dir="auto">Filipino</a> · <a href="fr.md" lang="fr" dir="auto">Français</a> · <a href="ga.md" lang="ga" dir="auto">Gaeilge</a> · <a href="ha.md" lang="ha" dir="auto">Hausa</a> · <a href="hr.md" lang="hr" dir="auto">Hrvatski</a> · <a href="ig.md" lang="ig" dir="auto">Igbo</a> · <a href="is.md" lang="is" dir="auto">Íslenska</a></p>

<p align="center" dir="ltr"><a href="it.md" lang="it" dir="auto">Italiano</a> · <a href="sw.md" lang="sw" dir="auto">Kiswahili</a> · <a href="ku.md" lang="ku" dir="auto">Kurdî</a> · <a href="lv.md" lang="lv" dir="auto">Latviešu</a> · <a href="lt.md" lang="lt" dir="auto">Lietuvių</a> · <a href="hu.md" lang="hu" dir="auto">Magyar</a> · <a href="nl.md" lang="nl" dir="auto">Nederlands</a> · <a href="nb.md" lang="nb" dir="auto">Norsk bokmål</a> · <a href="pl.md" lang="pl" dir="auto">Polski</a> · <a href="pt-BR.md" lang="pt-BR" dir="auto">Português (Brasil)</a></p>

<p align="center" dir="ltr"><a href="pt-PT.md" lang="pt-PT" dir="auto">Português (Portugal)</a> · <a href="ro.md" lang="ro" dir="auto">Română</a> · <a href="sq.md" lang="sq" dir="auto">Shqip</a> · <a href="sk.md" lang="sk" dir="auto">Slovenčina</a> · <a href="sl.md" lang="sl" dir="auto">Slovenščina</a> · <a href="fi.md" lang="fi" dir="auto">Suomi</a> · <a href="sv.md" lang="sv" dir="auto">Svenska</a> · <a href="vi.md" lang="vi" dir="auto">Tiếng Việt</a> · <a href="tr.md" lang="tr" dir="auto">Türkçe</a> · <a href="el.md" lang="el" dir="auto">Ελληνικά</a></p>

<p align="center" dir="ltr"><a href="be.md" lang="be" dir="auto">Беларуская</a> · <a href="bg.md" lang="bg" dir="auto">Български</a> · <a href="mk.md" lang="mk" dir="auto">Македонски</a> · <a href="mn.md" lang="mn" dir="auto">Монгол</a> · <a href="ru.md" lang="ru" dir="auto">Русский</a> · <a href="sr.md" lang="sr" dir="auto">Српски</a> · <a href="uk.md" lang="uk" dir="auto">Українська</a> · <a href="kk.md" lang="kk" dir="auto">Қазақша</a> · <a href="hy.md" lang="hy" dir="auto">Հայերեն</a> · <a href="he.md" lang="he" dir="auto">עברית</a></p>

<p align="center" dir="ltr"><a href="ur.md" lang="ur" dir="auto">اردو</a> · <a href="ar.md" lang="ar" dir="auto">العربية</a> · <a href="fa.md" lang="fa" dir="auto">فارسی</a> · <a href="ps.md" lang="ps" dir="auto">پښتو</a> · <a href="ne.md" lang="ne" dir="auto">नेपाली</a> · <a href="mr.md" lang="mr" dir="auto">मराठी</a> · <a href="hi.md" lang="hi" dir="auto">हिन्दी</a> · <a href="bn.md" lang="bn" dir="auto">বাংলা</a> · <a href="pa.md" lang="pa" dir="auto">ਪੰਜਾਬੀ</a> · <a href="gu.md" lang="gu" dir="auto">ગુજરાતી</a></p>

<p align="center" dir="ltr"><a href="ta.md" lang="ta" dir="auto">தமிழ்</a> · <a href="te.md" lang="te" dir="auto">తెలుగు</a> · <a href="kn.md" lang="kn" dir="auto">ಕನ್ನಡ</a> · <a href="ml.md" lang="ml" dir="auto">മലയാളം</a> · <a href="th.md" lang="th" dir="auto">ไทย</a> · <a href="lo.md" lang="lo" dir="auto">ລາວ</a> · <a href="my.md" lang="my" dir="auto">မြန်မာ</a> · <a href="ka.md" lang="ka" dir="auto">ქართული</a> · <a href="ko.md" lang="ko" dir="auto">한국어</a> · <a href="am.md" lang="am" dir="auto">አማርኛ</a></p>

<p align="center" dir="ltr"><a href="km.md" lang="km" dir="auto">ខ្មែរ</a> · <a href="ja.md" lang="ja" dir="auto">日本語</a> · <a href="zh-Hans.md" lang="zh-Hans" dir="auto">简体中文</a> · <a href="zh-Hant.md" lang="zh-Hant" dir="auto">繁體中文</a></p>
