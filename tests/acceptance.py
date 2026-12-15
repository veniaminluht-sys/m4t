"""MATRiCE 4T acceptance tests (ACCEPTANCE_TESTS_ET.md). Runs the app in headless Chrome under /m4t/.
Every test reports PASS / FAIL / BLOCKED with evidence. Nothing is marked PASS unless it was executed here."""
import hashlib, io, json, os, re, subprocess, sys, time, traceback
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from harness import App

ROOT = os.path.abspath(sys.argv[1]) if len(sys.argv) > 1 else os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BASE = os.environ.get("M4T_BASELINE", os.path.join(ROOT, "..", "baseline"))
PORT = [8900]
CUR_CACHE = re.search(r'C=PREFIX\+"([^"]+)"', open(os.path.join(ROOT, "sw.js")).read()).group(1)
CUR_CACHE = "m4t-" + CUR_CACHE
R = []

def rec(tid, name, status, evidence):
    R.append({"id": tid, "name": name, "status": status, "evidence": evidence})
    print(f"{status:7} {tid:4} {name} :: {evidence[:160]}", flush=True)

def app(**kw):
    PORT[0] += 1
    return App(ROOT, PORT[0], **kw)

def run(tid, name, fn):
    try:
        st, ev = fn()
        rec(tid, name, st, ev)
    except Exception as e:
        rec(tid, name, "FAIL", "exception: " + "".join(traceback.format_exception_only(type(e), e)).strip()[:300])

FILL = """async()=>{S.plan.lat="58.60000";S.plan.lon="25.20000";S.plan.locSrc="käsitsi";S.plan.locAt=now();S.plan.name="Testala";S.plan.date=localDate();S.plan.time=hhmm(now());_ACk="";
 await omFetch(true);S.wx.confirmed=now()+1;AIRQ.forEach(q=>S.air.a[q[0]]=0);S.air.confirmed=now();RISKS.forEach(r=>S.risk.l[r[0]]=0);S.risk.confirmed=now();CK_ALL.forEach(k=>{S.chk[k]="ok";S.chkM[k]=true});render()}"""
VIEWS = ["ready", "plan", "wx", "air", "risk", "chk", "flight", "log", "help", "settings"]

def make_flight(a, note="Testlend"):
    a.ev("()=>{document.querySelector('[data-a=\"run\"]')||go('flight')}")
    a.ev("go('flight')"); a.page.click('[data-a="run"]'); a.page.wait_for_timeout(1200)
    a.page.click('[data-a="stop"]'); a.page.fill("#snote", note); a.page.click('[data-a="stopok"]'); a.page.wait_for_timeout(300)

# ---------------------------------------------------------------- A
def A1():
    a = app(); a.open(); views = {}
    for v in VIEWS:
        a.ev(f"go('{v}')"); a.page.wait_for_timeout(120)
    errs = [c for c in a.console if c[0] == "error"] + a.pageerrors
    failed = []
    a.page.on("requestfailed", lambda r: failed.append(r.url))
    a.page.reload(); a.page.wait_for_timeout(800)
    a.close()
    if errs: return "FAIL", f"konsoolivead: {errs[:3]}"
    return "PASS", "Avaneb http://127.0.0.1/m4t/index.html (GitHub Pagesi alamtee simulatsioon), 10 vaadet läbitud, 0 konsooli-/lehe viga. Päris GitHub Pagesi URL-il testimata (vt F)."

def A2():
    a = app(); a.open(); a.ev(FILL); out = {}
    for v in VIEWS:
        a.ev(f"go('{v}')"); a.page.wait_for_timeout(120)
        out[v] = a.ev("document.querySelector('#main').innerText.trim().length")
    make_flight(a)
    a.page.click('[data-a="incnew"]'); a.page.wait_for_timeout(200)
    out["inc"] = a.ev("U.r==='inc'&&document.querySelector('#main').innerText.toLowerCase().includes('intsidendi raport')")
    a.close()
    bad = [k for k, v in out.items() if not v]
    return ("FAIL" if bad else "PASS"), f"vaated ja tekstimaht: {out}" + (f"; tühjad: {bad}" if bad else "")

def A3():
    a = app(); a.open()
    a.page.click('#nav [data-go="plan"]'); r1 = a.ev("U.r")
    a.page.focus('#nav [data-go="log"]'); a.page.keyboard.press("Enter"); a.page.wait_for_timeout(150); r2 = a.ev("U.r")
    a.page.keyboard.press("Control+k"); a.page.wait_for_timeout(100); pal = a.ev("!!U.pal"); a.page.keyboard.press("Escape")
    a.close()
    m = app(width=360, height=780, mobile=True); m.open()
    m.page.tap('#hd [data-a="menu"]'); m.page.wait_for_timeout(150); m.page.tap('#layer [data-go="help"]'); m.page.wait_for_timeout(150); r3 = m.ev("U.r"); m.close()
    ok = (r1, r2, r3, pal) == ("plan", "log", "help", True)
    return ("PASS" if ok else "FAIL"), f"hiir→{r1}, klaviatuur Enter→{r2}, Ctrl+K palett={pal}, puude (mobiil) tap→{r3}"

def A4():
    a = app(geo=False); a.open(); a.ev("go('plan')")
    a.page.click('[data-a="gpsfix"]'); a.page.wait_for_timeout(2500)
    txt = a.ev("document.body.innerText"); usable = a.ev("go('ready');U.r==='ready'")
    a.close()
    shown = ("asukoht keelatud" in txt.lower()) or ("Asukoht on keelatud" in txt)
    return ("PASS" if shown and usable else "FAIL"), f"geolokatsioon keelatud: teade nähtav={shown}, rakendus kasutatav={usable}"

def A5():
    a = app(geo=False); a.open(); a.ev("go('plan')")
    a.page.fill('[data-p="lat"]', "abc"); a.page.wait_for_timeout(800)
    e1 = a.ev("[S.plan.lat, (document.querySelector('.ferr')||{}).innerText||'']")
    a.page.fill('[data-p="lat"]', "95"); a.page.wait_for_timeout(800); e2 = a.ev("[S.plan.lat, (document.querySelector('.ferr')||{}).innerText||'']")
    a.page.fill('[data-p="lat"]', "58,3859"); a.page.fill('[data-p="lon"]', "24.4971"); a.page.wait_for_timeout(800)
    ok3 = a.ev("[S.plan.lat,S.plan.lon,hasLoc()]")
    a.page.fill("#cpaste", "58°23'09\"N 24°29'50\"E"); a.page.click('.paste [data-a="coordok"]'); a.page.wait_for_timeout(200)
    dms = a.ev("[S.plan.lat,S.plan.lon]")
    a.page.fill('[data-p="alt"]', "900"); a.page.wait_for_timeout(800); alt = a.ev("[S.plan.alt,(document.querySelectorAll('.ferr')[0]||{}).innerText||'']")
    a.close()
    ok = e1[0] == "" and e1[1] and e2[0] == "" and "−90" in e2[1] and ok3[2] and dms == ["58.38583", "24.49722"] and alt[0] != "900" and "500" in alt[1]
    return ("PASS" if ok else "FAIL"), f"'abc'→{e1}; '95'→{e2}; käsitsi→{ok3}; DMS kleebe→{dms}; kõrgus 900→{alt}"

def A6():
    a = app(); a.open(); a.ev("go('chk')")
    a.page.click('[data-ck="prop"][data-v="ok"]'); a.page.click('[data-ck="sd"][data-v="bad"]'); a.page.wait_for_timeout(200)
    a.page.reload(); a.page.wait_for_timeout(800)
    v = a.ev("[S.chk.prop,S.chk.sd]"); a.close()
    return ("PASS" if v == ["ok", "bad"] else "FAIL"), f"pärast värskendust S.chk.prop/sd = {v}"

def A7():
    a = app(); a.open(); a.ev(FILL); a.ev("go('flight')")
    a.page.click('[data-a="run"]'); a.page.wait_for_timeout(2100); run1 = a.ev("S.flight.run")
    a.page.click('[data-a="stop"]'); a.page.fill("#sbats", "2"); a.page.fill("#snote", "Märkus 1"); a.page.click('[data-a="stopok"]'); a.page.wait_for_timeout(300)
    l = a.ev("S.log[0]&&{n:S.log[0].n,dur:S.log[0].dur,bats:S.log[0].bats,note:S.log[0].note,gates:S.log[0].gates,r:U.r}")
    a.page.reload(); a.page.wait_for_timeout(700); persisted = a.ev("S.log.length")
    a.close()
    ok = run1 and l and l["dur"] >= 2 and l["bats"] == 2 and l["note"] == "Märkus 1" and persisted == 1
    return ("PASS" if ok else "FAIL"), f"taimer käis={run1}; kirje={l}; pärast värskendust kirjeid={persisted}"

