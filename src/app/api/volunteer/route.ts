import { NextResponse } from "next/server";
import {
  badRequest,
  isEmailDeliveryConfigured,
  isValidEmail,
  sendTransactionalEmail,
} from "@/lib/form-utils";
import { VOLUNTEER_DEPARTMENTS } from "@/data/rsii";

export async function POST(request: Request) {
  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return badRequest("Invalid request payload.");
  }

  const fullName = String(body.fullName ?? "").trim();
  const email = String(body.email ?? "").trim();
  const ageRange = String(body.ageRange ?? "").trim();
  const department = String(body.department ?? "").trim();
  const message = String(body.message ?? "").trim();
  const guardianName = String(body.guardianName ?? "").trim();
  const guardianContact = String(body.guardianContact ?? "").trim();
  const parentalConsent = Boolean(body.parentalConsent);

  if (!fullName || fullName.length < 2) {
    return badRequest("Please enter your full name.");
  }
  if (!isValidEmail(email)) {
    return badRequest("Please enter a valid email address.");
  }
  if (!ageRange) {
    return badRequest("Please select your age range.");
  }
  if (!VOLUNTEER_DEPARTMENTS.some((d) => d.name === department)) {
    return badRequest("Please select a preferred volunteer department.");
  }
  if (!message || message.length < 10) {
    return badRequest("Please share a short message explaining your interest.");
  }

  // Minor safeguarding validation (Spec 8.5)
  if (ageRange === "Under 18") {
    if (!guardianName || !guardianContact || !parentalConsent) {
      return badRequest(
        "Applicants under 18 require parent or guardian details and confirmed parental/guardian consent."
      );
    }
  }

  if (!isEmailDeliveryConfigured()) {
    return NextResponse.json({
      ok: true,
      delivered: false,
      message:
        "Your volunteer interest form passed validation (including safeguarding checks), however live submission delivery is pending email service configuration before launch.",
    });
  }

  const inbox = process.env.RSII_INBOX_EMAIL!;
  const delivered = await sendTransactionalEmail({
    to: inbox,
    replyTo: email,
    subject: `[RSII Volunteer Interest] ${department} — ${fullName}`,
    text: [
      `Full Name: ${fullName}`,
      `Email: ${email}`,
      `Age Range: ${ageRange}`,
      `Preferred Department: ${department}`,
      ageRange === "Under 18"
        ? `Parent/Guardian: ${guardianName} (${guardianContact}) | Consent Confirmed: Yes`
        : "Adult applicant (18+)",
      "",
      "Interest Message:",
      message,
    ].join("\n"),
  });

  if (!delivered) {
    return NextResponse.json(
      { ok: false, message: "Could not deliver your volunteer enquiry right now." },
      { status: 502 }
    );
  }

  return NextResponse.json({
    ok: true,
    delivered: true,
    message:
      "Thank you for expressing interest in volunteering with RSII. Our team will review Stage 1 details and contact suitable applicants for Stage 2 information.",
  });
}

