<h1 align="center"><img src="../../src/public/xa.png" alt="" width="42" height="42" align="absmiddle"> XA Charts</h1>

<p align="center"><strong>Windows-এর জন্য বিনামূল্যে ক্রিপ্টো চার্ট ও দামের অ্যালার্ট</strong><br>বিভিন্ন এক্সচেঞ্জের সরাসরি দাম তুলনা করুন, পাশাপাশি চারটি চার্ট বিশ্লেষণ করুন আর এমন অ্যালার্ট সেট করুন যা ব্রাউজারের ট্যাব বন্ধ করার পরও কাজ করে।</p>

<p align="center"><a href="#market-data"><kbd>API কী লাগবে · না</kbd></a> &nbsp; <a href="#market-data"><kbd>এক্সচেঞ্জে নিবন্ধন লাগবে · না</kbd></a> &nbsp; <a href="#market-data"><kbd>অ্যাপের টেলিমেট্রি · নেই</kbd></a> &nbsp; <a href="#license"><kbd>খরচ · বিনামূল্যে</kbd></a></p>

<p align="center"><a href="https://xacharts.com/">xacharts.com</a> · <a href="https://github.com/xa-btc/xa-charts/releases/latest"><kbd>↓ Windows x64-এর জন্য ডাউনলোড</kbd></a> · <a href="#get-started">সেটআপ</a> · <a href="#build-the-four-chart-view">ধাপে ধাপে নির্দেশিকা</a> · <a href="#set-a-price-alert">দামের অ্যালার্ট</a> · <a href="#known-issues">পরিচিত সমস্যা</a> · <a href="#build-from-source">সোর্স থেকে বিল্ড করুন</a> · <a href="../../CHANGELOG.md">পরিবর্তনের তালিকা</a> · <a href="#languages">74 ভাষা</a> · <a href="../../README.md">English</a></p>

<p align="center"><a href="../../docs/workspace.png"><img src="../../docs/workspace.png" alt="Coinbase-এর ওয়াচলিস্টের পাশে BTC, ETH, SOL ও HYPE-এর চারটি ক্যান্ডেলস্টিক চার্ট। প্রতিটি ক্যান্ডেল এক ঘণ্টার।"></a></p>

<p align="center"><em>স্ক্রিনশটে একটি ব্যক্তিগত লাইব্রেরি দেখা যাচ্ছে, যেখানে ২,৫১৯টি ইন্ডিকেটর আছে। Windows প্যাকেজে রয়েছে <a href="../../Indicators/XA/">৬৯টি XA ইন্ডিকেটর</a>।</em></p>

## আরও যা করতে পারেন

| চার্ট | সূচক | মার্কেটস |
| :--- | :--- | :--- |
| চার্ট লেআউটস (57) · 1×1 – 8×8 | <a href="../../Indicators/XA/">৬৯টি XA ইন্ডিকেটর</a> | বিনিয়োগকারীর সাথে তুলনা করুন |
| ড্রয়িং | ভলিউম প্রোফাইল | দামের অ্যালার্টস |
| রিপ্লে | Pine সম্পাদক | পেপার ট্রেডিং |

- বিভিন্ন এক্সচেঞ্জে একই সম্পদের দাম দেখতে USD চার্টে <strong>বিনিয়োগকারীর সাথে তুলনা করুন</strong> বেছে নিন।
- <strong>সূচক</strong> থেকে বলিঞ্জার ব্যান্ড যোগ করুন অথবা <strong>Pine সম্পাদক</strong> খুলে কোনো স্ক্রিপ্ট পরীক্ষা করুন। Pine-এর সঙ্গে সামঞ্জস্য স্ক্রিপ্টভেদে ভিন্ন হয়।
- ব্রাউজারে <strong>পেপার ট্রেডিং</strong> ব্যবহার করে অনুশীলন করুন। অনুশীলনের অর্ডার কখনোই ব্রোকারের কাছে পাঠানো হয় না।

<strong>কপি .pine</strong> → <strong>Indicators/</strong> → <strong>সূচক</strong> → <strong>রিফ্রেশ</strong>

<a name="get-started"></a>

## Windows x64-এ শুরু করুন

