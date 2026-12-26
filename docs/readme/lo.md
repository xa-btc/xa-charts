<h1 align="center"><img src="../../src/public/xa.png" alt="" width="42" height="42" align="absmiddle"> XA Charts</h1>

<p align="center"><strong>ເບິ່ງກຣາຟຄຣິບໂຕ ແລະ ຕັ້ງແຈ້ງເຕືອນລາຄາໄດ້ຟຣີໃນ Windows</strong><br>ປຽບທຽບລາຄາສົດຈາກຫຼາຍຕະຫຼາດຊື້ຂາຍ, ເບິ່ງສີ່ກຣາຟຄຽງກັນ ແລະ ຕັ້ງການແຈ້ງເຕືອນທີ່ຍັງເຮັດວຽກຕໍ່ໄປແມ່ນແຕ່ຫຼັງຈາກປິດແທັບບຣາວເຊີແລ້ວ.</p>

<p align="center"><a href="#market-data"><kbd>ຕ້ອງໃຊ້ກະແຈ API · ບໍ່</kbd></a> &nbsp; <a href="#market-data"><kbd>ຕ້ອງລົງທະບຽນກັບຕະຫຼາດຊື້ຂາຍ · ບໍ່</kbd></a> &nbsp; <a href="#market-data"><kbd>ການສົ່ງຂໍ້ມູນການໃຊ້ແອັບ · ບໍ່ມີ</kbd></a> &nbsp; <a href="#license"><kbd>ຄ່າໃຊ້ຈ່າຍ · ຟຣີ</kbd></a></p>

<p align="center"><a href="https://xacharts.com/">xacharts.com</a> · <a href="https://github.com/xa-btc/xa-charts/releases/latest"><kbd>↓ ດາວໂຫຼດສຳລັບ Windows x64</kbd></a> · <a href="#get-started">ການຕິດຕັ້ງ</a> · <a href="#build-the-four-chart-view">ວິທີໃຊ້ທີລະຂັ້ນຕອນ</a> · <a href="#set-a-price-alert">ການແຈ້ງເຕືອນລາຄາ</a> · <a href="#known-issues">ບັນຫາທີ່ຮູ້ແລ້ວ</a> · <a href="#build-from-source">ສ້າງໂປຣແກຣມຈາກຊອດໂຄດ</a> · <a href="../../CHANGELOG.md">ບັນທຶກການປ່ຽນແປງ</a> · <a href="#languages">74 ພາສາ</a> · <a href="../../README.md">English</a></p>

<p align="center"><a href="../../docs/workspace.png"><img src="../../docs/workspace.png" alt="ກຣາຟແທ່ງທຽນລາຍຊົ່ວໂມງສີ່ກຣາຟຂອງ BTC, ETH, SOL ແລະ HYPE ຢູ່ຂ້າງລາຍການຕິດຕາມຂອງ Coinbase"></a></p>

<p align="center"><em>ພາບໜ້າຈໍສະແດງຄັງສ່ວນຕົວທີ່ມີຕົວຊີ້ວັດ 2,519 ຕົວ. ແພັກເກດສຳລັບ Windows ມີ <a href="../../Indicators/XA/">ຕົວຊີ້ວັດຂອງ XA 69 ຕົວ</a>.</em></p>

## ລອງໃຊ້ຄຸນສົມບັດອື່ນໆ

| ແຜນພູມ | ຕົວຊີ້ວັດ | ຕະຫຼາດ |
| :--- | :--- | :--- |
| ການຈັດວາງຂອງກຣາຟ (57) · 1×1 – 8×8 | <a href="../../Indicators/XA/">ຕົວຊີ້ວັດຂອງ XA 69 ຕົວ</a> | ປຽບທຽບແລກປ່ຽນ |
| ການລາຍຈຳນວນ | ໂປຣໄຟລ໌ປະລິມານ | ລາຍການແຈ້ງເຕືອນລາຄາ |
| ຜູ້ທົດສອບ | ຕົວແກ້ໄຂ Pine | ການທົດສອບ Paper |

