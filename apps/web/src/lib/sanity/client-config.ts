export type SanityEnvironment = {
  [key: string]: string | undefined;
  NEXT_PUBLIC_SANITY_DATASET?: string;
  NEXT_PUBLIC_SANITY_PROJECT_ID?: string;
  NEXT_PUBLIC_SANITY_API_VERSION?: string;
  SANITY_SERVER_DATASET?: string;
  SANITY_SERVER_PROJECT_ID?: string;
  SANITY_SERVER_API_VERSION?: string;
  SANITY_SERVER_READ_TOKEN?: string;
};

function value(environment: SanityEnvironment, name: keyof SanityEnvironment) {
  return environment[name]?.trim();
}

export function hasSanityContentConfig(environment: SanityEnvironment = process.env): boolean {
  const serverProjectId = value(environment, "SANITY_SERVER_PROJECT_ID");
  const serverDataset = value(environment, "SANITY_SERVER_DATASET");
  const serverApiVersion = value(environment, "SANITY_SERVER_API_VERSION");
  const serverToken = value(environment, "SANITY_SERVER_READ_TOKEN");
  const hasAnyServerConfig = Boolean(
    serverProjectId || serverDataset || serverApiVersion || serverToken,
  );

  if (hasAnyServerConfig) {
    return Boolean(serverProjectId && serverDataset && serverToken);
  }

  return Boolean(
    value(environment, "NEXT_PUBLIC_SANITY_PROJECT_ID") &&
    value(environment, "NEXT_PUBLIC_SANITY_DATASET"),
  );
}
