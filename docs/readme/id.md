<h1 align="center"><img src="../../src/public/xa.png" alt="" width="42" height="42" align="absmiddle"> XA Charts</h1>

<p align="center"><strong>Grafik kripto dan peringatan harga gratis untuk Windows</strong><br>Bandingkan harga terkini di berbagai bursa, amati empat grafik berdampingan, dan atur peringatan yang tetap aktif setelah Anda menutup tab peramban.</p>

<p align="center"><a href="#market-data"><kbd>Perlu kunci API · Tidak</kbd></a> &nbsp; <a href="#market-data"><kbd>Perlu mendaftar di bursa · Tidak</kbd></a> &nbsp; <a href="#market-data"><kbd>Telemetri aplikasi · Tidak ada</kbd></a> &nbsp; <a href="#license"><kbd>Biaya · Gratis</kbd></a></p>

<p align="center"><a href="https://xacharts.com/">xacharts.com</a> · <a href="https://github.com/xa-btc/xa-charts/releases/latest"><kbd>↓ Unduhan Windows x64</kbd></a> · <a href="#get-started">Penyiapan</a> · <a href="#build-the-four-chart-view">Panduan langkah demi langkah</a> · <a href="#set-a-price-alert">Peringatan harga</a> · <a href="#known-issues">Masalah yang diketahui</a> · <a href="#build-from-source">Kompilasi dari kode sumber</a> · <a href="../../CHANGELOG.md">Riwayat perubahan</a> · <a href="#languages">74 Bahasa</a> · <a href="../../README.md">English</a></p>

<p align="center"><a href="../../docs/workspace.png"><img src="../../docs/workspace.png" alt="Empat grafik candlestick per jam untuk BTC, ETH, SOL, dan HYPE di samping daftar pantauan Coinbase"></a></p>

<p align="center"><em>Tangkapan layar ini menampilkan koleksi pribadi berisi 2.519 indikator. Paket Windows menyertakan <a href="../../Indicators/XA/">69 indikator XA</a>.</em></p>

## Fitur lain yang bisa dicoba

| Grafik | Indikator | Pasar |
| :--- | :--- | :--- |
| Tata letak grafik (57) · 1×1 – 8×8 | <a href="../../Indicators/XA/">69 indikator XA</a> | Bandingkan bursa |
| Gambar | Profil volume | Peringatan harga |
| Putar ulang | Editor Pine | Trading kertas |

- Pada grafik dalam USD, pilih <strong>Bandingkan bursa</strong> untuk memeriksa harga aset yang sama di berbagai bursa.
- Tambahkan Bollinger Bands dari <strong>Indikator</strong> atau telaah skrip di <strong>Editor Pine</strong>. Tingkat kompatibilitas Pine berbeda-beda untuk setiap skrip.
- Berlatihlah menggunakan <strong>Trading kertas</strong> di peramban. Pesanan simulasi tidak pernah dikirim ke pialang.

<strong>Salin .pine</strong> → <strong>Indicators/</strong> → <strong>Indikator</strong> → <strong>Segarkan</strong>

<a name="get-started"></a>

## Memulai di Windows x64

Pilih penginstal atau berkas ZIP portabel dari <a href="https://github.com/xa-btc/xa-charts/releases/latest">Unduhan Windows</a> jika tersedia, atau <a href="#build-from-source">kompilasi sendiri dari kode sumber</a>. Paket Windows belum ditandatangani secara digital. Sebelum membuka berkas, cocokkan nilai checksum berkas dengan <code>SHA256SUMS.txt</code>.

Kedua paket Windows sudah menyertakan Node.js. Anda tidak perlu menginstalnya secara terpisah.

1. Jalankan penginstal atau ekstrak ZIP ke folder yang dapat Anda tulisi. Simpan <code>XA Charts.exe</code> bersama berkas pendukungnya.
2. Jalankan <code>XA Charts.exe</code> sekali. Tinjau <strong>Sumber data</strong>, lalu pilih <strong>Buka grafik</strong> jika peramban tidak terbuka secara otomatis. Port lokal bawaan adalah <code>4337</code>.
3. Buka <strong>Daftar pantau</strong>, lalu pilih bursa dan pasangan perdagangan, misalnya <code>BTC-USD</code> di Coinbase.

