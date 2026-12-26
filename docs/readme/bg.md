<h1 align="center"><img src="../../src/public/xa.png" alt="" width="42" height="42" align="absmiddle"> XA Charts</h1>

<p align="center"><strong>Безплатни графики за криптовалути и ценови известия за Windows</strong><br>Сравнявайте цените на различни борси в реално време, разглеждайте четири графики една до друга и задавайте известия, които остават активни и след като затворите раздела на браузъра.</p>

<p align="center"><a href="#market-data"><kbd>Изискват се API ключове · Не</kbd></a> &nbsp; <a href="#market-data"><kbd>Изисква се регистрация в борса · Не</kbd></a> &nbsp; <a href="#market-data"><kbd>Телеметрия на приложението · Няма</kbd></a> &nbsp; <a href="#license"><kbd>Цена · Безплатно</kbd></a></p>

<p align="center"><a href="https://xacharts.com/">xacharts.com</a> · <a href="https://github.com/xa-btc/xa-charts/releases/latest"><kbd>↓ Изтегляне за Windows x64</kbd></a> · <a href="#get-started">Настройка</a> · <a href="#build-the-four-chart-view">Ръководство стъпка по стъпка</a> · <a href="#set-a-price-alert">Ценови известия</a> · <a href="#known-issues">Известни проблеми</a> · <a href="#build-from-source">Компилиране от изходния код</a> · <a href="../../CHANGELOG.md">Списък на промените</a> · <a href="#languages">74 Езици</a> · <a href="../../README.md">English</a></p>

<p align="center"><a href="../../docs/workspace.png"><img src="../../docs/workspace.png" alt="Четири графики с едночасови свещи за BTC, ETH, SOL и HYPE до списък за наблюдение в Coinbase"></a></p>

<p align="center"><em>На снимката се вижда лична библиотека с 2 519 индикатора. Пакетът за Windows включва <a href="../../Indicators/XA/">69 индикатора на XA</a>.</em></p>

## Други възможности за анализ

| Графика | Индикатори | Пазари |
| :--- | :--- | :--- |
| Разположения на график (57) · 1×1 – 8×8 | <a href="../../Indicators/XA/">69 индикатора на XA</a> | Сравнение на борсите |
| Рисувания | Профил на обема | Цена алерти |
| Повторение | Редактор на Pine | Папър търговия |

- На графика с цени в USD изберете <strong>Сравнение на борсите</strong>, за да проверите цената на един и същ актив на различни борси.
- Добавете лентите на Болинджър от <strong>Индикатори</strong> или разгледайте скрипт в <strong>Редактор на Pine</strong>. Съвместимостта с Pine зависи от скрипта.
- Упражнявайте се с <strong>Папър търговия</strong> в браузъра. Симулираните поръчки никога не се изпращат до брокер.

<strong>Копиране .pine</strong> → <strong>Indicators/</strong> → <strong>Индикатори</strong> → <strong>Обновяване</strong>

<a name="get-started"></a>

## Първи стъпки с Windows x64

Изберете инсталационен файл или ZIP архив с преносимата версия от <a href="https://github.com/xa-btc/xa-charts/releases/latest">Изтегляне за Windows</a>, ако са налични, или <a href="#build-from-source">компилирайте от изходния код</a>. Пакетите за Windows нямат цифров подпис. Преди да отворите файла, сверете контролната му сума с публикуваната в <code>SHA256SUMS.txt</code>.

И двата пакета за Windows включват Node.js. Не е нужно да го инсталирате отделно.

1. Стартирайте инсталатора или разархивирайте ZIP файла в папка с права за запис. Оставете <code>XA Charts.exe</code> заедно със съпътстващите файлове.
2. Стартирайте <code>XA Charts.exe</code> веднъж. Прегледайте <strong>Източници на данни</strong> и изберете <strong>Отворете график</strong>, ако браузърът не се отвори автоматично. Локалният порт по подразбиране е <code>4337</code>.
3. Отворете <strong>Списък за следене</strong> и изберете борса и търговска двойка, например <code>BTC-USD</code> в Coinbase.

Вече използвате XA Charts? <a href="../../packaging/README.md#upgrade-a-workspace">Направете резервно копие на работното си пространство</a>, преди да заменяте файлове.

<a name="build-the-four-chart-view"></a>

## Пресъздайте изгледа с четири графики

Промени ли се цената на Bitcoin преди тази на Ether? Подравнете свещите, за да видите коя цена се е променила първа.

1. В <strong>Разположение на график</strong> изберете <code>2×2</code>. Оставете четирите графики в една група.
2. В <strong>Синхронизация в подредбата</strong> включете <strong>Интервал</strong>, <strong>Диапазон на дати</strong> и <strong>Кръстница</strong>. Оставете <strong>Символ</strong> изключено, за да запази всяка графика своята двойка.
3. Изберете последователно всяка графика и задайте съответно <code>BTC-USD</code>, <code>ETH-USD</code>, <code>SOL-USD</code> и <code>HYPE-USD</code> от списъка за наблюдение в Coinbase. Можете да замените всяка от тях с друга налична двойка.
4. Изберете <code>1h</code> и движете кръстовидния курсор, за да сравните един и същ момент на четирите графики. За да запазите изображение, изберете <strong>Снимайте екран</strong> → <strong>Запазете разположението като PNG</strong>.

