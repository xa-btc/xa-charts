<h1 align="center"><img src="../../src/public/xa.png" alt="" width="42" height="42" align="absmiddle"> XA Charts</h1>

<p align="center"><strong>Darmowe wykresy kryptowalut i alerty cenowe dla systemu Windows</strong><br>Porównuj ceny na różnych giełdach w czasie rzeczywistym, analizuj cztery wykresy obok siebie i ustawiaj alerty, które działają nawet po zamknięciu karty przeglądarki.</p>

<p align="center"><a href="#market-data"><kbd>Wymagane klucze API · Nie</kbd></a> &nbsp; <a href="#market-data"><kbd>Wymagana rejestracja na giełdzie · Nie</kbd></a> &nbsp; <a href="#market-data"><kbd>Telemetria aplikacji · Brak</kbd></a> &nbsp; <a href="#license"><kbd>Koszt · Bezpłatnie</kbd></a></p>

<p align="center"><a href="https://xacharts.com/">xacharts.com</a> · <a href="https://github.com/xa-btc/xa-charts/releases/latest"><kbd>↓ Pliki do pobrania dla systemu Windows x64</kbd></a> · <a href="#get-started">Konfiguracja</a> · <a href="#build-the-four-chart-view">Przewodnik</a> · <a href="#set-a-price-alert">Alerty cenowe</a> · <a href="#known-issues">Znane problemy</a> · <a href="#build-from-source">Kompilacja ze źródeł</a> · <a href="../../CHANGELOG.md">Historia zmian</a> · <a href="#languages">74 Języki</a> · <a href="../../README.md">English</a></p>

<p align="center"><a href="../../docs/workspace.png"><img src="../../docs/workspace.png" alt="Cztery godzinowe wykresy świecowe BTC, ETH, SOL i HYPE obok listy obserwowanych par z giełdy Coinbase"></a></p>

<p align="center"><em>Na zrzucie ekranu widać prywatną bibliotekę zawierającą 2 519 wskaźników. Pakiet dla systemu Windows zawiera <a href="../../Indicators/XA/">69 wskaźników XA</a>.</em></p>

## Co jeszcze możesz wypróbować

| Wykres | Wskaźniki | Rynki |
| :--- | :--- | :--- |
| Układ wykresów (57) · 1×1 – 8×8 | <a href="../../Indicators/XA/">69 wskaźników XA</a> | Porównaj giełdy |
| Rysunki | Profil wolumenu | Alerty cenowe |
| Powtórka | Edytor Pine | Handel symulowany |

- Na wykresie z ceną w USD wybierz <strong>Porównaj giełdy</strong>, aby porównać cenę tego samego aktywa na różnych giełdach.
- W sekcji <strong>Wskaźniki</strong> dodaj wstęgi Bollingera lub przejrzyj skrypt w sekcji <strong>Edytor Pine</strong>. Stopień zgodności z językiem Pine zależy od skryptu.
- Przećwicz handel w przeglądarce za pomocą funkcji <strong>Handel symulowany</strong>. Symulowane zlecenia nigdy nie trafiają do brokera.

<strong>Kopiuj .pine</strong> → <strong>Indicators/</strong> → <strong>Wskaźniki</strong> → <strong>Odśwież</strong>

<a name="get-started"></a>

## Pierwsze kroki w systemie Windows x64

W sekcji <a href="https://github.com/xa-btc/xa-charts/releases/latest">Pliki do pobrania dla systemu Windows</a> wybierz instalator lub przenośną wersję w archiwum ZIP, jeśli są dostępne, albo <a href="#build-from-source">skompiluj aplikację ze źródeł</a>. Pakiety dla systemu Windows nie mają podpisu cyfrowego. Przed otwarciem pliku porównaj jego sumę kontrolną z wartością w wykazie <code>SHA256SUMS.txt</code>.

Oba pakiety dla systemu Windows zawierają Node.js. Nie trzeba go instalować osobno.

1. Uruchom instalator lub rozpakuj archiwum ZIP do folderu, w którym masz uprawnienia do zapisu. Pozostaw plik <code>XA Charts.exe</code> razem z plikami pomocniczymi.
2. Uruchom <code>XA Charts.exe</code> jeden raz. Sprawdź ustawienia w sekcji <strong>Źródła danych</strong>, a jeśli przeglądarka nie otworzy się automatycznie, wybierz <strong>Otwórz wykres</strong>. Domyślny port lokalny to <code>4337</code>.
3. Otwórz <strong>Obserwowane</strong> i wybierz giełdę oraz parę handlową, na przykład <code>BTC-USD</code> na Coinbase.

