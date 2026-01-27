const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://growmore-live.com";

export default function sitemap() {
  const routes = [
    "",
    "/mutual-funds",
    "/compare-funds",
    "/sip-calculator",
    "/swp",
    "/goal-calculator",
    "/watchlist",
    "/login",
    "/register",
    "/forgot-password",
    "/reset-password",
    "/account",
  ];

  const now = new Date();

  return routes.map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified: now,
    changeFrequency: "weekly",
    priority: route === "" ? 1 : 0.7,
  }));
}
