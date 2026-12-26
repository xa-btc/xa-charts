<h1 align="center"><img src="../../src/public/xa.png" alt="" width="42" height="42" align="absmiddle"> XA Charts</h1>

<p align="center"><strong>Kostenlose Krypto-Charts und Kursalarme für Windows</strong><br>Vergleiche Live-Kurse verschiedener Börsen, analysiere vier Charts nebeneinander und richte Alarme ein, die auch nach dem Schließen des Browser-Tabs aktiv bleiben.</p>

<p align="center"><a href="#market-data"><kbd>API-Schlüssel erforderlich · Nein</kbd></a> &nbsp; <a href="#market-data"><kbd>Börsenkonto erforderlich · Nein</kbd></a> &nbsp; <a href="#market-data"><kbd>App-Telemetrie · Keine</kbd></a> &nbsp; <a href="#license"><kbd>Kosten · Kostenlos</kbd></a></p>

<p align="center"><a href="https://xacharts.com/">xacharts.com</a> · <a href="https://github.com/xa-btc/xa-charts/releases/latest"><kbd>↓ Downloads für Windows x64</kbd></a> · <a href="#get-started">Einrichtung</a> · <a href="#build-the-four-chart-view">Schritt-für-Schritt-Anleitung</a> · <a href="#set-a-price-alert">Kursalarme</a> · <a href="#known-issues">Bekannte Probleme</a> · <a href="#build-from-source">Aus dem Quellcode kompilieren</a> · <a href="../../CHANGELOG.md">Änderungsprotokoll</a> · <a href="#languages">74 Sprachen</a> · <a href="../../README.md">English</a></p>

<p align="center"><a href="../../docs/workspace.png"><img src="../../docs/workspace.png" alt="Vier Stundencharts mit Kerzen für BTC, ETH, SOL und HYPE neben einer Coinbase-Watchlist"></a></p>

<p align="center"><em>Der Screenshot zeigt eine persönliche Bibliothek mit 2.519 Indikatoren. Das Windows-Paket enthält <a href="../../Indicators/XA/">69 XA-Indikatoren</a>.</em></p>

## Weitere Funktionen ausprobieren

| Chart | Indikatoren | Märkte |
| :--- | :--- | :--- |
| Chartlayouts (57) · 1×1 – 8×8 | <a href="../../Indicators/XA/">69 XA-Indikatoren</a> | Börsen vergleichen |
| Zeichnungen | Volumenprofil | Preisalarmen |
| Wiedergabe | Pine-Editor | Demohandel |

- Wähle in einem USD-Chart <strong>Börsen vergleichen</strong>, um den Kurs desselben Vermögenswerts an verschiedenen Börsen zu vergleichen.
- Füge unter <strong>Indikatoren</strong> Bollinger-Bänder hinzu oder sieh dir ein Skript im <strong>Pine-Editor</strong> an. Die Pine-Kompatibilität hängt vom jeweiligen Skript ab.
- Übe im Browser mit <strong>Demohandel</strong>. Simulierte Orders werden nie an einen Broker gesendet.

<strong>Kopieren .pine</strong> → <strong>Indicators/</strong> → <strong>Indikatoren</strong> → <strong>Aktualisieren</strong>

<a name="get-started"></a>

## Erste Schritte unter Windows x64

Lade unter <a href="https://github.com/xa-btc/xa-charts/releases/latest">Downloads für Windows</a> das Installationsprogramm oder die portable ZIP-Datei herunter, sofern verfügbar. Alternativ kannst du die App <a href="#build-from-source">aus dem Quellcode kompilieren</a>. Die Windows-Pakete sind unsigniert. Prüfe die Datei vor dem Öffnen anhand der Angaben unter <code>SHA256SUMS.txt</code>.

Beide Windows-Pakete enthalten Node.js. Eine separate Installation ist nicht erforderlich.

1. Starte das Installationsprogramm oder entpacke die ZIP-Datei in einen Ordner mit Schreibzugriff. Belasse <code>XA Charts.exe</code> und die zugehörigen Dateien im selben Ordner.
2. Starte <code>XA Charts.exe</code> einmal. Prüfe die Einstellungen unter <strong>Datenquellen</strong> und wähle dann <strong>Charts öffnen</strong>, falls sich der Browser nicht automatisch öffnet. Der lokale Standardport ist <code>4337</code>.
3. Öffne <strong>Beobachtungsliste</strong> und wähle eine Börse und ein Handelspaar, zum Beispiel <code>BTC-USD</code> auf Coinbase.

