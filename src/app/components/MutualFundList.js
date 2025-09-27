"use client";
import { useState, useEffect } from "react";
import Link from "next/link";

function FundTypeBadge({ type }) {
  let color = "bg-pink-200 text-pink-700";
  if (type?.toLowerCase().includes("equity")) color = "bg-green-100 text-green-700";
  else if (type?.toLowerCase().includes("debt")) color = "bg-blue-100 text-blue-700";
  else if (type?.toLowerCase().includes("hybrid")) color = "bg-yellow-100 text-yellow-700";
  return (
    <span className={`text-xs font-semibold px-2 py-1 rounded ${color}`}>{type || "-"}</span>
  );
}

export default function MutualFundList() {
  const [funds, setFunds] = useState([]);
  const [fundDetails, setFundDetails] = useState({});
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [hovered, setHovered] = useState(null);
  const [sortOrder, setSortOrder] = useState("asc");

  // Pagination state
  const [visibleCount, setVisibleCount] = useState(12);
  const loadMore = () => setVisibleCount(v => v + 12);

  useEffect(() => {
    setLoading(true);
    fetch("https://api.mfapi.in/mf")
      .then(res => res.json())
      .then(data => {
        setFunds(data);
        setLoading(false);
      })
      .catch(err => {
        setError("Failed to fetch data");
        setLoading(false);
      });
  }, []);

  // Fetch details for visible funds (lazy loaded)
  useEffect(() => {
    const visible = funds
      .filter(fund => fund.schemeName.toLowerCase().includes(search.toLowerCase()))
      .sort((a, b) => sortOrder === "asc" ? a.schemeName.localeCompare(b.schemeName) : b.schemeName.localeCompare(a.schemeName))
      .slice(0, visibleCount);
    visible.forEach(fund => {
      if (!fundDetails[fund.schemeCode]) {
        fetch(`https://api.mfapi.in/mf/${fund.schemeCode}`)
          .then(res => res.json())
          .then(data => {
            setFundDetails(prev => ({ ...prev, [fund.schemeCode]: data }));
          });
      }
    });
    // eslint-disable-next-line
  }, [funds, search, sortOrder, visibleCount]);

  const filteredFunds = funds
    .filter(fund => fund.schemeName.toLowerCase().includes(search.toLowerCase()))
    .sort((a, b) => sortOrder === "asc"
      ? a.schemeName.localeCompare(b.schemeName)
      : b.schemeName.localeCompare(a.schemeName)
    );

  const visibleFunds = filteredFunds.slice(0, visibleCount);

  return (
    <div className="w-full">
      {/* Search and sort bar with glass and color effect, now dark theme */}
      <div className="flex flex-col sm:flex-row sm:items-center gap-4 mb-8 bg-gray-900/80 backdrop-blur-lg border border-gray-700/60 rounded-2xl shadow-lg p-4 relative overflow-hidden">
        <div className="absolute -inset-2 bg-gradient-to-tr from-cyan-800/20 via-blue-900/20 to-emerald-900/20 blur-xl opacity-60 pointer-events-none z-0" />
        <input
          type="text"
          placeholder="Search mutual funds..."
          value={search}
          onChange={e => {
            setSearch(e.target.value);
            setVisibleCount(12); // Reset pagination on new search
          }}
          className="p-3 w-full sm:w-auto flex-1 border border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-cyan-400 transition-shadow shadow-sm hover:shadow-md bg-gray-800/80 text-cyan-200 font-semibold placeholder:text-cyan-400 relative z-10"
        />
        <button
          onClick={() => setSortOrder(sortOrder === "asc" ? "desc" : "asc")}
          className="px-4 py-2 bg-gradient-to-r from-cyan-700 via-blue-800 to-emerald-700 text-white font-semibold rounded-lg shadow hover:from-emerald-600 hover:to-cyan-800 transition-colors focus:outline-none focus:ring-2 focus:ring-cyan-400 relative z-10"
        >
          Sort: {sortOrder === "asc" ? "A → Z" : "Z → A"}
        </button>
      </div>
      {loading && <div className="text-center text-pink-700 animate-pulse">Loading funds...</div>}
      {error && <div className="text-center text-red-500">{error}</div>}
      {!loading && !error && (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-8">
            {visibleFunds.length === 0 && <div className="col-span-full text-center text-gray-400">No funds found.</div>}
            {visibleFunds.map(fund => {
              const details = fundDetails[fund.schemeCode];
              const meta = details?.meta;
              const nav = details?.data?.[0];
              return (
                <div
                  key={fund.schemeCode}
                  className={`group bg-gradient-to-br from-gray-900 via-gray-800 to-gray-700 rounded-2xl shadow-2xl border border-gray-700/60 transition flex flex-col overflow-hidden relative cursor-pointer hover:scale-105 hover:shadow-cyan-400/20 hover:z-20 backdrop-blur-lg duration-300`}
                  onMouseEnter={() => setHovered(fund.schemeCode)}
                  onMouseLeave={() => setHovered(null)}
                  tabIndex={0}
                  onFocus={() => setHovered(fund.schemeCode)}
                  onBlur={() => setHovered(null)}
                >
                  {/* Animated color bar */}
                  <div className="h-2 bg-gradient-to-r from-cyan-500 via-blue-600 to-emerald-500 w-full animate-pulse" />
                  <div className="flex-1 p-5 flex flex-col gap-2">
                    <div className="flex items-center justify-between mb-2">
                      <h2 className="text-cyan-200 font-bold text-lg line-clamp-2 transition-colors duration-200">
                        {fund.schemeName}
                      </h2>
                      <span className="bg-gray-800 text-cyan-400 text-xs font-semibold px-2 py-1 rounded ml-2">{fund.schemeCode}</span>
                    </div>
                    <div className="flex flex-wrap gap-2 items-center mb-2">
                      {meta && <span className="text-xs text-cyan-400 font-semibold">{meta.fund_house}</span>}
                      {meta && <span className="text-xs text-emerald-400 font-semibold">{meta.scheme_category}</span>}
                      {meta && <FundTypeBadge type={meta.scheme_type} />}
                    </div>
                    <div className="flex flex-wrap gap-2 items-center mb-2">
                      {nav && <span className="text-sm text-emerald-300 font-semibold">NAV: ₹{nav.nav}</span>}
                      {nav && <span className="text-xs text-gray-400">({nav.date})</span>}
                    </div>
                    <Link href={`/mutual-funds/${fund.schemeCode}`}
                      className="mt-2 inline-block text-center bg-gradient-to-r from-cyan-700 via-blue-800 to-emerald-700 text-white font-semibold py-2 px-4 rounded-lg shadow hover:from-emerald-600 hover:to-cyan-800 transition-colors focus:outline-none focus:ring-2 focus:ring-cyan-400"
                    >
                      View Details
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
          {visibleCount < filteredFunds.length && (
            <div className="flex justify-center mt-8">
              <button
                onClick={loadMore}
                className="px-6 py-2 bg-gradient-to-r from-cyan-700 via-blue-800 to-emerald-700 text-white font-semibold rounded-lg shadow hover:from-emerald-600 hover:to-cyan-800 transition-colors focus:outline-none focus:ring-2 focus:ring-cyan-400"
              >
                Load More
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}