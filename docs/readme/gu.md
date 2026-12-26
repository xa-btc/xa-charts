<h1 align="center"><img src="../../src/public/xa.png" alt="" width="42" height="42" align="absmiddle"> XA Charts</h1>

<p align="center"><strong>Windows માટે મફત ક્રિપ્ટો ચાર્ટ અને ભાવના અલર્ટ</strong><br>જુદાં જુદાં એક્સચેન્જ પરના લાઇવ ભાવ સરખાવો, ચાર ચાર્ટને બાજુબાજુમાં રાખીને અભ્યાસ કરો અને બ્રાઉઝરની ટૅબ બંધ કર્યા પછી પણ ચાલુ રહે એવા અલર્ટ સેટ કરો.</p>

<p align="center"><a href="#market-data"><kbd>API કી જરૂરી છે? · ના</kbd></a> &nbsp; <a href="#market-data"><kbd>એક્સચેન્જ પર નોંધણી જરૂરી છે? · ના</kbd></a> &nbsp; <a href="#market-data"><kbd>ઍપની ટેલિમેટ્રી · કોઈ નહીં</kbd></a> &nbsp; <a href="#license"><kbd>કિંમત · મફત</kbd></a></p>

<p align="center"><a href="https://xacharts.com/">xacharts.com</a> · <a href="https://github.com/xa-btc/xa-charts/releases/latest"><kbd>↓ Windows x64 માટે ડાઉનલોડ</kbd></a> · <a href="#get-started">સેટઅપ</a> · <a href="#build-the-four-chart-view">પગલુંવાર માર્ગદર્શિકા</a> · <a href="#set-a-price-alert">ભાવના અલર્ટ</a> · <a href="#known-issues">જાણીતી સમસ્યાઓ</a> · <a href="#build-from-source">સોર્સ કોડમાંથી બિલ્ડ કરો</a> · <a href="../../CHANGELOG.md">ફેરફારોની નોંધ</a> · <a href="#languages">74 ભાષાઓ</a> · <a href="../../README.md">English</a></p>

<p align="center"><a href="../../docs/workspace.png"><img src="../../docs/workspace.png" alt="Coinbaseની વૉચલિસ્ટની બાજુમાં BTC, ETH, SOL અને HYPEના ચાર કૅન્ડલસ્ટિક ચાર્ટ, જેમાં દરેક કૅન્ડલ એક કલાકની છે"></a></p>

<p align="center"><em>સ્ક્રીનશૉટમાં 2,519 ઇન્ડિકેટર ધરાવતી વ્યક્તિગત લાઇબ્રેરી દેખાય છે. Windows પૅકેજમાં <a href="../../Indicators/XA/">69 XA ઇન્ડિકેટર</a> સામેલ છે.</em></p>

## બીજું શું કરી શકો છો

| ચાર્ટ | સૂચકો | બજારો |
| :--- | :--- | :--- |
| ચાર્ટ લેઆઉટ્સ (57) · 1×1 – 8×8 | <a href="../../Indicators/XA/">69 XA ઇન્ડિકેટર</a> | એક્સચેન્જ સાથે સરખાવો |
| ચિત્રણો | વોલ્યુમ પ્રોફાઈલ | ભાવ સતર્કતાઓ |
| પુનરાવર્તન | Pine સંપાદક | પેપર ટ્રેડિંગ |

- જુદાં જુદાં એક્સચેન્જ પર એક જ ઍસેટનો ભાવ તપાસવા માટે USD ચાર્ટ પર <strong>એક્સચેન્જ સાથે સરખાવો</strong> પસંદ કરો.
- <strong>સૂચકો</strong>માંથી બોલિન્જર બૅન્ડ્સ ઉમેરો અથવા <strong>Pine સંપાદક</strong>માં સ્ક્રિપ્ટ તપાસો. Pine સાથેની સુસંગતતા દરેક સ્ક્રિપ્ટ માટે અલગ હોઈ શકે છે.
- બ્રાઉઝરમાં <strong>પેપર ટ્રેડિંગ</strong> વડે પ્રૅક્ટિસ કરો. અભ્યાસ માટેના સિમ્યુલેટેડ ઑર્ડર ક્યારેય બ્રોકરને મોકલાતા નથી.