Korzystasz już z XA Charts? <a href="../../packaging/README.md#upgrade-a-workspace">Utwórz kopię zapasową obszaru roboczego</a> przed zastąpieniem jakichkolwiek plików.

<a name="build-the-four-chart-view"></a>

## Jak odtworzyć widok czterech wykresów

Czy cena bitcoina zmieniła się wcześniej niż cena etheru? Wyrównaj świece na osi czasu, aby sprawdzić, która cena zmieniła się pierwsza.

1. W sekcji <strong>Układ wykresu</strong> wybierz <code>2×2</code>. Pozostaw wszystkie cztery wykresy w jednej grupie.
2. W sekcji <strong>Synchronizacja w układzie</strong> włącz opcje <strong>Interwał</strong>, <strong>Zakres dat</strong> i <strong>Przecinacz</strong>. Pozostaw opcję <strong>Symbol</strong> wyłączoną, aby każdy wykres zachował własną parę.
3. Klikaj kolejno wykresy i wybieraj z listy obserwowanych par na Coinbase odpowiednio <code>BTC-USD</code>, <code>ETH-USD</code>, <code>SOL-USD</code> i <code>HYPE-USD</code>. Każdą z nich możesz zastąpić inną dostępną parą.
4. Wybierz <code>1h</code> i przesuwaj kursor krzyżowy, aby porównać ten sam moment na wszystkich czterech wykresach. Aby zapisać obraz, wybierz <strong>Zrzut ekranu</strong> → <strong>Zapisz układ PNG</strong>.

Interwał synchronizuje czas trwania świec. Zakres dat synchronizuje powiększenie.

<a name="set-a-price-alert"></a>

### Ustawianie alertu cenowego

1. Na aktywnym wykresie wybierz <strong>+ Alert</strong>. W polu <strong>Warunek</strong> wybierz <strong>przecięcie ceny</strong>, wpisz cenę, a w polu <strong>Dostawa</strong> wybierz <strong>Tylko dziennik powiadomień</strong>.
2. Wybierz <strong>Utwórz alarm</strong>. Gdy cena przekroczy ustawiony poziom, sprawdź wpis w sekcji <strong>Dziennik alertów</strong>.

Pozostaw aplikację komputerową włączoną i zadbaj o to, by komputer nie przeszedł w stan uśpienia. Dźwięki i wyskakujące okna wymagają otwartej karty przeglądarki. Przerwy w dostawie danych mogą powodować luki w dzienniku alertów.

<a name="market-data"></a>

## Dane rynkowe i prywatność

Wykresy aktualizowane w czasie rzeczywistym korzystają z publicznych interfejsów API giełd. Możesz śledzić ceny bez konta i klucza API. W sekcji <strong>Źródła danych</strong> wybierz źródła danych, z którymi aplikacja może się łączyć.

XA Charts nie wysyła statystyk użytkowania. Dostawcy danych widzą zapytania o dane rynkowe. Opcjonalne integracje mogą wymagać danych logowania i wysyłać alerty do wybranych przez Ciebie miejsc.

<a name="known-issues"></a>

## Znane problemy

Niektóre giełdy blokują żądania na podstawie kraju adresu IP. Możliwe są też awarie usług. Korzystaj z VPN tylko wtedy, gdy zezwalają na to lokalne prawo i regulamin giełdy.

1. <strong>XA Charts.exe</strong> → <strong>Źródła danych</strong> · <strong>◉ Status danych</strong> → <strong>Źródła danych</strong>
2. <strong>Rynki</strong> → <strong>Szukaj strony lub źródła</strong> → `Coinbase`
3. Giełda → **Wyłącz**

Wykresy i alerty przestaną otrzymywać dane z wyłączonego źródła. ↩ Źródła danych → Wyłącz → Giełda → **Włącz**

To wczesna wersja. Niektóre błędy mogą być wciąż nierozwiązane lub niewykryte.

<a name="build-from-source"></a>

