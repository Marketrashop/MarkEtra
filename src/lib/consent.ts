// src/lib/consent.ts

export type Consent = {
  essential: true;
  analytics: boolean;
  marketing: boolean;
  preferences: boolean;
  savedAt: number;
  version: number;
};

export type ConsentChoices = Pick<Consent, "analytics" | "marketing" | "preferences">;

export const CONSENT_KEY = "marketra_consent";
// Bump this when your cookie usage changes to ask everyone again
export const CONSENT_VERSION = 1;
export const CONSENT_EVENT = "marketra:consent-changed";
export const OPEN_SETTINGS_EVENT = "marketra:open-cookie-settings";

export function readConsent(): Consent | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(CONSENT_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Consent;
    return parsed.version === CONSENT_VERSION ? parsed : null;
  } catch {
    return null;
  }
}

export function saveConsent(choices: ConsentChoices): Consent {
  const consent: Consent = {
    essential: true,
    ...choices,
    savedAt: Date.now(),
    version: CONSENT_VERSION,
  };

  try {
    window.localStorage.setItem(CONSENT_KEY, JSON.stringify(consent));
  } catch {

  }

  const flags = [choices.analytics, choices.marketing, choices.preferences]
    .map((v) => (v ? "1" : "0"))
    .join("");
  document.cookie = `${CONSENT_KEY}=${flags}; path=/; max-age=${60 * 60 * 24 * 180}; samesite=lax`;

  window.dispatchEvent(new CustomEvent(CONSENT_EVENT, { detail: consent }));
  return consent;
}

export function openCookieSettings() {
  window.dispatchEvent(new Event(OPEN_SETTINGS_EVENT));
}