<h1 align="center"><img src="../../src/public/xa.png" alt="" width="42" height="42" align="absmiddle"> XA Charts</h1>

<p align="center"><strong>Бесплатные графики криптовалют и ценовые оповещения для Windows</strong><br>Сравнивайте цены на разных биржах в реальном времени, изучайте четыре графика рядом друг с другом и настраивайте оповещения, которые продолжат работать после закрытия вкладки браузера.</p>

<p align="center"><a href="#market-data"><kbd>Нужны ключи API · Нет</kbd></a> &nbsp; <a href="#market-data"><kbd>Нужна регистрация на бирже · Нет</kbd></a> &nbsp; <a href="#market-data"><kbd>Телеметрия приложения · Отсутствует</kbd></a> &nbsp; <a href="#license"><kbd>Стоимость · Бесплатно</kbd></a></p>

<p align="center"><a href="https://xacharts.com/">xacharts.com</a> · <a href="https://github.com/xa-btc/xa-charts/releases/latest"><kbd>↓ Скачать для Windows x64</kbd></a> · <a href="#get-started">Настройка</a> · <a href="#build-the-four-chart-view">Пошаговое руководство</a> · <a href="#set-a-price-alert">Ценовые оповещения</a> · <a href="#known-issues">Известные проблемы</a> · <a href="#build-from-source">Сборка из исходного кода</a> · <a href="../../CHANGELOG.md">История изменений</a> · <a href="#languages">74 Языки</a> · <a href="../../README.md">English</a></p>

<p align="center"><a href="../../docs/workspace.png"><img src="../../docs/workspace.png" alt="Четыре часовых свечных графика BTC, ETH, SOL и HYPE рядом со списком наблюдения Coinbase"></a></p>

<p align="center"><em>На снимке экрана показана личная библиотека из 2 519 индикаторов. В пакет для Windows входят <a href="../../Indicators/XA/">69 индикаторов XA</a>.</em></p>

## Что ещё можно попробовать

| График | Индикаторы | Рынки |
| :--- | :--- | :--- |
| Раскладки графиков (57) · 1×1 – 8×8 | <a href="../../Indicators/XA/">69 индикаторов XA</a> | Сравнить биржи |
| Рисунки | Профиль объема | Алерты на цену |
| Повтор | Редактор Pine | Трейдинг на бумаге |

- На графике с ценой в долларах США выберите <strong>Сравнить биржи</strong>, чтобы сравнить цены одного актива на разных биржах.
- Добавьте полосы Боллинджера из раздела <strong>Индикаторы</strong> или изучите код скрипта в разделе <strong>Редактор Pine</strong>. Степень совместимости с Pine зависит от скрипта.
- Потренируйтесь в браузере в режиме <strong>Трейдинг на бумаге</strong>. Учебные заявки никогда не отправляются брокеру.

<strong>Копировать .pine</strong> → <strong>Indicators/</strong> → <strong>Индикаторы</strong> → <strong>Обновление</strong>

<a name="get-started"></a>

## Начало работы в Windows x64

Скачайте установщик или ZIP-архив с портативной версией из раздела <a href="https://github.com/xa-btc/xa-charts/releases/latest">Скачать для Windows</a>, если они доступны, или <a href="#build-from-source">соберите приложение из исходного кода</a>. У пакетов для Windows нет цифровой подписи. Перед открытием файла сверьте его контрольную сумму со значением из <code>SHA256SUMS.txt</code>.

В оба пакета для Windows входит Node.js. Устанавливать его отдельно не нужно.

1. Запустите установщик или распакуйте ZIP-архив в папку с правами на запись. Храните <code>XA Charts.exe</code> вместе со вспомогательными файлами.
2. Запустите <code>XA Charts.exe</code> один раз. Проверьте настройки в разделе <strong>Источники данных</strong>. Если браузер не откроется автоматически, выберите <strong>Открыть график</strong>. Локальный порт по умолчанию — <code>4337</code>.
3. Откройте <strong>Список наблюдения</strong> и выберите биржу и торговую пару, например <code>BTC-USD</code> на Coinbase.

