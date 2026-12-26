<h1 align="center"><img src="../../src/public/xa.png" alt="" width="42" height="42" align="absmiddle"> XA Charts</h1>

<p align="center"><strong>Бесплатни графикони за криптовалути и известувања за цени за Windows</strong><br>Споредувајте ги цените на различни берзи во реално време, анализирајте четири графикони еден до друг и поставувајте известувања што остануваат активни и откако ќе го затворите јазичето во прелистувачот.</p>

<p align="center"><a href="#market-data"><kbd>Потребни се API клучеви · Не</kbd></a> &nbsp; <a href="#market-data"><kbd>Потребна е регистрација на берза · Не</kbd></a> &nbsp; <a href="#market-data"><kbd>Телеметрија на апликацијата · Нема</kbd></a> &nbsp; <a href="#license"><kbd>Цена · Бесплатно</kbd></a></p>

<p align="center"><a href="https://xacharts.com/">xacharts.com</a> · <a href="https://github.com/xa-btc/xa-charts/releases/latest"><kbd>↓ Преземања за Windows x64</kbd></a> · <a href="#get-started">Поставување</a> · <a href="#build-the-four-chart-view">Водич чекор по чекор</a> · <a href="#set-a-price-alert">Известувања за цени</a> · <a href="#known-issues">Познати проблеми</a> · <a href="#build-from-source">Компајлирање од изворниот код</a> · <a href="../../CHANGELOG.md">Историја на промените</a> · <a href="#languages">74 Јазици</a> · <a href="../../README.md">English</a></p>

<p align="center"><a href="../../docs/workspace.png"><img src="../../docs/workspace.png" alt="Четири графикони со едночасовни свеќи за BTC, ETH, SOL и HYPE до список за следење на Coinbase"></a></p>

<p align="center"><em>На сликата од екранот е прикажана лична библиотека со 2.519 индикатори. Пакетот за Windows вклучува <a href="../../Indicators/XA/">69 индикатори на XA</a>.</em></p>

## Други можности за анализа

| Графикон | Индикатори | Пазарот |
| :--- | :--- | :--- |
| Распореди на графикони (57) · 1×1 – 8×8 | <a href="../../Indicators/XA/">69 индикатори на XA</a> | Спореди борси |
| Цртежи | Профил на волуменот | Цена алерти |
| Пресек | Уредувач за Pine | Папери трговија |

- На графикон со цени во USD изберете <strong>Спореди борси</strong> за да ја проверите цената на истото средство на различни берзи.
- Додајте ги Болинџеровите ленти од <strong>Индикатори</strong> или прегледајте скрипта во <strong>Уредувач за Pine</strong>. Компатибилноста со Pine зависи од скриптата.
- Вежбајте со <strong>Папери трговија</strong> во прелистувачот. Симулираните налози никогаш не се испраќаат до брокер.

<strong>Копирање .pine</strong> → <strong>Indicators/</strong> → <strong>Индикатори</strong> → <strong>Освежување</strong>

<a name="get-started"></a>

## Први чекори на Windows x64

Од <a href="https://github.com/xa-btc/xa-charts/releases/latest">Преземања за Windows</a> изберете инсталациска датотека или ZIP архива со преносливата верзија ако се достапни, или <a href="#build-from-source">компајлирајте ја апликацијата од изворниот код</a>. Пакетите за Windows немаат дигитален потпис. Пред да ја отворите датотеката, споредете го нејзиниот контролен збир со објавениот во <code>SHA256SUMS.txt</code>.

Двата пакета за Windows содржат Node.js. Не треба да го инсталирате одделно.

1. Стартувајте ја програмата за инсталација или распакувајте ја ZIP архивата во папка во која имате дозвола за запишување. Оставете ја датотеката <code>XA Charts.exe</code> заедно со придружните датотеки.
2. Стартувајте ја <code>XA Charts.exe</code> еднаш. Прегледајте ги поставките во <strong>Извори на податоци</strong>, па изберете <strong>Отвори графикон</strong> ако прелистувачот не се отвори автоматски. Стандардната локална порта е <code>4337</code>.
3. Отворете <strong>Листа за следење</strong> и изберете берза и трговски пар, на пример <code>BTC-USD</code> на Coinbase.

