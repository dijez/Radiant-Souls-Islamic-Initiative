import { NextResponse } from "next/server";
import {
  badRequest,
  isEmailDeliveryConfigured,
  isValidEmail,
  sendTransactionalEmail,
} from "@/lib/form-utils";
import { ENQUIRY_CATEGORIES } from "@/data/rsii";

export async function POST(request: Request) {
  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return badRequest("Invalid request payload.");
  }

  const fullName = String(body.fullName ?? "").trim();
  const email = String(body.email ?? "").trim();
  const phone = String(body.phone ?? "").trim();
  const category = String(body.category ?? "").trim();
  const subject = String(body.subject ?? "").trim();
  const message = String(body.message ?? "").trim();

  if (!fullName || fullName.length < 2) {
    return badRequest("Please enter your full name.");
  }
  if (!isValidEmail(email)) {
    return badRequest("Please enter a valid email address.");
  }
  if (!ENQUIRY_CATEGORIES.includes(category as (typeof ENQUIRY_CATEGORIES)[number])) {
    return badRequest("Please select a valid enquiry category.");
  }
  if (!subject || subject.length < 3) {
    return badRequest("Please enter a clear subject for your enquiry.");
  }
  if (!message || message.length < 10) {
    return badRequest("Please enter a message of at least 10 characters.");
  }

  if (!isEmailDeliveryConfigured()) {
    return NextResponse.json({
      ok: true,
      delivered: false,
      acknowledgementSent: false,
      message:
        "Your enquiry passed server validation, however live enquiry delivery and automatic acknowledgement emails are not yet active because RSII's official email service has not been configured yet.",
    });
  }

  const inbox = process.env.RSII_INBOX_EMAIL!;
  const delivered = await sendTransactionalEmail({
    to: inbox,
    replyTo: email,
    subject: `[RSII Contact: ${category}] ${subject}`,
    text: [
      `Name: ${fullName}`,
      `Email: ${email}`,
      `Phone: ${phone || "Not provided"}`,
      `Category: ${category}`,
      `Subject: ${subject}`,
      "",
      message,
    ].join("\n"),
  });

  if (!delivered) {
    return NextResponse.json(
      {
        ok: false,
        delivered: false,
        message:
          "We could not deliver your enquiry at this moment. Please try again later.",
      },
      { status: 502 }
    );
  }

  const acknowledgementSent = await sendTransactionalEmail({
    to: email,
    subject: "We received your enquiry — Radiant Souls Islamic Initiative (RSII)",
    text: [
      `Assalamu alaikum ${fullName},`,
      "",
      "Thank you for contacting Radiant Souls Islamic Initiative (RSII). We have received your enquiry under the category:",
      `Category: ${category}`,
      `Subject: ${subject}`,
      "",
      "A member of our team will review your message and respond as soon as possible.",
      "",
      "Warm regards,",
      "Radiant Souls Islamic Initiative (RSII)",
      "Learn. Uplift. Serve.",
    ].join("\n"),
  });

  return NextResponse.json({
    ok: true,
    delivered: true,
    acknowledgementSent,
    message: acknowledgementSent
      ? "Thank you. Your enquiry has been delivered and an automatic acknowledgement email has been sent to your address."
      : "Thank you. Your enquiry has been delivered to RSII.",
  });
}

