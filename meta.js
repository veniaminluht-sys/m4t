"use strict";
/* =====================================================================
   MATRiCE 4T · rakenduse ja andmestike metaandmed (üks keskne koht)
   ---------------------------------------------------------------------
   Siin on kirjas, kust iga andmestik pärineb ja kas see on ametliku
   allika vastu kontrollitud. Rakendus loeb otsuse värava jaoks ainult
   seda faili. Ära märgi andmestikku kontrollituks enne, kui pädev isik
   on selle ametliku allika vastu üle vaadanud.

   Andmestiku kontrollimisel täida:
     verifiedAt: "AAAA-KK-PP"   kontrollimise kuupäev
     verifiedBy: "nimi / roll"  kes kontrollis
     verifiedRef:"AIP AMDT nn/AAAA" millise ametliku väljaande vastu
     status:     "verified"
   Kontroll aegub automaatselt järgmise AIRAC-tsükli algusel.
   ===================================================================== */
const APP_META={
  version:"2026.12.15-v13.1",
  baseline:"2026.12.14-v12",
  certified:false,                     /* rakendus ei ole sertifitseeritud ega akrediteeritud */
  datasets:{
    airspace:{
      name:"Õhuruumi alad (zones.js)",
      source:"Eesti eAIP: ENR 5.1 (piirangualad EER), ENR 5.3 (UAS-geoalad EEGZ, TSA, õppealad)",
      ref:"AIP AMDT 09/2026",          /* lähtekoodi väide (zones.js päis) */
      effective:"2026-10-01",          /* lähtekoodi väide; kattub AIRAC-tsükli algusega */
      compiled:"2026-11-21",           /* lähtekoodi väide, kontrollija teadmata */
      status:"unverified",             /* unverified | verified */
      verifiedAt:null,
      verifiedBy:null,
      verifiedRef:null,
      note:"Koordinaadid on lähtekoodi järgi AIP-st käsitsi ümber kirjutatud. Selle versiooni käigus ei ole neid ametliku allika vastu kontrollitud.",
      covers:["Lennujaamade ja kopteriväljakute UAS-geoalad (EEGZ) koos kõrguspiiridega","Piirangu- ja linnukaitsealad (EER) koos hooaegadega","Ajutiselt eraldatud ala (TSA) ja õppelennualad"],
      notCovered:["NOTAM-id ja ajutised piirangud","Valitsuse kehtestatud looduskaitse-, julgeoleku- ja PPA alad","Uuemate AIRAC-tsüklite muudatused","Kõik muud alad, mida näitab EANS Droonikaart"]
    },
    contacts:{
      name:"Ametlikud telefoninumbrid ja SOS-juhised",
      source:"eAIP GEN 3.3, eans.ee, transpordiamet.ee; DJI Matrice 4 kasutusjuhend v1.2 (lähtekoodi järgi)",
      claimedCheck:"2026-11-21",       /* lähtekoodi väide „Kontrollitud 21.11.2026“ */
      status:"unverified",
      verifiedAt:null,verifiedBy:null
    },
    guide:{
      name:"Juhend (õigusaktid ja tootja piirid)",
      source:"EL 2019/947, EL 376/2014, lennundusseadus, transpordiamet.ee, eans.ee, DJI M4 kasutusjuhend v1.2 (lähtekoodi järgi)",
      claimedCheck:"2026-11-21",
      status:"unverified",
      verifiedAt:null,verifiedBy:null
    },
    weather:{
      name:"Ilm",
      source:"Open-Meteo mudelprognoos (api.open-meteo.com)",
      status:"advisory",               /* abistav; ei asenda ametlikku lennuilma */
      sentToApi:"ainult ümardatud koordinaadid (2 komakohta, umbes 1 km)"
    }
  }
};

/* ---------- AIRAC: 28-päevased tsüklid. Võrdluspunkt 25.01.2024 (AIRAC 2401). ---------- */
const AIRAC_EPOCH=Date.UTC(2024,0,25),AIRAC_MS=28*864e5;
function airacAt(t){
  const n=Math.floor((t-AIRAC_EPOCH)/AIRAC_MS),start=AIRAC_EPOCH+n*AIRAC_MS,y=new Date(start).getUTCFullYear();
  let k=n,first=start;while(new Date(AIRAC_EPOCH+(k-1)*AIRAC_MS).getUTCFullYear()===y){k--;first=AIRAC_EPOCH+k*AIRAC_MS}
  const nr=Math.round((start-first)/AIRAC_MS)+1;
  return{start,next:start+AIRAC_MS,id:String(y%100).padStart(2,"0")+String(nr).padStart(2,"0")};
}
const isoDay=s=>/^\d{4}-\d{2}-\d{2}$/.test(s||"")?Date.UTC(+s.slice(0,4),+s.slice(5,7)-1,+s.slice(8,10)):NaN;
/* Mitu AIRAC-tsüklit on alanud pärast andmestiku kehtima hakkamist (0 = andmestik on praeguse tsükli oma). */
function airacBehind(eff,t){
  const e=isoDay(eff);if(isNaN(e))return null;
  const cur=airacAt(t).start;if(cur<=e)return 0;
  const d=cur-e;return d%AIRAC_MS?Math.floor(d/AIRAC_MS)+1:d/AIRAC_MS;
}
/* Andmestiku seis: ok = ametlikult kontrollitud praeguses AIRAC-tsüklis. Kõik muu on mitte-roheline. */
function datasetStatus(ds,t){
  t=t==null?Date.now():t;const cur=airacAt(t),behind=airacBehind(ds.effective,t),v=isoDay(ds.verifiedAt);
  const verified=ds.status==="verified"&&!isNaN(v)&&!!ds.verifiedBy;
  const current=verified&&v>=cur.start;
  let k,label;
  if(current){k="ok";label="Kontrollitud "+fmtDay(ds.verifiedAt)+" ("+ds.verifiedBy+")"}
  else if(verified){k="stale";label="Kontroll aegunud: uus AIRAC-tsükkel algas "+fmtDay(new Date(cur.start).toISOString().slice(0,10))}
  else{k="unchecked";label="Ametlikult kontrollimata"}
  return{k,ok:k==="ok",label,behind,cycle:cur};
}
function fmtDay(s){return /^\d{4}-\d{2}-\d{2}$/.test(s||"")?s.slice(8,10)+"."+s.slice(5,7)+"."+s.slice(0,4):"—"}
if(typeof module!=="undefined")module.exports={APP_META,airacAt,airacBehind,datasetStatus,fmtDay};
