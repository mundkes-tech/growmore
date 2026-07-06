"use client";
import { useState } from "react";
import {
  ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip
} from "recharts";
import { swpGrowthData } from "./swpGrowthData";
import { formatCurrency, formatAxis, formatTooltip } from "@/lib/format";

export default function SwpCalculator() {
  const [lumpsum, setLumpsum] = useState(1000000);
  const [withdrawal, setWithdrawal] = useState(5000);
  const [years, setYears] = useState(10);
  const [rate, setRate] = useState(12);

  const months = years * 12;
  const monthlyRate = rate / 12 / 100;
  let balance = lumpsum;
  let totalWithdrawn = 0;
  let totalGains = 0;
  for (let i = 0; i < months; i++) {
    balance = balance * (1 + monthlyRate);
    if (balance >= withdrawal) {
      balance -= withdrawal;
      totalWithdrawn += withdrawal;
    } else {
      totalWithdrawn += balance;
      balance = 0;
      break;
    }
  }
  totalGains = balance + totalWithdrawn - lumpsum;

  const growthData = swpGrowthData(lumpsum, withdrawal, years, rate);
  const [showFAQ, setShowFAQ] = useState(false);

  return (
    <main className="w-full min-h-screen bg-gradient-to-br from-white via-emerald-50 to-blue-50 flex flex-col lg:flex-row justify-center items-start lg:items-center gap-6 animate-fadein px-3 sm:px-6 py-4 sm:py-6">
      <div className="w-full max-w-3xl mt-24 sm:mt-28 mb-12 px-4 sm:px-8 py-8 sm:py-10 rounded-2xl sm:rounded-3xl backdrop-blur-2xl bg-white/80 border border-emerald-100 shadow-2xl relative overflow-visible animate-fadein">
        <div className="absolute -inset-x-4 -top-8 h-32 bg-gradient-to-r from-emerald-200/30 via-blue-100/20 to-emerald-100/30 blur-2xl opacity-70 pointer-events-none z-0 rounded-3xl animate-fadein" />
        <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-emerald-900 mb-3 sm:mb-4 text-center drop-shadow-lg relative z-10 animate-fadein">
          SWP Calculator
        </h1>
        <p className="mb-6 sm:mb-8 text-gray-700 text-sm sm:text-base text-center relative z-10 animate-fadein">
          The SWP (Systematic Withdrawal Plan) Calculator helps you estimate how much you can withdraw monthly from a lumpsum investment in mutual funds, while your remaining balance continues to earn returns.
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4 mb-6 sm:mb-8 animate-fadein">
          <div className="bg-emerald-50/80 border border-emerald-200 rounded-xl sm:rounded-2xl shadow p-3 sm:p-4 flex flex-col items-center animate-pop min-w-0">
            <span className="text-xs font-semibold text-emerald-700 mb-1">Total Withdrawn</span>
            <span className="text-base sm:text-lg md:text-xl font-bold text-emerald-900 truncate max-w-full text-center">
              {formatCurrency(totalWithdrawn)}
            </span>
          </div>
          <div className="bg-blue-50/80 border border-blue-200 rounded-xl sm:rounded-2xl shadow p-3 sm:p-4 flex flex-col items-center animate-pop min-w-0">
            <span className="text-xs font-semibold text-blue-700 mb-1">Balance Left</span>
            <span className="text-base sm:text-lg md:text-xl font-bold text-blue-900 truncate max-w-full text-center">
              {formatCurrency(balance)}
            </span>
          </div>
          <div className="bg-cyan-50/80 border border-cyan-200 rounded-xl sm:rounded-2xl shadow p-3 sm:p-4 flex flex-col items-center animate-pop min-w-0">
            <span className="text-xs font-semibold text-cyan-700 mb-1">Total Gains</span>
            <span className="text-base sm:text-lg md:text-xl font-bold text-cyan-900 truncate max-w-full text-center">
              {formatCurrency(totalGains)}
            </span>
          </div>
        </div>
        <form className="grid grid-cols-1 gap-3 sm:gap-4 mb-6 sm:mb-8 bg-white/70 rounded-xl sm:rounded-2xl shadow p-4 sm:p-6 relative z-10 animate-fadein">
          <label className="flex flex-col gap-1">
            Lumpsum Investment (₹)
            <input
              type="number"
              min="1000"
              value={lumpsum}
              onChange={e => setLumpsum(Math.max(0, parseInt(e.target.value) || 0))}
              className="border rounded px-3 py-2 focus:ring-2 focus:ring-emerald-400"
            />
          </label>
          <label className="flex flex-col gap-1">
            Monthly Withdrawal (₹)
            <input
              type="number"
              min="1"
              value={withdrawal}
              onChange={e => setWithdrawal(Math.max(0, parseInt(e.target.value) || 0))}
              className="border rounded px-3 py-2 focus:ring-2 focus:ring-emerald-400"
            />
          </label>
          <label className="flex flex-col gap-1">
            Duration (years)
            <input
              type="number"
              min="1"
              max="50"
              value={years}
              onChange={e => setYears(Math.max(1, Math.min(50, parseInt(e.target.value) || 1)))}
              className="border rounded px-3 py-2 focus:ring-2 focus:ring-emerald-400"
            />
          </label>
          <label className="flex flex-col gap-1">
            Expected Return Rate (% p.a.)
            <input
              type="number"
              min="1"
              max="50"
              step="0.1"
              value={rate}
              onChange={e => setRate(Math.max(1, Math.min(50, parseFloat(e.target.value) || 1)))}
              className="border rounded px-3 py-2 focus:ring-2 focus:ring-emerald-400"
            />
          </label>
        </form>
        <div className="mb-6 sm:mb-10 bg-white/70 rounded-xl sm:rounded-2xl shadow p-4 sm:p-6 animate-fadein">
          <h2 className="text-base sm:text-lg font-bold text-emerald-900 mb-3 sm:mb-4">SWP Balance Over Time</h2>
          <ResponsiveContainer width="100%" height={260}>
            <AreaChart data={growthData} margin={{ top: 20, right: 30, left: 20, bottom: 10 }}>
              <defs>
                <linearGradient id="colorBalance" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#10b981" stopOpacity={0.7}/>
                  <stop offset="95%" stopColor="#a7f3d0" stopOpacity={0.2}/>
                </linearGradient>
                <linearGradient id="colorWithdrawn" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#818cf8" stopOpacity={0.7}/>
                  <stop offset="95%" stopColor="#bae6fd" stopOpacity={0.2}/>
                </linearGradient>
              </defs>
              <XAxis dataKey="year" tick={{ fill: '#047857', fontWeight: 600 }} minTickGap={40} />
              <YAxis tick={{ fill: '#047857', fontWeight: 600 }} tickFormatter={formatAxis} domain={[0, 'auto']} />
              <Tooltip formatter={v => formatTooltip(v)}/>
              <Area type="monotone" dataKey="Balance" stroke="#10b981" fillOpacity={1} fill="url(#colorBalance)" />
              <Area type="monotone" dataKey="Withdrawn" stroke="#818cf8" fillOpacity={1} fill="url(#colorWithdrawn)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
        <div className="mb-2 animate-fadein">
          <button
            className="text-emerald-700 font-semibold underline hover:text-emerald-900 transition mb-2"
            onClick={() => setShowFAQ(v => !v)}
            type="button"
          >
            {showFAQ ? "Hide Investment Tips & FAQ" : "Show Investment Tips & FAQ"}
          </button>
          {showFAQ && (
            <div className="bg-emerald-50/80 border border-emerald-200 rounded-2xl shadow p-4 animate-fadein">
              <ul className="list-disc pl-5 text-emerald-900 space-y-2">
                <li>Choose a withdrawal rate that preserves your capital for longer.</li>
                <li>Review your SWP plan annually to adjust for returns and needs.</li>
                <li>SWP is ideal for regular income in retirement or for planned expenses.</li>
                <li>Returns are not guaranteed; market fluctuations affect your balance.</li>
                <li>Consult a financial advisor for personalized withdrawal strategies.</li>
              </ul>
            </div>
          )}
        </div>
      </div>
      <div className="w-full max-w-3xl mb-12 px-4 sm:px-6 py-6 sm:py-10 rounded-2xl sm:rounded-3xl backdrop-blur-2xl bg-gradient-to-br from-cyan-50 via-emerald-50 to-blue-50 border border-cyan-100 shadow-2xl relative overflow-visible animate-fadein flex flex-col items-center">
        <h2 className="text-xl sm:text-2xl font-extrabold text-cyan-900 mb-4 sm:mb-6 text-center">SIP vs SWP: Key Differences</h2>
        <div className="w-full flex flex-col gap-6">
          <div className="bg-cyan-100/60 rounded-xl p-4 shadow flex flex-col gap-1">
            <span className="font-bold text-cyan-800">SIP (Systematic Investment Plan)</span>
            <span className="text-cyan-900">Invest a fixed amount regularly to build wealth over time. Best for accumulation and disciplined saving.</span>
            <span className="text-cyan-700 text-sm mt-1">• Money flows <b>into</b> your investment every month.<br/>• Great for rupee cost averaging and long-term goals.</span>
          </div>
          <div className="bg-emerald-100/60 rounded-xl p-4 shadow flex flex-col gap-1">
            <span className="font-bold text-emerald-800">SWP (Systematic Withdrawal Plan)</span>
            <span className="text-emerald-900">Withdraw a fixed amount regularly from your investment for steady income. Best for distribution and planned spending.</span>
            <span className="text-emerald-700 text-sm mt-1">• Money flows <b>out</b> of your investment every month.<br/>• Useful for retirement, regular expenses, or cash flow needs.</span>
          </div>
          <div className="flex flex-col gap-2">
            <div className="flex items-center gap-2">
              <span className="font-semibold text-cyan-700">Goal:</span>
              <span className="text-cyan-900">SIP = Grow, SWP = Withdraw</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="font-semibold text-cyan-700">Cash Flow:</span>
              <span className="text-cyan-900">SIP = Money IN, SWP = Money OUT</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="font-semibold text-cyan-700">Taxation:</span>
              <span className="text-cyan-900">SIP: Tax on gains at redemption | SWP: Tax on withdrawn gains</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="font-semibold text-cyan-700">Best For:</span>
              <span className="text-cyan-900">SIP: Savers & Growers | SWP: Retirees & Income Seekers</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="font-semibold text-cyan-700">Flexibility:</span>
              <span className="text-cyan-900">Both allow you to change or stop anytime</span>
            </div>
          </div>
        </div>
        <div className="mt-8 w-full text-center text-base text-cyan-800 bg-cyan-50/60 rounded-xl p-4 shadow">
          <b>Tip:</b> Many investors use SIP to build wealth and SWP to draw income after retirement. Both can be part of a smart financial plan!<br/>
          <span className="text-cyan-700 text-xs">Consult a financial advisor for personalized advice.</span>
        </div>
      </div>
    </main>
  );
}
