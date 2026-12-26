<h1 align="center"><img src="../../src/public/xa.png" alt="" width="42" height="42" align="absmiddle"> XA Charts</h1>

<p align="center"><strong>Grafici e avvisi di prezzo gratuiti per le criptovalute su Windows</strong><br>Confronta i prezzi in tempo reale su più exchange, analizza quattro grafici affiancati e imposta avvisi che restano attivi anche dopo aver chiuso la scheda del browser.</p>

<p align="center"><a href="#market-data"><kbd>Chiavi API richieste · No</kbd></a> &nbsp; <a href="#market-data"><kbd>Registrazione all’exchange richiesta · No</kbd></a> &nbsp; <a href="#market-data"><kbd>Telemetria dell’app · Nessuna</kbd></a> &nbsp; <a href="#license"><kbd>Costo · Gratis</kbd></a></p>

<p align="center"><a href="https://xacharts.com/">xacharts.com</a> · <a href="https://github.com/xa-btc/xa-charts/releases/latest"><kbd>↓ Download per Windows x64</kbd></a> · <a href="#get-started">Configurazione</a> · <a href="#build-the-four-chart-view">Guida passo passo</a> · <a href="#set-a-price-alert">Avvisi di prezzo</a> · <a href="#known-issues">Problemi noti</a> · <a href="#build-from-source">Compilazione dal codice sorgente</a> · <a href="../../CHANGELOG.md">Registro delle modifiche</a> · <a href="#languages">74 Lingue</a> · <a href="../../README.md">English</a></p>

<p align="center"><a href="../../docs/workspace.png"><img src="../../docs/workspace.png" alt="Quattro grafici a candele orarie per BTC, ETH, SOL e HYPE accanto a una lista di strumenti da seguire su Coinbase"></a></p>

<p align="center"><em>La schermata mostra una raccolta personale di 2.519 indicatori. Il pacchetto per Windows include <a href="../../Indicators/XA/">69 indicatori XA</a>.</em></p>

## Altre funzioni da provare

| Grafico | Indicatori | Mercati |
| :--- | :--- | :--- |
| Impostazioni grafici (57) · 1×1 – 8×8 | <a href="../../Indicators/XA/">69 indicatori XA</a> | Confronta borse |
| Disegni | Profilo volume | Allerte prezzo |
| Riproduzione | Editor Pine | Trading simulato |

- Su un grafico in USD seleziona <strong>Confronta borse</strong> per confrontare il prezzo dello stesso asset su più exchange.
- Aggiungi le bande di Bollinger da <strong>Indicatori</strong> o esamina uno script in <strong>Editor Pine</strong>. La compatibilità con Pine varia da uno script all’altro.
- Fai pratica con <strong>Trading simulato</strong> nel browser. Gli ordini simulati non vengono mai inviati a un broker.

<strong>Copia .pine</strong> → <strong>Indicators/</strong> → <strong>Indicatori</strong> → <strong>Aggiorna</strong>

<a name="get-started"></a>

## Primi passi su Windows x64

Se disponibili, scegli il programma di installazione o lo ZIP della versione portatile in <a href="https://github.com/xa-btc/xa-charts/releases/latest">Download per Windows</a>, oppure <a href="#build-from-source">compila il programma dal codice sorgente</a>. I pacchetti per Windows non hanno una firma digitale. Prima di aprire il file, confronta la sua somma di controllo con il valore corrispondente in <code>SHA256SUMS.txt</code>.

Entrambi i pacchetti per Windows includono Node.js. Non serve installarlo separatamente.

1. Esegui il programma di installazione o estrai lo ZIP in una cartella in cui hai permessi di scrittura. Tieni <code>XA Charts.exe</code> insieme ai file di supporto.
2. Avvia <code>XA Charts.exe</code> una sola volta. Controlla le impostazioni in <strong>Fonti dati</strong>, poi seleziona <strong>Apri grafico</strong> se il browser non si apre automaticamente. La porta locale predefinita è <code>4337</code>.
3. Apri <strong>Lista di osservazione</strong> e scegli un exchange e una coppia, ad esempio <code>BTC-USD</code> su Coinbase.

