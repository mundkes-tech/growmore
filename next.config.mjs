/** @type {import('next').NextConfig} */
const nextConfig = {
  // Suppress hydration warnings from browser extensions (fdprocessedid, etc.)
  onDemandEntries: {
    maxInactiveAge: 60 * 1000,
    pagesBufferLength: 5,
  },
  reactStrictMode: true,
};

export default nextConfig;
