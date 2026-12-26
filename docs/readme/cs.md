<h1 align="center"><img src="../../src/public/xa.png" alt="" width="42" height="42" align="absmiddle"> XA Charts</h1>

<p align="center"><strong>Bezplatné grafy kryptoměn a cenová upozornění pro Windows</strong><br>Porovnávejte aktuální ceny na různých burzách, sledujte čtyři grafy vedle sebe a nastavte si upozornění, která fungují i po zavření karty prohlížeče.</p>

<p align="center"><a href="#market-data"><kbd>Jsou nutné klíče API · Ne</kbd></a> &nbsp; <a href="#market-data"><kbd>Je nutná registrace na burze · Ne</kbd></a> &nbsp; <a href="#market-data"><kbd>Telemetrie aplikace · Žádná</kbd></a> &nbsp; <a href="#license"><kbd>Cena · Zdarma</kbd></a></p>

<p align="center"><a href="https://xacharts.com/">xacharts.com</a> · <a href="https://github.com/xa-btc/xa-charts/releases/latest"><kbd>↓ Ke stažení pro Windows x64</kbd></a> · <a href="#get-started">Nastavení</a> · <a href="#build-the-four-chart-view">Průvodce</a> · <a href="#set-a-price-alert">Cenová upozornění</a> · <a href="#known-issues">Známé problémy</a> · <a href="#build-from-source">Sestavení ze zdrojového kódu</a> · <a href="../../CHANGELOG.md">Přehled změn</a> · <a href="#languages">74 Jazyky</a> · <a href="../../README.md">English</a></p>

<p align="center"><a href="../../docs/workspace.png"><img src="../../docs/workspace.png" alt="Čtyři hodinové svíčkové grafy pro BTC, ETH, SOL a HYPE vedle seznamu sledovaných párů na Coinbase"></a></p>

<p align="center"><em>Na snímku obrazovky je osobní knihovna s 2 519 indikátory. Balíček pro Windows obsahuje <a href="../../Indicators/XA/">69 indikátorů XA</a>.</em></p>

## Co dalšího můžete vyzkoušet

| Graf | Indikátory | Trhy |
| :--- | :--- | :--- |
| Rozložení grafů (57) · 1×1 – 8×8 | <a href="../../Indicators/XA/">69 indikátorů XA</a> | Porovnat burzy |
| Kresby | Objemový profil | Cenová upozornění |
| Přehrávání | Editor Pine | Simulované obchodování |

- Na grafu s cenou v USD vyberte <strong>Porovnat burzy</strong> a porovnejte cenu stejného aktiva na různých burzách.
- V části <strong>Indikátory</strong> přidejte Bollingerova pásma nebo si v části <strong>Editor Pine</strong> prohlédněte skript. Míra kompatibility s jazykem Pine závisí na konkrétním skriptu.
- V prohlížeči si procvičte obchodování pomocí funkce <strong>Simulované obchodování</strong>. Simulované pokyny se nikdy neodesílají makléři.

<strong>Kopírovat .pine</strong> → <strong>Indicators/</strong> → <strong>Indikátory</strong> → <strong>Obnovit</strong>

<a name="get-started"></a>

## Začínáme ve Windows x64

V části <a href="https://github.com/xa-btc/xa-charts/releases/latest">Ke stažení pro Windows</a> si podle dostupnosti vyberte instalační program nebo přenosný archiv ZIP, případně si aplikaci <a href="#build-from-source">sestavte ze zdrojového kódu</a>. Balíčky pro Windows nemají digitální podpis. Před otevřením souboru ověřte jeho kontrolní součet podle seznamu <code>SHA256SUMS.txt</code>.

Oba balíčky pro Windows obsahují Node.js. Nemusíte ho instalovat zvlášť.

1. Spusťte instalační program nebo rozbalte archiv ZIP do složky, do které můžete zapisovat. Soubor <code>XA Charts.exe</code> ponechte společně s doprovodnými soubory.
2. Jednou spusťte <code>XA Charts.exe</code>. Zkontrolujte nastavení v části <strong>Zdroje dat</strong> a pokud se prohlížeč neotevře automaticky, vyberte <strong>Otevřít graf</strong>. Výchozí místní port je <code>4337</code>.
3. Otevřete <strong>Seznam sledovaných</strong> a vyberte burzu a obchodní pár, například <code>BTC-USD</code> na Coinbase.

