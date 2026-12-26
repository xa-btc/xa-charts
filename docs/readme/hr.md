<h1 align="center"><img src="../../src/public/xa.png" alt="" width="42" height="42" align="absmiddle"> XA Charts</h1>

<p align="center"><strong>Besplatni grafikoni kriptovaluta i upozorenja o cijenama za Windows</strong><br>Usporedite cijene uživo na različitim burzama, proučite četiri grafikona jedan uz drugi i postavite upozorenja koja ostaju aktivna i nakon što zatvorite karticu preglednika.</p>

<p align="center"><a href="#market-data"><kbd>Potrebni API ključevi · Ne</kbd></a> &nbsp; <a href="#market-data"><kbd>Potrebna registracija na burzi · Ne</kbd></a> &nbsp; <a href="#market-data"><kbd>Telemetrija aplikacije · Nema</kbd></a> &nbsp; <a href="#license"><kbd>Cijena · Besplatno</kbd></a></p>

<p align="center"><a href="https://xacharts.com/">xacharts.com</a> · <a href="https://github.com/xa-btc/xa-charts/releases/latest"><kbd>↓ Preuzimanja za Windows x64</kbd></a> · <a href="#get-started">Postavljanje</a> · <a href="#build-the-four-chart-view">Vodič korak po korak</a> · <a href="#set-a-price-alert">Upozorenja o cijenama</a> · <a href="#known-issues">Poznati problemi</a> · <a href="#build-from-source">Izrada iz izvornog koda</a> · <a href="../../CHANGELOG.md">Popis promjena</a> · <a href="#languages">74 Jezici</a> · <a href="../../README.md">English</a></p>

<p align="center"><a href="../../docs/workspace.png"><img src="../../docs/workspace.png" alt="Četiri grafikona sa satnim svijećama za BTC, ETH, SOL i HYPE uz popis za praćenje na burzi Coinbase"></a></p>

<p align="center"><em>Snimka zaslona prikazuje osobnu zbirku s 2.519 indikatora. Paket za Windows uključuje <a href="../../Indicators/XA/">69 XA indikatora</a>.</em></p>

## Što još možete isprobati

| Grafikon | Pokazatelji | Tržišta |
| :--- | :--- | :--- |
| Rasporedi grafova (57) · 1×1 – 8×8 | <a href="../../Indicators/XA/">69 XA indikatora</a> | Usporedi burze |
| Crtanja | Volumenski profil | Cijelna upozorenja |
| Ponovna reprodukcija | Uređivač za Pine | Simulirano trgovanje |

- Na grafikonu s cijenama u američkim dolarima (USD) odaberite <strong>Usporedi burze</strong> kako biste provjerili cijenu iste imovine na različitim burzama.
- U odjeljku <strong>Pokazatelji</strong> dodajte Bollingerove pojaseve ili pregledajte skriptu u odjeljku <strong>Uređivač za Pine</strong>. Razina podrške za Pine ovisi o skripti.
- Vježbajte u pregledniku uz opciju <strong>Simulirano trgovanje</strong>. Simulirani nalozi nikada se ne šalju brokeru.

<strong>Kopiraj .pine</strong> → <strong>Indicators/</strong> → <strong>Pokazatelji</strong> → <strong>Osveži</strong>

<a name="get-started"></a>

## Prvi koraci u sustavu Windows x64

Ako su dostupni, u odjeljku <a href="https://github.com/xa-btc/xa-charts/releases/latest">Preuzimanja za Windows</a> odaberite instalacijski program ili prijenosnu ZIP arhivu. Možete i <a href="#build-from-source">izraditi aplikaciju iz izvornog koda</a>. Paketi za Windows nemaju digitalni potpis. Prije otvaranja usporedite kontrolni zbroj datoteke s vrijednošću na poveznici <code>SHA256SUMS.txt</code>.

Oba paketa za Windows uključuju Node.js. Ne morate ga zasebno instalirati.