## Kompilacja ze źródeł

W systemie Windows x64 użyj czystej kopii roboczej repozytorium oddzielonej od wszystkich uruchomionych instalacji. Zainstaluj Node.js 26.15.1+ z npm, Python 3.12+, stabilną wersję języka Rust z MSVC oraz Visual Studio Build Tools z obsługą C++ i zestawem Windows SDK. W folderze projektu uruchom w programie PowerShell następujące polecenia.

```powershell
npm ci
npm test
python -B scripts/build.py --no-pause
& '.\XA Charts.exe'
```

Zanim zastąpi plik wykonywalny, <a href="../../scripts/build.py">skrypt kompilacji</a> sprawdza zależności, architekturę i wersję. Dodaj <code>--offline</code>, jeśli pamięć podręczna zawiera wersje zależności języka Rust wskazane w pliku blokady.

Na potrzeby obliczeń w języku Pine w trakcie tworzenia świecy skrypt <code>npm run setup:intrabar</code> sprawdza środowisko wykonawcze procesu roboczego i w razie potrzeby pobiera zweryfikowaną kopię. Środowisko to zawierają już <a href="../../packaging/README.md">pakiety dla systemu Windows</a>.

## Ochrona obszaru roboczego

Wyeksportuj układy z przeglądarki, zamknij aplikację komputerową i utwórz wspólną kopię zapasową <code>data/</code> i <code>Indicators/</code>. Podczas przywracania użyj tego samego profilu przeglądarki, tej samej nazwy hosta i tego samego portu. Wersja przenośna również korzysta z pamięci lokalnej przeglądarki.

W zgłoszeniu błędu podaj wersję, <code>buildId</code> (jeśli jest dostępny), kroki pozwalające odtworzyć błąd oraz oczekiwany i rzeczywisty wynik. Usuń prywatne informacje, tokeny i skrypty ze zrzutów ekranu i dzienników. Nigdy nie dołączaj bazy danych ani folderu instalacyjnego.

<a name="license"></a>

## Licencja i podziękowania

Aplikacja XA Charts jest udostępniana na licencji <a href="../../LICENSE">AGPL-3.0-or-later</a>. Rozpowszechniaj pliki binarne wraz z odpowiadającym im kodem źródłowym i zachowaj <a href="../../notices/">informacje prawne podmiotów trzecich</a>. Do danych rynkowych każdego dostawcy mają zastosowanie jego warunki.

Wykresy korzystają z biblioteki <a href="https://www.tradingview.com/lightweight-charts/">Lightweight Charts™ by TradingView</a>. XA Charts jest projektem niezależnym od TradingView.

<a name="languages"></a>

## 74 Języki

<p align="center" dir="ltr"><a href="af.md" lang="af" dir="auto">Afrikaans</a> · <a href="az.md" lang="az" dir="auto">Azərbaycanca</a> · <a href="id.md" lang="id" dir="auto">Bahasa Indonesia</a> · <a href="ms.md" lang="ms" dir="auto">Bahasa Melayu</a> · <a href="bs.md" lang="bs" dir="auto">Bosanski</a> · <a href="ca.md" lang="ca" dir="auto">Català</a> · <a href="cs.md" lang="cs" dir="auto">Čeština</a> · <a href="da.md" lang="da" dir="auto">Dansk</a> · <a href="de.md" lang="de" dir="auto">Deutsch</a> · <a href="et.md" lang="et" dir="auto">Eesti</a></p>

<p align="center" dir="ltr"><a href="../../README.md" lang="en" dir="auto">English</a> · <a href="es.md" lang="es" dir="auto">Español</a> · <a href="eu.md" lang="eu" dir="auto">Euskara</a> · <a href="fil.md" lang="fil" dir="auto">Filipino</a> · <a href="fr.md" lang="fr" dir="auto">Français</a> · <a href="ga.md" lang="ga" dir="auto">Gaeilge</a> · <a href="ha.md" lang="ha" dir="auto">Hausa</a> · <a href="hr.md" lang="hr" dir="auto">Hrvatski</a> · <a href="ig.md" lang="ig" dir="auto">Igbo</a> · <a href="is.md" lang="is" dir="auto">Íslenska</a></p>