- ໃນກຣາຟທີ່ສະແດງລາຄາເປັນ USD ໃຫ້ເລືອກ <strong>ປຽບທຽບແລກປ່ຽນ</strong> ເພື່ອເບິ່ງລາຄາຊັບສິນດຽວກັນໃນຕະຫຼາດຕ່າງໆ.
- ເພີ່ມ Bollinger Bands ຈາກ <strong>ຕົວຊີ້ວັດ</strong> ຫຼື ກວດເບິ່ງສະຄຣິບໃນ <strong>ຕົວແກ້ໄຂ Pine</strong>. ການຮອງຮັບ Pine ແຕກຕ່າງກັນໄປຕາມແຕ່ລະສະຄຣິບ.
- ຝຶກຊື້ຂາຍດ້ວຍ <strong>ການທົດສອບ Paper</strong> ໃນບຣາວເຊີ. ລະບົບຈະບໍ່ສົ່ງຄຳສັ່ງຊື້ຂາຍຈຳລອງໄປຫານາຍໜ້າ.

<strong>ລະບຽບ .pine</strong> → <strong>Indicators/</strong> → <strong>ຕົວຊີ້ວັດ</strong> → <strong>ປັບປຸງ</strong>

<a name="get-started"></a>

## ເລີ່ມໃຊ້ງານໃນ Windows x64

ເລືອກຕົວຕິດຕັ້ງ ຫຼື ໄຟລ໌ ZIP ແບບພົກພາຈາກ <a href="https://github.com/xa-btc/xa-charts/releases/latest">ດາວໂຫຼດສຳລັບ Windows</a> ຖ້າມີໃຫ້ດາວໂຫຼດ ຫຼື <a href="#build-from-source">ສ້າງໂປຣແກຣມຈາກຊອດໂຄດ</a>. ແພັກເກດສຳລັບ Windows ບໍ່ມີລາຍເຊັນດິຈິຕອນ. ກວດສອບຄ່າແຮັດຂອງໄຟລ໌ທຽບກັບ <code>SHA256SUMS.txt</code> ກ່ອນເປີດ.

ທັງສອງແພັກເກດສຳລັບ Windows ມີ Node.js ມາພ້ອມແລ້ວ. ບໍ່ຈຳເປັນຕ້ອງຕິດຕັ້ງແຍກຕ່າງຫາກ.

1. ເປີດຕົວຕິດຕັ້ງ ຫຼື ແຕກໄຟລ໌ ZIP ໃສ່ໂຟນເດີທີ່ທ່ານມີສິດຂຽນຂໍ້ມູນ. ເກັບ <code>XA Charts.exe</code> ໄວ້ນຳກັນກັບໄຟລ໌ທີ່ຈຳເປັນຕໍ່ການເຮັດວຽກ.
2. ເປີດ <code>XA Charts.exe</code> ໜຶ່ງຄັ້ງ. ກວດເບິ່ງ <strong>ຕົວແທນຂໍ້ມູນ</strong> ແລ້ວເລືອກ <strong>ເປີດແຜນ</strong> ຖ້າບຣາວເຊີບໍ່ເປີດເອງ. ພອດເລີ່ມຕົ້ນໃນເຄື່ອງແມ່ນ <code>4337</code>.
3. ເປີດ <strong>ລາຍການຕິດຕາມ</strong> ແລ້ວເລືອກຕະຫຼາດ ແລະ ຄູ່ຊື້ຂາຍ ເຊັ່ນ <code>BTC-USD</code> ໃນ Coinbase.

ທ່ານໃຊ້ XA Charts ຢູ່ແລ້ວບໍ? ໃຫ້ <a href="../../packaging/README.md#upgrade-a-workspace">ສຳຮອງຂໍ້ມູນພື້ນທີ່ເຮັດວຽກ</a> ກ່ອນປ່ຽນແທນໄຟລ໌ໃດໆ.

<a name="build-the-four-chart-view"></a>

## ຈັດໜ້າຈໍໃຫ້ມີສີ່ກຣາຟຄືໃນຮູບ

ລາຄາ Bitcoin ປ່ຽນກ່ອນ Ether ບໍ? ຈັດແທ່ງທຽນໃຫ້ກົງກັນຕາມເວລາເພື່ອເບິ່ງວ່າລາຄາໃດປ່ຽນກ່ອນ.

