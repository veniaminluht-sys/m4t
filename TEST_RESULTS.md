# MATRiCE 4T v10 — testitulemused

Käivitatud 14.12.2026 headless Chrome'is (Playwright). Rakendust serveeriti alamteel `/m4t/` (GitHub Pagesi simulatsioon). Open-Meteo oli asendatud testvastusega (mock) ja muud välisvõrgu päringud olid blokeeritud. Testkood on kaustas `tests/` (`python3 tests/acceptance.py <rakenduse kaust>`).

**Kokku: 47 PASS · 0 FAIL · 1 BLOCKED** (48 testi, `ACCEPTANCE_TESTS_ET.md` jaotised A–F).

Märkus: A1 ja F1 kontrollivad lokaalset alamteed `/m4t/`. Päris GitHub Pagesi URL-il ei ole testitud, sest avaldamist ei tehtud.

| ID | Test | Tulemus | Tõend |
|---|---|---|---|
| A1 | Avaneb alamteel ilma JS-vigadeta | **PASS** | Avaneb http://127.0.0.1/m4t/index.html (GitHub Pagesi alamtee simulatsioon), 10 vaadet läbitud, 0 konsooli-/lehe viga. Päris GitHub Pagesi URL-il testimata (vt F). |
| A2 | Kõik vaated avanevad | **PASS** | vaated ja tekstimaht: {'ready': 1258, 'plan': 603, 'wx': 1463, 'air': 2331, 'risk': 470, 'chk': 1761, 'flight': 337, 'log': 280, 'help': 1865, 'settings': 2329, 'inc': True} |
| A3 | Navigatsioon hiir/puude/klaviatuur | **PASS** | hiir→plan, klaviatuur Enter→log, Ctrl+K palett=True, puude (mobiil) tap→help |
| A4 | GPS keelatud: kasutatav + põhjus | **PASS** | geolokatsioon keelatud: teade nähtav=True, rakendus kasutatav=True |
| A5 | Käsitsi koordinaadid ja vigase sisendi tagasilükkamine | **PASS** | 'abc'→['', 'Sisesta kümnendkraadid, nt 58,3859. Kraadid-minutid kleebi allolevale väljale.']; '95'→['', 'Laius peab olema −90…90']; käsitsi→['58,3859', '24.4971', True]; DMS kleebe→['58.38583', '24.49722']; kõrgus 900→[60, 'Kõrgus 0…500 m'] |
| A6 | Kontrollnimekiri säilib värskendusel | **PASS** | pärast värskendust S.chk.prop/sd = ['ok', 'bad'] |
| A7 | Lennuaeg ja päevikukirje | **PASS** | taimer käis=True; kirje={'n': 1, 'dur': 2, 'bats': 2, 'note': 'Märkus 1', 'gates': {'wx': 'ok', 'air': 'warn', 'risk': 'ok', 'chk': 'ok'}, 'r': 'log'}; pärast värskendust kirjeid=1 |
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
| C5 | CSP ei laienenud | **PASS** | CSP muutmata (True); connect-src: https://api.open-meteo.com; unsafe-eval puudub=True |
| D1 | XSS | **PASS** | 4 süstimiskatset 12 väljas + import, kõik vaated/dialoogid/print renderdatud: käivitus=None, tekkinud aktiivseid elemente=0 |
| D2 | Impordi suurus ja valideerimine | **PASS** | 2,1 MB import tagasi lükatud, andmed muutmata=True; vigased väärtused normaliseeriti: {"lat": "", "lon": "", "alt": 500, "radius": 0, "opWind": 12, "logs": 1, "dur": 86400, "llat": "", "bats": 20, "gates": {}, "contacts": [["Hädaabi", "112"]], "theme": "anthracite", "chk": {}} |
| D3 | CSV valemite neutraliseerimine | **PASS** | rida: '1;14.12.2026;15:06;15:06;00:01;\'-2+3;\'\tTAB;Matrice 4T;"\'\rCR";1;"\'=HYPERLINK(""http://x"",""y"")";58.60000;25.20000;\'+SUM(1);60;1000;3;5;-3.5;Andmestikus lähedal alasid pole;;0;;\'@cmd' |
| D4 | Salvestustõrgete teated | **PASS** | localStorage täis → „Salvestamine ebaõnnestus: andmed kehtivad ainult selle seans”; rikutud salvestus → „Salvestatud andmeid ei saanud lugeda. Algne sisu on alles varukoopiana…”, varukoopia alles=True, nupp seadetes=True; IndexedDB puudub → „Fotode salvestus (IndexedDB) pole selles brauseris kättesaadav, nt pri” |
| D5 | SW ei puhverda kolmandaid osapooli | **PASS** | SW registreeritud=True scope=http://127.0.0.1:8931/m4t/; puhvris 10 kirjet, kolmanda osapoole kirjeid=0 |
| D6 | Cache'i uuendus ei kustuta andmeid | **PASS** | puhvrid pärast aktiveerimist: ['teine-rakendus-v1', 'm4t-2026.12.14-v10']; kasutaja andmed alles (plan.name='Säilib') |
| D7 | Saladusi ega päris andmeid pole | **PASS** | saladuste mustrid: pole; repos lennupäeviku andmeid: 0. Repos olevad telefoninumbrid on avalikud asutuste numbrid (lähtekoodist). |
| D8 | SECURITY.md: mitte akrediteeritud | **PASS** | SECURITY.md: „ei ole sertifitseeritud ega akrediteeritud”, salastatud teabe keeld olemas, NATO-viide eemaldatud |
| E1 | 360 px ilma horisontaalse kerimiseta | **PASS** | 360 px: horisontaalne ülevool puudub kõigis 10 vaates |
| E2 | Puutealad ≥ 44 px | **PASS** | alla 44×44 px puutealasid: 0 |
| E3 | Kontrast | **PASS** | teema anthracite, WCAG kontrastsus (tekst ≥4,5): {'ink/bg': 15.59, 'ink/surface': 14.23, 'ink-muted/surface': 7.32, 'ink-muted/bg': 8.02, 'screen-ink/screen': 16.14, 'screen-muted/screen': 7.28, 'warn/screen': 9.01, 'warn/surface': 7.95, 'ok/screen': 8.44, 'ok/surface': 7.45, 'stop/surface': 5.4, 'stop-ink/surface': 8.16, 'accent/surface': 7.64, 'unknown/surface': 6.97, 'on-ok/ok': 8.3, 'on-accent-fill/accent-fill': 6.66, 'on-stop/stop': 6.48} |
| E4 | Nähtav fookus | **PASS** | klaviatuurifookus DIV:Asukoht ja plaan: outline solid 2px |
| E5 | Dialoogi fookus | **PASS** | SOS-dialoog: fookus sees=True, taust inert=True, Tab ×40 jääb dialoogi=True, Esc → fookus tagasi SOS-nupule=True |
| E6 | prefers-reduced-motion | **PASS** | reduced-motion tuvastatud=True, taustaanimatsioon peatatud=True, CSS-reegel olemas=True; taustaanimatsioon on uutel kasutajatel vaikimisi väljas |
| E7 | Olek mitte ainult värviga | **PASS** | 6 olekusilti, igaühel tekst + kujund: ['ANDMESTIK KONTROLLIMATA', 'HOIATUS', 'KONTROLLIMATA', 'OK'] |
| F1 | Ressursid alamteel | **PASS** | lokaalsel alamteel /m4t/ laaditi 6 ressurssi, vigaseid/alamteest väljas: pole. Päris GitHub Pagesi URL: BLOCKED (deploy'd pole tehtud). |
| F2 | Manifest, ikoonid, start_url | **PASS** | {"start": "/m4t/index.html", "scope": "/m4t/", "icons": [["icon-192.png", 200], ["icon-512.png", 200], ["icon.svg", 200]], "startStatus": 200, "linked": "http://127.0.0.1:8941/m4t/manifest.webmanifest"} |
| F3 | Offline teade | **PASS** | võrguta värskendus: leht laadis puhvrist=True, päises VÕRGUTA=True, andmed alles='Testala', ilmavaates võrguta teade=True |
| F4 | CHANGELOG ja versioon | **PASS** | CHANGELOG.md v10 kirje=True; versioon meta.js ja sw.js=True |
| F5 | Diffis pole ootamatuid kustutusi/binaare | **PASS** | diff main..HEAD: kustutatud faile 0, muudetud binaarfaile 0;  create mode 100644 meta.js |
| F6 | Eraldi haru ja PR | **BLOCKED** | lokaalne feature-haru „feature/m4t-p0-safety” on olemas, aga GitHubi PR-i ei saa luua: gh CLI pole selles keskkonnas autenditud ja repo URL on teadmata. |
| F7 | Tagasipööramise juhis | **PASS** | CHANGELOG.md sisaldab tagasipööramise juhist |

## Otsustusvärava maatriks: baasversioon v9 vs v10

Sama stsenaariumikomplekt (`tests/scenarios.js`) jooksutati mõlema versiooni vastu. `ok` = roheline otsus, `caution` = kollane „kontrollnimekiri läbitud · andmestik kontrollimata”, `open` = pooleli, `stop` = ei sobi.

| Stsenaarium | v9 otsus | v10 otsus | v10 ilmavärav | v10 õhuruumivärav |
|---|---|---|---|---|
| fresh | open  | open | missing | Asukoht puudub | missing | Asukoht puudub |
| all_done | ok (Valmis stardiks) ⚠ | caution | ok | Kinnitatud | warn | andmestikus alasid pole · kinnitatud · andmestik kontrollimata |
| auto_wx_no_confirm | ok (Valmis stardiks) ⚠ | open | partial | Automaatne hinnang: piirides · kinnita | warn | andmestikus alasid pole · kinnitatud · andmestik kontrollimata |
| wx_stale_6h | open  | open | stale | Andmed 6 h vanad | warn | andmestikus alasid pole · kinnitatud · andmestik kontrollimata |
| wx_other_location | ok (Valmis stardiks) ⚠ | open | stale | Ilm on teise asukoha kohta · lae uuesti | warn | andmestikus alasid pole · kinnitatud · andmestik kontrollimata |
| wx_missing | open  | open | missing | Ilmaandmeid pole | warn | andmestikus alasid pole · kinnitatud · andmestik kontrollimata |
| wx_partial | open  | open | partial | 1 põhivälja puudu | warn | andmestikus alasid pole · kinnitatud · andmestik kontrollimata |
| wx_stop_wind | stop  | stop | stop | Tuul üle tootja piiri | warn | andmestikus alasid pole · kinnitatud · andmestik kontrollimata |
| wx_warn_unconfirmed | open  | open | warn | Hoiatused, kinnita | warn | andmestikus alasid pole · kinnitatud · andmestik kontrollimata |
| air_unchecked | open  | open | ok | Kinnitatud | unchecked | andmestikus alasid pole · kontrollimata |
| air_partial | open  | open | ok | Kinnitatud | partial | andmestikus alasid pole · 2 / 5 vastatud |
| air_answered_unconfirmed | open  | open | ok | Kinnitatud | warn | andmestikus alasid pole · kinnita |
| air_red_answer | stop  | stop | ok | Kinnitatud | stop | Punane vastus: sel kujul ei lennata |
| no_location | open  | open | missing | Asukoht puudub | missing | Asukoht puudub |
| risk_partial | open  | open | ok | Kinnitatud | warn | andmestikus alasid pole · kinnitatud · andmestik kontrollimata |
| risk_unconfirmed | open  | open | ok | Kinnitatud | warn | andmestikus alasid pole · kinnitatud · andmestik kontrollimata |
| chk_bad | stop  | stop | ok | Kinnitatud | warn | andmestikus alasid pole · kinnitatud · andmestik kontrollimata |
| chk_partial | open  | open | ok | Kinnitatud | warn | andmestikus alasid pole · kinnitatud · andmestik kontrollimata |
| chk_auto_wx_only_unconfirmed_wx | ok (Valmis stardiks) ⚠ | open | partial | Automaatne hinnang: piirides · kinnita | warn | andmestikus alasid pole · kinnitatud · andmestik kontrollimata |
| forecast_time_not_covered | ok (Valmis stardiks) ⚠ | open | missing | Prognoos ei kata plaanitud aega | warn | andmestikus alasid pole · kinnitatud · andmestik kontrollimata |
| all_done_dataset_verified | —  | ok | ok | Kinnitatud | ok | andmestikus alasid pole · kinnitatud |
| verified_wx_stale | —  | open | stale | Andmed 6 h vanad | ok | andmestikus alasid pole · kinnitatud |
| verified_in_previous_cycle | —  | caution | ok | Kinnitatud | warn | andmestikus alasid pole · kinnitatud · andmestik kontrollimata |
| verified_without_verifier | —  | caution | ok | Kinnitatud | warn | andmestikus alasid pole · kinnitatud · andmestik kontrollimata |

⚠ = v9 andis rohelise „Valmis stardiks”, kuigi kriitiline info oli kontrollimata, aegunud või kinnitamata.
Stsenaariumid `all_done_dataset_verified` ja `verified_*` muudavad testi ajal ajutiselt `meta.js` staatust, et kontrollida rohelise oleku tingimusi. Päris andmestik on endiselt kontrollimata.
