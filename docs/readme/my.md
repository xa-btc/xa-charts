<h1 align="center"><img src="../../src/public/xa.png" alt="" width="42" height="42" align="absmiddle"> XA Charts</h1>

<p align="center"><strong>Windows အတွက် အခမဲ့ ခရစ်ပတိုဈေးနှုန်းဇယားများနှင့် ဈေးနှုန်းသတိပေးချက်များ</strong><br>အရောင်းအဝယ်ပလက်ဖောင်းအသီးသီးမှ လက်ရှိဈေးနှုန်းများကို နှိုင်းယှဉ်ပါ။ ဇယားလေးခုကို ဘေးချင်းယှဉ်လေ့လာပြီး ဘရောက်ဇာတဘ်ကို ပိတ်လိုက်သည့်တိုင် ဆက်လက်အလုပ်လုပ်မည့် သတိပေးချက်များကို သတ်မှတ်ပါ။</p>

<p align="center"><a href="#market-data"><kbd>API သော့ လိုအပ်ပါသလား · မလိုပါ</kbd></a> &nbsp; <a href="#market-data"><kbd>အရောင်းအဝယ်ပလက်ဖောင်းတွင် မှတ်ပုံတင်ရန် လိုပါသလား · မလိုပါ</kbd></a> &nbsp; <a href="#market-data"><kbd>အက်ပ်အသုံးပြုမှုဒေတာ ပေးပို့ခြင်း · မရှိပါ</kbd></a> &nbsp; <a href="#license"><kbd>ကုန်ကျစရိတ် · အခမဲ့</kbd></a></p>

<p align="center"><a href="https://xacharts.com/">xacharts.com</a> · <a href="https://github.com/xa-btc/xa-charts/releases/latest"><kbd>↓ Windows x64 အတွက် ဒေါင်းလုဒ်များ</kbd></a> · <a href="#get-started">ထည့်သွင်းပြင်ဆင်ခြင်း</a> · <a href="#build-the-four-chart-view">အဆင့်ဆင့်လမ်းညွှန်</a> · <a href="#set-a-price-alert">ဈေးနှုန်းသတိပေးချက်များ</a> · <a href="#known-issues">သိရှိထားသော ပြဿနာများ</a> · <a href="#build-from-source">မူရင်းကုဒ်မှ အက်ပ်တည်ဆောက်ခြင်း</a> · <a href="../../CHANGELOG.md">ပြောင်းလဲမှုမှတ်တမ်း</a> · <a href="#languages">74 ဘာသာစကားများ</a> · <a href="../../README.md">English</a></p>

<p align="center"><a href="../../docs/workspace.png"><img src="../../docs/workspace.png" alt="Coinbase စောင့်ကြည့်စာရင်းဘေးရှိ BTC၊ ETH၊ SOL နှင့် HYPE တို့၏ တစ်နာရီစီအလိုက် ဖော်ပြထားသော ဖယောင်းတိုင်ဇယားလေးခု"></a></p>

<p align="center"><em>စခရင်ရှော့တွင် ညွှန်းကိန်း ၂,၅၁၉ ခုပါသော ကိုယ်ပိုင်စုစည်းမှုကို ပြထားသည်။ Windows ပက်ကေ့ချ်တွင် <a href="../../Indicators/XA/">XA ညွှန်းကိန်း ၆၉ ခု</a> ပါဝင်သည်။</em></p>

## ထပ်မံစမ်းသပ်ကြည့်နိုင်သည့် နည်းလမ်းများ

| ဇယား | အညွှန်းကိန်းများ | ဈေးကွက်များ |
| :--- | :--- | :--- |
| စာတမ်းအစီအစဉ်များ (57) · 1×1 – 8×8 | <a href="../../Indicators/XA/">XA ညွှန်းကိန်း ၆၉ ခု</a> | ဈေးကွက်များကို နှိုင်းယှဉ်ပါ |
| ပုံများ | ပမာဏဖြန့်ဝေပုံ | ဈေးနှုန်း အကြောင်းကြားချက်များ |
| ပြန်လည်ကူးယူခြင်း | Pine တည်းဖြတ်ကိရိယာ | Paper ကုန်သွယ်ရေး |

