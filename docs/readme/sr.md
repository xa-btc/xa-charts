<h1 align="center"><img src="../../src/public/xa.png" alt="" width="42" height="42" align="absmiddle"> XA Charts</h1>

<p align="center"><strong>Бесплатни графикони криптовалута и обавештења о ценама за Windows</strong><br>Упоредите цене уживо на различитим берзама, проучите четири графикона један поред другог и подесите обавештења која остају активна и када затворите картицу прегледача.</p>

<p align="center"><a href="#market-data"><kbd>Потребни API кључеви · Не</kbd></a> &nbsp; <a href="#market-data"><kbd>Потребна регистрација на берзи · Не</kbd></a> &nbsp; <a href="#market-data"><kbd>Телеметрија апликације · Нема</kbd></a> &nbsp; <a href="#license"><kbd>Цена · Бесплатно</kbd></a></p>

<p align="center"><a href="https://xacharts.com/">xacharts.com</a> · <a href="https://github.com/xa-btc/xa-charts/releases/latest"><kbd>↓ Преузимања за Windows x64</kbd></a> · <a href="#get-started">Подешавање</a> · <a href="#build-the-four-chart-view">Водич корак по корак</a> · <a href="#set-a-price-alert">Обавештења о ценама</a> · <a href="#known-issues">Познати проблеми</a> · <a href="#build-from-source">Израда из изворног кода</a> · <a href="../../CHANGELOG.md">Списак измена</a> · <a href="#languages">74 Језици</a> · <a href="../../README.md">English</a></p>

<p align="center"><a href="../../docs/workspace.png"><img src="../../docs/workspace.png" alt="Четири графикона са сатним свећама за BTC, ETH, SOL и HYPE поред листе за праћење на берзи Coinbase"></a></p>

<p align="center"><em>Снимак екрана приказује личну збирку са 2.519 индикатора. Пакет за Windows садржи <a href="../../Indicators/XA/">69 XA индикатора</a>.</em></p>

## Шта још можете да испробате

| Графикон | Индикатори | Тржишта |
| :--- | :--- | :--- |
| Расположавања графика (57) · 1×1 – 8×8 | <a href="../../Indicators/XA/">69 XA индикатора</a> | У поређењу на бирова |
| Цртања | Профил обима трговања | Алерти цена |
| Повтор | Уређивач за Pine | Папирно трговалиште |

- На графикону са ценама у америчким доларима (USD) изаберите <strong>У поређењу на бирова</strong> да бисте проверили цену исте имовине на различитим берзама.
- У одељку <strong>Индикатори</strong> додајте Болинџерове појасеве или прегледајте скрипту у одељку <strong>Уређивач за Pine</strong>. Ниво подршке за Pine зависи од скрипте.
- Вежбајте у прегледачу уз опцију <strong>Папирно трговалиште</strong>. Симулирани налози се никада не шаљу брокеру.

<strong>Копирај .pine</strong> → <strong>Indicators/</strong> → <strong>Индикатори</strong> → <strong>Освежавање</strong>

<a name="get-started"></a>

## Први кораци на систему Windows x64

Ако су доступни, у одељку <a href="https://github.com/xa-btc/xa-charts/releases/latest">Преузимања за Windows</a> изаберите инсталациони програм или преносиву ZIP архиву. Можете и да <a href="#build-from-source">израдите апликацију из изворног кода</a>. Пакети за Windows немају дигитални потпис. Пре отварања упоредите контролни збир датотеке са вредношћу на линку <code>SHA256SUMS.txt</code>.

Оба пакета за Windows садрже Node.js. Не морате га засебно инсталирати.

1. Покрените инсталациони програм или распакујте ZIP архиву у фасциклу у коју имате право уписа. Датотеку <code>XA Charts.exe</code> држите у истој фасцикли са пратећим датотекама.
2. Покрените <code>XA Charts.exe</code> једном. Прегледајте подешавања у одељку <strong>Извори података</strong>, па изаберите <strong>Отворите граф</strong> ако се прегледач не отвори аутоматски. Подразумевани локални порт је <code>4337</code>.
3. Отворите <strong>Листа за праћење</strong> и изаберите берзу и пар за трговање, на пример <code>BTC-USD</code> на берзи Coinbase.

