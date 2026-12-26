<h1 align="center"><img src="../../src/public/xa.png" alt="" width="42" height="42" align="absmiddle"> XA Charts</h1>

<p align="center"><strong>Windows-നായി സൗജന്യ ക്രിപ്റ്റോ ചാർട്ടുകളും വില അറിയിപ്പുകളും</strong><br>വിവിധ എക്സ്ചേഞ്ചുകളിലെ തത്സമയ വിലകൾ താരതമ്യം ചെയ്യൂ, നാല് ചാർട്ടുകൾ അടുത്തടുത്തായി വെച്ച് പഠിക്കൂ, ബ്രൗസർ ടാബ് അടച്ച ശേഷവും പ്രവർത്തിക്കുന്ന വില അറിയിപ്പുകൾ സജ്ജമാക്കൂ.</p>

<p align="center"><a href="#market-data"><kbd>API കീകൾ വേണോ? · ഇല്ല</kbd></a> &nbsp; <a href="#market-data"><kbd>എക്സ്ചേഞ്ചിൽ രജിസ്ട്രേഷൻ വേണോ? · ഇല്ല</kbd></a> &nbsp; <a href="#market-data"><kbd>ആപ്പിലെ ടെലിമെട്രി · ഒന്നുമില്ല</kbd></a> &nbsp; <a href="#license"><kbd>ചെലവ് · സൗജന്യം</kbd></a></p>

<p align="center"><a href="https://xacharts.com/">xacharts.com</a> · <a href="https://github.com/xa-btc/xa-charts/releases/latest"><kbd>↓ Windows x64 ഡൗൺലോഡുകൾ</kbd></a> · <a href="#get-started">സജ്ജീകരണം</a> · <a href="#build-the-four-chart-view">ഘട്ടം ഘട്ടമായുള്ള മാർഗനിർദേശം</a> · <a href="#set-a-price-alert">വില അറിയിപ്പുകൾ</a> · <a href="#known-issues">അറിയാവുന്ന പ്രശ്നങ്ങൾ</a> · <a href="#build-from-source">സോഴ്‌സ് കോഡിൽ നിന്ന് ബിൽഡ് ചെയ്യുക</a> · <a href="../../CHANGELOG.md">മാറ്റങ്ങളുടെ പട്ടിക</a> · <a href="#languages">74 ഭാഷകൾ</a> · <a href="../../README.md">English</a></p>

<p align="center"><a href="../../docs/workspace.png"><img src="../../docs/workspace.png" alt="Coinbase വാച്ച്‌ലിസ്റ്റിന് അരികിൽ BTC, ETH, SOL, HYPE എന്നിവയുടെ ഒരു മണിക്കൂർ ഇടവേളയുള്ള നാല് കാൻഡിൽസ്റ്റിക്ക് ചാർട്ടുകൾ"></a></p>

<p align="center"><em>സ്ക്രീൻഷോട്ടിൽ 2,519 സൂചകങ്ങളുള്ള ഒരു വ്യക്തിഗത ശേഖരമാണ് കാണുന്നത്. Windows പാക്കേജിൽ <a href="../../Indicators/XA/">69 XA സൂചകങ്ങൾ</a> ഉൾപ്പെടുന്നു.</em></p>

## കൂടുതൽ സൗകര്യങ്ങൾ പരിചയപ്പെടാം

| ചാർട്ട് | സൂചകങ്ങൾ | മാർക്കറ്റ് |
| :--- | :--- | :--- |
| ചാർട്ട് ലേഓട്ടുകൾ (57) · 1×1 – 8×8 | <a href="../../Indicators/XA/">69 XA സൂചകങ്ങൾ</a> | തുകകളെ താരതമ്യം ചെയ്യുക |
| വരച്ചിട്ടുകൾ | വോളിയം പ്രൊഫൈൽ | വില അലേർട്ടുകൾ |
| റിപ്ലേ | Pine എഡിറ്റർ | പേപ്പർ ട്രേഡിംഗ് |