1. ໃນ <strong>ການຈັດວາງຂອງກຣາຟ</strong> ໃຫ້ເລືອກ <code>2×2</code>. ຈັດທັງສີ່ກຣາຟໄວ້ໃນກຸ່ມດຽວກັນ.
2. ໃນສ່ວນ <strong>ຊິງໃນການຈັດວາງ</strong> ໃຫ້ເປີດ <strong>ຊ່ວງເວລາ</strong>, <strong>ໄລຍະວັນ</strong> ແລະ <strong>ຕົວຕັດ</strong>. ປິດ <strong>ສັນຍາລັກ</strong> ໄວ້ເພື່ອໃຫ້ແຕ່ລະກຣາຟຍັງສະແດງຄູ່ຊື້ຂາຍຂອງຕົນເອງ.
3. ເລືອກທີລະກຣາຟ ແລ້ວເລືອກ <code>BTC-USD</code>, <code>ETH-USD</code>, <code>SOL-USD</code> ແລະ <code>HYPE-USD</code> ຕາມລຳດັບຈາກລາຍການຕິດຕາມຂອງ Coinbase. ທ່ານເລືອກຄູ່ຊື້ຂາຍອື່ນທີ່ມີໃຫ້ໃຊ້ແທນໄດ້.
4. ເລືອກ <code>1h</code> ແລ້ວເລື່ອນເປົ້າເລັງເພື່ອປຽບທຽບຂໍ້ມູນໃນເວລາດຽວກັນທັງສີ່ກຣາຟ. ຖ້າຕ້ອງການບັນທຶກຮູບ ໃຫ້ເລືອກ <strong>ຊົດເຊີຍຮູບພາບ</strong> → <strong>ບັນທຶກການຈັດວາງ PNG</strong>.

ຊ່ວງເວລາເຮັດໃຫ້ໄລຍະເວລາຂອງແທ່ງທຽນກົງກັນ. ໄລຍະວັນເຮັດໃຫ້ລະດັບການຊູມກົງກັນ.

<a name="set-a-price-alert"></a>

### ຕັ້ງການແຈ້ງເຕືອນລາຄາ

1. ໃນກຣາຟທີ່ກຳລັງໃຊ້ ໃຫ້ເລືອກ <strong>+ ສັງເກດ</strong>. ຕັ້ງ <strong>ເງື່ອນໄຂ</strong> ເປັນ <strong>ລາຄາຂ້າມລະດັບ</strong>, ປ້ອນລາຄາ ແລ້ວຕັ້ງ <strong>ການຈັດສົ່ງ</strong> ເປັນ <strong>ສະແດງພຽງແຕ່ໂລກ</strong>.
2. ເລືອກ <strong>ສ້າງການແຈ້ງເຕືອນ</strong>. ເມື່ອລາຄາຕັດຜ່ານລະດັບທີ່ຕັ້ງໄວ້ ໃຫ້ເບິ່ງໃນ <strong>ບັນທຶກການແຈ້ງເຕືອນ</strong>.

ເປີດແອັບເດັສທັອບໄວ້ ແລະ ຢ່າໃຫ້ຄອມພິວເຕີເຂົ້າໂໝດພັກ. ຕ້ອງເປີດແທັບບຣາວເຊີໄວ້ຈຶ່ງຈະໄດ້ຍິນສຽງເຕືອນ ແລະ ເຫັນປັອບອັບ. ຖ້າການຮັບຂໍ້ມູນຂາດຊ່ວງ ບັນທຶກການແຈ້ງເຕືອນອາດບໍ່ຄົບຖ້ວນ.

<a name="market-data"></a>

## ຂໍ້ມູນຕະຫຼາດ ແລະ ຄວາມເປັນສ່ວນຕົວ

ກຣາຟສົດໃຊ້ API ສາທາລະນະຂອງຕະຫຼາດຊື້ຂາຍ. ທ່ານຕິດຕາມລາຄາໄດ້ໂດຍບໍ່ຕ້ອງມີບັນຊີ ຫຼື ກະແຈ API. ເລືອກແຫຼ່ງຂໍ້ມູນທີ່ອະນຸຍາດໃຫ້ເຊື່ອມຕໍ່ໃນ <strong>ຕົວແທນຂໍ້ມູນ</strong>.