Už používáte XA Charts? <a href="../../packaging/README.md#upgrade-a-workspace">Zálohujte si pracovní prostor</a> ještě před nahrazením jakýchkoli souborů.

<a name="build-the-four-chart-view"></a>

## Jak zobrazit čtyři grafy jako na snímku

Změnila se cena bitcoinu dříve než cena etheru? Zarovnejte svíčky podle času a zjistěte, která cena se změnila jako první.

1. V části <strong>Rozložení grafu</strong> vyberte <code>2×2</code>. Všechny čtyři grafy ponechte v jedné skupině.
2. V části <strong>Synchronizovat v rozložení</strong> zapněte možnosti <strong>Interval</strong>, <strong>Rozsah dat</strong> a <strong>Křížová čára</strong>. Možnost <strong>Symbol</strong> nechte vypnutou, aby si každý graf zachoval vlastní pár.
3. Postupně klikněte na jednotlivé grafy a ze seznamu sledovaných párů na Coinbase vyberte <code>BTC-USD</code>, <code>ETH-USD</code>, <code>SOL-USD</code> a <code>HYPE-USD</code>. Kterýkoli z nich můžete nahradit jiným dostupným párem.
4. Vyberte <code>1h</code> a pohybem křížového kurzoru porovnejte stejný okamžik na všech čtyřech grafech. Obrázek uložíte výběrem možnosti <strong>Získat snímek</strong> → <strong>Uložit rozložení PNG</strong>.

Interval synchronizuje délku svíček. Rozsah dat synchronizuje přiblížení.

<a name="set-a-price-alert"></a>

### Nastavení cenového upozornění

1. Na aktivním grafu vyberte <strong>+ Upozornění</strong>. V poli <strong>Podmínka</strong> vyberte <strong>cena protne úroveň</strong>, zadejte cenu a v poli <strong>Doručení</strong> vyberte <strong>Pouze záznam v logu</strong>.
2. Vyberte <strong>Vytvořit upozornění</strong>. Jakmile cena překročí nastavenou hranici, podívejte se do části <strong>Protokol upozornění</strong>.

Nechte desktopovou aplikaci spuštěnou a zabraňte přechodu počítače do režimu spánku. Zvuky a vyskakovací okna vyžadují otevřenou kartu prohlížeče. Při výpadku zdroje dat mohou v protokolu upozornění chybět záznamy.

<a name="market-data"></a>

## Tržní data a soukromí

Grafy v reálném čase využívají veřejná rozhraní API burz. Ceny můžete sledovat i bez účtu nebo klíče API. V části <strong>Zdroje dat</strong> vyberte, ke kterým zdrojům dat se aplikace smí připojit.

XA Charts neodesílá statistiky používání. Poskytovatelé dat vidí požadavky na tržní data. Volitelné integrace mohou vyžadovat přihlašovací údaje a odesílat upozornění na místa, která si zvolíte.

<a name="known-issues"></a>

## Známé problémy

Některé burzy blokují požadavky podle země IP adresy. Může také dojít k výpadku služby. VPN používejte pouze tehdy, pokud to dovolují místní zákony a podmínky burzy.

1. <strong>XA Charts.exe</strong> → <strong>Zdroje dat</strong> · <strong>◉ Stav přenosu</strong> → <strong>Zdroje dat</strong>
2. <strong>Trhy</strong> → <strong>Hledat web nebo zdroj</strong> → `Coinbase`
3. Burza → **Zakázat**

Grafy a upozornění přestanou dostávat data z vypnutého zdroje. ↩ Zdroje dat → Vypnuto → Burza → **Povolit**

Jde o ranou verzi. Některé chyby mohou být dosud neopravené nebo neodhalené.

<a name="build-from-source"></a>

## Sestavení ze zdrojového kódu