1. Pokrenite instalacijski program ili raspakirajte ZIP arhivu u mapu u koju imate pravo pisanja. Datoteku <code>XA Charts.exe</code> držite u istoj mapi s pratećim datotekama.
2. Jednom pokrenite <code>XA Charts.exe</code>. Pregledajte postavke u odjeljku <strong>Izvori podataka</strong>, a zatim odaberite <strong>Otvori graf</strong> ako se preglednik ne otvori automatski. Zadani lokalni priključak je <code>4337</code>.
3. Otvorite <strong>Popis za praćenje</strong> pa odaberite burzu i par za trgovanje, primjerice <code>BTC-USD</code> na burzi Coinbase.

Već koristite XA Charts? <a href="../../packaging/README.md#upgrade-a-workspace">Izradite sigurnosnu kopiju radnog prostora</a> prije zamjene bilo koje datoteke.

<a name="build-the-four-chart-view"></a>

## Kako dobiti isti prikaz s četiri grafikona

Je li se cijena bitcoina promijenila prije cijene ethera? Poravnajte svijeće kako biste vidjeli koja se cijena prva promijenila.

1. U odjeljku <strong>Raspored grafa</strong> odaberite <code>2×2</code>. Sva četiri grafikona ostavite u istoj grupi.
2. U odjeljku <strong>Sinkroniziraj u rasporedu</strong> uključite opcije <strong>Interval</strong>, <strong>Raspon datuma</strong> i <strong>Križnica</strong>. Opciju <strong>Simbol</strong> ostavite isključenom kako bi svaki grafikon zadržao svoj par.
3. Redom odaberite svaki grafikon i dodijelite mu jedan od parova s popisa za praćenje na burzi Coinbase (<code>BTC-USD</code>, <code>ETH-USD</code>, <code>SOL-USD</code> i <code>HYPE-USD</code>). Svaki od njih možete zamijeniti bilo kojim dostupnim parom.
4. Odaberite <code>1h</code> i pomičite križni pokazivač kako biste usporedili isti trenutak na sva četiri grafikona. Za spremanje slike odaberite <strong>Uzmi sliku</strong> → <strong>Spremi raspodjelu u PNG</strong>.

Interval usklađuje trajanje svijeća. Raspon datuma usklađuje zumiranje.

<a name="set-a-price-alert"></a>

### Postavljanje upozorenja o cijeni

1. Na aktivnom grafikonu odaberite <strong>+ Obavijest</strong>. Postavite <strong>Uvjet</strong> na <strong>cijena prelazi razinu</strong>, unesite cijenu i postavite <strong>Dostava</strong> na <strong>Samo dnevnik upozorenja</strong>.
2. Odaberite <strong>Stvorite upozorenje</strong>. Kad cijena prijeđe zadanu razinu, provjerite zapis u odjeljku <strong>Dnevnik upozorenja</strong>.

Ostavite aplikaciju za računalo pokrenutu i spriječite prelazak računala u stanje mirovanja. Za zvučna upozorenja i skočne prozore kartica preglednika mora ostati otvorena. Zbog prekida u dotoku podataka neki zapisi mogu izostati iz dnevnika upozorenja.

<a name="market-data"></a>

## Tržišni podaci i privatnost

Grafikoni uživo koriste javne API-je burzi. Cijene možete pratiti bez računa ili API ključa. U odjeljku <strong>Izvori podataka</strong> odaberite s kojim se izvorima podataka aplikacija smije povezati.

XA Charts ne šalje podatke o korištenju aplikacije. Davatelji podataka vide zahtjeve za tržišne podatke. Dodatne integracije mogu zahtijevati podatke za prijavu i slati upozorenja na odredišta koja odaberete.

<a name="known-issues"></a>

## Poznati problemi

Neke burze blokiraju zahtjeve prema državi IP adrese. Mogući su i prekidi usluge. VPN koristite samo ako to dopuštaju lokalni zakoni i uvjeti burze.

1. <strong>XA Charts.exe</strong> → <strong>Izvori podataka</strong> · <strong>◉ Status feeda</strong> → <strong>Izvori podataka</strong>
2. <strong>Tržišta</strong> → <strong>Pretraživanje stranice ili izvora</strong> → `Coinbase`
3. Burza → **Onemogući**

Grafikoni i upozorenja više ne primaju podatke iz isključenog izvora. ↩ Izvori podataka → Isključeno → Burza → **Omogući**

Ovo je rana verzija. Moguće su još neispravljene ili neotkrivene pogreške.

