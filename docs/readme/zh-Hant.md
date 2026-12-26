<h1 align="center"><img src="../../src/public/xa.png" alt="" width="42" height="42" align="absmiddle"> XA Charts</h1>

<p align="center"><strong>適用於 Windows 的免費加密貨幣圖表與價格提醒</strong><br>即時比較各交易所的價格，並排分析四張圖表。設定價格提醒後，即使關閉瀏覽器分頁，提醒仍會持續運作。</p>

<p align="center"><a href="#market-data"><kbd>是否需要 API 金鑰 · 否</kbd></a> &nbsp; <a href="#market-data"><kbd>是否需要註冊交易所帳號 · 否</kbd></a> &nbsp; <a href="#market-data"><kbd>應用程式遙測 · 無</kbd></a> &nbsp; <a href="#license"><kbd>費用 · 免費</kbd></a></p>

<p align="center"><a href="https://xacharts.com/">xacharts.com</a> · <a href="https://github.com/xa-btc/xa-charts/releases/latest"><kbd>↓ 下載 Windows x64 版</kbd></a> · <a href="#get-started">安裝與設定</a> · <a href="#build-the-four-chart-view">操作指南</a> · <a href="#set-a-price-alert">價格提醒</a> · <a href="#known-issues">已知問題</a> · <a href="#build-from-source">從原始碼建置</a> · <a href="../../CHANGELOG.md">更新紀錄</a> · <a href="#languages">74 語言</a> · <a href="../../README.md">English</a></p>

<p align="center"><a href="../../docs/workspace.png"><img src="../../docs/workspace.png" alt="Coinbase 自選清單旁並排顯示 BTC、ETH、SOL 和 HYPE 的四張 1 小時 K 線圖"></a></p>

<p align="center"><em>螢幕擷取畫面中的個人指標庫有 2,519 個指標。Windows 發行套件包含 <a href="../../Indicators/XA/">69 個 XA 指標</a>。</em></p>

## 探索更多功能

| 圖表 | 指標 | 市場 |
| :--- | :--- | :--- |
| 圖表佈局 (57) · 1×1 – 8×8 | <a href="../../Indicators/XA/">69 個 XA 指標</a> | 比較交易所 |
| 繪圖 | 成交量分佈 | 價格警報 |
| 重播 | Pine 編輯器 | 模擬交易 |

- 在以美元計價的圖表上選取 <strong>比較交易所</strong>，查看同一資產在不同交易所的價格。
- 從 <strong>指標</strong> 加入布林通道，或在 <strong>Pine 編輯器</strong> 中檢視指令碼。Pine 相容性因指令碼而異。
- 在瀏覽器中使用 <strong>模擬交易</strong> 練習交易。模擬訂單絕不會傳送給經紀商。

<strong>複製 .pine</strong> → <strong>Indicators/</strong> → <strong>指標</strong> → <strong>刷新</strong>

<a name="get-started"></a>

## 開始使用 Windows x64 版

若 <a href="https://github.com/xa-btc/xa-charts/releases/latest">下載 Windows 版</a> 提供安裝程式或免安裝版 ZIP，可任選其一，也可以<a href="#build-from-source">從原始碼建置</a>。Windows 發行套件未經數位簽署。開啟檔案前，請對照 <code>SHA256SUMS.txt</code> 驗證檔案。

兩個 Windows 版本都已包含 Node.js，無須另外安裝。

1. 執行安裝程式，或將 ZIP 解壓縮到有寫入權限的資料夾。請將 <code>XA Charts.exe</code> 與配套檔案放在一起。
2. 啟動一次 <code>XA Charts.exe</code>。檢查 <strong>資料來源</strong> 中的設定。若瀏覽器未自動開啟，請選取 <strong>開啟圖表</strong>。預設的本機連接埠為 <code>4337</code>。
3. 開啟 <strong>自選清單</strong>，選擇交易所和交易對，例如 Coinbase 上的 <code>BTC-USD</code>。

已經在使用 XA Charts？取代任何檔案前，請先<a href="../../packaging/README.md#upgrade-a-workspace">備份工作區</a>。

<a name="build-the-four-chart-view"></a>

## 重現四圖配置

比特幣的價格比以太幣先變動嗎？對齊兩者的 K 線，看看哪一個價格先出現變化。

1. 在 <strong>圖表佈局</strong> 中選取 <code>2×2</code>。將四張圖表放在同一群組。
2. 在 <strong>同步佈局</strong> 下啟用 <strong>週期</strong>、<strong>日期範圍</strong> 和 <strong>十字線</strong>。讓 <strong>商品代碼</strong> 維持關閉，以便每張圖表保留各自的交易對。
3. 依序選取每張圖表，分別從 Coinbase 自選清單中選擇 <code>BTC-USD</code>、<code>ETH-USD</code>、<code>SOL-USD</code> 和 <code>HYPE-USD</code>。也可以換成其他可用的交易對。
4. 選取 <code>1h</code>，移動十字游標，比較四張圖表在同一時刻的價格。若要儲存圖片，請選取 <strong>擷取快照</strong> → <strong>儲存佈局 PNG</strong>。