Уже пользуетесь XA Charts? <a href="../../packaging/README.md#upgrade-a-workspace">Создайте резервную копию рабочего пространства</a> перед заменой любых файлов.

<a name="build-the-four-chart-view"></a>

## Как воссоздать вид с четырьмя графиками

Цена биткоина изменилась раньше цены эфира? Совместите свечи по времени, чтобы узнать, какая цена изменилась первой.

1. В разделе <strong>Макет графика</strong> выберите <code>2×2</code>. Оставьте все четыре графика в одной группе.
2. В разделе <strong>Синхронизация в макете</strong> включите <strong>Интервал</strong>, <strong>Диапазон дат</strong> и <strong>Прицел</strong>. Оставьте параметр <strong>Символ</strong> выключенным, чтобы на каждом графике сохранилась своя пара.
3. Поочерёдно активируйте графики и выберите для них <code>BTC-USD</code>, <code>ETH-USD</code>, <code>SOL-USD</code> и <code>HYPE-USD</code> из списка наблюдения Coinbase. Вместо любой из этих пар можно выбрать другую доступную пару.
4. Выберите <code>1h</code> и перемещайте перекрестие, чтобы сравнить цены в один и тот же момент на всех четырёх графиках. Чтобы сохранить изображение, выберите <strong>Снимок</strong> → <strong>Сохранить макет PNG</strong>.

«Интервал» синхронизирует длительность свечей, а «Диапазон дат» — масштаб по времени.

<a name="set-a-price-alert"></a>

### Как настроить ценовое оповещение

1. На активном графике выберите <strong>+ Уведомление</strong>. Для параметра <strong>Условие</strong> выберите <strong>пересечение цены</strong>, введите цену и для параметра <strong>Доставка</strong> выберите <strong>Только журнал уведомлений</strong>.
2. Выберите <strong>Создать уведомление</strong>. Когда цена пересечёт заданный уровень, проверьте запись в разделе <strong>Журнал оповещений</strong>.

Оставьте настольное приложение запущенным и не допускайте перехода компьютера в спящий режим. Для звуковых сигналов и всплывающих уведомлений вкладка браузера должна быть открыта. При перебоях в поступлении данных в журнале оповещений возможны пропуски.

<a name="market-data"></a>

## Рыночные данные и конфиденциальность

Для обновления графиков в реальном времени используются общедоступные API бирж. Следить за ценами можно без учётной записи и ключа API. В разделе <strong>Источники данных</strong> выберите, к каким источникам данных разрешено подключаться.

XA Charts не отправляет статистику использования. Поставщики данных видят запросы рыночных данных. Дополнительные интеграции могут запрашивать учётные данные и отправлять оповещения по выбранным вами каналам.

<a name="known-issues"></a>

## Известные проблемы

Некоторые биржи блокируют запросы по стране IP-адреса. Возможны и сбои на стороне биржи. Используйте VPN только там, где это разрешено законом и правилами биржи.

1. <strong>XA Charts.exe</strong> → <strong>Источники данных</strong> · <strong>◉ Статус данных</strong> → <strong>Источники данных</strong>
2. <strong>Рынки</strong> → <strong>Поиск сайта или источника</strong> → `Coinbase`
3. Биржа → **Выключить**

Графики и оповещения перестанут получать данные из отключённого источника. ↩ Источники данных → Выкл → Биржа → **Включить**

Это ранняя версия. Некоторые ошибки ещё не исправлены, а другие могут быть пока неизвестны.

<a name="build-from-source"></a>

## Сборка из исходного кода

В Windows x64 используйте чистую копию исходного кода отдельно от всех запущенных экземпляров приложения. Установите Node.js 26.15.1+ с npm, Python 3.12+, стабильную версию Rust с MSVC и Visual Studio Build Tools с компонентами C++ и Windows SDK. Выполните эти команды в PowerShell из папки проекта.