Већ користите XA Charts? <a href="../../packaging/README.md#upgrade-a-workspace">Направите резервну копију радног простора</a> пре него што замените било коју датотеку.

<a name="build-the-four-chart-view"></a>

## Како да добијете исти приказ са четири графикона

Да ли се цена биткоина променила пре цене етера? Поравнајте свеће да бисте видели која се цена прва променила.

1. У одељку <strong>Расположавање графика</strong> изаберите <code>2×2</code>. Оставите сва четири графикона у истој групи.
2. У одељку <strong>Синхронизација у распоређу</strong> укључите опције <strong>Временски оквир</strong>, <strong>Опсег датума</strong> и <strong>Крст</strong>. Опцију <strong>Симбол</strong> оставите искључену да би сваки графикон задржао свој пар.
3. Редом изаберите сваки графикон и доделите му један од парова са листе за праћење на берзи Coinbase (<code>BTC-USD</code>, <code>ETH-USD</code>, <code>SOL-USD</code> и <code>HYPE-USD</code>). Сваки од њих можете заменити било којим доступним паром.
4. Изаберите <code>1h</code> и померајте крстасти показивач да бисте упоредили исти тренутак на сва четири графикона. Да бисте сачували слику, изаберите <strong>Направи снимак</strong> → <strong>Сачувај распоред PNG</strong>.

Временски оквир усклађује трајање свећа. Опсег датума усклађује зумирање.

<a name="set-a-price-alert"></a>

### Подешавање обавештења о цени

1. На активном графикону изаберите <strong>+ Уведомљење</strong>. Подесите <strong>Услов</strong> на <strong>цена прелази ниво</strong>, унесите цену и подесите <strong>Достављање</strong> на <strong>Само дневник аларте</strong>.
2. Изаберите <strong>Креирајте оповест</strong>. Када цена пређе задати ниво, проверите запис у одељку <strong>Дневник обавештења</strong>.

Оставите апликацију за рачунар покренуту и спречите прелазак рачунара у стање спавања. За звучна обавештења и искачуће прозоре картица прегледача мора да остане отворена. Због прекида у дотоку података неки записи могу изостати из дневника обавештења.

<a name="market-data"></a>

## Тржишни подаци и приватност

Графикони уживо користе јавне API интерфејсе берзи. Цене можете пратити без налога или API кључа. У одељку <strong>Извори података</strong> изаберите са којим изворима података апликација сме да се повеже.

XA Charts не шаље аналитичке податке о коришћењу апликације. Добављачи података виде захтеве за тржишне податке. Опционе интеграције могу да захтевају податке за пријаву и да шаљу обавештења на одредишта која изаберете.

<a name="known-issues"></a>

## Познати проблеми

Неке берзе блокирају захтеве према земљи IP адресе. Могући су и прекиди услуге. Користите VPN само ако то дозвољавају локални закони и услови берзе.

1. <strong>XA Charts.exe</strong> → <strong>Извори података</strong> · <strong>◉ Статус фидера</strong> → <strong>Извори података</strong>
2. <strong>Тржишта</strong> → <strong>Претрага сајта или фид</strong> → `Coinbase`
3. Берза → **Онемогући**

Графикони и упозорења више не добијају податке из искљученог извора. ↩ Извори података → Искључено → Берза → **Омогући**

Ово је рана верзија. Могуће су грешке које још нису отклоњене или откривене.

<a name="build-from-source"></a>

## Израда из изворног кода

