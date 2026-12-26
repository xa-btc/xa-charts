<h1 align="center"><img src="../../src/public/xa.png" alt="" width="42" height="42" align="absmiddle"> XA Charts</h1>

<p align="center"><strong>Grafice și alerte de preț gratuite pentru criptomonede pe Windows</strong><br>Compară prețurile în timp real pe mai multe burse, analizează patru grafice alăturate și setează alerte care rămân active după ce închizi fila din browser.</p>

<p align="center"><a href="#market-data"><kbd>Necesită chei API · Nu</kbd></a> &nbsp; <a href="#market-data"><kbd>Necesită înregistrare la bursă · Nu</kbd></a> &nbsp; <a href="#market-data"><kbd>Telemetria aplicației · Fără telemetrie</kbd></a> &nbsp; <a href="#license"><kbd>Cost · Gratuit</kbd></a></p>

<p align="center"><a href="https://xacharts.com/">xacharts.com</a> · <a href="https://github.com/xa-btc/xa-charts/releases/latest"><kbd>↓ Descărcări pentru Windows x64</kbd></a> · <a href="#get-started">Configurare</a> · <a href="#build-the-four-chart-view">Ghid pas cu pas</a> · <a href="#set-a-price-alert">Alerte de preț</a> · <a href="#known-issues">Probleme cunoscute</a> · <a href="#build-from-source">Compilare din codul sursă</a> · <a href="../../CHANGELOG.md">Istoricul modificărilor</a> · <a href="#languages">74 Limbi</a> · <a href="../../README.md">English</a></p>

<p align="center"><a href="../../docs/workspace.png"><img src="../../docs/workspace.png" alt="Patru grafice cu lumânări de o oră pentru BTC, ETH, SOL și HYPE, alături de o listă de urmărire Coinbase"></a></p>

<p align="center"><em>Captura de ecran arată o bibliotecă personală cu 2.519 indicatori. Pachetul pentru Windows include <a href="../../Indicators/XA/">69 de indicatori XA</a>.</em></p>

## Alte funcții de explorat

| Grafic | Indicatori | Piațe |
| :--- | :--- | :--- |
| Aranjamentele graficului (57) · 1×1 – 8×8 | <a href="../../Indicators/XA/">69 de indicatori XA</a> | Comparare burse |
| Desenări | Profil volum | Alerte preț |
| Reproducere | Editor Pine | Tranzacționare simulată |

- Pe un grafic în USD, selectează <strong>Comparare burse</strong> pentru a verifica prețul aceluiași activ pe mai multe burse.
- Adaugă benzile Bollinger din <strong>Indicatori</strong> sau examinează un script în <strong>Editor Pine</strong>. Compatibilitatea cu Pine diferă de la un script la altul.
- Exersează în browser cu <strong>Tranzacționare simulată</strong>. Ordinele simulate nu ajung niciodată la un broker.

<strong>Copiază .pine</strong> → <strong>Indicators/</strong> → <strong>Indicatori</strong> → <strong>Actualizare</strong>

<a name="get-started"></a>

## Primii pași pe Windows x64

Alege un program de instalare sau o arhivă ZIP portabilă din <a href="https://github.com/xa-btc/xa-charts/releases/latest">Descărcări pentru Windows</a>, în funcție de disponibilitate, ori <a href="#build-from-source">compilează aplicația din codul sursă</a>. Pachetele pentru Windows nu au semnătură digitală. Înainte de a deschide fișierul, compară suma lui de control cu valoarea din <code>SHA256SUMS.txt</code>.

Ambele pachete pentru Windows includ Node.js. Nu trebuie să îl instalați separat.

1. Rulează programul de instalare sau extrage arhiva ZIP într-un folder în care ai drept de scriere. Păstrează <code>XA Charts.exe</code> împreună cu fișierele auxiliare.
2. Pornește <code>XA Charts.exe</code> o singură dată. Verifică <strong>Surse de date</strong>, apoi selectează <strong>Deschide graficul</strong> dacă browserul nu se deschide automat. Portul local implicit este <code>4337</code>.
3. Deschide <strong>Lista de urmărire</strong> și alege o bursă și o pereche de tranzacționare, de exemplu <code>BTC-USD</code> pe Coinbase.

