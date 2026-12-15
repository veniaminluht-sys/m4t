"use strict";
/* =====================================================================
   ANDMED (sisu) · kõik väärtused on rakenduse sees, võrku ei vaja
   ===================================================================== */
const VERSION=APP_META.version;
/* andmestike seis (meta.js): õhuruumi andmestik on roheline ainult ametlikult kontrollituna praeguses AIRAC-tsüklis */
const dsAir=()=>datasetStatus(APP_META.datasets.airspace,now());
const CONTACTS_NOTE="Lähtekoodi järgi kontrollitud "+fmtDay(APP_META.datasets.contacts.claimedCheck)+". Selles versioonis uuesti kontrollimata: vaata üle enne lennupäeva.";
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const $=s=>document.querySelector(s);

/* ---------- ikoonid (24×24, 1,75 px joon, nurgeline) ---------- */
const IC={
 plan:'<path d="M12 21s-6.5-5.8-6.5-10.5a6.5 6.5 0 0 1 13 0C18.5 15.2 12 21 12 21z"/><path d="M12 8v5M9.5 10.5h5"/>',
 ready:'<path d="M12 2.5l8.2 4.75v9.5L12 21.5l-8.2-4.75v-9.5z"/><path d="M8.3 12.2l2.6 2.6 4.8-5.4"/>',
 flight:'<path d="M10 10h4v4h-4z"/><path d="M10 10L7.2 7.2M14 10l2.8-2.8M10 14l-2.8 2.8M14 14l2.8 2.8"/><circle cx="5.5" cy="5.5" r="2.6"/><circle cx="18.5" cy="5.5" r="2.6"/><circle cx="5.5" cy="18.5" r="2.6"/><circle cx="18.5" cy="18.5" r="2.6"/>',
 after:'<path d="M6 3h9l3 3v15H6z"/><path d="M14.5 3v3.5H18"/><path d="M9 11h6M9 14.5h6M9 18h3.5"/>',
 learn:'<path d="M3.5 5.5h6a2.5 2.5 0 0 1 2.5 2.5v12a2 2 0 0 0-2-2H3.5z"/><path d="M20.5 5.5h-6A2.5 2.5 0 0 0 12 8v12a2 2 0 0 1 2-2h6.5z"/>',
 wx:'<path d="M3 8.5h10.5a2.75 2.75 0 1 0-2.75-2.75"/><path d="M3 12.5h15a3 3 0 1 1-3 3"/><path d="M3 16.5h7"/>',
 air:'<path d="M12 3a9 9 0 1 0 9 9"/><path d="M12 7.5A4.5 4.5 0 1 0 16.5 12"/><path d="M12 12l7-7"/><path d="M16.5 3.5h3v3"/><circle cx="12" cy="12" r="1"/>',
 risk:'<path d="M12 3l9.8 17.5H2.2z"/><path d="M12 9.5v5"/><path d="M12 17.2v.6"/>',
 chk:'<path d="M5 4.5h14v16H5z"/><path d="M9 2.8h6v3.4H9z"/><path d="M8.3 13l2.4 2.4 5-5"/>',
 sos:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4"/><path d="M5.6 5.6l3.6 3.6M14.8 14.8l3.6 3.6M18.4 5.6l-3.6 3.6M9.2 14.8l-3.6 3.6"/>',
 settings:'<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><path d="M13 4.5h4v5h-4zM7 14.5h4v5H7z"/>',
 bat:'<path d="M3 7.5h15v9H3z"/><path d="M18 10.5h2.5v3H18"/><path d="M6 10.5v3M9 10.5v3"/>',
 timer:'<circle cx="12" cy="13.5" r="7.5"/><path d="M12 13.5V9.5"/><path d="M9 2.5h6M12 2.5v3.5"/><path d="M18.5 6.5l1.5-1.5"/>',
 gps:'<circle cx="12" cy="12" r="6.5"/><circle cx="12" cy="12" r="2"/><path d="M12 2v3.5M12 18.5V22M2 12h3.5M18.5 12H22"/>',
 temp:'<path d="M10 14.2V5a2 2 0 0 1 4 0v9.2a4 4 0 1 1-4 0z"/><path d="M12 9v7"/>',
 eye:'<path d="M2 12s3.8-6.5 10-6.5S22 12 22 12s-3.8 6.5-10 6.5S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
 rain:'<path d="M7 15.5a4 4 0 0 1-.6-8A5.5 5.5 0 0 1 17 8a3.75 3.75 0 0 1 .5 7.5z"/><path d="M8.5 18.5l-1 2.5M12.5 18.5l-1 2.5M16.5 18.5l-1 2.5"/>',
 wave:'<path d="M2 9c2.5-2.2 5-2.2 7.5 0s5 2.2 7.5 0c1.6-1.4 3.3-1.8 5-1.2"/><path d="M2 15c2.5-2.2 5-2.2 7.5 0s5 2.2 7.5 0c1.6-1.4 3.3-1.8 5-1.2"/>',
 storm:'<path d="M13.5 2L5 14h6.5l-1.5 8 9-12.5h-6.5z"/>',
 sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2.5M12 19v2.5M2.5 12H5M19 12h2.5M5.3 5.3l1.8 1.8M16.9 16.9l1.8 1.8M18.7 5.3l-1.8 1.8M7.1 16.9l-1.8 1.8"/>',
 gust:'<path d="M3 7h8a2.5 2.5 0 1 0-2.5-2.5"/><path d="M3 11.5h16a2.5 2.5 0 1 1-2.5 2.5"/><path d="M3 16h5.5a2.5 2.5 0 1 1-2.5 2.5"/><path d="M15 7h4"/>',
 compass:'<circle cx="12" cy="12" r="9"/><path d="M15.5 8.5l-2 5-5 2 2-5z"/>',
 cloud:'<path d="M7 18a4.5 4.5 0 0 1-.6-9A6 6 0 0 1 18 10a4 4 0 0 1-.5 8z"/>',
 turb:'<path d="M3 8c3 0 3 3 6 3s3-3 6-3 3 3 6 3"/><path d="M3 14c3 0 3 3 6 3s3-3 6-3 3 3 6 3"/>',
 play:'<path d="M7 4.5l12.5 7.5L7 19.5z"/>',
 stop:'<path d="M6 6h12v12H6z"/>',
 copy:'<path d="M8 8h12v12H8z"/><path d="M4 16V4h12"/>',
 down:'<path d="M12 3v12M7 10.5l5 5 5-5"/><path d="M4 20.5h16"/>',
 up:'<path d="M12 16V4M7 8.5l5-5 5 5"/><path d="M4 20.5h16"/>',
 cmd:'<path d="M3.5 6.5l5 5-5 5"/><path d="M11 18h9.5"/>',
 search:'<circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5l5 5"/>',
 x:'<path d="M5.5 5.5l13 13M18.5 5.5l-13 13"/>',
 plus:'<path d="M12 4.5v15M4.5 12h15"/>',
 trash:'<path d="M4 6.5h16M9 6.5V3.5h6v3"/><path d="M6.5 6.5l1 14h9l1-14"/>',
 chev:'<path d="M9 5l7 7-7 7"/>',
 back:'<path d="M15 5l-7 7 7 7"/>',
 notam:'<path d="M4 20V4.5h11l-1.5 4 1.5 4H6"/>',
 layers:'<path d="M12 3l9 5-9 5-9-5z"/><path d="M3 12.5l9 5 9-5"/><path d="M3 17l9 5 9-5" opacity=".5"/>',
 phone:'<path d="M6.5 3h4l1.5 4.5-2.5 1.5a11 11 0 0 0 5.5 5.5l1.5-2.5 4.5 1.5v4a2 2 0 0 1-2.2 2A17 17 0 0 1 4.5 5.2 2 2 0 0 1 6.5 3z"/>',
 signal:'<path d="M5 19v-3M9.5 19v-6M14 19V9M18.5 19V5"/>',
 obstacle:'<path d="M12 2.5v19"/><path d="M8 21.5L12 6l4 15.5"/><path d="M9.4 15.5h5.2"/><path d="M12 2.5h3"/>',
 people:'<circle cx="9" cy="8" r="3"/><path d="M3.5 20a5.5 5.5 0 0 1 11 0"/><circle cx="17" cy="9" r="2.3"/><path d="M15.5 14.5a4.5 4.5 0 0 1 6 4.5"/>',
 bird:'<path d="M3 13c3-4 6-4 9 0 3-4 6-4 9 0"/><path d="M8.5 17c1.5-2 3.5-2 5 0"/>',
 doc:'<path d="M5 3h10l4 4v14H5z"/><path d="M8.5 12.5h7M8.5 16h7M8.5 9h3"/>',
 team:'<circle cx="12" cy="7.5" r="3"/><path d="M6.5 20a5.5 5.5 0 0 1 11 0"/><path d="M3 10.5h3M18 10.5h3"/>',
 menu:'<path d="M4 7h16M4 12h16M4 17h16"/>',
 moon:'<path d="M19.5 15A8 8 0 0 1 9 4.5a8 8 0 1 0 10.5 10.5z"/>',
 nav:'<path d="M12 2.5l7.5 19L12 17l-7.5 4.5z"/>',
 radio:'<path d="M6 9a8.5 8.5 0 0 1 12 0M8.5 11.5a5 5 0 0 1 7 0"/><circle cx="12" cy="14.5" r="1.4"/><path d="M12 16v5.5"/>',
 cam:'<path d="M3 7.5h4l1.5-2.5h7L17 7.5h4v12H3z"/><circle cx="12" cy="13" r="3.8"/>',
 therm:'<path d="M3 7.5h4l1.5-2.5h7L17 7.5h4v12H3z"/><path d="M8 16.5c1.5-3 2.5-3 4 0s2.5 3 4 0"/>',
 fire:'<path d="M12 21.5a6 6 0 0 0 6-6c0-4.5-4-6.5-4.5-11-3 2-6.5 5.5-6.5 9.5"/><path d="M7 14a5 5 0 0 0 5 7.5"/>',
 flag:'<path d="M5 21.5V3.5h12l-2 4 2 4H5"/>',
 home:'<path d="M3.5 11L12 3.5l8.5 7.5"/><path d="M6 9.5v11h12v-11"/><path d="M10 20.5v-6h4v6"/>',
 info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.5"/>',
 check:'<path d="M5 12.5l4.5 4.5L19 7.5"/>',
 lock:'<path d="M5.5 10.5h13v10h-13z"/><path d="M8.5 10.5V7a3.5 3.5 0 0 1 7 0v3.5"/>',
 hex:'<path d="M12 2.5l8.2 4.75v9.5L12 21.5l-8.2-4.75v-9.5z"/>',
 rotate:'<path d="M20 12a8 8 0 1 1-2.3-5.7"/><path d="M20 4v4.5h-4.5"/>',
 chat:'<path d="M4 4.5h16v11H10l-4.5 4v-4H4z"/><path d="M8 9h8M8 12h5"/>'
};
const ic=(n,c="")=>`<svg class="ic ${c}" viewBox="0 0 24 24" aria-hidden="true">${IC[n]||IC.hex}</svg>`;

/* ---------- olekumudel ---------- */
const SW={ok:"OK",warn:"Hoiatus",partial:"Pooleli",stale:"Aegunud",missing:"Andmed puuduvad",unchecked:"Kontrollimata",stop:"Ei sobi"};
const FILL={ok:1,warn:.72,partial:.5,stale:.32,missing:0,unchecked:0,stop:1};
const chip=s=>`<span class="chip ${s}"><i class="mk"></i>${SW[s]}</span>`;
/* Andmete usaldusolekud. Iga olekut eristab ikooni kuju, värv ja ekraanilugejale nimi, mitte ainult värv.
   ver = kontrollitud ametliku allika vastu · unv = kontrollimata · stale = võib olla aegunud · na = puudub · err = päring või tehniline viga
   on = süsteemi osa töötab (diagnostika, mitte andmete kontroll) */
const TRUST={ver:"Kontrollitud",unv:"Kontrollimata",stale:"Aegunud",na:"Puudub",err:"Viga",on:"Töötab"};
const TRI={ver:'<path d="M3.5 8.4l2.9 2.9L12.6 5"/>',unv:'<circle cx="8" cy="8" r="4.8" stroke-dasharray="2.2 1.8"/>',stale:'<circle cx="8" cy="8" r="5"/><path d="M8 5.2v3l2.1 1.4"/>',na:'<path d="M3.8 8h8.4"/>',err:'<path d="M4.6 4.6l6.8 6.8M11.4 4.6l-6.8 6.8"/>',on:'<circle cx="8" cy="8" r="2.6" fill="currentColor" stroke="none"/><circle cx="8" cy="8" r="5.2" opacity=".45"/>'};
const tchip=(k,t)=>`<span class="ts ts-${k}"><svg viewBox="0 0 16 16" aria-hidden="true">${TRI[k]}</svg><span class="sr">${TRUST[k]}: </span>${esc(t==null?TRUST[k]:t)}</span>`;
const prov=a=>`<span class="prov">${a.filter(Boolean).map(esc).join("<i>·</i>")}</span>`;

/* ---------- kontroll-leht: 7 rühma (õhuruumi küsimused on Õhuruumi ekraanil) ---------- */
const CHECK=[
 {g:"Droon",ic:"flight",items:[["prop","Propellerid sama mudeli, terved, kinnitatud ja lahti volditud"],["body","Kaamerad, nägemisandurid ja infrapunaklaas puhtad"],["gimb","Gimbali kaitse eemaldatud, õhuavad vabad"],["bats","Akud täis, klambrid lukus, akud toasoojad"],["ice","Kerel, propelleritel ja anduritel pole jääd, lund ega kondensaati"],["sd","Mälukaart sees, vaba ruumi piisavalt"],["fw","Püsivara ja DJI Pilot 2 uuendatud"]]},
 {g:"Pult",ic:"radio",items:[["rc","Pult (RC Plus 2) laetud"],["ant","Antennid õigesti ja drooni suunas"],["bright","Ekraani heledus väljas loetav"],["link","Ühendus droonini stabiilne"]]},
 {g:"Navigatsioon",ic:"nav",items:[["gnss","GNSS tugev, kodupunkt salvestatud"],["comp","Kompass ja IMU ilma hoiatusteta"],["rth","RTH kõrgus seatud üle kõrgeimate takistuste"],["lost","Sidekao toiming (RTH) kontrollitud"],["geo","DJI geoalade andmed uuendatud"]]},
 {g:"Õhuruum",ic:"air",items:[["atc","Lennuplaan esitatud või lennuliiklusteenistust teavitatud, kui ala nõuab"],["home2","Hädamaandumiskoht ja naasmise teekond on õhuruumi piires"]]},
 {g:"Ilm",ic:"wx",items:[["wind","Tuul ja puhangud piirides"],["precip","Sademeid ei ole"],["vis","Nähtavus piisav, VLOS säilib"],["tempc","Temperatuur tootja piirides"],["icing","Jäätumisoht hinnatud (≤ 3 °C ja niiske õhk, udu või sademed)"]]},
 {g:"Dokumendid ja pädevus",ic:"doc",items:[["pilot","Kaugpiloodi pädevus kehtiv"],["opreg","Käitaja registreering või ülesande alus olemas"],["rid","Kaugtuvastuse number DJI Pilot 2-s"],["ins","Kindlustus või asutuse kord kehtib"]]},
 {g:"Meeskond ja ala",ic:"team",items:[["roles","Rollid jaotatud (piloot, vaatleja)"],["comms","Side meeskonnaga toimib"],["area","Stardiala lage ja tasane, droon piloodist 5 m eemal"],["emland","Hädamaandumiskoht määratud"]]}
];
const CK_ALL=CHECK.flatMap(g=>g.items.map(i=>i[0]));
/* ---------- riskid ---------- */
const RISKS=[
 ["wind","Tuul ja puhangud","wx","Lenda madalamal, hoia tagasitulekuks varu, alusta vastutuult."],
 ["link","Side kadu","radio","Hoia antennid suunatud, väldi takistusi drooni ja puldi vahel, kontrolli RTH-d."],
 ["gnss","GNSS häire","gps","Harjuta ATTI-režiimi, hoia visuaalne kontakt, lenda avatud alal."],
 ["bat","Aku ja külm","bat","Hoia akud soojas, võta lisaaku, naase varem."],
 ["birds","Linnud","bird","Väldi pesitsusalasid. Kui lind ründab, muuda kõrgust."],
 ["people","Inimesed all","people","Ära lenda inimkogunemiste kohal. Tõkesta stardiala."],
 ["manned","Mehitatud õhusõidukid","flight","Kuula raadiot, vaatleja jälgib taevast. Õhusõiduki nähes lasku kohe."],
 ["obst","Takistused (mastid, kraanad)","obstacle","Uuri ala enne, RTH kõrgus üle takistuste."],
 ["water","Vesi ja paat","wave","Stardi ja maandu käsitsi, püüa drooni ettevaatlikult, puhasta pärast soolaveest."],
 ["fatigue","Väsimus","moon","Tee pause, vaheta pilooti, lenda lühemalt."],
 ["light","Valgus ja pimedus","sun","Öösel kasuta tulesid ja termokaamerat, väldi pimestamist."],
 ["emi","Elektromagnetilised häired","signal","Väldi raadiomaste ja kõrgepingeliine, jälgi kompassi hoiatusi."]
];
/* ---------- õhuruumi kontrollküsimused (alad hinnatakse automaatselt, need jäävad piloodile) ---------- */
const AIRQ=[
 ["map","Kas vaatasid ala üle EANS Droonikaardil? Seal on ka NOTAM-id ning looduskaitse- ja julgeolekualad.",[["Jah","g"],["Ei","r"]]],
 ["notam","Kas mõni kehtiv NOTAM puudutab lennuala või -aega?",[["Ei","g"],["Jah, arvestatud","y"],["Jah, takistab","r"]]],
 ["perm","Kas vajalik luba või teavitus on olemas?",[["Pole vaja","g"],["Jah, olemas","g"],["Ei ole","r"]]],
 ["vlos","Kas droon on kogu lennu ajal nähtav (VLOS)?",[["Jah","g"],["Vaatlejaga","y"],["Ei","r"]]],
 ["crowd","Kas lend toimub inimkogunemise kohal?",[["Ei","g"],["Jah","r"]]]
];
/* ---------- hädaolukorrad: 5 sammu; tootjapõhised sammud DJI Matrice 4 kasutusjuhendist (v1.2) ---------- */
const STEP=["Kohe","Kontrolli","Tegutse","Kui ei aita","Pärast"];
const EMERG=[
 ["link","Side kadunud","radio",["Ära vajuta nuppe juhuslikult. Kui sidekao toiminguks on seatud RTH, alustab droon ise naasmist.","Antennide asend, takistused drooni ja puldi vahel, puldi teated.","Liigu kõrgemale või lagedamale ja suuna antennid drooni poole. Kui side taastub, saad naasmise katkestada RTH- või pausinupuga.","Helista lennujuhile +372 625 8260. Ütle drooni lennusuund, järelejäänud lennuaeg ja maksimumkiirus (M4T 21 m/s).","Märgi aeg ja viimane teadaolev asukoht. Koosta intsidendi raport."]],
 ["gps","GPS kadunud (ATTI)","gps",["Droon läheb ATTI-režiimi: see ei hoia kohta, ei pidurda ise ja triivib tuulega.","Kõrgus, tuule suund ja kas droon on silma all. Ära lenda vee ega klaasfassaadide kohal, hoia kõrgus alla 30 m.","Juhi käsitsi ja maandu esimesel võimalusel. Ära looda RTH-le, sest kodupunkt võib olla vale.","Maandu lähimas ohutus kohas. Vee kohal eelista kallast või paati.","GNSS-häirest teata TTJA-le (ttja.ee/teade). Kontrolli enne järgmist lendu kompassi ja IMU-d."]],
 ["bat","Aku madal või kriitiline","bat",["Madala aku hoiatusel alustab droon naasmist, kui sa seda ei tühista. Kui akust jätkub ainult laskumiseks, maandub droon ise ja seda ei saa tühistada.","Mis on otse drooni all? Horisontaalselt saad liikuda ka automaatse maandumise ajal.","Juhi droon ohutu koha kohale. Ära lükka automaatse maandumise ajal gaasikangi üles, muidu võib droon tühja akuga kukkuda.","Vali koht eemal inimestest. Viimase võimalusena eelista vett asustusele.","Ära lae akut kohe pärast lendu. Märgi aku kasutusest välja kuni kontrollini ja logi juhtum."]],
 ["wind","Tugev tuul","wx",["Tugeva tuulega ei pruugi droon kodupunkti tagasi jõuda.","Kiirus maapinna suhtes ja aku kulu puldis.","Lasku madalamale, kus tuul on nõrgem, ja lenda tagasi.","Maandu lähimas ohutus kohas, vajadusel allatuult, ja korja droon hiljem.","Logi tuuleandmed. Kaalu oma tuulepiiri alandamist."]],
 ["air","Mehitatud õhusõiduk lähedal","flight",["Lasku kohe madalale ja anna teed. Mehitatud õhusõidukil on alati eesõigus.","Õhusõiduki suund, kõrgus ja kaugus.","Hoia droon madalal ja eemal, kuni õhusõiduk on möödunud.","Maandu.","Logi aeg ja kirjelda olukorda. Mehitatud õhusõidukiga seotud juhtumist on teatamine kohustuslik."]],
 ["fly","Droon ei allu","flight",["Lase kangid lahti või vajuta pausinuppu: droon pidurdab ja jääb paigale, kui GNSS või nägemissüsteem töötab.","Puldi hoiatused ja lennurežiimi lüliti. Kas droon on nähtaval?","Proovi RTH-nuppu. Hoiata inimesi ja hoia neid drooni võimaliku teekonna alt eemal.","Helista lennujuhile +372 625 8260 (suund, järelejäänud lennuaeg, maksimumkiirus 21 m/s). Kui oht on inimestele, helista 112.","Säilita lennulogid ja ära kustuta andmeid. Koosta raport."]],
 ["obst","Kokkupõrkeoht","obstacle",["Vajuta pausinuppu.","Takistuse kaugus kaamerapildilt ja andurite hoiatustest.","Tõuse vertikaalselt ja liigu siis takistusest eemale.","Maandu kontrollitult lähimas vabas kohas.","Kontrolli enne järgmist lendu propellereid ja kere."]],
 ["rth","RTH lendab vales suunas","home",["Katkesta naasmine RTH- või pausinupuga.","Koduasukoht kaardil ja kompassi hoiatused.","Juhi droon käsitsi tagasi ja hoia see silma all.","Maandu ohutult ja märgi koht drooni leidmiseks.","Uuenda enne järgmist lendu koduasukohta ja kalibreeri kompass."]],
 ["zone","Droon on piirangualas","air",["Peata liikumine.","Mis ala see on ja kes on ala valdaja. Vaata Õhuruumi ekraanilt.","Välju alast lühimat teed, mitte inimeste kohalt.","Võta ühendust ala valdaja või lähima lennuliiklusteenistusega.","Märgi aeg ja teekond. Koosta intsidendi raport."]],
 ["land","Sundmaandumine","flag",["Vali lähim vaba maandumiskoht.","Inimesed, vesi, puud ja elektriliinid.","Lasku aeglaselt ja maandu käsitsi. Mootoreid ära seiska õhus: see põhjustab kukkumise. Seda tohib teha ainult kriitilise vea korral.","Hoiata inimesi häälega. Vali koht, kus kahju on kõige väiksem.","Tähista koht. Korja droon ja akud ettevaatlikult: kahjustatud aku võib süttida."]]
];
/* ---------- ametlikud numbrid; kontrollitud 21.11.2026 ----------
   lennuliiklusteenistused: eAIP GEN 3.3, AIRAC 09/2026; EANS lennujuht: eans.ee (droonid); Transpordiamet: transpordiamet.ee */
const ATS=[
 {id:"EETN",n:"Tallinn TWR",tel:"+372 625 8260",z:"EEGZ1"},
 {id:"EETU",n:"Tartu AFIS",tel:"+372 671 0244",z:"EEGZ7"},
 {id:"EEPU",n:"Pärnu AFIS",tel:"+372 447 5008",z:"EEGZ10",h:[8*60,16*60+30]},
 {id:"EEKE",n:"Kuressaare AFIS",tel:"+372 671 0242",z:"EEGZ13"},
 {id:"EEKA",n:"Kärdla AFIS",tel:"+372 463 1002",z:"EEGZ16"},
 {id:"EEEI",n:"Ämari TWR",tel:"+372 717 3415",z:"EEGZ19"}];
const OFFICIAL=[
 ["Hädaabi","112",""],
 ["Lennujuht (EANS) · droon kontrolli alt väljas","+372 625 8260","Ütle lennusuund, järelejäänud lennuaeg ja maksimumkiirus."],
 ["EANS NOTAM-büroo","+372 671 0257","NOTAM-ide küsimused"],
 ["Transpordiamet · klienditugi","+372 620 1200","Tööpäeviti. Load, LOIS, registreerimine."]];
const OFFICIAL_SRC="Allikad: eAIP GEN 3.3, eans.ee, transpordiamet.ee. "+CONTACTS_NOTE;
const telHref=t=>"tel:"+String(t).replace(/[^\d+]/g,"");
function nearestATS(){if(!hasLoc())return null;const o=[num(S.plan.lat),num(S.plan.lon)];let best=null;
  for(const a of ATS){const z=ZONES.find(x=>x.id===a.z);if(!z)continue;const d=Math.max(0,zDist(z,o));if(!best||d<best.d)best={a,d}}return best}
function atsOpen(a){if(!a.h)return null;const off=-new Date().getTimezoneOffset();if(off!==120&&off!==180)return null;const d=new Date(),m=d.getHours()*60+d.getMinutes();return m>=a.h[0]&&m<a.h[1]}
const hm=m=>String(Math.floor(m/60)).padStart(2,"0")+":"+String(m%60).padStart(2,"0");