На систему Windows x64 користите чисту копију репозиторијума, одвојену од свих покренутих инсталација. Инсталирајте Node.js 26.15.1+ са алатом npm, Python 3.12+, стабилну верзију језика Rust са алатом MSVC и Visual Studio Build Tools са подршком за C++ и пакетом Windows SDK. У фасцикли пројекта покрените следеће команде у окружењу PowerShell.

```powershell
npm ci
npm test
python -B scripts/build.py --no-pause
& '.\XA Charts.exe'
```

Пре замене извршне датотеке <a href="../../scripts/build.py">скрипта за израду апликације</a> проверава зависности, архитектуру и верзију. Додајте <code>--offline</code> ако су тачно одређене верзије зависности за Rust већ у кешу.

За прорачуне у језику Pine унутар једне свеће <code>npm run setup:intrabar</code> проверава извршно окружење радног процеса и по потреби преузима проверену копију. То окружење већ садрже <a href="../../packaging/README.md">пакети за Windows</a>.

## Заштитите радни простор

Извезите распореде графикона из прегледача, затворите апликацију за рачунар и направите заједничку резервну копију за <code>data/</code> и <code>Indicators/</code>. При враћању података користите исти профил прегледача, име рачунара и порт. И преносива верзија користи складиште прегледача.

У пријави грешке наведите верзију, <code>buildId</code> ако је доступан, кораке за понављање грешке и очекивани и стварни резултат. Са снимака екрана и из дневника уклоните приватне податке, токене и скрипте. Никада не прилажите базу података ни инсталациону фасциклу.

<a name="license"></a>

## Лиценца и заслуге

XA Charts је доступан под лиценцом <a href="../../LICENSE">AGPL-3.0-or-later</a>. Уз бинарне датотеке дистрибуирајте одговарајући изворни код и задржите <a href="../../notices/">обавештења трећих страна</a>. На тржишне податке сваког добављача примењују се његови услови коришћења.

Графикони користе библиотеку <a href="https://www.tradingview.com/lightweight-charts/">Lightweight Charts™ by TradingView</a>. XA Charts је независан од платформе TradingView.

<a name="languages"></a>

## 74 Језици

<p align="center" dir="ltr"><a href="af.md" lang="af" dir="auto">Afrikaans</a> · <a href="az.md" lang="az" dir="auto">Azərbaycanca</a> · <a href="id.md" lang="id" dir="auto">Bahasa Indonesia</a> · <a href="ms.md" lang="ms" dir="auto">Bahasa Melayu</a> · <a href="bs.md" lang="bs" dir="auto">Bosanski</a> · <a href="ca.md" lang="ca" dir="auto">Català</a> · <a href="cs.md" lang="cs" dir="auto">Čeština</a> · <a href="da.md" lang="da" dir="auto">Dansk</a> · <a href="de.md" lang="de" dir="auto">Deutsch</a> · <a href="et.md" lang="et" dir="auto">Eesti</a></p>

<p align="center" dir="ltr"><a href="../../README.md" lang="en" dir="auto">English</a> · <a href="es.md" lang="es" dir="auto">Español</a> · <a href="eu.md" lang="eu" dir="auto">Euskara</a> · <a href="fil.md" lang="fil" dir="auto">Filipino</a> · <a href="fr.md" lang="fr" dir="auto">Français</a> · <a href="ga.md" lang="ga" dir="auto">Gaeilge</a> · <a href="ha.md" lang="ha" dir="auto">Hausa</a> · <a href="hr.md" lang="hr" dir="auto">Hrvatski</a> · <a href="ig.md" lang="ig" dir="auto">Igbo</a> · <a href="is.md" lang="is" dir="auto">Íslenska</a></p>

<p align="center" dir="ltr"><a href="it.md" lang="it" dir="auto">Italiano</a> · <a href="sw.md" lang="sw" dir="auto">Kiswahili</a> · <a href="ku.md" lang="ku" dir="auto">Kurdî</a> · <a href="lv.md" lang="lv" dir="auto">Latviešu</a> · <a href="lt.md" lang="lt" dir="auto">Lietuvių</a> · <a href="hu.md" lang="hu" dir="auto">Magyar</a> · <a href="nl.md" lang="nl" dir="auto">Nederlands</a> · <a href="nb.md" lang="nb" dir="auto">Norsk bokmål</a> · <a href="pl.md" lang="pl" dir="auto">Polski</a> · <a href="pt-BR.md" lang="pt-BR" dir="auto">Português (Brasil)</a></p>

