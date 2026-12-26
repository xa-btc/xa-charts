<h1 align="center"><img src="../../src/public/xa.png" alt="" width="42" height="42" align="absmiddle"> XA Charts</h1>

<div dir="rtl">

<p align="center"><strong>גרפים והתראות מחיר למטבעות דיגיטליים בחינם ל־Windows</strong><br>אפשר להשוות מחירים בזמן אמת בין בורסות, לנתח ארבעה גרפים זה לצד זה ולהגדיר התראות שממשיכות לפעול גם אחרי סגירת הכרטיסייה בדפדפן.</p>

<p align="center"><a href="#market-data"><kbd>נדרשים מפתחות API · לא</kbd></a> &nbsp; <a href="#market-data"><kbd>נדרשת הרשמה לבורסה · לא</kbd></a> &nbsp; <a href="#market-data"><kbd>נתוני טלמטריה מהיישום · אין</kbd></a> &nbsp; <a href="#license"><kbd>עלות · חינם</kbd></a></p>

<p align="center"><a href="https://xacharts.com/">xacharts.com</a> · <a href="https://github.com/xa-btc/xa-charts/releases/latest"><kbd>↓ הורדות ל־Windows x64</kbd></a> · <a href="#get-started">הגדרה ראשונית</a> · <a href="#build-the-four-chart-view">מדריך שלב אחר שלב</a> · <a href="#set-a-price-alert">התראות מחיר</a> · <a href="#known-issues">בעיות מוכרות</a> · <a href="#build-from-source">בנייה מקוד המקור</a> · <a href="../../CHANGELOG.md">יומן שינויים</a> · <a href="#languages">74 שפות</a> · <a href="../../README.md">English</a></p>

<p align="center"><a href="../../docs/workspace.png"><img src="../../docs/workspace.png" alt="ארבעה גרפי נרות במרווחים של שעה עבור BTC, ETH, SOL ו־HYPE לצד רשימת מעקב של Coinbase"></a></p>

<p align="center"><em>בצילום המסך מוצגת ספרייה אישית עם 2,519 אינדיקטורים. החבילה ל־Windows כוללת <a href="../../Indicators/XA/">69 אינדיקטורים של XA</a>.</em></p>

## דרכים נוספות לחקור את השוק

| גרף | אינדיקטורים | שוק |
| :--- | :--- | :--- |
| תבניות גרף (57) · 1×1 – 8×8 | <a href="../../Indicators/XA/">69 אינדיקטורים של XA</a> | השוואת מחסנים |
| ציורים | פרופיל נפח | תזכירים מחיר |
| הרצה מחדש | עורך Pine | סחר בדמיון |

- בגרף שמציג מחירים בדולר אמריקאי בחרו ב־<strong>השוואת מחסנים</strong> כדי לבדוק את מחירו של אותו נכס בבורסות שונות.
- הוסיפו רצועות בולינגר מתוך <strong>אינדיקטורים</strong> או עיינו בקוד של סקריפט ב־<strong>עורך Pine</strong>. מידת התאימות ל־Pine משתנה מסקריפט לסקריפט.
- תרגלו מסחר בדפדפן באמצעות <strong>סחר בדמיון</strong>. הוראות מסחר מדומות לעולם אינן נשלחות לברוקר.

<strong>העתקה .pine</strong> → <strong>Indicators/</strong> → <strong>אינדיקטורים</strong> → <strong>רענון</strong>

<a name="get-started"></a>

## תחילת העבודה ב־Windows x64

בחרו קובץ התקנה או קובץ ZIP של הגרסה הניידת מתוך <a href="https://github.com/xa-btc/xa-charts/releases/latest">הורדות ל־Windows</a> כשהם זמינים, או <a href="#build-from-source">בנו את היישום מקוד המקור</a>. החבילות ל־Windows אינן חתומות דיגיטלית. לפני פתיחת הקובץ, השוו את סכום הביקורת שלו לערך המתאים ברשימת <code>SHA256SUMS.txt</code>.

שתי החבילות ל-Windows כוללות את Node.js. אין צורך להתקין אותו בנפרד.

