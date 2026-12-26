<h1 align="center"><img src="../../src/public/xa.png" alt="" width="42" height="42" align="absmiddle"> XA Charts</h1>

<p align="center"><strong>ለWindows የሚሆኑ ነፃ የክሪፕቶ ገበታዎችና የዋጋ ማንቂያዎች</strong><br>በተለያዩ የግብይት መድረኮች ላይ ያሉ ወቅታዊ ዋጋዎችን ያነጻጽሩ፣ አራት ገበታዎችን ጎን ለጎን ያጥኑ፣ የአሳሹን ትር ከዘጉ በኋላም መሥራታቸውን የሚቀጥሉ ማንቂያዎችን ያዘጋጁ።</p>

<p align="center"><a href="#market-data"><kbd>የAPI ቁልፎች ያስፈልጋሉ? · አይ</kbd></a> &nbsp; <a href="#market-data"><kbd>በግብይት መድረክ ላይ መመዝገብ ያስፈልጋል? · አይ</kbd></a> &nbsp; <a href="#market-data"><kbd>የመተግበሪያው ቴሌሜትሪ · የለም</kbd></a> &nbsp; <a href="#license"><kbd>ዋጋ · ነፃ</kbd></a></p>

<p align="center"><a href="https://xacharts.com/">xacharts.com</a> · <a href="https://github.com/xa-btc/xa-charts/releases/latest"><kbd>↓ ለWindows x64 የሚወርዱ ፋይሎች</kbd></a> · <a href="#get-started">ማዋቀር</a> · <a href="#build-the-four-chart-view">የደረጃ በደረጃ መመሪያ</a> · <a href="#set-a-price-alert">የዋጋ ማንቂያዎች</a> · <a href="#known-issues">የታወቁ ችግሮች</a> · <a href="#build-from-source">ከምንጭ ኮድ መገንባት</a> · <a href="../../CHANGELOG.md">የለውጦች መዝገብ</a> · <a href="#languages">74 ቋንቋዎች</a> · <a href="../../README.md">English</a></p>

<p align="center"><a href="../../docs/workspace.png"><img src="../../docs/workspace.png" alt="ከCoinbase የክትትል ዝርዝር አጠገብ ያሉ የBTC፣ ETH፣ SOL እና HYPE ዋጋዎችን በየሰዓቱ የሚያሳዩ አራት የሻማ ገበታዎች"></a></p>

<p align="center"><em>የማያ ገጹ ምስል 2,519 አመልካቾችን የያዘ የግል ስብስብ ያሳያል። የWindows ጥቅል <a href="../../Indicators/XA/">69 የXA አመልካቾችን</a> ይዟል።</em></p>

## ሌሎች የሚሞክሯቸው አማራጮች

| ገበታ | አመልካቾች | ገበያዎች |
| :--- | :--- | :--- |
| የሳቹርት አቀማመጦች (57) · 1×1 – 8×8 | <a href="../../Indicators/XA/">69 የXA አመልካቾችን</a> | የግብርና ማነጻጸር |
| የመስራት | የመጠን መገለጫ | የዋጋ አረጋግጫት |
| ደረጃ | የPine አርታዒ | የፕፐር ምርመራ |

- የአንድን ንብረት ዋጋ በተለያዩ የግብይት መድረኮች ላይ ለማየት በUSD ገበታ ላይ <strong>የግብርና ማነጻጸር</strong> ይምረጡ።
- ከ<strong>አመልካቾች</strong> ውስጥ የቦሊንጀር ባንዶችን ያክሉ ወይም በ<strong>የPine አርታዒ</strong> ውስጥ ስክሪፕት ይመርምሩ። ከPine ጋር የመጣጣም ደረጃ እንደ ስክሪፕቱ ይለያያል።
- በአሳሽዎ ውስጥ <strong>የፕፐር ምርመራ</strong> በመጠቀም ይለማመዱ። የልምምድ ትዕዛዞች ወደ ደላላ ፈጽሞ አይላኩም።

<strong>ኮፒ .pine</strong> → <strong>Indicators/</strong> → <strong>አመልካቾች</strong> → <strong>መደበኛ</strong>

<a name="get-started"></a>

## በWindows x64 ላይ ይጀምሩ