/* ---------- juhend: seadus · tootja · rakendus. Iga vastuse juures on allikas ---------- */
const HELP=[
 ["law","Kellele mis reeglid kehtivad","doc","Seadus ja reeglid",[
  ["Kas EL droonireeglid kehtivad PPA lendudele?","PPA droonid on riiklikud õhusõidukid. Need ei kuulu tsiviillennunduse nõuete alla ega EASA alusmääruse kohaldamisalasse. Riikliku mehitamata õhusõiduki käitamisnõuded kehtestab valdkonna minister määrusega.\nKliimaministeeriumi 18.11.2024 kirja järgi polnud siis ühegi valitsemisala kohta otsust tehtud. Õhuruumi reeglid kehtivad igal juhul.\nJärgi PPA kehtivat korda. Tsiviilreeglid (EL 2019/947) on hea võrdlusalus.","Lennundusseadus § 4 lg 3² · Kliimaministeeriumi kiri 18.11.2024"],
  ["Mis on avatud kategooria põhireeglid?","Lennukõrgus kuni 120 m maapinnast. Droon peab olema kogu lennu ajal palja silmaga nähtav (VLOS), kaamera kaudu vaatamine ei loe. Kõrvaliste inimeste kohal lennata ei tohi. Käitaja peab olema registreeritud ja registreerimisnumber peab olema droonil. Kaugpiloot peab olema vähemalt 16-aastane.","EL 2019/947 · transpordiamet.ee/droonid"],
  ["Mis kehtib Matrice 4T-le (klass C2)?","C2-drooniga saab lennata alamkategoorias A2 (A3 on samuti lubatud). Kõrvalistest inimestest tuleb hoida vähemalt 30 m horisontaalset kaugust. Madala kiiruse režiimiga võib kaugust vähendada 5 m-ni, kui ilm, drooni jõudlus ja ala seda lubavad. Hea tava on 1:1 reegel: kaugus inimestest vähemalt sama suur kui lennukõrgus.","EL 2019/947 UAS.OPEN.030 · EASA KKK"],
  ["Millist pädevust on vaja?","A1/A3 jaoks on vaja veebikoolitust ja LOIS-i testi. A2 jaoks on lisaks vaja iseseisvat praktilist väljaõpet ja Transpordiameti järelevalvega eksamit. Pädevustunnistus kehtib 5 aastat ja seda tunnustatakse kõigis EASA riikides.","transpordiamet.ee/droonid · EASA KKK (DRONE.OPEN.070)"],
  ["Millal on vaja erikategooriat?","Kui mõni avatud kategooria tingimus ei täitu, näiteks lend üle 120 m, ilma otsenähtavuseta (BVLOS) või inimeste kohal. Siis on vaja käitamisluba. Taotlus käib LOIS-i kaudu.","transpordiamet.ee/droonid"]]],
 ["where","Kus tohib lennata","air","Seadus ja reeglid",[
  ["Kust leian kehtivad alad?","EANS Droonikaardilt (utm.eans.ee või äpp „Estonian Drone Map“). Seal on geoalad, kõrguspiirangud ja loa andja kontakt. Rakenduses on AIP-alad teadlikkuse jaoks, aga valitsuse kehtestatud alasid ja ajutisi piiranguid näeb ainult Droonikaardil.","eans.ee · err.ee"],
  ["Kas NOTAM-e peab kontrollima?","Jah. NOTAM-id on kohustuslikud kõigile pilootidele, ka avatud kategooria droonilennutajatele. NOTAM-is on ala kirjeldus, kõrgus (nt SFC–FL055: maapinnast kuni 5500 jalga) ja kehtivusaeg. Nimekiri: aim.eans.ee/notampib/notampib.pdf.","eans.ee (droonid)"],
  ["Kuidas lennata lennujaama lähedal?","Klõpsa Droonikaardil plaanitud kohal ja vaata kõrguspiire ja tingimusi. Esita lennuplaan ja küsi stardiluba. Ära stardi enne loa saamist. Hoia telefoni teavitused ja heli sees, sest lennujuht võib helistada.","eans.ee (droonid)"],
  ["Kas õnnetuskohal tohib lennata?","Avatud kategoorias ei tohi. PPA tuletab meelde, et õnnetuskohal on droonilend keelatud, kui pole luba. Riigiülesannet täites järgi oma üksuse korda.","EL 2019/947 UAS.OPEN.060 · transpordiamet.ee/droonid"]]],
 ["report","Juhtumitest teatamine","sos","Seadus ja reeglid",[
  ["Millest pean teatama?","Kohustuslik on teatada, kui droonijuhtum põhjustas inimese surma või raske vigastuse või puudutas mehitatud õhusõidukit. Muudest juhtumitest võib teatada vabatahtlikult. See aitab ohutust parandada.","EL 376/2014 art 3 · EL 2019/947 art 19"],
  ["Kuhu GPS-i häiretest teatada?","Droonijuhtumitest, näiteks GPS-signaali kadumisest või häirimisest, teata Tarbijakaitse ja Tehnilise Järelevalve Ametile: ttja.ee/teade.","transpordiamet.ee/droonid"],
  ["Mida teha, kui droon lendab kontrolli alt välja?","Helista kohe lennujuhile +372 625 8260. Ütle, mis suunas droon lendas, kui kaua akust veel jätkub ja drooni maksimumkiirus (M4T 21 m/s). Number on ka SOS-aknas.","eans.ee (droonid) · DJI M4 spetsifikatsioon"]]],
 ["m4t","Matrice 4T piirid","info","Tootja: DJI Matrice 4T",[
  ["Tootja piirid","Tuulekindlus 12 m/s (õhkutõusul ja maandumisel). Töötemperatuur −10…+40 °C. Lennuaeg kuni 49 min, hõljumine kuni 42 min (standardpropellerid, ideaaltingimused). Maksimumkiirus 21 m/s. Tõus 10 m/s, laskumine 8 m/s. Videoside kuni 12 km (CE).","DJI Matrice 4 spetsifikatsioon"],
  ["Kas M4T talub vihma?","Ei. DJI andmetel ei ole Matrice 4 seeria veekindel ja IP-klassi pole määratud. Vihmas, lumes ja udus ei lennata.","DJI Matrice 4 KKK · kasutusjuhend"],
  ["Mass ja klass","Klass C2, suurim stardimass 1430 g. Lisavarustusega ei tohi seda ületada. Klassi järgimiseks kasuta ainult DJI lubatud osi.","DJI M4 kasutusjuhend v1.2, ptk 8.10"],
  ["Kaugtuvastus (Remote ID)","Sisesta käitaja registreerimisnumber: DJI Pilot 2 → GEO Zone Map → UAS Remote Identification.","DJI M4 kasutusjuhend v1.2, ptk 8.10"],
  ["Madala kiiruse režiim (EL)","EL-is lülitab F-asend (T-režiim) sisse madala kiiruse režiimi, kus horisontaalkiirus on piiratud 2,8 m/s-ga. Seda on vaja, kui lendad inimestele lähemal kui 30 m (vähemalt 5 m).","DJI M4 kasutusjuhend v1.2, ptk 4.1 · EL 2019/947"]]],
 ["rthd","Naasmine (RTH)","home","Tootja: DJI Matrice 4T",[
  ["Millal droon ise naaseb?","Kui piloot vajutab RTH-nuppu, kui aku on madal või kui puldi signaal kaob ja sidekao toiminguks on RTH. Droon lendab viimati salvestatud kodupunkti.","DJI M4 kasutusjuhend v1.2, ptk 4.9"],
  ["RTH kõrgus","Sea sobiv RTH kõrgus enne iga lendu. Tehase väärtus on 100 m ja naasmise ajal seda muuta ei saa. Rakendus soovitab vähemalt kõrgeim takistus + 20 m (minimaalselt 30 m).","DJI M4 kasutusjuhend v1.2, ptk 4.9"],
  ["Kuidas naasmist katkestada?","Vajuta uuesti RTH-nuppu. Kui side on hea, saab naasmise katkestada ka pausinupuga.","DJI M4 kasutusjuhend v1.2"],
  ["Tuul ja RTH","Väga tugeva tuulega ei pruugi droon kodupunkti tagasi jõuda. Ilma GNSS-ita naasmisel peab tuul olema alla 3 m/s.","DJI M4 kasutusjuhend v1.2, ptk 4.9"]]],
 ["batd","Aku","bat","Tootja: DJI Matrice 4T",[
  ["Külm ilm","Alla −10 °C akut kasutada ei saa. Külmas väheneb aku mahtuvus. Soojenda aku enne starti toatemperatuurini ja lase droonil pärast õhkutõusu veidi hõljuda, et aku soojeneks. Matrice 4 aku ise ei soojene.","DJI M4 kasutusjuhend v1.2, ptk 4.7 · DJI KKK"],
  ["Laadimine","Laadimistemperatuur 5…40 °C, ideaalne 22–28 °C. Ära lae akut kohe pärast lendu. Aku laeb ainult Matrice 4 laadimisjaamas. Valmisolekurežiimis laeb jaam akud 90 %-ni, umbes 60 min aku kohta.","DJI M4 kasutusjuhend v1.2 · DJI KKK"],
  ["Hoiustamine ja transport","Lae aku täis vähemalt kord kolme kuu jooksul. Enne transporti on soovitatav tühjendada aku 30 %-ni või vähem. Alla 10 % jäänud aku läheb talveunerežiimi.","DJI M4 kasutusjuhend v1.2, ptk 4.7"],
  ["Automaatne maandumine","Kui akust jätkub ainult laskumiseks, maandub droon ise ja seda ei saa tühistada. Horisontaalselt saad liikuda. Ära lükka sel ajal gaasikangi üles.","DJI M4 kasutusjuhend v1.2"]]],
 ["navd","GNSS, kompass ja pausinupp","gps","Tootja: DJI Matrice 4T",[
  ["Mis on ATTI-režiim?","Kui nägemissüsteem ei tööta ja GNSS on nõrk või kompass on häiritud, läheb droon ATTI-režiimi. Siis ei hoia droon kohta, ei pidurda ise ja triivib tuulega. Olekutuli vilgub aeglaselt kollaselt. Maandu esimesel võimalusel.","DJI M4 kasutusjuhend v1.2, ptk 4.1"],
  ["Kus GNSS-ita olla ettevaatlik?","Vee ja klaasfassaadide kohal ning üle 30 m kõrgusel. Kui droon läheb ATTI-režiimi enne tugeva GNSS-i saamist, võib kodupunkt olla vale.","DJI M4 kasutusjuhend v1.2"],
  ["Pausinupp","Ühekordne vajutus pidurdab drooni ja jätab selle paigale (kui GNSS või nägemissüsteem töötab).","DJI M4 kasutusjuhend v1.2"],
  ["Mootorite hädaseiskamine","Mootorite seiskamine õhus põhjustab kukkumise. Kangide kombinatsiooniga (CSC) võib mootorid seisata ainult siis, kui lennukontroller on tuvastanud kriitilise vea.","DJI M4 kasutusjuhend v1.2, ptk 3"]]],
 ["pre","Lennueelne kontroll tootja järgi","chk","Tootja: DJI Matrice 4T",[
  ["Mida DJI enne lendu nõuab?","Droon ja pult on täis laetud ning aku klambrid lukus. Õhuavad on vabad. Propellerid on sama mudeli, terved, kinnitatud ja lahti volditud. Nägemisandurid, kaamerad ja infrapunaklaas on puhtad. Gimbali kaitse on eemaldatud. Puldi antennid on õigesti. Püsivara ja DJI Pilot 2 on uuendatud. Droon on lagedal tasasel pinnal, piloodist 5 m eemal. Lennuala on lubatud.","DJI M4 kasutusjuhend v1.2, ptk 3.5"],
  ["Geoalad DJI-s","Laadi enne starti alla riigi lennundusameti uusimad geoalade andmed. Nõrga GNSS-iga töötab geoteadlikkus halvemini. Keelualadel droon ei stardi ega lenda sinna.","DJI M4 kasutusjuhend v1.2, ptk 8.10"]]],
 ["start","Kiirstart","play","Rakendus",[
  ["Kuidas lendu ette valmistada?","Valmiduse vaates on alati üks nupp „Järgmine samm“. See viib sind järjest läbi asukoha, ilma, õhuruumi, riskide ja kontroll-lehe.\n1. Plaan: vali mall ja kontrolli kõrgust, raadiust ja kestust.\n2. Asukoht tuleb GPS-ist. Kui GPS ei tööta, kleebi koordinaadid (ka MGRS või L-EST97) või vali salvestatud koht.\n3. Ilm laaditakse automaatselt.\n4. Õhuruum näitab alasid. Vasta 5 küsimusele ja kinnita.\n5. Riskid ja kontroll-leht.\n6. Kui Valmidus näitab „Kontrollnimekiri läbitud“, tee ametlikud kontrollid (Droonikaart, NOTAM) ja otsusta ise. Rakendus ei anna lennuluba.",""],
  ["Mida värvid tähendavad?","Roheline OK: kontroll on tehtud ja kinnitatud.\nKollane HOIATUS: arvesta hoiatusega. Kollane on ka siis, kui õhuruumi andmestik pole ametlikult kontrollitud.\nPunane EI SOBI: sel kujul ei lennata.\nHall KONTROLLIMATA või ANDMED PUUDUVAD: keegi pole veel kontrollinud. Hall ei tähenda kunagi, et kõik on korras.",""],
  ["Miks rakendus ei näita drooni akut ega asukohta?","Drooni andmed on puldis ja rakendus neid ei dubleeri. Rakendus on tugi ja kindlustus. Ta peab lennuaega, tuletab plaanitud aega meelde, salvestab märked ja hoiab hädaolukorra juhised ja numbrid käepärast.",""]]],
 ["airapp","Õhuruum rakenduses","air","Rakendus",[
  ["Mida rakendus kontrollib?","eAIP-st (AIRAC 09/2026) võetud alasid: lennujaamade ja kopteriväljakute UAS-geoalad (EEGZ) koos kõrguspiiridega, piirangu- ja linnukaitsealad (EER) koos hooaegadega, Nurmsi ajutiselt eraldatud ala ja õppelennualad. Rakendus arvutab, kas oled alas, kas lennuring ulatub alasse ja kas kõrgus ületab ala piiri.",ZONES_SRC.label],
  ["Mida rakendus EI kontrolli?","Valitsuse kehtestatud looduskaitse-, julgeoleku- ja PPA alasid, NOTAM-e ega AIRAC-i uuemaid muudatusi. Need vaata EANS Droonikaardilt. Sellepärast kinnitab õhuruumi alati piloot.",""]]],
 ["coords","Koordinaadid ja kohad","gps","Rakendus",[
  ["Milliseid koordinaate saab sisestada?","Kümnendkraadid (58,3859 24,4971), kraadid-minutid-sekundid, MGRS (35V LE 53671 74397), L-EST97 (X 6471823 Y 529076, järjekord pole oluline) ning Apple või Google Mapsi link. Kleebi need Plaani või Valmiduse väljale.","geo.js · kontrollitud pyproj ja mgrs teekide vastu"],
  ["Kuidas koordinaate edastada?","Plaanis ja SOS-aknas on nupp Kopeeri. See kopeerib asukoha kraadides, MGRS-is ja L-EST97-s. MGRS põhineb WGS84-l (NATO standard), L-EST97 on Maa-ameti kaartide süsteem (X = põhjakoordinaat, Y = idakoordinaat).",""],
  ["Salvestatud kohad","Plaanis vajuta Salvesta koht (nimi tuleb väljalt Ala nimi). Valmiduse vaates saad koha ühe puutega valida. Pakutakse ka varasemate lendude asukohti. Kohad on ainult selles seadmes.",""]]],
 ["train","Treeninglend","learn","Rakendus",[
  ["Kuidas treeninglendu teha?","Plaanis vali mall Treeninglend. See lisab harjutuste põhikomplekti, mida saad muuta. Lend-ekraanil märgi iga harjutus: Tehtud, Osaliselt või Jäi ära. Märkimata harjutus läheb päevikusse kui „Jäi ära“. Harjuta ainult ohutul alal ja oma üksuse korra järgi.",""],
  ["Kus näen treeningu ajalugu?","Päevikus on filter Treening ja kokkuvõte Treening (lendude arv ja aeg). CSV-s on veerud mall ja harjutused.",""]]],
 ["wxapp","Tuul kõrgusel, niiskus ja valgus","wx","Rakendus",[
  ["Kuidas arvutatakse tuul lennukõrgusel?","Open-Meteo annab mudeltuule 10, 80 ja 120 m kõrgusel. Rakendus interpoleerib selle logaritmiliselt plaani kõrgusele. Üle 120 m kasutatakse 120 m väärtust. See on mudel, mitte mõõtmine: jälgi tuult ka puldist.","open-meteo.com"],
  ["Miks niiskus annab hoiatuse?","Kui temperatuur on −10…+3 °C ja õhuniiskus vähemalt 90 %, võib propelleritele ja anduritele tekkida jää. Matrice 4 ei ole veekindel ega jäätumise vastu kaitstud. Kontrolli drooni enne ja pärast lendu.","DJI Matrice 4 KKK · kasutusjuhend"],
  ["Kuidas valgust hinnatakse?","Päikesetõus, -loojang ja tsiviilhämarik arvutatakse seadmes plaani asukoha, kuupäeva ja kellaaja järgi (NOAA algoritm, täpsus umbes 1 min). Kui lend jääb väljapoole tsiviilhämarikku, on hoiatus: kasuta tulesid ja termokaamerat ning järgi asutuse öölennu korda.",""]]],
 ["log","Päevik ja intsident","after","Rakendus",[
  ["Mis päevikusse salvestub?","Lennu number, kuupäev, aeg ja kestus, piloot ja vaatleja, droon ja seerianumber, akud, ala ja koordinaadid, ülesanne, kõrgus, ilm stardil, õhuruum, kontrollide seis, märked ja märkus.",""],
  ["Kuidas päevikut välja võtta?","Päevikus vali CSV (tabelarvutuse jaoks) või Prindi / PDF. Telefonis vali printimisaknas Jaga ja seejärel Salvesta failidesse.",""],
  ["Kuidas intsidenti raporteerida?","Ava päevikus lend ja vajuta Koosta intsidendi raport. Lisa kuni 6 fotot. Jaga koos fotodega e-posti, Signali või Teamsi kaudu.",""]]],
 ["device","Telefon ja GPS","phone","Rakendus",[
  ["GPS ei tööta avaekraani äpis, Safaris töötab","See on iOS 26 teadaolev viga: avaekraanilt avatud veebiäpp saab asukoha keelu, kuigi Safaris töötab. Lahendused:\n1. Vajuta Plaanis Võta GPS-ist (rakendus ei küsi asukohta enam käivitudes ise).\n2. Kleebi koordinaadid Plaani väljale. Sobib Apple Mapsi või Google Mapsi link, kraadid või DJI puldi koordinaadid.\n3. Lisa leht avaekraanile uuesti ja lülita lisamisaknas Ava veebirakendusena (Open as Web App) välja. Siis avaneb leht Safaris, kus GPS töötab.\n4. Ajutine lahendus: Seaded → Üldine → Kanna üle või lähtesta iPhone → Lähtesta → Lähtesta asukoht ja privaatsus (inglise keeles Settings → General → Transfer or Reset iPhone → Reset → Reset Location & Privacy). See lähtestab kõigi rakenduste asukohaload.","Apple Developer Forums 804381"],
  ["GPS ei tööta Safaris","Seaded → Privaatsus ja turvalisus → Asukohateenused → Safari veebisaidid → Rakenduse kasutamisel. Seejärel Safaris aA → Veebisaidi seaded → Asukoht → Luba.",""],
  ["Kas rakendus töötab ilma võrguta?","Jah. Ilma uuendamiseks on vaja võrku, seega laadi ilm kohas, kus on levi. Õhuruumi alad on rakenduse sees ja töötavad ilma võrguta.",""],
  ["Kus mu andmed on?","Ainult selles seadmes. Võrku läheb ainult ilmapäring Open-Meteosse. Varunda: Seaded → Andmed → Ekspordi.",""]]]
];
const POST=[["dr","Droon ja propellerid üle vaadatud"],["rec","Salvestused olemas ja kopeeritud"],["bat","Akud hoiustatud ohutult"],["salt","Soolaniiskus eemaldatud"],["fault","Vead ja märkused kirja pandud"]];
const TPL=[
 ["sea","Otsing merel","wave",{goal:"Otsing merel",alt:60,radius:1200,dur:75,bats:4,obst:25}],
 ["port","Sadama kontroll","flag",{goal:"Sadama kontroll",alt:40,radius:500,dur:30,bats:2,obst:35}],
 ["border","Piirilend","nav",{goal:"Piirilend",alt:80,radius:2000,dur:60,bats:3,obst:20}],
 ["doc","Dokumenteerimine","cam",{goal:"Dokumenteerimine",alt:50,radius:300,dur:20,bats:2,obst:20}],
 ["train","Treeninglend","learn",{goal:"Treeninglend",alt:40,radius:300,dur:30,bats:3,obst:20}]
];
/* malli riskisoovitused (0 madal, 1 keskmine, 2 kõrge): ainult soovitus, piloot hindab ja kinnitab ise */
const RISK_HINT={sea:{water:1,wind:1,link:1,gnss:0,fatigue:1},port:{obst:1,people:1,emi:1,birds:1},border:{link:1,gnss:1,fatigue:1,manned:1},doc:{people:1,obst:1},train:{people:0,fatigue:0,obst:0,link:0}};
/* ---------- treeninglend: harjutused [id, nimi, edukriteerium] ---------- */
const EXER=[
 ["pre","Lennueelne protseduur meeskonnaga","Kontroll-leht läbitud, rollid ja side kokku lepitud, start käsklusega"],
 ["hover","Paigalhõljumine nelja suunda","2–3 m kõrgusel, nina N/E/S/W, triiv alla 1 m"],
 ["box","Ruut ja kaheksa","Ühtlane kõrgus ja kiirus; nina ees ja külg ees"],
 ["orbit","Orbiit punkti ümber käsitsi","Raadius umbes 20 m, sihtmärk kaadri keskel"],
 ["prec","Täpsusmaandumine","Maandumine märgitud kohta ±1 m"],
 ["rth","RTH käivitamine ja katkestamine","RTH kõrgus kontrollitud; katkestus RTH- või pausinupuga"],
 ["slow","Madala kiiruse režiim (T-asend)","Režiim sees, horisontaalkiirus kuni 2,8 m/s"],
 ["thermal","Termokaamera: sihtmärgi otsing","Palett ja isoterm seatud, sihtmärk tuvastatud ja märgitud"],
 ["lrf","Laserkaugusmõõtja: sihtmärgi koordinaat","Koordinaat (MGRS) edastatud meeskonnale"],
 ["search","Otsingumuster","Paralleelkäigud või laienev ruut, kõrgus ja katvus hoitud"],
 ["comms","Raadioside ja lühiraport","Asukoht, leid, kõrgus, aku: selgelt ja lühidalt"],
 ["drill","Hädaolukorra lauaharjutus","SOS-ist valitud olukord, sammud meeskonnaga läbi räägitud"]
];
const EX_DEF=["pre","hover","box","prec","rth","drill"];
const EXR={done:["Tehtud","ok"],part:["Osaliselt","warn"],skip:["Jäi ära","unchecked"]};
const EXN=["done","part","skip"];
/* ---------- operatsiooni andmed ---------- */
const OPCAT={state:"Riiklik (asutuse kord)",a1a3:"Avatud A1/A3",a2:"Avatud A2",spec:"Erikategooria"};
const OPLOS={vlos:"VLOS",evlos:"EVLOS (vaatlejaga)",bvlos:"BVLOS"};

/* =====================================================================
   OLEK (salvestatakse ainult sellesse seadmesse)
   ===================================================================== */
const KEY="m4t.neoon.v1";
const p2=n=>String(n).padStart(2,"0");
const localDate=(d=new Date())=>d.getFullYear()+"-"+p2(d.getMonth()+1)+"-"+p2(d.getDate());
const now=()=>Date.now();
function fresh(){return{
  v:1,theme:"v12",themeV:12,mode:"auto",modeOv:null,bgfx:false,auto:true,chkM:{},limits:{opWind:8,gustDiff:5,batMin:30,wxMaxAgeH:3},contacts:[["Hädaabi","112"]],
  plan:{name:"",lat:"",lon:"",locSrc:"",locAt:0,date:localDate(),time:"",goal:"",alt:60,radius:1000,dur:45,bats:3,obst:20,tpl:"",cat:"state",los:"vlos",ex:[]},places:[],
  wx:{f:{},src:"",at:0,confirmed:0,lat:null,lon:null,vt:"",nocov:false},air:{a:{},notes:"",confirmed:0},risk:{l:{},confirmed:0},chk:{},
  flight:{n:1,run:false,start:0,acc:0,w1:false,w2:false,marks:[],ex:{}},log:[],incs:[],profile:{pilot:"",obs:"",drone:"Matrice 4T",sn:""},intro:false,recent:[],ev:[]};}
let S;
/* Turvalisus: kõik salvestatud või imporditud andmed läbivad tüübikontrolli ja piirangud (ei usalda sisendit) */
const clampN=(v,lo,hi,d)=>{const n=typeof v==="number"?v:parseFloat(String(v??"").replace(",","."));return isFinite(n)?Math.min(hi,Math.max(lo,n)):d};
const str=(v,max=200)=>typeof v==="string"?v.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g,"").slice(0,max):"";
const isObj=o=>o&&typeof o==="object"&&!Array.isArray(o);
const pick=(o,keys,fn)=>{const r={};if(!isObj(o))return r;for(const k of keys)if(k in o){const v=fn(o[k],k);if(v!==undefined)r[k]=v}return r};
const inR=(v,a,b)=>{const n=parseFloat(v);return v!==""&&v!=null&&isFinite(n)&&n>=a&&n<=b?String(n):""};
function sanitize(o){
  const d=fresh();if(!isObj(o)||o.v!==1)return d;
  /* v10: varasem vaikimisi neoonteema ja kärjeanimatsioon viiakse üks kord uuele vaikimisi kujule; hilisem valik jääb alles */
  /* v12: üks kujundus kahe režiimiga. Vanad teemad (tactical, anthracite, dark, graphite) viiakse režiimile „automaatne“. */
  const mig=o.themeV!==12;d.theme="v12";d.themeV=12;d.mode=!mig&&["auto","day","night","system"].includes(o.mode)?o.mode:"auto";
  d.modeOv=!mig&&o.modeOv&&["day","night"].includes(o.modeOv.m)&&isFinite(o.modeOv.until)?{m:o.modeOv.m,until:+o.modeOv.until}:null;d.bgfx=mig?false:o.bgfx===true;d.auto=o.auto!==false;
  const L=o.limits||{};d.limits={opWind:clampN(L.opWind,1,12,8),gustDiff:clampN(L.gustDiff,1,12,5),batMin:clampN(L.batMin,5,60,30),wxMaxAgeH:clampN(L.wxMaxAgeH,.5,24,3)};
  if(Array.isArray(o.contacts))d.contacts=o.contacts.slice(0,20).filter(c=>Array.isArray(c)&&c.length===2).map(c=>[str(c[0],60),str(c[1],30)]).filter(c=>c[0]&&/^[+0-9()\-\s]{3,30}$/.test(c[1]));
  if(!d.contacts.length)d.contacts=[["Hädaabi","112"]];
  const P=o.plan||{};Object.assign(d.plan,{name:str(P.name,80),goal:str(P.goal,80),lat:inR(P.lat,-90,90),lon:inR(P.lon,-180,180),
    locSrc:str(P.locSrc,40),locAt:clampN(P.locAt,0,4e12,0),date:/^\d{4}-\d{2}-\d{2}$/.test(P.date)?P.date:d.plan.date,time:/^\d{2}:\d{2}$/.test(P.time)?P.time:"",
    alt:clampN(P.alt,0,500,60),radius:clampN(P.radius,0,20000,1000),dur:clampN(P.dur,1,600,45),bats:clampN(P.bats,1,20,3),obst:clampN(P.obst,0,500,20),tpl:TPL.some(t=>t[0]===P.tpl)?P.tpl:"",
    cat:P.cat in OPCAT?P.cat:"state",los:P.los in OPLOS?P.los:"vlos",ex:Array.isArray(P.ex)?[...new Set(P.ex.filter(x=>EXER.some(e=>e[0]===x)))]:[]});
  if(Array.isArray(o.places))d.places=o.places.slice(0,30).filter(isObj).map(x=>({n:str(x.n,60),lat:inR(x.lat,-90,90),lon:inR(x.lon,-180,180)})).filter(x=>x.n&&x.lat&&x.lon);
  const W=o.wx||{},WK=WXF.map(x=>x[0]).concat(WXX),ENUM={p:PREC,th:THN,sea:SEA,terr:TERR};
  d.wx={f:pick(W.f,WK,(x,k)=>{if(!isObj(x))return;const v=ENUM[k]?(x.v in ENUM[k]?x.v:undefined):(isFinite(parseFloat(String(x.v).replace(",",".")))?String(clampN(x.v,-100,1000,0)):undefined);return v===undefined?undefined:{v,src:str(x.src,40),at:clampN(x.at,0,4e12,0)}}),
    src:str(W.src,40),at:clampN(W.at,0,4e12,0),confirmed:clampN(W.confirmed,0,4e12,0),
    lat:W.lat==null||W.lat===""?null:clampN(W.lat,-90,90,null),lon:W.lon==null||W.lon===""?null:clampN(W.lon,-180,180,null),
    vt:typeof W.vt==="string"&&/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(W.vt)?W.vt:"",nocov:W.nocov===true};
  const A=o.air||{};d.air={a:pick(A.a,AIRQ.map(q=>q[0]),(v,k)=>{const q=AIRQ.find(x=>x[0]===k);return Number.isInteger(v)&&v>=0&&v<q[2].length?v:undefined}),notes:str(A.notes,4000),confirmed:clampN(A.confirmed,0,4e12,0)};
  const K=o.risk||{};d.risk={l:pick(K.l,RISKS.map(r=>r[0]),v=>[0,1,2].includes(v)?v:undefined),confirmed:clampN(K.confirmed,0,4e12,0)};
  d.chk=pick(o.chk,CK_ALL,v=>v==="ok"||v==="bad"?v:undefined);d.chkM=pick(o.chkM,CK_ALL,v=>v===true?true:undefined);d.chkT=pick(o.chkT,CK_ALL,v=>clampN(v,0,4e12,undefined));
  const mk=m=>isObj(m)&&MARK[m.k]?{t:clampN(m.t,0,4e12,0),k:m.k,note:str(m.note,1000),lat:m.lat==null?null:clampN(m.lat,-90,90,null),lon:m.lon==null?null:clampN(m.lon,-180,180,null),ph:Array.isArray(m.ph)?m.ph.filter(x=>typeof x==="string"&&/^ph[a-z0-9]{4,30}$/.test(x)).slice(0,6):[]}:null;
  const F=o.flight||{};const exr=x=>pick(x,EXER.map(e=>e[0]),v=>EXN.includes(v)?v:undefined);
  d.flight={n:Math.round(clampN(F.n,1,99999,1)),run:F.run===true,start:clampN(F.start,0,4e12,0),acc:clampN(F.acc,0,86400,0),w1:F.w1===true,w2:F.w2===true,marks:Array.isArray(F.marks)?F.marks.slice(0,50).map(mk).filter(Boolean):[],ex:exr(F.ex)};
  d.intro=o.intro===true;
  const PR=o.profile||{};d.profile={pilot:str(PR.pilot,60),obs:str(PR.obs,60),drone:str(PR.drone,40)||"Matrice 4T",sn:str(PR.sn,40)};
  const GS=["ok","warn","partial","stale","missing","unchecked","stop"];
  if(Array.isArray(o.log))d.log=o.log.slice(0,2000).filter(isObj).map(l=>{const st=clampN(l.start,0,4e12,0);return{id:/^L[a-z0-9]{3,20}$/.test(l.id)?l.id:"L"+Math.round(st).toString(36),n:Math.round(clampN(l.n,1,99999,1)),start:st,dur:Math.round(clampN(l.dur,0,86400,0)),
    loc:str(l.loc,80),goal:str(l.goal,80),pilot:str(l.pilot,60),obs:str(l.obs,60),drone:str(l.drone,40),sn:str(l.sn,40),bats:l.bats==null?null:Math.round(clampN(l.bats,0,20,1)),
    lat:inR(l.lat,-90,90),lon:inR(l.lon,-180,180),alt:l.alt==null?null:clampN(l.alt,0,500,null),radius:l.radius==null?null:clampN(l.radius,0,20000,null),
    wx:isObj(l.wx)?{w:l.wx.w==null?null:clampN(l.wx.w,0,80,null),g:l.wx.g==null?null:clampN(l.wx.g,0,100,null),t:l.wx.t==null?null:clampN(l.wx.t,-60,60,null)}:null,
    zone:str(l.zone,120),gates:pick(l.gates,["wx","air","risk","chk"],v=>GS.includes(v)?v:undefined),forced:l.forced===true,
    marks:Array.isArray(l.marks)?l.marks.slice(0,50).map(mk).filter(Boolean):[],note:str(l.note,4000),post:pick(l.post,POST.map(p=>p[0]),v=>v===true?true:undefined),inc:/^I[a-z0-9]{3,20}$/.test(l.inc)?l.inc:"",
    cat:l.cat in OPCAT?l.cat:"",los:l.los in OPLOS?l.los:"",tpl:TPL.some(t=>t[0]===l.tpl)?l.tpl:"",ex:exr(l.ex)}});
  const ph=a=>Array.isArray(a)?a.filter(x=>typeof x==="string"&&/^ph[a-z0-9]{4,30}$/.test(x)).slice(0,6):[];
  if(Array.isArray(o.incs))d.incs=o.incs.slice(0,200).filter(isObj).map(x=>Object.assign({id:/^I[a-z0-9]{3,20}$/.test(x.id)?x.id:"I"+now().toString(36),t:clampN(x.t,0,4e12,0),log:/^L[a-z0-9]{3,20}$/.test(x.log)?x.log:"",n:x.n==null?null:Math.round(clampN(x.n,1,99999,1)),ph:ph(x.ph)},pick(x,["phase","what","cause","act","cons","told"],v=>str(v,4000))));
  if(Array.isArray(o.recent))d.recent=o.recent.filter(r=>typeof r==="string"&&/^[a-z]+$/.test(r)).slice(0,5);
  if(Array.isArray(o.ev))d.ev=o.ev.slice(0,40).filter(isObj).map(e=>({t:clampN(e.t,0,4e12,0),k:str(e.k,4),msg:str(e.msg,160),st:["ok","warn","stop"].includes(e.st)?e.st:"",c:Math.round(clampN(e.c,1,9999,1))}));
  return d;
}

let saveErr=false;
function save(){try{localStorage.setItem(KEY,JSON.stringify(S));saveErr=false}catch(e){if(!saveErr)toast("Salvestamine ebaõnnestus: andmed kehtivad ainult selle seansi lõpuni.");saveErr=true}}
function ev(k,msg,st){const p=S.ev[0];if(p&&p.k===k&&p.msg===msg&&p.st===(st||"")&&now()-p.t<6*3600e3){p.c=(p.c||1)+1;p.t=now();return}S.ev.unshift({t:now(),k,msg,st:st||"",c:1});S.ev=S.ev.slice(0,40)}
const backupRaw=()=>{try{return localStorage.getItem(KEY+".backup")}catch(e){return null}};
const U={r:"ready",sheet:null,alarm:false,toast:null,prevGates:null,wxBusy:false,pal:null};

/* =====================================================================
   HINDAMINE
   ===================================================================== */
const num=v=>{if(v===""||v==null)return null;const n=parseFloat(String(v).replace(",","."));return isFinite(n)?n:null};
const hasLoc=()=>num(S.plan.lat)!=null&&num(S.plan.lon)!=null;
const fmtN=(n,d=1)=>n==null?"—":Number(n).toFixed(d).replace(".",",");
const ago=t=>{if(!t)return"";const m=Math.round((now()-t)/60000);return m<1?"just nüüd":m<60?m+" min":m<1440?Math.round(m/60)+" h":Math.round(m/1440)+" p"};
const hhmm=t=>{const d=new Date(t);return String(d.getHours()).padStart(2,"0")+":"+String(d.getMinutes()).padStart(2,"0")};
const ltime=()=>{const d=new Date();return String(d.getDate()).padStart(2,"0")+"."+String(d.getMonth()+1).padStart(2,"0")+"."+d.getFullYear()+" "+hhmm(d)+" "+tzAbbr()};
const utc=()=>{const d=new Date();return String(d.getUTCHours()).padStart(2,"0")+":"+String(d.getUTCMinutes()).padStart(2,"0")+"Z"};
/* ajavöönd nähtavaks: kohalik aeg koos lühendiga (EET/EEST) ja UTC kõrval */
const tzAbbr=t=>{const o=-new Date(t==null?Date.now():t).getTimezoneOffset();return o===120?"EET":o===180?"EEST":"UTC"+(o>=0?"+":"−")+String(Math.abs(o/60)).replace(".",",")};