Sudah menggunakan XA Charts? <a href="../../packaging/README.md#upgrade-a-workspace">Cadangkan ruang kerja Anda</a> sebelum mengganti berkas apa pun.

<a name="build-the-four-chart-view"></a>

## Membuat ulang tampilan empat grafik

Apakah harga Bitcoin bergerak lebih dulu daripada Ether? Sejajarkan candle keduanya untuk melihat harga mana yang berubah lebih dulu.

1. Di <strong>Susunan grafik</strong>, pilih <code>2×2</code>. Pastikan keempat grafik berada dalam satu grup.
2. Di bagian <strong>Sinkronisasi tata letak</strong>, aktifkan <strong>Interval</strong>, <strong>Rentang tanggal</strong>, dan <strong>Bidik silang</strong>. Biarkan <strong>Simbol</strong> nonaktif agar setiap grafik tetap menampilkan pasangannya sendiri.
3. Pilih grafik satu per satu, lalu pilih <code>BTC-USD</code>, <code>ETH-USD</code>, <code>SOL-USD</code>, dan <code>HYPE-USD</code> secara berurutan dari daftar pantauan Coinbase. Anda dapat menggantinya dengan pasangan lain yang tersedia.
4. Pilih <code>1h</code>, lalu gerakkan garis bidik untuk membandingkan keempat grafik pada waktu yang sama. Untuk menyimpan gambar, pilih <strong>Tangkapan layar</strong> → <strong>Simpan tata letak PNG</strong>.

Interval menyinkronkan durasi lilin. Rentang tanggal menyinkronkan tingkat zoom.

<a name="set-a-price-alert"></a>

### Mengatur peringatan harga

1. Pada grafik aktif, pilih <strong>+ Notifikasi</strong>. Atur <strong>Kondisi</strong> ke <strong>harga bersilangan</strong>, masukkan harga, lalu atur <strong>Pengiriman</strong> ke <strong>Hanya log peringatan</strong>.
2. Pilih <strong>Buat peringatan</strong>. Saat harga melintasi batas yang Anda tentukan, periksa <strong>Riwayat peringatan</strong>.

Biarkan aplikasi desktop berjalan dan pastikan komputer tidak masuk ke mode tidur. Suara dan jendela pop-up memerlukan tab peramban yang terbuka. Jika aliran data terputus, beberapa peringatan mungkin tidak tercatat dalam log.

<a name="market-data"></a>

## Data pasar dan privasi

Grafik waktu nyata menggunakan API publik bursa. Anda dapat memantau harga tanpa akun atau kunci API. Di <strong>Sumber data</strong>, pilih sumber data yang diizinkan terhubung.

XA Charts tidak mengirimkan data analitik penggunaan. Penyedia data dapat melihat permintaan data pasar. Integrasi opsional mungkin memerlukan kredensial dan mengirimkan peringatan ke tujuan pilihan Anda.

<a name="known-issues"></a>

## Masalah yang diketahui

Beberapa bursa memblokir permintaan berdasarkan negara alamat IP. Gangguan layanan juga bisa menghentikan data. Gunakan VPN hanya jika diizinkan hukum setempat dan ketentuan bursa.

1. <strong>XA Charts.exe</strong> → <strong>Sumber data</strong> · <strong>◉ Status feed</strong> → <strong>Sumber data</strong>
2. <strong>Pasar</strong> → <strong>Cari situs atau feed</strong> → `Coinbase`
3. Bursa → **Nonaktifkan**

Grafik dan peringatan tidak lagi menerima data dari sumber yang dinonaktifkan. ↩ Sumber data → Matikan → Bursa → **Aktifkan**

Ini rilis awal. Mungkin masih ada masalah yang belum diperbaiki atau ditemukan.

<a name="build-from-source"></a>

## Kompilasi dari kode sumber