Веќе користите XA Charts? <a href="../../packaging/README.md#upgrade-a-workspace">Направете резервна копија на работниот простор</a> пред да замените која било датотека.

<a name="build-the-four-chart-view"></a>

## Создајте го истиот приказ со четири графикони

Дали цената на Bitcoin се промени пред цената на Ether? Порамнете ги свеќите за да видите која цена се променила прва.

1. Во <strong>Распоред на графиконот</strong> изберете <code>2×2</code>. Оставете ги сите четири графикони во една група.
2. Во <strong>Синхронизирање во распоред</strong> вклучете ги <strong>Интервал</strong>, <strong>Опсег на датуми</strong> и <strong>Крст</strong>. Оставете ја опцијата <strong>Симбол</strong> исклучена за секој графикон да го задржи својот пар.
3. Изберете ги графиконите еден по еден и доделете им ги паровите <code>BTC-USD</code>, <code>ETH-USD</code>, <code>SOL-USD</code> и <code>HYPE-USD</code> по ред од списокот за следење на Coinbase. Секој од нив можете да го замените со друг достапен пар.
4. Изберете <code>1h</code> и движете го покажувачот во облик на крст за да го споредите истиот момент на сите четири графикони. За да зачувате слика, изберете <strong>Земајте снимок</strong> → <strong>Зачувајте распоредба PNG</strong>.

Интервалот го синхронизира траењето на свеќите, а опсегот на датуми го синхронизира зумирањето.

<a name="set-a-price-alert"></a>

### Поставете известување за цена

1. На активниот графикон изберете <strong>+ Обавестување</strong>. За <strong>Услов</strong> изберете <strong>цената го преминува нивото</strong>, внесете цена и за <strong>Доставка</strong> изберете <strong>Само дневник за предупредувања</strong>.
2. Изберете <strong>Креирајте алерт</strong>. Кога цената ќе го премине поставеното ниво, проверете во <strong>Дневник на известувања</strong>.

Оставете ја десктоп апликацијата да работи и не дозволувајте компјутерот да премине во режим на мирување. За звучни и скокачки известувања, јазичето во прелистувачот мора да биде отворено. Ако се прекине приливот на податоци, може да недостигаат записи во дневникот на известувања.

<a name="market-data"></a>

## Пазарни податоци и приватност

Графиконите во реално време ги користат јавните API на берзите. Можете да ги следите цените без сметка или API клуч. Во <strong>Извори на податоци</strong> изберете со кои извори на податоци смее да се поврзе апликацијата.

XA Charts не испраќа статистика за користењето на апликацијата. Давателите на податоци ги гледаат барањата за пазарни податоци. Дополнителните интеграции може да бараат податоци за најава и да испраќаат известувања до одредиштата што ќе ги изберете.

<a name="known-issues"></a>

## Познати проблеми

Некои берзи ги блокираат барањата според земјата на IP-адресата. Можни се и прекини на услугата. Користете VPN само ако тоа го дозволуваат локалните закони и условите на берзата.

1. <strong>XA Charts.exe</strong> → <strong>Извори на податоци</strong> · <strong>◉ Статус на Feed</strong> → <strong>Извори на податоци</strong>
2. <strong>Пазарот</strong> → <strong>Трагање на веб-страница или извор</strong> → `Coinbase`
3. Берза → **Исклучи**

Графиконите и предупредувањата веќе не добиваат податоци од исклучениот извор. ↩ Извори на податоци → Исклучено → Берза → **Вклучи**

Ова е рана верзија. Можни се нерешени или сè уште неоткриени грешки.

<a name="build-from-source"></a>

## Компајлирање од изворниот код

