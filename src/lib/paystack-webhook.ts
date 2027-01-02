import "server-only";
import type { DbClient } from "@/lib/db";
import type {
  SanitizedWebhookPayload,
  SignatureVersion,
} from "@/lib/paystack-signature";
import {
  verifyAndRecordPaystackDonation,
  type VerifyDependencies,
} from "@/lib/paystack-verify";

export const MAX_WEBHOOK_RETRY_ATTEMPTS = 5;
export const RECOVERY_BATCH_LIMIT = 15;

const RETRY_BACKOFF_MINUTES = [1, 5, 15, 60, 360] as const;

export function getRetryDelayMinutes(attemptCount: number): number {
  const idx = Math.max(
    0,
    Math.min(attemptCount - 1, RETRY_BACKOFF_MINUTES.length - 1)
  );
  return RETRY_BACKOFF_MINUTES[idx];
}

export interface PersistWebhookResult {
  action: "inserted" | "needs_retry" | "already_handled";
  webhookId: number;
}

/**
 * Persists a verified Paystack webhook into `paystack_webhook_events` BEFORE
 * returning 200 OK. Duplicate deliveries are handled safely via `ON CONFLICT`.
 */
export async function persistWebhookInboxEvent(
  sql: DbClient,
  params: {
    eventKey: string;
    eventName: string;
    reference: string | null;
    paystackEventId: string | null;
    signatureVersion: SignatureVersion;
    sanitizedPayload: SanitizedWebhookPayload;
  }
): Promise<PersistWebhookResult> {
  const inserted = await sql`
    INSERT INTO paystack_webhook_events (
      event_key,
      event_name,
      reference,
      paystack_event_id,
      signature_version,
      environment,
      payload
    )
    VALUES (
      ${params.eventKey},
      ${params.eventName},
      ${params.reference},
      ${params.paystackEventId},
      ${params.signatureVersion},
      'test',
      ${JSON.stringify(params.sanitizedPayload)}::jsonb
    )
    ON CONFLICT (event_key) DO NOTHING
    RETURNING id;
  `;

  if (inserted.length === 1) {
    return { action: "inserted", webhookId: Number(inserted[0].id) };
  }

  const existing = await sql`
    SELECT id, processing_status, is_permanent_failure
    FROM paystack_webhook_events
    WHERE event_key = ${params.eventKey}
    LIMIT 1;
  `;

  if (existing.length !== 1) {
    throw new Error("Could not retrieve persisted webhook inbox record.");
  }

  const row = existing[0];
  if (
    row.processing_status === "processed" ||
    row.processing_status === "ignored" ||
    row.is_permanent_failure === true
  ) {
    return { action: "already_handled", webhookId: Number(row.id) };
  }

  return { action: "needs_retry", webhookId: Number(row.id) };
}

export type ProcessWebhookOutcome =
  | "processed"
  | "ignored"
  | "failed_retryable"
  | "failed_permanent"
  | "skipped";

async function finishWebhookEvent(
  sql: DbClient,
  webhookId: number,
  params: {
    status: "processed" | "failed" | "ignored";
    isPermanentFailure?: boolean;
    errorMessage?: string | null;
    nextRetryMinutes?: number | null;
  }
) {
  const {
    status,
    isPermanentFailure = false,
    errorMessage = null,
    nextRetryMinutes = null,
  } = params;

  await sql`
    UPDATE paystack_webhook_events
    SET
      processing_status = ${status},
      is_permanent_failure = ${isPermanentFailure},
      last_error = ${errorMessage},
      locked_until = NULL,
      next_retry_at = CASE
        WHEN ${nextRetryMinutes}::integer IS NOT NULL
          THEN NOW() + (${nextRetryMinutes}::integer * INTERVAL '1 minute')
        ELSE NULL
      END,
      processed_at = CASE
        WHEN ${status} = 'processed' THEN NOW()
        ELSE processed_at
      END,
      updated_at = NOW()
    WHERE id = ${webhookId};
  `;
}

/**
 * Atomically claims and processes a single persisted webhook inbox row.
 * Safe under concurrent `after()` + scheduled recovery invocations.
 */
