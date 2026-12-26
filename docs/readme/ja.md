<h1 align="center"><img src="../../src/public/xa.png" alt="" width="42" height="42" align="absmiddle"> XA Charts</h1>

<p align="center"><strong>Windows で無料で使える暗号資産チャートと価格アラート</strong><br>各取引所の価格をリアルタイムで比較し、4 枚のチャートを並べて分析できます。設定したアラートはブラウザーのタブを閉じた後も動作します。</p>

<p align="center"><a href="#market-data"><kbd>API キーは必須ですか · いいえ</kbd></a> &nbsp; <a href="#market-data"><kbd>取引所への登録は必須ですか · いいえ</kbd></a> &nbsp; <a href="#market-data"><kbd>アプリのテレメトリ · なし</kbd></a> &nbsp; <a href="#license"><kbd>料金 · 無料</kbd></a></p>

<p align="center"><a href="https://xacharts.com/">xacharts.com</a> · <a href="https://github.com/xa-btc/xa-charts/releases/latest"><kbd>↓ Windows x64 版のダウンロード</kbd></a> · <a href="#get-started">セットアップ</a> · <a href="#build-the-four-chart-view">操作ガイド</a> · <a href="#set-a-price-alert">価格アラート</a> · <a href="#known-issues">既知の問題</a> · <a href="#build-from-source">ソースからビルド</a> · <a href="../../CHANGELOG.md">変更履歴</a> · <a href="#languages">74 言語</a> · <a href="../../README.md">English</a></p>

<p align="center"><a href="../../docs/workspace.png"><img src="../../docs/workspace.png" alt="Coinbase のウォッチリストの横に並ぶ BTC、ETH、SOL、HYPE の 4 枚の 1 時間足ローソク足チャート"></a></p>

<p align="center"><em>画面例の個人用ライブラリには 2,519 個のインジケーターが登録されています。Windows 版には <a href="../../Indicators/XA/">69 個の XA インジケーター</a>が付属します。</em></p>

## ほかの機能も試す

| チャート | インジケーター | 市場 |
| :--- | :--- | :--- |
| チャートレイアウト (57) · 1×1 – 8×8 | <a href="../../Indicators/XA/">69 個の XA インジケーター</a> | 取引所を比較 |
| 描画 | 出来高プロファイル | 価格アラート |
| リプレイ | Pine エディタ | デモ取引 |

- 米ドル建てのチャートで <strong>取引所を比較</strong> を選択すると、同じ資産の価格を取引所ごとに確認できます。
- <strong>インジケーター</strong> からボリンジャーバンドを追加したり、<strong>Pine エディタ</strong> でスクリプトを確認したりできます。Pine の互換性はスクリプトによって異なります。
- ブラウザーで <strong>デモ取引</strong> を使って取引を練習できます。模擬注文がブローカーに送信されることはありません。

<strong>コピー .pine</strong> → <strong>Indicators/</strong> → <strong>インジケーター</strong> → <strong>リフレッシュ</strong>

<a name="get-started"></a>

## Windows x64 版を使い始める

<a href="https://github.com/xa-btc/xa-charts/releases/latest">Windows 版のダウンロード</a> にインストーラーやポータブル版 ZIP がある場合は、いずれかを選んでください。<a href="#build-from-source">ソースからビルド</a>することもできます。Windows 版のパッケージは署名されていません。ファイルを開く前に <code>SHA256SUMS.txt</code> と照合してください。

Windows 版はどちらにも Node.js が含まれているため、別途インストールする必要はありません。

1. インストーラーを実行するか、書き込み可能なフォルダーに ZIP を展開します。<code>XA Charts.exe</code> は関連ファイルと一緒に保管してください。
2. <code>XA Charts.exe</code> を一度起動して <strong>データソース</strong> を確認します。ブラウザーが自動で開かない場合は <strong>チャートを開く</strong> を選択します。既定のローカルポートは <code>4337</code> です。
3. <strong>ウォッチリスト</strong> を開き、取引所と取引ペアを選択します。例として Coinbase の <code>BTC-USD</code> を選んでみましょう。