/* ilm: 0..3 tase iga teguri kohta (sama loogika mis MATRiCE 4T-s) */
const WXF=[
 ["w","Tuul","wx","m/s",true],["g","Puhangud","gust","m/s",true],["dir","Tuule suund","compass","°",false],["t","Temperatuur","temp","°C",true],
 ["p","Sademed","rain","",true],["vis","Nähtavus","eye","km",true],["th","Äike","storm","",false],["sea","Merelaine","wave","",false],["terr","Maastik","turb","",false],
 ["wa","Tuul lennukõrgusel","gust","m/s",false],["rh","Õhuniiskus","cloud","%",true],["dl","Valgus","sun","",false]
];
/* salvestatavad abiväljad (Open-Meteo kõrgustuul); tuul lennukõrgusel ja valgus arvutatakse */
const WXX=["w80","w120"],WX_CALC=["wa","dl"];
const PREC={none:"Ei",drizzle:"Uduvihm",rain:"Vihm",snow:"Lumi"},THN={no:"Ei",poss:"Võimalik",yes:"Jah"},SEA={calm:"Rahulik",mod:"Mõõdukas",rough:"Kõrge"},TERR={open:"Avatud",coast:"Rannik/linn",edge:"Metsaserv/järsak"};
function wxEval(){
  const f=S.wx.f,L=S.limits,out={};
  const v=k=>f[k]?f[k].v:null;
  const w=num(v("w")),g=num(v("g")),t=num(v("t")),vis=num(v("vis"));
  out.w=w==null?null:w>12?3:w>L.opWind?2:w>.7*L.opWind?1:0;
  out.g=g==null?null:g>12?3:(w!=null&&g-w>=L.gustDiff)?2:(w!=null&&g-w>=.6*L.gustDiff)?1:0;
  out.t=t==null?null:(t<-10||t>40)?3:(t<0||t>35)?2:t<5?1:0;
  out.p=v("p")==null?null:{none:0,drizzle:2,rain:3,snow:3}[v("p")];
  out.vis=vis==null?null:vis<1?3:vis<3?2:vis<5?1:0;
  out.th=v("th")==null?null:{no:0,poss:2,yes:3}[v("th")];
  out.sea=v("sea")==null?null:{calm:0,mod:1,rough:2}[v("sea")];
  out.terr=v("terr")==null?null:{open:0,coast:1,edge:2}[v("terr")];
  const dir=num(v("dir"));out.dir=dir==null?null:0;
  if(t!=null&&t>=-10&&t<=3&&((out.p||0)>0||(vis!=null&&vis<3)))out.t=3; /* jäätumine */
  /* tuul lennukõrgusel: Open-Meteo 10/80/120 m, logaritmiline interpolatsioon plaani kõrgusele */
  const wa=windAt();out.wa=wa==null?null:wa.v>12?3:wa.v>L.opWind?2:wa.v>.7*L.opWind?1:0;
  /* õhuniiskus: külmas ja niiskes on jäätumisoht (hoiatus, mitte keeld) */
  const rh=num(v("rh"));out.rh=rh==null?null:(t!=null&&t>=-10&&t<=3&&rh>=90)?2:rh>=97?1:0;
  /* valgus: kogu plaanitud lennuaeg peab jääma tsiviilhämariku piiresse, muidu hoiatus (tuled, termokaamera, VLOS) */
  const dl=daylight();out.dl=dl?dl.lvl:null;
  return out;
}
/* ---------- tuul lennukõrgusel ---------- */
function windAt(){const f=S.wx.f,w=num(f.w?.v),w80=num(f.w80?.v),w120=num(f.w120?.v),h=Math.max(0,num(S.plan.alt)||0);
  if(w==null||w80==null)return null;
  const P=[[10,w],[80,w80]].concat(w120!=null?[[120,w120]]:[]);
  if(h<=10)return{v:w,h,src:"10 m"};
  for(let i=1;i<P.length;i++)if(h<=P[i][0]){const[a0,v0]=P[i-1],[a1,v1]=P[i],k=(Math.log(h)-Math.log(a0))/(Math.log(a1)-Math.log(a0));return{v:v0+(v1-v0)*k,h,src:"interp. "+a0+"–"+a1+" m"}}
  const L=P[P.length-1];return{v:L[1],h,src:L[0]+" m (plaan kõrgemal)",above:true}}
/* ---------- päike ja hämarik (arvutus seadmes, NOAA) ---------- */
function daylight(){
  if(!hasLoc()||!/^\d{4}-\d{2}-\d{2}$/.test(S.plan.date||""))return null;
  const st=GEO.sunTimes(num(S.plan.lat),num(S.plan.lon),S.plan.date),t0=Date.parse(S.plan.date+"T"+(/^\d{2}:\d{2}$/.test(S.plan.time)?S.plan.time:"12:00")),t1=t0+(num(S.plan.dur)||0)*60000;
  if(isNaN(t0))return null;
  if(st.dawn==null||st.dusk==null)return{st,t0,t1,lvl:st.rise==null?1:0,txt:st.rise==null?"Päike ei tõuse":"Valge öö: hämarikku ei toimu"};
  const dark=t0<st.dawn||t1>st.dusk,twi=!dark&&(t0<st.rise||t1>st.set);
  return{st,t0,t1,lvl:dark?1:0,twi,txt:dark?(t1>st.dusk&&t0<st.dusk?"Lend lõpeb pärast hämarikku ("+hhmm(st.dusk)+")":"Pime aeg: tsiviilhämarik "+hhmm(st.dawn)+"–"+hhmm(st.dusk)):twi?"Hämarik: päike "+hhmm(st.rise)+"–"+hhmm(st.set):"Valge aeg: päike "+hhmm(st.rise)+"–"+hhmm(st.set)}}
const lvlSt=l=>l==null?"missing":l>=3?"stop":l>=1?"warn":"ok";
function batLimit(){const w=num(S.wx.f.w?.v)??0,t=num(S.wx.f.t?.v)??15;
  const wp=Math.min(.30,Math.max(0,w-3)*.035),tp=Math.min(.25,Math.max(0,10-t)*.018);
  return{sec:Math.max(300,Math.round(S.limits.batMin*60*Math.max(.5,1-wp-tp))),wp:Math.round(wp*100),tp:Math.round(tp*100)}}
const rthMin=()=>Math.max((num(S.plan.obst)||0)+20,30);
/* ---------- ÕHURUUM: alade analüüs (eAIP), arvutus telefonis, võrku ei vaja ---------- */
const DIRS=["põhjas","kirdes","idas","kagus","lõunas","edelas","läänes","loodes"];
const kmK=lat=>({x:111.32*Math.cos(lat*Math.PI/180),y:110.574});
const zLoc=(p,o,k)=>[(p[1]-o[1])*k.x,(p[0]-o[0])*k.y];
function segD(ax,ay,bx,by){const dx=bx-ax,dy=by-ay,L=dx*dx+dy*dy;let t=L?(-ax*dx-ay*dy)/L:0;t=Math.max(0,Math.min(1,t));return Math.hypot(ax+t*dx,ay+t*dy)}
/* märgiga kaugus km: negatiivne = sees */
function zDist(z,o){const k=kmK(o[0]);
  if(z.ctr){const c=zLoc(z.ctr,o,k);return Math.hypot(c[0],c[1])-z.r/1000}
  const P=z.pts.map(p=>zLoc(p,o,k));let ins=false,d=1e9;
  for(let i=0,j=P.length-1;i<P.length;j=i++){const[xi,yi]=P[i],[xj,yj]=P[j];if((yi>0)!==(yj>0)&&0<(xj-xi)*(0-yi)/(yj-yi)+xi)ins=!ins;d=Math.min(d,segD(xi,yi,xj,yj))}
  return ins?-d:d}
function zActive(z){if(!z.season)return true;const d=new Date((S.plan.date||"")+"T12:00");const x=isNaN(d)?new Date():d,v=(x.getMonth()+1)*100+x.getDate();return v>=z.season[0]*100+z.season[1]&&v<=z.season[2]*100+z.season[3]}
const seasonTxt=z=>z.season?`${z.season[1]}.${String(z.season[0]).padStart(2,"0")}–${z.season[3]}.${String(z.season[2]).padStart(2,"0")}`:"";
function zDir(z,o){const k=kmK(o[0]),c=zLoc(z.ctr||z.mid,o,k);return DIRS[Math.round(((Math.atan2(c[0],c[1])*180/Math.PI)+360)%360/45)%8]}
const fmtKm=d=>d<1?Math.round(d*1000)+" m":fmtN(d,d<10?1:0)+" km";
let _AC=null,_ACk="";
/* tulemus: tase 3 = oled alas ja luba on vaja; 2 = lennuring ulatub alasse või on tingimus; 1 = lähedal; 0 = info */
function airCheck(){
  if(!hasLoc())return null;
  const o=[num(S.plan.lat),num(S.plan.lon)],R=Math.max(0,(num(S.plan.radius)||0)/1000),A=num(S.plan.alt)||0,key=o.join()+"|"+R+"|"+A+"|"+S.plan.date;
  if(key===_ACk&&_AC)return _AC;
  const pad=(R+3)/111,out=[];
  for(const z of ZONES){
    const b=z.bb;if(o[0]<b[0]-pad||o[0]>b[1]+pad||o[1]<b[2]-pad*2||o[1]>b[3]+pad*2)continue;
    const d=zDist(z,o);if(d>R+3)continue;
    const act=zActive(z),inside=d<=0,touch=d<=R,over=z.thr!=null&&(z.thr===0||A>z.thr);
    let lvl,msg;
    if(!act){lvl=0;msg="Hooajaväline. Aktiivne "+seasonTxt(z)+"."}
    else if(z.t==="gz"&&z.thr!=null&&!over){lvl=touch?(z.note?2:1):1;msg=`Plaanitud ${A} m on alla ala piiri ${z.thr} m.`+(z.note?" "+z.note:"")}
    else if(z.t==="gz"&&z.thr==null){lvl=touch?2:1;msg=z.need+"."}
    else if(z.t==="trn"){lvl=touch?2:1;msg=z.need+"."}
    else if(z.t==="tsa"){lvl=touch?2:1;msg=z.need+"."}
    else{lvl=touch?(inside?3:2):1;msg=(z.thr>0?`Üle ${z.thr} m: `:"Igal kõrgusel: ")+z.need+"."}
    if(z.approx)msg+=" "+z.note;
    out.push({z,d,inside,touch,lvl,act,msg,dir:inside?"":zDir(z,o),permit:act&&over&&touch&&(z.t==="gz"||z.t==="r")});
  }
  out.sort((a,b)=>b.lvl-a.lvl||a.d-b.d);
  const top=out.find(x=>x.inside&&x.act)||null;
  _AC={list:out,top,worst:out.reduce((m,x)=>Math.max(m,x.lvl),-1),permit:out.some(x=>x.permit),o,R,A};_ACk=key;return _AC;
}
/* lühike inimkeelne kokkuvõte */
function airHeadline(ac){
  if(!ac)return{h:"Asukoht puudub",s:"Lisa asukoht plaanis."};
  const ins=ac.list.filter(x=>x.inside&&x.act);
  if(ins.length){const w=ins.sort((a,b)=>(a.z.thr??999)-(b.z.thr??999))[0],z=w.z;
    return{h:z.n,s:(z.thr===0?"Oled alas. Igal kõrgusel on vaja: ":z.thr==null?"Oled alas. ":w.permit?`Oled alas. Plaanitud ${ac.A} m on üle piiri ${z.thr} m. Vaja: `:`Oled alas. Lubatud kuni ${z.thr} m. Üle selle on vaja: `)+z.need+"."}}
  const t=ac.list.find(x=>x.touch&&x.act&&x.lvl>=2);
  if(t)return{h:"Lennuring ulatub alasse",s:`${t.z.n} (${t.z.id}) algab ${fmtKm(t.d)} kaugusel ${t.dir}. ${t.msg}`};
  const n=ac.list.find(x=>x.act);
  if(n)return{h:"Andmestikus lennuringis alasid pole",s:`Lähim ala: ${n.z.n} (${n.z.id}), ${fmtKm(n.d)} ${n.dir}. Rakenduse andmestik ei hõlma NOTAM-e ega kõiki alasid: kontrolli Droonikaarti.`};
  return{h:"Andmestikus lähedal alasid pole",s:"Rakenduse AIP-andmestikus ei ole 3 km raadiuses lennuringist alasid. See ei tähenda, et õhuruum on vaba: NOTAM-id ja muud alad on EANS Droonikaardil."};
}
/* kaart: alad ja lennuring, keskpunkt = plaani asukoht */
function zoneMap(ac,ext,size,small){
  const c=size/2,s=c/ext,o=ac.o,k=kmK(o[0]),P=p=>{const q=zLoc(p,o,k);return[(c+q[0]*s).toFixed(1),(c-q[1]*s).toFixed(1)]};
  const col=x=>x.lvl>=3?"var(--stop)":x.lvl===2?"var(--warn)":"var(--screen-ink)";
  let g="";
  for(const x of ac.list.slice().reverse()){const z=x.z;if(x.d>ext*1.5)continue;
    const st=`stroke="${col(x)}" fill="${col(x)}" fill-opacity="${x.lvl>=3?.22:x.lvl===2?.14:.05}" stroke-opacity="${x.act?.9:.35}" stroke-width="${U.zSel===z.id?2.4:1.1}"${x.act?"":' stroke-dasharray="3 3"'}`;
    if(z.ctr){const p=P(z.ctr);g+=`<circle cx="${p[0]}" cy="${p[1]}" r="${(z.r/1000*s).toFixed(1)}" ${st}/>`}
    else g+=`<polygon points="${z.pts.map(P).map(p=>p.join(",")).join(" ")}" ${st}/>`;
    if(!small){const m=P(z.ctr||z.mid);if(Math.abs(m[0]-c)<c*.92&&Math.abs(m[1]-c)<c*.92)g+=`<text x="${m[0]}" y="${m[1]}" text-anchor="middle" class="zl">${esc(z.id)}</text>`}}
  const R=ac.R*s;
  return `<svg class="zmap" viewBox="0 0 ${size} ${size}" role="img" aria-label="Kaart: alad ${ext} km raadiuses"><defs><clipPath id="zc${size}"><rect width="${size}" height="${size}"/></clipPath></defs>
   <g clip-path="url(#zc${size})">${[.25,.5,.75,1].map(f=>`<circle class="r" cx="${c}" cy="${c}" r="${(c*f).toFixed(1)}"/>`).join("")}
   <line class="ax" x1="${c}" y1="0" x2="${c}" y2="${size}"/><line class="ax" x1="0" y1="${c}" x2="${size}" y2="${c}"/>${g}
   <circle class="fr" cx="${c}" cy="${c}" r="${Math.max(2,R).toFixed(1)}"/><circle cx="${c}" cy="${c}" r="${small?2.6:4}" fill="var(--screen-accent)"/></g>
   <text x="${c+3}" y="${small?10:14}">N</text><text x="${size-4}" y="${c-4}" text-anchor="end">${ext} km</text>
   <text x="4" y="${size-4}">${small?"ALAD · AIP":"AIP ALAD · EI OLE NAVIGEERIMISKAART"}</text></svg>`;
}
/* andmestiku läbipaistvus: mis on olemas vs mis on ametlikult kontrollitud */
function dsPanel(){const A=APP_META.datasets.airspace,d=dsAir();
  return `<section class="panel dsp ${d.ok?"":"dswarn"}" aria-label="Õhuruumi andmestiku seis"><h2>${ic("layers")}Andmestiku seis ${chip(d.ok?"ok":d.k==="stale"?"stale":"unchecked")}</h2>
   <dl class="kv">${[["Allikas",A.source],["Väljaanne",A.ref+" · kehtib alates "+fmtDay(A.effective)],["AIRAC praegu",d.cycle.id+" · algas "+fmtDay(new Date(d.cycle.start).toISOString().slice(0,10))+(d.behind?" · "+d.behind+" tsüklit uuem kui andmestik":"")],["Ametlik kontroll",d.label],["Koostatud",fmtDay(A.compiled)+" (lähtekoodi väide)"]].map(([k,v])=>`<dt>${k}</dt><dd>${esc(v)}</dd>`).join("")}</dl>
   <p class="note"><b>Andmed on olemas, aga ${d.ok?"":"ei ole "}ametlikult kontrollitud.</b> ${esc(A.note)}</p>
   <div class="dscols"><div><span class="lbl">Hõlmab</span><ul>${A.covers.map(x=>`<li>${esc(x)}</li>`).join("")}</ul></div><div><span class="lbl">Ei hõlma</span><ul>${A.notCovered.map(x=>`<li>${esc(x)}</li>`).join("")}</ul></div></div></section>`}
function vAir(){
  const G=gates().air,a=S.air.a,ac=airCheck(),hd=airHeadline(ac),done=AIRQ.every(q=>a[q[0]]!=null),red=G.st==="stop";
  const ext=U.zExt||5;
  return `<div class="pg">${pghd("Õhuruum","air",`${chip(G.st)}${prov(G.p)}`)}
  <div class="grid2"><div class="stack">
   <section class="panel screen"><div class="lbl">Õhuruum · kus sa lendad</div>
    <h1 class="verdict ${ac&&ac.worst>=3?"stop":""}" style="font-size:clamp(24px,4.4vw,40px)">${esc(hd.h)}</h1>
    <p class="why">${esc(hd.s)}</p>
    ${ac?`<div class="zwrap">${zoneMap(ac,ext,300,false)}</div>
    <div class="seg" style="margin-top:var(--s2)" role="group" aria-label="Kaardi ulatus">${[2,5,10,25].map(e=>`<button data-zext="${e}" aria-pressed="${ext===e}">${e} km</button>`).join("")}</div>`:`<button class="btn primary" data-go="plan" style="margin-top:var(--s3)">${ic("plan","sm")}Lisa asukoht</button>`}
   </section>
   ${ac?`<section class="panel"><h2>${ic("layers")}Alad lennuringis ja lähedal</h2>${ac.list.length?`<div class="list">${ac.list.map(x=>`<button class="li zrow ${U.zSel===x.z.id?"sel":""}" data-zsel="${esc(x.z.id)}"><span><span class="t">${esc(x.z.n)}</span><br>${prov([x.z.id,x.inside?"oled alas":fmtKm(x.d)+" "+x.dir])}<span class="d">${esc(x.msg)}</span></span>${chip(x.lvl>=3?"stop":x.lvl===2?"warn":x.act?"ok":"unchecked")}</button>`).join("")}</div>`
     :`<div class="empty">${ic("air","xl")}<b>Andmestikus alasid pole</b><span>Rakenduse AIP-andmestikus ei ole 3 km raadiuses alasid. NOTAM-id ja muud alad on EANS Droonikaardil.</span></div>`}
    <p class="note">${esc(ZONES_SRC.label)}. Kõrgus: plaanitud ${esc(S.plan.alt)} m, raadius ${esc(S.plan.radius)} m. Siin ei ole looduskaitse-, julgeoleku- ega PPA alasid ega ajutisi piiranguid. Need näitab EANS Droonikaart.</p></section>`:""}
  </div><div class="stack">
   ${dsPanel()}
   <section class="panel"><h2>${ic("chk")}Piloodi kontroll</h2>
    <div class="list">${AIRQ.map(([k,q,opts])=>`<div class="li" style="grid-template-columns:1fr"><span class="t">${esc(q)}</span><div class="seg">${opts.map((o,i)=>`<button class="${o[1]}" data-air="${k}" data-i="${i}" aria-pressed="${a[k]===i}">${esc(o[0])}</button>`).join("")}</div>${k==="perm"&&ac&&ac.permit?`<span class="d" style="color:var(--warn-ink,var(--warn))">${ic("info","sm")} Plaanitud lend vajab ala järgi luba. „Pole vaja“ ei sobi.</span>`:""}</div>`).join("")}</div>
    <button class="btn go full" data-a="airok" style="margin-top:var(--s3)" ${!done||red||S.air.confirmed?"disabled":""}>${ic("check","sm")}${S.air.confirmed?"Kinnitatud "+hhmm(S.air.confirmed):"Kinnitan õhuruumi kontrolli"}</button>
    <p class="note">Rakendus ei kinnita õhuruumi kunagi ise ega anna lennuluba. Kuni andmestik pole ametlikult kontrollitud, jääb õhuruumi värav kollaseks ka pärast sinu kinnitust. Riigilennudele võivad kehtida asutuse eraldi reeglid.</p></section>
   <section class="panel"><h2>${ic("layers")}Ametlikud allikad</h2><div class="list">
    ${[["EANS Droonikaart · alad ja NOTAM-id","https://utm.eans.ee/"],["NOTAM-id (PIB, PDF)","https://aim.eans.ee/notampib/notampib.pdf"],["Transpordiamet · geoalad","https://transpordiamet.ee/lennundus-ja-lennuohutus/droonidmehitamata-ohusoidukid/geograafilised-alad"],["eAIP · ENR 5","https://aim.eans.ee/et/eaip"]].map(([n,u])=>`<div class="li"><span class="t">${esc(n)}</span><a class="btn sm" href="${u}" target="_blank" rel="noopener">Ava ${ic("chev","sm")}</a></div>`).join("")}</div></section>
   <section class="panel"><h2>${ic("notam")}NOTAM-id ja märkmed</h2><textarea class="inp" data-airnotes placeholder="Asjakohased NOTAM-id, kooskõlastuse number, kontaktisik">${esc(S.air.notes)}</textarea></section>
  </div></div></div>`;
}

let _G=null;function gates(){if(_G)return _G;_G=computeGates();queueMicrotask(()=>{_G=null});return _G}
/* ilmaandmete seos plaaniga: asukoht ja aeg peavad klappima, muidu on ilm aegunud */
const WX_LOC_KM=5;
const kmBetween=(a,b)=>{const k=kmK((a[0]+b[0])/2);return Math.hypot((a[1]-b[1])*k.x,(a[0]-b[0])*k.y)};
const planHour=()=>S.plan.date&&/^\d{2}:\d{2}$/.test(S.plan.time)?S.plan.date+"T"+S.plan.time.slice(0,2)+":00":null;
const hourDiff=(a,b)=>(Date.parse(a)-Date.parse(b))/3600000;
const dtTxt=s=>/^\d{4}-\d{2}-\d{2}T\d{2}/.test(s||"")?s.slice(8,10)+"."+s.slice(5,7)+" "+s.slice(11,16):"—";
function wxLink(){
  const om=S.wx.src==="Open-Meteo";if(!om||!hasLoc())return{om,far:false,tmis:false,nocov:false};
  const far=S.wx.lat==null||S.wx.lon==null||kmBetween([S.wx.lat,S.wx.lon],[num(S.plan.lat),num(S.plan.lon)])>WX_LOC_KM;
  const tgt=planHour(),tmis=!S.wx.vt||(!!tgt&&Math.abs(hourDiff(tgt,S.wx.vt))>=1);
  return{om,far,tmis,nocov:!!S.wx.nocov,tgt}}
const CHK_WX=["wind","precip","vis","tempc"];
function computeGates(){
  const G={};
  /* 01 ilm: alati piloodi kinnitus; asukoha või aja muutus teeb ilma aegunuks */
  {const e=wxEval(),core=["w","g","t","vis","p"],miss=core.filter(k=>e[k]==null).length,mx=Math.max(-1,...Object.values(e).filter(x=>x!=null));
   const age=S.wx.at?(now()-S.wx.at)/3600000:null,lk=wxLink();let st,sum;
   if(!hasLoc()){st="missing";sum="Asukoht puudub"}
   else if(lk.nocov){st="missing";sum="Prognoos ei kata plaanitud aega"}
   else if(miss===core.length){st="missing";sum="Ilmaandmeid pole"}
   else if(mx>=3){st="stop";const k=Object.keys(e).find(k=>e[k]>=3);sum=(WXF.find(x=>x[0]===k)||[,"Ilm"])[1]+" üle tootja piiri"}
   else if(lk.far){st="stale";sum="Ilm on teise asukoha kohta · lae uuesti"}
   else if(lk.tmis){st="stale";sum="Prognoos "+dtTxt(S.wx.vt)+", plaan "+dtTxt(lk.tgt)+" · lae uuesti"}
   else if(age==null||age>S.limits.wxMaxAgeH){st="stale";sum=age==null?"Andmete aeg teadmata":"Andmed "+ago(S.wx.at)+" vanad"}
   else if(miss){st="partial";sum=miss+" põhivälja puudu"}
   else if(S.wx.confirmed&&S.wx.confirmed>=S.wx.at){st="ok";sum=mx>0?"Sobib · hoiatused teadvustatud":"Kinnitatud"}
   else if(mx>0){st="warn";sum="Hoiatused, kinnita"}
   else{st="partial";sum=lk.om?"Automaatne hinnang: piirides · kinnita":"Kinnita hinnang"}
   G.wx={st,sum,p:[S.wx.src||"—",S.wx.vt?"prognoos "+dtTxt(S.wx.vt):"",S.wx.at?ago(S.wx.at):""]}}
  /* 02 õhuruum: alad hinnatakse automaatselt, kinnitab alati piloot; kontrollimata andmestik ei anna kunagi rohelist */
  {const ac=airCheck(),a=S.air.a,n=AIRQ.filter(q=>a[q[0]]!=null).length,flags=AIRQ.map(q=>a[q[0]]!=null?q[2][a[q[0]]][1]:null),ds=dsAir();let st,sum,dsOnly=false;
   const zs=!ac?"":ac.top?(ac.top.permit?ac.top.z.id+" · luba vaja":ac.top.z.id+(ac.top.z.thr>0?" · kuni "+ac.top.z.thr+" m":"")):ac.worst>=2?"Ring ulatub alasse":"andmestikus alasid pole";
   if(!ac){st="missing";sum="Asukoht puudub"}
   else if(flags.includes("r")){st="stop";sum="Punane vastus: sel kujul ei lennata"}
   else if(ac.permit&&a.perm===0){st="stop";sum="Ala nõuab luba"}
   else if(!n){st="unchecked";sum=zs+" · kontrollimata"}
   else if(n<AIRQ.length){st="partial";sum=zs+" · "+n+" / "+AIRQ.length+" vastatud"}
   else if(!S.air.confirmed){st="warn";sum=zs+" · kinnita"}
   else if(!ds.ok){st="warn";dsOnly=true;sum=zs+" · kinnitatud · andmestik kontrollimata"}
   else{st="ok";sum=zs+" · kinnitatud"}
   G.air={st,sum,dsOnly,p:[APP_META.datasets.airspace.ref,ds.ok?"andmestik kontrollitud":"andmestik kontrollimata","piloot",S.air.confirmed?hhmm(S.air.confirmed):""]}}
  /* 03 riskid */
  {const l=S.risk.l,n=RISKS.filter(r=>l[r[0]]!=null).length,hi=RISKS.filter(r=>l[r[0]]===2).length,mid=RISKS.filter(r=>l[r[0]]===1).length;let st,sum;
   if(!n){st="unchecked";sum="Hindamata"}
   else if(n<RISKS.length){st="partial";sum=n+" / "+RISKS.length+" hinnatud"}
   else if(S.risk.confirmed){st="ok";sum=hi?hi+" kõrget, meetmed kinnitatud":mid?mid+" keskmist, meetmed olemas":"Madalad"}
   else{st="warn";sum=(hi?hi+" kõrget · ":"")+"kinnita meetmed"}
   G.risk={st,sum,p:["käsitsi",S.risk.confirmed?hhmm(S.risk.confirmed):""]}}
  /* 04 kontroll: ilmast automaatselt täidetud OK loeb alles siis, kui piloot on ilma kinnitanud */
  {const M=S.chkM||{},pend=k=>CHK_WX.includes(k)&&!M[k]&&S.chk[k]==="ok"&&G.wx.st!=="ok";
   const ok=CK_ALL.filter(k=>S.chk[k]==="ok"&&!pend(k)).length,bad=CK_ALL.filter(k=>S.chk[k]==="bad").length,pn=CK_ALL.filter(pend).length;let st,sum;
   if(bad){st="stop";sum=bad+" probleemi"}else if(ok===CK_ALL.length){st="ok";sum=ok+" / "+ok}else if(ok){st="partial";sum=ok+" / "+CK_ALL.length+(pn?" · "+pn+" ootab ilma kinnitust":"")}else{st="unchecked";sum="0 / "+CK_ALL.length}
   const lt=Math.max(0,...Object.values(S.chkT||{}));
   G.chk={st,sum,pend:pn,p:["lend nr "+S.flight.n,lt?hhmm(lt):""]}}
  return G;
}
const GATES=[{id:"wx",nr:"01",n:"Ilm",ic:"wx",r:"wx"},{id:"air",nr:"02",n:"Õhuruum",ic:"air",r:"air"},{id:"risk",nr:"03",n:"Riskid",ic:"risk",r:"risk"},{id:"chk",nr:"04",n:"Kontroll",ic:"chk",r:"chk"}];
/* Otsus: rakendus ei anna kunagi lennuluba. Roheline „ok“ tähendab ainult, et rakenduse kontrollnimekiri on läbitud
   ja kõik kriitilised andmed on värsked ning kontrollitud. Kontrollimata õhuruumi andmestik annab kollase „caution“. */
function verdict(G){G=G||gates();
  if(Object.values(G).some(g=>g.st==="stop")){const b=GATES.find(x=>G[x.id].st==="stop");return{k:"stop",h:["Lendu ei","alusta"],s:b.n+": "+G[b.id].sum}}
  const open=GATES.filter(x=>G[x.id].st!=="ok"&&!G[x.id].dsOnly);
  if(open.length)return{k:"open",h:["Ei ole","valmis"],s:"Pooleli: "+open.map(x=>x.n.toLowerCase()).join(", "),open};
  if(GATES.some(x=>G[x.id].dsOnly))return{k:"caution",h:["Kontrollnimekiri läbitud","· andmestik kontrollimata"],s:"Õhuruumi andmestik ("+APP_META.datasets.airspace.ref+") pole ametlikult kontrollitud. Kontrolli EANS Droonikaarti ja NOTAM-e. Otsus on piloodil.",open:[]};
  return{k:"ok",h:["Kontrollnimekiri","läbitud"],s:"Ametlikud kontrollid ja piloodi otsus on vajalikud. Rakendus ei anna lennuluba.",open:[]};
}
/* stardi soov: rohelise korral otse lennuvaatesse, muidu kinnitusaken */
function requestStart(){const v=verdict();if(v.k==="ok"){ev("sys","lennuvaade: kontrollnimekiri läbitud","ok");startFlight()}else{U.sheet={k:"start"};layer()}}

/* =====================================================================
   VAATED
   ===================================================================== */
const ROUTES={ready:"Valmidus",plan:"Plaan",wx:"Ilm",air:"Õhuruum",risk:"Riskid",chk:"Kontroll",flight:"Lend",log:"Lennupäevik",help:"Juhend",settings:"Seaded"};
const RIC={ready:"ready",plan:"plan",wx:"wx",air:"air",risk:"risk",chk:"chk",flight:"flight",log:"after",help:"learn",settings:"settings",inc:"doc"};
/* ---------- Päeva- ja öörežiim: päikese tõus/loojang arvutatakse telefonis plaani asukoha järgi (ilma võrguta) ---------- */
function sunEv(lat,lon,t){const R=Math.PI/180,J=t/864e5+2440587.5,n=Math.round(J-2451545.0009+lon/360);
  const Js=2451545.0009+n-lon/360,M=(357.5291+0.98560028*(Js-2451545))%360,C=1.9148*Math.sin(M*R)+0.02*Math.sin(2*M*R)+0.0003*Math.sin(3*M*R);
  const L=(M+C+180+102.9372)%360,Jt=Js+0.0053*Math.sin(M*R)-0.0069*Math.sin(2*L*R),sd=Math.sin(L*R)*Math.sin(23.4397*R);
  const cw=(Math.sin(-0.833*R)-Math.sin(lat*R)*sd)/(Math.cos(lat*R)*Math.cos(Math.asin(sd)));
  if(cw>1)return{polar:"night"};if(cw<-1)return{polar:"day"};const w=Math.acos(cw)/R/360,ms=j=>(j-2440587.5)*864e5;
  return{rise:ms(Jt-w),set:ms(Jt+w)}}
const sysMode=()=>{try{return matchMedia("(prefers-color-scheme: dark)").matches?"night":"day"}catch(e){return"night"}};
function sunAt(){if(!hasLoc())return null;const t=now(),la=num(S.plan.lat),lo=num(S.plan.lon);return[sunEv(la,lo,t-864e5),sunEv(la,lo,t),sunEv(la,lo,t+864e5)]}
function modeNow(){const m=S.mode||"auto",t=now();
  if(m==="day"||m==="night")return m;if(m==="system")return sysMode();
  if(S.modeOv&&S.modeOv.until>t)return S.modeOv.m;
  const d=sunAt();if(!d)return sysMode();const x=d[1];if(x.polar)return x.polar;return t>=x.rise&&t<x.set?"day":"night"}
