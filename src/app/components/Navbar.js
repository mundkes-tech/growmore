import Link from "next/link";
import Image from "next/image";

export default function Navbar() {
  return (
    <nav className="w-full fixed top-0 left-0 z-40 backdrop-blur-2xl bg-white/60 border-b border-white/40 shadow-2xl">
      {/* Soft color glow behind navbar for modern effect */}
      <div className="absolute inset-0 pointer-events-none -z-10">
        <div className="w-full h-full bg-gradient-to-r from-pink-400/20 via-fuchsia-400/20 to-purple-400/20 blur-2xl opacity-70" />
      </div>
      <div className="max-w-6xl mx-auto flex items-center justify-between px-6 py-3 relative">
        <Link href="/" className="flex items-center gap-2 group">
          <Image src="/globe.svg" alt="Logo" width={32} height={32} className="drop-shadow-md group-hover:scale-110 transition-transform" />
          <span className="text-2xl font-extrabold tracking-wide text-fuchsia-800 group-hover:text-pink-600 transition-colors drop-shadow-lg">GrowMore</span>
        </Link>
        <div className="flex gap-6">
          <Link href="/" className="text-base font-semibold text-fuchsia-900 hover:text-pink-600 transition-colors drop-shadow-sm">Home</Link>
          <Link href="/mutual-funds" className="text-base font-semibold text-fuchsia-900 hover:text-pink-600 transition-colors drop-shadow-sm">Mutual Funds</Link>
          <Link href="/sip-calculator" className="text-base font-semibold text-fuchsia-900 hover:text-pink-600 transition-colors drop-shadow-sm">SIP Calculator</Link>
          <Link href="/swp" className="text-base font-semibold text-fuchsia-900 hover:text-pink-600 transition-colors drop-shadow-sm">SWP</Link>
          <Link href="/goal-calculator" className="text-base font-semibold text-fuchsia-900 hover:text-pink-600 transition-colors drop-shadow-sm">Goal Calculator</Link>
          <Link href="/compare-funds" className="text-base font-semibold text-fuchsia-900 hover:text-pink-600 transition-colors drop-shadow-sm">Compare Funds</Link>
        </div>
      </div>
    </nav>
  );
}
