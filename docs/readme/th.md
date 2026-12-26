<h1 align="center"><img src="../../src/public/xa.png" alt="" width="42" height="42" align="absmiddle"> XA Charts</h1>

<p align="center"><strong>ดูกราฟคริปโตและตั้งแจ้งเตือนราคาฟรีบน Windows</strong><br>เปรียบเทียบราคาสดจากหลายกระดานเทรด ดูกราฟสี่กราฟเคียงกัน และตั้งการแจ้งเตือนที่ยังทำงานแม้ปิดแท็บเบราว์เซอร์ไปแล้ว</p>

<p align="center"><a href="#market-data"><kbd>ต้องใช้คีย์ API · ไม่</kbd></a> &nbsp; <a href="#market-data"><kbd>ต้องสมัครบัญชีกระดานเทรด · ไม่</kbd></a> &nbsp; <a href="#market-data"><kbd>การส่งข้อมูลการใช้งานแอป · ไม่มี</kbd></a> &nbsp; <a href="#license"><kbd>ค่าใช้จ่าย · ฟรี</kbd></a></p>

<p align="center"><a href="https://xacharts.com/">xacharts.com</a> · <a href="https://github.com/xa-btc/xa-charts/releases/latest"><kbd>↓ ดาวน์โหลดสำหรับ Windows x64</kbd></a> · <a href="#get-started">การติดตั้ง</a> · <a href="#build-the-four-chart-view">วิธีใช้งานทีละขั้นตอน</a> · <a href="#set-a-price-alert">การแจ้งเตือนราคา</a> · <a href="#known-issues">ปัญหาที่ทราบ</a> · <a href="#build-from-source">บิลด์จากซอร์สโค้ด</a> · <a href="../../CHANGELOG.md">บันทึกการเปลี่ยนแปลง</a> · <a href="#languages">74 ภาษา</a> · <a href="../../README.md">English</a></p>

<p align="center"><a href="../../docs/workspace.png"><img src="../../docs/workspace.png" alt="กราฟแท่งเทียนรายชั่วโมงสี่กราฟของ BTC, ETH, SOL และ HYPE ข้างรายการติดตามของ Coinbase"></a></p>

<p align="center"><em>ภาพหน้าจอแสดงคลังส่วนตัวที่มีอินดิเคเตอร์ 2,519 ตัว ส่วนแพ็กเกจสำหรับ Windows มาพร้อมกับ <a href="../../Indicators/XA/">อินดิเคเตอร์ของ XA 69 ตัว</a></em></p>

## ลองใช้ฟีเจอร์อื่น ๆ

| กราฟ | ตัวชี้วัด | ตลาด |
| :--- | :--- | :--- |
| การวางผังกราฟ (57) · 1×1 – 8×8 | <a href="../../Indicators/XA/">อินดิเคเตอร์ของ XA 69 ตัว</a> | เปรียบเทียบตลาด |
| การวาดรูป | โปรไฟล์ปริมาณ | การแจ้งเตือนราคา |
| การจำลอง | ตัวแก้ไข Pine | การเทรดแบบกระดาษ |

- บนกราฟที่แสดงราคาเป็น USD ให้เลือก <strong>เปรียบเทียบตลาด</strong> เพื่อดูราคาสินทรัพย์เดียวกันบนกระดานเทรดต่าง ๆ
- เพิ่ม Bollinger Bands จาก <strong>ตัวชี้วัด</strong> หรือตรวจดูสคริปต์ใน <strong>ตัวแก้ไข Pine</strong> การรองรับ Pine แตกต่างกันไปตามสคริปต์
- ฝึกเทรดด้วย <strong>การเทรดแบบกระดาษ</strong> ในเบราว์เซอร์ ระบบจะไม่ส่งคำสั่งซื้อขายจำลองไปยังโบรกเกอร์

<strong>คัดลอก .pine</strong> → <strong>Indicators/</strong> → <strong>ตัวชี้วัด</strong> → <strong>รีเฟรช</strong>

<a name="get-started"></a>

## เริ่มใช้งานบน Windows x64

