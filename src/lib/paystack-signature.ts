import "server-only";
import { createHash, createHmac, timingSafeEqual } from "node:crypto";

export const SIGNATURE_TOLERANCE_SECONDS = 300;
export const RSII_REFERENCE_PATTERN =
  /^RSII-[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export type SignatureVersion = "Paystack-Signature" | "x-paystack-signature";

export interface SignatureVerificationResult {
  valid: boolean;
  version: SignatureVersion | null;
  reason?: string;
}

/**
 * Parses `PAYSTACK_WEBHOOK_SECRETS` (comma-separated `whk_id:whsec_secret` pairs)
 * into a lookup map for zero-downtime webhook secret rotation.
 */
export function parseWebhookSecretMap(rawMap?: string): Map<string, string> {
  const map = new Map<string, string>();
  if (!rawMap) return map;

  for (const entry of rawMap.split(",")) {
    const trimmed = entry.trim();
    if (!trimmed) continue;
    const sep = trimmed.indexOf(":");
    if (sep === -1) continue;
    const keyId = trimmed.slice(0, sep).trim();
    const secret = trimmed.slice(sep + 1).trim();
    if (/^whk_[a-zA-Z0-9_-]+$/.test(keyId) && secret.startsWith("whsec_")) {
      map.set(keyId, secret);
    }
  }
  return map;
}

function safeCompareHexSignature(expected: Buffer, receivedHex: string): boolean {
  const received = Buffer.from(receivedHex, "hex");
  if (expected.length !== received.length) {
    return false;
  }
  return timingSafeEqual(expected, received);
}

/**
 * Verifies Paystack's current `Paystack-Signature` header (`t=...,v1=whk_...:...`)
 * against raw request bytes, enforcing a 5-minute replay window and key-ID matching.
 */
export function verifyNewPaystackSignature(params: {
  rawBody: Buffer;
  header: string;
  webhookSecret?: string;
  webhookSecretsMapRaw?: string;
  nowSeconds?: number;
}): boolean {
  const {
    rawBody,
    header,
    webhookSecret,
    webhookSecretsMapRaw,
    nowSeconds = Math.floor(Date.now() / 1000),
  } = params;

  const secretMap = parseWebhookSecretMap(webhookSecretsMapRaw);
  const singleSecret =
    webhookSecret && webhookSecret.startsWith("whsec_") ? webhookSecret : null;

  if (secretMap.size === 0 && !singleSecret) {
    return false;
  }

  let timestamp: string | null = null;
  const v1Entries: Array<{ keyId: string; signature: string }> = [];

  for (const part of header.split(",")) {
    const sep = part.indexOf("=");
    if (sep === -1) continue;

    const key = part.slice(0, sep).trim();
    const value = part.slice(sep + 1).trim();

    if (key === "t") {
      if (timestamp !== null || !/^\d+$/.test(value)) {
        return false;
      }
      timestamp = value;
    } else if (key === "v1") {
      const colonIdx = value.indexOf(":");
      if (colonIdx === -1) continue;
      const keyId = value.slice(0, colonIdx);
      const signature = value.slice(colonIdx + 1);

      if (
        /^whk_[a-zA-Z0-9_-]+$/.test(keyId) &&
        /^[0-9a-f]{128}$/.test(signature)
      ) {
        v1Entries.push({ keyId, signature });
      }
    }
  }

  if (timestamp === null || v1Entries.length === 0) {
    return false;
  }

  const timestampNumber = Number(timestamp);
  if (!Number.isSafeInteger(timestampNumber)) {
    return false;
  }

  if (Math.abs(nowSeconds - timestampNumber) > SIGNATURE_TOLERANCE_SECONDS) {
    return false;
  }

  const message = Buffer.concat([
    Buffer.from(`${timestamp}.`, "ascii"),
    rawBody,
  ]);

  return v1Entries.some(({ keyId, signature }) => {
    const mappedSecret = secretMap.get(keyId);
    const candidateSecret = mappedSecret ?? (secretMap.size === 0 ? singleSecret : null);
    if (!candidateSecret) {
      return false;
    }

    const expected = createHmac("sha512", candidateSecret)
      .update(message)
      .digest();

    return safeCompareHexSignature(expected, signature);
  });
}

/**
 * Verifies the deprecated `x-paystack-signature` header using HMAC-SHA512 over raw bytes.
 */
export function verifyLegacyPaystackSignature(
  rawBody: Buffer,
  signature: string,
  secretKey: string
): boolean {
  if (!/^[0-9a-f]{128}$/i.test(signature)) {
    return false;
  }
  const expected = createHmac("sha512", secretKey).update(rawBody).digest();
  return safeCompareHexSignature(expected, signature);
}

/**
 * Validates incoming webhook headers without ever falling back to legacy
 * signatures when a `Paystack-Signature` header is present and invalid.
 */
export function verifyPaystackRequestSignature(params: {
  rawBody: Buffer;
  newSignatureHeader: string | null;
  legacySignatureHeader: string | null;
  secretKey: string;
  webhookSecret?: string;
  webhookSecretsMapRaw?: string;
  nowSeconds?: number;
}): SignatureVerificationResult {
  const {
    rawBody,
    newSignatureHeader,
    legacySignatureHeader,
    secretKey,
    webhookSecret,
    webhookSecretsMapRaw,
    nowSeconds,
  } = params;

  if (newSignatureHeader) {
    const valid = verifyNewPaystackSignature({
      rawBody,
      header: newSignatureHeader,
      webhookSecret,
      webhookSecretsMapRaw,
      nowSeconds,
    });
    return {
      valid,
      version: "Paystack-Signature",
      reason: valid ? undefined : "Invalid or expired Paystack-Signature.",
    };
  }

  if (legacySignatureHeader) {
    const valid = verifyLegacyPaystackSignature(
      rawBody,
      legacySignatureHeader,
      secretKey
    );
    return {
      valid,
      version: "x-paystack-signature",
      reason: valid ? undefined : "Invalid x-paystack-signature.",
    };
  }

  return {
    valid: false,
    version: null,
    reason: "Missing webhook signature.",
  };
}

export interface SanitizedWebhookPayload {
  event: string;
  data: {
    id: number | null;
    reference: string | null;
    status: string | null;
    amount: number | null;
    currency: string | null;
    channel: string | null;
    fees: number | null;
    paid_at: string | null;
    domain: string | null;
  };
}

/**
 * Strips customer PII, card authorizations, and IP addresses before storing
 * webhook payloads in `paystack_webhook_events`.
 */
export function sanitizeWebhookPayload(
  eventName: string,
  data: Record<string, unknown>
): SanitizedWebhookPayload {
  return {
    event: eventName,
    data: {
      id:
        typeof data.id === "number" && Number.isSafeInteger(data.id)
          ? data.id
          : null,
      reference: typeof data.reference === "string" ? data.reference : null,
      status: typeof data.status === "string" ? data.status : null,
      amount:
        typeof data.amount === "number" && Number.isSafeInteger(data.amount)
          ? data.amount
          : null,
      currency: typeof data.currency === "string" ? data.currency : null,
      channel: typeof data.channel === "string" ? data.channel : null,
      fees:
        typeof data.fees === "number" && Number.isSafeInteger(data.fees)
          ? data.fees
          : null,
      paid_at: typeof data.paid_at === "string" ? data.paid_at : null,
      domain: typeof data.domain === "string" ? data.domain : null,
    },
  };
}

/**
 * Builds a deterministic deduplication key for `paystack_webhook_events.event_key`.
 */
export function buildWebhookEventKey(
  eventName: string,
  data: Record<string, unknown>,
  rawBody: Buffer
): string {
  const paystackId =
    typeof data.id === "number" && Number.isSafeInteger(data.id)
      ? String(data.id)
      : null;
  const reference = typeof data.reference === "string" ? data.reference : null;
  const status = typeof data.status === "string" ? data.status : null;

  const baseId =
    paystackId && reference
      ? `${paystackId}:${reference}`
      : paystackId ??
        (reference && status ? `${reference}:${status}` : reference) ??
        createHash("sha256").update(rawBody).digest("hex");

  return `${eventName}:${baseId}`;
}

