<h1 align="center"><img src="../../src/public/xa.png" alt="" width="42" height="42" align="absmiddle"> XA Charts</h1>

<p align="center"><strong>Δωρεάν γραφήματα και ειδοποιήσεις τιμών κρυπτονομισμάτων για Windows</strong><br>Συγκρίνετε τιμές σε πραγματικό χρόνο σε διαφορετικά ανταλλακτήρια, μελετήστε τέσσερα γραφήματα δίπλα δίπλα και ορίστε ειδοποιήσεις που παραμένουν ενεργές αφού κλείσετε την καρτέλα του προγράμματος περιήγησης.</p>

<p align="center"><a href="#market-data"><kbd>Απαιτούνται κλειδιά API · Όχι</kbd></a> &nbsp; <a href="#market-data"><kbd>Απαιτείται εγγραφή σε ανταλλακτήριο · Όχι</kbd></a> &nbsp; <a href="#market-data"><kbd>Τηλεμετρία εφαρμογής · Καμία</kbd></a> &nbsp; <a href="#license"><kbd>Κόστος · Δωρεάν</kbd></a></p>

<p align="center"><a href="https://xacharts.com/">xacharts.com</a> · <a href="https://github.com/xa-btc/xa-charts/releases/latest"><kbd>↓ Λήψεις για Windows x64</kbd></a> · <a href="#get-started">Ρύθμιση</a> · <a href="#build-the-four-chart-view">Οδηγός βήμα προς βήμα</a> · <a href="#set-a-price-alert">Ειδοποιήσεις τιμών</a> · <a href="#known-issues">Γνωστά προβλήματα</a> · <a href="#build-from-source">Μεταγλώττιση από τον πηγαίο κώδικα</a> · <a href="../../CHANGELOG.md">Ιστορικό αλλαγών</a> · <a href="#languages">74 Γλώσσες</a> · <a href="../../README.md">English</a></p>

<p align="center"><a href="../../docs/workspace.png"><img src="../../docs/workspace.png" alt="Τέσσερα γραφήματα με ωριαία κεριά για BTC, ETH, SOL και HYPE δίπλα σε μια λίστα παρακολούθησης του Coinbase"></a></p>

<p align="center"><em>Το στιγμιότυπο οθόνης δείχνει μια προσωπική βιβλιοθήκη με 2.519 δείκτες. Το πακέτο για Windows περιλαμβάνει <a href="../../Indicators/XA/">69 δείκτες XA</a>.</em></p>

## Περισσότερες δυνατότητες για εξερεύνηση

| Γράφημα | Δείκτες | Αγορές |
| :--- | :--- | :--- |
| Ταξινόμηση γραφήματος (57) · 1×1 – 8×8 | <a href="../../Indicators/XA/">69 δείκτες XA</a> | Σύγκριση αγορών |
| Σχεδιαστικά | Προφίλ Όγκου | Ειδοποιήσεις τιμής |
| Επαναλήψεις | Επεξεργαστής Pine | Εμπορικό ταξίδι με χαρτί |

- Σε ένα γράφημα σε USD, επιλέξτε <strong>Σύγκριση αγορών</strong> για να ελέγξετε την τιμή του ίδιου περιουσιακού στοιχείου σε διαφορετικά ανταλλακτήρια.
- Προσθέστε τις ζώνες Bollinger από την ενότητα <strong>Δείκτες</strong> ή εξετάστε ένα σενάριο στο <strong>Επεξεργαστής Pine</strong>. Η συμβατότητα με την Pine διαφέρει ανάλογα με το σενάριο.
- Εξασκηθείτε στο πρόγραμμα περιήγησης με την επιλογή <strong>Εμπορικό ταξίδι με χαρτί</strong>. Οι εικονικές εντολές δεν αποστέλλονται ποτέ σε χρηματιστή.

<strong>Αντιγραφή .pine</strong> → <strong>Indicators/</strong> → <strong>Δείκτες</strong> → <strong>Ανανέωση</strong>

<a name="get-started"></a>

## Πρώτα βήματα στα Windows x64

