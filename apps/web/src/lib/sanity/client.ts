import { createClient, type SanityClient } from "@sanity/client";

let client: SanityClient | null = null;

export type SanityPublicEnvironment = {
  [key: string]: string | undefined;
  NEXT_PUBLIC_SANITY_DATASET?: string;
  NEXT_PUBLIC_SANITY_PROJECT_ID?: string;
};

export function hasSanityPublicConfig(environment: SanityPublicEnvironment = process.env): boolean {
  return Boolean(
    environment.NEXT_PUBLIC_SANITY_PROJECT_ID?.trim() &&
    environment.NEXT_PUBLIC_SANITY_DATASET?.trim(),
  );
}

function requirePublicEnvironmentVariable(name: string, value: string | undefined) {
  if (!value) {
    throw new Error(`Missing required public environment variable: ${name}`);
  }

  return value;
}

export function getSanityClient() {
  if (!client) {
    client = createClient({
      projectId: requirePublicEnvironmentVariable(
        "NEXT_PUBLIC_SANITY_PROJECT_ID",
        process.env.NEXT_PUBLIC_SANITY_PROJECT_ID,
      ),
      dataset: requirePublicEnvironmentVariable(
        "NEXT_PUBLIC_SANITY_DATASET",
        process.env.NEXT_PUBLIC_SANITY_DATASET,
      ),
      apiVersion: process.env.NEXT_PUBLIC_SANITY_API_VERSION ?? "2026-07-14",
      perspective: "published",
      useCdn: true,
    });
  }

  return client;
}