- တူညီသော ပိုင်ဆိုင်မှုတစ်မျိုး၏ ဈေးနှုန်းကို အရောင်းအဝယ်ပလက်ဖောင်းအသီးသီးတွင် စစ်ဆေးရန် USD ဖြင့်ပြသည့် ဇယားတွင် <strong>ဈေးကွက်များကို နှိုင်းယှဉ်ပါ</strong> ကို ရွေးပါ။
- <strong>အညွှန်းကိန်းများ</strong> မှ Bollinger Bands ကို ထည့်ပါ သို့မဟုတ် <strong>Pine တည်းဖြတ်ကိရိယာ</strong> တွင် စခရစ်တစ်ခုကို စစ်ဆေးပါ။ Pine နှင့် တွဲဖက်အလုပ်လုပ်နိုင်မှုသည် စခရစ်တစ်ခုနှင့်တစ်ခု ကွာခြားသည်။
- ဘရောက်ဇာတွင် <strong>Paper ကုန်သွယ်ရေး</strong> ကို သုံး၍ လေ့ကျင့်ပါ။ လေ့ကျင့်ရန် တင်သည့် အမှာစာများကို ပွဲစားထံ လုံးဝမပို့ပါ။

<strong>ကူးယူပါ .pine</strong> → <strong>Indicators/</strong> → <strong>အညွှန်းကိန်းများ</strong> → <strong>အသစ်အဆန်းဆန်ခြင်း</strong>

<a name="get-started"></a>

## Windows x64 တွင် စတင်အသုံးပြုခြင်း

<a href="https://github.com/xa-btc/xa-charts/releases/latest">Windows အတွက် ဒေါင်းလုဒ်များ</a> တွင် ရနိုင်ပါက ထည့်သွင်းရန်ဖိုင် သို့မဟုတ် ထည့်သွင်းစရာမလိုဘဲ သုံးနိုင်သည့် ZIP ဖိုင်ကို ရွေးပါ။ သို့မဟုတ် <a href="#build-from-source">မူရင်းကုဒ်မှ အက်ပ်ကို တည်ဆောက်နိုင်သည်</a>။ Windows ပက်ကေ့ချ်များတွင် ဒစ်ဂျစ်တယ်လက်မှတ် မပါပါ။ ဖိုင်မဖွင့်မီ <code>SHA256SUMS.txt</code> နှင့် တိုက်စစ်ပါ။

Windows အတွက် ပက်ကေ့ချ်နှစ်ခုစလုံးတွင် Node.js ပါဝင်သဖြင့် သီးခြားထည့်သွင်းရန် မလိုပါ။

1. ထည့်သွင်းရန်ဖိုင်ကို ဖွင့်ပါ သို့မဟုတ် ZIP ဖိုင်ကို သင်ရေးသားခွင့်ရှိသည့် ဖိုင်တွဲတစ်ခုထဲသို့ ဖြည်ပါ။ <code>XA Charts.exe</code> ကို ၎င်းအတွက် လိုအပ်သော အခြားဖိုင်များနှင့်အတူ ထားပါ။
2. <code>XA Charts.exe</code> ကို တစ်ကြိမ်ဖွင့်ပါ။ <strong>ဒေတာအရင်းအမြစ်များ</strong> ကို စစ်ဆေးပြီး ဘရောက်ဇာ အလိုအလျောက် မပွင့်ပါက <strong>Chart ကိုဖွင့်ပါ</strong> ကို ရွေးပါ။ စက်တွင်း ပုံသေပေါ့တ်မှာ <code>4337</code> ဖြစ်သည်။
3. <strong>စောင့်ကြည့်စာရင်း</strong> ကိုဖွင့်ပြီး အရောင်းအဝယ်ပလက်ဖောင်းနှင့် အရောင်းအဝယ်အတွဲကို ရွေးပါ။ ဥပမာ Coinbase ရှိ <code>BTC-USD</code> ကို ရွေးနိုင်သည်။