- വിവിധ എക്സ്ചേഞ്ചുകളിൽ ഒരേ ആസ്തിയുടെ വില പരിശോധിക്കാൻ USD ചാർട്ടിൽ <strong>തുകകളെ താരതമ്യം ചെയ്യുക</strong> തിരഞ്ഞെടുക്കുക.
- <strong>സൂചകങ്ങൾ</strong> വിഭാഗത്തിൽ നിന്ന് ബോളിഞ്ചർ ബാൻഡുകൾ ചേർക്കുക അല്ലെങ്കിൽ <strong>Pine എഡിറ്റർ</strong> തുറന്ന് ഒരു സ്ക്രിപ്റ്റ് പരിശോധിക്കുക. Pine പിന്തുണ സ്ക്രിപ്റ്റിനനുസരിച്ച് വ്യത്യാസപ്പെടും.
- ബ്രൗസറിൽ <strong>പേപ്പർ ട്രേഡിംഗ്</strong> ഉപയോഗിച്ച് പരിശീലിക്കുക. പരിശീലനത്തിനുള്ള ഓർഡറുകൾ ഒരിക്കലും ബ്രോക്കർക്ക് അയയ്ക്കില്ല.

<strong>കോപ്പി ചെയ്യുക .pine</strong> → <strong>Indicators/</strong> → <strong>സൂചകങ്ങൾ</strong> → <strong>പുനഃപ്രവർത്തനം</strong>

<a name="get-started"></a>

## Windows x64-ൽ തുടങ്ങാം

<a href="https://github.com/xa-btc/xa-charts/releases/latest">Windows ഡൗൺലോഡുകൾ</a> പേജിൽ ലഭ്യമാണെങ്കിൽ ഇൻസ്റ്റാളറോ പോർട്ടബിൾ ZIP ഫയലോ തിരഞ്ഞെടുക്കുക. അല്ലെങ്കിൽ <a href="#build-from-source">സോഴ്‌സ് കോഡിൽ നിന്ന് ബിൽഡ് ചെയ്യുക</a>. Windows പാക്കേജുകൾക്ക് ഡിജിറ്റൽ ഒപ്പില്ല. ഫയൽ തുറക്കുന്നതിന് മുമ്പ് അതിന്റെ ചെക്ക്സം <code>SHA256SUMS.txt</code> പട്ടികയുമായി ഒത്തുനോക്കുക.

Windows-നുള്ള രണ്ട് പാക്കേജുകളിലും Node.js ഉൾപ്പെടുത്തിയിട്ടുണ്ട്. ഇത് പ്രത്യേകം ഇൻസ്റ്റാൾ ചെയ്യേണ്ടതില്ല.

1. ഇൻസ്റ്റാളർ പ്രവർത്തിപ്പിക്കുക അല്ലെങ്കിൽ ഫയലുകൾ എഴുതാൻ അനുമതിയുള്ള ഒരു ഫോൾഡറിലേക്ക് ZIP എക്സ്ട്രാക്റ്റ് ചെയ്യുക. <code>XA Charts.exe</code> ഫയലും അതിനാവശ്യമായ അനുബന്ധ ഫയലുകളും ഒരുമിച്ച് സൂക്ഷിക്കുക.
2. <code>XA Charts.exe</code> ഒരിക്കൽ പ്രവർത്തിപ്പിക്കുക. <strong>ഡേറ്റാ സോഴ്സുകൾ</strong> പരിശോധിക്കുക. ബ്രൗസർ തനിയെ തുറക്കുന്നില്ലെങ്കിൽ <strong>ചാർട്ട് ഓപ്പൻ ചെയ്യുക</strong> തിരഞ്ഞെടുക്കുക. ഡിഫോൾട്ട് ലോക്കൽ പോർട്ട് <code>4337</code> ആണ്.
3. <strong>നിരീക്ഷണ പട്ടിക</strong> തുറന്ന് ഒരു എക്സ്ചേഞ്ചും ട്രേഡിങ് ജോഡിയും തിരഞ്ഞെടുക്കുക. ഉദാഹരണത്തിന് Coinbase-ലെ <code>BTC-USD</code> തിരഞ്ഞെടുക്കാം.

