<h1 align="center"><img src="../../src/public/xa.png" alt="" width="42" height="42" align="absmiddle"> XA Charts</h1>

<p align="center"><strong>Windows के लिए मुफ़्त क्रिप्टो चार्ट और प्राइस अलर्ट</strong><br>अलग-अलग एक्सचेंजों पर लाइव कीमतों की तुलना करें, चार चार्ट एक साथ देखें और ऐसे अलर्ट सेट करें जो ब्राउज़र टैब बंद करने के बाद भी काम करते रहें।</p>

<p align="center"><a href="#market-data"><kbd>API कुंजियाँ ज़रूरी हैं · नहीं</kbd></a> &nbsp; <a href="#market-data"><kbd>एक्सचेंज पर पंजीकरण ज़रूरी है · नहीं</kbd></a> &nbsp; <a href="#market-data"><kbd>ऐप टेलीमेट्री · कोई नहीं</kbd></a> &nbsp; <a href="#license"><kbd>लागत · मुफ़्त</kbd></a></p>

<p align="center"><a href="https://xacharts.com/">xacharts.com</a> · <a href="https://github.com/xa-btc/xa-charts/releases/latest"><kbd>↓ Windows x64 के लिए डाउनलोड</kbd></a> · <a href="#get-started">सेटअप</a> · <a href="#build-the-four-chart-view">चरण-दर-चरण गाइड</a> · <a href="#set-a-price-alert">प्राइस अलर्ट</a> · <a href="#known-issues">ज्ञात समस्याएँ</a> · <a href="#build-from-source">सोर्स कोड से बिल्ड करें</a> · <a href="../../CHANGELOG.md">बदलावों की सूची</a> · <a href="#languages">74 भाषाएँ</a> · <a href="../../README.md">English</a></p>

<p align="center"><a href="../../docs/workspace.png"><img src="../../docs/workspace.png" alt="Coinbase की वॉचलिस्ट के बगल में BTC, ETH, SOL और HYPE के चार कैंडलस्टिक चार्ट। हर कैंडल एक घंटे की है।"></a></p>

<p align="center"><em>स्क्रीनशॉट में एक निजी लाइब्रेरी दिख रही है जिसमें 2,519 इंडिकेटर हैं। Windows पैकेज में <a href="../../Indicators/XA/">69 XA इंडिकेटर</a> शामिल हैं।</em></p>

## और क्या कर सकते हैं

| चार्ट | संकेतक | बाजार |
| :--- | :--- | :--- |
| चार्ट व्यवस्थाएं (57) · 1×1 – 8×8 | <a href="../../Indicators/XA/">69 XA इंडिकेटर</a> | बिनिंगों की तुलना करें |
| चित्रण | वॉल्यूम प्रोफाइल | कीमत सतर्कताएं |
| रीप्ले | Pine संपादक | Paper ट्रेडिंग |

- अलग-अलग एक्सचेंजों पर एक ही एसेट की कीमत देखने के लिए USD चार्ट पर <strong>बिनिंगों की तुलना करें</strong> चुनें।
- <strong>संकेतक</strong> से बोलिंजर बैंड जोड़ें या <strong>Pine संपादक</strong> में कोई स्क्रिप्ट जाँचें। Pine के साथ संगतता हर स्क्रिप्ट के लिए अलग हो सकती है।
- अपने ब्राउज़र में <strong>Paper ट्रेडिंग</strong> के ज़रिए अभ्यास करें। अभ्यास के लिए दिए गए सिम्युलेटेड ऑर्डर कभी किसी ब्रोकर को नहीं भेजे जाते।

<strong>कॉपी .pine</strong> → <strong>Indicators/</strong> → <strong>संकेतक</strong> → <strong>ताज़ा करें</strong>

<a name="get-started"></a>

## Windows x64 पर शुरुआत करें

उपलब्ध होने पर <a href="https://github.com/xa-btc/xa-charts/releases/latest">Windows के लिए डाउनलोड</a> से इंस्टॉलर या पोर्टेबल ZIP चुनें या <a href="#build-from-source">सोर्स कोड से बिल्ड करें</a>। Windows पैकेजों पर डिजिटल हस्ताक्षर नहीं हैं। फ़ाइल खोलने से पहले उसका चेकसम <code>SHA256SUMS.txt</code> में दिए गए चेकसम से मिलाएँ।

Windows के दोनों पैकेज में Node.js शामिल है। इसे अलग से इंस्टॉल करने की ज़रूरत नहीं है।

