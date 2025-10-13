"use client";
import Link from "next/link";
import Image from "next/image";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation"; // To get current route

export default function Navbar() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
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

  return (
    <nav className="w-full fixed top-0 left-0 z-40 backdrop-blur-2xl bg-white/60 border-b border-white/40 shadow-2xl">
      <div className="absolute inset-0 pointer-events-none -z-10">
        <div className="w-full h-full bg-gradient-to-r from-pink-400/20 via-fuchsia-400/20 to-purple-400/20 blur-2xl opacity-70" />
      </div>

      <div className="max-w-6xl mx-auto flex items-center justify-between px-6 py-3 relative">
        <Link href="/" className="flex items-center gap-2 group">
          <Image src="/globe.svg" alt="Logo" width={32} height={32} />
          <span className="text-2xl font-extrabold text-fuchsia-800 group-hover:text-pink-600">
            GrowMore
          </span>
        </Link>

        <div className="flex gap-6 items-center">
          <Link href="/" className="text-base font-semibold text-fuchsia-900 hover:text-pink-600 transition-colors drop-shadow-sm">Home</Link>
          <Link href="/mutual-funds" className="text-base font-semibold text-fuchsia-900 hover:text-pink-600 transition-colors drop-shadow-sm">Mutual Funds</Link>
          <Link href="/sip-calculator" className="text-base font-semibold text-fuchsia-900 hover:text-pink-600 transition-colors drop-shadow-sm">SIP Calculator</Link>
          <Link href="/swp" className="text-base font-semibold text-fuchsia-900 hover:text-pink-600 transition-colors drop-shadow-sm">SWP</Link>
          <Link href="/goal-calculator" className="text-base font-semibold text-fuchsia-900 hover:text-pink-600 transition-colors drop-shadow-sm">Goal Calculator</Link>
          <Link href="/compare-funds" className="text-base font-semibold text-fuchsia-900 hover:text-pink-600 transition-colors drop-shadow-sm">Compare Funds</Link>

          {!isLoggedIn ? (
            <Link href="/login" className="ml-4 px-4 py-2 bg-cyan-600 hover:bg-cyan-700 text-white font-semibold rounded-lg transition">
              Login
            </Link>
          ) : (
            <Link href="/account" className="ml-4 w-10 h-10 rounded-full bg-cyan-600 flex items-center justify-center transition">
              <span className="text-white text-lg font-bold">👤</span>
            </Link>
          )}
        </div>
      </div>
    </nav>
  );
}
