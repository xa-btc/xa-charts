<h1 align="center"><img src="../../src/public/xa.png" alt="" width="42" height="42" align="absmiddle"> XA Charts</h1>

<p align="center"><strong>Biểu đồ và cảnh báo giá tiền mã hóa miễn phí cho Windows</strong><br>So sánh giá trực tiếp giữa các sàn giao dịch, phân tích bốn biểu đồ đặt cạnh nhau và thiết lập cảnh báo vẫn hoạt động sau khi bạn đóng thẻ trình duyệt.</p>

<p align="center"><a href="#market-data"><kbd>Cần khóa API · Không</kbd></a> &nbsp; <a href="#market-data"><kbd>Cần đăng ký trên sàn · Không</kbd></a> &nbsp; <a href="#market-data"><kbd>Dữ liệu đo từ xa của ứng dụng · Không có</kbd></a> &nbsp; <a href="#license"><kbd>Chi phí · Miễn phí</kbd></a></p>

<p align="center"><a href="https://xacharts.com/">xacharts.com</a> · <a href="https://github.com/xa-btc/xa-charts/releases/latest"><kbd>↓ Bản tải xuống cho Windows x64</kbd></a> · <a href="#get-started">Thiết lập</a> · <a href="#build-the-four-chart-view">Hướng dẫn từng bước</a> · <a href="#set-a-price-alert">Cảnh báo giá</a> · <a href="#known-issues">Sự cố đã biết</a> · <a href="#build-from-source">Biên dịch từ mã nguồn</a> · <a href="../../CHANGELOG.md">Nhật ký thay đổi</a> · <a href="#languages">74 Ngôn ngữ</a> · <a href="../../README.md">English</a></p>

<p align="center"><a href="../../docs/workspace.png"><img src="../../docs/workspace.png" alt="Bốn biểu đồ nến khung 1 giờ của BTC, ETH, SOL và HYPE bên cạnh danh sách theo dõi trên Coinbase"></a></p>

<p align="center"><em>Ảnh chụp màn hình cho thấy thư viện cá nhân có 2.519 chỉ báo. Gói dành cho Windows bao gồm <a href="../../Indicators/XA/">69 chỉ báo XA</a>.</em></p>

## Khám phá thêm

| Biểu đồ | Chỉ báo | Thị trường |
| :--- | :--- | :--- |
| Bố cục biểu đồ (57) · 1×1 – 8×8 | <a href="../../Indicators/XA/">69 chỉ báo XA</a> | So sánh sàn giao dịch |
| Hình vẽ | Hồ sơ khối lượng | Cảnh báo giá |
| Phát lại | Trình soạn thảo Pine | Giao dịch thử |

- Trên biểu đồ tính bằng USD, chọn <strong>So sánh sàn giao dịch</strong> để xem giá của cùng một tài sản trên các sàn khác nhau.
- Thêm Dải Bollinger từ <strong>Chỉ báo</strong> hoặc xem mã của một tập lệnh trong <strong>Trình soạn thảo Pine</strong>. Mức độ tương thích với Pine tùy thuộc vào từng tập lệnh.
- Thực hành giao dịch với <strong>Giao dịch thử</strong> trong trình duyệt. Lệnh mô phỏng không bao giờ được gửi đến nhà môi giới.

<strong>Sao chép .pine</strong> → <strong>Indicators/</strong> → <strong>Chỉ báo</strong> → <strong>Làm mới</strong>

<a name="get-started"></a>

## Bắt đầu trên Windows x64

Tải trình cài đặt hoặc tệp ZIP chạy không cần cài đặt từ <a href="https://github.com/xa-btc/xa-charts/releases/latest">Bản tải xuống cho Windows</a> nếu có, hoặc <a href="#build-from-source">biên dịch từ mã nguồn</a>. Các gói dành cho Windows chưa được ký số. Trước khi mở tệp, hãy đối chiếu mã kiểm tra của tệp với <code>SHA256SUMS.txt</code>.

Cả hai gói dành cho Windows đều có sẵn Node.js nên bạn không cần cài đặt riêng.

1. Chạy trình cài đặt hoặc giải nén tệp ZIP vào thư mục mà bạn có quyền ghi. Giữ <code>XA Charts.exe</code> trong cùng thư mục với các tệp hỗ trợ.
2. Chạy <code>XA Charts.exe</code> một lần. Kiểm tra <strong>Nguồn dữ liệu</strong>, sau đó chọn <strong>Mở biểu đồ</strong> nếu trình duyệt không tự mở. Cổng cục bộ mặc định là <code>4337</code>.
3. Mở <strong>Danh sách theo dõi</strong> rồi chọn sàn và cặp giao dịch, chẳng hạn như <code>BTC-USD</code> trên Coinbase.

