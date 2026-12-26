<h1 align="center"><img src="../../src/public/xa.png" alt="" width="42" height="42" align="absmiddle"> XA Charts</h1>

<p align="center"><strong>适用于 Windows 的免费加密货币图表和价格提醒</strong><br>实时比较各交易所的价格，并排分析四张图表。设置价格提醒后，即使关闭浏览器标签页，提醒也会继续运行。</p>

<p align="center"><a href="#market-data"><kbd>是否需要 API 密钥 · 否</kbd></a> &nbsp; <a href="#market-data"><kbd>是否需要注册交易所账户 · 否</kbd></a> &nbsp; <a href="#market-data"><kbd>应用遥测 · 无</kbd></a> &nbsp; <a href="#license"><kbd>费用 · 免费</kbd></a></p>

<p align="center"><a href="https://xacharts.com/">xacharts.com</a> · <a href="https://github.com/xa-btc/xa-charts/releases/latest"><kbd>↓ 下载 Windows x64 版</kbd></a> · <a href="#get-started">安装与设置</a> · <a href="#build-the-four-chart-view">操作指南</a> · <a href="#set-a-price-alert">价格提醒</a> · <a href="#known-issues">已知问题</a> · <a href="#build-from-source">从源码构建</a> · <a href="../../CHANGELOG.md">更新日志</a> · <a href="#languages">74 语言</a> · <a href="../../README.md">English</a></p>

<p align="center"><a href="../../docs/workspace.png"><img src="../../docs/workspace.png" alt="Coinbase 自选列表旁并排显示 BTC、ETH、SOL 和 HYPE 的四张 1 小时 K 线图"></a></p>

<p align="center"><em>截图中的个人指标库有 2,519 个指标。Windows 发行包包含 <a href="../../Indicators/XA/">69 个 XA 指标</a>。</em></p>

## 探索更多功能

| 图表 | 指标 | 市场 |
| :--- | :--- | :--- |
| 图表布局 (57) · 1×1 – 8×8 | <a href="../../Indicators/XA/">69 个 XA 指标</a> | 对比交易所 |
| 绘图 | 成交量分布图 | 价格提醒 |
| 回放 | Pine 编辑器 | 模拟交易 |

- 在以美元计价的图表上选择 <strong>对比交易所</strong>，查看同一资产在不同交易所的价格。
- 从 <strong>指标</strong> 添加布林带，或在 <strong>Pine 编辑器</strong> 中查看脚本。Pine 兼容性因脚本而异。
- 在浏览器中使用 <strong>模拟交易</strong> 练习交易。模拟订单绝不会发送给经纪商。

<strong>复制 .pine</strong> → <strong>Indicators/</strong> → <strong>指标</strong> → <strong>刷新</strong>

<a name="get-started"></a>

## 开始使用 Windows x64 版

如果 <a href="https://github.com/xa-btc/xa-charts/releases/latest">下载 Windows 版</a> 提供安装程序或便携版 ZIP，可任选其一，也可以<a href="#build-from-source">从源码构建</a>。Windows 发行包未经签名。打开文件前，请对照 <code>SHA256SUMS.txt</code> 校验文件。

两个 Windows 版本都已包含 Node.js，无需单独安装。

1. 运行安装程序，或将 ZIP 解压到有写入权限的文件夹。请将 <code>XA Charts.exe</code> 与配套文件放在一起。
2. 启动一次 <code>XA Charts.exe</code>。检查 <strong>数据源</strong> 中的设置。如果浏览器没有自动打开，请选择 <strong>打开图表</strong>。默认本地端口为 <code>4337</code>。
3. 打开 <strong>自选列表</strong>，选择交易所和交易对，例如 Coinbase 上的 <code>BTC-USD</code>。

已经在使用 XA Charts？替换任何文件前，请先<a href="../../packaging/README.md#upgrade-a-workspace">备份工作区</a>。

<a name="build-the-four-chart-view"></a>

## 重现四图布局

比特币的价格比以太币先动吗？对齐两者的 K 线，看看哪一个先出现价格变化。

1. 在 <strong>图表布局</strong> 中选择 <code>2×2</code>。将四张图表放在同一组。
2. 在 <strong>布局同步</strong> 下启用 <strong>周期</strong>、<strong>日期范围</strong> 和 <strong>十字光标</strong>。保持 <strong>代码</strong> 关闭，让每张图表保留各自的交易对。
3. 依次选中每张图表，分别从 Coinbase 自选列表中选择 <code>BTC-USD</code>、<code>ETH-USD</code>、<code>SOL-USD</code> 和 <code>HYPE-USD</code>。也可以换成其他可用的交易对。
4. 选择 <code>1h</code>，移动十字光标，比较四张图表在同一时刻的价格。如需保存图片，请选择 <strong>截图</strong> → <strong>保存布局 PNG</strong>。