<strong>કોપી કરો .pine</strong> → <strong>Indicators/</strong> → <strong>સૂચકો</strong> → <strong>પુનઃપ્રેરણા</strong>

<a name="get-started"></a>

## Windows x64 પર શરૂઆત કરો

ઉપલબ્ધ હોય ત્યારે <a href="https://github.com/xa-btc/xa-charts/releases/latest">Windows માટે ડાઉનલોડ</a>માંથી ઇન્સ્ટૉલર અથવા પોર્ટેબલ ZIP પસંદ કરો અથવા <a href="#build-from-source">સોર્સ કોડમાંથી બિલ્ડ કરો</a>. Windows પૅકેજ પર ડિજિટલ સહી નથી. ફાઇલ ખોલતાં પહેલાં તેનો ચેકસમ <code>SHA256SUMS.txt</code> સાથે સરખાવો.

Windows માટેના બંને પૅકેજમાં Node.js સામેલ છે. તેને અલગથી ઇન્સ્ટોલ કરવાની જરૂર નથી.

1. ઇન્સ્ટૉલર ચલાવો અથવા જ્યાં તમે ફાઇલો લખી શકો એવા ફોલ્ડરમાં ZIPની ફાઇલો કાઢો. <code>XA Charts.exe</code>ને તેની સહાયક ફાઇલો સાથે રાખો.
2. એક વાર <code>XA Charts.exe</code> ચલાવો. <strong>ડેટા સ્રોતો</strong> તપાસો અને પછી જો બ્રાઉઝર આપમેળે ન ખૂલે તો <strong>ચાર્ટ ખોલો</strong> પસંદ કરો. ડિફૉલ્ટ સ્થાનિક પોર્ટ <code>4337</code> છે.
3. <strong>દેખરેખ યાદી</strong> ખોલો અને એક્સચેન્જ તથા ટ્રેડિંગ પેર પસંદ કરો, જેમ કે Coinbase પર <code>BTC-USD</code>.

પહેલેથી XA Charts વાપરો છો? કોઈ પણ ફાઇલ બદલતાં પહેલાં <a href="../../packaging/README.md#upgrade-a-workspace">તમારા વર્કસ્પેસનું બૅકઅપ લો</a>.

<a name="build-the-four-chart-view"></a>

## ચાર ચાર્ટનું દૃશ્ય ફરી બનાવો

શું Ether પહેલાં Bitcoinનો ભાવ બદલાયો હતો? કોનો ભાવ પહેલાં બદલાયો તે જોવા માટે બંનેની કૅન્ડલ સમય પ્રમાણે ગોઠવો.

1. <strong>ચાર્ટ લેઆઉટ</strong>માં <code>2×2</code> પસંદ કરો. ચારેય ચાર્ટ એક જ ગ્રૂપમાં રાખો.
2. <strong>લેઆઉટમાં સિંક કરો</strong> હેઠળ <strong>સમયગાળો</strong>, <strong>તારીખની શ્રેણી</strong> અને <strong>ક્રોસહાર</strong> ચાલુ કરો. દરેક ચાર્ટ પર તેની પોતાની ટ્રેડિંગ પેર જળવાઈ રહે તે માટે <strong>સિમ્બોલ</strong> બંધ રાખો.
3. એક પછી એક ચાર્ટ પસંદ કરો અને Coinbaseની વૉચલિસ્ટમાંથી અનુક્રમે <code>BTC-USD</code>, <code>ETH-USD</code>, <code>SOL-USD</code> અને <code>HYPE-USD</code> પસંદ કરો. આમાંથી કોઈ પણ પેરને બદલે બીજી ઉપલબ્ધ પેર લઈ શકો છો.
4. <code>1h</code> પસંદ કરો અને ચારેય ચાર્ટ પર એક જ ક્ષણના ભાવ સરખાવવા માટે ક્રૉસહેર ખસેડો. ચિત્ર સાચવવા માટે <strong>ચિત્ર લેવું</strong> → <strong>વ્યવસ્થા PNG સેવ કરો</strong> પસંદ કરો.

અંતરાલ કૅન્ડલનો સમયગાળો સરખો રાખે છે. તારીખની શ્રેણી ઝૂમનું સ્તર સરખું રાખે છે.

<a name="set-a-price-alert"></a>

### ભાવનું અલર્ટ સેટ કરો

