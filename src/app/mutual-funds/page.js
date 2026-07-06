import MutualFundList from "../components/MutualFundList";

export const metadata = {
  title: "Mutual Funds | GrowMore",
  description: "Browse, search, and discover India's best mutual funds. Research fund performance, NAV, categories, and more.",
};

export default function MutualFundsPage() {
  return (
    <main className="w-full min-h-screen bg-gradient-to-br from-white via-blue-50 to-emerald-50 p-0 flex justify-center items-start">
      {/* Remove glassmorphic main card, just use container for spacing */}
      <div className="w-full max-w-7xl mb-12 px-3 sm:px-6 md:px-8 lg:px-12 pt-24">
        <h1 className="text-3xl sm:text-4xl font-extrabold text-cyan-900 mb-6 sm:mb-10 text-center drop-shadow-lg relative z-10">
          Mutual Funds
        </h1>
        <div className="relative z-10">
          <MutualFundList />
        </div>
      </div>
    </main>
  );
}