XA Charts ကို သုံးနေပြီးသားလား။ ဖိုင်တစ်ခုခုကို အစားမထိုးမီ <a href="../../packaging/README.md#upgrade-a-workspace">သင့်အလုပ်နေရာကို အရန်ကူးထားပါ</a>။

<a name="build-the-four-chart-view"></a>

## ပုံပါဇယားလေးခုအတိုင်း ပြန်လည်စီစဉ်ခြင်း

Bitcoin ဈေးနှုန်းက Ether ထက် အရင်ပြောင်းခဲ့သလား။ ဘယ်ဈေးနှုန်းက အရင်ပြောင်းခဲ့သလဲဆိုတာ သိရအောင် ဇယားနှစ်ခုရဲ့ ဖယောင်းတိုင်တွေကို အချိန်အလိုက် ညှိကြည့်ပါ။

1. <strong>ဇယားအပြင်အဆင်</strong> တွင် <code>2×2</code> ကို ရွေးပါ။ ဇယားလေးခုလုံးကို အုပ်စုတစ်ခုတည်းတွင် ထားပါ။
2. <strong>အပြင်အဆင်အတွင်း တစ်ပြေးညီညှိရန်</strong> အောက်တွင် <strong>အချိန်ကာလ</strong>၊ <strong>ရက်စွဲ အကန့်အသတ်</strong> နှင့် <strong>ကြက်ခြေခတ်ညွှန်တံ</strong> ကို ဖွင့်ပါ။ ဇယားတစ်ခုစီတွင် သက်ဆိုင်ရာ အရောင်းအဝယ်အတွဲကို ဆက်ထားရန် <strong>သင်္ကေတ</strong> ကို ပိတ်ထားပါ။
3. ဇယားတစ်ခုစီကို အလှည့်ကျ ရွေးပြီး Coinbase စောင့်ကြည့်စာရင်းမှ <code>BTC-USD</code>၊ <code>ETH-USD</code>၊ <code>SOL-USD</code> နှင့် <code>HYPE-USD</code> ကို အစဉ်လိုက် ရွေးပါ။ ရရှိနိုင်သည့် အခြားအတွဲတစ်ခုခုဖြင့် အစားထိုးနိုင်သည်။
4. <code>1h</code> ကို ရွေးပြီး ဇယားလေးခုလုံးတွင် တူညီသည့်အချိန်မှ ဈေးနှုန်းများကို နှိုင်းယှဉ်ရန် ကြက်ခြေခတ်ပုံ ညွှန်တံကို ရွှေ့ပါ။ ပုံအဖြစ် သိမ်းရန် <strong>ပုံရိပ်ယူပါ</strong> → <strong>စီမံကိန်း PNG သည် သိမ်းဆည်းပါ</strong> ကို ရွေးပါ။

အချိန်ပိုင်းခြားမှုက ဖယောင်းတိုင်ကြာချိန်ကို တူညီစေသည်။ ရက်စွဲအပိုင်းအခြားက အချဲ့အချုံ့ကို တူညီစေသည်။

<a name="set-a-price-alert"></a>

### ဈေးနှုန်းသတိပေးချက် သတ်မှတ်ခြင်း