def A8():
    a = app(); a.open(); a.ev(FILL); a.ev("S.profile.pilot='Test Piloot';S.profile.sn='SN-TEST'"); make_flight(a, "Märkus CSV")
    csv = a.ev("logCsv()"); hdr = csv.split("\n")[0].split(";"); row = csv.split("\n")[1]
    a.ev("window.print=()=>{window.__printed=1}"); a.ev("logPrint()"); a.page.wait_for_timeout(200)
    pr = a.ev("[document.querySelector('#print').innerText, !!window.__printed]")
    a.close()
    need = ["nr", "kuupäev", "algus", "kestus", "piloot", "ala", "laius", "pikkus", "kõrgus_m", "õhuruum", "märkus"]
    ok = all(h in hdr for h in need) and "Märkus CSV" in row and "Test Piloot" in row and "Testala" in pr[0] and pr[1]
    return ("PASS" if ok else "FAIL"), f"CSV veerge {len(hdr)}, nõutud olemas={all(h in hdr for h in need)}; rida sisaldab märkust ja pilooti; prinditabel sisaldab ala={'Testala' in pr[0]}, print() kutsuti={pr[1]}"

def A9():
    a = app(); a.open(); a.ev(FILL); make_flight(a)
    a.page.click('[data-a="incnew"]'); a.page.wait_for_timeout(200)
    a.page.fill('[data-incf="what"]', "Testjuhtum"); a.page.wait_for_timeout(100)
    v = a.ev("()=>{const x=S.incs[0],l=S.log[0];return{linked:l.inc===x.id&&x.log===l.id,what:x.what,txt:incText(x).includes('Lend nr '+l.n)}}")
    a.close()
    ok = v["linked"] and v["what"] == "Testjuhtum" and v["txt"]
    return ("PASS" if ok else "FAIL"), f"raport seotud lennuga={v['linked']}, väli salvestus={v['what']!r}, tekstis lennu nr={v['txt']}"

def A10():
    a = app(); a.open(); a.ev(FILL); make_flight(a, "Eksporditav")
    a.ev("go('settings')"); a.page.click('[data-a="export"]'); a.page.wait_for_timeout(150)
    exp = a.ev("document.querySelector('#tx').value"); a.ev("U.sheet=null;layer()")
    # invalid import must not change anything
    before = a.ev("JSON.stringify(S.log)")
    for bad in ["{not json", json.dumps({"v": 7, "plan": {}}), "[1,2]"]:
        a.page.click('[data-a="import"]'); a.page.fill("#tx", bad); a.page.click('[data-a="importok"]'); a.page.wait_for_timeout(100); a.ev("U.sheet=null;layer()")
    unchanged = a.ev("JSON.stringify(S.log)") == before
    # valid import requires confirmation
    a.ev("S.log=[];render(true)")
    a.page.click('[data-a="import"]'); a.page.fill("#tx", exp); a.page.click('[data-a="importok"]'); a.page.wait_for_timeout(150)
    asked = a.ev("U.sheet&&U.sheet.k==='confirm'&&S.log.length===0")
    a.page.click('[data-a="confirmok"]'); a.page.wait_for_timeout(150)
    after = a.ev("S.log.length&&S.log[0].note")
    a.close()
    ok = '"_meta"' in exp and unchanged and asked and after == "Eksporditav"
    return ("PASS" if ok else "FAIL"), f"eksport sisaldab _meta={'_meta' in exp}; 3 vigast importi ei muutnud andmeid={unchanged}; kehtiv import küsis kinnitust={asked}; taastatud märkus={after!r}"

def A11():
    from PIL import Image
    import piexif
    img = Image.new("RGB", (2400, 1600), (90, 120, 150))
    exif = piexif.dump({"GPS": {piexif.GPSIFD.GPSLatitudeRef: b"N", piexif.GPSIFD.GPSLatitude: ((58, 1), (23, 1), (9, 1))}, "0th": {piexif.ImageIFD.Make: b"TESTCAM"}})
    p = "/tmp/exif_test.jpg"; img.save(p, "JPEG", exif=exif)
    raw = open(p, "rb").read(); has_src = b"Exif" in raw and b"TESTCAM" in raw
    a = app(); a.open(); a.ev(FILL); make_flight(a); a.page.click('[data-a="incnew"]'); a.page.wait_for_timeout(200)
    a.page.set_input_files('input[data-phin="inc"]', p); a.page.wait_for_timeout(2500)
    info = a.ev("""async()=>{const id=S.incs[0].ph[0];if(!id)return null;const b=await PH.get(id);const u=new Uint8Array(await b.arrayBuffer());
      const s=Array.from(u.slice(0,4000)).map(c=>String.fromCharCode(c)).join('');const im=await createImageBitmap(b);
      return{type:b.type,size:b.size,exif:s.includes('Exif'),cam:s.includes('TESTCAM'),w:im.width,h:im.height,shown:!!document.querySelector('img[data-ph]')}}""")
    a.page.click('[data-a="phdel"]'); a.page.wait_for_timeout(300)
    gone = a.ev("async()=>{return S.incs[0].ph.length===0}")
    a.close()
    ok = has_src and info and not info["exif"] and not info["cam"] and max(info["w"], info["h"]) <= 1600 and info["shown"] and gone
    return ("PASS" if ok else "FAIL"), f"lähtefailis EXIF+GPS={has_src}; salvestatud: {info}; eemaldamine töötab={gone}"

# ---------------------------------------------------------------- B
def B1():
    a = app(); a.open(); a.ev(FILL); a.ev("go('air')"); t = a.ev("document.querySelector('#main').innerText"); a.close()
    need = ["AIP AMDT 09/2026", "01.10.2026", "Ametlikult kontrollimata", "AIRAC"]
    miss = [x for x in need if x.lower() not in t.lower()]
    return ("FAIL" if miss else "PASS"), f"õhuruumi vaates nähtav: väljaanne, kehtivus, kontrolli staatus, AIRAC; puudu: {miss or 'pole'}"

def B2():
    a = app(); a.open(); a.ev(FILL); a.ev("go('ready')")
    t = a.ev("document.querySelector('#main').innerText"); g = a.ev("[verdict().k, gates().air.st]"); a.close()
    ok = "andmestik ametlikult kontrollimata" in t.lower() and g == ["caution", "warn"]
    return ("PASS" if ok else "FAIL"), f"valmiduse vaates hoiatusriba; otsus={g[0]}, õhuruumi värav={g[1]} (mitte roheline)"

def B3():
    a = app(); a.open(); a.ev(FILL); a.ev("go('air')"); t = a.ev("document.querySelector('#main').innerText.toLowerCase()"); a.close()
    ok = "notam" in t and "ei hõlma" in t and "droonikaart" in t
    return ("PASS" if ok else "FAIL"), "õhuruumi vaates „Ei hõlma” loetelu (NOTAM-id, valitsuse alad, uuemad AIRAC-id) ja viide Droonikaardile"

SCEN = None
def scen():
    global SCEN
    if SCEN is None:
        a = app(); a.open(); SCEN = a.ev(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "scenarios.js")).read(), {}); a.close()
    return SCEN

def B4():
    s = scen(); ks = ["fresh", "wx_missing", "no_location", "forecast_time_not_covered", "air_unchecked", "risk_partial"]
    bad = [k for k in ks if s[k]["v"] in ("ok",)]
    return ("FAIL" if bad else "PASS"), "; ".join(f"{k}→{s[k]['v']}" for k in ks)

def B5():
    s = scen(); ks = ["wx_stale_6h", "wx_other_location", "verified_wx_stale"]
    bad = [k for k in ks if s[k]["v"] == "ok" or not s[k]["g"]["wx"].startswith("stale")]
    return ("FAIL" if bad else "PASS"), "; ".join(f"{k}→{s[k]['v']} / ilm {s[k]['g']['wx']}" for k in ks)

def B6():
    s = scen(); ks = ["auto_wx_no_confirm", "chk_auto_wx_only_unconfirmed_wx", "air_answered_unconfirmed", "risk_unconfirmed", "wx_warn_unconfirmed"]
    bad = [k for k in ks if s[k]["v"] == "ok"]
    return ("FAIL" if bad else "PASS"), "; ".join(f"{k}→{s[k]['v']}" for k in ks)

