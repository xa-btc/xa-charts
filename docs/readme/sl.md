<h1 align="center"><img src="../../src/public/xa.png" alt="" width="42" height="42" align="absmiddle"> XA Charts</h1>

<p align="center"><strong>Brezplačni grafikoni kriptovalut in cenovna opozorila za Windows</strong><br>Sproti primerjajte cene na različnih borzah, preučujte štiri grafikone drugega ob drugem in nastavite opozorila, ki ostanejo dejavna tudi po zaprtju zavihka v brskalniku.</p>

<p align="center"><a href="#market-data"><kbd>Zahtevani ključi API · Ne</kbd></a> &nbsp; <a href="#market-data"><kbd>Zahtevana registracija na borzi · Ne</kbd></a> &nbsp; <a href="#market-data"><kbd>Telemetrija aplikacije · Brez</kbd></a> &nbsp; <a href="#license"><kbd>Cena · Brezplačno</kbd></a></p>

<p align="center"><a href="https://xacharts.com/">xacharts.com</a> · <a href="https://github.com/xa-btc/xa-charts/releases/latest"><kbd>↓ Prenosi za Windows x64</kbd></a> · <a href="#get-started">Nastavitev</a> · <a href="#build-the-four-chart-view">Vodnik po korakih</a> · <a href="#set-a-price-alert">Cenovna opozorila</a> · <a href="#known-issues">Znane težave</a> · <a href="#build-from-source">Prevajanje iz izvorne kode</a> · <a href="../../CHANGELOG.md">Dnevnik sprememb</a> · <a href="#languages">74 Jeziki</a> · <a href="../../README.md">English</a></p>

<p align="center"><a href="../../docs/workspace.png"><img src="../../docs/workspace.png" alt="Štirje grafikoni z enournimi svečami za BTC, ETH, SOL in HYPE ob seznamu za spremljanje na borzi Coinbase"></a></p>

<p align="center"><em>Na posnetku zaslona je osebna zbirka z 2.519 kazalniki. Paket za Windows vključuje <a href="../../Indicators/XA/">69 kazalnikov XA</a>.</em></p>

## Dodatne možnosti za raziskovanje

| Grafikon | Kazalniki | Trgi |
| :--- | :--- | :--- |
| Razporedbe grafov (57) · 1×1 – 8×8 | <a href="../../Indicators/XA/">69 kazalnikov XA</a> | Primerjajte borze |
| Narisano | Volumenski profil | Opozorila na ceno |
| Predvajanje | Urejevalnik Pine | Simulirano trgovanje |

- Na grafikonu s cenami v USD izberite <strong>Primerjajte borze</strong>, da preverite ceno istega sredstva na različnih borzah.
- V razdelku <strong>Kazalniki</strong> dodajte Bollingerjeve pasove ali pa v razdelku <strong>Urejevalnik Pine</strong> preglejte skript. Združljivost z jezikom Pine je odvisna od skripta.
- Vadite v brskalniku z možnostjo <strong>Simulirano trgovanje</strong>. Simulirana naročila se nikoli ne pošljejo posredniku.

<strong>Kopiraj .pine</strong> → <strong>Indicators/</strong> → <strong>Kazalniki</strong> → <strong>Osveži</strong>

<a name="get-started"></a>

## Prvi koraki v sistemu Windows x64

Če sta na voljo, v razdelku <a href="https://github.com/xa-btc/xa-charts/releases/latest">Prenosi za Windows</a> izberite namestitveni program ali arhiv ZIP s prenosno različico. Aplikacijo lahko tudi <a href="#build-from-source">prevedete iz izvorne kode</a>. Paketi za Windows niso digitalno podpisani. Preden odprete datoteko, primerjajte njeno kontrolno vsoto z objavljeno v <code>SHA256SUMS.txt</code>.

Oba paketa za Windows vključujeta Node.js. Ni ga treba namestiti posebej.

