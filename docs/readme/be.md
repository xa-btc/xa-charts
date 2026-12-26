<h1 align="center"><img src="../../src/public/xa.png" alt="" width="42" height="42" align="absmiddle"> XA Charts</h1>

<p align="center"><strong>Бясплатныя графікі крыптавалют і апавяшчэнні пра цэны для Windows</strong><br>Параўноўвайце цэны на розных біржах у рэальным часе, вывучайце чатыры графікі побач і наладжвайце апавяшчэнні, якія будуць працаваць нават пасля закрыцця ўкладкі браўзера.</p>

<p align="center"><a href="#market-data"><kbd>Патрэбныя ключы API · Не</kbd></a> &nbsp; <a href="#market-data"><kbd>Патрэбная рэгістрацыя на біржы · Не</kbd></a> &nbsp; <a href="#market-data"><kbd>Тэлеметрыя праграмы · Няма</kbd></a> &nbsp; <a href="#license"><kbd>Кошт · Бясплатна</kbd></a></p>

<p align="center"><a href="https://xacharts.com/">xacharts.com</a> · <a href="https://github.com/xa-btc/xa-charts/releases/latest"><kbd>↓ Спампаваць для Windows x64</kbd></a> · <a href="#get-started">Наладжванне</a> · <a href="#build-the-four-chart-view">Пакрокавая інструкцыя</a> · <a href="#set-a-price-alert">Апавяшчэнні пра цэны</a> · <a href="#known-issues">Вядомыя праблемы</a> · <a href="#build-from-source">Зборка з зыходнага кода</a> · <a href="../../CHANGELOG.md">Гісторыя змен</a> · <a href="#languages">74 Мовы</a> · <a href="../../README.md">English</a></p>

<p align="center"><a href="../../docs/workspace.png"><img src="../../docs/workspace.png" alt="Чатыры гадзінныя свячныя графікі BTC, ETH, SOL і HYPE побач са спісам назірання Coinbase"></a></p>

<p align="center"><em>На здымку экрана паказана асабістая бібліятэка з 2 519 індыкатарамі. У пакет для Windows уваходзяць <a href="../../Indicators/XA/">69 індыкатараў XA</a>.</em></p>

## Што яшчэ можна паспрабаваць

| Графік | Індыкатары | Рынак |
| :--- | :--- | :--- |
| Размеркаванні графіка (57) · 1×1 – 8×8 | <a href="../../Indicators/XA/">69 індыкатараў XA</a> | Параўнаць біржы |
| Нарыскі | Профіль аб’ёму | Аўарызмы цаны |
| Перагляд | Рэдактар Pine | Папярэдняя гандаль |

- На графіку з цаной у доларах ЗША выберыце <strong>Параўнаць біржы</strong>, каб параўнаць цэны аднаго і таго ж актыву на розных біржах.
- Дадайце палосы Болінджэра з раздзела <strong>Індыкатары</strong> або вывучыце код скрыпта ў раздзеле <strong>Рэдактар Pine</strong>. Сумяшчальнасць з Pine залежыць ад скрыпта.
- Патрэніруйцеся ў браўзеры ў рэжыме <strong>Папярэдняя гандаль</strong>. Навучальныя заяўкі ніколі не адпраўляюцца брокеру.

<strong>Копіяваць .pine</strong> → <strong>Indicators/</strong> → <strong>Індыкатары</strong> → <strong>Абнавіць</strong>

<a name="get-started"></a>

## Пачатак працы ў Windows x64

Спампуйце ўсталёўшчык або ZIP-архіў з партатыўнай версіяй з раздзела <a href="https://github.com/xa-btc/xa-charts/releases/latest">Спампаваць для Windows</a>, калі яны даступныя, або <a href="#build-from-source">збярыце праграму з зыходнага кода</a>. Пакеты для Windows не маюць лічбавага подпісу. Перш чым адкрыць файл, параўнайце яго кантрольную суму са значэннем у <code>SHA256SUMS.txt</code>.

Абодва пакеты для Windows змяшчаюць Node.js. Усталёўваць яго асобна не трэба.