ഇതിനകം XA Charts ഉപയോഗിക്കുന്നുണ്ടോ? ഏതെങ്കിലും ഫയൽ മാറ്റിവയ്ക്കുന്നതിന് മുമ്പ് <a href="../../packaging/README.md#upgrade-a-workspace">നിങ്ങളുടെ വർക്ക്‌സ്‌പേസ് ബാക്കപ്പ് ചെയ്യുക</a>.

<a name="build-the-four-chart-view"></a>

## നാല് ചാർട്ടുകളുള്ള കാഴ്ച പുനഃസൃഷ്ടിക്കുക

ഈഥറിന് മുമ്പാണോ ബിറ്റ്കോയിന്റെ വില മാറിയത്? ആദ്യം ഏത് വിലയാണ് മാറിയതെന്ന് അറിയാൻ രണ്ടിന്റെയും കാൻഡിലുകൾ ഒരേ സമയക്രമത്തിൽ നിരത്തുക.

1. <strong>ചാർട്ട് ലേഓട്ട്</strong> വിഭാഗത്തിൽ <code>2×2</code> തിരഞ്ഞെടുക്കുക. നാല് ചാർട്ടുകളും ഒരേ ഗ്രൂപ്പിൽ നിലനിർത്തുക.
2. <strong>ലേഓട്ടിലെ സിങ്ക്</strong> എന്നതിന് കീഴിൽ <strong>സമയപരിധി</strong>, <strong>തീയതി പരിധി</strong>, <strong>ക്രോസ്ഹെയർ</strong> എന്നിവ പ്രവർത്തനക്ഷമമാക്കുക. ഓരോ ചാർട്ടിലും അതിന്റേതായ ജോഡി നിലനിർത്താൻ <strong>സിംബൽ</strong> ഓഫാക്കി വയ്ക്കുക.
3. ഓരോ ചാർട്ടും തിരഞ്ഞെടുത്ത് Coinbase വാച്ച്‌ലിസ്റ്റിൽ നിന്ന് യഥാക്രമം <code>BTC-USD</code>, <code>ETH-USD</code>, <code>SOL-USD</code>, <code>HYPE-USD</code> എന്നിവ തിരഞ്ഞെടുക്കുക. ഇവയ്ക്കു പകരം ലഭ്യമായ ഏത് ജോഡിയും ഉപയോഗിക്കാം.
4. <code>1h</code> തിരഞ്ഞെടുത്ത് ക്രോസ്‌ഹെയർ നീക്കിയാൽ നാല് ചാർട്ടുകളിലും ഒരേ നിമിഷത്തെ വിലകൾ താരതമ്യം ചെയ്യാം. ചിത്രം സൂക്ഷിക്കാൻ <strong>ഒരു ഫോട്ടോ എടുക്കുക</strong> → <strong>റെക്കോർഡ് PNG സേവ് ചെയ്യുക</strong> തിരഞ്ഞെടുക്കുക.

സമയപരിധി കാൻഡിലുകളുടെ ദൈർഘ്യം ഒരേപോലെയാക്കുന്നു. തീയതി പരിധി സൂം നില ഒരേപോലെയാക്കുന്നു.

<a name="set-a-price-alert"></a>

### വില അറിയിപ്പ് സജ്ജമാക്കുക

1. സജീവമായ ചാർട്ടിൽ <strong>+ അലർട്ട്</strong> തിരഞ്ഞെടുക്കുക. <strong>ശരത്ത്</strong> എന്നതിന് <strong>വില പരിധി കടക്കുന്നു</strong> തിരഞ്ഞെടുത്ത് വില നൽകുക. തുടർന്ന് <strong>ഡെലിവറി</strong> എന്നതിന് <strong>അലേർട്ട് ലോഗ് മാത്രം</strong> തിരഞ്ഞെടുക്കുക.
2. <strong>അലർട്ട് സൃഷ്ടിക്കുക</strong> തിരഞ്ഞെടുക്കുക. വില നിങ്ങൾ നിശ്ചയിച്ച പരിധി കടക്കുമ്പോൾ <strong>അറിയിപ്പുകളുടെ രേഖ</strong> പരിശോധിക്കുക.