1. Zaženite namestitveni program ali razširite arhiv ZIP v mapo, v katero lahko pišete. Datoteko <code>XA Charts.exe</code> pustite skupaj s spremljevalnimi datotekami.
2. Enkrat zaženite <code>XA Charts.exe</code>. Preglejte nastavitve v razdelku <strong>Viri podatkov</strong> in izberite <strong>Odpri graf</strong>, če se brskalnik ne odpre samodejno. Privzeta lokalna vrata so <code>4337</code>.
3. Odprite <strong>Seznam za spremljanje</strong> ter izberite borzo in trgovalni par, na primer <code>BTC-USD</code> na borzi Coinbase.

Že uporabljate XA Charts? <a href="../../packaging/README.md#upgrade-a-workspace">Varnostno kopirajte svoj delovni prostor</a>, preden zamenjate katero koli datoteko.

<a name="build-the-four-chart-view"></a>

## Ustvarite enak prikaz s štirimi grafikoni

Se je cena bitcoina spremenila pred ceno etra? Poravnajte sveče in preverite, katera cena se je spremenila prva.

1. V razdelku <strong>Razporedba grafa</strong> izberite <code>2×2</code>. Vse štiri grafikone pustite v isti skupini.
2. V razdelku <strong>Sinkroniziraj v razporeditvi</strong> vklopite <strong>Časovno obdobje</strong>, <strong>Razpon datumov</strong> in <strong>Prekrižnica</strong>. Možnost <strong>Simbol</strong> pustite izklopljeno, da vsak grafikon obdrži svoj par.
3. Po vrsti izberite vsak grafikon in mu s seznama za spremljanje na borzi Coinbase dodelite enega od parov <code>BTC-USD</code>, <code>ETH-USD</code>, <code>SOL-USD</code> in <code>HYPE-USD</code>. Vsakega lahko nadomestite s katerim koli drugim razpoložljivim parom.
4. Izberite <code>1h</code> in premikajte križni kazalec, da primerjate isti trenutek na vseh štirih grafikonih. Če želite shraniti sliko, izberite <strong>Nariši posnetek</strong> → <strong>Shrani razporeditev kot PNG</strong>.

Časovno obdobje uskladi trajanje sveč. Razpon datumov uskladi povečavo.

<a name="set-a-price-alert"></a>

### Nastavite cenovno opozorilo

1. Na dejavnem grafikonu izberite <strong>+ Obvestilo</strong>. V polju <strong>Pogoji</strong> izberite <strong>cena prečka raven</strong>, vnesite ceno in v polju <strong>Dostava</strong> izberite <strong>Samo dnevnik opozoril</strong>.
2. Izberite <strong>Ustvari opombo</strong>. Ko cena prečka nastavljeno raven, preverite <strong>Dnevnik opozoril</strong>.

Namizna aplikacija naj ostane zagnana, računalnik pa naj ne preide v stanje spanja. Za zvočna opozorila in pojavna okna mora biti zavihek v brskalniku odprt. Ob prekinitvi podatkovnega toka lahko v dnevniku opozoril manjkajo zapisi.

<a name="market-data"></a>

## Tržni podatki in zasebnost

Grafikoni v živo uporabljajo javne vmesnike API borz. Cene lahko spremljate brez računa ali ključa API. V razdelku <strong>Viri podatkov</strong> izberite, s katerimi viri podatkov se lahko aplikacija poveže.

XA Charts ne pošilja statistike uporabe. Ponudniki podatkov vidijo zahteve za tržne podatke. Dodatne povezave z drugimi storitvami lahko zahtevajo prijavne podatke in pošiljajo opozorila na izbrane cilje.

<a name="known-issues"></a>

## Znane težave

Nekatere borze blokirajo zahteve glede na državo naslova IP. Možne so tudi prekinitve storitve. VPN uporabljajte le, če to dovoljujejo lokalni zakoni in pogoji borze.

1. <strong>XA Charts.exe</strong> → <strong>Viri podatkov</strong> · <strong>◉ Status prehrane</strong> → <strong>Viri podatkov</strong>
2. <strong>Trgi</strong> → <strong>Iskanje spletnega mesta ali kanala</strong> → `Coinbase`
3. Borza → **Onemogoči**

Grafi in opozorila ne prejemajo več podatkov iz izklopljenega vira. ↩ Viri podatkov → Izklopljeno → Borza → **Omogoči**

To je zgodnja različica. Nekatere napake morda še niso odpravljene ali odkrite.

