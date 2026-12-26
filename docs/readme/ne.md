<h1 align="center"><img src="../../src/public/xa.png" alt="" width="42" height="42" align="absmiddle"> XA Charts</h1>

<p align="center"><strong>Windows का लागि निःशुल्क क्रिप्टो चार्ट र मूल्य सूचना</strong><br>विभिन्न एक्सचेन्जका ताजा मूल्य तुलना गर्नुहोस्, चारवटा चार्ट सँगसँगै हेरेर अध्ययन गर्नुहोस् र ब्राउजरको ट्याब बन्द गरेपछि पनि सक्रिय रहने सूचना सेट गर्नुहोस्।</p>

<p align="center"><a href="#market-data"><kbd>API कुञ्जी आवश्यक छ? · छैन</kbd></a> &nbsp; <a href="#market-data"><kbd>एक्सचेन्जमा दर्ता आवश्यक छ? · छैन</kbd></a> &nbsp; <a href="#market-data"><kbd>एपको टेलिमेट्री · कुनै छैन</kbd></a> &nbsp; <a href="#license"><kbd>शुल्क · निःशुल्क</kbd></a></p>

<p align="center"><a href="https://xacharts.com/">xacharts.com</a> · <a href="https://github.com/xa-btc/xa-charts/releases/latest"><kbd>↓ Windows x64 का लागि डाउनलोड</kbd></a> · <a href="#get-started">सेटअप</a> · <a href="#build-the-four-chart-view">चरणबद्ध मार्गदर्शन</a> · <a href="#set-a-price-alert">मूल्य सूचना</a> · <a href="#known-issues">ज्ञात समस्याहरू</a> · <a href="#build-from-source">स्रोत कोडबाट बनाउनुहोस्</a> · <a href="../../CHANGELOG.md">परिवर्तनहरूको विवरण</a> · <a href="#languages">74 भाषाहरू</a> · <a href="../../README.md">English</a></p>

<p align="center"><a href="../../docs/workspace.png"><img src="../../docs/workspace.png" alt="Coinbase को निगरानी सूचीसँगै BTC, ETH, SOL र HYPE का चारवटा एकघण्टे क्यान्डलस्टिक चार्ट"></a></p>

<p align="center"><em>स्क्रिनसटमा २,५१९ वटा सूचक भएको व्यक्तिगत सङ्ग्रह देखिन्छ। Windows प्याकेजमा <a href="../../Indicators/XA/">XA का ६९ वटा सूचक</a> समावेश छन्।</em></p>

## थप विकल्पहरू

| चार्ट | सूचकहरू | बजारहरू |
| :--- | :--- | :--- |
| चार्ट व्यवस्थाहरू (57) · 1×1 – 8×8 | <a href="../../Indicators/XA/">XA का ६९ वटा सूचक</a> | बजारहरू तुलना गर्नुहोस् |
| चित्रणहरू | वॉल्यूम प्रोफाइल | मूल्य सचेतनाहरू |
| रिप्ले | Pine सम्पादक | पेपर ट्रेडिङ |

- विभिन्न एक्सचेन्जमा एउटै सम्पत्तिको मूल्य हेर्न USD चार्टमा <strong>बजारहरू तुलना गर्नुहोस्</strong> छान्नुहोस्।
- <strong>सूचकहरू</strong> बाट बोलिन्जर ब्यान्ड थप्नुहोस् वा <strong>Pine सम्पादक</strong> मा स्क्रिप्ट जाँच्नुहोस्। Pine सँगको अनुकूलता स्क्रिप्टअनुसार फरक हुन्छ।
- ब्राउजरमा <strong>पेपर ट्रेडिङ</strong> प्रयोग गरेर अभ्यास गर्नुहोस्। अभ्यासका लागि दिइएका अर्डर कहिल्यै ब्रोकरकहाँ पठाइँदैनन्।

<strong>कपी गर्नुहोस् .pine</strong> → <strong>Indicators/</strong> → <strong>सूचकहरू</strong> → <strong>अपडेट गर्नुहोस्</strong>

<a name="get-started"></a>

