export interface PaymentIntent {
  idempotencyKey: string;
  amount: number;
  method: "cash" | "bank_transfer";
  referenceCode?: string;
}

type IntentStorage = Pick<Storage, "getItem" | "setItem" | "removeItem">;
const storageKey = (ownerId: number, invoiceId: number) =>
  `nhatro826:payment-intent:${ownerId}:${invoiceId}`;

export function hasPaymentIntent(
  ownerId: number,
  invoiceId: number,
  storage: IntentStorage = sessionStorage,
) {
  try {
    return storage.getItem(storageKey(ownerId, invoiceId)) !== null;
  } catch {
    return false;
  }
}

export function readPaymentIntent(
  ownerId: number,
  invoiceId: number,
  storage: IntentStorage = sessionStorage,
): PaymentIntent | null {
  const raw = storage.getItem(storageKey(ownerId, invoiceId));
  if (raw === null) return null;
  const value: unknown = JSON.parse(raw);
  if (!value || typeof value !== "object")
    throw new Error(
      "Không đọc được khoản thu đang chờ xác nhận. Hãy kiểm tra lịch sử thu.",
    );
  const p = value as Partial<PaymentIntent>;
  if (
    typeof p.idempotencyKey !== "string" ||
    !/^[a-f0-9-]{36}$/i.test(p.idempotencyKey) ||
    !Number.isInteger(p.amount) ||
    Number(p.amount) < 1 ||
    Number(p.amount) > 999999999999 ||
    !["cash", "bank_transfer"].includes(p.method ?? "") ||
    (p.referenceCode !== undefined && typeof p.referenceCode !== "string")
  )
    throw new Error(
      "Khoản thu đang chờ xác nhận không hợp lệ. Hãy kiểm tra lịch sử thu.",
    );
  return p as PaymentIntent;
}

export function getOrCreatePaymentIntent(
  ownerId: number,
  invoiceId: number,
  payload: Omit<PaymentIntent, "idempotencyKey">,
  storage: IntentStorage = sessionStorage,
): PaymentIntent {
  const previous = readPaymentIntent(ownerId, invoiceId, storage);
  if (previous) return previous;
  const intent = { ...payload, idempotencyKey: crypto.randomUUID() };
  // Persist BEFORE sending. A reload or lost response must retain the same key.
  storage.setItem(storageKey(ownerId, invoiceId), JSON.stringify(intent));
  return intent;
}

export function clearPaymentIntent(
  ownerId: number,
  invoiceId: number,
  storage: IntentStorage = sessionStorage,
) {
  storage.removeItem(storageKey(ownerId, invoiceId));
}