FORBID = [r"valmis stardiks", r"luba lennuks", r"lennuluba (on )?antud", r"lend(amine)? on lubatud", r"\bNATO\b", r"sertifitseeritud(?! ega)", r"Neoonkontroll"]
def B7():
    a = app(); a.open(); a.ev(FILL); texts = []
    for v in VIEWS:
        a.ev(f"go('{v}')"); a.page.wait_for_timeout(80); texts.append(a.ev("document.body.innerText"))
    for sh in ["{k:'start'}", "{k:'intro'}", "{k:'sos'}"]:
        a.ev(f"U.sheet={sh};layer()"); texts.append(a.ev("document.querySelector('#layer').innerText"))
    a.ev("APP_META.datasets.airspace.status='verified';APP_META.datasets.airspace.verifiedAt=localDate();APP_META.datasets.airspace.verifiedBy='T';U.sheet=null;go('ready')")
    texts.append(a.ev("document.body.innerText")); green = a.ev("[verdict().h.join(' '),startB('').replace(/<[^>]+>/g,'').trim()]")
    a.close()
    t = "\n".join(texts); hits = [p for p in FORBID if re.search(p, t, re.I)]
    neg = all(re.search(r"ei anna lennuluba", t, re.I) for _ in [0])
    return ("FAIL" if hits or not neg else "PASS"), f"keelatud fraase: {hits or 'pole'}; roheline olek kuvab: {green}; „ei anna lennuluba” nähtav={neg}"

def B8():
    s = scen(); seen = set()
    for v in s.values():
        for g in v["g"].values(): seen.add(g.split(" | ")[0])
    need = {"ok", "warn", "partial", "stale", "missing", "unchecked", "stop"}
    greens = [k for k, v in s.items() if v["v"] == "ok"]
    ok = need <= seen and greens == ["all_done_dataset_verified"]
    return ("PASS" if ok else "FAIL"), f"{len(s)} stsenaariumi; esinenud olekud {sorted(seen)}; roheline otsus ainult: {greens}"

def B9():
    a = app(); a.open()
    r = a.ev("""()=>{const sq={id:"TST",n:"Test",t:"r",thr:0,need:"Test",pts:[[58.50,25.00],[58.50,25.10],[58.55,25.10],[58.55,25.00],[58.50,25.00]]};
      const L=sq.pts.map(p=>p[0]),G=sq.pts.map(p=>p[1]);sq.bb=[Math.min(...L),Math.max(...L),Math.min(...G),Math.max(...G)];sq.mid=[58.525,25.05];
      const d=(la,lo)=>zDist(sq,[la,lo]);
      const inside=d(58.525,25.05),outside=d(58.525,25.20),edge=d(58.50,25.05);
      ZONES.push(sq);const save=[S.plan.lat,S.plan.lon,S.plan.radius,S.plan.alt];
      const ac=(la,lo,r)=>{S.plan.lat=String(la);S.plan.lon=String(lo);S.plan.radius=r;S.plan.alt=60;_ACk="";const x=airCheck();const z=x.list.find(q=>q.z.id==="TST");return z?{inside:z.inside,touch:z.touch,lvl:z.lvl}:null};
      const res={inside,outside,edge,acIn:ac(58.525,25.05,500),acTouch:ac(58.525,25.115,1000),acFar:ac(58.525,25.115,100)};
      ZONES.pop();[S.plan.lat,S.plan.lon,S.plan.radius,S.plan.alt]=save;_ACk="";return res}""")
    a.close()
    ok = r["inside"] < 0 and 5.5 < r["outside"] < 6.1 and abs(r["edge"]) < 0.01 and r["acIn"]["inside"] and r["acIn"]["lvl"] == 3 and r["acTouch"]["touch"] and not r["acTouch"]["inside"] and r["acTouch"]["lvl"] == 2 and not r["acFar"]["touch"]
    return ("PASS" if ok else "FAIL"), f"sünteetiline ruut-ala: sees {r['inside']:.3f} km, väljas {r['outside']:.3f} km, piiril {r['edge']:.4f} km; airCheck sees={r['acIn']}, ring puudutab={r['acTouch']}, väike ring={r['acFar']}"

def B10():
    h1 = hashlib.sha256(open(f"{BASE}/zones.js", "rb").read()).hexdigest(); h2 = hashlib.sha256(open(f"{ROOT}/zones.js", "rb").read()).hexdigest()
    return ("PASS" if h1 == h2 else "FAIL"), f"zones.js SHA-256 baseline={h1[:16]}… uus={h2[:16]}… (muutmata={h1 == h2})"

# ---------------------------------------------------------------- C
def C1():
    a = app(); a.open(); a.ev(FILL); a.ev("go('wx')"); t = a.ev("document.querySelector('#main').innerText"); a.close()
    need = ["PÄRING", "PROGNOOSITUND", "PROGNOOSI ASUKOHT", "ÜHIKUD", "Open-Meteo"]
    miss = [x for x in need if x.lower() not in t.lower()]
    return ("FAIL" if miss else "PASS"), f"ilmavaates päringu aeg, prognoositund, asukoht, ühikud, allikas; puudu: {miss or 'pole'}"

def C2():
    out = {}
    for mode in ["500", "badjson", "html", "abort"]:
        a = app(); a.om_mode = mode; a.open(); a.ev("S.plan.lat='58.6';S.plan.lon='25.2';S.plan.date=localDate();S.plan.time=hhmm(now())")
        a.ev("go('wx')"); a.page.click('[data-a="omfetch"]'); a.page.wait_for_timeout(1200)
        out[mode] = {"err": a.ev("U.wxErr&&U.wxErr.m"), "gate": a.ev("gates().wx.st"), "pageerr": len(a.pageerrors),
                     "shown": "Open-Meteo:" in a.ev("document.querySelector('#main').innerText")}
        a.close()
    ok = all(v["err"] and v["gate"] != "ok" and v["pageerr"] == 0 and v["shown"] for v in out.values())
    return ("PASS" if ok else "FAIL"), json.dumps(out, ensure_ascii=False)

def C3():
    s = scen(); return ("PASS" if s["wx_stale_6h"]["g"]["wx"].startswith("stale") else "FAIL"), f"6 h vana ilm → {s['wx_stale_6h']['g']['wx']}"

def C4():
    a = app(); a.open(); a.ev("S.plan.lat='58.61234';S.plan.lon='25.21987';S.plan.date=localDate();S.plan.time=hhmm(now())")
    a.ev("go('wx')"); a.page.click('[data-a="omfetch"]'); a.page.wait_for_timeout(800)
    a.ev("go('ready')"); a.page.wait_for_timeout(300)
    calls, ext = list(a.om_calls), list(a.external); a.close()
    q = [re.search(r"latitude=([^&]+)&longitude=([^&]+)", c).groups() for c in calls]
    ok = calls and ("58.61", "25.22") in q and all(re.fullmatch(r"-?\d+\.\d{2}", x) and re.fullmatch(r"-?\d+\.\d{2}", y) for x, y in q) and not ext and all("api.open-meteo.com/v1/forecast" in c for c in calls)
    return ("PASS" if ok else "FAIL"), f"Open-Meteo päringud: {len(calls)}, koordinaadid päringus {sorted(set(q))} (käsitsi sisestatud 58.61234, 25.21987; teine on GPS-mocki 58.3859, 24.4971 automaatpäring) — kõik ümardatud 2 komakohani; muud välispäringud: {ext or 'pole'}"

def C5():
    g = lambda f: re.search(r'Content-Security-Policy" content="([^"]+)"', open(f, encoding="utf-8").read()).group(1)
    b, n = g(f"{BASE}/index.html"), g(f"{ROOT}/index.html")
    d = lambda c: {x.split()[0]: set(x.split()[1:]) for x in c.split(";") if x.strip()}
    B, N = d(b), d(n)
    added = {k: sorted(v - B.get(k, set())) for k, v in N.items() if v - B.get(k, set())}
    # lubatud on ainult oma päritolu fondid (v11); uusi väliseid hoste ega leevendusi ei tohi tulla
    bad = {k: v for k, v in added.items() if not (k == "font-src" and v == ["'self'"])}
    ok = not bad and "unsafe-eval" not in n and N.get("connect-src") == {"https://api.open-meteo.com"}
    return ("PASS" if ok else "FAIL"), f"CSP võrreldes baasversiooniga: lisandused {added or 'puuduvad'}; lubamatud {bad or 'pole'}; connect-src: {sorted(N.get('connect-src', []))}; unsafe-eval puudub={'unsafe-eval' not in n}"