Από την ενότητα <a href="https://github.com/xa-btc/xa-charts/releases/latest">Λήψεις για Windows</a>, επιλέξτε το πρόγραμμα εγκατάστασης ή το αρχείο ZIP της φορητής έκδοσης, ανάλογα με τη διαθεσιμότητα, ή <a href="#build-from-source">μεταγλωττίστε την εφαρμογή από τον πηγαίο κώδικα</a>. Τα πακέτα για Windows δεν φέρουν ψηφιακή υπογραφή. Πριν ανοίξετε το αρχείο, συγκρίνετε το άθροισμα ελέγχου του με την αντίστοιχη τιμή στην ενότητα <code>SHA256SUMS.txt</code>.

Και τα δύο πακέτα για Windows περιλαμβάνουν το Node.js. Δεν χρειάζεται να το εγκαταστήσετε ξεχωριστά.

1. Εκτελέστε το πρόγραμμα εγκατάστασης ή αποσυμπιέστε το ZIP σε έναν φάκελο όπου έχετε δικαίωμα εγγραφής. Διατηρήστε το <code>XA Charts.exe</code> μαζί με τα συνοδευτικά αρχεία του.
2. Εκτελέστε το <code>XA Charts.exe</code> μία φορά. Ελέγξτε την ενότητα <strong>Πηγές δεδομένων</strong> και επιλέξτε <strong>Ανοίξτε χάρτη</strong> αν το πρόγραμμα περιήγησης δεν ανοίξει αυτόματα. Η προεπιλεγμένη τοπική θύρα είναι η <code>4337</code>.
3. Ανοίξτε την ενότητα <strong>Λίστα παρακολούθησης</strong> και επιλέξτε ένα ανταλλακτήριο και ένα ζεύγος συναλλαγών, για παράδειγμα <code>BTC-USD</code> στο Coinbase.

Χρησιμοποιείτε ήδη το XA Charts; <a href="../../packaging/README.md#upgrade-a-workspace">Δημιουργήστε αντίγραφο ασφαλείας του χώρου εργασίας σας</a> πριν αντικαταστήσετε οποιοδήποτε αρχείο.

<a name="build-the-four-chart-view"></a>

## Δημιουργήστε την ίδια προβολή με τέσσερα γραφήματα

Άλλαξε η τιμή του Bitcoin πριν από την τιμή του Ether; Ευθυγραμμίστε τα κεριά τους για να δείτε ποια τιμή άλλαξε πρώτη.

1. Στην ενότητα <strong>Διάταξη γραφήματος</strong>, επιλέξτε <code>2×2</code>. Διατηρήστε και τα τέσσερα γραφήματα στην ίδια ομάδα.
2. Στην ενότητα <strong>Σύγχρονη στη διάταξη</strong>, ενεργοποιήστε τις επιλογές <strong>Χρονικό διάστημα</strong>, <strong>Εύρος ημερομηνίας</strong> και <strong>Κυκλικός δείκτης</strong>. Αφήστε την επιλογή <strong>Σύμβολο</strong> απενεργοποιημένη ώστε κάθε γράφημα να διατηρεί το δικό του ζεύγος.
3. Επιλέξτε διαδοχικά τα τέσσερα γραφήματα και ορίστε για το καθένα το αντίστοιχο ζεύγος από τη λίστα παρακολούθησης του Coinbase, με τη σειρά <code>BTC-USD</code>, <code>ETH-USD</code>, <code>SOL-USD</code> και <code>HYPE-USD</code>. Μπορείτε να χρησιμοποιήσετε οποιοδήποτε άλλο διαθέσιμο ζεύγος.
4. Επιλέξτε <code>1h</code> και μετακινήστε το σταυρόνημα για να συγκρίνετε την ίδια χρονική στιγμή και στα τέσσερα γραφήματα. Για να αποθηκεύσετε μια εικόνα, επιλέξτε <strong>Αποθήκευση φωτογραφίας</strong> → <strong>Αποθήκευση διάταξης PNG</strong>.

Το διάστημα συγχρονίζει τη διάρκεια των κεριών. Το εύρος ημερομηνιών συγχρονίζει τη μεγέθυνση.

<a name="set-a-price-alert"></a>

### Ορίστε μια ειδοποίηση τιμής