ഡെസ്ക്ടോപ്പ് ആപ്പ് പ്രവർത്തിപ്പിച്ചുവയ്ക്കുക. കമ്പ്യൂട്ടർ സ്ലീപ്പ് മോഡിലേക്ക് മാറാതെ ശ്രദ്ധിക്കുക. ശബ്ദവും പോപ്പ്-അപ്പുകളും ലഭിക്കാൻ ബ്രൗസർ ടാബ് തുറന്നിരിക്കണം. ഫീഡ് തടസ്സപ്പെട്ടാൽ ചില അറിയിപ്പുകൾ ലോഗിൽ രേഖപ്പെടാതെ പോകാം.

<a name="market-data"></a>

## വിപണി ഡാറ്റയും സ്വകാര്യതയും

തത്സമയ ചാർട്ടുകൾ എക്സ്ചേഞ്ചുകളുടെ പൊതു API-കൾ ഉപയോഗിക്കുന്നു. അക്കൗണ്ടോ API കീയോ ഇല്ലാതെ വിലകൾ നിരീക്ഷിക്കാം. ഏതൊക്കെ ഫീഡുകളിലേക്ക് കണക്റ്റ് ചെയ്യാമെന്ന് <strong>ഡേറ്റാ സോഴ്സുകൾ</strong> വിഭാഗത്തിൽ തിരഞ്ഞെടുക്കുക.

XA Charts ഉപയോഗം സംബന്ധിച്ച വിശകലന വിവരങ്ങൾ അയയ്ക്കുന്നില്ല. വിപണി ഡാറ്റയ്ക്കുള്ള അഭ്യർഥനകൾ ഡാറ്റാ ദാതാക്കൾക്ക് കാണാം. വേണമെങ്കിൽ ബന്ധിപ്പിക്കാവുന്ന അധിക സേവനങ്ങൾക്ക് ലോഗിൻ വിവരങ്ങൾ ആവശ്യമായി വന്നേക്കാം. ഈ സേവനങ്ങൾ നിങ്ങൾ തിരഞ്ഞെടുക്കുന്ന ഇടങ്ങളിലേക്ക് അറിയിപ്പുകൾ അയച്ചേക്കാം.

<a name="known-issues"></a>

## അറിയാവുന്ന പ്രശ്നങ്ങൾ

ചില എക്സ്ചേഞ്ചുകൾ IP വിലാസത്തിന്റെ രാജ്യത്തെ അടിസ്ഥാനമാക്കി അഭ്യർഥനകൾ തടയും. സേവനം തടസ്സപ്പെടാനും സാധ്യതയുണ്ട്. പ്രാദേശിക നിയമവും എക്സ്ചേഞ്ചിന്റെ വ്യവസ്ഥകളും അനുവദിക്കുമ്പോൾ മാത്രം VPN ഉപയോഗിക്കുക.

1. <strong>XA Charts.exe</strong> → <strong>ഡേറ്റാ സോഴ്സുകൾ</strong> · <strong>◉ ഫീഡ് സ്റ്റാറ്റസ്</strong> → <strong>ഡേറ്റാ സോഴ്സുകൾ</strong>
2. <strong>മാർക്കറ്റ്</strong> → <strong>സൈറ്റ് അല്ലെങ്കിൽ ഫീഡ് സർച്ച് ചെയ്യുക</strong> → `Coinbase`
3. എക്സ്ചേഞ്ച് → **പ്രവർത്തനരഹിതമാക്കുക**