1. လက်ရှိအသုံးပြုနေသည့် ဇယားတွင် <strong>+ သတိပေးချက်</strong> ကို ရွေးပါ။ <strong>အခြေအနေ</strong> ကို <strong>ဈေးနှုန်း သတ်မှတ်အဆင့်ကို ဖြတ်သည်</strong> ဟု သတ်မှတ်ပြီး ဈေးနှုန်းတစ်ခု ထည့်ပါ။ ထို့နောက် <strong>ပို့ဆောင်မှု</strong> ကို <strong>အကြံပြုချက် ဖတ်ရှုခြင်းသာ</strong> ဟု သတ်မှတ်ပါ။
2. <strong>Alert ဖန်တီးပါ</strong> ကို ရွေးပါ။ ဈေးနှုန်းက သင်သတ်မှတ်ထားသည့် အဆင့်ကို ဖြတ်ကျော်သည့်အခါ <strong>သတိပေးမှတ်တမ်း</strong> တွင် ကြည့်ပါ။

ဒက်စ်တော့အက်ပ်ကို ဖွင့်ထားပြီး ကွန်ပျူတာကို အိပ်စက်မုဒ်သို့ မဝင်စေပါနှင့်။ အသံမြည်ရန်နှင့် အသိပေးဝင်းဒိုးများ ပေါ်လာရန် ဘရောက်ဇာတဘ်ကို ဖွင့်ထားရမည်။ ဒေတာရယူမှု ပြတ်တောက်ပါက သတိပေးချက်မှတ်တမ်းတွင် အချို့အချက်အလက်များ ကျန်ခဲ့နိုင်သည်။

<a name="market-data"></a>

## ဈေးကွက်ဒေတာနှင့် ကိုယ်ရေးအချက်အလက် လုံခြုံမှု

အချိန်နှင့်တစ်ပြေးညီ ပြသသောဇယားများသည် အရောင်းအဝယ်ပလက်ဖောင်းများ၏ အများသုံး API များကို အသုံးပြုသည်။ အကောင့် သို့မဟုတ် API သော့ မရှိဘဲ ဈေးနှုန်းများကို စောင့်ကြည့်နိုင်သည်။ ချိတ်ဆက်ခွင့်ပြုမည့် ဒေတာရင်းမြစ်များကို <strong>ဒေတာအရင်းအမြစ်များ</strong> တွင် ရွေးပါ။

XA Charts သည် အသုံးပြုမှုဆိုင်ရာ ခွဲခြမ်းစိတ်ဖြာချက်များကို ပေးပို့ခြင်းမရှိပါ။ ဒေတာပံ့ပိုးသူများက ဈေးကွက်ဒေတာ တောင်းခံမှုများကို မြင်နိုင်သည်။ သင်ရွေးချယ်ချိတ်ဆက်သည့် အပိုဝန်ဆောင်မှုများသည် အကောင့်ဝင်ရန် အချက်အလက်များ လိုအပ်နိုင်ပြီး သင်ရွေးထားသည့် နေရာများသို့ သတိပေးချက်များ ပေးပို့နိုင်သည်။

<a name="known-issues"></a>

## သိရှိထားသော ပြဿနာများ

အချို့ ငွေလဲဈေးကွက်များက IP လိပ်စာ၏နိုင်ငံအလိုက် ပိတ်ပင်နိုင်သည်။ ဝန်ဆောင်မှုလည်း ပြတ်တောက်နိုင်သည်။ ဒေသဥပဒေနှင့် ဈေးကွက်စည်းကမ်းများက ခွင့်ပြုမှသာ VPN သုံးပါ။

1. <strong>XA Charts.exe</strong> → <strong>ဒေတာအရင်းအမြစ်များ</strong> · <strong>◉ စနစ် အခြေအနေ</strong> → <strong>ဒေတာအရင်းအမြစ်များ</strong>
2. <strong>ဈေးကွက်များ</strong> → <strong>ဆိုက် သို့မဟုတ် ဒေတာစီးကြောင်း ရှာရန်</strong> → `Coinbase`
3. အိတ်ချိန်း → **ပိတ်ရန်**

