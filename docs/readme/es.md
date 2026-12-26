<h1 align="center"><img src="../../src/public/xa.png" alt="" width="42" height="42" align="absmiddle"> XA Charts</h1>

<p align="center"><strong>Gráficos y alertas de precios de criptomonedas gratis para Windows</strong><br>Compara precios en tiempo real entre plataformas de intercambio, analiza cuatro gráficos en paralelo y configura alertas que siguen activas cuando cierras la pestaña del navegador.</p>

<p align="center"><a href="#market-data"><kbd>Se requieren claves de API · No</kbd></a> &nbsp; <a href="#market-data"><kbd>Se requiere registro en una plataforma de intercambio · No</kbd></a> &nbsp; <a href="#market-data"><kbd>Telemetría de la aplicación · Ninguna</kbd></a> &nbsp; <a href="#license"><kbd>Coste · Gratis</kbd></a></p>

<p align="center"><a href="https://xacharts.com/">xacharts.com</a> · <a href="https://github.com/xa-btc/xa-charts/releases/latest"><kbd>↓ Descargas para Windows x64</kbd></a> · <a href="#get-started">Instalación</a> · <a href="#build-the-four-chart-view">Guía paso a paso</a> · <a href="#set-a-price-alert">Alertas de precios</a> · <a href="#known-issues">Problemas conocidos</a> · <a href="#build-from-source">Compilar desde el código fuente</a> · <a href="../../CHANGELOG.md">Historial de cambios</a> · <a href="#languages">74 Idiomas</a> · <a href="../../README.md">English</a></p>

<p align="center"><a href="../../docs/workspace.png"><img src="../../docs/workspace.png" alt="Cuatro gráficos de velas de una hora de BTC, ETH, SOL y HYPE junto a una lista de seguimiento de Coinbase"></a></p>

<p align="center"><em>La captura muestra una biblioteca personal con 2519 indicadores. El paquete para Windows incluye <a href="../../Indicators/XA/">69 indicadores de XA</a>.</em></p>

## Otras funciones que puedes explorar

| Gráfico | Indicadores | Mercados |
| :--- | :--- | :--- |
| Diseños de gráficos (57) · 1×1 – 8×8 | <a href="../../Indicators/XA/">69 indicadores de XA</a> | Comparar exchanges |
| Dibujos | Perfil de volumen | Alertas de precio |
| Repetición | Editor de Pine | Operaciones simuladas |

- En un gráfico en USD, selecciona <strong>Comparar exchanges</strong> para consultar el precio del mismo activo en distintas plataformas de intercambio.
- Añade las bandas de Bollinger desde <strong>Indicadores</strong> o examina un script en <strong>Editor de Pine</strong>. La compatibilidad con Pine varía según el script.
- Practica con <strong>Operaciones simuladas</strong> en el navegador. Las órdenes simuladas nunca se envían a un intermediario financiero.

<strong>Copiar .pine</strong> → <strong>Indicators/</strong> → <strong>Indicadores</strong> → <strong>Actualizar</strong>

<a name="get-started"></a>

## Primeros pasos en Windows x64

En <a href="https://github.com/xa-btc/xa-charts/releases/latest">Descargas para Windows</a>, elige el instalador o el ZIP portátil según su disponibilidad, o bien <a href="#build-from-source">compila desde el código fuente</a>. Los paquetes para Windows no están firmados. Antes de abrir el archivo, comprueba su integridad con <code>SHA256SUMS.txt</code>.

Ambos paquetes para Windows incluyen Node.js. No hace falta instalarlo por separado.

1. Ejecuta el instalador o extrae el ZIP en una carpeta donde tengas permisos de escritura. Mantén <code>XA Charts.exe</code> junto con los archivos que necesita para funcionar.
2. Ejecuta <code>XA Charts.exe</code> una vez. Revisa <strong>Fuentes de datos</strong> y selecciona <strong>Abrir gráficos</strong> si el navegador no se abre automáticamente. El puerto local predeterminado es <code>4337</code>.
3. Abre <strong>Lista de seguimiento</strong> y elige una plataforma de intercambio y un par, por ejemplo, <code>BTC-USD</code> en Coinbase.

