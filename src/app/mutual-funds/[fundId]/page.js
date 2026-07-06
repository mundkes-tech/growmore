"use client";
import React, { useEffect, useMemo, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { formatCurrency as formatCurrencyUtil } from "@/lib/format";

import {
  ResponsiveContainer,
  LineChart,
  ComposedChart,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
  Line
} from "recharts";

function Badge({ children, color = "bg-emerald-50 text-emerald-700" }) {
  return (
    <span className={`inline-block px-2 py-1 rounded text-xs font-semibold ${color}`}>{children}</span>
  );
}

function formatCurrency(x, forceFull = false) {
  if (x === null || x === undefined || Number.isNaN(x)) return "-";
  return formatCurrencyUtil(x, forceFull);
}


export default function MutualFundDetails() {
  const { fundId } = useParams();
  const [fund, setFund] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [navRange, setNavRange] = useState("1Y");

  // calculator state
  const [sipAmount, setSipAmount] = useState(0);
  const [sipYears, setSipYears] = useState(0);
  const [lumpsumAmount, setLumpsumAmount] = useState(0);
  const [lumpsumYears, setLumpsumYears] = useState(0);
  const [swpAmount, setSwpAmount] = useState(0);
  const [swpYears, setSwpYears] = useState(0);
  const [stepUpPercent, setStepUpPercent] = useState(0);

  useEffect(() => {
    if (!fundId) return;
    setLoading(true);
    setError(null);
    fetch(`https://api.mfapi.in/mf/${fundId}`)
      .then((res) => {
        if (!res.ok) throw new Error("Network response was not ok");
        return res.json();
      })
      .then((data) => {
        setFund(data);
        setLoading(false);
      })
      .catch((err) => {
        console.error(err);
        setError("Failed to fetch fund details");
        setLoading(false);
      });
  }, [fundId]);

  const meta = fund?.meta;
  const latestNav = fund?.data?.[0];

  // Build NAV history array
  const fullNavHistory = useMemo(() => {
    if (!fund?.data) return [];
    return fund.data
      .map((d) => ({ date: d.date, nav: parseFloat(d.nav) }))
      .filter((d) => !Number.isNaN(d.nav));
  }, [fund]);

  // Define available ranges
  const navRanges = useMemo(() => ({
    "1D": 1,
    "1M": 22,
    "6M": 132,
    "1Y": 264,
    "3Y": 264 * 3,
    "5Y": 264 * 5,
    "All": fullNavHistory.length
  }), [fullNavHistory.length]);

  // Slice NAV history based on range
  const navHistory = useMemo(() => {
    if (!fullNavHistory.length) return [];
    const ordered = [...fullNavHistory].reverse(); // oldest → newest

    if (navRange === "All") return ordered;
    const cnt = navRanges[navRange] || 22;
    return ordered.slice(-cnt);
  }, [fullNavHistory, navRange, navRanges]);

  // Derived CAGR
  const derivedReturns = useMemo(() => {
    if (!navHistory || navHistory.length < 2) return { cagr: 0, annualPct: 0 };
    const first = navHistory[0].nav;
    const last = navHistory[navHistory.length - 1].nav;
    const years = Math.max(1 / 252, navHistory.length / 252);
    const cagr = Math.pow(last / first, 1 / years) - 1;
    return { cagr, annualPct: cagr * 100 };
  }, [navHistory]);

  const monthlyRate = useMemo(() => Math.pow(1 + derivedReturns.cagr, 1 / 12) - 1, [derivedReturns]);

  // Calculators
  function calcSIP(monthlyContribution, years, monthlyRateLocal, stepUpAnnualPct = 0) {
    const months = Math.round(years * 12);
    let fv = 0;
    let contribution = monthlyContribution;
    for (let m = 1; m <= months; m++) {
      fv = fv * (1 + monthlyRateLocal) + contribution;
      if (stepUpAnnualPct > 0 && m % 12 === 0) contribution *= 1 + stepUpAnnualPct / 100;
    }
    return fv;
  }

  function calcLumpsum(pv, years, monthlyRateLocal) {
    const months = Math.round(years * 12);
    return pv * Math.pow(1 + monthlyRateLocal, months);
  }

  function requiredCorpusForSWP(monthlyWithdrawal, years, monthlyRateLocal, stepUpAnnualPct = 0) {
    const months = Math.round(years * 12);
    if (!stepUpAnnualPct) {
      if (!monthlyRateLocal) return monthlyWithdrawal * months;
      return monthlyWithdrawal * (1 - Math.pow(1 + monthlyRateLocal, -months)) / monthlyRateLocal;
    }
    let lo = 0, hi = monthlyWithdrawal * months * 10;
    for (let i = 0; i < 60; i++) {
      const mid = (lo + hi) / 2;
      let balance = mid;
      let w = monthlyWithdrawal;
      for (let m = 1; m <= months; m++) {
        balance = balance * (1 + monthlyRateLocal) - w;
        if (m % 12 === 0) w *= 1 + stepUpAnnualPct / 100;
        if (balance < -1e9) break;
      }
      if (balance < 0) lo = mid; else hi = mid;
    }
    return hi;
  }

  function simulateSWP(startCorpus, monthlyWithdrawal, years, monthlyRateLocal, stepUpAnnualPct = 0) {
    const months = Math.round(years * 12);
    let balance = startCorpus;
    let w = monthlyWithdrawal;
    for (let m = 1; m <= months; m++) {
      balance = balance * (1 + monthlyRateLocal) - w;
      if (m % 12 === 0) w *= 1 + stepUpAnnualPct / 100;
      if (balance < 0) return { ended: true, month: m, balance };
    }
    return { ended: false, balance };
  }

  const sipResult = useMemo(() => {
    const fv = calcSIP(sipAmount, sipYears, monthlyRate, 0);
    return { fv, invested: sipAmount * sipYears * 12 };
  }, [sipAmount, sipYears, monthlyRate]);

  const stepupSipResult = useMemo(() => {
    const fv = calcSIP(sipAmount, sipYears, monthlyRate, stepUpPercent);
    return { fv };
  }, [sipAmount, sipYears, monthlyRate, stepUpPercent]);

  const lumpsumResult = useMemo(() => {
    const fv = calcLumpsum(lumpsumAmount, lumpsumYears, monthlyRate);
    return { fv };
  }, [lumpsumAmount, lumpsumYears, monthlyRate]);

  const swpRequiredCorpus = useMemo(() => {
    const corpus = requiredCorpusForSWP(swpAmount, swpYears, monthlyRate, 0);
    return { corpus };
  }, [swpAmount, swpYears, monthlyRate]);

  const stepupSwpRequiredCorpus = useMemo(() => {
    const corpus = requiredCorpusForSWP(swpAmount, swpYears, monthlyRate, stepUpPercent);
    return { corpus };
  }, [swpAmount, swpYears, monthlyRate, stepUpPercent]);

  return (
    <main className="w-full min-h-screen bg-gradient-to-br from-gray-50 via-green-50 to-gray-100 p-4">
      <div className="w-full max-w-6xl mx-auto py-6">
        <Link href="/mutual-funds" className="text-emerald-600 hover:underline mb-4 inline-block">← Back to Mutual Funds</Link>
        {loading && <div className="text-emerald-700 animate-pulse">Loading fund details...</div>}
        {error && <div className="text-red-500">{error}</div>}

        {fund && (
          <div className="rounded-2xl shadow-xl border border-gray-200 bg-white overflow-hidden">
            {/* Header */}
            <div className="bg-gradient-to-r from-emerald-200 to-gray-100 p-6 flex items-center gap-4">
              <div className="w-14 h-14 rounded-full bg-white/70 flex items-center justify-center text-2xl font-bold text-emerald-700">
                {meta?.fund_house?.[0] || "F"}
              </div>
              <div className="flex-1">
                <h1 className="text-2xl sm:text-3xl font-extrabold text-emerald-900 mb-1">{meta?.scheme_name}</h1>
                <div className="flex gap-2 flex-wrap">
                  {meta?.scheme_type && <Badge>{meta.scheme_type}</Badge>}
                  {meta?.scheme_category && <Badge color="bg-gray-100 text-gray-700">{meta.scheme_category}</Badge>}
                </div>
              </div>
            </div>

            {/* Fund info */}
            <div className="p-6 grid grid-cols-1 sm:grid-cols-3 gap-4 border-b border-gray-100 bg-gradient-to-br from-gray-50 via-green-50 to-gray-100">
              <div>
                <div className="text-xs text-gray-500 mb-1">AMC</div>
                <div className="font-semibold text-emerald-900">{meta?.fund_house}</div>
              </div>
              <div>
                <div className="text-xs text-gray-500 mb-1">Scheme Code</div>
                <div className="font-semibold text-emerald-900">{meta?.scheme_code}</div>
              </div>
              <div>
                <div className="text-xs text-gray-500 mb-1">Latest NAV</div>
                <div className="text-2xl font-bold text-emerald-700">{latestNav ? `₹${latestNav.nav}` : "N/A"}</div>
                <div className="text-xs text-gray-500">{latestNav ? `as of ${latestNav.date}` : ""}</div>
              </div>
            </div>

            {/* Chart & range selector */}
            <div className="p-4">
              <div className="flex items-center gap-3 mb-4 flex-wrap">
                <div className="font-semibold text-emerald-900">NAV History</div>
                {Object.keys(navRanges).map((range) => (
                  <button
                    key={range}
                    onClick={() => setNavRange(range)}
                    className={`px-3 py-1 rounded-full text-xs font-semibold border transition-colors ${navRange === range ? 'bg-emerald-500 text-white border-emerald-500' : 'bg-white text-emerald-700 border-emerald-200 hover:bg-emerald-50'}`}
                  >
                    {range}
                  </button>
                ))}
                <div className="ml-auto text-sm text-gray-600">Derived annual return: <span className="font-semibold">{(derivedReturns.annualPct || 0).toFixed(2)}%</span></div>
              </div>

              <div className="w-full h-80 bg-white rounded-2xl shadow flex items-center justify-center p-4">
                {navHistory && navHistory.length > 0 ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={navHistory} margin={{ left: 10, right: 30, top: 10, bottom: 10 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                      <XAxis
                        dataKey="date"
                        tickFormatter={(strDate, index) => {
                          const total = navHistory.length;
                          if (total > 20 && index % Math.floor(total / 10) !== 0) return "";
                          return strDate.slice(0, 7);
                        }}
                        tick={{ fill: '#047857', fontSize: 12 }}
                      />
                      <YAxis tick={{ fill: '#047857', fontSize: 12 }} width={80} />
                      <Tooltip formatter={(value) => formatCurrency(value)} />
                      <Line type="monotone" dataKey="nav" stroke="#10b981" dot={false} strokeWidth={2} />
                    </LineChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="text-gray-500">No NAV history available.</div>
                )}
              </div>
            </div>


            {/* Calculators */}
            <div className="p-6 border-t border-gray-100 bg-gray-50">
              <h2 className="text-xl font-bold text-emerald-900 mb-4">Calculators (based on selected NAV history)</h2>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* SIP */}
                <div className="bg-white rounded-xl p-4 shadow">
                  <div className="flex items-center justify-between mb-2">
                    <div>
                      <div className="text-sm text-gray-500">SIP Calculator</div>
                      <div className="text-lg font-semibold text-emerald-800">Monthly SIP — {formatCurrency(sipAmount)}</div>
                    </div>
                    <div className="text-sm text-gray-500">Est. annual return: <span className="font-semibold">{(derivedReturns.annualPct||0).toFixed(2)}%</span></div>
                  </div>
                  <div className="space-y-2 mb-3">
                    <label className="text-xs text-gray-500">Monthly contribution</label>
                    <input type="number" value={sipAmount} onChange={(e)=>setSipAmount(Number(e.target.value))} className="w-full rounded px-3 py-2 border" />
                    <label className="text-xs text-gray-500">Years</label>
                    <input type="number" value={sipYears} onChange={(e)=>setSipYears(Number(e.target.value))} className="w-full rounded px-3 py-2 border" />
                    <label className="text-xs text-gray-500">Annual step-up (%)</label>
                    <input type="number" value={stepUpPercent} onChange={(e)=>setStepUpPercent(Number(e.target.value))} className="w-full rounded px-3 py-2 border" />
                  </div>
                  <div className="pt-2 border-t flex flex-col gap-2">
                    <div className="flex justify-between text-sm items-center gap-2" title={formatCurrency(sipAmount * sipYears * 12, true)}>
                      <div className="text-gray-600">Invested</div>
                      <div className="font-semibold text-gray-900 break-all text-right">{formatCurrency(sipAmount * sipYears * 12)}</div>
                    </div>
                    <div className="flex justify-between text-sm items-center gap-2" title={formatCurrency(sipResult.fv, true)}>
                      <div className="text-gray-600">Future value (no step-up)</div>
                      <div className="font-semibold text-gray-900 break-all text-right">{formatCurrency(sipResult.fv)}</div>
                    </div>
                    <div className="flex justify-between text-sm items-center gap-2" title={formatCurrency(stepupSipResult.fv, true)}>
                      <div className="text-gray-600">Future value (with step-up {stepUpPercent}%)</div>
                      <div className="font-semibold text-gray-900 break-all text-right">{formatCurrency(stepupSipResult.fv)}</div>
                    </div>
                  </div>
                </div>

                {/* Lumpsum */}
                <div className="bg-white rounded-xl p-4 shadow">
                  <div className="flex items-center justify-between mb-2">
                    <div>
                      <div className="text-sm text-gray-500">Lumpsum Calculator</div>
                      <div className="text-lg font-semibold text-emerald-800">Invest — {formatCurrency(lumpsumAmount)}</div>
                    </div>
                    <div className="text-sm text-gray-500">Est. annual return: <span className="font-semibold">{(derivedReturns.annualPct||0).toFixed(2)}%</span></div>
                  </div>
                  <div className="space-y-2 mb-3">
                    <label className="text-xs text-gray-500">Amount</label>
                    <input type="number" value={lumpsumAmount} onChange={(e)=>setLumpsumAmount(Number(e.target.value))} className="w-full rounded px-3 py-2 border" />
                    <label className="text-xs text-gray-500">Years</label>
                    <input type="number" value={lumpsumYears} onChange={(e)=>setLumpsumYears(Number(e.target.value))} className="w-full rounded px-3 py-2 border" />
                  </div>
                  <div className="pt-2 border-t flex flex-col gap-2">
                    <div className="flex justify-between text-sm items-center gap-2" title={formatCurrency(lumpsumResult.fv, true)}>
                      <div className="text-gray-600">Future value</div>
                      <div className="font-semibold text-gray-900 break-all text-right">{formatCurrency(lumpsumResult.fv)}</div>
                    </div>
                    <div className="text-xs text-gray-500">(Assumes returns = derived annualized rate from selected NAV history)</div>
                  </div>
                </div>

                {/* SWP */}
                <div className="bg-white rounded-xl p-4 shadow">
                  <div className="flex items-center justify-between mb-2">
                    <div>
                      <div className="text-sm text-gray-500">SWP Calculator</div>
                      <div className="text-lg font-semibold text-emerald-800">Monthly withdrawal — {formatCurrency(swpAmount)}</div>
                    </div>
                    <div className="text-sm text-gray-500">Est. annual return: <span className="font-semibold">{(derivedReturns.annualPct||0).toFixed(2)}%</span></div>
                  </div>
                  <div className="space-y-2 mb-3">
                    <label className="text-xs text-gray-500">Monthly withdrawal</label>
                    <input type="number" value={swpAmount} onChange={(e)=>setSwpAmount(Number(e.target.value))} className="w-full rounded px-3 py-2 border" />
                    <label className="text-xs text-gray-500">Years</label>
                    <input type="number" value={swpYears} onChange={(e)=>setSwpYears(Number(e.target.value))} className="w-full rounded px-3 py-2 border" />
                    <label className="text-xs text-gray-500">Annual step-up (%)</label>
                    <input type="number" value={stepUpPercent} onChange={(e)=>setStepUpPercent(Number(e.target.value))} className="w-full rounded px-3 py-2 border" />
                  </div>
                  <div className="pt-2 border-t flex flex-col gap-2">
                    <div className="flex justify-between text-sm items-center gap-2" title={formatCurrency(swpRequiredCorpus.corpus, true)}>
                      <div className="text-gray-600">Corpus needed (no step-up)</div>
                      <div className="font-semibold text-gray-900 break-all text-right">{formatCurrency(swpRequiredCorpus.corpus)}</div>
                    </div>
                    <div className="flex justify-between text-sm items-center gap-2" title={formatCurrency(stepupSwpRequiredCorpus.corpus, true)}>
                      <div className="text-gray-600 font-medium">Corpus needed (with {stepUpPercent}% step-up)</div>
                      <div className="font-semibold text-gray-900 break-all text-right">{formatCurrency(stepupSwpRequiredCorpus.corpus)}</div>
                    </div>
                    <div className="text-xs text-gray-500">(Back-of-envelope using derived returns; simulated monthly)</div>
                  </div>
                </div>

                {/* Demo: simulate SWP depletion given current corpus = latest NAV * 1000 (example) */}
                <div className="bg-white rounded-xl p-4 shadow">
                  <div className="text-sm text-gray-500 mb-2">SWP Simulator (example)</div>
                  <div className="text-xs text-gray-500 mb-3">Start corpus (example uses latest NAV × 1000; replace with actual corpus)</div>
                  <div className="flex items-center gap-2 mb-3">
                    <div className="flex-1">
                      <input type="number" className="w-full rounded px-3 py-2 border" defaultValue={(latestNav?.nav || 0) * 1000} id="demoCorpus" />
                    </div>
                    <button className="px-3 py-2 rounded bg-emerald-500 text-white" onClick={() => {
                      const el = document.getElementById('demoCorpus');
                      const val = Number(el?.value || 0);
                      const sim = simulateSWP(val, swpAmount, swpYears, monthlyRate, stepUpPercent);
                      alert(sim.ended ? `Corpus depleted in ${sim.month} months (balance ${formatCurrency(sim.balance)})` : `Corpus lasted ${swpYears} years, remaining ${formatCurrency(sim.balance)}`);
                    }}>Run</button>
                  </div>
                  <div className="text-xs text-gray-500">Monthly rate used: {(monthlyRate * 100).toFixed(4)}%</div>
                </div>

              </div>
            </div>

          </div>
        )}

      </div>
    </main>
  );
}



// "use client";
// import React, { useEffect, useMemo, useState } from "react";
// import { useParams } from "next/navigation";
// import Link from "next/link";
// import {
//   ResponsiveContainer,
//   ComposedChart,
//   CartesianGrid,
//   XAxis,
//   YAxis,
//   Tooltip,
//   Line,
//   LineChart,
//   Bar
// } from "recharts";

// function Badge({ children, color = "bg-emerald-50 text-emerald-700" }) {
//   return (
//     <span className={`inline-block px-2 py-1 rounded text-xs font-semibold ${color}`}>{children}</span>
//   );
// }

// function formatCurrency(x) {
//   if (x === null || x === undefined || Number.isNaN(x)) return "-";
//   return `₹${Number(x).toLocaleString("en-IN", { maximumFractionDigits: 2 })}`;
// }

// export default function MutualFundDetails() {
//   const { fundId } = useParams();
//   const [fund, setFund] = useState(null);
//   const [loading, setLoading] = useState(true);
//   const [error, setError] = useState(null);
//   const [navRange, setNavRange] = useState("1Y");

//   // calculator state
//   const [sipAmount, setSipAmount] = useState(0);
//   const [sipYears, setSipYears] = useState(0);
//   const [lumpsumAmount, setLumpsumAmount] = useState(0);
//   const [lumpsumYears, setLumpsumYears] = useState(0);
//   const [swpAmount, setSwpAmount] = useState(0);
//   const [swpYears, setSwpYears] = useState(0);
//   const [stepUpPercent, setStepUpPercent] = useState(0);

//   useEffect(() => {
//     if (!fundId) return;
//     setLoading(true);
//     setError(null);
//     fetch(`https://api.mfapi.in/mf/${fundId}`)
//       .then((res) => {
//         if (!res.ok) throw new Error("Network response was not ok");
//         return res.json();
//       })
//       .then((data) => {
//         setFund(data);
//         setLoading(false);
//       })
//       .catch((err) => {
//         console.error(err);
//         setError("Failed to fetch fund details");
//         setLoading(false);
//       });
//   }, [fundId]);

//   const meta = fund?.meta;
//   const latestNav = fund?.data?.[0];

//   // Build navHistory as array of { date, nav }
//   const fullNavHistory = useMemo(() => {
//     if (!fund?.data) return [];
//     return fund.data
//       .map((d) => ({ date: d.date, nav: parseFloat(d.nav) }))
//       .filter((d) => !Number.isNaN(d.nav));
//   }, [fund]);

//   // ranges in days (approx trading days 252 per year); we'll map to counts
//   const navRanges = useMemo(() => ({
//     "1D": 1,
//     "1M": 22,
//     "6M": 132,
//     "1Y": 264,
//     "3Y": 264 * 3,
//     "5Y": 264 * 5,
//     "All": fullNavHistory.length
//   }), [fullNavHistory.length]);

//   const navHistory = useMemo(() => {
//     const cnt = navRanges[navRange] || 22;
//     const slice = fullNavHistory.slice(0, cnt).reverse(); // oldest -> newest
//     return slice;
//   }, [fullNavHistory, navRange, navRanges]);

//   // Derive annualized return (CAGR) from selected navHistory
//   const derivedReturns = useMemo(() => {
//     if (!navHistory || navHistory.length < 2) return { cagr: 0, annualPct: 0 };
//     const first = navHistory[0].nav;
//     const last = navHistory[navHistory.length - 1].nav;
//     // estimate years by trading days -> convert to calendar years assuming 252 trading days ~ 1 year
//     const years = Math.max(1 / 252, navHistory.length / 252);
//     const cagr = Math.pow(last / first, 1 / years) - 1;
//     return { cagr, annualPct: cagr * 100 };
//   }, [navHistory]);

//   // Helper: monthly rate from annual cagr
//   const monthlyRate = useMemo(() => Math.pow(1 + derivedReturns.cagr, 1 / 12) - 1, [derivedReturns]);

//   // SIP (monthly contribution at end of month) future value
//   function calcSIP(monthlyContribution, years, monthlyRateLocal, stepUpAnnualPct = 0) {
//     const months = Math.round(years * 12);
//     let fv = 0;
//     let contribution = monthlyContribution;
//     for (let m = 1; m <= months; m++) {
//       // add contribution at end of period
//       fv = fv * (1 + monthlyRateLocal) + contribution;
//       // if step-up triggers at start of next year
//       if (stepUpAnnualPct > 0 && m % 12 === 0) {
//         contribution = contribution * (1 + stepUpAnnualPct / 100);
//       }
//     }
//     return fv;
//   }

//   // Lumpsum future value
//   function calcLumpsum(pv, years, monthlyRateLocal) {
//     const months = Math.round(years * 12);
//     return pv * Math.pow(1 + monthlyRateLocal, months);
//   }

//   // SWP: monthly withdrawal from corpus for N years. Compute corpus needed to sustain withdrawals given monthlyRate.
//   // We'll compute required corpus by backwards annuity formula assuming withdrawals at end of month.
//   function requiredCorpusForSWP(monthlyWithdrawal, years, monthlyRateLocal, stepUpAnnualPct = 0) {
//     // If no step-up, formula is standard PV of annuity
//     const months = Math.round(years * 12);
//     if (stepUpAnnualPct === 0) {
//       if (monthlyRateLocal === 0) return monthlyWithdrawal * months;
//       return monthlyWithdrawal * (1 - Math.pow(1 + monthlyRateLocal, -months)) / monthlyRateLocal;
//     }
//     // Step-up case: simulate conservative scenario by reverse simulation
//     // We'll simulate forward starting from an estimated corpus and adjust using binary search
//     let lo = 0;
//     let hi = monthlyWithdrawal * months * 10; // big upper bound
//     for (let iter = 0; iter < 60; iter++) {
//       const mid = (lo + hi) / 2;
//       let balance = mid;
//       let withdrawal = monthlyWithdrawal;
//       for (let m = 1; m <= months; m++) {
//         // earn
//         balance = balance * (1 + monthlyRateLocal);
//         // withdraw
//         balance -= withdrawal;
//         if (m % 12 === 0) withdrawal = withdrawal * (1 + stepUpAnnualPct / 100);
//         if (balance < -1e9) break; // exploded negative
//       }
//       if (balance < 0) lo = mid; else hi = mid;
//     }
//     return hi;
//   }

//   // For SWP simulation: how much gets accumulated if you start with corpus and withdraw
//   function simulateSWP(startCorpus, monthlyWithdrawal, years, monthlyRateLocal, stepUpAnnualPct = 0) {
//     const months = Math.round(years * 12);
//     let balance = startCorpus;
//     let withdrawal = monthlyWithdrawal;
//     for (let m = 1; m <= months; m++) {
//       balance = balance * (1 + monthlyRateLocal);
//       balance -= withdrawal;
//       if (m % 12 === 0) withdrawal = withdrawal * (1 + stepUpAnnualPct / 100);
//       if (balance < 0) return { ended: true, month: m, balance };
//     }
//     return { ended: false, balance };
//   }

//   // Step-up SIP simulation is covered by calcSIP with stepUpPercent input

//   // UI results
//   const sipResult = useMemo(() => {
//     const fv = calcSIP(sipAmount, sipYears, monthlyRate, 0);
//     return { fv, invested: sipAmount * sipYears * 12, irrApprox: derivedReturns.cagr };
//   }, [sipAmount, sipYears, monthlyRate, derivedReturns]);

//   const stepupSipResult = useMemo(() => {
//     const fv = calcSIP(sipAmount, sipYears, monthlyRate, stepUpPercent);
//     return { fv, invested: null };
//   }, [sipAmount, sipYears, monthlyRate, stepUpPercent]);

//   const lumpsumResult = useMemo(() => {
//     const fv = calcLumpsum(lumpsumAmount, lumpsumYears, monthlyRate);
//     return { fv };
//   }, [lumpsumAmount, lumpsumYears, monthlyRate]);

//   const swpRequiredCorpus = useMemo(() => {
//     const corpus = requiredCorpusForSWP(swpAmount, swpYears, monthlyRate, 0);
//     return { corpus };
//   }, [swpAmount, swpYears, monthlyRate]);

//   const stepupSwpRequiredCorpus = useMemo(() => {
//     const corpus = requiredCorpusForSWP(swpAmount, swpYears, monthlyRate, stepUpPercent);
//     return { corpus };
//   }, [swpAmount, swpYears, monthlyRate, stepUpPercent]);

//   return (
//     <main className="w-full min-h-screen bg-gradient-to-br from-gray-50 via-green-50 to-gray-100 p-4">
//       <div className="w-full max-w-6xl mx-auto py-6">
//         <Link href="/mutual-funds" className="text-emerald-600 hover:underline mb-4 inline-block">← Back to Mutual Funds</Link>
//         {loading && <div className="text-emerald-700 animate-pulse">Loading fund details...</div>}
//         {error && <div className="text-red-500">{error}</div>}

//         {fund && (
//           <div className="rounded-2xl shadow-xl border border-gray-200 bg-white overflow-hidden">
//             <div className="bg-gradient-to-r from-emerald-200 to-gray-100 p-6 flex items-center gap-4">
//               <div className="w-14 h-14 rounded-full bg-white/70 flex items-center justify-center text-2xl font-bold text-emerald-700">
//                 {meta?.fund_house?.[0] || "F"}
//               </div>
//               <div className="flex-1">
//                 <h1 className="text-2xl sm:text-3xl font-extrabold text-emerald-900 mb-1">{meta?.scheme_name}</h1>
//                 <div className="flex gap-2 flex-wrap">
//                   {meta?.scheme_type && <Badge>{meta.scheme_type}</Badge>}
//                   {meta?.scheme_category && <Badge color="bg-gray-100 text-gray-700">{meta.scheme_category}</Badge>}
//                 </div>
//               </div>
//             </div>

//             <div className="p-6 grid grid-cols-1 sm:grid-cols-3 gap-4 border-b border-gray-100 bg-gradient-to-br from-gray-50 via-green-50 to-gray-100">
//               <div>
//                 <div className="text-xs text-gray-500 mb-1">AMC</div>
//                 <div className="font-semibold text-emerald-900">{meta?.fund_house}</div>
//               </div>
//               <div>
//                 <div className="text-xs text-gray-500 mb-1">Scheme Code</div>
//                 <div className="font-semibold text-emerald-900">{meta?.scheme_code}</div>
//               </div>
//               <div>
//                 <div className="text-xs text-gray-500 mb-1">Latest NAV</div>
//                 <div className="text-2xl font-bold text-emerald-700">{latestNav ? `₹${latestNav.nav}` : "N/A"}</div>
//                 <div className="text-xs text-gray-500">{latestNav ? `as of ${latestNav.date}` : ""}</div>
//               </div>
//             </div>

//             {/* Chart & range selector */}
//             <div className="p-4">
//               <div className="flex items-center gap-3 mb-4 flex-wrap">
//                 <div className="font-semibold text-emerald-900">NAV History</div>
//                 {Object.keys(navRanges).map((range) => (
//                   <button
//                     key={range}
//                     onClick={() => setNavRange(range)}
//                     className={`px-3 py-1 rounded-full text-xs font-semibold border transition-colors ${navRange === range ? 'bg-emerald-500 text-white border-emerald-500' : 'bg-white text-emerald-700 border-emerald-200 hover:bg-emerald-50'}`}
//                   >
//                     {range}
//                   </button>
//                 ))}
//                 <div className="ml-auto text-sm text-gray-600">Derived annual return: <span className="font-semibold">{(derivedReturns.annualPct || 0).toFixed(2)}%</span></div>
//               </div>

//               <div className="w-full h-80 bg-white rounded-2xl shadow flex items-center justify-center p-4">
//                 {navHistory && navHistory.length > 0 ? (
//                   <ResponsiveContainer width="100%" height="100%">
//                     <LineChart data={navHistory} margin={{ left: 10, right: 30, top: 10, bottom: 10 }}>
//                       <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
//                       <XAxis dataKey="date" tick={{ fill: '#047857', fontSize: 12 }} minTickGap={20} />
//                       <YAxis tick={{ fill: '#047857', fontSize: 12 }} width={80} />
//                       <Tooltip formatter={(value) => formatCurrency(value)} />
//                       <Line type="monotone" dataKey="nav" stroke="#10b981" dot={false} strokeWidth={2} />
//                     </LineChart>
//                   </ResponsiveContainer>
//                 ) : (
//                   <div className="text-gray-500">No NAV history available.</div>
//                 )}
//               </div>
//             </div>

//             {/* Calculators */}
//             <div className="p-6 border-t border-gray-100 bg-gray-50">
//               <h2 className="text-xl font-bold text-emerald-900 mb-4">Calculators (based on selected NAV history)</h2>

//               <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
//                 {/* SIP */}
//                 <div className="bg-white rounded-xl p-4 shadow">
//                   <div className="flex items-center justify-between mb-2">
//                     <div>
//                       <div className="text-sm text-gray-500">SIP Calculator</div>
//                       <div className="text-lg font-semibold text-emerald-800">Monthly SIP — {formatCurrency(sipAmount)}</div>
//                     </div>
//                     <div className="text-sm text-gray-500">Est. annual return: <span className="font-semibold">{(derivedReturns.annualPct||0).toFixed(2)}%</span></div>
//                   </div>
//                   <div className="space-y-2 mb-3">
//                     <label className="text-xs text-gray-500">Monthly contribution</label>
//                     <input type="number" value={sipAmount} onChange={(e)=>setSipAmount(Number(e.target.value))} className="w-full rounded px-3 py-2 border" />
//                     <label className="text-xs text-gray-500">Years</label>
//                     <input type="number" value={sipYears} onChange={(e)=>setSipYears(Number(e.target.value))} className="w-full rounded px-3 py-2 border" />
//                     <label className="text-xs text-gray-500">Annual step-up (%)</label>
//                     <input type="number" value={stepUpPercent} onChange={(e)=>setStepUpPercent(Number(e.target.value))} className="w-full rounded px-3 py-2 border" />
//                   </div>
//                   <div className="pt-2 border-t flex flex-col gap-2">
//                     <div className="flex justify-between text-sm">
//                       <div>Invested</div>
//                       <div>{formatCurrency(sipAmount * sipYears * 12)}</div>
//                     </div>
//                     <div className="flex justify-between text-sm">
//                       <div>Future value (no step-up)</div>
//                       <div>{formatCurrency(sipResult.fv)}</div>
//                     </div>
//                     <div className="flex justify-between text-sm">
//                       <div>Future value (with step-up {stepUpPercent}%)</div>
//                       <div>{formatCurrency(stepupSipResult.fv)}</div>
//                     </div>
//                   </div>
//                 </div>

//                 {/* Lumpsum */}
//                 <div className="bg-white rounded-xl p-4 shadow">
//                   <div className="flex items-center justify-between mb-2">
//                     <div>
//                       <div className="text-sm text-gray-500">Lumpsum Calculator</div>
//                       <div className="text-lg font-semibold text-emerald-800">Invest — {formatCurrency(lumpsumAmount)}</div>
//                     </div>
//                     <div className="text-sm text-gray-500">Est. annual return: <span className="font-semibold">{(derivedReturns.annualPct||0).toFixed(2)}%</span></div>
//                   </div>
//                   <div className="space-y-2 mb-3">
//                     <label className="text-xs text-gray-500">Amount</label>
//                     <input type="number" value={lumpsumAmount} onChange={(e)=>setLumpsumAmount(Number(e.target.value))} className="w-full rounded px-3 py-2 border" />
//                     <label className="text-xs text-gray-500">Years</label>
//                     <input type="number" value={lumpsumYears} onChange={(e)=>setLumpsumYears(Number(e.target.value))} className="w-full rounded px-3 py-2 border" />
//                   </div>
//                   <div className="pt-2 border-t flex flex-col gap-2">
//                     <div className="flex justify-between text-sm">
//                       <div>Future value</div>
//                       <div>{formatCurrency(lumpsumResult.fv)}</div>
//                     </div>
//                     <div className="text-xs text-gray-500">(Assumes returns = derived annualized rate from selected NAV history)</div>
//                   </div>
//                 </div>

//                 {/* SWP */}
//                 <div className="bg-white rounded-xl p-4 shadow">
//                   <div className="flex items-center justify-between mb-2">
//                     <div>
//                       <div className="text-sm text-gray-500">SWP Calculator</div>
//                       <div className="text-lg font-semibold text-emerald-800">Monthly withdrawal — {formatCurrency(swpAmount)}</div>
//                     </div>
//                     <div className="text-sm text-gray-500">Est. annual return: <span className="font-semibold">{(derivedReturns.annualPct||0).toFixed(2)}%</span></div>
//                   </div>
//                   <div className="space-y-2 mb-3">
//                     <label className="text-xs text-gray-500">Monthly withdrawal</label>
//                     <input type="number" value={swpAmount} onChange={(e)=>setSwpAmount(Number(e.target.value))} className="w-full rounded px-3 py-2 border" />
//                     <label className="text-xs text-gray-500">Years</label>
//                     <input type="number" value={swpYears} onChange={(e)=>setSwpYears(Number(e.target.value))} className="w-full rounded px-3 py-2 border" />
//                     <label className="text-xs text-gray-500">Annual step-up (%)</label>
//                     <input type="number" value={stepUpPercent} onChange={(e)=>setStepUpPercent(Number(e.target.value))} className="w-full rounded px-3 py-2 border" />
//                   </div>
//                   <div className="pt-2 border-t flex flex-col gap-2">
//                     <div className="flex justify-between text-sm">
//                       <div>Corpus needed (no step-up)</div>
//                       <div>{formatCurrency(swpRequiredCorpus.corpus)}</div>
//                     </div>
//                     <div className="flex justify-between text-sm">
//                       <div>Corpus needed (with {stepUpPercent}% step-up)</div>
//                       <div>{formatCurrency(stepupSwpRequiredCorpus.corpus)}</div>
//                     </div>
//                     <div className="text-xs text-gray-500">(Back-of-envelope using derived returns; simulated monthly)</div>
//                   </div>
//                 </div>

//                 {/* Demo: simulate SWP depletion given current corpus = latest NAV * 1000 (example) */}
//                 <div className="bg-white rounded-xl p-4 shadow">
//                   <div className="text-sm text-gray-500 mb-2">SWP Simulator (example)</div>
//                   <div className="text-xs text-gray-500 mb-3">Start corpus (example uses latest NAV × 1000; replace with actual corpus)</div>
//                   <div className="flex items-center gap-2 mb-3">
//                     <div className="flex-1">
//                       <input type="number" className="w-full rounded px-3 py-2 border" defaultValue={(latestNav?.nav || 0) * 1000} id="demoCorpus" />
//                     </div>
//                     <button className="px-3 py-2 rounded bg-emerald-500 text-white" onClick={() => {
//                       const el = document.getElementById('demoCorpus');
//                       const val = Number(el?.value || 0);
//                       const sim = simulateSWP(val, swpAmount, swpYears, monthlyRate, stepUpPercent);
//                       alert(sim.ended ? `Corpus depleted in ${sim.month} months (balance ${formatCurrency(sim.balance)})` : `Corpus lasted ${swpYears} years, remaining ${formatCurrency(sim.balance)}`);
//                     }}>Run</button>
//                   </div>
//                   <div className="text-xs text-gray-500">Monthly rate used: {(monthlyRate * 100).toFixed(4)}%</div>
//                 </div>

//               </div>
//             </div>

//           </div>
//         )}

//       </div>
//     </main>
//   );
// }