XA Charts ບໍ່ສົ່ງຂໍ້ມູນວິເຄາະການໃຊ້ງານ. ຜູ້ໃຫ້ບໍລິການຂໍ້ມູນຈະເຫັນຄຳຂໍຂໍ້ມູນຕະຫຼາດ. ການເຊື່ອມຕໍ່ກັບບໍລິການເສີມອາດຕ້ອງໃຊ້ຂໍ້ມູນຢືນຢັນຕົວຕົນ ແລະ ອາດສົ່ງການແຈ້ງເຕືອນໄປຍັງປາຍທາງທີ່ທ່ານເລືອກ.

<a name="known-issues"></a>

## ບັນຫາທີ່ຮູ້ແລ້ວ

ບາງຕະຫຼາດແລກປ່ຽນບລັອກຄຳຂໍຕາມປະເທດຂອງທີ່ຢູ່ IP. ບໍລິການອາດຂັດຂ້ອງໄດ້. ໃຊ້ VPN ເມື່ອກົດໝາຍທ້ອງຖິ່ນແລະເງື່ອນໄຂຕະຫຼາດອະນຸຍາດເທົ່ານັ້ນ.

1. <strong>XA Charts.exe</strong> → <strong>ຕົວແທນຂໍ້ມູນ</strong> · <strong>◉ ສະຖານະອຸປະກອນ</strong> → <strong>ຕົວແທນຂໍ້ມູນ</strong>
2. <strong>ຕະຫຼາດ</strong> → <strong>ຄົ້ນຫາເວັບໄຊ ຫຼື ຟີດ</strong> → `Coinbase`
3. ຕະຫຼາດແລກປ່ຽນ → **ປິດ**

ແຜນພູມແລະການແຈ້ງເຕືອນຈະບໍ່ໄດ້ຮັບຂໍ້ມູນຈາກແຫຼ່ງທີ່ປິດອີກ. ↩ ຕົວແທນຂໍ້ມູນ → ປິດ → ຕະຫຼາດແລກປ່ຽນ → **ເປີດ**

ນີ້ແມ່ນລຸ້ນຕົ້ນ. ອາດມີຂໍ້ຜິດພາດທີ່ຍັງບໍ່ໄດ້ແກ້ໄຂ ຫຼື ຄົ້ນພົບ.

<a name="build-from-source"></a>

## ສ້າງໂປຣແກຣມຈາກຊອດໂຄດ

ໃນ Windows x64 ໃຫ້ໃຊ້ຊອດໂຄດທີ່ຫາກໍເຊັກເອົາອອກມາໂດຍບໍ່ມີການແກ້ໄຂ ແລະ ເກັບແຍກຈາກແອັບທີ່ກຳລັງເຮັດວຽກຢູ່. ຕິດຕັ້ງ Node.js 26.15.1 ຂຶ້ນໄປພ້ອມ npm, Python 3.12 ຂຶ້ນໄປ, Rust ລຸ້ນສະຖຽນພ້ອມ MSVC ແລະ Visual Studio Build Tools ພ້ອມ C++ ແລະ Windows SDK. ເປີດ PowerShell ໃນໂຟນເດີໂຄງການ ແລ້ວແລ່ນຄຳສັ່ງຕໍ່ໄປນີ້.

```powershell
npm ci
npm test
python -B scripts/build.py --no-pause
& '.\XA Charts.exe'
```

<a href="../../scripts/build.py">ສະຄຣິບສ້າງໂປຣແກຣມ</a> ຈະກວດສອບສ່ວນປະກອບທີ່ຈຳເປັນ, ສະຖາປັດຕະຍະກຳ ແລະ ເວີຊັນກ່ອນປ່ຽນແທນໄຟລ໌ໂປຣແກຣມ. ເພີ່ມ <code>--offline</code> ຖ້າແຄັດມີສ່ວນປະກອບຂອງ Rust ຄົບຕາມເວີຊັນທີ່ລັອກໄວ້ແລ້ວ.

ສຳລັບການຄຳນວນຂອງ Pine ພາຍໃນແຕ່ລະແທ່ງທຽນ, <code>npm run setup:intrabar</code> ຈະກວດສອບຣັນໄທມ໌ຂອງໂຕປະມວນຜົນ ແລະ ດາວໂຫຼດສຳເນົາທີ່ຜ່ານການກວດສອບແລ້ວຖ້າຈຳເປັນ. <a href="../../packaging/README.md">ແພັກເກດສຳລັບ Windows</a> ມີຣັນໄທມ໌ນີ້ຢູ່ແລ້ວ.

