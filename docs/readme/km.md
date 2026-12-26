<h1 align="center"><img src="../../src/public/xa.png" alt="" width="42" height="42" align="absmiddle"> XA Charts</h1>

<p align="center"><strong>ក្រាហ្វតម្លៃរូបិយបណ្ណគ្រីបតូ និងការជូនដំណឹងអំពីតម្លៃដោយឥតគិតថ្លៃសម្រាប់ Windows</strong><br>ប្រៀបធៀបតម្លៃតាមពេលជាក់ស្តែងនៅលើទីផ្សារជួញដូរផ្សេងៗ ពិនិត្យក្រាហ្វបួនទន្ទឹមគ្នា និងកំណត់ការជូនដំណឹងដែលនៅតែដំណើរការបន្ទាប់ពីអ្នកបិទផ្ទាំងកម្មវិធីរុករក។</p>

<p align="center"><a href="#market-data"><kbd>ត្រូវការសោ API · ទេ</kbd></a> &nbsp; <a href="#market-data"><kbd>ត្រូវចុះឈ្មោះនៅទីផ្សារជួញដូរ · ទេ</kbd></a> &nbsp; <a href="#market-data"><kbd>ការបញ្ជូនទិន្នន័យប្រើប្រាស់កម្មវិធី · គ្មាន</kbd></a> &nbsp; <a href="#license"><kbd>តម្លៃ · ឥតគិតថ្លៃ</kbd></a></p>

<p align="center"><a href="https://xacharts.com/">xacharts.com</a> · <a href="https://github.com/xa-btc/xa-charts/releases/latest"><kbd>↓ ទាញយកសម្រាប់ Windows x64</kbd></a> · <a href="#get-started">ការដំឡើង</a> · <a href="#build-the-four-chart-view">ការណែនាំជាជំហានៗ</a> · <a href="#set-a-price-alert">ការជូនដំណឹងអំពីតម្លៃ</a> · <a href="#known-issues">បញ្ហាដែលបានដឹង</a> · <a href="#build-from-source">បង្កើតកម្មវិធីពីកូដប្រភព</a> · <a href="../../CHANGELOG.md">កំណត់ត្រាការផ្លាស់ប្តូរ</a> · <a href="#languages">74 ភាសា</a> · <a href="../../README.md">English</a></p>

<p align="center"><a href="../../docs/workspace.png"><img src="../../docs/workspace.png" alt="ក្រាហ្វទៀនរយៈពេលមួយម៉ោងចំនួនបួនសម្រាប់ BTC, ETH, SOL និង HYPE នៅក្បែរបញ្ជីតាមដានរបស់ Coinbase"></a></p>

<p align="center"><em>រូបថតអេក្រង់នេះបង្ហាញបណ្ណាល័យផ្ទាល់ខ្លួនដែលមានសូចនាករចំនួន ២,៥១៩។ កញ្ចប់សម្រាប់ Windows រួមមាន <a href="../../Indicators/XA/">សូចនាករ XA ចំនួន ៦៩</a>។</em></p>

## មុខងារផ្សេងទៀតដែលអ្នកអាចសាកល្បង

| គំនូសតាង | សូចនាករ | ទីផ្សារ |
| :--- | :--- | :--- |
| ការរៀបចំក្រាហ្វិក (57) · 1×1 – 8×8 | <a href="../../Indicators/XA/">សូចនាករ XA ចំនួន ៦៩</a> | ប្រៀបធៀបទីផ្សារ |
| ការរៀបចំ | ទម្រង់ទំហំជួញដូរ | ការជូនដំណឹងអំពីតម្លៃនានា |
| ការចាប់ផ្តើមឡើងវិញ | កម្មវិធីកែសម្រួល Pine | ការទូទាត់ដោយគ្មានប្រាក់ |

