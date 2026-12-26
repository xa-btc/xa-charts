<h1 align="center"><img src="../../src/public/xa.png" alt="" width="42" height="42" align="absmiddle"> XA Charts</h1>

<p align="center"><strong>Bezplatné grafy kryptomien a cenové upozornenia pre Windows</strong><br>Porovnávajte aktuálne ceny na rôznych burzách, sledujte štyri grafy vedľa seba a nastavte si upozornenia, ktoré fungujú aj po zatvorení karty prehliadača.</p>

<p align="center"><a href="#market-data"><kbd>Vyžadujú sa kľúče API · Nie</kbd></a> &nbsp; <a href="#market-data"><kbd>Vyžaduje sa registrácia na burze · Nie</kbd></a> &nbsp; <a href="#market-data"><kbd>Telemetria aplikácie · Žiadna</kbd></a> &nbsp; <a href="#license"><kbd>Cena · Zadarmo</kbd></a></p>

<p align="center"><a href="https://xacharts.com/">xacharts.com</a> · <a href="https://github.com/xa-btc/xa-charts/releases/latest"><kbd>↓ Na stiahnutie pre Windows x64</kbd></a> · <a href="#get-started">Nastavenie</a> · <a href="#build-the-four-chart-view">Sprievodca</a> · <a href="#set-a-price-alert">Cenové upozornenia</a> · <a href="#known-issues">Známe problémy</a> · <a href="#build-from-source">Zostavenie zo zdrojového kódu</a> · <a href="../../CHANGELOG.md">Prehľad zmien</a> · <a href="#languages">74 Jazyky</a> · <a href="../../README.md">English</a></p>

<p align="center"><a href="../../docs/workspace.png"><img src="../../docs/workspace.png" alt="Štyri hodinové sviečkové grafy pre BTC, ETH, SOL a HYPE vedľa zoznamu sledovaných párov na Coinbase"></a></p>

<p align="center"><em>Na snímke obrazovky je osobná knižnica s 2 519 indikátormi. Balík pre Windows obsahuje <a href="../../Indicators/XA/">69 indikátorov XA</a>.</em></p>

## Čo ešte môžete vyskúšať

| Graf | Indikátory | Trhy |
| :--- | :--- | :--- |
| Rozloženia grafu (57) · 1×1 – 8×8 | <a href="../../Indicators/XA/">69 indikátorov XA</a> | Porovnať burzy |
| Vykreslenia | Objemový profil | Cenové upozornenia |
| Prehrávač | Editor Pine | Simulované obchodovanie |

- Na grafe s cenou v USD vyberte <strong>Porovnať burzy</strong> a porovnajte cenu toho istého aktíva na rôznych burzách.
- V časti <strong>Indikátory</strong> pridajte Bollingerove pásma alebo si v časti <strong>Editor Pine</strong> prezrite skript. Miera kompatibility s jazykom Pine závisí od konkrétneho skriptu.
- V prehliadači si precvičte obchodovanie pomocou funkcie <strong>Simulované obchodovanie</strong>. Simulované pokyny sa nikdy neodosielajú maklérovi.

<strong>Kopírovať .pine</strong> → <strong>Indicators/</strong> → <strong>Indikátory</strong> → <strong>Obnoviť</strong>

<a name="get-started"></a>

## Začíname vo Windows x64

Ak sú v časti <a href="https://github.com/xa-btc/xa-charts/releases/latest">Na stiahnutie pre Windows</a> k dispozícii inštalačný program alebo prenosný archív ZIP, vyberte si jednu z týchto možností alebo si aplikáciu <a href="#build-from-source">zostavte zo zdrojového kódu</a>. Balíky pre Windows nemajú digitálny podpis. Pred otvorením súboru overte jeho kontrolný súčet podľa zoznamu <code>SHA256SUMS.txt</code>.

Oba balíky pre Windows obsahujú Node.js. Nemusíte ho inštalovať samostatne.

1. Spustite inštalačný program alebo rozbaľte archív ZIP do priečinka, do ktorého môžete zapisovať. Súbor <code>XA Charts.exe</code> ponechajte spolu so sprievodnými súbormi.
2. Raz spustite <code>XA Charts.exe</code>. Skontrolujte nastavenia v časti <strong>Zdroje dát</strong> a ak sa prehliadač neotvorí automaticky, vyberte <strong>Otvoriť graf</strong>. Predvolený lokálny port je <code>4337</code>.
3. Otvorte <strong>Zoznam sledovaných</strong> a vyberte burzu a obchodný pár, napríklad <code>BTC-USD</code> na Coinbase.

Už používate XA Charts? <a href="../../packaging/README.md#upgrade-a-workspace">Zálohujte si pracovný priestor</a> ešte pred nahradením akýchkoľvek súborov.

<a name="build-the-four-chart-view"></a>

## Ako zobraziť štyri grafy ako na snímke

Zmenila sa cena bitcoinu skôr ako cena etheru? Zarovnajte sviečky podľa času a zistite, ktorá cena sa zmenila ako prvá.

