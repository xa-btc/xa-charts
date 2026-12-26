<h1 align="center"><img src="../../src/public/xa.png" alt="" width="42" height="42" align="absmiddle"> XA Charts</h1>

<p align="center"><strong>Безплатні графіки криптовалют і цінові сповіщення для Windows</strong><br>Порівнюйте ціни на різних біржах у реальному часі, аналізуйте чотири графіки поруч і налаштовуйте сповіщення, які працюватимуть навіть після закриття вкладки браузера.</p>

<p align="center"><a href="#market-data"><kbd>Потрібні ключі API · Ні</kbd></a> &nbsp; <a href="#market-data"><kbd>Потрібна реєстрація на біржі · Ні</kbd></a> &nbsp; <a href="#market-data"><kbd>Телеметрія застосунку · Немає</kbd></a> &nbsp; <a href="#license"><kbd>Вартість · Безплатно</kbd></a></p>

<p align="center"><a href="https://xacharts.com/">xacharts.com</a> · <a href="https://github.com/xa-btc/xa-charts/releases/latest"><kbd>↓ Завантажити для Windows x64</kbd></a> · <a href="#get-started">Налаштування</a> · <a href="#build-the-four-chart-view">Покрокова інструкція</a> · <a href="#set-a-price-alert">Цінові сповіщення</a> · <a href="#known-issues">Відомі проблеми</a> · <a href="#build-from-source">Збирання з вихідного коду</a> · <a href="../../CHANGELOG.md">Історія змін</a> · <a href="#languages">74 Мови</a> · <a href="../../README.md">English</a></p>

<p align="center"><a href="../../docs/workspace.png"><img src="../../docs/workspace.png" alt="Чотири годинні свічкові графіки BTC, ETH, SOL і HYPE поруч зі списком спостереження Coinbase"></a></p>

<p align="center"><em>На знімку екрана показано особисту бібліотеку з 2 519 індикаторами. До пакета для Windows входять <a href="../../Indicators/XA/">69 індикаторів XA</a>.</em></p>

## Що ще можна спробувати

| Графік | Індикатори | Ринки |
| :--- | :--- | :--- |
| Розкладки графіка (57) · 1×1 – 8×8 | <a href="../../Indicators/XA/">69 індикаторів XA</a> | Порівняти біржі |
| Малювання | Профіль обсягу | Сповіщення про ціну |
| Перемотування | Редактор Pine | Паперова торгівля |

- На графіку з ціною в доларах США виберіть <strong>Порівняти біржі</strong>, щоб порівняти ціни того самого активу на різних біржах.
- Додайте смуги Боллінджера з розділу <strong>Індикатори</strong> або перегляньте код скрипту в розділі <strong>Редактор Pine</strong>. Сумісність із Pine залежить від скрипту.
- Потренуйтеся в браузері в режимі <strong>Паперова торгівля</strong>. Навчальні заявки ніколи не надходять до брокера.

<strong>Копіювати .pine</strong> → <strong>Indicators/</strong> → <strong>Індикатори</strong> → <strong>Оновити</strong>

<a name="get-started"></a>

## Початок роботи у Windows x64

Завантажте інсталятор або ZIP-архів із портативною версією з розділу <a href="https://github.com/xa-btc/xa-charts/releases/latest">Завантажити для Windows</a>, якщо вони доступні, або <a href="#build-from-source">зберіть застосунок із вихідного коду</a>. Пакети для Windows не мають цифрового підпису. Перш ніж відкривати файл, звірте його контрольну суму зі значенням у <code>SHA256SUMS.txt</code>.

Обидва пакети для Windows містять Node.js. Встановлювати його окремо не потрібно.

1. Запустіть інсталятор або розпакуйте ZIP-архів у папку з правом запису. Зберігайте <code>XA Charts.exe</code> разом із допоміжними файлами.
2. Запустіть <code>XA Charts.exe</code> один раз. Перегляньте налаштування в розділі <strong>Джерела даних</strong>. Якщо браузер не відкриється автоматично, виберіть <strong>Відкрити графік</strong>. Стандартний локальний порт — <code>4337</code>.
3. Відкрийте <strong>Список спостереження</strong> і виберіть біржу та торгову пару, наприклад <code>BTC-USD</code> на Coinbase.

