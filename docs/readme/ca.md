<h1 align="center"><img src="../../src/public/xa.png" alt="" width="42" height="42" align="absmiddle"> XA Charts</h1>

<p align="center"><strong>Gràfics i alertes de preus de criptomonedes gratuïts per a Windows</strong><br>Compara preus en temps real entre plataformes d’intercanvi, analitza quatre gràfics de costat i configura alertes que continuen actives quan tanques la pestanya del navegador.</p>

<p align="center"><a href="#market-data"><kbd>Calen claus d’API · No</kbd></a> &nbsp; <a href="#market-data"><kbd>Cal registrar-se en una plataforma d’intercanvi · No</kbd></a> &nbsp; <a href="#market-data"><kbd>Telemetria de l’aplicació · Cap</kbd></a> &nbsp; <a href="#license"><kbd>Cost · Gratuït</kbd></a></p>

<p align="center"><a href="https://xacharts.com/">xacharts.com</a> · <a href="https://github.com/xa-btc/xa-charts/releases/latest"><kbd>↓ Baixades per a Windows x64</kbd></a> · <a href="#get-started">Instal·lació</a> · <a href="#build-the-four-chart-view">Guia pas a pas</a> · <a href="#set-a-price-alert">Alertes de preus</a> · <a href="#known-issues">Problemes coneguts</a> · <a href="#build-from-source">Compilació a partir del codi font</a> · <a href="../../CHANGELOG.md">Historial de canvis</a> · <a href="#languages">74 Idiomes</a> · <a href="../../README.md">English</a></p>

<p align="center"><a href="../../docs/workspace.png"><img src="../../docs/workspace.png" alt="Quatre gràfics d’espelmes d’una hora de BTC, ETH, SOL i HYPE al costat d’una llista de seguiment de Coinbase"></a></p>

<p align="center"><em>La captura de pantalla mostra una biblioteca personal amb 2.519 indicadors. El paquet per a Windows inclou <a href="../../Indicators/XA/">69 indicadors de XA</a>.</em></p>

## Altres funcions que pots explorar

| Gràfic | Indicadors | Mercats |
| :--- | :--- | :--- |
| Dissenyos del gràfic (57) · 1×1 – 8×8 | <a href="../../Indicators/XA/">69 indicadors de XA</a> | Comparar canvis |
| Dibuixos | Perfil de volum | Alertes de preu |
| Reproducció | Editor de Pine | Negociació simulada |

- En un gràfic en USD, selecciona <strong>Comparar canvis</strong> per consultar el preu d’un mateix actiu en diferents plataformes d’intercanvi.
- Afegeix les bandes de Bollinger des de <strong>Indicadors</strong> o examina un script a <strong>Editor de Pine</strong>. La compatibilitat amb Pine varia segons l’script.
- Practica amb <strong>Negociació simulada</strong> al navegador. Les ordres simulades no s’envien mai a cap intermediari financer.

<strong>Copiar .pine</strong> → <strong>Indicators/</strong> → <strong>Indicadors</strong> → <strong>Actualitzar</strong>

<a name="get-started"></a>

## Primers passos amb Windows x64

A <a href="https://github.com/xa-btc/xa-charts/releases/latest">Baixades per a Windows</a>, tria l’instal·lador o el ZIP portable segons la disponibilitat, o bé <a href="#build-from-source">compila a partir del codi font</a>. Els paquets per a Windows no estan signats. Abans d’obrir el fitxer, comprova’n la integritat amb <code>SHA256SUMS.txt</code>.

Tots dos paquets per a Windows inclouen Node.js. No cal instal·lar-lo per separat.

1. Executa l’instal·lador o extreu el contingut del ZIP en una carpeta on tinguis permís d’escriptura. Mantén <code>XA Charts.exe</code> al costat dels fitxers que necessita per funcionar.
2. Executa <code>XA Charts.exe</code> una vegada. Revisa <strong>Font de dades</strong> i selecciona <strong>Obre el gràfic</strong> si el navegador no s’obre automàticament. El port local per defecte és <code>4337</code>.
3. Obre <strong>Llista de seguiment</strong> i tria una plataforma d’intercanvi i un parell, per exemple, <code>BTC-USD</code> a Coinbase.