ካለ ከ<a href="https://github.com/xa-btc/xa-charts/releases/latest">ለWindows የሚወርዱ ፋይሎች</a> የመጫኛ ፕሮግራም ወይም ያለ ጭነት የሚሠራ ZIP ይምረጡ፣ ወይም <a href="#build-from-source">ከምንጭ ኮድ ይገንቡ</a>። የWindows ጥቅሎች ዲጂታል ፊርማ የላቸውም። ፋይሉን ከመክፈትዎ በፊት የማረጋገጫ እሴቱን ከ<code>SHA256SUMS.txt</code> ጋር ያነጻጽሩ።

ሁለቱም የWindows ጥቅሎች Node.js ያካትታሉ። ለብቻው መጫን አያስፈልግም።

1. የመጫኛ ፕሮግራሙን ያስኪዱ ወይም የZIP ፋይሉን ይዘት ፋይሎችን መጻፍ ወደሚችሉበት አቃፊ ያውጡ። <code>XA Charts.exe</code> እና ረዳት ፋይሎቹን አብረው ያስቀምጡ።
2. <code>XA Charts.exe</code> አንድ ጊዜ ያስኪዱ። <strong>የሳይንስ ምንጮች</strong> ይገምግሙ፣ ከዚያ አሳሹ በራሱ ካልተከፈተ <strong>ገበታ ክፈት</strong> ይምረጡ። ነባሪው የአካባቢ ወደብ <code>4337</code> ነው።
3. <strong>የክትትል ዝርዝር</strong> ይክፈቱና የግብይት መድረክና ጥንድ ይምረጡ፣ ለምሳሌ በCoinbase ላይ <code>BTC-USD</code>።

XA Charts ከዚህ በፊት መጠቀም ጀምረዋል? ማንኛውንም ፋይል ከመተካትዎ በፊት <a href="../../packaging/README.md#upgrade-a-workspace">የሥራ ቦታዎን ምትኬ ይያዙ</a>።

<a name="build-the-four-chart-view"></a>

## የአራቱን ገበታዎች እይታ እንደገና ይፍጠሩ

የBitcoin ዋጋ ከEther ዋጋ ቀድሞ ተለውጧል? የትኛው ዋጋ አስቀድሞ እንደተለወጠ ለማየት ሻማዎቻቸውን በጊዜ ያስተካክሉ።

1. በ<strong>የገበታ አቀማመጥ</strong> ውስጥ <code>2×2</code> ይምረጡ። አራቱንም ገበታዎች በአንድ ቡድን ውስጥ ያስቀምጡ።
2. በ<strong>በግብር ውስጥ ይገደዱ</strong> ሥር <strong>የጊዜ ክፍተት</strong>፣ <strong>የቀን ክልል</strong> እና <strong>የግራፍ ማጣሪያ</strong> ያብሩ። እያንዳንዱ ገበታ የራሱን ጥንድ እንዲያቆይ <strong>ምልክት</strong> ጠፍቶ ይቆይ።
3. ገበታዎቹን በየተራ እየመረጡ ከCoinbase የክትትል ዝርዝር ውስጥ <code>BTC-USD</code>፣ <code>ETH-USD</code>፣ <code>SOL-USD</code> እና <code>HYPE-USD</code> በቅደም ተከተል ይምረጡ። በምትካቸው የሚገኝ ማንኛውንም ጥንድ መጠቀም ይችላሉ።
4. <code>1h</code> ይምረጡና በአራቱም ገበታዎች ላይ በአንድ ቅጽበት የነበሩትን ዋጋዎች ለማነጻጸር መስቀለኛውን ጠቋሚ ያንቀሳቅሱ። ምስል ለማስቀመጥ <strong>የግልጽ ምስል ይወስዱ</strong> → <strong>የግልጽ አገላለጽ ይላኩ</strong> ይምረጡ።

የጊዜ ክፍተት የሻማዎችን ቆይታ ያመሳስላል። የቀን ክልል የማጉላት ደረጃን ያመሳስላል።

<a name="set-a-price-alert"></a>

### የዋጋ ማንቂያ ያዘጋጁ