ইনস্টলার বা পোর্টেবল ZIP পাওয়া গেলে <a href="https://github.com/xa-btc/xa-charts/releases/latest">Windows-এর জন্য ডাউনলোড</a> থেকে যেকোনো একটি বেছে নিন অথবা <a href="#build-from-source">সোর্স থেকে বিল্ড করুন</a>। Windows প্যাকেজগুলোতে ডিজিটাল স্বাক্ষর নেই। ফাইলটি খোলার আগে <code>SHA256SUMS.txt</code> থেকে সংশ্লিষ্ট চেকসাম মিলিয়ে দেখুন।

Windows-এর দুটি প্যাকেজেই Node.js রয়েছে। এটি আলাদা করে ইনস্টল করতে হবে না।

1. ইনস্টলার চালান অথবা যে ফোল্ডারে ফাইল লেখার অনুমতি আছে সেখানে ZIP ফাইলটি এক্সট্র্যাক্ট করুন। <code>XA Charts.exe</code> ও এর সহায়ক ফাইলগুলো একসঙ্গে রাখুন।
2. একবার <code>XA Charts.exe</code> চালান। <strong>ডেটা সোর্সগুলো</strong> দেখে নিন। তারপর ব্রাউজার নিজে থেকে না খুললে <strong>চার্ট খুলুন</strong> বেছে নিন। ডিফল্ট লোকাল পোর্ট হলো <code>4337</code>।
3. <strong>নজরদারি তালিকা</strong> খুলে একটি এক্সচেঞ্জ ও একটি ট্রেডিং পেয়ার বেছে নিন, যেমন Coinbase-এ <code>BTC-USD</code>।

আগে থেকেই XA Charts ব্যবহার করছেন? কোনো ফাইল প্রতিস্থাপন করার আগে <a href="../../packaging/README.md#upgrade-a-workspace">আপনার ওয়ার্কস্পেসের ব্যাকআপ নিন</a>।

<a name="build-the-four-chart-view"></a>

## ছবির মতো চারটি চার্ট সাজান

Ether-এর আগেই কি Bitcoin-এর দাম বদলেছিল? কোনটির দাম আগে বদলেছে তা দেখতে একই সময়ের ক্যান্ডেলগুলো মিলিয়ে দেখুন।

1. <strong>চার্ট লেআউট</strong> থেকে <code>2×2</code> বেছে নিন। চারটি চার্ট একই গ্রুপে রাখুন।
2. <strong>লেআউটে সিঙ্ক করুন</strong> বিভাগে <strong>সময়সীমা</strong>, <strong>তারিখের পরিসর</strong> ও <strong>ক্রসহাইর</strong> চালু করুন। প্রতিটি চার্টে আলাদা ট্রেডিং পেয়ার রাখতে <strong>সিম্বল</strong> বন্ধ রাখুন।
3. একে একে চারটি চার্ট নির্বাচন করে Coinbase-এর ওয়াচলিস্ট থেকে যথাক্রমে <code>BTC-USD</code>, <code>ETH-USD</code>, <code>SOL-USD</code> ও <code>HYPE-USD</code> বেছে নিন। এগুলোর বদলে তালিকার অন্য যেকোনো পেয়ার নিতে পারেন।
4. <code>1h</code> বেছে নিয়ে ক্রসহেয়ার সরিয়ে চারটি চার্টে একই মুহূর্তের দাম তুলনা করুন। ছবি সংরক্ষণ করতে <strong>একটি ছবি তৈরি করুন</strong> → <strong>লেআউট PNG সেভ করুন</strong> বেছে নিন।

ব্যবধান ক্যান্ডেলের সময়কাল মিলিয়ে রাখে। তারিখের পরিসর জুমের মাত্রা মিলিয়ে রাখে।

<a name="set-a-price-alert"></a>

### দামের অ্যালার্ট সেট করুন

1. সক্রিয় চার্টে <strong>+ সতর্কতা</strong> বেছে নিন। <strong>শর্ত</strong> থেকে <strong>দাম নির্ধারিত স্তর অতিক্রম করে</strong> বেছে নিয়ে একটি দাম লিখুন। তারপর <strong>ডেলিভারি</strong> থেকে <strong>অ্যালার্ট লগ মাত্র</strong> বেছে নিন।
2. <strong>অ্যালার্ট তৈরি করুন</strong> বেছে নিন। দাম আপনার নির্ধারিত মাত্রা অতিক্রম করলে <strong>সতর্কতার ইতিহাস</strong> দেখুন।

