<h1 align="center"><img src="../../src/public/xa.png" alt="" width="42" height="42" align="absmiddle"> XA Charts</h1>

<p align="center"><strong>Nemokami kriptovaliutų kainų grafikai ir įspėjimai apie kainas sistemai „Windows“</strong><br>Palyginkite kainas skirtingose biržose realiuoju laiku, nagrinėkite keturis greta esančius grafikus ir nustatykite įspėjimus, kurie veiks ir uždarius naršyklės kortelę.</p>

<p align="center"><a href="#market-data"><kbd>Reikia API raktų · Ne</kbd></a> &nbsp; <a href="#market-data"><kbd>Reikia registruotis biržoje · Ne</kbd></a> &nbsp; <a href="#market-data"><kbd>Programos telemetrija · Nėra</kbd></a> &nbsp; <a href="#license"><kbd>Kaina · Nemokama</kbd></a></p>

<p align="center"><a href="https://xacharts.com/">xacharts.com</a> · <a href="https://github.com/xa-btc/xa-charts/releases/latest"><kbd>↓ Atsisiuntimai sistemai „Windows x64“</kbd></a> · <a href="#get-started">Sąranka</a> · <a href="#build-the-four-chart-view">Nuoseklus vadovas</a> · <a href="#set-a-price-alert">Įspėjimai apie kainas</a> · <a href="#known-issues">Žinomos problemos</a> · <a href="#build-from-source">Kompiliavimas iš pirminio kodo</a> · <a href="../../CHANGELOG.md">Pakeitimų žurnalas</a> · <a href="#languages">74 Kalbos</a> · <a href="../../README.md">English</a></p>

<p align="center"><a href="../../docs/workspace.png"><img src="../../docs/workspace.png" alt="Keturi BTC, ETH, SOL ir HYPE valandinių žvakių grafikai šalia „Coinbase“ stebėjimo sąrašo"></a></p>

<p align="center"><em>Ekrano kopijoje matoma asmeninė biblioteka su 2 519 indikatorių. Į „Windows“ paketą įtraukti <a href="../../Indicators/XA/">69 XA indikatoriai</a>.</em></p>

## Kiti būdai tyrinėti rinką

| Grafikas | Indikatoriai | Rinka |
| :--- | :--- | :--- |
| Grafo išdėstymai (57) · 1×1 – 8×8 | <a href="../../Indicators/XA/">69 XA indikatoriai</a> | Palyginti rinkas |
| Žymėjimai | Prekybos apimties profilis | Kainos įspėjimai |
| Atkūrimas | Pine rengyklė | Virtuali prekyba |

- Grafike, kuriame kainos pateikiamos JAV doleriais (USD), pasirinkite <strong>Palyginti rinkas</strong> ir patikrinkite to paties turto kainą skirtingose biržose.
- Skiltyje <strong>Indikatoriai</strong> pridėkite Bolingerio juostas arba išnagrinėkite scenarijų rengyklėje <strong>Pine rengyklė</strong>. Suderinamumas su „Pine“ priklauso nuo scenarijaus.
- Praktikuokitės naršyklėje naudodami <strong>Virtuali prekyba</strong>. Imituojami pavedimai niekada nesiunčiami brokeriui.

<strong>Kopijuoti .pine</strong> → <strong>Indicators/</strong> → <strong>Indikatoriai</strong> → <strong>Atnaujinti</strong>

<a name="get-started"></a>

## Darbo pradžia sistemoje „Windows x64“

Skiltyje <a href="https://github.com/xa-btc/xa-charts/releases/latest">Atsisiuntimai sistemai „Windows“</a> pasirinkite diegimo programą arba nešiojamosios versijos ZIP archyvą, jei jie prieinami, arba <a href="#build-from-source">sukompiliuokite programą iš pirminio kodo</a>. „Windows“ paketai neturi skaitmeninio parašo. Prieš atidarydami failą palyginkite jo kontrolinę sumą su nurodytąja skiltyje <code>SHA256SUMS.txt</code>.

Abiejuose „Windows“ paketuose yra „Node.js“. Atskirai jo diegti nereikia.