1. સક્રિય ચાર્ટ પર <strong>+ સૂચના</strong> પસંદ કરો. <strong>શરત</strong> માટે <strong>ભાવ નિર્ધારિત સ્તર પાર કરે</strong> પસંદ કરો, ભાવ દાખલ કરો અને <strong>પ્રદાન</strong> માટે <strong>ચેતવણી માત્ર લોગ</strong> પસંદ કરો.
2. <strong>એલર્ટ બનાવો</strong> પસંદ કરો. ભાવ તમે નક્કી કરેલું સ્તર પાર કરે ત્યારે <strong>સૂચના નોંધ</strong> તપાસો.

ડેસ્કટૉપ ઍપ ચાલુ રાખો અને કમ્પ્યુટરને સ્લીપ મોડમાં જવા ન દો. અવાજ અને પૉપ-અપ માટે બ્રાઉઝરની ટૅબ ખુલ્લી હોવી જરૂરી છે. ફીડ અટકે તો અલર્ટ લૉગમાં કેટલીક નોંધો છૂટી શકે છે.

<a name="market-data"></a>

## બજારનો ડેટા અને ગોપનીયતા

લાઇવ ચાર્ટ એક્સચેન્જના જાહેર API વાપરે છે. તમે ખાતા કે API કી વિના ભાવ પર નજર રાખી શકો છો. કયા ફીડને જોડાવાની મંજૂરી આપવી તે <strong>ડેટા સ્રોતો</strong>માં પસંદ કરો.

XA Charts ઍપના વપરાશ અંગેના વિશ્લેષણનો કોઈ ડેટા મોકલતું નથી. ડેટા પ્રદાતાઓ બજારના ડેટા માટેની વિનંતીઓ જોઈ શકે છે. વૈકલ્પિક ઇન્ટિગ્રેશન માટે લૉગિનની વિગતો જરૂરી હોઈ શકે છે અને તે તમે પસંદ કરેલાં સ્થળોએ અલર્ટ મોકલી શકે છે.

<a name="known-issues"></a>

## જાણીતી સમસ્યાઓ

કેટલાક એક્સચેન્જ IP સરનામાના દેશના આધારે વિનંતીઓ અટકાવે છે. સેવામાં પણ વિક્ષેપ આવી શકે છે. સ્થાનિક કાયદા અને એક્સચેન્જની શરતો મંજૂરી આપે તો જ VPN વાપરો.

1. <strong>XA Charts.exe</strong> → <strong>ડેટા સ્રોતો</strong> · <strong>◉ ફીડ સ્થિતિ</strong> → <strong>ડેટા સ્રોતો</strong>
2. <strong>બજારો</strong> → <strong>સાઈટ અથવા ફીડ શોધો</strong> → `Coinbase`
3. એક્સચેન્જ → **બંધ કરો**

ચાર્ટ અને ચેતવણીઓને બંધ કરેલા સ્રોતમાંથી ડેટા મળતો નથી. ↩ ડેટા સ્રોતો → બંધ → એક્સચેન્જ → **ચાલુ કરો**

આ પ્રારંભિક આવૃત્તિ છે. કેટલીક ભૂલો હજી સુધારાઈ કે શોધાઈ ન હોય એવું બની શકે છે.

<a name="build-from-source"></a>

## સોર્સ કોડમાંથી બિલ્ડ કરો

Windows x64 પર સોર્સ કોડની સ્વચ્છ કૉપી ચેક આઉટ કરો અને તેને કોઈ પણ ચાલુ ઇન્સ્ટૉલેશનથી અલગ રાખો. npm સાથે Node.js 26.15.1+, Python 3.12+, MSVC સાથે Rustનું સ્થિર સંસ્કરણ અને C++ તથા Windows SDK સાથે Visual Studio Build Tools ઇન્સ્ટૉલ કરો. પ્રોજેક્ટ ફોલ્ડરમાંથી PowerShellમાં આ કમાન્ડ ચલાવો.

```powershell
npm ci
npm test
python -B scripts/build.py --no-pause
& '.\XA Charts.exe'
```

એક્ઝિક્યુટેબલ ફાઇલ બદલતાં પહેલાં <a href="../../scripts/build.py">બિલ્ડ સ્ક્રિપ્ટ</a> ડિપેન્ડન્સી, આર્કિટેક્ચર અને સંસ્કરણ તપાસે છે. Rustની ડિપેન્ડન્સીનાં લૉક કરેલાં સંસ્કરણ કૅશમાં હોય તો <code>--offline</code> ઉમેરો.