ပိတ်ထားသော ရင်းမြစ်မှ ဒေတာကို ဇယားများနှင့် သတိပေးချက်များက မရရှိတော့ပါ။ ↩ ဒေတာအရင်းအမြစ်များ → အကွာအဝေး → အိတ်ချိန်း → **ဖွင့်ရန်**

အစောပိုင်းဗားရှင်းဖြစ်၍ မပြင်ရသေးသော သို့မဟုတ် မတွေ့ရသေးသော အမှားများ ရှိနိုင်သည်။

<a name="build-from-source"></a>

## မူရင်းကုဒ်မှ အက်ပ်တည်ဆောက်ခြင်း

Windows x64 တွင် လက်ရှိလည်ပတ်နေသည့် အက်ပ်များနှင့် သီးခြားထားသော မပြင်ဆင်ရသေးသည့် မူရင်းကုဒ်မိတ္တူအသစ်ကို သုံးပါ။ npm ပါသော Node.js 26.15.1+၊ Python 3.12+၊ MSVC နှင့်အတူ Rust ၏ တည်ငြိမ်သောဗားရှင်း၊ C++ နှင့် Windows SDK ပါသော Visual Studio Build Tools တို့ကို ထည့်သွင်းပါ။ ပရောဂျက်ဖိုင်တွဲမှ PowerShell တွင် အောက်ပါအမိန့်များကို လုပ်ဆောင်ပါ။

```powershell
npm ci
npm test
python -B scripts/build.py --no-pause
& '.\XA Charts.exe'
```

<a href="../../scripts/build.py">အက်ပ်တည်ဆောက်သည့် စခရစ်</a> သည် အက်ပ်ကို ဖွင့်ရန်သုံးသည့်ဖိုင်ကို အစားမထိုးမီ လိုအပ်သော ဆော့ဖ်ဝဲအစိတ်အပိုင်းများ၊ စနစ်ဗိသုကာနှင့် ဗားရှင်းကို စစ်ဆေးသည်။ သတ်မှတ်ထားသည့် ဗားရှင်းအတိုင်း လိုအပ်သော Rust အစိတ်အပိုင်းများကို ကက်ရှ်တွင် သိမ်းထားပြီးပါက <code>--offline</code> ကို ထည့်ပါ။

ဖယောင်းတိုင်တစ်ခု ဖြစ်ပေါ်နေစဉ် Pine ဖြင့် တွက်ချက်ရန် <code>npm run setup:intrabar</code> က နောက်ကွယ်တွင် အလုပ်လုပ်သည့် ပရိုဂရမ်အတွက် လိုအပ်သော runtime ကို စစ်ဆေးပြီး လိုအပ်ပါက အတည်ပြုစစ်ဆေးထားသော မိတ္တူကို ဒေါင်းလုဒ်လုပ်သည်။ <a href="../../packaging/README.md">Windows ပက်ကေ့ချ်များ</a> တွင် ၎င်းပါဝင်ပြီးဖြစ်သည်။

## သင့်အလုပ်နေရာကို ကာကွယ်ခြင်း

ဘရောက်ဇာရှိ ဇယားအပြင်အဆင်များကို ထုတ်ယူပြီး ဒက်စ်တော့အက်ပ်ကို ပိတ်ပါ။ ထို့နောက် <code>data/</code> နှင့် <code>Indicators/</code> ကို အတူတူ အရန်ကူးပါ။ ပြန်လည်ရယူသည့်အခါ မူလဘရောက်ဇာပရိုဖိုင်၊ ဟို့စ်အမည်နှင့် ပေါ့တ်တို့ကိုပင် သုံးပါ။ ထည့်သွင်းစရာမလိုသည့် ဗားရှင်းကလည်း ဘရောက်ဇာ၏ ဒေတာသိမ်းဆည်းရာနေရာကို အသုံးပြုသည်။

