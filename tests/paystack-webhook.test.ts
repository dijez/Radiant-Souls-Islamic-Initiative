import assert from "node:assert/strict";
import { createHmac } from "node:crypto";
import test from "node:test";
import type { DbClient } from "@/lib/db";
import {
  buildWebhookEventKey,
  sanitizeWebhookPayload,
  verifyPaystackRequestSignature,
} from "@/lib/paystack-signature";
import { verifyAndRecordPaystackDonation } from "@/lib/paystack-verify";
import {
  MAX_WEBHOOK_RETRY_ATTEMPTS,
  persistWebhookInboxEvent,
  processWebhookEventById,
  recoverPendingWebhookEvents,
} from "@/lib/paystack-webhook";
import { GET as reconcileGet } from "@/app/api/paystack/webhook/reconcile/route";

const TEST_SECRET_KEY = "sk_test_00000000000000000000000000000000";
const TEST_WEBHOOK_SECRET_NEW = "whsec_new_test_signing_secret_12345";
const TEST_WEBHOOK_SECRET_OLD = "whsec_old_test_signing_secret_67890";
const TEST_REF = "RSII-11111111-2222-3333-4444-555555555555";

function signNewHeader(
  rawBody: Buffer,
  timestamp: number,
  entries: Array<{ keyId: string; secret: string }>
): string {
  const message = Buffer.concat([Buffer.from(`${timestamp}.`, "ascii"), rawBody]);
  const v1Parts = entries.map(({ keyId, secret }) => {
    const sig = createHmac("sha512", secret).update(message).digest("hex");
    return `v1=${keyId}:${sig}`;
  });
  return `t=${timestamp},${v1Parts.join(",")}`;
}

function signLegacyHeader(rawBody: Buffer, secretKey: string): string {
  return createHmac("sha512", secretKey).update(rawBody).digest("hex");
}

interface MockDonationRow {
  id: number;
  reference: string;
  currency: string;
  amount_subunit: number;
  payment_status: string;
  environment: string;
  paystack_status: string | null;
  paystack_transaction_id: number | null;
  payment_channel: string | null;
  paystack_fees_subunit: number | null;
}

interface MockDonationEventRow {
  id: number;
  donation_id: number;
  reference: string;
  event_type: string;
  previous_status: string | null;
  new_status: string;
  source: string;
  notes: string;
}

interface MockWebhookInboxRow {
  id: number;
  event_key: string;
  event_name: string;
  reference: string | null;
  paystack_event_id: string | null;
  signature_version: string;
  environment: string;
  payload: unknown;
  processing_status: "pending" | "processed" | "failed" | "ignored";
  attempt_count: number;
  last_error: string | null;
  is_permanent_failure: boolean;
  locked_until: Date | null;
  next_retry_at: Date | null;
  received_at: Date;
  processed_at: Date | null;
}