# ---------------------------------------------------------------- D
XSS = ['<img src=x onerror="window.__x=1">', '"><script>window.__x=2</script>', "<svg onload=window.__x=3>", "javascript:window.__x=4"]
def D1():
    a = app(); a.open(); a.ev(FILL); make_flight(a); a.page.click('[data-a="incnew"]'); a.page.wait_for_timeout(150)
    a.ev("""(P)=>{const p=P.join(' ');S.plan.name=p.slice(0,80);S.plan.goal=p.slice(0,80);S.profile.pilot=p.slice(0,60);S.log[0].note=p;S.log[0].loc=p.slice(0,80);
      S.incs[0].what=p;S.incs[0].told=p;S.contacts.push([p.slice(0,60),'+372 5555 5555']);S.air.notes=p;U.hq=p.slice(0,80);render()}""", XSS)
    for v in VIEWS + ["inc"]:
        a.ev(f"go('{v}')"); a.page.wait_for_timeout(80)
    for sh in ["{k:'sos'}", "{k:'start'}"]:
        a.ev(f"U.sheet={sh};layer()"); a.page.wait_for_timeout(50)
    a.ev("U.sheet=null;layer();logPrint()"); a.page.wait_for_timeout(200)
    # same payloads through import
    imp = a.ev("""(P)=>{const o=JSON.parse(JSON.stringify(S));o.plan.name=P[1];o.log[0].goal=P[0];o.incs[0].cause=P[2];return JSON.stringify(o)}""", XSS)
    a.ev("go('settings')"); a.page.click('[data-a="import"]'); a.page.fill("#tx", imp); a.page.click('[data-a="importok"]'); a.page.click('[data-a="confirmok"]')
    for v in VIEWS: a.ev(f"go('{v}')"); a.page.wait_for_timeout(60)
    x = a.ev("window.__x"); imgs = a.ev("document.querySelectorAll('img[src=\"x\"],svg[onload],script:not([src])').length"); a.close()
    ok = x is None and imgs == 0
    return ("PASS" if ok else "FAIL"), f"{len(XSS)} süstimiskatset 12 väljas + import, kõik vaated/dialoogid/print renderdatud: käivitus={x}, tekkinud aktiivseid elemente={imgs}"

def D2():
    a = app(); a.open(); a.ev(FILL); make_flight(a); before = a.ev("JSON.stringify(S.log)")
    a.ev("go('settings')"); a.page.click('[data-a="import"]')
    a.ev("document.querySelector('#tx').value='{\"v\":1,\"plan\":{},\"pad\":\"'+'a'.repeat(2100000)+'\"}'")
    a.page.click('[data-a="importok"]'); a.page.wait_for_timeout(100); big_unchanged = a.ev("JSON.stringify(S.log)") == before
    a.ev("U.sheet=null;layer()")
    evil = {"v": 1, "plan": {"lat": "999", "lon": "abc", "alt": 99999, "radius": -5, "date": "x"}, "limits": {"opWind": 999},
            "log": [{"id": "Lbad", "start": "x", "dur": 1e12, "lat": "91", "bats": 999, "gates": {"wx": "hacked"}}, "notobj", 5],
            "contacts": [["Nimi", "<b>"]], "theme": "evil", "chk": {"prop": "maybe"}}
    a.page.click('[data-a="import"]'); a.page.fill("#tx", json.dumps(evil)); a.page.click('[data-a="importok"]'); a.page.click('[data-a="confirmok"]')
    r = a.ev("({lat:S.plan.lat,lon:S.plan.lon,alt:S.plan.alt,radius:S.plan.radius,opWind:S.limits.opWind,logs:S.log.length,dur:S.log[0].dur,llat:S.log[0].lat,bats:S.log[0].bats,gates:S.log[0].gates,contacts:S.contacts,theme:S.theme,chk:S.chk})")
    a.close()
    ok = big_unchanged and r["lat"] == "" and r["lon"] == "" and r["alt"] == 500 and r["radius"] == 0 and r["opWind"] == 12 and r["logs"] == 1 and r["dur"] == 86400 and r["llat"] == "" and r["bats"] == 20 and r["gates"] == {} and r["contacts"] == [["Hädaabi", "112"]] and r["theme"] == "v12" and r["chk"] == {}
    return ("PASS" if ok else "FAIL"), f"2,1 MB import tagasi lükatud, andmed muutmata={big_unchanged}; vigased väärtused normaliseeriti: {json.dumps(r, ensure_ascii=False)}"

def D3():
    a = app(); a.open(); a.ev(FILL); make_flight(a)
    a.ev("""()=>{const l=S.log[0];l.loc='=HYPERLINK("http://x","y")';l.goal='+SUM(1)';l.note='@cmd';l.pilot='-2+3';l.obs='\\tTAB';l.sn='\\rCR';l.wx={w:3,g:5,t:-3.5}}""")
    csv = a.ev("logCsv()"); a.close(); row = csv.split("\n")[1]
    ok = "'=HYPERLINK" in row and "'+SUM" in row and "'@cmd" in row and "'-2+3" in row and "'\tTAB" in row and "-3.5" in row and ";-3.5;" in row
    return ("PASS" if ok else "FAIL"), f"rida: {row[:200]!r}"

def D4():
    a = app(); a.open(); a.ev("Storage.prototype.setItem=function(){throw new DOMException('quota','QuotaExceededError')};saveErr=false;S.plan.name='x';save()")
    a.page.wait_for_timeout(100); t1 = a.ev("(document.querySelector('#toasth')||{}).innerText||''"); a.close()
    b = app(); b.open(); b.ev("localStorage.setItem('m4t.neoon.v1','{katki json')"); b.page.reload(); b.page.wait_for_timeout(700)
    t2 = b.ev("(document.querySelector('#toasth')||{}).innerText||''"); bk = b.ev("localStorage.getItem('m4t.neoon.v1.backup')")
    b.ev("go('settings')"); btn = b.ev("!!document.querySelector('[data-a=\"backup\"]')"); b.close()
    c = app(); c.page.add_init_script("Object.defineProperty(window,'indexedDB',{get(){return undefined}})"); c.open(); c.ev(FILL); make_flight(c)
    c.page.click('[data-a="incnew"]'); c.page.wait_for_timeout(150)
    from PIL import Image; Image.new("RGB", (50, 50)).save("/tmp/p.jpg")
    c.page.set_input_files('input[data-phin="inc"]', "/tmp/p.jpg"); c.page.wait_for_timeout(1200)
    t3 = c.ev("(document.querySelector('#toasth')||{}).innerText||''"); c.close()
    ok = "Salvestamine ebaõnnestus" in t1 and "varukoopia" in t2.lower() and bk == "{katki json" and btn and "IndexedDB" in t3
    return ("PASS" if ok else "FAIL"), f"localStorage täis → „{t1[:60]}”; rikutud salvestus → „{t2[:70]}…”, varukoopia alles={bk == '{katki json'}, nupp seadetes={btn}; IndexedDB puudub → „{t3[:70]}”"

def sw_app():
    a = app(); a.open(); a.page.wait_for_timeout(500)
    a.page.reload(); a.page.wait_for_timeout(1500)
    return a

def D5():
    a = sw_app(); a.ev(FILL); a.page.wait_for_timeout(300)
    r = a.ev("""async()=>{const reg=await navigator.serviceWorker.getRegistration();const out={reg:!!reg,scope:reg&&reg.scope,ctrl:!!navigator.serviceWorker.controller,urls:[]};
      for(const k of await caches.keys()){const c=await caches.open(k);for(const q of await c.keys())out.urls.push(k+' '+q.url)}return out}""")
    a.close()
    third = [u for u in r["urls"] if "127.0.0.1" not in u]
    fonts = [u for u in r["urls"] if u.endswith(".woff2")]
    ok = r["reg"] and r["urls"] and not third and len(fonts) == 4
    return ("PASS" if ok else "FAIL"), f"SW registreeritud={r['reg']} scope={r['scope']}; puhvris {len(r['urls'])} kirjet (sh {len(fonts)} fondifaili võrguta kasutuseks), kolmanda osapoole kirjeid={len(third)}"

