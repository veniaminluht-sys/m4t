# Changelog

Kõik olulised muudatused dokumenteeritakse siin.

## [2026.12.15-v13.1] — parandus

### Fixed
- Öörežiim paistis iPhone'i Safaris hall ja udune. Põhjus: Safari hägustus (backdrop-filter) võtab tausta juurelemendilt (`html`), millel polnud värvi, nii et poolläbipaistva klaasi alt paistis valge. Nüüd on `html`-il režiimi taustavärv ja klaaspinnad on läbipaistmatumad (80 %).
- Service workeri puhver `m4t-2026.12.15-v13.1`, et telefonid saaksid uue versiooni.

## [2026.12.15-v13] — haru `feature/m4t-v13-field` · „Väli”

Ehitatud v12 (lõplik kujundus) peale. Eesmärk: vähem klõpse ja vähem arvamist välitingimustes. Väravate loogika jäi samaks: `tests/probe.py` annab kõigis 24 stsenaariumis sama otsuse kui v12. Erinevus on ainult kontroll-lehe punktide arvus (29 → 31).

### Added
- **Treeninglend**: uus mall, 12 harjutust edukriteeriumidega ja 6 harjutusega põhikomplekt. Harjutuste valik on plaanis. Lennuvaates märgitakse iga harjutuse tulemus (Tehtud / Osaliselt / Jäi ära). Märkimata harjutus läheb päevikusse kui „Jäi ära”. Päevikus on filter Treening ja kokkuvõte (lende ja aeg), CSV-s veerud `mall` ja `harjutused`.
- **Asukoha kiirsisestus avakuval**: kui asukoht puudub, on järgmise sammu kohal GPS-nupp, koordinaatide väli ning salvestatud ja varasemate lendude kohad. Plaani ei pea avama.
- **Koordinaadid** (`geo.js`, arvutus seadmes): MGRS (WGS84) ja L-EST97 (EPSG:3301, X = põhi, Y = ida). Neid saab kleepida ja need kuvatakse plaanis ja SOS-aknas. „Kopeeri” annab kraadid, MGRS-i ja L-EST97. Täpsus on kontrollitud sõltumatute teekide vastu (`tests/geo_check.py`: pyproj, mgrs, astral), viga alla 1 mm.
- **Salvestatud kohad** (kuni 30, ainult seadmes).
- **Tuul lennukõrgusel**: Open-Meteo 10/80/120 m mudeltuul interpoleeritakse logaritmiliselt plaani kõrgusele. Üle 12 m/s annab punase ilmavärava.
- **Õhuniiskus ja jäätumine**: kui temperatuur on −10…+3 °C ja niiskus ≥ 90 %, on hoiatus.
- **Valgus**: tsiviilhämarik arvutatakse plaani asukoha ja kellaaja järgi. Kui lend jääb väljapoole tsiviilhämarikku, on ilmaväravas hoiatus.
- **Talvised kontrollpunktid**: „Kerel, propelleritel ja anduritel pole jääd, lund ega kondensaati” ja „Jäätumisoht hinnatud”.
- **Operatsiooni andmed**: kategooria (riiklik / A1-A3 / A2 / erikategooria) ja nähtavus (VLOS / EVLOS / BVLOS). Need lähevad päevikusse ja CSV-sse. Vihjed: VLOS üle 500 m, BVLOS avatud kategoorias, üle 120 m, EVLOS ilma vaatlejata.
- **Malli riskisoovitused**: soovitus on nähtav iga riski juures. Nupp täidab ainult hindamata read. Kinnitab alati piloot.
- Testid H1–H6 ja `tests/geo_check.py`.

