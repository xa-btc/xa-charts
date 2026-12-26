<h1 align="center"><img src="../../src/public/xa.png" alt="" width="42" height="42" align="absmiddle"> XA Charts</h1>

<p align="center"><strong>Windows பயனர்களுக்கு இலவச கிரிப்டோ விலை விளக்கப்படங்களும் விலை அறிவிப்புகளும்</strong><br>வெவ்வேறு வர்த்தகத் தளங்களின் நேரடி விலைகளை ஒப்பிடுங்கள். நான்கு விளக்கப்படங்களை அருகருகே வைத்துப் பகுப்பாய்வு செய்யுங்கள். உலாவித் தாவலை மூடிய பிறகும் செயல்படும் விலை அறிவிப்புகளை அமைத்துக்கொள்ளுங்கள்.</p>

<p align="center"><a href="#market-data"><kbd>API விசைகள் தேவையா? · இல்லை</kbd></a> &nbsp; <a href="#market-data"><kbd>வர்த்தகத் தளத்தில் பதிவு தேவையா? · இல்லை</kbd></a> &nbsp; <a href="#market-data"><kbd>செயலியின் பயன்பாட்டுத் தரவு அனுப்புதல் · எதுவுமில்லை</kbd></a> &nbsp; <a href="#license"><kbd>கட்டணம் · இலவசம்</kbd></a></p>

<p align="center"><a href="https://xacharts.com/">xacharts.com</a> · <a href="https://github.com/xa-btc/xa-charts/releases/latest"><kbd>↓ Windows x64 பதிவிறக்கங்கள்</kbd></a> · <a href="#get-started">தொடக்க அமைப்பு</a> · <a href="#build-the-four-chart-view">படிப்படியான வழிகாட்டி</a> · <a href="#set-a-price-alert">விலை அறிவிப்புகள்</a> · <a href="#known-issues">அறியப்பட்ட சிக்கல்கள்</a> · <a href="#build-from-source">மூலக் குறியீட்டிலிருந்து உருவாக்குதல்</a> · <a href="../../CHANGELOG.md">மாற்றப் பதிவு</a> · <a href="#languages">74 மொழிகள்</a> · <a href="../../README.md">English</a></p>

<p align="center"><a href="../../docs/workspace.png"><img src="../../docs/workspace.png" alt="Coinbase கண்காணிப்புப் பட்டியலுக்கு அருகில் BTC, ETH, SOL, HYPE ஆகியவற்றின் மணிநேர விலைகளைக் காட்டும் நான்கு மெழுகுவர்த்தி விளக்கப்படங்கள்"></a></p>

<p align="center"><em>திரைப்பிடிப்பில் இருப்பது 2,519 குறிகாட்டிகளைக் கொண்ட தனிப்பட்ட தொகுப்பு. Windows தொகுப்பில் <a href="../../Indicators/XA/">69 XA குறிகாட்டிகள்</a> உள்ளன.</em></p>

## மேலும் சில வசதிகள்

| விளக்கப்படம் | குறிகாட்டிகள் | பங்குச்சந்தைகள் |
| :--- | :--- | :--- |
| கிராஃப் அமைப்புகள் (57) · 1×1 – 8×8 | <a href="../../Indicators/XA/">69 XA குறிகாட்டிகள்</a> | மூடப்பெயர்ச்சியில் ஒப்பிடுதல் |
| வரைபடங்கள் | அளவு விவரம் | விலை அலர்ட்கள் |
| மீண்டும் பதிவு | Pine திருத்தி | பேப்பர் வர்த்தகம் |

- ஒரே சொத்தின் விலையை வெவ்வேறு வர்த்தகத் தளங்களில் ஒப்பிட, USD விலை விளக்கப்படத்தில் <strong>மூடப்பெயர்ச்சியில் ஒப்பிடுதல்</strong> என்பதைத் தேர்ந்தெடுங்கள்.
- <strong>குறிகாட்டிகள்</strong> பகுதியில் இருந்து Bollinger Bands குறிகாட்டியைச் சேருங்கள் அல்லது <strong>Pine திருத்தி</strong> பகுதியில் ஒரு ஸ்கிரிப்டை ஆய்வு செய்யுங்கள். Pine ஆதரவு ஸ்கிரிப்டுக்கு ஸ்கிரிப்ட் மாறுபடும்.
- உலாவியில் <strong>பேப்பர் வர்த்தகம்</strong> வசதியைப் பயன்படுத்திப் பயிற்சி செய்யுங்கள். பயிற்சிக்கான வர்த்தக ஆணைகள் தரகருக்கு அனுப்பப்படுவதில்லை.

