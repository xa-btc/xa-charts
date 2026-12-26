<h1 align="center"><img src="../../src/public/xa.png" alt="" width="42" height="42" align="absmiddle"> XA Charts</h1>

<p align="center"><strong>Carta kripto dan makluman harga percuma untuk Windows</strong><br>Bandingkan harga semasa di pelbagai bursa, teliti empat carta bersebelahan dan tetapkan makluman yang kekal aktif selepas anda menutup tab pelayar.</p>

<p align="center"><a href="#market-data"><kbd>Perlu kunci API · Tidak</kbd></a> &nbsp; <a href="#market-data"><kbd>Perlu mendaftar di bursa · Tidak</kbd></a> &nbsp; <a href="#market-data"><kbd>Telemetri aplikasi · Tiada</kbd></a> &nbsp; <a href="#license"><kbd>Kos · Percuma</kbd></a></p>

<p align="center"><a href="https://xacharts.com/">xacharts.com</a> · <a href="https://github.com/xa-btc/xa-charts/releases/latest"><kbd>↓ Muat turun untuk Windows x64</kbd></a> · <a href="#get-started">Persediaan</a> · <a href="#build-the-four-chart-view">Panduan langkah demi langkah</a> · <a href="#set-a-price-alert">Makluman harga</a> · <a href="#known-issues">Masalah yang diketahui</a> · <a href="#build-from-source">Bina daripada kod sumber</a> · <a href="../../CHANGELOG.md">Log perubahan</a> · <a href="#languages">74 Bahasa</a> · <a href="../../README.md">English</a></p>

<p align="center"><a href="../../docs/workspace.png"><img src="../../docs/workspace.png" alt="Empat carta lilin setiap jam bagi BTC, ETH, SOL dan HYPE di sebelah senarai pantau Coinbase"></a></p>

<p align="center"><em>Tangkapan skrin ini menunjukkan koleksi peribadi yang mengandungi 2,519 penunjuk. Pakej Windows menyertakan <a href="../../Indicators/XA/">69 penunjuk XA</a>.</em></p>

## Ciri lain untuk diterokai

| Carta | Penunjuk | Pasaran |
| :--- | :--- | :--- |
| Susun atur graf (57) · 1×1 – 8×8 | <a href="../../Indicators/XA/">69 penunjuk XA</a> | Bandingkan pertukaran |
| Gambar | Profil volum dagangan | Notifikasi harga |
| Ulang | Penyunting Pine | Perdagangan kertas |

- Pada carta dalam USD, pilih <strong>Bandingkan pertukaran</strong> untuk menyemak harga aset yang sama di pelbagai bursa.
- Tambahkan Bollinger Bands daripada <strong>Penunjuk</strong> atau periksa skrip dalam <strong>Penyunting Pine</strong>. Keserasian Pine bergantung pada skrip.
- Berlatih menggunakan <strong>Perdagangan kertas</strong> dalam pelayar anda. Pesanan simulasi tidak pernah dihantar kepada broker.

<strong>Salin .pine</strong> → <strong>Indicators/</strong> → <strong>Penunjuk</strong> → <strong>Muat semula</strong>

<a name="get-started"></a>

## Bermula dengan Windows x64

Pilih pemasang atau fail ZIP mudah alih daripada <a href="https://github.com/xa-btc/xa-charts/releases/latest">Muat turun untuk Windows</a> jika tersedia, atau <a href="#build-from-source">bina daripada kod sumber</a>. Pakej Windows tidak mempunyai tandatangan digital. Sebelum membuka fail, padankan hasil tambah semaknya dengan <code>SHA256SUMS.txt</code>.

Kedua-dua pakej Windows menyertakan Node.js. Anda tidak perlu memasangnya secara berasingan.

1. Jalankan pemasang atau ekstrak fail ZIP ke dalam folder yang anda mempunyai kebenaran untuk menulis. Simpan <code>XA Charts.exe</code> bersama fail sokongannya.
2. Jalankan <code>XA Charts.exe</code> sekali. Semak <strong>Sumber data</strong>, kemudian pilih <strong>Buka carta</strong> jika pelayar tidak dibuka secara automatik. Port setempat lalai ialah <code>4337</code>.
3. Buka <strong>Senarai pantau</strong> dan pilih bursa serta pasangan dagangan, contohnya <code>BTC-USD</code> di Coinbase.

Sudah menggunakan XA Charts? <a href="../../packaging/README.md#upgrade-a-workspace">Sandarkan ruang kerja anda</a> sebelum menggantikan sebarang fail.

<a name="build-the-four-chart-view"></a>

## Cipta semula paparan empat carta

Adakah harga Bitcoin bergerak lebih awal daripada harga Ether? Jajarkan lilin pada kedua-dua carta untuk melihat harga yang berubah dahulu.

