
"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";

type VerificationStatus =
    | "verifying"
    | "success"
    | "pending"
    | "error"
    | "missing";

function PaymentVerificationContent() {
    const searchParams = useSearchParams();
    const reference = searchParams.get("reference");

    const [status, setStatus] = useState<VerificationStatus>("verifying");
    const [message, setMessage] = useState("");

    useEffect(() => {
        let isActive = true;

        async function verifyPayment() {
            if (!reference) {
                setStatus("missing");
                return;
            }

            try {
                const response = await fetch("/api/donations/verify", {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                    },
                    body: JSON.stringify({ reference }),
                    cache: "no-store",
                });

                let result: {
                    ok?: boolean;
                    message?: string;
                    paymentStatus?: string;
                };

                try {
                    result = await response.json();
                } catch {
                    throw new Error("The server returned an invalid response.");
                }

                if (!response.ok || result.ok !== true) {
                    throw new Error(
                        typeof result.message === "string"
                            ? result.message
                            : "We could not verify your donation."
                    );
                }

                if (!isActive) return;

                if (result.paymentStatus === "success") {
                    setStatus("success");
                    setMessage(
                        "Your donation has been successfully verified. Thank you for supporting Radiant Souls Islamic Initiative."
                    );
                    return;
                }

                if (result.paymentStatus === "pending") {
                    setStatus("pending");
                    setMessage(
                        "Your payment has not yet been confirmed. If you have completed checkout, please allow some time for confirmation."
                    );
                    return;
                }

                setStatus("error");
                setMessage(
                    "We could not confirm this donation. Please contact RSII with your payment reference."
                );
            } catch (error) {
                if (!isActive) return;

                setStatus("error");
                setMessage(
                    error instanceof Error
                        ? error.message
                        : "Something went wrong while verifying your donation."
                );
            }
        }

        verifyPayment();

        return () => {
            isActive = false;
        };
    }, [reference]);

    const headings: Record<VerificationStatus, string> = {
        verifying: "Verifying Your Donation",
        success: "Donation Confirmed",
        pending: "Payment Pending",
        error: "Verification Unsuccessful",
        missing: "Payment Reference Missing",
    };

    return (
        <main className="flex min-h-screen items-center justify-center px-6 py-16">
            <div className="w-full max-w-lg rounded-2xl border border-gray-200 bg-white p-8 text-center shadow-sm">
                <div className="mb-5 flex justify-center">
                    {status === "verifying" && (
                        <div
                            className="h-10 w-10 animate-spin rounded-full border-4 border-gray-200 border-t-[#6B1F35]"
                            role="status"
                            aria-label="Verifying payment"
                        />
                    )}

                    {status === "success" && (
                        <span className="text-4xl text-green-700" aria-hidden="true">
                            ✓
                        </span>
                    )}

                    {status === "pending" && (
                        <span className="text-4xl text-amber-600" aria-hidden="true">
                            …
                        </span>
                    )}

                    {(status === "error" || status === "missing") && (
                        <span className="text-4xl text-red-700" aria-hidden="true">
                            !
                        </span>
                    )}
                </div>

                <h1 className="text-3xl font-serif font-semibold text-[#6B1F35]">
                    {headings[status]}
                </h1>

                <p className="mt-4 text-sm leading-7 text-gray-600">
                    {status === "verifying"
                        ? "Please wait while we confirm your payment securely with Paystack."
                        : status === "missing"
                            ? "We could not find a payment reference. Please contact RSII for assistance."
                            : message}
                </p>

                {reference && (
                    <div className="mt-6 rounded-lg bg-gray-50 p-4">
                        <p className="text-xs font-medium uppercase tracking-wide text-gray-500">
                            Payment Reference
                        </p>
                        <p className="mt-2 break-all text-sm font-medium text-gray-800">
                            {reference}
                        </p>
                    </div>
                )}

                {status === "success" && (
                    <p className="mt-6 text-sm text-gray-600">
                        Your support helps RSII continue its community initiatives.
                    </p>
                )}

                {(status === "error" || status === "pending") && (
                    <p className="mt-6 text-xs leading-6 text-gray-500">
                        Please keep your payment reference for any follow-up with RSII.
                    </p>
                )}
            </div>
        </main>
    );
}

export default function DonationVerificationPage() {
    return (
        <Suspense
            fallback={
                <main className="flex min-h-screen items-center justify-center px-6">
                    <p className="text-sm text-gray-600">
                        Loading payment details...
                    </p>
                </main>
            }
        >
            <PaymentVerificationContent />
        </Suspense>
    );
}
