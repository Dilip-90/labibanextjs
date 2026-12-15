/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // Keep the toolchain from writing AGENTS.md into the project root.
  agentRules: false,
  experimental: { agentUpgrade: false },
  async redirects() {
    return [
      // The locale lives in the path, so bare URLs go to the default locale.
      { source: "/", destination: "/en", permanent: false },
      {
        source:
          "/:path((?!(?:en|ar|bn|ur|hi|api|_next|images|favicon\\.ico|robots\\.txt|sitemap\\.xml)(?:/|$)).*)",
        destination: "/en/:path",
        permanent: false,
      },
    ];
  },
};

export default nextConfig;
