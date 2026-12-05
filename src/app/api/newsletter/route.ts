import { NextResponse } from "next/server";
import { badRequest, isValidEmail } from "@/lib/form-utils";

export async function POST(request: Request) {
  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return badRequest("Invalid request payload.");
  }

  const email = String(body.email ?? "").trim();
  const consent = Boolean(body.consent);
  const categories = Array.isArray(body.categories) ? body.categories : [];

  if (!isValidEmail(email)) {
    return badRequest("Please enter a valid email address.");
  }
  if (!consent) {
    return badRequest(
      "Consent is required before subscribing to the RSII monthly newsletter."
    );
  }

  // Per Spec 4.10 & 16.7: Newsletter is only activated once an email service is configured
  const newsletterConfigured = Boolean(process.env.RSII_NEWSLETTER_ENDPOINT);

  if (!newsletterConfigured) {
    return NextResponse.json({
      ok: true,
      activated: false,
      categoriesCount: categories.length,
      message:
        "Your email and consent passed validation, however live monthly newsletter subscriptions are not yet active until RSII configures its email newsletter provider (Stage 5).",
    });
  }

  return NextResponse.json({
    ok: true,
    activated: true,
    message:
      "Thank you for subscribing to monthly RSII updates. You may unsubscribe at any time using the link in each email.",
  });
}