1. इंस्टॉलर चलाएँ या ZIP को ऐसे फ़ोल्डर में निकालें जहाँ आपको फ़ाइलें लिखने की अनुमति हो। <code>XA Charts.exe</code> को उसकी सहायक फ़ाइलों के साथ रखें।
2. <code>XA Charts.exe</code> एक बार चलाएँ। <strong>डेटा स्रोत</strong> की सेटिंग देखें। फिर अगर ब्राउज़र अपने आप नहीं खुलता है, तो <strong>चार्ट खोलें</strong> चुनें। डिफ़ॉल्ट लोकल पोर्ट <code>4337</code> है।
3. <strong>निगरानी सूची</strong> खोलें और कोई एक्सचेंज और ट्रेडिंग पेयर चुनें, जैसे Coinbase पर <code>BTC-USD</code>।

पहले से XA Charts इस्तेमाल कर रहे हैं? कोई भी फ़ाइल बदलने से पहले <a href="../../packaging/README.md#upgrade-a-workspace">अपने वर्कस्पेस का बैकअप लें</a>।

<a name="build-the-four-chart-view"></a>

## स्क्रीनशॉट की तरह चार चार्ट सजाएँ

क्या Bitcoin की कीमत Ether से पहले बदली थी? दोनों की एक ही समय की कैंडल मिलाकर देखें कि किसकी कीमत पहले बदली।

1. <strong>चार्ट व्यवस्था</strong> में <code>2×2</code> चुनें। चारों चार्ट एक ही ग्रुप में रखें।
2. <strong>लेआउट में सिंक करें</strong> के तहत <strong>समयावधि</strong>, <strong>तारीख की सीमा</strong> और <strong>क्रॉसहैर</strong> चालू करें। हर चार्ट का अपना पेयर बनाए रखने के लिए <strong>सिंबल</strong> बंद रखें।
3. एक-एक करके हर चार्ट चुनें और Coinbase की वॉचलिस्ट से क्रमशः <code>BTC-USD</code>, <code>ETH-USD</code>, <code>SOL-USD</code> और <code>HYPE-USD</code> चुनें। इनकी जगह कोई भी उपलब्ध पेयर चुन सकते हैं।
4. <code>1h</code> चुनें और क्रॉसहेयर खिसकाकर चारों चार्ट पर एक ही पल की कीमतों की तुलना करें। तस्वीर सहेजने के लिए <strong>एक फोटो लें</strong> → <strong>लेआउट PNG सेव करें</strong> चुनें।

समयावधि कैंडल की अवधि को एक जैसा रखती है। तारीख की सीमा ज़ूम का स्तर एक जैसा रखती है।

<a name="set-a-price-alert"></a>

### प्राइस अलर्ट सेट करें

1. सक्रिय चार्ट पर <strong>+ सतर्कता</strong> चुनें। <strong>शर्त</strong> में <strong>कीमत स्तर पार करती है</strong> चुनें, कीमत दर्ज करें और <strong>समर्पण</strong> में <strong>सूचना केवल लॉग</strong> चुनें।
2. <strong>अलर्ट बनाएं</strong> चुनें। जब कीमत आपका तय किया हुआ स्तर पार करे, तो <strong>अलर्ट का इतिहास</strong> देखें।

डेस्कटॉप ऐप चालू रखें और कंप्यूटर को स्लीप मोड में न जाने दें। आवाज़ सुनने और पॉप-अप देखने के लिए ब्राउज़र टैब खुला रखना ज़रूरी है। फ़ीड में रुकावट आने पर कुछ अलर्ट लॉग में दर्ज होने से छूट सकते हैं।

<a name="market-data"></a>

## बाज़ार का डेटा और गोपनीयता

लाइव चार्ट एक्सचेंजों के सार्वजनिक API का इस्तेमाल करते हैं। आप बिना खाते या API कुंजी के भी कीमतों पर नज़र रख सकते हैं। <strong>डेटा स्रोत</strong> में चुनें कि किन फ़ीड से कनेक्ट करने की अनुमति है।

XA Charts ऐप के इस्तेमाल से जुड़े विश्लेषण के आँकड़े नहीं भेजता। डेटा प्रदाताओं को बाज़ार के डेटा के लिए भेजे गए अनुरोध दिखाई देते हैं। वैकल्पिक इंटीग्रेशन के लिए लॉगिन विवरण की ज़रूरत पड़ सकती है और वे आपकी चुनी हुई जगहों पर अलर्ट भेज सकते हैं।

<a name="known-issues"></a>

## ज्ञात समस्याएँ

कुछ एक्सचेंज IP पते के देश के आधार पर अनुरोध रोकते हैं। सेवा भी बाधित हो सकती है। स्थानीय कानून और एक्सचेंज की शर्तें अनुमति दें तभी VPN इस्तेमाल करें।

1. <strong>XA Charts.exe</strong> → <strong>डेटा स्रोत</strong> · <strong>◉ फीड स्थिति</strong> → <strong>डेटा स्रोत</strong>
2. <strong>बाजार</strong> → <strong>साइट या फीड की खोज</strong> → `Coinbase`
3. एक्सचेंज → **बंद करें**