- នៅលើក្រាហ្វគិតជា USD សូមជ្រើសរើស <strong>ប្រៀបធៀបទីផ្សារ</strong> ដើម្បីពិនិត្យតម្លៃទ្រព្យសកម្មតែមួយនៅលើទីផ្សារជួញដូរផ្សេងៗ។
- បន្ថែម Bollinger Bands ពី <strong>សូចនាករ</strong> ឬពិនិត្យស្គ្រីបក្នុង <strong>កម្មវិធីកែសម្រួល Pine</strong>។ កម្រិតនៃភាពឆបគ្នាជាមួយ Pine អាស្រ័យលើស្គ្រីបនីមួយៗ។
- ហាត់ជួញដូរដោយប្រើ <strong>ការទូទាត់ដោយគ្មានប្រាក់</strong> ក្នុងកម្មវិធីរុករករបស់អ្នក។ បញ្ជាទិញលក់សាកល្បងមិនត្រូវបានផ្ញើទៅឈ្មួញកណ្តាលឡើយ។

<strong>ចម្លង .pine</strong> → <strong>Indicators/</strong> → <strong>សូចនាករ</strong> → <strong>ធ្វើឡើងវិញ</strong>

<a name="get-started"></a>

## ចាប់ផ្តើមប្រើនៅលើ Windows x64

ជ្រើសរើសកម្មវិធីដំឡើង ឬឯកសារ ZIP ដែលអាចប្រើដោយមិនបាច់ដំឡើងពី <a href="https://github.com/xa-btc/xa-charts/releases/latest">ទាញយកសម្រាប់ Windows</a> ប្រសិនបើមាន ឬ <a href="#build-from-source">បង្កើតកម្មវិធីពីកូដប្រភព</a>។ កញ្ចប់សម្រាប់ Windows គ្មានហត្ថលេខាឌីជីថលទេ។ ផ្ទៀងផ្ទាត់ឯកសារជាមួយ <code>SHA256SUMS.txt</code> មុនពេលបើក។

កញ្ចប់ទាំងពីរសម្រាប់ Windows មាន Node.js ស្រាប់។ អ្នកមិនចាំបាច់ដំឡើងវាដាច់ដោយឡែកទេ។

1. ដំណើរការកម្មវិធីដំឡើង ឬពន្លាឯកសារ ZIP ទៅក្នុងថតដែលអ្នកមានសិទ្ធិសរសេរចូល។ ទុក <code>XA Charts.exe</code> នៅជាមួយឯកសារជំនួយរបស់វា។
2. បើក <code>XA Charts.exe</code> ម្តង។ ពិនិត្យ <strong>ប្រភពទិន្នន័យ</strong> រួចជ្រើសរើស <strong>បើកចារត</strong> ប្រសិនបើកម្មវិធីរុករកមិនបើកដោយស្វ័យប្រវត្តិ។ ច្រកមូលដ្ឋានលំនាំដើមគឺ <code>4337</code>។
3. បើក <strong>បញ្ជីតាមដាន</strong> ហើយជ្រើសរើសទីផ្សារជួញដូរ និងគូជួញដូរ ឧទាហរណ៍ <code>BTC-USD</code> នៅលើ Coinbase។

កំពុងប្រើ XA Charts រួចហើយឬ? សូម <a href="../../packaging/README.md#upgrade-a-workspace">បម្រុងទុកកន្លែងធ្វើការរបស់អ្នក</a> មុនពេលជំនួសឯកសារណាមួយ។

<a name="build-the-four-chart-view"></a>

## រៀបចំទិដ្ឋភាពដែលមានក្រាហ្វបួនដូចក្នុងរូប

តើតម្លៃ Bitcoin ប្រែប្រួលមុន Ether ឬ? តម្រឹមទៀននៃក្រាហ្វទាំងពីរតាមពេលវេលា ដើម្បីមើលថាតម្លៃមួយណាប្រែប្រួលមុន។