Ja fas servir XA Charts? <a href="../../packaging/README.md#upgrade-a-workspace">Fes una còpia de seguretat del teu espai de treball</a> abans de substituir cap fitxer.

<a name="build-the-four-chart-view"></a>

## Recrea la vista de quatre gràfics

Ha variat el preu del bitcoin abans que el de l’ether? Alinea les espelmes per veure quin preu ha canviat primer.

1. A <strong>Disseny del gràfic</strong>, tria <code>2×2</code>. Mantén els quatre gràfics en un mateix grup.
2. A <strong>Sincronitzar en l&#x27;estructura</strong>, activa <strong>Interval</strong>, <strong>Rang de data</strong> i <strong>Creu</strong>. Deixa l’opció <strong>Símbol</strong> desactivada perquè cada gràfic conservi el seu parell.
3. Selecciona els gràfics d’un en un i assigna’ls, per ordre, els parells <code>BTC-USD</code>, <code>ETH-USD</code>, <code>SOL-USD</code> i <code>HYPE-USD</code> de la llista de seguiment de Coinbase. Pots substituir-los per qualsevol altre parell disponible.
4. Selecciona <code>1h</code> i mou el cursor en forma de creu per comparar el mateix instant als quatre gràfics. Per desar una imatge, tria <strong>Prendre una captura</strong> → <strong>Desar disseny PNG</strong>.

L’interval sincronitza la durada de les espelmes. L’interval de dates sincronitza el zoom.

<a name="set-a-price-alert"></a>

### Configura una alerta de preu

1. Al gràfic actiu, tria <strong>+ Alerta</strong>. A <strong>Condició</strong>, selecciona <strong>el preu travessa el nivell</strong>, introdueix un preu i, a <strong>Entrega</strong>, selecciona <strong>Només registre d&#x27;alertes</strong>.
2. Tria <strong>Crea alerta</strong>. Quan el preu travessi el nivell que has fixat, consulta <strong>Registre d’alertes</strong>.

Mantén l’aplicació d’escriptori en funcionament i evita que l’ordinador entri en repòs. Per als sons i les finestres emergents, cal tenir oberta la pestanya del navegador. Si s’interromp el flux de dades, poden faltar entrades al registre d’alertes.

<a name="market-data"></a>

## Dades de mercat i privadesa

Els gràfics en temps real fan servir les API públiques de les plataformes d’intercanvi. Pots seguir els preus sense compte ni clau d’API. A <strong>Font de dades</strong>, tria quines fonts de dades es poden connectar.

XA Charts no envia estadístiques d’ús. Els proveïdors de dades veuen les sol·licituds de dades de mercat. Les integracions opcionals poden requerir credencials i enviar alertes a les destinacions que triïs.

<a name="known-issues"></a>

## Problemes coneguts

Algunes plataformes bloquegen peticions segons el país de la IP. També hi pot haver avaries. Fes servir una VPN només si ho permeten la llei local i les condicions de la plataforma.

1. <strong>XA Charts.exe</strong> → <strong>Font de dades</strong> · <strong>◉ Estat de la font</strong> → <strong>Font de dades</strong>
2. <strong>Mercats</strong> → <strong>Cercar lloc o flux</strong> → `Coinbase`
3. Plataforma d’intercanvi → **Desactiva**

Els gràfics i les alertes deixen de rebre dades de la font desactivada. ↩ Font de dades → Apagat → Plataforma d’intercanvi → **Activa**

És una versió inicial. Hi pot haver errors pendents de resoldre o de detectar.

<a name="build-from-source"></a>

## Compilació a partir del codi font

A Windows x64, fes servir una còpia neta del repositori, separada de qualsevol instal·lació en execució. Instal·la Node.js 26.15.1 o posterior amb npm, Python 3.12 o posterior, la versió estable de Rust amb MSVC i Visual Studio Build Tools amb C++ i l’SDK de Windows. Executa aquestes ordres al PowerShell des de la carpeta del projecte.