चार्ट और अलर्ट को बंद किए गए स्रोत से डेटा मिलना बंद हो जाएगा। ↩ डेटा स्रोत → ऑफ → एक्सचेंज → **चालू करें**

यह शुरुआती संस्करण है। कुछ त्रुटियाँ अभी ठीक नहीं हुई हैं या पता नहीं चली हैं।

<a name="build-from-source"></a>

## सोर्स कोड से बिल्ड करें

Windows x64 पर सोर्स कोड की नई, अपरिवर्तित कॉपी चेक आउट करें। इसे किसी भी चालू इंस्टॉलेशन से अलग रखें। npm के साथ Node.js 26.15.1+, Python 3.12+, MSVC के साथ Rust का स्थिर संस्करण और C++ व Windows SDK के साथ Visual Studio Build Tools इंस्टॉल करें। प्रोजेक्ट फ़ोल्डर में PowerShell खोलकर ये कमांड चलाएँ।

```powershell
npm ci
npm test
python -B scripts/build.py --no-pause
& '.\XA Charts.exe'
```

एक्ज़ीक्यूटेबल फ़ाइल बदलने से पहले <a href="../../scripts/build.py">बिल्ड स्क्रिप्ट</a> डिपेंडेंसी, आर्किटेक्चर और संस्करण की जाँच करती है। अगर लॉक फ़ाइल में तय किए गए Rust डिपेंडेंसी के संस्करण कैश में हैं, तो <code>--offline</code> जोड़ें।

एक ही कैंडल के भीतर Pine की गणनाओं के लिए <code>npm run setup:intrabar</code> वर्कर रनटाइम की जाँच करता है और ज़रूरत पड़ने पर उसकी सत्यापित कॉपी डाउनलोड करता है। <a href="../../packaging/README.md">Windows पैकेजों</a> में यह पहले से शामिल है।

## अपना वर्कस्पेस सुरक्षित रखें

ब्राउज़र से अपने लेआउट एक्सपोर्ट करें, डेस्कटॉप ऐप बंद करें और <code>data/</code> व <code>Indicators/</code> का एक साथ बैकअप लें। बैकअप बहाल करते समय उसी ब्राउज़र प्रोफ़ाइल, होस्टनेम और पोर्ट का इस्तेमाल करें। पोर्टेबल संस्करण भी ब्राउज़र स्टोरेज का इस्तेमाल करता है।

बग रिपोर्ट में संस्करण, उपलब्ध होने पर <code>buildId</code>, समस्या दोहराने के चरण, अपेक्षित परिणाम और वास्तविक परिणाम शामिल करें। स्क्रीनशॉट और लॉग से निजी जानकारी, टोकन और स्क्रिप्ट हटा दें। कभी भी डेटाबेस या इंस्टॉलेशन फ़ोल्डर संलग्न न करें।

<a name="license"></a>

## लाइसेंस और श्रेय

XA Charts को <a href="../../LICENSE">AGPL-3.0-or-later</a> के तहत लाइसेंस मिला है। बाइनरी फ़ाइलों के साथ उनका संबंधित सोर्स कोड भी वितरित करें और <a href="../../notices/">तीसरे पक्ष की सूचनाएँ</a> बरकरार रखें। हर प्रदाता के बाज़ार डेटा पर उसी की शर्तें लागू होती हैं।

चार्ट में <a href="https://www.tradingview.com/lightweight-charts/">Lightweight Charts™ by TradingView</a> का इस्तेमाल होता है। XA Charts स्वतंत्र रूप से संचालित होता है और इसका TradingView से कोई संबंध नहीं है।

<a name="languages"></a>

## 74 भाषाएँ

<p align="center" dir="ltr"><a href="af.md" lang="af" dir="auto">Afrikaans</a> · <a href="az.md" lang="az" dir="auto">Azərbaycanca</a> · <a href="id.md" lang="id" dir="auto">Bahasa Indonesia</a> · <a href="ms.md" lang="ms" dir="auto">Bahasa Melayu</a> · <a href="bs.md" lang="bs" dir="auto">Bosanski</a> · <a href="ca.md" lang="ca" dir="auto">Català</a> · <a href="cs.md" lang="cs" dir="auto">Čeština</a> · <a href="da.md" lang="da" dir="auto">Dansk</a> · <a href="de.md" lang="de" dir="auto">Deutsch</a> · <a href="et.md" lang="et" dir="auto">Eesti</a></p>