1. Запусціце ўсталёўшчык або распакуйце ZIP-архіў у папку з правам запісу. Захоўвайце <code>XA Charts.exe</code> разам з дапаможнымі файламі.
2. Запусціце <code>XA Charts.exe</code> адзін раз. Праглядзіце налады ў раздзеле <strong>Прыкладныя крыніцы</strong>. Калі браўзер не адкрыецца аўтаматычна, выберыце <strong>Адкрыць графік</strong>. Прадвызначаны лакальны порт — <code>4337</code>.
3. Адкрыйце <strong>Спіс назірання</strong> і выберыце біржу і гандлёвую пару, напрыклад <code>BTC-USD</code> на Coinbase.

Ужо карыстаецеся XA Charts? <a href="../../packaging/README.md#upgrade-a-workspace">Стварыце рэзервовую копію працоўнай прасторы</a>, перш чым замяняць якія-небудзь файлы.

<a name="build-the-four-chart-view"></a>

## Як аднавіць выгляд з чатырма графікамі

Цана біткойна змянілася раней за цану эфіру? Выраўнуйце свечкі па часе, каб убачыць, якая цана змянілася першай.

1. У раздзеле <strong>Макет графіка</strong> выберыце <code>2×2</code>. Пакіньце ўсе чатыры графікі ў адной групе.
2. У раздзеле <strong>Сінхронізацыя ў раскладзе</strong> уключыце <strong>Інтэрвал</strong>, <strong>Дыяпазон дат</strong> і <strong>Крыжовае</strong>. Пакіньце параметр <strong>Сімвал</strong> выключаным, каб на кожным графіку засталася свая пара.
3. Па чарзе актывуйце графікі і выберыце для іх <code>BTC-USD</code>, <code>ETH-USD</code>, <code>SOL-USD</code> і <code>HYPE-USD</code> са спіса назірання Coinbase. Замест любой з гэтых пар можна выбраць іншую даступную пару.
4. Выберыце <code>1h</code> і перамяшчайце перакрыжаванне ліній курсора, каб параўнаць цэны ў адзін і той жа момант на ўсіх чатырох графіках. Каб захаваць выяву, выберыце <strong>Зрабіць скіншот</strong> → <strong>Захаваць раскладку ў PNG</strong>.

«Інтэрвал» сінхранізуе працягласць свечак, а «Дыяпазон дат» — маштаб па часе.

<a name="set-a-price-alert"></a>

### Як наладзіць апавяшчэнне пра цану

1. На актыўным графіку выберыце <strong>+ Паведамленне</strong>. Для параметра <strong>Умова</strong> выберыце <strong>цана перасякае ўзровень</strong>, увядзіце цану і для параметра <strong>Дастаўка</strong> выберыце <strong>Толькі лог афармлення</strong>.
2. Выберыце <strong>Стварыць аварыю</strong>. Калі цана перасячэ зададзены ўзровень, праверце запіс у раздзеле <strong>Журнал апавяшчэнняў</strong>.

Пакіньце настольную праграму запушчанай і не дапускайце пераходу камп’ютара ў рэжым сну. Для гукавых сігналаў і ўсплывальных апавяшчэнняў укладка браўзера павінна быць адкрытай. Праз перабоі ў паступленні даных у журнале апавяшчэнняў могуць узнікнуць пропускі.

<a name="market-data"></a>

## Рынкавыя даныя і прыватнасць

Для абнаўлення графікаў у рэальным часе праграма выкарыстоўвае агульнадаступныя API біржаў. Сачыць за цэнамі можна без уліковага запісу і ключа API. У раздзеле <strong>Прыкладныя крыніцы</strong> выберыце, да якіх крыніц даных дазволена падключацца.

XA Charts не адпраўляе статыстыку выкарыстання. Пастаўшчыкі даных бачаць запыты на рынкавыя даныя. Дадатковыя інтэграцыі могуць патрабаваць уліковых даных і адпраўляць апавяшчэнні праз выбраныя вамі каналы.

<a name="known-issues"></a>

## Вядомыя праблемы

Некаторыя біржы блакуюць запыты паводле краіны IP-адраса. Магчымыя і збоі сэрвісу. Карыстайцеся VPN толькі калі гэта дазваляюць мясцовыя законы і правілы біржы.

1. <strong>XA Charts.exe</strong> → <strong>Прыкладныя крыніцы</strong> · <strong>◉ Статус пажыўнага матэрыялу</strong> → <strong>Прыкладныя крыніцы</strong>
2. <strong>Рынак</strong> → <strong>Пошук сайта або пажыўнага</strong> → `Coinbase`
3. Біржа → **Адключыць**