function nextSunEdge(){const d=sunAt(),t=now();if(!d)return t+12*36e5;const e=d.flatMap(x=>x.polar?[]:[x.rise,x.set]).filter(v=>v>t).sort((a,b)=>a-b);return e[0]||t+12*36e5}
function sunTxt(){const d=sunAt();if(!d)return"asukoht puudub · kasutatakse telefoni seadet";const x=d[1];if(x.polar)return x.polar==="day"?"päike ei looju":"päike ei tõuse";return"päikesetõus "+hhmm(x.rise)+" · loojang "+hhmm(x.set)}
function header(){
  const L=hasLoc();
  const Y=sysState(),md=modeNow(),P=S.plan,src=String(P.locSrc||"käsitsi");
  const sb=[["GPS","gps","plan"],["Ilm","wx","wx"],["Õhuruum","air","air"],["Salvestus","store","settings"]];
  $("#hd").innerHTML=`<button class="mark" data-go="ready" aria-label="Valmidus">${ic("hex","sm")}<span>M4T</span></button>
   <button class="loc" data-go="plan" aria-label="Asukoht ja plaan">${L?`<b>${esc(P.name||"Nimetu ala")}${P.goal?" · "+esc(P.goal):""}</b><span class="mono">${fmtN(num(P.lat),4)} N  ${fmtN(num(P.lon),4)} E · ${esc(src)} ${esc(ago(P.locAt))}</span>`:`<b class="na">Asukoht puudub</b><span>Puuduta, et lisada</span>`}</button>
   <div class="sbar" role="group" aria-label="Andmete olek">${sb.map(([n,k,r])=>`<button class="sbi ts-${Y[k].k}" data-go="${r}" data-k="${k}" aria-label="${esc(n)}: ${esc(TRUST[Y[k].k])} · ${esc(Y[k].v)}" title="${esc(Y[k].v)}${Y[k].d?" · "+esc(Y[k].d):""}"><svg viewBox="0 0 16 16" aria-hidden="true">${TRI[Y[k].k]}</svg><span>${n}</span></button>`).join("")}</div>
   ${navigator.onLine?"":`<span class="netoff" title="Ilma ei saa uuendada. Andmed on viimasest laadimisest.">Võrguta</span>`}<span class="clock mono"><span class="cld" data-lt>${ltime()}</span><span data-utc>${utc()}</span></span>
   <button class="ib" data-a="mode" aria-label="${md==="day"?"Lülita öörežiimile":"Lülita päevarežiimile"}" title="${md==="day"?"Öörežiim":"Päevarežiim"}">${ic(md==="day"?"moon":"sun")}</button>
   <button class="ib" data-a="menu" aria-label="Menüü">${ic("menu")}</button>
   <button class="sosb" data-a="sos" aria-label="Hädaolukord">${ic("sos","sm")}SOS</button>`;
}
/* Menüü: lauaarvutis kõik moodulid, telefonis neli põhietappi (ülejäänu on päise menüüs). */
const NAVI=[["ready","Valmidus","ready",1],["plan","Plaan","plan",1],["wx","Ilm","wx",0],["air","Õhuruum","air",0],["risk","Riskid","risk",0],["chk","Kontroll-leht","chk",0],
 ["flight","Lend","flight",1],["log","Päevik","after",1],["inc","Intsidendid","doc",0],["help","Juhend","learn",0],["settings","Seaded","settings",0]];
function nav(){
  const G=gates(),v=verdict(G),dot=v.k==="ok"?"ok":v.k==="stop"?"stop":v.k==="caution"?"warn":"partial";
  const incOn=U.r==="inc"||(U.r==="log"&&U.lf==="inc"),cur=incOn?"inc":U.r;
  const par=["wx","air","risk","chk"].includes(U.r)?"ready":incOn?"log":["help","settings"].includes(U.r)?"":"";
  const sr={ok:"läbitud",stop:"ei sobi",warn:"hoiatus",partial:"pooleli",stale:"aegunud",missing:"andmed puuduvad",unchecked:"kontrollimata"};
  const dt=st=>`<span class="dot chip ${st}"><i class="mk"></i><span class="sr">${esc(sr[st]||SW[st]||st)}</span></span>`;
  $("#nav").innerHTML=NAVI.map(([k,n,i,m])=>{const g=G[k];const st=k==="ready"?dt(dot):g?dt(g.st):k==="flight"&&S.flight.run?dt("ok"):"";
   return `<button ${k==="inc"?'data-a="navinc"':`data-go="${k}"`} class="n-${k}${m?"":" wide-only"}${par===k?" par":""}" ${cur===k?'aria-current="page"':""}>${ic(i,"")}<span class="nl">${n}</span>${st}</button>`}).join("");
  document.body.classList.toggle("infl",!!S.flight.run&&U.r==="flight");
}
const RCODE={ready:"00",plan:"01",wx:"02",air:"03",risk:"04",chk:"05",flight:"06",log:"07",inc:"08",help:"09",settings:"10"};
function pghd(title,icn,right=""){return `<div class="pghd"><div class="pgt"><span class="pgc mono" aria-hidden="true">M4T / ${RCODE[U.r]||"—"}</span><h1>${ic(icn,"lg")}${esc(title)}</h1></div><div class="row">${right}</div></div>`}

/* ---------- VALMIDUS ---------- */
function scopeSvg(){
  const ac=airCheck();if(ac)return `<div class="scope">${zoneMap(ac,4,120,true)}</div>`;
  const L=hasLoc(),c=60,K=v=>v/4*52,r=Math.min(4,(num(S.plan.radius)||0)/1000);
  const dir=num(S.wx.f.dir?.v),w=num(S.wx.f.w?.v);
  return `<svg class="scope" viewBox="0 0 120 120" role="img" aria-label="${L?"Skeem: lennuring "+fmtN(r)+" km":"Asukoht puudub"}">
   ${[1,2,3,4].map(k=>`<circle class="r" cx="${c}" cy="${c}" r="${K(k)}"/>`).join("")}
   <line class="ax" x1="${c}" y1="4" x2="${c}" y2="116"/><line class="ax" x1="4" y1="${c}" x2="116" y2="${c}"/><text x="${c+2}" y="10">N</text><text x="${c+K(4)-14}" y="${c-3}">4km</text>
   ${L?`<circle class="fr" cx="${c}" cy="${c}" r="${K(r).toFixed(1)}"/>
   ${dir!=null&&w!=null?(()=>{const a=dir*Math.PI/180,x1=c+Math.sin(a)*46,y1=c-Math.cos(a)*46,x2=c+Math.sin(a)*28,y2=c-Math.cos(a)*28;return `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="var(--screen-ink)" stroke-width="2"/><circle cx="${x2.toFixed(1)}" cy="${y2.toFixed(1)}" r="2" fill="var(--screen-ink)"/>`})():""}
   <circle cx="${c}" cy="${c}" r="2.6" fill="var(--screen-accent)"/><text x="6" y="116">SKEEM · EI OLE KAART</text>`
   :`<text x="${c}" y="${c+3}" text-anchor="middle" style="fill:var(--unknown);font-size:10px">NO FIX</text>`}</svg>`;
}
function startB(c){const v=verdict();
  if(v.k==="ok")return `<button class="btn go full ${c}" data-a="start" style="min-height:64px">${ic("play")}Lennuvaatesse · otsus on piloodil</button>`;
  if(v.k==="caution")return `<button class="btn caution full ${c}" data-a="start" style="min-height:64px">${ic("info")}Kontrolli ametlikud allikad · edasi</button>`;
  return `<button class="btn held full ${c}" data-a="start" style="min-height:64px">${ic("lock")}Start ootel · ${v.k==="stop"?"vaata üle":v.open.length+" pooleli"}</button>`}
/* ---------- VALMIDUS: operatiivne tööjaam. Kõik väärtused tulevad plaanist, ilmast, õhuruumist ja päevikust;
   puuduv info kuvatakse puuduvana, midagi ei simuleerita. ---------- */
const gpHead=(nr,title,icn,right="",go="")=>`<header class="gph"><span class="gpn">${nr}</span><h2>${ic(icn)}${esc(title)}</h2><span class="gpr">${right}</span>${go?`<button class="ib gpo" data-go="${go}" aria-label="Ava ${esc(title)}">${ic("chev","sm")}</button>`:""}</header>`;
const kvRow=(k,v,miss)=>`<dt>${esc(k)}</dt><dd class="${miss?"na":""}">${miss?"andmed puuduvad":v}</dd>`;
/* kohad: salvestatud + varasemate lendude asukohad (ainult seadmes olevad andmed) */
function knownPlaces(max=8){const out=[],seen=new Set(),key=p=>(+p.lat).toFixed(3)+","+(+p.lon).toFixed(3);
  for(const p of S.places||[]){const k=key(p);if(!seen.has(k)){seen.add(k);out.push({n:p.n,lat:p.lat,lon:p.lon,saved:true})}}
  for(const l of S.log){if(!l.lat||!l.lon)continue;const k=key(l);if(!seen.has(k)){seen.add(k);out.push({n:l.loc||"Lend "+l.n,lat:l.lat,lon:l.lon})}if(out.length>=max)break}
  return out.slice(0,max)}
function quickLoc(){const K=knownPlaces();
  return `<section class="panel cardp qloc" aria-label="Lisa asukoht"><header class="cph"><h2>${ic("gps")}Lisa asukoht</h2></header>
   <p class="prov" style="margin:0">Ilma ja õhuruumi hinnang vajab asukohta.</p>
   <button class="btn primary full" data-a="gpsfix">${ic("gps","sm")}Võta GPS-ist</button>
   ${U.gpsErr?`<p class="gpserr">${ic("info","sm")} GPS: ${U.gpsErr.code===1?"asukoht keelatud":U.gpsErr.code===3?"aegus":"signaal puudub"} · kasuta allolevat välja <button class="btn sm" data-a="gpshelp">Mida teha?</button></p>`:""}
   <div class="paste"><label class="fld span"><span>Koordinaadid, MGRS, L-EST97 või kaardilink</span><input class="inp" id="cpaste3" placeholder="58,3859 24,4971 · 35V LE 53671 74397" autocomplete="off"></label><button class="btn sm" data-a="coordok">${ic("check","sm")}Kasuta</button></div>
   ${K.length?`<p class="prov" style="margin:var(--s3) 0 0">Kohad</p><div class="plc">${K.map(p=>`<button class="btn sm" data-a="place" data-lat="${esc(p.lat)}" data-lon="${esc(p.lon)}" data-n="${esc(p.n)}" data-src="${p.saved?"salvestatud koht":"varasem lend"}">${ic(p.saved?"flag":"rotate","sm")}${esc(p.n)}</button>`).join("")}</div>`:""}
  </section>`}
/* koordinaatide esitused: kraadid, MGRS (WGS84) ja L-EST97 (X = põhi, Y = ida) */
function coordFmt(lat,lon){lat=+lat;lon=+lon;const m=GEO.toMGRS(lat,lon,5),L=GEO.toLEST(lat,lon),inEE=GEO.isLEST(L.x,L.y);
  return{dd:fmtN(lat,5)+" N, "+fmtN(lon,5)+" E",mgrs:m?m.text:"—",lest:inEE?"X "+Math.round(L.x)+" · Y "+Math.round(L.y):"väljaspool Eestit"}}
function coordKv(lat,lon){const c=coordFmt(lat,lon);return `<dl class="kv crd"><dt>Kraadid</dt><dd class="mono">${esc(c.dd)}</dd><dt>MGRS</dt><dd class="mono">${esc(c.mgrs)}</dd><dt>L-EST97</dt><dd class="mono">${esc(c.lest)}</dd></dl>`}
const coordText=(lat,lon)=>{const c=coordFmt(lat,lon);return c.dd+" ("+String(lat)+", "+String(lon)+")\nMGRS "+c.mgrs+"\nL-EST97 "+c.lest};
/* ---------- Süsteemi ja andmeallikate olek: ainult tegelikud väärtused, puuduv on „puudub“ ---------- */
function sysState(){
  const P=S.plan,L=hasLoc(),G=gates(),d=dsAir(),A=APP_META.datasets.airspace,C=APP_META.datasets.contacts,t=now(),src=String(P.locSrc||"");
  const gps=U.gpsErr&&(!L||U.gpsErr.t>(P.locAt||0))?{k:"err",v:"GPS viga "+U.gpsErr.code,d:"GPS-i päring ebaõnnestus "+hhmm(U.gpsErr.t)}
   :!L?{k:"na",v:"asukoht puudub",d:"Lisa asukoht lennuplaanis"}
   :src.startsWith("GPS")?{k:t-(P.locAt||0)>30*60e3?"stale":"on",v:"GPS · "+ago(P.locAt),d:"Seadme GPS · "+fmtN(num(P.lat),5)+" N, "+fmtN(num(P.lon),5)+" E · "+hhmm(P.locAt)}
   :{k:"unv",v:"käsitsi",d:"Käsitsi sisestatud asukoht"+(P.locAt?" · "+hhmm(P.locAt):"")};
  const hasWx=Object.keys(S.wx.f||{}).length>0;
  const wx=U.wxErr?{k:"err",v:"päring ebaõnnestus",d:"Open-Meteo: "+U.wxErr.m}
   :!hasWx?{k:"na",v:"pole laaditud",d:"Ilmaandmeid pole laaditud"}
   :G.wx.st==="stale"?{k:"stale",v:G.wx.sum,d:(S.wx.src||"")+(S.wx.at?" · päring "+hhmm(S.wx.at):"")}
   :S.wx.confirmed?{k:"on",v:"kinnitatud "+hhmm(S.wx.confirmed),d:(S.wx.src||"")+" · piloot kinnitas "+hhmm(S.wx.confirmed)}
   :{k:"unv",v:"kinnitamata",d:(S.wx.src||"")+" · piloot pole kinnitanud"};
  const air={k:d.ok?"ver":d.k==="stale"?"stale":"unv",v:A.ref,d:d.label+(d.behind?" · "+d.behind+" uuemat AIRAC-tsüklit":"")};
  const con={k:C.status==="verified"&&C.verifiedAt?"ver":"unv",v:"lähtekood "+fmtDay(C.claimedCheck),d:"Hädaabinumbrid ja SOS-juhised: selles versioonis uuesti kontrollimata"};
  let bytes=0;try{bytes=(localStorage.getItem(KEY)||"").length}catch(e){}
  const store=saveErr?{k:"err",v:"ei salvestu",d:"Salvestamine ebaõnnestus: andmed kehtivad ainult selle seansi lõpuni"}:{k:"on",v:"kohalik · "+(bytes/1024).toFixed(1)+" kB",d:"Andmed on ainult selles seadmes (localStorage)"};
  const ph=window.indexedDB?{k:"on",v:"IndexedDB",d:"Fotod on ainult selles seadmes"}:{k:"na",v:"pole saadaval",d:"Fotosid ei saa selles brauseris salvestada"};
  const net=navigator.onLine?{k:"on",v:"võrgus",d:"Ilma saab uuendada"}:{k:"na",v:"võrguta",d:"Andmed on viimasest laadimisest"};
  const swc=("serviceWorker" in navigator)&&navigator.serviceWorker.controller;
  const off=swc?{k:"on",v:"puhver aktiivne",d:"Rakendus avaneb ka võrguta"}:{k:"na",v:"puhver puudub",d:window.isSecureContext&&("serviceWorker" in navigator)?"Võrguta puhver valmib pärast järgmist laadimist":"Brauser ei toeta võrguta puhvrit"};
  return{gps,wx,air,con,store,ph,net,off};
}
/* Operatiivsed hoiatused: tuletatud ainult väravatest, plaanist ja süsteemi olekust */
function opAlerts(G){
  const a=[],P=S.plan,d=dsAir(),A=APP_META.datasets.airspace,b=batLimit(),need=Math.ceil((num(P.dur)||0)/(b.sec/60))+1;
  GATES.forEach(x=>{if(G[x.id].st==="stop")a.push(["stop",x.n+": "+G[x.id].sum,x.r])});
  if(saveErr)a.push(["stop","Salvestamine ebaõnnestus. Andmed kehtivad ainult selle seansi lõpuni.","settings"]);
  if(!hasLoc())a.push(["missing","Asukoht puudub. Ilma ja õhuruumi ei saa hinnata.","plan"]);
  if(U.wxErr)a.push(["stop","Ilmapäring ebaõnnestus: "+U.wxErr.m,"wx"]);else if(G.wx.st==="stale")a.push(["stale","Ilm: "+G.wx.sum,"wx"]);
  if(!d.ok)a.push([d.k==="stale"?"stale":"warn","Õhuruumi andmestik "+A.ref+": "+d.label.toLowerCase()+(d.behind?" · "+d.behind+" uuemat AIRAC-tsüklit":""),"air"]);
  if(num(P.alt)>120)a.push(["warn","Plaanitud kõrgus "+P.alt+" m on üle 120 m.","plan"]);
  if(need>(num(P.bats)||0))a.push(["warn","Akusid on vähem kui plaan vajab ("+(num(P.bats)||0)+" / "+need+").","plan"]);
  if(!navigator.onLine)a.push(["missing","Võrguta: ilma ei saa uuendada.","wx"]);
  GATES.forEach(x=>{const g=G[x.id];if(!["ok","stop"].includes(g.st)&&!(x.id==="wx"&&(G.wx.st==="stale"))&&!g.dsOnly)a.push([g.st==="warn"?"warn":"partial",x.n+": "+g.sum,x.r])});
  return a;
}
/* Andmeallikad, andmestiku kontroll ja süsteemi diagnostika (parem infopaneel; kitsamal ekraanil töölaual) */
function srcRows(Y){
  const W=S.wx,A=APP_META.datasets.airspace,row=(n,y,extra="")=>`<li><span class="axn">${esc(n)}</span>${tchip(y.k,y.v)}<small>${esc(y.d||"")}${extra}</small></li>`;
  return row("Õhuruumi andmestik",Y.air,` · kehtib ${esc(fmtDay(A.effective))}`)
   +row("Ilm · Open-Meteo",Y.wx,W.vt?` · prognoos ${esc(dtTxt(W.vt))}`:"")
   +row("Asukoht",Y.gps)+row("Hädaabikontaktid",Y.con)}
function verRows(){const A=APP_META.datasets.airspace,d=dsAir(),c=d.cycle;
  return `<dl class="axd"><dt>Väljaanne</dt><dd class="mono">${esc(A.ref)}</dd><dt>Kehtib alates</dt><dd class="mono">${esc(fmtDay(A.effective))}</dd><dt>Koostatud</dt><dd class="mono">${esc(fmtDay(A.compiled))}</dd>
   <dt>Kontrollija</dt><dd>${A.verifiedBy?esc(A.verifiedBy)+" · <span class=\"mono\">"+esc(fmtDay(A.verifiedAt))+"</span>":"<span class=\"na\">puudub</span>"}</dd>
   <dt>AIRAC praegu</dt><dd class="mono">${c?esc(fmtDay(new Date(c.start).toISOString().slice(0,10))):"—"}${d.behind?` · ${d.behind} uuemat`:""}</dd>
   <dt>Olek</dt><dd>${tchip(d.ok?"ver":d.k==="stale"?"stale":"unv",d.label)}</dd></dl>`}
function diagRows(Y){const row=(n,y)=>`<li><span class="axn">${esc(n)}</span>${tchip(y.k,y.v)}</li>`;
  return `<li><span class="axn">Versioon</span><span class="mono">${esc(VERSION)}</span></li>`+row("Andmete salvestus",Y.store)+row("Fotod",Y.ph)+row("Võrk",Y.net)+row("Võrguta puhver",Y.off)}
const LEGEND=`<details class="axl"><summary>Olekute tähendus</summary><ul>${[["ver","ametliku allika vastu kontrollitud"],["unv","pole sõltumatult kinnitatud"],["stale","võib olla aegunud"],["na","praegu ei ole saadaval"],["err","päring või tehniline viga"],["on","süsteemi osa töötab"]].map(([k,t])=>`<li>${tchip(k)}<span>${t}</span></li>`).join("")}</ul></details>`;
/* ---------- VALMIDUS (avakuva): otsus, neli kontrolli, järgmine samm. Ainult tegelikud andmed. ---------- */
function homeAlerts(){const a=[],P=S.plan,b=batLimit(),need=Math.ceil((num(P.dur)||0)/(b.sec/60))+1;
  if(saveErr)a.push(["stop","Salvestamine ebaõnnestus. Andmed kehtivad ainult selle seansi lõpuni.","settings"]);
  if(!hasLoc())a.push(["missing","Asukoht puudub. Ilma ja õhuruumi ei saa hinnata.","plan"]);
  if(U.wxErr)a.push(["stop","Ilmapäring ebaõnnestus: "+U.wxErr.m,"wx"]);
  if(!navigator.onLine)a.push(["missing","Võrguta: ilma ei saa uuendada.","wx"]);
  if(num(P.alt)>120)a.push(["warn","Plaanitud kõrgus "+P.alt+" m on üle 120 m.","plan"]);
  if(hasLoc()&&need>(num(P.bats)||0))a.push(["warn","Akusid on vähem kui plaan vajab ("+(num(P.bats)||0)+" / "+need+").","plan"]);
  return a}
function rowVal(id,G){const f=S.wx.f,d=dsAir(),N=v=>`<span class="mono">${v}</span>`;
  if(id==="wx"){const w=num(f.w?.v),g=num(f.g?.v);return (w!=null?`Tuul ${N(fmtN(w))} m/s`+(g!=null?` · puhang ${N(fmtN(g))}`:"")+`<small>${esc(G.wx.sum)}</small>`:esc(G.wx.sum))}
  if(id==="air"){const hd=airHeadline(airCheck());return esc(hd.h)+(d.ok?"":`<small>andmestik ametlikult kontrollimata · ${esc(APP_META.datasets.airspace.ref)}${d.behind?` · ${d.behind} AIRAC-tsüklit vana · kontrolli Droonikaarti`:""}</small>`)}
  if(id==="chk"){const ok=CK_ALL.filter(k=>S.chk[k]==="ok").length,bad=CK_ALL.filter(k=>S.chk[k]==="bad").length;return `${N(ok+" / "+CK_ALL.length)} punkti${bad?`<small>${bad} probleemi</small>`:""}`}
  return esc(G[id].sum)}
function nextStep(G,v){const o=(t,r,icn)=>`<button class="btn primary full nx" data-go="${r}">${ic(icn)}${esc(t)}</button>`;
  if(S.flight.run)return `<button class="btn go full nx" data-go="flight">${ic("timer")}Lend käib · ava lennuvaade</button>`;
  if(!hasLoc())return quickLoc();
  const first=GATES.find(x=>G[x.id].st==="stop")||GATES.find(x=>G[x.id].st!=="ok"&&!G[x.id].dsOnly);
  if(first){const t={wx:G.wx.st==="stale"?"Uuenda ilm":Object.keys(S.wx.f).length?"Kinnita ilm":"Lae ilm",air:"Kontrolli õhuruumi",risk:"Hinda riskid",chk:"Lõpeta kontroll-leht"}[first.id];
   return o(G[first.id].st==="stop"?first.n+": vaata üle":t,first.r,first.ic)+`<button class="btn sm full ghost" data-a="start">${ic("lock","sm")}Lennuvaatesse kontrollide lõpetamata</button>`}
  return startB("nx")}
function vReady(){
  const G=gates(),v=verdict(G),al=homeAlerts(),P=S.plan,f=S.wx.f,L=hasLoc();
  const vk=v.k==="ok"?"ok":v.k==="stop"?"stop":v.k==="caution"?"caution":"open";
  const side=`<section class="panel cardp" aria-label="Plaan"><header class="cph"><h2>${ic("plan")}Plaan</h2><button class="ib" data-go="plan" aria-label="Ava plaan">${ic("chev","sm")}</button></header>
    <dl class="kv2">${[["Ala",esc(P.name||"—")+(P.goal?` · ${esc(P.goal)}`:"")],["Aeg",`<span class="mono">${esc(P.date||"—")} ${esc(P.time||"")}</span>`],["Kõrgus",`<span class="mono">${esc(P.alt)} m</span> · raadius <span class="mono">${esc(P.radius)} m</span>`],["Kestus",`<span class="mono">${esc(P.dur)} min</span> · RTH ≥ <span class="mono">${rthMin()} m</span>`],["Akud",`kaasas <span class="mono">${esc(P.bats)}</span>`]].map(([k,x])=>`<dt>${k}</dt><dd>${x}</dd>`).join("")}</dl></section>
   <section class="panel cardp" aria-label="Ilm"><header class="cph"><h2>${ic("wx")}Ilm</h2><button class="ib" data-go="wx" aria-label="Ava ilm">${ic("chev","sm")}</button></header>
    ${Object.keys(f).length?`<div class="wx4">${[["Tuul","w","m/s"],["Puhang","g","m/s"],["Temp","t","°C"],["Nähtavus","vis","km"]].map(([n,k,u])=>`<div><span>${n}</span><b class="mono">${f[k]&&f[k].v!==""&&f[k].v!=null?fmtN(num(f[k].v)):"—"}<small>${u}</small></b></div>`).join("")}</div><p class="prov">${esc(S.wx.src||"")}${S.wx.at?" · päring "+esc(ago(S.wx.at))+" tagasi":""}</p>`:`<p class="prov">Ilmaandmed puuduvad.</p>`}</section>`;
  return `<div class="pg home"><div class="hm">
   <div class="hmm">
    <section class="vd ${vk}" aria-label="Otsus">
     <div class="vdt"><span class="mono">LEND ${String(S.flight.n).padStart(3,"0")}</span><span class="mono" data-utc>${utc()}</span></div>
     <div class="vdb"><div><h1 class="vdh${v.h.join(" ").length>18?" long":""}">${esc(v.h[0])} <span>${esc(v.h[1])}</span></h1><p class="vds">${esc(v.s)}</p></div>${scopeSvg()}</div>
    </section>
    <div class="gl4" role="list">${GATES.map(x=>{const g=G[x.id];return `<button role="listitem" class="gr ${g.st}" data-go="${x.r}" data-g="${x.id}"><span class="gi">${ic(x.ic)}</span><span class="gt"><b>${x.n}</b><span>${rowVal(x.id,G)}</span></span>${chip(g.st)}${ic("chev","sm")}</button>`}).join("")}</div>
    <div class="nxw">${nextStep(G,v)}</div>
    ${al.length?`<ul class="alr" data-area="al" aria-label="Hoiatused">${al.map(([k,t,r])=>`<li><button class="alb ${k}" data-go="${r}">${chip(k)}<span>${esc(t)}</span>${ic("chev","sm")}</button></li>`).join("")}</ul>`:""}
    <p class="disc">${ic("info","sm")}Rakendus on abivahend. See ei anna lennuluba ega asenda EANS Droonikaarti, NOTAM-e, Transpordiameti nõudeid ega piloodi otsust.</p>
   </div>
   <div class="hms">${side}</div>
  </div></div>`;
}

/* ---------- PLAAN ---------- */
function vPlan(){
  const P=S.plan,b=batLimit(),need=Math.ceil((num(P.dur)||0)/(b.sec/60))+1;
  const E=U.perr||{},R=U.praw||{};
  const f=(k,lab,type="text",extra="")=>`<label class="fld${E[k]?" bad":""}"><span>${lab}</span><input class="inp" data-p="${k}" type="${type}" value="${esc(R[k]!=null?R[k]:P[k])}" ${E[k]?`aria-invalid="true" aria-describedby="pe-${k}"`:""} ${extra}>${E[k]?`<small class="ferr" id="pe-${k}">${esc(E[k])}</small>`:""}</label>`;
  return `<div class="pg">${pghd("Lennuplaan","plan",`<button class="btn sm" data-a="copyplan">${ic("copy","sm")}Kopeeri kokkuvõte</button>`)}
  <div class="grid2"><div class="stack">
   <section class="panel"><h2>${ic("layers")}Mall</h2><div class="picks" style="margin-top:0">${TPL.map(t=>`<button data-a="tpl" data-k="${t[0]}" style="${P.tpl===t[0]?"border-color:var(--accent)":""}">${ic(t[2])}<span>${esc(t[1])}<br><small class="prov">${t[3].alt} m · r ${t[3].radius} m · ${t[3].dur} min</small></span></button>`).join("")}</div>
    <p class="note">Mall täidab algväärtused. Kontrolli need enne iga lendu üle.</p></section>
   <section class="panel"><h2>${ic("gps")}Asukoht</h2>
    <div class="fgrid">${f("name","Ala nimi","text",'placeholder="nt Pärnu laht"')}<label class="fld"><span>Ülesanne</span><input class="inp" data-p="goal" value="${esc(P.goal)}" placeholder="nt Otsing merel"></label>
    ${f("lat","Laius (N)","text",'inputmode="decimal" placeholder="58,3859"')}${f("lon","Pikkus (E)","text",'inputmode="decimal" placeholder="24,4971"')}</div>
    ${num(P.alt)>120?`<p class="gpserr">${ic("info","sm")} Plaanitud kõrgus üle 120 m. Kontrolli kategooria ja ala nõudeid (vt Juhend).</p>`:""}
    <div class="row" style="margin-top:var(--s3)"><button class="btn sm primary" data-a="gpsfix">${ic("gps","sm")}Võta GPS-ist</button><span class="prov">${hasLoc()?esc(P.locSrc||"käsitsi")+" · "+ago(P.locAt):"Ilma asukohata ei saa ilma ega õhuruumi hinnata."}</span></div>
    ${U.gpsErr?`<p class="gpserr">${ic("info","sm")} GPS: ${U.gpsErr.code===1?"asukoht keelatud":U.gpsErr.code===3?"aegus":"signaal puudub"} (kood ${U.gpsErr.code}) · ${hhmm(U.gpsErr.t)} <button class="btn sm" data-a="gpshelp">Mida teha?</button></p>`:""}
    <div class="paste"><label class="fld span"><span>Kleebi koordinaadid, MGRS, L-EST97 või kaardilink</span><input class="inp" id="cpaste" placeholder="58.3859, 24.4971 · 35V LE 53671 74397 · X 6471823 Y 529076" autocomplete="off" inputmode="text"></label><button class="btn sm" data-a="coordok">${ic("check","sm")}Kasuta</button></div>
    ${hasLoc()?coordKv(P.lat,P.lon)+`<div class="row"><button class="btn sm" data-a="copyloc">${ic("copy","sm")}Kopeeri koordinaadid</button><button class="btn sm" data-a="placesave">${ic("flag","sm")}Salvesta koht</button></div>`:""}
    ${(S.places||[]).length?`<span class="lbl" style="display:block;margin-top:var(--s4)">Salvestatud kohad · ${S.places.length}</span><div class="list">${S.places.map((x,i)=>`<div class="li"><span><span class="t">${esc(x.n)}</span><br>${prov([coordFmt(x.lat,x.lon).mgrs])}</span><div class="row"><button class="btn sm" data-a="place" data-lat="${esc(x.lat)}" data-lon="${esc(x.lon)}" data-n="${esc(x.n)}" data-src="salvestatud koht">Kasuta</button><button class="ib" data-a="placedel" data-i="${i}" aria-label="Kustuta koht ${esc(x.n)}">${ic("trash","sm")}</button></div></div>`).join("")}</div>`:""}
   </section>
  </div><div class="stack">
   <section class="panel"><h2>${ic("flight")}Lend</h2>
    <div class="fgrid">${f("date","Kuupäev","date")}${f("time","Algus (kohalik, "+tzAbbr(Date.parse(P.date+"T12:00"))+")","time")}
     <label class="fld"><span>Kategooria</span><select class="inp" data-pop="cat">${Object.entries(OPCAT).map(([k,n])=>`<option value="${k}" ${P.cat===k?"selected":""}>${esc(n)}</option>`).join("")}</select></label>
     <label class="fld"><span>Nähtavus</span><select class="inp" data-pop="los">${Object.entries(OPLOS).map(([k,n])=>`<option value="${k}" ${P.los===k?"selected":""}>${esc(n)}</option>`).join("")}</select></label>
     ${f("alt","Kõrgus (m)","number",'min="0" max="500"')}${f("radius","Raadius (m)","number",'min="0" step="50"')}
     ${f("dur","Kestus (min)","number",'min="1"')}${f("obst","Kõrgeim takistus (m)","number",'min="0"')}
     ${f("bats","Akusid kaasas","number",'min="1"')}</div>
    ${opHints().map(h=>`<p class="gpserr">${ic("info","sm")} ${esc(h)}</p>`).join("")}</section>
   ${P.tpl==="train"||(P.ex||[]).length?exPlan():""}
   <section class="panel screen"><h2>${ic("bat")}Arvutus</h2><div class="log calc" style="font-size:13px">
    <div>Lennuaeg aku kohta <b style="width:auto">${Math.floor(b.sec/60)} min</b> <span class="mut">(tuul −${b.wp} %, temp −${b.tp} %)</span></div>
    <div>Akusid vaja <b style="width:auto">${need}</b> <span class="mut">(sh 1 varuaku)</span> <span class="${need>(num(P.bats)||0)?"warn":"ok"}">${need>(num(P.bats)||0)?"· kaasas "+esc(P.bats)+", lisa akusid":"· kaasas "+esc(P.bats)}</span></div>
    <div>Min RTH kõrgus <b style="width:auto">${rthMin()} m</b> <span class="mut">(takistus + 20, vähemalt 30)</span></div></div></section>
  </div></div></div>`;
}

