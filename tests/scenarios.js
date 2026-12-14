// Evaluated inside the page. Builds gate states through the app's own globals.
// Returns an object of scenario -> {verdict, gates} so baseline and new builds can be compared.
async (opts) => {
  const LOC = opts.loc || ["58.60000", "25.20000"];          // test location away from AIP zones
  const reset = () => { S = fresh(); S.intro = true; _ACk = ""; U.net = true; };
  const loc = () => { S.plan.lat = LOC[0]; S.plan.lon = LOC[1]; S.plan.locSrc = "käsitsi"; S.plan.locAt = now();
                      S.plan.date = localDate(); S.plan.time = hhmm(now()); S.plan.alt = 60; S.plan.radius = 1000; _ACk = ""; };
  const wx = async () => { await omFetch(true); };
  const wxok = () => { S.wx.confirmed = now() + 1; };
  const air = () => { AIRQ.forEach(q => S.air.a[q[0]] = 0); S.air.confirmed = now(); };
  const risk = () => { RISKS.forEach(r => S.risk.l[r[0]] = 0); S.risk.confirmed = now(); };
  const chk = () => { CK_ALL.forEach(k => { S.chk[k] = "ok"; S.chkM[k] = true; }); };
  const snap = () => { const G = computeGates(); const v = verdict(G);
    return { v: v.k, h: v.h.join(" "), s: v.s, g: Object.fromEntries(Object.entries(G).map(([k, x]) => [k, x.st + " | " + x.sum])),
             btn: (startB("") .match(/class="btn ([a-z]+)/) || [])[1], btnText: startB("").replace(/<[^>]+>/g, "").trim() }; };
  const out = {};
  const run = async (name, fn) => { reset(); try { await fn(); out[name] = snap(); } catch (e) { out[name] = { error: String(e) }; } };

  await run("fresh", async () => {});
  await run("all_done", async () => { loc(); await wx(); wxok(); air(); risk(); chk(); });
  await run("auto_wx_no_confirm", async () => { S.auto = true; loc(); await wx(); air(); risk(); chk(); });
  await run("wx_stale_6h", async () => { loc(); await wx(); wxok(); const t = now() - 6 * 3600e3;
      S.wx.at = t; Object.values(S.wx.f).forEach(f => f.at = t); S.wx.confirmed = t + 1; air(); risk(); chk(); });
  await run("wx_other_location", async () => { loc(); await wx(); wxok(); S.plan.lat = "58.00000"; S.plan.lon = "25.50000"; _ACk = ""; air(); risk(); chk(); });
  await run("wx_missing", async () => { loc(); air(); risk(); chk(); });
  await run("wx_partial", async () => { loc(); await wx(); delete S.wx.f.vis; wxok(); air(); risk(); chk(); });
  await run("wx_stop_wind", async () => { loc(); await wx(); S.wx.f.w.v = "14"; wxok(); air(); risk(); chk(); });
  await run("wx_warn_unconfirmed", async () => { S.auto = false; loc(); await wx(); S.wx.f.w.v = "7.5"; air(); risk(); chk(); });
  await run("air_unchecked", async () => { loc(); await wx(); wxok(); risk(); chk(); });
  await run("air_partial", async () => { loc(); await wx(); wxok(); S.air.a.map = 0; S.air.a.notam = 0; risk(); chk(); });
  await run("air_answered_unconfirmed", async () => { loc(); await wx(); wxok(); AIRQ.forEach(q => S.air.a[q[0]] = 0); risk(); chk(); });
  await run("air_red_answer", async () => { loc(); await wx(); wxok(); air(); S.air.a.notam = 2; risk(); chk(); });
  await run("no_location", async () => { air(); risk(); chk(); });
  await run("risk_partial", async () => { loc(); await wx(); wxok(); air(); S.risk.l.wind = 0; chk(); });
  await run("risk_unconfirmed", async () => { loc(); await wx(); wxok(); air(); RISKS.forEach(r => S.risk.l[r[0]] = 2); chk(); });
  await run("chk_bad", async () => { loc(); await wx(); wxok(); air(); risk(); chk(); S.chk.prop = "bad"; });
  await run("chk_partial", async () => { loc(); await wx(); wxok(); air(); risk(); chk(); delete S.chk.prop; });
  await run("chk_auto_wx_only_unconfirmed_wx", async () => { S.auto = true; loc(); await wx(); air(); risk();
      CK_ALL.forEach(k => { if (!["wind","precip","vis","tempc"].includes(k)) { S.chk[k] = "ok"; S.chkM[k] = true; } }); autoChk(); });
  await run("forecast_time_not_covered", async () => { loc(); S.plan.date = "2027-03-01"; S.plan.time = "12:00"; await wx(); wxok(); air(); risk(); chk(); });
  if (typeof APP_META !== "undefined") {
    const A = APP_META.datasets.airspace, keep = Object.assign({}, A);
    const today = localDate();
    await run("all_done_dataset_verified", async () => { Object.assign(A, {status:"verified", verifiedAt: today, verifiedBy:"TEST"}); loc(); await wx(); wxok(); air(); risk(); chk(); });
    await run("verified_wx_stale", async () => { Object.assign(A, {status:"verified", verifiedAt: today, verifiedBy:"TEST"}); loc(); await wx(); wxok(); const t = now() - 6 * 3600e3;
      S.wx.at = t; S.wx.confirmed = t + 1; air(); risk(); chk(); });
    await run("verified_in_previous_cycle", async () => { Object.assign(A, {status:"verified", verifiedAt: "2026-10-02", verifiedBy:"TEST"}); loc(); await wx(); wxok(); air(); risk(); chk(); });
    await run("verified_without_verifier", async () => { Object.assign(A, {status:"verified", verifiedAt: today, verifiedBy:null}); loc(); await wx(); wxok(); air(); risk(); chk(); });
    Object.assign(A, keep);
  }
  return out;
}