Folosești deja XA Charts? <a href="../../packaging/README.md#upgrade-a-workspace">Creează o copie de siguranță a spațiului de lucru</a> înainte de a înlocui vreun fișier.

<a name="build-the-four-chart-view"></a>

## Recreează vizualizarea cu patru grafice

S-a schimbat prețul Bitcoin înaintea celui al Ether? Aliniază lumânările pentru a vedea care preț s-a modificat primul.

1. În <strong>Aranjamentul graficului</strong>, alege <code>2×2</code>. Păstrează toate cele patru grafice în același grup.
2. În <strong>Sincronizare în layout</strong>, activează <strong>Interval</strong>, <strong>Interval de date</strong> și <strong>Cursor în cruce</strong>. Lasă <strong>Simbol</strong> dezactivat pentru ca fiecare grafic să își păstreze propria pereche.
3. Selectează pe rând cele patru grafice și alege, în ordine, <code>BTC-USD</code>, <code>ETH-USD</code>, <code>SOL-USD</code> și <code>HYPE-USD</code> din lista de urmărire Coinbase. Poți folosi în locul lor orice pereche disponibilă.
4. Selectează <code>1h</code> și deplasează cursorul în cruce pentru a compara același moment pe toate cele patru grafice. Pentru a salva o imagine, alege <strong>Face o captură de ecran</strong> → <strong>Salvează layout-ul ca PNG</strong>.

Intervalul sincronizează durata lumânărilor. Intervalul de date sincronizează nivelul de zoom.

<a name="set-a-price-alert"></a>

### Setează o alertă de preț

1. Pe graficul activ, alege <strong>+ Alertă</strong>. Setează <strong>Condiție</strong> la <strong>prețul traversează nivelul</strong>, introdu un preț și setează <strong>Livrare</strong> la <strong>Doar jurnalul de alertă</strong>.
2. Alege <strong>Creați alertă</strong>. Când prețul trece de pragul stabilit, verifică <strong>Jurnal de alerte</strong>.

Lasă aplicația desktop să ruleze și menține computerul activ. Pentru sunete și notificări pop-up, fila din browser trebuie să rămână deschisă. O întrerupere a fluxului de date poate lăsa goluri în jurnalul de alerte.

<a name="market-data"></a>

## Date de piață și confidențialitate

Graficele în timp real folosesc API-urile publice ale burselor. Poți urmări prețurile fără cont sau cheie API. Alege în <strong>Surse de date</strong> ce fluxuri de date se pot conecta.

XA Charts nu trimite statistici de utilizare. Furnizorii văd cererile de date de piață. Integrările opționale pot necesita date de autentificare și pot trimite alerte către destinațiile alese de tine.

<a name="known-issues"></a>

## Probleme cunoscute

Unele burse blochează cererile în funcție de țara adresei IP. Pot apărea și întreruperi de serviciu. Folosește un VPN doar dacă legislația locală și condițiile bursei permit acest lucru.

1. <strong>XA Charts.exe</strong> → <strong>Surse de date</strong> · <strong>◉ Starea fluxului</strong> → <strong>Surse de date</strong>
2. <strong>Piațe</strong> → <strong>Căutare site sau flux</strong> → `Coinbase`
3. Bursă → **Dezactivează**

Graficele și alertele nu mai primesc date de la sursa dezactivată. ↩ Surse de date → Och → Bursă → **Activează**

Aceasta este o versiune timpurie. Pot exista erori încă nerezolvate sau nedescoperite.

<a name="build-from-source"></a>

## Compilare din codul sursă

Pe Windows x64, folosește o copie curată a codului sursă, separată de orice instalare în curs de utilizare. Instalează Node.js 26.15.1+ cu npm, Python 3.12+, versiunea stabilă de Rust cu MSVC și Visual Studio Build Tools cu C++ și Windows SDK. Rulează aceste comenzi în PowerShell din folderul proiectului.