¿Ya usas XA Charts? <a href="../../packaging/README.md#upgrade-a-workspace">Haz una copia de seguridad de tu espacio de trabajo</a> antes de sustituir archivos.

<a name="build-the-four-chart-view"></a>

## Recrear la vista de cuatro gráficos

¿Se movió el precio de bitcoin antes que el de ether? Alinea las velas para ver qué precio cambió primero.

1. En <strong>Diseño del gráfico</strong>, elige <code>2×2</code>. Mantén los cuatro gráficos en el mismo grupo.
2. En <strong>Sincronizar en la disposición</strong>, activa <strong>Intervalo</strong>, <strong>Rango de fechas</strong> y <strong>Cruz</strong>. Deja la opción <strong>Símbolo</strong> desactivada para que cada gráfico conserve su propio par.
3. Selecciona los gráficos uno a uno y asígnales, en orden, los pares <code>BTC-USD</code>, <code>ETH-USD</code>, <code>SOL-USD</code> y <code>HYPE-USD</code> de la lista de seguimiento de Coinbase. Puedes sustituirlos por cualquier otro par disponible.
4. Selecciona <code>1h</code> y mueve el cursor en cruz para comparar el mismo instante en los cuatro gráficos. Para guardar una imagen, elige <strong>Captura</strong> → <strong>Guardar diseño PNG</strong>.

«Intervalo» sincroniza la duración de las velas. «Rango de fechas» sincroniza el zoom.

<a name="set-a-price-alert"></a>

### Configurar una alerta de precio

1. En el gráfico activo, elige <strong>+ Alerta</strong>. En <strong>Condición</strong>, selecciona <strong>precio cruzando</strong>, introduce un precio y, en <strong>Entrega</strong>, selecciona <strong>Solo registro de alertas</strong>.
2. Elige <strong>Crear alerta</strong>. Cuando el precio cruce el nivel que has fijado, consulta <strong>Registro de alertas</strong>.

Mantén la aplicación de escritorio en ejecución y evita que el equipo entre en suspensión. Para los sonidos y las ventanas emergentes, deja abierta la pestaña del navegador. Si se interrumpe el flujo de datos, pueden faltar entradas en el registro de alertas.

<a name="market-data"></a>

## Datos de mercado y privacidad

Los gráficos en tiempo real utilizan las API públicas de las plataformas de intercambio. Puedes seguir los precios sin cuenta ni clave de API. En <strong>Fuentes de datos</strong>, elige qué fuentes de datos pueden conectarse.

XA Charts no envía estadísticas de uso. Los proveedores de datos ven las solicitudes de datos de mercado. Las integraciones opcionales pueden requerir credenciales y enviar alertas a los destinos que elijas.

<a name="known-issues"></a>

## Problemas conocidos

Algunos exchanges bloquean solicitudes según el país de tu IP. También puede haber interrupciones del servicio. Usa una VPN solo si lo permiten la ley local y las condiciones del exchange.

1. <strong>XA Charts.exe</strong> → <strong>Fuentes de datos</strong> · <strong>◉ Estado del feed</strong> → <strong>Fuentes de datos</strong>
2. <strong>Mercados</strong> → <strong>Buscar sitio o fuente</strong> → `Coinbase`
3. Bolsa → **Desactivar**

Los gráficos y las alertas dejan de recibir datos de la fuente desactivada. ↩ Fuentes de datos → Apagado → Bolsa → **Activar**

Es una versión inicial. Puede haber errores pendientes o aún sin detectar.

<a name="build-from-source"></a>

## Compilar desde el código fuente

En Windows x64, utiliza una copia limpia del repositorio, separada de cualquier instalación en ejecución. Instala Node.js 26.15.1 o posterior con npm, Python 3.12 o posterior, la versión estable de Rust con MSVC y Visual Studio Build Tools con C++ y el SDK de Windows. Ejecuta estos comandos en PowerShell desde la carpeta del proyecto.