「週期」同步 K 線週期，「日期範圍」同步縮放。

<a name="set-a-price-alert"></a>

### 設定價格提醒

1. 在目前的圖表上選取 <strong>+ 警報</strong>。將 <strong>條件</strong> 設為 <strong>價格穿越指定價位</strong>，輸入價格，再將 <strong>交付</strong> 設為 <strong>僅記錄警報日誌</strong>。
2. 選取 <strong>建立警示</strong>。當價格向上或向下穿越設定價位時，查看 <strong>警報日誌</strong>。

請保持桌面應用程式執行，避免電腦進入睡眠狀態。音效和彈出式通知需要瀏覽器分頁保持開啟。行情來源中斷可能導致提醒紀錄不完整。

<a name="market-data"></a>

## 行情資料與隱私

即時圖表使用交易所的公開 API。無需帳號或 API 金鑰即可追蹤價格。請在 <strong>資料來源</strong> 中選擇允許連線的行情來源。

XA Charts 不會傳送使用情形分析資料。資料供應商可以看到行情資料請求。選用的整合功能可能需要認證資訊，並可將提醒傳送至你指定的目的地。

<a name="known-issues"></a>

## 已知問題

部分交易所會依 IP 位址所屬的國家或地區限制存取。服務中斷也可能導致無法取得資料。僅在當地法律和交易所條款都允許時使用 VPN。

1. <strong>XA Charts.exe</strong> → <strong>資料來源</strong> · <strong>◉ 訊號狀態</strong> → <strong>資料來源</strong>
2. <strong>市場</strong> → <strong>搜尋網站或資料源</strong> → `Coinbase`
3. 交易所 → **關閉**

圖表和提醒將不再接收已停用資料來源的更新。 ↩ 資料來源 → 關 → 交易所 → **開啟**

目前是早期版本，可能有尚未修正或尚未發現的問題。

<a name="build-from-source"></a>

## 從原始碼建置

在 Windows x64 上使用一份新簽出且未經修改的原始碼，存放位置應與正在執行的安裝目錄分開。安裝含 npm 的 Node.js 26.15.1 或更新版本、Python 3.12 或更新版本、使用 MSVC 工具鏈的 Rust 穩定版，以及包含 C++ 工具和 Windows SDK 的 Visual Studio Build Tools。在專案資料夾中開啟 PowerShell，執行下列命令。

```powershell
npm ci
npm test
python -B scripts/build.py --no-pause
& '.\XA Charts.exe'
```

<a href="../../scripts/build.py">建置指令碼</a>會在取代執行檔前檢查相依套件、架構和版本。若本機已快取鎖定版本的 Rust 相依套件，可加上 <code>--offline</code>。

為了在單根 K 線形成期間執行 Pine 計算，<code>npm run setup:intrabar</code> 會檢查背景工作處理序的執行階段環境，必要時下載經過驗證的副本。<a href="../../packaging/README.md">Windows 發行套件</a>已包含此執行階段環境。

## 保護工作區

匯出瀏覽器中的版面配置，關閉桌面應用程式，然後一併備份 <code>data/</code> 和 <code>Indicators/</code>。還原時，請使用相同的瀏覽器設定檔、主機名稱和連接埠。免安裝版也會使用瀏覽器儲存空間。

回報問題時，請提供版本號碼、重現步驟、預期結果和實際結果。如有 <code>buildId</code>，也請一併提供。請從螢幕擷取畫面和記錄檔中移除私人資訊、權杖和指令碼。切勿附上資料庫或安裝資料夾。

<a name="license"></a>

## 授權與致謝

XA Charts 採用 <a href="../../LICENSE">AGPL-3.0-or-later</a> 授權。散布二進位檔時，請一併提供對應的原始碼，並保留<a href="../../notices/">第三方聲明</a>。各供應商的行情資料適用各自的條款。

圖表使用 <a href="https://www.tradingview.com/lightweight-charts/">Lightweight Charts™ by TradingView</a>。XA Charts 獨立於 TradingView。

<a name="languages"></a>

## 74 語言

<p align="center" dir="ltr"><a href="af.md" lang="af" dir="auto">Afrikaans</a> · <a href="az.md" lang="az" dir="auto">Azərbaycanca</a> · <a href="id.md" lang="id" dir="auto">Bahasa Indonesia</a> · <a href="ms.md" lang="ms" dir="auto">Bahasa Melayu</a> · <a href="bs.md" lang="bs" dir="auto">Bosanski</a> · <a href="ca.md" lang="ca" dir="auto">Català</a> · <a href="cs.md" lang="cs" dir="auto">Čeština</a> · <a href="da.md" lang="da" dir="auto">Dansk</a> · <a href="de.md" lang="de" dir="auto">Deutsch</a> · <a href="et.md" lang="et" dir="auto">Eesti</a></p>

