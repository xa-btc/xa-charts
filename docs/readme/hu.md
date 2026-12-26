<h1 align="center"><img src="../../src/public/xa.png" alt="" width="42" height="42" align="absmiddle"> XA Charts</h1>

<p align="center"><strong>Ingyenes kriptovaluta-grafikonok és árfolyamriasztások Windowsra</strong><br>Hasonlítsd össze valós időben a tőzsdék árfolyamait, vizsgálj négy grafikont egymás mellett, és állíts be riasztásokat, amelyek a böngészőlap bezárása után is működnek.</p>

<p align="center"><a href="#market-data"><kbd>Szükséges API-kulcs · Nem</kbd></a> &nbsp; <a href="#market-data"><kbd>Szükséges tőzsdei regisztráció · Nem</kbd></a> &nbsp; <a href="#market-data"><kbd>Alkalmazástelemetria · Nincs</kbd></a> &nbsp; <a href="#license"><kbd>Ár · Ingyenes</kbd></a></p>

<p align="center"><a href="https://xacharts.com/">xacharts.com</a> · <a href="https://github.com/xa-btc/xa-charts/releases/latest"><kbd>↓ Windows x64-letöltések</kbd></a> · <a href="#get-started">Beállítás</a> · <a href="#build-the-four-chart-view">Útmutató lépésről lépésre</a> · <a href="#set-a-price-alert">Árfolyamriasztások</a> · <a href="#known-issues">Ismert problémák</a> · <a href="#build-from-source">Fordítás forráskódból</a> · <a href="../../CHANGELOG.md">Változásnapló</a> · <a href="#languages">74 Nyelvek</a> · <a href="../../README.md">English</a></p>

<p align="center"><a href="../../docs/workspace.png"><img src="../../docs/workspace.png" alt="A BTC, az ETH, a SOL és a HYPE órás gyertyagrafikonjai a Coinbase figyelőlistája mellett"></a></p>

<p align="center"><em>A képernyőképen egy 2 519 indikátort tartalmazó személyes gyűjtemény látható. A Windows-csomagban <a href="../../Indicators/XA/">69 XA-indikátor</a> található.</em></p>

## További lehetőségek

| Grafikon | Indikátorok | Piac |
| :--- | :--- | :--- |
| Ábrázolási elrendezések (57) · 1×1 – 8×8 | <a href="../../Indicators/XA/">69 XA-indikátor</a> | Piacok összehasonlítása |
| Rajzolatok | Volumenprofil | Ár értesítések |
| Visszajátszás | Pine-szerkesztő | Szimulált kereskedés |

- Egy USD-alapú grafikonon válaszd az összehasonlítást (<strong>Piacok összehasonlítása</strong>), hogy megnézhesd ugyanannak az eszköznek az árfolyamát különböző tőzsdéken.
- Adj hozzá Bollinger-szalagokat az indikátorok közül (<strong>Indikátorok</strong>), vagy vizsgálj meg egy szkriptet a szerkesztőben (<strong>Pine-szerkesztő</strong>). A Pine-kompatibilitás szkriptenként eltérő.
- Gyakorold a kereskedést a böngésződben a szimulációs funkcióval (<strong>Szimulált kereskedés</strong>). A szimulált megbízások soha nem jutnak el brókerhez.

<strong>Másolás .pine</strong> → <strong>Indicators/</strong> → <strong>Indikátorok</strong> → <strong>Frissítés</strong>

<a name="get-started"></a>

## Első lépések Windows x64 rendszeren

Ha elérhető, válaszd a telepítőt vagy a hordozható változat ZIP-fájlját a letöltési oldalon (<a href="https://github.com/xa-btc/xa-charts/releases/latest">Windows-letöltések</a>), vagy <a href="#build-from-source">fordítsd le az alkalmazást forráskódból</a>. A Windows-csomagokon nincs digitális aláírás. Megnyitás előtt ellenőrizd a fájlt a közzétett ellenőrzőösszegek (<code>SHA256SUMS.txt</code>) alapján.

Mindkét Windows-csomag tartalmazza a Node.js-t, így nem kell külön telepíteni.