```powershell
npm ci
npm test
python -B scripts/build.py --no-pause
& '.\XA Charts.exe'
```

Перед заменой исполняемого файла <a href="../../scripts/build.py">скрипт сборки</a> проверяет зависимости, архитектуру и версию. Если в кеше есть закреплённые версии зависимостей Rust, добавьте <code>--offline</code>.

Для расчётов Pine внутри свечи <code>npm run setup:intrabar</code> проверяет среду выполнения рабочего процесса и при необходимости загружает проверенную копию. В <a href="../../packaging/README.md">пакеты для Windows</a> она уже включена.

## Как защитить рабочее пространство

Экспортируйте макеты из браузера, закройте настольное приложение и сохраните <code>data/</code> и <code>Indicators/</code> в одной резервной копии. При восстановлении используйте тот же профиль браузера, то же имя хоста и тот же порт. Портативная версия тоже использует хранилище браузера.

В отчёте об ошибке укажите версию, <code>buildId</code> при наличии, шаги для воспроизведения ошибки, ожидаемый и фактический результаты. Удалите со снимков экрана и из журналов личные данные, токены и скрипты. Никогда не прикладывайте базу данных или папку установки.

<a name="license"></a>

## Лицензия и благодарности

XA Charts распространяется по лицензии <a href="../../LICENSE">AGPL-3.0-or-later</a>. Распространяйте двоичные файлы вместе с соответствующим исходным кодом и сохраняйте <a href="../../notices/">уведомления о сторонних компонентах</a>. К рыночным данным каждого поставщика применяются его условия использования.

Для построения графиков используется <a href="https://www.tradingview.com/lightweight-charts/">Lightweight Charts™ by TradingView</a>. XA Charts не зависит от TradingView.

<a name="languages"></a>

## 74 Языки

<p align="center" dir="ltr"><a href="af.md" lang="af" dir="auto">Afrikaans</a> · <a href="az.md" lang="az" dir="auto">Azərbaycanca</a> · <a href="id.md" lang="id" dir="auto">Bahasa Indonesia</a> · <a href="ms.md" lang="ms" dir="auto">Bahasa Melayu</a> · <a href="bs.md" lang="bs" dir="auto">Bosanski</a> · <a href="ca.md" lang="ca" dir="auto">Català</a> · <a href="cs.md" lang="cs" dir="auto">Čeština</a> · <a href="da.md" lang="da" dir="auto">Dansk</a> · <a href="de.md" lang="de" dir="auto">Deutsch</a> · <a href="et.md" lang="et" dir="auto">Eesti</a></p>

<p align="center" dir="ltr"><a href="../../README.md" lang="en" dir="auto">English</a> · <a href="es.md" lang="es" dir="auto">Español</a> · <a href="eu.md" lang="eu" dir="auto">Euskara</a> · <a href="fil.md" lang="fil" dir="auto">Filipino</a> · <a href="fr.md" lang="fr" dir="auto">Français</a> · <a href="ga.md" lang="ga" dir="auto">Gaeilge</a> · <a href="ha.md" lang="ha" dir="auto">Hausa</a> · <a href="hr.md" lang="hr" dir="auto">Hrvatski</a> · <a href="ig.md" lang="ig" dir="auto">Igbo</a> · <a href="is.md" lang="is" dir="auto">Íslenska</a></p>

<p align="center" dir="ltr"><a href="it.md" lang="it" dir="auto">Italiano</a> · <a href="sw.md" lang="sw" dir="auto">Kiswahili</a> · <a href="ku.md" lang="ku" dir="auto">Kurdî</a> · <a href="lv.md" lang="lv" dir="auto">Latviešu</a> · <a href="lt.md" lang="lt" dir="auto">Lietuvių</a> · <a href="hu.md" lang="hu" dir="auto">Magyar</a> · <a href="nl.md" lang="nl" dir="auto">Nederlands</a> · <a href="nb.md" lang="nb" dir="auto">Norsk bokmål</a> · <a href="pl.md" lang="pl" dir="auto">Polski</a> · <a href="pt-BR.md" lang="pt-BR" dir="auto">Português (Brasil)</a></p>