1. V časti <strong>Rozloženie grafu</strong> vyberte <code>2×2</code>. Všetky štyri grafy ponechajte v jednej skupine.
2. V časti <strong>Synchronizácia v rozložení</strong> zapnite možnosti <strong>Časový rámec</strong>, <strong>Rozsah dátumov</strong> a <strong>Križnica</strong>. Možnosť <strong>Symbol</strong> nechajte vypnutú, aby si každý graf zachoval vlastný pár.
3. Postupne kliknite na jednotlivé grafy a zo zoznamu sledovaných párov na Coinbase vyberte <code>BTC-USD</code>, <code>ETH-USD</code>, <code>SOL-USD</code> a <code>HYPE-USD</code>. Namiesto ktoréhokoľvek z nich môžete použiť iný dostupný pár.
4. Vyberte <code>1h</code> a pohybom krížového kurzora porovnajte rovnaký okamih na všetkých štyroch grafoch. Obrázok uložíte výberom možnosti <strong>Urobiť snímku</strong> → <strong>Uložiť rozloženie PNG</strong>.

Časový rámec synchronizuje trvanie sviečok. Rozsah dátumov synchronizuje priblíženie.

<a name="set-a-price-alert"></a>

### Nastavenie cenového upozornenia

1. Na aktívnom grafe vyberte <strong>+ Upozornenie</strong>. V poli <strong>Podmienka</strong> vyberte <strong>cena pretne úroveň</strong>, zadajte cenu a v poli <strong>Doručenie</strong> vyberte <strong>Len záznam v logu</strong>.
2. Vyberte <strong>Vytvoriť upozornenie</strong>. Keď cena prekročí nastavenú hranicu, pozrite si záznam v časti <strong>Denník upozornení</strong>.

Nechajte počítačovú aplikáciu spustenú a zabráňte prechodu počítača do režimu spánku. Zvuky a kontextové okná vyžadujú otvorenú kartu prehliadača. Pri výpadku zdroja údajov môžu v denníku upozornení chýbať záznamy.

<a name="market-data"></a>

## Trhové údaje a súkromie

Grafy v reálnom čase využívajú verejné rozhrania API búrz. Ceny môžete sledovať aj bez účtu alebo kľúča API. V časti <strong>Zdroje dát</strong> vyberte, ku ktorým zdrojom údajov sa aplikácia môže pripojiť.

XA Charts neodosiela štatistiky používania. Poskytovatelia údajov vidia požiadavky na trhové údaje. Voliteľné integrácie môžu vyžadovať prihlasovacie údaje a odosielať upozornenia na miesta, ktoré si vyberiete.

<a name="known-issues"></a>

## Známe problémy

Niektoré burzy blokujú požiadavky podľa krajiny IP adresy. Možné sú aj výpadky služby. VPN používajte iba vtedy, ak to povoľujú miestne zákony a podmienky burzy.

1. <strong>XA Charts.exe</strong> → <strong>Zdroje dát</strong> · <strong>◉ Stav prístupu</strong> → <strong>Zdroje dát</strong>
2. <strong>Trhy</strong> → <strong>Hľadať stránku alebo kanál</strong> → `Coinbase`
3. Burza → **Zakázať**

Grafy a upozornenia prestanú dostávať údaje z vypnutého zdroja. ↩ Zdroje dát → Vypnuté → Burza → **Povoliť**

Ide o skorú verziu. Môžu v nej byť ešte neopravené alebo neodhalené chyby.

<a name="build-from-source"></a>

## Zostavenie zo zdrojového kódu

Vo Windows x64 použite čistú pracovnú kópiu repozitára oddelenú od všetkých spustených inštalácií. Nainštalujte Node.js 26.15.1+ s npm, Python 3.12+, stabilnú verziu Rustu s MSVC a Visual Studio Build Tools s podporou C++ a súpravou Windows SDK. V priečinku projektu spustite v prostredí PowerShell tieto príkazy.

```powershell
npm ci
npm test
python -B scripts/build.py --no-pause
& '.\XA Charts.exe'
```

Pred nahradením spustiteľného súboru skontroluje <a href="../../scripts/build.py">skript na zostavenie</a> závislosti, architektúru a verziu. Ak sú predpísané verzie závislostí Rustu vo vyrovnávacej pamäti, pridajte <code>--offline</code>.

Pri výpočtoch v jazyku Pine počas tvorby sviečky skript <code>npm run setup:intrabar</code> skontroluje prostredie pracovného procesu a v prípade potreby stiahne overenú kópiu. Toto prostredie už obsahujú aj <a href="../../packaging/README.md">balíky pre Windows</a>.

## Ochrana pracovného priestoru

Exportujte rozloženia z prehliadača, zatvorte počítačovú aplikáciu a spoločne zálohujte <code>data/</code> a <code>Indicators/</code>. Pri obnove použite rovnaký profil prehliadača, názov hostiteľa a port. Aj prenosná verzia používa úložisko prehliadača.

V hlásení chyby uveďte verziu, prípadne aj <code>buildId</code>, kroky na zopakovanie chyby, očakávaný výsledok a skutočný výsledok. Zo snímok obrazovky a denníkov odstráňte súkromné údaje, tokeny a skripty. Nikdy neprikladajte databázu ani inštalačný priečinok.

<a name="license"></a>

## Licencia a poďakovanie

Na XA Charts sa vzťahuje licencia <a href="../../LICENSE">AGPL-3.0-or-later</a>. Binárne súbory distribuujte spolu so zodpovedajúcim zdrojovým kódom a zachovajte <a href="../../notices/">právne upozornenia tretích strán</a>. Na trhové údaje každého poskytovateľa sa vzťahujú jeho podmienky.

Grafy využívajú knižnicu <a href="https://www.tradingview.com/lightweight-charts/">Lightweight Charts™ by TradingView</a>. XA Charts je nezávislý projekt bez väzby na TradingView.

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
