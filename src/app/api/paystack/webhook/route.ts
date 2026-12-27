import { after, NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import {
  buildWebhookEventKey,
  sanitizeWebhookPayload,
  verifyPaystackRequestSignature,
} from "@/lib/paystack-signature";
import {
  persistWebhookInboxEvent,
  processWebhookEventById,
} from "@/lib/paystack-webhook";

export const runtime = "nodejs";

const MAX_BODY_SIZE = 1024 * 1024;

type JsonRecord = Record<string, unknown>;

function isRecord(value: unknown): value is JsonRecord {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export async function POST(request: Request) {
  const rawBody = Buffer.from(await request.arrayBuffer());

  if (rawBody.length === 0 || rawBody.length > MAX_BODY_SIZE) {
    return NextResponse.json(
      { ok: false, message: "Invalid webhook body." },
      { status: 400 }
    );
  }

  const secretKey = process.env.PAYSTACK_SECRET_KEY;
  if (!secretKey || !secretKey.startsWith("sk_test_")) {
    console.error("Webhook Test Mode API secret is unavailable.");
    return NextResponse.json(
      { ok: false, message: "Webhook is not configured." },
      { status: 500 }
    );
  }

  const newSignatureHeader = request.headers.get("paystack-signature");
  const legacySignatureHeader = request.headers.get("x-paystack-signature");

  if (
    newSignatureHeader &&
    !process.env.PAYSTACK_WEBHOOK_SECRET &&
    !process.env.PAYSTACK_WEBHOOK_SECRETS
  ) {
    console.error("Paystack webhook signing secret is not configured.");
    return NextResponse.json(
      { ok: false, message: "Webhook signing is not configured." },
      { status: 500 }
    );
  }

  const verification = verifyPaystackRequestSignature({
    rawBody,
    newSignatureHeader,
    legacySignatureHeader,
    secretKey,
    webhookSecret: process.env.PAYSTACK_WEBHOOK_SECRET,
    webhookSecretsMapRaw: process.env.PAYSTACK_WEBHOOK_SECRETS,
  });

  if (!verification.valid || !verification.version) {
    return NextResponse.json(
      { ok: false, message: verification.reason ?? "Invalid webhook signature." },
      { status: 401 }
    );
  }

  let parsedPayload: unknown;
  try {
    parsedPayload = JSON.parse(rawBody.toString("utf8"));
  } catch {
    return NextResponse.json(
      { ok: false, message: "Invalid webhook JSON." },
      { status: 400 }
    );
  }

  if (
    !isRecord(parsedPayload) ||
    typeof parsedPayload.event !== "string" ||
    !isRecord(parsedPayload.data)
  ) {
    return NextResponse.json(
      { ok: false, message: "Invalid webhook event." },
      { status: 400 }
    );
  }

  const eventName = parsedPayload.event;
  const data = parsedPayload.data;

  const reference = typeof data.reference === "string" ? data.reference : null;
  const paystackEventId =
    typeof data.id === "number" && Number.isSafeInteger(data.id)
      ? String(data.id)
      : null;

  const eventKey = buildWebhookEventKey(eventName, data, rawBody);
  const sanitizedPayload = sanitizeWebhookPayload(eventName, data);

  try {
    const sql = getDb();
    const persisted = await persistWebhookInboxEvent(sql, {
      eventKey,
      eventName,
      reference,
      paystackEventId,
      signatureVersion: verification.version,
      sanitizedPayload,
    });

    if (persisted.action === "already_handled") {
      return NextResponse.json({
        ok: true,
        message: "Webhook already handled.",
      });
    }

    const webhookId = persisted.webhookId;

    // Acknowledge promptly after durable storage; process asynchronously via after().
    // If after() fails or is interrupted, the row remains recoverable by cron.
    after(async () => {
      try {
        await processWebhookEventById(getDb(), webhookId, "webhook");
      } catch (err) {
        console.error(
          "Immediate webhook background processing failed:",
          err instanceof Error ? err.message : "Unknown error"
        );
      }
    });

    return NextResponse.json({
      ok: true,
      message: "Webhook received.",
    });
  } catch {
    console.error("Failed to persist Paystack webhook inbox record.");
    return NextResponse.json(
      { ok: false, message: "Unable to persist webhook notification." },
      { status: 500 }
    );
  }
}