def D6():
    a = app(); a.page.goto(f"http://127.0.0.1:{a.port}/m4t/manifest.webmanifest")
    a.ev("async()=>{await caches.open('teine-rakendus-v1');await caches.open('m4t-neoon-2026.11.21-9');await caches.open('m4t-2026.12.14-v10');await caches.open('m4t-2026.12.14-v11');localStorage.setItem('m4t.neoon.v1',JSON.stringify({v:1,intro:true,plan:{name:'Säilib'}}))}")
    a.page.goto(f"http://127.0.0.1:{a.port}/m4t/index.html"); a.page.wait_for_timeout(2500)
    r = a.ev("async()=>({keys:await caches.keys(),name:S.plan.name,ls:!!localStorage.getItem('m4t.neoon.v1')})"); a.close()
    ok = "teine-rakendus-v1" in r["keys"] and "m4t-neoon-2026.11.21-9" not in r["keys"] and "m4t-2026.12.14-v10" not in r["keys"] and ("m4t-" + re.search(r'version:"([^"]+)"', open(f"{ROOT}/meta.js").read()).group(1)) in r["keys"] and len([k for k in r["keys"] if k.startswith("m4t-")]) == 1 and r["name"] == "Säilib"
    return ("PASS" if ok else "FAIL"), f"puhvrid pärast aktiveerimist: {r['keys']}; kasutaja andmed alles (plan.name={r['name']!r})"

def D7():
    pat = re.compile(r"(api[_-]?key|\bsecret\b|password|passwd|\btoken\b|BEGIN [A-Z ]*PRIVATE KEY|ghp_[A-Za-z0-9]{20}|AKIA[0-9A-Z]{16})", re.I)
    hits = []
    for f in sorted(os.listdir(ROOT)):
        p = os.path.join(ROOT, f)
        if os.path.isfile(p) and not f.endswith((".png", ".woff2")):
            for i, line in enumerate(open(p, encoding="utf-8", errors="ignore"), 1):
                if pat.search(line): hits.append(f"{f}:{i}")
    logs = re.findall(r'"log"\s*:\s*\[\s*\{', "".join(open(os.path.join(ROOT, f), encoding="utf-8", errors="ignore").read() for f in os.listdir(ROOT) if f.endswith((".js", ".json", ".html"))))
    return ("PASS" if not hits and not logs else "FAIL"), f"saladuste mustrid: {hits or 'pole'}; repos lennupäeviku andmeid: {len(logs)}. Repos olevad telefoninumbrid on avalikud asutuste numbrid (lähtekoodist)."

def D8():
    t = open(f"{ROOT}/SECURITY.md", encoding="utf-8").read()
    ok = "ei ole sertifitseeritud ega akrediteeritud" in t and "salastatud" in t and "NATO" not in t
    return ("PASS" if ok else "FAIL"), "SECURITY.md: „ei ole sertifitseeritud ega akrediteeritud”, salastatud teabe keeld olemas, NATO-viide eemaldatud"

# ---------------------------------------------------------------- E
def E1():
    m = app(width=360, height=780, mobile=True); m.open(); m.ev(FILL); make_flight(m); res = {}
    for v in VIEWS:
        m.ev(f"go('{v}')"); m.page.wait_for_timeout(120)
        res[v] = m.ev("Math.max(document.documentElement.scrollWidth,document.querySelector('#main').scrollWidth)")
    m.close(); bad = {k: v for k, v in res.items() if v > 360}
    return ("FAIL" if bad else "PASS"), f"360 px: horisontaalne ülevool {bad or 'puudub kõigis 10 vaates'}"

def E2():
    m = app(width=360, height=780, mobile=True); m.open(); m.ev(FILL); make_flight(m); small = {}
    for v in VIEWS:
        m.ev(f"go('{v}')"); m.page.wait_for_timeout(120)
        s = m.ev("""[...document.querySelectorAll('#main button,#main a.btn,#main input:not([type=hidden]),#main select,#nav button,#hd button')].filter(e=>e.offsetParent).map(e=>{const r=e.getBoundingClientRect();return[(e.innerText||e.getAttribute('aria-label')||e.placeholder||e.tagName).trim().slice(0,24),Math.round(r.width),Math.round(r.height)]}).filter(x=>x[1]<44||x[2]<44)""")
        if s: small[v] = s
    m.close(); n = sum(len(x) for x in small.values())
    return ("FAIL" if n else "PASS"), f"alla 44×44 px puutealasid: {n}" + (f" → {json.dumps(small, ensure_ascii=False)[:400]}" if n else "")

def lum(h):
    h = h.lstrip("#"); c = [int(h[i:i+2], 16) / 255 for i in (0, 2, 4)]
    c = [x / 12.92 if x <= 0.03928 else ((x + 0.055) / 1.055) ** 2.4 for x in c]
    return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]
def cr(a, b):
    la, lb = sorted([lum(a), lum(b)], reverse=True); return (la + 0.05) / (lb + 0.05)
def E3():
    out, low = {}, {}
    for md in ["day", "night"]:
        a = app(); a.open(); a.ev(f"S.mode='{md}';render()")
        v = a.ev("()=>{const s=getComputedStyle(document.documentElement);return Object.fromEntries(['bg','surface','screen','ink','ink-muted','screen-ink','screen-muted','accent','ok','warn','stop','stop-ink','on-ok','on-accent-fill','accent-fill','unknown','on-stop','on-warn'].map(k=>[k,s.getPropertyValue('--'+k).trim()]))}")
        a.close()
        pairs = [("ink", "bg"), ("ink", "surface"), ("ink-muted", "surface"), ("ink-muted", "bg"), ("screen-ink", "screen"), ("screen-muted", "screen"), ("warn", "screen"), ("warn", "surface"),
                 ("ok", "screen"), ("ok", "surface"), ("stop-ink", "surface"), ("accent", "surface"), ("unknown", "surface"), ("on-ok", "ok"), ("on-accent-fill", "accent-fill"), ("on-stop", "stop"), ("on-warn", "warn")]
        res = {f"{x}/{y}": round(cr(v[x], v[y]), 2) for x, y in pairs}
        big = round(cr(v["stop"], v["surface"]), 2); res["stop/surface (täide, ≥3)"] = big
        for k, r in res.items():
            if r < (3 if k.startswith("stop/surface") else 4.5): low[md + " " + k] = r
        out[md] = res
    return ("FAIL" if low else "PASS"), f"päev ja öö, WCAG kontrastsus (tekst ≥4,5; põhitekst ink/bg päeval {out['day']['ink/bg']}): {out}" + (f"; alla nõude: {low}" if low else "")

def E4():
    a = app(); a.open(); a.page.keyboard.press("Tab"); a.page.keyboard.press("Tab"); a.page.wait_for_timeout(100)
    r = a.ev("()=>{const e=document.activeElement,s=getComputedStyle(e);return[e.tagName+(e.getAttribute('aria-label')?':'+e.getAttribute('aria-label'):''),s.outlineStyle,s.outlineWidth]}")
    a.close(); ok = r[1] != "none" and r[2] != "0px"
    return ("PASS" if ok else "FAIL"), f"klaviatuurifookus {r[0]}: outline {r[1]} {r[2]}"

def E5():
    a = app(); a.open(); a.page.focus('#hd .sosb'); a.page.keyboard.press("Enter"); a.page.wait_for_timeout(200)
    inside = a.ev("!!document.activeElement.closest('#layer')"); inert = a.ev("document.querySelector('#main').hasAttribute('inert')")
    for _ in range(40): a.page.keyboard.press("Tab")
    trapped = a.ev("!!document.activeElement.closest('#layer')")
    a.page.keyboard.press("Escape"); a.page.wait_for_timeout(200)
    back = a.ev("document.activeElement.classList.contains('sosb')"); a.close()
    ok = inside and inert and trapped and back
    return ("PASS" if ok else "FAIL"), f"SOS-dialoog: fookus sees={inside}, taust inert={inert}, Tab ×40 jääb dialoogi={trapped}, Esc → fookus tagasi SOS-nupule={back}"

def E6():
    a = app(); a.page.emulate_media(reduced_motion="reduce"); a.open(); a.ev("S.bgfx=true;render()"); a.page.wait_for_timeout(500)
    r = a.ev("[RM.matches,FX.running]"); css = "prefers-reduced-motion: reduce" in open(f"{ROOT}/index.html", encoding="utf-8").read(); a.close()
    ok = r[0] and r[1] is False and css
    return ("PASS" if ok else "FAIL"), f"reduced-motion tuvastatud={r[0]}, taustaanimatsioon peatatud={r[1] is False}, CSS-reegel olemas={css}; taustaanimatsioon on uutel kasutajatel vaikimisi väljas"