Di Windows x64, gunakan salinan repositori yang bersih dan terpisah dari instalasi yang sedang berjalan. Instal Node.js 26.15.1 atau lebih baru beserta npm, Python 3.12 atau lebih baru, Rust versi stabil dengan MSVC, serta Visual Studio Build Tools dengan C++ dan Windows SDK. Jalankan perintah berikut di PowerShell dari folder proyek.

```powershell
npm ci
npm test
python -B scripts/build.py --no-pause
& '.\XA Charts.exe'
```

Sebelum mengganti berkas yang dapat dieksekusi, <a href="../../scripts/build.py">skrip kompilasi</a> memeriksa dependensi, arsitektur, dan versi. Tambahkan <code>--offline</code> jika dependensi Rust dengan versi yang dikunci sudah tersimpan di cache.

Untuk perhitungan Pine di dalam satu bar, <code>npm run setup:intrabar</code> memeriksa lingkungan runtime worker dan mengunduh salinan terverifikasi jika diperlukan. Komponen ini sudah disertakan dalam <a href="../../packaging/README.md">paket Windows</a>.

## Melindungi ruang kerja Anda

Ekspor tata letak dari peramban, tutup aplikasi desktop, lalu cadangkan <code>data/</code> dan <code>Indicators/</code> bersamaan. Saat memulihkan, gunakan profil peramban, nama host, dan port yang sama. Versi portabel juga menggunakan penyimpanan peramban.

Saat melaporkan bug, sertakan versi, <code>buildId</code> jika tersedia, langkah untuk memunculkan kembali masalah, hasil yang diharapkan, dan hasil sebenarnya. Hapus informasi pribadi, token, dan skrip dari tangkapan layar dan log. Jangan pernah melampirkan basis data atau folder instalasi.

<a name="license"></a>

## Lisensi dan kredit

XA Charts menggunakan lisensi <a href="../../LICENSE">AGPL-3.0-or-later</a>. Saat mendistribusikan berkas biner, sertakan kode sumber yang sesuai dan pertahankan <a href="../../notices/">pemberitahuan pihak ketiga</a>. Ketentuan setiap penyedia berlaku untuk data pasar yang disediakannya.

Grafik menggunakan <a href="https://www.tradingview.com/lightweight-charts/">Lightweight Charts™ by TradingView</a>. XA Charts tidak berafiliasi dengan TradingView.

<a name="languages"></a>

## 74 Bahasa

<p align="center" dir="ltr"><a href="af.md" lang="af" dir="auto">Afrikaans</a> · <a href="az.md" lang="az" dir="auto">Azərbaycanca</a> · <a href="id.md" lang="id" dir="auto">Bahasa Indonesia</a> · <a href="ms.md" lang="ms" dir="auto">Bahasa Melayu</a> · <a href="bs.md" lang="bs" dir="auto">Bosanski</a> · <a href="ca.md" lang="ca" dir="auto">Català</a> · <a href="cs.md" lang="cs" dir="auto">Čeština</a> · <a href="da.md" lang="da" dir="auto">Dansk</a> · <a href="de.md" lang="de" dir="auto">Deutsch</a> · <a href="et.md" lang="et" dir="auto">Eesti</a></p>

<p align="center" dir="ltr"><a href="../../README.md" lang="en" dir="auto">English</a> · <a href="es.md" lang="es" dir="auto">Español</a> · <a href="eu.md" lang="eu" dir="auto">Euskara</a> · <a href="fil.md" lang="fil" dir="auto">Filipino</a> · <a href="fr.md" lang="fr" dir="auto">Français</a> · <a href="ga.md" lang="ga" dir="auto">Gaeilge</a> · <a href="ha.md" lang="ha" dir="auto">Hausa</a> · <a href="hr.md" lang="hr" dir="auto">Hrvatski</a> · <a href="ig.md" lang="ig" dir="auto">Igbo</a> · <a href="is.md" lang="is" dir="auto">Íslenska</a></p>

