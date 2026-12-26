<h1 align="center"><img src="../../src/public/xa.png" alt="" width="42" height="42" align="absmiddle"> XA Charts</h1>

<p align="center"><strong>Graphiques et alertes de prix gratuits pour les cryptomonnaies sous Windows</strong><br>Comparez les prix en direct sur plusieurs plateformes d’échange, analysez quatre graphiques côte à côte et configurez des alertes qui restent actives après la fermeture de l’onglet du navigateur.</p>

<p align="center"><a href="#market-data"><kbd>Clés API requises · Non</kbd></a> &nbsp; <a href="#market-data"><kbd>Inscription requise sur une plateforme d’échange · Non</kbd></a> &nbsp; <a href="#market-data"><kbd>Télémétrie de l’application · Aucune</kbd></a> &nbsp; <a href="#license"><kbd>Coût · Gratuit</kbd></a></p>

<p align="center"><a href="https://xacharts.com/">xacharts.com</a> · <a href="https://github.com/xa-btc/xa-charts/releases/latest"><kbd>↓ Téléchargements pour Windows x64</kbd></a> · <a href="#get-started">Installation</a> · <a href="#build-the-four-chart-view">Guide pas à pas</a> · <a href="#set-a-price-alert">Alertes de prix</a> · <a href="#known-issues">Problèmes connus</a> · <a href="#build-from-source">Compiler à partir des sources</a> · <a href="../../CHANGELOG.md">Historique des modifications</a> · <a href="#languages">74 Langues</a> · <a href="../../README.md">English</a></p>

<p align="center"><a href="../../docs/workspace.png"><img src="../../docs/workspace.png" alt="Quatre graphiques en chandeliers d’une heure pour BTC, ETH, SOL et HYPE à côté d’une liste de suivi Coinbase"></a></p>

<p align="center"><em>La capture d’écran montre une bibliothèque personnelle de 2 519 indicateurs. La version Windows comprend <a href="../../Indicators/XA/">69 indicateurs XA</a>.</em></p>

## Autres fonctionnalités à explorer

| Graphique | Indicateurs | Marchés |
| :--- | :--- | :--- |
| Mises en page de graphiques (57) · 1×1 – 8×8 | <a href="../../Indicators/XA/">69 indicateurs XA</a> | Comparer les échanges |
| Dessins | Profil de volume | Alertes de prix |
| Relecture | Éditeur Pine | Trading simulé |

- Sur un graphique en USD, sélectionnez <strong>Comparer les échanges</strong> pour comparer le prix d’un même actif sur différentes plateformes d’échange.
- Ajoutez les bandes de Bollinger depuis <strong>Indicateurs</strong> ou examinez un script dans <strong>Éditeur Pine</strong>. La compatibilité avec Pine varie selon le script.
- Entraînez-vous avec <strong>Trading simulé</strong> dans votre navigateur. Les ordres simulés ne sont jamais transmis à un courtier.

<strong>Copier .pine</strong> → <strong>Indicators/</strong> → <strong>Indicateurs</strong> → <strong>Actualiser</strong>

<a name="get-started"></a>

## Premiers pas sous Windows x64

Dans <a href="https://github.com/xa-btc/xa-charts/releases/latest">Téléchargements pour Windows</a>, choisissez le programme d’installation ou l’archive ZIP portable selon les disponibilités, ou bien <a href="#build-from-source">compilez à partir des sources</a>. Les paquets Windows ne sont pas signés. Avant d’ouvrir le fichier, vérifiez son intégrité à l’aide de <code>SHA256SUMS.txt</code>.

Les deux versions pour Windows incluent Node.js. Vous n’avez pas besoin de l’installer séparément.

1. Exécutez le programme d’installation ou décompressez l’archive ZIP dans un dossier où vous avez le droit d’écrire. Conservez <code>XA Charts.exe</code> avec les fichiers nécessaires à son fonctionnement.
2. Lancez <code>XA Charts.exe</code> une fois. Vérifiez les paramètres dans <strong>Sources de données</strong>, puis sélectionnez <strong>Ouvrir les graphiques</strong> si le navigateur ne s’ouvre pas automatiquement. Le port local par défaut est <code>4337</code>.
3. Ouvrez <strong>Liste de surveillance</strong> et choisissez une plateforme d’échange et une paire, par exemple <code>BTC-USD</code> sur Coinbase.

