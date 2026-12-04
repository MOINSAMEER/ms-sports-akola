import type { NextConfig } from "next";
import { initOpenNextCloudflareForDev } from "@opennextjs/cloudflare";

// OpenNext marks its Worker build as standalone. Cache Components/PPR currently
// hang during Cloudflare Worker requests, so use standard rendering only in
// that deployment build. Local Next.js development/builds keep both features.
const isOpenNextWorkerBuild = process.env.NEXT_PRIVATE_STANDALONE === "true";

const nextConfig: NextConfig = {
  /* config options here */
  experimental: {
    agentFeedback: true,
  },
  cacheComponents: !isOpenNextWorkerBuild,
  partialPrefetching: !isOpenNextWorkerBuild,
};

export default nextConfig;

initOpenNextCloudflareForDev();
