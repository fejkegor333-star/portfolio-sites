export type StarsPreCheckoutResult =
  | { ok: true }
  | { ok: false; errorMessage: string };

export type StarsDepositHandlers = {
  preCheckout: (
    invoicePayload: string,
    telegramUserId: string,
  ) => Promise<StarsPreCheckoutResult>;
  onSuccessfulPayment: (
    invoicePayload: string,
    telegramUserId: string,
    telegramPaymentChargeId: string,
  ) => Promise<void>;
};

let handlers: StarsDepositHandlers | null = null;

export function registerStarsDepositHandlers(h: StarsDepositHandlers) {
  handlers = h;
}

export function getStarsDepositHandlers(): StarsDepositHandlers | null {
  return handlers;
}