1. በነቃው ገበታ ላይ <strong>+ ማሳሰቢያ</strong> ይምረጡ። ለ<strong>ሁኔታ</strong> አማራጩን <strong>ዋጋው ገደቡን ሲያልፍ</strong> ያድርጉ፣ ዋጋ ያስገቡና ለ<strong>መላኪያ</strong> አማራጩን <strong>የአረጋ ሎግ ብቻ</strong> ያድርጉ።
2. <strong>ማንቂያ ይፍጠሩ</strong> ይምረጡ። ዋጋው የወሰኑትን ደረጃ ሲያልፍ <strong>የማንቂያ መዝገብ</strong> ይመልከቱ።

የዴስክቶፕ መተግበሪያው እየሠራ ይቆይ፣ ኮምፒውተሩም ወደ እንቅልፍ ሁነታ እንዳይገባ ያድርጉ። ለድምፅና ለብቅ ባይ ማሳወቂያዎች የአሳሹ ትር ክፍት መሆን አለበት። የውሂብ ፍሰቱ ከተቋረጠ አንዳንድ ማንቂያዎች ሳይመዘገቡ ሊቀሩ ይችላሉ።

<a name="market-data"></a>

## የገበያ ውሂብና ግላዊነት

ቀጥታ የሚዘምኑ ገበታዎች የግብይት መድረኮቹን ለሕዝብ ክፍት የሆኑ APIዎች ይጠቀማሉ። ያለ መለያ ወይም የAPI ቁልፍ ዋጋዎችን መከታተል ይችላሉ። በ<strong>የሳይንስ ምንጮች</strong> ውስጥ የትኞቹ የውሂብ ምንጮች እንዲገናኙ እንደሚፈቅዱ ይምረጡ።

XA Charts የአጠቃቀም ትንተና ውሂብ አይልክም። የውሂብ አቅራቢዎች የገበያ ውሂብ ጥያቄዎችን ያያሉ። በምርጫዎ የሚያገናኟቸው አገልግሎቶች የመግቢያ መረጃ ሊጠይቁና ወደመረጧቸው መዳረሻዎች ማንቂያዎችን ሊልኩ ይችላሉ።

<a name="known-issues"></a>

## የታወቁ ችግሮች

አንዳንድ የልውውጥ ገበያዎች በ IP አድራሻዎ አገር መሠረት ጥያቄዎችን ያግዳሉ። የአገልግሎት መቋረጥም መረጃን ሊያቆም ይችላል። የአካባቢው ሕግና የገበያው ደንብ ሲፈቅዱ ብቻ VPN ይጠቀሙ።

1. <strong>XA Charts.exe</strong> → <strong>የሳይንስ ምንጮች</strong> · <strong>◉ የፍራድ ሁኔታ</strong> → <strong>የሳይንስ ምንጮች</strong>
2. <strong>ገበያዎች</strong> → <strong>የቦታ ወይም የፍራድ ማግኘት</strong> → `Coinbase`
3. የልውውጥ ገበያ → **አሰናክል**

ገበታዎችና ማንቂያዎች ከተዘጋው ምንጭ መረጃ ማግኘት ያቆማሉ። ↩ የሳይንስ ምንጮች → ጫፍ → የልውውጥ ገበያ → **አንቃ**

ይህ የመጀመሪያ ደረጃ ስሪት ነው። ያልተፈቱ ወይም ያልተገኙ ስህተቶች ሊኖሩ ይችላሉ።

<a name="build-from-source"></a>

## ከምንጭ ኮድ መገንባት

በWindows x64 ላይ ከማንኛውም እየሠራ ካለ ጭነት የተለየና ያልተቀየረ የምንጭ ኮድ ቅጂ ይጠቀሙ። Node.js 26.15.1+ ከnpm ጋር፣ Python 3.12+፣ የRust የተረጋጋ ስሪት ከMSVC ጋር እና Visual Studio Build Tools ከC++ እና Windows SDK ጋር ይጫኑ። ከፕሮጀክቱ አቃፊ ውስጥ እነዚህን ትዕዛዞች በPowerShell ያስኪዱ።

```powershell
npm ci
npm test
python -B scripts/build.py --no-pause
& '.\XA Charts.exe'
```

<a href="../../scripts/build.py">የግንባታ ስክሪፕቱ</a> ተፈጻሚውን ፋይል ከመተካቱ በፊት የሚያስፈልጉትን ጥቅሎች፣ የስርዓቱን አወቃቀርና ስሪቱን ያረጋግጣል። የተወሰኑት የRust ጥገኛ ጥቅሎች ስሪቶች በጊዜያዊ ማከማቻ ውስጥ ካሉ <code>--offline</code> ያክሉ።

