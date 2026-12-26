<h1 align="center"><img src="../../src/public/xa.png" alt="" width="42" height="42" align="absmiddle"> XA Charts</h1>

<p align="center"><strong>Windows용 무료 암호화폐 차트 및 가격 알림</strong><br>거래소별 실시간 가격을 비교하고 차트 네 개를 나란히 살펴보세요. 가격 알림을 설정하면 브라우저 탭을 닫아도 계속 작동합니다.</p>

<p align="center"><a href="#market-data"><kbd>API 키 필요 · 아니요</kbd></a> &nbsp; <a href="#market-data"><kbd>거래소 가입 필요 · 아니요</kbd></a> &nbsp; <a href="#market-data"><kbd>앱 원격 측정 · 없음</kbd></a> &nbsp; <a href="#license"><kbd>비용 · 무료</kbd></a></p>

<p align="center"><a href="https://xacharts.com/">xacharts.com</a> · <a href="https://github.com/xa-btc/xa-charts/releases/latest"><kbd>↓ Windows x64용 다운로드</kbd></a> · <a href="#get-started">설정</a> · <a href="#build-the-four-chart-view">사용 가이드</a> · <a href="#set-a-price-alert">가격 알림</a> · <a href="#known-issues">알려진 문제</a> · <a href="#build-from-source">소스에서 빌드</a> · <a href="../../CHANGELOG.md">변경 이력</a> · <a href="#languages">74 언어</a> · <a href="../../README.md">English</a></p>

<p align="center"><a href="../../docs/workspace.png"><img src="../../docs/workspace.png" alt="Coinbase 관심 목록 옆에 표시된 BTC, ETH, SOL, HYPE의 1시간봉 차트 네 개"></a></p>

<p align="center"><em>스크린샷에 표시된 개인 라이브러리에는 지표가 2,519개 있습니다. Windows 패키지에는 <a href="../../Indicators/XA/">XA 지표 69개</a>가 포함되어 있습니다.</em></p>

## 다른 기능 살펴보기

| 차트 | 지표 | 시장 |
| :--- | :--- | :--- |
| 차트 레이아웃 (57) · 1×1 – 8×8 | <a href="../../Indicators/XA/">XA 지표 69개</a> | 거래소 비교 |
| 그림 | 매물대 | 가격 알림 |
| 다시 보기 | Pine 편집기 | 모의 거래 |

- USD 기준 차트에서 <strong>거래소 비교</strong> 항목을 선택해 동일한 자산의 가격이 거래소마다 어떻게 다른지 확인하세요.
- <strong>지표</strong>에서 볼린저 밴드를 추가하거나 <strong>Pine 편집기</strong>에서 스크립트를 살펴보세요. Pine 호환성은 스크립트마다 다릅니다.
- 브라우저에서 <strong>모의 거래</strong> 기능으로 거래를 연습하세요. 모의 주문은 중개업체로 전송되지 않습니다.

<strong>복사 .pine</strong> → <strong>Indicators/</strong> → <strong>지표</strong> → <strong>새로고침</strong>

<a name="get-started"></a>

## Windows x64에서 시작하기

<a href="https://github.com/xa-btc/xa-charts/releases/latest">Windows용 다운로드</a>에 설치 프로그램이나 포터블 ZIP 파일이 있으면 다운로드하세요. 직접 <a href="#build-from-source">소스에서 빌드</a>할 수도 있습니다. Windows 패키지에는 디지털 서명이 없습니다. 파일을 열기 전에 <code>SHA256SUMS.txt</code>와 대조해 무결성을 확인하세요.

두 Windows 패키지 모두 Node.js가 포함되어 있어 별도로 설치할 필요가 없습니다.

1. 설치 프로그램을 실행하거나 쓰기 권한이 있는 폴더에 ZIP 파일을 푸세요. <code>XA Charts.exe</code> 파일과 지원 파일은 같은 폴더에 두세요.
2. <code>XA Charts.exe</code> 파일을 한 번 실행하세요. <strong>데이터 소스</strong> 설정을 확인한 후 브라우저가 자동으로 열리지 않으면 <strong>차트 열기</strong> 항목을 선택하세요. 기본 로컬 포트는 <code>4337</code>입니다.
3. <strong>관심 목록</strong>에서 거래소와 거래쌍을 선택하세요. 예를 들어 Coinbase에서 <code>BTC-USD</code> 거래쌍을 선택할 수 있습니다.