1. ក្នុង <strong>ប្លង់គំនូសតាង</strong> សូមជ្រើសរើស <code>2×2</code>។ ទុកក្រាហ្វទាំងបួនក្នុងក្រុមតែមួយ។
2. នៅក្រោម <strong>ស៊ីនក្នុងការរៀបចំ</strong> សូមបើក <strong>ចន្លោះពេល</strong>, <strong>ចន្លោះកាលបរិច្ឆេទ</strong> និង <strong>ក្រាហ្វិក</strong>។ ទុក <strong>និមិត្តសញ្ញា</strong> ឱ្យនៅបិទ ដើម្បីឱ្យក្រាហ្វនីមួយៗរក្សាគូជួញដូររបស់ខ្លួន។
3. ជ្រើសរើសក្រាហ្វម្តងមួយៗ រួចជ្រើសរើស <code>BTC-USD</code>, <code>ETH-USD</code>, <code>SOL-USD</code> និង <code>HYPE-USD</code> តាមលំដាប់ពីបញ្ជីតាមដានរបស់ Coinbase។ អ្នកអាចប្រើគូជួញដូរផ្សេងទៀតដែលមានជំនួសបាន។
4. ជ្រើសរើស <code>1h</code> ហើយផ្លាស់ទីទ្រនិចរាងឈើឆ្កាង ដើម្បីប្រៀបធៀបតម្លៃនៅពេលតែមួយលើក្រាហ្វទាំងបួន។ ដើម្បីរក្សាទុកជារូបភាព សូមជ្រើសរើស <strong>យករូបភាព</strong> → <strong>រក្សាទុករចនាបថ PNG</strong>។

ចន្លោះពេលធ្វើឱ្យរយៈពេលនៃទៀនដូចគ្នា។ ចន្លោះកាលបរិច្ឆេទធ្វើឱ្យកម្រិតពង្រីកដូចគ្នា។

<a name="set-a-price-alert"></a>

### កំណត់ការជូនដំណឹងអំពីតម្លៃ

1. នៅលើក្រាហ្វដែលកំពុងប្រើ សូមជ្រើសរើស <strong>+ ប្រតិបត្តិការ</strong>។ កំណត់ <strong>លក្ខខណ្ឌ</strong> ជា <strong>តម្លៃឆ្លងកាត់</strong> បញ្ចូលតម្លៃ រួចកំណត់ <strong>ការដឹកជញ្ជូន</strong> ជា <strong>តែប្រវត្តិការប្រកាស</strong>។
2. ជ្រើសរើស <strong>បង្កើតការប្រកាស</strong>។ នៅពេលតម្លៃឆ្លងកាត់កម្រិតដែលអ្នកបានកំណត់ សូមពិនិត្យមើលក្នុង <strong>កំណត់ហេតុជូនដំណឹង</strong>។

ទុកកម្មវិធីលើកុំព្យូទ័រឱ្យដំណើរការ និងកុំឱ្យកុំព្យូទ័រចូលរបៀបគេង។ ដើម្បីឮសំឡេង និងឃើញសារលេចឡើង អ្នកត្រូវទុកផ្ទាំងកម្មវិធីរុករកឱ្យបើក។ ប្រសិនបើការផ្គត់ផ្គង់ទិន្នន័យដាច់ កំណត់ត្រាការជូនដំណឹងអាចខ្វះទិន្នន័យមួយចំនួន។

<a name="market-data"></a>

## ទិន្នន័យទីផ្សារ និងឯកជនភាព

ក្រាហ្វតាមពេលជាក់ស្តែងប្រើ API សាធារណៈរបស់ទីផ្សារជួញដូរ។ អ្នកអាចតាមដានតម្លៃដោយមិនចាំបាច់មានគណនី ឬសោ API។ ក្នុង <strong>ប្រភពទិន្នន័យ</strong> សូមជ្រើសរើសប្រភពទិន្នន័យដែលអ្នកអនុញ្ញាតឱ្យភ្ជាប់។

