<h1 align="center"><img src="../../src/public/xa.png" alt="" width="42" height="42" align="absmiddle"> XA Charts</h1>

<p align="center"><strong>Windows üçün pulsuz kriptovalyuta qrafikləri və qiymət bildirişləri</strong><br>Birjalardakı qiymətləri real vaxtda müqayisə edin, dörd qrafiki yan-yana araşdırın və brauzer vərəqini bağladıqdan sonra da işləyən bildirişlər qurun.</p>

<p align="center"><a href="#market-data"><kbd>API açarı lazımdır? · Xeyr</kbd></a> &nbsp; <a href="#market-data"><kbd>Birjada qeydiyyat lazımdır? · Xeyr</kbd></a> &nbsp; <a href="#market-data"><kbd>Tətbiq telemetriyası · Yoxdur</kbd></a> &nbsp; <a href="#license"><kbd>Qiymət · Pulsuz</kbd></a></p>

<p align="center"><a href="https://xacharts.com/">xacharts.com</a> · <a href="https://github.com/xa-btc/xa-charts/releases/latest"><kbd>↓ Windows x64 üçün yükləmələr</kbd></a> · <a href="#get-started">Quraşdırma</a> · <a href="#build-the-four-chart-view">Addım-addım təlimat</a> · <a href="#set-a-price-alert">Qiymət bildirişləri</a> · <a href="#known-issues">Məlum problemlər</a> · <a href="#build-from-source">Mənbə kodundan yığma</a> · <a href="../../CHANGELOG.md">Dəyişikliklər jurnalı</a> · <a href="#languages">74 Dillər</a> · <a href="../../README.md">English</a></p>

<p align="center"><a href="../../docs/workspace.png"><img src="../../docs/workspace.png" alt="Coinbase izləmə siyahısının yanında BTC, ETH, SOL və HYPE üçün hər şamın bir saatı əks etdirdiyi dörd qrafik"></a></p>

<p align="center"><em>Ekran görüntüsündə 2 519 indikator olan şəxsi kitabxana göstərilir. Windows paketinə <a href="../../Indicators/XA/">69 XA indikatoru</a> daxildir.</em></p>

## Digər imkanları kəşf edin

| Qrafik | İndikatorlar | Bazarlar |
| :--- | :--- | :--- |
| Çəhray düzəlişləri (57) · 1×1 – 8×8 | <a href="../../Indicators/XA/">69 XA indikatoru</a> | Müqayisə borsalarını |
| Çizimlər | Həcm profili | Qiymət xəbərdarlıqları |
| Təkrar oynat | Pine redaktoru | CAVİD ticarəti |

- Eyni aktivin müxtəlif birjalardakı qiymətini yoxlamaq üçün qiymətlərin ABŞ dolları ilə göstərildiyi qrafikdə <strong>Müqayisə borsalarını</strong> seçiminə klikləyin.
- <strong>İndikatorlar</strong> bölməsindən Bollincer zolaqlarını əlavə edin və ya <strong>Pine redaktoru</strong> bölməsində skripti araşdırın. Pine ilə uyğunluq skriptdən asılıdır.
- Brauzerinizdə <strong>CAVİD ticarəti</strong> ilə məşq edin. Simulyasiyada verilən sifarişlər heç vaxt brokerə göndərilmir.

<strong>Kopyala .pine</strong> → <strong>Indicators/</strong> → <strong>İndikatorlar</strong> → <strong>Yenilə</strong>

<a name="get-started"></a>

## Windows x64 sistemində ilk addımlar

Mövcuddursa, <a href="https://github.com/xa-btc/xa-charts/releases/latest">Windows üçün yükləmələr</a> səhifəsindən quraşdırıcını və ya portativ ZIP paketini endirin, yaxud tətbiqi <a href="#build-from-source">mənbə kodundan yığın</a>. Windows paketlərində rəqəmsal imza yoxdur. Faylı açmazdan əvvəl onun yoxlama cəmini <code>SHA256SUMS.txt</code> siyahısındakı müvafiq dəyərlə müqayisə edin.

Windows üçün hər iki paketə Node.js daxildir. Onu ayrıca quraşdırmağa ehtiyac yoxdur.

1. Quraşdırıcını işə salın və ya ZIP arxivini yazma icazəniz olan qovluğa çıxarın. <code>XA Charts.exe</code> faylını köməkçi fayllarla eyni qovluqda saxlayın.
2. <code>XA Charts.exe</code> faylını bir dəfə işə salın. <strong>Verilənlər mənbəyi</strong> bölməsini nəzərdən keçirin. Brauzer avtomatik açılmasa, <strong>Şəbəkəni aç</strong> seçimini edin. Standart yerli port <code>4337</code> olaraq təyin edilib.
3. <strong>İzləmə siyahısı</strong> bölməsini açıb birja və ticarət cütü seçin. Məsələn, Coinbase birjasında <code>BTC-USD</code> cütünü seçə bilərsiniz.