<a name="build-from-source"></a>

## Izrada iz izvornog koda

Na sustavu Windows x64 koristite čistu kopiju repozitorija, odvojenu od svih pokrenutih instalacija. Instalirajte Node.js 26.15.1+ s alatom npm, Python 3.12+, stabilnu verziju jezika Rust s alatom MSVC te Visual Studio Build Tools s podrškom za C++ i paketom Windows SDK. U mapi projekta pokrenite sljedeće naredbe u okruženju PowerShell.

```powershell
npm ci
npm test
python -B scripts/build.py --no-pause
& '.\XA Charts.exe'
```

Prije zamjene izvršne datoteke <a href="../../scripts/build.py">skripta za izradu aplikacije</a> provjerava ovisnosti, arhitekturu i verziju. Dodajte <code>--offline</code> ako su točno određene verzije ovisnosti za Rust već u predmemoriji.

Za izračune u jeziku Pine unutar jedne svijeće <code>npm run setup:intrabar</code> provjerava izvršno okruženje radnog procesa i po potrebi preuzima provjerenu kopiju. To okruženje već sadrže <a href="../../packaging/README.md">paketi za Windows</a>.

## Zaštitite svoj radni prostor

Izvezite rasporede grafikona iz preglednika, zatvorite aplikaciju za računalo i zajedno sigurnosno kopirajte <code>data/</code> i <code>Indicators/</code>. Pri vraćanju podataka koristite isti profil preglednika, naziv računala i priključak. I prijenosna verzija koristi pohranu preglednika.

U prijavi pogreške navedite verziju, <code>buildId</code> ako je dostupan, korake za ponavljanje pogreške te očekivani i stvarni rezultat. Sa snimki zaslona i iz dnevnika uklonite privatne podatke, tokene i skripte. Nikada ne prilažite bazu podataka ni instalacijsku mapu.

<a name="license"></a>

## Licenca i zasluge

XA Charts dostupan je pod licencom <a href="../../LICENSE">AGPL-3.0-or-later</a>. Uz binarne datoteke distribuirajte odgovarajući izvorni kod i zadržite <a href="../../notices/">obavijesti trećih strana</a>. Na tržišne podatke svakog davatelja primjenjuju se njegovi uvjeti korištenja.

Grafikoni koriste biblioteku <a href="https://www.tradingview.com/lightweight-charts/">Lightweight Charts™ by TradingView</a>. XA Charts je neovisan o platformi TradingView.

<a name="languages"></a>

## 74 Jezici

<p align="center" dir="ltr"><a href="af.md" lang="af" dir="auto">Afrikaans</a> · <a href="az.md" lang="az" dir="auto">Azərbaycanca</a> · <a href="id.md" lang="id" dir="auto">Bahasa Indonesia</a> · <a href="ms.md" lang="ms" dir="auto">Bahasa Melayu</a> · <a href="bs.md" lang="bs" dir="auto">Bosanski</a> · <a href="ca.md" lang="ca" dir="auto">Català</a> · <a href="cs.md" lang="cs" dir="auto">Čeština</a> · <a href="da.md" lang="da" dir="auto">Dansk</a> · <a href="de.md" lang="de" dir="auto">Deutsch</a> · <a href="et.md" lang="et" dir="auto">Eesti</a></p>

<p align="center" dir="ltr"><a href="../../README.md" lang="en" dir="auto">English</a> · <a href="es.md" lang="es" dir="auto">Español</a> · <a href="eu.md" lang="eu" dir="auto">Euskara</a> · <a href="fil.md" lang="fil" dir="auto">Filipino</a> · <a href="fr.md" lang="fr" dir="auto">Français</a> · <a href="ga.md" lang="ga" dir="auto">Gaeilge</a> · <a href="ha.md" lang="ha" dir="auto">Hausa</a> · <a href="hr.md" lang="hr" dir="auto">Hrvatski</a> · <a href="ig.md" lang="ig" dir="auto">Igbo</a> · <a href="is.md" lang="is" dir="auto">Íslenska</a></p>