```powershell
npm ci
npm test
python -B scripts/build.py --no-pause
& '.\XA Charts.exe'
```

L’<a href="../../scripts/build.py">script de compilació</a> comprova les dependències, l’arquitectura i la versió abans de substituir l’executable. Afegeix <code>--offline</code> si les versions fixades de les dependències de Rust són a la memòria cau.

Per als càlculs de Pine durant la formació de cada espelma, <code>npm run setup:intrabar</code> comprova l’entorn d’execució del procés auxiliar i en descarrega una còpia verificada si cal. Els <a href="../../packaging/README.md">paquets per a Windows</a> ja l’inclouen.

## Protegeix el teu espai de treball

Exporta les disposicions dels gràfics des del navegador, tanca l’aplicació d’escriptori i desa <code>data/</code> i <code>Indicators/</code> en una mateixa còpia de seguretat. Per restaurar-la, fes servir el mateix perfil de navegador, el mateix nom d’amfitrió i el mateix port. La versió portable també utilitza l’emmagatzematge del navegador.

Quan informis d’un error, indica la versió, <code>buildId</code> si està disponible, els passos per reproduir-lo, el resultat esperat i el resultat obtingut. Elimina les dades privades, els testimonis d’accés i els scripts de les captures de pantalla i dels registres. No adjuntis mai cap base de dades ni cap carpeta d’instal·lació.

<a name="license"></a>

## Llicència i crèdits

XA Charts es distribueix sota la llicència <a href="../../LICENSE">AGPL-3.0-or-later</a>. Distribueix els binaris amb el codi font corresponent i conserva els <a href="../../notices/">avisos legals de tercers</a>. Les dades de mercat de cada proveïdor estan subjectes a les seves condicions.

Els gràfics fan servir <a href="https://www.tradingview.com/lightweight-charts/">Lightweight Charts™ by TradingView</a>. XA Charts és independent de TradingView.

<a name="languages"></a>

## 74 Idiomes

<p align="center" dir="ltr"><a href="af.md" lang="af" dir="auto">Afrikaans</a> · <a href="az.md" lang="az" dir="auto">Azərbaycanca</a> · <a href="id.md" lang="id" dir="auto">Bahasa Indonesia</a> · <a href="ms.md" lang="ms" dir="auto">Bahasa Melayu</a> · <a href="bs.md" lang="bs" dir="auto">Bosanski</a> · <a href="ca.md" lang="ca" dir="auto">Català</a> · <a href="cs.md" lang="cs" dir="auto">Čeština</a> · <a href="da.md" lang="da" dir="auto">Dansk</a> · <a href="de.md" lang="de" dir="auto">Deutsch</a> · <a href="et.md" lang="et" dir="auto">Eesti</a></p>

<p align="center" dir="ltr"><a href="../../README.md" lang="en" dir="auto">English</a> · <a href="es.md" lang="es" dir="auto">Español</a> · <a href="eu.md" lang="eu" dir="auto">Euskara</a> · <a href="fil.md" lang="fil" dir="auto">Filipino</a> · <a href="fr.md" lang="fr" dir="auto">Français</a> · <a href="ga.md" lang="ga" dir="auto">Gaeilge</a> · <a href="ha.md" lang="ha" dir="auto">Hausa</a> · <a href="hr.md" lang="hr" dir="auto">Hrvatski</a> · <a href="ig.md" lang="ig" dir="auto">Igbo</a> · <a href="is.md" lang="is" dir="auto">Íslenska</a></p>