Bạn đang dùng XA Charts? <a href="../../packaging/README.md#upgrade-a-workspace">Sao lưu không gian làm việc</a> trước khi thay thế bất kỳ tệp nào.

<a name="build-the-four-chart-view"></a>

## Tạo lại bố cục bốn biểu đồ

Giá Bitcoin có biến động trước giá Ether không? Căn các nến theo cùng mốc thời gian để xem giá nào thay đổi trước.

1. Trong <strong>Bố cục biểu đồ</strong>, chọn <code>2×2</code>. Giữ cả bốn biểu đồ trong cùng một nhóm.
2. Trong mục <strong>Đồng bộ hóa trong bố cục</strong>, bật <strong>Khoảng cách</strong>, <strong>Dải ngày</strong> và <strong>Đường chéo</strong>. Để <strong>Mã</strong> ở trạng thái tắt để mỗi biểu đồ giữ nguyên cặp giao dịch riêng.
3. Lần lượt chọn từng biểu đồ rồi chọn các cặp tương ứng là <code>BTC-USD</code>, <code>ETH-USD</code>, <code>SOL-USD</code> và <code>HYPE-USD</code> trong danh sách theo dõi trên Coinbase. Bạn có thể thay bằng bất kỳ cặp giao dịch nào có sẵn.
4. Chọn <code>1h</code> rồi di chuyển con trỏ chữ thập để so sánh giá tại cùng một thời điểm trên cả bốn biểu đồ. Để lưu ảnh, chọn <strong>Chụp ảnh</strong> → <strong>Lưu bố cục PNG</strong>.

Khoảng cách đồng bộ thời lượng nến. Dải ngày đồng bộ mức thu phóng.

<a name="set-a-price-alert"></a>

### Đặt cảnh báo giá

1. Trên biểu đồ đang hoạt động, chọn <strong>+ Cảnh báo</strong>. Đặt <strong>Điều kiện</strong> thành <strong>giá giao cắt</strong>, nhập mức giá rồi đặt <strong>Cách gửi cảnh báo</strong> thành <strong>Chỉ nhật ký cảnh báo</strong>.
2. Chọn <strong>Tạo cảnh báo</strong>. Khi giá vượt qua ngưỡng bạn đã đặt, hãy kiểm tra <strong>Nhật ký cảnh báo</strong>.

Giữ ứng dụng máy tính chạy và đừng để máy tính chuyển sang chế độ ngủ. Bạn cần mở thẻ trình duyệt để nhận âm báo và thông báo bật lên. Nếu luồng dữ liệu bị gián đoạn, nhật ký có thể thiếu một số cảnh báo.

<a name="market-data"></a>

## Dữ liệu thị trường và quyền riêng tư

Biểu đồ thời gian thực sử dụng API công khai của các sàn giao dịch. Bạn có thể theo dõi giá mà không cần tài khoản hay khóa API. Trong <strong>Nguồn dữ liệu</strong>, hãy chọn các nguồn dữ liệu được phép kết nối.

XA Charts không gửi dữ liệu phân tích hành vi sử dụng. Các nhà cung cấp dữ liệu thấy được yêu cầu truy vấn dữ liệu thị trường. Các tính năng tích hợp tùy chọn có thể cần thông tin xác thực và gửi cảnh báo đến những nơi bạn chọn.

<a name="known-issues"></a>

## Sự cố đã biết

Một số sàn chặn yêu cầu dựa trên quốc gia của địa chỉ IP. Dịch vụ cũng có thể bị gián đoạn. Chỉ dùng VPN khi luật địa phương và điều khoản của sàn cho phép.

1. <strong>XA Charts.exe</strong> → <strong>Nguồn dữ liệu</strong> · <strong>◉ Trạng thái dữ liệu</strong> → <strong>Nguồn dữ liệu</strong>
2. <strong>Thị trường</strong> → <strong>Tìm kiếm trang web hoặc nguồn</strong> → `Coinbase`
3. Sàn giao dịch → **Tắt**

Biểu đồ và cảnh báo sẽ không còn nhận dữ liệu từ nguồn đã tắt. ↩ Nguồn dữ liệu → Tắt → Sàn giao dịch → **Bật**

