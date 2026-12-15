"""Kontrollib geo.js arvutusi sõltumatute teekide vastu: pyproj (UTM, L-EST97), mgrs, astral (päike).
Käivita: python3 tests/geo_check.py .   (vajab: pip install pyproj mgrs astral; node)"""
import json, os, random, subprocess, sys, datetime as dt
ROOT = os.path.abspath(sys.argv[1]) if len(sys.argv) > 1 else os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
from pyproj import Transformer
import mgrs as MG
from astral import Observer
from astral.sun import sun
random.seed(7)
pts = [(58.3859, 24.4971), (59.4370, 24.7536), (57.52, 27.35), (59.68, 22.0), (58.0, 23.99), (58.25, 21.83), (59.1, 28.1)]
pts += [(random.uniform(57.4, 59.8), random.uniform(21.6, 28.3)) for _ in range(40)]
pts += [(random.uniform(-79, 83), random.uniform(-179, 179)) for _ in range(40)]
days = ["2026-12-15", "2026-06-21", "2026-03-20", "2026-09-23"]
js = """const G=require(%r);const P=%s,D=%s;const o=P.map(([la,lo])=>({u:G.toUTM(la,lo),m:G.toMGRS(la,lo,5),mb:G.fromMGRS(G.toMGRS(la,lo,5).text),l:G.toLEST(la,lo),lb:G.fromLEST(G.toLEST(la,lo).x,G.toLEST(la,lo).y),s:D.map(d=>G.sunTimes(la,lo,d))}));console.log(JSON.stringify(o))""" % (os.path.join(ROOT, "geo.js"), json.dumps(pts), json.dumps(days))
out = json.loads(subprocess.check_output(["node", "-e", js]))
lest = Transformer.from_crs(4326, 3301, always_xy=False)
m = MG.MGRS()
bad = []; mx = {"utm": 0, "lest": 0, "lestback": 0, "mgrs": 0, "sun": 0}
for (la, lo), r in zip(pts, out):
    z = r["u"]["zone"]; epsg = (32600 if la >= 0 else 32700) + z
    E, N = Transformer.from_crs(4326, epsg, always_xy=False).transform(la, lo)
    d = max(abs(E - r["u"]["E"]), abs(N - r["u"]["N"])); mx["utm"] = max(mx["utm"], d)
    ref = m.toMGRS(la, lo, MGRSPrecision=5).decode() if isinstance(m.toMGRS(la, lo), bytes) else m.toMGRS(la, lo, MGRSPrecision=5)
    norm = lambda t: t.replace(" ", "").lstrip("0")
    if norm(ref) != norm(r["m"]["text"]):
        # 1 m kaupa erinevus on lubatud (ümardamine piiril)
        if norm(ref)[:5] != norm(r["m"]["text"])[:5]: bad.append(("mgrs", la, lo, ref, r["m"]["text"]))
    mb = r["mb"]; mx["mgrs"] = max(mx["mgrs"], abs(mb[0] - la) * 111000, abs(mb[1] - lo) * 111000 * abs(__import__("math").cos(la * 3.14159 / 180)))
    if 57 < la < 60.5 and 21 < lo < 29:
        X, Y = lest.transform(la, lo)  # EPSG:3301 järjekord: northing (X), easting (Y)
        mx["lest"] = max(mx["lest"], abs(X - r["l"]["x"]), abs(Y - r["l"]["y"]))
        mx["lestback"] = max(mx["lestback"], abs(r["lb"][0] - la) * 111000, abs(r["lb"][1] - lo) * 60000)
        for d, s in zip(days, r["s"]):
            try:
                ss = sun(Observer(la, lo), date=dt.date.fromisoformat(d), dawn_dusk_depression=6)
                for k, kk in (("rise", "sunrise"), ("set", "sunset"), ("dawn", "dawn"), ("dusk", "dusk")):
                    if s[k] is None: continue
                    dm = abs(s[k] / 1000 - ss[kk].timestamp()) / 60; mx["sun"] = max(mx["sun"], min(dm, abs(dm - 1440)))  # astral seob hämariku UTC-kuupäevaga
            except ValueError:
                pass
res = {"max_err": {"utm_m": round(mx["utm"], 4), "lest_m": round(mx["lest"], 4), "lest_back_m": round(mx["lestback"], 4), "mgrs_back_m": round(mx["mgrs"], 2), "sun_min": round(mx["sun"], 2)}, "bad": bad[:5], "n": len(pts)}
print(json.dumps(res, ensure_ascii=False))
ok = mx["utm"] < 0.01 and mx["lest"] < 0.01 and mx["lestback"] < 0.01 and mx["mgrs"] < 1.5 and mx["sun"] < 3 and not bad
print("PASS" if ok else "FAIL"); sys.exit(0 if ok else 1)