function createMockDb(seed?: {
  donations?: MockDonationRow[];
  webhooks?: MockWebhookInboxRow[];
  onBeforePendingUpdate?: (ref: string, donations: MockDonationRow[]) => void;
}) {
  const donations: MockDonationRow[] = seed?.donations ? [...seed.donations] : [];
  const donationEvents: MockDonationEventRow[] = [];
  const webhooks: MockWebhookInboxRow[] = seed?.webhooks ? [...seed.webhooks] : [];
  let nextWebhookId = webhooks.length + 1;
  let nextEventId = 1;

  const sql = (async (
    strings: TemplateStringsArray,
    ...params: unknown[]
  ): Promise<Record<string, unknown>[]> => {
    const query = strings.join(" ").replace(/\s+/g, " ").trim();

    if (query.startsWith("INSERT INTO paystack_webhook_events")) {
      const [
        eventKey,
        eventName,
        reference,
        paystackEventId,
        signatureVersion,
        payloadJson,
      ] = params as [string, string, string | null, string | null, string, string];

      if (webhooks.some((w) => w.event_key === eventKey)) {
        return [];
      }
      const row: MockWebhookInboxRow = {
        id: nextWebhookId++,
        event_key: eventKey,
        event_name: eventName,
        reference,
        paystack_event_id: paystackEventId,
        signature_version: signatureVersion,
        environment: "test",
        payload: JSON.parse(payloadJson),
        processing_status: "pending",
        attempt_count: 0,
        last_error: null,
        is_permanent_failure: false,
        locked_until: null,
        next_retry_at: null,
        received_at: new Date(),
        processed_at: null,
      };
      webhooks.push(row);
      return [{ id: row.id }];
    }

    if (
      query.startsWith(
        "SELECT id, processing_status, is_permanent_failure FROM paystack_webhook_events"
      )
    ) {
      const [eventKey] = params as [string];
      const found = webhooks.find((w) => w.event_key === eventKey);
      return found
        ? [
            {
              id: found.id,
              processing_status: found.processing_status,
              is_permanent_failure: found.is_permanent_failure,
            },
          ]
        : [];
    }

    if (query.startsWith("UPDATE paystack_webhook_events SET attempt_count")) {
      const [webhookId, maxAttempts] = params as [number, number];
      const now = Date.now();
      const row = webhooks.find(
        (w) =>
          w.id === webhookId &&
          (w.processing_status === "pending" || w.processing_status === "failed") &&
          !w.is_permanent_failure &&
          w.attempt_count < maxAttempts &&
          (!w.locked_until || w.locked_until.getTime() < now) &&
          (!w.next_retry_at || w.next_retry_at.getTime() <= now)
      );
      if (!row) return [];
      row.attempt_count += 1;
      row.locked_until = new Date(now + 120_000);
      return [
        {
          id: row.id,
          event_name: row.event_name,
          reference: row.reference,
          attempt_count: row.attempt_count,
          payload: row.payload,
        },
      ];
    }

    if (query.startsWith("UPDATE paystack_webhook_events SET processing_status")) {
      const [status, isPermanentFailure, errorMessage, nextRetryMinutes, , , webhookId] =
        params as [
          "processed" | "failed" | "ignored",
          boolean,
          string | null,
          number | null,
          number | null,
          string,
          number,
        ];
      const row = webhooks.find((w) => w.id === webhookId);
      if (row) {
        row.processing_status = status;
        row.is_permanent_failure = isPermanentFailure;
        row.last_error = errorMessage;
        row.locked_until = null;
        row.next_retry_at =
          nextRetryMinutes !== null
            ? new Date(Date.now() + nextRetryMinutes * 60_000)
            : null;
        if (status === "processed") row.processed_at = new Date();
      }
      return [];
    }

    if (query.startsWith("SELECT id FROM paystack_webhook_events")) {
      const [maxAttempts, limit] = params as [number, number];
      const now = Date.now();
      return webhooks
        .filter(
          (w) =>
            (w.processing_status === "pending" || w.processing_status === "failed") &&
            !w.is_permanent_failure &&
            w.attempt_count < maxAttempts &&
            (!w.locked_until || w.locked_until.getTime() < now) &&
            (!w.next_retry_at || w.next_retry_at.getTime() <= now)
        )
        .sort((a, b) => a.received_at.getTime() - b.received_at.getTime())
        .slice(0, limit)
        .map((w) => ({ id: w.id }));
    }

    if (query.startsWith("SELECT COUNT(*)::integer AS count FROM paystack_webhook_events")) {
      const [maxAttempts] = params as [number];
      const count = webhooks.filter(
        (w) =>
          (w.processing_status === "pending" || w.processing_status === "failed") &&
          !w.is_permanent_failure &&
          w.attempt_count < maxAttempts
      ).length;
      return [{ count }];
    }

    if (query.startsWith("SELECT id, reference, currency, amount_subunit")) {
      const [reference] = params as [string];
      const found = donations.find((d) => d.reference === reference);
      return found ? [{ ...found }] : [];
    }

    if (query.startsWith("WITH updated_donation AS")) {
      const [
        paystackStatus,
        txId,
        channel,
        fees,
        donationId,
        reference,
        source,
        notes,
      ] = params as [
        string,
        number,
        string | null,
        number | null,
        number,
        string,
        string,
        string,
      ];

      seed?.onBeforePendingUpdate?.(reference, donations);

      const donation = donations.find(
        (d) =>
          d.id === donationId &&
          d.reference === reference &&
          d.payment_status === "pending"
      );
      if (!donation) return [];

      donation.payment_status = "success";
      donation.paystack_status = paystackStatus;
      donation.paystack_transaction_id = txId;
      donation.payment_channel = channel;
      donation.paystack_fees_subunit = fees;

      donationEvents.push({
        id: nextEventId++,
        donation_id: donation.id,
        reference: donation.reference,
        event_type: "payment_verified",
        previous_status: "pending",
        new_status: "success",
        source,
        notes,
      });

      return [{ donation_id: donation.id }];
    }

    if (query.startsWith("SELECT payment_status, paystack_transaction_id FROM donations")) {
      const [donationId] = params as [number];
      const found = donations.find((d) => d.id === donationId);
      return found
        ? [
            {
              payment_status: found.payment_status,
              paystack_transaction_id: found.paystack_transaction_id,
            },
          ]
        : [];
    }

    throw new Error(`Unexpected mock SQL query: ${query}`);
  }) as unknown as DbClient;

  return { sql, donations, donationEvents, webhooks };
}