```powershell
npm ci
npm test
python -B scripts/build.py --no-pause
& '.\XA Charts.exe'
```

El <a href="../../scripts/build.py">script de compilación</a> comprueba las dependencias, la arquitectura y la versión antes de sustituir el ejecutable. Añade <code>--offline</code> si las versiones fijadas de las dependencias de Rust están en la caché.

Para los cálculos de Pine durante la formación de cada vela, <code>npm run setup:intrabar</code> comprueba el entorno de ejecución del proceso auxiliar y descarga una copia verificada si es necesario. Los <a href="../../packaging/README.md">paquetes para Windows</a> ya lo incluyen.

## Proteger tu espacio de trabajo

Exporta las disposiciones de gráficos desde el navegador, cierra la aplicación de escritorio y guarda <code>data/</code> y <code>Indicators/</code> en la misma copia de seguridad. Para restaurarla, utiliza el mismo perfil del navegador, nombre de host y puerto. La versión portátil también usa el almacenamiento del navegador.

Al informar de un error, incluye la versión, <code>buildId</code> si está disponible, los pasos para reproducirlo, el resultado esperado y el resultado obtenido. Elimina los datos privados, los tokens y los scripts de las capturas de pantalla y los registros. Nunca adjuntes una base de datos ni una carpeta de instalación.

<a name="license"></a>

## Licencia y créditos

XA Charts se distribuye bajo la licencia <a href="../../LICENSE">AGPL-3.0-or-later</a>. Distribuye los binarios con el código fuente correspondiente y conserva los <a href="../../notices/">avisos legales de terceros</a>. Los datos de mercado de cada proveedor están sujetos a sus propias condiciones.

Los gráficos utilizan <a href="https://www.tradingview.com/lightweight-charts/">Lightweight Charts™ by TradingView</a>. XA Charts es independiente de TradingView.

<a name="languages"></a>

## 74 Idiomas

<p align="center" dir="ltr"><a href="af.md" lang="af" dir="auto">Afrikaans</a> · <a href="az.md" lang="az" dir="auto">Azərbaycanca</a> · <a href="id.md" lang="id" dir="auto">Bahasa Indonesia</a> · <a href="ms.md" lang="ms" dir="auto">Bahasa Melayu</a> · <a href="bs.md" lang="bs" dir="auto">Bosanski</a> · <a href="ca.md" lang="ca" dir="auto">Català</a> · <a href="cs.md" lang="cs" dir="auto">Čeština</a> · <a href="da.md" lang="da" dir="auto">Dansk</a> · <a href="de.md" lang="de" dir="auto">Deutsch</a> · <a href="et.md" lang="et" dir="auto">Eesti</a></p>

<p align="center" dir="ltr"><a href="../../README.md" lang="en" dir="auto">English</a> · <a href="es.md" lang="es" dir="auto">Español</a> · <a href="eu.md" lang="eu" dir="auto">Euskara</a> · <a href="fil.md" lang="fil" dir="auto">Filipino</a> · <a href="fr.md" lang="fr" dir="auto">Français</a> · <a href="ga.md" lang="ga" dir="auto">Gaeilge</a> · <a href="ha.md" lang="ha" dir="auto">Hausa</a> · <a href="hr.md" lang="hr" dir="auto">Hrvatski</a> · <a href="ig.md" lang="ig" dir="auto">Igbo</a> · <a href="is.md" lang="is" dir="auto">Íslenska</a></p>