1. Paleiskite diegimo programą arba išskleiskite ZIP archyvą į aplanką, kuriame turite teisę rašyti. Laikykite <code>XA Charts.exe</code> kartu su jo veikimui reikalingais failais.
2. Vieną kartą paleiskite <code>XA Charts.exe</code>. Peržiūrėkite skiltį <strong>Duomenų šaltiniai</strong> ir, jei naršyklė neatsidaro automatiškai, pasirinkite <strong>Atidaryti grafiką</strong>. Numatytasis vietinis prievadas yra <code>4337</code>.
3. Atverkite <strong>Stebėjimo sąrašas</strong> ir pasirinkite biržą bei prekybos porą, pavyzdžiui, <code>BTC-USD</code> biržoje „Coinbase“.

Jau naudojate „XA Charts“? <a href="../../packaging/README.md#upgrade-a-workspace">Sukurkite atsarginę darbo srities kopiją</a> prieš pakeisdami bet kokius failus.

<a name="build-the-four-chart-view"></a>

## Atkurkite keturių grafikų rodinį

Ar „Bitcoin“ kaina pasikeitė anksčiau už „Ether“ kainą? Sulygiuokite žvakes pagal laiką ir pamatysite, kuri kaina pasikeitė pirmiau.

1. Skiltyje <strong>Grafiko išdėstymas</strong> pasirinkite <code>2×2</code>. Visus keturis grafikus palikite vienoje grupėje.
2. Skiltyje <strong>Sintinti išdėstyje</strong> įjunkite <strong>Laikotarpis</strong>, <strong>Datų intervalas</strong> ir <strong>Kryžminis</strong>. Palikite parinktį <strong>Simbolis</strong> išjungtą, kad kiekviename grafike išliktų jo prekybos pora.
3. Paeiliui pažymėkite kiekvieną grafiką ir iš „Coinbase“ stebėjimo sąrašo pasirinkite atitinkamai <code>BTC-USD</code>, <code>ETH-USD</code>, <code>SOL-USD</code> ir <code>HYPE-USD</code>. Vietoje jų galite rinktis bet kurią prieinamą porą.
4. Pasirinkite <code>1h</code> ir judinkite kryželį, kad palygintumėte tą patį laiko momentą visuose keturiuose grafikuose. Norėdami išsaugoti vaizdą pasirinkite <strong>Užfiksuoti vaizdą</strong> → <strong>Išsaugoti išdėstymą PNG</strong>.

Laikotarpis sinchronizuoja žvakių trukmę. Datų intervalas sinchronizuoja mastelį.

<a name="set-a-price-alert"></a>

### Nustatykite įspėjimą apie kainą

1. Aktyviame grafike pasirinkite <strong>+ Pranešimas</strong>. Lauke <strong>Kondicija</strong> pasirinkite <strong>kaina kerta lygį</strong>, įveskite kainą ir lauke <strong>Tikrinimas</strong> pasirinkite <strong>Tik įspėjimų žurnalas</strong>.
2. Pasirinkite <strong>Sukurti pranešimą</strong>. Kai kaina kirs jūsų nustatytą ribą, peržiūrėkite skiltį <strong>Įspėjimų žurnalas</strong>.

Palikite darbalaukio programą veikti ir neleiskite kompiuteriui pereiti į miego režimą. Garsiniai signalai ir iškylantieji langai veikia tik tada, kai naršyklės kortelė atverta. Nutrūkus duomenų srautui, įspėjimų žurnale gali trūkti įrašų.

<a name="market-data"></a>

## Rinkos duomenys ir privatumas

Realiojo laiko grafikams naudojamos viešos biržų API. Kainas galite stebėti be paskyros ir API rakto. Skiltyje <strong>Duomenų šaltiniai</strong> pasirinkite, prie kurių duomenų srautų programai leidžiama jungtis.

„XA Charts“ nesiunčia naudojimo statistikos. Duomenų teikėjai mato rinkos duomenų užklausas. Papildomoms integracijoms gali reikėti prisijungimo duomenų, jos gali siųsti įspėjimus jūsų pasirinktais adresais.

<a name="known-issues"></a>

## Žinomos problemos

Kai kurios biržos blokuoja užklausas pagal IP adreso šalį. Galimi ir paslaugos sutrikimai. VPN naudokite tik jei tai leidžia vietos įstatymai ir biržos sąlygos.

1. <strong>XA Charts.exe</strong> → <strong>Duomenų šaltiniai</strong> · <strong>◉ Duomenų tiekėjo statusas</strong> → <strong>Duomenų šaltiniai</strong>
2. <strong>Rinka</strong> → <strong>Ieškoti svetainę arba srautą</strong> → `Coinbase`
3. Birža → **Išjungti**

