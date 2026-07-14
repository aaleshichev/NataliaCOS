function requirePublicEnvironmentVariable(name: string, value: string | undefined) {
  if (!value) {
    throw new Error(`Missing required public environment variable: ${name}`);
  }

  return value;
}

export async function medusaStoreFetch<ResponseBody>(
  path: string,
  init: RequestInit = {},
): Promise<ResponseBody> {
  const backendUrl = requirePublicEnvironmentVariable(
    "NEXT_PUBLIC_MEDUSA_BACKEND_URL",
    process.env.NEXT_PUBLIC_MEDUSA_BACKEND_URL,
  );
  const publishableKey = requirePublicEnvironmentVariable(
    "NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY",
    process.env.NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY,
  );
  const headers = new Headers(init.headers);
  headers.set("x-publishable-api-key", publishableKey);

  const response = await fetch(new URL(`/store/${path.replace(/^\/+/, "")}`, backendUrl), {
    ...init,
    headers,
  });

  if (!response.ok) {
    throw new Error(`Medusa Store API request failed with status ${response.status}`);
  }

  return (await response.json()) as ResponseBody;
}