Đây là bản phát hành đầu tiên nên có thể còn lỗi chưa sửa hoặc chưa phát hiện.

<a name="build-from-source"></a>

## Biên dịch từ mã nguồn

Trên Windows x64, hãy lấy một bản mã nguồn sạch từ kho lưu trữ và đặt riêng với mọi bản cài đặt đang chạy. Cài đặt Node.js 26.15.1 trở lên kèm npm, Python 3.12 trở lên, Rust bản ổn định với MSVC và Visual Studio Build Tools kèm C++ và Windows SDK. Mở PowerShell tại thư mục dự án và chạy các lệnh sau.

```powershell
npm ci
npm test
python -B scripts/build.py --no-pause
& '.\XA Charts.exe'
```

<a href="../../scripts/build.py">Tập lệnh biên dịch</a> kiểm tra các thành phần phụ thuộc, kiến trúc và phiên bản trước khi thay thế tệp thực thi. Thêm <code>--offline</code> nếu bộ nhớ đệm đã có các thành phần phụ thuộc của Rust đúng phiên bản đã khóa.

Để Pine thực hiện phép tính trong khi nến đang hình thành, <code>npm run setup:intrabar</code> kiểm tra môi trường chạy của tiến trình xử lý và tải xuống một bản đã được xác minh nếu cần. <a href="../../packaging/README.md">Các gói dành cho Windows</a> đã bao gồm môi trường này.

## Bảo vệ không gian làm việc

Xuất bố cục từ trình duyệt, đóng ứng dụng máy tính rồi sao lưu cả <code>data/</code> và <code>Indicators/</code> cùng lúc. Khi khôi phục, hãy dùng đúng hồ sơ trình duyệt, tên máy chủ và cổng như trước. Bản chạy không cần cài đặt cũng sử dụng bộ nhớ của trình duyệt.

Khi báo lỗi, hãy ghi rõ phiên bản, <code>buildId</code> nếu có, các bước tái hiện lỗi, kết quả mong đợi và kết quả thực tế. Xóa thông tin riêng tư, mã thông báo xác thực và tập lệnh khỏi ảnh chụp màn hình và nhật ký. Tuyệt đối không đính kèm cơ sở dữ liệu hoặc thư mục cài đặt.

<a name="license"></a>

## Giấy phép và ghi nhận đóng góp

XA Charts được cấp phép theo <a href="../../LICENSE">AGPL-3.0-or-later</a>. Khi phân phối tệp nhị phân, hãy kèm theo mã nguồn tương ứng và giữ nguyên <a href="../../notices/">thông báo của bên thứ ba</a>. Dữ liệu thị trường của từng nhà cung cấp chịu sự điều chỉnh của các điều khoản riêng của họ.

Các biểu đồ sử dụng <a href="https://www.tradingview.com/lightweight-charts/">Lightweight Charts™ by TradingView</a>. XA Charts hoạt động độc lập với TradingView.

<a name="languages"></a>

## 74 Ngôn ngữ

<p align="center" dir="ltr"><a href="af.md" lang="af" dir="auto">Afrikaans</a> · <a href="az.md" lang="az" dir="auto">Azərbaycanca</a> · <a href="id.md" lang="id" dir="auto">Bahasa Indonesia</a> · <a href="ms.md" lang="ms" dir="auto">Bahasa Melayu</a> · <a href="bs.md" lang="bs" dir="auto">Bosanski</a> · <a href="ca.md" lang="ca" dir="auto">Català</a> · <a href="cs.md" lang="cs" dir="auto">Čeština</a> · <a href="da.md" lang="da" dir="auto">Dansk</a> · <a href="de.md" lang="de" dir="auto">Deutsch</a> · <a href="et.md" lang="et" dir="auto">Eesti</a></p>

<p align="center" dir="ltr"><a href="../../README.md" lang="en" dir="auto">English</a> · <a href="es.md" lang="es" dir="auto">Español</a> · <a href="eu.md" lang="eu" dir="auto">Euskara</a> · <a href="fil.md" lang="fil" dir="auto">Filipino</a> · <a href="fr.md" lang="fr" dir="auto">Français</a> · <a href="ga.md" lang="ga" dir="auto">Gaeilge</a> · <a href="ha.md" lang="ha" dir="auto">Hausa</a> · <a href="hr.md" lang="hr" dir="auto">Hrvatski</a> · <a href="ig.md" lang="ig" dir="auto">Igbo</a> · <a href="is.md" lang="is" dir="auto">Íslenska</a></p>