<p align="center" dir="ltr"><a href="it.md" lang="it" dir="auto">Italiano</a> · <a href="sw.md" lang="sw" dir="auto">Kiswahili</a> · <a href="ku.md" lang="ku" dir="auto">Kurdî</a> · <a href="lv.md" lang="lv" dir="auto">Latviešu</a> · <a href="lt.md" lang="lt" dir="auto">Lietuvių</a> · <a href="hu.md" lang="hu" dir="auto">Magyar</a> · <a href="nl.md" lang="nl" dir="auto">Nederlands</a> · <a href="nb.md" lang="nb" dir="auto">Norsk bokmål</a> · <a href="pl.md" lang="pl" dir="auto">Polski</a> · <a href="pt-BR.md" lang="pt-BR" dir="auto">Português (Brasil)</a></p>

<p align="center" dir="ltr"><a href="pt-PT.md" lang="pt-PT" dir="auto">Português (Portugal)</a> · <a href="ro.md" lang="ro" dir="auto">Română</a> · <a href="sq.md" lang="sq" dir="auto">Shqip</a> · <a href="sk.md" lang="sk" dir="auto">Slovenčina</a> · <a href="sl.md" lang="sl" dir="auto">Slovenščina</a> · <a href="fi.md" lang="fi" dir="auto">Suomi</a> · <a href="sv.md" lang="sv" dir="auto">Svenska</a> · <a href="vi.md" lang="vi" dir="auto">Tiếng Việt</a> · <a href="tr.md" lang="tr" dir="auto">Türkçe</a> · <a href="el.md" lang="el" dir="auto">Ελληνικά</a></p>

<p align="center" dir="ltr"><a href="be.md" lang="be" dir="auto">Беларуская</a> · <a href="bg.md" lang="bg" dir="auto">Български</a> · <a href="mk.md" lang="mk" dir="auto">Македонски</a> · <a href="mn.md" lang="mn" dir="auto">Монгол</a> · <a href="ru.md" lang="ru" dir="auto">Русский</a> · <a href="sr.md" lang="sr" dir="auto">Српски</a> · <a href="uk.md" lang="uk" dir="auto">Українська</a> · <a href="kk.md" lang="kk" dir="auto">Қазақша</a> · <a href="hy.md" lang="hy" dir="auto">Հայերեն</a> · <a href="he.md" lang="he" dir="auto">עברית</a></p>

<p align="center" dir="ltr"><a href="ur.md" lang="ur" dir="auto">اردو</a> · <a href="ar.md" lang="ar" dir="auto">العربية</a> · <a href="fa.md" lang="fa" dir="auto">فارسی</a> · <a href="ps.md" lang="ps" dir="auto">پښتو</a> · <a href="ne.md" lang="ne" dir="auto">नेपाली</a> · <a href="mr.md" lang="mr" dir="auto">मराठी</a> · <a href="hi.md" lang="hi" dir="auto">हिन्दी</a> · <a href="bn.md" lang="bn" dir="auto">বাংলা</a> · <a href="pa.md" lang="pa" dir="auto">ਪੰਜਾਬੀ</a> · <a href="gu.md" lang="gu" dir="auto">ગુજરાતી</a></p>

<p align="center" dir="ltr"><a href="ta.md" lang="ta" dir="auto">தமிழ்</a> · <a href="te.md" lang="te" dir="auto">తెలుగు</a> · <a href="kn.md" lang="kn" dir="auto">ಕನ್ನಡ</a> · <a href="ml.md" lang="ml" dir="auto">മലയാളം</a> · <a href="th.md" lang="th" dir="auto">ไทย</a> · <a href="lo.md" lang="lo" dir="auto">ລາວ</a> · <a href="my.md" lang="my" dir="auto">မြန်မာ</a> · <a href="ka.md" lang="ka" dir="auto">ქართული</a> · <a href="ko.md" lang="ko" dir="auto">한국어</a> · <a href="am.md" lang="am" dir="auto">አማርኛ</a></p>

<p align="center" dir="ltr"><a href="km.md" lang="km" dir="auto">ខ្មែរ</a> · <a href="ja.md" lang="ja" dir="auto">日本語</a> · <a href="zh-Hans.md" lang="zh-Hans" dir="auto">简体中文</a> · <a href="zh-Hant.md" lang="zh-Hant" dir="auto">繁體中文</a></p>