เลือกตัวติดตั้งหรือไฟล์ ZIP แบบพกพาจาก <a href="https://github.com/xa-btc/xa-charts/releases/latest">ดาวน์โหลดสำหรับ Windows</a> หากมีให้ดาวน์โหลด หรือ <a href="#build-from-source">บิลด์จากซอร์สโค้ด</a> แพ็กเกจสำหรับ Windows ไม่มีลายเซ็นดิจิทัล โปรดตรวจสอบค่าแฮชของไฟล์เทียบกับ <code>SHA256SUMS.txt</code> ก่อนเปิด

แพ็กเกจสำหรับ Windows ทั้งสองแบบมี Node.js รวมอยู่แล้ว ไม่ต้องติดตั้งแยกต่างหาก

1. เรียกใช้ตัวติดตั้งหรือแตกไฟล์ ZIP ลงในโฟลเดอร์ที่คุณมีสิทธิ์เขียน เก็บ <code>XA Charts.exe</code> ไว้ด้วยกันกับไฟล์ที่จำเป็นสำหรับการทำงาน
2. เปิด <code>XA Charts.exe</code> หนึ่งครั้ง ตรวจสอบ <strong>แหล่งข้อมูล</strong> แล้วเลือก <strong>เปิดกราฟ</strong> หากเบราว์เซอร์ไม่เปิดโดยอัตโนมัติ พอร์ตเริ่มต้นบนเครื่องคือ <code>4337</code>
3. เปิด <strong>รายการเฝ้าดู</strong> แล้วเลือกกระดานเทรดและคู่เทรด เช่น <code>BTC-USD</code> บน Coinbase

ใช้ XA Charts อยู่แล้วใช่ไหม ให้ <a href="../../packaging/README.md#upgrade-a-workspace">สำรองข้อมูลพื้นที่ทำงาน</a> ก่อนแทนที่ไฟล์ใด ๆ

<a name="build-the-four-chart-view"></a>

## จัดมุมมองสี่กราฟให้เหมือนในภาพ

ราคา Bitcoin ขยับก่อน Ether หรือเปล่า ลองจัดแท่งเทียนให้ตรงกันตามเวลาเพื่อดูว่าราคาไหนเปลี่ยนก่อน

1. ใน <strong>การวางผังกราฟ</strong> ให้เลือก <code>2×2</code> และจัดกราฟทั้งสี่ไว้ในกลุ่มเดียวกัน
2. ในส่วน <strong>ซิงค์ในเลย์เอาต์</strong> ให้เปิด <strong>กรอบเวลา</strong>, <strong>ช่วงวันที่</strong> และ <strong>เส้นประ</strong> ปิด <strong>สัญลักษณ์</strong> ไว้เพื่อให้แต่ละกราฟยังแสดงคู่เทรดของตัวเอง
3. เลือกทีละกราฟแล้วกำหนดคู่เทรดเป็น <code>BTC-USD</code>, <code>ETH-USD</code>, <code>SOL-USD</code> และ <code>HYPE-USD</code> ตามลำดับจากรายการติดตามของ Coinbase คุณเลือกคู่เทรดอื่นที่มีให้ใช้แทนได้
4. เลือก <code>1h</code> แล้วเลื่อนเป้าเล็งเพื่อเปรียบเทียบข้อมูล ณ เวลาเดียวกันบนกราฟทั้งสี่ หากต้องการบันทึกภาพ ให้เลือก <strong>จับภาพหน้าจอ</strong> → <strong>บันทึกผังเป็น PNG</strong>

กรอบเวลาจะซิงค์ระยะเวลาของแท่งเทียน ส่วนช่วงวันที่จะซิงค์ระดับการซูม

<a name="set-a-price-alert"></a>

### ตั้งการแจ้งเตือนราคา

1. บนกราฟที่ใช้งานอยู่ ให้เลือก <strong>+ แจ้งเตือน</strong> ตั้งค่า <strong>เงื่อนไข</strong> เป็น <strong>ราคาตัดผ่านระดับ</strong> ป้อนราคา แล้วตั้งค่า <strong>การส่งมอบ</strong> เป็น <strong>บันทึกการแจ้งเตือนอย่างเดียว</strong>
2. เลือก <strong>สร้างแจ้งเตือน</strong> เมื่อราคาตัดผ่านระดับที่ตั้งไว้ ให้ดูใน <strong>บันทึกการแจ้งเตือน</strong>