<a name="build-from-source"></a>

## Prevajanje iz izvorne kode

V sistemu Windows x64 uporabite čisto delovno kopijo repozitorija, ločeno od vseh delujočih namestitev. Namestite Node.js 26.15.1+ z npm, Python 3.12+, stabilno različico jezika Rust z MSVC in Visual Studio Build Tools s podporo za C++ in kompletom Windows SDK. V mapi projekta zaženite naslednje ukaze v PowerShellu.

```powershell
npm ci
npm test
python -B scripts/build.py --no-pause
& '.\XA Charts.exe'
```

Pred zamenjavo izvršljive datoteke <a href="../../scripts/build.py">skript za prevajanje</a> preveri odvisnosti, arhitekturo in različico. Dodajte <code>--offline</code>, če so zaklenjene različice odvisnosti za Rust v predpomnilniku.

Za izračune v jeziku Pine znotraj posamezne sveče <code>npm run setup:intrabar</code> preveri izvajalno okolje delovnega procesa in po potrebi prenese preverjeno kopijo. Okolje že vsebujejo <a href="../../packaging/README.md">paketi za Windows</a>.

## Zaščitite svoj delovni prostor

Izvozite postavitve iz brskalnika, zaprite namizno aplikacijo ter skupaj varnostno kopirajte <code>data/</code> in <code>Indicators/</code>. Pri obnovitvi uporabite isti profil brskalnika, isto ime gostitelja in ista vrata. Tudi prenosna različica uporablja shrambo brskalnika.

Ko prijavite napako, navedite različico, <code>buildId</code>, če je na voljo, korake za ponovitev napake ter pričakovani in dejanski rezultat. S posnetkov zaslona in iz dnevnikov odstranite zasebne podatke, žetone in skripte. Nikoli ne prilagajte podatkovne zbirke ali namestitvene mape.

<a name="license"></a>

## Licenca in zahvale

Za XA Charts velja licenca <a href="../../LICENSE">AGPL-3.0-or-later</a>. Binarne datoteke distribuirajte skupaj z ustrezno izvorno kodo in ohranite <a href="../../notices/">pravna obvestila tretjih oseb</a>. Za tržne podatke posameznega ponudnika veljajo njegovi pogoji.

Grafikoni uporabljajo <a href="https://www.tradingview.com/lightweight-charts/">Lightweight Charts™ by TradingView</a>. XA Charts je neodvisen od družbe TradingView.

<a name="languages"></a>

## 74 Jeziki

<p align="center" dir="ltr"><a href="af.md" lang="af" dir="auto">Afrikaans</a> · <a href="az.md" lang="az" dir="auto">Azərbaycanca</a> · <a href="id.md" lang="id" dir="auto">Bahasa Indonesia</a> · <a href="ms.md" lang="ms" dir="auto">Bahasa Melayu</a> · <a href="bs.md" lang="bs" dir="auto">Bosanski</a> · <a href="ca.md" lang="ca" dir="auto">Català</a> · <a href="cs.md" lang="cs" dir="auto">Čeština</a> · <a href="da.md" lang="da" dir="auto">Dansk</a> · <a href="de.md" lang="de" dir="auto">Deutsch</a> · <a href="et.md" lang="et" dir="auto">Eesti</a></p>

<p align="center" dir="ltr"><a href="../../README.md" lang="en" dir="auto">English</a> · <a href="es.md" lang="es" dir="auto">Español</a> · <a href="eu.md" lang="eu" dir="auto">Euskara</a> · <a href="fil.md" lang="fil" dir="auto">Filipino</a> · <a href="fr.md" lang="fr" dir="auto">Français</a> · <a href="ga.md" lang="ga" dir="auto">Gaeilge</a> · <a href="ha.md" lang="ha" dir="auto">Hausa</a> · <a href="hr.md" lang="hr" dir="auto">Hrvatski</a> · <a href="ig.md" lang="ig" dir="auto">Igbo</a> · <a href="is.md" lang="is" dir="auto">Íslenska</a></p>

