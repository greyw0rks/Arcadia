/** @type {import('next').NextConfig} */

// Split hosting: the game's API holds server-authoritative state (answer keys, deadlines, the running
// multiplier) in an in-memory store, which only survives in a single long-lived process — NOT on
// Vercel's stateless serverless functions. So the API runs on an always-on host (Render) and the
// public frontend runs on Vercel. When BACKEND_URL is set (on the Vercel deployment), every /api/*
// request is proxied to that backend before hitting Vercel's own route handlers, so the browser still
// calls same-origin `/api/...` (no CORS) and all stateful endpoints land on the one stateful process.
// On the Render deployment BACKEND_URL is left unset, so its local /api routes serve directly.
const backendUrl = process.env.BACKEND_URL;

const nextConfig = {
  reactStrictMode: true,
  serverExternalPackages: ["pg"],

  // Strip console.log/warn from production bundles but keep console.error
  // so wallet connect errors remain visible in browser devtools.
  compiler: {
    removeConsole: process.env.NODE_ENV === "production"
      ? { exclude: ["error"] }
      : false,
  },

  async redirects() {
    const redirects = [{
      source: "/",
      has: [{ type: "host", value: "play\\.arcadia\\.uno" }],
      destination: "/app",
      permanent: false,
    }];

    // Enable the apex redirects after the app hostname has working HTTPS.
    if (process.env.ARCADIA_PLAY_HOST_ENABLED === "1") {
      redirects.push({
        source: "/:section(app|markets|arena|ranked|leaderboards|seasons|quests|achievements|guilds|rewards|intelligence|portfolio|profile|player|friends|notifications|settings|connect|developers|studio|admin|status|help|market-rules|responsible-play|integrations|predictions)/:path*",
        has: [{ type: "host", value: "arcadia\\.uno" }],
        destination: "https://play.arcadia.uno/:section/:path*",
        permanent: false,
      });
    }

    return redirects;
  },

  async rewrites() {
    if (!backendUrl) return [];
    const base = backendUrl.replace(/\/$/, "");
    return {
      beforeFiles: [{ source: "/api/:path*", destination: `${base}/api/:path*` }],
    };
  },

  async headers() {
    return [
      {
        // Quiz photos are immutable content under a stable filename, but Next serves /public
        // with max-age=0, so every round refetches them. 30 days keeps repeat rounds free
        // while still letting a swapped-in replacement image propagate within a month.
        source: "/:dir(geo|logos|movies)/:file*",
        headers: [{ key: "Cache-Control", value: "public, max-age=2592000" }],
      },
    ];
  },

  experimental: {
    // Pre-optimize large packages.
    optimizePackageImports: ["@rainbow-me/rainbowkit", "wagmi", "viem"],
    // Persist Turbopack compiler artifacts to disk so dev compiles are fast across restarts
    // (notably helpful here — Next flags this project's filesystem as slow under WSL2).
    turbopackFileSystemCacheForDev: true,
  },
};

export default nextConfig;
