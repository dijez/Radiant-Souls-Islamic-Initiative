import { NextResponse } from "next/server";
import {
  badRequest,
  isEmailDeliveryConfigured,
  isValidEmail,
  sendTransactionalEmail,
} from "@/lib/form-utils";
import { PARTNERSHIP_CATEGORIES } from "@/data/rsii";

export async function POST(request: Request) {
  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return badRequest("Invalid request payload.");
  }

  const organisationOrName = String(body.organisationOrName ?? "").trim();
  const email = String(body.email ?? "").trim();
  const partnershipType = String(body.partnershipType ?? "").trim();
  const summary = String(body.summary ?? "").trim();

  if (!organisationOrName || organisationOrName.length < 2) {
    return badRequest("Please enter your name or organisation name.");
  }
  if (!isValidEmail(email)) {
    return badRequest("Please enter a valid email address.");
  }
  if (
    !PARTNERSHIP_CATEGORIES.includes(
      partnershipType as (typeof PARTNERSHIP_CATEGORIES)[number]
    )
  ) {
    return badRequest("Please select a partnership category.");
  }
  if (!summary || summary.length < 10) {
    return badRequest(
      "Please provide a brief description of the proposed collaboration."
    );
  }

  if (!isEmailDeliveryConfigured()) {
    return NextResponse.json({
      ok: true,
      delivered: false,
      message:
        "Your partnership enquiry passed validation, however live submission delivery is awaiting RSII email service configuration.",
    });
  }

  const inbox = process.env.RSII_INBOX_EMAIL!;
  const delivered = await sendTransactionalEmail({
    to: inbox,
    replyTo: email,
    subject: `[RSII Partnership Enquiry] ${partnershipType} — ${organisationOrName}`,
    text: [
      `Individual / Organisation: ${organisationOrName}`,
      `Email: ${email}`,
      `Partnership Type: ${partnershipType}`,
      "",
      "Proposed Collaboration:",
      summary,
    ].join("\n"),
  });

  if (!delivered) {
    return NextResponse.json(
      { ok: false, message: "Could not deliver your partnership enquiry right now." },
      { status: 502 }
    );
  }

  return NextResponse.json({
    ok: true,
    delivered: true,
    message:
      "Thank you for reaching out about partnering with RSII. Our team will follow up to explore objectives and possible arrangements.",
  });
}

