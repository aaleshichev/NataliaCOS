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
const netlifyBuildContext = ["production", "deploy-preview", "branch-deploy"].includes(
  process.env.CONTEXT ?? "",
)
  ? process.env.CONTEXT
  : "";
const quizBuildMode =
  netlifyBuildContext === "deploy-preview" && process.env.NATALYA_QUIZ_TEST_FIXTURE === "true"
    ? "test"
    : "disabled";
const commerceBuildMode =
  netlifyBuildContext === "deploy-preview" &&
  process.env.NEXT_PUBLIC_COMMERCE_URL === "mock://natalya-stage2" &&
  process.env.NEXT_PUBLIC_COMMERCE_PUBLISHABLE_KEY === "pk_stage2_preview"
    ? "test"
    : "disabled";
const hasVerifiedWindowsManualTypecheck =
  process.platform === "win32" &&
  process.env.NATALYA_WINDOWS_MANUAL_TYPECHECK_PASSED === "true";

const nextConfig: NextConfig = {
  // Netlify variables declared in netlify.toml exist during the build but not
  // inside Functions. Compile only this non-secret, exact-context marker so a
  // preview SSR/proxy can distinguish itself without trusting a request or a
  // runtime variable. A production/branch build is always compiled disabled.
  env: {
    NATALYA_BUILD_CONTEXT: netlifyBuildContext,
    NATALYA_COMMERCE_BUILD_MODE: commerceBuildMode,
    NATALYA_QUIZ_BUILD_MODE: quizBuildMode,
  },
  // The Windows workstation can run out of virtual memory when Next repeats
  // its worker-based type check inside a manual Netlify build. The local
  // deployment procedure runs `npm run typecheck` first and opts out of only
  // the duplicate pass. Netlify's Linux builds can never take this branch.
  typescript: {
    ignoreBuildErrors: hasVerifiedWindowsManualTypecheck,
  },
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
