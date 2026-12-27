import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { RSII_REFERENCE_PATTERN } from "@/lib/paystack-signature";
import { verifyAndRecordPaystackDonation } from "@/lib/paystack-verify";

export async function POST(request: Request) {
  let parsedBody: unknown;

  try {
    parsedBody = await request.json();
  } catch {
    return NextResponse.json(
      { ok: false, message: "Invalid request payload." },
      { status: 400 }
    );
  }

  if (
    !parsedBody ||
    typeof parsedBody !== "object" ||
    Array.isArray(parsedBody)
  ) {
    return NextResponse.json(
      { ok: false, message: "Invalid request payload." },
      { status: 400 }
    );
  }

  const body = parsedBody as Record<string, unknown>;
  const reference = body.reference;

  if (
    typeof reference !== "string" ||
    !RSII_REFERENCE_PATTERN.test(reference)
  ) {
    return NextResponse.json(
      { ok: false, message: "Invalid donation reference." },
      { status: 400 }
    );
  }

  try {
    const sql = getDb();
    const result = await verifyAndRecordPaystackDonation(
      sql,
      reference,
      "callback"
    );

    if (
      result.outcome === "verified_new" ||
      result.outcome === "already_verified"
    ) {
      return NextResponse.json({
        ok: true,
        message: result.message,
        reference: result.reference,
        paymentStatus: "success",
      });
    }

    if (result.outcome === "not_successful") {
      return NextResponse.json({
        ok: true,
        message: result.message,
        reference: result.reference,
        paymentStatus: result.paymentStatus,
        paystackTransactionStatus: result.paystackTransactionStatus,
      });
    }

    return NextResponse.json(
      { ok: false, message: result.message },
      { status: result.httpStatus }
    );
  } catch (error) {
    console.error("Donation lookup failed:", error);

    return NextResponse.json(
      { ok: false, message: "Unable to retrieve donation record." },
      { status: 500 }
    );
  }
}