function makePaystackVerifyFetch(payload: {
  ok?: boolean;
  status?: number;
  body: Record<string, unknown>;
}): typeof fetch {
  return (async () =>
    new Response(JSON.stringify(payload.body), {
      status: payload.status ?? (payload.ok === false ? 500 : 200),
      headers: { "Content-Type": "application/json" },
    })) as unknown as typeof fetch;
}

test("Paystack signature: valid Paystack-Signature, key rotation, and legacy fallback", () => {
  const body = Buffer.from(JSON.stringify({ event: "charge.success", data: { id: 1 } }));
  const now = 1_760_000_000;

  const newHeader = signNewHeader(body, now, [
    { keyId: "whk_new", secret: TEST_WEBHOOK_SECRET_NEW },
  ]);

  const validSingle = verifyPaystackRequestSignature({
    rawBody: body,
    newSignatureHeader: newHeader,
    legacySignatureHeader: null,
    secretKey: TEST_SECRET_KEY,
    webhookSecret: TEST_WEBHOOK_SECRET_NEW,
    nowSeconds: now + 30,
  });
  assert.equal(validSingle.valid, true);
  assert.equal(validSingle.version, "Paystack-Signature");

  const rotatedHeader = signNewHeader(body, now, [
    { keyId: "whk_old", secret: TEST_WEBHOOK_SECRET_OLD },
    { keyId: "whk_new", secret: TEST_WEBHOOK_SECRET_NEW },
  ]);
  const validRotated = verifyPaystackRequestSignature({
    rawBody: body,
    newSignatureHeader: rotatedHeader,
    legacySignatureHeader: null,
    secretKey: TEST_SECRET_KEY,
    webhookSecretsMapRaw: `whk_new:${TEST_WEBHOOK_SECRET_NEW}`,
    nowSeconds: now,
  });
  assert.equal(validRotated.valid, true);

  const legacyHeader = signLegacyHeader(body, TEST_SECRET_KEY);
  const validLegacy = verifyPaystackRequestSignature({
    rawBody: body,
    newSignatureHeader: null,
    legacySignatureHeader: legacyHeader,
    secretKey: TEST_SECRET_KEY,
  });
  assert.equal(validLegacy.valid, true);
  assert.equal(validLegacy.version, "x-paystack-signature");
});