Artıq XA Charts istifadəçisisiniz? Hər hansı faylı əvəz etməzdən əvvəl <a href="../../packaging/README.md#upgrade-a-workspace">iş sahənizin ehtiyat nüsxəsini çıxarın</a>.

<a name="build-the-four-chart-view"></a>

## Dörd qrafikli görünüşü yenidən yaradın

Bitcoin-in qiyməti Ether-in qiymətindən əvvəl dəyişdi? Hansı qiymətin əvvəl dəyişdiyini görmək üçün şamları vaxt üzrə eyniləşdirin.

1. <strong>Qrafikin düzümü</strong> bölməsində <code>2×2</code> variantını seçin. Dörd qrafikin hamısını eyni qrupda saxlayın.
2. <strong>Dizaynda senkronizasiya et</strong> bölməsində <strong>Zaman intervalı</strong>, <strong>Tarix aralığı</strong> və <strong>Çapaz xətti</strong> seçimlərini aktivləşdirin. Hər qrafikdə öz ticarət cütünün qalması üçün <strong>Simvol</strong> seçimini söndürülmüş vəziyyətdə saxlayın.
3. Qrafikləri növbə ilə seçin və Coinbase izləmə siyahısından onlara müvafiq olaraq <code>BTC-USD</code>, <code>ETH-USD</code>, <code>SOL-USD</code> və <code>HYPE-USD</code> cütlərini təyin edin. Bu cütlərin əvəzinə siyahıdakı istənilən başqa cütü seçə bilərsiniz.
4. <code>1h</code> intervalını seçin və dörd qrafikdə eyni anı müqayisə etmək üçün çarpaz kursoru hərəkət etdirin. Şəkli saxlamaq üçün <strong>Şəkil çək</strong> → <strong>Düzəliş PNG-yə yadda saxla</strong> ardıcıllığını izləyin.

İnterval şamların müddətini, tarix aralığı isə miqyası sinxronlaşdırır.

<a name="set-a-price-alert"></a>

### Qiymət bildirişi qurun

1. Aktiv qrafikdə <strong>+ Səbət</strong> seçiminə klikləyin. <strong>Şərt</strong> sahəsində <strong>qiymət səviyyəni keçir</strong> variantını seçin, qiyməti daxil edin və <strong>Təhvil</strong> sahəsində <strong>Səbəb jurnalı yalnız</strong> variantını seçin.
2. <strong>Alət yaradın</strong> seçiminə klikləyin. Qiymət təyin etdiyiniz həddi keçdikdə <strong>Bildiriş jurnalı</strong> bölməsinə baxın.

Masaüstü tətbiqini açıq saxlayın və kompüterin yuxu rejiminə keçməsinə imkan verməyin. Səsli bildirişlər və açılan pəncərələr üçün brauzer vərəqi açıq olmalıdır. Məlumat axınındakı fasilələr bildiriş jurnalında boşluqlar yarada bilər.

<a name="market-data"></a>

## Bazar məlumatları və məxfilik

Canlı qrafiklər birjaların hamı üçün açıq API-lərindən istifadə edir. Hesab açmadan və API açarı almadan qiymətləri izləyə bilərsiniz. Hansı məlumat axınlarına qoşulmağa icazə verəcəyinizi <strong>Verilənlər mənbəyi</strong> bölməsində seçin.

XA Charts istifadə statistikası göndərmir. Məlumat təminatçıları bazar məlumatları üçün sorğuları görürlər. İstəyə bağlı inteqrasiyalar giriş məlumatları tələb edə və seçdiyiniz ünvanlara bildirişlər göndərə bilər.

<a name="known-issues"></a>

## Məlum problemlər

Bəzi birjalar IP ünvanının ölkəsinə görə sorğuları bloklayır. Xidmətdə fasilələr də ola bilər. VPN-dən yalnız yerli qanunlar və birjanın şərtləri icazə verdikdə istifadə edin.

1. <strong>XA Charts.exe</strong> → <strong>Verilənlər mənbəyi</strong> · <strong>◉ Feed statusu</strong> → <strong>Verilənlər mənbəyi</strong>
2. <strong>Bazarlar</strong> → <strong>Sayt və ya kanalı axtar</strong> → `Coinbase`
3. Birja → **Deaktiv et**