すでに XA Charts をお使いですか？ファイルを置き換える前に<a href="../../packaging/README.md#upgrade-a-workspace">ワークスペースをバックアップ</a>してください。

<a name="build-the-four-chart-view"></a>

## 4 枚のチャートを画面例と同じ配置にする

ビットコインはイーサより先に値動きがあったのでしょうか。ローソク足をそろえて、どちらの価格が先に動いたかを確認してみましょう。

1. <strong>チャートレイアウト</strong> で <code>2×2</code> を選択します。4 枚すべてを同じグループにまとめます。
2. <strong>レイアウトでの同期</strong> で <strong>時間足</strong>、<strong>日付範囲</strong>、<strong>十字カーソル</strong> をオンにします。各チャートで別々の取引ペアを表示できるように、<strong>シンボル</strong> はオフのままにします。
3. 各チャートを順に選び、Coinbase のウォッチリストからそれぞれ <code>BTC-USD</code>、<code>ETH-USD</code>、<code>SOL-USD</code>、<code>HYPE-USD</code> を選択します。利用可能なほかの取引ペアに変更しても構いません。
4. <code>1h</code> を選択して十字カーソルを動かし、4 枚のチャートで同じ時刻の価格を比較します。画像を保存するには <strong>スナップショットを撮る</strong> → <strong>レイアウトをPNGで保存</strong> を選択します。

「時間足」でローソク足の期間を、「日付範囲」でズームを同期します。

<a name="set-a-price-alert"></a>

### 価格アラートを設定する

1. 操作中のチャートで <strong>+ アラート</strong> を選択します。<strong>条件</strong> を <strong>価格がクロス</strong> に設定し、価格を入力してから <strong>デリバリー</strong> を <strong>アラートログのみ</strong> に設定します。
2. <strong>アラートを作成</strong> を選択します。価格が設定した水準を上回るか下回ったら、<strong>アラート履歴</strong> を確認します。

デスクトップアプリを起動したままにし、パソコンがスリープしないようにしてください。通知音とポップアップを使うにはブラウザーのタブを開いておく必要があります。データ配信が途切れるとアラートの記録に抜けが生じることがあります。

<a name="market-data"></a>

## 市場データとプライバシー

リアルタイムチャートは取引所の公開 API を利用します。アカウントや API キーがなくても価格を追跡できます。接続を許可するデータフィードは <strong>データソース</strong> で選択できます。

XA Charts は利用状況の分析データを送信しません。データ提供元は市場データのリクエストを確認できます。任意の外部連携では認証情報が必要になる場合があり、指定した宛先にアラートを送信できます。

<a name="known-issues"></a>

## 既知の問題

取引所によっては、IP アドレスの国に基づいてアクセスを制限します。配信障害が原因の場合もあります。VPN は現地の法律と取引所の規約で認められている場合に限り使用してください。

1. <strong>XA Charts.exe</strong> → <strong>データソース</strong> · <strong>◉ フィードステータス</strong> → <strong>データソース</strong>
2. <strong>市場</strong> → <strong>サイトまたはフィードを検索</strong> → `Coinbase`
3. 取引所 → **オフにする**

無効にした配信元からは、チャートやアラートにデータが届かなくなります。 ↩ データソース → オフ → 取引所 → **オンにする**

初期リリースのため、未修正の不具合や、まだ見つかっていない不具合がある可能性があります。

<a name="build-from-source"></a>

## ソースからビルド

Windows x64 で、実行中のアプリのインストール先とは別の場所にソースをチェックアウトし、変更を加えていない状態で使用してください。npm を含む Node.js 26.15.1 以上、Python 3.12 以上、MSVC ツールチェーンを使う安定版 Rust、C++ ツールと Windows SDK を含む Visual Studio Build Tools をインストールします。プロジェクトフォルダーで PowerShell を開き、次のコマンドを実行します。