На Windows x64 користете чиста работна копија од складиштето, одвоена од сите активни инсталации. Инсталирајте Node.js 26.15.1+ со npm, Python 3.12+, стабилната верзија на Rust со MSVC и Visual Studio Build Tools со C++ и Windows SDK. Извршете ги следниве команди во PowerShell од папката на проектот.

```powershell
npm ci
npm test
python -B scripts/build.py --no-pause
& '.\XA Charts.exe'
```

Пред да ја замени извршната датотека, <a href="../../scripts/build.py">скриптата за компајлирање</a> ги проверува зависностите, архитектурата и верзијата. Додајте <code>--offline</code> ако фиксните верзии на зависностите на Rust се во кешот.

За пресметки со Pine во рамките на една свеќа, <code>npm run setup:intrabar</code> ја проверува околината за извршување на работниот процес и по потреба презема проверена копија. Таа веќе е вклучена во <a href="../../packaging/README.md">пакетите за Windows</a>.

## Заштитете го работниот простор

Извезете ги распоредите од прелистувачот, затворете ја десктоп апликацијата и направете заедничка резервна копија на <code>data/</code> и <code>Indicators/</code>. При обновувањето користете го истиот профил во прелистувачот, истото име на домаќинот и истата порта. И преносливата верзија го користи складиштето на прелистувачот.

Кога пријавувате грешка, наведете ги верзијата, <code>buildId</code> ако е достапен, чекорите за повторување на грешката, очекуваниот и добиениот резултат. Отстранете ги приватните податоци, токените и скриптите од сликите од екранот и дневниците. Никогаш не приложувајте база на податоци или папка за инсталација.

<a name="license"></a>

## Лиценца и благодарности

XA Charts се дистрибуира под лиценцата <a href="../../LICENSE">AGPL-3.0-or-later</a>. Дистрибуирајте ги бинарните датотеки со соодветниот изворен код и задржете ги <a href="../../notices/">правните известувања од трети страни</a>. За пазарните податоци на секој давател важат неговите услови.

Графиконите користат <a href="https://www.tradingview.com/lightweight-charts/">Lightweight Charts™ by TradingView</a>. XA Charts е независен од TradingView.

<a name="languages"></a>

## 74 Јазици

<p align="center" dir="ltr"><a href="af.md" lang="af" dir="auto">Afrikaans</a> · <a href="az.md" lang="az" dir="auto">Azərbaycanca</a> · <a href="id.md" lang="id" dir="auto">Bahasa Indonesia</a> · <a href="ms.md" lang="ms" dir="auto">Bahasa Melayu</a> · <a href="bs.md" lang="bs" dir="auto">Bosanski</a> · <a href="ca.md" lang="ca" dir="auto">Català</a> · <a href="cs.md" lang="cs" dir="auto">Čeština</a> · <a href="da.md" lang="da" dir="auto">Dansk</a> · <a href="de.md" lang="de" dir="auto">Deutsch</a> · <a href="et.md" lang="et" dir="auto">Eesti</a></p>

<p align="center" dir="ltr"><a href="../../README.md" lang="en" dir="auto">English</a> · <a href="es.md" lang="es" dir="auto">Español</a> · <a href="eu.md" lang="eu" dir="auto">Euskara</a> · <a href="fil.md" lang="fil" dir="auto">Filipino</a> · <a href="fr.md" lang="fr" dir="auto">Français</a> · <a href="ga.md" lang="ga" dir="auto">Gaeilge</a> · <a href="ha.md" lang="ha" dir="auto">Hausa</a> · <a href="hr.md" lang="hr" dir="auto">Hrvatski</a> · <a href="ig.md" lang="ig" dir="auto">Igbo</a> · <a href="is.md" lang="is" dir="auto">Íslenska</a></p>