በአንድ ሻማ ውስጥ ለሚከናወኑ የPine ስሌቶች <code>npm run setup:intrabar</code> የረዳት ፕሮግራሙን ማስኬጃ ይፈትሻል፣ ካስፈለገም የተረጋገጠ ቅጂ ያወርዳል። <a href="../../packaging/README.md">የWindows ጥቅሎች</a> ማስኬጃውን አስቀድመው ይዘዋል።

## የሥራ ቦታዎን ይጠብቁ

የአሳሽዎን አቀማመጦች ወደ ፋይል ይላኩ፣ የዴስክቶፕ መተግበሪያውን ይዝጉና የ<code>data/</code> እና የ<code>Indicators/</code> ምትኬ አብረው ይያዙ። ሲመልሱ የቀድሞውን የአሳሽ መገለጫ፣ የአስተናጋጅ ስምና ወደብ ይጠቀሙ። ያለ ጭነት የሚሠራው ስሪትም የአሳሹን ማከማቻ ይጠቀማል።

ስህተት ሲያሳውቁ ስሪቱን፣ ካለ <code>buildId</code>፣ ስህተቱን ለመድገም የሚያስፈልጉትን ደረጃዎች፣ የጠበቁትንና ያገኙትን ውጤት ያካትቱ። ከማያ ገጽ ምስሎችና ከመዝገቦች የግል መረጃዎችን፣ ቶከኖችንና ስክሪፕቶችን ያስወግዱ። የውሂብ ጎታ ወይም የጭነት አቃፊ ፈጽሞ አያያዙ።

<a name="license"></a>

## ፈቃድና ምስጋና

XA Charts በ<a href="../../LICENSE">AGPL-3.0-or-later</a> ሥር ፈቃድ አግኝቷል። የተገነቡትን ፋይሎች ከሚዛመዳቸው ምንጭ ኮድ ጋር ያሰራጩ፣ <a href="../../notices/">የሦስተኛ ወገኖችን ማሳሰቢያዎች</a> እንዳሉ ያቆዩ። የእያንዳንዱ አቅራቢ ውሎች በራሱ የገበያ ውሂብ ላይ ተፈጻሚ ይሆናሉ።

ገበታዎቹ <a href="https://www.tradingview.com/lightweight-charts/">Lightweight Charts™ by TradingView</a> ይጠቀማሉ። XA Charts ከTradingView ነፃ ሆኖ ይሠራል።

<a name="languages"></a>

## 74 ቋንቋዎች

<p align="center" dir="ltr"><a href="af.md" lang="af" dir="auto">Afrikaans</a> · <a href="az.md" lang="az" dir="auto">Azərbaycanca</a> · <a href="id.md" lang="id" dir="auto">Bahasa Indonesia</a> · <a href="ms.md" lang="ms" dir="auto">Bahasa Melayu</a> · <a href="bs.md" lang="bs" dir="auto">Bosanski</a> · <a href="ca.md" lang="ca" dir="auto">Català</a> · <a href="cs.md" lang="cs" dir="auto">Čeština</a> · <a href="da.md" lang="da" dir="auto">Dansk</a> · <a href="de.md" lang="de" dir="auto">Deutsch</a> · <a href="et.md" lang="et" dir="auto">Eesti</a></p>

<p align="center" dir="ltr"><a href="../../README.md" lang="en" dir="auto">English</a> · <a href="es.md" lang="es" dir="auto">Español</a> · <a href="eu.md" lang="eu" dir="auto">Euskara</a> · <a href="fil.md" lang="fil" dir="auto">Filipino</a> · <a href="fr.md" lang="fr" dir="auto">Français</a> · <a href="ga.md" lang="ga" dir="auto">Gaeilge</a> · <a href="ha.md" lang="ha" dir="auto">Hausa</a> · <a href="hr.md" lang="hr" dir="auto">Hrvatski</a> · <a href="ig.md" lang="ig" dir="auto">Igbo</a> · <a href="is.md" lang="is" dir="auto">Íslenska</a></p>