```powershell
npm ci
npm test
python -B scripts/build.py --no-pause
& '.\XA Charts.exe'
```

<a href="../../scripts/build.py">ビルドスクリプト</a>は実行ファイルを置き換える前に、依存関係、アーキテクチャ、バージョンを確認します。ロックファイルで指定された Rust の依存パッケージがキャッシュ済みの場合は <code>--offline</code> を追加します。

ローソク足が確定する前に足の中で Pine の計算を行うため、<code>npm run setup:intrabar</code> はワーカーのランタイムを確認し、必要に応じて検証済みのものをダウンロードします。<a href="../../packaging/README.md">Windows 版のパッケージ</a>にはこのランタイムが含まれています。

## ワークスペースを保護する

ブラウザーのレイアウトをエクスポートしてデスクトップアプリを閉じ、<code>data/</code> と <code>Indicators/</code> を一緒にバックアップします。復元時は同じブラウザープロファイル、ホスト名、ポートを使用してください。ポータブル版もブラウザーのストレージを使用します。

不具合の報告にはバージョン、再現手順、期待した結果、実際の結果を記載し、可能であれば <code>buildId</code> も添えてください。スクリーンショットやログからは非公開情報、トークン、スクリプトを削除してください。データベースやインストールフォルダーは絶対に添付しないでください。

<a name="license"></a>

## ライセンスと謝辞

XA Charts は <a href="../../LICENSE">AGPL-3.0-or-later</a> に基づいてライセンスされています。バイナリを配布する際は対応するソースコードを同梱し、<a href="../../notices/">第三者からの法的通知</a>を残してください。市場データには各提供元の利用規約が適用されます。

チャートには <a href="https://www.tradingview.com/lightweight-charts/">Lightweight Charts™ by TradingView</a> を使用しています。XA Charts は TradingView から独立したプロジェクトです。

<a name="languages"></a>

## 74 言語

<p align="center" dir="ltr"><a href="af.md" lang="af" dir="auto">Afrikaans</a> · <a href="az.md" lang="az" dir="auto">Azərbaycanca</a> · <a href="id.md" lang="id" dir="auto">Bahasa Indonesia</a> · <a href="ms.md" lang="ms" dir="auto">Bahasa Melayu</a> · <a href="bs.md" lang="bs" dir="auto">Bosanski</a> · <a href="ca.md" lang="ca" dir="auto">Català</a> · <a href="cs.md" lang="cs" dir="auto">Čeština</a> · <a href="da.md" lang="da" dir="auto">Dansk</a> · <a href="de.md" lang="de" dir="auto">Deutsch</a> · <a href="et.md" lang="et" dir="auto">Eesti</a></p>

<p align="center" dir="ltr"><a href="../../README.md" lang="en" dir="auto">English</a> · <a href="es.md" lang="es" dir="auto">Español</a> · <a href="eu.md" lang="eu" dir="auto">Euskara</a> · <a href="fil.md" lang="fil" dir="auto">Filipino</a> · <a href="fr.md" lang="fr" dir="auto">Français</a> · <a href="ga.md" lang="ga" dir="auto">Gaeilge</a> · <a href="ha.md" lang="ha" dir="auto">Hausa</a> · <a href="hr.md" lang="hr" dir="auto">Hrvatski</a> · <a href="ig.md" lang="ig" dir="auto">Igbo</a> · <a href="is.md" lang="is" dir="auto">Íslenska</a></p>

<p align="center" dir="ltr"><a href="it.md" lang="it" dir="auto">Italiano</a> · <a href="sw.md" lang="sw" dir="auto">Kiswahili</a> · <a href="ku.md" lang="ku" dir="auto">Kurdî</a> · <a href="lv.md" lang="lv" dir="auto">Latviešu</a> · <a href="lt.md" lang="lt" dir="auto">Lietuvių</a> · <a href="hu.md" lang="hu" dir="auto">Magyar</a> · <a href="nl.md" lang="nl" dir="auto">Nederlands</a> · <a href="nb.md" lang="nb" dir="auto">Norsk bokmål</a> · <a href="pl.md" lang="pl" dir="auto">Polski</a> · <a href="pt-BR.md" lang="pt-BR" dir="auto">Português (Brasil)</a></p>