ডেস্কটপ অ্যাপ চালু রাখুন এবং কম্পিউটারকে স্লিপ মোডে যেতে দেবেন না। শব্দ শুনতে ও পপ-আপ দেখতে ব্রাউজারের ট্যাব খোলা রাখতে হবে। ফিডে সংযোগ বিচ্ছিন্ন হলে কিছু অ্যালার্ট লগে নথিভুক্ত না-ও হতে পারে।

<a name="market-data"></a>

## বাজারের তথ্য ও গোপনীয়তা

লাইভ চার্টের জন্য এক্সচেঞ্জগুলোর পাবলিক API ব্যবহার করা হয়। অ্যাকাউন্ট বা API কী ছাড়াই দামের ওপর নজর রাখতে পারেন। কোন কোন ফিডে সংযোগের অনুমতি দেবেন, তা <strong>ডেটা সোর্সগুলো</strong> থেকে বেছে নিন।

XA Charts অ্যাপের ব্যবহার সংক্রান্ত কোনো বিশ্লেষণমূলক তথ্য পাঠায় না। তথ্য সরবরাহকারীরা বাজারের তথ্যের জন্য পাঠানো অনুরোধগুলো দেখতে পান। ঐচ্ছিক ইন্টিগ্রেশনগুলোর জন্য লগইনের তথ্য লাগতে পারে এবং সেগুলো আপনার বেছে নেওয়া গন্তব্যে অ্যালার্ট পাঠাতে পারে।

<a name="known-issues"></a>

## পরিচিত সমস্যা

কিছু এক্সচেঞ্জ IP ঠিকানার দেশ অনুযায়ী অনুরোধ আটকে দেয়। পরিষেবা বিঘ্নিত হলেও ডেটা বন্ধ হতে পারে। স্থানীয় আইন ও এক্সচেঞ্জের শর্ত অনুমতি দিলেই VPN ব্যবহার করুন।

1. <strong>XA Charts.exe</strong> → <strong>ডেটা সোর্সগুলো</strong> · <strong>◉ ফিড অবস্থা</strong> → <strong>ডেটা সোর্সগুলো</strong>
2. <strong>মার্কেটস</strong> → <strong>সাইট বা ফিড অনুসন্ধান</strong> → `Coinbase`
3. এক্সচেঞ্জ → **বন্ধ করুন**

চার্ট ও সতর্কতা বন্ধ করা উৎস থেকে আর ডেটা পাবে না। ↩ ডেটা সোর্সগুলো → অফ → এক্সচেঞ্জ → **চালু করুন**

এটি প্রাথমিক সংস্করণ। কিছু ত্রুটি এখনও অমীমাংসিত বা অজানা থাকতে পারে।

<a name="build-from-source"></a>

## সোর্স থেকে বিল্ড করুন

Windows x64-এ সোর্স কোডের একটি নতুন, অপরিবর্তিত কপি চেক আউট করুন। চালু থাকা যেকোনো ইনস্টলেশন থেকে এটি আলাদা রাখুন। npm সহ Node.js 26.15.1+, Python 3.12+, MSVC সহ Rust-এর স্থিতিশীল সংস্করণ এবং C++ ও Windows SDK সহ Visual Studio Build Tools ইনস্টল করুন। প্রজেক্ট ফোল্ডার থেকে PowerShell-এ এই কমান্ডগুলো চালান।

```powershell
npm ci
npm test
python -B scripts/build.py --no-pause
& '.\XA Charts.exe'
```

এক্সিকিউটেবল ফাইলটি প্রতিস্থাপনের আগে <a href="../../scripts/build.py">বিল্ড স্ক্রিপ্ট</a> নির্ভরশীল প্যাকেজ, আর্কিটেকচার ও সংস্করণ যাচাই করে। লক ফাইলে নির্ধারিত সংস্করণের Rust ডিপেন্ডেন্সিগুলো ক্যাশে থাকলে <code>--offline</code> যোগ করুন।

