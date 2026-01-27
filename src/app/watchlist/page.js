"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Toast from "../components/Toast";
import { ListSkeleton } from "../components/Skeleton";

function FundTypeBadge({ type }) {
  let color = "bg-pink-200 text-pink-700";
  if (type?.toLowerCase().includes("equity")) color = "bg-green-100 text-green-700";
  else if (type?.toLowerCase().includes("debt")) color = "bg-blue-100 text-blue-700";
  else if (type?.toLowerCase().includes("hybrid")) color = "bg-yellow-100 text-yellow-700";
  return <span className={`text-xs font-semibold px-2 py-1 rounded ${color}`}>{type || "-"}</span>;
}

export default function WatchlistPage() {
  const [watchlist, setWatchlist] = useState([]);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState(null);
  const [search, setSearch] = useState("");
  const [sortOrder, setSortOrder] = useState("asc");
  const router = useRouter();

  const showToast = (message, type = "success") => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  useEffect(() => {
    const fetchWatchlist = async () => {
      try {
        const authRes = await fetch("/api/check-login");
        if (!authRes.ok) {
          router.push("/login");
          return;
        }

        const res = await fetch("/api/watchlist");
        if (res.ok) {
          const data = await res.json();
          setWatchlist(data.watchlist || []);
        } else {
          showToast("Failed to load watchlist", "error");
        }
      } catch (err) {
        console.error("Error fetching watchlist:", err);
        showToast("Failed to load watchlist", "error");
      } finally {
        setLoading(false);
      }
    };

    fetchWatchlist();
  }, [router]);

  const removeFromWatchlist = async (schemeCode) => {
    try {
      const res = await fetch("/api/watchlist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ schemeCode }),
      });

      if (res.ok) {
        const data = await res.json();
        setWatchlist(data.watchlist || []);
        showToast("Removed from watchlist", "success");
      } else {
        showToast("Failed to remove from watchlist", "error");
      }
    } catch (err) {
      console.error("Error removing from watchlist:", err);
      showToast("Failed to remove from watchlist", "error");
    }
  };

  const clearAllWatchlist = async () => {
    if (!confirm("Are you sure you want to clear all items from your watchlist?")) {
      return;
    }

    try {
      const promises = watchlist.map(fund =>
        fetch("/api/watchlist", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ schemeCode: fund.schemeCode }),
        })
      );

      await Promise.all(promises);
      setWatchlist([]);
      showToast("Watchlist cleared successfully", "success");
    } catch (err) {
      console.error("Error clearing watchlist:", err);
      showToast("Failed to clear watchlist", "error");
    }
  };

  const filteredWatchlist = watchlist
    .filter(fund => fund.schemeName?.toLowerCase().includes(search.toLowerCase()))
    .sort((a, b) =>
      sortOrder === "asc"
        ? (a.schemeName || "").localeCompare(b.schemeName || "")
        : (b.schemeName || "").localeCompare(a.schemeName || "")
    );

  return (
    <main className="w-full min-h-screen bg-gradient-to-br from-white via-purple-50 to-pink-50 pt-24 sm:pt-28 pb-12 px-3 sm:px-6 md:px-8 lg:px-12">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-6 sm:mb-8 animate-fade-in">
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold bg-gradient-to-r from-fuchsia-600 to-pink-500 bg-clip-text text-transparent mb-2 sm:mb-3">
            My Watchlist
          </h1>
          <p className="text-gray-600 text-lg">Track your favorite mutual funds in one place</p>
        </div>

        {/* Controls */}
        <div className="flex flex-col sm:flex-row sm:items-center gap-4 mb-8 bg-gradient-to-r from-fuchsia-900/20 to-pink-900/20 backdrop-blur-lg border border-fuchsia-400/30 rounded-2xl shadow-lg p-4 animate-fade-in">
          <input
            type="text"
            placeholder="🔍 Search your watchlist..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="p-3 w-full sm:w-auto flex-1 border-2 border-fuchsia-300/50 rounded-lg focus:outline-none focus:ring-2 focus:ring-fuchsia-400 focus:border-transparent bg-white/90 text-gray-800 font-semibold placeholder:text-gray-500 transition-all"
          />
          <button
            onClick={() => setSortOrder(sortOrder === "asc" ? "desc" : "asc")}
            className="px-6 py-3 bg-gradient-to-r from-fuchsia-600 to-pink-500 hover:from-fuchsia-700 hover:to-pink-600 text-white font-semibold rounded-lg shadow-lg transform hover:scale-105 transition-all"
          >
            Sort: {sortOrder === "asc" ? "A → Z" : "Z → A"}
          </button>
          {watchlist.length > 0 && (
            <button
              onClick={clearAllWatchlist}
              className="px-6 py-3 bg-red-600 hover:bg-red-700 text-white font-semibold rounded-lg shadow-lg transform hover:scale-105 transition-all"
            >
              Clear All
            </button>
          )}
        </div>

        {/* Loading State */}
        {loading && <ListSkeleton count={6} />}

        {/* Empty State */}
        {!loading && watchlist.length === 0 && (
          <div className="text-center py-20 bg-gradient-to-br from-purple-50/80 to-pink-50/80 border-2 border-purple-200 rounded-2xl animate-bounce-in">
            <div className="text-6xl mb-4">💼</div>
            <h2 className="text-2xl font-bold text-gray-700 mb-2">Your watchlist is empty</h2>
            <p className="text-gray-500 mb-6">Start adding mutual funds to track them here</p>
            <Link
              href="/mutual-funds"
              className="inline-block px-8 py-3 bg-gradient-to-r from-fuchsia-600 to-pink-500 hover:from-fuchsia-700 hover:to-pink-600 text-white font-semibold rounded-lg shadow-lg transform hover:scale-105 transition-all"
            >
              Browse Mutual Funds
            </Link>
          </div>
        )}

        {/* No Search Results */}
        {!loading && watchlist.length > 0 && filteredWatchlist.length === 0 && (
          <div className="text-center py-16 bg-gradient-to-br from-purple-50/80 to-pink-50/80 border-2 border-purple-200 rounded-2xl animate-bounce-in">
            <p className="text-gray-500 font-semibold text-xl mb-2">📭 No funds match your search</p>
            <p className="text-gray-400 text-sm">Try different search terms</p>
          </div>
        )}

        {/* Watchlist Grid */}
        {!loading && filteredWatchlist.length > 0 && (
          <>
            <div className="mb-6 text-gray-600 font-semibold">
              Showing {filteredWatchlist.length} of {watchlist.length} funds
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
              {filteredWatchlist.map((fund, idx) => (
                <div
                  key={fund.schemeCode}
                  className="group bg-gradient-to-br from-white via-fuchsia-50/50 to-pink-50/50 rounded-xl sm:rounded-2xl shadow-lg border-2 border-fuchsia-100/60 hover:border-fuchsia-300 p-4 sm:p-6 flex flex-col gap-3 transition-all duration-300 hover:shadow-2xl sm:hover:scale-105 animate-fade-in"
                  style={{ animationDelay: `${idx * 50}ms` }}
                >
                  {/* Title and Remove */}
                  <div className="flex items-start justify-between mb-2">
                    <div className="flex-1">
                      <h2 className="text-gray-800 font-bold text-base sm:text-lg group-hover:text-fuchsia-600 transition-colors line-clamp-2">
                        {fund.schemeName}
                      </h2>
                      <p className="text-xs text-gray-500 mt-1">Code: {fund.schemeCode}</p>
                    </div>
                    <button
                      onClick={() => removeFromWatchlist(fund.schemeCode)}
                      className="flex-shrink-0 ml-2 text-2xl transition-transform hover:scale-125 text-pink-500 hover:text-red-600"
                      title="Remove from watchlist"
                    >
                      ❌
                    </button>
                  </div>

                  {/* Fund Details */}
                  <div className="space-y-2 flex-1">
                    {fund.fund_house && (
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-semibold text-fuchsia-600">Fund House:</span>
                        <span className="text-sm text-gray-600">{fund.fund_house}</span>
                      </div>
                    )}
                    {fund.scheme_category && (
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-semibold text-fuchsia-600">Category:</span>
                        <span className="text-sm text-gray-600">{fund.scheme_category}</span>
                      </div>
                    )}
                    {fund.scheme_type && <FundTypeBadge type={fund.scheme_type} />}
                  </div>

                  {/* NAV */}
                  {fund.nav && (
                    <div className="bg-gradient-to-r from-fuchsia-100 to-pink-100 rounded-lg p-3 mt-2">
                      <p className="text-xs text-fuchsia-600 font-semibold mb-1">NAV</p>
                      <p className="text-xl font-bold text-fuchsia-700">₹{fund.nav}</p>
                      {fund.date && <p className="text-xs text-gray-500 mt-1">{fund.date}</p>}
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
              ))}
            </div>
          </>
        )}
      </div>

      {/* Toast Notification */}
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
    </main>
  );
}