Grafikai ir įspėjimai nebegauna duomenų iš išjungto šaltinio. ↩ Duomenų šaltiniai → Išjungta → Birža → **Įjungti**

Tai ankstyva versija. Gali būti dar neištaisytų arba neaptiktų klaidų.

<a name="build-from-source"></a>

## Kompiliavimas iš pirminio kodo

Sistemoje „Windows x64“ naudokite švarią pirminio kodo kopiją, atskirtą nuo visų veikiančių programos dieginių. Įdiekite „Node.js“ 26.15.1+ su npm, „Python“ 3.12+, stabilią „Rust“ versiją su MSVC ir „Visual Studio Build Tools“ su C++ įrankiais bei „Windows SDK“. Projekto aplanke paleiskite šias komandas naudodami „PowerShell“.

```powershell
npm ci
npm test
python -B scripts/build.py --no-pause
& '.\XA Charts.exe'
```

Prieš pakeisdamas vykdomąjį failą <a href="../../scripts/build.py">kompiliavimo scenarijus</a> patikrina priklausomybes, architektūrą ir versiją. Pridėkite <code>--offline</code>, jei užfiksuotos „Rust“ priklausomybių versijos yra podėlyje.

Kad „Pine“ galėtų atlikti skaičiavimus vienos žvakės formavimosi metu, <code>npm run setup:intrabar</code> patikrina foninio proceso vykdymo aplinką ir prireikus atsisiunčia patikrintą jos kopiją. <a href="../../packaging/README.md">„Windows“ paketai</a> jau turi šią aplinką.

## Apsaugokite savo darbo sritį

Eksportuokite naršyklėje įrašytus išdėstymus, užverkite darbalaukio programą ir sukurkite bendrą <code>data/</code> ir <code>Indicators/</code> atsarginę kopiją. Atkurdami naudokite tą patį naršyklės profilį, pagrindinio kompiuterio vardą ir prievadą. Nešiojamoji versija taip pat naudoja naršyklės saugyklą.

Pranešime apie klaidą nurodykite versiją, <code>buildId</code>, jei yra, klaidos atkūrimo veiksmus, numatytą ir faktinį rezultatą. Iš ekrano kopijų ir žurnalų pašalinkite privačią informaciją, prieigos raktus ir scenarijus. Niekada nepridėkite duomenų bazės ar diegimo aplanko.

<a name="license"></a>

## Licencija ir padėkos

„XA Charts“ platinama pagal licenciją <a href="../../LICENSE">AGPL-3.0-or-later</a>. Dvejetainius failus platinkite kartu su atitinkamu pirminiu kodu ir išsaugokite <a href="../../notices/">trečiųjų šalių pranešimus</a>. Kiekvieno teikėjo rinkos duomenims taikomos jo nustatytos sąlygos.

Grafikams naudojama biblioteka <a href="https://www.tradingview.com/lightweight-charts/">Lightweight Charts™ by TradingView</a>. „XA Charts“ yra nepriklausoma nuo „TradingView“.

<a name="languages"></a>

## 74 Kalbos

<p align="center" dir="ltr"><a href="af.md" lang="af" dir="auto">Afrikaans</a> · <a href="az.md" lang="az" dir="auto">Azərbaycanca</a> · <a href="id.md" lang="id" dir="auto">Bahasa Indonesia</a> · <a href="ms.md" lang="ms" dir="auto">Bahasa Melayu</a> · <a href="bs.md" lang="bs" dir="auto">Bosanski</a> · <a href="ca.md" lang="ca" dir="auto">Català</a> · <a href="cs.md" lang="cs" dir="auto">Čeština</a> · <a href="da.md" lang="da" dir="auto">Dansk</a> · <a href="de.md" lang="de" dir="auto">Deutsch</a> · <a href="et.md" lang="et" dir="auto">Eesti</a></p>

<p align="center" dir="ltr"><a href="../../README.md" lang="en" dir="auto">English</a> · <a href="es.md" lang="es" dir="auto">Español</a> · <a href="eu.md" lang="eu" dir="auto">Euskara</a> · <a href="fil.md" lang="fil" dir="auto">Filipino</a> · <a href="fr.md" lang="fr" dir="auto">Français</a> · <a href="ga.md" lang="ga" dir="auto">Gaeilge</a> · <a href="ha.md" lang="ha" dir="auto">Hausa</a> · <a href="hr.md" lang="hr" dir="auto">Hrvatski</a> · <a href="ig.md" lang="ig" dir="auto">Igbo</a> · <a href="is.md" lang="is" dir="auto">Íslenska</a></p>

