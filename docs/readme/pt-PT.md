<h1 align="center"><img src="../../src/public/xa.png" alt="" width="42" height="42" align="absmiddle"> XA Charts</h1>

<p align="center"><strong>Gráficos e alertas de preço de criptomoedas gratuitos para Windows</strong><br>Compare preços em tempo real em várias plataformas de negociação, analise quatro gráficos lado a lado e configure alertas que permanecem ativos mesmo depois de fechar o separador do navegador.</p>

<p align="center"><a href="#market-data"><kbd>Exige chaves de API · Não</kbd></a> &nbsp; <a href="#market-data"><kbd>Exige registo na plataforma · Não</kbd></a> &nbsp; <a href="#market-data"><kbd>Telemetria da aplicação · Nenhuma</kbd></a> &nbsp; <a href="#license"><kbd>Custo · Gratuito</kbd></a></p>

<p align="center"><a href="https://xacharts.com/">xacharts.com</a> · <a href="https://github.com/xa-btc/xa-charts/releases/latest"><kbd>↓ Transferências para Windows x64</kbd></a> · <a href="#get-started">Configuração</a> · <a href="#build-the-four-chart-view">Guia passo a passo</a> · <a href="#set-a-price-alert">Alertas de preço</a> · <a href="#known-issues">Problemas conhecidos</a> · <a href="#build-from-source">Compilação a partir do código-fonte</a> · <a href="../../CHANGELOG.md">Histórico de alterações</a> · <a href="#languages">74 Idiomas</a> · <a href="../../README.md">English</a></p>

<p align="center"><a href="../../docs/workspace.png"><img src="../../docs/workspace.png" alt="Quatro gráficos de velas de uma hora para BTC, ETH, SOL e HYPE ao lado de uma lista de acompanhamento da Coinbase"></a></p>

<p align="center"><em>A captura de ecrã mostra uma biblioteca pessoal com 2 519 indicadores. O pacote para Windows inclui <a href="../../Indicators/XA/">69 indicadores XA</a>.</em></p>

## Outras funcionalidades a explorar

| Gráfico | Indicadores | Mercados |
| :--- | :--- | :--- |
| Disposições do gráfico (57) · 1×1 – 8×8 | <a href="../../Indicators/XA/">69 indicadores XA</a> | Comparar bolsas |
| Desenhos | Perfil de volume | Alertas de preço |
| Reprodução | Editor Pine | Negociação simulada |

- Num gráfico em USD, selecione <strong>Comparar bolsas</strong> para consultar o preço do mesmo ativo em diferentes plataformas de negociação.
- Adicione as Bandas de Bollinger em <strong>Indicadores</strong> ou analise um script em <strong>Editor Pine</strong>. A compatibilidade com Pine varia consoante o script.
- Pratique com <strong>Negociação simulada</strong> no navegador. As ordens simuladas nunca são enviadas a uma corretora.

<strong>Copiar .pine</strong> → <strong>Indicators/</strong> → <strong>Indicadores</strong> → <strong>Atualizar</strong>

<a name="get-started"></a>

## Primeiros passos no Windows x64

Na secção <a href="https://github.com/xa-btc/xa-charts/releases/latest">Transferências para Windows</a>, escolha o instalador ou o ficheiro ZIP da versão portátil quando estiverem disponíveis, ou <a href="#build-from-source">compile a aplicação a partir do código-fonte</a>. Os pacotes para Windows não têm assinatura digital. Antes de abrir o ficheiro, compare a respetiva soma de verificação com o valor correspondente em <code>SHA256SUMS.txt</code>.

Ambos os pacotes para Windows incluem o Node.js. Não é necessário instalá-lo em separado.

1. Execute o instalador ou extraia o ZIP para uma pasta onde tenha permissões de escrita. Mantenha <code>XA Charts.exe</code> junto dos ficheiros de suporte.
2. Execute <code>XA Charts.exe</code> uma vez. Reveja as definições em <strong>Fontes de dados</strong> e selecione <strong>Abrir gráfico</strong> se o navegador não abrir automaticamente. A porta local predefinida é <code>4337</code>.
3. Abra <strong>Lista de acompanhamento</strong> e escolha uma plataforma de negociação e um par, por exemplo, <code>BTC-USD</code> na Coinbase.