ഓഫാക്കിയ ഉറവിടത്തിൽ നിന്ന് ചാർട്ടുകൾക്കും അലേർട്ടുകൾക്കും ഇനി ഡാറ്റ ലഭിക്കില്ല. ↩ ഡേറ്റാ സോഴ്സുകൾ → ഓഫ് → എക്സ്ചേഞ്ച് → **പ്രവർത്തനക്ഷമമാക്കുക**

ഇത് ആദ്യകാല പതിപ്പാണ്. ഇനിയും പരിഹരിക്കാത്തതോ കണ്ടെത്താത്തതോ ആയ പിഴവുകൾ ഉണ്ടാകാം.

<a name="build-from-source"></a>

## സോഴ്‌സ് കോഡിൽ നിന്ന് ബിൽഡ് ചെയ്യുക

Windows x64-ൽ നിലവിൽ പ്രവർത്തിക്കുന്ന ഇൻസ്റ്റാളേഷനുകളിൽ നിന്ന് വേറിട്ട് സോഴ്‌സ് കോഡിന്റെ മാറ്റങ്ങളില്ലാത്ത പുതിയ പകർപ്പ് ചെക്കൗട്ട് ചെയ്യുക. npm സഹിതം Node.js 26.15.1+, Python 3.12+, MSVC സഹിതം Rust-ന്റെ സ്ഥിരതയുള്ള പതിപ്പ്, C++ ഉം Windows SDK യും സഹിതം Visual Studio Build Tools എന്നിവ ഇൻസ്റ്റാൾ ചെയ്യുക. പ്രോജക്ട് ഫോൾഡറിൽ PowerShell തുറന്ന് ഈ കമാൻഡുകൾ പ്രവർത്തിപ്പിക്കുക.

```powershell
npm ci
npm test
python -B scripts/build.py --no-pause
& '.\XA Charts.exe'
```

എക്സിക്യൂട്ടബിൾ ഫയൽ മാറ്റിവയ്ക്കുന്നതിന് മുമ്പ് <a href="../../scripts/build.py">ബിൽഡ് സ്ക്രിപ്റ്റ്</a> ആവശ്യമായ ഘടകങ്ങളും ആർക്കിടെക്ചറും പതിപ്പും പരിശോധിക്കുന്നു. Rust ആശ്രയിക്കുന്ന ഘടകങ്ങളുടെ നിശ്ചിത പതിപ്പുകൾ കാഷിലുണ്ടെങ്കിൽ <code>--offline</code> ചേർക്കുക.

ഒരു കാൻഡിലിനുള്ളിലെ Pine കണക്കുകൂട്ടലുകൾക്കായി <code>npm run setup:intrabar</code> വർക്കർ റൺടൈം പരിശോധിക്കുകയും ആവശ്യമെങ്കിൽ പരിശോധിച്ച് ഉറപ്പാക്കിയ പകർപ്പ് ഡൗൺലോഡ് ചെയ്യുകയും ചെയ്യുന്നു. <a href="../../packaging/README.md">Windows പാക്കേജുകൾ</a> ഈ റൺടൈം നേരത്തേ തന്നെ ഉൾക്കൊള്ളുന്നു.

## നിങ്ങളുടെ വർക്ക്‌സ്‌പേസ് സംരക്ഷിക്കുക

ബ്രൗസറിലെ ലേഔട്ടുകൾ എക്സ്പോർട്ട് ചെയ്യുക, ഡെസ്ക്ടോപ്പ് ആപ്പ് അടയ്ക്കുക, തുടർന്ന് <code>data/</code> ഉം <code>Indicators/</code> ഉം ഒരുമിച്ച് ബാക്കപ്പ് ചെയ്യുക. പുനഃസ്ഥാപിക്കാൻ അതേ ബ്രൗസർ പ്രൊഫൈലും ഹോസ്റ്റ് നാമവും പോർട്ടും ഉപയോഗിക്കുക. പോർട്ടബിൾ പതിപ്പും ബ്രൗസറിലെ സംഭരണസ്ഥലം ഉപയോഗിക്കുന്നു.