<p align="center" dir="ltr"><a href="pt-PT.md" lang="pt-PT" dir="auto">Português (Portugal)</a> · <a href="ro.md" lang="ro" dir="auto">Română</a> · <a href="sq.md" lang="sq" dir="auto">Shqip</a> · <a href="sk.md" lang="sk" dir="auto">Slovenčina</a> · <a href="sl.md" lang="sl" dir="auto">Slovenščina</a> · <a href="fi.md" lang="fi" dir="auto">Suomi</a> · <a href="sv.md" lang="sv" dir="auto">Svenska</a> · <a href="vi.md" lang="vi" dir="auto">Tiếng Việt</a> · <a href="tr.md" lang="tr" dir="auto">Türkçe</a> · <a href="el.md" lang="el" dir="auto">Ελληνικά</a></p>

<p align="center" dir="ltr"><a href="be.md" lang="be" dir="auto">Беларуская</a> · <a href="bg.md" lang="bg" dir="auto">Български</a> · <a href="mk.md" lang="mk" dir="auto">Македонски</a> · <a href="mn.md" lang="mn" dir="auto">Монгол</a> · <a href="ru.md" lang="ru" dir="auto">Русский</a> · <a href="sr.md" lang="sr" dir="auto">Српски</a> · <a href="uk.md" lang="uk" dir="auto">Українська</a> · <a href="kk.md" lang="kk" dir="auto">Қазақша</a> · <a href="hy.md" lang="hy" dir="auto">Հայերեն</a> · <a href="he.md" lang="he" dir="auto">עברית</a></p>

<p align="center" dir="ltr"><a href="ur.md" lang="ur" dir="auto">اردو</a> · <a href="ar.md" lang="ar" dir="auto">العربية</a> · <a href="fa.md" lang="fa" dir="auto">فارسی</a> · <a href="ps.md" lang="ps" dir="auto">پښتو</a> · <a href="ne.md" lang="ne" dir="auto">नेपाली</a> · <a href="mr.md" lang="mr" dir="auto">मराठी</a> · <a href="hi.md" lang="hi" dir="auto">हिन्दी</a> · <a href="bn.md" lang="bn" dir="auto">বাংলা</a> · <a href="pa.md" lang="pa" dir="auto">ਪੰਜਾਬੀ</a> · <a href="gu.md" lang="gu" dir="auto">ગુજરાતી</a></p>

<p align="center" dir="ltr"><a href="ta.md" lang="ta" dir="auto">தமிழ்</a> · <a href="te.md" lang="te" dir="auto">తెలుగు</a> · <a href="kn.md" lang="kn" dir="auto">ಕನ್ನಡ</a> · <a href="ml.md" lang="ml" dir="auto">മലയാളം</a> · <a href="th.md" lang="th" dir="auto">ไทย</a> · <a href="lo.md" lang="lo" dir="auto">ລາວ</a> · <a href="my.md" lang="my" dir="auto">မြန်မာ</a> · <a href="ka.md" lang="ka" dir="auto">ქართული</a> · <a href="ko.md" lang="ko" dir="auto">한국어</a> · <a href="am.md" lang="am" dir="auto">አማርኛ</a></p>

<p align="center" dir="ltr"><a href="km.md" lang="km" dir="auto">ខ្មែរ</a> · <a href="ja.md" lang="ja" dir="auto">日本語</a> · <a href="zh-Hans.md" lang="zh-Hans" dir="auto">简体中文</a> · <a href="zh-Hant.md" lang="zh-Hant" dir="auto">繁體中文</a></p>
