<h1 align="center"><img src="../../src/public/xa.png" alt="" width="42" height="42" align="absmiddle"> XA Charts</h1>

<p align="center"><strong>Windows için ücretsiz kripto para grafikleri ve fiyat uyarıları</strong><br>Borsalardaki anlık fiyatları karşılaştırın, dört grafiği yan yana inceleyin ve tarayıcı sekmesini kapattıktan sonra da çalışan uyarılar oluşturun.</p>

<p align="center"><a href="#market-data"><kbd>API anahtarı gerekli mi? · Hayır</kbd></a> &nbsp; <a href="#market-data"><kbd>Borsaya kayıt gerekli mi? · Hayır</kbd></a> &nbsp; <a href="#market-data"><kbd>Uygulama telemetrisi · Yok</kbd></a> &nbsp; <a href="#license"><kbd>Ücret · Ücretsiz</kbd></a></p>

<p align="center"><a href="https://xacharts.com/">xacharts.com</a> · <a href="https://github.com/xa-btc/xa-charts/releases/latest"><kbd>↓ Windows x64 için indirmeler</kbd></a> · <a href="#get-started">Kurulum</a> · <a href="#build-the-four-chart-view">Adım adım kullanım</a> · <a href="#set-a-price-alert">Fiyat uyarıları</a> · <a href="#known-issues">Bilinen sorunlar</a> · <a href="#build-from-source">Kaynak koddan derleme</a> · <a href="../../CHANGELOG.md">Değişiklik günlüğü</a> · <a href="#languages">74 Diller</a> · <a href="../../README.md">English</a></p>

<p align="center"><a href="../../docs/workspace.png"><img src="../../docs/workspace.png" alt="Coinbase izleme listesinin yanında BTC, ETH, SOL ve HYPE için her mumun bir saati gösterdiği dört grafik"></a></p>

<p align="center"><em>Ekran görüntüsünde 2.519 göstergeli kişisel bir kitaplık yer alıyor. Windows paketinde <a href="../../Indicators/XA/">69 XA göstergesi</a> bulunur.</em></p>

## Diğer özellikleri keşfedin

| Grafik | Göstergeler | Piyasalar |
| :--- | :--- | :--- |
| Grafik düzenleri (57) · 1×1 – 8×8 | <a href="../../Indicators/XA/">69 XA göstergesi</a> | Borsaları Karşılaştır |
| Çizimler | Hacim profili | Fiyat uyarıları |
| Tekrar | Pine düzenleyicisi | Demo işlem |

- Aynı varlığın farklı borsalardaki fiyatını görmek için USD cinsinden bir grafikte <strong>Borsaları Karşılaştır</strong> seçeneğini kullanın.
- <strong>Göstergeler</strong> bölümünden Bollinger Bantlarını ekleyin veya <strong>Pine düzenleyicisi</strong> bölümünde bir betiği inceleyin. Pine uyumluluğu betiğe göre değişir.
- Tarayıcınızda <strong>Demo işlem</strong> ile alıştırma yapın. Simülasyondaki emirler hiçbir zaman aracı kuruma gönderilmez.

<strong>Kopyala .pine</strong> → <strong>Indicators/</strong> → <strong>Göstergeler</strong> → <strong>Yenile</strong>

<a name="get-started"></a>

## Windows x64 ile ilk adımlar

Varsa <a href="https://github.com/xa-btc/xa-charts/releases/latest">Windows için indirmeler</a> sayfasından yükleyiciyi veya taşınabilir ZIP paketini indirin ya da uygulamayı <a href="#build-from-source">kaynak koddan derleyin</a>. Windows paketleri dijital olarak imzalanmamıştır. Dosyayı açmadan önce sağlama toplamını <code>SHA256SUMS.txt</code> ile karşılaştırın.

Her iki Windows paketi de Node.js içerir. Ayrıca yüklemeniz gerekmez.

1. Yükleyiciyi çalıştırın veya ZIP arşivini yazma izniniz olan bir klasöre çıkarın. <code>XA Charts.exe</code> dosyasını destek dosyalarıyla aynı klasörde tutun.
2. <code>XA Charts.exe</code> dosyasını bir kez çalıştırın. <strong>Veri kaynakları</strong> bölümünü gözden geçirin. Tarayıcı kendiliğinden açılmazsa <strong>Grafik aç</strong> seçeneğini kullanın. Varsayılan yerel bağlantı noktası <code>4337</code> olarak ayarlanmıştır.
3. <strong>İzleme listesi</strong> bölümünü açıp bir borsa ve işlem çifti seçin. Örneğin Coinbase üzerinden <code>BTC-USD</code> çiftini seçebilirsiniz.