1. הפעילו את תוכנית ההתקנה או חלצו את תוכן קובץ ה־ZIP לתיקייה שיש לכם הרשאת כתיבה בה. השאירו את <code>XA Charts.exe</code> יחד עם הקבצים הנלווים אליו.
2. הפעילו את <code>XA Charts.exe</code> פעם אחת. בדקו את <strong>מקורות נתונים</strong> ואז בחרו ב־<strong>פתח גרף</strong> אם הדפדפן לא נפתח אוטומטית. יציאת ברירת המחדל במחשב המקומי היא <code>4337</code>.
3. פתחו את <strong>רשימת מעקב</strong> ובחרו בורסה וצמד מסחר, למשל <code>BTC-USD</code> ב־Coinbase.

כבר משתמשים ב־XA Charts? <a href="../../packaging/README.md#upgrade-a-workspace">גבו את סביבת העבודה שלכם</a> לפני החלפת קבצים.

<a name="build-the-four-chart-view"></a>

## שחזור התצוגה של ארבעת הגרפים

האם מחיר הביטקוין השתנה לפני מחיר האת'ר? יישרו את הנרות של שני המטבעות לפי ציר הזמן כדי לראות איזה מחיר השתנה קודם.

1. בתפריט <strong>פריסת גרף</strong> בחרו ב־<code>2×2</code>. השאירו את כל ארבעת הגרפים בקבוצה אחת.
2. תחת <strong>התאם במערכת</strong> הפעילו את <strong>מסגרת זמן</strong>, את <strong>טווח תאריכים</strong> ואת <strong>קרוסחיר</strong>. השאירו את האפשרות <strong>סימול</strong> כבויה כדי שכל גרף ימשיך להציג את צמד המסחר שלו.
3. בחרו בכל גרף בתורו והקצו לגרפים לפי הסדר את <code>BTC-USD</code>, <code>ETH-USD</code>, <code>SOL-USD</code> ו־<code>HYPE-USD</code> מרשימת המעקב של Coinbase. אפשר להחליף כל אחד מהם בכל צמד זמין אחר.
4. בחרו ב־<code>1h</code> והזיזו את סמן הצלב כדי להשוות את המחירים באותו רגע בכל ארבעת הגרפים. לשמירת תמונה בחרו ב־<strong>קח צילום</strong> ואז ב־<strong>שמור תבנית PNG</strong>.

מסגרת הזמן מסנכרנת את משך הנרות. טווח התאריכים מסנכרן את רמת התקריב.

<a name="set-a-price-alert"></a>

### הגדרת התראת מחיר

1. בגרף הפעיל בחרו ב־<strong>+ התראה</strong>. הגדירו את <strong>תנאי</strong> ל־<strong>המחיר חוצה את הרמה</strong>, הזינו מחיר והגדירו את <strong>מסירה</strong> ל־<strong>רק לוג התראות</strong>.
2. בחרו ב־<strong>יצירת התראה</strong>. כשהמחיר יחצה את הרמה שהגדרתם, חפשו את ההתראה ב־<strong>יומן התראות</strong>.

השאירו את יישום שולחן העבודה פועל וודאו שהמחשב אינו עובר למצב שינה. כדי לשמוע צלילים ולראות חלונות קופצים, השאירו את הכרטיסייה פתוחה בדפדפן. הפסקה בזרימת הנתונים עלולה לגרום לחוסרים ביומן ההתראות.

<a name="market-data"></a>

## נתוני שוק ופרטיות

הגרפים בזמן אמת משתמשים בממשקי ה־API הציבוריים של הבורסות. אפשר לעקוב אחרי מחירים ללא חשבון או מפתח API. בחרו ב־<strong>מקורות נתונים</strong> לאילו מקורות נתונים היישום רשאי להתחבר.

היישום XA Charts אינו שולח נתוני ניתוח שימוש. ספקי הנתונים רואים את הבקשות לנתוני שוק. חיבורים אופציונליים לשירותים חיצוניים עשויים לדרוש פרטי הזדהות ולשלוח התראות ליעדים שתבחרו.

<a name="known-issues"></a>

## בעיות מוכרות

חלק מהבורסות חוסמות בקשות לפי המדינה של כתובת ה־IP. ייתכנו גם תקלות בשירות. יש להשתמש ב־VPN רק אם החוק המקומי ותנאי הבורסה מתירים זאת.

1. <strong>XA Charts.exe</strong> → <strong>מקורות נתונים</strong> · <strong>◉ סטטוס מזוודה</strong> → <strong>מקורות נתונים</strong>
2. <strong>שוק</strong> → <strong>חיפוש אתר או תזרים</strong> → `Coinbase`
3. בורסה → **השבתה**

