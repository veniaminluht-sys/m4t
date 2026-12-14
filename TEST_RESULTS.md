# MATRiCE 4T v11.1 (Taktikaline klaas, tööjaam) — testitulemused

Käivitatud 14.12.2026 headless Chrome'is (Playwright). Rakendust serveeriti alamteel `/m4t/` (GitHub Pagesi simulatsioon). Open-Meteo oli asendatud testvastusega (mock) ja muud välisvõrgu päringud olid blokeeritud. Testkood on kaustas `tests/` (`python3 tests/acceptance.py <rakenduse kaust>`).

**Kokku: 52 PASS · 0 FAIL · 1 BLOCKED** (53 testi: jaotised A–F vastavad failile `ACCEPTANCE_TESTS_ET.md`, jaotis G on uus).

## Mida v11.1 juures eraldi kontrolliti

- **Väravad ja otsused:** kõik 24 stsenaariumi annavad täpselt sama tulemuse kui v11 (`tests/probe.py`, võrdlusfail `tests/v111_probe.json` vs `tests/v11_probe.json`). Roheline otsus tuleb ainult stsenaariumis `all_done_dataset_verified`. Lehe vigu, konsoolivigu ega väliseid päringuid ei olnud.
- **Moodulid:** vaated Juhtimine, Lennuplaan, Ilm, Õhuruum, Riskid, Kontroll-leht, Lend, Lennupäevik, Intsident, Juhend ja Seaded on pildistatud laiustel 1920 ja 390 px, töölaud ka 1440 px laiusel. Horisontaalset ülevoolu ega lehe vigu ei olnud.
- **Uued testid G1–G5:** külgmenüü avab kõik 11 moodulit (Intsidendid avab päeviku intsidendifiltriga). Olekuriba näitab tegelikku olekut: puuduv asukoht annab „puudub”, käsitsi sisestatud asukoht „kontrollimata” ja Open-Meteo viga „viga”; kontrollimata andmestik ei ole kunagi „kontrollitud”. Parem infopaneel kuvatakse 1920 px laiusel ja muutub dialoogi ajal inertseks; 1440 px laiusel on sama sisu töölaual. Hoiatused tuletatakse ainult andmetest. Kõik neli teemat töötavad 1920 ja 390 px laiusel ilma ülevoolu ja vigadeta.
- **Võrguta töö (D6, D5, F3):** uus puhver `m4t-2026.12.14-v11.1` asendab v10 ja v11 puhvrid, teiste rakenduste puhvrid jäävad alles ja kasutaja andmed säilivad.

## Teadaolevad piirangud

- Testid käivad headless Chrome'is. Safari ja Firefoxi ning päris telefone (iOS, Android) pole selles keskkonnas testitud.
- `backdrop-filter`'i varulahendus (läbipaistmatu pind) on CSS-is olemas (`@supports`, `prefers-reduced-transparency`), aga brauseris, mis seda omadust ei toeta, pole seda läbi proovitud.
- Võrguta töö on testitud lokaalses serveris. Claude'i sisseehitatud brauseripaneel ei luba service workerit registreerida, seega GitHub Pagesi päris lehel tuleb võrguta režiimi kontrollida telefonis.
- Õhuruumi andmestik (`zones.js`, AIP AMDT 09/2026) on endiselt ametlikult kontrollimata ja AIRAC-i järgi 2 tsüklit maas. Rakendus näitab seda igal pool kollasena. Andmestikku ei muudetud.
- Hädaabinumbreid ja SOS-juhiseid pole selles versioonis uuesti kontrollitud. Olek on „kontrollimata” (lähtekoodi väide 21.11.2026).
- Kaardid on skeemid (mitte navigatsioonikaardid). Põhikaardi kihte rakenduses pole.
- Parem infopaneel kuvatakse alates 1600 px laiusest. Kitsamal ekraanil on sama sisu töölaual eraldi paneelis.