Уже користуєтеся XA Charts? <a href="../../packaging/README.md#upgrade-a-workspace">Створіть резервну копію робочого простору</a>, перш ніж замінювати будь-які файли.

<a name="build-the-four-chart-view"></a>

## Як відтворити вигляд із чотирма графіками

Ціна біткоїна змінилася раніше за ціну ефіру? Вирівняйте свічки за часом, щоб побачити, яка ціна змінилася першою.

1. У розділі <strong>Розкладка графіка</strong> виберіть <code>2×2</code>. Залиште всі чотири графіки в одній групі.
2. У розділі <strong>Синхронізація в макеті</strong> увімкніть <strong>Інтервал</strong>, <strong>Діапазон дат</strong> і <strong>Хрестик</strong>. Залиште параметр <strong>Символ</strong> вимкненим, щоб на кожному графіку збереглася своя пара.
3. По черзі активуйте графіки й виберіть для них <code>BTC-USD</code>, <code>ETH-USD</code>, <code>SOL-USD</code> і <code>HYPE-USD</code> зі списку спостереження Coinbase. Кожну з цих пар можна замінити будь-якою іншою доступною парою.
4. Виберіть <code>1h</code> і переміщуйте перехрестя, щоб порівняти ціни в той самий момент на всіх чотирьох графіках. Щоб зберегти зображення, виберіть <strong>Зробити скріншот</strong> → <strong>Зберегти макет PNG</strong>.

Інтервал синхронізує тривалість свічок, а діапазон дат — масштаб за часом.

<a name="set-a-price-alert"></a>

### Як налаштувати цінове сповіщення

1. На активному графіку виберіть <strong>+ Повідомлення</strong>. Для параметра <strong>Умова</strong> виберіть <strong>ціна перетинає рівень</strong>, введіть ціну й для параметра <strong>Доставка</strong> виберіть <strong>Тільки журнал сповіщень</strong>.
2. Виберіть <strong>Створити сповіщення</strong>. Коли ціна перетне заданий рівень, перевірте запис у розділі <strong>Журнал сповіщень</strong>.

Залиште настільний застосунок запущеним і не давайте комп’ютеру переходити в режим сну. Для звукових сигналів і спливних сповіщень вкладка браузера має бути відкритою. Через перебої в надходженні даних у журналі сповіщень можуть з’явитися прогалини.

<a name="market-data"></a>

## Ринкові дані й конфіденційність

Для оновлення графіків у реальному часі застосунок використовує загальнодоступні API бірж. Стежити за цінами можна без облікового запису й ключа API. У розділі <strong>Джерела даних</strong> виберіть, до яких джерел даних дозволено підключатися.

XA Charts не надсилає статистику використання. Постачальники даних бачать запити на ринкові дані. Додаткові інтеграції можуть потребувати облікових даних і надсилати сповіщення вибраними вами каналами.

<a name="known-issues"></a>

## Відомі проблеми

Деякі біржі блокують запити за країною IP-адреси. Можливі й перебої в роботі сервісу. Використовуйте VPN лише тоді, коли це дозволяють місцеві закони та умови біржі.

1. <strong>XA Charts.exe</strong> → <strong>Джерела даних</strong> · <strong>◉ Статус потоку</strong> → <strong>Джерела даних</strong>
2. <strong>Ринки</strong> → <strong>Пошук сайту або потоку</strong> → `Coinbase`
3. Біржа → **Вимкнути**

Графіки та сповіщення перестануть отримувати дані з вимкненого джерела. ↩ Джерела даних → Вимкнено → Біржа → **Увімкнути**

Це рання версія. Можуть залишатися невиправлені або ще не виявлені помилки.

<a name="build-from-source"></a>

## Збирання з вихідного коду