ချို့ယွင်းချက်ကို အစီရင်ခံရာတွင် ဗားရှင်း၊ ရနိုင်ပါက <code>buildId</code>၊ ပြဿနာကို ထပ်မံဖြစ်ပေါ်စေသည့် အဆင့်များ၊ မျှော်မှန်းထားသည့်ရလဒ်နှင့် တကယ်ရရှိသည့်ရလဒ်ကို ဖော်ပြပါ။ စခရင်ရှော့များနှင့် မှတ်တမ်းများမှ ကိုယ်ရေးအချက်အလက်များ၊ တိုကင်များနှင့် စခရစ်များကို ဖယ်ရှားပါ။ ဒေတာဘေ့စ် သို့မဟုတ် အက်ပ်ထည့်သွင်းထားသည့် ဖိုင်တွဲကို လုံးဝမတွဲပို့ပါနှင့်။

<a name="license"></a>

## လိုင်စင်နှင့် ကျေးဇူးတင်အသိအမှတ်ပြုမှု

XA Charts ကို <a href="../../LICENSE">AGPL-3.0-or-later</a> အရ လိုင်စင်ပေးထားသည်။ ဘိုင်နရီဖိုင်များကို သက်ဆိုင်ရာ မူရင်းကုဒ်နှင့်အတူ ဖြန့်ဝေပြီး <a href="../../notices/">ပြင်ပအဖွဲ့အစည်းများ၏ အသိပေးချက်များ</a> ကို ထိန်းသိမ်းထားပါ။ ပံ့ပိုးသူတစ်ဦးစီ၏ ဈေးကွက်ဒေတာအတွက် ထိုပံ့ပိုးသူ၏ စည်းကမ်းချက်များ အကျုံးဝင်သည်။

ဇယားများသည် <a href="https://www.tradingview.com/lightweight-charts/">Lightweight Charts™ by TradingView</a> ကို အသုံးပြုသည်။ XA Charts သည် TradingView နှင့် အမှီအခိုကင်းစွာ ရပ်တည်သည်။

<a name="languages"></a>

## 74 ဘာသာစကားများ

<p align="center" dir="ltr"><a href="af.md" lang="af" dir="auto">Afrikaans</a> · <a href="az.md" lang="az" dir="auto">Azərbaycanca</a> · <a href="id.md" lang="id" dir="auto">Bahasa Indonesia</a> · <a href="ms.md" lang="ms" dir="auto">Bahasa Melayu</a> · <a href="bs.md" lang="bs" dir="auto">Bosanski</a> · <a href="ca.md" lang="ca" dir="auto">Català</a> · <a href="cs.md" lang="cs" dir="auto">Čeština</a> · <a href="da.md" lang="da" dir="auto">Dansk</a> · <a href="de.md" lang="de" dir="auto">Deutsch</a> · <a href="et.md" lang="et" dir="auto">Eesti</a></p>

<p align="center" dir="ltr"><a href="../../README.md" lang="en" dir="auto">English</a> · <a href="es.md" lang="es" dir="auto">Español</a> · <a href="eu.md" lang="eu" dir="auto">Euskara</a> · <a href="fil.md" lang="fil" dir="auto">Filipino</a> · <a href="fr.md" lang="fr" dir="auto">Français</a> · <a href="ga.md" lang="ga" dir="auto">Gaeilge</a> · <a href="ha.md" lang="ha" dir="auto">Hausa</a> · <a href="hr.md" lang="hr" dir="auto">Hrvatski</a> · <a href="ig.md" lang="ig" dir="auto">Igbo</a> · <a href="is.md" lang="is" dir="auto">Íslenska</a></p>

<p align="center" dir="ltr"><a href="it.md" lang="it" dir="auto">Italiano</a> · <a href="sw.md" lang="sw" dir="auto">Kiswahili</a> · <a href="ku.md" lang="ku" dir="auto">Kurdî</a> · <a href="lv.md" lang="lv" dir="auto">Latviešu</a> · <a href="lt.md" lang="lt" dir="auto">Lietuvių</a> · <a href="hu.md" lang="hu" dir="auto">Magyar</a> · <a href="nl.md" lang="nl" dir="auto">Nederlands</a> · <a href="nb.md" lang="nb" dir="auto">Norsk bokmål</a> · <a href="pl.md" lang="pl" dir="auto">Polski</a> · <a href="pt-BR.md" lang="pt-BR" dir="auto">Português (Brasil)</a></p>

