import Link from "next/link";
import Image from "next/image";
import Stock3DBackground from "./components/Stock3DBackground";

export default function Home() {
  return (
    <div className="font-sans min-h-screen flex flex-col items-center justify-center bg-gradient-to-br from-purple-50 to-pink-100 p-0 relative">
      {/* Full immersive background */}
      <Stock3DBackground />
      {/* Spacer for fixed navbar */}
      <div className="h-20 w-full" />
      {/* Hero glassmorphic card - full width, edge-to-edge, with moderate transparency and improved font colors */}
      <div className="relative z-10 w-full flex justify-center">
        <div className="backdrop-blur-lg bg-white/30 border border-white/30 rounded-none shadow-2xl px-0 py-8 mt-4 w-full flex flex-col items-center relative overflow-hidden opacity-95">
          {/* Glow effect */}
          <div className="absolute inset-0 bg-gradient-to-tr from-pink-400/20 via-fuchsia-400/10 to-purple-400/10 blur-2xl opacity-60 pointer-events-none z-0" />
          <Image
            src="/globe.svg"
            alt="Hero Illustration"
            width={120}
            height={120}
            className="mb-2 opacity-90 drop-shadow-2xl relative z-10"
          />
          <h1 className="text-4xl sm:text-5xl font-extrabold text-fuchsia-700 mb-4 text-center drop-shadow-lg relative z-10">
            Invest Smarter with{" "}
            <span className="text-pink-500">GrowMore</span>
          </h1>
          <p className="text-lg sm:text-xl text-purple-900/90 mb-8 text-center max-w-3xl relative z-10">
            Discover, compare, and track the best mutual funds in India. Your
            journey to financial growth starts here.
          </p>
          <Link
            href="/mutual-funds"
            className="bg-gradient-to-r from-fuchsia-700 to-pink-500 text-white font-bold py-3 px-8 rounded-full shadow-lg hover:from-pink-600 hover:to-fuchsia-800 transition-colors text-lg relative z-10"
          >
            Browse Mutual Funds
          </Link>
        </div>
      </div>
      {/* Feature cards with glass effect */}
      <section className="max-w-5xl w-full mx-auto grid grid-cols-1 sm:grid-cols-3 gap-8 mt-12 z-20 relative px-4">
        {/* Card 1: Research */}
        <div className="group relative overflow-hidden rounded-3xl bg-gradient-to-br from-pink-200/50 via-fuchsia-100/40 to-purple-100/40 border border-pink-400/30 shadow-2xl backdrop-blur-lg flex flex-col items-center p-8 transition-transform hover:scale-105 hover:shadow-pink-400/40 hover:z-20 cursor-pointer opacity-90">
          {/* Animated color ring */}
          <div className="absolute -inset-1 rounded-3xl bg-gradient-to-tr from-pink-400/40 via-fuchsia-400/30 to-purple-400/30 opacity-0 group-hover:opacity-100 blur-2xl z-0 transition-all duration-500 animate-pulse" />
          <div className="relative z-10 flex flex-col items-center">
            <div className="bg-gradient-to-tr from-fuchsia-100/90 to-pink-100/90 p-4 rounded-full shadow-lg mb-3">
              <Image src="/file.svg" alt="Research" width={40} height={40} />
            </div>
            <h2 className="font-bold text-fuchsia-700 text-lg mb-1 tracking-wide">
              Research
            </h2>
            <p className="text-purple-900 text-center text-sm font-medium opacity-90">
              Access detailed data and analytics for every fund.
            </p>
          </div>
        </div>
        {/* Card 2: Compare */}
        <div className="group relative overflow-hidden rounded-3xl bg-gradient-to-br from-fuchsia-200/50 via-pink-100/40 to-purple-100/40 border border-fuchsia-400/30 shadow-2xl backdrop-blur-lg flex flex-col items-center p-8 transition-transform hover:scale-105 hover:shadow-fuchsia-400/40 hover:z-20 cursor-pointer opacity-90">
          <div className="absolute -inset-1 rounded-3xl bg-gradient-to-tr from-fuchsia-400/40 via-pink-400/30 to-purple-400/30 opacity-0 group-hover:opacity-100 blur-2xl z-0 transition-all duration-500 animate-pulse" />
          <div className="relative z-10 flex flex-col items-center">
            <div className="bg-gradient-to-tr from-fuchsia-100/90 to-pink-100/90 p-4 rounded-full shadow-lg mb-3">
              <Image src="/window.svg" alt="Compare" width={40} height={40} />
            </div>
            <h2 className="font-bold text-fuchsia-700 text-lg mb-1 tracking-wide">
              Compare
            </h2>
            <p className="text-purple-900 text-center text-sm font-medium opacity-90">
              Easily compare funds to find the best fit for your goals.
            </p>
          </div>
        </div>
        {/* Card 3: Track */}
        <div className="group relative overflow-hidden rounded-3xl bg-gradient-to-br from-purple-200/50 via-fuchsia-100/40 to-pink-100/40 border border-purple-400/30 shadow-2xl backdrop-blur-lg flex flex-col items-center p-8 transition-transform hover:scale-105 hover:shadow-purple-400/40 hover:z-20 cursor-pointer opacity-90">
          <div className="absolute -inset-1 rounded-3xl bg-gradient-to-tr from-purple-400/40 via-fuchsia-400/30 to-pink-400/30 opacity-0 group-hover:opacity-100 blur-2xl z-0 transition-all duration-500 animate-pulse" />
          <div className="relative z-10 flex flex-col items-center">
            <div className="bg-gradient-to-tr from-purple-100/90 to-fuchsia-100/90 p-4 rounded-full shadow-lg mb-3">
              <Image
                src="/vercel.svg"
                alt="Track"
                width={40}
                height={40}
                className="dark:invert"
              />
            </div>
            <h2 className="font-bold text-fuchsia-700 text-lg mb-1 tracking-wide">
              Track
            </h2>
            <p className="text-purple-900 text-center text-sm font-medium opacity-90">
              Monitor your favorite funds and stay updated.
            </p>
          </div>
        </div>
      </section>
      <footer className="mt-16 text-gray-700 text-sm text-center w-full drop-shadow-lg">
        &copy; {new Date().getFullYear()} GrowMore. All rights reserved.
      </footer>
    </div>
  );
}
