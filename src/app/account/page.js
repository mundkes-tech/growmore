"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

export default function AccountPage() {
  const [user, setUser] = useState(null);
  const [watchlist, setWatchlist] = useState([]);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const res = await fetch("/api/account");
        const data = await res.json();

        if (res.ok) {
          setUser(data.user);
          setWatchlist(data.watchlist || []);
        } else {
          router.push("/login");
        }
      } catch {
        router.push("/login");
      } finally {
        setLoading(false);
      }
    };

    fetchUser();
  }, [router]);

  const handleLogout = async () => {
    await fetch("/api/logout", { method: "POST" });
    router.push("/login");
  };

  // Remove fund from watchlist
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
      }
    } catch (err) {
      console.error("Failed to remove from watchlist", err);
    }
  };

  if (loading) return <div className="text-center text-white mt-20">Loading...</div>;

  return (
    <div className="flex justify-center items-start min-h-screen bg-gray-900 p-4 pt-20">
      <div className="bg-gray-800 p-12 rounded-3xl shadow-2xl w-full max-w-4xl space-y-8 text-white">
        <h1 className="text-3xl font-bold text-cyan-400 text-center mb-6">My Account</h1>

        {/* User Info */}
        <div className="space-y-3">
          <p><strong>Name:</strong> {user?.name}</p>
          <p><strong>Email:</strong> {user?.email}</p>
          <p><strong>Phone:</strong> {user?.phone}</p>
        </div>

        {/* Watchlist Section */}
        <div className="mt-8">
          <h2 className="text-2xl font-semibold text-cyan-300 mb-4">My Watchlist</h2>
          {watchlist.length === 0 ? (
            <p className="text-gray-400">You have no funds in your watchlist.</p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
              {watchlist.map((fund) => (
                <div key={fund._id} className="bg-gray-700 p-4 rounded-lg shadow-md flex flex-col justify-between">
                  <div>
                    <p className="font-semibold text-lg">{fund.schemeName}</p>
                    <p className="text-gray-300 text-sm">{fund.schemeCode}</p>
                    <p className="text-green-400 text-sm">{fund.nav}</p>
                  </div>
                  <button
                    onClick={() => removeFromWatchlist(fund.schemeCode)}
                    className="mt-2 py-1 bg-red-600 hover:bg-red-700 rounded-lg text-white font-semibold"
                  >
                    Remove
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Logout */}
        <button
          onClick={handleLogout}
          className="w-full py-3 bg-red-600 hover:bg-red-700 rounded-lg font-semibold text-lg transition mt-8"
        >
          Logout
        </button>
      </div>
    </div>
  );
}
