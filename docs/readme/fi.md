<h1 align="center"><img src="../../src/public/xa.png" alt="" width="42" height="42" align="absmiddle"> XA Charts</h1>

<p align="center"><strong>Ilmaiset kryptovaluuttakaaviot ja hintahälytykset Windowsille</strong><br>Vertaa eri pörssien hintoja reaaliajassa, tutki neljää kaaviota rinnakkain ja aseta hälytyksiä, jotka toimivat selaimen välilehden sulkemisen jälkeenkin.</p>

<p align="center"><a href="#market-data"><kbd>Vaaditaanko API-avaimia · Ei</kbd></a> &nbsp; <a href="#market-data"><kbd>Vaaditaanko rekisteröitymistä pörssiin · Ei</kbd></a> &nbsp; <a href="#market-data"><kbd>Sovelluksen telemetria · Ei käytössä</kbd></a> &nbsp; <a href="#license"><kbd>Hinta · Ilmainen</kbd></a></p>

<p align="center"><a href="https://xacharts.com/">xacharts.com</a> · <a href="https://github.com/xa-btc/xa-charts/releases/latest"><kbd>↓ Windows x64-lataukset</kbd></a> · <a href="#get-started">Käyttöönotto</a> · <a href="#build-the-four-chart-view">Vaiheittainen opas</a> · <a href="#set-a-price-alert">Hintahälytykset</a> · <a href="#known-issues">Tunnetut ongelmat</a> · <a href="#build-from-source">Kääntäminen lähdekoodista</a> · <a href="../../CHANGELOG.md">Muutosloki</a> · <a href="#languages">74 Kielet</a> · <a href="../../README.md">English</a></p>

<p align="center"><a href="../../docs/workspace.png"><img src="../../docs/workspace.png" alt="Neljä tunnin kynttiläkaaviota valuutoille BTC, ETH, SOL ja HYPE sekä niiden vieressä Coinbase-seurantalista"></a></p>

<p align="center"><em>Kuvassa näkyy henkilökohtainen kirjasto, jossa on 2 519 indikaattoria. Windows-pakettiin sisältyy <a href="../../Indicators/XA/">69 XA-indikaattoria</a>.</em></p>

## Kokeile myös näitä

| Kaavio | Indikaattorit | Markkinat |
| :--- | :--- | :--- |
| Kaavion asetusruudukot (57) · 1×1 – 8×8 | <a href="../../Indicators/XA/">69 XA-indikaattoria</a> | Vertaa vaihtolistoja |
| Piirustukset | Volyymiprofiili | Hinta varoitukset |
| Toistaminen | Pine-editori | Harjoituskauppa |

- Valitse dollarimääräisessä kaaviossa (USD) <strong>Vertaa vaihtolistoja</strong>, niin näet saman omaisuuserän hinnan eri pörsseissä.
- Lisää Bollingerin nauhat kohdasta <strong>Indikaattorit</strong> tai tutki skriptiä kohdassa <strong>Pine-editori</strong>. Pine-yhteensopivuus vaihtelee skripteittäin.
- Harjoittele kaupankäyntiä selaimessa toiminnolla <strong>Harjoituskauppa</strong>. Simuloituja toimeksiantoja ei koskaan lähetetä välittäjälle.

<strong>Kopioi .pine</strong> → <strong>Indicators/</strong> → <strong>Indikaattorit</strong> → <strong>Virta</strong>

<a name="get-started"></a>

## Käyttöönotto Windowsin x64-versiossa

Valitse kohdasta <a href="https://github.com/xa-btc/xa-charts/releases/latest">Windows-lataukset</a> asennusohjelma tai siirrettävän version ZIP-paketti, jos niitä on saatavilla, tai <a href="#build-from-source">käännä sovellus lähdekoodista</a>. Windows-paketteja ei ole allekirjoitettu digitaalisesti. Tarkista tiedoston eheys ennen avaamista luettelon <code>SHA256SUMS.txt</code> avulla.

Molemmat Windows-paketit sisältävät Node.js:n. Sitä ei tarvitse asentaa erikseen.