ബഗ് റിപ്പോർട്ടിൽ പതിപ്പ്, ലഭ്യമെങ്കിൽ <code>buildId</code>, പ്രശ്നം ആവർത്തിക്കാനുള്ള നടപടികൾ, പ്രതീക്ഷിച്ച ഫലം, യഥാർഥത്തിൽ ലഭിച്ച ഫലം എന്നിവ ഉൾപ്പെടുത്തുക. സ്ക്രീൻഷോട്ടുകളിൽ നിന്നും ലോഗുകളിൽ നിന്നും സ്വകാര്യ വിവരങ്ങളും ടോക്കണുകളും സ്ക്രിപ്റ്റുകളും നീക്കം ചെയ്യുക. ഡാറ്റാബേസോ ഇൻസ്റ്റാളേഷൻ ഫോൾഡറോ ഒരിക്കലും അറ്റാച്ച് ചെയ്യരുത്.

<a name="license"></a>

## ലൈസൻസും കടപ്പാടുകളും

XA Charts-ന് <a href="../../LICENSE">AGPL-3.0-or-later</a> പ്രകാരമാണ് ലൈസൻസ് നൽകിയിരിക്കുന്നത്. ബൈനറികൾക്കൊപ്പം അവയ്ക്ക് യോജിച്ച സോഴ്‌സ് കോഡ് വിതരണം ചെയ്യുകയും <a href="../../notices/">മൂന്നാം കക്ഷികളുടെ അറിയിപ്പുകൾ</a> നിലനിർത്തുകയും ചെയ്യുക. ഓരോ ദാതാവിന്റെയും വിപണി ഡാറ്റയ്ക്ക് അവരുടെ നിബന്ധനകൾ ബാധകമാണ്.

ചാർട്ടുകൾ <a href="https://www.tradingview.com/lightweight-charts/">Lightweight Charts™ by TradingView</a> ഉപയോഗിക്കുന്നു. XA Charts സ്വതന്ത്രമായി പ്രവർത്തിക്കുന്നു. ഇതിന് TradingView-മായി ബന്ധമില്ല.

<a name="languages"></a>

## 74 ഭാഷകൾ

<p align="center" dir="ltr"><a href="af.md" lang="af" dir="auto">Afrikaans</a> · <a href="az.md" lang="az" dir="auto">Azərbaycanca</a> · <a href="id.md" lang="id" dir="auto">Bahasa Indonesia</a> · <a href="ms.md" lang="ms" dir="auto">Bahasa Melayu</a> · <a href="bs.md" lang="bs" dir="auto">Bosanski</a> · <a href="ca.md" lang="ca" dir="auto">Català</a> · <a href="cs.md" lang="cs" dir="auto">Čeština</a> · <a href="da.md" lang="da" dir="auto">Dansk</a> · <a href="de.md" lang="de" dir="auto">Deutsch</a> · <a href="et.md" lang="et" dir="auto">Eesti</a></p>

<p align="center" dir="ltr"><a href="../../README.md" lang="en" dir="auto">English</a> · <a href="es.md" lang="es" dir="auto">Español</a> · <a href="eu.md" lang="eu" dir="auto">Euskara</a> · <a href="fil.md" lang="fil" dir="auto">Filipino</a> · <a href="fr.md" lang="fr" dir="auto">Français</a> · <a href="ga.md" lang="ga" dir="auto">Gaeilge</a> · <a href="ha.md" lang="ha" dir="auto">Hausa</a> · <a href="hr.md" lang="hr" dir="auto">Hrvatski</a> · <a href="ig.md" lang="ig" dir="auto">Igbo</a> · <a href="is.md" lang="is" dir="auto">Íslenska</a></p>