Du nutzt XA Charts bereits? <a href="../../packaging/README.md#upgrade-a-workspace">Sichere deinen Arbeitsbereich</a>, bevor du Dateien ersetzt.

<a name="build-the-four-chart-view"></a>

## Die Ansicht mit vier Charts nachstellen

Hat sich der Bitcoin-Kurs vor dem Ether-Kurs bewegt? Richte die Kerzen zeitlich aneinander aus, um zu sehen, welcher Kurs sich zuerst geändert hat.

1. Wähle unter <strong>Chart-Layout</strong> die Option <code>2×2</code>. Lass alle vier Charts in derselben Gruppe.
2. Aktiviere unter <strong>Layout-Synchronisation</strong> die Optionen <strong>Intervall</strong>, <strong>Datumsbereich</strong> und <strong>Kreuzhaube</strong>. Lass <strong>Symbol</strong> deaktiviert, damit jeder Chart sein eigenes Handelspaar behält.
3. Wähle die Charts nacheinander aus und weise ihnen aus der Coinbase-Watchlist jeweils <code>BTC-USD</code>, <code>ETH-USD</code>, <code>SOL-USD</code> und <code>HYPE-USD</code> zu. Du kannst auch andere verfügbare Handelspaare verwenden.
4. Wähle <code>1h</code> und bewege das Fadenkreuz, um denselben Zeitpunkt in allen vier Charts zu vergleichen. Zum Speichern eines Bildes wähle <strong>Schnappschuss</strong> → <strong>Layout als PNG speichern</strong>.

„Intervall“ synchronisiert die Kerzendauer. „Datumsbereich“ synchronisiert den Zoom.

<a name="set-a-price-alert"></a>

### Einen Kursalarm einrichten

1. Wähle im aktiven Chart <strong>+ Alarm</strong>. Stelle <strong>Bedingung</strong> auf <strong>Preis-Kreuzung</strong>, gib einen Kurs ein und stelle <strong>Lieferung</strong> auf <strong>Nur Alert-Log</strong>.
2. Wähle <strong>Warnung erstellen</strong>. Sobald der Kurs deine Schwelle über- oder unterschreitet, sieh unter <strong>Alarmprotokoll</strong> nach.

Lass die Desktop-App laufen und verhindere, dass der Computer in den Energiesparmodus wechselt. Für Töne und Pop-ups muss der Browser-Tab geöffnet bleiben. Unterbrechungen des Datenfeeds können zu Lücken im Alarmprotokoll führen.

<a name="market-data"></a>

## Marktdaten und Datenschutz

Die Live-Charts nutzen öffentliche Börsen-APIs. Du kannst Kurse ohne Konto oder API-Schlüssel verfolgen. Lege unter <strong>Datenquellen</strong> fest, welche Datenfeeds eine Verbindung herstellen dürfen.

XA Charts sendet keine Nutzungsstatistiken. Datenanbieter sehen die Anfragen nach Marktdaten. Optionale Integrationen benötigen unter Umständen Zugangsdaten und können Benachrichtigungen an die von dir gewählten Ziele senden.

<a name="known-issues"></a>

## Bekannte Probleme

Manche Börsen sperren Anfragen je nach Land der IP-Adresse. Auch eine Störung kann den Datenfluss unterbrechen. Nutze ein VPN nur, wenn es vor Ort und laut Börsenbedingungen erlaubt ist.

1. <strong>XA Charts.exe</strong> → <strong>Datenquellen</strong> · <strong>◉ Feed-Status</strong> → <strong>Datenquellen</strong>
2. <strong>Märkte</strong> → <strong>Suche nach Website oder Feed</strong> → `Coinbase`
3. Börse → **Deaktivieren**

Charts und Alarme erhalten keine Daten mehr aus der deaktivierten Quelle. ↩ Datenquellen → Aus → Börse → **Aktivieren**

Dies ist eine frühe Version. Einige Fehler sind noch offen, andere womöglich unentdeckt.

