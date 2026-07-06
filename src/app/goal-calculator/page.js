
"use client";
import React, { useState } from "react";
import dynamic from "next/dynamic";
import { goalGrowthData } from "./goalGrowthData";
import { formatCurrency } from "@/lib/format";

// Helper to format chart Y axis ticks compactly
const formatChartYAxis = (v) => {
  if (v >= 10000000) return `₹${(v / 10000000).toFixed(v >= 100000000 ? 0 : 1)} Cr`;
  if (v >= 100000) return `₹${(v / 100000).toFixed(1)} L`;
  if (v >= 1000) return `₹${(v / 1000).toFixed(0)}k`;
  return `₹${v}`;
};


const AreaChart = dynamic(() => import("recharts").then(mod => mod.AreaChart), { ssr: false });
const Area = dynamic(() => import("recharts").then(mod => mod.Area), { ssr: false });
const XAxis = dynamic(() => import("recharts").then(mod => mod.XAxis), { ssr: false });
const YAxis = dynamic(() => import("recharts").then(mod => mod.YAxis), { ssr: false });
const Tooltip = dynamic(() => import("recharts").then(mod => mod.Tooltip), { ssr: false });
const ResponsiveContainer = dynamic(() => import("recharts").then(mod => mod.ResponsiveContainer), { ssr: false });

const faqs = [
  {
    q: "What is a goal-based investment calculator?",
    a: "It helps you estimate how much you need to invest (via SIP or lumpsum) to reach a future financial goal, considering your time horizon and expected returns."
  },
  {
    q: "When should I choose SIP over lumpsum?",
    a: "SIP is ideal for regular savers and helps average out market volatility. Lumpsum is suitable if you have a large amount to invest upfront."
  },
  {
    q: "What return rate should I use?",
    a: "Use a conservative estimate based on historical mutual fund returns (typically 10-14% for equity funds)."
  },
  {
    q: "Can I change my goal or time horizon later?",
    a: "Yes, you should review your goals and investments periodically and adjust as needed."
  }
];