### Changed
- Kella juures on ajavöönd (EET/EEST), plaani kellaaja juures samuti.
- Avakuva õhuruumi real: kui andmestik on AIRAC-tsüklist maas, on kirjas, mitu tsüklit, ja et Droonikaart ning NOTAM-id on kohustuslikud.
- Korduvad sündmused koondatakse üheks kirjeks loenduriga. Plaani kuupäeva nihutamine logitakse ainult kuupäeva vahetusel.
- Akude arvutuses on varuaku kirjas („sh 1 varuaku”).
- Service workeri puhver on nüüd `m4t-2026.12.15-v13`, `geo.js` on puhvris.

### Ei muutunud
- v12 kujundus ja päeva/öö režiim, `zones.js` (SHA-256 sama), CSP, salvestusvõti ja andmeskeem (`v:1`, uued väljad on lisanduvad ja neid kontrollitakse importimisel). Vanad ekspordid impordivad (test H6).

### Rollback
- Tagasipööramine: `git revert` selle haru ühendamise commit'ile. Andmed jäävad alles. Uued väljad (kohad, harjutused, kategooria) jäävad salvestusse, aga v12 ignoreerib neid.

## [2026.12.14-v12] — haru `feature/v12-final-visual`

Lõplik kujundus, mis lähtub telefonist välitingimustes: päike, kindad, üks käsi vaba. Suund on lennunduse professionaalne tööriist: rahulik, selge ja suurte numbritega. Kujundusotsused on läbi arutatud omanikuga (14.12.2026).

### Added
- **Päeva- ja öörežiim.** Päeval on hele merehall taust, valged kaardid ja peaaegu must tekst, ilma klaasi ja varjudeta (põhiteksti kontrast 15,6:1). Öösel on **cyberpunk-klaas**: päris klaaspaneelid hägustusega sügava merevärvi gradientvalguse (tsüaan, magenta) kohal, õhukesed helendavad tsüaanservad, aktiivsel valikul magentavihje ja otsuse kirjal kerge neoonkuma. Olekuvärvid (OK, hoiatus, stopp) on ilma kumata ja eraldi, valget pinda pole. Kui brauser hägustust ei toeta või kasutaja on valinud väiksema läbipaistvuse, on pinnad läbipaistmatud. Omanik valis selle 14.12.2026 häkkeri/terminali stiili asemel, sest see jätab olekuvärvid eristatavaks.
- **Automaatne vahetus päikese järgi.** Päikesetõus ja -loojang arvutatakse telefonis plaani asukoha järgi, ilma võrguta. Päises on päikese/kuu lüliti, mis kehtib kuni järgmise tõusu või loojanguni. Seadetes on valikud automaatne, päev, öö ja telefoni järgi.
- **Uus avakuva.** Üleval on otsus suurelt koos põhjusega ja väike skoobiskeem. All on neli kontrolli suurte ridadena (olek ja peamine väärtus) ning üks nupp järgmise sammu jaoks, näiteks „Lisa asukoht“, „Kinnita ilm“ või „Lõpeta kontroll-leht“. Lennuvaatesse saab ka kontrolle lõpetamata (endine stardi kinnitus). Hoiatusi näidatakse ainult siis, kui need ei ole juba näha nelja kontrolli ridadel.
- **Uus kontroll-leht.** Kogu rida on üks puuteala. Paremal on eraldi ✕ probleemi märkimiseks. Rühmad on kokkuvolditavad ja lõpetatud rühm volditakse ise kokku. Ülal on kleepuv edenemisriba.
- **Lennuvaade.** Taimer on suur ja selle all on aku aja riba ning „aega alles“. Need muutuvad merevaigukollaseks 5 minutit enne plaanitud aku aja lõppu ja punaseks selle lõppedes. Märkenupud on suured. Lennu ajal ei kustu ekraan, kui brauser seda toetab (Screen Wake Lock), ja telefonis on alumine riba peidus.
- **Menüü.** Telefonis on all neli nuppu (Plaan, Valmidus, Lend, Päevik). Juhend, Seaded, Intsidendid, Otsing ja režiimi vahetus on päise menüüs. Lauaarvutis on vasakul kõik moodulid.
- **Seaded → „Andmed ja süsteem“.** Siin on andmeallikad, õhuruumi andmestiku kontroll, diagnostika ja olekute selgitus (varem v11.1 paremas infopaneelis).
- Testid G1–G6: menüü, päise olekud, andmed seadetes, avakuva, päeva- ja öörežiimis ülevoolu puudumine ning päikese arvutus koos lülitiga. E3 kontrollib nüüd kontrasti mõlemas režiimis.