<p align="center" dir="ltr"><a href="it.md" lang="it" dir="auto">Italiano</a> · <a href="sw.md" lang="sw" dir="auto">Kiswahili</a> · <a href="ku.md" lang="ku" dir="auto">Kurdî</a> · <a href="lv.md" lang="lv" dir="auto">Latviešu</a> · <a href="lt.md" lang="lt" dir="auto">Lietuvių</a> · <a href="hu.md" lang="hu" dir="auto">Magyar</a> · <a href="nl.md" lang="nl" dir="auto">Nederlands</a> · <a href="nb.md" lang="nb" dir="auto">Norsk bokmål</a> · <a href="pl.md" lang="pl" dir="auto">Polski</a> · <a href="pt-BR.md" lang="pt-BR" dir="auto">Português (Brasil)</a></p>

<p align="center" dir="ltr"><a href="pt-PT.md" lang="pt-PT" dir="auto">Português (Portugal)</a> · <a href="ro.md" lang="ro" dir="auto">Română</a> · <a href="sq.md" lang="sq" dir="auto">Shqip</a> · <a href="sk.md" lang="sk" dir="auto">Slovenčina</a> · <a href="sl.md" lang="sl" dir="auto">Slovenščina</a> · <a href="fi.md" lang="fi" dir="auto">Suomi</a> · <a href="sv.md" lang="sv" dir="auto">Svenska</a> · <a href="vi.md" lang="vi" dir="auto">Tiếng Việt</a> · <a href="tr.md" lang="tr" dir="auto">Türkçe</a> · <a href="el.md" lang="el" dir="auto">Ελληνικά</a></p>

<p align="center" dir="ltr"><a href="be.md" lang="be" dir="auto">Беларуская</a> · <a href="bg.md" lang="bg" dir="auto">Български</a> · <a href="mk.md" lang="mk" dir="auto">Македонски</a> · <a href="mn.md" lang="mn" dir="auto">Монгол</a> · <a href="ru.md" lang="ru" dir="auto">Русский</a> · <a href="sr.md" lang="sr" dir="auto">Српски</a> · <a href="uk.md" lang="uk" dir="auto">Українська</a> · <a href="kk.md" lang="kk" dir="auto">Қазақша</a> · <a href="hy.md" lang="hy" dir="auto">Հայերեն</a> · <a href="he.md" lang="he" dir="auto">עברית</a></p>

<p align="center" dir="ltr"><a href="ur.md" lang="ur" dir="auto">اردو</a> · <a href="ar.md" lang="ar" dir="auto">العربية</a> · <a href="fa.md" lang="fa" dir="auto">فارسی</a> · <a href="ps.md" lang="ps" dir="auto">پښتو</a> · <a href="ne.md" lang="ne" dir="auto">नेपाली</a> · <a href="mr.md" lang="mr" dir="auto">मराठी</a> · <a href="hi.md" lang="hi" dir="auto">हिन्दी</a> · <a href="bn.md" lang="bn" dir="auto">বাংলা</a> · <a href="pa.md" lang="pa" dir="auto">ਪੰਜਾਬੀ</a> · <a href="gu.md" lang="gu" dir="auto">ગુજરાતી</a></p>

<p align="center" dir="ltr"><a href="ta.md" lang="ta" dir="auto">தமிழ்</a> · <a href="te.md" lang="te" dir="auto">తెలుగు</a> · <a href="kn.md" lang="kn" dir="auto">ಕನ್ನಡ</a> · <a href="ml.md" lang="ml" dir="auto">മലയാളം</a> · <a href="th.md" lang="th" dir="auto">ไทย</a> · <a href="lo.md" lang="lo" dir="auto">ລາວ</a> · <a href="my.md" lang="my" dir="auto">မြန်မာ</a> · <a href="ka.md" lang="ka" dir="auto">ქართული</a> · <a href="ko.md" lang="ko" dir="auto">한국어</a> · <a href="am.md" lang="am" dir="auto">አማርኛ</a></p>

<p align="center" dir="ltr"><a href="km.md" lang="km" dir="auto">ខ្មែរ</a> · <a href="ja.md" lang="ja" dir="auto">日本語</a> · <a href="zh-Hans.md" lang="zh-Hans" dir="auto">简体中文</a> · <a href="zh-Hant.md" lang="zh-Hant" dir="auto">繁體中文</a></p>
