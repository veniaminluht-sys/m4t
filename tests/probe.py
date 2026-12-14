import json, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from harness import App
root = sys.argv[1]; port = int(sys.argv[2]) if len(sys.argv) > 2 else 8765
a = App(root, port)
res = {}
p = a.open()
views = a.ev("Object.keys(VIEWS)")
res["views"] = {}
for v in views:
    if v == "inc": continue
    a.ev(f"go('{v}')"); p.wait_for_timeout(150)
    res["views"][v] = {"len": a.ev("document.querySelector('#main').innerText.length"),
                       "h1": a.ev("(document.querySelector('#main h1')||{}).innerText||''")[:60]}
res["scenarios"] = a.ev(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "scenarios.js")).read(), {})
res["console_errors"] = [c for c in a.console if c[0] in ("error",)]
res["pageerrors"] = a.pageerrors
res["external_requests"] = a.external
print(json.dumps(res, ensure_ascii=False, indent=1))
a.close()