1. Suorita asennusohjelma tai pura ZIP-paketti kansioon, johon sinulla on kirjoitusoikeus. Pidä <code>XA Charts.exe</code> ja sen tarvitsemat tiedostot samassa kansiossa.
2. Käynnistä <code>XA Charts.exe</code> kerran. Tarkista kohta <strong>Datallähteet</strong> ja valitse sitten <strong>Avaa kaavio</strong>, jos selain ei avaudu automaattisesti. Paikallinen oletusportti on <code>4337</code>.
3. Avaa <strong>Seurantalista</strong> ja valitse pörssi ja kaupankäyntipari, esimerkiksi <code>BTC-USD</code> Coinbase-pörssissä.

Käytätkö jo XA Chartsia? <a href="../../packaging/README.md#upgrade-a-workspace">Varmuuskopioi työtilasi</a> ennen tiedostojen korvaamista.

<a name="build-the-four-chart-view"></a>

## Näin luot saman neljän kaavion näkymän

Muuttuiko Bitcoinin hinta ennen Etherin hintaa? Kohdista kynttilät aikajanalla, niin näet, kumpi hinta muuttui ensin.

1. Valitse kohdassa <strong>Kaavion asettelu</strong> vaihtoehto <code>2×2</code>. Pidä kaikki neljä kaaviota samassa ryhmässä.
2. Ota kohdassa <strong>Synchronoi asetuksissa</strong> käyttöön <strong>Aikaväli</strong>, <strong>Päivämääräväli</strong> ja <strong>Ristiharja</strong>. Jätä <strong>Symboli</strong> pois käytöstä, jotta kukin kaavio säilyttää oman kaupankäyntiparinsa.
3. Valitse kaaviot vuorotellen ja määritä niille Coinbase-seurantalistalta parit <code>BTC-USD</code>, <code>ETH-USD</code>, <code>SOL-USD</code> ja <code>HYPE-USD</code>. Voit vaihtaa minkä tahansa niistä toiseen saatavilla olevaan pariin.
4. Valitse <code>1h</code> ja siirrä hiusristikkoa, niin voit verrata samaa ajanhetkeä kaikissa neljässä kaaviossa. Tallenna kuva valitsemalla <strong>Ota kuvake</strong> → <strong>Tallenna asetus PNG</strong>.

Aikaväli synkronoi kynttilöiden keston. Päivämääräväli synkronoi zoomauksen.

<a name="set-a-price-alert"></a>

### Hintahälytyksen asettaminen

1. Valitse aktiivisessa kaaviossa <strong>+ Varoitus</strong>. Valitse kohdassa <strong>Ehto</strong> vaihtoehto <strong>hinta leikkaa tason</strong>, syötä hinta ja valitse kohdassa <strong>Toimitus</strong> vaihtoehto <strong>Vain varoituslogi</strong>.
2. Valitse <strong>Luo varoitus</strong>. Kun hinta ylittää tai alittaa asettamasi rajan, tarkista kohta <strong>Hälytysloki</strong>.

Pidä työpöytäsovellus käynnissä ja estä tietokoneen siirtyminen lepotilaan. Äänet ja ponnahdusikkunat edellyttävät, että selaimen välilehti on auki. Tietosyötteen katkos voi aiheuttaa aukkoja hälytyslokiin.

<a name="market-data"></a>

## Markkinatiedot ja tietosuoja

Reaaliaikaiset kaaviot käyttävät pörssien julkisia rajapintoja. Voit seurata hintoja ilman tiliä tai API-avainta. Valitse kohdassa <strong>Datallähteet</strong>, mitkä tietosyötteet saavat muodostaa yhteyden.

XA Charts ei lähetä käyttötietoja analysoitavaksi. Tiedontarjoajat näkevät markkinatietopyynnöt. Valinnaiset integraatiot voivat vaatia tunnistautumistietoja ja lähettää hälytyksiä valitsemiisi kohteisiin.

<a name="known-issues"></a>

## Tunnetut ongelmat

Jotkin pörssit estävät pyyntöjä IP-osoitteen maan perusteella. Myös palvelukatkot ovat mahdollisia. Käytä VPN-yhteyttä vain, jos paikallinen laki ja pörssin ehdot sallivat sen.

1. <strong>XA Charts.exe</strong> → <strong>Datallähteet</strong> · <strong>◉ Tietolähteen tila</strong> → <strong>Datallähteet</strong>
2. <strong>Markkinat</strong> → <strong>Etsi sivusto tai syöte</strong> → `Coinbase`
3. Pörssi → **Poista käytöstä**

Kaaviot ja hälytykset eivät enää saa tietoja käytöstä poistetusta lähteestä. ↩ Datallähteet → Pois → Pörssi → **Ota käyttöön**

