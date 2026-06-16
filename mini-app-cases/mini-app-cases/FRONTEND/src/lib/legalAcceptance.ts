export type LegalDocId = "terms" | "privacy" | "payments" | "faq";

const STORAGE_KEY = "mergeverse.legalAcceptance.v1";

export type LegalAcceptanceState = Record<LegalDocId, boolean>;

const DEFAULT_STATE: LegalAcceptanceState = {
  terms: false,
  privacy: false,
  payments: false,
  faq: false,
};

export function readLegalAcceptance(): LegalAcceptanceState {
  if (typeof window === "undefined") return DEFAULT_STATE;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_STATE;
    const parsed = JSON.parse(raw) as Partial<LegalAcceptanceState>;
    return {
      terms: Boolean(parsed.terms),
      privacy: Boolean(parsed.privacy),
      payments: Boolean(parsed.payments),
      faq: Boolean(parsed.faq),
    };
  } catch {
    return DEFAULT_STATE;
  }
}

export function writeLegalAcceptance(next: LegalAcceptanceState) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // ignore storage failures
  }
}

export function setLegalDocAccepted(docId: LegalDocId, accepted: boolean) {
  const current = readLegalAcceptance();
  const next = { ...current, [docId]: accepted } as LegalAcceptanceState;
  writeLegalAcceptance(next);
  return next;
}

export function isAllLegalAccepted(state: LegalAcceptanceState) {
  return Boolean(state.terms && state.privacy && state.payments && state.faq);
}
