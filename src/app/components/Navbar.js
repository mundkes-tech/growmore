"use client";
import Link from "next/link";
import Image from "next/image";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";

export default function Navbar() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    if (["/login", "/register", "/forgot-password"].includes(pathname)) {
      setIsLoggedIn(false);
      return;
    }

    const checkLogin = async () => {
      try {
        const res = await fetch("/api/check-login");
        setIsLoggedIn(res.ok);
      } catch {
        setIsLoggedIn(false);
      }
    };
    checkLogin();
  }, [pathname]);

  const linkClass = (href) => {
    const isActive = pathname === href;
    return [
      "rounded-full px-3 py-1.5 text-sm font-semibold transition-all",
      isActive
        ? "bg-teal-700 text-white shadow-md"
        : "text-slate-700 hover:bg-teal-50 hover:text-teal-800",
    ].join(" ");
  };

  const NavLinks = () => (
    <div className="flex flex-col md:flex-row gap-2 md:gap-2 items-start md:items-center px-4 md:px-0 pb-4 md:pb-0">
      <Link href="/" className={linkClass("/")} onClick={() => setIsMenuOpen(false)}>Home</Link>
      <Link href="/mutual-funds" className={linkClass("/mutual-funds")} onClick={() => setIsMenuOpen(false)}>Mutual Funds</Link>
      {isLoggedIn && (
        <Link href="/watchlist" className={linkClass("/watchlist")} onClick={() => setIsMenuOpen(false)}>
          Watchlist
        </Link>
      )}
      <Link href="/sip-calculator" className={linkClass("/sip-calculator")} onClick={() => setIsMenuOpen(false)}>SIP</Link>
      <Link href="/swp" className={linkClass("/swp")} onClick={() => setIsMenuOpen(false)}>SWP</Link>
      <Link href="/goal-calculator" className={linkClass("/goal-calculator")} onClick={() => setIsMenuOpen(false)}>Goal</Link>
      <Link href="/compare-funds" className={linkClass("/compare-funds")} onClick={() => setIsMenuOpen(false)}>Compare</Link>
      {!isLoggedIn ? (
        <Link
          href="/login"
          className="md:ml-3 rounded-full px-4 py-2 bg-amber-600 hover:bg-amber-700 text-white text-sm font-bold shadow-md"
          onClick={() => setIsMenuOpen(false)}
        >
          Login
        </Link>
      ) : (
        <Link
          href="/account"
          className="md:ml-3 inline-flex items-center gap-2 rounded-full border border-teal-200 bg-white px-3 py-2 text-sm font-semibold text-teal-800 hover:bg-teal-50"
          onClick={() => setIsMenuOpen(false)}
        >
          <span className="h-6 w-6 rounded-full bg-teal-700 text-white grid place-items-center text-xs">A</span>
          Account
        </Link>
      )}
    </div>
  );

  return (
    <nav className="w-full fixed top-0 left-0 z-40 border-b border-slate-200/70 bg-white/80 backdrop-blur-xl">
      <div className="absolute inset-0 pointer-events-none -z-10">
        <div className="w-full h-full bg-gradient-to-r from-teal-100/35 via-amber-100/20 to-cyan-100/30" />
      </div>

      <div className="max-w-7xl mx-auto flex items-center justify-between px-4 sm:px-6 py-3 relative">
        <Link href="/" className="flex items-center gap-2 group">
          <Image src="/globe.svg" alt="Logo" width={32} height={32} />
          <span className="text-2xl font-extrabold text-teal-900 group-hover:text-teal-700">
            GrowMore
          </span>
        </Link>

        <div className="hidden md:flex gap-6 items-center">
          <NavLinks />
        </div>

        <button
          type="button"
          className="md:hidden inline-flex items-center justify-center w-10 h-10 rounded-full border border-slate-300 bg-white shadow-sm text-slate-700"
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

      {isMenuOpen && (
        <div className="md:hidden px-4 pb-4">
          <div className="rounded-2xl border border-slate-200 bg-white shadow-lg py-3">
            <NavLinks />
          </div>
        </div>
      )}
    </nav>
  );
}