/* operatsiooni vihjed: ei blokeeri, aga juhivad tähelepanu */
function opHints(){const P=S.plan,h=[],R=num(P.radius)||0,A=num(P.alt)||0;
  if(P.los==="vlos"&&R>500)h.push("VLOS ja raadius "+R+" m: kontrolli, kas droon on kogu raadiuses palja silmaga nähtav. Vajadusel lisa vaatleja (EVLOS).");
  if(P.los==="bvlos"&&(P.cat==="a1a3"||P.cat==="a2"))h.push("BVLOS ei ole avatud kategoorias lubatud. Vaja on erikategooria luba või asutuse kord.");
  if((P.cat==="a1a3"||P.cat==="a2")&&A>120)h.push("Avatud kategoorias on lennukõrgus kuni 120 m.");
  if(P.los==="evlos"&&!S.profile.obs)h.push("EVLOS vajab vaatlejat. Lisa vaatleja nimi seadetes või lõpetamisel.");
  return h}
/* treeninglennu harjutuste valik plaanis */
function exPlan(){const sel=new Set(S.plan.ex||[]);
  return `<section class="panel"><h2>${ic("learn")}Harjutused · ${sel.size}</h2>
   <div class="list">${EXER.map(([k,n,c])=>`<div class="li"><span><span class="t">${esc(n)}</span><span class="d">${esc(c)}</span></span><div class="seg"><button data-a="exsel" data-k="${k}" aria-pressed="${sel.has(k)}">${sel.has(k)?ic("check","sm")+"Valitud":"Vali"}</button></div></div>`).join("")}</div>
   <div class="row" style="margin-top:var(--s3)"><button class="btn sm" data-a="exdef">${ic("rotate","sm")}Põhikomplekt</button><button class="btn sm" data-a="exnone">${ic("x","sm")}Tühjenda</button></div>
   <p class="note">Valitud harjutused on Lend-ekraanil märkimiseks ja lähevad päevikusse. Harjuta ainult ohutul alal ja oma üksuse korra järgi.</p></section>`}
/* lennuplaani väljade kontroll: vigane väärtus jääb väljale nähtavaks koos veateatega, aga plaani ei salvestu */
const PLAN_RANGE={alt:[0,500,"Kõrgus 0…500 m"],radius:[0,20000,"Raadius 0…20 000 m"],dur:[1,600,"Kestus 1…600 min"],bats:[1,20,"Akusid 1…20"],obst:[0,500,"Takistus 0…500 m"]};
function planFieldErr(k,v){v=String(v??"").trim();
  if(k==="lat"||k==="lon"){if(!v)return"";const n=num(v),lim=k==="lat"?90:180;if(n==null||!/^-?\d{1,3}(?:[.,]\d+)?$/.test(v))return"Sisesta kümnendkraadid, nt "+(k==="lat"?"58,3859":"24,4971")+". Kraadid-minutid kleebi allolevale väljale.";if(Math.abs(n)>lim)return(k==="lat"?"Laius":"Pikkus")+" peab olema −"+lim+"…"+lim;return""}
  const r=PLAN_RANGE[k];if(r){if(v==="")return"Kohustuslik väli";const n=num(v);if(n==null)return"Sisesta arv";if(n<r[0]||n>r[1])return r[2];return""}
  if(k==="date"&&v&&!/^\d{4}-\d{2}-\d{2}$/.test(v))return"Kuupäev AAAA-KK-PP";if(k==="time"&&v&&!/^\d{2}:\d{2}$/.test(v))return"Kellaaeg TT:MM";return""}