Интервалът синхронизира продължителността на свещите, а диапазонът от дати синхронизира мащаба.

<a name="set-a-price-alert"></a>

### Задайте ценово известие

1. На активната графика изберете <strong>+ Уведомление</strong>. За <strong>Условие</strong> изберете <strong>цената пресича нивото</strong>, въведете цена и за <strong>Доставка</strong> изберете <strong>Само дневник на алерти</strong>.
2. Изберете <strong>Създаване на уведомление</strong>. Когато цената пресече зададеното ниво, проверете <strong>Дневник на известията</strong>.

Оставете настолното приложение да работи и не позволявайте на компютъра да заспива. За звуковите и изскачащите известия е нужен отворен раздел в браузъра. При прекъсване на потока от данни може да липсват записи в дневника на известията.

<a name="market-data"></a>

## Пазарни данни и поверителност

Графиките в реално време използват публичните API на борсите. Можете да следите цените без акаунт или API ключ. В <strong>Източници на данни</strong> изберете към кои източници на данни може да се свързва приложението.

XA Charts не изпраща статистика за използването на приложението. Доставчиците виждат заявките за пазарни данни. Допълнителните интеграции може да изискват данни за вход и да изпращат известия до избрани от вас получатели.

<a name="known-issues"></a>

## Известни проблеми

Някои борси блокират заявки според държавата на IP адреса. Възможни са и прекъсвания на услугата. Използвайте VPN само ако местните закони и условията на борсата го позволяват.

1. <strong>XA Charts.exe</strong> → <strong>Източници на данни</strong> · <strong>◉ Статус на пазарни данни</strong> → <strong>Източници на данни</strong>
2. <strong>Пазари</strong> → <strong>Търсене на сайт или поток</strong> → `Coinbase`
3. Борса → **Изключи**

Графиките и сигналите спират да получават данни от изключения източник. ↩ Източници на данни → Изключено → Борса → **Включи**

Това е ранна версия. Може да има неотстранени или все още неоткрити грешки.

<a name="build-from-source"></a>

## Компилиране от изходния код

В Windows x64 използвайте чисто работно копие на хранилището, отделно от всички работещи инсталации. Инсталирайте Node.js 26.15.1+ с npm, Python 3.12+, стабилната версия на Rust с MSVC и Visual Studio Build Tools с C++ и Windows SDK. Изпълнете следните команди в PowerShell от папката на проекта.

```powershell
npm ci
npm test
python -B scripts/build.py --no-pause
& '.\XA Charts.exe'
```

Преди да замени изпълнимия файл, <a href="../../scripts/build.py">скриптът за компилиране</a> проверява зависимостите, архитектурата и версията. Добавете <code>--offline</code>, ако фиксираните версии на зависимостите на Rust са в кеша.

За изчисления с Pine в рамките на една свещ <code>npm run setup:intrabar</code> проверява средата за изпълнение на работния процес и при нужда изтегля проверено копие. Тя вече е включена в <a href="../../packaging/README.md">пакетите за Windows</a>.

## Защитете работното си пространство

Експортирайте оформленията от браузъра, затворете настолното приложение и направете общо резервно копие на <code>data/</code> и <code>Indicators/</code>. При възстановяване използвайте същия профил в браузъра, същото име на хост и същия порт. Преносимата версия също използва хранилището на браузъра.

При сигнал за грешка посочете версията, <code>buildId</code>, ако е наличен, стъпките за възпроизвеждане, очаквания и действителния резултат. Премахнете личните данни, токените и скриптовете от екранните снимки и дневниците. Никога не прикачвайте база данни или инсталационна папка.

<a name="license"></a>

## Лиценз и благодарности

XA Charts се разпространява под лиценз <a href="../../LICENSE">AGPL-3.0-or-later</a>. Разпространявайте двоичните файлове заедно със съответния изходен код и запазете <a href="../../notices/">правните уведомления на трети страни</a>. За пазарните данни на всеки доставчик важат неговите условия.

Графиките използват <a href="https://www.tradingview.com/lightweight-charts/">Lightweight Charts™ by TradingView</a>. XA Charts е независим от TradingView.

<a name="languages"></a>

## 74 Езици

<p align="center" dir="ltr"><a href="af.md" lang="af" dir="auto">Afrikaans</a> · <a href="az.md" lang="az" dir="auto">Azərbaycanca</a> · <a href="id.md" lang="id" dir="auto">Bahasa Indonesia</a> · <a href="ms.md" lang="ms" dir="auto">Bahasa Melayu</a> · <a href="bs.md" lang="bs" dir="auto">Bosanski</a> · <a href="ca.md" lang="ca" dir="auto">Català</a> · <a href="cs.md" lang="cs" dir="auto">Čeština</a> · <a href="da.md" lang="da" dir="auto">Dansk</a> · <a href="de.md" lang="de" dir="auto">Deutsch</a> · <a href="et.md" lang="et" dir="auto">Eesti</a></p>

