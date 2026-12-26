<h1 align="center"><img src="../../src/public/xa.png" alt="" width="42" height="42" align="absmiddle"> XA Charts</h1>

<p align="center"><strong>Windows साठी मोफत क्रिप्टो चार्ट आणि भावाच्या सूचना</strong><br>वेगवेगळ्या एक्स्चेंजवरील थेट भावांची तुलना करा, चार चार्ट शेजारी ठेवून अभ्यास करा आणि ब्राउझरचा टॅब बंद केल्यानंतरही कार्यरत राहणाऱ्या सूचना सेट करा.</p>

<p align="center"><a href="#market-data"><kbd>API की आवश्यक आहेत का? · नाही</kbd></a> &nbsp; <a href="#market-data"><kbd>एक्स्चेंजवर नोंदणी आवश्यक आहे का? · नाही</kbd></a> &nbsp; <a href="#market-data"><kbd>अ‍ॅपची टेलिमेट्री · काहीही नाही</kbd></a> &nbsp; <a href="#license"><kbd>किंमत · मोफत</kbd></a></p>

<p align="center"><a href="https://xacharts.com/">xacharts.com</a> · <a href="https://github.com/xa-btc/xa-charts/releases/latest"><kbd>↓ Windows x64 साठी डाउनलोड</kbd></a> · <a href="#get-started">सेटअप</a> · <a href="#build-the-four-chart-view">टप्प्याटप्प्याने मार्गदर्शन</a> · <a href="#set-a-price-alert">भावाच्या सूचना</a> · <a href="#known-issues">ज्ञात समस्या</a> · <a href="#build-from-source">सोर्स कोडमधून बिल्ड करा</a> · <a href="../../CHANGELOG.md">बदलांची नोंद</a> · <a href="#languages">74 भाषा</a> · <a href="../../README.md">English</a></p>

<p align="center"><a href="../../docs/workspace.png"><img src="../../docs/workspace.png" alt="Coinbase च्या वॉचलिस्टशेजारी BTC, ETH, SOL आणि HYPE चे चार कँडलस्टिक चार्ट, ज्यांतील प्रत्येक कँडल एका तासाची आहे"></a></p>

<p align="center"><em>स्क्रीनशॉटमध्ये 2,519 इंडिकेटर असलेली वैयक्तिक लायब्ररी दिसते. Windows पॅकेजमध्ये <a href="../../Indicators/XA/">69 XA इंडिकेटर</a> समाविष्ट आहेत.</em></p>

## आणखी काय करून पाहू शकता

| आलेख | निर्देशक | बाजार |
| :--- | :--- | :--- |
| चार्ट रचना (57) · 1×1 – 8×8 | <a href="../../Indicators/XA/">69 XA इंडिकेटर</a> | बिडिंग प्लॅटफॉर्म तुलना करा |
| ड्रॉइंग | वॉल्यूम प्रोफाइल | किंमती अलर्ट |
| रीप्ले | Pine संपादक | पेपर ट्रेडिंग |

- वेगवेगळ्या एक्स्चेंजवर एकाच मालमत्तेचा भाव तपासण्यासाठी USD चार्टवर <strong>बिडिंग प्लॅटफॉर्म तुलना करा</strong> निवडा.
- <strong>निर्देशक</strong> मधून बोलिंजर बँड्स जोडा किंवा <strong>Pine संपादक</strong> मध्ये एखादी स्क्रिप्ट तपासा. Pine शी सुसंगतता स्क्रिप्टनुसार बदलते.
- ब्राउझरमध्ये <strong>पेपर ट्रेडिंग</strong> वापरून सराव करा. सरावासाठी दिलेल्या आभासी ऑर्डर कधीही ब्रोकरकडे पाठवल्या जात नाहीत.

<strong>कॉपी .pine</strong> → <strong>Indicators/</strong> → <strong>निर्देशक</strong> → <strong>अपडेट करा</strong>

<a name="get-started"></a>

## Windows x64 वर सुरुवात करा

