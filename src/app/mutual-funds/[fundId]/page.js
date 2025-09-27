"use client";
import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import {
  ComposedChart, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Bar
} from "recharts";

function Badge({ children, color }) {
  return (
    <span className={`inline-block px-2 py-1 rounded text-xs font-semibold ${color}`}>{children}</span>
  );
}

export default function MutualFundDetails() {
  const { fundId } = useParams();
  const [fund, setFund] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [navRange, setNavRange] = useState("1M");

  useEffect(() => {
    if (!fundId) return;
    setLoading(true);
    fetch(`https://api.mfapi.in/mf/${fundId}`)
      .then(res => res.json())
      .then(data => {
        setFund(data);
        setLoading(false);
      })
      .catch(() => {
        setError("Failed to fetch fund details");
        setLoading(false);
      });
  }, [fundId]);

  const meta = fund?.meta;
  const nav = fund?.data?.[0];
  // NAV history ranges
  const navRanges = {
    "1M": 22, // approx 22 trading days in a month
    "6M": 132,
    "1Y": 264,
    "3Y": 264 * 3,
    "5Y": 264 * 5,
    "All": fund?.data?.length || 0
  };
  // Simulate OHLC for candlestick: use NAV as open/close, add small random for high/low
  const navHistory = fund?.data
    ? fund.data.slice(0, navRanges[navRange] || 22).reverse().map(item => {
        const nav = parseFloat(item.nav);
        const spread = Math.max(0.1, nav * 0.01); // 1% spread
        return {
          date: item.date,
          open: nav,
          close: nav,
          high: nav + spread,
          low: nav - spread
        };
      })
    : [];

  return (
    <main className="w-full min-h-screen bg-gradient-to-br from-gray-50 via-green-50 to-gray-100 p-0">
      <div className="w-full max-w-5xl mx-auto py-8 px-2 sm:px-8">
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
                  {meta?.scheme_type && <Badge color="bg-emerald-50 text-emerald-700">{meta.scheme_type}</Badge>}
                  {meta?.scheme_category && <Badge color="bg-gray-100 text-gray-700">{meta.scheme_category}</Badge>}
                </div>
              </div>
            </div>
            {/* Meta Info */}
            <div className="p-6 grid grid-cols-1 sm:grid-cols-2 gap-4 border-b border-gray-100 bg-gradient-to-br from-gray-50 via-green-50 to-gray-100">
              <div>
                <div className="text-xs text-gray-500 mb-1">AMC</div>
                <div className="font-semibold text-emerald-900">{meta?.fund_house}</div>
              </div>
              <div>
                <div className="text-xs text-gray-500 mb-1">Scheme Code</div>
                <div className="font-semibold text-emerald-900">{meta?.scheme_code}</div>
              </div>
              <div>
                <div className="text-xs text-gray-500 mb-1">Category</div>
                <div className="font-semibold text-emerald-900">{meta?.scheme_category}</div>
              </div>
              <div>
                <div className="text-xs text-gray-500 mb-1">Type</div>
                <div className="font-semibold text-emerald-900">{meta?.scheme_type}</div>
              </div>
            </div>
            {/* Latest NAV */}
            <div className="p-6 flex items-center gap-4 bg-white border-b border-gray-100">
              <div className="flex-1">
                <div className="text-xs text-gray-500 mb-1">Latest NAV</div>
                <div className="text-2xl font-bold text-emerald-700">{nav ? `₹${nav.nav}` : "N/A"}</div>
              </div>
              <div className="text-xs text-gray-500">{nav ? `as of ${nav.date}` : ""}</div>
            </div>
            {/* NAV History Chart with Range Selector */}
            <div className="p-0 bg-gradient-to-br from-gray-50 via-green-50 to-gray-100">
              <div className="flex flex-wrap items-center gap-2 px-6 pt-6 mb-2">
                <div className="font-semibold text-emerald-900 mr-4">NAV History</div>
                {Object.keys(navRanges).map(range => (
                  <button
                    key={range}
                    onClick={() => setNavRange(range)}
                    className={`px-3 py-1 rounded-full text-xs font-semibold border transition-colors ${navRange === range ? 'bg-emerald-500 text-white border-emerald-500' : 'bg-white text-emerald-700 border-emerald-200 hover:bg-emerald-50'}`}
                  >
                    {range}
                  </button>
                ))}
              </div>
              {navHistory && navHistory.length > 0 ? (
                <div className="w-full h-80 bg-white rounded-b-2xl shadow flex items-center justify-center">
                  <ResponsiveContainer width="100%" height="90%">
                    <ComposedChart data={navHistory} margin={{ left: 10, right: 30, top: 10, bottom: 10 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                      <XAxis dataKey="date" tick={{ fill: '#047857', fontSize: 12 }} minTickGap={10} />
                      <YAxis tick={{ fill: '#047857', fontSize: 12 }} width={60} />
                      <Tooltip contentStyle={{ background: '#f0fdf4', border: '1px solid #047857', color: '#166534' }} />
                      {/* Simulated candlestick: use Bar for high-low, and Bar for open-close */}
                      <Bar dataKey="high" fill="#10b981" barSize={2} shape={({ x, y, width, height, payload }) => {
                        // Draw high-low line
                        const lowY = y + height;
                        const highY = y;
                        return (
                          <g>
                            <rect x={x + width / 2 - 1} y={highY} width={2} height={lowY - highY} fill="#10b981" />
                            <rect x={x + width / 2 - 6} y={y + height / 2 - 6} width={12} height={12} fill="#a7f3d0" stroke="#10b981" strokeWidth={2} />
                          </g>
                        );
                      }} />
                    </ComposedChart>
                  </ResponsiveContainer>
                </div>
              ) : (
                <div className="text-gray-500 px-6 pb-6">No NAV history available.</div>
              )}
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