XA Charts មិនផ្ញើទិន្នន័យវិភាគការប្រើប្រាស់ឡើយ។ អ្នកផ្តល់ទិន្នន័យអាចឃើញសំណើសុំទិន្នន័យទីផ្សារ។ សេវាដែលអ្នកជ្រើសរើសភ្ជាប់បន្ថែមអាចត្រូវការព័ត៌មានចូលគណនី និងផ្ញើការជូនដំណឹងទៅកាន់គោលដៅដែលអ្នកជ្រើសរើស។

<a name="known-issues"></a>

## បញ្ហាដែលបានដឹង

ទីផ្សារប្តូរប្រាក់ខ្លះរារាំងសំណើតាមប្រទេសនៃអាសយដ្ឋាន IP។ សេវាក៏អាចផ្អាកដែរ។ ប្រើ VPN តែនៅពេលច្បាប់ក្នុងតំបន់ និងលក្ខខណ្ឌទីផ្សារអនុញ្ញាត។

1. <strong>XA Charts.exe</strong> → <strong>ប្រភពទិន្នន័យ</strong> · <strong>◉ ស្ថានភាពអាហារូបត្ថម្ភ</strong> → <strong>ប្រភពទិន្នន័យ</strong>
2. <strong>ទីផ្សារ</strong> → <strong>ស្វែងរកទីតាំង ឬហេដ្ឋារចនាសម្ព័ន្ធ</strong> → `Coinbase`
3. ទីផ្សារប្តូរ → **បិទ**

គំនូសតាង និងការជូនដំណឹងនឹងលែងទទួលទិន្នន័យពីប្រភពដែលបានបិទ។ ↩ ប្រភពទិន្នន័យ → បិទ → ទីផ្សារប្តូរ → **បើក**

នេះជាកំណែដំបូង។ អាចមានកំហុសដែលមិនទាន់បានកែ ឬរកឃើញ។

<a name="build-from-source"></a>

## បង្កើតកម្មវិធីពីកូដប្រភព

ប្រើច្បាប់ចម្លងកូដប្រភពថ្មីដែលមិនទាន់កែប្រែនៅលើ Windows x64 ដាច់ដោយឡែកពីកម្មវិធីដែលបានដំឡើង និងកំពុងដំណើរការ។ ដំឡើង Node.js 26.15.1+ ជាមួយ npm, Python 3.12+, Rust កំណែមានស្ថិរភាពជាមួយ MSVC និង Visual Studio Build Tools ជាមួយ C++ និង Windows SDK។ ដំណើរការពាក្យបញ្ជាទាំងនេះក្នុង PowerShell ពីថតគម្រោង។

```powershell
npm ci
npm test
python -B scripts/build.py --no-pause
& '.\XA Charts.exe'
```

<a href="../../scripts/build.py">ស្គ្រីបបង្កើតកម្មវិធី</a> ពិនិត្យសមាសភាគចាំបាច់ ស្ថាបត្យកម្មប្រព័ន្ធ និងកំណែ មុនពេលជំនួសឯកសារប្រតិបត្តិ។ បន្ថែម <code>--offline</code> ប្រសិនបើសមាសភាគ Rust តាមកំណែដែលបានកំណត់ទុកមាននៅក្នុងឃ្លាំងសម្ងាត់រួចហើយ។

សម្រាប់ការគណនា Pine ក្នុងអំឡុងពេលបង្កើតទៀននីមួយៗ <code>npm run setup:intrabar</code> ពិនិត្យបរិស្ថានដំណើរការរបស់កម្មវិធីជំនួយ ហើយទាញយកច្បាប់ចម្លងដែលបានផ្ទៀងផ្ទាត់ ប្រសិនបើចាំបាច់។ <a href="../../packaging/README.md">កញ្ចប់សម្រាប់ Windows</a> មានបរិស្ថាននេះរួចហើយ។

## ការពារកន្លែងធ្វើការរបស់អ្នក

