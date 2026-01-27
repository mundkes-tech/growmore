"use client";
import Link from "next/link";
import Image from "next/image";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation"; // To get current route

export default function Navbar() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    // On login/register/forgot-password page, always show Login button
    if (["/login", "/register", "/forgot-password"].includes(pathname)) {
      setIsLoggedIn(false);
      return;
    }

    // Otherwise, check for token
    const checkLogin = async () => {
      try {
        const res = await fetch("/api/check-login"); // implement JWT check API
        setIsLoggedIn(res.ok);
      } catch {
        setIsLoggedIn(false);
      }
    };
    checkLogin();
  }, [pathname]);

  const NavLinks = () => (
    <div className="flex flex-col md:flex-row gap-4 md:gap-6 items-start md:items-center px-4 md:px-0 pb-4 md:pb-0">
      <Link href="/" className="text-base font-semibold text-fuchsia-900 hover:text-pink-600 transition-colors drop-shadow-sm" onClick={() => setIsMenuOpen(false)}>Home</Link>
      <Link href="/mutual-funds" className="text-base font-semibold text-fuchsia-900 hover:text-pink-600 transition-colors drop-shadow-sm" onClick={() => setIsMenuOpen(false)}>Mutual Funds</Link>
      {isLoggedIn && (
        <Link href="/watchlist" className="text-base font-semibold text-fuchsia-900 hover:text-pink-600 transition-colors drop-shadow-sm" onClick={() => setIsMenuOpen(false)}>
          💼 Watchlist
        </Link>
      )}
      <Link href="/sip-calculator" className="text-base font-semibold text-fuchsia-900 hover:text-pink-600 transition-colors drop-shadow-sm" onClick={() => setIsMenuOpen(false)}>SIP Calculator</Link>
      <Link href="/swp" className="text-base font-semibold text-fuchsia-900 hover:text-pink-600 transition-colors drop-shadow-sm" onClick={() => setIsMenuOpen(false)}>SWP</Link>
      <Link href="/goal-calculator" className="text-base font-semibold text-fuchsia-900 hover:text-pink-600 transition-colors drop-shadow-sm" onClick={() => setIsMenuOpen(false)}>Goal Calculator</Link>
      <Link href="/compare-funds" className="text-base font-semibold text-fuchsia-900 hover:text-pink-600 transition-colors drop-shadow-sm" onClick={() => setIsMenuOpen(false)}>Compare Funds</Link>
      {!isLoggedIn ? (
        <Link
          href="/login"
          className="md:ml-4 px-4 py-2 bg-cyan-600 hover:bg-cyan-700 text-white font-semibold rounded-lg transition"
          onClick={() => setIsMenuOpen(false)}
        >
          Login
        </Link>
      ) : (
        <Link
          href="/account"
          className="md:ml-4 w-10 h-10 rounded-full bg-cyan-600 flex items-center justify-center transition"
          onClick={() => setIsMenuOpen(false)}
        >
          <span className="text-white text-lg font-bold">👤</span>
        </Link>
      )}
    </div>
  );

  return (
    <nav className="w-full fixed top-0 left-0 z-40 backdrop-blur-2xl bg-white/75 border-b border-white/40 shadow-2xl">
      <div className="absolute inset-0 pointer-events-none -z-10">
        <div className="w-full h-full bg-gradient-to-r from-pink-400/20 via-fuchsia-400/20 to-purple-400/20 blur-2xl opacity-70" />
      </div>

      <div className="max-w-6xl mx-auto flex items-center justify-between px-4 sm:px-6 py-3 relative">
        <Link href="/" className="flex items-center gap-2 group">
          <Image src="/globe.svg" alt="Logo" width={32} height={32} />
          <span className="text-2xl font-extrabold text-fuchsia-800 group-hover:text-pink-600">
            GrowMore
          </span>
        </Link>

        {/* Desktop nav */}
        <div className="hidden md:flex gap-6 items-center">
          <NavLinks />
        </div>

        {/* Mobile toggle */}
        <button
          type="button"
          className="md:hidden inline-flex items-center justify-center w-10 h-10 rounded-full border border-fuchsia-200 bg-white/80 shadow-sm text-fuchsia-800"
          onClick={() => setIsMenuOpen(prev => !prev)}
          aria-label="Toggle navigation"
        >
          {isMenuOpen ? (
            <span className="text-2xl leading-none">×</span>
          ) : (
            <span className="text-2xl leading-none">≡</span>
          )}
        </button>
      </div>

      {/* Mobile menu drawer */}
      {isMenuOpen && (
        <div className="md:hidden px-4 pb-4">
          <div className="rounded-2xl border border-fuchsia-100 bg-white/90 shadow-lg backdrop-blur-xl py-3">
            <NavLinks />
          </div>
        </div>
      )}
    </nav>
  );
}
