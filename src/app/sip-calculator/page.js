"use client";
import { useState } from "react";
import {
  PieChart, Pie, Cell, Legend, ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip
} from "recharts";
import { sipGrowthData } from "./sipGrowthData";
import { formatCurrency } from "@/lib/format";

const COLORS = ["#3454D1", "#8fa8f8"];

// Helper to format chart Y axis ticks compactly
const formatChartYAxis = (v) => {
  if (v >= 10000000) return `₹${(v / 10000000).toFixed(v >= 100000000 ? 0 : 1)} Cr`;
  if (v >= 100000) return `₹${(v / 100000).toFixed(1)} L`;
  if (v >= 1000) return `₹${(v / 1000).toFixed(0)}k`;
  return `₹${v}`;
};

export default function SipCalculator() {
  const [sip, setSIP] = useState(0);
  const [years, setYears] = useState(5);
  const [rate, setRate] = useState(12);

  // SIP calculation
  const months = years * 12;
  const monthlyRate = rate / 12 / 100;
  const maturity =
    sip * ((Math.pow(1 + monthlyRate, months) - 1) / monthlyRate) * (1 + monthlyRate);
  const invested = sip * months;
  const gains = maturity - invested;

  const data = [
    { name: "Invested", value: invested },
    { name: "Gains", value: gains }
  ];

  // SIP growth chart data
  const growthData = sipGrowthData(sip, years, rate);

  // FAQ/Tip section state
  const [showFAQ, setShowFAQ] = useState(false);

  return (
    <main className="w-full min-h-screen bg-gradient-to-br from-white via-blue-50 to-emerald-50 flex justify-center items-start animate-fadein px-3 sm:px-6">
      {/* Glassmorphic card container */}
      <div className="w-full max-w-3xl mt-24 sm:mt-28 mb-12 px-4 sm:px-8 py-8 sm:py-10 rounded-2xl sm:rounded-3xl backdrop-blur-2xl bg-white/80 border border-cyan-100 shadow-2xl relative overflow-visible animate-fadein">
        {/* Glow effect */}
        <div className="absolute -inset-x-4 -top-8 h-32 bg-gradient-to-r from-cyan-200/30 via-blue-100/20 to-emerald-100/30 blur-2xl opacity-70 pointer-events-none z-0 rounded-3xl animate-fadein" />
        <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-cyan-900 mb-3 sm:mb-4 text-center drop-shadow-lg relative z-10 animate-fadein">
          SIP Calculator
        </h1>
        <p className="mb-6 sm:mb-8 text-gray-700 text-sm sm:text-base text-center relative z-10 animate-fadein">
          The SIP (Systematic Investment Plan) Calculator helps you estimate the future value of your monthly investments in mutual funds. Enter your monthly SIP amount, investment duration, and expected annual return rate to see your total invested amount, estimated gains, and maturity value.
        </p>
        {/* Summary Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4 mb-6 sm:mb-8 animate-fadein">
          <div 
            className="bg-cyan-50/80 border border-cyan-200 rounded-xl sm:rounded-2xl shadow p-3 sm:p-4 flex flex-col items-center animate-pop min-w-0"
            title={formatCurrency(invested, true)}
          >
            <span className="text-xs font-semibold text-cyan-700 mb-1">Invested</span>
            <span className="text-base sm:text-lg md:text-xl font-bold text-cyan-900 break-all text-center w-full">
              {formatCurrency(invested)}
            </span>
            {invested >= 100000 && (
              <span className="text-[10px] text-cyan-600 mt-1 break-all text-center w-full">
                ({formatCurrency(invested, true)})
              </span>
            )}
          </div>
          <div 
            className="bg-emerald-50/80 border border-emerald-200 rounded-xl sm:rounded-2xl shadow p-3 sm:p-4 flex flex-col items-center animate-pop min-w-0"
            title={formatCurrency(gains, true)}
          >
            <span className="text-xs font-semibold text-emerald-700 mb-1">Gains</span>
            <span className="text-base sm:text-lg md:text-xl font-bold text-emerald-900 break-all text-center w-full">
              {formatCurrency(gains)}
            </span>
            {gains >= 100000 && (
              <span className="text-[10px] text-emerald-600 mt-1 break-all text-center w-full">
                ({formatCurrency(gains, true)})
              </span>
            )}
          </div>
          <div 
            className="bg-blue-50/80 border border-blue-200 rounded-xl sm:rounded-2xl shadow p-3 sm:p-4 flex flex-col items-center animate-pop min-w-0"
            title={formatCurrency(maturity, true)}
          >
            <span className="text-xs font-semibold text-blue-700 mb-1">Maturity</span>
            <span className="text-base sm:text-lg md:text-xl font-bold text-blue-900 break-all text-center w-full">
              {formatCurrency(maturity)}
            </span>
            {maturity >= 100000 && (
              <span className="text-[10px] text-blue-600 mt-1 break-all text-center w-full">
                ({formatCurrency(maturity, true)})
              </span>
            )}
          </div>
        </div>
        <form className="grid grid-cols-1 gap-3 sm:gap-4 mb-6 sm:mb-8 bg-white/70 rounded-xl sm:rounded-2xl shadow p-4 sm:p-6 relative z-10 animate-fadein">
          <label className="flex flex-col gap-1 text-cyan-900 font-semibold">
            SIP Amount (₹/month)
            <input
              type="number"
              min="100"
              value={sip}
              onChange={e => setSIP(Number(e.target.value))}
              className="border border-cyan-200 rounded-lg px-3 py-2 focus:ring-2 focus:ring-cyan-400 bg-white/80 text-cyan-900 font-medium placeholder:text-cyan-400"
            />
          </label>
          <label className="flex flex-col gap-1 text-cyan-900 font-semibold">
            Duration (years)
            <input
              type="number"
              min="1"
              value={years}
              onChange={e => setYears(Number(e.target.value))}
              className="border border-cyan-200 rounded-lg px-3 py-2 focus:ring-2 focus:ring-cyan-400 bg-white/80 text-cyan-900 font-medium placeholder:text-cyan-400"
            />
          </label>
          <label className="flex flex-col gap-1 text-cyan-900 font-semibold">
            Expected Return Rate (% p.a.)
            <input
              type="number"
              min="1"
              value={rate}
              onChange={e => setRate(Number(e.target.value))}
              className="border border-cyan-200 rounded-lg px-3 py-2 focus:ring-2 focus:ring-cyan-400 bg-white/80 text-cyan-900 font-medium placeholder:text-cyan-400"
            />
          </label>
        </form>
        {/* SIP Growth Chart */}
        <div className="mb-6 sm:mb-10 bg-white/70 rounded-xl sm:rounded-2xl shadow p-4 sm:p-6 animate-fadein">
          <h2 className="text-base sm:text-lg font-bold text-cyan-900 mb-3 sm:mb-4">SIP Growth Over Time</h2>
          <ResponsiveContainer width="100%" height={240}>
            <AreaChart data={growthData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
              <defs>
                <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#0ea5e9" stopOpacity={0.7}/>
                  <stop offset="95%" stopColor="#a7f3d0" stopOpacity={0.2}/>
                </linearGradient>
                <linearGradient id="colorInvested" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#818cf8" stopOpacity={0.7}/>
                  <stop offset="95%" stopColor="#bae6fd" stopOpacity={0.2}/>
                </linearGradient>
              </defs>
              <XAxis dataKey="year" tick={{ fill: '#0e7490', fontWeight: 600 }} />
              <YAxis yAxisId="left" tick={{ fill: '#0e7490', fontWeight: 600 }} tickFormatter={formatChartYAxis} />
              <YAxis yAxisId="right" orientation="right" tick={{ fill: '#059669', fontWeight: 600 }} tickFormatter={v => `${v.toFixed(0)}%`} domain={[0, 'auto']} />
              <Tooltip formatter={(v, n) => n === 'Return' ? `${v.toFixed(2)}%` : formatCurrency(v, true)}/>
              <Area type="monotone" dataKey="Value" stroke="#0ea5e9" fillOpacity={1} fill="url(#colorValue)" yAxisId="left" />
              <Area type="monotone" dataKey="Invested" stroke="#818cf8" fillOpacity={1} fill="url(#colorInvested)" yAxisId="left" />
              <Area type="monotone" dataKey="Return" stroke="#059669" fill="none" yAxisId="right" dot={{ r: 3 }} activeDot={{ r: 5 }} />
            </AreaChart>
          </ResponsiveContainer>
          <div className="text-xs text-gray-500 mt-2">* Green line shows total return (%) each year</div>
        </div>
        {/* FAQ / Tips Section */}
        <div className="mb-2 animate-fadein">
          <button
            className="text-cyan-700 font-semibold underline hover:text-cyan-900 transition mb-2"
            onClick={() => setShowFAQ(v => !v)}
            type="button"
          >
            {showFAQ ? "Hide Investment Tips & FAQ" : "Show Investment Tips & FAQ"}
          </button>
          {showFAQ && (
            <div className="bg-cyan-50/80 border border-cyan-200 rounded-2xl shadow p-4 animate-fadein">
              <ul className="list-disc pl-5 text-cyan-900 space-y-2">
                <li>Start early to maximize the power of compounding.</li>
                <li>Increase your SIP amount annually for better results.</li>
                <li>Review your portfolio and returns regularly.</li>
                <li>Remember, past returns do not guarantee future performance.</li>
                <li>Use SIP for long-term wealth creation, not short-term gains.</li>
                <li>Consult a financial advisor for personalized advice.</li>
              </ul>
            </div>
          )}
        </div>
      </div>
    </main>
  );
}