test("Paystack signature: rejects missing, invalid, expired, and tampered signatures without fallback", () => {
  const body = Buffer.from(JSON.stringify({ event: "charge.success", data: { id: 1 } }));
  const now = 1_760_000_000;

  const missing = verifyPaystackRequestSignature({
    rawBody: body,
    newSignatureHeader: null,
    legacySignatureHeader: null,
    secretKey: TEST_SECRET_KEY,
  });
  assert.equal(missing.valid, false);
  assert.equal(missing.version, null);

  const expiredHeader = signNewHeader(body, now - 301, [
    { keyId: "whk_new", secret: TEST_WEBHOOK_SECRET_NEW },
  ]);
  const expired = verifyPaystackRequestSignature({
    rawBody: body,
    newSignatureHeader: expiredHeader,
    legacySignatureHeader: signLegacyHeader(body, TEST_SECRET_KEY),
    secretKey: TEST_SECRET_KEY,
    webhookSecret: TEST_WEBHOOK_SECRET_NEW,
    nowSeconds: now,
  });
  assert.equal(expired.valid, false);
  assert.equal(expired.version, "Paystack-Signature");

  const tamperedBody = Buffer.from(
    JSON.stringify({ event: "charge.success", data: { id: 2 } })
  );
  const validHeader = signNewHeader(body, now, [
    { keyId: "whk_new", secret: TEST_WEBHOOK_SECRET_NEW },
  ]);
  const tampered = verifyPaystackRequestSignature({
    rawBody: tamperedBody,
    newSignatureHeader: validHeader,
    legacySignatureHeader: null,
    secretKey: TEST_SECRET_KEY,
    webhookSecret: TEST_WEBHOOK_SECRET_NEW,
    nowSeconds: now,
  });
  assert.equal(tampered.valid, false);
});

test("Payload sanitization strips PII and eventKey deduplicates", () => {
  const raw = Buffer.from("{}");
  const sanitized = sanitizeWebhookPayload("charge.success", {
    id: 987,
    reference: TEST_REF,
    status: "success",
    amount: 500000,
    currency: "NGN",
    channel: "card",
    fees: 7500,
    customer: { email: "private@example.com", phone: "0800000000" },
    ip_address: "127.0.0.1",
  });

  assert.equal("customer" in sanitized.data, false);
  assert.equal("ip_address" in sanitized.data, false);
  assert.equal(sanitized.data.reference, TEST_REF);
  assert.equal(
    buildWebhookEventKey("charge.success", { id: 987, reference: TEST_REF }, raw),
    `charge.success:987:${TEST_REF}`
  );
});

test("Webhook processing: verifies pending donation, ignores unsupported/non-success, and rejects mismatches", async () => {
  const { sql, donations, donationEvents, webhooks } = createMockDb({
    donations: [
      {
        id: 1,
        reference: TEST_REF,
        currency: "NGN",
        amount_subunit: 500000,
        payment_status: "pending",
        environment: "test",
        paystack_status: null,
        paystack_transaction_id: null,
        payment_channel: null,
        paystack_fees_subunit: null,
      },
    ],
  });

  // Unsupported event
  const unsupported = await persistWebhookInboxEvent(sql, {
    eventKey: "transfer.success:1",
    eventName: "transfer.success",
    reference: null,
    paystackEventId: "1",
    signatureVersion: "Paystack-Signature",
    sanitizedPayload: sanitizeWebhookPayload("transfer.success", { id: 1 }),
  });
  assert.equal(
    await processWebhookEventById(sql, unsupported.webhookId, "webhook", {
      secretKey: TEST_SECRET_KEY,
    }),
    "ignored"
  );

  // Amount mismatch -> permanent failure
  const mismatch = await persistWebhookInboxEvent(sql, {
    eventKey: `charge.success:10:${TEST_REF}`,
    eventName: "charge.success",
    reference: TEST_REF,
    paystackEventId: "10",
    signatureVersion: "Paystack-Signature",
    sanitizedPayload: sanitizeWebhookPayload("charge.success", {
      id: 10,
      reference: TEST_REF,
    }),
  });
  const mismatchOutcome = await processWebhookEventById(
    sql,
    mismatch.webhookId,
    "webhook",
    {
      secretKey: TEST_SECRET_KEY,
      fetchFn: makePaystackVerifyFetch({
        body: {
          status: true,
          data: {
            id: 10,
            reference: TEST_REF,
            amount: 100000,
            currency: "NGN",
            status: "success",
          },
        },
      }),
    }
  );
  assert.equal(mismatchOutcome, "failed_permanent");
  assert.equal(donations[0].payment_status, "pending");
  assert.equal(
    webhooks.find((w) => w.id === mismatch.webhookId)?.is_permanent_failure,
    true
  );

  // Valid charge.success -> verified & atomic audit event
  const validPersist = await persistWebhookInboxEvent(sql, {
    eventKey: `charge.success:11:${TEST_REF}`,
    eventName: "charge.success",
    reference: TEST_REF,
    paystackEventId: "11",
    signatureVersion: "Paystack-Signature",
    sanitizedPayload: sanitizeWebhookPayload("charge.success", {
      id: 11,
      reference: TEST_REF,
    }),
  });
  const validOutcome = await processWebhookEventById(
    sql,
    validPersist.webhookId,
    "webhook",
    {
      secretKey: TEST_SECRET_KEY,
      fetchFn: makePaystackVerifyFetch({
        body: {
          status: true,
          data: {
            id: 11,
            reference: TEST_REF,
            amount: 500000,
            currency: "NGN",
            status: "success",
            channel: "card",
            fees: 7500,
          },
        },
      }),
    }
  );
  assert.equal(validOutcome, "processed");
  assert.equal(donations[0].payment_status, "success");
  assert.equal(donationEvents.length, 1);

  // Duplicate delivery after processed -> already_handled
  const duplicate = await persistWebhookInboxEvent(sql, {
    eventKey: `charge.success:11:${TEST_REF}`,
    eventName: "charge.success",
    reference: TEST_REF,
    paystackEventId: "11",
    signatureVersion: "Paystack-Signature",
    sanitizedPayload: sanitizeWebhookPayload("charge.success", {
      id: 11,
      reference: TEST_REF,
    }),
  });
  assert.equal(duplicate.action, "already_handled");
  assert.equal(donationEvents.length, 1);

  // Different transaction ID attempting to confirm same donation -> permanent mismatch
  const conflicting = await persistWebhookInboxEvent(sql, {
    eventKey: `charge.success:999:${TEST_REF}`,
    eventName: "charge.success",
    reference: TEST_REF,
    paystackEventId: "999",
    signatureVersion: "Paystack-Signature",
    sanitizedPayload: sanitizeWebhookPayload("charge.success", {
      id: 999,
      reference: TEST_REF,
    }),
  });
  const conflictOutcome = await processWebhookEventById(
    sql,
    conflicting.webhookId,
    "webhook",
    {
      secretKey: TEST_SECRET_KEY,
      fetchFn: makePaystackVerifyFetch({
        body: {
          status: true,
          data: {
            id: 999,
            reference: TEST_REF,
            amount: 500000,
            currency: "NGN",
            status: "success",
          },
        },
      }),
    }
  );
  assert.equal(conflictOutcome, "failed_permanent");
  assert.equal(donationEvents.length, 1);
});