/* ---------- ILM ---------- */
function vWx(){
  const G=gates().wx,e=wxEval(),f=S.wx.f,L=hasLoc();
  const fv=(k)=>{if(k==="wa"){const w=windAt();return w?fmtN(w.v)+" m/s · "+Math.round(w.h)+" m":"—"}if(k==="dl"){const d=daylight();return d?d.txt:"—"}
    const x=f[k];if(!x||x.v==null||x.v==="")return"—";const v=x.v;if(k==="rh")return fmtN(num(v),0)+" %";
    return k==="p"?PREC[v]:k==="th"?THN[v]:k==="sea"?SEA[v]:k==="terr"?TERR[v]:fmtN(num(v),k==="dir"?0:1)+(k==="dir"?"°":" "+(WXF.find(q=>q[0]===k)[3]))};
  const inp=(k,lab,extra="")=>`<label class="fld"><span>${lab}</span><input class="inp" data-w="${k}" inputmode="decimal" value="${esc(f[k]?.v??"")}" ${extra}></label>`;
  const sel=(k,lab,map)=>`<label class="fld"><span>${lab}</span><select class="inp" data-w="${k}"><option value="">—</option>${Object.entries(map).map(([a,b])=>`<option value="${a}" ${f[k]?.v===a?"selected":""}>${b}</option>`).join("")}</select></label>`;
  return `<div class="pg">${pghd("Ilm","wx",`${chip(G.st)}${prov(G.p)}`)}
  <div class="grid2"><div class="stack">
   <section class="panel screen"><div class="lbl">Ilm · värav 01</div>
    <h1 class="verdict ${G.st==="ok"?"ok":G.st==="stop"?"stop":""}" style="font-size:clamp(34px,6vw,58px)">${esc(G.sum)}</h1>
    <div class="row" style="margin-top:var(--s4)">
     <button class="btn primary ${U.wxBusy?"busy":""}" data-a="omfetch" ${L?"":"disabled"} ${U.wxBusy?'aria-busy="true"':""}>${ic("rotate","sm")}${U.wxBusy?"Laen…":"Lae Open-Meteo"}</button>
     <button class="btn ${G.st==="ok"?"":"go"}" data-a="wxok" ${["missing","stop"].includes(G.st)||G.st==="ok"?"disabled":""}>${ic("check","sm")}Kinnita hinnang</button></div>
    <p class="why">${L?"Open-Meteo mudelprognoos plaanitud tunniks. Abistav info, võib olla ebatäpne. Kinnita hinnang alati ise.":"Asukoht puudub. Lisa see plaanis."}</p>
    ${S.wx.src?`<dl class="kv wxmeta">${[["Allikas",S.wx.src==="Open-Meteo"?"Open-Meteo (mudelprognoos)":S.wx.src],["Päring",S.wx.at?new Date(S.wx.at).toLocaleString("et-EE",{day:"2-digit",month:"2-digit",hour:"2-digit",minute:"2-digit"})+" · "+(now()-S.wx.at<60000?"just nüüd":ago(S.wx.at)+" tagasi"):"—"],["Prognoositund",S.wx.src==="Open-Meteo"?(S.wx.nocov?"plaanitud aeg jääb prognoosist välja":dtTxt(S.wx.vt)+" (koha aeg)"):"—"],["Plaanitud aeg",dtTxt(planHour())],["Prognoosi asukoht",S.wx.lat!=null?fmtN(S.wx.lat,2)+" N, "+fmtN(S.wx.lon,2)+" E (ümardatud)":"—"],["Ühikud","tuul m/s · temperatuur °C · nähtavus km"],["Aegub",S.limits.wxMaxAgeH+" h pärast päringut või kui asukoht/aeg muutub"]].map(([k,v])=>`<dt>${k}</dt><dd>${esc(v)}</dd>`).join("")}</dl>`:""}
    ${U.wxErr?`<p class="gpserr" role="status">${ic("info","sm")} Open-Meteo: ${esc(U.wxErr.m)} · ${hhmm(U.wxErr.t)}. Kuvatud on varasemad andmed (kui on) koos vanusega.</p>`:""}
    ${!navigator.onLine?`<p class="gpserr" role="status">${ic("info","sm")} Võrguühendus puudub. Ilma ei saa uuendada.</p>`:""}
   </section>
   <section class="panel"><h2>${ic("info")}Tegurid</h2>
    <table class="ftab"><thead><tr><th>Tegur</th><th>Väärtus</th><th>Seis</th><th>Päritolu</th></tr></thead><tbody>
    ${WXF.map(([k,n,icn])=>{const st=lvlSt(e[k]);return `<tr><td class="n">${ic(icn,"sm")}<span>${n}${k==="t"&&e.t===3&&num(f.t?.v)<=3&&num(f.t?.v)>=-10?`<span class="why2">Jäätumisoht</span>`:""}</span></td><td class="v${k==="dl"?" wrap":""}" style="${st==="missing"?"color:var(--unknown)":""}">${esc(fv(k))}</td><td class="s">${chip(k==="dir"&&e.dir!=null?"ok":st)}</td><td class="p">${k==="wa"?(windAt()?prov(["arvutatud",windAt().src,f.w80?.src||""]):'<span class="prov">vajab Open-Meteo kõrgustuult</span>'):k==="dl"?(daylight()?prov(["arvutatud seadmes","NOAA"]):'<span class="prov">vajab asukohta</span>'):f[k]?prov([f[k].src,ago(f[k].at)]):'<span class="prov">—</span>'}</td></tr>`}).join("")}
    </tbody></table>
    ${(()=>{const d=daylight();if(!d)return"";const s=d.st,T=x=>x==null?"—":hhmm(x);return `<dl class="kv wxmeta sun"><dt>Päike</dt><dd>tõus ${T(s.rise)} · loojang ${T(s.set)}</dd><dt>Tsiviilhämarik</dt><dd>${T(s.dawn)}–${T(s.dusk)} (päike 6° all horisonti)</dd><dt>Plaanitud lend</dt><dd>${hhmm(d.t0)}–${hhmm(d.t1)} ${tzAbbr(d.t0)}</dd></dl>`})()}
    <p class="note">Tootja piirid (tuul 12 m/s, −10…+40 °C, IP-klass puudub) on lukus. Oma piire saad muuta seadetes. Tuul lennukõrgusel on Open-Meteo 10/80/120 m mudeltuule logaritmiline interpolatsioon. Valgus arvutatakse seadmes (NOAA, täpsus umbes 1 min).</p></section>
  </div><div class="stack">
   <section class="panel"><h2>${ic("doc")}Sisesta käsitsi</h2>
    <div class="fgrid">${inp("w","Tuul (m/s)")}${inp("g","Puhangud (m/s)")}${inp("dir","Suund, kust puhub (°)")}${inp("t","Temperatuur (°C)")}${inp("vis","Nähtavus (km)")}${inp("rh","Õhuniiskus (%)")}
     ${sel("p","Sademed",PREC)}${sel("th","Äike",THN)}${sel("sea","Merelaine",SEA)}${sel("terr","Maastik",TERR)}</div>
    <p class="prov" style="margin-top:var(--s3)">Käsitsi muudetud väärtuse allikas on „käsitsi“. Pärast muutmist kinnita ilm uuesti.</p></section>
   <section class="panel"><h2>${ic("layers")}Ametlikud allikad</h2><div class="list">
    ${[["Keskkonnaagentuur · ilmateenistus.ee","https://www.ilmateenistus.ee/"],["Windy",L?`https://www.windy.com/${num(S.plan.lat)}/${num(S.plan.lon)}`:"https://www.windy.com/"],["Lennuilm · EANS","https://lennuilm.ee/"]].map(([n,u])=>`<div class="li"><span class="t">${esc(n)}</span><a class="btn sm" href="${u}" target="_blank" rel="noopener">Ava ${ic("chev","sm")}</a></div>`).join("")}</div></section>
  </div></div></div>`;
}

/* ---------- RISKID ---------- */
function vRisk(){
  const G=gates().risk,l=S.risk.l,all=RISKS.every(r=>l[r[0]]!=null);
  const H=RISK_HINT[S.plan.tpl]||null,tn=(TPL.find(t=>t[0]===S.plan.tpl)||[,""])[1],LV=["Madal","Keskmine","Kõrge"];
  return `<div class="pg">${pghd("Riskianalüüs","risk",`${chip(G.st)}<button class="btn sm go" data-a="riskok" ${!all||S.risk.confirmed?"disabled":""}>${ic("check","sm")}Kinnita meetmed</button>`)}
  ${H?`<section class="panel lghint"><span class="mut">${ic("info","sm")} Mall „${esc(tn)}“ soovitab ${Object.keys(H).length} riski hinnangu. Soovitus täidab ainult hindamata read. Vaata kõik üle ja kinnita ise.</span><button class="btn sm" data-a="riskhint">${ic("layers","sm")}Kasuta malli soovitust</button></section>`:""}
  <section class="panel"><div class="list">${RISKS.map(([k,n,icn,m])=>`<div class="li"><span class="t" style="display:flex;gap:10px;align-items:center">${ic(icn)}${esc(n)}${H&&H[k]!=null?`<small class="prov">mall: ${LV[H[k]].toLowerCase()}</small>`:""}</span>
   <div class="seg">${["Madal","Keskmine","Kõrge"].map((t,i)=>`<button class="${["g","y","r"][i]}" data-risk="${k}" data-i="${i}" aria-pressed="${l[k]===i}">${t}</button>`).join("")}</div>
   ${l[k]>0?`<span class="d">${ic("info","sm")} Meede: ${esc(m)}</span>`:""}</div>`).join("")}</div></section></div>`;
}

/* ---------- KONTROLL ---------- */
function vChk(){
  const G=gates().chk,n=CK_ALL.length,ok=CK_ALL.filter(k=>S.chk[k]==="ok").length,bad=CK_ALL.filter(k=>S.chk[k]==="bad").length;U.ckx=U.ckx||{};
  return `<div class="pg">${pghd("Kontroll-leht","chk",`<button class="btn sm" data-a="chkreset">${ic("rotate","sm")}Tühjenda</button>`)}
  <div class="ckp" role="status"><div class="ckb" aria-hidden="true"><i style="width:${(ok/n*100).toFixed(1)}%"></i>${bad?`<i class="b" style="width:${(bad/n*100).toFixed(1)}%"></i>`:""}</div><span class="mono">${ok} / ${n}</span>${bad?`<span class="chip stop"><i class="mk"></i>${bad} probleemi</span>`:chip(G.st)}</div>
  ${CHECK.map(gr=>{const k0=gr.items.map(i=>i[0]),gok=k0.filter(k=>S.chk[k]==="ok").length,gbad=k0.filter(k=>S.chk[k]==="bad").length,done=gok===k0.length,open=U.ckx[gr.g]!==undefined?U.ckx[gr.g]:!done;
   return `<section class="ckg${done?" done":""}${gbad?" hasbad":""}"><button class="ckh" data-a="ckgrp" data-g="${esc(gr.g)}" aria-expanded="${open}">${ic(gr.ic)}<b>${esc(gr.g)}</b><span class="mono">${gok}/${k0.length}</span>${done?`<span class="ckok">${ic("check","sm")}</span>`:""}${ic("chev","sm")}</button>
   ${open?`<div class="ckl">${gr.items.map(([k,t])=>{const st=S.chk[k];const au=CHK_WX.includes(k)&&st&&!(S.chkM||{})[k];
    return `<div class="cki ${st||""}"><button class="ckr" data-ck="${k}" data-v="ok" aria-pressed="${st==="ok"}"><span class="ckx" aria-hidden="true">${st==="ok"?ic("check","sm"):st==="bad"?ic("x","sm"):""}</span><span class="ckt">${esc(t)}${au?`<small>automaatne ilmast${st==="ok"&&gates().wx.st!=="ok"?" · loeb pärast ilma kinnitust":""}</small>`:""}${st==="bad"?`<small class="bd">Probleem märgitud</small>`:""}</span></button><button class="ckm" data-ck="${k}" data-v="bad" aria-pressed="${st==="bad"}" aria-label="Probleem: ${esc(t)}">${ic("x","sm")}</button></div>`}).join("")}</div>
   ${!done?`<button class="btn sm ghost ckall" data-a="grpok" data-g="${esc(gr.g)}">${ic("check","sm")}Märgi kogu rühm OK</button>`:""}`:""}</section>`}).join("")}
  <p class="note">Puuduta rida, et märkida OK. Uus puudutus võtab märke tagasi. ✕ märgib probleemi. Neli ilmapunkti täidab rakendus ilmaandmete põhjal, aga automaatne OK loeb alles pärast ilma kinnitust. Iga uus lend algab tühja kontroll-lehega.</p></div>`;
}

/* ---------- LEND: tugi ja kindlustus, drooni andmed on puldis ---------- */
const curEl=()=>{const f=S.flight;return f.run?f.acc+(now()-f.start)/1000:f.acc};
const fmtT=s=>{s=Math.max(0,Math.floor(s));return String(Math.floor(s/60)).padStart(2,"0")+":"+String(s%60).padStart(2,"0")};
const fmtH=s=>{const m=Math.round(s/60);return Math.floor(m/60)+" h "+String(m%60).padStart(2,"0")+" min"};
/* Ekraan ei kustu lennu ajal (kui brauser toetab Screen Wake Lock API-t) */
let _wl=null;async function wakeOn(){try{if("wakeLock" in navigator&&!_wl){_wl=await navigator.wakeLock.request("screen");_wl.addEventListener("release",()=>{_wl=null})}}catch(e){_wl=null}}
function wakeOff(){try{_wl&&_wl.release()}catch(e){}_wl=null}
document.addEventListener("visibilitychange",()=>{if(document.visibilityState==="visible"&&S.flight&&S.flight.run)wakeOn()});
const MARK={obs:["Vaatlus","eye"],find:["Leid","flag"],prob:["Probleem","obstacle"]};
function vFlight(){
  const b=batLimit(),el=curEl(),left=b.sec-el,ac=airCheck(),hd=airHeadline(ac),M=S.flight.marks||[],run=S.flight.run;
  const endAt=run?hhmm(S.flight.start+(b.sec-S.flight.acc)*1000):"—",st=run&&left<=0?"x":run&&left<=300?"w":"";
  const w=num(S.wx.f.w?.v),g=num(S.wx.f.g?.v);
  return `<div class="op">
   <div class="cell timer ${st}" id="tcell"><h4>${ic("timer","sm")}Lennuaeg · lend ${String(S.flight.n).padStart(3,"0")}</h4>
    <div class="tval" id="tval">${fmtT(el)}</div>
    <div class="tbat"><div class="tbar" aria-hidden="true"><i id="tfill" style="width:${Math.max(0,Math.min(100,el/b.sec*100)).toFixed(1)}%"></i></div>
    <div class="tsub" id="tsub">${run?`Aku aega alles <b class="mono" id="tleft">${left>0?fmtT(left):"0:00"}</b> · plaanitud täis kell <b class="mono">${endAt}</b>`:`Plaanitud aku aeg <b class="mono">${Math.floor(b.sec/60)} min</b> · tegelik aku tase on puldis`}</div></div></div>
   <button class="btn run ${run?"danger":"go"}" data-a="${run?"stop":"run"}">${run?ic("stop")+"Maandunud · lõpeta lend":ic("play")+"Õhkutõus · alusta aega"}</button>
   <div class="cell marks"><h4>${ic("flag","sm")}Märge${M.length?" · "+M.length:""}</h4><div class="mk3">${Object.entries(MARK).map(([k,[n,i]])=>`<button class="btn" data-a="mark" data-k="${k}">${ic(i)}${n}</button>`).join("")}</div>
    ${M.length?`<div class="mlist">${M.slice(-3).reverse().map(m=>`<span><b class="mono">${hhmm(m.t)}</b> ${esc(MARK[m.k][0])}${m.note?" · "+esc(m.note.slice(0,40)):""}${m.ph&&m.ph.length?" · "+m.ph.length+" foto":""}</span>`).join("")}</div>`:`<span class="mut">Kellaaeg ja telefoni asukoht salvestuvad. Märkuse või foto saab lisada.</span>`}</div>
   <button class="cell" data-go="wx"><h4>${ic("wx","sm")}Ilm · prognoos${S.wx.at?" "+esc(ago(S.wx.at))+" tagasi":""}</h4><span class="big">${w!=null?`<span class="mono">${fmtN(w)}</span> m/s`:"—"}${g!=null?` <small>puhang <span class="mono">${fmtN(g)}</span></small>`:""}</span></button>
   <div class="cell"><h4>${ic("plan","sm")}Plaan</h4><span class="big"><span class="mono">${esc(S.plan.alt)}</span> m</span><span class="mut">RTH ≥ ${rthMin()} m · raadius ${esc(S.plan.radius)} m</span></div>
   <button class="cell" data-go="air"><h4>${ic("air","sm")}Õhuruum</h4><span class="big sm">${esc(hd.h)}</span><span class="mut">${esc(ac&&ac.top&&ac.top.z.thr>0?"Ala piir "+ac.top.z.thr+" m":ac&&ac.top&&ac.top.z.thr===0?"Luba vaja igal kõrgusel":"")}</span></button>
   ${(S.plan.ex||[]).length?`<div class="cell exs"><h4>${ic("learn","sm")}Harjutused · ${Object.keys(S.flight.ex||{}).length} / ${S.plan.ex.length}</h4><div class="list">${S.plan.ex.map(k=>{const e=EXER.find(x=>x[0]===k),r=(S.flight.ex||{})[k];return e?`<div class="li"><span><span class="t">${esc(e[1])}</span><span class="d">${esc(e[2])}</span></span><div class="seg">${EXN.map(v=>`<button class="${{done:"g",part:"y",skip:""}[v]}" data-a="exr" data-k="${k}" data-v="${v}" aria-pressed="${r===v}">${EXR[v][0]}</button>`).join("")}</div></div>`:""}).join("")}</div></div>`:""}
   <button class="sos" data-a="sos">${ic("sos","lg")}Hädaolukord</button>
  </div>`;
}

/* ---------- FOTOD: ainult selles seadmes (IndexedDB), vähendatud, asukohaandmed eemaldatud ---------- */
const PH={db:null,open(){if(!this.db)this.db=new Promise((res,rej)=>{if(!window.indexedDB)return rej(new Error("idb"));const r=indexedDB.open("m4t-photos",1);r.onupgradeneeded=()=>r.result.createObjectStore("p");r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error)});return this.db},
 async tx(mode,fn){const db=await this.open();return new Promise((res,rej)=>{const t=db.transaction("p",mode),st=t.objectStore("p"),r=fn(st);t.oncomplete=()=>res(r&&r.result);t.onerror=()=>rej(t.error)})},
 put(id,b){return this.tx("readwrite",s=>s.put(b,id))},get(id){return this.tx("readonly",s=>s.get(id))},del(id){return this.tx("readwrite",s=>s.delete(id))},clear(){return this.tx("readwrite",s=>s.clear())}};
const PHU={};
async function phUrl(id){if(PHU[id])return PHU[id];try{const b=await PH.get(id);if(!b)return"";return PHU[id]=URL.createObjectURL(b)}catch(e){return""}}
function shrink(file){return new Promise((res,rej)=>{const u=URL.createObjectURL(file),im=new Image();
  im.onload=()=>{const M=1600,k=Math.min(1,M/Math.max(im.naturalWidth,im.naturalHeight)),w=Math.round(im.naturalWidth*k),h=Math.round(im.naturalHeight*k),c=document.createElement("canvas");c.width=w;c.height=h;c.getContext("2d").drawImage(im,0,0,w,h);URL.revokeObjectURL(u);c.toBlob(b=>b?res(b):rej(new Error("blob")),"image/jpeg",.82)};
  im.onerror=()=>{URL.revokeObjectURL(u);rej(new Error("img"))};im.src=u})}
async function addPhotos(files,arr,max){let n=0,idb=false;for(const f of [...files].slice(0,Math.max(0,max-arr.length))){if(!/^image\//.test(f.type))continue;try{const b=await shrink(f),id="ph"+now().toString(36)+Math.random().toString(36).slice(2,6);try{await PH.put(id,b)}catch(e){idb=true;throw e}arr.push(id);n++}catch(e){}}
  if(!n)toast(idb?"Fotode salvestus (IndexedDB) pole selles brauseris kättesaadav, nt privaatses aknas. Fotot ei lisatud.":"Fotot ei saanud lisada. Kontrolli, et fail on pilt.",7000);else toast(n+" foto"+(n>1?"t":"")+" lisatud");save();return n}
function phGrid(arr,owner){return `<div class="phg">${arr.map((id,i)=>`<figure><img data-ph="${esc(id)}" alt="Foto ${i+1}"><button class="ib" data-a="phdel" data-o="${owner}" data-i="${i}" aria-label="Eemalda foto ${i+1}">${ic("x","sm")}</button></figure>`).join("")}
  ${arr.length<6?`<label class="phadd">${ic("cam")}<span>Lisa foto</span><input type="file" accept="image/*" multiple data-phin="${owner}" hidden></label>`:""}</div>`}
async function hydratePh(){for(const im of document.querySelectorAll("img[data-ph]:not([src])")){const u=await phUrl(im.dataset.ph);if(u)im.src=u}}

/* ---------- LENNUPÄEVIK ---------- */
function logEntry(l,open){
  const gs=l.gates||{},inc=(S.incs||[]).find(x=>x.id===l.inc);
  return `<div class="lg ${open?"open":""}"><button class="lgh" data-lopen="${esc(l.id)}" aria-expanded="${open}">
    <span class="nr">${String(l.n).padStart(3,"0")}</span><span><b>${esc(l.loc||"—")}</b><br>${prov([new Date(l.start).toLocaleDateString("et-EE"),hhmm(l.start)+"–"+hhmm(l.start+l.dur*1000),fmtT(l.dur),l.goal||""])}</span>
    <span class="row" style="gap:6px">${isTrain(l)?`<span class="chip ok"><i class="mk"></i>treening</span>`:""}${l.forced?`<span class="chip warn"><i class="mk"></i>lahtiselt</span>`:""}${inc?`<span class="chip stop"><i class="mk"></i>intsident</span>`:""}${ic("chev","sm")}</span></button>
   ${open?`<div class="lgb">
    <dl class="kv">${[["Piloot",l.pilot],["Vaatleja",l.obs],["Droon",[l.drone,l.sn].filter(Boolean).join(" · ")],["Akusid",l.bats],["Asukoht",l.lat?fmtN(+l.lat,4)+" N, "+fmtN(+l.lon,4)+" E":""],["Kõrgus · raadius",l.alt!=null?l.alt+" m · "+l.radius+" m":""],["Ilm stardil",l.wx?[l.wx.w!=null?"tuul "+fmtN(l.wx.w)+" m/s":"",l.wx.g!=null?"puhangud "+fmtN(l.wx.g)+" m/s":"",l.wx.t!=null?fmtN(l.wx.t)+" °C":""].filter(Boolean).join(", "):""],["Kategooria · nähtavus",[OPCAT[l.cat]||"",OPLOS[l.los]||""].filter(Boolean).join(" · ")],["Õhuruum",l.zone||""],["Kontrollid",GATES.map(x=>x.n+": "+(SW[gs[x.id]]||"—")).join(" · ")+(l.forced?" · start lahtiste kontrollidega":"")]].filter(r=>r[1]!==""&&r[1]!=null).map(([k,v])=>`<dt>${k}</dt><dd>${esc(v)}</dd>`).join("")}</dl>
    ${l.ex&&Object.keys(l.ex).length?`<h3 class="sh">${ic("learn","sm")}Harjutused · ${Object.values(l.ex).filter(v=>v==="done").length} / ${Object.keys(l.ex).length} tehtud</h3><div class="list">${Object.entries(l.ex).map(([k,v])=>`<div class="li"><span class="t">${esc((EXER.find(e=>e[0]===k)||[,k])[1])}</span><span class="chip ${EXR[v][1]}"><i class="mk"></i>${EXR[v][0]}</span></div>`).join("")}</div>`:""}
    ${l.marks&&l.marks.length?`<h3 class="sh">${ic("flag","sm")}Märked</h3><div class="list">${l.marks.map(m=>`<div class="li"><span><span class="t">${hhmm(m.t)} · ${esc(MARK[m.k]?MARK[m.k][0]:"Märge")}</span>${m.note?`<br><span class="mut">${esc(m.note)}</span>`:""}${m.lat?`<br>${prov(["telefon "+fmtN(m.lat,5)+" N, "+fmtN(m.lon,5)+" E"])}`:""}</span></div>${m.ph&&m.ph.length?`<div class="phg sm">${m.ph.map(id=>`<figure><img data-ph="${esc(id)}" alt="Märke foto"></figure>`).join("")}</div>`:""}`).join("")}</div>`:""}
    <h3 class="sh">${ic("chk","sm")}Järelkontroll</h3><div class="list">${POST.map(([k,t])=>`<div class="li"><span class="t">${esc(t)}</span><div class="two" style="grid-template-columns:1fr;min-width:110px"><button class="yes" data-lpost="${k}" data-id="${esc(l.id)}" aria-pressed="${!!(l.post||{})[k]}">${ic("check","sm")}${(l.post||{})[k]?"Tehtud":"Märgi"}</button></div></div>`).join("")}</div>
    <label class="fld span" style="margin-top:var(--s3)"><span>Märkus</span><textarea class="inp" data-lnote="${esc(l.id)}" placeholder="Mis läks hästi, mis vajab tähelepanu, vead">${esc(l.note||"")}</textarea></label>
    <div class="row" style="margin-top:var(--s3)">${inc?`<button class="btn" data-a="incopen" data-id="${esc(inc.id)}">${ic("doc","sm")}Ava intsidendi raport</button>`:`<button class="btn" data-a="incnew" data-id="${esc(l.id)}">${ic("doc","sm")}Koosta intsidendi raport</button>`}
     <button class="ib" data-a="dellog" data-id="${esc(l.id)}" aria-label="Kustuta lend ${l.n}">${ic("trash","sm")}</button></div>
   </div>`:""}</div>`;
}
const LOGF=[["all","Kõik"],["month","See kuu"],["train","Treening"],["inc","Intsidendiga"],["forced","Lahtiste kontrollidega"],["post","Järelkontroll pooleli"]];
const isTrain=l=>l.tpl==="train"||Object.keys(l.ex||{}).length>0;
function logFiltered(){const q=norm(U.lq||"").split(/\s+/).filter(Boolean),f=U.lf||"all",m0=new Date();m0.setDate(1);m0.setHours(0,0,0,0);
  return S.log.filter(l=>(f==="all"||f==="month"&&l.start>=m0.getTime()||f==="inc"&&l.inc||f==="train"&&isTrain(l)||f==="forced"&&l.forced||f==="post"&&POST.some(p=>!(l.post||{})[p[0]]))
    &&(!q.length||q.every(w=>norm([l.n,l.loc,l.goal,l.pilot,l.obs,l.drone,l.sn,l.zone,l.note,new Date(l.start).toLocaleDateString("et-EE")].join(" ")).includes(w))))}
function vLog(){
  const L=S.log,LF=logFiltered(),tot=L.reduce((s,l)=>s+l.dur,0),m0=new Date();m0.setDate(1);m0.setHours(0,0,0,0);const mon=L.filter(l=>l.start>=m0.getTime());
  const open=U.lopen||(L[0]&&L[0].id);
  return `<div class="pg">${pghd("Lennupäevik","after",`<button class="btn sm" data-a="logcsv" ${L.length?"":"disabled"}>${ic("copy","sm")}CSV</button><button class="btn sm" data-a="logprint" ${L.length?"":"disabled"}>${ic("doc","sm")}Prindi / PDF</button>`)}
  <div class="stats">${[["Lende",L.length],["Lennuaeg kokku",fmtH(tot)],["Sel kuul",mon.length+" · "+fmtH(mon.reduce((s,l)=>s+l.dur,0))],["Treening",(()=>{const T=L.filter(isTrain);return T.length+" · "+fmtH(T.reduce((s,l)=>s+l.dur,0))})()],["Intsidente",(S.incs||[]).length]].map(([a,b])=>`<div><span>${a}</span><b>${b}</b></div>`).join("")}</div>
  ${!S.profile.pilot||!S.profile.sn?`<section class="panel lghint"><span class="mut">${ic("info","sm")} Lisa piloodi nimi ja drooni seerianumber. Siis lähevad need iga lennuga päevikusse.</span><button class="btn sm" data-go="settings">${ic("settings","sm")}Seaded</button></section>`:""}
  ${L.length?`<div class="lgtools"><label class="hsearch" style="margin:0">${ic("search")}<input class="inp" id="lq" type="search" placeholder="Otsi: ala, ülesanne, piloot, märkus, kuupäev" value="${esc(U.lq||"")}" autocomplete="off" aria-label="Otsi päevikust"></label><span class="prov" style="align-self:center">${LF.length} / ${L.length}</span></div>
   <div class="seg" role="group" aria-label="Päeviku filter" style="margin-bottom:var(--s3)">${LOGF.map(([k,n])=>`<button data-lf="${k}" aria-pressed="${(U.lf||"all")===k}">${n}</button>`).join("")}</div>`:""}
  ${L.length&&!LF.length?`<section class="panel"><div class="empty">${ic("search","xl")}<b>Ei leitud</b><span>Muuda otsingut või filtrit.</span></div></section>`:""}
  ${LF.length?`<section class="panel" style="padding:0">${LF.map(l=>logEntry(l,l.id===open)).join("")}</section>`
   :`<section class="panel"><div class="empty">${ic("after","xl")}<b>Päevik on tühi</b><span>Lend salvestub siia, kui vajutad Lend-ekraanil „Maandunud · lõpeta lend“.</span></div></section>`}
  ${(S.incs||[]).length?`<section class="panel"><h2>${ic("doc")}Intsidendid</h2><div class="list">${S.incs.map(x=>`<button class="li" data-a="incopen" data-id="${esc(x.id)}"><span><span class="t">${esc(x.what?x.what.slice(0,60):"Pealkirjata raport")}</span><br>${prov([new Date(x.t).toLocaleDateString("et-EE"),x.n?"lend nr "+x.n:"",(x.ph||[]).length?(x.ph.length+" foto"):""])}</span>${ic("chev","sm")}</button>`).join("")}</div></section>`:""}
  </div>`;
}
/* ---------- INTSIDENDI RAPORT ---------- */
const INCF=[["phase","Lennu etapp","select",["","Ettevalmistus","Start","Lend","Naasmine","Maandumine","Pärast lendu"]],["what","Mis juhtus","area"],["cause","Asjaolud ja võimalik põhjus","area"],["act","Mida tegid","area"],["cons","Tagajärjed (droon, vara, inimesed)","area"],["told","Keda teavitati ja millal","text"]];
function vInc(){
  const x=(S.incs||[]).find(i=>i.id===U.inc);if(!x)return vLog();
  const l=S.log.find(z=>z.id===x.log);
  return `<div class="pg">${pghd("Intsidendi raport","doc",`<button class="btn sm" data-go="log">${ic("back","sm")}Päevik</button>`)}
  <div class="grid2"><section class="panel"><h2>${ic("doc")}Kirjeldus</h2>
   <p class="prov" style="margin:0 0 var(--s3)">${esc(l?"Lend nr "+l.n+" · "+new Date(l.start).toLocaleString("et-EE")+" · "+(l.loc||""):"Lennuga sidumata")}</p>
   <div class="fgrid">${INCF.map(([k,n,t,o])=>t==="select"?`<label class="fld span"><span>${n}</span><select class="inp" data-incf="${k}">${o.map(v=>`<option ${x[k]===v?"selected":""}>${v}</option>`).join("")}</select></label>`
    :t==="area"?`<label class="fld span"><span>${n}</span><textarea class="inp" data-incf="${k}">${esc(x[k]||"")}</textarea></label>`
    :`<label class="fld span"><span>${n}</span><input class="inp" data-incf="${k}" value="${esc(x[k]||"")}"></label>`).join("")}</div>
   <p class="note">Ära sisesta salastatud teavet ega kõrvaliste inimeste isikuandmeid.</p></section>
  <div class="stack"><section class="panel"><h2>${ic("cam")}Fotod · ${(x.ph||[]).length} / 6</h2>${phGrid(x.ph||[],"inc")}
    <p class="note">Fotod vähendatakse ja asukohaandmed eemaldatakse. Need jäävad ainult sellesse seadmesse.</p></section>
   <section class="panel"><h2>${ic("up")}Saada</h2><div class="row"><button class="btn primary" data-a="incshare">${ic("up","sm")}Jaga koos fotodega</button><button class="btn" data-a="inccopy">${ic("copy","sm")}Kopeeri tekst</button></div>
    <button class="btn sm danger" data-a="incdel" style="margin-top:var(--s3)">${ic("trash","sm")}Kustuta raport</button></section></div></div></div>`;
}
function incText(x){const l=S.log.find(z=>z.id===x.log);
  return `DROONI INTSIDENDI RAPORT\nKoostatud: ${new Date(x.t).toLocaleString("et-EE")}\n`+(l?`Lend nr ${l.n}: ${new Date(l.start).toLocaleString("et-EE")}, kestus ${fmtT(l.dur)}\nAla: ${l.loc||"—"}${l.lat?" ("+fmtN(+l.lat,4)+" N, "+fmtN(+l.lon,4)+" E)":""}\nÜlesanne: ${l.goal||"—"} · kõrgus ${l.alt??"—"} m\nPiloot: ${l.pilot||"—"} · droon: ${[l.drone,l.sn].filter(Boolean).join(" ")||"—"}\n`:"")+
  `\nEtapp: ${x.phase||"—"}\nMis juhtus: ${x.what||"—"}\nAsjaolud: ${x.cause||"—"}\nMida tegin: ${x.act||"—"}\nTagajärjed: ${x.cons||"—"}\nTeavitatud: ${x.told||"—"}\nFotod: ${(x.ph||[]).length}`}
/* CSV: valemina tõlgendatav tekst (= + - @ tab CR) saab ette ülakoma; arvud jäävad arvudeks */
const csvSafe=v=>{if(v==null)return"";if(typeof v==="number")return isFinite(v)?String(v):"";v=String(v);return /^[=+\-@\t\r]/.test(v)&&!/^[+-]?\d+(?:[.,]\d+)?$/.test(v)?"'"+v:v};
function logCsv(){const q=v=>{v=csvSafe(v);return /[;"\n\r]/.test(v)?'"'+v.replace(/"/g,'""')+'"':v};
  return ["nr","kuupäev","algus","lõpp","kestus","piloot","vaatleja","droon","seerianr","akusid","ala","laius","pikkus","ülesanne","kõrgus_m","raadius_m","tuul_ms","puhangud_ms","temp_c","õhuruum","start_lahtiselt","märkeid","intsident","märkus","kategooria","nähtavus","mall","harjutused"].join(";")+"\n"+
  S.log.map(l=>[l.n,new Date(l.start).toLocaleDateString("et-EE"),hhmm(l.start),hhmm(l.start+l.dur*1000),fmtT(l.dur),l.pilot,l.obs,l.drone,l.sn,l.bats,l.loc,l.lat,l.lon,l.goal,l.alt,l.radius,l.wx?.w,l.wx?.g,l.wx?.t,l.zone,l.forced?"jah":"",(l.marks||[]).length,l.inc?"jah":"",l.note,OPCAT[l.cat]||"",OPLOS[l.los]||"",(TPL.find(t=>t[0]===l.tpl)||[,""])[1],Object.entries(l.ex||{}).map(([k,v])=>(EXER.find(e=>e[0]===k)||[,k])[1]+": "+EXR[v][0]).join(" | ")].map(q).join(";")).join("\n")}
function logPrint(){
  const tot=S.log.reduce((s,l)=>s+l.dur,0);
  $("#print").innerHTML=`<h1>Lennupäevik · ${esc(S.profile.pilot||"")}</h1><p>${esc([S.profile.drone,S.profile.sn].filter(Boolean).join(" · "))} · lende ${S.log.length} · kokku ${fmtH(tot)} · prinditud ${new Date().toLocaleString("et-EE")}</p>
   <table><thead><tr><th>Nr</th><th>Kuupäev</th><th>Aeg</th><th>Kestus</th><th>Ala</th><th>Ülesanne</th><th>Piloot</th><th>Akud</th><th>Kõrgus</th><th>Ilm</th><th>Märkus</th></tr></thead><tbody>
   ${S.log.map(l=>`<tr><td>${l.n}</td><td>${new Date(l.start).toLocaleDateString("et-EE")}</td><td>${hhmm(l.start)}–${hhmm(l.start+l.dur*1000)}</td><td>${fmtT(l.dur)}</td><td>${esc(l.loc||"")}${l.lat?"<br><small>"+fmtN(+l.lat,4)+" N "+fmtN(+l.lon,4)+" E</small>":""}</td><td>${esc(l.goal||"")}</td><td>${esc(l.pilot||"")}</td><td>${esc(l.bats??"")}</td><td>${esc(l.alt??"")} m</td><td>${l.wx?esc([l.wx.w!=null?fmtN(l.wx.w)+"/"+fmtN(l.wx.g)+" m/s":"",l.wx.t!=null?fmtN(l.wx.t)+" °C":""].filter(Boolean).join(" ")):""}</td><td>${esc(l.note||"")}${l.forced?" [start lahtiste kontrollidega]":""}${l.inc?" [intsident]":""}</td></tr>`).join("")}</tbody></table>
   <p style="margin-top:24px">Allkiri: ______________________</p>`;
  document.body.classList.add("printing");setTimeout(()=>{try{print()}catch(e){toast("Printimine pole siin toetatud.")}setTimeout(()=>document.body.classList.remove("printing"),500)},50);
}

/* ---------- JUHEND ---------- */
function vHelp(){
  const q=norm(U.hq||"").split(/\s+/).filter(Boolean);
  const hit=t=>q.every(w=>norm(t).includes(w));
  const secs=HELP.map(([id,t,icn,grp,items])=>[id,t,icn,grp,items.filter(([a,b,src])=>!q.length||hit(t+" "+a+" "+b+" "+(src||"")))]).filter(x=>x[4].length);
  const groups=[...new Set(HELP.map(h=>h[3]))];
  return `<div class="pg">${pghd("Juhend","learn")}
  <label class="hsearch">${ic("search")}<input class="inp" id="hq" type="search" placeholder="Otsi: RTH, aku, NOTAM, A2, GPS…" value="${esc(U.hq||"")}" autocomplete="off" aria-label="Otsi juhendist"></label>
  ${!q.length?`<section class="panel">`+groups.map(g=>`<div class="hgrp"><span class="lbl">${esc(g)}</span><div class="hchips">${HELP.filter(h=>h[3]===g).map(([id,t,icn])=>`<a class="btn sm" href="#help" data-hjump="${id}">${ic(icn,"sm")}${esc(t)}</a>`).join("")}</div></div>`).join("")+`</section>`:""}
  ${secs.length?secs.map(([id,t,icn,grp,items],k)=>`${k===0||secs[k-1][3]!==grp?`<h2 class="hgh">${esc(grp)}</h2>`:""}<section class="panel" id="h-${id}"><h2>${ic(icn)}${esc(t)}</h2>${items.map(([a,b,src])=>`<details ${q.length?"open":""}><summary>${esc(a)}</summary><p>${esc(b).replace(/\n/g,"<br>")}</p>${src?`<p class="src">Allikas: ${esc(src)}</p>`:""}</details>`).join("")}</section>`).join("")
   :`<section class="panel"><div class="empty">${ic("search","xl")}<b>Ei leitud</b><span>Proovi teist sõna või vaata hädaolukordi SOS-nupu alt.</span></div></section>`}
  <p class="note">Juhend ei asenda määrusi, DJI kasutusjuhendit ega üksuse korda. Sisu on lähtekoodi järgi kontrollitud ${esc(fmtDay(APP_META.datasets.guide.claimedCheck))}. Selles versioonis ei ole seda uuesti kontrollitud.</p>
  </div>`;
}
/* ---------- SEADED ---------- */
function vSettings(){
  const L=S.limits;
  return `<div class="pg">${pghd("Seaded","settings")}
  <div class="grid2"><div class="stack">
   <section class="panel"><h2>${ic("team")}Piloot ja droon</h2><div class="fgrid">
    ${[["pilot","Piloot","nimi või isikukood asutuses"],["obs","Vaatleja (vaikimisi)","nimi"],["drone","Droon","Matrice 4T"],["sn","Seerianumber","drooni SN"]].map(([k,n,ph])=>`<label class="fld"><span>${n}</span><input class="inp" data-prof="${k}" value="${esc(S.profile[k])}" placeholder="${ph}"></label>`).join("")}</div>
    <p class="note">Need lähevad iga lennuga lennupäevikusse.</p></section>
   <section class="panel"><h2>${ic("sun")}Ekraan</h2><div class="fld"><span>Päeva- ja öörežiim</span><div class="seg">${[["auto","Automaatne"],["day","Päev"],["night","Öö"],["system","Telefoni järgi"]].map(([k,n])=>`<button data-setmode="${k}" aria-pressed="${(S.mode||"auto")===k}">${n}</button>`).join("")}</div></div>
    <p class="note">Praegu: ${modeNow()==="day"?"päev":"öö"}${S.modeOv&&S.modeOv.until>now()&&(S.mode||"auto")==="auto"?" (käsitsi kuni "+hhmm(S.modeOv.until)+")":""} · ${esc(sunTxt())}. Automaatne režiim arvutab päikese aja telefonis plaani asukoha järgi. Päise päikese/kuu nupp vahetab režiimi kuni järgmise päikesetõusu või -loojanguni.</p>
    <div class="fld" style="margin-top:var(--s3)"><span>Automaatika (GPS, ilm, ilmapunktid)</span><div class="seg"><button data-a="auto" aria-pressed="${S.auto}">${S.auto?"Sees":"Väljas"}</button></div></div></section>
   <section class="panel" id="sysdata"><h2>${ic("layers")}Andmed ja süsteem</h2>${(()=>{const Y=sysState();return `<span class="lbl">Andmeallikad</span><ul class="axr">${srcRows(Y)}</ul><span class="lbl" style="display:block;margin-top:var(--s4)">Õhuruumi andmestiku kontroll</span>${verRows()}<span class="lbl" style="display:block;margin-top:var(--s4)">Süsteem</span><ul class="axr">${diagRows(Y)}</ul>${LEGEND}`})()}</section>
   <section class="panel"><h2>${ic("wx")}Operatiivpiirid</h2><div class="fgrid">
    ${[["opWind","Tuul (m/s)"],["gustDiff","Puhangute vahe (m/s)"],["batMin","Lennuaeg aku kohta (min)"],["wxMaxAgeH","Ilm aegub (h)"]].map(([k,n])=>`<label class="fld"><span>${n}</span><input class="inp" data-lim="${k}" type="number" value="${L[k]}"></label>`).join("")}</div>
    <p class="note">Näidisväärtused. Sea need oma üksuse korra järgi. Tootja piire muuta ei saa.</p></section>
  </div><div class="stack">
   <section class="panel"><h2>${ic("phone")}Ametlikud numbrid</h2><div class="list">${OFFICIAL.concat(ATS.map(a=>[a.n,a.tel,a.h?"Lahtiolek AIP järgi "+hm(a.h[0])+"–"+hm(a.h[1])+" kohaliku aja järgi":""])).map(([n,t,d])=>`<div class="li"><span><span class="t">${esc(n)}</span><br><span class="prov">${esc(t)}${d?" · "+esc(d):""}</span></span><a class="btn sm" href="${telHref(t)}">${ic("phone","sm")}Helista</a></div>`).join("")}</div><p class="note">${esc(OFFICIAL_SRC)}. Neid ei saa muuta.</p></section>
   <section class="panel"><h2>${ic("phone")}Oma kontaktid</h2><div class="list">${S.contacts.map((c,i)=>`<div class="li"><span><span class="t">${esc(c[0])}</span><br><span class="prov">${esc(c[1])}</span></span><div class="row"><a class="btn sm" href="tel:${esc(c[1].replace(/\s/g,""))}">${ic("phone","sm")}Helista</a>${i?`<button class="ib" data-a="delc" data-i="${i}" aria-label="Kustuta">${ic("trash","sm")}</button>`:""}</div></div>`).join("")}</div>
    <div class="fgrid" style="margin-top:var(--s3)"><input class="inp" id="cn" placeholder="Nimi (nt Pärnu AFIS)"><input class="inp" id="cp" placeholder="Number" inputmode="tel"></div>
    <button class="btn sm" data-a="addc" style="margin-top:var(--s2)">${ic("plus","sm")}Lisa kontakt</button>
    <p class="note">Lisa ainult kontrollitud numbrid oma üksuse korrast.</p></section>
   <section class="panel"><h2>${ic("chat")}Testimine</h2><p class="prov" style="margin:0 0 var(--s3)">Versioon ${esc(VERSION)} · ${esc(deviceInfo())}</p>
    <div class="row"><button class="btn primary" data-a="feedback">${ic("copy","sm")}Kopeeri tagasiside mall</button><button class="btn" data-a="intro">${ic("info","sm")}Tutvustus</button></div>
    <p class="note">Mall sisaldab versiooni ja seadme andmeid, mitte sinu asukohta ega lende. Kleebi see Signalisse.</p></section>
   <section class="panel"><h2>${ic("lock")}Turvalisus</h2><div class="list">
    ${[["Andmed","ainult selles seadmes, pilve ega kontot pole"],["Võrk","ainult Open-Meteo ilm; muud ühendused on keelatud (CSP)"],["Kolmandad osapooled","puuduvad: fonte, analüütikat ega jälgimist pole"],["Sisend","kõik väljad ja import kontrollitakse ja piiratakse"],["Salastatud teave","ÄRA SISESTA: rakendus ei ole akrediteeritud süsteem"]].map(([a,b])=>`<div class="li"><span class="t">${a}</span><span class="prov" style="grid-column:1/-1">${b}</span></div>`).join("")}</div>
    <p class="note">Põhimõtted: kaitse mitmes kihis, minimaalsed õigused, andmete minimeerimine. Rakendus ei ole sertifitseeritud ega akrediteeritud ega vasta tõendatult ühelegi ametlikule standardile. Kaitse seadet ennast: ekraanilukk ja kettakrüpteering.</p></section>
   <section class="panel"><h2>${ic("doc")}Andmed</h2><p class="mut" style="margin-top:0">Kõik andmed on ainult selles seadmes. Pilve ega kontot pole.</p>
    <div class="row"><button class="btn sm" data-a="export">${ic("down","sm")}Ekspordi JSON</button><button class="btn sm" data-a="import">${ic("up","sm")}Impordi</button><button class="btn sm" data-a="newflight">${ic("plus","sm")}Uus lend</button><button class="btn sm danger" data-a="wipe">${ic("trash","sm")}Kustuta kõik</button>${backupRaw()?`<button class="btn sm" data-a="backup">${ic("doc","sm")}Varukoopia</button>`:""}</div>
    <p class="prov" style="margin-top:var(--s3)">Eksport sisaldab plaani, päevikut, raporteid ja seadeid. Fotod jäävad ainult seadmesse. Import asendab kõik andmed pärast kinnitust.</p>
    <p class="prov" style="margin-top:var(--s3)">Versioon ${VERSION}</p></section>
  </div></div></div>`;
}

/* =====================================================================
   RENDER
   ===================================================================== */
const VIEWS={ready:vReady,plan:vPlan,wx:vWx,air:vAir,risk:vRisk,chk:vChk,flight:vFlight,log:vLog,inc:vInc,help:vHelp,settings:vSettings};
function render(keep){
  const md=modeNow();document.documentElement.dataset.theme="v12";document.documentElement.dataset.mode=md;
  document.querySelector('meta[name="theme-color"]').content=md==="day"?"#F4F6F8":"#0B1118";
  const m=$("#main"),st=m.scrollTop;
  header();nav();m.innerHTML=VIEWS[U.r]();
  if(keep)m.scrollTop=st;
  layer();
  const gs=GATES.map(x=>gates()[x.id].st).join(",");
  if(U.r==="ready"&&U.prevGates&&U.prevGates!==gs){const p=U.prevGates.split(","),G=gates();let k=0;GATES.forEach((x,i)=>{if(G[x.id].st==="ok"&&p[i]!=="ok")conduit(x.id,(k++)*180)})}
  U.prevGates=gs;fxTargets();save();if(typeof fxKick==="function")fxKick();hydratePh();
}
const LEGACY={after:"log",learn:"help"};
function go(r,opt={}){
  r=LEGACY[r]||r;if(!VIEWS[r])return;U.r=r;U.sheet=null;
  if(!opt.noRecent){S.recent=[r,...S.recent.filter(x=>x!==r)].slice(0,5)}
  try{history.replaceState(null,"","#"+r)}catch(e){}
  render();$("#main").scrollTop=0;$("#main").focus({preventScroll:true});
}
/* Üks aken korraga: alarm > leht (sheet) > käsupalett. Fookus liigub dialoogi ja tagasi. */
let _lastFocus=null,_lastSheet=null;
function parseCoords(t){
  t=String(t||"").trim();if(!t)return null;let m;
  const ok=(a,b)=>isFinite(a)&&isFinite(b)&&Math.abs(a)<=90&&Math.abs(b)<=180&&!(a===0&&b===0)?[a,b]:null;
  /* MGRS (nt 35V LE 53671 74397 või 35VLE5367174397) */
  if(/^\s*(?:MGRS[:\s]*)?\d{1,2}\s*[C-HJ-NP-X]\s*[A-HJ-NP-Z][A-HJ-NP-V]\s*\d/i.test(t)){const g=GEO.fromMGRS(t.replace(/^\s*MGRS[:\s]*/i,""));return g?ok(g[0],g[1]):null}
  /* L-EST97: kaks suurt arvu (X 6,3–6,7 mln = põhi, Y 0,3–0,8 mln = ida), järjekord ei ole oluline */
  {const B=[...t.matchAll(/(^|[^\d.,])(\d{6,7}(?:[.,]\d+)?)(?!\d)/g)].map(x=>parseFloat(x[2].replace(",",".")));
   if(B.length===2){const[x,y]=B[0]>B[1]?B:[B[1],B[0]];if(GEO.isLEST(x,y)){const g=GEO.fromLEST(x,y);return ok(g[0],g[1])}return null}}
  if((m=/(?:@|[?&](?:q|ll|query|sll|daddr|center)=)(-?\d{1,2}\.\d+)\s*,\s*(-?\d{1,3}\.\d+)/.exec(t)))return ok(+m[1],+m[2]);
  const neg=(i,s)=>/[SW]/i.test(s)?-i:i;
  const dms=[...t.matchAll(/(-?\d{1,3})\s*[°º:\s]\s*(\d{1,2})\s*['′’:\s]\s*(\d{1,2}(?:[.,]\d+)?)\s*(?:["″”]|'')?\s*([NSEW])?/gi)];
  if(dms.length===2&&/[°'′"″]/.test(t)){const v=dms.map(x=>neg(+x[1]+ +x[2]/60+ parseFloat(x[3].replace(",","."))/3600,x[4]||""));return ok(v[0],v[1])}
  const dm=[...t.matchAll(/(-?\d{1,3})\s*[°º]\s*(\d{1,2}(?:[.,]\d+)?)\s*['′’]?\s*([NSEW])?/gi)];
  if(dm.length===2&&!/["″]/.test(t)){const v=dm.map(x=>neg(+x[1]+parseFloat(x[2].replace(",","."))/60,x[3]||""));return ok(v[0],v[1])}
  const n=t.match(/-?\d{1,3}(?:[.,]\d+)?/g)||[];
  if(n.length===2)return ok(parseFloat(n[0].replace(",",".")),parseFloat(n[1].replace(",",".")));
  const f=n.map(x=>parseFloat(x.replace(",",".")));
  if(n.length===4&&f[1]<60&&f[3]<60)return ok(f[0]+Math.sign(f[0]||1)*f[1]/60,f[2]+Math.sign(f[2]||1)*f[3]/60);
  if(n.length===6&&f[1]<60&&f[2]<60&&f[4]<60&&f[5]<60)return ok(f[0]+f[1]/60+f[2]/3600,f[3]+f[4]/60+f[5]/3600);
  return null;
}
function deviceInfo(){const ua=navigator.userAgent;let os="";let m;
  if((m=/iPhone OS (\d+)[_.](\d+)/.exec(ua)))os="iPhone iOS "+m[1]+"."+m[2];else if((m=/iPad.*OS (\d+)[_.](\d+)/.exec(ua)))os="iPad iOS "+m[1]+"."+m[2];else if((m=/Android (\d+(?:\.\d+)?)/.exec(ua)))os="Android "+m[1];else if(/Mac OS X/.test(ua))os="Mac";else if(/Windows/.test(ua))os="Windows";else os="muu";
  const br=/CriOS|Chrome\//.test(ua)?"Chrome":/FxiOS|Firefox/.test(ua)?"Firefox":/EdgiOS|Edg\//.test(ua)?"Edge":/Safari/.test(ua)?"Safari":"brauser";
  return os+" · "+br+" · avaekraani äpp: "+(STANDALONE?"jah":"ei")+" · ekraan "+innerWidth+"×"+innerHeight}
function feedbackText(){return `M4T tagasiside · versioon ${VERSION}
Seade: ${deviceInfo()}
GPS: ${U.gpsOk||String(S.plan.locSrc).startsWith("GPS")?"töötas":U.gpsErr?"viga "+U.gpsErr.code:"ei proovitud"} · ilm: ${S.wx.src||"puudub"}${U.net===false?" (ühenduse viga)":""}
---
1. Mis töötas hästi:
2. Mis ei töötanud või oli segane (ekraan, samm):
3. Mida lisaksid või muudaksid:
4. Kas kasutaksid seda päris lennu eel? Miks?`}
function sosSheet(){
  const N=nearestATS(),own=S.contacts.filter(c=>String(c[1]).replace(/\s/g,"")!=="112"),L=hasLoc();
  const open=N?atsOpen(N.a):null;
  return `<span class="lbl" style="color:var(--stop-ink)">${ic("sos","sm")} Hädaolukord</span><h2>Mis juhtus?</h2>
   <div class="calls"><a class="btn danger big" href="tel:112">${ic("phone")}112 · Hädaabi</a>
    <a class="btn big" href="${telHref(OFFICIAL[1][1])}">${ic("phone")}<span>Lennujuht (EANS)<small>Droon kontrolli alt väljas · ${esc(OFFICIAL[1][1])}</small></span></a>
    ${N&&N.a.id!=="EETN"?`<a class="btn big" href="${telHref(N.a.tel)}">${ic("phone")}<span>Lähim: ${esc(N.a.n)}<small>${esc(N.a.tel)} · ${fmtKm(N.d)}${N.a.h?" · "+hm(N.a.h[0])+"–"+hm(N.a.h[1])+(open==null?"":open?" · praegu avatud":" · praegu suletud"):""}</small></span></a>`:""}</div>
   <p class="prov" style="margin:6px 0 0">Lennujuhile ütle: lennusuund, järelejäänud lennuaeg, maksimumkiirus 21 m/s.</p>
   <p class="prov" style="margin:4px 0 0">${esc(CONTACTS_NOTE)}</p>
   ${L?`<div class="li" style="margin-top:var(--s3)"><span><span class="t">Plaani asukoht</span><br><span class="mono">${fmtN(num(S.plan.lat),5)} N, ${fmtN(num(S.plan.lon),5)} E</span><br><span class="mono">MGRS ${esc(coordFmt(S.plan.lat,S.plan.lon).mgrs)}</span></span><button class="btn sm" data-a="copyloc">${ic("copy","sm")}Kopeeri</button></div>`:""}
   <div class="picks">${EMERG.map(e=>`<button data-a="em" data-k="${e[0]}">${ic(e[2])}${esc(e[1])}</button>`).join("")}</div>
   ${own.length?`<div class="list" style="margin-top:var(--s4)">${own.map(c=>`<div class="li"><span class="t">${esc(c[0])} · <span class="mono">${esc(c[1])}</span></span><a class="btn sm" href="${telHref(c[1])}">${ic("phone","sm")}Helista</a></div>`).join("")}</div>`:""}
   <details class="allats"><summary>Kõik lennuliiklusteenistused</summary><div class="list">${ATS.map(a=>`<div class="li"><span class="t">${esc(a.n)} · <span class="mono">${esc(a.tel)}</span></span><a class="btn sm" href="${telHref(a.tel)}">${ic("phone","sm")}Helista</a></div>`).join("")}</div><p class="note">${esc(OFFICIAL_SRC)}</p></details>
   <div class="acts"><button class="btn" data-a="close">Sulge</button></div>`;
}
function layer(){
  if(U.alarm)U.sheet=null;
  if((U.sheet||U.alarm)&&U.pal){U.pal=null;drawPal()}
  let h="";const s=U.sheet;
  if(s){let b="";
   if(s.k==="sos")b=sosSheet();
   else if(s.k==="em"){const e=EMERG.find(x=>x[0]===s.e);b=`<span class="lbl" style="color:var(--stop-ink)">${ic(e[2],"sm")} Hädaolukord</span><h2>${esc(e[1])}</h2>
     <ol class="steps">${e[3].map((q,i)=>`<li><b>${i+1}</b><div><strong>${STEP[i]}</strong><span>${esc(q)}</span></div></li>`).join("")}</ol>
     <p class="note">Üldine juhis lähtekoodi allikate põhjal (DJI M4 kasutusjuhend v1.2, eans.ee). Selles versioonis uuesti kontrollimata. Järgi oma üksuse korda ja DJI kasutusjuhendit.</p><div class="acts"><button class="btn" data-a="sos">${ic("back","sm")}Teised olukorrad</button><button class="btn" data-a="close">Sulge</button></div>`}
   else if(s.k==="start"){const G=gates(),v=verdict(G),A=APP_META.datasets.airspace,ds=dsAir();
     b=v.k==="caution"?`<span class="lbl">Stardi kinnitus</span><h2>Kontrollnimekiri läbitud · õhuruumi andmestik kontrollimata</h2>
     <p class="mut">Rakenduse õhuruumi alad (${esc(A.ref)}, kehtib alates ${esc(fmtDay(A.effective))}) ei ole ametlikult kontrollitud${ds.behind?". Pärast seda on alanud "+ds.behind+" uut AIRAC-tsüklit":""}. Rakendus ei anna lennuluba.</p>
     <ol class="steps">${["Vaata lennuala EANS Droonikaardilt (alad, ajutised piirangud).","Kontrolli kehtivaid NOTAM-e lennuala ja -aja kohta.","Vajadusel küsi luba või teavita lennuliiklusteenistust.","Otsuse lennata teeb piloot."].map((t,i)=>`<li><b>${i+1}</b><div><span>${esc(t)}</span></div></li>`).join("")}</ol>
     <div class="acts"><button class="btn primary" data-a="close">Tagasi</button><a class="btn" href="https://utm.eans.ee/" target="_blank" rel="noopener">Droonikaart ${ic("chev","sm")}</a><button class="btn" data-a="startok">Kontrollisin ametlikud allikad · edasi</button></div>`
     :`<span class="lbl">Stardi kinnitus</span><h2>${v.k==="stop"?"Vähemalt üks kontroll ei sobi":"Mõni kontroll on pooleli"}</h2>
     <p class="mut">${v.k==="stop"?"Sel kujul ei peaks lendama. Kui siiski alustad, märgitakse päevikusse, et start toimus lahtiste kontrollidega.":"Alustada saab, aga päevikusse märgitakse, et start toimus lahtiste kontrollidega."}</p>
     <div class="list">${GATES.filter(x=>G[x.id].st!=="ok").map(x=>`<div class="li"><span class="t">${x.nr} ${x.n} — ${esc(G[x.id].sum)}</span>${chip(G[x.id].st)}</div>`).join("")}</div>
     <div class="acts"><button class="btn primary" data-a="close">Tagasi kontrollima</button><button class="btn" data-a="startok">Alusta teadlikult</button></div>`}
   else if(s.k==="intro")b=`<span class="lbl">${ic("hex","sm")} Testversioon ${esc(VERSION)}</span><h2>Tere tulemast testima</h2>
     <p class="mut">MATRiCE 4T on droonilennu eelkontrolli ja lennupäeviku tugirakendus. See ei asenda DJI pulti, EANS Droonikaarti ega üksuse korda.</p>
     <ol class="steps">${["Plaan: asukoht (GPS, koordinaadid, MGRS, L-EST97 või salvestatud koht), mall, kõrgus ja raadius.","Valmidus: nupp „Järgmine samm“ viib läbi ilma, õhuruumi, riskide ja kontroll-lehe. Hall tähendab „kontrollimata“, mitte „korras“.","Lend: lennuaeg ja märked. Pärast lendu salvestub kõik päevikusse.","Punane SOS-nupp ülal paremal: hädaolukorra juhised ja ametlikud numbrid."].map((t,i)=>`<li><b>${i+1}</b><div><span>${esc(t)}</span></div></li>`).join("")}</ol>
     <p class="note">Andmed jäävad ainult sinu telefoni. Ära sisesta salastatud teavet. Tagasiside: Seaded → Testimine → Kopeeri tagasiside mall.</p>
     <div class="acts"><button class="btn primary" data-a="introok">${ic("check","sm")}Alusta</button><button class="btn" data-a="feedback">${ic("copy","sm")}Kopeeri tagasiside mall</button></div>`;
   else if(s.k==="gpshelp")b=`<span class="lbl">${ic("gps","sm")} Asukoht</span><h2>GPS ei anna asukohta</h2>
     <p class="mut">${IOSAPP?"iOS 26 avaekraani veebiäpp saab sageli asukoha keelu, kuigi Safaris töötab. See on Apple'i viga.":"Brauser keelas asukoha või ei leidnud signaali."}</p>
     <ol class="steps">${(IOSAPP?["Kleebi koordinaadid allolevale väljale. Sobib Apple Mapsi või Google Mapsi link, kraadid või DJI puldi koordinaadid.","Või ava see leht Safaris: seal GPS töötab. Lisa leht avaekraanile uuesti ja lülita Ava veebirakendusena (Open as Web App) välja.","Ajutine lahendus: Seaded → Üldine → Kanna üle või lähtesta iPhone → Lähtesta → Lähtesta asukoht ja privaatsus. See lähtestab kõigi rakenduste asukohaload."]
       :["Luba asukoht brauseri saidi seadetes.","iPhone Safari: Seaded → Privaatsus ja turvalisus → Asukohateenused → Safari veebisaidid → Rakenduse kasutamisel.","Mine lagedale ja proovi uuesti või kleebi koordinaadid."]).map((t,i)=>`<li><b>${i+1}</b><div><span>${esc(t)}</span></div></li>`).join("")}</ol>
     <div class="paste"><label class="fld span"><span>Koordinaadid või kaardilink</span><input class="inp" id="cpaste2" placeholder="58.3859, 24.4971" autocomplete="off"></label><button class="btn primary" data-a="coordok">${ic("check","sm")}Kasuta</button></div>
     <div class="acts">${IOSAPP?`<a class="btn" href="${esc(location.href.split("#")[0])}#plan" target="_blank" rel="noopener">${ic("up","sm")}Ava Safaris</a>`:""}<button class="btn" data-a="gpsfix">${ic("gps","sm")}Proovi uuesti</button><button class="btn" data-a="close">Sulge</button></div>`;
   else if(s.k==="stop")b=`<span class="lbl">Lõpeta lend</span><h2>Droon on maandunud?</h2><p class="mut">Lennuaeg ${fmtT(curEl())}. Lend salvestub päevikusse.</p>
     <div class="fgrid" style="margin-top:var(--s3)"><label class="fld"><span>Kasutatud akusid</span><input class="inp" id="sbats" type="number" min="0" max="20" value="${Math.max(1,Math.ceil(curEl()/batLimit().sec))}" inputmode="numeric"></label><label class="fld"><span>Vaatleja</span><input class="inp" id="sobs" value="${esc(S.profile.obs)}" placeholder="nimi"></label>
      <label class="fld span"><span>Märkus</span><input class="inp" id="snote" placeholder="nt tuul tugevnes, leid kell 14:20"></label></div>
     <div class="acts"><button class="btn danger" data-a="stopok">${ic("stop","sm")}Jah, lõpeta ja salvesta</button><button class="btn" data-a="close">Ei, lend jätkub</button></div>`;
   else if(s.k==="mark"){const m=s.m;b=`<span class="lbl">${ic(MARK[m.k][1],"sm")} Märge · ${hhmm(m.t)}</span><h2>${MARK[m.k][0]}</h2>
     <p class="prov">${m.lat!=null?"Telefoni asukoht "+fmtN(m.lat,5)+" N, "+fmtN(m.lon,5)+" E":"Telefoni asukohta ei saadud"}</p>
     <label class="fld span" style="margin-top:var(--s3)"><span>Märkus</span><textarea class="inp" id="mnote" placeholder="Mida nägid, sihtmärgi koordinaadid puldist">${esc(m.note||"")}</textarea></label>
     <div style="margin-top:var(--s3)">${phGrid(m.ph,"mark")}</div>
     <div class="acts"><button class="btn primary" data-a="marksave">${ic("check","sm")}Salvesta märge</button><button class="btn" data-a="markcancel">Tühista</button></div>`}
   else if(s.k==="menu")b=`<h2>Menüü</h2><div class="mnu">${[["help","Juhend","learn"],["settings","Seaded","settings"],["inc","Intsidendid","doc"],["wx","Ilm","wx"],["air","Õhuruum","air"],["risk","Riskid","risk"],["chk","Kontroll-leht","chk"]].map(([r,n,i])=>`<button class="mnb" ${r==="inc"?'data-a="navinc"':`data-go="${r}"`}>${ic(i)}<span>${n}</span>${ic("chev","sm")}</button>`).join("")}
     <button class="mnb" data-a="pal">${ic("search")}<span>Otsing ja käsud</span>${ic("chev","sm")}</button><button class="mnb" data-a="mode">${ic(modeNow()==="day"?"moon":"sun")}<span>${modeNow()==="day"?"Öörežiim":"Päevarežiim"}</span></button></div><div class="acts"><button class="btn" data-a="close">Sulge</button></div>`;
   else if(s.k==="confirm")b=`<h2>${esc(s.t)}</h2><p class="mut">${esc(s.d)}</p><div class="acts"><button class="btn danger" data-a="confirmok">${esc(s.ok)}</button><button class="btn" data-a="close">Tühista</button></div>`;
   else if(s.k==="text")b=`<h2>${esc(s.t)}</h2><textarea class="inp" id="tx" style="min-height:220px;font-family:var(--font-mono);font-size:12px" ${s.ro?"readonly":""}>${esc(s.v||"")}</textarea>
     <div class="acts">${s.dl?`<button class="btn primary" data-a="dl">${ic("down","sm")}Laadi alla</button>`:""}${s.ro?`<button class="btn ${s.dl?"":"primary"}" data-a="copytx">${ic("copy","sm")}Kopeeri</button>`:`<button class="btn primary" data-a="importok">${ic("up","sm")}Impordi</button>`}<button class="btn" data-a="close">Sulge</button></div>`;
   h+=`<div class="veil" data-a="veil"><div class="sheet" role="dialog" aria-modal="true" aria-label="${esc(s.t||({sos:"Hädaolukord",em:"Hädaolukorra juhis",start:"Stardi kinnitus",stop:"Lõpeta lend",menu:"Menüü",mark:"Märge",gpshelp:"Asukoht",intro:"Tere tulemast"})[s.k]||"Dialoog")}">${b}</div></div>`}
  if(U.alarm)h+=`<div class="alarm" role="alertdialog" aria-modal="true" aria-label="Plaanitud lennuaeg täis">${ic("bat","xl")}<span class="mono">PLAANITUD AKU AEG TÄIS</span><h2>Kontrolli<br>puldist akut</h2><p style="margin:0;max-width:30ch">See on meeldetuletus. Tegelik aku tase on puldis.</p><button class="btn" data-a="alarmok">Selge</button><button class="btn" data-a="alarmsos" style="background:transparent;color:inherit;border:2px solid currentColor">${ic("sos","sm")}Hädaolukord</button></div>`;
  const opened=(s||U.alarm)&&_lastSheet!==(s||"alarm");
  if(opened&&!_lastSheet)_lastFocus=document.activeElement;
  $("#layer").innerHTML=h;if(s&&s.k==="mark")hydratePh();
  document.querySelectorAll("#main,#nav,#hd,#aux").forEach(el=>{if(s||U.alarm)el.setAttribute("inert","");else el.removeAttribute("inert")});
  if(opened){const f=$("#layer .sheet button, #layer .sheet textarea, #layer .alarm button");f&&f.focus()}
  if(!s&&!U.alarm&&_lastSheet&&_lastFocus&&document.contains(_lastFocus))_lastFocus.focus();
  _lastSheet=s||(U.alarm?"alarm":null);
}
/* teade on eraldi kihis: ei joonista dialoogi üle ega kustuta sisestatud teksti */
let tt;function toast(m,ms){U.toast=m;drawToast();clearTimeout(tt);tt=setTimeout(()=>{U.toast=null;drawToast()},ms||3000)}
function drawToast(){let t=$("#toasth");if(!t){t=document.createElement("div");t.id="toasth";document.body.appendChild(t)}t.innerHTML=U.toast?`<div class="toast" role="status">${esc(U.toast)}</div>`:""}
async function copy(t,ok){try{await navigator.clipboard.writeText(t);toast(ok||"Kopeeritud")}catch(e){U.sheet={k:"text",t:"Kopeeri käsitsi",v:t,ro:true};layer()}}

/* =====================================================================
   TEGEVUSED
   ===================================================================== */
function planSummary(){const P=S.plan,G=gates(),v=verdict(G);
  return `OPERATSIOONI KOKKUVÕTE · lend nr ${S.flight.n}\n${P.name||"—"} · ${P.goal||"—"} · ${P.date} ${P.time||""} ${tzAbbr(Date.parse(P.date+"T12:00"))}\nAsukoht: ${hasLoc()?fmtN(num(P.lat),4)+" N, "+fmtN(num(P.lon),4)+" E · MGRS "+coordFmt(P.lat,P.lon).mgrs:"puudub"}\nKõrgus ${P.alt} m · raadius ${P.radius} m · kestus ${P.dur} min · akud ${P.bats} · RTH ≥ ${rthMin()} m\n${OPCAT[P.cat]||"—"} · ${OPLOS[P.los]||"—"}${(P.ex||[]).length?"\nHarjutused: "+P.ex.map(k=>(EXER.find(e=>e[0]===k)||[,k])[1]).join(", "):""}\n\nOtsus: ${v.h.join(" ").toUpperCase()} — ${v.s}\n`+GATES.map(x=>`${x.nr} ${x.n}: ${SW[G[x.id].st]} · ${G[x.id].sum}`).join("\n")+`\n\nAbivahend. Ei asenda ametlikke allikaid ega asutuse korda.`}
/* Open-Meteo: saadetakse ainult ümardatud koordinaadid (2 komakohta ≈ 1 km). Prognoositund peab vastama plaani ajale. */
async function omFetch(silent){
  if(!hasLoc()||U.wxBusy)return;U.wxBusy=true;U.wxErr=null;if(!silent)render(true);
  const lat=num(S.plan.lat),lon=num(S.plan.lon),qla=lat.toFixed(2),qlo=lon.toFixed(2);
  try{
    const u=`https://api.open-meteo.com/v1/forecast?latitude=${qla}&longitude=${qlo}&hourly=temperature_2m,relative_humidity_2m,precipitation,weather_code,visibility,wind_speed_10m,wind_gusts_10m,wind_direction_10m,wind_speed_80m,wind_speed_120m&wind_speed_unit=ms&forecast_days=7&timezone=auto`;
    const ctl=new AbortController(),to=setTimeout(()=>ctl.abort(),12000);
    const r=await fetch(u,{credentials:"omit",cache:"no-store",referrerPolicy:"no-referrer",signal:ctl.signal});clearTimeout(to);
    if(!r.ok){let why="HTTP "+r.status;try{const ej=await r.json();if(ej&&ej.reason)why=String(ej.reason).slice(0,120)}catch(_){}const er=new Error(why);er.code=r.status;throw er}if(!/json/.test(r.headers.get("content-type")||""))throw new Error("type");const j=await r.json(),H=j&&j.hourly;
    const okArr=k=>Array.isArray(H&&H[k])&&H[k].length===H.time.length;if(!H||!Array.isArray(H.time)||!H.time.length||H.time.length>400||!H.time.every(x=>typeof x==="string"&&/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(x))||!["temperature_2m","wind_speed_10m","wind_gusts_10m","wind_direction_10m","weather_code","visibility"].every(okArr))throw new Error("shape");
    const target=planHour(),t=now();
    let i=target?H.time.indexOf(target):-1;
    Object.keys(S.wx.f).forEach(k=>{if(String(S.wx.f[k].src).startsWith("Open-Meteo"))delete S.wx.f[k]});
    S.wx.src="Open-Meteo";S.wx.at=t;S.wx.confirmed=0;S.wx.lat=+qla;S.wx.lon=+qlo;U.net=true;
    if(target&&i<0){S.wx.nocov=true;S.wx.vt="";autoChk();ev("wx","prognoos ei kata plaanitud aega "+dtTxt(target),"warn");if(!silent)toast("Prognoos katab kuni "+dtTxt(H.time[H.time.length-1])+". Plaanitud aeg jääb välja.",6000);U.wxBusy=false;render(true);return}
    if(i<0){const off=isFinite(j.utc_offset_seconds)?j.utc_offset_seconds:-new Date().getTimezoneOffset()*60;const key=new Date(t+off*1000).toISOString().slice(0,13);i=H.time.findIndex(x=>x.slice(0,13)>=key);if(i<0)throw new Error("shape")}
    S.wx.nocov=false;S.wx.vt=H.time[i];
    const wc=H.weather_code[i],src="Open-Meteo "+dtTxt(H.time[i]);
    const LIM={w:[0,80],g:[0,100],dir:[0,360],t:[-60,60],vis:[0,100],w80:[0,100],w120:[0,100],rh:[0,100]};const put=(k,v)=>{if(v==null||v==="")return;if(LIM[k]){const n=parseFloat(v);if(!isFinite(n)||n<LIM[k][0]||n>LIM[k][1])return}S.wx.f[k]={v:String(v),src,at:t}};
    const fx=v=>typeof v==="number"&&isFinite(v)?v.toFixed(1):null;
    put("w",fx(H.wind_speed_10m[i]));put("g",fx(H.wind_gusts_10m[i]));put("dir",typeof H.wind_direction_10m[i]==="number"?H.wind_direction_10m[i]:null);put("t",fx(H.temperature_2m[i]));
    if(typeof H.visibility[i]==="number")put("vis",(H.visibility[i]/1000).toFixed(1));
    /* valikulised väljad: kui vastuses puuduvad, jäävad tühjaks (ei ole põhiväljad) */
    const opt=k=>okArr(k)&&typeof H[k][i]==="number"?H[k][i]:null;
    put("w80",fx(opt("wind_speed_80m")));put("w120",fx(opt("wind_speed_120m")));{const rh=opt("relative_humidity_2m");put("rh",rh==null?null:Math.round(rh))}
    if(typeof wc==="number"){put("p",wc>=71&&wc<=77||wc===85||wc===86?"snow":wc>=61&&wc<=67||wc>=80&&wc<=82?"rain":wc>=51&&wc<=57?"drizzle":"none");put("th",wc>=95?"yes":"no")}
    autoChk();ev("wx","prognoos laaditud · Open-Meteo "+dtTxt(H.time[i]),"ok");if(!silent)toast("Ilm laaditud: Open-Meteo, prognoos "+dtTxt(H.time[i]));
  }catch(e){U.net=false;const m=!navigator.onLine?"võrguühendus puudub":e.name==="AbortError"?"ei vastanud 12 s jooksul":e.code===429||/limit/i.test(e.message)?"päringulimiit täis, proovi hiljem":e.code?"viga "+e.code:e.message==="shape"||e.message==="type"||e.name==="SyntaxError"?"vastus oli vigane":"ei vastanud";
    U.wxErr={m,t:now()};ev("wx","Open-Meteo: "+m,"warn");if(!silent)toast("Open-Meteo: "+m+". Varasemad andmed jäävad alles koos vanusega. Sisesta väärtused vajadusel käsitsi.",6000)}
  U.wxBusy=false;render(true);
}
/* iOS avaekraani veebiäpp: asukohta küsitakse ainult nupuvajutusega (iOS 26 viga, Apple Developer Forums 804381) */
const IOS=/iP(hone|ad|od)/.test(navigator.userAgent)||(navigator.platform==="MacIntel"&&navigator.maxTouchPoints>1);
const STANDALONE=(()=>{try{return matchMedia("(display-mode: standalone)").matches||navigator.standalone===true}catch(e){return false}})();
const IOSAPP=IOS&&STANDALONE;
function gpsFix(silent,retry){
  if(!navigator.geolocation){if(!silent)toast("Selles keskkonnas GPS puudub. Sisesta koordinaadid käsitsi.");return}
  navigator.geolocation.getCurrentPosition(p=>{S.plan.lat=p.coords.latitude.toFixed(5);S.plan.lon=p.coords.longitude.toFixed(5);S.plan.locSrc="GPS ±"+Math.round(p.coords.accuracy)+" m";S.plan.locAt=now();
    U.gpsOk=true;U.gpsErr=null;U.gpsDenied=false;if(!S.plan.name)S.plan.name="GPS-asukoht";if(!silent||!U.gpsLogged){ev("gps","fix "+fmtN(p.coords.latitude,4)+" N · "+fmtN(p.coords.longitude,4)+" E · ±"+Math.round(p.coords.accuracy)+" m","ok");U.gpsLogged=true}render(true);if(S.auto)autoRun()},
   err=>{
    U.gpsErr={code:err?err.code:0,t:now()};
    if(err&&err.code===1){U.gpsDenied=true;if(!silent&&IOSAPP){U.sheet={k:"gpshelp"};layer();ev("gps","asukoht keelatud (iOS veebiäpp)","warn");render(true);return}const ios=IOS;
      const m=ios?"Asukoht on keelatud. iPhone: Seaded → Privaatsus ja turvalisus → Asukohateenused → Safari veebisaidid → „Rakenduse kasutamisel“. Siis Safaris aA → Veebisaidi seaded → Asukoht → Luba.":"Asukoht on keelatud. Luba see brauseri saidi seadetes või sisesta koordinaadid käsitsi.";
      if(!silent||!U.gpsHint){U.gpsHint=true;ev("gps","asukoht keelatud","warn");toast(m,9000)}return}
    if(!retry){gpsFix(silent,true);return}
    U.gpsDenied=true;render(true);ev("gps",err&&err.code===3?"GPS ei leidnud asukohta õigel ajal":"GPS-signaal puudub","warn");if(!silent)toast("GPS ei leidnud asukohta. Mine lagedale või sisesta koordinaadid käsitsi.")
   },retry?{enableHighAccuracy:false,timeout:20000,maximumAge:300000}:{enableHighAccuracy:true,timeout:12000,maximumAge:60000});
}
/* ---------- AUTOMAATIKA: GPS → ilm → ilmapunktid; kõik on nähtav ja käsitsi ülekirjutatav ---------- */
function autoChk(){
  const e=wxEval(),M=S.chkM||(S.chkM={}),set=(k,v)=>{if(M[k])return;if(v==null)delete S.chk[k];else S.chk[k]=v;S.chkT=S.chkT||{};S.chkT[k]=now()};
  set("wind",e.w==null||e.g==null?null:(e.w>=2||e.g>=2)?"bad":"ok");
  set("precip",e.p==null?null:e.p>0?"bad":"ok");
  set("vis",e.vis==null?null:e.vis>=2?"bad":"ok");
  set("tempc",e.t==null?null:e.t>=3?"bad":"ok");
}
/* vana plaaniaeg (eilne või üle tunni möödas) viiakse tänasele: muidu ilm ja hooajalised alad oleksid vale päeva kohta */
function planRoll(){
  if(S.flight.run)return false;const t=Date.parse(S.plan.date+"T"+(/^\d{2}:\d{2}$/.test(S.plan.time)?S.plan.time:"00:00"));
  if(!isNaN(t)&&t>=now()-60*60000)return false;
  const nd=S.plan.date!==localDate();S.plan.date=localDate();S.plan.time=hhmm(now());_ACk="";S.wx.confirmed=0;if(nd)ev("sys","plaan viidi tänasele kuupäevale","ok");return true}