У Windows x64 використовуйте чисту копію вихідного коду окремо від усіх запущених екземплярів застосунку. Установіть Node.js 26.15.1+ із npm, Python 3.12+, стабільну версію Rust із MSVC та Visual Studio Build Tools із компонентами C++ і Windows SDK. Виконайте ці команди в PowerShell із папки проєкту.

```powershell
npm ci
npm test
python -B scripts/build.py --no-pause
& '.\XA Charts.exe'
```

Перед заміною виконуваного файлу <a href="../../scripts/build.py">скрипт збирання</a> перевіряє залежності, архітектуру й версію. Якщо в кеші є зафіксовані версії залежностей Rust, додайте <code>--offline</code>.

Для обчислень Pine у межах свічки <code>npm run setup:intrabar</code> перевіряє середовище виконання робочого процесу й за потреби завантажує перевірену копію. До складу <a href="../../packaging/README.md">пакетів для Windows</a> це середовище вже входить.

## Як захистити робочий простір

Експортуйте макети з браузера, закрийте настільний застосунок і збережіть <code>data/</code> та <code>Indicators/</code> в одній резервній копії. Під час відновлення використовуйте той самий профіль браузера, те саме ім’я хоста й той самий порт. Портативна версія також використовує сховище браузера.

У звіті про помилку вкажіть версію, <code>buildId</code> за наявності, кроки для відтворення помилки, очікуваний і фактичний результати. Видаліть зі знімків екрана й журналів приватні дані, токени та скрипти. Ніколи не додавайте базу даних або папку встановлення.

<a name="license"></a>

## Ліцензія та подяки

XA Charts поширюється за ліцензією <a href="../../LICENSE">AGPL-3.0-or-later</a>. Поширюйте двійкові файли разом із відповідним вихідним кодом і зберігайте <a href="../../notices/">повідомлення про сторонні компоненти</a>. На ринкові дані кожного постачальника поширюються його умови використання.

Для побудови графіків використовується <a href="https://www.tradingview.com/lightweight-charts/">Lightweight Charts™ by TradingView</a>. XA Charts не залежить від TradingView.

<a name="languages"></a>

## 74 Мови

<p align="center" dir="ltr"><a href="af.md" lang="af" dir="auto">Afrikaans</a> · <a href="az.md" lang="az" dir="auto">Azərbaycanca</a> · <a href="id.md" lang="id" dir="auto">Bahasa Indonesia</a> · <a href="ms.md" lang="ms" dir="auto">Bahasa Melayu</a> · <a href="bs.md" lang="bs" dir="auto">Bosanski</a> · <a href="ca.md" lang="ca" dir="auto">Català</a> · <a href="cs.md" lang="cs" dir="auto">Čeština</a> · <a href="da.md" lang="da" dir="auto">Dansk</a> · <a href="de.md" lang="de" dir="auto">Deutsch</a> · <a href="et.md" lang="et" dir="auto">Eesti</a></p>

<p align="center" dir="ltr"><a href="../../README.md" lang="en" dir="auto">English</a> · <a href="es.md" lang="es" dir="auto">Español</a> · <a href="eu.md" lang="eu" dir="auto">Euskara</a> · <a href="fil.md" lang="fil" dir="auto">Filipino</a> · <a href="fr.md" lang="fr" dir="auto">Français</a> · <a href="ga.md" lang="ga" dir="auto">Gaeilge</a> · <a href="ha.md" lang="ha" dir="auto">Hausa</a> · <a href="hr.md" lang="hr" dir="auto">Hrvatski</a> · <a href="ig.md" lang="ig" dir="auto">Igbo</a> · <a href="is.md" lang="is" dir="auto">Íslenska</a></p>