test("Concurrency: simultaneous callback and webhook produce one audit event; locked row is skipped", async () => {
  const { sql, donations, donationEvents } = createMockDb({
    donations: [
      {
        id: 1,
        reference: TEST_REF,
        currency: "NGN",
        amount_subunit: 250000,
        payment_status: "pending",
        environment: "test",
        paystack_status: null,
        paystack_transaction_id: null,
        payment_channel: null,
        paystack_fees_subunit: null,
      },
    ],
    // Simulate callback winning the race right before webhook UPDATE executes
    onBeforePendingUpdate: (_ref, rows) => {
      if (rows[0].payment_status === "pending") {
        rows[0].payment_status = "success";
        rows[0].paystack_transaction_id = 777;
        donationEvents.push({
          id: 1,
          donation_id: 1,
          reference: TEST_REF,
          event_type: "payment_verified",
          previous_status: "pending",
          new_status: "success",
          source: "callback",
          notes: "Callback won race.",
        });
      }
    },
  });

  const result = await verifyAndRecordPaystackDonation(sql, TEST_REF, "webhook", {
    secretKey: TEST_SECRET_KEY,
    fetchFn: makePaystackVerifyFetch({
      body: {
        status: true,
        data: {
          id: 777,
          reference: TEST_REF,
          amount: 250000,
          currency: "NGN",
          status: "success",
        },
      },
    }),
  });

  assert.equal(result.outcome, "already_verified");
  assert.equal(donations[0].payment_status, "success");
  assert.equal(donationEvents.length, 1);
});