Ve Windows x64 použijte čistou pracovní kopii repozitáře oddělenou od všech spuštěných instalací. Nainstalujte Node.js 26.15.1+ s npm, Python 3.12+, stabilní verzi Rustu s MSVC a Visual Studio Build Tools s podporou C++ a sadou Windows SDK. Ve složce projektu spusťte v prostředí PowerShell tyto příkazy.

```powershell
npm ci
npm test
python -B scripts/build.py --no-pause
& '.\XA Charts.exe'
```

Před nahrazením spustitelného souboru zkontroluje <a href="../../scripts/build.py">skript pro sestavení</a> závislosti, architekturu a verzi. Pokud jsou předepsané verze závislostí Rustu v mezipaměti, přidejte <code>--offline</code>.

Při výpočtech v jazyce Pine během tvorby svíčky skript <code>npm run setup:intrabar</code> zkontroluje běhové prostředí pracovního procesu a v případě potřeby stáhne ověřenou kopii. Toto prostředí už obsahují i <a href="../../packaging/README.md">balíčky pro Windows</a>.

## Ochrana pracovního prostoru

Exportujte rozložení z prohlížeče, zavřete desktopovou aplikaci a společně zálohujte <code>data/</code> a <code>Indicators/</code>. Při obnově použijte stejný profil prohlížeče, název hostitele a port. Úložiště prohlížeče používá i přenosná verze.

V hlášení chyby uveďte verzi, případně i <code>buildId</code>, kroky k zopakování chyby, očekávaný výsledek a skutečný výsledek. Ze snímků obrazovky a protokolů odstraňte soukromé údaje, tokeny a skripty. Nikdy nepřikládejte databázi ani instalační složku.

<a name="license"></a>

## Licence a poděkování

Na XA Charts se vztahuje licence <a href="../../LICENSE">AGPL-3.0-or-later</a>. Binární soubory distribuujte společně s odpovídajícím zdrojovým kódem a zachovejte <a href="../../notices/">právní upozornění třetích stran</a>. Na tržní data každého poskytovatele se vztahují jeho podmínky.

Grafy využívají knihovnu <a href="https://www.tradingview.com/lightweight-charts/">Lightweight Charts™ by TradingView</a>. XA Charts je nezávislý projekt bez vazby na TradingView.

<a name="languages"></a>

## 74 Jazyky

<p align="center" dir="ltr"><a href="af.md" lang="af" dir="auto">Afrikaans</a> · <a href="az.md" lang="az" dir="auto">Azərbaycanca</a> · <a href="id.md" lang="id" dir="auto">Bahasa Indonesia</a> · <a href="ms.md" lang="ms" dir="auto">Bahasa Melayu</a> · <a href="bs.md" lang="bs" dir="auto">Bosanski</a> · <a href="ca.md" lang="ca" dir="auto">Català</a> · <a href="cs.md" lang="cs" dir="auto">Čeština</a> · <a href="da.md" lang="da" dir="auto">Dansk</a> · <a href="de.md" lang="de" dir="auto">Deutsch</a> · <a href="et.md" lang="et" dir="auto">Eesti</a></p>

<p align="center" dir="ltr"><a href="../../README.md" lang="en" dir="auto">English</a> · <a href="es.md" lang="es" dir="auto">Español</a> · <a href="eu.md" lang="eu" dir="auto">Euskara</a> · <a href="fil.md" lang="fil" dir="auto">Filipino</a> · <a href="fr.md" lang="fr" dir="auto">Français</a> · <a href="ga.md" lang="ga" dir="auto">Gaeilge</a> · <a href="ha.md" lang="ha" dir="auto">Hausa</a> · <a href="hr.md" lang="hr" dir="auto">Hrvatski</a> · <a href="ig.md" lang="ig" dir="auto">Igbo</a> · <a href="is.md" lang="is" dir="auto">Íslenska</a></p>