<p align="center" dir="ltr"><a href="it.md" lang="it" dir="auto">Italiano</a> · <a href="sw.md" lang="sw" dir="auto">Kiswahili</a> · <a href="ku.md" lang="ku" dir="auto">Kurdî</a> · <a href="lv.md" lang="lv" dir="auto">Latviešu</a> · <a href="lt.md" lang="lt" dir="auto">Lietuvių</a> · <a href="hu.md" lang="hu" dir="auto">Magyar</a> · <a href="nl.md" lang="nl" dir="auto">Nederlands</a> · <a href="nb.md" lang="nb" dir="auto">Norsk bokmål</a> · <a href="pl.md" lang="pl" dir="auto">Polski</a> · <a href="pt-BR.md" lang="pt-BR" dir="auto">Português (Brasil)</a></p>

<p align="center" dir="ltr"><a href="pt-PT.md" lang="pt-PT" dir="auto">Português (Portugal)</a> · <a href="ro.md" lang="ro" dir="auto">Română</a> · <a href="sq.md" lang="sq" dir="auto">Shqip</a> · <a href="sk.md" lang="sk" dir="auto">Slovenčina</a> · <a href="sl.md" lang="sl" dir="auto">Slovenščina</a> · <a href="fi.md" lang="fi" dir="auto">Suomi</a> · <a href="sv.md" lang="sv" dir="auto">Svenska</a> · <a href="vi.md" lang="vi" dir="auto">Tiếng Việt</a> · <a href="tr.md" lang="tr" dir="auto">Türkçe</a> · <a href="el.md" lang="el" dir="auto">Ελληνικά</a></p>

<p align="center" dir="ltr"><a href="be.md" lang="be" dir="auto">Беларуская</a> · <a href="bg.md" lang="bg" dir="auto">Български</a> · <a href="mk.md" lang="mk" dir="auto">Македонски</a> · <a href="mn.md" lang="mn" dir="auto">Монгол</a> · <a href="ru.md" lang="ru" dir="auto">Русский</a> · <a href="sr.md" lang="sr" dir="auto">Српски</a> · <a href="uk.md" lang="uk" dir="auto">Українська</a> · <a href="kk.md" lang="kk" dir="auto">Қазақша</a> · <a href="hy.md" lang="hy" dir="auto">Հայերեն</a> · <a href="he.md" lang="he" dir="auto">עברית</a></p>

<p align="center" dir="ltr"><a href="ur.md" lang="ur" dir="auto">اردو</a> · <a href="ar.md" lang="ar" dir="auto">العربية</a> · <a href="fa.md" lang="fa" dir="auto">فارسی</a> · <a href="ps.md" lang="ps" dir="auto">پښتو</a> · <a href="ne.md" lang="ne" dir="auto">नेपाली</a> · <a href="mr.md" lang="mr" dir="auto">मराठी</a> · <a href="hi.md" lang="hi" dir="auto">हिन्दी</a> · <a href="bn.md" lang="bn" dir="auto">বাংলা</a> · <a href="pa.md" lang="pa" dir="auto">ਪੰਜਾਬੀ</a> · <a href="gu.md" lang="gu" dir="auto">ગુજરાતી</a></p>

<p align="center" dir="ltr"><a href="ta.md" lang="ta" dir="auto">தமிழ்</a> · <a href="te.md" lang="te" dir="auto">తెలుగు</a> · <a href="kn.md" lang="kn" dir="auto">ಕನ್ನಡ</a> · <a href="ml.md" lang="ml" dir="auto">മലയാളം</a> · <a href="th.md" lang="th" dir="auto">ไทย</a> · <a href="lo.md" lang="lo" dir="auto">ລາວ</a> · <a href="my.md" lang="my" dir="auto">မြန်မာ</a> · <a href="ka.md" lang="ka" dir="auto">ქართული</a> · <a href="ko.md" lang="ko" dir="auto">한국어</a> · <a href="am.md" lang="am" dir="auto">አማርኛ</a></p>

<p align="center" dir="ltr"><a href="km.md" lang="km" dir="auto">ខ្មែរ</a> · <a href="ja.md" lang="ja" dir="auto">日本語</a> · <a href="zh-Hans.md" lang="zh-Hans" dir="auto">简体中文</a> · <a href="zh-Hant.md" lang="zh-Hant" dir="auto">繁體中文</a></p>