Já utiliza o XA Charts? <a href="../../packaging/README.md#upgrade-a-workspace">Faça uma cópia de segurança do seu espaço de trabalho</a> antes de substituir qualquer ficheiro.

<a name="build-the-four-chart-view"></a>

## Recrie a vista com quatro gráficos

O preço do Bitcoin mudou antes do preço do Ether? Alinhe as velas para ver qual dos preços mudou primeiro.

1. Em <strong>Disposição do gráfico</strong>, escolha <code>2×2</code>. Mantenha os quatro gráficos no mesmo grupo.
2. Em <strong>Sincronizar no layout</strong>, ative <strong>Intervalo</strong>, <strong>Intervalo de datas</strong> e <strong>Cruzador</strong>. Deixe <strong>Símbolo</strong> desativado para que cada gráfico mantenha o seu próprio par.
3. Selecione um gráfico de cada vez e escolha, por esta ordem, <code>BTC-USD</code>, <code>ETH-USD</code>, <code>SOL-USD</code> e <code>HYPE-USD</code> na lista de acompanhamento da Coinbase. Pode substituir qualquer um deles por outro par disponível.
4. Selecione <code>1h</code> e desloque a mira para comparar o mesmo instante nos quatro gráficos. Para guardar uma imagem, escolha <strong>Fazer uma captura de imagem</strong> → <strong>Guardar layout PNG</strong>.

O intervalo sincroniza a duração das velas. O intervalo de datas sincroniza o zoom.

<a name="set-a-price-alert"></a>

### Configure um alerta de preço

1. No gráfico ativo, escolha <strong>+ Alerta</strong>. Defina <strong>Condição</strong> como <strong>o preço cruza o nível</strong>, introduza um preço e defina <strong>Entrega</strong> como <strong>Apenas registo de alertas</strong>.
2. Escolha <strong>Criar alerta</strong>. Quando o preço cruzar o nível definido, consulte <strong>Registo de alertas</strong>.

Mantenha a aplicação de ambiente de trabalho em execução e evite que o computador entre em suspensão. Para ouvir os sons e ver as janelas de pop-up, mantenha o separador do navegador aberto. Se o fluxo de dados for interrompido, alguns alertas podem ficar por registar.

<a name="market-data"></a>

## Dados de mercado e privacidade

Os gráficos em tempo real utilizam as API públicas das plataformas de negociação. Pode acompanhar os preços sem ter uma conta ou uma chave de API. Em <strong>Fontes de dados</strong>, escolha as fontes de dados que podem estabelecer ligação.

O XA Charts não envia estatísticas de utilização. Os fornecedores recebem os pedidos de dados de mercado. As integrações opcionais podem exigir credenciais e enviar alertas para os destinos que escolher.

<a name="known-issues"></a>

## Problemas conhecidos

Algumas plataformas bloqueiam pedidos consoante o país do endereço IP. Também pode haver falhas no serviço. Utilize uma VPN apenas se a legislação local e as condições da plataforma o permitirem.

1. <strong>XA Charts.exe</strong> → <strong>Fontes de dados</strong> · <strong>◉ Estado do feed</strong> → <strong>Fontes de dados</strong>
2. <strong>Mercados</strong> → <strong>Pesquisar site ou feed</strong> → `Coinbase`
3. Bolsa → **Desativar**

Os gráficos e os alertas deixam de receber dados da fonte desativada. ↩ Fontes de dados → Desligado → Bolsa → **Ativar**

Esta é uma versão inicial. Pode haver erros por corrigir ou ainda por detetar.

<a name="build-from-source"></a>

## Compilação a partir do código-fonte