Tämä on varhainen versio. Osa virheistä voi olla korjaamatta tai vielä löytymättä.

<a name="build-from-source"></a>

## Kääntäminen lähdekoodista

Käytä Windows x64 -ympäristössä puhdasta lähdekoodin työkopiota, joka on erillään käynnissä olevista asennuksista. Asenna Node.js 26.15.1 tai uudempi ja npm, Python 3.12 tai uudempi, vakaa Rust-versio ja MSVC sekä Visual Studio Build Tools, johon sisältyvät C++-työkalut ja Windows SDK. Suorita seuraavat komennot PowerShellissä projektikansiosta käsin.

```powershell
npm ci
npm test
python -B scripts/build.py --no-pause
& '.\XA Charts.exe'
```

Ennen suoritettavan tiedoston korvaamista <a href="../../scripts/build.py">käännösskripti</a> tarkistaa riippuvuudet, arkkitehtuurin ja version. Lisää <code>--offline</code>, jos Rust-riippuvuuksien lukitut versiot ovat välimuistissa.

Kynttilän sisäisiä Pine-laskutoimituksia varten <code>npm run setup:intrabar</code> tarkistaa taustaprosessin suoritusympäristön ja lataa tarvittaessa varmennetun kopion. <a href="../../packaging/README.md">Windows-paketit</a> sisältävät sen valmiiksi.

## Työtilan suojaaminen

Vie kaavioasettelut selaimesta, sulje työpöytäsovellus ja varmuuskopioi <code>data/</code> ja <code>Indicators/</code> yhdessä. Käytä palautuksessa samaa selainprofiilia, isäntänimeä ja porttia. Myös siirrettävä versio käyttää selaimen tallennustilaa.

Liitä vikailmoitukseen versio, mahdollisuuksien mukaan <code>buildId</code>, virheen toistovaiheet sekä odotettu ja toteutunut tulos. Poista kuvakaappauksista ja lokeista yksityiset tiedot, käyttöoikeustunnukset ja skriptit. Älä koskaan liitä mukaan tietokantaa tai asennuskansiota.

<a name="license"></a>

## Lisenssi ja tekijät

XA Chartsin käyttöehdot määrittää <a href="../../LICENSE">AGPL-3.0-or-later</a>. Jaa binääritiedostot yhdessä niitä vastaavan lähdekoodin kanssa ja säilytä <a href="../../notices/">kolmansien osapuolten ilmoitukset</a>. Kunkin tiedontarjoajan markkinatietoihin sovelletaan kyseisen tarjoajan ehtoja.

Kaavioiden piirtoon käytetään kirjastoa <a href="https://www.tradingview.com/lightweight-charts/">Lightweight Charts™ by TradingView</a>. XA Charts on riippumaton TradingView’stä.

<a name="languages"></a>

## 74 Kielet

<p align="center" dir="ltr"><a href="af.md" lang="af" dir="auto">Afrikaans</a> · <a href="az.md" lang="az" dir="auto">Azərbaycanca</a> · <a href="id.md" lang="id" dir="auto">Bahasa Indonesia</a> · <a href="ms.md" lang="ms" dir="auto">Bahasa Melayu</a> · <a href="bs.md" lang="bs" dir="auto">Bosanski</a> · <a href="ca.md" lang="ca" dir="auto">Català</a> · <a href="cs.md" lang="cs" dir="auto">Čeština</a> · <a href="da.md" lang="da" dir="auto">Dansk</a> · <a href="de.md" lang="de" dir="auto">Deutsch</a> · <a href="et.md" lang="et" dir="auto">Eesti</a></p>

<p align="center" dir="ltr"><a href="../../README.md" lang="en" dir="auto">English</a> · <a href="es.md" lang="es" dir="auto">Español</a> · <a href="eu.md" lang="eu" dir="auto">Euskara</a> · <a href="fil.md" lang="fil" dir="auto">Filipino</a> · <a href="fr.md" lang="fr" dir="auto">Français</a> · <a href="ga.md" lang="ga" dir="auto">Gaeilge</a> · <a href="ha.md" lang="ha" dir="auto">Hausa</a> · <a href="hr.md" lang="hr" dir="auto">Hrvatski</a> · <a href="ig.md" lang="ig" dir="auto">Igbo</a> · <a href="is.md" lang="is" dir="auto">Íslenska</a></p>

