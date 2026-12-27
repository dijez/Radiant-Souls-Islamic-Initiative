import { NextResponse } from "next/server";
import { randomUUID } from "node:crypto";

import { DONATION_OPTIONS } from "@/data/rsii";
import { badRequest, isValidEmail } from "@/lib/form-utils";
import { getDb } from "@/lib/db";
import { getDonationCurrency } from "@/lib/currencies";


export async function POST(request: Request) {
    let parsedBody: unknown;

    try {
        parsedBody = await request.json();
    } catch {
        return badRequest("Invalid request payload.");
    }

    if (
        !parsedBody ||
        typeof parsedBody !== "object" ||
        Array.isArray(parsedBody)
    ) {
        return badRequest("Invalid request payload.");
    }

    const body = parsedBody as Record<string, unknown>;

    const donorName = String(body.donorName ?? "").trim();
    const donorEmail = String(body.donorEmail ?? "").trim();
    const projectId = String(body.projectId ?? "").trim();
    const currency = String(body.currency ?? "").trim();
    const amount = String(body.amount ?? "").trim();
    const currencyConfig = getDonationCurrency(currency);

    if (!currencyConfig) {
        return badRequest("This donation currency is not currently supported.");
    }

    if (donorName.length < 2 || donorName.length > 100) {
        return badRequest("Please enter a valid full name.");
    }

    if (!isValidEmail(donorEmail)) {
        return badRequest("Please enter a valid email address.");
    }


    const project = DONATION_OPTIONS.find(
        (option) => option.id === projectId
    );

    if (!project) {
        return badRequest("Please select a valid donation project.");
    }


    const decimalPlaces: number = currencyConfig.decimalPlaces;

    const amountPattern =
        decimalPlaces === 0
            ? /^\d+$/
            : new RegExp(`^\\d+(?:\\.\\d{1,${decimalPlaces}})?$`);

    if (!amountPattern.test(amount)) {
        return badRequest("Please enter a valid donation amount.");
    }

    const [wholePart, fractionalPart = ""] = amount.split(".");

    const amountSubunit = Number(
        `${wholePart}${fractionalPart.padEnd(decimalPlaces, "0")}`
    );

    const amountMajor = amountSubunit / 10 ** decimalPlaces;

    if (
        !Number.isSafeInteger(amountSubunit) ||
        amountSubunit <= 0 ||
        amountSubunit > 2_147_483_647
    ) {
        return badRequest("Please enter a valid donation amount.");
    }
    const reference = `RSII-${randomUUID()}`;
    const callbackUrl = new URL(
        "/donate/verify",
        process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"
    ).toString();


    try {
        const secretKey = process.env.PAYSTACK_SECRET_KEY;

        if (!secretKey) {
            throw new Error("Paystack secret key is not configured.");
        }

        if (!secretKey.startsWith("sk_test_")) {
            throw new Error("Only Paystack Test Mode is permitted.");
        }

        const sql = getDb();
        const result = await sql`
    WITH new_donation AS (
      INSERT INTO donations (
        reference,
        donor_name,
        donor_email,
        donation_type,
        project_id,
        project_title,
        currency,
        amount_subunit,
        amount_major,
        payment_status,
        environment
      )
      VALUES (
        ${reference},
        ${donorName},
        ${donorEmail},
        ${project.type},
        ${project.id},
        ${project.title},
        ${currency},
        ${amountSubunit},
        ${amountMajor},
        'pending',
        'test'
      )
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
        'donation_created',
        NULL,
        'pending',
        'initialize',
        'Donation record created before payment checkout.'
      FROM new_donation
      RETURNING id
    )
    SELECT
      new_donation.id,
      new_donation.reference
    FROM new_donation
    CROSS JOIN new_event;
    
  `;
        if (result.length !== 1) {
            throw new Error("Donation record was not created successfully.");
        }
        const donationId = result[0].id;

        const paystackResponse = await fetch(
            "https://api.paystack.co/transaction/initialize",
            {
                method: "POST",
                headers: {
                    Authorization: `Bearer ${secretKey}`,
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    email: donorEmail,
                    amount: amountSubunit,
                    currency,
                    reference,
                    callback_url: callbackUrl,
                }),
                cache: "no-store",
                signal: AbortSignal.timeout(15_000),
            }
        );
        if (
            paystackResponse.status >= 400 &&
            paystackResponse.status < 500 &&
            paystackResponse.status !== 408 &&
            paystackResponse.status !== 429
        ) {
            const failedInitialization = await sql`
        WITH updated_donation AS (
            UPDATE donations
            SET
                payment_status = 'failed',
                paystack_status = 'initialization_failed',
                updated_at = NOW()
            WHERE id = ${donationId}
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
                'payment_initialization_failed',
                'pending',
                'failed',
                'initialize',
                'Paystack rejected the initialization request.'
            FROM updated_donation
            RETURNING donation_id
        )
        SELECT donation_id FROM new_event;
    `;

            if (failedInitialization.length !== 1) {
                throw new Error(
                    "Could not record the failed initialization."
                );
            }

            throw new Error("Paystack payment initialization failed.");
        }

        let paystackResult: {
            status?: boolean;
            data?: {
                authorization_url?: string;
                access_code?: string;
                reference?: string;
            };
        };

        try {
            paystackResult = await paystackResponse.json();
        } catch {
            throw new Error("Paystack returned an invalid response.");
        }




        if (
            paystackResult.status !== true ||
            !paystackResult.data ||
            typeof paystackResult.data.authorization_url !== "string" ||
            typeof paystackResult.data.access_code !== "string" ||
            paystackResult.data.access_code.length === 0 ||
            paystackResult.data.reference !== reference
        ) {
            throw new Error("Paystack returned an invalid initialization response.");
        }

        const authorizationUrl = paystackResult.data.authorization_url;
        let checkoutUrl: URL;

        try {
            checkoutUrl = new URL(authorizationUrl);
        } catch {
            throw new Error("Paystack returned an invalid checkout URL.");
        }

        if (
            checkoutUrl.protocol !== "https:" ||
            checkoutUrl.hostname !== "checkout.paystack.com"
        ) {
            throw new Error("Paystack returned an untrusted checkout URL.");
        }


        const updatedDonation = await sql`
    UPDATE donations
    SET
        paystack_status = 'ongoing',
        updated_at = NOW()
    WHERE id = ${donationId}
      AND payment_status = 'pending'
    RETURNING id;
`;

        if (updatedDonation.length !== 1) {
            throw new Error("Could not update the donation initialization status.");
        }
        return NextResponse.json(
            {
                ok: true,
                reference,
                authorizationUrl: checkoutUrl.toString(),
                accessCode: paystackResult.data.access_code,
                paymentStatus: "pending",
                message: "Donation initialized successfully.",
            },
            { status: 201 }
        );
    } catch (error) {
        console.error("Donation initialization failed:", error);

        return NextResponse.json(
            { ok: false, message: "We could not initialize your donation. Please try again." },
            { status: 500 }
        );
    }
}