export async function processWebhookEventById(
  sql: DbClient,
  webhookId: number,
  source: "webhook" | "reconcile",
  deps: VerifyDependencies = {}
): Promise<ProcessWebhookOutcome> {
  // Atomically claim the row with a 2-minute lease so concurrent workers skip it.
  const claimed = await sql`
    UPDATE paystack_webhook_events
    SET
      attempt_count = attempt_count + 1,
      locked_until = NOW() + INTERVAL '2 minutes',
      updated_at = NOW()
    WHERE
      id = ${webhookId}
      AND processing_status IN ('pending', 'failed')
      AND is_permanent_failure = FALSE
      AND attempt_count < ${MAX_WEBHOOK_RETRY_ATTEMPTS}
      AND (locked_until IS NULL OR locked_until < NOW())
      AND (next_retry_at IS NULL OR next_retry_at <= NOW())
    RETURNING
      id,
      event_name,
      reference,
      attempt_count,
      payload;
  `;

  if (claimed.length !== 1) {
    return "skipped";
  }

  const row = claimed[0];
  const eventName = String(row.event_name);
  const reference = typeof row.reference === "string" ? row.reference : null;
  const attemptCount = Number(row.attempt_count);

  if (eventName !== "charge.success") {
    await finishWebhookEvent(sql, webhookId, { status: "ignored" });
    return "ignored";
  }

  if (!reference) {
    await finishWebhookEvent(sql, webhookId, {
      status: "failed",
      isPermanentFailure: true,
      errorMessage: "Missing donation reference on charge.success event.",
    });
    return "failed_permanent";
  }

  try {
    const verification = await verifyAndRecordPaystackDonation(
      sql,
      reference,
      source,
      deps
    );

    if (
      verification.outcome === "verified_new" ||
      verification.outcome === "already_verified"
    ) {
      await finishWebhookEvent(sql, webhookId, { status: "processed" });
      return "processed";
    }

    if (verification.outcome === "not_successful") {
      await finishWebhookEvent(sql, webhookId, {
        status: "ignored",
        errorMessage: "Paystack transaction was not marked successful.",
      });
      return "ignored";
    }

    if (
      verification.outcome === "permanent_mismatch" ||
      verification.outcome === "not_found"
    ) {
      await finishWebhookEvent(sql, webhookId, {
        status: "failed",
        isPermanentFailure: true,
        errorMessage: verification.message,
      });
      return "failed_permanent";
    }

    // Transient failure: schedule backoff retry up to MAX_WEBHOOK_RETRY_ATTEMPTS.
    const reachedCap = attemptCount >= MAX_WEBHOOK_RETRY_ATTEMPTS;
    await finishWebhookEvent(sql, webhookId, {
      status: "failed",
      isPermanentFailure: reachedCap,
      errorMessage: verification.message,
      nextRetryMinutes: reachedCap ? null : getRetryDelayMinutes(attemptCount),
    });
    return reachedCap ? "failed_permanent" : "failed_retryable";
  } catch {
    const reachedCap = attemptCount >= MAX_WEBHOOK_RETRY_ATTEMPTS;
    await finishWebhookEvent(sql, webhookId, {
      status: "failed",
      isPermanentFailure: reachedCap,
      errorMessage: "Unexpected error during webhook verification.",
      nextRetryMinutes: reachedCap ? null : getRetryDelayMinutes(attemptCount),
    });
    return reachedCap ? "failed_permanent" : "failed_retryable";
  }
}

export interface RecoverySummary {
  checked: number;
  processed: number;
  ignored: number;
  skipped: number;
  failed: number;
  remaining: number;
}

/**
 * Processes a bounded batch of eligible pending or retryable webhook inbox
 * records without exposing any donor personal data or raw payloads.
 */
export async function recoverPendingWebhookEvents(
  sql: DbClient,
  limit = RECOVERY_BATCH_LIMIT,
  deps: VerifyDependencies = {}
): Promise<RecoverySummary> {
  const candidates = await sql`
    SELECT id
    FROM paystack_webhook_events
    WHERE
      processing_status IN ('pending', 'failed')
      AND is_permanent_failure = FALSE
      AND attempt_count < ${MAX_WEBHOOK_RETRY_ATTEMPTS}
      AND (locked_until IS NULL OR locked_until < NOW())
      AND (next_retry_at IS NULL OR next_retry_at <= NOW())
    ORDER BY received_at ASC
    LIMIT ${limit};
  `;

  const summary: RecoverySummary = {
    checked: candidates.length,
    processed: 0,
    ignored: 0,
    skipped: 0,
    failed: 0,
    remaining: 0,
  };

  for (const candidate of candidates) {
    const outcome = await processWebhookEventById(
      sql,
      Number(candidate.id),
      "reconcile",
      deps
    );
    if (outcome === "processed") summary.processed += 1;
    else if (outcome === "ignored") summary.ignored += 1;
    else if (outcome === "skipped") summary.skipped += 1;
    else summary.failed += 1;
  }

  const remainingRows = await sql`
    SELECT COUNT(*)::integer AS count
    FROM paystack_webhook_events
    WHERE
      processing_status IN ('pending', 'failed')
      AND is_permanent_failure = FALSE
      AND attempt_count < ${MAX_WEBHOOK_RETRY_ATTEMPTS};
  `;

  summary.remaining = Number(remainingRows[0]?.count ?? 0);
  return summary;
}