Zaten XA Charts kullanıyor musunuz? Herhangi bir dosyayı değiştirmeden önce <a href="../../packaging/README.md#upgrade-a-workspace">çalışma alanınızı yedekleyin</a>.

<a name="build-the-four-chart-view"></a>

## Dört grafikli görünümü yeniden oluşturun

Bitcoin, Ether’den önce mi hareket etti? Önce hangi fiyatın değiştiğini görmek için mumları hizalayın.

1. <strong>Grafik düzeni</strong> bölümünde <code>2×2</code> seçeneğini kullanın. Dört grafiği de aynı grupta tutun.
2. <strong>Yerleşimde senkronizasyon</strong> bölümünde <strong>Aralık</strong>, <strong>Tarih aralığı</strong> ve <strong>Çapraz çizgi</strong> seçeneklerini etkinleştirin. Her grafiğin kendi işlem çiftini koruması için <strong>Sembol</strong> seçeneğini kapalı bırakın.
3. Grafikleri sırayla seçin ve Coinbase izleme listesinden her birine sırasıyla <code>BTC-USD</code>, <code>ETH-USD</code>, <code>SOL-USD</code> ve <code>HYPE-USD</code> çiftlerini atayın. Bunların yerine listedeki diğer çiftleri de kullanabilirsiniz.
4. <code>1h</code> seçeneğini kullanın ve dört grafikte aynı anı karşılaştırmak için artı imlecini hareket ettirin. Görüntüyü kaydetmek için <strong>Ekran görüntüsü</strong> → <strong>Düzeni PNG kaydet</strong> yolunu izleyin.

Aralık, mum sürelerini eşitler. Tarih aralığı, yakınlaştırmayı eşitler.

<a name="set-a-price-alert"></a>

### Fiyat uyarısı oluşturun

1. Etkin grafikte <strong>+ Bildirim</strong> seçeneğini kullanın. <strong>Durum</strong> alanında <strong>fiyat geçiş</strong> seçeneğini belirleyin, bir fiyat girin ve <strong>Teslimat</strong> alanında <strong>Sadece bildirim kaydı</strong> seçeneğini belirleyin.
2. <strong>Uyarı oluştur</strong> seçeneğine tıklayın. Fiyat belirlediğiniz seviyeyi geçtiğinde <strong>Alarm günlüğü</strong> bölümünü kontrol edin.

Masaüstü uygulamasını açık tutun ve bilgisayarın uyku moduna geçmesini önleyin. Sesli ve açılır bildirimler için tarayıcı sekmesi açık olmalıdır. Veri akışındaki kesintiler uyarı günlüğünde boşluklara yol açabilir.

<a name="market-data"></a>

## Piyasa verileri ve gizlilik

Canlı grafikler borsaların herkese açık API’lerini kullanır. Hesap açmadan veya API anahtarı almadan fiyatları takip edebilirsiniz. Hangi veri akışlarına bağlantı izni vereceğinizi <strong>Veri kaynakları</strong> bölümünden seçin.

XA Charts kullanım istatistikleri göndermez. Veri sağlayıcıları piyasa verisi isteklerini görür. İsteğe bağlı entegrasyonlar kimlik doğrulama bilgileri gerektirebilir ve seçtiğiniz hedeflere uyarı gönderebilir.

<a name="known-issues"></a>

## Bilinen sorunlar

Bazı borsalar IP adresinin ülkesine göre istekleri engeller. Hizmet kesintileri de verileri etkileyebilir. VPN’i yalnızca yerel yasalar ve borsa koşulları izin veriyorsa kullanın.

1. <strong>XA Charts.exe</strong> → <strong>Veri kaynakları</strong> · <strong>◉ Besleme durumu</strong> → <strong>Veri kaynakları</strong>
2. <strong>Piyasalar</strong> → <strong>Site veya kaynak ara</strong> → `Coinbase`
3. Borsa → **Devre dışı bırak**

Grafikler ve uyarılar kapatılan kaynaktan artık veri almaz. ↩ Veri kaynakları → Kapalı → Borsa → **Etkinleştir**