1. Futtasd a telepítőt, vagy bontsd ki a ZIP-fájlt egy írható mappába. Az <code>XA Charts.exe</code> fájlt tartsd a hozzá tartozó fájlokkal egy mappában.
2. Indítsd el egyszer az <code>XA Charts.exe</code> fájlt. Ellenőrizd a beállításokat (<strong>Adatforrások</strong>), majd ha a böngésző nem nyílik meg automatikusan, válaszd a következő lehetőséget: <strong>Nyitott grafikon</strong>. Az alapértelmezett helyi port a következő: <code>4337</code>.
3. Nyisd meg a figyelőlistát (<strong>Figyelőlista</strong>), majd válassz egy tőzsdét és egy kereskedési párt, például a Coinbase tőzsdén a <code>BTC-USD</code> párt.

Már használod az XA Charts alkalmazást? <a href="../../packaging/README.md#upgrade-a-workspace">Készíts biztonsági másolatot a munkaterületedről</a>, mielőtt bármilyen fájlt lecserélnél.

<a name="build-the-four-chart-view"></a>

## A négygrafikonos nézet létrehozása

A Bitcoin árfolyama hamarabb mozdult el, mint az Etheré? Igazítsd egymáshoz a gyertyákat az időtengelyen, hogy lásd, melyik árfolyam változott előbb.

1. Az elrendezés beállításainál (<strong>Grafikon elrendezése</strong>) válaszd a <code>2×2</code> lehetőséget. Mind a négy grafikont tartsd egy csoportban.
2. A szinkronizálási beállításoknál (<strong>Sincronizálás elrendezésben</strong>) kapcsold be a következőket: <strong>Idősík</strong>, <strong>Dátumtartomány</strong> és <strong>Horgony</strong>. A <strong>Szimbólum</strong> beállítást hagyd kikapcsolva, így minden grafikon megtartja a saját kereskedési párját.
3. Kattints sorban a grafikonokra, és válaszd ki a Coinbase figyelőlistájáról rendre a <code>BTC-USD</code>, <code>ETH-USD</code>, <code>SOL-USD</code> és <code>HYPE-USD</code> párokat. Bármelyiket lecserélheted más elérhető párra.
4. Válaszd ki az órás időközt (<code>1h</code>), majd mozgasd a szálkeresztet, hogy mind a négy grafikonon ugyanazt az időpontot vizsgálhasd. A kép mentéséhez válaszd a <strong>Kép készítése</strong> → <strong>Elrendezés PNG mentése</strong> menüpontot.

Az idősík a gyertyák időtartamát, a dátumtartomány a nagyítást szinkronizálja.

<a name="set-a-price-alert"></a>

### Árfolyamriasztás beállítása

1. Az aktív grafikonon válaszd a <strong>+ Értesítés</strong> parancsot. A feltételnél (<strong>Kondíció</strong>) válaszd a <strong>az ár keresztezi a szintet</strong> lehetőséget, írd be az árfolyamot, majd a kézbesítésnél (<strong>Szállítás</strong>) válaszd a <strong>Csak napló</strong> lehetőséget.
2. Válaszd a <strong>Értesítés létrehozása</strong> parancsot. Amikor az árfolyam átlépi a megadott szintet, nézd meg a naplót (<strong>Riasztási napló</strong>).

Hagyd futni az asztali alkalmazást, és ne engedd, hogy a számítógép alvó állapotba kerüljön. A hangjelzésekhez és a felugró ablakokhoz nyitva kell tartani a böngészőlapot. Ha megszakad az adatfolyam, hiányos lehet a riasztási napló.

<a name="market-data"></a>

## Piaci adatok és adatvédelem

Az élő grafikonok a tőzsdék nyilvános API-jait használják. Fiók vagy API-kulcs nélkül is követheted az árfolyamokat. A(z) <strong>Adatforrások</strong> menüpontban kiválaszthatod, mely adatforrások kapcsolódhatnak.

Az XA Charts nem küld használati statisztikákat. Az adatszolgáltatók látják a piaci adatokra vonatkozó kéréseket. Az opcionális integrációk hitelesítési adatokat kérhetnek, és riasztásokat küldhetnek az általad választott célhelyekre.

<a name="known-issues"></a>

## Ismert problémák

Egyes tőzsdék az IP-cím országa alapján tiltják a kéréseket. Szolgáltatáskiesés is előfordulhat. VPN-t csak akkor használj, ha a helyi jogszabályok és a tőzsde feltételei megengedik.

1. <strong>XA Charts.exe</strong> → <strong>Adatforrások</strong> · <strong>◉ Adatforrás állapot</strong> → <strong>Adatforrások</strong>
2. <strong>Piac</strong> → <strong>Keresés oldal vagy forrás</strong> → `Coinbase`
3. Tőzsde → **Letiltás**

