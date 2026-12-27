import "server-only";
import type { DbClient } from "@/lib/db";
import { RSII_REFERENCE_PATTERN } from "@/lib/paystack-signature";

export type VerificationSource = "callback" | "webhook" | "reconcile";

export interface VerifyDonationResult {
  outcome:
    | "verified_new"
    | "already_verified"
    | "not_successful"
    | "not_found"
    | "permanent_mismatch"
    | "transient_error";
  httpStatus: number;
  message: string;
  reference: string;
  paymentStatus?: string;
  paystackTransactionStatus?: string;
}

export interface VerifyDependencies {
  fetchFn?: typeof fetch;
  secretKey?: string;
}

/**
 * Shared server-side Paystack verification and atomic confirmation helper.
 * Used by both `/api/donations/verify` (callback) and `src/lib/paystack-webhook.ts`
 * (webhook `after()` + recovery) so both paths enforce identical security checks.
 */
export async function verifyAndRecordPaystackDonation(
  sql: DbClient,
  reference: string,
  source: VerificationSource,
  deps: VerifyDependencies = {}
): Promise<VerifyDonationResult> {
  if (!RSII_REFERENCE_PATTERN.test(reference)) {
    return {
      outcome: "permanent_mismatch",
      httpStatus: 400,
      message: "Invalid donation reference.",
      reference,
    };
  }

  const secretKey = deps.secretKey ?? process.env.PAYSTACK_SECRET_KEY;
  if (!secretKey || !secretKey.startsWith("sk_test_")) {
    return {
      outcome: "transient_error",
      httpStatus: 500,
      message: "Paystack Test Mode secret key is not configured.",
      reference,
    };
  }

  const donations = await sql`
    SELECT
      id,
      reference,
      currency,
      amount_subunit,
      payment_status,
      environment,
      paystack_status,
      paystack_transaction_id
    FROM donations
    WHERE reference = ${reference}
    LIMIT 1;
  `;

  if (donations.length !== 1) {
    return {
      outcome: "not_found",
      httpStatus: 404,
      message: "Donation record not found.",
      reference,
    };
  }

  const donation = donations[0];
  const fetchFn = deps.fetchFn ?? fetch;

  let paystackResponse: Response;
  try {
    paystackResponse = await fetchFn(
      `https://api.paystack.co/transaction/verify/${encodeURIComponent(reference)}`,
      {
        method: "GET",
        headers: {
          Authorization: `Bearer ${secretKey}`,
        },
        cache: "no-store",
        signal: AbortSignal.timeout(15_000),
      }
    );
  } catch {
    return {
      outcome: "transient_error",
      httpStatus: 502,
      message: "Unable to reach Paystack verification API.",
      reference,
    };
  }

  let paystackResult: {
    status?: boolean;
    data?: Record<string, unknown>;
  };

  try {
    paystackResult = await paystackResponse.json();
  } catch {
    return {
      outcome: "transient_error",
      httpStatus: 502,
      message: "Paystack returned an invalid response.",
      reference,
    };
  }

  if (!paystackResponse.ok || !paystackResult.status || !paystackResult.data) {
    const isClientNotFound = paystackResponse.status === 404;
    return {
      outcome: isClientNotFound ? "not_found" : "transient_error",
      httpStatus: isClientNotFound ? 404 : 502,
      message: "We could not verify this transaction with Paystack.",
      reference,
    };
  }

  const paystackData = paystackResult.data;

  if (
    typeof paystackData.reference !== "string" ||
    typeof paystackData.amount !== "number" ||
    !Number.isSafeInteger(paystackData.amount) ||
    typeof paystackData.currency !== "string" ||
    typeof paystackData.status !== "string"
  ) {
    return {
      outcome: "transient_error",
      httpStatus: 502,
      message: "Paystack returned incomplete transaction details.",
      reference,
    };
  }

  if (
    paystackData.reference !== donation.reference ||
    paystackData.amount !== donation.amount_subunit ||
    paystackData.currency !== donation.currency ||
    donation.environment !== "test"
  ) {
    return {
      outcome: "permanent_mismatch",
      httpStatus: 409,
      message: "The transaction details could not be matched to your donation.",
      reference,
    };
  }

  const transactionStatus = paystackData.status;
  const transactionId = paystackData.id;

  if (
    typeof transactionId !== "number" ||
    !Number.isSafeInteger(transactionId) ||
    transactionId <= 0
  ) {
    return {
      outcome: "transient_error",
      httpStatus: 502,
      message: "Paystack returned an invalid transaction ID.",
      reference,
    };
  }

  if (transactionStatus !== "success") {
    return {
      outcome: "not_successful",
      httpStatus: 200,
      message: "Payment has not been confirmed as successful.",
      reference: String(donation.reference),
      paymentStatus: String(donation.payment_status),
      paystackTransactionStatus: transactionStatus,
    };
  }

  if (donation.payment_status === "success") {
    if (
      donation.paystack_transaction_id !== null &&
      String(donation.paystack_transaction_id) !== String(transactionId)
    ) {
      return {
        outcome: "permanent_mismatch",
        httpStatus: 409,
        message: "The donation was already verified with a different transaction ID.",
        reference: String(donation.reference),
        paymentStatus: "success",
      };
    }

    return {
      outcome: "already_verified",
      httpStatus: 200,
      message: "This donation has already been verified.",
      reference: String(donation.reference),
      paymentStatus: "success",
    };
  }

  if (donation.payment_status !== "pending") {
    return {
      outcome: "permanent_mismatch",
      httpStatus: 409,
      message: "This donation cannot be verified in its current state.",
      reference: String(donation.reference),
      paymentStatus: String(donation.payment_status),
    };
  }

  const paymentChannel =
    typeof paystackData.channel === "string" ? paystackData.channel : null;
  const paystackFees = paystackData.fees;

  if (
    paystackFees !== undefined &&
    paystackFees !== null &&
    (typeof paystackFees !== "number" ||
      !Number.isSafeInteger(paystackFees) ||
      paystackFees < 0 ||
      paystackFees > 2_147_483_647)
  ) {
    return {
      outcome: "permanent_mismatch",
      httpStatus: 409,
      message: "Paystack returned invalid transaction fees.",
      reference: String(donation.reference),
    };
  }

  const auditNote =
    source === "callback"
      ? "Payment successfully verified with Paystack."
      : source === "webhook"
        ? "Payment successfully verified through Paystack webhook."
        : "Payment successfully verified through scheduled webhook recovery.";

  const updateResult = await sql`
    WITH updated_donation AS (
      UPDATE donations
      SET
        payment_status = 'success',
        paystack_status = ${transactionStatus},
        paystack_transaction_id = ${transactionId},
        payment_channel = ${paymentChannel},
        paystack_fees_subunit = ${paystackFees ?? null},
        paid_at = NOW(),
        verified_at = NOW(),
        updated_at = NOW()
      WHERE
        id = ${donation.id}
        AND reference = ${reference}
        AND payment_status = 'pending'
      RETURNING id, reference
    ),
    new_event AS (
      INSERT INTO donation_events (
        donation_id,
        reference,
        event_type,
        previous_status,
        new_status,
        source,
        notes
      )
      SELECT
        id,
        reference,
        'payment_verified',
        'pending',
        'success',
        ${source},
        ${auditNote}
      FROM updated_donation
      RETURNING donation_id
    )
    SELECT donation_id FROM new_event;
  `;

  if (updateResult.length === 1) {
    return {
      outcome: "verified_new",
      httpStatus: 200,
      message: "Payment successfully verified.",
      reference: String(donation.reference),
      paymentStatus: "success",
    };
  }

  // Handle a simultaneous callback/webhook update safely.
  const latestDonation = await sql`
    SELECT payment_status, paystack_transaction_id
    FROM donations
    WHERE id = ${donation.id}
    LIMIT 1;
  `;

  if (latestDonation[0]?.payment_status === "success") {
    if (
      latestDonation[0].paystack_transaction_id !== null &&
      String(latestDonation[0].paystack_transaction_id) !== String(transactionId)
    ) {
      return {
        outcome: "permanent_mismatch",
        httpStatus: 409,
        message: "The donation was already verified with a different transaction ID.",
        reference: String(donation.reference),
        paymentStatus: "success",
      };
    }

    return {
      outcome: "already_verified",
      httpStatus: 200,
      message: "This donation has already been verified.",
      reference: String(donation.reference),
      paymentStatus: "success",
    };
  }

  return {
    outcome: "permanent_mismatch",
    httpStatus: 409,
    message: "The donation could not be updated. Please check its current status.",
    reference: String(donation.reference),
  };
}

