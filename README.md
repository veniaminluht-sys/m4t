# MATRiCE 4T · lennueelne kontroll

Droonikäitaja töövahend DJI Matrice 4T lendude ettevalmistuseks ja dokumenteerimiseks. See on staatiline veebirakendus (PWA): HTML, CSS ja vanilla JavaScript. Serverit, kontot, analüütikat ega välisteeke ei ole. Andmed jäävad seadmesse.

> **Rakendus ei anna lennuluba.** See ei asenda EANS Droonikaarti, eAIP-i, NOTAM-e, Transpordiameti nõudeid, käitaja protseduure ega kaugpiloodi otsust. Rakendus ei ole sertifitseeritud ega akrediteeritud. Ära sisesta salastatud teavet.

## Failid
| Fail | Sisu |
|---|---|
| `index.html` | Kasutajaliides ja stiilid (CSP meta-elemendis) |
| `meta.js` | **Andmestike metaandmed ja kontrolli staatus**, AIRAC-tsükli arvutus |
| `zones.js` | Õhuruumi alad (lähtekoodi järgi eAIP AIP AMDT 09/2026), **ametlikult kontrollimata** |
| `app.js` | Rakenduse loogika ja vaated |
| `sw.js` | Service worker (võrguta töö) |
| `tests/` | Automaatsed vastuvõtutestid (vt `tests/README.md`) |
| `TEST_RESULTS.md`, `CHANGELOG.md`, `SECURITY.md` | Testitulemused, muudatused, turvalisus |

## Õhuruumi andmestiku kontrollimine
Kuni `meta.js` failis on `datasets.airspace.status: "unverified"`, ei anna rakendus kunagi rohelist otsust. Kõige paremal juhul on otsus kollane „Kontrollnimekiri läbitud · andmestik kontrollimata”.

Pärast seda, kui pädev isik on `zones.js` ametliku eAIP-i (ENR 5.1, ENR 5.3) vastu üle kontrollinud:
1. Paranda `zones.js`, kui leidub erinevusi. Muuda ainult ametliku allika põhjal.
2. Täida `meta.js` failis `ref`, `effective`, `verifiedAt`, `verifiedBy`, `verifiedRef` ja sea `status: "verified"`.
3. Tõsta versiooni `meta.js` ja `sw.js` failis ning käivita testid.

Kontroll kehtib kuni järgmise AIRAC-tsükli alguseni. Pärast seda on värav jälle kollane, kuni andmestik on uuesti kontrollitud.

## Avaldamine (GitHub Pages)
Kõik teed on suhtelised ja rakendus töötab alamteel (nt `/m4t/`). Töövoog on kirjas failis `GITHUB_RELEASE_GUIDE_ET.md` lähtepaketis: feature-haru → PR → ülevaatus → merge.