function autoRun(){
  if(planRoll())render(true);
  if(!S.auto||S.flight.run&&false)return;
  const gpsOwned=!hasLoc()||String(S.plan.locSrc).startsWith("GPS");
  if(gpsOwned&&!U.gpsDenied&&(!IOSAPP||U.gpsOk)&&(!hasLoc()||now()-S.plan.locAt>10*60000)){gpsFix(true);if(!hasLoc())return}
  const lk=wxLink();if(hasLoc()&&U.net!==false&&(!S.wx.at||now()-S.wx.at>30*60000||lk.far||lk.tmis&&!lk.nocov||S.wx.src!=="Open-Meteo"&&!Object.keys(S.wx.f).length)){omFetch(true).then(()=>render(true))}
  if(!S.plan.time){const d=new Date();S.plan.time=String(d.getHours()).padStart(2,"0")+":"+String(d.getMinutes()).padStart(2,"0")}
}
setInterval(()=>{if(document.visibilityState==="visible"){if(U.net===false&&Math.random()<.2)U.net=undefined;autoRun()}},60000);
document.addEventListener("visibilitychange",()=>{if(document.visibilityState==="visible")autoRun()});
function startFlight(forced){
  const v=verdict(),G=gates();S.flight.forced=!!forced;S.flight.g0=Object.fromEntries(GATES.map(x=>[x.id,G[x.id].st]));
  if(forced)ev("sys","start lahtiste kontrollidega: "+v.s,"warn");else if(v.k==="caution")ev("air","piloot kinnitas ametliku kontrolli · andmestik kontrollimata","warn");
  U.sheet=null;go("flight");
}
function applyTpl(k){const tp=TPL.find(x=>x[0]===k);if(!tp)return;Object.assign(S.plan,tp[3],{tpl:tp[0]});
  if(k==="train"){if(!(S.plan.ex||[]).length)S.plan.ex=EX_DEF.slice();if(S.plan.los==="bvlos")S.plan.los="vlos"}else S.plan.ex=[];
  ev("sys","mall: "+tp[1].toLowerCase(),"ok")}
function newFlight(){S.flight={n:S.flight.n+1,run:false,start:0,acc:0,w1:false,w2:false,marks:[],ex:{}};S.chk={};S.chkT={};S.chkM={};autoChk();S.wx.confirmed=0;S.air.confirmed=0;S.risk.confirmed=0;ev("sys","lend nr "+S.flight.n+" loodud · nimekiri tühi","ok")}