1. Στο ενεργό γράφημα, επιλέξτε <strong>+ Προειδοποίηση</strong>. Στο πεδίο <strong>Προϋπόθεση</strong> επιλέξτε <strong>η τιμή διασχίζει το επίπεδο</strong>, εισαγάγετε μια τιμή και στο πεδίο <strong>Παραδοχή</strong> επιλέξτε <strong>Μόνο η καταγραφή ημερολογίου ειδοποιήσεων</strong>.
2. Επιλέξτε <strong>Δημιουργία προειδοποίησης</strong>. Όταν η τιμή περάσει το όριο που ορίσατε, ελέγξτε την ενότητα <strong>Ιστορικό ειδοποιήσεων</strong>.

Αφήστε την εφαρμογή υπολογιστή να εκτελείται και μην αφήσετε τον υπολογιστή να περάσει σε αναστολή λειτουργίας. Για τους ήχους και τις αναδυόμενες ειδοποιήσεις χρειάζεται ανοιχτή καρτέλα στο πρόγραμμα περιήγησης. Μια διακοπή της ροής δεδομένων μπορεί να αφήσει κενά στο ιστορικό ειδοποιήσεων.

<a name="market-data"></a>

## Δεδομένα αγοράς και απόρρητο

Τα γραφήματα πραγματικού χρόνου χρησιμοποιούν τα δημόσια API των ανταλλακτηρίων. Μπορείτε να παρακολουθείτε τιμές χωρίς λογαριασμό ή κλειδί API. Στην ενότητα <strong>Πηγές δεδομένων</strong>, επιλέξτε ποιες ροές δεδομένων επιτρέπεται να συνδέονται.

Το XA Charts δεν στέλνει στατιστικά χρήσης. Οι πάροχοι βλέπουν τα αιτήματα για δεδομένα αγοράς. Οι προαιρετικές διασυνδέσεις ενδέχεται να απαιτούν διαπιστευτήρια και να στέλνουν ειδοποιήσεις στους προορισμούς που επιλέγετε.

<a name="known-issues"></a>

## Γνωστά προβλήματα

Ορισμένα ανταλλακτήρια αποκλείουν αιτήματα βάσει της χώρας της IP. Ενδέχεται επίσης να υπάρχουν διακοπές υπηρεσίας. Χρησιμοποιήστε VPN μόνο αν το επιτρέπουν η τοπική νομοθεσία και οι όροι του ανταλλακτηρίου.

1. <strong>XA Charts.exe</strong> → <strong>Πηγές δεδομένων</strong> · <strong>◉ Κατάσταση ροής</strong> → <strong>Πηγές δεδομένων</strong>
2. <strong>Αγορές</strong> → <strong>Αναζήτηση ιστοσελίδας ή ροής</strong> → `Coinbase`
3. Ανταλλακτήριο → **Απενεργοποίηση**

Τα γραφήματα και οι ειδοποιήσεις παύουν να λαμβάνουν δεδομένα από την απενεργοποιημένη πηγή. ↩ Πηγές δεδομένων → Απενεργοποιημένο → Ανταλλακτήριο → **Ενεργοποίηση**

Πρόκειται για πρώιμη έκδοση. Ίσως υπάρχουν σφάλματα που δεν έχουν διορθωθεί ή εντοπιστεί ακόμη.

<a name="build-from-source"></a>

## Μεταγλώττιση από τον πηγαίο κώδικα

Στα Windows x64, χρησιμοποιήστε ένα καθαρό αντίγραφο του πηγαίου κώδικα, ξεχωριστά από τυχόν εγκαταστάσεις που εκτελούνται. Εγκαταστήστε το Node.js 26.15.1+ με npm, την Python 3.12+, τη σταθερή έκδοση της Rust με MSVC και τα Visual Studio Build Tools με C++ και το Windows SDK. Εκτελέστε αυτές τις εντολές στο PowerShell από τον φάκελο του έργου.

```powershell
npm ci
npm test
python -B scripts/build.py --no-pause
& '.\XA Charts.exe'
```

Πριν αντικαταστήσει το εκτελέσιμο αρχείο, το <a href="../../scripts/build.py">σενάριο μεταγλώττισης</a> ελέγχει τις εξαρτήσεις, την αρχιτεκτονική και την έκδοση. Προσθέστε το <code>--offline</code> αν οι κλειδωμένες εκδόσεις των εξαρτήσεων της Rust βρίσκονται στην τοπική κρυφή μνήμη.