उपलब्ध असल्यास <a href="https://github.com/xa-btc/xa-charts/releases/latest">Windows साठी डाउनलोड</a> मधून इन्स्टॉलर किंवा पोर्टेबल ZIP निवडा किंवा <a href="#build-from-source">सोर्स कोडमधून बिल्ड करा</a>. Windows पॅकेजवर डिजिटल स्वाक्षरी नाही. फाइल उघडण्यापूर्वी तिचा चेकसम <code>SHA256SUMS.txt</code> मधील नोंदीशी जुळतो का ते तपासा.

Windows साठीच्या दोन्ही पॅकेजमध्ये Node.js समाविष्ट आहे. ते स्वतंत्रपणे इन्स्टॉल करण्याची गरज नाही.

1. इन्स्टॉलर चालवा किंवा ज्या फोल्डरमध्ये तुम्हाला फाइली लिहिता येतात त्यात ZIP मधील फाइली काढा. <code>XA Charts.exe</code> आणि त्यासाठी आवश्यक असलेल्या इतर फाइली एकत्र ठेवा.
2. <code>XA Charts.exe</code> एकदा चालवा. <strong>डेटा स्रोतां</strong> तपासा आणि नंतर ब्राउझर आपोआप उघडला नाही तर <strong>चार्ट उघडा</strong> निवडा. डीफॉल्ट स्थानिक पोर्ट <code>4337</code> आहे.
3. <strong>निरीक्षण सूची</strong> उघडा आणि एक्स्चेंज व ट्रेडिंग जोडी निवडा, उदाहरणार्थ Coinbase वरील <code>BTC-USD</code>.

आधीपासून XA Charts वापरत आहात? कोणतीही फाइल बदलण्यापूर्वी <a href="../../packaging/README.md#upgrade-a-workspace">तुमच्या वर्कस्पेसचा बॅकअप घ्या</a>.

<a name="build-the-four-chart-view"></a>

## चार चार्टचे दृश्य पुन्हा तयार करा

Ether च्या आधी Bitcoin चा भाव बदलला का? कोणाचा भाव आधी बदलला हे पाहण्यासाठी दोन्हींच्या कँडल वेळेनुसार जुळवा.

1. <strong>चार्ट रचना</strong> मध्ये <code>2×2</code> निवडा. चारही चार्ट एकाच गटात ठेवा.
2. <strong>सिंक रचनेत</strong> अंतर्गत <strong>कालावधी</strong>, <strong>दिनांक श्रेणी</strong> आणि <strong>छेदक रेषा</strong> सुरू करा. प्रत्येक चार्टवर त्याची स्वतःची जोडी कायम राहावी यासाठी <strong>चिन्ह</strong> बंद ठेवा.
3. एकेक चार्ट निवडा आणि Coinbase च्या वॉचलिस्टमधून अनुक्रमे <code>BTC-USD</code>, <code>ETH-USD</code>, <code>SOL-USD</code> आणि <code>HYPE-USD</code> निवडा. यांपैकी कोणत्याही जोडीऐवजी तुम्ही दुसरी उपलब्ध जोडी निवडू शकता.
4. <code>1h</code> निवडा आणि चारही चार्टवर एकाच क्षणाच्या भावांची तुलना करण्यासाठी क्रॉसहेअर हलवा. प्रतिमा जतन करण्यासाठी <strong>एक फोटो घ्या</strong> → <strong>रचना पीएनजी सेव्ह करा</strong> निवडा.

कालावधी सर्व कँडलचा वेळ समान ठेवतो. दिनांक श्रेणी झूमची पातळी समान ठेवते.

<a name="set-a-price-alert"></a>

### भावाची सूचना सेट करा

1. सक्रिय चार्टवर <strong>+ सूचना</strong> निवडा. <strong>अवस्था</strong> साठी <strong>किंमत पातळी ओलांडते</strong> निवडा, भाव भरा आणि <strong>समर्पण</strong> साठी <strong>अलर्ट लॉग फक्त</strong> निवडा.
2. <strong>Alert तयार करा</strong> निवडा. भावाने तुम्ही ठरवलेली पातळी ओलांडल्यावर <strong>सूचना नोंद</strong> तपासा.

