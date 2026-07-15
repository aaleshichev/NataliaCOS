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

const nextConfig: NextConfig = {
  images: {
    formats: ["image/avif", "image/webp"],
    qualities: [75, 84, 86],
    ...(hasConfirmedSanityImageConfig
      ? {
          remotePatterns: [
            {
              hostname: "cdn.sanity.io",
              pathname: `/images/${sanityProjectId}/${sanityDataset}/**`,
              protocol: "https" as const,
            },
          ],
        }
      : {}),
  },
};

const withNextIntl = createNextIntlPlugin();

export default withNextIntl(nextConfig);