เปิดแอปเดสก์ท็อปทิ้งไว้และอย่าให้คอมพิวเตอร์เข้าสู่โหมดสลีป การแจ้งเตือนด้วยเสียงและป๊อปอัปต้องเปิดแท็บเบราว์เซอร์ไว้ หากการรับข้อมูลขาดช่วง บันทึกการแจ้งเตือนอาจไม่ครบถ้วน

<a name="market-data"></a>

## ข้อมูลตลาดและความเป็นส่วนตัว

กราฟสดใช้ API สาธารณะของกระดานเทรด คุณติดตามราคาได้โดยไม่ต้องมีบัญชีหรือคีย์ API และเลือกแหล่งข้อมูลที่อนุญาตให้เชื่อมต่อได้ใน <strong>แหล่งข้อมูล</strong>

XA Charts ไม่ส่งข้อมูลวิเคราะห์การใช้งาน ผู้ให้บริการข้อมูลจะเห็นคำขอข้อมูลตลาด หากเปิดใช้การเชื่อมต่อกับบริการเสริม คุณอาจต้องระบุข้อมูลยืนยันตัวตน และบริการเหล่านั้นอาจส่งการแจ้งเตือนไปยังปลายทางที่คุณเลือก

<a name="known-issues"></a>

## ปัญหาที่ทราบ

บางกระดานซื้อขายบล็อกคำขอตามประเทศของที่อยู่ IP และบริการอาจขัดข้องได้เช่นกัน ใช้ VPN เฉพาะเมื่อกฎหมายท้องถิ่นและข้อกำหนดของกระดานซื้อขายอนุญาต

1. <strong>XA Charts.exe</strong> → <strong>แหล่งข้อมูล</strong> · <strong>◉ สถานะฟีด</strong> → <strong>แหล่งข้อมูล</strong>
2. <strong>ตลาด</strong> → <strong>ค้นหาเว็บไซต์หรือฟีด</strong> → `Coinbase`
3. ศูนย์ซื้อขาย → **ปิดใช้งาน**

กราฟและการแจ้งเตือนจะไม่ได้รับข้อมูลจากแหล่งที่ปิดไว้อีก ↩ แหล่งข้อมูล → ปิด → ศูนย์ซื้อขาย → **เปิดใช้งาน**

นี่เป็นรุ่นแรก ๆ จึงอาจมีข้อผิดพลาดที่ยังไม่ได้แก้ไขหรือยังไม่ถูกค้นพบ

<a name="build-from-source"></a>

## บิลด์จากซอร์สโค้ด

บน Windows x64 ให้ใช้ซอร์สโค้ดที่เช็กเอาต์มาใหม่และไม่มีการแก้ไข แยกจากตัวแอปที่กำลังทำงานอยู่ ติดตั้ง Node.js 26.15.1 ขึ้นไปพร้อม npm, Python 3.12 ขึ้นไป, Rust รุ่นเสถียรพร้อม MSVC และ Visual Studio Build Tools พร้อม C++ และ Windows SDK เปิด PowerShell ในโฟลเดอร์โปรเจกต์แล้วเรียกใช้คำสั่งต่อไปนี้

```powershell
npm ci
npm test
python -B scripts/build.py --no-pause
& '.\XA Charts.exe'
```

<a href="../../scripts/build.py">สคริปต์บิลด์</a> จะตรวจสอบส่วนประกอบที่จำเป็น สถาปัตยกรรม และเวอร์ชันก่อนแทนที่ไฟล์โปรแกรม เพิ่ม <code>--offline</code> หากแคชมีส่วนประกอบของ Rust ครบตามเวอร์ชันที่ล็อกไว้แล้ว

