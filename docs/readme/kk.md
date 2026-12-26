<h1 align="center"><img src="../../src/public/xa.png" alt="" width="42" height="42" align="absmiddle"> XA Charts</h1>

<p align="center"><strong>Windows жүйесіне арналған тегін криптовалюта графиктері мен баға туралы хабарламалар</strong><br>Әртүрлі биржалардағы бағаларды нақты уақытта салыстырыңыз, төрт графикті қатар қарап талдаңыз және браузер қойындысын жапқаннан кейін де жұмыс істейтін баға хабарламаларын баптаңыз.</p>

<p align="center"><a href="#market-data"><kbd>API кілттері қажет пе? · Жоқ</kbd></a> &nbsp; <a href="#market-data"><kbd>Биржада тіркелу қажет пе? · Жоқ</kbd></a> &nbsp; <a href="#market-data"><kbd>Қолданба телеметриясы · Жоқ</kbd></a> &nbsp; <a href="#license"><kbd>Құны · Тегін</kbd></a></p>

<p align="center"><a href="https://xacharts.com/">xacharts.com</a> · <a href="https://github.com/xa-btc/xa-charts/releases/latest"><kbd>↓ Windows x64 үшін жүктеп алу</kbd></a> · <a href="#get-started">Орнату</a> · <a href="#build-the-four-chart-view">Қадамдық нұсқаулық</a> · <a href="#set-a-price-alert">Баға туралы хабарламалар</a> · <a href="#known-issues">Белгілі мәселелер</a> · <a href="#build-from-source">Бастапқы кодтан құрастыру</a> · <a href="../../CHANGELOG.md">Өзгерістер журналы</a> · <a href="#languages">74 Тілдер</a> · <a href="../../README.md">English</a></p>

<p align="center"><a href="../../docs/workspace.png"><img src="../../docs/workspace.png" alt="Coinbase бақылау тізімінің жанындағы BTC, ETH, SOL және HYPE жұптарының төрт графигі. Әр шам бір сағатты көрсетеді"></a></p>

<p align="center"><em>Скриншотта 2 519 индикаторы бар жеке кітапхана көрсетілген. Windows пакетіне <a href="../../Indicators/XA/">XA әзірлеген 69 индикатор</a> кіреді.</em></p>

## Өзге мүмкіндіктер

| График | Индикаторлар | Бәзір |
| :--- | :--- | :--- |
| График құрылымдары (57) · 1×1 – 8×8 | <a href="../../Indicators/XA/">XA әзірлеген 69 индикатор</a> | Борсақтар мен алмасуларды салыстыру |
| Сызбалар | Сауда көлемінің профилі | Баға хабарламалары |
| Қайта өту | Pine редакторы | Қағаз сауда |

- Бір активтің әртүрлі биржалардағы бағасын тексеру үшін бағасы АҚШ долларымен көрсетілген графикте <strong>Борсақтар мен алмасуларды салыстыру</strong> пәрменін таңдаңыз.
- <strong>Индикаторлар</strong> бөлімінен Боллинджер жолақтарын қосыңыз немесе <strong>Pine редакторы</strong> бөлімінде скриптті қарап шығыңыз. Pine тілімен үйлесімділік скриптке байланысты.
- Браузерде <strong>Қағаз сауда</strong> режимінде жаттығыңыз. Сынақ тапсырыстары брокерге ешқашан жіберілмейді.

<strong>Копировал .pine</strong> → <strong>Indicators/</strong> → <strong>Индикаторлар</strong> → <strong>Жаңарту</strong>

<a name="get-started"></a>

## Windows x64 жүйесінде жұмысты бастау

<a href="https://github.com/xa-btc/xa-charts/releases/latest">Windows үшін жүктеп алу</a> бөлімінде қолжетімді болса, орнатқышты немесе орнатуды қажет етпейтін ZIP архивін таңдаңыз. Сондай-ақ қолданбаны <a href="#build-from-source">бастапқы кодтан құрастыру</a> мүмкіндігі бар. Windows пакеттеріне цифрлық қолтаңба қойылмаған. Файлды ашпас бұрын оның бақылау сомасын <code>SHA256SUMS.txt</code> тізімімен салыстырыңыз.

Windows жүйесіне арналған екі пакетте де Node.js бар. Оны бөлек орнатудың қажеті жоқ.

