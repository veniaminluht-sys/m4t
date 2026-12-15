# MATRiCE 4T v13 („Väli”) — testitulemused

Käivitatud 15.12.2026 headless Chrome'is (Playwright). Rakendust serveeriti alamteel `/m4t/` (GitHub Pagesi simulatsioon). Open-Meteo oli asendatud testvastusega (mock) ja muud välisvõrgu päringud olid blokeeritud. Baasversioon võrdluseks on v12 (haru `feature/v12-final-visual`).

**Kokku: 59 PASS · 0 FAIL · 1 BLOCKED** (60 testi: jaotised A–G ja uued v13 testid H1–H6).

## v13 lisakontrollid

- **Väravad ja otsused:** kõik 24 stsenaariumi annavad sama otsuse ja samad väravate olekud kui v12 (`tests/v12_probe.json` → `tests/v13_probe.json`). Ainus erinevus on kontroll-lehe punktide arv (29 → 31).
- **Geodeesia (`tests/geo_check.py`):** 87 punkti Eestis ja üle maailma. UTM ja L-EST97 viga alla 0,1 mm (pyproj), MGRS vastab `mgrs` teegile, tsiviilhämarik erineb astral-ist alla 2 minuti.
- **Kujundus:** päeva- ja öörežiimis telefonis (390 px) ja lauaarvutis (1920 px) pole üheski vaates ülevoolu ega lehe vigu (G5). Puutealad on ≥ 44 px (E2).
- **Ühilduvus:** v11 ja v12 eksport impordivad, uued väljad saavad vaikeväärtused (H6). `zones.js` on muutmata (B10).

Märkus: F6 on BLOCKED, sest testikeskkonnas pole `gh` CLI-d. PR tehakse brauseri kaudu.