<p align="center" dir="ltr"><a href="../../README.md" lang="en" dir="auto">English</a> · <a href="es.md" lang="es" dir="auto">Español</a> · <a href="eu.md" lang="eu" dir="auto">Euskara</a> · <a href="fil.md" lang="fil" dir="auto">Filipino</a> · <a href="fr.md" lang="fr" dir="auto">Français</a> · <a href="ga.md" lang="ga" dir="auto">Gaeilge</a> · <a href="ha.md" lang="ha" dir="auto">Hausa</a> · <a href="hr.md" lang="hr" dir="auto">Hrvatski</a> · <a href="ig.md" lang="ig" dir="auto">Igbo</a> · <a href="is.md" lang="is" dir="auto">Íslenska</a></p>

<p align="center" dir="ltr"><a href="it.md" lang="it" dir="auto">Italiano</a> · <a href="sw.md" lang="sw" dir="auto">Kiswahili</a> · <a href="ku.md" lang="ku" dir="auto">Kurdî</a> · <a href="lv.md" lang="lv" dir="auto">Latviešu</a> · <a href="lt.md" lang="lt" dir="auto">Lietuvių</a> · <a href="hu.md" lang="hu" dir="auto">Magyar</a> · <a href="nl.md" lang="nl" dir="auto">Nederlands</a> · <a href="nb.md" lang="nb" dir="auto">Norsk bokmål</a> · <a href="pl.md" lang="pl" dir="auto">Polski</a> · <a href="pt-BR.md" lang="pt-BR" dir="auto">Português (Brasil)</a></p>

<p align="center" dir="ltr"><a href="pt-PT.md" lang="pt-PT" dir="auto">Português (Portugal)</a> · <a href="ro.md" lang="ro" dir="auto">Română</a> · <a href="sq.md" lang="sq" dir="auto">Shqip</a> · <a href="sk.md" lang="sk" dir="auto">Slovenčina</a> · <a href="sl.md" lang="sl" dir="auto">Slovenščina</a> · <a href="fi.md" lang="fi" dir="auto">Suomi</a> · <a href="sv.md" lang="sv" dir="auto">Svenska</a> · <a href="vi.md" lang="vi" dir="auto">Tiếng Việt</a> · <a href="tr.md" lang="tr" dir="auto">Türkçe</a> · <a href="el.md" lang="el" dir="auto">Ελληνικά</a></p>

<p align="center" dir="ltr"><a href="be.md" lang="be" dir="auto">Беларуская</a> · <a href="bg.md" lang="bg" dir="auto">Български</a> · <a href="mk.md" lang="mk" dir="auto">Македонски</a> · <a href="mn.md" lang="mn" dir="auto">Монгол</a> · <a href="ru.md" lang="ru" dir="auto">Русский</a> · <a href="sr.md" lang="sr" dir="auto">Српски</a> · <a href="uk.md" lang="uk" dir="auto">Українська</a> · <a href="kk.md" lang="kk" dir="auto">Қазақша</a> · <a href="hy.md" lang="hy" dir="auto">Հայերեն</a> · <a href="he.md" lang="he" dir="auto">עברית</a></p>

<p align="center" dir="ltr"><a href="ur.md" lang="ur" dir="auto">اردو</a> · <a href="ar.md" lang="ar" dir="auto">العربية</a> · <a href="fa.md" lang="fa" dir="auto">فارسی</a> · <a href="ps.md" lang="ps" dir="auto">پښتو</a> · <a href="ne.md" lang="ne" dir="auto">नेपाली</a> · <a href="mr.md" lang="mr" dir="auto">मराठी</a> · <a href="hi.md" lang="hi" dir="auto">हिन्दी</a> · <a href="bn.md" lang="bn" dir="auto">বাংলা</a> · <a href="pa.md" lang="pa" dir="auto">ਪੰਜਾਬੀ</a> · <a href="gu.md" lang="gu" dir="auto">ગુજરાતી</a></p>

<p align="center" dir="ltr"><a href="ta.md" lang="ta" dir="auto">தமிழ்</a> · <a href="te.md" lang="te" dir="auto">తెలుగు</a> · <a href="kn.md" lang="kn" dir="auto">ಕನ್ನಡ</a> · <a href="ml.md" lang="ml" dir="auto">മലയാളം</a> · <a href="th.md" lang="th" dir="auto">ไทย</a> · <a href="lo.md" lang="lo" dir="auto">ລາວ</a> · <a href="my.md" lang="my" dir="auto">မြန်မာ</a> · <a href="ka.md" lang="ka" dir="auto">ქართული</a> · <a href="ko.md" lang="ko" dir="auto">한국어</a> · <a href="am.md" lang="am" dir="auto">አማርኛ</a></p>

<p align="center" dir="ltr"><a href="km.md" lang="km" dir="auto">ខ្មែរ</a> · <a href="ja.md" lang="ja" dir="auto">日本語</a> · <a href="zh-Hans.md" lang="zh-Hans" dir="auto">简体中文</a> · <a href="zh-Hant.md" lang="zh-Hant" dir="auto">繁體中文</a></p>