1. Орнатқышты іске қосыңыз немесе ZIP архивін жазуға рұқсатыңыз бар қалтаға шығарыңыз. <code>XA Charts.exe</code> файлын оған қажетті қосалқы файлдармен бірге сақтаңыз.
2. <code>XA Charts.exe</code> файлын бір рет іске қосыңыз. <strong>Дереккөздер</strong> бөлімін қарап шығыңыз. Браузер автоматты түрде ашылмаса, <strong>Графикті ашу</strong> пәрменін таңдаңыз. Әдепкі жергілікті порт — <code>4337</code>.
3. <strong>Бақылау тізімі</strong> бөлімін ашып, биржа мен сауда жұбын таңдаңыз. Мысалы, Coinbase биржасындағы <code>BTC-USD</code> жұбын таңдауға болады.

XA Charts қолданбасын пайдаланып жүрсіз бе? Файлдарды ауыстырмас бұрын мына нұсқауды орындаңыз — <a href="../../packaging/README.md#upgrade-a-workspace">Жұмыс кеңістігінің сақтық көшірмесін жасаңыз</a>.

<a name="build-the-four-chart-view"></a>

## Төрт графикті суреттегідей орналастыру

Bitcoin бағасы Ether бағасынан бұрын өзгерді ме? Қай баға бірінші өзгергенін көру үшін шамдарды уақыт бойынша туралаңыз.

1. <strong>График құрылымы</strong> бөлімінен <code>2×2</code> нұсқасын таңдаңыз. Төрт графикті де бір топта қалдырыңыз.
2. <strong>Жоспарлауда синхрондау</strong> бөлімінде <strong>Уақыт аралығы</strong>, <strong>Күндер аралығы</strong> және <strong>Крестік сызық</strong> параметрлерін қосыңыз. Әр графикте өз сауда жұбы сақталуы үшін <strong>Таңба</strong> параметрін өшірулі күйде қалдырыңыз.
3. Графиктерді кезекпен таңдап, Coinbase бақылау тізімінен оларға тиісінше <code>BTC-USD</code>, <code>ETH-USD</code>, <code>SOL-USD</code> және <code>HYPE-USD</code> жұптарын тағайындаңыз. Олардың орнына кез келген қолжетімді жұпты таңдауға болады.
4. <code>1h</code> аралығын таңдап, төрт графиктегі бір мезетті салыстыру үшін айқыш меңзерді жылжытыңыз. Суретті сақтау үшін <strong>Суретті алу</strong> → <strong>Жоспарды PNG-ге сақтау</strong> тармақтарын таңдаңыз.

Уақыт аралығы шамдардың ұзақтығын, ал күндер аралығы масштабты синхрондайды.

<a name="set-a-price-alert"></a>

### Баға туралы хабарламаны баптау

1. Белсенді графикте <strong>+ Ескерту</strong> пәрменін таңдаңыз. <strong>Шарт</strong> өрісінде <strong>баға деңгейді кесіп өтеді</strong> нұсқасын таңдаңыз, бағаны енгізіңіз де, <strong>Тасымалдау</strong> өрісінде <strong>Ескертуге тек күнделік</strong> нұсқасын таңдаңыз.
2. <strong>Ескертпе жасау</strong> пәрменін таңдаңыз. Баға белгіленген деңгейден өткенде, <strong>Ескерту журналы</strong> бөлімін тексеріңіз.

Компьютердегі қолданбаны ашық қалдырыңыз және компьютердің ұйқы режиміне өтуіне жол бермеңіз. Дыбыстық және қалқымалы хабарламалар үшін браузер қойындысы ашық болуы керек. Дерек ағыны үзілсе, кейбір хабарламалар журналға жазылмай қалуы мүмкін.

<a name="market-data"></a>

## Нарық деректері және құпиялық

Нақты уақыттағы графиктер биржалардың ашық API интерфейстерін пайдаланады. Бағаларды тіркелгісіз және API кілтінсіз бақылай аласыз. <strong>Дереккөздер</strong> бөлімінде қай дерек көздеріне қосылуға болатынын таңдаңыз.

XA Charts қолданбаны пайдалану статистикасын жібермейді. Дерек жеткізушілер нарық деректеріне жіберілген сұрауларды көреді. Қосымша интеграциялар кіру деректерін қажет етуі және сіз таңдаған мекенжайларға хабарламалар жіберуі мүмкін.

<a name="known-issues"></a>

## Белгілі мәселелер

Кейбір биржалар IP мекенжайының еліне қарай сұрауларды бұғаттайды. Қызметте де үзіліс болуы мүмкін. VPN желісін жергілікті заңдар мен биржа шарттары рұқсат етсе ғана пайдаланыңыз.

1. <strong>XA Charts.exe</strong> → <strong>Дереккөздер</strong> · <strong>◉ Ақпарат көзі жағдайы</strong> → <strong>Дереккөздер</strong>
2. <strong>Бәзір</strong> → <strong>Сайт немесе ағынды іздеу</strong> → `Coinbase`
3. Биржа → **Өшіру**