<a name="build-from-source"></a>

## Aus dem Quellcode kompilieren

Verwende unter Windows x64 eine frisch ausgecheckte Kopie des Quellcodes, getrennt von jeder laufenden Installation. Installiere Node.js 26.15.1 oder neuer mit npm, Python 3.12 oder neuer, die stabile Rust-Version mit MSVC sowie die Visual Studio Build Tools mit C++ und dem Windows SDK. Führe die folgenden Befehle in PowerShell im Projektordner aus.

```powershell
npm ci
npm test
python -B scripts/build.py --no-pause
& '.\XA Charts.exe'
```

Das <a href="../../scripts/build.py">Build-Skript</a> prüft Abhängigkeiten, Architektur und Version, bevor es die ausführbare Datei ersetzt. Füge <code>--offline</code> hinzu, wenn die Rust-Abhängigkeiten in den festgelegten Versionen im Cache liegen.

Für Pine-Berechnungen innerhalb einer Kerze prüft <code>npm run setup:intrabar</code> die Laufzeitumgebung des Workers und lädt bei Bedarf eine verifizierte Kopie herunter. Die <a href="../../packaging/README.md">Windows-Pakete</a> enthalten sie bereits.

## Deinen Arbeitsbereich schützen

Exportiere deine Layouts aus dem Browser, schließe die Desktop-App und sichere <code>data/</code> und <code>Indicators/</code> zusammen. Verwende bei der Wiederherstellung dasselbe Browserprofil, denselben Hostnamen und denselben Port. Auch die portable Version nutzt den Browserspeicher.

Gib bei einer Fehlermeldung die Version, falls verfügbar die Angabe unter <code>buildId</code>, die Schritte zum Reproduzieren sowie das erwartete und das tatsächliche Ergebnis an. Entferne private Angaben, Tokens und Skripte aus Screenshots und Protokollen. Hänge niemals eine Datenbank oder einen Installationsordner an.

<a name="license"></a>

## Lizenz und Danksagung

XA Charts steht unter der Lizenz <a href="../../LICENSE">AGPL-3.0-or-later</a>. Gib Binärdateien zusammen mit dem zugehörigen Quellcode weiter und behalte die <a href="../../notices/">Hinweise zu Drittanbietern</a> bei. Für die Marktdaten gelten die Bedingungen des jeweiligen Anbieters.

Die Charts verwenden <a href="https://www.tradingview.com/lightweight-charts/">Lightweight Charts™ by TradingView</a>. XA Charts ist unabhängig von TradingView.

<a name="languages"></a>

## 74 Sprachen

<p align="center" dir="ltr"><a href="af.md" lang="af" dir="auto">Afrikaans</a> · <a href="az.md" lang="az" dir="auto">Azərbaycanca</a> · <a href="id.md" lang="id" dir="auto">Bahasa Indonesia</a> · <a href="ms.md" lang="ms" dir="auto">Bahasa Melayu</a> · <a href="bs.md" lang="bs" dir="auto">Bosanski</a> · <a href="ca.md" lang="ca" dir="auto">Català</a> · <a href="cs.md" lang="cs" dir="auto">Čeština</a> · <a href="da.md" lang="da" dir="auto">Dansk</a> · <a href="de.md" lang="de" dir="auto">Deutsch</a> · <a href="et.md" lang="et" dir="auto">Eesti</a></p>

<p align="center" dir="ltr"><a href="../../README.md" lang="en" dir="auto">English</a> · <a href="es.md" lang="es" dir="auto">Español</a> · <a href="eu.md" lang="eu" dir="auto">Euskara</a> · <a href="fil.md" lang="fil" dir="auto">Filipino</a> · <a href="fr.md" lang="fr" dir="auto">Français</a> · <a href="ga.md" lang="ga" dir="auto">Gaeilge</a> · <a href="ha.md" lang="ha" dir="auto">Hausa</a> · <a href="hr.md" lang="hr" dir="auto">Hrvatski</a> · <a href="ig.md" lang="ig" dir="auto">Igbo</a> · <a href="is.md" lang="is" dir="auto">Íslenska</a></p>