## ປົກປ້ອງພື້ນທີ່ເຮັດວຽກຂອງທ່ານ

ສົ່ງອອກຮູບແບບການຈັດວາງກຣາຟຈາກບຣາວເຊີ, ປິດແອັບເດັສທັອບ ແລ້ວສຳຮອງ <code>data/</code> ແລະ <code>Indicators/</code> ໄວ້ນຳກັນ. ເວລາກູ້ຄືນ ໃຫ້ໃຊ້ໂປຣໄຟລ໌ບຣາວເຊີ, ຊື່ໂຮສ ແລະ ພອດເດີມ. ລຸ້ນພົກພາກໍໃຊ້ພື້ນທີ່ເກັບຂໍ້ມູນຂອງບຣາວເຊີເຊັ່ນກັນ.

ເມື່ອລາຍງານຂໍ້ຜິດພາດ ໃຫ້ລະບຸເວີຊັນ, <code>buildId</code> ຖ້າມີ, ຂັ້ນຕອນທີ່ເຮັດໃຫ້ເກີດບັນຫາຊ້ຳ, ຜົນທີ່ຄາດໄວ້ ແລະ ຜົນທີ່ເກີດຂຶ້ນຈິງ. ລຶບຂໍ້ມູນສ່ວນຕົວ, ໂທເຄັນ ແລະ ສະຄຣິບອອກຈາກພາບໜ້າຈໍ ແລະ ບັນທຶກການເຮັດວຽກ. ຫ້າມແນບຖານຂໍ້ມູນ ຫຼື ໂຟນເດີຕິດຕັ້ງ.

<a name="license"></a>

## ສັນຍາອະນຸຍາດ ແລະ ຄຳຂອບໃຈ

XA Charts ຢູ່ພາຍໃຕ້ສັນຍາອະນຸຍາດ <a href="../../LICENSE">AGPL-3.0-or-later</a>. ເມື່ອແຈກຢາຍໄຟລ໌ໄບນາຣີ ໃຫ້ແນບຊອດໂຄດທີ່ກົງກັນ ແລະ ເກັບ <a href="../../notices/">ປະກາດຂອງບຸກຄົນທີສາມ</a> ໄວ້. ຂໍ້ມູນຕະຫຼາດຂອງຜູ້ໃຫ້ບໍລິການແຕ່ລະລາຍຢູ່ພາຍໃຕ້ເງື່ອນໄຂຂອງຜູ້ໃຫ້ບໍລິການລາຍນັ້ນ.

ກຣາຟໃຊ້ <a href="https://www.tradingview.com/lightweight-charts/">Lightweight Charts™ by TradingView</a>. XA Charts ເປັນເອກະລາດຈາກ TradingView.

<a name="languages"></a>

## 74 ພາສາ

<p align="center" dir="ltr"><a href="af.md" lang="af" dir="auto">Afrikaans</a> · <a href="az.md" lang="az" dir="auto">Azərbaycanca</a> · <a href="id.md" lang="id" dir="auto">Bahasa Indonesia</a> · <a href="ms.md" lang="ms" dir="auto">Bahasa Melayu</a> · <a href="bs.md" lang="bs" dir="auto">Bosanski</a> · <a href="ca.md" lang="ca" dir="auto">Català</a> · <a href="cs.md" lang="cs" dir="auto">Čeština</a> · <a href="da.md" lang="da" dir="auto">Dansk</a> · <a href="de.md" lang="de" dir="auto">Deutsch</a> · <a href="et.md" lang="et" dir="auto">Eesti</a></p>

<p align="center" dir="ltr"><a href="../../README.md" lang="en" dir="auto">English</a> · <a href="es.md" lang="es" dir="auto">Español</a> · <a href="eu.md" lang="eu" dir="auto">Euskara</a> · <a href="fil.md" lang="fil" dir="auto">Filipino</a> · <a href="fr.md" lang="fr" dir="auto">Français</a> · <a href="ga.md" lang="ga" dir="auto">Gaeilge</a> · <a href="ha.md" lang="ha" dir="auto">Hausa</a> · <a href="hr.md" lang="hr" dir="auto">Hrvatski</a> · <a href="ig.md" lang="ig" dir="auto">Igbo</a> · <a href="is.md" lang="is" dir="auto">Íslenska</a></p>