Диаграммалар мен ескертулер өшірілген көзден деректер алмайды. ↩ Дереккөздер → Өшіру → Биржа → **Қосу**

Бұл ерте нұсқа. Әлі түзетілмеген немесе анықталмаған қателер болуы мүмкін.

<a name="build-from-source"></a>

## Бастапқы кодтан құрастыру

Windows x64 жүйесінде бастапқы кодтың таза көшірмесін жұмыс істеп тұрған орнатылымдардан бөлек пайдаланыңыз. npm бар Node.js 26.15.1 немесе одан жаңа нұсқасын, Python 3.12 немесе одан жаңа нұсқасын, MSVC қолдауы бар Rust тілінің тұрақты нұсқасын және C++ пен Windows SDK компоненттері бар Visual Studio Build Tools құралдарын орнатыңыз. Мына пәрмендерді жоба қалтасынан PowerShell ішінде орындаңыз.

```powershell
npm ci
npm test
python -B scripts/build.py --no-pause
& '.\XA Charts.exe'
```

Орындалатын файлды ауыстырмас бұрын <a href="../../scripts/build.py">құрастыру скрипті</a> тәуелділіктерді, архитектураны және нұсқаны тексереді. Rust тәуелділіктерінің бекітілген нұсқалары кэште болса, <code>--offline</code> параметрін қосыңыз.

Бір шамның қалыптасуы кезіндегі Pine есептеулері үшін <code>npm run setup:intrabar</code> фондық процестің орындалу ортасын тексеріп, қажет болса, оның тексерілген көшірмесін жүктеп алады. <a href="../../packaging/README.md">Windows пакеттері</a> бұл ортаны қамтиды.

## Жұмыс кеңістігін қорғау

Браузердегі графиктердің орналасу үлгілерін экспорттаңыз, компьютердегі қолданбаны жауып, <code>data/</code> мен <code>Indicators/</code> екеуінің сақтық көшірмесін бірге жасаңыз. Қалпына келтіру кезінде бұрынғы браузер профилін, хост атауын және портты пайдаланыңыз. Тасымалды нұсқа да браузердің дерек қоймасын пайдаланады.

Қате туралы хабарлағанда нұсқаны, бар болса <code>buildId</code> мәнін, қатені қайталау қадамдарын, күтілген және нақты нәтижелерді көрсетіңіз. Скриншоттар мен журналдардан жеке мәліметтерді, токендерді және скрипттерді алып тастаңыз. Дерекқорды немесе орнату қалтасын ешқашан тіркемеңіз.

<a name="license"></a>

## Лицензия және авторлар

XA Charts қолданбасы <a href="../../LICENSE">AGPL-3.0-or-later</a> лицензиясы бойынша таратылады. Бинарлық файлдарды оларға сәйкес бастапқы кодпен бірге таратыңыз және <a href="../../notices/">үшінші тараптардың ескертулері</a> бөлімін сақтаңыз. Әр жеткізушінің нарық деректеріне сол жеткізушінің шарттары қолданылады.

Графиктерде <a href="https://www.tradingview.com/lightweight-charts/">Lightweight Charts™ by TradingView</a> кітапханасы қолданылады. XA Charts — TradingView компаниясынан тәуелсіз жоба.

<a name="languages"></a>

## 74 Тілдер

<p align="center" dir="ltr"><a href="af.md" lang="af" dir="auto">Afrikaans</a> · <a href="az.md" lang="az" dir="auto">Azərbaycanca</a> · <a href="id.md" lang="id" dir="auto">Bahasa Indonesia</a> · <a href="ms.md" lang="ms" dir="auto">Bahasa Melayu</a> · <a href="bs.md" lang="bs" dir="auto">Bosanski</a> · <a href="ca.md" lang="ca" dir="auto">Català</a> · <a href="cs.md" lang="cs" dir="auto">Čeština</a> · <a href="da.md" lang="da" dir="auto">Dansk</a> · <a href="de.md" lang="de" dir="auto">Deutsch</a> · <a href="et.md" lang="et" dir="auto">Eesti</a></p>

<p align="center" dir="ltr"><a href="../../README.md" lang="en" dir="auto">English</a> · <a href="es.md" lang="es" dir="auto">Español</a> · <a href="eu.md" lang="eu" dir="auto">Euskara</a> · <a href="fil.md" lang="fil" dir="auto">Filipino</a> · <a href="fr.md" lang="fr" dir="auto">Français</a> · <a href="ga.md" lang="ga" dir="auto">Gaeilge</a> · <a href="ha.md" lang="ha" dir="auto">Hausa</a> · <a href="hr.md" lang="hr" dir="auto">Hrvatski</a> · <a href="ig.md" lang="ig" dir="auto">Igbo</a> · <a href="is.md" lang="is" dir="auto">Íslenska</a></p>

