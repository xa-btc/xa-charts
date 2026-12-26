<h1 align="center"><img src="src/public/xa.png" alt="" width="42" height="42" align="absmiddle"> XA Charts</h1>

<p align="center"><strong>Free, open-source crypto charts and price alerts for Windows</strong><br>Compare Bitcoin prices across exchanges, replay a market move and practice trades with simulated orders. The desktop app keeps checking your alerts after you close the browser tab.</p>

<p align="center"><a href="#market-data"><img src="docs/readme/badges/keys.svg" alt="API keys required · No" height="34"></a> &nbsp; <a href="#market-data"><img src="docs/readme/badges/registration.svg" alt="Exchange registration required · No" height="34"></a> &nbsp; <a href="#market-data"><img src="docs/readme/badges/telemetry.svg" alt="App telemetry · None" height="34"></a> &nbsp; <a href="#license"><img src="docs/readme/badges/cost.svg" alt="Cost · Free" height="34"></a></p>

<p align="center"><a href="https://xacharts.com/">xacharts.com</a> · <a href="https://github.com/xa-btc/xa-charts/releases/latest"><kbd>↓ Windows x64 downloads</kbd></a> · <a href="#get-started">Setup</a> · <a href="#build-the-four-chart-view">Walkthrough</a> · <a href="#set-a-price-alert">Price&nbsp;alerts</a> · <a href="#known-issues">Known&nbsp;issues</a> · <a href="#build-from-source">Build&nbsp;from&nbsp;source</a> · <a href="CHANGELOG.md">Changelog</a> · <a href="#languages">74&nbsp;languages</a></p>

<p align="center"><a href="docs/workspace.png"><img src="docs/workspace.png" alt="Four hourly candlestick charts for BTC, ETH, SOL and HYPE beside a Coinbase watchlist"></a></p>

<p align="center"><em>The Windows download includes <a href="Indicators/XA/">69 XA indicators</a> alongside the built-in studies. The 2,519 indicators in this screenshot include a personal collection.</em></p>

## Explore the workspace

| Chart | Indicators | Markets |
| :--- | :--- | :--- |
| Chart layouts (57) · 1×1 – 8×8 | <a href="Indicators/XA/">69 XA indicators</a> | Compare exchanges |
| Drawings | Volume profile | Price alerts |
| Replay | Pine editor | Paper trading |

- Choose <strong>Compare exchanges</strong> on a USD chart to see how the same asset is priced on different exchanges.
- Open <strong>Indicators</strong> to add Bollinger Bands or inspect a script in the <strong>Pine editor</strong>. Pine compatibility varies by script.
- Use <strong>Paper trading</strong> to practice entries and exits. Simulated orders never reach a broker.

To add your own scripts, choose **Open Indicators folder** in the desktop app, copy trusted `.pine` files or folders into it, then select **Refresh** in the chart’s indicator library.

## Get started

Get the installer or portable ZIP from <a href="https://github.com/xa-btc/xa-charts/releases/latest">Windows downloads</a>, or <a href="#build-from-source">build from source</a>. Both Windows x64 packages are unsigned. Compare the file’s SHA-256 hash with <code>SHA256SUMS.txt</code> before you open it.

Both Windows packages include Node.js. You don’t need to install it separately.

1. Run the installer or extract the ZIP into a writable folder. Keep <code>XA Charts.exe</code> with its supporting files.
2. Start one copy of <code>XA Charts.exe</code>. Review permissions in <strong>Data sources</strong>. If your browser doesn’t open, select <strong>Open charts</strong>. The local service uses port <code>4337</code> by default.
3. Open <strong>Watchlist</strong> and choose an exchange and a pair, for example <code>BTC-USD</code> on Coinbase.

Already using XA Charts? <a href="packaging/README.md#upgrade-a-workspace">Back up your workspace</a> before replacing any files.

## Build the four-chart view

Did Bitcoin move before Ether? Line up four hourly charts to see which market moved first.

1. In <strong>Chart layout</strong>, choose <code>2×2</code>. Keep all four charts in one group.
2. Under <strong>Sync in layout</strong>, enable <strong>Interval</strong>, <strong>Date range</strong> and <strong>Crosshair</strong>. Leave <strong>Symbol</strong> off so each chart keeps its own pair.
3. Select each chart in turn and choose <code>BTC-USD</code>, <code>ETH-USD</code>, <code>SOL-USD</code> and <code>HYPE-USD</code> from the Coinbase watchlist. Substitute any available pair.
4. Select <code>1h</code> and move the crosshair to compare the same moment across all four charts. To save an image, choose <strong>Take a snapshot</strong> → <strong>Save layout PNG</strong>.

To zoom one chart independently, turn off **Date range**. Leave **Interval** on to keep candle durations linked.

### Set a price alert

1. On the active chart choose <strong>+ Alert</strong>. Set <strong>Condition</strong> to <strong>price crossing</strong>, enter a price and set <strong>Delivery</strong> to <strong>Alert log only</strong>.
2. Choose <strong>Create alert</strong>. When the price crosses your level, look in <strong>Alert log</strong>.