### Changed
- Palett on merevägi. Aktsent on öösel tsüaan #00B8D9 ja päeval petrool #00668A. Roheline, merevaigukollane ja punane on ainult olekute jaoks. Nurgad on teravad (2 px).
- Inter on kõigi tekstide jaoks ja JetBrains Mono ainult numbritele ja koordinaatidele. Suurtähtedega mono-silte enam ei ole. Väikseim tekst on 14 px, puutealad vähemalt 48 px ning peamised read ja nupud 56–72 px.
- Kaunistused (kärjed, joonlauad, nummerdused, raaminurgad, klaasiefekt paneelidel) on eemaldatud. Iseloomu annavad otsuse kirjatüüp (öösel kontuuriga), mono-numbrid ja skoobiskeem.
- Aku hoiatus tuleb 5 minutit (varem 2 minutit) enne plaanitud aku aja lõppu.
- Service workeri puhver on `m4t-2026.12.14-v12`.

### Removed
- Teemad Taktikaline klaas, Antratsiit, Neoon ja Grafiit ning nende stiilid (umbes 18 kB CSS-i). Salvestatud teema viiakse üks kord režiimile „automaatne“. Andmed ei muutu.
- Elava kärjetausta valik seadetest.
- Töölaua paneelid (ilmaruudustik, tsoonide nimekiri, riskiriba, ajajoon, süsteemipaneel) avakuvalt. Sama info on moodulites ja seadetes.

### Ei muutunud
- Väravate loogika (24 stsenaariumi on identsed v11-ga), `zones.js`, hädaabinumbrid, andmeskeem ja salvestusvõti, eksport (CSV, print/PDF, JSON) ja CSP.

### Rollback
- `git revert` selle haru ühendamise commit'ile. Andmeid see ei mõjuta. Kui omanik soovib vana kujundust, on see versioonis v11 (`main` enne ühendamist).

## [2026.12.14-v11.1] — haru `feature/v11-tactical-glass`

### Added
- **Olekuriba päises** (laius ≥1180 px): versioon, GPS, ilm, õhuruumi andmestik, kohalik salvestus, kuupäev ja kohalik kellaaeg ning UTC. Kitsamal ekraanil on samad neli olekut juhtimistöölaua ülaosas.
- **Usaldusolekud.** Iga andmeallika juures on üks kuuest olekust: kontrollitud, kontrollimata, aegunud, puudub, viga või töötab. Olekut eristab ikooni kuju, värv ja ekraanilugejale loetav nimi, nii et see ei sõltu ainult värvist. Kontrollimata õhuruumi andmestik ei saa kunagi olekut „kontrollitud”.
- **Külgmenüü lauaarvutis** sisaldab kõiki mooduleid rühmades Ettevalmistus, Operatsioon ja Süsteem: Juhtimine, Lennuplaan, Ilm, Õhuruum, Riskid, Kontroll-leht, Lend, Lennupäevik, Intsidendid, Juhend ja Seaded. Väravate juures on oleku märk. Telefonis jääb alumisele ribale viis põhietappi.
- **Parem infopaneel** (laius ≥1600 px): andmeallikad koos allika ja ajaga, õhuruumi andmestiku kontroll (väljaanne, kehtivus, kontrollija, AIRAC-tsükkel), süsteemi diagnostika (versioon, salvestus, fotod, võrk, võrguta puhver), viimased sündmused ja olekute selgitus. Kitsamal ekraanil on sama sisu töölaual paneelina „Andmeallikad ja süsteem”.
- **Operatiivsed hoiatused** töölaual. Need tuletatakse ainult väravatest, plaanist ja süsteemi olekust, näiteks puuduv asukoht, kontrollimata andmestik, aegunud või ebaõnnestunud ilm, liiga vähe akusid, kõrgus üle 120 m, võrguta olek või salvestustõrge. Iga hoiatus avab vastava mooduli.
- Kiirvalikud: Plaan, Ilm, Kontroll-leht, Päevik.
- Testid G1–G5: külgmenüü, olekuriba, infopaneel, hoiatused ja kõik teemad.