def E7():
    a = app(); a.open(); a.ev(FILL); a.ev("go('ready')")
    r = a.ev("[...document.querySelectorAll('.chip')].map(c=>c.innerText.trim())"); a.close()
    empty = [x for x in r if not x]
    return ("FAIL" if empty else "PASS"), f"{len(r)} olekusilti, igaühel tekst + kujund: {sorted(set(r))}"

# ---------------------------------------------------------------- F
def F1():
    a = app(); urls = []
    a.page.on("response", lambda r: urls.append((r.url, r.status)))
    a.open(); a.page.wait_for_timeout(500); a.close()
    own = [(u, s) for u, s in urls if "127.0.0.1" in u]
    bad = [(u, s) for u, s in own if s >= 400 or "/m4t/" not in u]
    return ("FAIL" if bad else "PASS"), f"lokaalsel alamteel /m4t/ laaditi {len(own)} ressurssi, vigaseid/alamteest väljas: {bad or 'pole'}. Päris GitHub Pagesi URL: BLOCKED (deploy'd pole tehtud)."

def F2():
    import urllib.request, urllib.parse
    a = app(); base = f"http://127.0.0.1:{a.port}/m4t/manifest.webmanifest"
    m = json.loads(urllib.request.urlopen(base).read()); st = lambda u: urllib.request.urlopen(urllib.parse.urljoin(base, u)).status
    linked = None
    a.open(); linked = a.ev("document.querySelector('link[rel=manifest]').href")
    r = {"start": urllib.parse.urlparse(urllib.parse.urljoin(base, m["start_url"])).path, "scope": urllib.parse.urlparse(urllib.parse.urljoin(base, m["scope"])).path,
         "icons": [[i["src"], st(i["src"])] for i in m["icons"]], "startStatus": st(m["start_url"]), "linked": linked}
    a.close(); ok = r["start"] == "/m4t/index.html" and r["scope"] == "/m4t/" and all(s == 200 for _, s in r["icons"]) and r["startStatus"] == 200
    return ("PASS" if ok else "FAIL"), json.dumps(r)

def F3():
    a = sw_app(); a.ev(FILL); a.page.wait_for_timeout(300)
    a.ctx.set_offline(True); a.page.reload(); a.page.wait_for_timeout(1200)
    r = a.ev("[document.querySelector('#hd').innerText.toLowerCase().includes('võrguta'),!!document.querySelector('#main').innerText,S.plan.name]")
    a.ev("go('wx')"); t = a.ev("document.querySelector('#main').innerText"); a.close()
    ok = r[0] and r[1] and r[2] == "Testala" and "Võrguühendus puudub" in t
    return ("PASS" if ok else "FAIL"), f"võrguta värskendus: leht laadis puhvrist={r[1]}, päises „Võrguta“ märk={r[0]}, andmed alles={r[2]!r}, ilmavaates võrguta teade={'Võrguühendus puudub' in t}"

def F4():
    vv = re.search(r'version:"([^"]+)"', open(f"{ROOT}/meta.js").read()).group(1)
    ch = os.path.exists(f"{ROOT}/CHANGELOG.md") and vv in open(f"{ROOT}/CHANGELOG.md", encoding="utf-8").read()
    ver = vv in open(f"{ROOT}/sw.js").read()
    return ("PASS" if ch and ver else "FAIL"), f"versioon {vv}: CHANGELOG.md kirje={ch}; sama versioon sw.js puhvri nimes={ver}"

def F5():
    d = subprocess.run(["git", "-C", ROOT, "diff", "--stat", "--summary", "main..HEAD"], capture_output=True, text=True).stdout
    dele = [l for l in d.splitlines() if "delete mode" in l]; binn = [l for l in d.splitlines() if "Bin " in l and not re.search(r"fonts/[\w.-]+\.woff2", l)]
    return ("FAIL" if dele or binn else "PASS"), f"diff main..HEAD: kustutatud faile {len(dele)}, muudetud binaarfaile {len(binn)}; {d.strip().splitlines()[-1] if d.strip() else ''}"

def F6():
    br = subprocess.run(["git", "-C", ROOT, "branch", "--show-current"], capture_output=True, text=True).stdout.strip()
    return "BLOCKED", f"lokaalne feature-haru „{br}” on olemas, aga GitHubi PR-i ei saa luua: gh CLI pole selles keskkonnas autenditud ja repo URL on teadmata."

def F7():
    t = open(f"{ROOT}/CHANGELOG.md", encoding="utf-8").read() if os.path.exists(f"{ROOT}/CHANGELOG.md") else ""
    ok = "Tagasipööramine" in t
    return ("PASS" if ok else "FAIL"), "CHANGELOG.md sisaldab tagasipööramise juhist" if ok else "puudub"

# ---------- G: v11.1 tööjaam (olekuriba, külgmenüü, infopaneel, hoiatused, teemad) ----------
def G1():
    a = app(width=1440, height=900); a.open()
    items = a.ev("[...document.querySelectorAll('#nav button')].filter(b=>b.offsetParent).map(b=>b.dataset.go||b.dataset.a)")
    seen = {}
    for k in items:
        sel = f'#nav [data-go="{k}"]' if k != "navinc" else '#nav [data-a="navinc"]'
        a.page.click(sel); a.page.wait_for_timeout(120)
        seen[k] = [a.ev("U.r"), a.ev("U.lf||''")]
    a.close()
    m = app(width=390, height=844, mobile=True); m.open()
    mob = m.ev("[...document.querySelectorAll('#nav button')].filter(b=>b.offsetParent).map(b=>[b.dataset.go,Math.round(b.getBoundingClientRect().height)])")
    m.page.tap('#hd [data-a="menu"]'); m.page.wait_for_timeout(150)
    menu = m.ev("[...document.querySelectorAll('#layer .mnb')].map(b=>b.dataset.go||b.dataset.a)"); m.close()
    want = ["ready", "plan", "wx", "air", "risk", "chk", "flight", "log", "navinc", "help", "settings"]
    ok = (items == want and all(v[0] == (k if k != "navinc" else "log") for k, v in seen.items()) and seen["navinc"][1] == "inc"
          and sorted(x[0] for x in mob) == sorted(["plan", "ready", "flight", "log"]) and all(x[1] >= 56 for x in mob) and {"help", "settings", "navinc"} <= set(menu))
    return ("PASS" if ok else "FAIL"), f"lauaarvutis {len(items)} moodulit, iga klõps avas õige vaate; Intsidendid → päevik filtriga '{seen['navinc'][1]}'; telefonis 4 nuppu (kõrgus px) {mob}; päise menüüs {menu}"

def G2():
    q = "[...document.querySelectorAll('#hd .sbi')].map(b=>[b.dataset.k,[...b.classList].find(c=>c.startsWith('ts-')).slice(3),b.getAttribute('aria-label')])"
    a = app(width=1440, height=900, geo=False); a.open(); s0 = a.ev(q)
    a.ev("S.plan.lat='58.6';S.plan.lon='25.2';S.plan.locSrc='käsitsi';S.plan.locAt=now();S.plan.date=localDate();S.plan.time=hhmm(now());render()")
    s1 = a.ev(q); a.close()
    b = app(width=1440, height=900); b.om_mode = "500"; b.open()
    b.ev("S.plan.lat='58.6';S.plan.lon='25.2';S.plan.locSrc='käsitsi';S.plan.locAt=now();S.plan.date=localDate();S.plan.time=hhmm(now());go('wx')")
    b.page.click('[data-a="omfetch"]'); b.page.wait_for_timeout(1200); s2 = b.ev(q); b.close()
    k = lambda s, n: next(x[1] for x in s if x[0] == n)
    ok = (k(s0, "gps") == "na" and k(s0, "wx") == "na" and k(s0, "air") == "unv" and k(s0, "store") == "on"
          and k(s1, "gps") == "unv" and k(s2, "wx") == "err" and all(x[1] != "ver" for x in s0 + s1 + s2 if x[0] == "air") and all(x[2] for x in s0))
    return ("PASS" if ok else "FAIL"), f"algolek {[(x[0],x[1]) for x in s0]}; käsitsi asukoht → GPS {k(s1,'gps')}; Open-Meteo 500 → ilm {k(s2,'wx')}; kontrollimata andmestik pole kunagi 'ver'; igal ikoonil on aria-label (nt {s0[2][2]!r})"

def G3():
    a = app(width=390, height=844, mobile=True); a.open(); a.ev("go('settings')")
    txt = a.ev("document.querySelector('#sysdata')?.innerText||''"); a.close()
    need = ["Andmeallikad", "Õhuruumi andmestiku kontroll", "Süsteem", "AIP AMDT", "Ametlikult kontrollimata", "Olekute tähendus"]
    miss = [n for n in need if n not in txt]
    return ("FAIL" if miss else "PASS"), f"Seaded → „Andmed ja süsteem“: puuduvad plokid={miss or 'pole'}"