<strong>காப்பி .pine</strong> → <strong>Indicators/</strong> → <strong>குறிகாட்டிகள்</strong> → <strong>புதுப்பித்தல்</strong>

<a name="get-started"></a>

## Windows x64 இல் தொடங்குவது எப்படி

<a href="https://github.com/xa-btc/xa-charts/releases/latest">Windows பதிவிறக்கங்கள்</a> பக்கத்தில் நிறுவி அல்லது நேரடியாகப் பயன்படுத்தக்கூடிய ZIP கோப்பு கிடைத்தால், அவற்றில் ஒன்றைத் தேர்ந்தெடுங்கள். அல்லது <a href="#build-from-source">மூலக் குறியீட்டிலிருந்து செயலியை உருவாக்குங்கள்</a>. Windows தொகுப்புகளில் டிஜிட்டல் கையொப்பம் இல்லை. கோப்பைத் திறப்பதற்கு முன் அதன் சரிபார்ப்பு மதிப்பை <code>SHA256SUMS.txt</code> பட்டியலுடன் ஒப்பிட்டுச் சரிபாருங்கள்.

Windows தொகுப்புகள் இரண்டிலும் Node.js உள்ளது. அதைத் தனியாக நிறுவ வேண்டியதில்லை.

1. நிறுவியை இயக்குங்கள் அல்லது கோப்புகளை எழுத அனுமதியுள்ள கோப்புறையில் ZIP கோப்பைப் பிரித்தெடுங்கள். <code>XA Charts.exe</code> கோப்பையும் அதன் துணைக் கோப்புகளையும் ஒன்றாக வைத்திருங்கள்.
2. <code>XA Charts.exe</code> கோப்பை ஒருமுறை இயக்குங்கள். <strong>தரவு மூலங்கள்</strong> பகுதியைச் சரிபாருங்கள். உலாவி தானாகத் திறக்காவிட்டால் <strong>காட்டை வெளியிட</strong> என்பதைத் தேர்ந்தெடுங்கள். இயல்புநிலை உள்ளூர் போர்ட் எண் <code>4337</code>.
3. <strong>கண்காணிப்புப் பட்டியல்</strong> பகுதியைத் திறந்து ஒரு வர்த்தகத் தளத்தையும் வர்த்தக ஜோடியையும் தேர்ந்தெடுங்கள். எடுத்துக்காட்டாக, Coinbase தளத்தில் <code>BTC-USD</code> ஜோடியைத் தேர்ந்தெடுக்கலாம்.

ஏற்கெனவே XA Charts பயன்படுத்துகிறீர்களா? கோப்புகளை மாற்றுவதற்கு முன் <a href="../../packaging/README.md#upgrade-a-workspace">உங்கள் பணியிடத்தைக் காப்புப் பிரதி எடுங்கள்</a>.

<a name="build-the-four-chart-view"></a>

## படத்தில் உள்ளபடி நான்கு விளக்கப்படங்களை அமைக்கவும்

ஈதருக்கு முன்பே பிட்காயினின் விலை மாறியதா? எதன் விலை முதலில் மாறியது என்பதைப் பார்க்க இரண்டு விளக்கப்படங்களின் மெழுகுவர்த்திகளையும் நேரப்படி சீரமைக்கவும்.