<p align="center" dir="ltr"><a href="it.md" lang="it" dir="auto">Italiano</a> · <a href="sw.md" lang="sw" dir="auto">Kiswahili</a> · <a href="ku.md" lang="ku" dir="auto">Kurdî</a> · <a href="lv.md" lang="lv" dir="auto">Latviešu</a> · <a href="lt.md" lang="lt" dir="auto">Lietuvių</a> · <a href="hu.md" lang="hu" dir="auto">Magyar</a> · <a href="nl.md" lang="nl" dir="auto">Nederlands</a> · <a href="nb.md" lang="nb" dir="auto">Norsk bokmål</a> · <a href="pl.md" lang="pl" dir="auto">Polski</a> · <a href="pt-BR.md" lang="pt-BR" dir="auto">Português (Brasil)</a></p>

<p align="center" dir="ltr"><a href="pt-PT.md" lang="pt-PT" dir="auto">Português (Portugal)</a> · <a href="ro.md" lang="ro" dir="auto">Română</a> · <a href="sq.md" lang="sq" dir="auto">Shqip</a> · <a href="sk.md" lang="sk" dir="auto">Slovenčina</a> · <a href="sl.md" lang="sl" dir="auto">Slovenščina</a> · <a href="fi.md" lang="fi" dir="auto">Suomi</a> · <a href="sv.md" lang="sv" dir="auto">Svenska</a> · <a href="vi.md" lang="vi" dir="auto">Tiếng Việt</a> · <a href="tr.md" lang="tr" dir="auto">Türkçe</a> · <a href="el.md" lang="el" dir="auto">Ελληνικά</a></p>

<p align="center" dir="ltr"><a href="be.md" lang="be" dir="auto">Беларуская</a> · <a href="bg.md" lang="bg" dir="auto">Български</a> · <a href="mk.md" lang="mk" dir="auto">Македонски</a> · <a href="mn.md" lang="mn" dir="auto">Монгол</a> · <a href="ru.md" lang="ru" dir="auto">Русский</a> · <a href="sr.md" lang="sr" dir="auto">Српски</a> · <a href="uk.md" lang="uk" dir="auto">Українська</a> · <a href="kk.md" lang="kk" dir="auto">Қазақша</a> · <a href="hy.md" lang="hy" dir="auto">Հայերեն</a> · <a href="he.md" lang="he" dir="auto">עברית</a></p>

<p align="center" dir="ltr"><a href="ur.md" lang="ur" dir="auto">اردو</a> · <a href="ar.md" lang="ar" dir="auto">العربية</a> · <a href="fa.md" lang="fa" dir="auto">فارسی</a> · <a href="ps.md" lang="ps" dir="auto">پښتو</a> · <a href="ne.md" lang="ne" dir="auto">नेपाली</a> · <a href="mr.md" lang="mr" dir="auto">मराठी</a> · <a href="hi.md" lang="hi" dir="auto">हिन्दी</a> · <a href="bn.md" lang="bn" dir="auto">বাংলা</a> · <a href="pa.md" lang="pa" dir="auto">ਪੰਜਾਬੀ</a> · <a href="gu.md" lang="gu" dir="auto">ગુજરાતી</a></p>

<p align="center" dir="ltr"><a href="ta.md" lang="ta" dir="auto">தமிழ்</a> · <a href="te.md" lang="te" dir="auto">తెలుగు</a> · <a href="kn.md" lang="kn" dir="auto">ಕನ್ನಡ</a> · <a href="ml.md" lang="ml" dir="auto">മലയാളം</a> · <a href="th.md" lang="th" dir="auto">ไทย</a> · <a href="lo.md" lang="lo" dir="auto">ລາວ</a> · <a href="my.md" lang="my" dir="auto">မြန်မာ</a> · <a href="ka.md" lang="ka" dir="auto">ქართული</a> · <a href="ko.md" lang="ko" dir="auto">한국어</a> · <a href="am.md" lang="am" dir="auto">አማርኛ</a></p>

<p align="center" dir="ltr"><a href="km.md" lang="km" dir="auto">ខ្មែរ</a> · <a href="ja.md" lang="ja" dir="auto">日本語</a> · <a href="zh-Hans.md" lang="zh-Hans" dir="auto">简体中文</a> · <a href="zh-Hant.md" lang="zh-Hant" dir="auto">繁體中文</a></p>
