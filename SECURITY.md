# MATRiCE 4T — turvalisus

Rakendus järgib kaitse mitmes kihis, vähima õiguse ja andmete minimeerimise põhimõtteid. Rakendus **ei ole sertifitseeritud ega akrediteeritud**, ei vasta tõendatult ühelegi ametlikule standardile ega sobi salastatud teabe töötlemiseks.

Rakendus ei anna lennuluba. See ei asenda EANS Droonikaarti, eAIP-i, NOTAM-e, Transpordiameti nõudeid, käitaja protseduure ega kaugpiloodi otsust.

## Kihid
| Kiht | Meede |
|---|---|
| Võrk | CSP `connect-src` lubab ainult `api.open-meteo.com`. `font-src 'self'` (v11): fondid on samas repos (`fonts/`, SIL OFL 1.1). Väliseid fonte, analüütikat ega CDN-e pole. `upgrade-insecure-requests`, `referrer: no-referrer`. |
| Väline API | Open-Meteo saab ainult ümardatud koordinaadid (2 komakohta, umbes 1 km), ilma küpsiste ja viitajata. Vastuse sisutüüp, massiivide kuju, ajatemplid ja väärtuste vahemikud kontrollitakse. |
| Kood | Skriptid on eraldi failides (`script-src 'self'`). Inline-skripte ja `eval`-i ei ole. Kõik kasutaja tekstid läbivad `esc()` enne HTML-i. |
| Andmed | Andmed jäävad seadme `localStorage`-isse, fotod seadme IndexedDB-sse. Serverit ega kontot pole. Kui salvestatud andmeid ei saa lugeda, neid üle ei kirjutata: algne sisu jääb varukoopiana alles (`m4t.neoon.v1.backup`). |
| Fotod | Vähendatakse kuni 1600 px-ni ja kodeeritakse uuesti JPEG-iks. Sellega eemaldatakse EXIF- ja asukohaandmed (automaattestiga kontrollitud). Jagamine toimub ainult kasutaja tegevusel (Web Share). |
| Õhuruum | Alade andmed (`zones.js`, lähtekoodi järgi eAIP AIP AMDT 09/2026) on rakenduse sees. Arvutus tehakse seadmes ja asukohta ei saadeta kuhugi. Andmestiku päritolu ja kontrolli seis on `meta.js` failis. Kontrollimata andmestik ei anna kunagi rohelist otsust. |
| Sisend ja import | `sanitize()` kontrollib salvestuse ja impordi iga välja tüüpi, vahemikku ja loetelu. Import on piiratud 2 MB-ga, kontrollib skeemi versiooni ja asendab andmed alles pärast kasutaja kinnitust. Vigane import ei muuda olemasolevaid andmeid. |
| CSV | Valemina tõlgendatav tekst (`=`, `+`, `-`, `@`, tab, CR alguses) saab ette ülakoma. |
| Vahemälu | Service worker salvestab ainult oma päritoluga faile. Uuendamisel kustutatakse ainult selle rakenduse vanad puhvrid (eesliide `m4t-`), mitte sama päritolu teiste rakenduste omi. Kasutaja andmeid puhvris ei ole. |
| Kasutajaliides | Korraga on avatud üks dialoog. Taust on dialoogi ajal `inert` ja fookus jääb dialoogi. |

## Kasutaja vastutus
- Kasuta seadmes ekraanilukku ja ketta krüpteerimist.
- Ära sisesta salastatud teavet ega kõrvaliste inimeste isikuandmeid.
- Kontrolli enne iga lendu ametlikke allikaid: EANS Droonikaart, NOTAM, lennuilm.

## Kontrollitud (2026-12-14, v10, automaattestid headless Chrome'is)
- XSS: 4 süstimiskuju 12 väljas ja impordi kaudu, kõik vaated, dialoogid ja prindivaade: mitte ükski ei käivitunud.
- CSP erineb baasversioonist ainult lisandi `font-src 'self'` poolest (v11). Testi ajal ei tehtud väliseid päringuid peale Open-Meteo (mock).
- CSV valemite neutraliseerimine, impordi suuruspiir ja tüübikontroll, salvestustõrgete teated.
- Service worker: kolmanda osapoole vastuseid puhvris ei ole; teiste rakenduste puhvrid jäävad alles.

Varasem lähtekoodi väide (2026-11-20, v7) on asendatud selle kontrolliga. Testide täielik tabel on failis `TEST_RESULTS.md`.