이미 XA Charts를 사용 중이신가요? 파일을 교체하기 전에 <a href="../../packaging/README.md#upgrade-a-workspace">작업 공간 백업</a>을 먼저 진행하세요.

<a name="build-the-four-chart-view"></a>

## 차트 네 개를 예시처럼 배치하기

비트코인 가격이 이더보다 먼저 움직였을까요? 두 차트의 캔들을 같은 시간대에 맞춰 어느 쪽 가격이 먼저 변했는지 확인하세요.

1. <strong>차트 레이아웃</strong>에서 <code>2×2</code> 항목을 선택하세요. 차트 네 개를 모두 같은 그룹에 두세요.
2. <strong>레이아웃 동기화</strong>에서 <strong>주기</strong>, <strong>날짜 범위</strong>, <strong>십자선</strong> 항목을 켜세요. 차트마다 다른 거래쌍을 유지하려면 <strong>종목 코드</strong> 항목은 꺼 두세요.
3. 차트를 하나씩 선택하고 Coinbase 관심 목록에서 각각 <code>BTC-USD</code>, <code>ETH-USD</code>, <code>SOL-USD</code>, <code>HYPE-USD</code> 거래쌍을 지정하세요. 목록에 있는 다른 거래쌍을 사용해도 됩니다.
4. <code>1h</code> 항목을 선택하고 십자선을 움직여 네 차트에서 같은 시점의 가격을 비교하세요. 이미지로 저장하려면 <strong>스냅샷 찍기</strong> → <strong>레이아웃을 PNG로 저장</strong> 순으로 선택하세요.

‘주기’은 캔들 주기를, ‘날짜 범위’는 확대 및 축소를 동기화합니다.

<a name="set-a-price-alert"></a>

### 가격 알림 설정하기

1. 활성 차트에서 <strong>+ 알림</strong> 항목을 선택하세요. <strong>조건</strong> 항목에서 <strong>가격이 교차</strong> 옵션을 선택하고 가격을 입력한 다음 <strong>배달</strong> 항목에서 <strong>알림 로그만</strong> 옵션을 선택하세요.
2. <strong>알림 생성</strong> 버튼을 누르세요. 가격이 설정한 기준선을 통과하면 <strong>알림 기록</strong>에서 알림을 확인하세요.

데스크톱 앱을 계속 실행하고 컴퓨터가 절전 모드로 전환되지 않도록 하세요. 소리와 팝업 알림을 받으려면 브라우저 탭을 열어 두세요. 데이터 피드가 끊기면 일부 알림이 기록되지 않을 수 있습니다.

<a name="market-data"></a>

## 시장 데이터 및 개인정보 보호

실시간 차트는 거래소의 공개 API를 사용합니다. 계정이나 API 키 없이도 가격을 확인할 수 있습니다. <strong>데이터 소스</strong>에서 연결을 허용할 데이터 피드를 선택하세요.

XA Charts는 사용 분석 데이터를 전송하지 않습니다. 데이터 제공업체는 시장 데이터 요청을 볼 수 있습니다. 외부 연동 기능을 사용하면 인증 정보가 필요할 수 있으며 사용자가 지정한 곳으로 알림을 보낼 수 있습니다.

<a name="known-issues"></a>

## 알려진 문제

일부 거래소는 IP 주소의 국가에 따라 요청을 차단합니다. 서비스 장애로 데이터가 끊길 수도 있습니다. 현지 법률과 거래소 약관이 모두 허용할 때만 VPN을 사용하세요.

1. <strong>XA Charts.exe</strong> → <strong>데이터 소스</strong> · <strong>◉ 피드 상태</strong> → <strong>데이터 소스</strong>
2. <strong>시장</strong> → <strong>사이트 또는 피드 검색</strong> → `Coinbase`
3. 거래소 → **끄기**

비활성화한 소스의 데이터는 차트와 알림에 더 이상 반영되지 않습니다. ↩ 데이터 소스 → 끄기 → 거래소 → **켜기**

초기 버전이라 아직 해결되지 않았거나 발견되지 않은 오류가 있을 수 있습니다.

<a name="build-from-source"></a>

