# MATRiCE 4T · lennueelne kontroll

Droonikäitaja töövahend DJI Matrice 4T lendude ettevalmistuseks ja dokumenteerimiseks. See on staatiline veebirakendus (PWA): HTML, CSS ja vanilla JavaScript. Serverit, kontot, analüütikat ega välisteeke ei ole. Andmed jäävad seadmesse.

> **Rakendus ei anna lennuluba.** See ei asenda EANS Droonikaarti, eAIP-i, NOTAM-e, Transpordiameti nõudeid, käitaja protseduure ega kaugpiloodi otsust. Rakendus ei ole sertifitseeritud ega akrediteeritud. Ära sisesta salastatud teavet.

## Failid
| Fail | Sisu |
|---|---|
| `index.html` | Kasutajaliides ja stiilid (CSP meta-elemendis) |
| `meta.js` | **Andmestike metaandmed ja kontrolli staatus**, AIRAC-tsükli arvutus |
| `zones.js` | Õhuruumi alad (lähtekoodi järgi eAIP AIP AMDT 09/2026), **ametlikult kontrollimata** |
| `geo.js` | Koordinaadid (MGRS, L-EST97, UTM) ning päikesetõus, -loojang ja hämarik. Arvutus toimub seadmes. |
| `app.js` | Rakenduse loogika ja vaated |
| `sw.js` | Service worker (võrguta töö) |
| `fonts/` | Inter ja JetBrains Mono (woff2, SIL OFL 1.1, litsentsid kaasas), serveeritakse samast päritolust |
| `tests/` | Automaatsed vastuvõtutestid (vt `tests/README.md`) |
| `TEST_RESULTS.md`, `CHANGELOG.md`, `SECURITY.md` | Testitulemused, muudatused, turvalisus |

## Põhivõimalused
- **Valmidus**: GO/NO-GO otsus nelja värava järgi (ilm, õhuruum, riskid, kontroll-leht) ja üks nupp järgmise sammu jaoks. Asukoha saab lisada otse avakuvalt.
- **Plaan**: mallid (sh **Treeninglend** koos harjutustega), asukoht GPS-ist, kraadides, MGRS-is või L-EST97-s, salvestatud kohad, kategooria ja nähtavus.
- **Ilm**: Open-Meteo, tuul lennukõrgusel, jäätumise hoiatus, valgus ja hämarik.
- **Lend**: lennuaeg, märked fotodega, treeningu harjutuste märkimine.
- **Päevik**: otsing, filtrid (sh Treening), CSV, print/PDF, intsidendi raport.
- **SOS**: hädaolukordade sammud ja ametlikud numbrid, asukoht MGRS-is.

## Kujundus ja režiimid
Kujundus lähtub telefonist välitingimustes: suured puutealad, kõrge kontrast ja vähe elemente.
- **Päev:** hele merehall, valged kaardid, peaaegu must tekst. Mõeldud eredas valguses lugemiseks.
- **Öö:** cyberpunk-klaas. Klaaspaneelid on hägustusega tumeda tsüaani- ja magentavalguse kohal, servad helendavad tsüaanis ja olekuvärvid jäävad ilma kumata selgeks. Ilma hägustuse toeta on pinnad läbipaistmatud.
- **Vahetus:** automaatselt päikesetõusu ja -loojangu järgi plaani asukohas (arvutus telefonis, ilma võrguta). Päise päikese/kuu nupp vahetab režiimi kuni järgmise tõusu või loojanguni. Seadetes on valikud automaatne, päev, öö ja telefoni järgi.

## Paigutus
- **Telefon:** avakuval on otsus, neli kontrolli ja järgmise sammu nupp. All on neli nuppu: Plaan, Valmidus, Lend ja Päevik. Juhend, Seaded ja Intsidendid on päise menüüs. Lennu ajal on alumine riba peidus.
- **Lauaarvuti:** vasakul on kõik moodulid. Avakuva on kahes veerus (otsus ja kontrollid ning plaan ja ilm). Päises on neli olekuikooni: GPS, ilm, õhuruum ja salvestus.
- **Andmeallikad ja diagnostika:** Seaded → „Andmed ja süsteem“.

Olekud: **kontrollitud** (ametliku allika vastu), **kontrollimata**, **aegunud**, **puudub**, **viga** ja **töötab** (süsteemi osa). Igal olekul on oma ikoon ja ekraanilugejale loetav nimi, nii et see ei sõltu ainult värvist.

## Õhuruumi andmestiku kontrollimine
Kuni `meta.js` failis on `datasets.airspace.status: "unverified"`, ei anna rakendus kunagi rohelist otsust. Kõige paremal juhul on otsus kollane „Kontrollnimekiri läbitud · andmestik kontrollimata”.

Pärast seda, kui pädev isik on `zones.js` ametliku eAIP-i (ENR 5.1, ENR 5.3) vastu üle kontrollinud:
1. Paranda `zones.js`, kui leidub erinevusi. Muuda ainult ametliku allika põhjal.
2. Täida `meta.js` failis `ref`, `effective`, `verifiedAt`, `verifiedBy`, `verifiedRef` ja sea `status: "verified"`.
3. Tõsta versiooni `meta.js` ja `sw.js` failis ning käivita testid.

Kontroll kehtib kuni järgmise AIRAC-tsükli alguseni. Pärast seda on värav jälle kollane, kuni andmestik on uuesti kontrollitud.

## Avaldamine (GitHub Pages)
Kõik teed on suhtelised ja rakendus töötab alamteel (nt `/m4t/`). Töövoog on kirjas failis `GITHUB_RELEASE_GUIDE_ET.md` lähtepaketis: feature-haru → PR → ülevaatus → merge.