એક જ બારની અંદરની Pine ગણતરીઓ માટે <code>npm run setup:intrabar</code> વર્કર રનટાઇમ તપાસે છે અને જરૂર પડે તો તેની ચકાસેલી કૉપી ડાઉનલોડ કરે છે. <a href="../../packaging/README.md">Windows પૅકેજો</a>માં તે પહેલેથી સામેલ છે.

## તમારું વર્કસ્પેસ સુરક્ષિત રાખો

બ્રાઉઝરમાંથી તમારા લેઆઉટ એક્સપોર્ટ કરો, ડેસ્કટૉપ ઍપ બંધ કરો અને <code>data/</code> તથા <code>Indicators/</code>નું એકસાથે બૅકઅપ લો. પુનઃસ્થાપિત કરતી વખતે એ જ બ્રાઉઝર પ્રોફાઇલ, હોસ્ટનામ અને પોર્ટ વાપરો. પોર્ટેબલ સંસ્કરણ પણ બ્રાઉઝર સ્ટોરેજ વાપરે છે.

બગની જાણ કરતી વખતે સંસ્કરણ, ઉપલબ્ધ હોય તો <code>buildId</code>, સમસ્યા ફરી સર્જવાનાં પગલાં, અપેક્ષિત પરિણામ અને ખરેખર મળેલું પરિણામ જણાવો. સ્ક્રીનશૉટ અને લૉગમાંથી ખાનગી વિગતો, ટોકન અને સ્ક્રિપ્ટ દૂર કરો. ડેટાબેઝ કે ઇન્સ્ટૉલેશન ફોલ્ડર ક્યારેય જોડશો નહીં.

<a name="license"></a>

## લાઇસન્સ અને આભાર

XA Charts માટે <a href="../../LICENSE">AGPL-3.0-or-later</a> હેઠળ લાઇસન્સ આપવામાં આવ્યું છે. બાઇનરી ફાઇલો સાથે તે જ સંસ્કરણનો સોર્સ કોડ વિતરિત કરો અને <a href="../../notices/">તૃતીય પક્ષની સૂચનાઓ</a> જાળવી રાખો. દરેક પ્રદાતાના બજારના ડેટા પર તેની પોતાની શરતો લાગુ પડે છે.

ચાર્ટમાં <a href="https://www.tradingview.com/lightweight-charts/">Lightweight Charts™ by TradingView</a>નો ઉપયોગ થાય છે. XA Charts એ TradingViewથી સ્વતંત્ર છે.

<a name="languages"></a>

## 74 ભાષાઓ

<p align="center" dir="ltr"><a href="af.md" lang="af" dir="auto">Afrikaans</a> · <a href="az.md" lang="az" dir="auto">Azərbaycanca</a> · <a href="id.md" lang="id" dir="auto">Bahasa Indonesia</a> · <a href="ms.md" lang="ms" dir="auto">Bahasa Melayu</a> · <a href="bs.md" lang="bs" dir="auto">Bosanski</a> · <a href="ca.md" lang="ca" dir="auto">Català</a> · <a href="cs.md" lang="cs" dir="auto">Čeština</a> · <a href="da.md" lang="da" dir="auto">Dansk</a> · <a href="de.md" lang="de" dir="auto">Deutsch</a> · <a href="et.md" lang="et" dir="auto">Eesti</a></p>

<p align="center" dir="ltr"><a href="../../README.md" lang="en" dir="auto">English</a> · <a href="es.md" lang="es" dir="auto">Español</a> · <a href="eu.md" lang="eu" dir="auto">Euskara</a> · <a href="fil.md" lang="fil" dir="auto">Filipino</a> · <a href="fr.md" lang="fr" dir="auto">Français</a> · <a href="ga.md" lang="ga" dir="auto">Gaeilge</a> · <a href="ha.md" lang="ha" dir="auto">Hausa</a> · <a href="hr.md" lang="hr" dir="auto">Hrvatski</a> · <a href="ig.md" lang="ig" dir="auto">Igbo</a> · <a href="is.md" lang="is" dir="auto">Íslenska</a></p>

