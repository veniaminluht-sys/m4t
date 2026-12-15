"use strict";
/* =====================================================================
   MATRiCE 4T · geodeesia ja päike (arvutus seadmes, võrku ei vaja)
   ---------------------------------------------------------------------
   · UTM / MGRS (WGS84), Krügeri seeriad (täpsus < 1 mm UTM-tsoonis)
   · L-EST97 (EPSG:3301): Lamberti koonusprojektsioon, GRS80.
     Eesti tava: X = põhjakoordinaat (northing), Y = idakoordinaat (easting).
   · Päikesetõus, -loojang ja tsiviilhämarik (NOAA algoritm, täpsus ~1 min).
   Kõik funktsioonid on puhtad ja testitud pyproj/mgrs/astral vastu (tests/geo_check.py).
   ===================================================================== */
const GEO=(()=>{
  const D=Math.PI/180,a=6378137,f=1/298.257223563;
  /* ---------- UTM (Krüger, n-seeria) ---------- */
  const n=f/(2-f),A=a/(1+n)*(1+n*n/4+n**4/64);
  const al=[n/2-2*n*n/3+5*n**3/16,13*n*n/48-3*n**3/5,61*n**3/240];
  const be=[n/2-2*n*n/3+37*n**3/96,n*n/48+n**3/15,17*n**3/480];
  const de=[2*n-2*n*n/3-2*n**3,7*n*n/3-8*n**3/5,56*n**3/15];
  const k0=.9996,e2=f*(2-f),e=Math.sqrt(e2);
  function utmZone(lat,lon){
    let z=Math.floor((lon+180)/6)+1;if(lon>=180)z=60;
    if(lat>=56&&lat<64&&lon>=3&&lon<12)z=32;
    if(lat>=72&&lat<84){if(lon>=0&&lon<9)z=31;else if(lon>=9&&lon<21)z=33;else if(lon>=21&&lon<33)z=35;else if(lon>=33&&lon<42)z=37}
    return z}
  function toUTM(lat,lon,zone){
    const z=zone||utmZone(lat,lon),l0=(z-1)*6-180+3,phi=lat*D,lam=(lon-l0)*D;
    const t=Math.sinh(Math.atanh(Math.sin(phi))-e*Math.atanh(e*Math.sin(phi)));
    const xp=Math.atan2(t,Math.cos(lam)),ep=Math.atanh(Math.sin(lam)/Math.sqrt(1+t*t));
    let x=xp,y=ep;for(let j=1;j<=3;j++){x+=al[j-1]*Math.sin(2*j*xp)*Math.cosh(2*j*ep);y+=al[j-1]*Math.cos(2*j*xp)*Math.sinh(2*j*ep)}
    const E=500000+k0*A*y,N=k0*A*x+(lat<0?1e7:0);
    return{zone:z,hemi:lat<0?"S":"N",E,N}}
  function fromUTM(zone,hemi,E,N){
    const xi=(N-(hemi==="S"?1e7:0))/(k0*A),eta=(E-500000)/(k0*A);
    let xp=xi,ep=eta;for(let j=1;j<=3;j++){xp-=be[j-1]*Math.sin(2*j*xi)*Math.cosh(2*j*eta);ep-=be[j-1]*Math.cos(2*j*xi)*Math.sinh(2*j*eta)}
    const chi=Math.asin(Math.sin(xp)/Math.cosh(ep));let phi=chi;for(let j=1;j<=3;j++)phi+=de[j-1]*Math.sin(2*j*chi);
    const l0=(zone-1)*6-180+3;return[phi/D,l0+Math.atan2(Math.sinh(ep),Math.cos(xp))/D]}
  /* ---------- MGRS ---------- */
  const BANDS="CDEFGHJKLMNPQRSTUVWX",COLS=["ABCDEFGH","JKLMNPQR","STUVWXYZ"],ROWS="ABCDEFGHJKLMNPQRSTUV";
  const band=lat=>BANDS[Math.min(19,Math.max(0,Math.floor((lat+80)/8)))];
  function toMGRS(lat,lon,prec=5){
    if(!(lat>=-80&&lat<84))return null;
    const u=toUTM(lat,lon),set=(u.zone-1)%3,e100=Math.floor(u.E/1e5),n100=Math.floor(u.N/1e5)%20;
    const col=COLS[set][e100-1],row=ROWS[(n100+(u.zone%2===0?5:0))%20];
    const p=10**(5-prec),es=String(Math.floor((u.E%1e5)/p)).padStart(prec,"0"),ns=String(Math.floor((u.N%1e5)/p)).padStart(prec,"0");
    return{zone:u.zone,band:band(lat),sq:col+row,e:es,n:ns,text:u.zone+band(lat)+" "+col+row+" "+es+" "+ns}}
  /* MGRS → lat/lon: ruudu keskpunkt (täpsus sõltub numbrite arvust) */
  function fromMGRS(s){
    const m=/^\s*(\d{1,2})\s*([C-HJ-NP-X])\s*([A-HJ-NP-Z])([A-HJ-NP-V])\s*(\d+)\s*(\d*)\s*$/i.exec(String(s||""));if(!m)return null;
    const zone=+m[1],bd=m[2].toUpperCase(),c=m[3].toUpperCase(),r=m[4].toUpperCase();if(zone<1||zone>60)return null;
    let ds=m[5]+m[6];if(!m[6]){if(ds.length%2)return null}else if(m[5].length!==m[6].length)return null;
    const k=ds.length/2;if(k<1||k>5||!Number.isInteger(k))return null;
    const set=(zone-1)%3,ci=COLS[set].indexOf(c);if(ci<0)return null;
    let ri=ROWS.indexOf(r);if(ri<0)return null;ri=(ri-(zone%2===0?5:0)+20)%20;
    const p=10**(5-k),E=(ci+1)*1e5+(+ds.slice(0,k))*p+p/2,nIn=ri*1e5+(+ds.slice(k))*p+p/2;
    /* põhjakoordinaadi 2000 km tsükkel: vali see, mis langeb laiusvööndisse */
    const bi=BANDS.indexOf(bd),latMin=-80+bi*8,hemi=latMin<0?"S":"N";
    const nMin=toUTM(Math.max(-80,latMin),zone*6-183,zone).N;
    let N=nIn;while(N<nMin-1e5)N+=2e6;
    const ll=fromUTM(zone,hemi,E,N);
    if(Math.abs(band(ll[0]).charCodeAt(0)-bd.charCodeAt(0))>1)return null;
    return ll}
  /* ---------- L-EST97 (EPSG:3301) ---------- */
  const g80={a:6378137,f:1/298.257222101};const ge2=g80.f*(2-g80.f),ge=Math.sqrt(ge2);
  const LP={p1:(59+1/3)*D,p2:58*D,p0:57.51755393055556*D,l0:24*D,FE:5e5,FN:6375e3};
  const mF=p=>Math.cos(p)/Math.sqrt(1-ge2*Math.sin(p)**2),tF=p=>Math.tan(Math.PI/4-p/2)/((1-ge*Math.sin(p))/(1+ge*Math.sin(p)))**(ge/2);
  const ln=(Math.log(mF(LP.p1))-Math.log(mF(LP.p2)))/(Math.log(tF(LP.p1))-Math.log(tF(LP.p2))),lF=mF(LP.p1)/(ln*tF(LP.p1)**ln),r0=g80.a*lF*tF(LP.p0)**ln;
  function toLEST(lat,lon){const r=g80.a*lF*tF(lat*D)**ln,th=ln*(lon*D-LP.l0);return{x:LP.FN+r0-r*Math.cos(th),y:LP.FE+r*Math.sin(th)}}
  function fromLEST(x,y){const dE=y-LP.FE,dN=r0-(x-LP.FN),r=Math.sign(ln)*Math.hypot(dE,dN),t=(r/(g80.a*lF))**(1/ln),th=Math.atan2(dE,dN);
    let p=Math.PI/2-2*Math.atan(t);for(let i=0;i<8;i++)p=Math.PI/2-2*Math.atan(t*((1-ge*Math.sin(p))/(1+ge*Math.sin(p)))**(ge/2));
    return[p/D,(th/ln+LP.l0)/D]}
  /* L-EST97 kehtib Eesti ümbruses; X 6,3–6,7 mln, Y 0,3–0,8 mln */
  const isLEST=(x,y)=>x>6.3e6&&x<6.7e6&&y>3e5&&y<8e5;
  /* ---------- päike (NOAA) ---------- */
  function sunTimes(lat,lon,dateStr){
    /* tagastab UTC ms: tõus/loojang (−0,833°) ja tsiviilhämarik (−6°); null = polaarpäev/-öö */
    const d=Date.UTC(+dateStr.slice(0,4),+dateStr.slice(5,7)-1,+dateStr.slice(8,10)),J=d/864e5+2440587.5;
    const calc=(h0,rise)=>{let t=J+.5-lon/360;for(let it=0;it<3;it++){
        const T=(t-2451545)/36525,L0=(280.46646+T*(36000.76983+T*.0003032))%360,M=357.52911+T*(35999.05029-.0001537*T);
        const ec=.016708634-T*(.000042037+.0000001267*T),C=Math.sin(M*D)*(1.914602-T*(.004817+.000014*T))+Math.sin(2*M*D)*(.019993-.000101*T)+Math.sin(3*M*D)*.000289;
        const om=125.04-1934.136*T,lam=L0+C-.00569-.00478*Math.sin(om*D),eps0=23+(26+(21.448-T*(46.815+T*(.00059-T*.001813)))/60)/60,eps=eps0+.00256*Math.cos(om*D);
        const dec=Math.asin(Math.sin(eps*D)*Math.sin(lam*D)),y=Math.tan(eps*D/2)**2;
        const eqt=4/D*(y*Math.sin(2*L0*D)-2*ec*Math.sin(M*D)+4*ec*y*Math.sin(M*D)*Math.cos(2*L0*D)-.5*y*y*Math.sin(4*L0*D)-1.25*ec*ec*Math.sin(2*M*D));
        const cosH=(Math.sin(h0*D)-Math.sin(lat*D)*Math.sin(dec))/(Math.cos(lat*D)*Math.cos(dec));if(cosH>1||cosH<-1)return null;
        const H=Math.acos(cosH)/D,noon=720-4*lon-eqt,min=noon+(rise?-4*H:4*H);t=J+min/1440}
      return Math.round((t-2440587.5)*864e5)};
    return{rise:calc(-.833,true),set:calc(-.833,false),dawn:calc(-6,true),dusk:calc(-6,false)}}
  return{toUTM,fromUTM,toMGRS,fromMGRS,toLEST,fromLEST,isLEST,sunTimes,utmZone}
})();
if(typeof module!=="undefined")module.exports=GEO;