## Windows x64 मा सुरु गर्नुहोस्

उपलब्ध भएमा <a href="https://github.com/xa-btc/xa-charts/releases/latest">Windows का लागि डाउनलोड</a> बाट इन्स्टलर वा पोर्टेबल ZIP छान्नुहोस् वा <a href="#build-from-source">स्रोत कोडबाट बनाउनुहोस्</a>। Windows प्याकेजमा डिजिटल हस्ताक्षर छैन। फाइल खोल्नुअघि त्यसको चेकसम <code>SHA256SUMS.txt</code> सँग मिलाउनुहोस्।

Windows का दुवै प्याकेजमा Node.js समावेश छ। यसलाई छुट्टै स्थापना गर्नु पर्दैन।

1. इन्स्टलर चलाउनुहोस् वा फाइल लेख्न मिल्ने फोल्डरमा ZIP खोल्नुहोस्। <code>XA Charts.exe</code> र त्यसका सहायक फाइलहरू सँगै राख्नुहोस्।
2. एकपटक <code>XA Charts.exe</code> चलाउनुहोस्। <strong>डेटा स्रोतहरू</strong> जाँच्नुहोस् र ब्राउजर आफैँ खुलेन भने <strong>चार्ट खोल्नुहोस्</strong> छान्नुहोस्। पूर्वनिर्धारित स्थानीय पोर्ट <code>4337</code> हो।
3. <strong>निगरानी सूची</strong> खोल्नुहोस् र एक्सचेन्ज अनि कारोबार जोडी छान्नुहोस्, जस्तै Coinbase मा <code>BTC-USD</code>।

पहिलेदेखि नै XA Charts प्रयोग गर्दै हुनुहुन्छ? कुनै पनि फाइल बदल्नुअघि <a href="../../packaging/README.md#upgrade-a-workspace">आफ्नो कार्यक्षेत्रको ब्याकअप लिनुहोस्</a>।

<a name="build-the-four-chart-view"></a>

## चारवटा चार्टको दृश्य फेरि बनाउनुहोस्

के Ether भन्दा पहिले Bitcoin को मूल्य बदलियो? कुन मूल्य पहिले बदलियो भनेर हेर्न दुवैका क्यान्डल समयअनुसार मिलाउनुहोस्।

1. <strong>चार्ट व्यवस्थापन</strong> मा <code>2×2</code> छान्नुहोस्। चारैवटा चार्ट एउटै समूहमा राख्नुहोस्।
2. <strong>व्यवस्थापनमा सिंक गर्नुहोस्</strong> अन्तर्गत <strong>समयावधि</strong>, <strong>मिति दायरा</strong> र <strong>क्रसहिर</strong> सक्रिय गर्नुहोस्। हरेक चार्टमा आफ्नै जोडी कायम राख्न <strong>प्रतीक</strong> बन्द नै राख्नुहोस्।
3. पालैपालो हरेक चार्ट चयन गर्दै Coinbase को निगरानी सूचीबाट क्रमशः <code>BTC-USD</code>, <code>ETH-USD</code>, <code>SOL-USD</code> र <code>HYPE-USD</code> छान्नुहोस्। यिनको सट्टा उपलब्ध कुनै पनि जोडी छान्न सक्नुहुन्छ।
4. <code>1h</code> छान्नुहोस् र चारैवटा चार्टमा एउटै समयको मूल्य तुलना गर्न क्रसहेयर सार्नुहोस्। तस्बिर सुरक्षित गर्न <strong>एक फोटो लिनुहोस्</strong> → <strong>व्यवस्था PNG बचाउनुहोस्</strong> छान्नुहोस्।

समयावधिले क्यान्डलको अवधि मिलाउँछ। मिति दायराले जुमको स्तर मिलाउँछ।

<a name="set-a-price-alert"></a>

### मूल्य सूचना सेट गर्नुहोस्

