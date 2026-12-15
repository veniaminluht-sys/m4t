/* MATRiCE 4T — teenusetöötaja.
   Võrk enne, puhver varuks: uus versioon jõuab kohe kohale, ilma võrguta töötab viimane laaditud versioon.
   Ainult oma päritolu staatilised failid; kolmandaid osapooli (Open-Meteo) ei puhverdata.
   Uuendamisel kustutatakse ainult selle rakenduse vanad puhvrid (eesliide "m4t-"), mitte sama päritolu teiste
   rakenduste omi. Kasutaja andmed (localStorage, IndexedDB) ei ole puhvris ja jäävad alles. */
const PREFIX="m4t-",C=PREFIX+"2026.12.15-v13.1",FILES=["./","index.html","meta.js","zones.js","geo.js","app.js","manifest.webmanifest","icon.svg","icon-192.png","icon-512.png","icon-180.png","fonts/inter-latin-wght-normal.woff2","fonts/inter-latin-ext-wght-normal.woff2","fonts/jetbrains-mono-latin-wght-normal.woff2","fonts/jetbrains-mono-latin-ext-wght-normal.woff2"];
self.addEventListener("install",e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:"reload"})))).then(()=>self.skipWaiting()))});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith(PREFIX)&&x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener("fetch",e=>{
  if(e.request.method!=="GET")return;
  const u=new URL(e.request.url);if(u.origin!==location.origin)return;
  e.respondWith(fetch(e.request,{cache:"no-cache"}).then(r=>{if(r.ok&&r.type==="basic"){const cp=r.clone();caches.open(C).then(c=>c.put(e.request,cp))}return r})
    .catch(()=>caches.match(e.request,{ignoreSearch:true}).then(r=>r||(e.request.mode==="navigate"?caches.match("index.html"):Response.error()))));
});