## 소스에서 빌드

Windows x64에서 실행 중인 설치본과 별도의 폴더에 소스 코드를 새로 체크아웃하세요. npm이 포함된 Node.js 26.15.1 이상, Python 3.12 이상, MSVC용 Rust 안정 버전, C++ 및 Windows SDK가 포함된 Visual Studio Build Tools를 설치하세요. 프로젝트 폴더에서 PowerShell을 열고 다음 명령을 실행하세요.

```powershell
npm ci
npm test
python -B scripts/build.py --no-pause
& '.\XA Charts.exe'
```

<a href="../../scripts/build.py">빌드 스크립트</a>는 실행 파일을 교체하기 전에 종속성, 아키텍처 및 버전을 확인합니다. 고정된 버전의 Rust 종속성이 캐시에 있으면 <code>--offline</code> 옵션을 추가하세요.

Pine에서 봉이 완성되기 전에도 계산을 수행할 수 있도록 <code>npm run setup:intrabar</code> 명령이 워커 런타임을 확인하고 필요한 경우 검증된 사본을 다운로드합니다. <a href="../../packaging/README.md">Windows 패키지</a>에는 이 런타임이 이미 포함되어 있습니다.

## 작업 공간 보호하기

브라우저에서 레이아웃을 내보내고 데스크톱 앱을 종료한 다음 <code>data/</code> 및 <code>Indicators/</code> 항목을 함께 백업하세요. 복원할 때는 기존과 동일한 브라우저 프로필, 호스트 이름 및 포트를 사용하세요. 포터블 버전도 브라우저 저장소를 사용합니다.

버그를 신고할 때는 버전, 재현 절차, 예상 결과 및 실제 결과를 기재하고 가능하면 <code>buildId</code> 정보도 포함하세요. 스크린샷과 로그에서 개인 정보, 토큰 및 스크립트를 삭제하세요. 데이터베이스나 설치 폴더는 절대 첨부하지 마세요.

<a name="license"></a>

## 라이선스 및 기여 정보

XA Charts에는 <a href="../../LICENSE">AGPL-3.0-or-later</a> 라이선스가 적용됩니다. 바이너리를 배포할 때는 해당 버전의 소스 코드를 함께 제공하고 <a href="../../notices/">제3자 고지 사항</a> 내용을 그대로 유지하세요. 시장 데이터에는 각 제공업체의 이용 약관이 적용됩니다.

차트에는 <a href="https://www.tradingview.com/lightweight-charts/">Lightweight Charts™ by TradingView</a> 라이브러리가 사용됩니다. XA Charts는 TradingView와 독립적으로 운영됩니다.

<a name="languages"></a>

## 74 언어

<p align="center" dir="ltr"><a href="af.md" lang="af" dir="auto">Afrikaans</a> · <a href="az.md" lang="az" dir="auto">Azərbaycanca</a> · <a href="id.md" lang="id" dir="auto">Bahasa Indonesia</a> · <a href="ms.md" lang="ms" dir="auto">Bahasa Melayu</a> · <a href="bs.md" lang="bs" dir="auto">Bosanski</a> · <a href="ca.md" lang="ca" dir="auto">Català</a> · <a href="cs.md" lang="cs" dir="auto">Čeština</a> · <a href="da.md" lang="da" dir="auto">Dansk</a> · <a href="de.md" lang="de" dir="auto">Deutsch</a> · <a href="et.md" lang="et" dir="auto">Eesti</a></p>

<p align="center" dir="ltr"><a href="../../README.md" lang="en" dir="auto">English</a> · <a href="es.md" lang="es" dir="auto">Español</a> · <a href="eu.md" lang="eu" dir="auto">Euskara</a> · <a href="fil.md" lang="fil" dir="auto">Filipino</a> · <a href="fr.md" lang="fr" dir="auto">Français</a> · <a href="ga.md" lang="ga" dir="auto">Gaeilge</a> · <a href="ha.md" lang="ha" dir="auto">Hausa</a> · <a href="hr.md" lang="hr" dir="auto">Hrvatski</a> · <a href="ig.md" lang="ig" dir="auto">Igbo</a> · <a href="is.md" lang="is" dir="auto">Íslenska</a></p>