<p align="center" dir="ltr"><a href="it.md" lang="it" dir="auto">Italiano</a> · <a href="sw.md" lang="sw" dir="auto">Kiswahili</a> · <a href="ku.md" lang="ku" dir="auto">Kurdî</a> · <a href="lv.md" lang="lv" dir="auto">Latviešu</a> · <a href="lt.md" lang="lt" dir="auto">Lietuvių</a> · <a href="hu.md" lang="hu" dir="auto">Magyar</a> · <a href="nl.md" lang="nl" dir="auto">Nederlands</a> · <a href="nb.md" lang="nb" dir="auto">Norsk bokmål</a> · <a href="pl.md" lang="pl" dir="auto">Polski</a> · <a href="pt-BR.md" lang="pt-BR" dir="auto">Português (Brasil)</a></p>

<p align="center" dir="ltr"><a href="pt-PT.md" lang="pt-PT" dir="auto">Português (Portugal)</a> · <a href="ro.md" lang="ro" dir="auto">Română</a> · <a href="sq.md" lang="sq" dir="auto">Shqip</a> · <a href="sk.md" lang="sk" dir="auto">Slovenčina</a> · <a href="sl.md" lang="sl" dir="auto">Slovenščina</a> · <a href="fi.md" lang="fi" dir="auto">Suomi</a> · <a href="sv.md" lang="sv" dir="auto">Svenska</a> · <a href="vi.md" lang="vi" dir="auto">Tiếng Việt</a> · <a href="tr.md" lang="tr" dir="auto">Türkçe</a> · <a href="el.md" lang="el" dir="auto">Ελληνικά</a></p>

<p align="center" dir="ltr"><a href="be.md" lang="be" dir="auto">Беларуская</a> · <a href="bg.md" lang="bg" dir="auto">Български</a> · <a href="mk.md" lang="mk" dir="auto">Македонски</a> · <a href="mn.md" lang="mn" dir="auto">Монгол</a> · <a href="ru.md" lang="ru" dir="auto">Русский</a> · <a href="sr.md" lang="sr" dir="auto">Српски</a> · <a href="uk.md" lang="uk" dir="auto">Українська</a> · <a href="kk.md" lang="kk" dir="auto">Қазақша</a> · <a href="hy.md" lang="hy" dir="auto">Հայերեն</a> · <a href="he.md" lang="he" dir="auto">עברית</a></p>

<p align="center" dir="ltr"><a href="ur.md" lang="ur" dir="auto">اردو</a> · <a href="ar.md" lang="ar" dir="auto">العربية</a> · <a href="fa.md" lang="fa" dir="auto">فارسی</a> · <a href="ps.md" lang="ps" dir="auto">پښتو</a> · <a href="ne.md" lang="ne" dir="auto">नेपाली</a> · <a href="mr.md" lang="mr" dir="auto">मराठी</a> · <a href="hi.md" lang="hi" dir="auto">हिन्दी</a> · <a href="bn.md" lang="bn" dir="auto">বাংলা</a> · <a href="pa.md" lang="pa" dir="auto">ਪੰਜਾਬੀ</a> · <a href="gu.md" lang="gu" dir="auto">ગુજરાતી</a></p>

<p align="center" dir="ltr"><a href="ta.md" lang="ta" dir="auto">தமிழ்</a> · <a href="te.md" lang="te" dir="auto">తెలుగు</a> · <a href="kn.md" lang="kn" dir="auto">ಕನ್ನಡ</a> · <a href="ml.md" lang="ml" dir="auto">മലയാളം</a> · <a href="th.md" lang="th" dir="auto">ไทย</a> · <a href="lo.md" lang="lo" dir="auto">ລາວ</a> · <a href="my.md" lang="my" dir="auto">မြန်မာ</a> · <a href="ka.md" lang="ka" dir="auto">ქართული</a> · <a href="ko.md" lang="ko" dir="auto">한국어</a> · <a href="am.md" lang="am" dir="auto">አማርኛ</a></p>

<p align="center" dir="ltr"><a href="km.md" lang="km" dir="auto">ខ្មែរ</a> · <a href="ja.md" lang="ja" dir="auto">日本語</a> · <a href="zh-Hans.md" lang="zh-Hans" dir="auto">简体中文</a> · <a href="zh-Hant.md" lang="zh-Hant" dir="auto">繁體中文</a></p>
