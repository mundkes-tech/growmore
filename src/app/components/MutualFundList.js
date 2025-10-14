"use client";
import { useState, useEffect } from "react";
import Link from "next/link";

function FundTypeBadge({ type }) {
  let color = "bg-pink-200 text-pink-700";
  if (type?.toLowerCase().includes("equity")) color = "bg-green-100 text-green-700";
  else if (type?.toLowerCase().includes("debt")) color = "bg-blue-100 text-blue-700";
  else if (type?.toLowerCase().includes("hybrid")) color = "bg-yellow-100 text-yellow-700";

  return <span className={`text-xs font-semibold px-2 py-1 rounded ${color}`}>{type || "-"}</span>;
}

export default function MutualFundList() {
  const [funds, setFunds] = useState([]);
  const [watchlist, setWatchlist] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [sortOrder, setSortOrder] = useState("asc");
  const [visibleCount, setVisibleCount] = useState(12);
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  const loadMore = () => setVisibleCount(v => v + 12);

  useEffect(() => {
    setLoading(true);
    fetch("/api/funds")
      .then(res => res.json())
      .then(data => {
        console.log("Fetched funds:", data); // check structure
        setFunds(Array.isArray(data.funds) ? data.funds : []);
      })
      .catch(() => setError("Failed to fetch funds"))
      .finally(() => setLoading(false));
  }, []);



  // Check if user is logged in
  useEffect(() => {
    const checkAuth = async () => {
      try {
        const res = await fetch("/api/check-login");
        setIsLoggedIn(res.ok);
      } catch {
        setIsLoggedIn(false);
      }
    };
    checkAuth();
  }, []);

  // Fetch user's watchlist if logged in
  useEffect(() => {
    if (!isLoggedIn) return;

    const fetchWatchlist = async () => {
      try {
        const res = await fetch("/api/watchlist");
        const data = await res.json();
        setWatchlist(data.watchlist || []);
      } catch {
        setWatchlist([]);
      }
    };
    fetchWatchlist();
  }, [isLoggedIn]);

  // Toggle watchlist item
  const toggleWatchlist = async (fund) => {
    if (!isLoggedIn) return;

    try {
      const payload = {
        schemeCode: fund.schemeCode,
        schemeName: fund.schemeName,
        fund_house: fund.meta?.fund_house || "",
        scheme_category: fund.meta?.scheme_category || "",
        scheme_type: fund.meta?.scheme_type || "",
        nav: fund.nav?.nav || "",
        date: fund.nav?.date || ""
      };

      const res = await fetch("/api/watchlist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (res.ok) {
        const data = await res.json();
        setWatchlist(data.watchlist || []);
      }
    } catch (err) {
      console.error("Failed to update watchlist", err);
    }
  };

  const filteredFunds = Array.isArray(funds)
    ? funds
        .filter(fund => fund.schemeName.toLowerCase().includes(search.toLowerCase()))
        .sort((a, b) =>
          sortOrder === "asc"
            ? a.schemeName.localeCompare(b.schemeName)
            : b.schemeName.localeCompare(a.schemeName)
        )
    : [];


  const visibleFunds = filteredFunds.slice(0, visibleCount);

  return (
    <div className="w-full">
      {/* Search & Sort */}
      <div className="flex flex-col sm:flex-row sm:items-center gap-4 mb-8 bg-gray-900/80 backdrop-blur-lg border border-gray-700/60 rounded-2xl shadow-lg p-4">
        <input
          type="text"
          placeholder="Search mutual funds..."
          value={search}
          onChange={e => {
            setSearch(e.target.value);
            setVisibleCount(12);
          }}
          className="p-3 w-full sm:w-auto flex-1 border border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-cyan-400 bg-gray-800/80 text-cyan-200 font-semibold placeholder:text-cyan-400"
        />
        <button
          onClick={() => setSortOrder(sortOrder === "asc" ? "desc" : "asc")}
          className="px-4 py-2 bg-gradient-to-r from-cyan-700 via-blue-800 to-emerald-700 text-white font-semibold rounded-lg shadow"
        >
          Sort: {sortOrder === "asc" ? "A → Z" : "Z → A"}
        </button>
      </div>

      {loading && <div className="text-center text-pink-700 animate-pulse">Loading funds...</div>}
      {error && <div className="text-center text-red-500">{error}</div>}

      {!loading && !error && (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-8">
            {visibleFunds.map(fund => {
              const meta = fund.meta;
              const nav = fund.data?.[0];
              const isInWatchlist = watchlist.some(f => f.schemeCode === fund.schemeCode);

              return (
                <div
                  key={fund.schemeCode}
                  className="group bg-gradient-to-br from-gray-900 via-gray-800 to-gray-700 rounded-2xl shadow-2xl border border-gray-700/60 p-5 flex flex-col gap-2"
                >
                  <div className="flex items-center justify-between">
                    <h2 className="text-cyan-200 font-bold">{fund.schemeName}</h2>
                    <span className="text-xs text-cyan-400 bg-gray-800 px-2 py-1 rounded">{fund.schemeCode}</span>
                  </div>

                  <div className="flex flex-wrap gap-2 items-center">
                    {meta && <span className="text-xs text-cyan-400 font-semibold">{meta.fund_house}</span>}
                    {meta && <span className="text-xs text-emerald-400 font-semibold">{meta.scheme_category}</span>}
                    {meta && <FundTypeBadge type={meta.scheme_type} />}
                  </div>

                  {nav && <div className="text-sm text-emerald-300">NAV: ₹{nav.nav} ({nav.date})</div>}

                  <div className="flex justify-between mt-2">
                    <Link
                      href={`/mutual-funds/${fund.schemeCode}`}
                      className="bg-cyan-700 px-4 py-2 text-white rounded-lg"
                    >
                      View Details
                    </Link>

                    <button
                      onClick={() => toggleWatchlist({ schemeCode: fund.schemeCode, schemeName: fund.schemeName, meta, nav })}
                      className={`p-2 rounded-full text-white ${
                        isInWatchlist ? "bg-red-600" : "bg-cyan-600"
                      } ${!isLoggedIn ? "opacity-50 cursor-not-allowed" : ""}`}
                      title={!isLoggedIn ? "Login to add to watchlist" : ""}
                    >
                      {isInWatchlist ? "★" : "☆"}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {visibleCount < filteredFunds.length && (
            <div className="flex justify-center mt-8">
              <button
                onClick={loadMore}
                className="px-6 py-2 bg-gradient-to-r from-cyan-700 via-blue-800 to-emerald-700 text-white rounded-lg"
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