Qrafiklər və bildirişlər söndürülmüş mənbədən artıq məlumat almır. ↩ Verilənlər mənbəyi → Dəf → Birja → **Aktivləşdir**

Bu, ilkin versiyadır. Hələ həll edilməmiş və ya aşkarlanmamış xətalar ola bilər.

<a name="build-from-source"></a>

## Mənbə kodundan yığma

Windows x64 sistemində mənbə kodunun təmiz nüsxəsindən istifadə edin. Bu nüsxəni işləyən tətbiqin quraşdırıldığı qovluqdan ayrı saxlayın. Node.js 26.15.1 və ya daha yeni versiyanı npm ilə birlikdə, Python 3.12 və ya daha yeni versiyanı, Rust-un stabil versiyasını MSVC ilə birlikdə və Visual Studio Build Tools paketini C++ və Windows SDK komponentləri ilə quraşdırın. Layihə qovluğunda PowerShell-i açıb bu əmrləri icra edin.

```powershell
npm ci
npm test
python -B scripts/build.py --no-pause
& '.\XA Charts.exe'
```

<a href="../../scripts/build.py">Yığma skripti</a> icra faylını əvəz etməzdən əvvəl asılılıqları, arxitekturanı və versiyanı yoxlayır. Rust asılılıqlarının kilid faylında göstərilən versiyaları keşdədirsə, əmrə <code>--offline</code> əlavə edin.

Şam daxilində Pine hesablamaları üçün <code>npm run setup:intrabar</code> fon prosesinin icra mühitini yoxlayır və lazım gəldikdə onun yoxlanılmış nüsxəsini endirir. <a href="../../packaging/README.md">Windows paketləri</a> artıq bu mühiti ehtiva edir.

## İş sahənizi qoruyun

Brauzerdəki qrafik düzülüşlərini ixrac edin, masaüstü tətbiqini bağlayın və <code>data/</code> ilə <code>Indicators/</code> üçün birlikdə ehtiyat nüsxə yaradın. Bərpa zamanı eyni brauzer profilindən, host adından və portdan istifadə edin. Portativ versiya da məlumatları brauzerin yaddaşında saxlayır.

Xəta barədə məlumat verərkən versiyanı, varsa <code>buildId</code> dəyərini, xətanı təkrarlamaq üçün addımları, gözlənilən və faktiki nəticələri qeyd edin. Ekran görüntülərindən və jurnallardan şəxsi məlumatları, giriş tokenlərini və skriptləri silin. Heç vaxt verilənlər bazasını və ya quraşdırma qovluğunu hesabata əlavə etməyin.

<a name="license"></a>

## Lisenziya və təşəkkürlər

XA Charts <a href="../../LICENSE">AGPL-3.0-or-later</a> şərtləri ilə lisenziyalaşdırılıb. Binar faylları müvafiq mənbə kodu ilə birlikdə paylaşın və <a href="../../notices/">üçüncü tərəflərin bildirişləri</a> bölməsini saxlayın. Hər bir təminatçının bazar məlumatlarına həmin təminatçının öz şərtləri tətbiq olunur.

Qrafiklərdə <a href="https://www.tradingview.com/lightweight-charts/">Lightweight Charts™ by TradingView</a> istifadə olunur. XA Charts TradingView-dən müstəqildir.

<a name="languages"></a>

## 74 Dillər

<p align="center" dir="ltr"><a href="af.md" lang="af" dir="auto">Afrikaans</a> · <a href="az.md" lang="az" dir="auto">Azərbaycanca</a> · <a href="id.md" lang="id" dir="auto">Bahasa Indonesia</a> · <a href="ms.md" lang="ms" dir="auto">Bahasa Melayu</a> · <a href="bs.md" lang="bs" dir="auto">Bosanski</a> · <a href="ca.md" lang="ca" dir="auto">Català</a> · <a href="cs.md" lang="cs" dir="auto">Čeština</a> · <a href="da.md" lang="da" dir="auto">Dansk</a> · <a href="de.md" lang="de" dir="auto">Deutsch</a> · <a href="et.md" lang="et" dir="auto">Eesti</a></p>

<p align="center" dir="ltr"><a href="../../README.md" lang="en" dir="auto">English</a> · <a href="es.md" lang="es" dir="auto">Español</a> · <a href="eu.md" lang="eu" dir="auto">Euskara</a> · <a href="fil.md" lang="fil" dir="auto">Filipino</a> · <a href="fr.md" lang="fr" dir="auto">Français</a> · <a href="ga.md" lang="ga" dir="auto">Gaeilge</a> · <a href="ha.md" lang="ha" dir="auto">Hausa</a> · <a href="hr.md" lang="hr" dir="auto">Hrvatski</a> · <a href="ig.md" lang="ig" dir="auto">Igbo</a> · <a href="is.md" lang="is" dir="auto">Íslenska</a></p>