Keep the desktop app running and your computer awake. Sounds and pop-ups require an open browser tab. A feed interruption can leave gaps in the alert log.

<a name="market-data"></a>

## Market data and privacy

Public market data APIs provide live prices without an exchange account or API key. Choose which feeds can connect in <strong>Data sources</strong>.

XA Charts sends no usage analytics. Market data providers see requests for prices and symbols. Optional services may need credentials. If you enable external notifications, the destinations you choose receive your alerts.

## Known issues

Some exchanges block data requests based on the country associated with your IP address. An outage can also interrupt a feed. Try another exchange that lists the same pair. If local law and the exchange’s terms allow it, you can connect to a VPN before starting XA Charts to request market data.

1. Select <strong>Data sources</strong> in the desktop app or choose <strong>◉ Feed status</strong> → <strong>Data sources</strong> in the chart toolbar.
2. Choose **Markets**. In **Search site or feed**, enter the exchange name, such as `Coinbase`.
3. Select **Turn off** beside the exchange. Choose **Turn on** to reconnect.

Charts and alerts that rely on a disabled feed stop receiving updates from it.

This is an early release. Some bugs are still open and others may not have been discovered yet.

## Build from source

Use a clean Windows x64 checkout, separate from any running installation. Install a current Node.js LTS release (tested with 26.15.1) with npm, Python 3.12+, Rust stable with MSVC and Visual Studio Build Tools with C++ and the Windows SDK. Run these commands in PowerShell from the project folder.

```powershell
npm ci
npm test
python -B scripts/build.py --no-pause
& '.\XA Charts.exe'
```

The <a href="scripts/build.py">build script</a> checks dependencies, architecture and version before replacing the executable. Add <code>--offline</code> if the locked Rust dependencies are cached.

For intrabar Pine calculations, <code>npm run setup:intrabar</code> checks the worker runtime and downloads a verified copy if needed. The <a href="packaging/README.md">Windows packages</a> already include it.

## Protect your workspace

Export your browser layouts, close the desktop app and back up <code>data/</code> and <code>Indicators/</code> together. Restore with the same browser profile, hostname and port. The portable version also uses browser storage.

Reporting a bug? Include the app version, the package <code>buildId</code> if available, steps to reproduce, what you expected and what happened. Remove account details, alert destinations, tokens and private scripts from screenshots and logs. Never attach databases or a used installation folder.

<a name="license"></a>

## License and credits

XA Charts is licensed under <a href="LICENSE">AGPL-3.0-or-later</a>. Distribute binaries with the matching source and keep the <a href="notices/">third-party notices</a>. Each provider’s terms apply to its market data.

Charts use <a href="https://www.tradingview.com/lightweight-charts/">Lightweight Charts™ by TradingView</a>. XA Charts is independent of TradingView.

<a name="languages"></a>

## 74 languages

<p align="center" dir="ltr"><a href="docs/readme/af.md" lang="af" dir="auto">Afrikaans</a> · <a href="docs/readme/az.md" lang="az" dir="auto">Azərbaycanca</a> · <a href="docs/readme/id.md" lang="id" dir="auto">Bahasa Indonesia</a> · <a href="docs/readme/ms.md" lang="ms" dir="auto">Bahasa Melayu</a> · <a href="docs/readme/bs.md" lang="bs" dir="auto">Bosanski</a> · <a href="docs/readme/ca.md" lang="ca" dir="auto">Català</a> · <a href="docs/readme/cs.md" lang="cs" dir="auto">Čeština</a> · <a href="docs/readme/da.md" lang="da" dir="auto">Dansk</a> · <a href="docs/readme/de.md" lang="de" dir="auto">Deutsch</a> · <a href="docs/readme/et.md" lang="et" dir="auto">Eesti</a></p>

<p align="center" dir="ltr"><a href="README.md" lang="en" dir="auto">English</a> · <a href="docs/readme/es.md" lang="es" dir="auto">Español</a> · <a href="docs/readme/eu.md" lang="eu" dir="auto">Euskara</a> · <a href="docs/readme/fil.md" lang="fil" dir="auto">Filipino</a> · <a href="docs/readme/fr.md" lang="fr" dir="auto">Français</a> · <a href="docs/readme/ga.md" lang="ga" dir="auto">Gaeilge</a> · <a href="docs/readme/ha.md" lang="ha" dir="auto">Hausa</a> · <a href="docs/readme/hr.md" lang="hr" dir="auto">Hrvatski</a> · <a href="docs/readme/ig.md" lang="ig" dir="auto">Igbo</a> · <a href="docs/readme/is.md" lang="is" dir="auto">Íslenska</a></p>