Usi già XA Charts? <a href="../../packaging/README.md#upgrade-a-workspace">Esegui il backup dell’area di lavoro</a> prima di sostituire qualsiasi file.

<a name="build-the-four-chart-view"></a>

## Ricrea la vista con quattro grafici

Il prezzo di Bitcoin si è mosso prima di quello di Ether? Allinea le candele per vedere quale prezzo è cambiato per primo.

1. In <strong>Layout del grafico</strong> scegli <code>2×2</code>. Mantieni tutti e quattro i grafici nello stesso gruppo.
2. In <strong>Sincronizza nella disposizione</strong> attiva <strong>Intervallo</strong>, <strong>Intervallo date</strong> e <strong>Righino</strong>. Lascia <strong>Simbolo</strong> disattivato per mantenere una coppia distinta su ciascun grafico.
3. Seleziona un grafico alla volta e scegli nell’ordine <code>BTC-USD</code>, <code>ETH-USD</code>, <code>SOL-USD</code> e <code>HYPE-USD</code> dalla lista di Coinbase. Puoi sostituire ciascuna coppia con un’altra disponibile.
4. Seleziona <code>1h</code> e sposta il mirino per confrontare lo stesso istante sui quattro grafici. Per salvare un’immagine, scegli <strong>Istantanea</strong> → <strong>Salva layout PNG</strong>.

Intervallo sincronizza la durata delle candele. Intervallo date sincronizza lo zoom.

<a name="set-a-price-alert"></a>

### Imposta un avviso di prezzo

1. Sul grafico attivo scegli <strong>+ Allerta</strong>. Imposta <strong>Condizione</strong> su <strong>prezzo incrocio</strong>, inserisci un prezzo e imposta <strong>Consegna</strong> su <strong>Solo log delle alert</strong>.
2. Scegli <strong>Crea avviso</strong>. Quando il prezzo attraversa la soglia impostata, controlla <strong>Registro degli avvisi</strong>.

Lascia l’app desktop in esecuzione e impedisci al computer di entrare in sospensione. Per i suoni e le finestre a comparsa devi tenere aperta la scheda del browser. Se il flusso di dati si interrompe, nel registro potrebbero mancare alcuni avvisi.

<a name="market-data"></a>

## Dati di mercato e privacy

I grafici in tempo reale utilizzano le API pubbliche degli exchange. Puoi seguire i prezzi senza un account o una chiave API. In <strong>Fonti dati</strong> scegli a quali flussi di dati consentire la connessione.

XA Charts non invia statistiche di utilizzo. I fornitori vedono le richieste di dati di mercato. Le integrazioni facoltative possono richiedere credenziali e inviare avvisi alle destinazioni che scegli.

<a name="known-issues"></a>

## Problemi noti

Alcuni exchange bloccano le richieste in base al paese dell’indirizzo IP. Anche un guasto può interrompere i dati. Usa una VPN solo se le leggi locali e le condizioni dell’exchange lo consentono.

1. <strong>XA Charts.exe</strong> → <strong>Fonti dati</strong> · <strong>◉ Stato del feed</strong> → <strong>Fonti dati</strong>
2. <strong>Mercati</strong> → <strong>Cerca sito o feed</strong> → `Coinbase`
3. Borsa → **Disattiva**

I grafici e gli avvisi non ricevono più dati dalla fonte disattivata. ↩ Fonti dati → Disattivato → Borsa → **Attiva**

Questa è una versione iniziale. Alcuni problemi sono ancora aperti e altri potrebbero non essere stati individuati.

<a name="build-from-source"></a>

## Compilazione dal codice sorgente

Su Windows x64 usa una copia pulita del repository, separata da qualsiasi installazione in esecuzione. Installa Node.js 26.15.1 o successivo con npm, Python 3.12 o successivo, la versione stabile di Rust con MSVC e Visual Studio Build Tools con C++ e Windows SDK. Esegui questi comandi in PowerShell dalla cartella del progetto.