<p align="center" dir="ltr"><a href="it.md" lang="it" dir="auto">Italiano</a> · <a href="sw.md" lang="sw" dir="auto">Kiswahili</a> · <a href="ku.md" lang="ku" dir="auto">Kurdî</a> · <a href="lv.md" lang="lv" dir="auto">Latviešu</a> · <a href="lt.md" lang="lt" dir="auto">Lietuvių</a> · <a href="hu.md" lang="hu" dir="auto">Magyar</a> · <a href="nl.md" lang="nl" dir="auto">Nederlands</a> · <a href="nb.md" lang="nb" dir="auto">Norsk bokmål</a> · <a href="pl.md" lang="pl" dir="auto">Polski</a> · <a href="pt-BR.md" lang="pt-BR" dir="auto">Português (Brasil)</a></p>

<p align="center" dir="ltr"><a href="pt-PT.md" lang="pt-PT" dir="auto">Português (Portugal)</a> · <a href="ro.md" lang="ro" dir="auto">Română</a> · <a href="sq.md" lang="sq" dir="auto">Shqip</a> · <a href="sk.md" lang="sk" dir="auto">Slovenčina</a> · <a href="sl.md" lang="sl" dir="auto">Slovenščina</a> · <a href="fi.md" lang="fi" dir="auto">Suomi</a> · <a href="sv.md" lang="sv" dir="auto">Svenska</a> · <a href="vi.md" lang="vi" dir="auto">Tiếng Việt</a> · <a href="tr.md" lang="tr" dir="auto">Türkçe</a> · <a href="el.md" lang="el" dir="auto">Ελληνικά</a></p>

<p align="center" dir="ltr"><a href="be.md" lang="be" dir="auto">Беларуская</a> · <a href="bg.md" lang="bg" dir="auto">Български</a> · <a href="mk.md" lang="mk" dir="auto">Македонски</a> · <a href="mn.md" lang="mn" dir="auto">Монгол</a> · <a href="ru.md" lang="ru" dir="auto">Русский</a> · <a href="sr.md" lang="sr" dir="auto">Српски</a> · <a href="uk.md" lang="uk" dir="auto">Українська</a> · <a href="kk.md" lang="kk" dir="auto">Қазақша</a> · <a href="hy.md" lang="hy" dir="auto">Հայերեն</a> · <a href="he.md" lang="he" dir="auto">עברית</a></p>

<p align="center" dir="ltr"><a href="ur.md" lang="ur" dir="auto">اردو</a> · <a href="ar.md" lang="ar" dir="auto">العربية</a> · <a href="fa.md" lang="fa" dir="auto">فارسی</a> · <a href="ps.md" lang="ps" dir="auto">پښتو</a> · <a href="ne.md" lang="ne" dir="auto">नेपाली</a> · <a href="mr.md" lang="mr" dir="auto">मराठी</a> · <a href="hi.md" lang="hi" dir="auto">हिन्दी</a> · <a href="bn.md" lang="bn" dir="auto">বাংলা</a> · <a href="pa.md" lang="pa" dir="auto">ਪੰਜਾਬੀ</a> · <a href="gu.md" lang="gu" dir="auto">ગુજરાતી</a></p>

<p align="center" dir="ltr"><a href="ta.md" lang="ta" dir="auto">தமிழ்</a> · <a href="te.md" lang="te" dir="auto">తెలుగు</a> · <a href="kn.md" lang="kn" dir="auto">ಕನ್ನಡ</a> · <a href="ml.md" lang="ml" dir="auto">മലയാളം</a> · <a href="th.md" lang="th" dir="auto">ไทย</a> · <a href="lo.md" lang="lo" dir="auto">ລາວ</a> · <a href="my.md" lang="my" dir="auto">မြန်မာ</a> · <a href="ka.md" lang="ka" dir="auto">ქართული</a> · <a href="ko.md" lang="ko" dir="auto">한국어</a> · <a href="am.md" lang="am" dir="auto">አማርኛ</a></p>

<p align="center" dir="ltr"><a href="km.md" lang="km" dir="auto">ខ្មែរ</a> · <a href="ja.md" lang="ja" dir="auto">日本語</a> · <a href="zh-Hans.md" lang="zh-Hans" dir="auto">简体中文</a> · <a href="zh-Hant.md" lang="zh-Hant" dir="auto">繁體中文</a></p>