Vous utilisez déjà XA Charts ? <a href="../../packaging/README.md#upgrade-a-workspace">Sauvegardez votre espace de travail</a> avant de remplacer des fichiers.

<a name="build-the-four-chart-view"></a>

## Recréer la vue à quatre graphiques

Le cours du bitcoin a-t-il bougé avant celui de l’ether ? Alignez les chandeliers pour voir quel cours a changé en premier.

1. Dans <strong>Mise en page du graphique</strong>, choisissez <code>2×2</code>. Gardez les quatre graphiques dans le même groupe.
2. Dans <strong>Synchroniser la disposition</strong>, activez <strong>Intervalle</strong>, <strong>Plage de dates</strong> et <strong>Ligne de repère</strong>. Laissez l’option <strong>Symbole</strong> désactivée pour que chaque graphique conserve sa paire.
3. Sélectionnez les graphiques à tour de rôle et attribuez-leur respectivement les paires <code>BTC-USD</code>, <code>ETH-USD</code>, <code>SOL-USD</code> et <code>HYPE-USD</code> de la liste de suivi Coinbase. Vous pouvez les remplacer par d’autres paires disponibles.
4. Sélectionnez <code>1h</code> et déplacez le réticule pour comparer les quatre graphiques au même instant. Pour enregistrer une image, choisissez <strong>Capture</strong> → <strong>Disposition en PNG</strong>.

« Intervalle » synchronise la durée des bougies. « Plage de dates » synchronise le zoom.

<a name="set-a-price-alert"></a>

### Configurer une alerte de prix

1. Sur le graphique actif, choisissez <strong>+ Alerte</strong>. Réglez <strong>Condition</strong> sur <strong>prix croisant</strong>, saisissez un prix et réglez <strong>Livraison</strong> sur <strong>Journal d&#x27;alerte uniquement</strong>.
2. Choisissez <strong>Créer une alerte</strong>. Lorsque le prix franchit le seuil défini, consultez <strong>Journal des alertes</strong>.

Laissez l’application de bureau ouverte et empêchez la mise en veille de l’ordinateur. Les sons et les fenêtres contextuelles nécessitent un onglet ouvert dans le navigateur. Une interruption du flux peut entraîner des lacunes dans le journal des alertes.

<a name="market-data"></a>

## Données de marché et confidentialité

Les graphiques en direct utilisent les API publiques des plateformes d’échange. Vous pouvez suivre les prix sans compte ni clé API. Choisissez les flux autorisés à se connecter dans <strong>Sources de données</strong>.

XA Charts n’envoie aucune statistique d’utilisation. Les fournisseurs de données voient les requêtes de données de marché. Les intégrations facultatives peuvent nécessiter des identifiants et envoyer des alertes aux destinations de votre choix.

<a name="known-issues"></a>

## Problèmes connus

Certaines plateformes bloquent les requêtes selon le pays associé à votre adresse IP. Une panne peut aussi interrompre les données. Utilisez un VPN uniquement si la loi locale et les conditions de la plateforme le permettent.

1. <strong>XA Charts.exe</strong> → <strong>Sources de données</strong> · <strong>◉ État des données</strong> → <strong>Sources de données</strong>
2. <strong>Marchés</strong> → <strong>Rechercher site ou flux</strong> → `Coinbase`
3. Bourse → **Désactiver**

Les graphiques et les alertes ne reçoivent plus de données de la source désactivée. ↩ Sources de données → Désactivé → Bourse → **Activer**

Cette version est encore jeune. Certains bugs restent à corriger et d’autres peuvent passer inaperçus.

<a name="build-from-source"></a>

## Compiler à partir des sources