test("Recovery: retries transient failures with backoff, skips locked rows, and stops at retry limit", async () => {
  const { sql, webhooks, donations } = createMockDb({
    donations: [
      {
        id: 1,
        reference: TEST_REF,
        currency: "NGN",
        amount_subunit: 300000,
        payment_status: "pending",
        environment: "test",
        paystack_status: null,
        paystack_transaction_id: null,
        payment_channel: null,
        paystack_fees_subunit: null,
      },
    ],
    webhooks: [
      {
        id: 1,
        event_key: `charge.success:55:${TEST_REF}`,
        event_name: "charge.success",
        reference: TEST_REF,
        paystack_event_id: "55",
        signature_version: "Paystack-Signature",
        environment: "test",
        payload: {},
        processing_status: "pending",
        attempt_count: 0,
        last_error: null,
        is_permanent_failure: false,
        locked_until: null,
        next_retry_at: null,
        received_at: new Date(),
        processed_at: null,
      },
      {
        id: 2,
        event_key: `charge.success:56:${TEST_REF}`,
        event_name: "charge.success",
        reference: TEST_REF,
        paystack_event_id: "56",
        signature_version: "Paystack-Signature",
        environment: "test",
        payload: {},
        processing_status: "pending",
        attempt_count: 0,
        last_error: null,
        is_permanent_failure: false,
        locked_until: new Date(Date.now() + 60_000),
        next_retry_at: null,
        received_at: new Date(),
        processed_at: null,
      },
    ],
  });

  // Locked row is skipped
  assert.equal(
    await processWebhookEventById(sql, 2, "reconcile", { secretKey: TEST_SECRET_KEY }),
    "skipped"
  );

  // Transient network failure schedules retry
  const failingFetch = (async () => {
    throw new Error("Network timeout");
  }) as unknown as typeof fetch;

  const firstTry = await recoverPendingWebhookEvents(sql, 10, {
    secretKey: TEST_SECRET_KEY,
    fetchFn: failingFetch,
  });
  assert.equal(firstTry.checked, 1);
  assert.equal(firstTry.failed, 1);
  assert.equal(webhooks[0].is_permanent_failure, false);
  assert.ok(webhooks[0].next_retry_at !== null);

  // Simulate retry window elapsed and hitting max attempts
  webhooks[0].attempt_count = MAX_WEBHOOK_RETRY_ATTEMPTS - 1;
  webhooks[0].next_retry_at = new Date(Date.now() - 1000);

  const finalTry = await recoverPendingWebhookEvents(sql, 10, {
    secretKey: TEST_SECRET_KEY,
    fetchFn: failingFetch,
  });
  assert.equal(finalTry.failed, 1);
  assert.equal(webhooks[0].is_permanent_failure, true);
  assert.equal(donations[0].payment_status, "pending");

  // Even if a crashed worker left is_permanent_failure = false at attempt_count = MAX_WEBHOOK_RETRY_ATTEMPTS,
  // it cannot be claimed again by direct processing or recovery.
  webhooks[0].is_permanent_failure = false;
  webhooks[0].attempt_count = MAX_WEBHOOK_RETRY_ATTEMPTS;
  webhooks[0].next_retry_at = null;
  assert.equal(
    await processWebhookEventById(sql, 1, "reconcile", { secretKey: TEST_SECRET_KEY }),
    "skipped"
  );
  const exhaustedSummary = await recoverPendingWebhookEvents(sql, 10, {
    secretKey: TEST_SECRET_KEY,
  });
  assert.equal(exhaustedSummary.checked, 0);
  // Only the locked row (id: 2) remains eligible once its lease expires; id: 1 is permanently excluded.
  assert.equal(exhaustedSummary.remaining, 1);
});

test("Reconcile route: rejects unauthorized requests with 401", async () => {
  const previousSecret = process.env.CRON_SECRET;
  process.env.CRON_SECRET = "test_cron_secret_123456";
  try {
    const missingAuth = await reconcileGet(
      new Request("http://localhost:3000/api/paystack/webhook/reconcile")
    );
    assert.equal(missingAuth.status, 401);

    const wrongAuth = await reconcileGet(
      new Request("http://localhost:3000/api/paystack/webhook/reconcile", {
        headers: { Authorization: "Bearer wrong_secret" },
      })
    );
    assert.equal(wrongAuth.status, 401);
  } finally {
    if (previousSecret === undefined) delete process.env.CRON_SECRET;
    else process.env.CRON_SECRET = previousSecret;
  }
});