הגרפים וההתראות יפסיקו לקבל נתונים מהמקור שהושבת. ↩ מקורות נתונים → כבוי → בורסה → **הפעלה**

זו גרסה מוקדמת. ייתכן שנותרו תקלות שטרם תוקנו או התגלו.

<a name="build-from-source"></a>

## בנייה מקוד המקור

השתמשו בעותק נקי של קוד המקור ב־Windows x64, בנפרד מכל התקנה פעילה. התקינו את Node.js בגרסה 26.15.1 ומעלה עם npm, את Python בגרסה 3.12 ומעלה, את הגרסה היציבה של Rust עם MSVC ואת Visual Studio Build Tools עם רכיבי C++ ועם Windows SDK. הריצו את הפקודות הבאות ב־PowerShell מתוך תיקיית הפרויקט.

<div dir="ltr">

```powershell
npm ci
npm test
python -B scripts/build.py --no-pause
& '.\XA Charts.exe'
```

</div>

לפני החלפת קובץ ההפעלה, <a href="../../scripts/build.py">סקריפט הבנייה</a> בודק את התלויות, הארכיטקטורה והגרסה. הוסיפו את <code>--offline</code> אם הגרסאות הנעולות של תלויות Rust שמורות במטמון.

לצורך חישובי Pine במהלך היווצרות הנר, <code>npm run setup:intrabar</code> בודק את סביבת הריצה של תהליך העיבוד ומוריד עותק מאומת במידת הצורך. <a href="../../packaging/README.md">החבילות ל־Windows</a> כבר כוללות אותה.

## הגנה על סביבת העבודה

ייצאו את הפריסות מהדפדפן, סגרו את יישום שולחן העבודה וגבו יחד את <code>data/</code> ואת <code>Indicators/</code>. בעת השחזור השתמשו באותו פרופיל דפדפן, באותו שם מארח ובאותה יציאה. גם הגרסה הניידת משתמשת באחסון של הדפדפן.

בדיווח על תקלה ציינו את הגרסה, את <code>buildId</code> אם הוא זמין, את השלבים לשחזור התקלה, את התוצאה הצפויה ואת התוצאה בפועל. הסירו פרטים אישיים, אסימוני גישה וסקריפטים מצילומי המסך ומהיומנים. לעולם אל תצרפו מסד נתונים או תיקיית התקנה.

<a name="license"></a>

## רישיון וקרדיטים

תנאי הרישיון <a href="../../LICENSE">AGPL-3.0-or-later</a> חלים על XA Charts. בעת הפצת קבצים בינאריים צרפו את קוד המקור המתאים ושמרו על <a href="../../notices/">הודעות של צדדים שלישיים</a>. התנאים של כל ספק חלים על נתוני השוק שהוא מספק.

הגרפים משתמשים ב־<a href="https://www.tradingview.com/lightweight-charts/">Lightweight Charts™ by TradingView</a>. היישום XA Charts פועל באופן עצמאי ואינו קשור ל־TradingView.

</div>

<a name="languages"></a>

## 74 שפות

<p align="center" dir="ltr"><a href="af.md" lang="af" dir="auto">Afrikaans</a> · <a href="az.md" lang="az" dir="auto">Azərbaycanca</a> · <a href="id.md" lang="id" dir="auto">Bahasa Indonesia</a> · <a href="ms.md" lang="ms" dir="auto">Bahasa Melayu</a> · <a href="bs.md" lang="bs" dir="auto">Bosanski</a> · <a href="ca.md" lang="ca" dir="auto">Català</a> · <a href="cs.md" lang="cs" dir="auto">Čeština</a> · <a href="da.md" lang="da" dir="auto">Dansk</a> · <a href="de.md" lang="de" dir="auto">Deutsch</a> · <a href="et.md" lang="et" dir="auto">Eesti</a></p>

<p align="center" dir="ltr"><a href="../../README.md" lang="en" dir="auto">English</a> · <a href="es.md" lang="es" dir="auto">Español</a> · <a href="eu.md" lang="eu" dir="auto">Euskara</a> · <a href="fil.md" lang="fil" dir="auto">Filipino</a> · <a href="fr.md" lang="fr" dir="auto">Français</a> · <a href="ga.md" lang="ga" dir="auto">Gaeilge</a> · <a href="ha.md" lang="ha" dir="auto">Hausa</a> · <a href="hr.md" lang="hr" dir="auto">Hrvatski</a> · <a href="ig.md" lang="ig" dir="auto">Igbo</a> · <a href="is.md" lang="is" dir="auto">Íslenska</a></p>