នាំចេញប្លង់ពីកម្មវិធីរុករក បិទកម្មវិធីលើកុំព្យូទ័រ រួចបម្រុងទុក <code>data/</code> និង <code>Indicators/</code> ជាមួយគ្នា។ នៅពេលស្តារឡើងវិញ សូមប្រើកម្រងព័ត៌មានកម្មវិធីរុករក ឈ្មោះម៉ាស៊ីន និងច្រកដដែល។ កំណែដែលមិនបាច់ដំឡើងក៏ប្រើកន្លែងផ្ទុកទិន្នន័យរបស់កម្មវិធីរុករកដែរ។

នៅពេលរាយការណ៍កំហុស សូមបញ្ជាក់កំណែ <code>buildId</code> ប្រសិនបើមាន ជំហានដើម្បីបង្កឱ្យមានកំហុសដដែល លទ្ធផលដែលរំពឹងទុក និងលទ្ធផលជាក់ស្តែង។ លុបព័ត៌មានឯកជន ថូខិន និងស្គ្រីបចេញពីរូបថតអេក្រង់ និងកំណត់ត្រា។ កុំភ្ជាប់មូលដ្ឋានទិន្នន័យ ឬថតដំឡើងជាដាច់ខាត។

<a name="license"></a>

## អាជ្ញាបណ្ណ និងការទទួលស្គាល់ស្នាដៃ

XA Charts ស្ថិតក្រោមអាជ្ញាបណ្ណ <a href="../../LICENSE">AGPL-3.0-or-later</a>។ នៅពេលចែកចាយឯកសារប៊ីណារី សូមភ្ជាប់កូដប្រភពដែលត្រូវគ្នា និងរក្សា <a href="../../notices/">សេចក្តីជូនដំណឹងរបស់ភាគីទីបី</a>។ ទិន្នន័យទីផ្សាររបស់អ្នកផ្តល់សេវានីមួយៗស្ថិតក្រោមលក្ខខណ្ឌរបស់អ្នកផ្តល់សេវានោះ។

ក្រាហ្វប្រើ <a href="https://www.tradingview.com/lightweight-charts/">Lightweight Charts™ by TradingView</a>។ XA Charts ឯករាជ្យពី TradingView។

<a name="languages"></a>

## 74 ភាសា

<p align="center" dir="ltr"><a href="af.md" lang="af" dir="auto">Afrikaans</a> · <a href="az.md" lang="az" dir="auto">Azərbaycanca</a> · <a href="id.md" lang="id" dir="auto">Bahasa Indonesia</a> · <a href="ms.md" lang="ms" dir="auto">Bahasa Melayu</a> · <a href="bs.md" lang="bs" dir="auto">Bosanski</a> · <a href="ca.md" lang="ca" dir="auto">Català</a> · <a href="cs.md" lang="cs" dir="auto">Čeština</a> · <a href="da.md" lang="da" dir="auto">Dansk</a> · <a href="de.md" lang="de" dir="auto">Deutsch</a> · <a href="et.md" lang="et" dir="auto">Eesti</a></p>

<p align="center" dir="ltr"><a href="../../README.md" lang="en" dir="auto">English</a> · <a href="es.md" lang="es" dir="auto">Español</a> · <a href="eu.md" lang="eu" dir="auto">Euskara</a> · <a href="fil.md" lang="fil" dir="auto">Filipino</a> · <a href="fr.md" lang="fr" dir="auto">Français</a> · <a href="ga.md" lang="ga" dir="auto">Gaeilge</a> · <a href="ha.md" lang="ha" dir="auto">Hausa</a> · <a href="hr.md" lang="hr" dir="auto">Hrvatski</a> · <a href="ig.md" lang="ig" dir="auto">Igbo</a> · <a href="is.md" lang="is" dir="auto">Íslenska</a></p>

