/** @type {import('next').NextConfig} */
const nextConfig = {
  // SCSS compiled by Next.js — resolve paths from project root (like the old sass CLI)
  sassOptions: {
    includePaths: [__dirname],
    silenceDeprecations: ['legacy-js-api', 'import', 'global-builtin', 'color-functions', 'slash-div', 'mixed-decls'],
  },
  // Disable strict mode initially for legacy compatibility
  reactStrictMode: false,

  // Skip ESLint during builds — legacy codebase has pre-existing violations
  eslint: {
    ignoreDuringBuilds: true,
  },

  // Skip TypeScript errors during builds — legacy codebase has pre-existing violations
  typescript: {
    ignoreBuildErrors: true,
  },

  // Environment variables (matching existing webpack DefinePlugin)
  env: {
    API_URL: process.env.API_URL || 'https://api.banidb.com/v2/',
    SYNC_API_URL: process.env.SYNC_API_URL || 'https://api.sikhitothemax.org/',
    BANIS_API_URL: process.env.BANIS_API_URL || 'https://api.banidb.com/v2/banis',
    CEREMONIES_URL: process.env.CEREMONIES_URL || 'https://api.sikhitothemax.org/ceremonies/',
    AMRIT_KEERTAN_API_URL: process.env.AMRIT_KEERTAN_API_URL || 'https://api.banidb.com/v2/amritkeertan',
    AMRIT_KEERTAN_SHABADS_API_URL: process.env.AMRIT_KEERTAN_SHABADS_API_URL || 'https://api.banidb.com/v2/shabads',
    GURBANIBOT_URL: process.env.GURBANIBOT_URL || 'https://gurbanichatbot.sikhitothemax.org/',
    WRITERS_API_URL: process.env.WRITERS_API_URL || 'https://api.banidb.com/v2/writers/',
    BANNERS_URL: process.env.BANNERS_URL || 'https://api.sikhitothemax.org/messages/web',
    DOODLE_URL: process.env.DOODLE_URL || 'https://api.sikhitothemax.org/doodle/',
    SP_API: process.env.SP_API || 'https://serviceprovider.khalis.net',
    CHANGE_PASSWORD_URL: process.env.CHANGE_PASSWORD_URL || 'https://sso.khalis.net/lostpassword/',
    KHALIS_USER_STORE_API: process.env.KHALIS_USER_STORE_API || 'http://localhost:3500',
    // Khalis AI chat backend. Called through the same-origin proxy at
    // /api/khalis-ai/* (see app/api/khalis-ai/[...path]/route.ts) — the backend
    // uses sameSite:strict cookies + a strict Origin check, so it can't be hit
    // cross-origin from the browser. KHALIS_AI_ORIGIN must equal the backend's
    // WEB_ORIGIN so the proxy's forwarded Origin passes its allowlist.
    KHALIS_AI_API: process.env.KHALIS_AI_API || 'http://127.0.0.1:5173',
    KHALIS_AI_ORIGIN: process.env.KHALIS_AI_ORIGIN || 'http://127.0.0.1:5173',
    SHABAD_REVIEW_API: process.env.SHABAD_REVIEW_API || 'https://sodh-api.banidb.com',
    SODH_API: process.env.SODH_API || 'https://sodh-api.banidb.com',
    PRODUCTION: process.env.NODE_ENV === 'production' ? 'true' : 'false',
    // When 'true', Khalis AI requests go to the legacy gurbanichatbot
    // search+rephrase API (GURBANIBOT_URL above) instead of the newer
    // streaming backend — same chat UI either way. See
    // hooks/use-legacy-khalis-ai-turn.ts.
    USE_LEGACY_CHATBOT: process.env.USE_LEGACY_CHATBOT === 'true' ? 'true' : 'false',
  },

  // Transpile legacy modules if needed
  transpilePackages: ['react-device-detect'],

  // Allow legacy imports from src/js
  webpack: (config, { isServer }) => {
    // Add alias for @ to point to src/js (matching existing babel config)
    config.resolve.alias['@'] = require('path').resolve(__dirname, 'src/js');

    // Replace anvaad-js with a shim on the server (its UMD bundle uses `self`)
    if (isServer) {
      config.resolve.alias['anvaad-js'] = require('path').resolve(__dirname, 'src/js/util/anvaad-shim.js');
    }

    return config;
  },

  // Disable image optimization for now (keep existing behavior)
  images: {
    unoptimized: true,
  },

  async redirects() {
    return [
      { source: '/random', destination: '/shabad?random', permanent: true },
      { source: '/search.asp', destination: '/', permanent: true },
      { source: '/rehat.asp', destination: 'https://khalisfoundation.org/portfolio/maryada/', permanent: true },
      { source: '/tabla.asp', destination: 'https://tabla.pro', permanent: true },
    ];
  },
};

module.exports = nextConfig;