“周期”同步 K 线周期，“日期范围”同步缩放。

<a name="set-a-price-alert"></a>

### 设置价格提醒

1. 在当前图表上选择 <strong>+ 提醒</strong>。将 <strong>条件</strong> 设为 <strong>价格穿越</strong>，输入价格，再将 <strong>发送方式</strong> 设为 <strong>仅记录到提醒日志</strong>。
2. 选择 <strong>创建提醒</strong>。当价格向上或向下穿过设定价位时，查看 <strong>提醒日志</strong>。

请保持桌面应用运行，避免电脑进入睡眠状态。声音和弹窗提醒需要浏览器标签页保持打开。行情源中断可能导致提醒日志出现缺漏。

<a name="market-data"></a>

## 行情数据与隐私

实时图表使用交易所的公开 API。无需账户或 API 密钥即可跟踪价格。在 <strong>数据源</strong> 中选择允许连接的行情源。

XA Charts 不发送使用情况分析数据。数据提供商可以看到行情数据请求。可选的集成功能可能需要凭据，并可向你指定的目标发送提醒。

<a name="known-issues"></a>

## 已知问题

部分交易所会根据 IP 地址所属国家或地区限制访问。服务中断也可能导致数据获取失败。仅在当地法律和交易所条款均允许的情况下使用 VPN。

1. <strong>XA Charts.exe</strong> → <strong>数据源</strong> · <strong>◉ 行情状态</strong> → <strong>数据源</strong>
2. <strong>市场</strong> → <strong>搜索网站或数据源</strong> → `Coinbase`
3. 交易所 → **关闭**

图表和提醒将不再接收已停用数据源的更新。 ↩ 数据源 → 关闭 → 交易所 → **开启**

目前是早期版本，可能存在尚未修复或尚未发现的问题。

<a name="build-from-source"></a>

## 从源码构建

在 Windows x64 上使用一份新检出的、未经修改的源码，存放位置应与正在运行的安装目录分开。安装带 npm 的 Node.js 26.15.1 或更高版本、Python 3.12 或更高版本、使用 MSVC 工具链的 Rust 稳定版，以及包含 C++ 工具和 Windows SDK 的 Visual Studio Build Tools。在项目文件夹中打开 PowerShell，运行以下命令。

```powershell
npm ci
npm test
python -B scripts/build.py --no-pause
& '.\XA Charts.exe'
```

<a href="../../scripts/build.py">构建脚本</a>会在替换可执行文件前检查依赖项、体系结构和版本。如果本地已缓存锁定版本的 Rust 依赖项，可加上 <code>--offline</code>。

为了在单根 K 线形成期间执行 Pine 计算，<code>npm run setup:intrabar</code> 会检查工作进程的运行时环境，必要时下载经过验证的副本。<a href="../../packaging/README.md">Windows 发行包</a>已包含该运行时环境。

## 保护工作区

导出浏览器中的布局，关闭桌面应用，然后一起备份 <code>data/</code> 和 <code>Indicators/</code>。恢复时，请使用相同的浏览器配置文件、主机名和端口。便携版也使用浏览器存储空间。

报告问题时，请提供版本号、复现步骤、预期结果和实际结果。如有 <code>buildId</code>，也请一并提供。请从截图和日志中移除隐私信息、令牌和脚本。切勿附上数据库或安装文件夹。

<a name="license"></a>

## 许可与致谢

XA Charts 采用 <a href="../../LICENSE">AGPL-3.0-or-later</a> 许可。分发二进制文件时，请一并提供对应的源码，并保留<a href="../../notices/">第三方声明</a>。各提供商的行情数据受其各自的条款约束。

图表使用 <a href="https://www.tradingview.com/lightweight-charts/">Lightweight Charts™ by TradingView</a>。XA Charts 独立于 TradingView。

<a name="languages"></a>

## 74 语言

<p align="center" dir="ltr"><a href="af.md" lang="af" dir="auto">Afrikaans</a> · <a href="az.md" lang="az" dir="auto">Azərbaycanca</a> · <a href="id.md" lang="id" dir="auto">Bahasa Indonesia</a> · <a href="ms.md" lang="ms" dir="auto">Bahasa Melayu</a> · <a href="bs.md" lang="bs" dir="auto">Bosanski</a> · <a href="ca.md" lang="ca" dir="auto">Català</a> · <a href="cs.md" lang="cs" dir="auto">Čeština</a> · <a href="da.md" lang="da" dir="auto">Dansk</a> · <a href="de.md" lang="de" dir="auto">Deutsch</a> · <a href="et.md" lang="et" dir="auto">Eesti</a></p>