1. <strong>கிராஃப் அமைப்பு</strong> பகுதியில் <code>2×2</code> என்பதைத் தேர்ந்தெடுங்கள். நான்கு விளக்கப்படங்களையும் ஒரே குழுவில் வைத்திருங்கள்.
2. <strong>சின்னப்படுத்து அமைப்பில்</strong> பகுதியில் <strong>கால இடைவெளி</strong>, <strong>தேதி வரம்பு</strong>, <strong>கிராஸ்ஹைர்</strong> ஆகியவற்றை இயக்குங்கள். ஒவ்வொரு விளக்கப்படத்திலும் அதற்குரிய வர்த்தக ஜோடி தொடர <strong>குறியீடு</strong> என்பதை முடக்கியே வையுங்கள்.
3. ஒவ்வொரு விளக்கப்படத்தையும் வரிசையாகத் தேர்ந்தெடுத்து, Coinbase கண்காணிப்புப் பட்டியலில் இருந்து முறையே <code>BTC-USD</code>, <code>ETH-USD</code>, <code>SOL-USD</code>, <code>HYPE-USD</code> ஆகியவற்றைத் தேர்ந்தெடுங்கள். இவற்றுக்குப் பதிலாகக் கிடைக்கும் வேறு எந்த ஜோடியையும் பயன்படுத்தலாம்.
4. <code>1h</code> என்பதைத் தேர்ந்தெடுத்து, நான்கு விளக்கப்படங்களிலும் ஒரே நேரத்துக்கான விலைகளை ஒப்பிடக் குறுக்குக்கோட்டு சுட்டியை நகர்த்துங்கள். படமாகச் சேமிக்க <strong>ஒரு படத்தை எடுக்கவும்</strong> → <strong>அமைப்பை PNG-ல் சேமிக்கவும்</strong> என்பதைத் தேர்ந்தெடுங்கள்.

கால இடைவெளி மெழுகுவர்த்திகளின் கால அளவை ஒத்திசைக்கிறது. தேதி வரம்பு பெரிதாக்கும் அளவை ஒத்திசைக்கிறது.

<a name="set-a-price-alert"></a>

### விலை அறிவிப்பை அமைக்கவும்

1. தற்போது தேர்ந்தெடுத்துள்ள விளக்கப்படத்தில் <strong>+ அலார்ட்</strong> என்பதைத் தேர்ந்தெடுங்கள். <strong>நிலை</strong> அமைப்பில் <strong>விலை நிலையைக் கடக்கிறது</strong> என்பதைத் தேர்ந்தெடுத்து விலையை உள்ளிடுங்கள். <strong>பரிமாற்றம்</strong> அமைப்பில் <strong>அலர்ட் மட்டும் பதிவு செய்</strong> என்பதைத் தேர்ந்தெடுங்கள்.
2. <strong>அலர்டை உருவாக்கவும்</strong> என்பதைத் தேர்ந்தெடுங்கள். நீங்கள் அமைத்த அளவை விலை கடக்கும்போது <strong>எச்சரிக்கைப் பதிவு</strong> பகுதியில் அறிவிப்பைப் பாருங்கள்.

கணினிச் செயலியைத் தொடர்ந்து இயங்க விடுங்கள். கணினி உறக்க நிலைக்குச் செல்லாமல் பார்த்துக்கொள்ளுங்கள். ஒலிகளுக்கும் பாப்-அப் அறிவிப்புகளுக்கும் உலாவித் தாவல் திறந்திருக்க வேண்டும். தரவு வரத்து தடைப்பட்டால் சில அறிவிப்புகள் பதிவாகாமல் போகலாம்.

<a name="market-data"></a>

## சந்தைத் தரவும் தனியுரிமையும்

நேரடி விளக்கப்படங்கள் வர்த்தகத் தளங்களின் பொது APIகளைப் பயன்படுத்துகின்றன. கணக்கோ API விசையோ இல்லாமல் விலைகளைக் கண்காணிக்கலாம். எந்தத் தரவு மூலங்கள் இணைக்கப்படலாம் என்பதை <strong>தரவு மூலங்கள்</strong> பகுதியில் தேர்ந்தெடுங்கள்.