document.addEventListener("click",e=>{
  const g=e.target.closest("[data-go]");if(g){go(g.dataset.go);return}
  const t=e.target.closest("[data-setmode]");if(t){S.mode=t.dataset.setmode;S.modeOv=null;render(true);return}
  const ck=e.target.closest("[data-ck]");if(ck){const k=ck.dataset.ck,v=ck.dataset.v;S.chkM=S.chkM||{};S.chkM[k]=true;S.chk[k]=S.chk[k]===v?undefined:v;if(S.chk[k]===undefined)delete S.chk[k];S.chkT=S.chkT||{};S.chkT[k]=now();
    const G=gates().chk;if(v==="bad"&&S.chk[k])ev("chk","probleem: "+CHECK.flatMap(x=>x.items).find(i=>i[0]===k)[1].toLowerCase(),"stop");if(G.st==="ok")ev("chk","kontroll-leht täis","ok");render(true);return}
  const ai=e.target.closest("[data-air]");if(ai){const k=ai.dataset.air,i=+ai.dataset.i;S.air.a[k]=S.air.a[k]===i?undefined:i;if(S.air.a[k]===undefined)delete S.air.a[k];S.air.confirmed=0;render(true);return}
  const rk=e.target.closest("[data-risk]");if(rk){const k=rk.dataset.risk,i=+rk.dataset.i;S.risk.l[k]=i;S.risk.confirmed=0;render(true);return}
  const lp=e.target.closest("[data-lpost]");if(lp){const l=S.log.find(x=>x.id===lp.dataset.id);if(l){l.post=l.post||{};const k=lp.dataset.lpost;if(l.post[k])delete l.post[k];else l.post[k]=true;render(true)}return}
  const lo=e.target.closest("[data-lopen]");if(lo){const id=lo.dataset.lopen;U.lopen=(U.lopen||(S.log[0]&&S.log[0].id))===id?"-":id;render(true);return}
  const lf=e.target.closest("[data-lf]");if(lf){U.lf=lf.dataset.lf;render(true);return}
  const ze=e.target.closest("[data-zext]");if(ze){U.zExt=+ze.dataset.zext;render(true);return}
  const zs=e.target.closest("[data-zsel]");if(zs){U.zSel=U.zSel===zs.dataset.zsel?null:zs.dataset.zsel;render(true);return}
  const hj=e.target.closest("[data-hjump]");if(hj){e.preventDefault();const el=document.getElementById("h-"+hj.dataset.hjump);el&&el.scrollIntoView({behavior:RM.matches?"auto":"smooth",block:"start"});return}
  const a=e.target.closest("[data-a]");if(!a)return;const act=a.dataset.a;
  if(act==="veil"&&e.target!==a)return;
  switch(act){
   case "pal":openPal();break;
   case "sos":U.sheet={k:"sos"};layer();break;
   case "em":U.sheet={k:"em",e:a.dataset.k};layer();break;
   case "close":case "veil":U.sheet=null;layer();break;
   case "start":requestStart();break;
   case "startok":startFlight(verdict().k!=="caution");break;
   case "run":wakeOn();Object.assign(S.flight,{run:true,start:now(),w1:false,w2:false});if(!S.flight.g0){const G=gates();S.flight.g0=Object.fromEntries(GATES.map(x=>[x.id,G[x.id].st]))}ev("sys","lend nr "+S.flight.n+" algas","ok");render(true);break;
   case "stop":U.sheet={k:"stop"};layer();break;
   case "stopok":{wakeOff();const d=curEl(),G=gates(),ac=airCheck(),hd=airHeadline(ac),st=S.flight.start-S.flight.acc*1000,P=S.plan,W=S.wx.f;
     const L={id:"L"+Math.round(st).toString(36),n:S.flight.n,start:st,dur:Math.round(d),loc:P.name,goal:P.goal,pilot:S.profile.pilot,obs:str($("#sobs")?.value||"",60),drone:S.profile.drone,sn:S.profile.sn,
      bats:Math.round(clampN($("#sbats")?.value,0,20,1)),lat:P.lat,lon:P.lon,alt:num(P.alt),radius:num(P.radius),wx:{w:num(W.w?.v),g:num(W.g?.v),t:num(W.t?.v)},
      zone:ac?(ac.top?ac.top.z.id+" "+ac.top.z.n:hd.h):"",gates:Object.fromEntries(GATES.map(x=>[x.id,S.flight.g0?.[x.id]||G[x.id].st])),forced:!!S.flight.forced,marks:S.flight.marks||[],note:str($("#snote")?.value||"",4000),post:{},inc:"",
      cat:P.cat||"",los:P.los||"",tpl:P.tpl||"",ex:Object.fromEntries(Object.entries(S.flight.ex||{}).filter(([k])=>(P.ex||[]).includes(k)))};
     for(const k of P.ex||[])if(!L.ex[k])L.ex[k]="skip";
     if(L.obs)S.profile.obs=L.obs;S.log.unshift(L);ev("sys","lend nr "+L.n+" lõppes · "+fmtT(d),"ok");
     newFlight();U.sheet=null;U.lopen=L.id;go("log");toast("Lend nr "+L.n+" salvestatud päevikusse ("+fmtT(d)+"). Tee järelkontroll.");break}
   case "mark":{const k=a.dataset.k,m={t:now(),k,note:"",lat:null,lon:null,ph:[]};U.sheet={k:"mark",m};layer();
     if(navigator.geolocation)navigator.geolocation.getCurrentPosition(p=>{if(U.sheet&&U.sheet.m===m){m.lat=+p.coords.latitude.toFixed(6);m.lon=+p.coords.longitude.toFixed(6);const v=$("#mnote")?.value;layer();if(v!=null&&$("#mnote"))$("#mnote").value=v}},()=>{},{enableHighAccuracy:true,timeout:8000,maximumAge:30000});break}
   case "marksave":{const m=U.sheet.m;m.note=str($("#mnote")?.value||"",1000);S.flight.marks=S.flight.marks||[];S.flight.marks.push(m);ev("mrk",MARK[m.k][0].toLowerCase()+(m.note?": "+m.note.slice(0,40):""),"ok");U.sheet=null;render(true);toast("Märge salvestatud");break}
   case "markcancel":{const m=U.sheet.m;(m.ph||[]).forEach(id=>PH.del(id).catch(()=>{}));U.sheet=null;layer();break}
   case "phdel":{const o=a.dataset.o,i=+a.dataset.i,arr=o==="mark"?U.sheet.m.ph:((S.incs||[]).find(x=>x.id===U.inc)||{}).ph;if(arr){const id=arr.splice(i,1)[0];PH.del(id).catch(()=>{});if(PHU[id]){URL.revokeObjectURL(PHU[id]);delete PHU[id]}save();if(o==="mark")layer();else render(true)}break}
   case "logcsv":copy(logCsv(),"Päevik kopeeritud (CSV, eraldaja ;)");break;
   case "logprint":logPrint();break;
   case "incnew":{const l=S.log.find(x=>x.id===a.dataset.id);const x={id:"I"+now().toString(36),t:now(),log:l?l.id:"",n:l?l.n:null,phase:"",what:"",cause:"",act:"",cons:"",told:"",ph:[]};S.incs=S.incs||[];S.incs.unshift(x);if(l)l.inc=x.id;ev("sys","intsidendi raport alustatud"+(l?" · lend nr "+l.n:""),"warn");U.inc=x.id;go("inc");break}
   case "incopen":U.inc=a.dataset.id;go("inc");break;
   case "navinc":U.lf="inc";U.lq="";go("log");break;
   case "menu":U.sheet={k:"menu"};layer();break;
   case "mode":{const nx=modeNow()==="day"?"night":"day";if(S.mode==="day"||S.mode==="night")S.mode=nx;else if((S.mode||"auto")==="system"){S.mode=nx}else S.modeOv={m:nx,until:nextSunEdge()};U.sheet=null;render(true);break}
   case "ckgrp":{U.ckx=U.ckx||{};const gr=CHECK.find(x=>x.g===a.dataset.g),done=gr.items.every(i=>S.chk[i[0]]==="ok");U.ckx[a.dataset.g]=!(U.ckx[a.dataset.g]!==undefined?U.ckx[a.dataset.g]:!done);render(true);break}
   case "logopen":U.lopen=a.dataset.id;go("log");break;
   case "inccopy":{const x=S.incs.find(i=>i.id===U.inc);if(x)copy(incText(x),"Raport kopeeritud");break}
   case "incshare":{const x=S.incs.find(i=>i.id===U.inc);if(!x)break;(async()=>{const text=incText(x);let files=[];for(const [i,id] of (x.ph||[]).entries()){try{const b=await PH.get(id);if(b)files.push(new File([b],"intsident-"+(i+1)+".jpg",{type:"image/jpeg"}))}catch(e){}}
      try{if(navigator.share&&(!files.length||navigator.canShare&&navigator.canShare({files}))){await navigator.share(files.length?{title:"Drooni intsidendi raport",text,files}:{title:"Drooni intsidendi raport",text});ev("sys","intsidendi raport jagatud","ok")}else{copy(text,"Jagamine pole toetatud. Tekst kopeeritud, lisa fotod eraldi.")}}catch(e){if(e&&e.name!=="AbortError")copy(text,"Jagamine ebaõnnestus. Tekst kopeeritud.")}})();break}
   case "incdel":{const x=S.incs.find(i=>i.id===U.inc);if(!x)break;U.sheet={k:"confirm",t:"Kustuta raport?",d:"Raport ja selle fotod kustutatakse sellest seadmest.",ok:"Kustuta",fn:()=>{(x.ph||[]).forEach(id=>PH.del(id).catch(()=>{}));S.incs=S.incs.filter(i=>i!==x);S.log.forEach(l=>{if(l.inc===x.id)l.inc=""});U.r="log"}};layer();break}
   case "alarmok":U.alarm=false;layer();break;
   case "alarmsos":U.alarm=false;U.sheet={k:"sos"};layer();break;
   case "tpl":{applyTpl(a.dataset.k);render(true);break}
   case "exsel":{const k=a.dataset.k,x=new Set(S.plan.ex||[]);x.has(k)?x.delete(k):x.add(k);S.plan.ex=EXER.map(e=>e[0]).filter(e=>x.has(e));render(true);break}
   case "exdef":S.plan.ex=EX_DEF.slice();render(true);break;
   case "exnone":S.plan.ex=[];render(true);break;
   case "exr":{const k=a.dataset.k,v=a.dataset.v;S.flight.ex=S.flight.ex||{};S.flight.ex[k]=S.flight.ex[k]===v?undefined:v;if(!S.flight.ex[k])delete S.flight.ex[k];else ev("trn",(EXER.find(e=>e[0]===k)||[,""])[1].toLowerCase()+": "+EXR[v][0].toLowerCase(),EXR[v][1]==="ok"?"ok":"warn");render(true);break}
   case "place":{U.gpsErr=null;const la=inR(a.dataset.lat,-90,90),lo=inR(a.dataset.lon,-180,180);if(!la||!lo)break;S.plan.lat=(+la).toFixed(5);S.plan.lon=(+lo).toFixed(5);S.plan.name=str(a.dataset.n,80);S.plan.locSrc=str(a.dataset.src,40)||"koht";S.plan.locAt=now();_ACk="";
     ev("gps","asukoht: "+S.plan.name,"ok");render(true);if(S.auto)omFetch(true).then(()=>render(true));toast("Asukoht: "+S.plan.name);break}
   case "placesave":{if(!hasLoc())break;const n=str(S.plan.name||"",60)||"Koht "+((S.places||[]).length+1);S.places=S.places||[];
     const k=(+S.plan.lat).toFixed(4)+","+(+S.plan.lon).toFixed(4),i=S.places.findIndex(x=>(+x.lat).toFixed(4)+","+(+x.lon).toFixed(4)===k);
     if(i>=0){S.places[i].n=n;toast("Koht uuendatud: "+n)}else{if(S.places.length>=30){toast("Kuni 30 kohta. Kustuta mõni vana.");break}S.places.unshift({n,lat:String(S.plan.lat),lon:String(S.plan.lon)});toast("Koht salvestatud: "+n)}render(true);break}
   case "placedel":{const i=+a.dataset.i,x=(S.places||[])[i];if(!x)break;U.sheet={k:"confirm",t:"Kustuta koht?",d:x.n+" eemaldatakse salvestatud kohtadest. Päevikut see ei muuda.",ok:"Kustuta",fn:()=>{S.places.splice(i,1)}};layer();break}
   case "riskhint":{const h=RISK_HINT[S.plan.tpl]||{};let n=0;for(const[k,v]of Object.entries(h))if(S.risk.l[k]==null){S.risk.l[k]=v;n++}S.risk.confirmed=0;ev("rsk","malli soovitused ("+n+") · vaata üle","warn");render(true);toast(n?"Malli soovitused lisatud ("+n+"). Hinda ülejäänud ja kinnita.":"Soovitused olid juba hinnatud.");break}
   case "gpsfix":U.gpsDenied=false;gpsFix();break;
   case "gpshelp":U.sheet={k:"gpshelp"};layer();break;
   case "coordok":{U.gpsErr=null;const c=parseCoords((a.closest(".paste")?.querySelector("input")||$("#cpaste"))?.value);if(!c){toast("Koordinaate ei tuvastatud. Näited: 58.3859, 24.4971 · 58°23'09\"N 24°29'50\"E · MGRS 35V LE 53671 74397 · L-EST97 X 6471823 Y 529076",7000);break}
     S.plan.lat=c[0].toFixed(5);S.plan.lon=c[1].toFixed(5);S.plan.locSrc="kleebitud";S.plan.locAt=now();if(!S.plan.name)S.plan.name="Kleebitud asukoht";ev("gps","asukoht kleebitud "+fmtN(c[0],4)+" N · "+fmtN(c[1],4)+" E","ok");U.sheet=null;render(true);if(S.auto)omFetch(true).then(()=>render(true));toast("Asukoht lisatud");break}
   case "feedback":copy(feedbackText(),"Tagasiside mall kopeeritud. Kleebi see Signalisse ja täida.");break;
   case "introok":S.intro=true;U.sheet=null;save();layer();break;
   case "intro":U.sheet={k:"intro"};layer();break;
   case "copyloc":copy(coordText(S.plan.lat,S.plan.lon),"Koordinaadid kopeeritud (kraadid, MGRS, L-EST97)");break;
   case "omfetch":omFetch();break;
   case "wxok":S.wx.confirmed=now();ev("wx","hinnang kinnitatud","ok");render(true);break;
   case "airok":S.air.confirmed=now();ev("air","kinnitatud käsitsi","ok");render(true);break;
   case "riskok":S.risk.confirmed=now();ev("rsk","meetmed kinnitatud","ok");render(true);break;
   case "grpok":{const gr=CHECK.find(x=>x.g===a.dataset.g);S.chkM=S.chkM||{};S.chkT=S.chkT||{};gr.items.forEach(i=>{if(S.chk[i[0]]!=="bad"){S.chk[i[0]]="ok";S.chkM[i[0]]=true;S.chkT[i[0]]=now()}});ev("chk",gr.g.toLowerCase()+": rühm kinnitatud","ok");if(gates().chk.st==="ok")ev("chk","kontroll-leht täis","ok");render(true);break}
   case "chkreset":U.sheet={k:"confirm",t:"Tühjenda kontroll-leht?",d:"Kõik punktid lähevad tagasi olekusse KONTROLLIMATA.",ok:"Tühjenda",fn:()=>{S.chk={};S.chkT={};S.chkM={};autoChk();ev("chk","nimekiri tühjendatud","warn")}};layer();break;
   case "copyplan":copy(planSummary(),"Kokkuvõte kopeeritud");break;
   case "dellog":{const l=S.log.find(x=>x.id===a.dataset.id);if(!l)break;U.sheet={k:"confirm",t:"Kustuta lend nr "+l.n+"?",d:"Päeviku kirjet ja selle märgete fotosid ei saa taastada. Intsidendi raport jääb alles.",ok:"Kustuta",fn:()=>{(l.marks||[]).forEach(m=>(m.ph||[]).forEach(id=>PH.del(id).catch(()=>{})));S.log=S.log.filter(x=>x!==l)}};layer();break}
   case "bgfx":S.bgfx=!S.bgfx;render(true);break;
   case "auto":S.auto=!S.auto;render(true);if(S.auto)autoRun();break;
   case "addc":{const n=str($("#cn").value.trim(),60),p=$("#cp").value.trim();if(!n||!/^[+0-9()\-\s]{3,30}$/.test(p)){toast("Sisesta nimi ja korrektne number (ainult numbrid, +, -, tühik)");break}if(S.contacts.length>=20){toast("Kuni 20 kontakti");break}S.contacts.push([n,p]);render(true);break}
   case "delc":S.contacts.splice(+a.dataset.i,1);render(true);break;
   case "export":U.sheet={k:"text",t:"Andmed (JSON) · fotod ei ole ekspordis",v:JSON.stringify(Object.assign({_meta:{app:"MATRiCE 4T",version:VERSION,schema:1,exported:new Date().toISOString()}},S),null,1),ro:true,dl:true};layer();break;
   case "dl":{try{const b=new Blob([$("#tx").value],{type:"application/json"}),u=URL.createObjectURL(b),x=document.createElement("a");x.href=u;x.download="m4t-neoon-"+new Date().toISOString().slice(0,10)+".json";document.body.appendChild(x);x.click();x.remove();setTimeout(()=>URL.revokeObjectURL(u),2000);toast("Allalaadimine alustatud")}catch(e){toast("Allalaadimine pole siin lubatud. Kasuta kopeerimist.")}break}
   case "import":U.sheet={k:"text",t:"Kleebi eksporditud JSON",v:"",ro:false};layer();break;
   case "importok":{const raw=$("#tx").value;let o,why="";
     if(raw.length>2e6)why="Fail on liiga suur (üle 2 MB).";else{try{o=JSON.parse(raw)}catch(e){why="See ei ole korrektne JSON."}}
     if(!why&&(!isObj(o)||!isObj(o.plan)))why="See ei ole selle rakenduse eksport.";else if(!why&&o.v!==1)why="Toetamata skeemi versioon ("+String(o.v).slice(0,10)+"). Toetatud on versioon 1.";
     if(why){toast(why+" Olemasolevaid andmeid ei muudetud.",6000);break}
     const N=sanitize(o),dropped=(Array.isArray(o.log)?Math.min(o.log.length,2000):0)-N.log.length;
     U.sheet={k:"confirm",t:"Asenda kõik andmed?",d:`Impordis: ${N.log.length} lendu, ${N.incs.length} raportit${dropped>0?", "+dropped+" vigast kirjet jäetakse välja":""}. Praegu selles seadmes: ${S.log.length} lendu, ${S.incs.length} raportit. Praegused andmed asendatakse täielikult. Fotod ei ole ekspordis. Soovi korral ekspordi enne praegused andmed.`,ok:"Asenda andmed",
       fn:()=>{S=N;U.r="ready";ev("sys","andmed imporditud","ok");toast("Imporditud")}};layer();break}
   case "copytx":copy($("#tx").value);break;
   case "backup":U.sheet={k:"text",t:"Varukoopia: loetamatu varasem salvestus",v:backupRaw()||"",ro:true,dl:true};layer();break;
   case "newflight":U.sheet={k:"confirm",t:"Alusta uut lendu?",d:"Kontroll-leht ja kinnitused tühjenevad. Plaan ja päevik jäävad.",ok:"Uus lend",fn:newFlight};layer();break;
   case "wipe":U.sheet={k:"confirm",t:"Kustuta kõik andmed?",d:"Plaan, lennupäevik, raportid, fotod ja seaded kustutatakse sellest seadmest. Tagasi võtta ei saa.",ok:"Kustuta kõik",fn:()=>{S=fresh();U.r="ready";PH.clear().catch(()=>{})}};layer();break;
   case "confirmok":{const fn=U.sheet.fn;U.sheet=null;fn();render(true);break}
  }
});
document.addEventListener("input",e=>{
  const t=e.target;
  if(t.dataset.p){const k=t.dataset.p,er=planFieldErr(k,t.value);U.perr=U.perr||{};U.praw=U.praw||{};
    if(er){U.perr[k]=er;U.praw[k]=t.value.slice(0,80);if(PLAN_RANGE[k]||k==="lat"||k==="lon")S.plan[k]=k==="lat"||k==="lon"?"":S.plan[k]}else{delete U.perr[k];delete U.praw[k];S.plan[k]=str(t.value,80)}if(k==="lat"||k==="lon"){S.plan.locSrc="käsitsi";S.plan.locAt=now();clearTimeout(U.lt);if(S.auto)U.lt=setTimeout(()=>{if(hasLoc())omFetch(true)},1500)}else if((k==="date"||k==="time")&&S.auto&&S.wx.src==="Open-Meteo"){clearTimeout(U.lt);U.lt=setTimeout(()=>{if(hasLoc())omFetch(true)},1500)}save();header();clearTimeout(U.pt);U.pt=setTimeout(()=>render(true),600)}
  else if(t.dataset.w){const k=t.dataset.w;if(t.value==="")delete S.wx.f[k];else S.wx.f[k]={v:t.value,src:"käsitsi",at:now()};if(!S.wx.src)S.wx.src="käsitsi";S.wx.at=now();S.wx.confirmed=0;autoChk();save();clearTimeout(U.pt);U.pt=setTimeout(()=>render(true),700)}
  else if(t.dataset.lim){const k=t.dataset.lim,R={opWind:[1,12],gustDiff:[1,12],batMin:[5,60],wxMaxAgeH:[.5,24]}[k],v=num(t.value);if(R&&v!=null){S.limits[k]=Math.min(R[1],Math.max(R[0],v));save()}}
  else if(t.dataset.incf){const x=(S.incs||[]).find(i=>i.id===U.inc);if(x){x[t.dataset.incf]=str(t.value,4000);save()}}
  else if(t.dataset.lnote){const l=S.log.find(x=>x.id===t.dataset.lnote);if(l){l.note=str(t.value,4000);save()}}
  else if(t.dataset.prof){S.profile[t.dataset.prof]=str(t.value,t.dataset.prof==="sn"||t.dataset.prof==="drone"?40:60);save()}
  else if(t.id==="lq"){U.lq=t.value.slice(0,80);clearTimeout(U.ht);U.ht=setTimeout(()=>{const p=t.selectionStart;render(true);const n=$("#lq");if(n){n.focus();try{n.setSelectionRange(p,p)}catch(e){}}},250)}
  else if(t.id==="hq"){U.hq=t.value.slice(0,80);clearTimeout(U.ht);U.ht=setTimeout(()=>{const p=t.selectionStart;render(true);const n=$("#hq");if(n){n.focus();try{n.setSelectionRange(p,p)}catch(e){}}},250)}
  else if(t.hasAttribute("data-airnotes")){S.air.notes=str(t.value,4000);save()}
});
document.addEventListener("change",e=>{const t=e.target;if(t.matches("select[data-w]"))render(true);
  else if(t.matches("select[data-pop]")){const k=t.dataset.pop,m=k==="cat"?OPCAT:OPLOS;if(t.value in m){S.plan[k]=t.value;render(true)}}
  else if(t.matches("input[data-phin]")&&t.files&&t.files.length){const o=t.dataset.phin,arr=o==="mark"?(U.sheet&&U.sheet.m&&U.sheet.m.ph):((S.incs||[]).find(x=>x.id===U.inc)||{}).ph;if(!arr)return;const note=$("#mnote")?.value;
    addPhotos(t.files,arr,6).then(()=>{if(o==="mark"){U.sheet.m.note=note??U.sheet.m.note;layer()}else render(true)})}});

/* ---------- taimer ja kell ---------- */
setInterval(()=>{
  document.querySelectorAll("[data-utc]").forEach(n=>n.textContent=utc());document.querySelectorAll("[data-lt]").forEach(n=>n.textContent=ltime());
  if(!U.sheet&&!U.pal&&document.documentElement.dataset.mode&&document.documentElement.dataset.mode!==modeNow())render(true);
  if(!S.flight.run)return;const el=curEl(),b=batLimit(),left=b.sec-el;
  const tl=$("#tleft");if(tl)tl.textContent=left>0?fmtT(left):"0:00";const tf=$("#tfill");if(tf)tf.style.width=Math.max(0,Math.min(100,el/b.sec*100)).toFixed(1)+"%";
  const tv=$("#tval");if(tv){tv.textContent=fmtT(el);const c=$("#tcell");c.classList.toggle("w",left<=300&&left>0);c.classList.toggle("x",left<=0)}
  if(left<=300&&!S.flight.w1){S.flight.w1=true;try{navigator.vibrate&&navigator.vibrate(300)}catch(e){}toast("5 minutit plaanitud aku ajani. Kontrolli puldist akut.");save()}
  if(left<=0&&!S.flight.w2){S.flight.w2=true;U.alarm=true;try{navigator.vibrate&&navigator.vibrate([400,200,400])}catch(e){}layer();save()}
},250);

/* =====================================================================
   KÄSUPALETT (Ctrl+K)
   ===================================================================== */
function cmds(){
  const L=[];
  Object.entries(ROUTES).forEach(([k,n])=>L.push({g:"Ava",n,ic:RIC[k],f:()=>go(k)}));
  L.push({g:"Tegevus",n:"Lennuvaade (stardi kinnitus)",ic:"play",f:requestStart});
  L.push({g:"Tegevus",n:"Lae ilm (Open-Meteo)",ic:"rotate",f:()=>{go("wx");omFetch()}});
  L.push({g:"Tegevus",n:"Võta asukoht GPS-ist",ic:"gps",f:()=>{go("plan");gpsFix()}});
  L.push({g:"Tegevus",n:"Kopeeri tagasiside mall",ic:"copy",f:()=>copy(feedbackText(),"Tagasiside mall kopeeritud. Kleebi see Signalisse.")});
  L.push({g:"Tegevus",n:"Uus lend",ic:"plus",f:()=>{U.sheet={k:"confirm",t:"Alusta uut lendu?",d:"Kontrollnimekiri ja kinnitused tühjenevad.",ok:"Uus lend",fn:newFlight};layer()}});
  L.push({g:"Tegevus",n:"Kopeeri plaani kokkuvõte",ic:"copy",f:()=>copy(planSummary())});
  L.push({g:"Tegevus",n:modeNow()==="day"?"Lülita öörežiimile":"Lülita päevarežiimile",ic:modeNow()==="day"?"moon":"sun",f:()=>{const nx=modeNow()==="day"?"night":"day";if(S.mode==="day"||S.mode==="night"||S.mode==="system")S.mode=nx;else S.modeOv={m:nx,until:nextSunEdge()};render(true)}});
  if(hasLoc())L.push({g:"Tegevus",n:"Kopeeri koordinaadid (MGRS, L-EST97)",ic:"copy",f:()=>copy(coordText(S.plan.lat,S.plan.lon),"Koordinaadid kopeeritud")});
  TPL.forEach(t=>L.push({g:"Mall",n:t[1],ic:t[2],f:()=>{applyTpl(t[0]);go("plan")}}));
  EMERG.forEach(e=>L.push({g:"Hädaolukord",n:e[1],ic:e[2],f:()=>{U.sheet={k:"em",e:e[0]};layer()}}));
  HELP.forEach(([id,t,icn,grp,items])=>items.forEach(([q,a,src])=>L.push({g:"Juhend",n:q,ic:icn,h:t,x:a+" "+(src||""),f:()=>{U.hq=q;go("help")}})));
  CHECK.forEach(gr=>gr.items.forEach(i=>L.push({g:"Kontrollpunkt",n:i[1],ic:gr.ic,h:gr.g,f:()=>go("chk")})));
  return L;
}
const norm=s=>s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g,"");
function palList(){const q=norm(U.pal.q).split(/\s+/).filter(Boolean),all=cmds();
  if(!q.length){const rec=S.recent.filter(r=>ROUTES[r]).map(r=>({g:"Viimati",n:ROUTES[r],ic:RIC[r],f:()=>go(r)}));return rec.concat(all.filter(c=>c.g==="Tegevus"||c.g==="Hädaolukord"))}
  return all.filter(c=>q.every(t=>norm(c.n+" "+c.g+" "+(c.h||"")+" "+(c.x||"")).includes(t))).slice(0,40)}
function drawPal(){
  let host=$("#palh");if(!host){host=document.createElement("div");host.id="palh";document.body.appendChild(host)}
  if(!U.pal){host.innerHTML="";return}
  const L=palList();U.pal.i=Math.min(U.pal.i,Math.max(0,L.length-1));let last="";
  host.innerHTML=`<div class="pal-veil" data-pv><div class="pal" role="dialog" aria-modal="true" aria-label="Käsklused"><div class="in">${ic("search")}<input id="pq" placeholder="Otsi ekraani, tegevust, hädaolukorda, juhendit…" value="${esc(U.pal.q)}" autocomplete="off" aria-label="Otsi"></div>
   <ul role="listbox">${L.length?L.map((c,i)=>{const ph=c.g!==last?`<li class="ph" role="presentation">${esc(c.g)}</li>`:"";last=c.g;return ph+`<li role="option" data-pi="${i}" aria-selected="${i===U.pal.i}">${ic(c.ic,"sm")}<span>${esc(c.n)}</span>${c.h?`<small>${esc(c.h)}</small>`:""}</li>`}).join(""):`<li class="ph">Ei leitud</li>`}</ul>
   <div class="ft"><span>↑↓ vali</span><span>Enter ava</span><span>Esc sulge</span></div></div></div>`;
  const inp=$("#pq");inp.focus();inp.setSelectionRange(U.pal.q.length,U.pal.q.length);host.querySelector('[aria-selected="true"]')?.scrollIntoView({block:"nearest"});
}
function openPal(){if(U.alarm||U.sheet)return;U.pal={q:"",i:0};drawPal()}
function runPal(i){const c=palList()[i];U.pal=null;drawPal();if(c)c.f()}
document.addEventListener("input",e=>{if(e.target.id==="pq"){U.pal.q=e.target.value;U.pal.i=0;drawPal()}});
document.addEventListener("click",e=>{const v=e.target.closest("[data-pv]");if(v&&e.target===v){U.pal=null;drawPal()}const o=e.target.closest("[data-pi]");if(o)runPal(+o.dataset.pi)});
document.addEventListener("keydown",e=>{
  if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==="k"){e.preventDefault();U.pal?(U.pal=null,drawPal()):openPal();return}
  if(U.pal){const n=palList().length;if(e.key==="Escape"){U.pal=null;drawPal()}else if(e.key==="ArrowDown"){e.preventDefault();U.pal.i=Math.min(U.pal.i+1,n-1);drawPal()}else if(e.key==="ArrowUp"){e.preventDefault();U.pal.i=Math.max(0,U.pal.i-1);drawPal()}else if(e.key==="Enter"){e.preventDefault();runPal(U.pal.i)}return}
  if(e.key==="Escape"&&U.sheet){U.sheet=null;layer()}
  if(e.key==="Enter"&&e.target.closest&&e.target.closest(".paste")){e.preventDefault();const b=e.target.closest(".paste")?.querySelector('[data-a="coordok"]');b&&b.click()}
  if((e.key==="Enter"||e.key===" ")&&e.target.matches&&e.target.matches(".loc[data-go]")){e.preventDefault();go("plan")}
  if(e.key==="Tab"&&(U.sheet||U.alarm)){const f=[...document.querySelectorAll("#layer .sheet button:not([disabled]),#layer .sheet a,#layer .sheet textarea,#layer .alarm button")];if(f.length){const i=f.indexOf(document.activeElement);if(e.shiftKey&&i<=0){e.preventDefault();f[f.length-1].focus()}else if(!e.shiftKey&&i===f.length-1){e.preventDefault();f[0].focus()}}}
});

/* =====================================================================
   ELAV KÄRJETAUST: valgus = valmisolek, triiv = tuul, juhe = värav OK
   ===================================================================== */
const FX={running:false,lastDraw:0,c:$("#fx"),hex:null,s1:{x:0,y:0,c:[0,229,255],a:0},s2:{x:0,y:0,c:[0,229,255],a:0},d:[{x:200,y:200},{x:600,y:400}],last:performance.now(),t:{}};
const RM=matchMedia("(prefers-reduced-motion: reduce)");
function fxResize(){const c=FX.c,dpr=Math.min(2,devicePixelRatio||1);c.width=innerWidth*dpr;c.height=innerHeight*dpr;c.style.width=innerWidth+"px";c.style.height=innerHeight+"px";
  const A=46,S3=Math.sqrt(3),IN=.88,p=new Path2D();
  for(let r=-1;r*A*1.5<innerHeight+A*1.5;r++){const off=(r%2+2)%2?A*S3/2:0;for(let x=-A*S3+off;x<innerWidth+A*S3;x+=A*S3){const cy=r*A*1.5;for(let m=0;m<6;m++){const t=(-90+60*m)*Math.PI/180,px=x+IN*A*Math.cos(t),py=cy+IN*A*Math.sin(t);m?p.lineTo(px,py):p.moveTo(px,py)}p.closePath()}}
  FX.hex=p;FX.dpr=dpr}
function fxTargets(){
  const G=gates(),v=verdict(G),mods=[...document.querySelectorAll(".mod")];
  const ctr=e=>{const r=e.getBoundingClientRect();return[r.left+r.width/2,r.top+r.height/2]};
  FX.t={mode:v.k,open:mods.filter(m=>!m.classList.contains("ok")).map(ctr),bad:mods.filter(m=>m.classList.contains("stop")).map(ctr)};
  const w=num(S.wx.f.w?.v),g=num(S.wx.f.g?.v),dir=num(S.wx.f.dir?.v);FX.wind=w!=null&&dir!=null?{w,g:g??w,from:dir}:null;
}
const CLR={ok:[166,255,0],warn:[255,181,71],stop:[190,24,46],cyan:[0,229,255]};
function fxKick(){if(!FX.running){FX.running=true;FX.last=performance.now();requestAnimationFrame(fxFrame)}}
function fxFrame(n){
  const c=FX.c,x=c.getContext("2d"),W=innerWidth,H=innerHeight,on=S.bgfx&&U.r!=="flight"&&!document.hidden;
  if(!on){x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,c.width,c.height);FX.running=false;return}
  if(n-FX.lastDraw<32&&!RM.matches){requestAnimationFrame(fxFrame);return}FX.lastDraw=n;
  x.setTransform(FX.dpr,0,0,FX.dpr,0,0);x.clearRect(0,0,W,H);
  if(on&&FX.hex){
    const dt=Math.min(.1,(n-FX.last)/1000),t=n/1000,still=RM.matches;FX.last=n;
    const k1=Math.min(1,dt*1.1),mix=(a,b,k)=>a.forEach((v,i)=>a[i]=v+(b[i]-v)*k);
    FX.d.forEach((d,i)=>{const Wd=FX.wind;if(Wd&&!still){const to=(Wd.from+180)*Math.PI/180,vx=Math.sin(to),vy=-Math.cos(to),gust=1+((Wd.g-Wd.w)/Math.max(1,Wd.w))*.6*Math.max(0,Math.sin(t*1.7+i*2)+Math.sin(t*.63+i));
      d.x+=vx*Wd.w*5.2*gust*dt;d.y+=vy*Wd.w*5.2*gust*dt;const R=260;if(d.x<-R)d.x=W+R;if(d.x>W+R)d.x=-R;if(d.y<-R)d.y=H+R;if(d.y>H+R)d.y=-R;d.sx=d.x+(-vy)*Math.sin(t*.35+i*3)*70;d.sy=d.y+vx*Math.sin(t*.35+i*3)*70}
      else{d.sx=W*(.5+.4*Math.sin((still?2:t)*.06+i*2.4));d.sy=H*(.5+.35*Math.sin((still?2:t)*.09+i*1.3))}});
    const T=FX.t,R1=Math.hypot(W,H)*.3,R2=Math.hypot(W,H)*.22;let p1,c1,a1,r1=1,c2,a2,r2=1;
    if(T.mode==="ok"){p1=[FX.d[0].sx,FX.d[0].sy];c1=CLR.ok;a1=1;r1=1+.14*Math.sin(t*.9);c2=CLR.ok;a2=.75;r2=1+.12*Math.sin(t*.9+1.6)}
    else if(T.mode==="stop"){p1=T.bad[0]||[W*.5,H*.5];c1=CLR.stop;a1=.95;r1=.75;c2=CLR.stop;a2=0}
    else{p1=T.open&&T.open.length?T.open[Math.floor(t/6)%T.open.length]:[FX.d[0].sx,FX.d[0].sy];c1=CLR.warn;a1=.95;r1=.8;c2=CLR.cyan;a2=.6}
    const s1=FX.s1,s2=FX.s2,k=still?1:k1;s1.x+=(p1[0]-s1.x)*k;s1.y+=(p1[1]-s1.y)*k;mix(s1.c,c1,k);s1.a+=(a1-s1.a)*k;s2.x=FX.d[1].sx;s2.y=FX.d[1].sy;mix(s2.c,c2,k);s2.a+=(a2-s2.a)*k;
    const light=(s,R,al)=>{if(s.a<.01)return;const col=s.c.map(Math.round).join(",");
      let g=x.createRadialGradient(s.x,s.y,0,s.x,s.y,R);g.addColorStop(0,`rgba(${col},${.18*s.a})`);g.addColorStop(1,`rgba(${col},0)`);x.fillStyle=g;x.fillRect(0,0,W,H);
      g=x.createRadialGradient(s.x,s.y,0,s.x,s.y,R);g.addColorStop(0,`rgba(${col},${.95*s.a*al})`);g.addColorStop(.5,`rgba(${col},${.35*s.a*al})`);g.addColorStop(1,`rgba(${col},0)`);
      x.strokeStyle=g;x.lineWidth=2;x.lineJoin="round";x.stroke(FX.hex)};
    light(s1,R1*r1,1);light(s2,R2*r2,.9);
  }
  if(RM.matches){FX.running=false;return}
  requestAnimationFrame(fxFrame);
}
function conduit(gid,delay){
  if(RM.matches||!S.bgfx||document.querySelectorAll('.cond').length>=4)return;const mod=document.querySelector(`.mod[data-g="${gid}"]`),seg=document.querySelector(`[data-seg="${gid}"]`);if(!mod||!seg)return;
  const c=e=>{const r=e.getBoundingClientRect();return[r.left+r.width/2,r.top+r.height/2]},a=c(mod),b=c(seg),dirs=[-90,-30,30,90,150,210].map(d=>d*Math.PI/180),L=22;let p=[...a];const pts=[p];
  for(let i=0;i<120;i++){const ang=Math.atan2(b[1]-p[1],b[0]-p[0]);if(Math.hypot(b[0]-p[0],b[1]-p[1])<L){pts.push(b);break}const best=dirs.map(d=>[d,Math.cos(d-ang)]).sort((x,y)=>y[1]-x[1]);const d=(i%2&&best[1][1]>.35)?best[1][0]:best[0][0];p=[p[0]+Math.cos(d)*L,p[1]+Math.sin(d)*L];pts.push(p)}
  let len=0;for(let i=1;i<pts.length;i++)len+=Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]);
  const d="M"+pts.map(q=>q[0].toFixed(1)+" "+q[1].toFixed(1)).join("L"),el=document.createElement("div");el.className="cond";
  el.innerHTML=`<svg width="100%" height="100%"><path class="g" d="${d}" style="--l:${len|0};animation-delay:${delay}ms"/><path class="c" d="${d}" style="--l:${len|0};animation-delay:${delay}ms"/></svg>`;document.body.appendChild(el);
  setTimeout(()=>{seg.classList.add("hit");setTimeout(()=>seg.classList.remove("hit"),900)},delay+650);setTimeout(()=>el.remove(),delay+1600);
}
addEventListener("resize",()=>{fxResize();fxTargets()});
let _st=0;$("#main").addEventListener("scroll",()=>{if(_st)return;_st=requestAnimationFrame(()=>{_st=0;fxTargets()})},{passive:true});
document.addEventListener("visibilitychange",()=>{if(!document.hidden)fxKick()});

/* ---------- start ---------- */
/* Kui salvestatud andmeid ei saa lugeda, ei kirjutata neid üle: algne sisu jääb varukoopiana alles. */
{let raw=null;try{raw=localStorage.getItem(KEY)}catch(e){U.storeErr="Seadme salvestus pole kättesaadav (nt privaatne sirvimine). Andmed kehtivad ainult selle seansi lõpuni."}
 try{const o=raw?JSON.parse(raw):null;if(raw&&(!isObj(o)||o.v!==1))throw new Error("ver");S=sanitize(o)}
 catch(e){S=fresh();try{if(!localStorage.getItem(KEY+".backup"))localStorage.setItem(KEY+".backup",raw)}catch(_){}
   U.storeErr="Salvestatud andmeid ei saanud lugeda. Algne sisu on alles varukoopiana (Seaded → Andmed → Varukoopia)."}}
if(!S.ev.length)ev("sys","käivitus · lend nr "+S.flight.n+" · nimekiri tühi","ok");
const h1=(location.hash||"").slice(1),h0=LEGACY[h1]||h1;U.r=VIEWS[h0]&&h0!=="inc"?h0:(S.flight.run?"flight":"ready");
planRoll();fxResize();autoChk();render();fxKick();setTimeout(autoRun,600);
if(!S.intro){U.sheet={k:"intro"};layer()}
if(U.storeErr)toast(U.storeErr,9000);
if("serviceWorker" in navigator&&window.isSecureContext&&location.protocol!=="file:"){try{const had=!!navigator.serviceWorker.controller;let rl=false;navigator.serviceWorker.addEventListener("controllerchange",()=>{if(had&&!rl&&!S.flight.run){rl=true;location.reload()}});navigator.serviceWorker.register("sw.js",{updateViaCache:"none"}).then(r=>{r.update().catch(()=>{});document.addEventListener("visibilitychange",()=>{if(!document.hidden)r.update().catch(()=>{})})}).catch(()=>{})}catch(e){}}
addEventListener("online",()=>{U.net=undefined;render(true);autoRun()});addEventListener("offline",()=>{render(true);toast("Võrguühendus kadus. Rakendus töötab edasi; ilm ja andmed on viimasest laadimisest.",6000)});
addEventListener("hashchange",()=>{const h=LEGACY[location.hash.slice(1)]||location.hash.slice(1);if(VIEWS[h]&&h!=="inc"&&h!==U.r)go(h,{noRecent:true})});