<p align="center" dir="ltr"><a href="../../README.md" lang="en" dir="auto">English</a> · <a href="es.md" lang="es" dir="auto">Español</a> · <a href="eu.md" lang="eu" dir="auto">Euskara</a> · <a href="fil.md" lang="fil" dir="auto">Filipino</a> · <a href="fr.md" lang="fr" dir="auto">Français</a> · <a href="ga.md" lang="ga" dir="auto">Gaeilge</a> · <a href="ha.md" lang="ha" dir="auto">Hausa</a> · <a href="hr.md" lang="hr" dir="auto">Hrvatski</a> · <a href="ig.md" lang="ig" dir="auto">Igbo</a> · <a href="is.md" lang="is" dir="auto">Íslenska</a></p>

<p align="center" dir="ltr"><a href="it.md" lang="it" dir="auto">Italiano</a> · <a href="sw.md" lang="sw" dir="auto">Kiswahili</a> · <a href="ku.md" lang="ku" dir="auto">Kurdî</a> · <a href="lv.md" lang="lv" dir="auto">Latviešu</a> · <a href="lt.md" lang="lt" dir="auto">Lietuvių</a> · <a href="hu.md" lang="hu" dir="auto">Magyar</a> · <a href="nl.md" lang="nl" dir="auto">Nederlands</a> · <a href="nb.md" lang="nb" dir="auto">Norsk bokmål</a> · <a href="pl.md" lang="pl" dir="auto">Polski</a> · <a href="pt-BR.md" lang="pt-BR" dir="auto">Português (Brasil)</a></p>

<p align="center" dir="ltr"><a href="pt-PT.md" lang="pt-PT" dir="auto">Português (Portugal)</a> · <a href="ro.md" lang="ro" dir="auto">Română</a> · <a href="sq.md" lang="sq" dir="auto">Shqip</a> · <a href="sk.md" lang="sk" dir="auto">Slovenčina</a> · <a href="sl.md" lang="sl" dir="auto">Slovenščina</a> · <a href="fi.md" lang="fi" dir="auto">Suomi</a> · <a href="sv.md" lang="sv" dir="auto">Svenska</a> · <a href="vi.md" lang="vi" dir="auto">Tiếng Việt</a> · <a href="tr.md" lang="tr" dir="auto">Türkçe</a> · <a href="el.md" lang="el" dir="auto">Ελληνικά</a></p>

<p align="center" dir="ltr"><a href="be.md" lang="be" dir="auto">Беларуская</a> · <a href="bg.md" lang="bg" dir="auto">Български</a> · <a href="mk.md" lang="mk" dir="auto">Македонски</a> · <a href="mn.md" lang="mn" dir="auto">Монгол</a> · <a href="ru.md" lang="ru" dir="auto">Русский</a> · <a href="sr.md" lang="sr" dir="auto">Српски</a> · <a href="uk.md" lang="uk" dir="auto">Українська</a> · <a href="kk.md" lang="kk" dir="auto">Қазақша</a> · <a href="hy.md" lang="hy" dir="auto">Հայերեն</a> · <a href="he.md" lang="he" dir="auto">עברית</a></p>

<p align="center" dir="ltr"><a href="ur.md" lang="ur" dir="auto">اردو</a> · <a href="ar.md" lang="ar" dir="auto">العربية</a> · <a href="fa.md" lang="fa" dir="auto">فارسی</a> · <a href="ps.md" lang="ps" dir="auto">پښتو</a> · <a href="ne.md" lang="ne" dir="auto">नेपाली</a> · <a href="mr.md" lang="mr" dir="auto">मराठी</a> · <a href="hi.md" lang="hi" dir="auto">हिन्दी</a> · <a href="bn.md" lang="bn" dir="auto">বাংলা</a> · <a href="pa.md" lang="pa" dir="auto">ਪੰਜਾਬੀ</a> · <a href="gu.md" lang="gu" dir="auto">ગુજરાતી</a></p>

<p align="center" dir="ltr"><a href="ta.md" lang="ta" dir="auto">தமிழ்</a> · <a href="te.md" lang="te" dir="auto">తెలుగు</a> · <a href="kn.md" lang="kn" dir="auto">ಕನ್ನಡ</a> · <a href="ml.md" lang="ml" dir="auto">മലയാളം</a> · <a href="th.md" lang="th" dir="auto">ไทย</a> · <a href="lo.md" lang="lo" dir="auto">ລາວ</a> · <a href="my.md" lang="my" dir="auto">မြန်မာ</a> · <a href="ka.md" lang="ka" dir="auto">ქართული</a> · <a href="ko.md" lang="ko" dir="auto">한국어</a> · <a href="am.md" lang="am" dir="auto">አማርኛ</a></p>

<p align="center" dir="ltr"><a href="km.md" lang="km" dir="auto">ខ្មែរ</a> · <a href="ja.md" lang="ja" dir="auto">日本語</a> · <a href="zh-Hans.md" lang="zh-Hans" dir="auto">简体中文</a> · <a href="zh-Hant.md" lang="zh-Hant" dir="auto">繁體中文</a></p>