```powershell
npm ci
npm test
python -B scripts/build.py --no-pause
& '.\XA Charts.exe'
```

Înainte de a înlocui executabilul, <a href="../../scripts/build.py">scriptul de compilare</a> verifică dependențele, arhitectura și versiunea. Adaugă <code>--offline</code> dacă versiunile fixate ale dependențelor Rust sunt în memoria cache.

Pentru calculele Pine din interiorul unei lumânări, <code>npm run setup:intrabar</code> verifică mediul de execuție al procesului de lucru și descarcă o copie verificată dacă este necesar. Acest mediu este deja inclus în <a href="../../packaging/README.md">pachetele pentru Windows</a>.

## Protejează-ți spațiul de lucru

Exportă configurațiile graficelor din browser, închide aplicația desktop și salvează <code>data/</code> și <code>Indicators/</code> împreună într-o copie de siguranță. La restaurare, folosește același profil de browser, același nume de gazdă și același port. Și versiunea portabilă folosește spațiul de stocare al browserului.

Când raportezi o eroare, include versiunea, <code>buildId</code> dacă este disponibil, pașii pentru reproducerea erorii, rezultatul așteptat și cel obținut. Elimină informațiile private, tokenurile și scripturile din capturile de ecran și din jurnale. Nu atașa niciodată o bază de date sau un folder de instalare.

<a name="license"></a>

## Licență și contribuții

XA Charts este distribuit sub licența <a href="../../LICENSE">AGPL-3.0-or-later</a>. Distribuie fișierele binare împreună cu codul sursă corespunzător și păstrează <a href="../../notices/">mențiunile legale ale terților</a>. Datelor de piață ale fiecărui furnizor li se aplică termenii acestuia.

Graficele folosesc <a href="https://www.tradingview.com/lightweight-charts/">Lightweight Charts™ by TradingView</a>. XA Charts este independent de TradingView.

<a name="languages"></a>

## 74 Limbi

<p align="center" dir="ltr"><a href="af.md" lang="af" dir="auto">Afrikaans</a> · <a href="az.md" lang="az" dir="auto">Azərbaycanca</a> · <a href="id.md" lang="id" dir="auto">Bahasa Indonesia</a> · <a href="ms.md" lang="ms" dir="auto">Bahasa Melayu</a> · <a href="bs.md" lang="bs" dir="auto">Bosanski</a> · <a href="ca.md" lang="ca" dir="auto">Català</a> · <a href="cs.md" lang="cs" dir="auto">Čeština</a> · <a href="da.md" lang="da" dir="auto">Dansk</a> · <a href="de.md" lang="de" dir="auto">Deutsch</a> · <a href="et.md" lang="et" dir="auto">Eesti</a></p>

<p align="center" dir="ltr"><a href="../../README.md" lang="en" dir="auto">English</a> · <a href="es.md" lang="es" dir="auto">Español</a> · <a href="eu.md" lang="eu" dir="auto">Euskara</a> · <a href="fil.md" lang="fil" dir="auto">Filipino</a> · <a href="fr.md" lang="fr" dir="auto">Français</a> · <a href="ga.md" lang="ga" dir="auto">Gaeilge</a> · <a href="ha.md" lang="ha" dir="auto">Hausa</a> · <a href="hr.md" lang="hr" dir="auto">Hrvatski</a> · <a href="ig.md" lang="ig" dir="auto">Igbo</a> · <a href="is.md" lang="is" dir="auto">Íslenska</a></p>