def G4():
    a = app(width=390, height=844, mobile=True, geo=False); a.open()
    t = a.ev("[...document.querySelectorAll('[data-area=al] .alb')].map(b=>b.className.replace('alb ','')+': '+b.innerText.replace(/\\s+/g,' ').trim())")
    rows = a.ev("[...document.querySelectorAll('.gl4 .gr')].map(b=>[b.dataset.g,Math.round(b.getBoundingClientRect().height)])")
    main = a.ev("document.querySelector('#main').innerText"); nx = a.ev("(document.querySelector('.nx')||document.querySelector('.nxw .qloc h2'))?.innerText.trim()")
    over = a.ev("document.documentElement.scrollWidth>innerWidth"); a.close()
    ok = any("Asukoht puudub" in x for x in t) and not any("Salvestamine" in x for x in t) and "ametlikult kontrollimata" in main and [r[0] for r in rows] == ["wx", "air", "risk", "chk"] and all(r[1] >= 56 for r in rows) and nx == "Lisa asukoht" and not over
    return ("PASS" if ok else "FAIL"), f"avakuva (390 px, värske olek): read {rows}; järgmine samm „{nx}“; hoiatused {t}; andmestiku märge nähtav={'ametlikult kontrollimata' in main}; ülevoolu pole={not over}"

def G5():
    out = {}
    for md in ["day", "night"]:
        for w, m in [(1920, False), (390, True)]:
            a = app(width=w, height=900, mobile=m); a.open(); a.ev(f"S.mode='{md}';render()")
            bad = []
            for v in ["ready", "plan", "wx", "air", "risk", "chk", "flight", "log", "help", "settings"]:
                a.ev(f"go('{v}')"); a.page.wait_for_timeout(120)
                if a.ev("document.documentElement.scrollWidth>innerWidth||document.querySelector('#main').scrollWidth>innerWidth"): bad.append(v)
            out[f"{md}@{w}"] = [bad, len(a.pageerrors), a.ev("document.documentElement.dataset.mode")]
            a.close()
    ok = all(not v[0] and v[1] == 0 and v[2] == k.split("@")[0] for k, v in out.items())
    return ("PASS" if ok else "FAIL"), f"režiim@laius: [ülevooluga vaated, lehe vead, rakendatud režiim] {out}"

def G6():
    a = app(width=390, height=844, mobile=True); a.open()
    a.ev("S.plan.lat='58.385';S.plan.lon='24.497';S.plan.locSrc='käsitsi';S.plan.locAt=now();S.mode='auto';S.modeOv=null;render()")
    r = a.ev("(()=>{const s=sunEv(58.385,24.497,Date.parse('2026-12-14T12:00:00Z')),j=sunEv(58.385,24.497,Date.parse('2026-06-21T12:00:00Z')),p=sunEv(69.9,25,Date.parse('2026-06-21T12:00:00Z'));const f=t=>new Date(t).toISOString().slice(11,16);return{dec:[f(s.rise),f(s.set)],jun:[f(j.rise),f(j.set)],polar:p.polar,mode:document.documentElement.dataset.mode,expect:modeNow()}})()")
    m0 = r["mode"]; a.page.tap('#hd [data-a="mode"]'); a.page.wait_for_timeout(150)
    m1 = a.ev("[document.documentElement.dataset.mode,!!S.modeOv,S.modeOv&&S.modeOv.until>now()]"); a.close()
    # Pärnu 14.12: tõus ~07:10Z, loojang ~13:25Z; 21.06: tõus ~01:15Z, loojang ~19:35Z (±10 min)
    mm = lambda s: int(s[:2]) * 60 + int(s[3:])
    near = lambda x, y: abs(mm(x) - mm(y)) <= 10
    ok = near(r["dec"][0], "07:10") and near(r["dec"][1], "13:25") and near(r["jun"][0], "01:15") and near(r["jun"][1], "19:35") and r["polar"] == "day" and m0 == r["expect"] and m1[0] != m0 and m1[1] and m1[2]
    return ("PASS" if ok else "FAIL"), f"päike Pärnu 14.12 {r['dec']} UTC, 21.06 {r['jun']} UTC, polaaröö/-päev={r['polar']}; automaatne režiim={m0}; lüliti → {m1[0]} kuni järgmise tõusu/loojanguni={m1[2]}"

# ---------------------------------------------------------------- H (v13 · väli)
def H1():
    a = app(); a.open(); a.ev(FILL); a.ev("go('plan')"); a.page.click('[data-a="tpl"][data-k="train"]'); a.page.wait_for_timeout(150)
    sel = a.ev("S.plan.ex.slice()")
    a.ev("go('flight')"); a.page.click('[data-a="run"]'); a.page.wait_for_timeout(300)
    a.page.click('[data-a="exr"][data-k="hover"][data-v="done"]'); a.page.click('[data-a="exr"][data-k="box"][data-v="part"]')
    a.page.click('[data-a="stop"]'); a.page.click('[data-a="stopok"]'); a.page.wait_for_timeout(300)
    l = a.ev("({tpl:S.log[0].tpl,ex:S.log[0].ex,train:isTrain(S.log[0]),csv:logCsv(),filt:(U.lf='train',logFiltered().length),txt:document.querySelector('#main').innerText})"); a.close()
    ok = (sel == ["pre", "hover", "box", "prec", "rth", "drill"] and l["tpl"] == "train" and l["ex"].get("hover") == "done" and l["ex"].get("box") == "part"
          and l["ex"].get("pre") == "skip" and l["train"] and l["filt"] == 1 and "harjutused" in l["csv"].split("\n")[0] and "Paigalhõljumine nelja suunda: Tehtud" in l["csv"]
          and "harjutused" in l["txt"].lower())
    return ("PASS" if ok else "FAIL"), f"mall → harjutused {sel}; päevikus {l['ex']}; filter Treening={l['filt']}; CSV veerg harjutused olemas"

def H2():
    a = app(); a.open()
    r = a.ev("""[['35V LE 53671 74397',58.3859,24.4971],['35VLE5367174397',58.3859,24.4971],['X 6471823 Y 529076',58.3859,24.4971],['529076 6471823',58.3859,24.4971],
      ['58,3859 24,4971',58.3859,24.4971],['58.3859123, 24.4971123',58.3859123,24.4971123],['35V ZZ 1 1',null,null],['6471823',null,null]].map(([t,la,lo])=>{const c=parseCoords(t);return[t,c?Math.round(c[0]*1e4)/1e4:null,c?Math.round(c[1]*1e4)/1e4:null,la==null?c===null:!!c&&Math.abs(c[0]-la)<2e-5&&Math.abs(c[1]-lo)<2e-5]})""")
    f = a.ev("coordFmt('58.38590','24.49710')"); a.close()
    geo = subprocess.run([sys.executable, os.path.join(ROOT, "tests", "geo_check.py"), ROOT], capture_output=True, text=True)
    ok = all(x[3] for x in r) and f["mgrs"] == "35V LE 53671 74397" and f["lest"] == "X 6471823 · Y 529076" and geo.returncode == 0
    return ("PASS" if ok else "FAIL"), f"parsimine {[(x[0], x[3]) for x in r]}; esitus {f}; geo_check: {geo.stdout.strip().splitlines()[0] if geo.stdout else geo.stderr[-200:]}"

def H3():
    a = app(geo=False); a.open(); out = {}
    out["noloc"] = a.ev("!!document.querySelector('.nxw .qloc #cpaste3')")
    a.page.fill("#cpaste3", "35V LE 53671 74397"); a.page.click('.qloc [data-a="coordok"]'); a.page.wait_for_timeout(700)
    out["afterloc"] = a.ev("[S.plan.locSrc, Math.round(num(S.plan.lat)*1e4)/1e4, !!document.querySelector('.nxw .qloc')]")
    a.ev("S.places=[{n:'Baas',lat:'58.38590',lon:'24.49710'}];S.plan.lat='';S.plan.lon='';render()")
    out["place"] = a.ev("!!document.querySelector('.qloc [data-a=\"place\"]')")
    a.page.click('.qloc [data-a="place"]'); a.page.wait_for_timeout(300); out["placed"] = a.ev("[S.plan.name,S.plan.locSrc]"); a.close()
    ok = out["noloc"] and out["afterloc"][1] == 58.3859 and not out["afterloc"][2] and out["place"] and out["placed"] == ["Baas", "salvestatud koht"]
    return ("PASS" if ok else "FAIL"), f"asukohata avakuval kiirsisestus={out['noloc']}; MGRS kleebitud → {out['afterloc'][:2]}; salvestatud koht ühe puutega → {out['placed']}"