XA Charts பயன்பாடு குறித்த பகுப்பாய்வுத் தரவை அனுப்புவதில்லை. சந்தைத் தரவுக்கான கோரிக்கைகளைத் தரவு வழங்குநர்கள் பார்க்க முடியும். விருப்பத்தின் பேரில் இணைக்கும் சேவைகளுக்கு உள்நுழைவு விவரங்கள் தேவைப்படலாம். நீங்கள் தேர்ந்தெடுத்த இடங்களுக்கு அவை அறிவிப்புகளை அனுப்பலாம்.

<a name="known-issues"></a>

## அறியப்பட்ட சிக்கல்கள்

சில பரிவர்த்தனைத் தளங்கள் IP முகவரியின் நாட்டைப் பொறுத்து கோரிக்கைகளைத் தடுக்கின்றன. சேவைத் தடையும் ஏற்படலாம். உள்ளூர் சட்டமும் தளத்தின் விதிகளும் அனுமதித்தால் மட்டுமே VPN பயன்படுத்தவும்.

1. <strong>XA Charts.exe</strong> → <strong>தரவு மூலங்கள்</strong> · <strong>◉ சேவை நிலை</strong> → <strong>தரவு மூலங்கள்</strong>
2. <strong>பங்குச்சந்தைகள்</strong> → <strong>தளம் அல்லது ஃபீடில் தேடல்</strong> → `Coinbase`
3. பரிமாற்றச் சந்தை → **முடக்கு**

அணைக்கப்பட்ட மூலத்திலிருந்து வரைபடங்களும் விழிப்பூட்டல்களும் தரவைப் பெறாது. ↩ தரவு மூலங்கள் → இல்லை → பரிமாற்றச் சந்தை → **இயக்கு**

இது ஆரம்பப் பதிப்பு. இன்னும் சரிசெய்யப்படாத அல்லது கண்டறியப்படாத பிழைகள் இருக்கலாம்.

<a name="build-from-source"></a>

## மூலக் குறியீட்டிலிருந்து உருவாக்குதல்

Windows x64 கணினியில், ஏற்கெனவே இயங்கும் நிறுவலிலிருந்து தனியாக, மாற்றங்கள் செய்யாத புதிய மூலக் குறியீட்டுப் பிரதியைப் பயன்படுத்துங்கள். npm உடன் Node.js 26.15.1 அல்லது அதற்குப் பிந்தைய பதிப்பு, Python 3.12 அல்லது அதற்குப் பிந்தைய பதிப்பு, MSVC உடன் Rust இன் நிலையான பதிப்பு, C++ மற்றும் Windows SDK உடன் Visual Studio Build Tools ஆகியவற்றை நிறுவுங்கள். திட்டக் கோப்புறையில் PowerShell வழியாக இந்தக் கட்டளைகளை இயக்குங்கள்.

```powershell
npm ci
npm test
python -B scripts/build.py --no-pause
& '.\XA Charts.exe'
```

இயக்கக் கோப்பை மாற்றுவதற்கு முன் <a href="../../scripts/build.py">செயலியை உருவாக்கும் ஸ்கிரிப்ட்</a> சார்புகள், செயலிக் கட்டமைப்பு மற்றும் பதிப்பைச் சரிபார்க்கும். நிர்ணயிக்கப்பட்ட பதிப்புகளுக்கான Rust சார்புகள் தற்காலிகச் சேமிப்பில் இருந்தால் <code>--offline</code> என்பதைச் சேருங்கள்.

ஒவ்வொரு மெழுகுவர்த்தியும் உருவாகும்போது நடைபெறும் Pine கணக்கீடுகளுக்கு <code>npm run setup:intrabar</code> பின்னணிச் செயலின் இயக்கச் சூழலைச் சரிபார்த்து, தேவைப்பட்டால் சரிபார்க்கப்பட்ட பிரதியைப் பதிவிறக்கும். <a href="../../packaging/README.md">Windows தொகுப்புகள்</a> ஏற்கெனவே இந்த இயக்கச் சூழலைக் கொண்டுள்ளன.

## உங்கள் பணியிடத்தைப் பாதுகாக்கவும்