| ID | Test | Tulemus | Tõend |
|---|---|---|---|
| A1 | Avaneb alamteel ilma JS-vigadeta | **PASS** | Avaneb http://127.0.0.1/m4t/index.html (GitHub Pagesi alamtee simulatsioon), 10 vaadet läbitud, 0 konsooli-/lehe viga. Päris GitHub Pagesi URL-il testimata (vt F). |
| A2 | Kõik vaated avanevad | **PASS** | vaated ja tekstimaht: {'ready': 2836, 'plan': 612, 'wx': 1472, 'air': 2340, 'risk': 479, 'chk': 1770, 'flight': 337, 'log': 289, 'help': 1874, 'settings': 2360, 'inc': True} |
| A3 | Navigatsioon hiir/puude/klaviatuur | **PASS** | hiir→plan, klaviatuur Enter→log, Ctrl+K palett=True, puude (mobiil) tap→help |
| A4 | GPS keelatud: kasutatav + põhjus | **PASS** | geolokatsioon keelatud: teade nähtav=True, rakendus kasutatav=True |
| A5 | Käsitsi koordinaadid ja vigase sisendi tagasilükkamine | **PASS** | 'abc'→['', 'Sisesta kümnendkraadid, nt 58,3859. Kraadid-minutid kleebi allolevale väljale.']; '95'→['', 'Laius peab olema −90…90']; käsitsi→['58,3859', '24.4971', True]; DMS kleebe→['58.38583', '24.49722']; kõrgus 900→[60, 'Kõrgus 0…500 m'] |
| A6 | Kontrollnimekiri säilib värskendusel | **PASS** | pärast värskendust S.chk.prop/sd = ['ok', 'bad'] |
| A7 | Lennuaeg ja päevikukirje | **PASS** | taimer käis=True; kirje={'n': 1, 'dur': 3, 'bats': 2, 'note': 'Märkus 1', 'gates': {'wx': 'ok', 'air': 'warn', 'risk': 'ok', 'chk': 'ok'}, 'r': 'log'}; pärast värskendust kirjeid=1 |
| A8 | CSV ja print/PDF väljad | **PASS** | CSV veerge 24, nõutud olemas=True; rida sisaldab märkust ja pilooti; prinditabel sisaldab ala=True, print() kutsuti=True |
| A9 | Intsident seotud lennuga | **PASS** | raport seotud lennuga=True, väli salvestus='Testjuhtum', tekstis lennu nr=True |
| A10 | JSON eksport/import, vigane ei riku | **PASS** | eksport sisaldab _meta=True; 3 vigast importi ei muutnud andmeid=True; kehtiv import küsis kinnitust=True; taastatud märkus='Eksporditav' |
| A11 | Fotod: lisamine, kuvamine, eemaldamine, EXIF | **PASS** | lähtefailis EXIF+GPS=True; salvestatud: {'type': 'image/jpeg', 'size': 10810, 'exif': False, 'cam': False, 'w': 1600, 'h': 1067, 'shown': True}; eemaldamine töötab=True |
| B1 | Õhuruumi versioon ja kontrolli seis nähtav | **PASS** | õhuruumi vaates nähtav: väljaanne, kehtivus, kontrolli staatus, AIRAC; puudu: pole |
| B2 | Kontrollimata andmestik → hoiatus | **PASS** | valmiduse vaates hoiatusriba; otsus=caution, õhuruumi värav=warn (mitte roheline) |
| B3 | Ei kontrolli kõiki alasid/NOTAM-e (nähtav) | **PASS** | õhuruumi vaates „Ei hõlma” loetelu (NOTAM-id, valitsuse alad, uuemad AIRAC-id) ja viide Droonikaardile |
| B4 | Puuduv kriitiline info ei ole roheline | **PASS** | fresh→open; wx_missing→open; no_location→open; forecast_time_not_covered→open; air_unchecked→open; risk_partial→open |
| B5 | Aegunud ilm ei ole roheline | **PASS** | wx_stale_6h→open / ilm stale \| Andmed 6 h vanad; wx_other_location→open / ilm stale \| Ilm on teise asukoha kohta · lae uuesti; verified_wx_stale→open / ilm stale \| Andmed 6 h vanad |
| B6 | Kinnitust vajav ei muutu ise OK-ks | **PASS** | auto_wx_no_confirm→open; chk_auto_wx_only_unconfirmed_wx→open; air_answered_unconfirmed→open; risk_unconfirmed→open; wx_warn_unconfirmed→open |
| B7 | UI ei väida lennuluba | **PASS** | keelatud fraase: pole; roheline olek kuvab: ['Kontrollnimekiri läbitud', 'Lennuvaatesse · otsus on piloodil']; „ei anna lennuluba” nähtav=True |
| B8 | Kõik värava olekud testitud | **PASS** | 24 stsenaariumi; esinenud olekud ['missing', 'ok', 'partial', 'stale', 'stop', 'unchecked', 'warn']; roheline otsus ainult: ['all_done_dataset_verified'] |
| B9 | Geomeetria: sees/väljas/piiril/ring | **PASS** | sünteetiline ruut-ala: sees -2.764 km, väljas 5.812 km, piiril -0.0000 km; airCheck sees={'inside': True, 'touch': True, 'lvl': 3}, ring puudutab={'inside': False, 'touch': True, 'lvl': 2}, väike ring={'inside': False, 'touch': False, 'lvl': 1} |
| B10 | Tsoone pole muudetud | **PASS** | zones.js SHA-256 baseline=1e7827c76c62b308… uus=1e7827c76c62b308… (muutmata=True) |
| C1 | Ilm: päringu ja prognoosi aeg | **PASS** | ilmavaates päringu aeg, prognoositund, asukoht, ühikud, allikas; puudu: pole |
| C2 | Võrgu-/API-/JSON-vead ohutud | **PASS** | {"500": {"err": "viga 500", "gate": "missing", "pageerr": 0, "shown": true}, "badjson": {"err": "vastus oli vigane", "gate": "missing", "pageerr": 0, "shown": true}, "html": {"err": "vastus oli vigane", "gate": "missing", "pageerr": 0, "shown": true}, "abort": {"err": "ei vastanud", "gate": "missing", "pageerr": 0, "shown": true}} |
| C3 | Vana ilm märgitud aegunuks | **PASS** | 6 h vana ilm → stale \| Andmed 6 h vanad |
| C4 | Koordinaadid ainult ilmapäringusse | **PASS** | Open-Meteo päringud: 2, koordinaadid päringus [('58.39', '24.50'), ('58.61', '25.22')] (käsitsi sisestatud 58.61234, 25.21987; teine on GPS-mocki 58.3859, 24.4971 automaatpäring) — kõik ümardatud 2 komakohani; muud välispäringud: pole |
| C5 | CSP ei laienenud | **PASS** | CSP võrreldes baasversiooniga: ainus lisandus on font-src 'self' (oma päritolu fondid, väliseid hoste pole) = True; connect-src: https://api.open-meteo.com; unsafe-eval puudub=True |
| D1 | XSS | **PASS** | 4 süstimiskatset 12 väljas + import, kõik vaated/dialoogid/print renderdatud: käivitus=None, tekkinud aktiivseid elemente=0 |
| D2 | Impordi suurus ja valideerimine | **PASS** | 2,1 MB import tagasi lükatud, andmed muutmata=True; vigased väärtused normaliseeriti: {"lat": "", "lon": "", "alt": 500, "radius": 0, "opWind": 12, "logs": 1, "dur": 86400, "llat": "", "bats": 20, "gates": {}, "contacts": [["Hädaabi", "112"]], "theme": "tactical", "chk": {}} |
| D3 | CSV valemite neutraliseerimine | **PASS** | rida: '1;14.12.2026;16:42;16:42;00:02;\'-2+3;\'\tTAB;Matrice 4T;"\'\rCR";1;"\'=HYPERLINK(""http://x"",""y"")";58.60000;25.20000;\'+SUM(1);60;1000;3;5;-3.5;Andmestikus lähedal alasid pole;;0;;\'@cmd' |
| D4 | Salvestustõrgete teated | **PASS** | localStorage täis → „Salvestamine ebaõnnestus: andmed kehtivad ainult selle seans”; rikutud salvestus → „Salvestatud andmeid ei saanud lugeda. Algne sisu on alles varukoopiana…”, varukoopia alles=True, nupp seadetes=True; IndexedDB puudub → „Fotode salvestus (IndexedDB) pole selles brauseris kättesaadav, nt pri” |
| D5 | SW ei puhverda kolmandaid osapooli | **PASS** | SW registreeritud=True scope=http://127.0.0.1:8931/m4t/; puhvris 14 kirjet (sh 4 fondifaili võrguta kasutuseks), kolmanda osapoole kirjeid=0 |
| D6 | Cache'i uuendus ei kustuta andmeid | **PASS** | puhvrid pärast aktiveerimist: ['teine-rakendus-v1', 'm4t-2026.12.14-v11.1']; kasutaja andmed alles (plan.name='Säilib') |
| D7 | Saladusi ega päris andmeid pole | **PASS** | saladuste mustrid: pole; repos lennupäeviku andmeid: 0. Repos olevad telefoninumbrid on avalikud asutuste numbrid (lähtekoodist). |
| D8 | SECURITY.md: mitte akrediteeritud | **PASS** | SECURITY.md: „ei ole sertifitseeritud ega akrediteeritud”, salastatud teabe keeld olemas, NATO-viide eemaldatud |
| E1 | 360 px ilma horisontaalse kerimiseta | **PASS** | 360 px: horisontaalne ülevool puudub kõigis 10 vaates |
| E2 | Puutealad ≥ 44 px | **PASS** | alla 44×44 px puutealasid: 0 |
| E3 | Kontrast | **PASS** | teema tactical, WCAG kontrastsus (tekst ≥4,5): {'ink/bg': 16.73, 'ink/surface': 14.57, 'ink-muted/surface': 6.41, 'ink-muted/bg': 7.36, 'screen-ink/screen': 15.97, 'screen-muted/screen': 7.29, 'warn/screen': 8.63, 'warn/surface': 7.87, 'ok/screen': 10.59, 'ok/surface': 9.65, 'stop-ink/surface': 7.83, 'accent/surface': 7.24, 'unknown/surface': 7.07, 'on-ok/ok': 10.39, 'on-accent-fill/accent-fill': 7.92, 'on-stop/stop': 5.36, 'stop/surface (ainult täitevärv ja suur tekst, nõue ≥3)': 4.68} |
| E4 | Nähtav fookus | **PASS** | klaviatuurifookus DIV:Asukoht ja plaan: outline solid 2px |
| E5 | Dialoogi fookus | **PASS** | SOS-dialoog: fookus sees=True, taust inert=True, Tab ×40 jääb dialoogi=True, Esc → fookus tagasi SOS-nupule=True |
| E6 | prefers-reduced-motion | **PASS** | reduced-motion tuvastatud=True, taustaanimatsioon peatatud=True, CSS-reegel olemas=True; taustaanimatsioon on uutel kasutajatel vaikimisi väljas |
| E7 | Olek mitte ainult värviga | **PASS** | 21 olekusilti, igaühel tekst + kujund: ['ANDMESTIK KONTROLLIMATA', 'HOIATUS', 'KONTROLLIMATA', 'LÄBITUD', 'OK'] |
| F1 | Ressursid alamteel | **PASS** | lokaalsel alamteel /m4t/ laaditi 8 ressurssi, vigaseid/alamteest väljas: pole. Päris GitHub Pagesi URL: BLOCKED (deploy'd pole tehtud). |
| F2 | Manifest, ikoonid, start_url | **PASS** | {"start": "/m4t/index.html", "scope": "/m4t/", "icons": [["icon-192.png", 200], ["icon-512.png", 200], ["icon.svg", 200]], "startStatus": 200, "linked": "http://127.0.0.1:8941/m4t/manifest.webmanifest"} |
| F3 | Offline teade | **PASS** | võrguta värskendus: leht laadis puhvrist=True, päises VÕRGUTA=True, andmed alles='Testala', ilmavaates võrguta teade=True |
| F4 | CHANGELOG ja versioon | **PASS** | versioon 2026.12.14-v11.1: CHANGELOG.md kirje=True; sama versioon sw.js puhvri nimes=True |
| F5 | Diffis pole ootamatuid kustutusi/binaare | **PASS** | diff main..HEAD: kustutatud faile 0, muudetud binaarfaile 0;  create mode 100644 tests/v11_probe.json |
| F6 | Eraldi haru ja PR | **BLOCKED** | Haru „feature/v11-tactical-glass” on olemas. gh CLI-d selles keskkonnas pole, seepärast tehakse haru üleslaadimine ja pull request brauseri kaudu (vt CHANGELOG / PR). |
| F7 | Tagasipööramise juhis | **PASS** | CHANGELOG.md sisaldab tagasipööramise juhist |
| G1 | Külgmenüü: kõik moodulid, õige vaade | **PASS** | lauaarvuti külgmenüü 11 moodulit ['ready', 'plan', 'wx', 'air', 'risk', 'chk', 'flight', 'log', 'navinc', 'help', 'settings']; iga klõps avas õige vaate=True; Intsidendid → päevik filtriga 'inc'; telefonis 5 nuppu ['ready', 'plan', 'flight', 'log', 'help'] |
| G2 | Olekuriba näitab tegelikku olekut | **PASS** | algolek [['GPS', 'na', 'Puudub: asukoht puudub'], ['Ilm', 'na', 'Puudub: pole laaditud'], ['Õhuruum', 'unv', 'Kontrollimata: AIP AMDT 09/2026'], ['Salvestus', 'on', 'Töötab: kohalik · 0.0 kB']]; käsitsi asukoht → [['GPS', 'unv', 'Kontrollimata: käsitsi']]; Open-Meteo 500 → [['Ilm', 'err', 'Viga: päring ebaõnnestus']]; kontrollimata andmestik pole kunagi 'ver' |
| G3 | Parem infopaneel ja varupaigutus | **PASS** | 1920 px: infopaneel nähtav=True, puuduvad plokid=pole, dialoogi ajal inert=True; 1440 px: infopaneel peidus=True, sama sisu töölaual=True |
| G4 | Operatiivsed hoiatused tuletatud andmetest | **PASS** | värske olek, GPS keelatud: 6 hoiatust: ['missing: ANDMED PUUDUVAD Asukoht puudub. Ilma ja õhuruumi ei saa hinnata.', 'warn: HOIATUS Õhuruumi andmestik AIP AMDT 09/2026: ametlikult kontrollimata · 2 uuemat AIRAC-tsüklit', 'partial: POOLELI Ilm: Asukoht puudub', 'partial: POOLELI Õhuruum: Asukoht puudub', 'partial: POOLELI Riskid: Hindamata', 'partial: POOLELI Kontroll: 0 / 29'] |
| G5 | Kõik teemad ilma ülevoolu ja vigadeta | **PASS** | teema@laius: [ülevoolu pole, lehe vead] {'tactical@1920': [True, 0], 'tactical@390': [True, 0], 'anthracite@1920': [True, 0], 'anthracite@390': [True, 0], 'dark@1920': [True, 0], 'dark@390': [True, 0], 'graphite@1920': [True, 0], 'graphite@390': [True, 0]} |