<p align="center" dir="ltr"><a href="it.md" lang="it" dir="auto">Italiano</a> · <a href="sw.md" lang="sw" dir="auto">Kiswahili</a> · <a href="ku.md" lang="ku" dir="auto">Kurdî</a> · <a href="lv.md" lang="lv" dir="auto">Latviešu</a> · <a href="lt.md" lang="lt" dir="auto">Lietuvių</a> · <a href="hu.md" lang="hu" dir="auto">Magyar</a> · <a href="nl.md" lang="nl" dir="auto">Nederlands</a> · <a href="nb.md" lang="nb" dir="auto">Norsk bokmål</a> · <a href="pl.md" lang="pl" dir="auto">Polski</a> · <a href="pt-BR.md" lang="pt-BR" dir="auto">Português (Brasil)</a></p>

<p align="center" dir="ltr"><a href="pt-PT.md" lang="pt-PT" dir="auto">Português (Portugal)</a> · <a href="ro.md" lang="ro" dir="auto">Română</a> · <a href="sq.md" lang="sq" dir="auto">Shqip</a> · <a href="sk.md" lang="sk" dir="auto">Slovenčina</a> · <a href="sl.md" lang="sl" dir="auto">Slovenščina</a> · <a href="fi.md" lang="fi" dir="auto">Suomi</a> · <a href="sv.md" lang="sv" dir="auto">Svenska</a> · <a href="vi.md" lang="vi" dir="auto">Tiếng Việt</a> · <a href="tr.md" lang="tr" dir="auto">Türkçe</a> · <a href="el.md" lang="el" dir="auto">Ελληνικά</a></p>

<p align="center" dir="ltr"><a href="be.md" lang="be" dir="auto">Беларуская</a> · <a href="bg.md" lang="bg" dir="auto">Български</a> · <a href="mk.md" lang="mk" dir="auto">Македонски</a> · <a href="mn.md" lang="mn" dir="auto">Монгол</a> · <a href="ru.md" lang="ru" dir="auto">Русский</a> · <a href="sr.md" lang="sr" dir="auto">Српски</a> · <a href="uk.md" lang="uk" dir="auto">Українська</a> · <a href="kk.md" lang="kk" dir="auto">Қазақша</a> · <a href="hy.md" lang="hy" dir="auto">Հայերեն</a> · <a href="he.md" lang="he" dir="auto">עברית</a></p>

<p align="center" dir="ltr"><a href="ur.md" lang="ur" dir="auto">اردو</a> · <a href="ar.md" lang="ar" dir="auto">العربية</a> · <a href="fa.md" lang="fa" dir="auto">فارسی</a> · <a href="ps.md" lang="ps" dir="auto">پښتو</a> · <a href="ne.md" lang="ne" dir="auto">नेपाली</a> · <a href="mr.md" lang="mr" dir="auto">मराठी</a> · <a href="hi.md" lang="hi" dir="auto">हिन्दी</a> · <a href="bn.md" lang="bn" dir="auto">বাংলা</a> · <a href="pa.md" lang="pa" dir="auto">ਪੰਜਾਬੀ</a> · <a href="gu.md" lang="gu" dir="auto">ગુજરાતી</a></p>

<p align="center" dir="ltr"><a href="ta.md" lang="ta" dir="auto">தமிழ்</a> · <a href="te.md" lang="te" dir="auto">తెలుగు</a> · <a href="kn.md" lang="kn" dir="auto">ಕನ್ನಡ</a> · <a href="ml.md" lang="ml" dir="auto">മലയാളം</a> · <a href="th.md" lang="th" dir="auto">ไทย</a> · <a href="lo.md" lang="lo" dir="auto">ລາວ</a> · <a href="my.md" lang="my" dir="auto">မြန်မာ</a> · <a href="ka.md" lang="ka" dir="auto">ქართული</a> · <a href="ko.md" lang="ko" dir="auto">한국어</a> · <a href="am.md" lang="am" dir="auto">አማርኛ</a></p>

<p align="center" dir="ltr"><a href="km.md" lang="km" dir="auto">ខ្មែរ</a> · <a href="ja.md" lang="ja" dir="auto">日本語</a> · <a href="zh-Hans.md" lang="zh-Hans" dir="auto">简体中文</a> · <a href="zh-Hant.md" lang="zh-Hant" dir="auto">繁體中文</a></p>
