"use client";
import { useState } from "react";

const COLORS = ["#a21caf", "#f59e42", "#16a34a", "#2563eb"];

export default function CompareFunds() {
  const [names, setNames] = useState([""]);
  const [funds, setFunds] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleNameChange = (idx, value) => {
    const updated = [...names];
    updated[idx] = value;
    setNames(updated);
  };

  const addName = () => setNames([...names, ""]);
  const removeName = idx => setNames(names.filter((_, i) => i !== idx));

  const fetchFunds = async () => {
    setLoading(true);
    setError("");
    try {
      const allFunds = await fetch("https://api.mfapi.in/mf").then(res => res.json());
      const selected = names.filter(Boolean).map(name => {
        return allFunds.find(f => f.schemeName.toLowerCase().includes(name.trim().toLowerCase()));
      });
      const results = await Promise.all(
        selected.map(fund =>
          fund ? fetch(`https://api.mfapi.in/mf/${fund.schemeCode}`).then(res => res.json()) : null
        )
      );
      setFunds(results.filter(Boolean));
    } catch (e) {
      setError("Failed to fetch fund data. Please check fund names.");
    }
    setLoading(false);
  };

  const getColor = idx => COLORS[idx % COLORS.length];
  const bestNav = Math.max(...funds.map(f => parseFloat(f?.data?.[0]?.nav || 0)));

  return (
  <main className="w-full min-h-screen bg-gradient-to-br from-blue-50 via-fuchsia-50 to-emerald-50 py-6 sm:py-10 flex flex-col items-center px-3 sm:px-6">
    <div className="w-full max-w-6xl mx-auto bg-white/60 backdrop-blur-xl rounded-2xl sm:rounded-3xl shadow-2xl p-4 sm:p-8 border border-fuchsia-100 mt-20 sm:mt-24">
      <h1 className="text-2xl sm:text-3xl font-extrabold text-center mb-3 sm:mb-4 text-transparent bg-clip-text bg-gradient-to-r from-fuchsia-600 to-blue-600 drop-shadow-lg">
        Compare Mutual Funds
        </h1>
        <p className="mb-6 sm:mb-8 text-gray-700 text-center text-sm sm:text-base">
          Enter up to 4 mutual fund names to compare their key details, NAV, and performance. Partial names are allowed.
        </p>
        <div className="bg-white/80 rounded-xl shadow p-4 sm:p-6 mb-6 sm:mb-10 flex flex-col gap-3 sm:gap-4">
          {names.map((name, idx) => (
            <div key={idx} className="flex gap-2 items-center">
              <input
                type="text"
                placeholder="Fund Name"
                value={name}
                onChange={e => handleNameChange(idx, e.target.value)}
                className="border rounded px-3 py-2 focus:ring-2 focus:ring-fuchsia-400 w-full sm:w-64 text-sm sm:text-base"
                maxLength={64}
              />
              {names.length > 1 && (
                <button
                  type="button"
                  onClick={() => removeName(idx)}
                  className="text-fuchsia-700 hover:text-fuchsia-900 font-semibold transition"
                  style={{ textDecoration: "none" }}
                >
                  Remove
                </button>
              )}
            </div>
          ))}
          {names.length < 4 && (
            <button
              type="button"
              onClick={addName}
              className="text-fuchsia-700 hover:text-fuchsia-900 font-semibold w-fit transition"
              style={{ textDecoration: "none" }}
            >
              + Add Fund
            </button>
          )}
          <button
            type="button"
            onClick={fetchFunds}
            className="mt-2 px-6 py-2 bg-gradient-to-r from-fuchsia-600 to-blue-600 text-white rounded-xl shadow font-semibold hover:scale-105 transition"
            disabled={loading || names.filter(Boolean).length === 0}
          >
            {loading ? "Comparing..." : "Compare"}
          </button>
          {error && <div className="text-red-600 mt-2">{error}</div>}
        </div>
        {funds.length > 0 && (
          <div className="overflow-x-auto">
            <div className="flex gap-4 sm:gap-8 mb-6 sm:mb-10 justify-center flex-wrap">
              {funds.map((fund, idx) => {
                const nav = parseFloat(fund.data?.[0]?.nav || 0);
                const isBest = nav === bestNav && nav > 0;
                return (
                  <div
                    key={idx}
                    className="flex-1 min-w-[240px] sm:min-w-[260px] bg-gradient-to-br from-fuchsia-100 via-blue-50 to-emerald-100 rounded-xl sm:rounded-2xl shadow-lg p-4 sm:p-6 border-2 relative animate-pop-in"
                    style={{ borderColor: getColor(idx) }}
                  >
                    {isBest && (
                      <div className="absolute top-2 right-2 bg-green-500 text-white text-xs px-2 py-1 rounded-full font-semibold shadow">
                        Best NAV
                      </div>
                    )}
                    <div className="font-bold text-lg mb-2" style={{ color: getColor(idx) }}>
                      {fund.meta?.scheme_name || "-"}
                    </div>
                    <div className="mb-1 text-sm">
                      <span className="font-semibold">Type:</span> {fund.meta?.scheme_type || "-"}
                    </div>
                    <div className="mb-1 text-sm">
                      <span className="font-semibold">Category:</span> {fund.meta?.scheme_category || "-"}
                    </div>
                    <div className="mb-1 text-sm">
                      <span className="font-semibold">NAV:</span>{" "}
                      {fund.data?.[0]?.nav ? `₹${fund.data[0].nav}` : "-"}
                    </div>
                    <div className="mb-1 text-sm">
                      <span className="font-semibold">NAV Date:</span> {fund.data?.[0]?.date || "-"}
                    </div>
                  </div>
                );
              })}
            </div>
            <table className="min-w-full border rounded-xl bg-white/90 shadow">
              <thead>
                <tr className="bg-fuchsia-50">
                  <th className="p-3 text-left font-semibold">Fund Name</th>
                  <th className="p-3 text-left font-semibold">Type</th>
                  <th className="p-3 text-left font-semibold">Category</th>
                  <th className="p-3 text-left font-semibold">NAV</th>
                  <th className="p-3 text-left font-semibold">NAV Date</th>
                </tr>
              </thead>
              <tbody>
                {funds.map((fund, idx) => (
                  <tr key={idx} className="border-t">
                    <td className="p-3 font-medium" style={{ color: getColor(idx) }}>
                      {fund.meta?.scheme_name || "-"}
                    </td>
                    <td className="p-3">{fund.meta?.scheme_type || "-"}</td>
                    <td className="p-3">{fund.meta?.scheme_category || "-"}</td>
                    <td className="p-3">{fund.data?.[0]?.nav ? `₹${fund.data[0].nav}` : "-"}</td>
                    <td className="p-3">{fund.data?.[0]?.date || "-"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
      {/* Animations */}
      <style jsx global>{`
        .animate-pop-in { animation: pop-in 0.7s cubic-bezier(.4,0,.2,1); }
        @keyframes pop-in { 0% { opacity: 0; transform: scale(0.8);} 100% { opacity: 1; transform: scale(1);} }
      `}</style>
    </main>
  );
}