<p align="center" dir="ltr"><a href="it.md" lang="it" dir="auto">Italiano</a> · <a href="sw.md" lang="sw" dir="auto">Kiswahili</a> · <a href="ku.md" lang="ku" dir="auto">Kurdî</a> · <a href="lv.md" lang="lv" dir="auto">Latviešu</a> · <a href="lt.md" lang="lt" dir="auto">Lietuvių</a> · <a href="hu.md" lang="hu" dir="auto">Magyar</a> · <a href="nl.md" lang="nl" dir="auto">Nederlands</a> · <a href="nb.md" lang="nb" dir="auto">Norsk bokmål</a> · <a href="pl.md" lang="pl" dir="auto">Polski</a> · <a href="pt-BR.md" lang="pt-BR" dir="auto">Português (Brasil)</a></p>

<p align="center" dir="ltr"><a href="pt-PT.md" lang="pt-PT" dir="auto">Português (Portugal)</a> · <a href="ro.md" lang="ro" dir="auto">Română</a> · <a href="sq.md" lang="sq" dir="auto">Shqip</a> · <a href="sk.md" lang="sk" dir="auto">Slovenčina</a> · <a href="sl.md" lang="sl" dir="auto">Slovenščina</a> · <a href="fi.md" lang="fi" dir="auto">Suomi</a> · <a href="sv.md" lang="sv" dir="auto">Svenska</a> · <a href="vi.md" lang="vi" dir="auto">Tiếng Việt</a> · <a href="tr.md" lang="tr" dir="auto">Türkçe</a> · <a href="el.md" lang="el" dir="auto">Ελληνικά</a></p>

<p align="center" dir="ltr"><a href="be.md" lang="be" dir="auto">Беларуская</a> · <a href="bg.md" lang="bg" dir="auto">Български</a> · <a href="mk.md" lang="mk" dir="auto">Македонски</a> · <a href="mn.md" lang="mn" dir="auto">Монгол</a> · <a href="ru.md" lang="ru" dir="auto">Русский</a> · <a href="sr.md" lang="sr" dir="auto">Српски</a> · <a href="uk.md" lang="uk" dir="auto">Українська</a> · <a href="kk.md" lang="kk" dir="auto">Қазақша</a> · <a href="hy.md" lang="hy" dir="auto">Հայերեն</a> · <a href="he.md" lang="he" dir="auto">עברית</a></p>

<p align="center" dir="ltr"><a href="ur.md" lang="ur" dir="auto">اردو</a> · <a href="ar.md" lang="ar" dir="auto">العربية</a> · <a href="fa.md" lang="fa" dir="auto">فارسی</a> · <a href="ps.md" lang="ps" dir="auto">پښتو</a> · <a href="ne.md" lang="ne" dir="auto">नेपाली</a> · <a href="mr.md" lang="mr" dir="auto">मराठी</a> · <a href="hi.md" lang="hi" dir="auto">हिन्दी</a> · <a href="bn.md" lang="bn" dir="auto">বাংলা</a> · <a href="pa.md" lang="pa" dir="auto">ਪੰਜਾਬੀ</a> · <a href="gu.md" lang="gu" dir="auto">ગુજરાતી</a></p>

<p align="center" dir="ltr"><a href="ta.md" lang="ta" dir="auto">தமிழ்</a> · <a href="te.md" lang="te" dir="auto">తెలుగు</a> · <a href="kn.md" lang="kn" dir="auto">ಕನ್ನಡ</a> · <a href="ml.md" lang="ml" dir="auto">മലയാളം</a> · <a href="th.md" lang="th" dir="auto">ไทย</a> · <a href="lo.md" lang="lo" dir="auto">ລາວ</a> · <a href="my.md" lang="my" dir="auto">မြန်မာ</a> · <a href="ka.md" lang="ka" dir="auto">ქართული</a> · <a href="ko.md" lang="ko" dir="auto">한국어</a> · <a href="am.md" lang="am" dir="auto">አማርኛ</a></p>

<p align="center" dir="ltr"><a href="km.md" lang="km" dir="auto">ខ្មែរ</a> · <a href="ja.md" lang="ja" dir="auto">日本語</a> · <a href="zh-Hans.md" lang="zh-Hans" dir="auto">简体中文</a> · <a href="zh-Hant.md" lang="zh-Hant" dir="auto">繁體中文</a></p>