<p align="center" dir="ltr"><a href="pt-PT.md" lang="pt-PT" dir="auto">Português (Portugal)</a> · <a href="ro.md" lang="ro" dir="auto">Română</a> · <a href="sq.md" lang="sq" dir="auto">Shqip</a> · <a href="sk.md" lang="sk" dir="auto">Slovenčina</a> · <a href="sl.md" lang="sl" dir="auto">Slovenščina</a> · <a href="fi.md" lang="fi" dir="auto">Suomi</a> · <a href="sv.md" lang="sv" dir="auto">Svenska</a> · <a href="vi.md" lang="vi" dir="auto">Tiếng Việt</a> · <a href="tr.md" lang="tr" dir="auto">Türkçe</a> · <a href="el.md" lang="el" dir="auto">Ελληνικά</a></p>

<p align="center" dir="ltr"><a href="be.md" lang="be" dir="auto">Беларуская</a> · <a href="bg.md" lang="bg" dir="auto">Български</a> · <a href="mk.md" lang="mk" dir="auto">Македонски</a> · <a href="mn.md" lang="mn" dir="auto">Монгол</a> · <a href="ru.md" lang="ru" dir="auto">Русский</a> · <a href="sr.md" lang="sr" dir="auto">Српски</a> · <a href="uk.md" lang="uk" dir="auto">Українська</a> · <a href="kk.md" lang="kk" dir="auto">Қазақша</a> · <a href="hy.md" lang="hy" dir="auto">Հայերեն</a> · <a href="he.md" lang="he" dir="auto">עברית</a></p>

<p align="center" dir="ltr"><a href="ur.md" lang="ur" dir="auto">اردو</a> · <a href="ar.md" lang="ar" dir="auto">العربية</a> · <a href="fa.md" lang="fa" dir="auto">فارسی</a> · <a href="ps.md" lang="ps" dir="auto">پښتو</a> · <a href="ne.md" lang="ne" dir="auto">नेपाली</a> · <a href="mr.md" lang="mr" dir="auto">मराठी</a> · <a href="hi.md" lang="hi" dir="auto">हिन्दी</a> · <a href="bn.md" lang="bn" dir="auto">বাংলা</a> · <a href="pa.md" lang="pa" dir="auto">ਪੰਜਾਬੀ</a> · <a href="gu.md" lang="gu" dir="auto">ગુજરાતી</a></p>

<p align="center" dir="ltr"><a href="ta.md" lang="ta" dir="auto">தமிழ்</a> · <a href="te.md" lang="te" dir="auto">తెలుగు</a> · <a href="kn.md" lang="kn" dir="auto">ಕನ್ನಡ</a> · <a href="ml.md" lang="ml" dir="auto">മലയാളം</a> · <a href="th.md" lang="th" dir="auto">ไทย</a> · <a href="lo.md" lang="lo" dir="auto">ລາວ</a> · <a href="my.md" lang="my" dir="auto">မြန်မာ</a> · <a href="ka.md" lang="ka" dir="auto">ქართული</a> · <a href="ko.md" lang="ko" dir="auto">한국어</a> · <a href="am.md" lang="am" dir="auto">አማርኛ</a></p>

<p align="center" dir="ltr"><a href="km.md" lang="km" dir="auto">ខ្មែរ</a> · <a href="ja.md" lang="ja" dir="auto">日本語</a> · <a href="zh-Hans.md" lang="zh-Hans" dir="auto">简体中文</a> · <a href="zh-Hant.md" lang="zh-Hant" dir="auto">繁體中文</a></p>
