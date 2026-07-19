import "server-only";

import { createClient, type SanityClient } from "@sanity/client";

import { hasSanityContentConfig } from "./client-config.ts";

let client: SanityClient | null = null;

function requireEnvironmentVariable(name: string, value: string | undefined) {
  const normalized = value?.trim();
  if (!normalized) {
    throw new Error(`Missing required environment variable: ${name}`);
  }

  return normalized;
}

export function getSanityClient() {
  if (!client) {
    if (!hasSanityContentConfig()) {
      throw new Error("Sanity content configuration is incomplete");
    }

    const useServerConfig = Boolean(
      process.env.SANITY_SERVER_PROJECT_ID?.trim() ||
      process.env.SANITY_SERVER_DATASET?.trim() ||
      process.env.SANITY_SERVER_API_VERSION?.trim() ||
      process.env.SANITY_SERVER_READ_TOKEN?.trim(),
    );
    const projectId = requireEnvironmentVariable(
      useServerConfig ? "SANITY_SERVER_PROJECT_ID" : "NEXT_PUBLIC_SANITY_PROJECT_ID",
      useServerConfig
        ? process.env.SANITY_SERVER_PROJECT_ID
        : process.env.NEXT_PUBLIC_SANITY_PROJECT_ID,
    );
    const dataset = requireEnvironmentVariable(
      useServerConfig ? "SANITY_SERVER_DATASET" : "NEXT_PUBLIC_SANITY_DATASET",
      useServerConfig ? process.env.SANITY_SERVER_DATASET : process.env.NEXT_PUBLIC_SANITY_DATASET,
    );
    const token = useServerConfig
      ? requireEnvironmentVariable("SANITY_SERVER_READ_TOKEN", process.env.SANITY_SERVER_READ_TOKEN)
      : undefined;

    client = createClient({
      projectId,
      dataset,
      apiVersion:
        (useServerConfig
          ? process.env.SANITY_SERVER_API_VERSION
          : process.env.NEXT_PUBLIC_SANITY_API_VERSION) ?? "2026-07-14",
      perspective: "published",
      token,
      // Private datasets must use the server-only viewer token and the API
      // origin. Public datasets can continue using Sanity's CDN.
      useCdn: !token,
    });
  }

  return client;
}