<p align="center" dir="ltr"><a href="it.md" lang="it" dir="auto">Italiano</a> · <a href="sw.md" lang="sw" dir="auto">Kiswahili</a> · <a href="ku.md" lang="ku" dir="auto">Kurdî</a> · <a href="lv.md" lang="lv" dir="auto">Latviešu</a> · <a href="lt.md" lang="lt" dir="auto">Lietuvių</a> · <a href="hu.md" lang="hu" dir="auto">Magyar</a> · <a href="nl.md" lang="nl" dir="auto">Nederlands</a> · <a href="nb.md" lang="nb" dir="auto">Norsk bokmål</a> · <a href="pl.md" lang="pl" dir="auto">Polski</a> · <a href="pt-BR.md" lang="pt-BR" dir="auto">Português (Brasil)</a></p>

<p align="center" dir="ltr"><a href="pt-PT.md" lang="pt-PT" dir="auto">Português (Portugal)</a> · <a href="ro.md" lang="ro" dir="auto">Română</a> · <a href="sq.md" lang="sq" dir="auto">Shqip</a> · <a href="sk.md" lang="sk" dir="auto">Slovenčina</a> · <a href="sl.md" lang="sl" dir="auto">Slovenščina</a> · <a href="fi.md" lang="fi" dir="auto">Suomi</a> · <a href="sv.md" lang="sv" dir="auto">Svenska</a> · <a href="vi.md" lang="vi" dir="auto">Tiếng Việt</a> · <a href="tr.md" lang="tr" dir="auto">Türkçe</a> · <a href="el.md" lang="el" dir="auto">Ελληνικά</a></p>

<p align="center" dir="ltr"><a href="be.md" lang="be" dir="auto">Беларуская</a> · <a href="bg.md" lang="bg" dir="auto">Български</a> · <a href="mk.md" lang="mk" dir="auto">Македонски</a> · <a href="mn.md" lang="mn" dir="auto">Монгол</a> · <a href="ru.md" lang="ru" dir="auto">Русский</a> · <a href="sr.md" lang="sr" dir="auto">Српски</a> · <a href="uk.md" lang="uk" dir="auto">Українська</a> · <a href="kk.md" lang="kk" dir="auto">Қазақша</a> · <a href="hy.md" lang="hy" dir="auto">Հայերեն</a> · <a href="he.md" lang="he" dir="auto">עברית</a></p>

<p align="center" dir="ltr"><a href="ur.md" lang="ur" dir="auto">اردو</a> · <a href="ar.md" lang="ar" dir="auto">العربية</a> · <a href="fa.md" lang="fa" dir="auto">فارسی</a> · <a href="ps.md" lang="ps" dir="auto">پښتو</a> · <a href="ne.md" lang="ne" dir="auto">नेपाली</a> · <a href="mr.md" lang="mr" dir="auto">मराठी</a> · <a href="hi.md" lang="hi" dir="auto">हिन्दी</a> · <a href="bn.md" lang="bn" dir="auto">বাংলা</a> · <a href="pa.md" lang="pa" dir="auto">ਪੰਜਾਬੀ</a> · <a href="gu.md" lang="gu" dir="auto">ગુજરાતી</a></p>

<p align="center" dir="ltr"><a href="ta.md" lang="ta" dir="auto">தமிழ்</a> · <a href="te.md" lang="te" dir="auto">తెలుగు</a> · <a href="kn.md" lang="kn" dir="auto">ಕನ್ನಡ</a> · <a href="ml.md" lang="ml" dir="auto">മലയാളം</a> · <a href="th.md" lang="th" dir="auto">ไทย</a> · <a href="lo.md" lang="lo" dir="auto">ລາວ</a> · <a href="my.md" lang="my" dir="auto">မြန်မာ</a> · <a href="ka.md" lang="ka" dir="auto">ქართული</a> · <a href="ko.md" lang="ko" dir="auto">한국어</a> · <a href="am.md" lang="am" dir="auto">አማርኛ</a></p>

<p align="center" dir="ltr"><a href="km.md" lang="km" dir="auto">ខ្មែរ</a> · <a href="ja.md" lang="ja" dir="auto">日本語</a> · <a href="zh-Hans.md" lang="zh-Hans" dir="auto">简体中文</a> · <a href="zh-Hant.md" lang="zh-Hant" dir="auto">繁體中文</a></p>