Графікі і абвесткі перастануць атрымліваць даныя з адключанай крыніцы. ↩ Прыкладныя крыніцы → Выключана → Біржа → **Уключыць**

Гэта ранняя версія. Могуць заставацца невыпраўленыя або яшчэ не выяўленыя памылкі.

<a name="build-from-source"></a>

## Зборка з зыходнага кода

У Windows x64 выкарыстоўвайце чыстую копію зыходнага кода асобна ад усіх запушчаных экзэмпляраў праграмы. Усталюйце Node.js 26.15.1+ з npm, Python 3.12+, стабільную версію Rust з MSVC і Visual Studio Build Tools з кампанентамі C++ і Windows SDK. Выканайце гэтыя каманды ў PowerShell з папкі праекта.

```powershell
npm ci
npm test
python -B scripts/build.py --no-pause
& '.\XA Charts.exe'
```

Перад заменай выканальнага файла <a href="../../scripts/build.py">скрыпт зборкі</a> правярае залежнасці, архітэктуру і версію. Калі ў кэшы ёсць зафіксаваныя версіі залежнасцей Rust, дадайце <code>--offline</code>.

Для вылічэнняў Pine у межах свечкі <code>npm run setup:intrabar</code> правярае асяроддзе выканання рабочага працэсу і пры неабходнасці спампоўвае правераную копію. У <a href="../../packaging/README.md">пакеты для Windows</a> яно ўжо ўключана.

## Як абараніць працоўную прастору

Экспартуйце макеты з браўзера, закрыйце настольную праграму і захавайце <code>data/</code> і <code>Indicators/</code> у адной рэзервовай копіі. Пры аднаўленні выкарыстоўвайце той жа профіль браўзера, тое ж імя хоста і той жа порт. Партатыўная версія таксама выкарыстоўвае сховішча браўзера.

У справаздачы пра памылку пазначце версію, <code>buildId</code> пры наяўнасці, крокі для ўзнаўлення памылкі, чаканы і фактычны вынікі. Выдаліце са здымкаў экрана і з журналаў прыватныя звесткі, токены і скрыпты. Ніколі не далучайце базу даных або папку ўсталявання.

<a name="license"></a>

## Ліцэнзія і падзякі

XA Charts распаўсюджваецца на ўмовах ліцэнзіі <a href="../../LICENSE">AGPL-3.0-or-later</a>. Распаўсюджвайце двайковыя файлы разам з адпаведным зыходным кодам і захоўвайце <a href="../../notices/">паведамленні пра староннія кампаненты</a>. На рынкавыя даныя кожнага пастаўшчыка распаўсюджваюцца яго ўмовы выкарыстання.

Для пабудовы графікаў выкарыстоўваецца <a href="https://www.tradingview.com/lightweight-charts/">Lightweight Charts™ by TradingView</a>. XA Charts не залежыць ад TradingView.

<a name="languages"></a>

## 74 Мовы

<p align="center" dir="ltr"><a href="af.md" lang="af" dir="auto">Afrikaans</a> · <a href="az.md" lang="az" dir="auto">Azərbaycanca</a> · <a href="id.md" lang="id" dir="auto">Bahasa Indonesia</a> · <a href="ms.md" lang="ms" dir="auto">Bahasa Melayu</a> · <a href="bs.md" lang="bs" dir="auto">Bosanski</a> · <a href="ca.md" lang="ca" dir="auto">Català</a> · <a href="cs.md" lang="cs" dir="auto">Čeština</a> · <a href="da.md" lang="da" dir="auto">Dansk</a> · <a href="de.md" lang="de" dir="auto">Deutsch</a> · <a href="et.md" lang="et" dir="auto">Eesti</a></p>

<p align="center" dir="ltr"><a href="../../README.md" lang="en" dir="auto">English</a> · <a href="es.md" lang="es" dir="auto">Español</a> · <a href="eu.md" lang="eu" dir="auto">Euskara</a> · <a href="fil.md" lang="fil" dir="auto">Filipino</a> · <a href="fr.md" lang="fr" dir="auto">Français</a> · <a href="ga.md" lang="ga" dir="auto">Gaeilge</a> · <a href="ha.md" lang="ha" dir="auto">Hausa</a> · <a href="hr.md" lang="hr" dir="auto">Hrvatski</a> · <a href="ig.md" lang="ig" dir="auto">Igbo</a> · <a href="is.md" lang="is" dir="auto">Íslenska</a></p>