1. Dalam <strong>Susun atur graf</strong>, pilih <code>2×2</code>. Pastikan keempat-empat carta berada dalam kumpulan yang sama.
2. Di bawah <strong>Sinkronkan dalam susun atur</strong>, aktifkan <strong>Tempoh masa</strong>, <strong>Julat tarikh</strong> dan <strong>Tanda silang</strong>. Biarkan <strong>Simbol</strong> dinyahaktifkan supaya setiap carta mengekalkan pasangan dagangan masing-masing.
3. Pilih setiap carta secara bergilir dan pilih <code>BTC-USD</code>, <code>ETH-USD</code>, <code>SOL-USD</code> dan <code>HYPE-USD</code> mengikut turutan daripada senarai pantau Coinbase. Anda boleh menggantikannya dengan mana-mana pasangan lain yang tersedia.
4. Pilih <code>1h</code> dan gerakkan garis silang untuk membandingkan keempat-empat carta pada detik yang sama. Untuk menyimpan imej, pilih <strong>Ambil gambar</strong> → <strong>Simpan susun atur PNG</strong>.

Tempoh masa menyelaraskan tempoh lilin. Julat tarikh menyelaraskan tahap zum.

<a name="set-a-price-alert"></a>

### Tetapkan makluman harga

1. Pada carta aktif, pilih <strong>+ Notis</strong>. Tetapkan <strong>Syarat</strong> kepada <strong>harga melintasi aras</strong>, masukkan harga dan tetapkan <strong>Penghantaran</strong> kepada <strong>Hanya log Alert</strong>.
2. Pilih <strong>Buat notis</strong>. Apabila harga melintasi paras yang anda tetapkan, semak <strong>Log amaran</strong>.

Biarkan aplikasi desktop berjalan dan pastikan komputer tidak memasuki mod tidur. Bunyi dan tetingkap timbul memerlukan tab pelayar yang terbuka. Gangguan suapan data boleh menyebabkan sesetengah makluman tidak direkodkan dalam log.

<a name="market-data"></a>

## Data pasaran dan privasi

Carta masa nyata menggunakan API awam bursa. Anda boleh memantau harga tanpa akaun atau kunci API. Dalam <strong>Sumber data</strong>, pilih suapan data yang dibenarkan untuk membuat sambungan.

XA Charts tidak menghantar data analitik penggunaan. Penyedia data dapat melihat permintaan untuk data pasaran. Integrasi pilihan mungkin memerlukan bukti kelayakan dan menghantar makluman ke destinasi yang anda pilih.

<a name="known-issues"></a>

## Masalah yang diketahui

Sesetengah bursa menyekat permintaan mengikut negara alamat IP. Gangguan perkhidmatan juga boleh berlaku. Gunakan VPN hanya jika dibenarkan oleh undang-undang tempatan dan syarat bursa.

1. <strong>XA Charts.exe</strong> → <strong>Sumber data</strong> · <strong>◉ Status pelayan</strong> → <strong>Sumber data</strong>
2. <strong>Pasaran</strong> → <strong>Cari laman web atau aliran</strong> → `Coinbase`
3. Bursa → **Nyahdayakan**

Carta dan makluman tidak lagi menerima data daripada sumber yang dimatikan. ↩ Sumber data → Matikan → Bursa → **Dayakan**

Ini keluaran awal. Mungkin masih ada pepijat yang belum diperbaiki atau dikesan.

<a name="build-from-source"></a>

## Bina daripada kod sumber

Pada Windows x64, gunakan salinan repositori yang bersih dan berasingan daripada sebarang pemasangan yang sedang berjalan. Pasang Node.js 26.15.1 atau lebih baharu dengan npm, Python 3.12 atau lebih baharu, Rust versi stabil dengan MSVC serta Visual Studio Build Tools dengan C++ dan Windows SDK. Jalankan perintah berikut dalam PowerShell dari folder projek.

```powershell
npm ci
npm test
python -B scripts/build.py --no-pause
& '.\XA Charts.exe'
```

Sebelum menggantikan fail boleh laku, <a href="../../scripts/build.py">skrip binaan</a> menyemak kebergantungan, seni bina dan versi. Tambahkan <code>--offline</code> jika kebergantungan Rust dengan versi yang dikunci sudah disimpan dalam cache.

Untuk pengiraan Pine dalam satu bar, <code>npm run setup:intrabar</code> menyemak persekitaran masa jalan proses pekerja dan memuat turun salinan yang telah disahkan jika perlu. Komponen ini sudah disertakan dalam <a href="../../packaging/README.md">pakej Windows</a>.

## Lindungi ruang kerja anda

Eksport susun atur daripada pelayar, tutup aplikasi desktop dan sandarkan <code>data/</code> serta <code>Indicators/</code> bersama-sama. Gunakan profil pelayar, nama hos dan port yang sama semasa pemulihan. Versi mudah alih turut menggunakan storan pelayar.

Apabila melaporkan pepijat, sertakan versi, <code>buildId</code> jika tersedia, langkah untuk menghasilkan semula masalah, hasil yang dijangkakan dan hasil sebenar. Alih keluar maklumat peribadi, token dan skrip daripada tangkapan skrin dan log. Jangan sekali-kali lampirkan pangkalan data atau folder pemasangan.

<a name="license"></a>

## Lesen dan penghargaan

XA Charts dilesenkan di bawah <a href="../../LICENSE">AGPL-3.0-or-later</a>. Edarkan fail binari bersama kod sumber yang sepadan dan kekalkan <a href="../../notices/">notis pihak ketiga</a>. Terma setiap penyedia terpakai pada data pasaran yang dibekalkannya.

Carta menggunakan <a href="https://www.tradingview.com/lightweight-charts/">Lightweight Charts™ by TradingView</a>. XA Charts tidak mempunyai hubungan rasmi dengan TradingView.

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