Sous Windows x64, utilisez une copie propre du dépôt, distincte de toute installation en cours d’exécution. Installez Node.js 26.15.1 ou version ultérieure avec npm, Python 3.12 ou version ultérieure, la version stable de Rust avec MSVC et Visual Studio Build Tools avec C++ et le SDK Windows. Exécutez ces commandes dans PowerShell depuis le dossier du projet.

```powershell
npm ci
npm test
python -B scripts/build.py --no-pause
& '.\XA Charts.exe'
```

Le <a href="../../scripts/build.py">script de compilation</a> vérifie les dépendances, l’architecture et la version avant de remplacer l’exécutable. Ajoutez <code>--offline</code> si les versions verrouillées des dépendances Rust sont en cache.

Pour les calculs Pine en cours de formation d’une bougie, <code>npm run setup:intrabar</code> vérifie l’environnement d’exécution du processus de travail et en télécharge une copie vérifiée si nécessaire. Les <a href="../../packaging/README.md">paquets Windows</a> l’incluent déjà.

## Protéger votre espace de travail

Exportez vos dispositions de graphiques depuis le navigateur, fermez l’application de bureau et sauvegardez ensemble <code>data/</code> et <code>Indicators/</code>. Pour la restauration, utilisez le même profil de navigateur, le même nom d’hôte et le même port. La version portable utilise également le stockage du navigateur.

Pour signaler un bug, indiquez la version, <code>buildId</code> si disponible, les étapes à suivre pour reproduire le problème, le résultat attendu et le résultat obtenu. Retirez les informations privées, les jetons et les scripts des captures d’écran et des journaux. Ne joignez jamais de base de données ni de dossier d’installation.

<a name="license"></a>

## Licence et crédits

XA Charts est distribué sous licence <a href="../../LICENSE">AGPL-3.0-or-later</a>. Distribuez les binaires avec le code source correspondant et conservez les <a href="../../notices/">mentions légales des tiers</a>. Les conditions de chaque fournisseur s’appliquent à ses données de marché.

Les graphiques utilisent <a href="https://www.tradingview.com/lightweight-charts/">Lightweight Charts™ by TradingView</a>. XA Charts est indépendant de TradingView.

<a name="languages"></a>

## 74 Langues

<p align="center" dir="ltr"><a href="af.md" lang="af" dir="auto">Afrikaans</a> · <a href="az.md" lang="az" dir="auto">Azərbaycanca</a> · <a href="id.md" lang="id" dir="auto">Bahasa Indonesia</a> · <a href="ms.md" lang="ms" dir="auto">Bahasa Melayu</a> · <a href="bs.md" lang="bs" dir="auto">Bosanski</a> · <a href="ca.md" lang="ca" dir="auto">Català</a> · <a href="cs.md" lang="cs" dir="auto">Čeština</a> · <a href="da.md" lang="da" dir="auto">Dansk</a> · <a href="de.md" lang="de" dir="auto">Deutsch</a> · <a href="et.md" lang="et" dir="auto">Eesti</a></p>

<p align="center" dir="ltr"><a href="../../README.md" lang="en" dir="auto">English</a> · <a href="es.md" lang="es" dir="auto">Español</a> · <a href="eu.md" lang="eu" dir="auto">Euskara</a> · <a href="fil.md" lang="fil" dir="auto">Filipino</a> · <a href="fr.md" lang="fr" dir="auto">Français</a> · <a href="ga.md" lang="ga" dir="auto">Gaeilge</a> · <a href="ha.md" lang="ha" dir="auto">Hausa</a> · <a href="hr.md" lang="hr" dir="auto">Hrvatski</a> · <a href="ig.md" lang="ig" dir="auto">Igbo</a> · <a href="is.md" lang="is" dir="auto">Íslenska</a></p>