<p align="center" dir="ltr"><a href="it.md" lang="it" dir="auto">Italiano</a> · <a href="sw.md" lang="sw" dir="auto">Kiswahili</a> · <a href="ku.md" lang="ku" dir="auto">Kurdî</a> · <a href="lv.md" lang="lv" dir="auto">Latviešu</a> · <a href="lt.md" lang="lt" dir="auto">Lietuvių</a> · <a href="hu.md" lang="hu" dir="auto">Magyar</a> · <a href="nl.md" lang="nl" dir="auto">Nederlands</a> · <a href="nb.md" lang="nb" dir="auto">Norsk bokmål</a> · <a href="pl.md" lang="pl" dir="auto">Polski</a> · <a href="pt-BR.md" lang="pt-BR" dir="auto">Português (Brasil)</a></p>

<p align="center" dir="ltr"><a href="pt-PT.md" lang="pt-PT" dir="auto">Português (Portugal)</a> · <a href="ro.md" lang="ro" dir="auto">Română</a> · <a href="sq.md" lang="sq" dir="auto">Shqip</a> · <a href="sk.md" lang="sk" dir="auto">Slovenčina</a> · <a href="sl.md" lang="sl" dir="auto">Slovenščina</a> · <a href="fi.md" lang="fi" dir="auto">Suomi</a> · <a href="sv.md" lang="sv" dir="auto">Svenska</a> · <a href="vi.md" lang="vi" dir="auto">Tiếng Việt</a> · <a href="tr.md" lang="tr" dir="auto">Türkçe</a> · <a href="el.md" lang="el" dir="auto">Ελληνικά</a></p>

<p align="center" dir="ltr"><a href="be.md" lang="be" dir="auto">Беларуская</a> · <a href="bg.md" lang="bg" dir="auto">Български</a> · <a href="mk.md" lang="mk" dir="auto">Македонски</a> · <a href="mn.md" lang="mn" dir="auto">Монгол</a> · <a href="ru.md" lang="ru" dir="auto">Русский</a> · <a href="sr.md" lang="sr" dir="auto">Српски</a> · <a href="uk.md" lang="uk" dir="auto">Українська</a> · <a href="kk.md" lang="kk" dir="auto">Қазақша</a> · <a href="hy.md" lang="hy" dir="auto">Հայերեն</a> · <a href="he.md" lang="he" dir="auto">עברית</a></p>

<p align="center" dir="ltr"><a href="ur.md" lang="ur" dir="auto">اردو</a> · <a href="ar.md" lang="ar" dir="auto">العربية</a> · <a href="fa.md" lang="fa" dir="auto">فارسی</a> · <a href="ps.md" lang="ps" dir="auto">پښتو</a> · <a href="ne.md" lang="ne" dir="auto">नेपाली</a> · <a href="mr.md" lang="mr" dir="auto">मराठी</a> · <a href="hi.md" lang="hi" dir="auto">हिन्दी</a> · <a href="bn.md" lang="bn" dir="auto">বাংলা</a> · <a href="pa.md" lang="pa" dir="auto">ਪੰਜਾਬੀ</a> · <a href="gu.md" lang="gu" dir="auto">ગુજરાતી</a></p>

<p align="center" dir="ltr"><a href="ta.md" lang="ta" dir="auto">தமிழ்</a> · <a href="te.md" lang="te" dir="auto">తెలుగు</a> · <a href="kn.md" lang="kn" dir="auto">ಕನ್ನಡ</a> · <a href="ml.md" lang="ml" dir="auto">മലയാളം</a> · <a href="th.md" lang="th" dir="auto">ไทย</a> · <a href="lo.md" lang="lo" dir="auto">ລາວ</a> · <a href="my.md" lang="my" dir="auto">မြန်မာ</a> · <a href="ka.md" lang="ka" dir="auto">ქართული</a> · <a href="ko.md" lang="ko" dir="auto">한국어</a> · <a href="am.md" lang="am" dir="auto">አማርኛ</a></p>

<p align="center" dir="ltr"><a href="km.md" lang="km" dir="auto">ខ្មែរ</a> · <a href="ja.md" lang="ja" dir="auto">日本語</a> · <a href="zh-Hans.md" lang="zh-Hans" dir="auto">简体中文</a> · <a href="zh-Hant.md" lang="zh-Hant" dir="auto">繁體中文</a></p>