สำหรับการคำนวณของ Pine ภายในแท่งเทียนแต่ละแท่ง <code>npm run setup:intrabar</code> จะตรวจสอบรันไทม์ของเวิร์กเกอร์และดาวน์โหลดสำเนาที่ผ่านการตรวจสอบหากจำเป็น โดย <a href="../../packaging/README.md">แพ็กเกจสำหรับ Windows</a> มีรันไทม์นี้อยู่แล้ว

## ปกป้องพื้นที่ทำงานของคุณ

ส่งออกเค้าโครงการจัดวางกราฟจากเบราว์เซอร์ ปิดแอปเดสก์ท็อป แล้วสำรองข้อมูล <code>data/</code> และ <code>Indicators/</code> ไว้ด้วยกัน เมื่อกู้คืน ให้ใช้โปรไฟล์เบราว์เซอร์ ชื่อโฮสต์ และพอร์ตเดิม รุ่นพกพาก็ใช้พื้นที่จัดเก็บข้อมูลของเบราว์เซอร์เช่นกัน

เมื่อรายงานข้อผิดพลาด โปรดระบุเวอร์ชัน <code>buildId</code> (ถ้ามี) ขั้นตอนที่ทำให้เกิดปัญหาซ้ำ ผลที่คาดไว้ และผลที่เกิดขึ้นจริง ลบข้อมูลส่วนตัว โทเคน และสคริปต์ออกจากภาพหน้าจอและบันทึกการทำงาน ห้ามแนบฐานข้อมูลหรือโฟลเดอร์ที่ติดตั้งแอป

<a name="license"></a>

## สัญญาอนุญาตและเครดิต

XA Charts อยู่ภายใต้สัญญาอนุญาต <a href="../../LICENSE">AGPL-3.0-or-later</a> เมื่อเผยแพร่ไฟล์ไบนารี ให้แนบซอร์สโค้ดที่ตรงกันและเก็บ <a href="../../notices/">ประกาศของบุคคลที่สาม</a> ไว้ ข้อมูลตลาดของผู้ให้บริการแต่ละรายอยู่ภายใต้ข้อกำหนดของผู้ให้บริการรายนั้น

กราฟใช้ <a href="https://www.tradingview.com/lightweight-charts/">Lightweight Charts™ by TradingView</a> โดย XA Charts เป็นอิสระจาก TradingView

<a name="languages"></a>

## 74 ภาษา

<p align="center" dir="ltr"><a href="af.md" lang="af" dir="auto">Afrikaans</a> · <a href="az.md" lang="az" dir="auto">Azərbaycanca</a> · <a href="id.md" lang="id" dir="auto">Bahasa Indonesia</a> · <a href="ms.md" lang="ms" dir="auto">Bahasa Melayu</a> · <a href="bs.md" lang="bs" dir="auto">Bosanski</a> · <a href="ca.md" lang="ca" dir="auto">Català</a> · <a href="cs.md" lang="cs" dir="auto">Čeština</a> · <a href="da.md" lang="da" dir="auto">Dansk</a> · <a href="de.md" lang="de" dir="auto">Deutsch</a> · <a href="et.md" lang="et" dir="auto">Eesti</a></p>

<p align="center" dir="ltr"><a href="../../README.md" lang="en" dir="auto">English</a> · <a href="es.md" lang="es" dir="auto">Español</a> · <a href="eu.md" lang="eu" dir="auto">Euskara</a> · <a href="fil.md" lang="fil" dir="auto">Filipino</a> · <a href="fr.md" lang="fr" dir="auto">Français</a> · <a href="ga.md" lang="ga" dir="auto">Gaeilge</a> · <a href="ha.md" lang="ha" dir="auto">Hausa</a> · <a href="hr.md" lang="hr" dir="auto">Hrvatski</a> · <a href="ig.md" lang="ig" dir="auto">Igbo</a> · <a href="is.md" lang="is" dir="auto">Íslenska</a></p>