<p align="center" dir="ltr"><a href="it.md" lang="it" dir="auto">Italiano</a> · <a href="sw.md" lang="sw" dir="auto">Kiswahili</a> · <a href="ku.md" lang="ku" dir="auto">Kurdî</a> · <a href="lv.md" lang="lv" dir="auto">Latviešu</a> · <a href="lt.md" lang="lt" dir="auto">Lietuvių</a> · <a href="hu.md" lang="hu" dir="auto">Magyar</a> · <a href="nl.md" lang="nl" dir="auto">Nederlands</a> · <a href="nb.md" lang="nb" dir="auto">Norsk bokmål</a> · <a href="pl.md" lang="pl" dir="auto">Polski</a> · <a href="pt-BR.md" lang="pt-BR" dir="auto">Português (Brasil)</a></p>

<p align="center" dir="ltr"><a href="pt-PT.md" lang="pt-PT" dir="auto">Português (Portugal)</a> · <a href="ro.md" lang="ro" dir="auto">Română</a> · <a href="sq.md" lang="sq" dir="auto">Shqip</a> · <a href="sk.md" lang="sk" dir="auto">Slovenčina</a> · <a href="sl.md" lang="sl" dir="auto">Slovenščina</a> · <a href="fi.md" lang="fi" dir="auto">Suomi</a> · <a href="sv.md" lang="sv" dir="auto">Svenska</a> · <a href="vi.md" lang="vi" dir="auto">Tiếng Việt</a> · <a href="tr.md" lang="tr" dir="auto">Türkçe</a> · <a href="el.md" lang="el" dir="auto">Ελληνικά</a></p>

<p align="center" dir="ltr"><a href="be.md" lang="be" dir="auto">Беларуская</a> · <a href="bg.md" lang="bg" dir="auto">Български</a> · <a href="mk.md" lang="mk" dir="auto">Македонски</a> · <a href="mn.md" lang="mn" dir="auto">Монгол</a> · <a href="ru.md" lang="ru" dir="auto">Русский</a> · <a href="sr.md" lang="sr" dir="auto">Српски</a> · <a href="uk.md" lang="uk" dir="auto">Українська</a> · <a href="kk.md" lang="kk" dir="auto">Қазақша</a> · <a href="hy.md" lang="hy" dir="auto">Հայերեն</a> · <a href="he.md" lang="he" dir="auto">עברית</a></p>

<p align="center" dir="ltr"><a href="ur.md" lang="ur" dir="auto">اردو</a> · <a href="ar.md" lang="ar" dir="auto">العربية</a> · <a href="fa.md" lang="fa" dir="auto">فارسی</a> · <a href="ps.md" lang="ps" dir="auto">پښتو</a> · <a href="ne.md" lang="ne" dir="auto">नेपाली</a> · <a href="mr.md" lang="mr" dir="auto">मराठी</a> · <a href="hi.md" lang="hi" dir="auto">हिन्दी</a> · <a href="bn.md" lang="bn" dir="auto">বাংলা</a> · <a href="pa.md" lang="pa" dir="auto">ਪੰਜਾਬੀ</a> · <a href="gu.md" lang="gu" dir="auto">ગુજરાતી</a></p>

<p align="center" dir="ltr"><a href="ta.md" lang="ta" dir="auto">தமிழ்</a> · <a href="te.md" lang="te" dir="auto">తెలుగు</a> · <a href="kn.md" lang="kn" dir="auto">ಕನ್ನಡ</a> · <a href="ml.md" lang="ml" dir="auto">മലയാളം</a> · <a href="th.md" lang="th" dir="auto">ไทย</a> · <a href="lo.md" lang="lo" dir="auto">ລາວ</a> · <a href="my.md" lang="my" dir="auto">မြန်မာ</a> · <a href="ka.md" lang="ka" dir="auto">ქართული</a> · <a href="ko.md" lang="ko" dir="auto">한국어</a> · <a href="am.md" lang="am" dir="auto">አማርኛ</a></p>

<p align="center" dir="ltr"><a href="km.md" lang="km" dir="auto">ខ្មែរ</a> · <a href="ja.md" lang="ja" dir="auto">日本語</a> · <a href="zh-Hans.md" lang="zh-Hans" dir="auto">简体中文</a> · <a href="zh-Hant.md" lang="zh-Hant" dir="auto">繁體中文</a></p>