<p align="center" dir="ltr"><a href="pt-PT.md" lang="pt-PT" dir="auto">Português (Portugal)</a> · <a href="ro.md" lang="ro" dir="auto">Română</a> · <a href="sq.md" lang="sq" dir="auto">Shqip</a> · <a href="sk.md" lang="sk" dir="auto">Slovenčina</a> · <a href="sl.md" lang="sl" dir="auto">Slovenščina</a> · <a href="fi.md" lang="fi" dir="auto">Suomi</a> · <a href="sv.md" lang="sv" dir="auto">Svenska</a> · <a href="vi.md" lang="vi" dir="auto">Tiếng Việt</a> · <a href="tr.md" lang="tr" dir="auto">Türkçe</a> · <a href="el.md" lang="el" dir="auto">Ελληνικά</a></p>

<p align="center" dir="ltr"><a href="be.md" lang="be" dir="auto">Беларуская</a> · <a href="bg.md" lang="bg" dir="auto">Български</a> · <a href="mk.md" lang="mk" dir="auto">Македонски</a> · <a href="mn.md" lang="mn" dir="auto">Монгол</a> · <a href="ru.md" lang="ru" dir="auto">Русский</a> · <a href="sr.md" lang="sr" dir="auto">Српски</a> · <a href="uk.md" lang="uk" dir="auto">Українська</a> · <a href="kk.md" lang="kk" dir="auto">Қазақша</a> · <a href="hy.md" lang="hy" dir="auto">Հայերեն</a> · <a href="he.md" lang="he" dir="auto">עברית</a></p>

<p align="center" dir="ltr"><a href="ur.md" lang="ur" dir="auto">اردو</a> · <a href="ar.md" lang="ar" dir="auto">العربية</a> · <a href="fa.md" lang="fa" dir="auto">فارسی</a> · <a href="ps.md" lang="ps" dir="auto">پښتو</a> · <a href="ne.md" lang="ne" dir="auto">नेपाली</a> · <a href="mr.md" lang="mr" dir="auto">मराठी</a> · <a href="hi.md" lang="hi" dir="auto">हिन्दी</a> · <a href="bn.md" lang="bn" dir="auto">বাংলা</a> · <a href="pa.md" lang="pa" dir="auto">ਪੰਜਾਬੀ</a> · <a href="gu.md" lang="gu" dir="auto">ગુજરાતી</a></p>

<p align="center" dir="ltr"><a href="ta.md" lang="ta" dir="auto">தமிழ்</a> · <a href="te.md" lang="te" dir="auto">తెలుగు</a> · <a href="kn.md" lang="kn" dir="auto">ಕನ್ನಡ</a> · <a href="ml.md" lang="ml" dir="auto">മലയാളം</a> · <a href="th.md" lang="th" dir="auto">ไทย</a> · <a href="lo.md" lang="lo" dir="auto">ລາວ</a> · <a href="my.md" lang="my" dir="auto">မြန်မာ</a> · <a href="ka.md" lang="ka" dir="auto">ქართული</a> · <a href="ko.md" lang="ko" dir="auto">한국어</a> · <a href="am.md" lang="am" dir="auto">አማርኛ</a></p>

<p align="center" dir="ltr"><a href="km.md" lang="km" dir="auto">ខ្មែរ</a> · <a href="ja.md" lang="ja" dir="auto">日本語</a> · <a href="zh-Hans.md" lang="zh-Hans" dir="auto">简体中文</a> · <a href="zh-Hant.md" lang="zh-Hant" dir="auto">繁體中文</a></p>