<p align="center" dir="ltr"><a href="it.md" lang="it" dir="auto">Italiano</a> · <a href="sw.md" lang="sw" dir="auto">Kiswahili</a> · <a href="ku.md" lang="ku" dir="auto">Kurdî</a> · <a href="lv.md" lang="lv" dir="auto">Latviešu</a> · <a href="lt.md" lang="lt" dir="auto">Lietuvių</a> · <a href="hu.md" lang="hu" dir="auto">Magyar</a> · <a href="nl.md" lang="nl" dir="auto">Nederlands</a> · <a href="nb.md" lang="nb" dir="auto">Norsk bokmål</a> · <a href="pl.md" lang="pl" dir="auto">Polski</a> · <a href="pt-BR.md" lang="pt-BR" dir="auto">Português (Brasil)</a></p>

<p align="center" dir="ltr"><a href="pt-PT.md" lang="pt-PT" dir="auto">Português (Portugal)</a> · <a href="ro.md" lang="ro" dir="auto">Română</a> · <a href="sq.md" lang="sq" dir="auto">Shqip</a> · <a href="sk.md" lang="sk" dir="auto">Slovenčina</a> · <a href="sl.md" lang="sl" dir="auto">Slovenščina</a> · <a href="fi.md" lang="fi" dir="auto">Suomi</a> · <a href="sv.md" lang="sv" dir="auto">Svenska</a> · <a href="vi.md" lang="vi" dir="auto">Tiếng Việt</a> · <a href="tr.md" lang="tr" dir="auto">Türkçe</a> · <a href="el.md" lang="el" dir="auto">Ελληνικά</a></p>

<p align="center" dir="ltr"><a href="be.md" lang="be" dir="auto">Беларуская</a> · <a href="bg.md" lang="bg" dir="auto">Български</a> · <a href="mk.md" lang="mk" dir="auto">Македонски</a> · <a href="mn.md" lang="mn" dir="auto">Монгол</a> · <a href="ru.md" lang="ru" dir="auto">Русский</a> · <a href="sr.md" lang="sr" dir="auto">Српски</a> · <a href="uk.md" lang="uk" dir="auto">Українська</a> · <a href="kk.md" lang="kk" dir="auto">Қазақша</a> · <a href="hy.md" lang="hy" dir="auto">Հայերեն</a> · <a href="he.md" lang="he" dir="auto">עברית</a></p>

<p align="center" dir="ltr"><a href="ur.md" lang="ur" dir="auto">اردو</a> · <a href="ar.md" lang="ar" dir="auto">العربية</a> · <a href="fa.md" lang="fa" dir="auto">فارسی</a> · <a href="ps.md" lang="ps" dir="auto">پښتو</a> · <a href="ne.md" lang="ne" dir="auto">नेपाली</a> · <a href="mr.md" lang="mr" dir="auto">मराठी</a> · <a href="hi.md" lang="hi" dir="auto">हिन्दी</a> · <a href="bn.md" lang="bn" dir="auto">বাংলা</a> · <a href="pa.md" lang="pa" dir="auto">ਪੰਜਾਬੀ</a> · <a href="gu.md" lang="gu" dir="auto">ગુજરાતી</a></p>

<p align="center" dir="ltr"><a href="ta.md" lang="ta" dir="auto">தமிழ்</a> · <a href="te.md" lang="te" dir="auto">తెలుగు</a> · <a href="kn.md" lang="kn" dir="auto">ಕನ್ನಡ</a> · <a href="ml.md" lang="ml" dir="auto">മലയാളം</a> · <a href="th.md" lang="th" dir="auto">ไทย</a> · <a href="lo.md" lang="lo" dir="auto">ລາວ</a> · <a href="my.md" lang="my" dir="auto">မြန်မာ</a> · <a href="ka.md" lang="ka" dir="auto">ქართული</a> · <a href="ko.md" lang="ko" dir="auto">한국어</a> · <a href="am.md" lang="am" dir="auto">አማርኛ</a></p>

<p align="center" dir="ltr"><a href="km.md" lang="km" dir="auto">ខ្មែរ</a> · <a href="ja.md" lang="ja" dir="auto">日本語</a> · <a href="zh-Hans.md" lang="zh-Hans" dir="auto">简体中文</a> · <a href="zh-Hant.md" lang="zh-Hant" dir="auto">繁體中文</a></p>