डेस्कटॉप अ‍ॅप चालू ठेवा आणि संगणक स्लीप मोडमध्ये जाऊ देऊ नका. आवाज आणि पॉप-अपसाठी ब्राउझरचा टॅब उघडा असणे आवश्यक आहे. फीडमध्ये व्यत्यय आल्यास काही सूचना लॉगमध्ये नोंदवल्या जाणार नाहीत.

<a name="market-data"></a>

## बाजारातील डेटा आणि गोपनीयता

थेट चार्टसाठी एक्स्चेंजचे सार्वजनिक API वापरले जातात. खाते किंवा API की नसतानाही तुम्ही भावांवर लक्ष ठेवू शकता. कोणत्या फीडना जोडण्याची परवानगी द्यायची ते <strong>डेटा स्रोतां</strong> मध्ये निवडा.

XA Charts अ‍ॅपच्या वापराचे विश्लेषण करणारा कोणताही डेटा पाठवत नाही. डेटा पुरवठादारांना बाजारातील डेटासाठी केलेल्या विनंत्या दिसतात. पर्यायी सेवांशी जोडणी करण्यासाठी लॉगिनचे तपशील लागू शकतात आणि या सेवा तुम्ही निवडलेल्या ठिकाणी सूचना पाठवू शकतात.

<a name="known-issues"></a>

## ज्ञात समस्या

काही एक्सचेंज IP पत्त्याच्या देशानुसार विनंत्या रोखतात. सेवेतही व्यत्यय येऊ शकतो. स्थानिक कायदे आणि एक्सचेंजच्या अटी परवानगी देत असतील तरच VPN वापरा.

1. <strong>XA Charts.exe</strong> → <strong>डेटा स्रोतां</strong> · <strong>◉ फीड स्थिती</strong> → <strong>डेटा स्रोतां</strong>
2. <strong>बाजार</strong> → <strong>साइट किंवा फीड शोध</strong> → `Coinbase`
3. एक्स्चेंज → **अक्षम करा**

बंद केलेल्या स्रोताकडून चार्ट आणि सूचनांना डेटा मिळणे थांबते. ↩ डेटा स्रोतां → ऑफ → एक्स्चेंज → **सक्षम करा**

ही सुरुवातीची आवृत्ती आहे. काही त्रुटी अद्याप दुरुस्त झालेल्या किंवा आढळलेल्या नसतील.

<a name="build-from-source"></a>

## सोर्स कोडमधून बिल्ड करा

Windows x64 वर सोर्स कोडची स्वच्छ प्रत चेक आउट करा आणि ती सध्या चालू असलेल्या कोणत्याही इन्स्टॉलेशनपासून वेगळी ठेवा. npm सह Node.js 26.15.1+, Python 3.12+, MSVC सह Rust ची स्थिर आवृत्ती आणि C++ व Windows SDK सह Visual Studio Build Tools इन्स्टॉल करा. प्रकल्पाच्या फोल्डरमधून PowerShell मध्ये या कमांड चालवा.

```powershell
npm ci
npm test
python -B scripts/build.py --no-pause
& '.\XA Charts.exe'
```

एक्झिक्युटेबल फाइल बदलण्यापूर्वी <a href="../../scripts/build.py">बिल्ड स्क्रिप्ट</a> डिपेंडन्सी, आर्किटेक्चर आणि आवृत्ती तपासते. Rust च्या डिपेंडन्सींच्या लॉक केलेल्या आवृत्त्या कॅशेमध्ये असल्यास <code>--offline</code> जोडा.

एकाच बारमधील Pine गणनांसाठी <code>npm run setup:intrabar</code> वर्कर रनटाइम तपासते आणि गरज असल्यास त्याची पडताळलेली प्रत डाउनलोड करते. <a href="../../packaging/README.md">Windows पॅकेजेस</a> यामध्ये तो आधीच समाविष्ट आहे.