<p align="center" dir="ltr"><a href="it.md" lang="it" dir="auto">Italiano</a> · <a href="sw.md" lang="sw" dir="auto">Kiswahili</a> · <a href="ku.md" lang="ku" dir="auto">Kurdî</a> · <a href="lv.md" lang="lv" dir="auto">Latviešu</a> · <a href="lt.md" lang="lt" dir="auto">Lietuvių</a> · <a href="hu.md" lang="hu" dir="auto">Magyar</a> · <a href="nl.md" lang="nl" dir="auto">Nederlands</a> · <a href="nb.md" lang="nb" dir="auto">Norsk bokmål</a> · <a href="pl.md" lang="pl" dir="auto">Polski</a> · <a href="pt-BR.md" lang="pt-BR" dir="auto">Português (Brasil)</a></p>

<p align="center" dir="ltr"><a href="pt-PT.md" lang="pt-PT" dir="auto">Português (Portugal)</a> · <a href="ro.md" lang="ro" dir="auto">Română</a> · <a href="sq.md" lang="sq" dir="auto">Shqip</a> · <a href="sk.md" lang="sk" dir="auto">Slovenčina</a> · <a href="sl.md" lang="sl" dir="auto">Slovenščina</a> · <a href="fi.md" lang="fi" dir="auto">Suomi</a> · <a href="sv.md" lang="sv" dir="auto">Svenska</a> · <a href="vi.md" lang="vi" dir="auto">Tiếng Việt</a> · <a href="tr.md" lang="tr" dir="auto">Türkçe</a> · <a href="el.md" lang="el" dir="auto">Ελληνικά</a></p>

<p align="center" dir="ltr"><a href="be.md" lang="be" dir="auto">Беларуская</a> · <a href="bg.md" lang="bg" dir="auto">Български</a> · <a href="mk.md" lang="mk" dir="auto">Македонски</a> · <a href="mn.md" lang="mn" dir="auto">Монгол</a> · <a href="ru.md" lang="ru" dir="auto">Русский</a> · <a href="sr.md" lang="sr" dir="auto">Српски</a> · <a href="uk.md" lang="uk" dir="auto">Українська</a> · <a href="kk.md" lang="kk" dir="auto">Қазақша</a> · <a href="hy.md" lang="hy" dir="auto">Հայերեն</a> · <a href="he.md" lang="he" dir="auto">עברית</a></p>

<p align="center" dir="ltr"><a href="ur.md" lang="ur" dir="auto">اردو</a> · <a href="ar.md" lang="ar" dir="auto">العربية</a> · <a href="fa.md" lang="fa" dir="auto">فارسی</a> · <a href="ps.md" lang="ps" dir="auto">پښتو</a> · <a href="ne.md" lang="ne" dir="auto">नेपाली</a> · <a href="mr.md" lang="mr" dir="auto">मराठी</a> · <a href="hi.md" lang="hi" dir="auto">हिन्दी</a> · <a href="bn.md" lang="bn" dir="auto">বাংলা</a> · <a href="pa.md" lang="pa" dir="auto">ਪੰਜਾਬੀ</a> · <a href="gu.md" lang="gu" dir="auto">ગુજરાતી</a></p>

<p align="center" dir="ltr"><a href="ta.md" lang="ta" dir="auto">தமிழ்</a> · <a href="te.md" lang="te" dir="auto">తెలుగు</a> · <a href="kn.md" lang="kn" dir="auto">ಕನ್ನಡ</a> · <a href="ml.md" lang="ml" dir="auto">മലയാളം</a> · <a href="th.md" lang="th" dir="auto">ไทย</a> · <a href="lo.md" lang="lo" dir="auto">ລາວ</a> · <a href="my.md" lang="my" dir="auto">မြန်မာ</a> · <a href="ka.md" lang="ka" dir="auto">ქართული</a> · <a href="ko.md" lang="ko" dir="auto">한국어</a> · <a href="am.md" lang="am" dir="auto">አማርኛ</a></p>

<p align="center" dir="ltr"><a href="km.md" lang="km" dir="auto">ខ្មែរ</a> · <a href="ja.md" lang="ja" dir="auto">日本語</a> · <a href="zh-Hans.md" lang="zh-Hans" dir="auto">简体中文</a> · <a href="zh-Hant.md" lang="zh-Hant" dir="auto">繁體中文</a></p>