একটি ক্যান্ডেলের ভেতরে Pine-এর হিসাব করার জন্য <code>npm run setup:intrabar</code> ওয়ার্কার রানটাইম পরীক্ষা করে এবং প্রয়োজনে একটি যাচাইকৃত কপি ডাউনলোড করে। <a href="../../packaging/README.md">Windows প্যাকেজ</a> ডাউনলোড করলে রানটাইমটি সঙ্গে পাবেন।

## আপনার ওয়ার্কস্পেস সুরক্ষিত রাখুন

ব্রাউজার থেকে লেআউটগুলো এক্সপোর্ট করুন, ডেস্কটপ অ্যাপ বন্ধ করুন এবং <code>data/</code> ও <code>Indicators/</code> একসঙ্গে ব্যাকআপ নিন। পুনরুদ্ধারের সময় একই ব্রাউজার প্রোফাইল, হোস্টনেম ও পোর্ট ব্যবহার করুন। পোর্টেবল সংস্করণও ব্রাউজারের স্টোরেজ ব্যবহার করে।

বাগ রিপোর্টে সংস্করণ, পাওয়া গেলে <code>buildId</code>, সমস্যাটি আবার ঘটানোর ধাপ, প্রত্যাশিত ফলাফল ও প্রকৃত ফলাফল উল্লেখ করুন। স্ক্রিনশট ও লগ থেকে ব্যক্তিগত তথ্য, টোকেন ও স্ক্রিপ্ট সরিয়ে ফেলুন। কখনোই ডেটাবেস বা ইনস্টলেশন ফোল্ডার সংযুক্ত করবেন না।

<a name="license"></a>

## লাইসেন্স ও কৃতজ্ঞতা স্বীকার

XA Charts-এর লাইসেন্স হলো <a href="../../LICENSE">AGPL-3.0-or-later</a>। বাইনারি বিতরণের সময় সংশ্লিষ্ট সোর্স কোডও দিন এবং <a href="../../notices/">তৃতীয় পক্ষের বিজ্ঞপ্তিগুলো</a> অক্ষুণ্ণ রাখুন। প্রতিটি সরবরাহকারীর বাজারের তথ্যের ক্ষেত্রে সেই সরবরাহকারীর শর্ত প্রযোজ্য।

চার্টে <a href="https://www.tradingview.com/lightweight-charts/">Lightweight Charts™ by TradingView</a> ব্যবহার করা হয়। XA Charts স্বাধীনভাবে পরিচালিত হয় এবং TradingView-এর সঙ্গে এর কোনো সংশ্লিষ্টতা নেই।

<a name="languages"></a>

## 74 ভাষা

<p align="center" dir="ltr"><a href="af.md" lang="af" dir="auto">Afrikaans</a> · <a href="az.md" lang="az" dir="auto">Azərbaycanca</a> · <a href="id.md" lang="id" dir="auto">Bahasa Indonesia</a> · <a href="ms.md" lang="ms" dir="auto">Bahasa Melayu</a> · <a href="bs.md" lang="bs" dir="auto">Bosanski</a> · <a href="ca.md" lang="ca" dir="auto">Català</a> · <a href="cs.md" lang="cs" dir="auto">Čeština</a> · <a href="da.md" lang="da" dir="auto">Dansk</a> · <a href="de.md" lang="de" dir="auto">Deutsch</a> · <a href="et.md" lang="et" dir="auto">Eesti</a></p>

<p align="center" dir="ltr"><a href="../../README.md" lang="en" dir="auto">English</a> · <a href="es.md" lang="es" dir="auto">Español</a> · <a href="eu.md" lang="eu" dir="auto">Euskara</a> · <a href="fil.md" lang="fil" dir="auto">Filipino</a> · <a href="fr.md" lang="fr" dir="auto">Français</a> · <a href="ga.md" lang="ga" dir="auto">Gaeilge</a> · <a href="ha.md" lang="ha" dir="auto">Hausa</a> · <a href="hr.md" lang="hr" dir="auto">Hrvatski</a> · <a href="ig.md" lang="ig" dir="auto">Igbo</a> · <a href="is.md" lang="is" dir="auto">Íslenska</a></p>