1. सक्रिय चार्टमा <strong>+ चेतावनी</strong> छान्नुहोस्। <strong>सर्त</strong> मा <strong>मूल्यले स्तर पार गर्छ</strong> छान्नुहोस्, मूल्य प्रविष्ट गर्नुहोस् र <strong>सुविधा</strong> मा <strong>सतर्कता केवल लज</strong> छान्नुहोस्।
2. <strong>अलर्ट बनाउनुहोस्</strong> छान्नुहोस्। मूल्यले तपाईंले तोकेको स्तर पार गरेपछि <strong>सूचना अभिलेख</strong> हेर्नुहोस्।

डेस्कटप एप चलाइराख्नुहोस् र कम्प्युटरलाई स्लीप मोडमा जान नदिनुहोस्। आवाज सुन्न र पपअप हेर्न ब्राउजरको ट्याब खुला हुनुपर्छ। फिड अवरुद्ध भएमा सूचना लगमा केही रेकर्ड छुट्न सक्छन्।

<a name="market-data"></a>

## बजारको डेटा र गोपनीयता

लाइभ चार्टले एक्सचेन्जका सार्वजनिक API प्रयोग गर्छन्। तपाईं खाता वा API कुञ्जीबिनै मूल्य हेर्न सक्नुहुन्छ। कुन फिडलाई जडान गर्न दिने भन्ने विकल्प <strong>डेटा स्रोतहरू</strong> मा छान्नुहोस्।

XA Charts ले प्रयोगसम्बन्धी कुनै पनि विश्लेषणात्मक डेटा पठाउँदैन। डेटा प्रदायकहरूले बजारको डेटाका लागि गरिएका अनुरोध देख्छन्। ऐच्छिक एकीकरणका लागि लगइन विवरण आवश्यक पर्न सक्छ र तिनले तपाईंले छानेका गन्तव्यमा सूचना पठाउन सक्छन्।

<a name="known-issues"></a>

## ज्ञात समस्याहरू

केही एक्सचेन्जले IP ठेगानाको देशका आधारमा अनुरोध रोक्छन्। सेवामा पनि अवरोध आउन सक्छ। स्थानीय कानुन र एक्सचेन्जका सर्तहरूले अनुमति दिए मात्र VPN प्रयोग गर्नुहोस्।

1. <strong>XA Charts.exe</strong> → <strong>डेटा स्रोतहरू</strong> · <strong>◉ फिड अवस्था</strong> → <strong>डेटा स्रोतहरू</strong>
2. <strong>बजारहरू</strong> → <strong>साइट वा फिड खोज्नुहोस्</strong> → `Coinbase`
3. एक्सचेन्ज → **निष्क्रिय गर्नुहोस्**

बन्द गरिएको स्रोतबाट चार्ट र अलर्टले डेटा पाउन छोड्छन्। ↩ डेटा स्रोतहरू → बन्द → एक्सचेन्ज → **सक्रिय गर्नुहोस्**

यो प्रारम्भिक संस्करण हो। अझै नसुल्झिएका वा फेला नपरेका त्रुटिहरू हुन सक्छन्।

<a name="build-from-source"></a>

## स्रोत कोडबाट बनाउनुहोस्

चलिरहेको कुनै पनि इन्स्टलेसनबाट अलग राखिएको स्रोत कोडको सफा प्रतिलिपि Windows x64 मा प्रयोग गर्नुहोस्। npm सहित Node.js 26.15.1+, Python 3.12+, MSVC सहित Rust को स्थिर संस्करण र C++ तथा Windows SDK सहित Visual Studio Build Tools स्थापना गर्नुहोस्। परियोजनाको फोल्डरबाट PowerShell मा यी आदेश चलाउनुहोस्।

```powershell
npm ci
npm test
python -B scripts/build.py --no-pause
& '.\XA Charts.exe'
```

<a href="../../scripts/build.py">बिल्ड स्क्रिप्ट</a> ले कार्यान्वयनयोग्य फाइल बदल्नुअघि निर्भरता, आर्किटेक्चर र संस्करण जाँच्छ। Rust का निर्भरताहरूको तोकिएको संस्करण क्यासमा छ भने <code>--offline</code> थप्नुहोस्।