<p align="center" dir="ltr"><a href="pt-PT.md" lang="pt-PT" dir="auto">Português (Portugal)</a> · <a href="ro.md" lang="ro" dir="auto">Română</a> · <a href="sq.md" lang="sq" dir="auto">Shqip</a> · <a href="sk.md" lang="sk" dir="auto">Slovenčina</a> · <a href="sl.md" lang="sl" dir="auto">Slovenščina</a> · <a href="fi.md" lang="fi" dir="auto">Suomi</a> · <a href="sv.md" lang="sv" dir="auto">Svenska</a> · <a href="vi.md" lang="vi" dir="auto">Tiếng Việt</a> · <a href="tr.md" lang="tr" dir="auto">Türkçe</a> · <a href="el.md" lang="el" dir="auto">Ελληνικά</a></p>

<p align="center" dir="ltr"><a href="be.md" lang="be" dir="auto">Беларуская</a> · <a href="bg.md" lang="bg" dir="auto">Български</a> · <a href="mk.md" lang="mk" dir="auto">Македонски</a> · <a href="mn.md" lang="mn" dir="auto">Монгол</a> · <a href="ru.md" lang="ru" dir="auto">Русский</a> · <a href="sr.md" lang="sr" dir="auto">Српски</a> · <a href="uk.md" lang="uk" dir="auto">Українська</a> · <a href="kk.md" lang="kk" dir="auto">Қазақша</a> · <a href="hy.md" lang="hy" dir="auto">Հայերեն</a> · <a href="he.md" lang="he" dir="auto">עברית</a></p>

<p align="center" dir="ltr"><a href="ur.md" lang="ur" dir="auto">اردو</a> · <a href="ar.md" lang="ar" dir="auto">العربية</a> · <a href="fa.md" lang="fa" dir="auto">فارسی</a> · <a href="ps.md" lang="ps" dir="auto">پښتو</a> · <a href="ne.md" lang="ne" dir="auto">नेपाली</a> · <a href="mr.md" lang="mr" dir="auto">मराठी</a> · <a href="hi.md" lang="hi" dir="auto">हिन्दी</a> · <a href="bn.md" lang="bn" dir="auto">বাংলা</a> · <a href="pa.md" lang="pa" dir="auto">ਪੰਜਾਬੀ</a> · <a href="gu.md" lang="gu" dir="auto">ગુજરાતી</a></p>

<p align="center" dir="ltr"><a href="ta.md" lang="ta" dir="auto">தமிழ்</a> · <a href="te.md" lang="te" dir="auto">తెలుగు</a> · <a href="kn.md" lang="kn" dir="auto">ಕನ್ನಡ</a> · <a href="ml.md" lang="ml" dir="auto">മലയാളം</a> · <a href="th.md" lang="th" dir="auto">ไทย</a> · <a href="lo.md" lang="lo" dir="auto">ລາວ</a> · <a href="my.md" lang="my" dir="auto">မြန်မာ</a> · <a href="ka.md" lang="ka" dir="auto">ქართული</a> · <a href="ko.md" lang="ko" dir="auto">한국어</a> · <a href="am.md" lang="am" dir="auto">አማርኛ</a></p>

<p align="center" dir="ltr"><a href="km.md" lang="km" dir="auto">ខ្មែរ</a> · <a href="ja.md" lang="ja" dir="auto">日本語</a> · <a href="zh-Hans.md" lang="zh-Hans" dir="auto">简体中文</a> · <a href="zh-Hant.md" lang="zh-Hant" dir="auto">繁體中文</a></p>
