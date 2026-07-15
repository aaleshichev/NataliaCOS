import { parseSiteUrl } from "./site-url.ts";

export type IndexingEnvironment = {
  [key: string]: string | undefined;
  CONTEXT?: string;
  NATALYA_ALLOW_INDEXING?: string;
  NATALYA_SITE_URL?: string;
  NODE_ENV?: string;
};

export function isProductionDeployment(environment: IndexingEnvironment = process.env): boolean {
  if (environment.CONTEXT) {
    return environment.CONTEXT === "production";
  }

  return (
    environment.NODE_ENV === "production" && parseSiteUrl(environment.NATALYA_SITE_URL) !== null
  );
}

export function isIndexingAllowed(environment: IndexingEnvironment = process.env): boolean {
  return environment.NATALYA_ALLOW_INDEXING === "true" && isProductionDeployment(environment);
}