<p align="center" dir="ltr"><a href="it.md" lang="it" dir="auto">Italiano</a> · <a href="sw.md" lang="sw" dir="auto">Kiswahili</a> · <a href="ku.md" lang="ku" dir="auto">Kurdî</a> · <a href="lv.md" lang="lv" dir="auto">Latviešu</a> · <a href="lt.md" lang="lt" dir="auto">Lietuvių</a> · <a href="hu.md" lang="hu" dir="auto">Magyar</a> · <a href="nl.md" lang="nl" dir="auto">Nederlands</a> · <a href="nb.md" lang="nb" dir="auto">Norsk bokmål</a> · <a href="pl.md" lang="pl" dir="auto">Polski</a> · <a href="pt-BR.md" lang="pt-BR" dir="auto">Português (Brasil)</a></p>

<p align="center" dir="ltr"><a href="pt-PT.md" lang="pt-PT" dir="auto">Português (Portugal)</a> · <a href="ro.md" lang="ro" dir="auto">Română</a> · <a href="sq.md" lang="sq" dir="auto">Shqip</a> · <a href="sk.md" lang="sk" dir="auto">Slovenčina</a> · <a href="sl.md" lang="sl" dir="auto">Slovenščina</a> · <a href="fi.md" lang="fi" dir="auto">Suomi</a> · <a href="sv.md" lang="sv" dir="auto">Svenska</a> · <a href="vi.md" lang="vi" dir="auto">Tiếng Việt</a> · <a href="tr.md" lang="tr" dir="auto">Türkçe</a> · <a href="el.md" lang="el" dir="auto">Ελληνικά</a></p>

<p align="center" dir="ltr"><a href="be.md" lang="be" dir="auto">Беларуская</a> · <a href="bg.md" lang="bg" dir="auto">Български</a> · <a href="mk.md" lang="mk" dir="auto">Македонски</a> · <a href="mn.md" lang="mn" dir="auto">Монгол</a> · <a href="ru.md" lang="ru" dir="auto">Русский</a> · <a href="sr.md" lang="sr" dir="auto">Српски</a> · <a href="uk.md" lang="uk" dir="auto">Українська</a> · <a href="kk.md" lang="kk" dir="auto">Қазақша</a> · <a href="hy.md" lang="hy" dir="auto">Հայերեն</a> · <a href="he.md" lang="he" dir="auto">עברית</a></p>

<p align="center" dir="ltr"><a href="ur.md" lang="ur" dir="auto">اردو</a> · <a href="ar.md" lang="ar" dir="auto">العربية</a> · <a href="fa.md" lang="fa" dir="auto">فارسی</a> · <a href="ps.md" lang="ps" dir="auto">پښتو</a> · <a href="ne.md" lang="ne" dir="auto">नेपाली</a> · <a href="mr.md" lang="mr" dir="auto">मराठी</a> · <a href="hi.md" lang="hi" dir="auto">हिन्दी</a> · <a href="bn.md" lang="bn" dir="auto">বাংলা</a> · <a href="pa.md" lang="pa" dir="auto">ਪੰਜਾਬੀ</a> · <a href="gu.md" lang="gu" dir="auto">ગુજરાતી</a></p>

<p align="center" dir="ltr"><a href="ta.md" lang="ta" dir="auto">தமிழ்</a> · <a href="te.md" lang="te" dir="auto">తెలుగు</a> · <a href="kn.md" lang="kn" dir="auto">ಕನ್ನಡ</a> · <a href="ml.md" lang="ml" dir="auto">മലയാളം</a> · <a href="th.md" lang="th" dir="auto">ไทย</a> · <a href="lo.md" lang="lo" dir="auto">ລາວ</a> · <a href="my.md" lang="my" dir="auto">မြန်မာ</a> · <a href="ka.md" lang="ka" dir="auto">ქართული</a> · <a href="ko.md" lang="ko" dir="auto">한국어</a> · <a href="am.md" lang="am" dir="auto">አማርኛ</a></p>

<p align="center" dir="ltr"><a href="km.md" lang="km" dir="auto">ខ្មែរ</a> · <a href="ja.md" lang="ja" dir="auto">日本語</a> · <a href="zh-Hans.md" lang="zh-Hans" dir="auto">简体中文</a> · <a href="zh-Hant.md" lang="zh-Hant" dir="auto">繁體中文</a></p>