<p align="center" dir="ltr"><a href="it.md" lang="it" dir="auto">Italiano</a> · <a href="sw.md" lang="sw" dir="auto">Kiswahili</a> · <a href="ku.md" lang="ku" dir="auto">Kurdî</a> · <a href="lv.md" lang="lv" dir="auto">Latviešu</a> · <a href="lt.md" lang="lt" dir="auto">Lietuvių</a> · <a href="hu.md" lang="hu" dir="auto">Magyar</a> · <a href="nl.md" lang="nl" dir="auto">Nederlands</a> · <a href="nb.md" lang="nb" dir="auto">Norsk bokmål</a> · <a href="pl.md" lang="pl" dir="auto">Polski</a> · <a href="pt-BR.md" lang="pt-BR" dir="auto">Português (Brasil)</a></p>

<p align="center" dir="ltr"><a href="pt-PT.md" lang="pt-PT" dir="auto">Português (Portugal)</a> · <a href="ro.md" lang="ro" dir="auto">Română</a> · <a href="sq.md" lang="sq" dir="auto">Shqip</a> · <a href="sk.md" lang="sk" dir="auto">Slovenčina</a> · <a href="sl.md" lang="sl" dir="auto">Slovenščina</a> · <a href="fi.md" lang="fi" dir="auto">Suomi</a> · <a href="sv.md" lang="sv" dir="auto">Svenska</a> · <a href="vi.md" lang="vi" dir="auto">Tiếng Việt</a> · <a href="tr.md" lang="tr" dir="auto">Türkçe</a> · <a href="el.md" lang="el" dir="auto">Ελληνικά</a></p>

<p align="center" dir="ltr"><a href="be.md" lang="be" dir="auto">Беларуская</a> · <a href="bg.md" lang="bg" dir="auto">Български</a> · <a href="mk.md" lang="mk" dir="auto">Македонски</a> · <a href="mn.md" lang="mn" dir="auto">Монгол</a> · <a href="ru.md" lang="ru" dir="auto">Русский</a> · <a href="sr.md" lang="sr" dir="auto">Српски</a> · <a href="uk.md" lang="uk" dir="auto">Українська</a> · <a href="kk.md" lang="kk" dir="auto">Қазақша</a> · <a href="hy.md" lang="hy" dir="auto">Հայերեն</a> · <a href="he.md" lang="he" dir="auto">עברית</a></p>

<p align="center" dir="ltr"><a href="ur.md" lang="ur" dir="auto">اردو</a> · <a href="ar.md" lang="ar" dir="auto">العربية</a> · <a href="fa.md" lang="fa" dir="auto">فارسی</a> · <a href="ps.md" lang="ps" dir="auto">پښتو</a> · <a href="ne.md" lang="ne" dir="auto">नेपाली</a> · <a href="mr.md" lang="mr" dir="auto">मराठी</a> · <a href="hi.md" lang="hi" dir="auto">हिन्दी</a> · <a href="bn.md" lang="bn" dir="auto">বাংলা</a> · <a href="pa.md" lang="pa" dir="auto">ਪੰਜਾਬੀ</a> · <a href="gu.md" lang="gu" dir="auto">ગુજરાતી</a></p>

<p align="center" dir="ltr"><a href="ta.md" lang="ta" dir="auto">தமிழ்</a> · <a href="te.md" lang="te" dir="auto">తెలుగు</a> · <a href="kn.md" lang="kn" dir="auto">ಕನ್ನಡ</a> · <a href="ml.md" lang="ml" dir="auto">മലയാളം</a> · <a href="th.md" lang="th" dir="auto">ไทย</a> · <a href="lo.md" lang="lo" dir="auto">ລາວ</a> · <a href="my.md" lang="my" dir="auto">မြန်မာ</a> · <a href="ka.md" lang="ka" dir="auto">ქართული</a> · <a href="ko.md" lang="ko" dir="auto">한국어</a> · <a href="am.md" lang="am" dir="auto">አማርኛ</a></p>

<p align="center" dir="ltr"><a href="km.md" lang="km" dir="auto">ខ្មែរ</a> · <a href="ja.md" lang="ja" dir="auto">日本語</a> · <a href="zh-Hans.md" lang="zh-Hans" dir="auto">简体中文</a> · <a href="zh-Hant.md" lang="zh-Hant" dir="auto">繁體中文</a></p>
