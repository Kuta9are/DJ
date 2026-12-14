import type { NextConfig } from "next";
import { restoreBundledImages } from "./scripts/restore-images.mjs";

// Restore omitted binary assets before Next.js indexes the public directory.
// The backup is plain text, so downloaded source-only archives work offline too.
restoreBundledImages();

const nextConfig: NextConfig = {
  images: {
    unoptimized: true,
  },
};

export default nextConfig;