<p align="center" dir="ltr"><a href="../../README.md" lang="en" dir="auto">English</a> · <a href="es.md" lang="es" dir="auto">Español</a> · <a href="eu.md" lang="eu" dir="auto">Euskara</a> · <a href="fil.md" lang="fil" dir="auto">Filipino</a> · <a href="fr.md" lang="fr" dir="auto">Français</a> · <a href="ga.md" lang="ga" dir="auto">Gaeilge</a> · <a href="ha.md" lang="ha" dir="auto">Hausa</a> · <a href="hr.md" lang="hr" dir="auto">Hrvatski</a> · <a href="ig.md" lang="ig" dir="auto">Igbo</a> · <a href="is.md" lang="is" dir="auto">Íslenska</a></p>

<p align="center" dir="ltr"><a href="it.md" lang="it" dir="auto">Italiano</a> · <a href="sw.md" lang="sw" dir="auto">Kiswahili</a> · <a href="ku.md" lang="ku" dir="auto">Kurdî</a> · <a href="lv.md" lang="lv" dir="auto">Latviešu</a> · <a href="lt.md" lang="lt" dir="auto">Lietuvių</a> · <a href="hu.md" lang="hu" dir="auto">Magyar</a> · <a href="nl.md" lang="nl" dir="auto">Nederlands</a> · <a href="nb.md" lang="nb" dir="auto">Norsk bokmål</a> · <a href="pl.md" lang="pl" dir="auto">Polski</a> · <a href="pt-BR.md" lang="pt-BR" dir="auto">Português (Brasil)</a></p>

<p align="center" dir="ltr"><a href="pt-PT.md" lang="pt-PT" dir="auto">Português (Portugal)</a> · <a href="ro.md" lang="ro" dir="auto">Română</a> · <a href="sq.md" lang="sq" dir="auto">Shqip</a> · <a href="sk.md" lang="sk" dir="auto">Slovenčina</a> · <a href="sl.md" lang="sl" dir="auto">Slovenščina</a> · <a href="fi.md" lang="fi" dir="auto">Suomi</a> · <a href="sv.md" lang="sv" dir="auto">Svenska</a> · <a href="vi.md" lang="vi" dir="auto">Tiếng Việt</a> · <a href="tr.md" lang="tr" dir="auto">Türkçe</a> · <a href="el.md" lang="el" dir="auto">Ελληνικά</a></p>

<p align="center" dir="ltr"><a href="be.md" lang="be" dir="auto">Беларуская</a> · <a href="bg.md" lang="bg" dir="auto">Български</a> · <a href="mk.md" lang="mk" dir="auto">Македонски</a> · <a href="mn.md" lang="mn" dir="auto">Монгол</a> · <a href="ru.md" lang="ru" dir="auto">Русский</a> · <a href="sr.md" lang="sr" dir="auto">Српски</a> · <a href="uk.md" lang="uk" dir="auto">Українська</a> · <a href="kk.md" lang="kk" dir="auto">Қазақша</a> · <a href="hy.md" lang="hy" dir="auto">Հայերեն</a> · <a href="he.md" lang="he" dir="auto">עברית</a></p>

<p align="center" dir="ltr"><a href="ur.md" lang="ur" dir="auto">اردو</a> · <a href="ar.md" lang="ar" dir="auto">العربية</a> · <a href="fa.md" lang="fa" dir="auto">فارسی</a> · <a href="ps.md" lang="ps" dir="auto">پښتو</a> · <a href="ne.md" lang="ne" dir="auto">नेपाली</a> · <a href="mr.md" lang="mr" dir="auto">मराठी</a> · <a href="hi.md" lang="hi" dir="auto">हिन्दी</a> · <a href="bn.md" lang="bn" dir="auto">বাংলা</a> · <a href="pa.md" lang="pa" dir="auto">ਪੰਜਾਬੀ</a> · <a href="gu.md" lang="gu" dir="auto">ગુજરાતી</a></p>

<p align="center" dir="ltr"><a href="ta.md" lang="ta" dir="auto">தமிழ்</a> · <a href="te.md" lang="te" dir="auto">తెలుగు</a> · <a href="kn.md" lang="kn" dir="auto">ಕನ್ನಡ</a> · <a href="ml.md" lang="ml" dir="auto">മലയാളം</a> · <a href="th.md" lang="th" dir="auto">ไทย</a> · <a href="lo.md" lang="lo" dir="auto">ລາວ</a> · <a href="my.md" lang="my" dir="auto">မြန်မာ</a> · <a href="ka.md" lang="ka" dir="auto">ქართული</a> · <a href="ko.md" lang="ko" dir="auto">한국어</a> · <a href="am.md" lang="am" dir="auto">አማርኛ</a></p>

<p align="center" dir="ltr"><a href="km.md" lang="km" dir="auto">ខ្មែរ</a> · <a href="ja.md" lang="ja" dir="auto">日本語</a> · <a href="zh-Hans.md" lang="zh-Hans" dir="auto">简体中文</a> · <a href="zh-Hant.md" lang="zh-Hant" dir="auto">繁體中文</a></p>