```powershell
npm ci
npm test
python -B scripts/build.py --no-pause
& '.\XA Charts.exe'
```

Lo <a href="../../scripts/build.py">script di compilazione</a> controlla le dipendenze, l’architettura e la versione prima di sostituire l’eseguibile. Aggiungi <code>--offline</code> se le versioni delle dipendenze Rust specificate nel file di lock sono già nella cache.

Per i calcoli Pine all’interno di una candela, <code>npm run setup:intrabar</code> controlla l’ambiente di esecuzione del processo di lavoro e, se necessario, ne scarica una copia verificata. I <a href="../../packaging/README.md">pacchetti per Windows</a> lo includono già.

## Proteggi l’area di lavoro

Esporta le disposizioni dei grafici dal browser, chiudi l’app desktop ed esegui un unico backup di <code>data/</code> e <code>Indicators/</code>. Per il ripristino usa lo stesso profilo del browser, lo stesso nome host e la stessa porta. Anche la versione portatile salva dati nel browser.

Quando segnali un errore, indica la versione, <code>buildId</code> se disponibile, i passaggi per riprodurre l’errore, il risultato previsto e quello effettivo. Rimuovi informazioni private, token e script dalle schermate e dai registri. Non allegare mai un database o una cartella di installazione.

<a name="license"></a>

## Licenza e riconoscimenti

XA Charts è distribuito con licenza <a href="../../LICENSE">AGPL-3.0-or-later</a>. Distribuisci i file binari insieme al codice sorgente corrispondente e conserva gli <a href="../../notices/">avvisi di terze parti</a>. Ai dati di mercato si applicano le condizioni dei rispettivi fornitori.

I grafici utilizzano <a href="https://www.tradingview.com/lightweight-charts/">Lightweight Charts™ by TradingView</a>. XA Charts è indipendente da TradingView.

<a name="languages"></a>

## 74 Lingue

<p align="center" dir="ltr"><a href="af.md" lang="af" dir="auto">Afrikaans</a> · <a href="az.md" lang="az" dir="auto">Azərbaycanca</a> · <a href="id.md" lang="id" dir="auto">Bahasa Indonesia</a> · <a href="ms.md" lang="ms" dir="auto">Bahasa Melayu</a> · <a href="bs.md" lang="bs" dir="auto">Bosanski</a> · <a href="ca.md" lang="ca" dir="auto">Català</a> · <a href="cs.md" lang="cs" dir="auto">Čeština</a> · <a href="da.md" lang="da" dir="auto">Dansk</a> · <a href="de.md" lang="de" dir="auto">Deutsch</a> · <a href="et.md" lang="et" dir="auto">Eesti</a></p>

<p align="center" dir="ltr"><a href="../../README.md" lang="en" dir="auto">English</a> · <a href="es.md" lang="es" dir="auto">Español</a> · <a href="eu.md" lang="eu" dir="auto">Euskara</a> · <a href="fil.md" lang="fil" dir="auto">Filipino</a> · <a href="fr.md" lang="fr" dir="auto">Français</a> · <a href="ga.md" lang="ga" dir="auto">Gaeilge</a> · <a href="ha.md" lang="ha" dir="auto">Hausa</a> · <a href="hr.md" lang="hr" dir="auto">Hrvatski</a> · <a href="ig.md" lang="ig" dir="auto">Igbo</a> · <a href="is.md" lang="is" dir="auto">Íslenska</a></p>