एउटै बारभित्र हुने Pine गणनाका लागि <code>npm run setup:intrabar</code> ले वर्कर रनटाइम जाँच्छ र आवश्यक परेमा प्रमाणित प्रतिलिपि डाउनलोड गर्छ। <a href="../../packaging/README.md">Windows प्याकेजहरू</a> मा यो पहिल्यै समावेश छ।

## आफ्नो कार्यक्षेत्र सुरक्षित राख्नुहोस्

ब्राउजरका लेआउट निर्यात गर्नुहोस्, डेस्कटप एप बन्द गर्नुहोस् र <code>data/</code> तथा <code>Indicators/</code> को सँगै ब्याकअप लिनुहोस्। पुनर्स्थापना गर्दा उही ब्राउजर प्रोफाइल, होस्टनाम र पोर्ट प्रयोग गर्नुहोस्। पोर्टेबल संस्करणले पनि ब्राउजरको भण्डारण प्रयोग गर्छ।

त्रुटि रिपोर्ट गर्दा संस्करण, उपलब्ध भएमा <code>buildId</code>, त्रुटि दोहोर्‍याउने चरणहरू, अपेक्षित नतिजा र वास्तविक नतिजा समावेश गर्नुहोस्। स्क्रिनसट र लगबाट निजी विवरण, टोकन र स्क्रिप्ट हटाउनुहोस्। डेटाबेस वा इन्स्टलेसन फोल्डर कहिल्यै संलग्न नगर्नुहोस्।

<a name="license"></a>

## इजाजतपत्र र श्रेय

XA Charts लाई <a href="../../LICENSE">AGPL-3.0-or-later</a> अन्तर्गत इजाजत दिइएको छ। बाइनरी फाइलहरू तिनैसँग मिल्ने स्रोत कोडसहित वितरण गर्नुहोस् र <a href="../../notices/">तेस्रो पक्षका सूचनाहरू</a> जस्ताको तस्तै राख्नुहोस्। प्रत्येक प्रदायकको बजार डेटामा सोही प्रदायकका सर्तहरू लागू हुन्छन्।

चार्टहरूले <a href="https://www.tradingview.com/lightweight-charts/">Lightweight Charts™ by TradingView</a> प्रयोग गर्छन्। XA Charts, TradingView बाट स्वतन्त्र छ।

<a name="languages"></a>

## 74 भाषाहरू

<p align="center" dir="ltr"><a href="af.md" lang="af" dir="auto">Afrikaans</a> · <a href="az.md" lang="az" dir="auto">Azərbaycanca</a> · <a href="id.md" lang="id" dir="auto">Bahasa Indonesia</a> · <a href="ms.md" lang="ms" dir="auto">Bahasa Melayu</a> · <a href="bs.md" lang="bs" dir="auto">Bosanski</a> · <a href="ca.md" lang="ca" dir="auto">Català</a> · <a href="cs.md" lang="cs" dir="auto">Čeština</a> · <a href="da.md" lang="da" dir="auto">Dansk</a> · <a href="de.md" lang="de" dir="auto">Deutsch</a> · <a href="et.md" lang="et" dir="auto">Eesti</a></p>

<p align="center" dir="ltr"><a href="../../README.md" lang="en" dir="auto">English</a> · <a href="es.md" lang="es" dir="auto">Español</a> · <a href="eu.md" lang="eu" dir="auto">Euskara</a> · <a href="fil.md" lang="fil" dir="auto">Filipino</a> · <a href="fr.md" lang="fr" dir="auto">Français</a> · <a href="ga.md" lang="ga" dir="auto">Gaeilge</a> · <a href="ha.md" lang="ha" dir="auto">Hausa</a> · <a href="hr.md" lang="hr" dir="auto">Hrvatski</a> · <a href="ig.md" lang="ig" dir="auto">Igbo</a> · <a href="is.md" lang="is" dir="auto">Íslenska</a></p>