<p align="center" dir="ltr"><a href="it.md" lang="it" dir="auto">Italiano</a> · <a href="sw.md" lang="sw" dir="auto">Kiswahili</a> · <a href="ku.md" lang="ku" dir="auto">Kurdî</a> · <a href="lv.md" lang="lv" dir="auto">Latviešu</a> · <a href="lt.md" lang="lt" dir="auto">Lietuvių</a> · <a href="hu.md" lang="hu" dir="auto">Magyar</a> · <a href="nl.md" lang="nl" dir="auto">Nederlands</a> · <a href="nb.md" lang="nb" dir="auto">Norsk bokmål</a> · <a href="pl.md" lang="pl" dir="auto">Polski</a> · <a href="pt-BR.md" lang="pt-BR" dir="auto">Português (Brasil)</a></p>

<p align="center" dir="ltr"><a href="pt-PT.md" lang="pt-PT" dir="auto">Português (Portugal)</a> · <a href="ro.md" lang="ro" dir="auto">Română</a> · <a href="sq.md" lang="sq" dir="auto">Shqip</a> · <a href="sk.md" lang="sk" dir="auto">Slovenčina</a> · <a href="sl.md" lang="sl" dir="auto">Slovenščina</a> · <a href="fi.md" lang="fi" dir="auto">Suomi</a> · <a href="sv.md" lang="sv" dir="auto">Svenska</a> · <a href="vi.md" lang="vi" dir="auto">Tiếng Việt</a> · <a href="tr.md" lang="tr" dir="auto">Türkçe</a> · <a href="el.md" lang="el" dir="auto">Ελληνικά</a></p>

<p align="center" dir="ltr"><a href="be.md" lang="be" dir="auto">Беларуская</a> · <a href="bg.md" lang="bg" dir="auto">Български</a> · <a href="mk.md" lang="mk" dir="auto">Македонски</a> · <a href="mn.md" lang="mn" dir="auto">Монгол</a> · <a href="ru.md" lang="ru" dir="auto">Русский</a> · <a href="sr.md" lang="sr" dir="auto">Српски</a> · <a href="uk.md" lang="uk" dir="auto">Українська</a> · <a href="kk.md" lang="kk" dir="auto">Қазақша</a> · <a href="hy.md" lang="hy" dir="auto">Հայերեն</a> · <a href="he.md" lang="he" dir="auto">עברית</a></p>

<p align="center" dir="ltr"><a href="ur.md" lang="ur" dir="auto">اردو</a> · <a href="ar.md" lang="ar" dir="auto">العربية</a> · <a href="fa.md" lang="fa" dir="auto">فارسی</a> · <a href="ps.md" lang="ps" dir="auto">پښتو</a> · <a href="ne.md" lang="ne" dir="auto">नेपाली</a> · <a href="mr.md" lang="mr" dir="auto">मराठी</a> · <a href="hi.md" lang="hi" dir="auto">हिन्दी</a> · <a href="bn.md" lang="bn" dir="auto">বাংলা</a> · <a href="pa.md" lang="pa" dir="auto">ਪੰਜਾਬੀ</a> · <a href="gu.md" lang="gu" dir="auto">ગુજરાતી</a></p>

<p align="center" dir="ltr"><a href="ta.md" lang="ta" dir="auto">தமிழ்</a> · <a href="te.md" lang="te" dir="auto">తెలుగు</a> · <a href="kn.md" lang="kn" dir="auto">ಕನ್ನಡ</a> · <a href="ml.md" lang="ml" dir="auto">മലയാളം</a> · <a href="th.md" lang="th" dir="auto">ไทย</a> · <a href="lo.md" lang="lo" dir="auto">ລາວ</a> · <a href="my.md" lang="my" dir="auto">မြန်မာ</a> · <a href="ka.md" lang="ka" dir="auto">ქართული</a> · <a href="ko.md" lang="ko" dir="auto">한국어</a> · <a href="am.md" lang="am" dir="auto">አማርኛ</a></p>

<p align="center" dir="ltr"><a href="km.md" lang="km" dir="auto">ខ្មែរ</a> · <a href="ja.md" lang="ja" dir="auto">日本語</a> · <a href="zh-Hans.md" lang="zh-Hans" dir="auto">简体中文</a> · <a href="zh-Hant.md" lang="zh-Hant" dir="auto">繁體中文</a></p>