<p align="center" dir="ltr"><a href="it.md" lang="it" dir="auto">Italiano</a> · <a href="sw.md" lang="sw" dir="auto">Kiswahili</a> · <a href="ku.md" lang="ku" dir="auto">Kurdî</a> · <a href="lv.md" lang="lv" dir="auto">Latviešu</a> · <a href="lt.md" lang="lt" dir="auto">Lietuvių</a> · <a href="hu.md" lang="hu" dir="auto">Magyar</a> · <a href="nl.md" lang="nl" dir="auto">Nederlands</a> · <a href="nb.md" lang="nb" dir="auto">Norsk bokmål</a> · <a href="pl.md" lang="pl" dir="auto">Polski</a> · <a href="pt-BR.md" lang="pt-BR" dir="auto">Português (Brasil)</a></p>

<p align="center" dir="ltr"><a href="pt-PT.md" lang="pt-PT" dir="auto">Português (Portugal)</a> · <a href="ro.md" lang="ro" dir="auto">Română</a> · <a href="sq.md" lang="sq" dir="auto">Shqip</a> · <a href="sk.md" lang="sk" dir="auto">Slovenčina</a> · <a href="sl.md" lang="sl" dir="auto">Slovenščina</a> · <a href="fi.md" lang="fi" dir="auto">Suomi</a> · <a href="sv.md" lang="sv" dir="auto">Svenska</a> · <a href="vi.md" lang="vi" dir="auto">Tiếng Việt</a> · <a href="tr.md" lang="tr" dir="auto">Türkçe</a> · <a href="el.md" lang="el" dir="auto">Ελληνικά</a></p>

<p align="center" dir="ltr"><a href="be.md" lang="be" dir="auto">Беларуская</a> · <a href="bg.md" lang="bg" dir="auto">Български</a> · <a href="mk.md" lang="mk" dir="auto">Македонски</a> · <a href="mn.md" lang="mn" dir="auto">Монгол</a> · <a href="ru.md" lang="ru" dir="auto">Русский</a> · <a href="sr.md" lang="sr" dir="auto">Српски</a> · <a href="uk.md" lang="uk" dir="auto">Українська</a> · <a href="kk.md" lang="kk" dir="auto">Қазақша</a> · <a href="hy.md" lang="hy" dir="auto">Հայերեն</a> · <a href="he.md" lang="he" dir="auto">עברית</a></p>

<p align="center" dir="ltr"><a href="ur.md" lang="ur" dir="auto">اردو</a> · <a href="ar.md" lang="ar" dir="auto">العربية</a> · <a href="fa.md" lang="fa" dir="auto">فارسی</a> · <a href="ps.md" lang="ps" dir="auto">پښتو</a> · <a href="ne.md" lang="ne" dir="auto">नेपाली</a> · <a href="mr.md" lang="mr" dir="auto">मराठी</a> · <a href="hi.md" lang="hi" dir="auto">हिन्दी</a> · <a href="bn.md" lang="bn" dir="auto">বাংলা</a> · <a href="pa.md" lang="pa" dir="auto">ਪੰਜਾਬੀ</a> · <a href="gu.md" lang="gu" dir="auto">ગુજરાતી</a></p>

<p align="center" dir="ltr"><a href="ta.md" lang="ta" dir="auto">தமிழ்</a> · <a href="te.md" lang="te" dir="auto">తెలుగు</a> · <a href="kn.md" lang="kn" dir="auto">ಕನ್ನಡ</a> · <a href="ml.md" lang="ml" dir="auto">മലയാളം</a> · <a href="th.md" lang="th" dir="auto">ไทย</a> · <a href="lo.md" lang="lo" dir="auto">ລາວ</a> · <a href="my.md" lang="my" dir="auto">မြန်မာ</a> · <a href="ka.md" lang="ka" dir="auto">ქართული</a> · <a href="ko.md" lang="ko" dir="auto">한국어</a> · <a href="am.md" lang="am" dir="auto">አማርኛ</a></p>

<p align="center" dir="ltr"><a href="km.md" lang="km" dir="auto">ខ្មែរ</a> · <a href="ja.md" lang="ja" dir="auto">日本語</a> · <a href="zh-Hans.md" lang="zh-Hans" dir="auto">简体中文</a> · <a href="zh-Hant.md" lang="zh-Hant" dir="auto">繁體中文</a></p>