Bu erken bir sürümdür. Henüz çözülmemiş veya keşfedilmemiş hatalar olabilir.

<a name="build-from-source"></a>

## Kaynak koddan derleme

Windows x64 üzerinde kaynak kodun temiz bir kopyasını kullanın. Bu kopyayı çalışan tüm kurulumlardan ayrı tutun. npm ile birlikte Node.js 26.15.1 veya üstünü, Python 3.12 veya üstünü, MSVC araç zinciriyle kararlı Rust sürümünü ve C++ ile Windows SDK bileşenlerini içeren Visual Studio Build Tools paketini kurun. Proje klasöründe PowerShell’i açıp şu komutları çalıştırın.

```powershell
npm ci
npm test
python -B scripts/build.py --no-pause
& '.\XA Charts.exe'
```

<a href="../../scripts/build.py">Derleme betiği</a>, yürütülebilir dosyayı değiştirmeden önce bağımlılıkları, mimariyi ve sürümü denetler. Rust bağımlılıklarının kilit dosyasında belirtilen sürümleri önbellekteyse komuta <code>--offline</code> ekleyin.

Mum içi Pine hesaplamaları için <code>npm run setup:intrabar</code>, arka plan işleminin çalışma ortamını denetler ve gerekirse doğrulanmış bir kopyasını indirir. <a href="../../packaging/README.md">Windows paketleri</a> bu ortamı zaten içerir.

## Çalışma alanınızı koruyun

Tarayıcıdaki grafik düzenlerinizi dışa aktarın, masaüstü uygulamasını kapatın ve <code>data/</code> ile <code>Indicators/</code> öğelerini birlikte yedekleyin. Geri yüklerken aynı tarayıcı profilini, ana makine adını ve bağlantı noktasını kullanın. Taşınabilir sürüm de tarayıcının depolama alanını kullanır.

Hata bildirirken sürümü, varsa <code>buildId</code> bilgisini, hatayı yeniden oluşturma adımlarını, beklenen sonucu ve gerçekleşen sonucu belirtin. Ekran görüntülerinden ve günlüklerden özel bilgileri, erişim belirteçlerini ve betikleri kaldırın. Bildirime asla veritabanı veya kurulum klasörü eklemeyin.

<a name="license"></a>

## Lisans ve katkıda bulunanlar

XA Charts, <a href="../../LICENSE">AGPL-3.0-or-later</a> kapsamında lisanslanmıştır. Derlenmiş dosyaları ilgili kaynak koduyla birlikte dağıtın ve <a href="../../notices/">üçüncü taraf bildirimleri</a> bölümünü koruyun. Her sağlayıcının piyasa verileri için kendi koşulları geçerlidir.

Grafiklerde <a href="https://www.tradingview.com/lightweight-charts/">Lightweight Charts™ by TradingView</a> kullanılır. XA Charts, TradingView’den bağımsızdır.

<a name="languages"></a>

## 74 Diller

<p align="center" dir="ltr"><a href="af.md" lang="af" dir="auto">Afrikaans</a> · <a href="az.md" lang="az" dir="auto">Azərbaycanca</a> · <a href="id.md" lang="id" dir="auto">Bahasa Indonesia</a> · <a href="ms.md" lang="ms" dir="auto">Bahasa Melayu</a> · <a href="bs.md" lang="bs" dir="auto">Bosanski</a> · <a href="ca.md" lang="ca" dir="auto">Català</a> · <a href="cs.md" lang="cs" dir="auto">Čeština</a> · <a href="da.md" lang="da" dir="auto">Dansk</a> · <a href="de.md" lang="de" dir="auto">Deutsch</a> · <a href="et.md" lang="et" dir="auto">Eesti</a></p>

<p align="center" dir="ltr"><a href="../../README.md" lang="en" dir="auto">English</a> · <a href="es.md" lang="es" dir="auto">Español</a> · <a href="eu.md" lang="eu" dir="auto">Euskara</a> · <a href="fil.md" lang="fil" dir="auto">Filipino</a> · <a href="fr.md" lang="fr" dir="auto">Français</a> · <a href="ga.md" lang="ga" dir="auto">Gaeilge</a> · <a href="ha.md" lang="ha" dir="auto">Hausa</a> · <a href="hr.md" lang="hr" dir="auto">Hrvatski</a> · <a href="ig.md" lang="ig" dir="auto">Igbo</a> · <a href="is.md" lang="is" dir="auto">Íslenska</a></p>

