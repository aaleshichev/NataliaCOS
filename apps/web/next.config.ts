import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

const sanityProjectId = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID?.trim();
const sanityDataset = process.env.NEXT_PUBLIC_SANITY_DATASET?.trim();
const hasConfirmedSanityImageConfig = Boolean(
  sanityProjectId &&
  sanityDataset &&
  /^[a-z0-9]+$/.test(sanityProjectId) &&
  /^[a-z0-9][a-z0-9_-]*$/.test(sanityDataset),
);

const nextConfig: NextConfig = hasConfirmedSanityImageConfig
  ? {
      images: {
        remotePatterns: [
          {
            hostname: "cdn.sanity.io",
            pathname: `/images/${sanityProjectId}/${sanityDataset}/**`,
            protocol: "https",
          },
        ],
      },
    }
  : {};

const withNextIntl = createNextIntlPlugin();

export default withNextIntl(nextConfig);