<p align="center" dir="ltr"><a href="it.md" lang="it" dir="auto">Italiano</a> · <a href="sw.md" lang="sw" dir="auto">Kiswahili</a> · <a href="ku.md" lang="ku" dir="auto">Kurdî</a> · <a href="lv.md" lang="lv" dir="auto">Latviešu</a> · <a href="lt.md" lang="lt" dir="auto">Lietuvių</a> · <a href="hu.md" lang="hu" dir="auto">Magyar</a> · <a href="nl.md" lang="nl" dir="auto">Nederlands</a> · <a href="nb.md" lang="nb" dir="auto">Norsk bokmål</a> · <a href="pl.md" lang="pl" dir="auto">Polski</a> · <a href="pt-BR.md" lang="pt-BR" dir="auto">Português (Brasil)</a></p>

<p align="center" dir="ltr"><a href="pt-PT.md" lang="pt-PT" dir="auto">Português (Portugal)</a> · <a href="ro.md" lang="ro" dir="auto">Română</a> · <a href="sq.md" lang="sq" dir="auto">Shqip</a> · <a href="sk.md" lang="sk" dir="auto">Slovenčina</a> · <a href="sl.md" lang="sl" dir="auto">Slovenščina</a> · <a href="fi.md" lang="fi" dir="auto">Suomi</a> · <a href="sv.md" lang="sv" dir="auto">Svenska</a> · <a href="vi.md" lang="vi" dir="auto">Tiếng Việt</a> · <a href="tr.md" lang="tr" dir="auto">Türkçe</a> · <a href="el.md" lang="el" dir="auto">Ελληνικά</a></p>

<p align="center" dir="ltr"><a href="be.md" lang="be" dir="auto">Беларуская</a> · <a href="bg.md" lang="bg" dir="auto">Български</a> · <a href="mk.md" lang="mk" dir="auto">Македонски</a> · <a href="mn.md" lang="mn" dir="auto">Монгол</a> · <a href="ru.md" lang="ru" dir="auto">Русский</a> · <a href="sr.md" lang="sr" dir="auto">Српски</a> · <a href="uk.md" lang="uk" dir="auto">Українська</a> · <a href="kk.md" lang="kk" dir="auto">Қазақша</a> · <a href="hy.md" lang="hy" dir="auto">Հայերեն</a> · <a href="he.md" lang="he" dir="auto">עברית</a></p>

<p align="center" dir="ltr"><a href="ur.md" lang="ur" dir="auto">اردو</a> · <a href="ar.md" lang="ar" dir="auto">العربية</a> · <a href="fa.md" lang="fa" dir="auto">فارسی</a> · <a href="ps.md" lang="ps" dir="auto">پښتو</a> · <a href="ne.md" lang="ne" dir="auto">नेपाली</a> · <a href="mr.md" lang="mr" dir="auto">मराठी</a> · <a href="hi.md" lang="hi" dir="auto">हिन्दी</a> · <a href="bn.md" lang="bn" dir="auto">বাংলা</a> · <a href="pa.md" lang="pa" dir="auto">ਪੰਜਾਬੀ</a> · <a href="gu.md" lang="gu" dir="auto">ગુજરાતી</a></p>

<p align="center" dir="ltr"><a href="ta.md" lang="ta" dir="auto">தமிழ்</a> · <a href="te.md" lang="te" dir="auto">తెలుగు</a> · <a href="kn.md" lang="kn" dir="auto">ಕನ್ನಡ</a> · <a href="ml.md" lang="ml" dir="auto">മലയാളം</a> · <a href="th.md" lang="th" dir="auto">ไทย</a> · <a href="lo.md" lang="lo" dir="auto">ລາວ</a> · <a href="my.md" lang="my" dir="auto">မြန်မာ</a> · <a href="ka.md" lang="ka" dir="auto">ქართული</a> · <a href="ko.md" lang="ko" dir="auto">한국어</a> · <a href="am.md" lang="am" dir="auto">አማርኛ</a></p>

<p align="center" dir="ltr"><a href="km.md" lang="km" dir="auto">ខ្មែរ</a> · <a href="ja.md" lang="ja" dir="auto">日本語</a> · <a href="zh-Hans.md" lang="zh-Hans" dir="auto">简体中文</a> · <a href="zh-Hant.md" lang="zh-Hant" dir="auto">繁體中文</a></p>
