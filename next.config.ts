import type { NextConfig } from "next";

const isProduction = process.env.VERCEL_ENV === "production";
// Vercel automatically sets this environment variable during builds
const isVercel = !!process.env.VERCEL;

const nextConfig: NextConfig = {
  reactStrictMode: true,
  // Only use standalone output for non-Vercel deployments (e.g., Docker/self-hosting)
  // Vercel has its own optimized build system and doesn't support standalone mode
  // This will automatically be omitted when building on Vercel
  ...(isVercel ? {} : { output: "standalone" }),
  trailingSlash: true,
  compress: true, // Enable gzip compression
  poweredByHeader: false, // Remove X-Powered-By header
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "www.notion.so",
      },
      {
        protocol: "https",
        hostname: "notion.so",
      },
      {
        protocol: "https",
        hostname: "media-bucket24.s3.us-east-1.amazonaws.com",
      },
      {
        protocol: "https",
        hostname: "ipapi.co",
      },
      {
        protocol: "https",
        hostname: "images.unsplash.com",
      },
    ],
    unoptimized: false, // Enable image optimization
    formats: ["image/webp", "image/avif"],
    deviceSizes: [640, 750, 828, 1080, 1200, 1920, 2048, 3840],
    imageSizes: [16, 32, 48, 64, 96, 128, 256, 384],
    minimumCacheTTL: 31536000, // 1 year cache for images
  },
  // Performance optimizations
  experimental: {
    optimizeCss: true,
    optimizePackageImports: [
      "framer-motion",
      "lucide-react",
      "react-icons",
      "recharts",
    ],
  },
  // Security and performance headers
  async headers() {
    const headers = [
      // Internal HNB hub graph + SOP maps are embedded in Notion: allow Notion to frame it, nothing else.
      {
        source: "/(hnb-hubs-3befbb9d0788|sop-7c5b37fb467c)/(.*)",
        headers: [
          {
            key: "Content-Security-Policy",
            value:
              "frame-ancestors 'self' https://*.notion.so https://notion.so https://*.notion.com https://*.notion.site",
          },
        ],
      },
      {
        source: "/((?!hnb-hubs-3befbb9d0788|sop-7c5b37fb467c).*)",
        headers: [
          {
            key: "X-Frame-Options",
            value: "DENY",
          },
        ],
      },
      {
        source: "/(.*)",
        headers: [
          {
            key: "X-Content-Type-Options",
            value: "nosniff",
          },
          {
            key: "Referrer-Policy",
            value: "strict-origin-when-cross-origin",
          },
          {
            key: "Permissions-Policy",
            value: "camera=(), microphone=(), geolocation=()",
          },
        ],
      },
      // HTML pages - no cache in dev, proper cache in production
      // Note: Removed this header rule as it might interfere with client-side navigation
      // Next.js handles caching internally for client-side navigation
      ...(isProduction
        ? [
            {
              source:
                "/(.*\\.html|/|/about|/contact|/services|/blog|/agent|/ai-clarity-workshop|/thankyou)",
              headers: [
                {
                  key: "Cache-Control",
                  value:
                    "public, max-age=3600, s-maxage=86400, stale-while-revalidate=31536000",
                },
              ],
            },
          ]
        : []),
      // Static assets - long cache (production only)
      ...(isProduction
        ? [
            {
              source: "/_next/static/(.*)",
              headers: [
                {
                  key: "Cache-Control",
                  value: "public, max-age=31536000, immutable",
                },
              ],
            },
            {
              source: "/static/(.*)",
              headers: [
                {
                  key: "Cache-Control",
                  value: "public, max-age=31536000, immutable",
                },
              ],
            },
            // Font files - long cache
            {
              source: "/(.*\\.woff2|.*\\.woff|.*\\.ttf|.*\\.otf)",
              headers: [
                {
                  key: "Cache-Control",
                  value: "public, max-age=31536000, immutable",
                },
              ],
            },
            // Images - long cache
            {
              source:
                "/(.*\\.jpg|.*\\.jpeg|.*\\.png|.*\\.gif|.*\\.webp|.*\\.avif|.*\\.svg)",
              headers: [
                {
                  key: "Cache-Control",
                  value: "public, max-age=31536000, immutable",
                },
              ],
            },
            // JavaScript and CSS - long cache with versioning
            {
              source: "/(.*\\.js|.*\\.css)",
              headers: [
                {
                  key: "Cache-Control",
                  value: "public, max-age=31536000, immutable",
                },
              ],
            },
          ]
        : []),
      // API routes - no cache
      {
        source: "/api/(.*)",
        headers: [
          {
            key: "Cache-Control",
            value: "no-cache, no-store, must-revalidate",
          },
        ],
      },
    ];

    // Add noindex headers for non-production environments
    // if (!isProduction) {
    //   headers.push({
    //     source: "/(.*)",
    //     headers: [
    //       {
    //         key: "X-Robots-Tag",
    //         value: "noindex, nofollow",
    //       },
    //     ],
    //   });
    // }

    return headers;
  },
  // Webpack optimizations
  // webpack: (config, { dev, isServer }) => {
  //   // Optimize bundle size
  //   if (!dev && !isServer) {
  //     config.optimization.splitChunks = {
  //       chunks: "all",
  //       cacheGroups: {
  //         vendor: {
  //           test: /[\\/]node_modules[\\/]/,
  //           name: "vendors",
  //           chunks: "all",
  //           priority: 10,
  //         },
  //         framer: {
  //           test: /[\\/]node_modules[\\/]framer-motion[\\/]/,
  //           name: "framer-motion",
  //           chunks: "all",
  //           priority: 20,
  //         },
  //         react: {
  //           test: /[\\/]node_modules[\\/](react|react-dom)[\\/]/,
  //           name: "react",
  //           chunks: "all",
  //           priority: 30,
  //         },
  //         icons: {
  //           test: /[\\/]node_modules[\\/](react-icons|lucide-react)[\\/]/,
  //           name: "icons",
  //           chunks: "all",
  //           priority: 25,
  //         },
  //         common: {
  //           name: "common",
  //           minChunks: 2,
  //           chunks: "all",
  //           priority: 5,
  //           reuseExistingChunk: true,
  //         },
  //       },
  //     };

  //     // Enable tree shaking
  //     config.optimization.usedExports = true;
  //     config.optimization.sideEffects = false;

  //     // Enable module concatenation
  //     config.optimization.concatenateModules = true;

  //     // Optimize module resolution
  //     config.resolve.modules = ["node_modules"];
  //     config.resolve.extensions = [".tsx", ".ts", ".jsx", ".js"];

  //     // Remove unused code
  //     config.optimization.minimize = true;
  //   }

  //   // Optimize SVG handling
  //   config.module.rules.push({
  //     test: /\.svg$/,
  //     use: ["@svgr/webpack"],
  //   });

  //   return config;
  // },
  // Redirects to avoid multiple page redirects
  async redirects() {
    return [
      {
        source: "/home",
        destination: "/",
        permanent: true,
      },
      {
        source: "/home/",
        destination: "/",
        permanent: true,
      },
      {
        source: "/index",
        destination: "/",
        permanent: true,
      },
      {
        source: "/index/",
        destination: "/",
        permanent: true,
      },
      // Book-a-call → the free AI Clarity Workshop (the clarity call funnel)
      {
        source: "/book-a-call",
        destination: "/ai-clarity-workshop",
        permanent: false,
      },
      {
        source: "/book-a-call/",
        destination: "/ai-clarity-workshop",
        permanent: false,
      },
      // Pruned pSEO pages (SERP intent broken or thin duplicates). Permanent 301s
      // so any accrued equity flows to the surviving page and old URLs never 404.
      {
        source: "/ai-interviewer-for-recruiting-agencies",
        destination: "/services",
        permanent: true,
      },
      {
        source: "/best-ai-tools-for-recruiting-agencies",
        destination: "/services",
        permanent: true,
      },
      {
        source: "/ghl-ai-chatbot-alternative",
        destination: "/gohighlevel-ai-calling-alternative",
        permanent: true,
      },
      {
        source: "/ai-voice-agent-hindi",
        destination: "/ai-voice-agent-global",
        permanent: true,
      },
      // Pricing page → hub pricing section
      {
        source: "/ai-voice-agent-pricing",
        destination: "/ai-voice-agent/#pricing",
        permanent: false,
      },
      {
        source: "/ai-voice-agent-pricing/",
        destination: "/ai-voice-agent/#pricing",
        permanent: false,
      },
      // Deprecated AI-memory persona pages -> surviving pillar page (preserve link equity)
      {
        source: "/ai-memory-for-ai-receptionists/",
        destination: "/ai-memory-system/",
        permanent: true,
      },
      {
        source: "/ai-memory-for-hr-automation/",
        destination: "/ai-memory-system/",
        permanent: true,
      },
      {
        source: "/ai-memory-for-ai-sdr-agents/",
        destination: "/ai-memory-system/",
        permanent: true,
      },
      {
        source: "/ai-memory-for-dental-clinics/",
        destination: "/ai-memory-system/",
        permanent: true,
      },
      // Localized routes redirects to global
      {
        source: "/en-in/:path*",
        destination: "/:path*",
        permanent: true,
      },
      {
        source: "/en-us/:path*",
        destination: "/:path*",
        permanent: true,
      },
      {
        source: "/en-ca/:path*",
        destination: "/:path*",
        permanent: true,
      },
      {
        source: "/en-au/:path*",
        destination: "/:path*",
        permanent: true,
      },
      {
        source: "/en-ae/:path*",
        destination: "/:path*",
        permanent: true,
      },
      {
        source: "/en-gb/:path*",
        destination: "/:path*",
        permanent: true,
      },
    ];
  },
  // Rewrites for external API calls and Partytown
  async rewrites() {
    return {
      // beforeFiles runs before the filesystem, so the pretty .md suffix is
      // caught before Next tries (and fails) to match it as a page. Serves the
      // markdown representation of any programmatic page to AI agents. The
      // trailing slash on the destination is required by trailingSlash: true.
      beforeFiles: [
        {
          source: "/:slug*.md",
          destination: "/api/md/:slug*/",
        },
      ],
      afterFiles: [
        {
          source: "/api/geolocation",
          destination: "https://ipapi.co/json/",
        },
        // Partytown web worker files
        {
          source: "/~partytown/:path*",
          destination: "/node_modules/@builder.io/partytown/lib/:path*",
        },
      ],
    };
  },
  // Modern JavaScript target
  compiler: {
    // Strip console.* from the client bundle in production builds while keeping
    // error/warn for observability. Reduces shipped JS and mobile TBT.
    removeConsole:
      process.env.NODE_ENV === "production"
        ? { exclude: ["error", "warn"] }
        : false,
  },
};

export default nextConfig;