<p align="center" dir="ltr"><a href="it.md" lang="it" dir="auto">Italiano</a> · <a href="sw.md" lang="sw" dir="auto">Kiswahili</a> · <a href="ku.md" lang="ku" dir="auto">Kurdî</a> · <a href="lv.md" lang="lv" dir="auto">Latviešu</a> · <a href="lt.md" lang="lt" dir="auto">Lietuvių</a> · <a href="hu.md" lang="hu" dir="auto">Magyar</a> · <a href="nl.md" lang="nl" dir="auto">Nederlands</a> · <a href="nb.md" lang="nb" dir="auto">Norsk bokmål</a> · <a href="pl.md" lang="pl" dir="auto">Polski</a> · <a href="pt-BR.md" lang="pt-BR" dir="auto">Português (Brasil)</a></p>

<p align="center" dir="ltr"><a href="pt-PT.md" lang="pt-PT" dir="auto">Português (Portugal)</a> · <a href="ro.md" lang="ro" dir="auto">Română</a> · <a href="sq.md" lang="sq" dir="auto">Shqip</a> · <a href="sk.md" lang="sk" dir="auto">Slovenčina</a> · <a href="sl.md" lang="sl" dir="auto">Slovenščina</a> · <a href="fi.md" lang="fi" dir="auto">Suomi</a> · <a href="sv.md" lang="sv" dir="auto">Svenska</a> · <a href="vi.md" lang="vi" dir="auto">Tiếng Việt</a> · <a href="tr.md" lang="tr" dir="auto">Türkçe</a> · <a href="el.md" lang="el" dir="auto">Ελληνικά</a></p>

<p align="center" dir="ltr"><a href="be.md" lang="be" dir="auto">Беларуская</a> · <a href="bg.md" lang="bg" dir="auto">Български</a> · <a href="mk.md" lang="mk" dir="auto">Македонски</a> · <a href="mn.md" lang="mn" dir="auto">Монгол</a> · <a href="ru.md" lang="ru" dir="auto">Русский</a> · <a href="sr.md" lang="sr" dir="auto">Српски</a> · <a href="uk.md" lang="uk" dir="auto">Українська</a> · <a href="kk.md" lang="kk" dir="auto">Қазақша</a> · <a href="hy.md" lang="hy" dir="auto">Հայերեն</a> · <a href="he.md" lang="he" dir="auto">עברית</a></p>

<p align="center" dir="ltr"><a href="ur.md" lang="ur" dir="auto">اردو</a> · <a href="ar.md" lang="ar" dir="auto">العربية</a> · <a href="fa.md" lang="fa" dir="auto">فارسی</a> · <a href="ps.md" lang="ps" dir="auto">پښتو</a> · <a href="ne.md" lang="ne" dir="auto">नेपाली</a> · <a href="mr.md" lang="mr" dir="auto">मराठी</a> · <a href="hi.md" lang="hi" dir="auto">हिन्दी</a> · <a href="bn.md" lang="bn" dir="auto">বাংলা</a> · <a href="pa.md" lang="pa" dir="auto">ਪੰਜਾਬੀ</a> · <a href="gu.md" lang="gu" dir="auto">ગુજરાતી</a></p>

<p align="center" dir="ltr"><a href="ta.md" lang="ta" dir="auto">தமிழ்</a> · <a href="te.md" lang="te" dir="auto">తెలుగు</a> · <a href="kn.md" lang="kn" dir="auto">ಕನ್ನಡ</a> · <a href="ml.md" lang="ml" dir="auto">മലയാളം</a> · <a href="th.md" lang="th" dir="auto">ไทย</a> · <a href="lo.md" lang="lo" dir="auto">ລາວ</a> · <a href="my.md" lang="my" dir="auto">မြန်မာ</a> · <a href="ka.md" lang="ka" dir="auto">ქართული</a> · <a href="ko.md" lang="ko" dir="auto">한국어</a> · <a href="am.md" lang="am" dir="auto">አማርኛ</a></p>

<p align="center" dir="ltr"><a href="km.md" lang="km" dir="auto">ខ្មែរ</a> · <a href="ja.md" lang="ja" dir="auto">日本語</a> · <a href="zh-Hans.md" lang="zh-Hans" dir="auto">简体中文</a> · <a href="zh-Hant.md" lang="zh-Hant" dir="auto">繁體中文</a></p>