No Windows x64, utilize uma cópia limpa do repositório, separada de qualquer instalação em execução. Instale o Node.js 26.15.1 ou posterior com npm, o Python 3.12 ou posterior, a versão estável do Rust com MSVC e o Visual Studio Build Tools com C++ e o SDK do Windows. Execute estes comandos no PowerShell a partir da pasta do projeto.

```powershell
npm ci
npm test
python -B scripts/build.py --no-pause
& '.\XA Charts.exe'
```

O <a href="../../scripts/build.py">script de compilação</a> verifica as dependências, a arquitetura e a versão antes de substituir o executável. Acrescente <code>--offline</code> se as versões das dependências do Rust especificadas no ficheiro de bloqueio já estiverem em cache.

Para os cálculos em Pine durante a formação de cada vela, <code>npm run setup:intrabar</code> verifica o ambiente de execução do processo auxiliar e transfere uma cópia verificada, se necessário. Os <a href="../../packaging/README.md">pacotes para Windows</a> já incluem esse ambiente.

## Proteja o seu espaço de trabalho

Exporte as disposições dos gráficos do navegador, feche a aplicação de ambiente de trabalho e inclua <code>data/</code> e <code>Indicators/</code> na mesma cópia de segurança. Para restaurar os dados, utilize o mesmo perfil do navegador, o mesmo nome de anfitrião e a mesma porta. A versão portátil também utiliza o armazenamento do navegador.

Ao comunicar um erro, indique a versão, <code>buildId</code> se disponível, os passos para reproduzir o problema, o resultado esperado e o resultado obtido. Remova dados privados, tokens e scripts das capturas de ecrã e dos registos. Nunca anexe uma base de dados ou uma pasta de instalação.

<a name="license"></a>

## Licença e créditos

O XA Charts é distribuído ao abrigo da licença <a href="../../LICENSE">AGPL-3.0-or-later</a>. Distribua os binários com o código-fonte correspondente e mantenha os <a href="../../notices/">avisos de terceiros</a>. Aos dados de mercado aplicam-se os termos dos respetivos fornecedores.

Os gráficos utilizam <a href="https://www.tradingview.com/lightweight-charts/">Lightweight Charts™ by TradingView</a>. O XA Charts é independente do TradingView.

<a name="languages"></a>

## 74 Idiomas

<p align="center" dir="ltr"><a href="af.md" lang="af" dir="auto">Afrikaans</a> · <a href="az.md" lang="az" dir="auto">Azərbaycanca</a> · <a href="id.md" lang="id" dir="auto">Bahasa Indonesia</a> · <a href="ms.md" lang="ms" dir="auto">Bahasa Melayu</a> · <a href="bs.md" lang="bs" dir="auto">Bosanski</a> · <a href="ca.md" lang="ca" dir="auto">Català</a> · <a href="cs.md" lang="cs" dir="auto">Čeština</a> · <a href="da.md" lang="da" dir="auto">Dansk</a> · <a href="de.md" lang="de" dir="auto">Deutsch</a> · <a href="et.md" lang="et" dir="auto">Eesti</a></p>

<p align="center" dir="ltr"><a href="../../README.md" lang="en" dir="auto">English</a> · <a href="es.md" lang="es" dir="auto">Español</a> · <a href="eu.md" lang="eu" dir="auto">Euskara</a> · <a href="fil.md" lang="fil" dir="auto">Filipino</a> · <a href="fr.md" lang="fr" dir="auto">Français</a> · <a href="ga.md" lang="ga" dir="auto">Gaeilge</a> · <a href="ha.md" lang="ha" dir="auto">Hausa</a> · <a href="hr.md" lang="hr" dir="auto">Hrvatski</a> · <a href="ig.md" lang="ig" dir="auto">Igbo</a> · <a href="is.md" lang="is" dir="auto">Íslenska</a></p>

