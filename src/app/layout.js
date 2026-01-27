import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import Navbar from "./components/Navbar";
import ErrorBoundary from "./components/ErrorBoundary";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata = {
  title: "GrowMore | Mutual Fund Research & Calculators",
  description: "Discover, compare, and track India's best mutual funds with GrowMore. Research funds, run SIP/SWP/goal calculators, manage watchlists, and invest smarter.",
  metadataBase: new URL("https://growmore-live.com"),
  openGraph: {
    title: "GrowMore | Mutual Fund Research & Calculators",
    description: "Research, compare, and track mutual funds. SIP, SWP, goal calculators, watchlists, and secure auth.",
    url: "https://growmore-live.com",
    siteName: "GrowMore",
    locale: "en_IN",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "GrowMore | Mutual Fund Research & Calculators",
    description: "Discover and compare India's best mutual funds with calculators and watchlists.",
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className={`${geistSans.variable} ${geistMono.variable} antialiased`}>
        <ErrorBoundary>
          <Navbar />
          {children}
        </ErrorBoundary>
      </body>
    </html>
  );
}