export default function GoalCalculator() {
  const [goal, setGoal] = useState(1000000);
  const [years, setYears] = useState(10);
  const [rate, setRate] = useState(12);
  const [sip, setSIP] = useState(0);
  const [lumpsum, setLumpsum] = useState(0);
  const [data, setData] = useState([]);
  const [showFaq, setShowFaq] = useState(false);

  const calculate = (e) => {
    if (e && e.preventDefault) e.preventDefault();
    const months = years * 12;
    const monthlyRate = rate / 12 / 100;
    const sip = goal / (((Math.pow(1 + monthlyRate, months) - 1) / monthlyRate) * (1 + monthlyRate));
    const lumpsum = goal / Math.pow(1 + rate / 100, years);
    setSIP(sip);
    setLumpsum(lumpsum);
    setData(goalGrowthData(goal, years, rate));
  };

  React.useEffect(() => {
    calculate();
    // eslint-disable-next-line
  }, []);

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-br from-blue-100/60 to-purple-100/60 py-8 px-3 sm:px-6 animate-fadein">
      <form
        onSubmit={calculate}
        className="bg-white/60 backdrop-blur-lg rounded-2xl sm:rounded-3xl shadow-2xl p-4 sm:p-8 w-full max-w-3xl mx-auto border border-white/30 mt-20"
        style={{ boxShadow: "0 8px 32px 0 rgba(31, 38, 135, 0.18)" }}
      >
        <h2 className="text-2xl sm:text-3xl font-extrabold mb-4 sm:mb-6 text-center text-transparent bg-clip-text bg-gradient-to-r from-purple-600 to-blue-600 tracking-tight drop-shadow-lg">Goal-Based Investment Calculator</h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-6 mb-4 sm:mb-6">
          <div>
            <label className="block mb-1 font-medium text-gray-700 text-sm sm:text-base">Goal Amount (₹)</label>
            <input
              type="number"
              className="w-full p-2 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-purple-400 bg-white/80 text-sm sm:text-base"
              value={goal}
              onChange={(e) => setGoal(Number(e.target.value))}
              min={1}
              required
            />
          </div>
          <div>
            <label className="block mb-1 font-medium text-gray-700 text-sm sm:text-base">Time Horizon (Years)</label>
            <input
              type="number"
              className="w-full p-2 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-purple-400 bg-white/80 text-sm sm:text-base"
              value={years}
              onChange={(e) => setYears(Number(e.target.value))}
              min={1}
              required
            />
          </div>
          <div>
            <label className="block mb-1 font-medium text-gray-700 text-sm sm:text-base">Expected Return (% p.a.)</label>
            <input
              type="number"
              className="w-full p-2 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-purple-400 bg-white/80 text-sm sm:text-base"
              value={rate}
              onChange={(e) => setRate(Number(e.target.value))}
              min={1}
              required
            />
          </div>
        </div>
        <button
          type="submit"
          className="w-full py-2 px-4 bg-gradient-to-r from-purple-500 to-blue-500 text-white font-semibold rounded-xl shadow-md hover:scale-105 transition-transform"
        >
          Calculate
        </button>
      </form>

      <div className="flex flex-col lg:flex-row gap-6 sm:gap-8 mt-6 sm:mt-10 w-full max-w-5xl justify-center items-stretch animate-fadein-up px-3 sm:px-0">
        {/* Summary Cards */}
        <div className="flex-1 flex flex-col gap-4 sm:gap-6 min-w-0">
          <div 
            className="bg-white/80 rounded-xl sm:rounded-2xl shadow-lg p-4 sm:p-6 text-center border border-purple-100 animate-pop-in min-w-0"
            title={sip ? formatCurrency(sip, true) : "-"}
          >
            <div className="text-base sm:text-lg font-semibold text-gray-700">Monthly SIP Needed</div>
            <div className="text-2xl sm:text-3xl font-extrabold text-purple-700 mt-2 break-all w-full px-1">
              {sip ? formatCurrency(sip) : "-"}
            </div>
            {sip >= 100000 && (
              <div className="text-[10px] text-gray-500 mt-1 break-all w-full">
                ({formatCurrency(sip, true)})
              </div>
            )}
            <div className="text-xs text-gray-500 mt-1">Invest this amount every month to reach your goal</div>
          </div>
          <div 
            className="bg-white/80 rounded-xl sm:rounded-2xl shadow-lg p-4 sm:p-6 text-center border border-blue-100 animate-pop-in delay-100 min-w-0"
            title={lumpsum ? formatCurrency(lumpsum, true) : "-"}
          >
            <div className="text-base sm:text-lg font-semibold text-gray-700">Lumpsum Needed</div>
            <div className="text-2xl sm:text-3xl font-extrabold text-blue-700 mt-2 break-all w-full px-1">
              {lumpsum ? formatCurrency(lumpsum) : "-"}
            </div>
            {lumpsum >= 100000 && (
              <div className="text-[10px] text-gray-500 mt-1 break-all w-full">
                ({formatCurrency(lumpsum, true)})
              </div>
            )}
            <div className="text-xs text-gray-500 mt-1">Invest this amount one-time to reach your goal</div>
          </div>
        </div>
        {/* Chart Card */}
        <div className="flex-1 bg-white/70 rounded-xl sm:rounded-2xl shadow-lg p-4 sm:p-6 border border-blue-100 flex flex-col items-center animate-pop-in delay-200 min-w-0">
          <div className="text-sm sm:text-base font-semibold text-gray-700 mb-2">SIP vs Lumpsum Growth</div>
          <div className="w-full h-48 sm:h-56">
            {typeof window !== "undefined" && data.length > 0 && (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={data} margin={{ top: 10, right: 20, left: 0, bottom: 0 }}>
                  <defs>
                    <linearGradient id="sipColor" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#a78bfa" stopOpacity={0.8}/>
                      <stop offset="95%" stopColor="#a78bfa" stopOpacity={0.1}/>
                    </linearGradient>
                    <linearGradient id="lumpColor" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#38bdf8" stopOpacity={0.8}/>
                      <stop offset="95%" stopColor="#38bdf8" stopOpacity={0.1}/>
                    </linearGradient>
                  </defs>
                  <XAxis dataKey="year" tick={{ fontSize: 12 }} />
                  <YAxis tickFormatter={formatChartYAxis} tick={{ fontSize: 12 }} />
                  <Tooltip formatter={v => formatCurrency(v, true)}/>
                  <Area type="monotone" dataKey="SIP" stroke="#a78bfa" fill="url(#sipColor)" strokeWidth={3} dot={false} />
                  <Area type="monotone" dataKey="Lumpsum" stroke="#38bdf8" fill="url(#lumpColor)" strokeWidth={3} dot={false} />
                </AreaChart>
              </ResponsiveContainer>
            )}
          </div>
          <div className="text-xs text-gray-500 mt-2">Visualize how SIP and Lumpsum investments grow over time</div>
        </div>
      </div>

      {/* FAQ / Tips Section */}
      <div className="w-full max-w-3xl mt-12 animate-fadein-up">
        <button
          className="mx-auto block px-6 py-2 bg-gradient-to-r from-purple-500 to-blue-500 text-white font-semibold rounded-xl shadow hover:scale-105 transition-transform"
          onClick={() => setShowFaq(v => !v)}
        >
          {showFaq ? "Hide FAQs & Tips" : "Show FAQs & Tips"}
        </button>
        {showFaq && (
          <div className="mt-6 bg-white/70 rounded-2xl shadow-lg p-6 border border-purple-100">
            <h3 className="text-xl font-bold text-purple-700 mb-4">FAQs & Tips</h3>
            <ul className="space-y-4">
              {faqs.map((faq, i) => (
                <li key={i} className="">
                  <div className="font-semibold text-gray-800">Q: {faq.q}</div>
                  <div className="text-gray-600 mt-1">A: {faq.a}</div>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      {/* Animations */}
      <style jsx global>{`
        .animate-fadein { animation: fadein 1s cubic-bezier(.4,0,.2,1); }
        .animate-fadein-up { animation: fadein-up 1.1s cubic-bezier(.4,0,.2,1); }
        .animate-pop-in { animation: pop-in 0.7s cubic-bezier(.4,0,.2,1); }
        .delay-100 { animation-delay: 0.1s; }
        .delay-200 { animation-delay: 0.2s; }
        @keyframes fadein { from { opacity: 0; } to { opacity: 1; } }
        @keyframes fadein-up { from { opacity: 0; transform: translateY(40px);} to { opacity: 1; transform: none; } }
        @keyframes pop-in { 0% { opacity: 0; transform: scale(0.8);} 100% { opacity: 1; transform: scale(1);} }
      `}</style>
    </div>
  );
}