<p align="center" dir="ltr"><a href="it.md" lang="it" dir="auto">Italiano</a> · <a href="sw.md" lang="sw" dir="auto">Kiswahili</a> · <a href="ku.md" lang="ku" dir="auto">Kurdî</a> · <a href="lv.md" lang="lv" dir="auto">Latviešu</a> · <a href="lt.md" lang="lt" dir="auto">Lietuvių</a> · <a href="hu.md" lang="hu" dir="auto">Magyar</a> · <a href="nl.md" lang="nl" dir="auto">Nederlands</a> · <a href="nb.md" lang="nb" dir="auto">Norsk bokmål</a> · <a href="pl.md" lang="pl" dir="auto">Polski</a> · <a href="pt-BR.md" lang="pt-BR" dir="auto">Português (Brasil)</a></p>

<p align="center" dir="ltr"><a href="pt-PT.md" lang="pt-PT" dir="auto">Português (Portugal)</a> · <a href="ro.md" lang="ro" dir="auto">Română</a> · <a href="sq.md" lang="sq" dir="auto">Shqip</a> · <a href="sk.md" lang="sk" dir="auto">Slovenčina</a> · <a href="sl.md" lang="sl" dir="auto">Slovenščina</a> · <a href="fi.md" lang="fi" dir="auto">Suomi</a> · <a href="sv.md" lang="sv" dir="auto">Svenska</a> · <a href="vi.md" lang="vi" dir="auto">Tiếng Việt</a> · <a href="tr.md" lang="tr" dir="auto">Türkçe</a> · <a href="el.md" lang="el" dir="auto">Ελληνικά</a></p>

<p align="center" dir="ltr"><a href="be.md" lang="be" dir="auto">Беларуская</a> · <a href="bg.md" lang="bg" dir="auto">Български</a> · <a href="mk.md" lang="mk" dir="auto">Македонски</a> · <a href="mn.md" lang="mn" dir="auto">Монгол</a> · <a href="ru.md" lang="ru" dir="auto">Русский</a> · <a href="sr.md" lang="sr" dir="auto">Српски</a> · <a href="uk.md" lang="uk" dir="auto">Українська</a> · <a href="kk.md" lang="kk" dir="auto">Қазақша</a> · <a href="hy.md" lang="hy" dir="auto">Հայերեն</a> · <a href="he.md" lang="he" dir="auto">עברית</a></p>

<p align="center" dir="ltr"><a href="ur.md" lang="ur" dir="auto">اردو</a> · <a href="ar.md" lang="ar" dir="auto">العربية</a> · <a href="fa.md" lang="fa" dir="auto">فارسی</a> · <a href="ps.md" lang="ps" dir="auto">پښتو</a> · <a href="ne.md" lang="ne" dir="auto">नेपाली</a> · <a href="mr.md" lang="mr" dir="auto">मराठी</a> · <a href="hi.md" lang="hi" dir="auto">हिन्दी</a> · <a href="bn.md" lang="bn" dir="auto">বাংলা</a> · <a href="pa.md" lang="pa" dir="auto">ਪੰਜਾਬੀ</a> · <a href="gu.md" lang="gu" dir="auto">ગુજરાતી</a></p>

<p align="center" dir="ltr"><a href="ta.md" lang="ta" dir="auto">தமிழ்</a> · <a href="te.md" lang="te" dir="auto">తెలుగు</a> · <a href="kn.md" lang="kn" dir="auto">ಕನ್ನಡ</a> · <a href="ml.md" lang="ml" dir="auto">മലയാളം</a> · <a href="th.md" lang="th" dir="auto">ไทย</a> · <a href="lo.md" lang="lo" dir="auto">ລາວ</a> · <a href="my.md" lang="my" dir="auto">မြန်မာ</a> · <a href="ka.md" lang="ka" dir="auto">ქართული</a> · <a href="ko.md" lang="ko" dir="auto">한국어</a> · <a href="am.md" lang="am" dir="auto">አማርኛ</a></p>

<p align="center" dir="ltr"><a href="km.md" lang="km" dir="auto">ខ្មែរ</a> · <a href="ja.md" lang="ja" dir="auto">日本語</a> · <a href="zh-Hans.md" lang="zh-Hans" dir="auto">简体中文</a> · <a href="zh-Hant.md" lang="zh-Hant" dir="auto">繁體中文</a></p>