<p align="center" dir="ltr"><a href="it.md" lang="it" dir="auto">Italiano</a> · <a href="sw.md" lang="sw" dir="auto">Kiswahili</a> · <a href="ku.md" lang="ku" dir="auto">Kurdî</a> · <a href="lv.md" lang="lv" dir="auto">Latviešu</a> · <a href="lt.md" lang="lt" dir="auto">Lietuvių</a> · <a href="hu.md" lang="hu" dir="auto">Magyar</a> · <a href="nl.md" lang="nl" dir="auto">Nederlands</a> · <a href="nb.md" lang="nb" dir="auto">Norsk bokmål</a> · <a href="pl.md" lang="pl" dir="auto">Polski</a> · <a href="pt-BR.md" lang="pt-BR" dir="auto">Português (Brasil)</a></p>

<p align="center" dir="ltr"><a href="pt-PT.md" lang="pt-PT" dir="auto">Português (Portugal)</a> · <a href="ro.md" lang="ro" dir="auto">Română</a> · <a href="sq.md" lang="sq" dir="auto">Shqip</a> · <a href="sk.md" lang="sk" dir="auto">Slovenčina</a> · <a href="sl.md" lang="sl" dir="auto">Slovenščina</a> · <a href="fi.md" lang="fi" dir="auto">Suomi</a> · <a href="sv.md" lang="sv" dir="auto">Svenska</a> · <a href="vi.md" lang="vi" dir="auto">Tiếng Việt</a> · <a href="tr.md" lang="tr" dir="auto">Türkçe</a> · <a href="el.md" lang="el" dir="auto">Ελληνικά</a></p>

<p align="center" dir="ltr"><a href="be.md" lang="be" dir="auto">Беларуская</a> · <a href="bg.md" lang="bg" dir="auto">Български</a> · <a href="mk.md" lang="mk" dir="auto">Македонски</a> · <a href="mn.md" lang="mn" dir="auto">Монгол</a> · <a href="ru.md" lang="ru" dir="auto">Русский</a> · <a href="sr.md" lang="sr" dir="auto">Српски</a> · <a href="uk.md" lang="uk" dir="auto">Українська</a> · <a href="kk.md" lang="kk" dir="auto">Қазақша</a> · <a href="hy.md" lang="hy" dir="auto">Հայերեն</a> · <a href="he.md" lang="he" dir="auto">עברית</a></p>

<p align="center" dir="ltr"><a href="ur.md" lang="ur" dir="auto">اردو</a> · <a href="ar.md" lang="ar" dir="auto">العربية</a> · <a href="fa.md" lang="fa" dir="auto">فارسی</a> · <a href="ps.md" lang="ps" dir="auto">پښتو</a> · <a href="ne.md" lang="ne" dir="auto">नेपाली</a> · <a href="mr.md" lang="mr" dir="auto">मराठी</a> · <a href="hi.md" lang="hi" dir="auto">हिन्दी</a> · <a href="bn.md" lang="bn" dir="auto">বাংলা</a> · <a href="pa.md" lang="pa" dir="auto">ਪੰਜਾਬੀ</a> · <a href="gu.md" lang="gu" dir="auto">ગુજરાતી</a></p>

<p align="center" dir="ltr"><a href="ta.md" lang="ta" dir="auto">தமிழ்</a> · <a href="te.md" lang="te" dir="auto">తెలుగు</a> · <a href="kn.md" lang="kn" dir="auto">ಕನ್ನಡ</a> · <a href="ml.md" lang="ml" dir="auto">മലയാളം</a> · <a href="th.md" lang="th" dir="auto">ไทย</a> · <a href="lo.md" lang="lo" dir="auto">ລາວ</a> · <a href="my.md" lang="my" dir="auto">မြန်မာ</a> · <a href="ka.md" lang="ka" dir="auto">ქართული</a> · <a href="ko.md" lang="ko" dir="auto">한국어</a> · <a href="am.md" lang="am" dir="auto">አማርኛ</a></p>

<p align="center" dir="ltr"><a href="km.md" lang="km" dir="auto">ខ្មែរ</a> · <a href="ja.md" lang="ja" dir="auto">日本語</a> · <a href="zh-Hans.md" lang="zh-Hans" dir="auto">简体中文</a> · <a href="zh-Hant.md" lang="zh-Hant" dir="auto">繁體中文</a></p>