<p align="center" dir="ltr"><a href="it.md" lang="it" dir="auto">Italiano</a> · <a href="sw.md" lang="sw" dir="auto">Kiswahili</a> · <a href="ku.md" lang="ku" dir="auto">Kurdî</a> · <a href="lv.md" lang="lv" dir="auto">Latviešu</a> · <a href="lt.md" lang="lt" dir="auto">Lietuvių</a> · <a href="hu.md" lang="hu" dir="auto">Magyar</a> · <a href="nl.md" lang="nl" dir="auto">Nederlands</a> · <a href="nb.md" lang="nb" dir="auto">Norsk bokmål</a> · <a href="pl.md" lang="pl" dir="auto">Polski</a> · <a href="pt-BR.md" lang="pt-BR" dir="auto">Português (Brasil)</a></p>

<p align="center" dir="ltr"><a href="pt-PT.md" lang="pt-PT" dir="auto">Português (Portugal)</a> · <a href="ro.md" lang="ro" dir="auto">Română</a> · <a href="sq.md" lang="sq" dir="auto">Shqip</a> · <a href="sk.md" lang="sk" dir="auto">Slovenčina</a> · <a href="sl.md" lang="sl" dir="auto">Slovenščina</a> · <a href="fi.md" lang="fi" dir="auto">Suomi</a> · <a href="sv.md" lang="sv" dir="auto">Svenska</a> · <a href="vi.md" lang="vi" dir="auto">Tiếng Việt</a> · <a href="tr.md" lang="tr" dir="auto">Türkçe</a> · <a href="el.md" lang="el" dir="auto">Ελληνικά</a></p>

<p align="center" dir="ltr"><a href="be.md" lang="be" dir="auto">Беларуская</a> · <a href="bg.md" lang="bg" dir="auto">Български</a> · <a href="mk.md" lang="mk" dir="auto">Македонски</a> · <a href="mn.md" lang="mn" dir="auto">Монгол</a> · <a href="ru.md" lang="ru" dir="auto">Русский</a> · <a href="sr.md" lang="sr" dir="auto">Српски</a> · <a href="uk.md" lang="uk" dir="auto">Українська</a> · <a href="kk.md" lang="kk" dir="auto">Қазақша</a> · <a href="hy.md" lang="hy" dir="auto">Հայերեն</a> · <a href="he.md" lang="he" dir="auto">עברית</a></p>

<p align="center" dir="ltr"><a href="ur.md" lang="ur" dir="auto">اردو</a> · <a href="ar.md" lang="ar" dir="auto">العربية</a> · <a href="fa.md" lang="fa" dir="auto">فارسی</a> · <a href="ps.md" lang="ps" dir="auto">پښتو</a> · <a href="ne.md" lang="ne" dir="auto">नेपाली</a> · <a href="mr.md" lang="mr" dir="auto">मराठी</a> · <a href="hi.md" lang="hi" dir="auto">हिन्दी</a> · <a href="bn.md" lang="bn" dir="auto">বাংলা</a> · <a href="pa.md" lang="pa" dir="auto">ਪੰਜਾਬੀ</a> · <a href="gu.md" lang="gu" dir="auto">ગુજરાતી</a></p>

<p align="center" dir="ltr"><a href="ta.md" lang="ta" dir="auto">தமிழ்</a> · <a href="te.md" lang="te" dir="auto">తెలుగు</a> · <a href="kn.md" lang="kn" dir="auto">ಕನ್ನಡ</a> · <a href="ml.md" lang="ml" dir="auto">മലയാളം</a> · <a href="th.md" lang="th" dir="auto">ไทย</a> · <a href="lo.md" lang="lo" dir="auto">ລາວ</a> · <a href="my.md" lang="my" dir="auto">မြန်မာ</a> · <a href="ka.md" lang="ka" dir="auto">ქართული</a> · <a href="ko.md" lang="ko" dir="auto">한국어</a> · <a href="am.md" lang="am" dir="auto">አማርኛ</a></p>

<p align="center" dir="ltr"><a href="km.md" lang="km" dir="auto">ខ្មែរ</a> · <a href="ja.md" lang="ja" dir="auto">日本語</a> · <a href="zh-Hans.md" lang="zh-Hans" dir="auto">简体中文</a> · <a href="zh-Hant.md" lang="zh-Hant" dir="auto">繁體中文</a></p>
