import Link from "next/link";

export const metadata = {
  title: "404 - Page Not Found | GrowMore",
  description: "The page you're looking for does not exist or has been moved.",
  robots: { index: false },
};

export default function NotFound() {
  return (
    <main className="w-full min-h-screen bg-gradient-to-br from-white via-purple-50 to-pink-50 flex items-center justify-center p-4">
      <div className="max-w-2xl w-full text-center animate-fade-in">
        <div className="text-9xl font-extrabold bg-gradient-to-r from-fuchsia-600 to-pink-500 bg-clip-text text-transparent mb-4">
          404
        </div>
        <h1 className="text-4xl font-bold text-gray-800 mb-4">Page Not Found</h1>
        <p className="text-lg text-gray-600 mb-8">
          Oops! The page you&apos;re looking for doesn&apos;t exist or has been moved.
        </p>
        
        <div className="bg-white/80 backdrop-blur-lg border-2 border-fuchsia-200 rounded-2xl p-8 mb-8 shadow-xl">
          <h2 className="text-xl font-semibold text-gray-700 mb-4">Quick Links</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Link
              href="/"
              className="px-6 py-3 bg-gradient-to-r from-fuchsia-600 to-pink-500 hover:from-fuchsia-700 hover:to-pink-600 text-white font-semibold rounded-lg shadow-lg transform hover:scale-105 transition-all"
            >
              🏠 Go Home
            </Link>
            <Link
              href="/mutual-funds"
              className="px-6 py-3 bg-gradient-to-r from-purple-600 to-indigo-500 hover:from-purple-700 hover:to-indigo-600 text-white font-semibold rounded-lg shadow-lg transform hover:scale-105 transition-all"
            >
              📊 Browse Funds
            </Link>
            <Link
              href="/sip-calculator"
              className="px-6 py-3 bg-gradient-to-r from-emerald-600 to-teal-500 hover:from-emerald-700 hover:to-teal-600 text-white font-semibold rounded-lg shadow-lg transform hover:scale-105 transition-all"
            >
              🧮 SIP Calculator
            </Link>
            <Link
              href="/compare-funds"
              className="px-6 py-3 bg-gradient-to-r from-blue-600 to-cyan-500 hover:from-blue-700 hover:to-cyan-600 text-white font-semibold rounded-lg shadow-lg transform hover:scale-105 transition-all"
            >
              ⚖️ Compare Funds
            </Link>
          </div>
        </div>

        <p className="text-sm text-gray-500">
          Need help? <Link href="/" className="text-fuchsia-600 hover:text-pink-600 font-semibold underline">Contact Support</Link>
        </p>
      </div>
    </main>
  );
}