<p align="center" dir="ltr"><a href="docs/readme/it.md" lang="it" dir="auto">Italiano</a> · <a href="docs/readme/sw.md" lang="sw" dir="auto">Kiswahili</a> · <a href="docs/readme/ku.md" lang="ku" dir="auto">Kurdî</a> · <a href="docs/readme/lv.md" lang="lv" dir="auto">Latviešu</a> · <a href="docs/readme/lt.md" lang="lt" dir="auto">Lietuvių</a> · <a href="docs/readme/hu.md" lang="hu" dir="auto">Magyar</a> · <a href="docs/readme/nl.md" lang="nl" dir="auto">Nederlands</a> · <a href="docs/readme/nb.md" lang="nb" dir="auto">Norsk bokmål</a> · <a href="docs/readme/pl.md" lang="pl" dir="auto">Polski</a> · <a href="docs/readme/pt-BR.md" lang="pt-BR" dir="auto">Português (Brasil)</a></p>

<p align="center" dir="ltr"><a href="docs/readme/pt-PT.md" lang="pt-PT" dir="auto">Português (Portugal)</a> · <a href="docs/readme/ro.md" lang="ro" dir="auto">Română</a> · <a href="docs/readme/sq.md" lang="sq" dir="auto">Shqip</a> · <a href="docs/readme/sk.md" lang="sk" dir="auto">Slovenčina</a> · <a href="docs/readme/sl.md" lang="sl" dir="auto">Slovenščina</a> · <a href="docs/readme/fi.md" lang="fi" dir="auto">Suomi</a> · <a href="docs/readme/sv.md" lang="sv" dir="auto">Svenska</a> · <a href="docs/readme/vi.md" lang="vi" dir="auto">Tiếng Việt</a> · <a href="docs/readme/tr.md" lang="tr" dir="auto">Türkçe</a> · <a href="docs/readme/el.md" lang="el" dir="auto">Ελληνικά</a></p>

<p align="center" dir="ltr"><a href="docs/readme/be.md" lang="be" dir="auto">Беларуская</a> · <a href="docs/readme/bg.md" lang="bg" dir="auto">Български</a> · <a href="docs/readme/mk.md" lang="mk" dir="auto">Македонски</a> · <a href="docs/readme/mn.md" lang="mn" dir="auto">Монгол</a> · <a href="docs/readme/ru.md" lang="ru" dir="auto">Русский</a> · <a href="docs/readme/sr.md" lang="sr" dir="auto">Српски</a> · <a href="docs/readme/uk.md" lang="uk" dir="auto">Українська</a> · <a href="docs/readme/kk.md" lang="kk" dir="auto">Қазақша</a> · <a href="docs/readme/hy.md" lang="hy" dir="auto">Հայերեն</a> · <a href="docs/readme/he.md" lang="he" dir="auto">עברית</a></p>

<p align="center" dir="ltr"><a href="docs/readme/ur.md" lang="ur" dir="auto">اردو</a> · <a href="docs/readme/ar.md" lang="ar" dir="auto">العربية</a> · <a href="docs/readme/fa.md" lang="fa" dir="auto">فارسی</a> · <a href="docs/readme/ps.md" lang="ps" dir="auto">پښتو</a> · <a href="docs/readme/ne.md" lang="ne" dir="auto">नेपाली</a> · <a href="docs/readme/mr.md" lang="mr" dir="auto">मराठी</a> · <a href="docs/readme/hi.md" lang="hi" dir="auto">हिन्दी</a> · <a href="docs/readme/bn.md" lang="bn" dir="auto">বাংলা</a> · <a href="docs/readme/pa.md" lang="pa" dir="auto">ਪੰਜਾਬੀ</a> · <a href="docs/readme/gu.md" lang="gu" dir="auto">ગુજરાતી</a></p>

<p align="center" dir="ltr"><a href="docs/readme/ta.md" lang="ta" dir="auto">தமிழ்</a> · <a href="docs/readme/te.md" lang="te" dir="auto">తెలుగు</a> · <a href="docs/readme/kn.md" lang="kn" dir="auto">ಕನ್ನಡ</a> · <a href="docs/readme/ml.md" lang="ml" dir="auto">മലയാളം</a> · <a href="docs/readme/th.md" lang="th" dir="auto">ไทย</a> · <a href="docs/readme/lo.md" lang="lo" dir="auto">ລາວ</a> · <a href="docs/readme/my.md" lang="my" dir="auto">မြန်မာ</a> · <a href="docs/readme/ka.md" lang="ka" dir="auto">ქართული</a> · <a href="docs/readme/ko.md" lang="ko" dir="auto">한국어</a> · <a href="docs/readme/am.md" lang="am" dir="auto">አማርኛ</a></p>

<p align="center" dir="ltr"><a href="docs/readme/km.md" lang="km" dir="auto">ខ្មែរ</a> · <a href="docs/readme/ja.md" lang="ja" dir="auto">日本語</a> · <a href="docs/readme/zh-Hans.md" lang="zh-Hans" dir="auto">简体中文</a> · <a href="docs/readme/zh-Hant.md" lang="zh-Hant" dir="auto">繁體中文</a></p>