<p align="center" dir="ltr"><a href="it.md" lang="it" dir="auto">Italiano</a> · <a href="sw.md" lang="sw" dir="auto">Kiswahili</a> · <a href="ku.md" lang="ku" dir="auto">Kurdî</a> · <a href="lv.md" lang="lv" dir="auto">Latviešu</a> · <a href="lt.md" lang="lt" dir="auto">Lietuvių</a> · <a href="hu.md" lang="hu" dir="auto">Magyar</a> · <a href="nl.md" lang="nl" dir="auto">Nederlands</a> · <a href="nb.md" lang="nb" dir="auto">Norsk bokmål</a> · <a href="pl.md" lang="pl" dir="auto">Polski</a> · <a href="pt-BR.md" lang="pt-BR" dir="auto">Português (Brasil)</a></p>

<p align="center" dir="ltr"><a href="pt-PT.md" lang="pt-PT" dir="auto">Português (Portugal)</a> · <a href="ro.md" lang="ro" dir="auto">Română</a> · <a href="sq.md" lang="sq" dir="auto">Shqip</a> · <a href="sk.md" lang="sk" dir="auto">Slovenčina</a> · <a href="sl.md" lang="sl" dir="auto">Slovenščina</a> · <a href="fi.md" lang="fi" dir="auto">Suomi</a> · <a href="sv.md" lang="sv" dir="auto">Svenska</a> · <a href="vi.md" lang="vi" dir="auto">Tiếng Việt</a> · <a href="tr.md" lang="tr" dir="auto">Türkçe</a> · <a href="el.md" lang="el" dir="auto">Ελληνικά</a></p>

<p align="center" dir="ltr"><a href="be.md" lang="be" dir="auto">Беларуская</a> · <a href="bg.md" lang="bg" dir="auto">Български</a> · <a href="mk.md" lang="mk" dir="auto">Македонски</a> · <a href="mn.md" lang="mn" dir="auto">Монгол</a> · <a href="ru.md" lang="ru" dir="auto">Русский</a> · <a href="sr.md" lang="sr" dir="auto">Српски</a> · <a href="uk.md" lang="uk" dir="auto">Українська</a> · <a href="kk.md" lang="kk" dir="auto">Қазақша</a> · <a href="hy.md" lang="hy" dir="auto">Հայերեն</a> · <a href="he.md" lang="he" dir="auto">עברית</a></p>

<p align="center" dir="ltr"><a href="ur.md" lang="ur" dir="auto">اردو</a> · <a href="ar.md" lang="ar" dir="auto">العربية</a> · <a href="fa.md" lang="fa" dir="auto">فارسی</a> · <a href="ps.md" lang="ps" dir="auto">پښتو</a> · <a href="ne.md" lang="ne" dir="auto">नेपाली</a> · <a href="mr.md" lang="mr" dir="auto">मराठी</a> · <a href="hi.md" lang="hi" dir="auto">हिन्दी</a> · <a href="bn.md" lang="bn" dir="auto">বাংলা</a> · <a href="pa.md" lang="pa" dir="auto">ਪੰਜਾਬੀ</a> · <a href="gu.md" lang="gu" dir="auto">ગુજરાતી</a></p>

<p align="center" dir="ltr"><a href="ta.md" lang="ta" dir="auto">தமிழ்</a> · <a href="te.md" lang="te" dir="auto">తెలుగు</a> · <a href="kn.md" lang="kn" dir="auto">ಕನ್ನಡ</a> · <a href="ml.md" lang="ml" dir="auto">മലയാളം</a> · <a href="th.md" lang="th" dir="auto">ไทย</a> · <a href="lo.md" lang="lo" dir="auto">ລາວ</a> · <a href="my.md" lang="my" dir="auto">မြန်မာ</a> · <a href="ka.md" lang="ka" dir="auto">ქართული</a> · <a href="ko.md" lang="ko" dir="auto">한국어</a> · <a href="am.md" lang="am" dir="auto">አማርኛ</a></p>

<p align="center" dir="ltr"><a href="km.md" lang="km" dir="auto">ខ្មែរ</a> · <a href="ja.md" lang="ja" dir="auto">日本語</a> · <a href="zh-Hans.md" lang="zh-Hans" dir="auto">简体中文</a> · <a href="zh-Hant.md" lang="zh-Hant" dir="auto">繁體中文</a></p>