### Changed
- Taktikalise teema palett vastab juhisele: pind #141C26, klaas rgba(20,29,41,.62), teine klaas rgba(30,42,56,.48), servad rgba(180,205,225,.13), teine aktsent #6C91A8, tekst #E8EDF2 / #91A0AE / #5E6C7A. Kõige tuhmimat tooni kasutatakse ainult kaunistusena, mitte loetava teksti jaoks.
- Klaas on neljas kihis: raam (päis, menüü, infopaneel), paneel, sisemine rida ja dialoog. Igal kihil on oma läbipaistvus ja hägusus. Kui brauser `backdrop-filter`'it ei toeta või kasutaja on valinud väiksema läbipaistvuse (`prefers-reduced-transparency`), kasutatakse läbipaistmatut pinda.
- Taust: insenerivõrk, registreerimismärgid, ehitusjooned ja pehme valgus. See on liikumatu ja tuhm.
- Igal mooduli päisel on indeks (M4T / 01 …) ja mõõtejoon.
- Service workeri puhver on `m4t-2026.12.14-v11.1`.

### Fixed
- Lauaarvuti külgmenüüs ei kuvatud seadete nuppu: CSS-i järjekorra viga, mis oli olemas alates v10-st.

### Ei muutunud
- Väravate loogika, otsused (24 stsenaariumi on identsed v11-ga), `zones.js`, hädaabinumbrid, salvestusvõti ja andmeskeem, eksport (CSV, print/PDF, JSON) ja CSP.

### Rollback
- `git revert` selle haru ühendamise commit'ile. Andmeid see ei mõjuta, sest salvestuse skeem ei muutunud.

## [2026.12.14-v11] — haru `feature/m4t-tactical-glass`