<p align="center" dir="ltr"><a href="it.md" lang="it" dir="auto">Italiano</a> · <a href="sw.md" lang="sw" dir="auto">Kiswahili</a> · <a href="ku.md" lang="ku" dir="auto">Kurdî</a> · <a href="lv.md" lang="lv" dir="auto">Latviešu</a> · <a href="lt.md" lang="lt" dir="auto">Lietuvių</a> · <a href="hu.md" lang="hu" dir="auto">Magyar</a> · <a href="nl.md" lang="nl" dir="auto">Nederlands</a> · <a href="nb.md" lang="nb" dir="auto">Norsk bokmål</a> · <a href="pl.md" lang="pl" dir="auto">Polski</a> · <a href="pt-BR.md" lang="pt-BR" dir="auto">Português (Brasil)</a></p>

<p align="center" dir="ltr"><a href="pt-PT.md" lang="pt-PT" dir="auto">Português (Portugal)</a> · <a href="ro.md" lang="ro" dir="auto">Română</a> · <a href="sq.md" lang="sq" dir="auto">Shqip</a> · <a href="sk.md" lang="sk" dir="auto">Slovenčina</a> · <a href="sl.md" lang="sl" dir="auto">Slovenščina</a> · <a href="fi.md" lang="fi" dir="auto">Suomi</a> · <a href="sv.md" lang="sv" dir="auto">Svenska</a> · <a href="vi.md" lang="vi" dir="auto">Tiếng Việt</a> · <a href="tr.md" lang="tr" dir="auto">Türkçe</a> · <a href="el.md" lang="el" dir="auto">Ελληνικά</a></p>

<p align="center" dir="ltr"><a href="be.md" lang="be" dir="auto">Беларуская</a> · <a href="bg.md" lang="bg" dir="auto">Български</a> · <a href="mk.md" lang="mk" dir="auto">Македонски</a> · <a href="mn.md" lang="mn" dir="auto">Монгол</a> · <a href="ru.md" lang="ru" dir="auto">Русский</a> · <a href="sr.md" lang="sr" dir="auto">Српски</a> · <a href="uk.md" lang="uk" dir="auto">Українська</a> · <a href="kk.md" lang="kk" dir="auto">Қазақша</a> · <a href="hy.md" lang="hy" dir="auto">Հայերեն</a> · <a href="he.md" lang="he" dir="auto">עברית</a></p>

<p align="center" dir="ltr"><a href="ur.md" lang="ur" dir="auto">اردو</a> · <a href="ar.md" lang="ar" dir="auto">العربية</a> · <a href="fa.md" lang="fa" dir="auto">فارسی</a> · <a href="ps.md" lang="ps" dir="auto">پښتو</a> · <a href="ne.md" lang="ne" dir="auto">नेपाली</a> · <a href="mr.md" lang="mr" dir="auto">मराठी</a> · <a href="hi.md" lang="hi" dir="auto">हिन्दी</a> · <a href="bn.md" lang="bn" dir="auto">বাংলা</a> · <a href="pa.md" lang="pa" dir="auto">ਪੰਜਾਬੀ</a> · <a href="gu.md" lang="gu" dir="auto">ગુજરાતી</a></p>

<p align="center" dir="ltr"><a href="ta.md" lang="ta" dir="auto">தமிழ்</a> · <a href="te.md" lang="te" dir="auto">తెలుగు</a> · <a href="kn.md" lang="kn" dir="auto">ಕನ್ನಡ</a> · <a href="ml.md" lang="ml" dir="auto">മലയാളം</a> · <a href="th.md" lang="th" dir="auto">ไทย</a> · <a href="lo.md" lang="lo" dir="auto">ລາວ</a> · <a href="my.md" lang="my" dir="auto">မြန်မာ</a> · <a href="ka.md" lang="ka" dir="auto">ქართული</a> · <a href="ko.md" lang="ko" dir="auto">한국어</a> · <a href="am.md" lang="am" dir="auto">አማርኛ</a></p>

<p align="center" dir="ltr"><a href="km.md" lang="km" dir="auto">ខ្មែរ</a> · <a href="ja.md" lang="ja" dir="auto">日本語</a> · <a href="zh-Hans.md" lang="zh-Hans" dir="auto">简体中文</a> · <a href="zh-Hant.md" lang="zh-Hant" dir="auto">繁體中文</a></p>
