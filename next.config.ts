import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  env: {
    AMPLIFY_BACKEND_URL: process.env.AMPLIFY_BACKEND_URL ?? "",
    AMPLIFY_BACKEND_PUBLIC_URL: process.env.AMPLIFY_BACKEND_PUBLIC_URL ?? "",
    AMPLIFY_BACKEND_PUBLISHABLE_KEY:
      process.env.AMPLIFY_BACKEND_PUBLISHABLE_KEY ?? "",
    AMPLIFY_APP_URL: process.env.AMPLIFY_APP_URL ?? "",
  },
};

export default nextConfig;