<p align="center" dir="ltr"><a href="it.md" lang="it" dir="auto">Italiano</a> · <a href="sw.md" lang="sw" dir="auto">Kiswahili</a> · <a href="ku.md" lang="ku" dir="auto">Kurdî</a> · <a href="lv.md" lang="lv" dir="auto">Latviešu</a> · <a href="lt.md" lang="lt" dir="auto">Lietuvių</a> · <a href="hu.md" lang="hu" dir="auto">Magyar</a> · <a href="nl.md" lang="nl" dir="auto">Nederlands</a> · <a href="nb.md" lang="nb" dir="auto">Norsk bokmål</a> · <a href="pl.md" lang="pl" dir="auto">Polski</a> · <a href="pt-BR.md" lang="pt-BR" dir="auto">Português (Brasil)</a></p>

<p align="center" dir="ltr"><a href="pt-PT.md" lang="pt-PT" dir="auto">Português (Portugal)</a> · <a href="ro.md" lang="ro" dir="auto">Română</a> · <a href="sq.md" lang="sq" dir="auto">Shqip</a> · <a href="sk.md" lang="sk" dir="auto">Slovenčina</a> · <a href="sl.md" lang="sl" dir="auto">Slovenščina</a> · <a href="fi.md" lang="fi" dir="auto">Suomi</a> · <a href="sv.md" lang="sv" dir="auto">Svenska</a> · <a href="vi.md" lang="vi" dir="auto">Tiếng Việt</a> · <a href="tr.md" lang="tr" dir="auto">Türkçe</a> · <a href="el.md" lang="el" dir="auto">Ελληνικά</a></p>

<p align="center" dir="ltr"><a href="be.md" lang="be" dir="auto">Беларуская</a> · <a href="bg.md" lang="bg" dir="auto">Български</a> · <a href="mk.md" lang="mk" dir="auto">Македонски</a> · <a href="mn.md" lang="mn" dir="auto">Монгол</a> · <a href="ru.md" lang="ru" dir="auto">Русский</a> · <a href="sr.md" lang="sr" dir="auto">Српски</a> · <a href="uk.md" lang="uk" dir="auto">Українська</a> · <a href="kk.md" lang="kk" dir="auto">Қазақша</a> · <a href="hy.md" lang="hy" dir="auto">Հայերեն</a> · <a href="he.md" lang="he" dir="auto">עברית</a></p>

<p align="center" dir="ltr"><a href="ur.md" lang="ur" dir="auto">اردو</a> · <a href="ar.md" lang="ar" dir="auto">العربية</a> · <a href="fa.md" lang="fa" dir="auto">فارسی</a> · <a href="ps.md" lang="ps" dir="auto">پښتو</a> · <a href="ne.md" lang="ne" dir="auto">नेपाली</a> · <a href="mr.md" lang="mr" dir="auto">मराठी</a> · <a href="hi.md" lang="hi" dir="auto">हिन्दी</a> · <a href="bn.md" lang="bn" dir="auto">বাংলা</a> · <a href="pa.md" lang="pa" dir="auto">ਪੰਜਾਬੀ</a> · <a href="gu.md" lang="gu" dir="auto">ગુજરાતી</a></p>

<p align="center" dir="ltr"><a href="ta.md" lang="ta" dir="auto">தமிழ்</a> · <a href="te.md" lang="te" dir="auto">తెలుగు</a> · <a href="kn.md" lang="kn" dir="auto">ಕನ್ನಡ</a> · <a href="ml.md" lang="ml" dir="auto">മലയാളം</a> · <a href="th.md" lang="th" dir="auto">ไทย</a> · <a href="lo.md" lang="lo" dir="auto">ລາວ</a> · <a href="my.md" lang="my" dir="auto">မြန်မာ</a> · <a href="ka.md" lang="ka" dir="auto">ქართული</a> · <a href="ko.md" lang="ko" dir="auto">한국어</a> · <a href="am.md" lang="am" dir="auto">አማርኛ</a></p>

<p align="center" dir="ltr"><a href="km.md" lang="km" dir="auto">ខ្មែរ</a> · <a href="ja.md" lang="ja" dir="auto">日本語</a> · <a href="zh-Hans.md" lang="zh-Hans" dir="auto">简体中文</a> · <a href="zh-Hant.md" lang="zh-Hant" dir="auto">繁體中文</a></p>