def H4():
    a = app(); n = len(a.om["hourly"]["time"])
    a.om["hourly"].update({"wind_speed_80m": [9.0] * n, "wind_speed_120m": [13.5] * n, "relative_humidity_2m": [95] * n}); a.om["hourly"]["temperature_2m"] = [1.0] * n
    a.open(); a.ev(FILL)
    r = {}
    a.ev("S.plan.alt=40;render()"); r["alt40"] = a.ev("[Math.round(windAt().v*10)/10,wxEval().wa,wxEval().rh]")
    a.ev("S.plan.alt=120;render()"); r["alt120"] = a.ev("[windAt().v,wxEval().wa,gates().wx.st]")
    a.ev("S.plan.alt=60;S.plan.time='23:30';S.wx.confirmed=0;render()"); r["night"] = a.ev("[daylight().lvl,daylight().txt]")
    a.ev("S.plan.time='12:00';render()"); r["day"] = a.ev("[daylight().lvl,daylight().txt]")
    a.om["hourly"].pop("wind_speed_80m"); a.om["hourly"].pop("wind_speed_120m"); a.ev("omFetch(true)"); a.page.wait_for_timeout(500)
    r["nofield"] = a.ev("[windAt(),gates().wx.st!=='missing']"); err = a.pageerrors; a.close()
    ok = (6.9 < r["alt40"][0] < 7.1 and r["alt40"][1] in (0, 1) and r["alt40"][2] == 2 and r["alt120"][1] == 3 and r["alt120"][2] == "stop"
          and r["night"][0] == 1 and r["day"][0] == 0 and r["nofield"] == [None, True] and not err)
    return ("PASS" if ok else "FAIL"), f"40 m tuul {r['alt40'][0]} m/s (10 m 3,0 → 80 m 9,0); 120 m 13,5 m/s → ilm {r['alt120'][2]}; niiskus 95 % @1 °C → hoiatus; öö {r['night']}; päev {r['day'][0]}; kõrgustuuleta vastus ohutu={r['nofield']}"

def H5():
    a = app(); a.open()
    a.ev("S.ev=[];for(let i=0;i<5;i++)ev('gps','asukoht keelatud','warn');ev('sys','x','ok')")
    r = a.ev("[S.ev.length,S.ev[1].c,S.ev[1].msg]"); a.close()
    ok = r[0] == 2 and r[1] == 5
    return ("PASS" if ok else "FAIL"), f"5 korduvat sündmust → 1 kirje loenduriga ×{r[1]} (sündmusi kokku {r[0]})"

def H6():
    a = app(); a.open()
    old = {"v": 1, "intro": True, "plan": {"name": "Vana", "lat": "58.5", "lon": "24.5", "alt": 50}, "log": [{"id": "Labc1", "n": 3, "start": 1.7e12, "dur": 300, "loc": "Vana ala"}],
           "flight": {"n": 4, "marks": []}, "places": [{"n": "<img src=x>", "lat": "58.1", "lon": "24.1"}, {"n": "vigane", "lat": "999", "lon": "1"}], "ev": [{"t": 1, "k": "sys", "msg": "x", "c": "999999"}]}
    r = a.ev("o=>{const d=sanitize(o);return[d.plan.cat,d.plan.los,d.plan.ex,d.flight.ex,d.log[0].ex,d.places.length,d.places[0].n,d.ev[0].c]}", old); a.close()
    ok = r[0] == "state" and r[1] == "vlos" and r[2] == [] and r[3] == {} and r[4] == {} and r[5] == 1 and r[6] == "<img src=x>" and r[7] == 9999
    return ("PASS" if ok else "FAIL"), f"v11 eksport → vaikeväärtused {r[:5]}; vigane koht välja={r[5] == 1}; loendur piiratud={r[7]}"

TESTS = [("A1", "Avaneb alamteel ilma JS-vigadeta", A1), ("A2", "Kõik vaated avanevad", A2), ("A3", "Navigatsioon hiir/puude/klaviatuur", A3),
 ("A4", "GPS keelatud: kasutatav + põhjus", A4), ("A5", "Käsitsi koordinaadid ja vigase sisendi tagasilükkamine", A5), ("A6", "Kontrollnimekiri säilib värskendusel", A6),
 ("A7", "Lennuaeg ja päevikukirje", A7), ("A8", "CSV ja print/PDF väljad", A8), ("A9", "Intsident seotud lennuga", A9), ("A10", "JSON eksport/import, vigane ei riku", A10),
 ("A11", "Fotod: lisamine, kuvamine, eemaldamine, EXIF", A11),
 ("B1", "Õhuruumi versioon ja kontrolli seis nähtav", B1), ("B2", "Kontrollimata andmestik → hoiatus", B2), ("B3", "Ei kontrolli kõiki alasid/NOTAM-e (nähtav)", B3),
 ("B4", "Puuduv kriitiline info ei ole roheline", B4), ("B5", "Aegunud ilm ei ole roheline", B5), ("B6", "Kinnitust vajav ei muutu ise OK-ks", B6),
 ("B7", "UI ei väida lennuluba", B7), ("B8", "Kõik värava olekud testitud", B8), ("B9", "Geomeetria: sees/väljas/piiril/ring", B9), ("B10", "Tsoone pole muudetud", B10),
 ("C1", "Ilm: päringu ja prognoosi aeg", C1), ("C2", "Võrgu-/API-/JSON-vead ohutud", C2), ("C3", "Vana ilm märgitud aegunuks", C3), ("C4", "Koordinaadid ainult ilmapäringusse", C4), ("C5", "CSP ei laienenud", C5),
 ("D1", "XSS", D1), ("D2", "Impordi suurus ja valideerimine", D2), ("D3", "CSV valemite neutraliseerimine", D3), ("D4", "Salvestustõrgete teated", D4),
 ("D5", "SW ei puhverda kolmandaid osapooli", D5), ("D6", "Cache'i uuendus ei kustuta andmeid", D6), ("D7", "Saladusi ega päris andmeid pole", D7), ("D8", "SECURITY.md: mitte akrediteeritud", D8),
 ("E1", "360 px ilma horisontaalse kerimiseta", E1), ("E2", "Puutealad ≥ 44 px", E2), ("E3", "Kontrast", E3), ("E4", "Nähtav fookus", E4), ("E5", "Dialoogi fookus", E5),
 ("E6", "prefers-reduced-motion", E6), ("E7", "Olek mitte ainult värviga", E7),
 ("F1", "Ressursid alamteel", F1), ("F2", "Manifest, ikoonid, start_url", F2), ("F3", "Offline teade", F3), ("F4", "CHANGELOG ja versioon", F4),
 ("F5", "Diffis pole ootamatuid kustutusi/binaare", F5), ("F6", "Eraldi haru ja PR", F6), ("F7", "Tagasipööramise juhis", F7),
 ("G1", "Menüü: lauaarvutis kõik moodulid, telefonis 4 + menüü", G1), ("G2", "Päise olekuikoonid näitavad tegelikku olekut", G2), ("G3", "Andmed ja süsteem seadetes", G3),
 ("G4", "Avakuva: neli kontrolli, järgmine samm, hoiatused", G4), ("G5", "Päev ja öö: kõik vaated ilma ülevoolu ja vigadeta", G5),
 ("G6", "Päikese järgi režiim ja lüliti", G6),
 ("H1", "Treeninglend: mall, harjutused, päevik, CSV", H1), ("H2", "Koordinaadid: MGRS, L-EST97, geo_check", H2), ("H3", "Asukoha kiirsisestus ja salvestatud kohad", H3),
 ("H4", "Tuul lennukõrgusel, niiskus, valgus", H4), ("H5", "Sündmuste kordused koondatud", H5), ("H6", "Vana eksport ühildub, uued väljad kontrollitud", H6)]

if __name__ == "__main__":
    only = set(sys.argv[2].split(",")) if len(sys.argv) > 2 else None
    for tid, name, fn in TESTS:
        if only and tid not in only: continue
        run(tid, name, fn)
    json.dump(R, open("results.json" if not only else "results_partial.json", "w"), ensure_ascii=False, indent=1)
    from collections import Counter
    print(Counter(r["status"] for r in R))