Για υπολογισμούς Pine εντός του ίδιου κεριού, το <code>npm run setup:intrabar</code> ελέγχει το περιβάλλον εκτέλεσης της βοηθητικής διεργασίας και κατεβάζει ένα επαληθευμένο αντίγραφο αν χρειάζεται. Τα <a href="../../packaging/README.md">πακέτα για Windows</a> το περιλαμβάνουν ήδη.

## Προστατέψτε τον χώρο εργασίας σας

Εξαγάγετε τις διατάξεις από το πρόγραμμα περιήγησης, κλείστε την εφαρμογή υπολογιστή και δημιουργήστε ένα κοινό αντίγραφο ασφαλείας για τα <code>data/</code> και <code>Indicators/</code>. Για την επαναφορά χρησιμοποιήστε το ίδιο προφίλ προγράμματος περιήγησης, το ίδιο όνομα κεντρικού υπολογιστή και την ίδια θύρα. Η φορητή έκδοση χρησιμοποιεί επίσης τον χώρο αποθήκευσης του προγράμματος περιήγησης.

Όταν αναφέρετε ένα σφάλμα, συμπεριλάβετε την έκδοση, το <code>buildId</code> αν είναι διαθέσιμο, τα βήματα αναπαραγωγής του σφάλματος, το αναμενόμενο αποτέλεσμα και το πραγματικό αποτέλεσμα. Αφαιρέστε προσωπικά στοιχεία, διακριτικά πρόσβασης και σενάρια από τα στιγμιότυπα οθόνης και τα αρχεία καταγραφής. Μην επισυνάπτετε ποτέ βάση δεδομένων ή φάκελο εγκατάστασης.

<a name="license"></a>

## Άδεια χρήσης και συντελεστές

Το XA Charts διατίθεται με την άδεια <a href="../../LICENSE">AGPL-3.0-or-later</a>. Διανείμετε τα δυαδικά αρχεία μαζί με τον αντίστοιχο πηγαίο κώδικα και διατηρήστε τις <a href="../../notices/">νομικές ανακοινώσεις τρίτων</a>. Για τα δεδομένα αγοράς κάθε παρόχου ισχύουν οι δικοί του όροι.

Τα γραφήματα χρησιμοποιούν τη βιβλιοθήκη <a href="https://www.tradingview.com/lightweight-charts/">Lightweight Charts™ by TradingView</a>. Το XA Charts είναι ανεξάρτητο από το TradingView.

<a name="languages"></a>

## 74 Γλώσσες

<p align="center" dir="ltr"><a href="af.md" lang="af" dir="auto">Afrikaans</a> · <a href="az.md" lang="az" dir="auto">Azərbaycanca</a> · <a href="id.md" lang="id" dir="auto">Bahasa Indonesia</a> · <a href="ms.md" lang="ms" dir="auto">Bahasa Melayu</a> · <a href="bs.md" lang="bs" dir="auto">Bosanski</a> · <a href="ca.md" lang="ca" dir="auto">Català</a> · <a href="cs.md" lang="cs" dir="auto">Čeština</a> · <a href="da.md" lang="da" dir="auto">Dansk</a> · <a href="de.md" lang="de" dir="auto">Deutsch</a> · <a href="et.md" lang="et" dir="auto">Eesti</a></p>

<p align="center" dir="ltr"><a href="../../README.md" lang="en" dir="auto">English</a> · <a href="es.md" lang="es" dir="auto">Español</a> · <a href="eu.md" lang="eu" dir="auto">Euskara</a> · <a href="fil.md" lang="fil" dir="auto">Filipino</a> · <a href="fr.md" lang="fr" dir="auto">Français</a> · <a href="ga.md" lang="ga" dir="auto">Gaeilge</a> · <a href="ha.md" lang="ha" dir="auto">Hausa</a> · <a href="hr.md" lang="hr" dir="auto">Hrvatski</a> · <a href="ig.md" lang="ig" dir="auto">Igbo</a> · <a href="is.md" lang="is" dir="auto">Íslenska</a></p>