### Added
- Uus vaikimisi teema **„Taktikaline klaas”**: tume tehniline põhi (#080B10), poolläbipaistvad klaaspaneelid (`backdrop-filter` blur, `@supports` varulahendusega), valgustatud servad, kärje- ja koordinaadimotiiv ning mõõtejoonlauaga paneelipäised. Kali Linuxi brändingut, logosid ega graafikat ei kasutata.
- Valmiduse vaade on nüüd **juhtimistöölaud**: otsus ja start, lennu ettevalmistuse ülevaade, ilmaluure, õhuruum, riskiülevaade ja tegevuste ajajoon. Laiusel ≥1280 px on paigutus 12-veeruline ja asümmeetriline, tahvlil 2-veeruline ja telefonis ühe veeruga.
- Iga paneel näitab ainult salvestatud andmeid. Kui andmeid pole, on paneelil kiri „andmed puuduvad”. Simuleeritud telemeetriat ega näidisandmeid pole.
- Ajajoonel on viimased sündmused ja kolm viimast lendu (kuupäev · kell · kestus minutites). Lennurea vajutus avab selle lennu päevikus.
- Fondid on Inter (liides) ja JetBrains Mono (tehnilised väärtused). Mõlemad asuvad samas repos kaustas `fonts/` (SIL OFL 1.1, litsentsid kaasas) ja on service workeri puhvris, nii et need töötavad ka võrguta.
- Ilmapäringu nupul on laadimise ajal tagasihoidlik spinner (`aria-busy`).

### Changed
- CSP lisandus on ainult `font-src 'self'`. Väliseid hoste ei lisatud ja `connect-src` on endiselt ainult `api.open-meteo.com`.
- Service workeri puhver on nüüd `m4t-2026.12.14-v11`. Vana `m4t-` puhver kustutatakse, teiste rakenduste puhvreid ei puututa.
- Varasemad kasutajad viiakse üks kord uuele teemale (`themeV: 11`). Kes oli valinud Grafiidi, jääb Grafiidi juurde. Antratsiit, Neoon ja Grafiit on seadetes alles.
- Animatsioonid on lühikesed ja `prefers-reduced-motion` korral välja lülitatud.

### Ei muutunud
- Väravate loogika, otsused, `zones.js`, hädaabinumbrid, salvestusvõti ja andmeskeem jäid samaks. Kõik vaated (plaan, ilm, õhuruum, risk, kontroll, lend, päevik, intsident, abi, seaded) on alles.

### Rollback
- Seadetes saab valida teema „Antratsiit” (v10 välimus). Täielik tagasipööramine: `git revert` selle haru ühendamise commitile. Andmeid see ei mõjuta.

## [2026.12.14-v10] — haru `feature/m4t-p0-safety`

### Added
- `meta.js`: üks keskne koht andmestike metaandmetele (allikas, väljaanne/AIRAC, kehtivus, koostamise ja kontrollimise kuupäev, kontrollija, staatus, katvus ja piirangud).
- AIRAC-tsükli arvutus (28 päeva, võrdluspunkt 25.01.2024). Rakendus näitab, mitu tsüklit on andmestikust uuemad. Ametlik kontroll aegub automaatselt järgmise tsükli algusel.
- Õhuruumi vaatesse andmestiku seisu paneel: „Hõlmab / Ei hõlma”, eristab „andmed olemas” ja „ametlikult kontrollitud”.
- Valmiduse vaatesse hoiatusriba kontrollimata andmestiku kohta ja püsiv märkus, et rakendus ei anna lennuluba.
- Ilmavaatesse allikas, päringu aeg ja vanus, prognoositund, plaanitud aeg, prognoosi asukoht, ühikud, aegumise reegel ja veaolek.
- Lennupäevikusse otsing ja filtrid (see kuu, intsidendiga, lahtiste kontrollidega, järelkontroll pooleli).
- Lennuplaani väljade valideerimine nähtavate veateadetega. Vigane väärtus ei kirjuta kehtivat üle.
- Päises „VÕRGUTA” märk ja teade, et andmed on viimasest laadimisest.
- Uus vaikimisi teema „Antratsiit”: rahulik grafiit, teraksinine aktsent, messingvärvi märk, ilma neoonhelenduseta. Kärjemotiiv on ainult operatiivpaneelide tagasihoidlik struktuur.
- Varukoopia vaatamine seadetes, kui varasemat salvestust ei saanud lugeda.

### Changed
- **Otsuse sõnastus:** „Valmis stardiks” on asendatud tekstiga „Kontrollnimekiri läbitud”. Selle juures on märge, et ametlikud kontrollid ja piloodi otsus on vajalikud. Nupp „Alusta lendu” on asendatud tekstiga „Lennuvaatesse · otsus on piloodil”.
- **Uus kollane otsus „Kontrollnimekiri läbitud · andmestik kontrollimata”.** Kõik neli kontrolli on tehtud, aga õhuruumi andmestik pole ametlikult kontrollitud. Start eeldab kinnitust, et ametlikud allikad on üle vaadatud.
- **Õhuruumi värav jääb pärast piloodi kinnitust kollaseks**, kuni andmestik on `meta.js` järgi kontrollitud praeguses AIRAC-tsüklis.
- **Ilm vajab alati piloodi kinnitust.** Automaatne hinnang ei ole enam roheline. Kontroll-lehe automaatsed ilmapunktid loevad alles pärast ilma kinnitust.
- **Ilm aegub ka siis, kui** plaani asukoht nihkub üle 5 km, plaani tund ei vasta prognoositunnile või prognoos ei kata plaanitud aega. Varem kasutati vaikselt jooksva tunni prognoosi.
- Open-Meteo päringusse lähevad ümardatud koordinaadid (2 komakohta). Prognoosi ulatus on 7 päeva.
- Hädaabinumbrite, SOS-juhiste ja juhendi „Kontrollitud 21.11.2026” on nüüd märgitud lähtekoodi väiteks, mida selles versioonis uuesti ei kontrollitud. Numbreid ega juhiseid ei muudetud.
- NATO-viited on eemaldatud. Rakendus ütleb, et ta ei ole sertifitseeritud ega akrediteeritud.
- Rakenduse nimi manifestis ja pealkirjas: „MATRiCE 4T · lennueelne kontroll”.
- Varasemad kasutajad viiakse üks kord uuele vaikimisi teemale. Kärjeanimatsioon on vaikimisi väljas. Neoon- ja Grafiitteema on seadetes alles.

### Fixed
- Plaani aja tänasele nihutamine nullis ilma ajatempli, mistõttu eilne ilm võis paista värske.
- Prognoos plaanitud aja kohta, mis jäi prognoosi ulatusest välja, asendati vaikselt jooksva tunni prognoosiga.
- Rikutud `localStorage` kirjutati käivitusel vaikselt üle. Nüüd jääb algne sisu varukoopiana alles ja kasutaja saab teate.
- Service worker kustutas kõik sama päritolu puhvrid, ka teiste GitHub Pagesi rakenduste omad.
- Service worker registreerub kõigis turvalistes kontekstides (ka `localhost`), mitte ainult `https:` all.

### Security
- CSV eksport neutraliseerib valemina tõlgendatavad lahtrid.
- Import: kinnitus enne andmete asendamist, selged veateated (suurus, JSON, skeemi versioon). Vigane import ei muuda midagi.
- Eksport sisaldab `_meta` plokki (rakendus, versioon, skeem, aeg).
- IndexedDB puudumisel on fotode lisamise juures arusaadav teade.

### Known limitations
- Õhuruumi andmestik (`zones.js`) on ametlikult kontrollimata. Selle viide „AIP AMDT 09/2026, kehtib 01.10.2026” on lähtekoodi väide. AIRAC-kalendri järgi algasid pärast seda tsüklid 29.10.2026 ja 26.11.2026. Koordinaate ega tsoone ei muudetud.
- Telefoninumbrid, SOS-juhised, juhendi õigusviited ja tootja piirid on lähtekoodist muutmata kujul ja selles versioonis kontrollimata.
- Käsitsi sisestatud ilm ei ole seotud asukohaga. Aegumise määrab ainult vanus.
- Fotod ei ole JSON-ekspordis.
- `app.js` on endiselt üks fail. Moodulite eraldamine (etapp 4) on järgmine samm, nüüd kui regressioonitestid on olemas.
- GitHubi PR ja GitHub Pagesi avaldamine on tegemata (vt `TEST_RESULTS.md`, F6).

### Tagasipööramine
1. Kui muudatused on PR-ina: sulge PR ilma merge'ita. Muudatus `main` harusse ei jõua.
2. Kui on juba merge'itud: `git revert <merge-commit>` ja push. Ajalugu ei kustutata ja force-push'i pole vaja.
3. GitHub Pages näitab pärast revert'i uuesti v9 faile. Kasutajate seadmetes kustutab v9 service worker v10 puhvri (`m4t-2026.12.14-v10`) ise.
4. Kasutaja andmed (`localStorage`, IndexedDB) jäävad mõlemas suunas alles. v9 loeb v10 salvestust, sest skeemi versioon on endiselt 1 ja uued väljad jäetakse lihtsalt kõrvale. Teemaks jääb siis v9 vaikimisi neoonteema.