உலாவியில் உள்ள விளக்கப்படத் தளவமைப்புகளை ஏற்றுமதி செய்து, கணினிச் செயலியை மூடுங்கள். <code>data/</code> மற்றும் <code>Indicators/</code> ஆகிய இரண்டையும் ஒன்றாகக் காப்புப் பிரதி எடுங்கள். மீட்டமைக்கும்போது அதே உலாவிச் சுயவிவரம், ஹோஸ்ட் பெயர் மற்றும் போர்ட் எண்ணைப் பயன்படுத்துங்கள். நிறுவாமல் பயன்படுத்தும் பதிப்பும் உலாவியின் சேமிப்பகத்தைப் பயன்படுத்துகிறது.

பிழையைப் புகாரளிக்கும்போது பதிப்பு, கிடைத்தால் <code>buildId</code>, பிழையை மீண்டும் ஏற்படுத்துவதற்கான படிகள், எதிர்பார்த்த முடிவு மற்றும் கிடைத்த முடிவு ஆகியவற்றைச் சேருங்கள். திரைப்பிடிப்புகள் மற்றும் பதிவுகளிலிருந்து தனிப்பட்ட விவரங்கள், டோக்கன்கள் மற்றும் ஸ்கிரிப்டுகளை நீக்குங்கள். தரவுத்தளத்தையோ நிறுவல் கோப்புறையையோ ஒருபோதும் இணைக்காதீர்கள்.

<a name="license"></a>

## உரிமமும் நன்றியும்

XA Charts செயலிக்கு <a href="../../LICENSE">AGPL-3.0-or-later</a> உரிமம் வழங்கப்பட்டுள்ளது. தொகுக்கப்பட்ட கோப்புகளுடன் அவற்றுக்குரிய மூலக் குறியீட்டையும் விநியோகியுங்கள். <a href="../../notices/">மூன்றாம் தரப்பு அறிவிப்புகள்</a> ஆகியவற்றைத் தக்கவையுங்கள். ஒவ்வொரு வழங்குநரின் சந்தைத் தரவுக்கும் அந்த வழங்குநரின் விதிமுறைகள் பொருந்தும்.

விளக்கப்படங்கள் <a href="https://www.tradingview.com/lightweight-charts/">Lightweight Charts™ by TradingView</a> நூலகத்தைப் பயன்படுத்துகின்றன. XA Charts என்பது TradingView உடன் தொடர்பில்லாத சுயாதீனத் திட்டம்.

<a name="languages"></a>

## 74 மொழிகள்

<p align="center" dir="ltr"><a href="af.md" lang="af" dir="auto">Afrikaans</a> · <a href="az.md" lang="az" dir="auto">Azərbaycanca</a> · <a href="id.md" lang="id" dir="auto">Bahasa Indonesia</a> · <a href="ms.md" lang="ms" dir="auto">Bahasa Melayu</a> · <a href="bs.md" lang="bs" dir="auto">Bosanski</a> · <a href="ca.md" lang="ca" dir="auto">Català</a> · <a href="cs.md" lang="cs" dir="auto">Čeština</a> · <a href="da.md" lang="da" dir="auto">Dansk</a> · <a href="de.md" lang="de" dir="auto">Deutsch</a> · <a href="et.md" lang="et" dir="auto">Eesti</a></p>

<p align="center" dir="ltr"><a href="../../README.md" lang="en" dir="auto">English</a> · <a href="es.md" lang="es" dir="auto">Español</a> · <a href="eu.md" lang="eu" dir="auto">Euskara</a> · <a href="fil.md" lang="fil" dir="auto">Filipino</a> · <a href="fr.md" lang="fr" dir="auto">Français</a> · <a href="ga.md" lang="ga" dir="auto">Gaeilge</a> · <a href="ha.md" lang="ha" dir="auto">Hausa</a> · <a href="hr.md" lang="hr" dir="auto">Hrvatski</a> · <a href="ig.md" lang="ig" dir="auto">Igbo</a> · <a href="is.md" lang="is" dir="auto">Íslenska</a></p>