A grafikonok és riasztások nem kapnak több adatot a kikapcsolt forrásból. ↩ Adatforrások → Ki → Tőzsde → **Engedélyezés**

Ez egy korai kiadás. Maradhattak még javítatlan vagy fel nem fedezett hibák.

<a name="build-from-source"></a>

## Fordítás forráskódból

Windows x64 rendszeren használj tiszta munkapéldányt a forráskódból, minden futó telepítéstől elkülönítve. Telepítsd a Node.js 26.15.1-es vagy újabb verzióját az npm-mel, a Python 3.12-es vagy újabb verzióját, a Rust stabil kiadását az MSVC-vel, valamint a Visual Studio Build Tools csomagot a C++-eszközökkel és a Windows SDK-val. A következő parancsokat a projekt mappájából futtasd PowerShellben.

```powershell
npm ci
npm test
python -B scripts/build.py --no-pause
& '.\XA Charts.exe'
```

A futtatható fájl lecserélése előtt a <a href="../../scripts/build.py">fordítási szkript</a> ellenőrzi a függőségeket, az architektúrát és a verziót. Ha a Rust-függőségek rögzített verziói már a gyorsítótárban vannak, add hozzá az <code>--offline</code> kapcsolót.

A gyertyán belüli Pine-számításokhoz a <code>npm run setup:intrabar</code> ellenőrzi a háttérfolyamat futtatókörnyezetét, és szükség esetén letölt egy ellenőrzött példányt. A <a href="../../packaging/README.md">Windows-csomagok</a> már tartalmazzák ezt a környezetet.

## A munkaterület védelme

Exportáld az elrendezéseket a böngészőből, zárd be az asztali alkalmazást, majd készíts közös biztonsági másolatot a következőkről: <code>data/</code> és <code>Indicators/</code>. Visszaállításkor ugyanazt a böngészőprofilt, gépnevet és portot használd. A hordozható változat is használja a böngésző tárhelyét.

Hibajelentéskor add meg a verziót, ha elérhető, a <code>buildId</code> értékét, a hiba előidézésének lépéseit, valamint a várt és a tényleges eredményt. Távolítsd el a képernyőképekről és a naplókból a bizalmas adatokat, a hozzáférési tokeneket és a szkripteket. Soha ne csatolj adatbázist vagy telepítési mappát.

<a name="license"></a>

## Licenc és közreműködők

Az XA Charts a <a href="../../LICENSE">AGPL-3.0-or-later</a> licenc feltételei szerint használható. A bináris fájlokat a hozzájuk tartozó forráskóddal együtt terjeszd, és őrizd meg a következőket: <a href="../../notices/">harmadik felek közleményei</a>. Az egyes szolgáltatók piaci adataira az adott szolgáltató feltételei vonatkoznak.

A grafikonok a <a href="https://www.tradingview.com/lightweight-charts/">Lightweight Charts™ by TradingView</a> könyvtárat használják. Az XA Charts független a TradingView-tól.

<a name="languages"></a>

## 74 Nyelvek

<p align="center" dir="ltr"><a href="af.md" lang="af" dir="auto">Afrikaans</a> · <a href="az.md" lang="az" dir="auto">Azərbaycanca</a> · <a href="id.md" lang="id" dir="auto">Bahasa Indonesia</a> · <a href="ms.md" lang="ms" dir="auto">Bahasa Melayu</a> · <a href="bs.md" lang="bs" dir="auto">Bosanski</a> · <a href="ca.md" lang="ca" dir="auto">Català</a> · <a href="cs.md" lang="cs" dir="auto">Čeština</a> · <a href="da.md" lang="da" dir="auto">Dansk</a> · <a href="de.md" lang="de" dir="auto">Deutsch</a> · <a href="et.md" lang="et" dir="auto">Eesti</a></p>

<p align="center" dir="ltr"><a href="../../README.md" lang="en" dir="auto">English</a> · <a href="es.md" lang="es" dir="auto">Español</a> · <a href="eu.md" lang="eu" dir="auto">Euskara</a> · <a href="fil.md" lang="fil" dir="auto">Filipino</a> · <a href="fr.md" lang="fr" dir="auto">Français</a> · <a href="ga.md" lang="ga" dir="auto">Gaeilge</a> · <a href="ha.md" lang="ha" dir="auto">Hausa</a> · <a href="hr.md" lang="hr" dir="auto">Hrvatski</a> · <a href="ig.md" lang="ig" dir="auto">Igbo</a> · <a href="is.md" lang="is" dir="auto">Íslenska</a></p>