## तुमचे वर्कस्पेस सुरक्षित ठेवा

ब्राउझरमधून तुमचे लेआउट एक्सपोर्ट करा, डेस्कटॉप अ‍ॅप बंद करा आणि <code>data/</code> व <code>Indicators/</code> यांचा एकत्र बॅकअप घ्या. बॅकअप पुनर्संचयित करताना तेच ब्राउझर प्रोफाइल, होस्टनाव आणि पोर्ट वापरा. पोर्टेबल आवृत्तीही ब्राउझरचे स्टोरेज वापरते.

बग कळवताना आवृत्ती, उपलब्ध असल्यास <code>buildId</code>, समस्या पुन्हा निर्माण करण्यासाठीच्या पायऱ्या, अपेक्षित निकाल आणि प्रत्यक्ष निकाल नमूद करा. स्क्रीनशॉट आणि लॉगमधून खाजगी तपशील, टोकन आणि स्क्रिप्ट काढून टाका. डेटाबेस किंवा इन्स्टॉलेशन फोल्डर कधीही जोडू नका.

<a name="license"></a>

## परवाना आणि श्रेय

XA Charts साठी <a href="../../LICENSE">AGPL-3.0-or-later</a> अंतर्गत परवाना दिला आहे. बायनरी फाइलींसोबत त्याच आवृत्तीचा सोर्स कोड वितरित करा आणि <a href="../../notices/">तृतीय पक्षांच्या सूचना</a> कायम ठेवा. प्रत्येक पुरवठादाराच्या बाजारविषयक डेटाला त्याच्या स्वतःच्या अटी लागू होतात.

चार्टसाठी <a href="https://www.tradingview.com/lightweight-charts/">Lightweight Charts™ by TradingView</a> वापरले जाते. XA Charts हे TradingView पासून स्वतंत्र आहे.

<a name="languages"></a>

## 74 भाषा

<p align="center" dir="ltr"><a href="af.md" lang="af" dir="auto">Afrikaans</a> · <a href="az.md" lang="az" dir="auto">Azərbaycanca</a> · <a href="id.md" lang="id" dir="auto">Bahasa Indonesia</a> · <a href="ms.md" lang="ms" dir="auto">Bahasa Melayu</a> · <a href="bs.md" lang="bs" dir="auto">Bosanski</a> · <a href="ca.md" lang="ca" dir="auto">Català</a> · <a href="cs.md" lang="cs" dir="auto">Čeština</a> · <a href="da.md" lang="da" dir="auto">Dansk</a> · <a href="de.md" lang="de" dir="auto">Deutsch</a> · <a href="et.md" lang="et" dir="auto">Eesti</a></p>

<p align="center" dir="ltr"><a href="../../README.md" lang="en" dir="auto">English</a> · <a href="es.md" lang="es" dir="auto">Español</a> · <a href="eu.md" lang="eu" dir="auto">Euskara</a> · <a href="fil.md" lang="fil" dir="auto">Filipino</a> · <a href="fr.md" lang="fr" dir="auto">Français</a> · <a href="ga.md" lang="ga" dir="auto">Gaeilge</a> · <a href="ha.md" lang="ha" dir="auto">Hausa</a> · <a href="hr.md" lang="hr" dir="auto">Hrvatski</a> · <a href="ig.md" lang="ig" dir="auto">Igbo</a> · <a href="is.md" lang="is" dir="auto">Íslenska</a></p>

