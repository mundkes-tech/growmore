import MutualFundList from "../components/MutualFundList";

export default function MutualFundsPage() {
  return (
    <main className="w-full min-h-screen bg-gradient-to-br from-white via-blue-50 to-emerald-50 p-0 flex justify-center items-start">
      {/* Remove glassmorphic main card, just use container for spacing */}
      <div className="w-full max-w-8xl mb-12 px-2 sm:px-6 md:px-12 lg:px-20 xl:px-32 pt-32">
        <h1 className="text-4xl font-extrabold text-cyan-900 mb-10 text-center drop-shadow-lg relative z-10">
          Mutual Funds
        </h1>
        <div className="relative z-10">
          <MutualFundList />
        </div>
      </div>
    </main>
  );
}
