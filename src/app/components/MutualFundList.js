"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import Toast from "./Toast";
import { ListSkeleton } from "./Skeleton";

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
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(0);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [toast, setToast] = useState(null);
  const [searchLocal, setSearchLocal] = useState("");

  const ITEMS_PER_PAGE = 50;

  const showToast = (message, type = "success") => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  // Fetch funds for current page
  useEffect(() => {
    const fetchFunds = async () => {
      setLoading(true);
      try {
        const res = await fetch(`/api/funds?page=${currentPage}&limit=${ITEMS_PER_PAGE}`);
        const data = await res.json();
        
        if (data.error) {
          setError(data.error);
          setFunds([]);
        } else {
          setFunds(Array.isArray(data.funds) ? data.funds : []);
          if (data.pagination) {
            setTotalPages(data.pagination.totalPages);
          }
          console.log(`✅ Fetched page ${currentPage}: ${data.count} funds`);
        }
      } catch (err) {
        console.error("Error fetching funds:", err);
        setError("Failed to fetch funds");
      } finally {
        setLoading(false);
      }
    };

    fetchFunds();
  }, [currentPage]);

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
        const isAdded = data.watchlist.some(f => f.schemeCode === fund.schemeCode);
        showToast(isAdded ? "Added to watchlist ✓" : "Removed from watchlist", "success");
      }
    } catch (err) {
      console.error("Failed to update watchlist", err);
      showToast("Failed to update watchlist", "error");
    }
  };

  // Local filtering and sorting on current page
  const filteredFunds = Array.isArray(funds)
    ? funds
        .filter(fund => fund.schemeName?.toLowerCase().includes(searchLocal.toLowerCase()))
        .sort((a, b) =>
          sortOrder === "asc"
            ? (a.schemeName || "").localeCompare(b.schemeName || "")
            : (b.schemeName || "").localeCompare(a.schemeName || "")
        )
    : [];

  return (
    <div className="w-full">
      {/* Search & Sort */}
      <div className="flex flex-col sm:flex-row sm:items-center gap-4 mb-8 bg-gradient-to-r from-fuchsia-900/20 to-pink-900/20 backdrop-blur-lg border border-fuchsia-400/30 rounded-2xl shadow-lg p-4 animate-fade-in">
        <input
          type="text"
          placeholder="🔍 Search on this page..."
          value={searchLocal}
          onChange={e => setSearchLocal(e.target.value)}
          className="p-3 w-full sm:w-auto flex-1 border-2 border-fuchsia-300/50 rounded-lg focus:outline-none focus:ring-2 focus:ring-fuchsia-400 focus:border-transparent bg-white/90 text-gray-800 font-semibold placeholder:text-gray-500 transition-all"
        />
        <button
          onClick={() => setSortOrder(sortOrder === "asc" ? "desc" : "asc")}
          className="px-6 py-3 bg-gradient-to-r from-fuchsia-600 to-pink-500 hover:from-fuchsia-700 hover:to-pink-600 text-white font-semibold rounded-lg shadow-lg transform hover:scale-105 transition-all"
        >
          Sort: {sortOrder === "asc" ? "A → Z" : "Z → A"}
        </button>
      </div>
      {/* Loading State */}
      {loading && <ListSkeleton count={12} />}

      {/* Error State */}
      {error && (
        <div className="text-center py-12 bg-red-50/80 border-2 border-red-300 rounded-2xl">
          <p className="text-red-600 font-semibold text-lg mb-2">❌ {error}</p>
          <p className="text-red-500 text-sm">Please refresh the page or try again later</p>
        </div>
      )}

      {/* Empty State */}
      {!loading && !error && filteredFunds.length === 0 && (
        <div className="text-center py-16 bg-gradient-to-br from-purple-50/80 to-pink-50/80 border-2 border-purple-200 rounded-2xl animate-bounce-in">
          <p className="text-gray-500 font-semibold text-xl mb-2">📭 No funds found</p>
          <p className="text-gray-400 text-sm">{searchLocal ? `Try different search terms` : "No funds on this page"}</p>
        </div>
      )}

      {/* Fund Cards Grid */}
      {!loading && !error && filteredFunds.length > 0 && (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6 mb-8">
            {filteredFunds.map((fund, idx) => {
              const meta = fund.meta;
              const nav = fund.data?.[0];
              const isInWatchlist = watchlist.some(f => f.schemeCode === fund.schemeCode);

              return (
                <div
                  key={fund.schemeCode}
                  className="group bg-gradient-to-br from-white via-fuchsia-50/50 to-pink-50/50 rounded-xl sm:rounded-2xl shadow-lg border-2 border-fuchsia-100/60 hover:border-fuchsia-300 p-4 sm:p-6 flex flex-col gap-3 transition-all duration-300 hover:shadow-2xl sm:hover:scale-105 animate-fade-in"
                  style={{ animationDelay: `${idx * 50}ms` }}
                >
                  {/* Title and Watchlist */}
                  <div className="flex items-start justify-between mb-2">
                    <div className="flex-1">
                      <h2 className="text-gray-800 font-bold text-base sm:text-lg group-hover:text-fuchsia-600 transition-colors line-clamp-2">{fund.schemeName}</h2>
                    </div>
                    <button
                      onClick={() => toggleWatchlist(fund)}
                      className={`flex-shrink-0 ml-2 text-2xl transition-transform hover:scale-125 ${
                        isInWatchlist ? "text-pink-500" : "text-gray-300 hover:text-pink-400"
                      }`}
                      title={isInWatchlist ? "Remove from watchlist" : "Add to watchlist"}
                    >
                      {isInWatchlist ? "❤️" : "🤍"}
                    </button>
                  </div>

                  {/* Fund Details */}
                  <div className="space-y-2 flex-1">
                    {meta?.fund_house && (
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-semibold text-fuchsia-600">Fund House:</span>
                        <span className="text-sm text-gray-600">{meta.fund_house}</span>
                      </div>
                    )}
                    {meta?.scheme_category && (
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-semibold text-fuchsia-600">Category:</span>
                        <span className="text-sm text-gray-600">{meta.scheme_category}</span>
                      </div>
                    )}
                    {meta && <FundTypeBadge type={meta.scheme_type} />}
                  </div>

                  {/* NAV */}
                  {nav && (
                    <div className="bg-gradient-to-r from-fuchsia-100 to-pink-100 rounded-lg p-3 mt-2">
                      <p className="text-xs text-fuchsia-600 font-semibold mb-1">NAV</p>
                      <p className="text-xl font-bold text-fuchsia-700">₹{nav.nav}</p>
                      <p className="text-xs text-gray-500 mt-1">{nav.date}</p>
                    </div>
                  )}

                  {/* Actions */}
                  <div className="flex gap-3 mt-4">
                    <Link
                      href={`/mutual-funds/${fund.schemeCode}`}
                      className="flex-1 bg-gradient-to-r from-fuchsia-600 to-pink-500 hover:from-fuchsia-700 hover:to-pink-600 text-white font-semibold py-2 rounded-lg shadow-md transform hover:scale-105 transition-all text-center text-sm"
                    >
                      View Details
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Pagination Controls */}
          <div className="flex justify-center items-center gap-2 sm:gap-4 mt-10 mb-8">
            <button
              onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
              disabled={currentPage === 1}
              className="px-3 sm:px-6 py-2 sm:py-3 bg-gradient-to-r from-fuchsia-600 to-pink-500 disabled:from-gray-300 disabled:to-gray-400 disabled:cursor-not-allowed text-white font-semibold rounded-lg shadow-lg transform hover:scale-105 transition-all text-sm sm:text-base"
            >
              ← Previous
            </button>
            
            <div className="flex items-center gap-2">
              {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                let pageNum;
                if (totalPages <= 5) {
                  pageNum = i + 1;
                } else if (currentPage <= 3) {
                  pageNum = i + 1;
                } else if (currentPage >= totalPages - 2) {
                  pageNum = totalPages - 4 + i;
                } else {
                  pageNum = currentPage - 2 + i;
                }
                
                return (
                  <button
                    key={pageNum}
                    onClick={() => setCurrentPage(pageNum)}
                    className={`px-2 sm:px-4 py-1 sm:py-2 rounded-lg font-semibold transition-all text-sm sm:text-base ${
                      currentPage === pageNum
                        ? "bg-gradient-to-r from-fuchsia-600 to-pink-500 text-white shadow-lg scale-110"
                        : "bg-gray-200 hover:bg-gray-300 text-gray-700"
                    }`}
                  >
                    {pageNum}
                  </button>
                );
              })}
            </div>

            <button
              onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
              disabled={currentPage === totalPages}
              className="px-3 sm:px-6 py-2 sm:py-3 bg-gradient-to-r from-fuchsia-600 to-pink-500 disabled:from-gray-300 disabled:to-gray-400 disabled:cursor-not-allowed text-white font-semibold rounded-lg shadow-lg transform hover:scale-105 transition-all text-sm sm:text-base"
            >
              Next →
            </button>
          </div>

          <div className="text-center text-gray-600 font-semibold mb-4">
            Page {currentPage} of {totalPages}
          </div>
        </>
      )}

      {/* Toast Notification */}
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
    </div>
  );
}
