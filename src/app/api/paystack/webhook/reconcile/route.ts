import { timingSafeEqual } from "node:crypto";
import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import {
  RECOVERY_BATCH_LIMIT,
  recoverPendingWebhookEvents,
} from "@/lib/paystack-webhook";

function isAuthorizedCronRequest(
  authHeader: string | null,
  cronSecret: string
): boolean {
  if (!authHeader) return false;
  const expected = Buffer.from(`Bearer ${cronSecret}`, "utf8");
  const received = Buffer.from(authHeader, "utf8");
  if (expected.length !== received.length) {
    return false;
  }
  return timingSafeEqual(expected, received);
}

export async function GET(request: Request) {
  const cronSecret = process.env.CRON_SECRET?.trim();
  if (!cronSecret) {
    console.error("CRON_SECRET is not configured for webhook recovery.");
    return NextResponse.json(
      { ok: false, message: "Recovery endpoint is not configured." },
      { status: 500 }
    );
  }

  const authHeader = request.headers.get("authorization");
  if (!isAuthorizedCronRequest(authHeader, cronSecret)) {
    return NextResponse.json(
      { ok: false, message: "Unauthorized." },
      { status: 401 }
    );
  }

  const secretKey = process.env.PAYSTACK_SECRET_KEY;
  if (!secretKey || !secretKey.startsWith("sk_test_")) {
    console.error("Paystack Test Mode secret key is unavailable for recovery.");
    return NextResponse.json(
      { ok: false, message: "Paystack Test Mode is not configured." },
      { status: 500 }
    );
  }

  try {
    const sql = getDb();
    const summary = await recoverPendingWebhookEvents(sql, RECOVERY_BATCH_LIMIT);

    return NextResponse.json({
      ok: true,
      summary,
    });
  } catch (error) {
    console.error(
      "Webhook recovery run failed:",
      error instanceof Error ? error.message : "Unknown error"
    );
    return NextResponse.json(
      { ok: false, message: "Webhook recovery failed." },
      { status: 500 }
    );
  }
}