<p align="center" dir="ltr"><a href="it.md" lang="it" dir="auto">Italiano</a> · <a href="sw.md" lang="sw" dir="auto">Kiswahili</a> · <a href="ku.md" lang="ku" dir="auto">Kurdî</a> · <a href="lv.md" lang="lv" dir="auto">Latviešu</a> · <a href="lt.md" lang="lt" dir="auto">Lietuvių</a> · <a href="hu.md" lang="hu" dir="auto">Magyar</a> · <a href="nl.md" lang="nl" dir="auto">Nederlands</a> · <a href="nb.md" lang="nb" dir="auto">Norsk bokmål</a> · <a href="pl.md" lang="pl" dir="auto">Polski</a> · <a href="pt-BR.md" lang="pt-BR" dir="auto">Português (Brasil)</a></p>

<p align="center" dir="ltr"><a href="pt-PT.md" lang="pt-PT" dir="auto">Português (Portugal)</a> · <a href="ro.md" lang="ro" dir="auto">Română</a> · <a href="sq.md" lang="sq" dir="auto">Shqip</a> · <a href="sk.md" lang="sk" dir="auto">Slovenčina</a> · <a href="sl.md" lang="sl" dir="auto">Slovenščina</a> · <a href="fi.md" lang="fi" dir="auto">Suomi</a> · <a href="sv.md" lang="sv" dir="auto">Svenska</a> · <a href="vi.md" lang="vi" dir="auto">Tiếng Việt</a> · <a href="tr.md" lang="tr" dir="auto">Türkçe</a> · <a href="el.md" lang="el" dir="auto">Ελληνικά</a></p>

<p align="center" dir="ltr"><a href="be.md" lang="be" dir="auto">Беларуская</a> · <a href="bg.md" lang="bg" dir="auto">Български</a> · <a href="mk.md" lang="mk" dir="auto">Македонски</a> · <a href="mn.md" lang="mn" dir="auto">Монгол</a> · <a href="ru.md" lang="ru" dir="auto">Русский</a> · <a href="sr.md" lang="sr" dir="auto">Српски</a> · <a href="uk.md" lang="uk" dir="auto">Українська</a> · <a href="kk.md" lang="kk" dir="auto">Қазақша</a> · <a href="hy.md" lang="hy" dir="auto">Հայերեն</a> · <a href="he.md" lang="he" dir="auto">עברית</a></p>

<p align="center" dir="ltr"><a href="ur.md" lang="ur" dir="auto">اردو</a> · <a href="ar.md" lang="ar" dir="auto">العربية</a> · <a href="fa.md" lang="fa" dir="auto">فارسی</a> · <a href="ps.md" lang="ps" dir="auto">پښتو</a> · <a href="ne.md" lang="ne" dir="auto">नेपाली</a> · <a href="mr.md" lang="mr" dir="auto">मराठी</a> · <a href="hi.md" lang="hi" dir="auto">हिन्दी</a> · <a href="bn.md" lang="bn" dir="auto">বাংলা</a> · <a href="pa.md" lang="pa" dir="auto">ਪੰਜਾਬੀ</a> · <a href="gu.md" lang="gu" dir="auto">ગુજરાતી</a></p>

<p align="center" dir="ltr"><a href="ta.md" lang="ta" dir="auto">தமிழ்</a> · <a href="te.md" lang="te" dir="auto">తెలుగు</a> · <a href="kn.md" lang="kn" dir="auto">ಕನ್ನಡ</a> · <a href="ml.md" lang="ml" dir="auto">മലയാളം</a> · <a href="th.md" lang="th" dir="auto">ไทย</a> · <a href="lo.md" lang="lo" dir="auto">ລາວ</a> · <a href="my.md" lang="my" dir="auto">မြန်မာ</a> · <a href="ka.md" lang="ka" dir="auto">ქართული</a> · <a href="ko.md" lang="ko" dir="auto">한국어</a> · <a href="am.md" lang="am" dir="auto">አማርኛ</a></p>

<p align="center" dir="ltr"><a href="km.md" lang="km" dir="auto">ខ្មែរ</a> · <a href="ja.md" lang="ja" dir="auto">日本語</a> · <a href="zh-Hans.md" lang="zh-Hans" dir="auto">简体中文</a> · <a href="zh-Hant.md" lang="zh-Hant" dir="auto">繁體中文</a></p>