<p align="center" dir="ltr"><a href="it.md" lang="it" dir="auto">Italiano</a> · <a href="sw.md" lang="sw" dir="auto">Kiswahili</a> · <a href="ku.md" lang="ku" dir="auto">Kurdî</a> · <a href="lv.md" lang="lv" dir="auto">Latviešu</a> · <a href="lt.md" lang="lt" dir="auto">Lietuvių</a> · <a href="hu.md" lang="hu" dir="auto">Magyar</a> · <a href="nl.md" lang="nl" dir="auto">Nederlands</a> · <a href="nb.md" lang="nb" dir="auto">Norsk bokmål</a> · <a href="pl.md" lang="pl" dir="auto">Polski</a> · <a href="pt-BR.md" lang="pt-BR" dir="auto">Português (Brasil)</a></p>

<p align="center" dir="ltr"><a href="pt-PT.md" lang="pt-PT" dir="auto">Português (Portugal)</a> · <a href="ro.md" lang="ro" dir="auto">Română</a> · <a href="sq.md" lang="sq" dir="auto">Shqip</a> · <a href="sk.md" lang="sk" dir="auto">Slovenčina</a> · <a href="sl.md" lang="sl" dir="auto">Slovenščina</a> · <a href="fi.md" lang="fi" dir="auto">Suomi</a> · <a href="sv.md" lang="sv" dir="auto">Svenska</a> · <a href="vi.md" lang="vi" dir="auto">Tiếng Việt</a> · <a href="tr.md" lang="tr" dir="auto">Türkçe</a> · <a href="el.md" lang="el" dir="auto">Ελληνικά</a></p>

<p align="center" dir="ltr"><a href="be.md" lang="be" dir="auto">Беларуская</a> · <a href="bg.md" lang="bg" dir="auto">Български</a> · <a href="mk.md" lang="mk" dir="auto">Македонски</a> · <a href="mn.md" lang="mn" dir="auto">Монгол</a> · <a href="ru.md" lang="ru" dir="auto">Русский</a> · <a href="sr.md" lang="sr" dir="auto">Српски</a> · <a href="uk.md" lang="uk" dir="auto">Українська</a> · <a href="kk.md" lang="kk" dir="auto">Қазақша</a> · <a href="hy.md" lang="hy" dir="auto">Հայերեն</a> · <a href="he.md" lang="he" dir="auto">עברית</a></p>

<p align="center" dir="ltr"><a href="ur.md" lang="ur" dir="auto">اردو</a> · <a href="ar.md" lang="ar" dir="auto">العربية</a> · <a href="fa.md" lang="fa" dir="auto">فارسی</a> · <a href="ps.md" lang="ps" dir="auto">پښتو</a> · <a href="ne.md" lang="ne" dir="auto">नेपाली</a> · <a href="mr.md" lang="mr" dir="auto">मराठी</a> · <a href="hi.md" lang="hi" dir="auto">हिन्दी</a> · <a href="bn.md" lang="bn" dir="auto">বাংলা</a> · <a href="pa.md" lang="pa" dir="auto">ਪੰਜਾਬੀ</a> · <a href="gu.md" lang="gu" dir="auto">ગુજરાતી</a></p>

<p align="center" dir="ltr"><a href="ta.md" lang="ta" dir="auto">தமிழ்</a> · <a href="te.md" lang="te" dir="auto">తెలుగు</a> · <a href="kn.md" lang="kn" dir="auto">ಕನ್ನಡ</a> · <a href="ml.md" lang="ml" dir="auto">മലയാളം</a> · <a href="th.md" lang="th" dir="auto">ไทย</a> · <a href="lo.md" lang="lo" dir="auto">ລາວ</a> · <a href="my.md" lang="my" dir="auto">မြန်မာ</a> · <a href="ka.md" lang="ka" dir="auto">ქართული</a> · <a href="ko.md" lang="ko" dir="auto">한국어</a> · <a href="am.md" lang="am" dir="auto">አማርኛ</a></p>

<p align="center" dir="ltr"><a href="km.md" lang="km" dir="auto">ខ្មែរ</a> · <a href="ja.md" lang="ja" dir="auto">日本語</a> · <a href="zh-Hans.md" lang="zh-Hans" dir="auto">简体中文</a> · <a href="zh-Hant.md" lang="zh-Hant" dir="auto">繁體中文</a></p>