<p align="center" dir="ltr"><a href="it.md" lang="it" dir="auto">Italiano</a> · <a href="sw.md" lang="sw" dir="auto">Kiswahili</a> · <a href="ku.md" lang="ku" dir="auto">Kurdî</a> · <a href="lv.md" lang="lv" dir="auto">Latviešu</a> · <a href="lt.md" lang="lt" dir="auto">Lietuvių</a> · <a href="hu.md" lang="hu" dir="auto">Magyar</a> · <a href="nl.md" lang="nl" dir="auto">Nederlands</a> · <a href="nb.md" lang="nb" dir="auto">Norsk bokmål</a> · <a href="pl.md" lang="pl" dir="auto">Polski</a> · <a href="pt-BR.md" lang="pt-BR" dir="auto">Português (Brasil)</a></p>

<p align="center" dir="ltr"><a href="pt-PT.md" lang="pt-PT" dir="auto">Português (Portugal)</a> · <a href="ro.md" lang="ro" dir="auto">Română</a> · <a href="sq.md" lang="sq" dir="auto">Shqip</a> · <a href="sk.md" lang="sk" dir="auto">Slovenčina</a> · <a href="sl.md" lang="sl" dir="auto">Slovenščina</a> · <a href="fi.md" lang="fi" dir="auto">Suomi</a> · <a href="sv.md" lang="sv" dir="auto">Svenska</a> · <a href="vi.md" lang="vi" dir="auto">Tiếng Việt</a> · <a href="tr.md" lang="tr" dir="auto">Türkçe</a> · <a href="el.md" lang="el" dir="auto">Ελληνικά</a></p>

<p align="center" dir="ltr"><a href="be.md" lang="be" dir="auto">Беларуская</a> · <a href="bg.md" lang="bg" dir="auto">Български</a> · <a href="mk.md" lang="mk" dir="auto">Македонски</a> · <a href="mn.md" lang="mn" dir="auto">Монгол</a> · <a href="ru.md" lang="ru" dir="auto">Русский</a> · <a href="sr.md" lang="sr" dir="auto">Српски</a> · <a href="uk.md" lang="uk" dir="auto">Українська</a> · <a href="kk.md" lang="kk" dir="auto">Қазақша</a> · <a href="hy.md" lang="hy" dir="auto">Հայերեն</a> · <a href="he.md" lang="he" dir="auto">עברית</a></p>

<p align="center" dir="ltr"><a href="ur.md" lang="ur" dir="auto">اردو</a> · <a href="ar.md" lang="ar" dir="auto">العربية</a> · <a href="fa.md" lang="fa" dir="auto">فارسی</a> · <a href="ps.md" lang="ps" dir="auto">پښتو</a> · <a href="ne.md" lang="ne" dir="auto">नेपाली</a> · <a href="mr.md" lang="mr" dir="auto">मराठी</a> · <a href="hi.md" lang="hi" dir="auto">हिन्दी</a> · <a href="bn.md" lang="bn" dir="auto">বাংলা</a> · <a href="pa.md" lang="pa" dir="auto">ਪੰਜਾਬੀ</a> · <a href="gu.md" lang="gu" dir="auto">ગુજરાતી</a></p>

<p align="center" dir="ltr"><a href="ta.md" lang="ta" dir="auto">தமிழ்</a> · <a href="te.md" lang="te" dir="auto">తెలుగు</a> · <a href="kn.md" lang="kn" dir="auto">ಕನ್ನಡ</a> · <a href="ml.md" lang="ml" dir="auto">മലയാളം</a> · <a href="th.md" lang="th" dir="auto">ไทย</a> · <a href="lo.md" lang="lo" dir="auto">ລາວ</a> · <a href="my.md" lang="my" dir="auto">မြန်မာ</a> · <a href="ka.md" lang="ka" dir="auto">ქართული</a> · <a href="ko.md" lang="ko" dir="auto">한국어</a> · <a href="am.md" lang="am" dir="auto">አማርኛ</a></p>

<p align="center" dir="ltr"><a href="km.md" lang="km" dir="auto">ខ្មែរ</a> · <a href="ja.md" lang="ja" dir="auto">日本語</a> · <a href="zh-Hans.md" lang="zh-Hans" dir="auto">简体中文</a> · <a href="zh-Hant.md" lang="zh-Hant" dir="auto">繁體中文</a></p>
