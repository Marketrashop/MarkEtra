"use client";
import { useEffect, useState } from "react";
import { CONSENT_EVENT, readConsent, type Consent } from "@/lib/consent";

export function useMarketingConsent() {
  const [ok, setOk] = useState(false);
  useEffect(() => {
    setOk(!!readConsent()?.marketing);
    const onChange = (e: Event) => setOk((e as CustomEvent<Consent>).detail.marketing);
    window.addEventListener(CONSENT_EVENT, onChange);
    return () => window.removeEventListener(CONSENT_EVENT, onChange);
  }, []);
  return ok;
}