<p align="center" dir="ltr"><a href="it.md" lang="it" dir="auto">Italiano</a> · <a href="sw.md" lang="sw" dir="auto">Kiswahili</a> · <a href="ku.md" lang="ku" dir="auto">Kurdî</a> · <a href="lv.md" lang="lv" dir="auto">Latviešu</a> · <a href="lt.md" lang="lt" dir="auto">Lietuvių</a> · <a href="hu.md" lang="hu" dir="auto">Magyar</a> · <a href="nl.md" lang="nl" dir="auto">Nederlands</a> · <a href="nb.md" lang="nb" dir="auto">Norsk bokmål</a> · <a href="pl.md" lang="pl" dir="auto">Polski</a> · <a href="pt-BR.md" lang="pt-BR" dir="auto">Português (Brasil)</a></p>

<p align="center" dir="ltr"><a href="pt-PT.md" lang="pt-PT" dir="auto">Português (Portugal)</a> · <a href="ro.md" lang="ro" dir="auto">Română</a> · <a href="sq.md" lang="sq" dir="auto">Shqip</a> · <a href="sk.md" lang="sk" dir="auto">Slovenčina</a> · <a href="sl.md" lang="sl" dir="auto">Slovenščina</a> · <a href="fi.md" lang="fi" dir="auto">Suomi</a> · <a href="sv.md" lang="sv" dir="auto">Svenska</a> · <a href="vi.md" lang="vi" dir="auto">Tiếng Việt</a> · <a href="tr.md" lang="tr" dir="auto">Türkçe</a> · <a href="el.md" lang="el" dir="auto">Ελληνικά</a></p>

<p align="center" dir="ltr"><a href="be.md" lang="be" dir="auto">Беларуская</a> · <a href="bg.md" lang="bg" dir="auto">Български</a> · <a href="mk.md" lang="mk" dir="auto">Македонски</a> · <a href="mn.md" lang="mn" dir="auto">Монгол</a> · <a href="ru.md" lang="ru" dir="auto">Русский</a> · <a href="sr.md" lang="sr" dir="auto">Српски</a> · <a href="uk.md" lang="uk" dir="auto">Українська</a> · <a href="kk.md" lang="kk" dir="auto">Қазақша</a> · <a href="hy.md" lang="hy" dir="auto">Հայերեն</a> · <a href="he.md" lang="he" dir="auto">עברית</a></p>

<p align="center" dir="ltr"><a href="ur.md" lang="ur" dir="auto">اردو</a> · <a href="ar.md" lang="ar" dir="auto">العربية</a> · <a href="fa.md" lang="fa" dir="auto">فارسی</a> · <a href="ps.md" lang="ps" dir="auto">پښتو</a> · <a href="ne.md" lang="ne" dir="auto">नेपाली</a> · <a href="mr.md" lang="mr" dir="auto">मराठी</a> · <a href="hi.md" lang="hi" dir="auto">हिन्दी</a> · <a href="bn.md" lang="bn" dir="auto">বাংলা</a> · <a href="pa.md" lang="pa" dir="auto">ਪੰਜਾਬੀ</a> · <a href="gu.md" lang="gu" dir="auto">ગુજરાતી</a></p>

<p align="center" dir="ltr"><a href="ta.md" lang="ta" dir="auto">தமிழ்</a> · <a href="te.md" lang="te" dir="auto">తెలుగు</a> · <a href="kn.md" lang="kn" dir="auto">ಕನ್ನಡ</a> · <a href="ml.md" lang="ml" dir="auto">മലയാളം</a> · <a href="th.md" lang="th" dir="auto">ไทย</a> · <a href="lo.md" lang="lo" dir="auto">ລາວ</a> · <a href="my.md" lang="my" dir="auto">မြန်မာ</a> · <a href="ka.md" lang="ka" dir="auto">ქართული</a> · <a href="ko.md" lang="ko" dir="auto">한국어</a> · <a href="am.md" lang="am" dir="auto">አማርኛ</a></p>

<p align="center" dir="ltr"><a href="km.md" lang="km" dir="auto">ខ្មែរ</a> · <a href="ja.md" lang="ja" dir="auto">日本語</a> · <a href="zh-Hans.md" lang="zh-Hans" dir="auto">简体中文</a> · <a href="zh-Hant.md" lang="zh-Hant" dir="auto">繁體中文</a></p>