<p align="center" dir="ltr"><a href="it.md" lang="it" dir="auto">Italiano</a> · <a href="sw.md" lang="sw" dir="auto">Kiswahili</a> · <a href="ku.md" lang="ku" dir="auto">Kurdî</a> · <a href="lv.md" lang="lv" dir="auto">Latviešu</a> · <a href="lt.md" lang="lt" dir="auto">Lietuvių</a> · <a href="hu.md" lang="hu" dir="auto">Magyar</a> · <a href="nl.md" lang="nl" dir="auto">Nederlands</a> · <a href="nb.md" lang="nb" dir="auto">Norsk bokmål</a> · <a href="pl.md" lang="pl" dir="auto">Polski</a> · <a href="pt-BR.md" lang="pt-BR" dir="auto">Português (Brasil)</a></p>

<p align="center" dir="ltr"><a href="pt-PT.md" lang="pt-PT" dir="auto">Português (Portugal)</a> · <a href="ro.md" lang="ro" dir="auto">Română</a> · <a href="sq.md" lang="sq" dir="auto">Shqip</a> · <a href="sk.md" lang="sk" dir="auto">Slovenčina</a> · <a href="sl.md" lang="sl" dir="auto">Slovenščina</a> · <a href="fi.md" lang="fi" dir="auto">Suomi</a> · <a href="sv.md" lang="sv" dir="auto">Svenska</a> · <a href="vi.md" lang="vi" dir="auto">Tiếng Việt</a> · <a href="tr.md" lang="tr" dir="auto">Türkçe</a> · <a href="el.md" lang="el" dir="auto">Ελληνικά</a></p>

<p align="center" dir="ltr"><a href="be.md" lang="be" dir="auto">Беларуская</a> · <a href="bg.md" lang="bg" dir="auto">Български</a> · <a href="mk.md" lang="mk" dir="auto">Македонски</a> · <a href="mn.md" lang="mn" dir="auto">Монгол</a> · <a href="ru.md" lang="ru" dir="auto">Русский</a> · <a href="sr.md" lang="sr" dir="auto">Српски</a> · <a href="uk.md" lang="uk" dir="auto">Українська</a> · <a href="kk.md" lang="kk" dir="auto">Қазақша</a> · <a href="hy.md" lang="hy" dir="auto">Հայերեն</a> · <a href="he.md" lang="he" dir="auto">עברית</a></p>

<p align="center" dir="ltr"><a href="ur.md" lang="ur" dir="auto">اردو</a> · <a href="ar.md" lang="ar" dir="auto">العربية</a> · <a href="fa.md" lang="fa" dir="auto">فارسی</a> · <a href="ps.md" lang="ps" dir="auto">پښتو</a> · <a href="ne.md" lang="ne" dir="auto">नेपाली</a> · <a href="mr.md" lang="mr" dir="auto">मराठी</a> · <a href="hi.md" lang="hi" dir="auto">हिन्दी</a> · <a href="bn.md" lang="bn" dir="auto">বাংলা</a> · <a href="pa.md" lang="pa" dir="auto">ਪੰਜਾਬੀ</a> · <a href="gu.md" lang="gu" dir="auto">ગુજરાતી</a></p>

<p align="center" dir="ltr"><a href="ta.md" lang="ta" dir="auto">தமிழ்</a> · <a href="te.md" lang="te" dir="auto">తెలుగు</a> · <a href="kn.md" lang="kn" dir="auto">ಕನ್ನಡ</a> · <a href="ml.md" lang="ml" dir="auto">മലയാളം</a> · <a href="th.md" lang="th" dir="auto">ไทย</a> · <a href="lo.md" lang="lo" dir="auto">ລາວ</a> · <a href="my.md" lang="my" dir="auto">မြန်မာ</a> · <a href="ka.md" lang="ka" dir="auto">ქართული</a> · <a href="ko.md" lang="ko" dir="auto">한국어</a> · <a href="am.md" lang="am" dir="auto">አማርኛ</a></p>

<p align="center" dir="ltr"><a href="km.md" lang="km" dir="auto">ខ្មែរ</a> · <a href="ja.md" lang="ja" dir="auto">日本語</a> · <a href="zh-Hans.md" lang="zh-Hans" dir="auto">简体中文</a> · <a href="zh-Hant.md" lang="zh-Hant" dir="auto">繁體中文</a></p>