<p align="center" dir="ltr"><a href="../../README.md" lang="en" dir="auto">English</a> · <a href="es.md" lang="es" dir="auto">Español</a> · <a href="eu.md" lang="eu" dir="auto">Euskara</a> · <a href="fil.md" lang="fil" dir="auto">Filipino</a> · <a href="fr.md" lang="fr" dir="auto">Français</a> · <a href="ga.md" lang="ga" dir="auto">Gaeilge</a> · <a href="ha.md" lang="ha" dir="auto">Hausa</a> · <a href="hr.md" lang="hr" dir="auto">Hrvatski</a> · <a href="ig.md" lang="ig" dir="auto">Igbo</a> · <a href="is.md" lang="is" dir="auto">Íslenska</a></p>

<p align="center" dir="ltr"><a href="it.md" lang="it" dir="auto">Italiano</a> · <a href="sw.md" lang="sw" dir="auto">Kiswahili</a> · <a href="ku.md" lang="ku" dir="auto">Kurdî</a> · <a href="lv.md" lang="lv" dir="auto">Latviešu</a> · <a href="lt.md" lang="lt" dir="auto">Lietuvių</a> · <a href="hu.md" lang="hu" dir="auto">Magyar</a> · <a href="nl.md" lang="nl" dir="auto">Nederlands</a> · <a href="nb.md" lang="nb" dir="auto">Norsk bokmål</a> · <a href="pl.md" lang="pl" dir="auto">Polski</a> · <a href="pt-BR.md" lang="pt-BR" dir="auto">Português (Brasil)</a></p>

<p align="center" dir="ltr"><a href="pt-PT.md" lang="pt-PT" dir="auto">Português (Portugal)</a> · <a href="ro.md" lang="ro" dir="auto">Română</a> · <a href="sq.md" lang="sq" dir="auto">Shqip</a> · <a href="sk.md" lang="sk" dir="auto">Slovenčina</a> · <a href="sl.md" lang="sl" dir="auto">Slovenščina</a> · <a href="fi.md" lang="fi" dir="auto">Suomi</a> · <a href="sv.md" lang="sv" dir="auto">Svenska</a> · <a href="vi.md" lang="vi" dir="auto">Tiếng Việt</a> · <a href="tr.md" lang="tr" dir="auto">Türkçe</a> · <a href="el.md" lang="el" dir="auto">Ελληνικά</a></p>

<p align="center" dir="ltr"><a href="be.md" lang="be" dir="auto">Беларуская</a> · <a href="bg.md" lang="bg" dir="auto">Български</a> · <a href="mk.md" lang="mk" dir="auto">Македонски</a> · <a href="mn.md" lang="mn" dir="auto">Монгол</a> · <a href="ru.md" lang="ru" dir="auto">Русский</a> · <a href="sr.md" lang="sr" dir="auto">Српски</a> · <a href="uk.md" lang="uk" dir="auto">Українська</a> · <a href="kk.md" lang="kk" dir="auto">Қазақша</a> · <a href="hy.md" lang="hy" dir="auto">Հայերեն</a> · <a href="he.md" lang="he" dir="auto">עברית</a></p>

<p align="center" dir="ltr"><a href="ur.md" lang="ur" dir="auto">اردو</a> · <a href="ar.md" lang="ar" dir="auto">العربية</a> · <a href="fa.md" lang="fa" dir="auto">فارسی</a> · <a href="ps.md" lang="ps" dir="auto">پښتو</a> · <a href="ne.md" lang="ne" dir="auto">नेपाली</a> · <a href="mr.md" lang="mr" dir="auto">मराठी</a> · <a href="hi.md" lang="hi" dir="auto">हिन्दी</a> · <a href="bn.md" lang="bn" dir="auto">বাংলা</a> · <a href="pa.md" lang="pa" dir="auto">ਪੰਜਾਬੀ</a> · <a href="gu.md" lang="gu" dir="auto">ગુજરાતી</a></p>

<p align="center" dir="ltr"><a href="ta.md" lang="ta" dir="auto">தமிழ்</a> · <a href="te.md" lang="te" dir="auto">తెలుగు</a> · <a href="kn.md" lang="kn" dir="auto">ಕನ್ನಡ</a> · <a href="ml.md" lang="ml" dir="auto">മലയാളം</a> · <a href="th.md" lang="th" dir="auto">ไทย</a> · <a href="lo.md" lang="lo" dir="auto">ລາວ</a> · <a href="my.md" lang="my" dir="auto">မြန်မာ</a> · <a href="ka.md" lang="ka" dir="auto">ქართული</a> · <a href="ko.md" lang="ko" dir="auto">한국어</a> · <a href="am.md" lang="am" dir="auto">አማርኛ</a></p>

<p align="center" dir="ltr"><a href="km.md" lang="km" dir="auto">ខ្មែរ</a> · <a href="ja.md" lang="ja" dir="auto">日本語</a> · <a href="zh-Hans.md" lang="zh-Hans" dir="auto">简体中文</a> · <a href="zh-Hant.md" lang="zh-Hant" dir="auto">繁體中文</a></p>