<p align="center" dir="ltr"><a href="it.md" lang="it" dir="auto">Italiano</a> · <a href="sw.md" lang="sw" dir="auto">Kiswahili</a> · <a href="ku.md" lang="ku" dir="auto">Kurdî</a> · <a href="lv.md" lang="lv" dir="auto">Latviešu</a> · <a href="lt.md" lang="lt" dir="auto">Lietuvių</a> · <a href="hu.md" lang="hu" dir="auto">Magyar</a> · <a href="nl.md" lang="nl" dir="auto">Nederlands</a> · <a href="nb.md" lang="nb" dir="auto">Norsk bokmål</a> · <a href="pl.md" lang="pl" dir="auto">Polski</a> · <a href="pt-BR.md" lang="pt-BR" dir="auto">Português (Brasil)</a></p>

<p align="center" dir="ltr"><a href="pt-PT.md" lang="pt-PT" dir="auto">Português (Portugal)</a> · <a href="ro.md" lang="ro" dir="auto">Română</a> · <a href="sq.md" lang="sq" dir="auto">Shqip</a> · <a href="sk.md" lang="sk" dir="auto">Slovenčina</a> · <a href="sl.md" lang="sl" dir="auto">Slovenščina</a> · <a href="fi.md" lang="fi" dir="auto">Suomi</a> · <a href="sv.md" lang="sv" dir="auto">Svenska</a> · <a href="vi.md" lang="vi" dir="auto">Tiếng Việt</a> · <a href="tr.md" lang="tr" dir="auto">Türkçe</a> · <a href="el.md" lang="el" dir="auto">Ελληνικά</a></p>

<p align="center" dir="ltr"><a href="be.md" lang="be" dir="auto">Беларуская</a> · <a href="bg.md" lang="bg" dir="auto">Български</a> · <a href="mk.md" lang="mk" dir="auto">Македонски</a> · <a href="mn.md" lang="mn" dir="auto">Монгол</a> · <a href="ru.md" lang="ru" dir="auto">Русский</a> · <a href="sr.md" lang="sr" dir="auto">Српски</a> · <a href="uk.md" lang="uk" dir="auto">Українська</a> · <a href="kk.md" lang="kk" dir="auto">Қазақша</a> · <a href="hy.md" lang="hy" dir="auto">Հայերեն</a> · <a href="he.md" lang="he" dir="auto">עברית</a></p>

<p align="center" dir="ltr"><a href="ur.md" lang="ur" dir="auto">اردو</a> · <a href="ar.md" lang="ar" dir="auto">العربية</a> · <a href="fa.md" lang="fa" dir="auto">فارسی</a> · <a href="ps.md" lang="ps" dir="auto">پښتو</a> · <a href="ne.md" lang="ne" dir="auto">नेपाली</a> · <a href="mr.md" lang="mr" dir="auto">मराठी</a> · <a href="hi.md" lang="hi" dir="auto">हिन्दी</a> · <a href="bn.md" lang="bn" dir="auto">বাংলা</a> · <a href="pa.md" lang="pa" dir="auto">ਪੰਜਾਬੀ</a> · <a href="gu.md" lang="gu" dir="auto">ગુજરાતી</a></p>

<p align="center" dir="ltr"><a href="ta.md" lang="ta" dir="auto">தமிழ்</a> · <a href="te.md" lang="te" dir="auto">తెలుగు</a> · <a href="kn.md" lang="kn" dir="auto">ಕನ್ನಡ</a> · <a href="ml.md" lang="ml" dir="auto">മലയാളം</a> · <a href="th.md" lang="th" dir="auto">ไทย</a> · <a href="lo.md" lang="lo" dir="auto">ລາວ</a> · <a href="my.md" lang="my" dir="auto">မြန်မာ</a> · <a href="ka.md" lang="ka" dir="auto">ქართული</a> · <a href="ko.md" lang="ko" dir="auto">한국어</a> · <a href="am.md" lang="am" dir="auto">አማርኛ</a></p>

<p align="center" dir="ltr"><a href="km.md" lang="km" dir="auto">ខ្មែរ</a> · <a href="ja.md" lang="ja" dir="auto">日本語</a> · <a href="zh-Hans.md" lang="zh-Hans" dir="auto">简体中文</a> · <a href="zh-Hant.md" lang="zh-Hant" dir="auto">繁體中文</a></p>
