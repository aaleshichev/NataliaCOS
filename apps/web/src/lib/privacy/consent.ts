import "client-only";

export const ANALYTICS_CONSENT_STORAGE_KEY = "natalya-milner:analytics-consent:v1";

const CONSENT_CHANGE_EVENT = "natalya-milner:consent-change";

export type AnalyticsConsentChoice = "accepted" | "rejected";

let volatileConsentChoice: AnalyticsConsentChoice | null = null;

function isAnalyticsConsentChoice(value: string | null): value is AnalyticsConsentChoice {
  return value === "accepted" || value === "rejected";
}

export function getAnalyticsConsent(): AnalyticsConsentChoice | null {
  if (typeof window === "undefined") {
    return null;
  }

  try {
    const storedChoice = window.localStorage.getItem(ANALYTICS_CONSENT_STORAGE_KEY);
    volatileConsentChoice = null;
    return isAnalyticsConsentChoice(storedChoice) ? storedChoice : null;
  } catch {
    return volatileConsentChoice;
  }
}

export function setAnalyticsConsent(choice: AnalyticsConsentChoice): void {
  if (typeof window === "undefined") {
    return;
  }

  try {
    window.localStorage.setItem(ANALYTICS_CONSENT_STORAGE_KEY, choice);
    volatileConsentChoice = null;
  } catch {
    volatileConsentChoice = choice;
    // The in-page choice still applies even when storage is unavailable.
  }

  window.dispatchEvent(new CustomEvent(CONSENT_CHANGE_EVENT, { detail: choice }));
}

export function resetAnalyticsConsent(): void {
  if (typeof window === "undefined") {
    return;
  }

  volatileConsentChoice = null;

  try {
    window.localStorage.removeItem(ANALYTICS_CONSENT_STORAGE_KEY);
  } catch {
    // The current page still returns to the undecided state without storage access.
  }

  window.dispatchEvent(new CustomEvent(CONSENT_CHANGE_EVENT, { detail: null }));
}

export function subscribeToAnalyticsConsent(onStoreChange: () => void): () => void {
  if (typeof window === "undefined") {
    return () => undefined;
  }

  const onStorage = (event: StorageEvent) => {
    if (event.key === null || event.key === ANALYTICS_CONSENT_STORAGE_KEY) {
      onStoreChange();
    }
  };

  window.addEventListener(CONSENT_CHANGE_EVENT, onStoreChange);
  window.addEventListener("storage", onStorage);

  return () => {
    window.removeEventListener(CONSENT_CHANGE_EVENT, onStoreChange);
    window.removeEventListener("storage", onStorage);
  };
}

export function getServerAnalyticsConsentSnapshot(): null {
  return null;
}