<p align="center" dir="ltr"><a href="it.md" lang="it" dir="auto">Italiano</a> · <a href="sw.md" lang="sw" dir="auto">Kiswahili</a> · <a href="ku.md" lang="ku" dir="auto">Kurdî</a> · <a href="lv.md" lang="lv" dir="auto">Latviešu</a> · <a href="lt.md" lang="lt" dir="auto">Lietuvių</a> · <a href="hu.md" lang="hu" dir="auto">Magyar</a> · <a href="nl.md" lang="nl" dir="auto">Nederlands</a> · <a href="nb.md" lang="nb" dir="auto">Norsk bokmål</a> · <a href="pl.md" lang="pl" dir="auto">Polski</a> · <a href="pt-BR.md" lang="pt-BR" dir="auto">Português (Brasil)</a></p>

<p align="center" dir="ltr"><a href="pt-PT.md" lang="pt-PT" dir="auto">Português (Portugal)</a> · <a href="ro.md" lang="ro" dir="auto">Română</a> · <a href="sq.md" lang="sq" dir="auto">Shqip</a> · <a href="sk.md" lang="sk" dir="auto">Slovenčina</a> · <a href="sl.md" lang="sl" dir="auto">Slovenščina</a> · <a href="fi.md" lang="fi" dir="auto">Suomi</a> · <a href="sv.md" lang="sv" dir="auto">Svenska</a> · <a href="vi.md" lang="vi" dir="auto">Tiếng Việt</a> · <a href="tr.md" lang="tr" dir="auto">Türkçe</a> · <a href="el.md" lang="el" dir="auto">Ελληνικά</a></p>

<p align="center" dir="ltr"><a href="be.md" lang="be" dir="auto">Беларуская</a> · <a href="bg.md" lang="bg" dir="auto">Български</a> · <a href="mk.md" lang="mk" dir="auto">Македонски</a> · <a href="mn.md" lang="mn" dir="auto">Монгол</a> · <a href="ru.md" lang="ru" dir="auto">Русский</a> · <a href="sr.md" lang="sr" dir="auto">Српски</a> · <a href="uk.md" lang="uk" dir="auto">Українська</a> · <a href="kk.md" lang="kk" dir="auto">Қазақша</a> · <a href="hy.md" lang="hy" dir="auto">Հայերեն</a> · <a href="he.md" lang="he" dir="auto">עברית</a></p>

<p align="center" dir="ltr"><a href="ur.md" lang="ur" dir="auto">اردو</a> · <a href="ar.md" lang="ar" dir="auto">العربية</a> · <a href="fa.md" lang="fa" dir="auto">فارسی</a> · <a href="ps.md" lang="ps" dir="auto">پښتو</a> · <a href="ne.md" lang="ne" dir="auto">नेपाली</a> · <a href="mr.md" lang="mr" dir="auto">मराठी</a> · <a href="hi.md" lang="hi" dir="auto">हिन्दी</a> · <a href="bn.md" lang="bn" dir="auto">বাংলা</a> · <a href="pa.md" lang="pa" dir="auto">ਪੰਜਾਬੀ</a> · <a href="gu.md" lang="gu" dir="auto">ગુજરાતી</a></p>

<p align="center" dir="ltr"><a href="ta.md" lang="ta" dir="auto">தமிழ்</a> · <a href="te.md" lang="te" dir="auto">తెలుగు</a> · <a href="kn.md" lang="kn" dir="auto">ಕನ್ನಡ</a> · <a href="ml.md" lang="ml" dir="auto">മലയാളം</a> · <a href="th.md" lang="th" dir="auto">ไทย</a> · <a href="lo.md" lang="lo" dir="auto">ລາວ</a> · <a href="my.md" lang="my" dir="auto">မြန်မာ</a> · <a href="ka.md" lang="ka" dir="auto">ქართული</a> · <a href="ko.md" lang="ko" dir="auto">한국어</a> · <a href="am.md" lang="am" dir="auto">አማርኛ</a></p>

<p align="center" dir="ltr"><a href="km.md" lang="km" dir="auto">ខ្មែរ</a> · <a href="ja.md" lang="ja" dir="auto">日本語</a> · <a href="zh-Hans.md" lang="zh-Hans" dir="auto">简体中文</a> · <a href="zh-Hant.md" lang="zh-Hant" dir="auto">繁體中文</a></p>