<p align="center" dir="ltr"><a href="it.md" lang="it" dir="auto">Italiano</a> · <a href="sw.md" lang="sw" dir="auto">Kiswahili</a> · <a href="ku.md" lang="ku" dir="auto">Kurdî</a> · <a href="lv.md" lang="lv" dir="auto">Latviešu</a> · <a href="lt.md" lang="lt" dir="auto">Lietuvių</a> · <a href="hu.md" lang="hu" dir="auto">Magyar</a> · <a href="nl.md" lang="nl" dir="auto">Nederlands</a> · <a href="nb.md" lang="nb" dir="auto">Norsk bokmål</a> · <a href="pl.md" lang="pl" dir="auto">Polski</a> · <a href="pt-BR.md" lang="pt-BR" dir="auto">Português (Brasil)</a></p>

<p align="center" dir="ltr"><a href="pt-PT.md" lang="pt-PT" dir="auto">Português (Portugal)</a> · <a href="ro.md" lang="ro" dir="auto">Română</a> · <a href="sq.md" lang="sq" dir="auto">Shqip</a> · <a href="sk.md" lang="sk" dir="auto">Slovenčina</a> · <a href="sl.md" lang="sl" dir="auto">Slovenščina</a> · <a href="fi.md" lang="fi" dir="auto">Suomi</a> · <a href="sv.md" lang="sv" dir="auto">Svenska</a> · <a href="vi.md" lang="vi" dir="auto">Tiếng Việt</a> · <a href="tr.md" lang="tr" dir="auto">Türkçe</a> · <a href="el.md" lang="el" dir="auto">Ελληνικά</a></p>

<p align="center" dir="ltr"><a href="be.md" lang="be" dir="auto">Беларуская</a> · <a href="bg.md" lang="bg" dir="auto">Български</a> · <a href="mk.md" lang="mk" dir="auto">Македонски</a> · <a href="mn.md" lang="mn" dir="auto">Монгол</a> · <a href="ru.md" lang="ru" dir="auto">Русский</a> · <a href="sr.md" lang="sr" dir="auto">Српски</a> · <a href="uk.md" lang="uk" dir="auto">Українська</a> · <a href="kk.md" lang="kk" dir="auto">Қазақша</a> · <a href="hy.md" lang="hy" dir="auto">Հայերեն</a> · <a href="he.md" lang="he" dir="auto">עברית</a></p>

<p align="center" dir="ltr"><a href="ur.md" lang="ur" dir="auto">اردو</a> · <a href="ar.md" lang="ar" dir="auto">العربية</a> · <a href="fa.md" lang="fa" dir="auto">فارسی</a> · <a href="ps.md" lang="ps" dir="auto">پښتو</a> · <a href="ne.md" lang="ne" dir="auto">नेपाली</a> · <a href="mr.md" lang="mr" dir="auto">मराठी</a> · <a href="hi.md" lang="hi" dir="auto">हिन्दी</a> · <a href="bn.md" lang="bn" dir="auto">বাংলা</a> · <a href="pa.md" lang="pa" dir="auto">ਪੰਜਾਬੀ</a> · <a href="gu.md" lang="gu" dir="auto">ગુજરાતી</a></p>

<p align="center" dir="ltr"><a href="ta.md" lang="ta" dir="auto">தமிழ்</a> · <a href="te.md" lang="te" dir="auto">తెలుగు</a> · <a href="kn.md" lang="kn" dir="auto">ಕನ್ನಡ</a> · <a href="ml.md" lang="ml" dir="auto">മലയാളം</a> · <a href="th.md" lang="th" dir="auto">ไทย</a> · <a href="lo.md" lang="lo" dir="auto">ລາວ</a> · <a href="my.md" lang="my" dir="auto">မြန်မာ</a> · <a href="ka.md" lang="ka" dir="auto">ქართული</a> · <a href="ko.md" lang="ko" dir="auto">한국어</a> · <a href="am.md" lang="am" dir="auto">አማርኛ</a></p>

<p align="center" dir="ltr"><a href="km.md" lang="km" dir="auto">ខ្មែរ</a> · <a href="ja.md" lang="ja" dir="auto">日本語</a> · <a href="zh-Hans.md" lang="zh-Hans" dir="auto">简体中文</a> · <a href="zh-Hant.md" lang="zh-Hant" dir="auto">繁體中文</a></p>