<p align="center" dir="ltr"><a href="it.md" lang="it" dir="auto">Italiano</a> · <a href="sw.md" lang="sw" dir="auto">Kiswahili</a> · <a href="ku.md" lang="ku" dir="auto">Kurdî</a> · <a href="lv.md" lang="lv" dir="auto">Latviešu</a> · <a href="lt.md" lang="lt" dir="auto">Lietuvių</a> · <a href="hu.md" lang="hu" dir="auto">Magyar</a> · <a href="nl.md" lang="nl" dir="auto">Nederlands</a> · <a href="nb.md" lang="nb" dir="auto">Norsk bokmål</a> · <a href="pl.md" lang="pl" dir="auto">Polski</a> · <a href="pt-BR.md" lang="pt-BR" dir="auto">Português (Brasil)</a></p>

<p align="center" dir="ltr"><a href="pt-PT.md" lang="pt-PT" dir="auto">Português (Portugal)</a> · <a href="ro.md" lang="ro" dir="auto">Română</a> · <a href="sq.md" lang="sq" dir="auto">Shqip</a> · <a href="sk.md" lang="sk" dir="auto">Slovenčina</a> · <a href="sl.md" lang="sl" dir="auto">Slovenščina</a> · <a href="fi.md" lang="fi" dir="auto">Suomi</a> · <a href="sv.md" lang="sv" dir="auto">Svenska</a> · <a href="vi.md" lang="vi" dir="auto">Tiếng Việt</a> · <a href="tr.md" lang="tr" dir="auto">Türkçe</a> · <a href="el.md" lang="el" dir="auto">Ελληνικά</a></p>

<p align="center" dir="ltr"><a href="be.md" lang="be" dir="auto">Беларуская</a> · <a href="bg.md" lang="bg" dir="auto">Български</a> · <a href="mk.md" lang="mk" dir="auto">Македонски</a> · <a href="mn.md" lang="mn" dir="auto">Монгол</a> · <a href="ru.md" lang="ru" dir="auto">Русский</a> · <a href="sr.md" lang="sr" dir="auto">Српски</a> · <a href="uk.md" lang="uk" dir="auto">Українська</a> · <a href="kk.md" lang="kk" dir="auto">Қазақша</a> · <a href="hy.md" lang="hy" dir="auto">Հայերեն</a> · <a href="he.md" lang="he" dir="auto">עברית</a></p>

<p align="center" dir="ltr"><a href="ur.md" lang="ur" dir="auto">اردو</a> · <a href="ar.md" lang="ar" dir="auto">العربية</a> · <a href="fa.md" lang="fa" dir="auto">فارسی</a> · <a href="ps.md" lang="ps" dir="auto">پښتو</a> · <a href="ne.md" lang="ne" dir="auto">नेपाली</a> · <a href="mr.md" lang="mr" dir="auto">मराठी</a> · <a href="hi.md" lang="hi" dir="auto">हिन्दी</a> · <a href="bn.md" lang="bn" dir="auto">বাংলা</a> · <a href="pa.md" lang="pa" dir="auto">ਪੰਜਾਬੀ</a> · <a href="gu.md" lang="gu" dir="auto">ગુજરાતી</a></p>

<p align="center" dir="ltr"><a href="ta.md" lang="ta" dir="auto">தமிழ்</a> · <a href="te.md" lang="te" dir="auto">తెలుగు</a> · <a href="kn.md" lang="kn" dir="auto">ಕನ್ನಡ</a> · <a href="ml.md" lang="ml" dir="auto">മലയാളം</a> · <a href="th.md" lang="th" dir="auto">ไทย</a> · <a href="lo.md" lang="lo" dir="auto">ລາວ</a> · <a href="my.md" lang="my" dir="auto">မြန်မာ</a> · <a href="ka.md" lang="ka" dir="auto">ქართული</a> · <a href="ko.md" lang="ko" dir="auto">한국어</a> · <a href="am.md" lang="am" dir="auto">አማርኛ</a></p>

<p align="center" dir="ltr"><a href="km.md" lang="km" dir="auto">ខ្មែរ</a> · <a href="ja.md" lang="ja" dir="auto">日本語</a> · <a href="zh-Hans.md" lang="zh-Hans" dir="auto">简体中文</a> · <a href="zh-Hant.md" lang="zh-Hant" dir="auto">繁體中文</a></p>
