// Vercel Serverless Function: GET /api/stocks?t=PETR4,VALE3[&debug=1]
// Requer a variável de ambiente BRAPI_TOKEN (token gratuito em brapi.dev).
const n = (v) => (typeof v === "number" && isFinite(v) ? v : null);
const pick = (...vs) => { for (const v of vs) if (n(v) !== null) return v; return null; };
const pct = (v) => (v === null ? null : Math.abs(v) <= 3 ? v * 100 : v); // fração -> %

function map(r) {
  const ks = r.defaultKeyStatistics || {};
  const fd = r.financialData || {};
  const p = n(r.regularMarketPrice);
  let pl = pick(r.priceEarnings, ks.trailingPE);
  let lpa = pick(r.earningsPerShare, ks.trailingEps);
  let pvp = pick(ks.priceToBook);
  let vpa = pick(ks.bookValue);
  if (lpa === null && p && pl) lpa = p / pl;
  if (pl === null && p && lpa) pl = p / lpa;
  if (vpa === null && p && pvp) vpa = p / pvp;
  if (pvp === null && p && vpa) pvp = p / vpa;
  const ebitda = n(fd.ebitda);
  const dl = ebitda && n(fd.totalDebt) !== null && n(fd.totalCash) !== null
    ? (fd.totalDebt - fd.totalCash) / ebitda : null;
  const r2 = (v) => (v === null ? null : Math.round(v * 100) / 100);
  return {
    t: r.symbol, p: r2(p), lpa: r2(lpa), vpa: r2(vpa), pl: r2(pl), pvp: r2(pvp),
    dy: r2(pct(pick(ks.dividendYield, ks.trailingAnnualDividendYield))),
    roe: r2(pct(pick(fd.returnOnEquity))),
    ml: r2(pct(pick(fd.profitMargins, ks.profitMargins))),
    dl: r2(dl),
  };
}

async function one(t, token) {
  const url = `https://brapi.dev/api/quote/${encodeURIComponent(t)}?fundamental=true&modules=defaultKeyStatistics,financialData`;
  const res = await fetch(url, { headers: token ? { Authorization: `Bearer ${token}` } : {} });
  if (!res.ok) return { t, error: res.status };
  const j = await res.json();
  return { t, raw: (j.results || [])[0] };
}

export default async function handler(req, res) {
  const token = process.env.BRAPI_TOKEN;
  const list = String(req.query.t || "").toUpperCase().split(",")
    .filter((x) => /^[A-Z0-9]{4,6}$/.test(x)).slice(0, 8);
  if (!list.length) return res.status(400).json({ error: "informe ?t=PETR4,VALE3" });
  const out = await Promise.all(list.map((t) => one(t, token).catch(() => ({ t, error: "falha" }))));
  if (req.query.debug) return res.status(200).json(out); // mostra o JSON bruto da brapi
  res.setHeader("Cache-Control", "s-maxage=900, stale-while-revalidate=3600");
  res.status(200).json(out.map((o) => (o.raw ? map(o.raw) : { t: o.t, error: o.error || "sem dados" })));
}