<p align="center" dir="ltr"><a href="it.md" lang="it" dir="auto">Italiano</a> · <a href="sw.md" lang="sw" dir="auto">Kiswahili</a> · <a href="ku.md" lang="ku" dir="auto">Kurdî</a> · <a href="lv.md" lang="lv" dir="auto">Latviešu</a> · <a href="lt.md" lang="lt" dir="auto">Lietuvių</a> · <a href="hu.md" lang="hu" dir="auto">Magyar</a> · <a href="nl.md" lang="nl" dir="auto">Nederlands</a> · <a href="nb.md" lang="nb" dir="auto">Norsk bokmål</a> · <a href="pl.md" lang="pl" dir="auto">Polski</a> · <a href="pt-BR.md" lang="pt-BR" dir="auto">Português (Brasil)</a></p>

<p align="center" dir="ltr"><a href="pt-PT.md" lang="pt-PT" dir="auto">Português (Portugal)</a> · <a href="ro.md" lang="ro" dir="auto">Română</a> · <a href="sq.md" lang="sq" dir="auto">Shqip</a> · <a href="sk.md" lang="sk" dir="auto">Slovenčina</a> · <a href="sl.md" lang="sl" dir="auto">Slovenščina</a> · <a href="fi.md" lang="fi" dir="auto">Suomi</a> · <a href="sv.md" lang="sv" dir="auto">Svenska</a> · <a href="vi.md" lang="vi" dir="auto">Tiếng Việt</a> · <a href="tr.md" lang="tr" dir="auto">Türkçe</a> · <a href="el.md" lang="el" dir="auto">Ελληνικά</a></p>

<p align="center" dir="ltr"><a href="be.md" lang="be" dir="auto">Беларуская</a> · <a href="bg.md" lang="bg" dir="auto">Български</a> · <a href="mk.md" lang="mk" dir="auto">Македонски</a> · <a href="mn.md" lang="mn" dir="auto">Монгол</a> · <a href="ru.md" lang="ru" dir="auto">Русский</a> · <a href="sr.md" lang="sr" dir="auto">Српски</a> · <a href="uk.md" lang="uk" dir="auto">Українська</a> · <a href="kk.md" lang="kk" dir="auto">Қазақша</a> · <a href="hy.md" lang="hy" dir="auto">Հայերեն</a> · <a href="he.md" lang="he" dir="auto">עברית</a></p>

<p align="center" dir="ltr"><a href="ur.md" lang="ur" dir="auto">اردو</a> · <a href="ar.md" lang="ar" dir="auto">العربية</a> · <a href="fa.md" lang="fa" dir="auto">فارسی</a> · <a href="ps.md" lang="ps" dir="auto">پښتو</a> · <a href="ne.md" lang="ne" dir="auto">नेपाली</a> · <a href="mr.md" lang="mr" dir="auto">मराठी</a> · <a href="hi.md" lang="hi" dir="auto">हिन्दी</a> · <a href="bn.md" lang="bn" dir="auto">বাংলা</a> · <a href="pa.md" lang="pa" dir="auto">ਪੰਜਾਬੀ</a> · <a href="gu.md" lang="gu" dir="auto">ગુજરાતી</a></p>

<p align="center" dir="ltr"><a href="ta.md" lang="ta" dir="auto">தமிழ்</a> · <a href="te.md" lang="te" dir="auto">తెలుగు</a> · <a href="kn.md" lang="kn" dir="auto">ಕನ್ನಡ</a> · <a href="ml.md" lang="ml" dir="auto">മലയാളം</a> · <a href="th.md" lang="th" dir="auto">ไทย</a> · <a href="lo.md" lang="lo" dir="auto">ລາວ</a> · <a href="my.md" lang="my" dir="auto">မြန်မာ</a> · <a href="ka.md" lang="ka" dir="auto">ქართული</a> · <a href="ko.md" lang="ko" dir="auto">한국어</a> · <a href="am.md" lang="am" dir="auto">አማርኛ</a></p>

<p align="center" dir="ltr"><a href="km.md" lang="km" dir="auto">ខ្មែរ</a> · <a href="ja.md" lang="ja" dir="auto">日本語</a> · <a href="zh-Hans.md" lang="zh-Hans" dir="auto">简体中文</a> · <a href="zh-Hant.md" lang="zh-Hant" dir="auto">繁體中文</a></p>