| ID | Test | Tulemus | Tõend |
|---|---|---|---|
| A1 | Avaneb alamteel ilma JS-vigadeta | **PASS** | Avaneb http://127.0.0.1/m4t/index.html (GitHub Pagesi alamtee simulatsioon), 10 vaadet läbitud, 0 konsooli-/lehe viga. Päris GitHub Pagesi URL-il testimata (vt F). |
| A2 | Kõik vaated avanevad | **PASS** | vaated ja tekstimaht: {'ready': 822, 'plan': 1024, 'wx': 1898, 'air': 2327, 'risk': 470, 'chk': 364, 'flight': 344, 'log': 304, 'help': 2236, 'settings': 3318, 'inc': True} |
| A3 | Navigatsioon hiir/puude/klaviatuur | **PASS** | hiir→plan, klaviatuur Enter→log, Ctrl+K palett=True, puude (mobiil) tap→help |
| A4 | GPS keelatud: kasutatav + põhjus | **PASS** | geolokatsioon keelatud: teade nähtav=True, rakendus kasutatav=True |
| A5 | Käsitsi koordinaadid ja vigase sisendi tagasilükkamine | **PASS** | 'abc'→['', 'Sisesta kümnendkraadid, nt 58,3859. Kraadid-minutid kleebi allolevale väljale.']; '95'→['', 'Laius peab olema −90…90']; käsitsi→['58,3859', '24.4971', True]; DMS kleebe→['58.38583', '24.49722']; kõrgus 900→[60, 'Kõrgus 0…500 m'] |
| A6 | Kontrollnimekiri säilib värskendusel | **PASS** | pärast värskendust S.chk.prop/sd = ['ok', 'bad'] |
| A7 | Lennuaeg ja päevikukirje | **PASS** | taimer käis=True; kirje={'n': 1, 'dur': 2, 'bats': 2, 'note': 'Märkus 1', 'gates': {'wx': 'ok', 'air': 'warn', 'risk': 'ok', 'chk': 'ok'}, 'r': 'log'}; pärast värskendust kirjeid=1 |
| A8 | CSV ja print/PDF väljad | **PASS** | CSV veerge 28, nõutud olemas=True; rida sisaldab märkust ja pilooti; prinditabel sisaldab ala=True, print() kutsuti=True |
| A9 | Intsident seotud lennuga | **PASS** | raport seotud lennuga=True, väli salvestus='Testjuhtum', tekstis lennu nr=True |
| A10 | JSON eksport/import, vigane ei riku | **PASS** | eksport sisaldab _meta=True; 3 vigast importi ei muutnud andmeid=True; kehtiv import küsis kinnitust=True; taastatud märkus='Eksporditav' |
| A11 | Fotod: lisamine, kuvamine, eemaldamine, EXIF | **PASS** | lähtefailis EXIF+GPS=True; salvestatud: {'type': 'image/jpeg', 'size': 10810, 'exif': False, 'cam': False, 'w': 1600, 'h': 1067, 'shown': True}; eemaldamine töötab=True |
| B1 | Õhuruumi versioon ja kontrolli seis nähtav | **PASS** | õhuruumi vaates nähtav: väljaanne, kehtivus, kontrolli staatus, AIRAC; puudu: pole |
| B2 | Kontrollimata andmestik → hoiatus | **PASS** | valmiduse vaates hoiatusriba; otsus=caution, õhuruumi värav=warn (mitte roheline) |
| B3 | Ei kontrolli kõiki alasid/NOTAM-e (nähtav) | **PASS** | õhuruumi vaates „Ei hõlma” loetelu (NOTAM-id, valitsuse alad, uuemad AIRAC-id) ja viide Droonikaardile |
| B4 | Puuduv kriitiline info ei ole roheline | **PASS** | fresh→open; wx_missing→open; no_location→open; forecast_time_not_covered→open; air_unchecked→open; risk_partial→open |
| B5 | Aegunud ilm ei ole roheline | **PASS** | wx_stale_6h→open / ilm stale / Andmed 6 h vanad; wx_other_location→open / ilm stale / Ilm on teise asukoha kohta · lae uuesti; verified_wx_stale→open / ilm stale / Andmed 6 h vanad |
| B6 | Kinnitust vajav ei muutu ise OK-ks | **PASS** | auto_wx_no_confirm→open; chk_auto_wx_only_unconfirmed_wx→open; air_answered_unconfirmed→open; risk_unconfirmed→open; wx_warn_unconfirmed→open |
| B7 | UI ei väida lennuluba | **PASS** | keelatud fraase: pole; roheline olek kuvab: ['Kontrollnimekiri läbitud', 'Lennuvaatesse · otsus on piloodil']; „ei anna lennuluba” nähtav=True |
| B8 | Kõik värava olekud testitud | **PASS** | 24 stsenaariumi; esinenud olekud ['missing', 'ok', 'partial', 'stale', 'stop', 'unchecked', 'warn']; roheline otsus ainult: ['all_done_dataset_verified'] |
| B9 | Geomeetria: sees/väljas/piiril/ring | **PASS** | sünteetiline ruut-ala: sees -2.764 km, väljas 5.812 km, piiril -0.0000 km; airCheck sees={'inside': True, 'touch': True, 'lvl': 3}, ring puudutab={'inside': False, 'touch': True, 'lvl': 2}, väike ring={'inside': False, 'touch': False, 'lvl': 1} |
| B10 | Tsoone pole muudetud | **PASS** | zones.js SHA-256 baseline=1e7827c76c62b308… uus=1e7827c76c62b308… (muutmata=True) |
| C1 | Ilm: päringu ja prognoosi aeg | **PASS** | ilmavaates päringu aeg, prognoositund, asukoht, ühikud, allikas; puudu: pole |
| C2 | Võrgu-/API-/JSON-vead ohutud | **PASS** | {"500": {"err": "viga 500", "gate": "missing", "pageerr": 0, "shown": true}, "badjson": {"err": "vastus oli vigane", "gate": "missing", "pageerr": 0, "shown": true}, "html": {"err": "vastus oli vigane", "gate": "missing", "pageerr": 0, "shown": true}, "abort": {"err": "ei vastanud", "gate": "missing", "pageerr": 0, "shown": true}} |
| C3 | Vana ilm märgitud aegunuks | **PASS** | 6 h vana ilm → stale / Andmed 6 h vanad |
| C4 | Koordinaadid ainult ilmapäringusse | **PASS** | Open-Meteo päringud: 2, koordinaadid päringus [('58.39', '24.50'), ('58.61', '25.22')] (käsitsi sisestatud 58.61234, 25.21987; teine on GPS-mocki 58.3859, 24.4971 automaatpäring) — kõik ümardatud 2 komakohani; muud välispäringud: pole |
| C5 | CSP ei laienenud | **PASS** | CSP võrreldes baasversiooniga: lisandused puuduvad; lubamatud pole; connect-src: ['https://api.open-meteo.com']; unsafe-eval puudub=True |
| D1 | XSS | **PASS** | 4 süstimiskatset 12 väljas + import, kõik vaated/dialoogid/print renderdatud: käivitus=None, tekkinud aktiivseid elemente=0 |
| D2 | Impordi suurus ja valideerimine | **PASS** | 2,1 MB import tagasi lükatud, andmed muutmata=True; vigased väärtused normaliseeriti: {"lat": "", "lon": "", "alt": 500, "radius": 0, "opWind": 12, "logs": 1, "dur": 86400, "llat": "", "bats": 20, "gates": {}, "contacts": [["Hädaabi", "112"]], "theme": "v12", "chk": {}} |
| D3 | CSV valemite neutraliseerimine | **PASS** | rida: '1;15.12.2026;11:37;11:37;00:02;\'-2+3;\'\tTAB;Matrice 4T;"\'\rCR";1;"\'=HYPERLINK(""http://x"",""y"")";58.60000;25.20000;\'+SUM(1);60;1000;3;5;-3.5;Andmestikus lähedal alasid pole;;0;;\'@cmd;Riiklik (asutuse ' |
| D4 | Salvestustõrgete teated | **PASS** | localStorage täis → „Salvestamine ebaõnnestus: andmed kehtivad ainult selle seans”; rikutud salvestus → „Salvestatud andmeid ei saanud lugeda. Algne sisu on alles varukoopiana…”, varukoopia alles=True, nupp seadetes=True; IndexedDB puudub → „Fotode salvestus (IndexedDB) pole selles brauseris kättesaadav, nt pri” |
| D5 | SW ei puhverda kolmandaid osapooli | **PASS** | SW registreeritud=True scope=http://127.0.0.1:8931/m4t/; puhvris 15 kirjet (sh 4 fondifaili võrguta kasutuseks), kolmanda osapoole kirjeid=0 |
| D6 | Cache'i uuendus ei kustuta andmeid | **PASS** | puhvrid pärast aktiveerimist: ['teine-rakendus-v1', 'm4t-2026.12.15-v13']; kasutaja andmed alles (plan.name='Säilib') |
| D7 | Saladusi ega päris andmeid pole | **PASS** | saladuste mustrid: pole; repos lennupäeviku andmeid: 0. Repos olevad telefoninumbrid on avalikud asutuste numbrid (lähtekoodist). |
| D8 | SECURITY.md: mitte akrediteeritud | **PASS** | SECURITY.md: „ei ole sertifitseeritud ega akrediteeritud”, salastatud teabe keeld olemas, NATO-viide eemaldatud |
| E1 | 360 px ilma horisontaalse kerimiseta | **PASS** | 360 px: horisontaalne ülevool puudub kõigis 10 vaates |
| E2 | Puutealad ≥ 44 px | **PASS** | alla 44×44 px puutealasid: 0 |
| E3 | Kontrast | **PASS** | päev ja öö, WCAG kontrastsus (tekst ≥4,5; põhitekst ink/bg päeval 15.63): {'day': {'ink/bg': 15.63, 'ink/surface': 18.57, 'ink-muted/surface': 8.81, 'ink-muted/bg': 7.42, 'screen-ink/screen': 18.57, 'screen-muted/screen': 8.81, 'warn/screen': 6.04, 'warn/surface': 6.04, 'ok/screen': 6.16, 'ok/surface': 6.16, 'stop-ink/surface': 7.57, 'accent/surface': 6.43, 'unknown/surface': 6.77, 'on-ok/ok': 6.1 |
| E4 | Nähtav fookus | **PASS** | klaviatuurifookus BUTTON:Asukoht ja plaan: outline solid 3px |
| E5 | Dialoogi fookus | **PASS** | SOS-dialoog: fookus sees=True, taust inert=True, Tab ×40 jääb dialoogi=True, Esc → fookus tagasi SOS-nupule=True |
| E6 | prefers-reduced-motion | **PASS** | reduced-motion tuvastatud=True, taustaanimatsioon peatatud=True, CSS-reegel olemas=True; taustaanimatsioon on uutel kasutajatel vaikimisi väljas |
| E7 | Olek mitte ainult värviga | **PASS** | 9 olekusilti, igaühel tekst + kujund: ['Hoiatus', 'OK', 'hoiatus', 'läbitud'] |
| F1 | Ressursid alamteel | **PASS** | lokaalsel alamteel /m4t/ laaditi 9 ressurssi, vigaseid/alamteest väljas: pole. Päris GitHub Pagesi URL: BLOCKED (deploy'd pole tehtud). |
| F2 | Manifest, ikoonid, start_url | **PASS** | {"start": "/m4t/index.html", "scope": "/m4t/", "icons": [["icon-192.png", 200], ["icon-512.png", 200], ["icon.svg", 200]], "startStatus": 200, "linked": "http://127.0.0.1:8942/m4t/manifest.webmanifest"} |
| F3 | Offline teade | **PASS** | võrguta värskendus: leht laadis puhvrist=True, päises „Võrguta“ märk=True, andmed alles='Testala', ilmavaates võrguta teade=True |
| F4 | CHANGELOG ja versioon | **PASS** | versioon 2026.12.15-v13: CHANGELOG.md kirje=True; sama versioon sw.js puhvri nimes=True |
| F5 | Diffis pole ootamatuid kustutusi/binaare | **PASS** | diff main..HEAD: kustutatud faile 0, muudetud binaarfaile 0;  create mode 100644 tests/v12_probe.json |
| F6 | Eraldi haru ja PR | **BLOCKED** | lokaalne feature-haru „feature/m4t-v13-field” on olemas, aga GitHubi PR-i ei saa luua: gh CLI pole selles keskkonnas autenditud ja repo URL on teadmata. |
| F7 | Tagasipööramise juhis | **PASS** | CHANGELOG.md sisaldab tagasipööramise juhist |
| G1 | Menüü: lauaarvutis kõik moodulid, telefonis 4 + menüü | **PASS** | lauaarvutis 11 moodulit, iga klõps avas õige vaate; Intsidendid → päevik filtriga 'inc'; telefonis 4 nuppu (kõrgus px) [['ready', 72], ['plan', 72], ['flight', 72], ['log', 72]]; päise menüüs ['help', 'settings', 'navinc', 'wx', 'air', 'risk', 'chk', 'pal', 'mode'] |
| G2 | Päise olekuikoonid näitavad tegelikku olekut | **PASS** | algolek [('gps', 'na'), ('wx', 'na'), ('air', 'unv'), ('store', 'on')]; käsitsi asukoht → GPS unv; Open-Meteo 500 → ilm err; kontrollimata andmestik pole kunagi 'ver'; igal ikoonil on aria-label (nt 'Õhuruum: Kontrollimata · AIP AMDT 09/2026') |
| G3 | Andmed ja süsteem seadetes | **PASS** | Seaded → „Andmed ja süsteem“: puuduvad plokid=pole |
| G4 | Avakuva: neli kontrolli, järgmine samm, hoiatused | **PASS** | avakuva (390 px, värske olek): read [['wx', 72], ['air', 159], ['risk', 72], ['chk', 72]]; järgmine samm „Lisa asukoht“; hoiatused ['missing: Andmed puuduvad Asukoht puudub. Ilma ja õhuruumi ei saa hinnata.']; andmestiku märge nähtav=True; ülevoolu pole=True |
| G5 | Päev ja öö: kõik vaated ilma ülevoolu ja vigadeta | **PASS** | režiim@laius: [ülevooluga vaated, lehe vead, rakendatud režiim] {'day@1920': [[], 0, 'day'], 'day@390': [[], 0, 'day'], 'night@1920': [[], 0, 'night'], 'night@390': [[], 0, 'night']} |
| G6 | Päikese järgi režiim ja lüliti | **PASS** | päike Pärnu 14.12 ['07:04', '13:30'] UTC, 21.06 ['01:15', '19:34'] UTC, polaaröö/-päev=day; automaatne režiim=day; lüliti → night kuni järgmise tõusu/loojanguni=True |
| H1 | Treeninglend: mall, harjutused, päevik, CSV | **PASS** | mall → harjutused ['pre', 'hover', 'box', 'prec', 'rth', 'drill']; päevikus {'hover': 'done', 'box': 'part', 'pre': 'skip', 'prec': 'skip', 'rth': 'skip', 'drill': 'skip'}; filter Treening=1; CSV veerg harjutused olemas |
| H2 | Koordinaadid: MGRS, L-EST97, geo_check | **PASS** | parsimine [('35V LE 53671 74397', True), ('35VLE5367174397', True), ('X 6471823 Y 529076', True), ('529076 6471823', True), ('58,3859 24,4971', True), ('58.3859123, 24.4971123', True), ('35V ZZ 1 1', True), ('6471823', True)]; esitus {'dd': '58,38590 N, 24,49710 E', 'mgrs': '35V LE 53671 74397', 'lest': 'X 6471823 · Y 529076'}; geo_check: {"max_err": {"utm_m": 0.0001, "lest_m": 0.0, "lest_back_m": |
| H3 | Asukoha kiirsisestus ja salvestatud kohad | **PASS** | asukohata avakuval kiirsisestus=True; MGRS kleebitud → ['kleebitud', 58.3859]; salvestatud koht ühe puutega → ['Baas', 'salvestatud koht'] |
| H4 | Tuul lennukõrgusel, niiskus, valgus | **PASS** | 40 m tuul 7 m/s (10 m 3,0 → 80 m 9,0); 120 m 13,5 m/s → ilm stop; niiskus 95 % @1 °C → hoiatus; öö [1, 'Pime aeg: tsiviilhämarik 08:10–16:17']; päev 0; kõrgustuuleta vastus ohutu=[None, True] |
| H5 | Sündmuste kordused koondatud | **PASS** | 5 korduvat sündmust → 1 kirje loenduriga ×5 (sündmusi kokku 2) |
| H6 | Vana eksport ühildub, uued väljad kontrollitud | **PASS** | v11 eksport → vaikeväärtused ['state', 'vlos', [], {}, {}]; vigane koht välja=True; loendur piiratud=9999 |

---

## Varasem: v12 (lõplik kujundus)

Käivitatud 14.12.2026 headless Chrome'is (Playwright). Rakendust serveeriti alamteel `/m4t/` (GitHub Pagesi simulatsioon). Open-Meteo oli asendatud testvastusega (mock) ja muud välisvõrgu päringud olid blokeeritud. Testkood on kaustas `tests/` (`python3 tests/acceptance.py <rakenduse kaust>`).

**Kokku: 53 PASS · 0 FAIL · 1 BLOCKED** (54 testi: jaotised A–F vastavad failile `ACCEPTANCE_TESTS_ET.md`, jaotis G on tööjaama ja kujunduse kohta).

## Mida v12 juures eraldi kontrolliti

- **Väravad ja otsused:** kõik 24 stsenaariumi annavad täpselt sama tulemuse kui v11 (`tests/v12_probe.json` vs `tests/v11_probe.json`). Roheline otsus tuleb ainult stsenaariumis `all_done_dataset_verified`. Lehe vigu, konsoolivigu ega väliseid päringuid ei olnud.
- **Kontrast mõlemas režiimis (E3):** kõik tekstipaarid on ≥4,5:1. Põhitekst taustal on päeval 15,6:1 ja öösel 14,8:1.
- **Päev ja öö (G5):** kõik 10 vaadet on läbi käidud 1920 ja 390 px laiusel mõlemas režiimis. Horisontaalset ülevoolu ega lehe vigu ei olnud.
- **Päike (G6):** Pärnu 14.12 tõus/loojang 07:04/13:30 UTC ja 21.06 01:15/19:34 UTC (tegelikkusest kuni ~6 min erinevusega), polaarpäev tuvastatakse. Lüliti vahetab režiimi kuni järgmise tõusu või loojanguni.
- **Avakuva ja menüü (G1, G4):** telefonis on neli 72 px kõrgust alumist nuppu ja kontrolliread on vähemalt 72 px. Juhend, Seaded ja Intsidendid on päise menüüs. Lauaarvutis on vasakul 11 moodulit.
- **Öö cyberpunk-klaas:** pärast klaasikihi lisamist käivitati uuesti A1, E2, E3, E5, E6, E7 ja G5. Kõik läbisid. Klaas ei muuda tekstitoone, mille järgi kontrasti mõõdetakse; hägustus on ainult taustal.
- **Kontroll-leht (A6):** märked säilivad värskendusel. Rida märgitakse ühe puudutusega ja ✕ märgib probleemi.

## Teadaolevad piirangud

- Testid käivad headless Chrome'is. Safari, Firefoxi ja päris telefone pole selles keskkonnas testitud.
- **Päikese käes ja kinnastega** saab loetavust ja mugavust kinnitada ainult välitestis (5-sekundi test, kontroll-leht kinnastega, lennu ajal ilma puudutamata).
- Ekraani ärkvel hoidmine lennu ajal (Screen Wake Lock) sõltub brauserist. iOS Safaris töötab see alates versioonist 16.4. Seda pole päris seadmes testitud.
- Võrguta töö on testitud lokaalses serveris. GitHub Pagesi päris lehel tuleb seda kontrollida telefonis.
- Õhuruumi andmestik (`zones.js`, AIP AMDT 09/2026) on endiselt ametlikult kontrollimata. Hädaabinumbreid pole selles versioonis uuesti kontrollitud.
- Öörežiimi klaasiefekti (`backdrop-filter`) varulahendus on CSS-is olemas, aga brauseris, mis hägustust ei toeta, pole seda proovitud. Vanemates telefonides võib hägustus kerimist aeglustada.
- Lennu lõpetamine käib kinnitusaknaga, mitte nupu all hoidmisega. Probleemi märgib eraldi ✕ nupp, mitte pikk vajutus.

| ID | Test | Tulemus | Tõend |
|---|---|---|---|
| A1 | Avaneb alamteel ilma JS-vigadeta | **PASS** | Avaneb http://127.0.0.1/m4t/index.html (GitHub Pagesi alamtee simulatsioon), 10 vaadet läbitud, 0 konsooli-/lehe viga. Päris GitHub Pagesi URL-il testimata (vt F). |
| A2 | Kõik vaated avanevad | **PASS** | vaated ja tekstimaht: {'ready': 774, 'plan': 603, 'wx': 1460, 'air': 2327, 'risk': 470, 'chk': 364, 'flight': 344, 'log': 280, 'help': 1865, 'settings': 3316, 'inc': True} |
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
| D2 | Impordi suurus ja valideerimine | **PASS** | 2,1 MB import tagasi lükatud, andmed muutmata=True; vigased väärtused normaliseeriti: {"lat": "", "lon": "", "alt": 500, "radius": 0, "opWind": 12, "logs": 1, "dur": 86400, "llat": "", "bats": 20, "gates": {}, "contacts": [["Hädaabi", "112"]], "theme": "v12", "chk": {}} |
| D3 | CSV valemite neutraliseerimine | **PASS** | rida: '1;14.12.2026;20:36;20:36;00:02;\'-2+3;\'\tTAB;Matrice 4T;"\'\rCR";1;"\'=HYPERLINK(""http://x"",""y"")";58.60000;25.20000;\'+SUM(1);60;1000;3;5;-3.5;Andmestikus lähedal alasid pole;;0;;\'@cmd' |
| D4 | Salvestustõrgete teated | **PASS** | localStorage täis → „Salvestamine ebaõnnestus: andmed kehtivad ainult selle seans”; rikutud salvestus → „Salvestatud andmeid ei saanud lugeda. Algne sisu on alles varukoopiana…”, varukoopia alles=True, nupp seadetes=True; IndexedDB puudub → „Fotode salvestus (IndexedDB) pole selles brauseris kättesaadav, nt pri” |
| D5 | SW ei puhverda kolmandaid osapooli | **PASS** | SW registreeritud=True scope=http://127.0.0.1:8931/m4t/; puhvris 14 kirjet (sh 4 fondifaili võrguta kasutuseks), kolmanda osapoole kirjeid=0 |
| D6 | Cache'i uuendus ei kustuta andmeid | **PASS** | puhvrid pärast aktiveerimist: ['teine-rakendus-v1', 'm4t-2026.12.14-v12']; kasutaja andmed alles (plan.name='Säilib') |
| D7 | Saladusi ega päris andmeid pole | **PASS** | saladuste mustrid: pole; repos lennupäeviku andmeid: 0. Repos olevad telefoninumbrid on avalikud asutuste numbrid (lähtekoodist). |
| D8 | SECURITY.md: mitte akrediteeritud | **PASS** | SECURITY.md: „ei ole sertifitseeritud ega akrediteeritud”, salastatud teabe keeld olemas, NATO-viide eemaldatud |
| E1 | 360 px ilma horisontaalse kerimiseta | **PASS** | 360 px: horisontaalne ülevool puudub kõigis 10 vaates |
| E2 | Puutealad ≥ 44 px | **PASS** | alla 44×44 px puutealasid: 0 |
| E3 | Kontrast | **PASS** | päev ja öö, WCAG kontrastsus (tekst ≥4,5; põhitekst ink/bg päeval 15.63): {'day': {'ink/bg': 15.63, 'ink/surface': 18.57, 'ink-muted/surface': 8.81, 'ink-muted/bg': 7.42, 'screen-ink/screen': 18.57, 'screen-muted/screen': 8.81, 'warn/screen': 6.04, 'warn/surface': 6.04, 'ok/screen': 6.16, 'ok/surface': 6.16, 'stop-ink/surface': 7.57, 'accent/surface': 6.43, 'unknown/surface': 6.77, 'on-ok/ok': 6.16, 'on-accent-fill/accent-fill': 6.43, 'on-stop/stop': 6.54, 'on-warn/warn': 6.04, 'stop/surface (täide, ≥3)': 6.54}, 'night': {'ink/bg': 14.76, 'ink/surface': 13.52, 'ink-muted/surface': 6.56, 'ink-muted/bg': 7.17, 'screen-ink/screen': 13.52, 'screen-muted/screen': 6.56, 'warn/screen': 7.84, 'warn/surface': 7.84, 'ok/screen': 8.45, 'ok/surface': 8.45, 'stop-ink/surface': 8.67, 'accent/surface': 7.33, 'unknown/surface': 6.98, 'on-ok/ok': 9.13, 'on-accent-fill/accent-fill': 6.62, 'on-stop/stop': 5.41, 'on-warn/warn': 8.47, 'stop/surface (täide, ≥3)': 4.78}} |
| E4 | Nähtav fookus | **PASS** | klaviatuurifookus BUTTON:Asukoht ja plaan: outline solid 3px |
| E5 | Dialoogi fookus | **PASS** | SOS-dialoog: fookus sees=True, taust inert=True, Tab ×40 jääb dialoogi=True, Esc → fookus tagasi SOS-nupule=True |
| E6 | prefers-reduced-motion | **PASS** | reduced-motion tuvastatud=True, taustaanimatsioon peatatud=True, CSS-reegel olemas=True; taustaanimatsioon on uutel kasutajatel vaikimisi väljas |
| E7 | Olek mitte ainult värviga | **PASS** | 9 olekusilti, igaühel tekst + kujund: ['Hoiatus', 'OK', 'hoiatus', 'läbitud'] |
| F1 | Ressursid alamteel | **PASS** | lokaalsel alamteel /m4t/ laaditi 8 ressurssi, vigaseid/alamteest väljas: pole. Päris GitHub Pagesi URL: BLOCKED (deploy'd pole tehtud). |
| F2 | Manifest, ikoonid, start_url | **PASS** | {"start": "/m4t/index.html", "scope": "/m4t/", "icons": [["icon-192.png", 200], ["icon-512.png", 200], ["icon.svg", 200]], "startStatus": 200, "linked": "http://127.0.0.1:8942/m4t/manifest.webmanifest"} |
| F3 | Offline teade | **PASS** | võrguta värskendus: leht laadis puhvrist=True, päises „Võrguta“ märk=True, andmed alles='Testala', ilmavaates võrguta teade=True |
| F4 | CHANGELOG ja versioon | **PASS** | versioon 2026.12.14-v12: CHANGELOG.md kirje=True; sama versioon sw.js puhvri nimes=True |
| F5 | Diffis pole ootamatuid kustutusi/binaare | **PASS** | diff main..HEAD: kustutatud faile 0, muudetud binaarfaile 0;  create mode 100644 z2/MATRiCE_4T_v11.1/_git/0002-tests-v111_probe.json-l-pu-reavahetus-nagu-GitHubis.patch |
| F6 | Eraldi haru ja PR | **BLOCKED** | Haru „feature/v12-final-visual” on olemas. gh CLI-d selles keskkonnas pole, seepärast laaditakse haru üles ja pull request tehakse brauseri kaudu. |
| F7 | Tagasipööramise juhis | **PASS** | CHANGELOG.md sisaldab tagasipööramise juhist |
| G1 | Menüü: lauaarvutis kõik moodulid, telefonis 4 + menüü | **PASS** | lauaarvutis 11 moodulit, iga klõps avas õige vaate; Intsidendid → päevik filtriga 'inc'; telefonis 4 nuppu (kõrgus px) [['ready', 72], ['plan', 72], ['flight', 72], ['log', 72]]; päise menüüs ['help', 'settings', 'navinc', 'wx', 'air', 'risk', 'chk', 'pal', 'mode'] |
| G2 | Päise olekuikoonid näitavad tegelikku olekut | **PASS** | algolek [('gps', 'na'), ('wx', 'na'), ('air', 'unv'), ('store', 'on')]; käsitsi asukoht → GPS unv; Open-Meteo 500 → ilm err; kontrollimata andmestik pole kunagi 'ver'; igal ikoonil on aria-label (nt 'Õhuruum: Kontrollimata · AIP AMDT 09/2026') |
| G3 | Andmed ja süsteem seadetes | **PASS** | Seaded → „Andmed ja süsteem“: puuduvad plokid=pole |
| G4 | Avakuva: neli kontrolli, järgmine samm, hoiatused | **PASS** | avakuva (390 px, värske olek): read [['wx', 72], ['air', 121], ['risk', 72], ['chk', 72]]; järgmine samm „Lisa asukoht“; hoiatused ['missing: Andmed puuduvad Asukoht puudub. Ilma ja õhuruumi ei saa hinnata.']; andmestiku märge nähtav=True; ülevoolu pole=True |
| G5 | Päev ja öö: kõik vaated ilma ülevoolu ja vigadeta | **PASS** | režiim@laius: [ülevooluga vaated, lehe vead, rakendatud režiim] {'day@1920': [[], 0, 'day'], 'day@390': [[], 0, 'day'], 'night@1920': [[], 0, 'night'], 'night@390': [[], 0, 'night']} |
| G6 | Päikese järgi režiim ja lüliti | **PASS** | päike Pärnu 14.12 ['07:04', '13:30'] UTC, 21.06 ['01:15', '19:34'] UTC, polaaröö/-päev=day; automaatne režiim=night; lüliti → day kuni järgmise tõusu/loojanguni=True |
