import { Manrope, Sora, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import Navbar from "./components/Navbar";
import ErrorBoundary from "./components/ErrorBoundary";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://growmore-live.com";

const manrope = Manrope({
  variable: "--font-manrope",
  subsets: ["latin"],
});

const sora = Sora({
  variable: "--font-sora",
  subsets: ["latin"],
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains-mono",
  subsets: ["latin"],
});

const schema = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  name: "GrowMore",
  url: siteUrl,
  description: "Discover, compare, and track India's best mutual funds with SIP, SWP, goal calculators, watchlists, and secure auth.",
  potentialAction: {
    "@type": "SearchAction",
    target: `${siteUrl}/mutual-funds?search={search_term_string}`,
    "query-input": "required name=search_term_string",
  },
};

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
      <body className={`${manrope.variable} ${sora.variable} ${jetbrainsMono.variable} antialiased`}>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
        />
        <ErrorBoundary>
          <Navbar />
          {children}
        </ErrorBoundary>
      </body>
    </html>
  );
}
