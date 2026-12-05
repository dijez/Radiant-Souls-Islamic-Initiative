"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { CheckCircle2, Info } from "lucide-react";
import { useState, type FormEvent } from "react";
import { ENQUIRY_CATEGORIES } from "@/data/rsii";

export function ContactForm() {
  const searchParams = useSearchParams();
  const initialCategory = searchParams.get("category");
  const initialSubject = searchParams.get("subject");

  const validCategory = ENQUIRY_CATEGORIES.includes(
    initialCategory as (typeof ENQUIRY_CATEGORIES)[number]
  )
    ? initialCategory!
    : ENQUIRY_CATEGORIES[0];

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [category, setCategory] = useState<string>(validCategory);
  const [subject, setSubject] = useState(initialSubject ?? "");
  const [message, setMessage] = useState("");

  const [status, setStatus] = useState<
    "idle" | "submitting" | "delivered" | "staging" | "error"
  >("idle");
  const [feedback, setFeedback] = useState("");

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setStatus("submitting");
    setFeedback("");

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName,
          email,
          phone,
          category,
          subject,
          message,
        }),
      });

      const data = (await res.json()) as {
        ok?: boolean;
        delivered?: boolean;
        message?: string;
      };

      if (!res.ok) {
        setStatus("error");
        setFeedback(data.message || "Please check all required fields.");
        return;
      }

      if (data.delivered) {
        setStatus("delivered");
        setFeedback(
          data.message ||
            "Your enquiry has been sent and an acknowledgement email is on its way."
        );
        setFullName("");
        setEmail("");
        setPhone("");
        setSubject("");
        setMessage("");
      } else {
        setStatus("staging");
        setFeedback(
          data.message ||
            "Your enquiry passed validation, however live email delivery and auto-acknowledgement require email service configuration."
        );
      }
    } catch {
      setStatus("error");
      setFeedback("A network error occurred. Please try again.");
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="rounded-2xl border border-gold/50 bg-ivory-soft p-6 shadow-sm sm:p-8"
    >
      <h2 className="font-serif text-3xl font-semibold text-burgundy">
        Send an Enquiry
      </h2>
      <p className="mt-1 text-xs text-muted">
        Required fields are marked with *.
      </p>

      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        <div>
          <label
            htmlFor="contact-name"
            className="block text-sm font-bold text-ink"
          >
            Full Name *
          </label>
          <input
            id="contact-name"
            type="text"
            required
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            className="mt-1.5 w-full rounded-lg border border-burgundy/25 bg-ivory px-3.5 py-2.5 text-sm text-ink"
          />
        </div>

        <div>
          <label
            htmlFor="contact-email"
            className="block text-sm font-bold text-ink"
          >
            Email Address *
          </label>
          <input
            id="contact-email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="mt-1.5 w-full rounded-lg border border-burgundy/25 bg-ivory px-3.5 py-2.5 text-sm text-ink"
          />
        </div>

        <div>
          <label
            htmlFor="contact-phone"
            className="block text-sm font-bold text-ink"
          >
            Phone Number{" "}
            <span className="font-normal text-muted">(optional)</span>
          </label>
          <input
            id="contact-phone"
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            className="mt-1.5 w-full rounded-lg border border-burgundy/25 bg-ivory px-3.5 py-2.5 text-sm text-ink"
          />
        </div>

        <div>
          <label
            htmlFor="contact-category"
            className="block text-sm font-bold text-ink"
          >
            Enquiry Category *
          </label>
          <select
            id="contact-category"
            required
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="mt-1.5 w-full rounded-lg border border-burgundy/25 bg-ivory px-3.5 py-2.5 text-sm text-ink"
          >
            {ENQUIRY_CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="mt-4">
        <label
          htmlFor="contact-subject"
          className="block text-sm font-bold text-ink"
        >
          Subject *
        </label>
        <input
          id="contact-subject"
          type="text"
          required
          value={subject}
          onChange={(e) => setSubject(e.target.value)}
          className="mt-1.5 w-full rounded-lg border border-burgundy/25 bg-ivory px-3.5 py-2.5 text-sm text-ink"
        />
      </div>

      <div className="mt-4">
        <label
          htmlFor="contact-message"
          className="block text-sm font-bold text-ink"
        >
          Message *
        </label>
        <textarea
          id="contact-message"
          rows={5}
          required
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          className="mt-1.5 w-full rounded-lg border border-burgundy/25 bg-ivory px-3.5 py-2.5 text-sm text-ink"
        />
      </div>

      <p className="mt-4 text-xs leading-relaxed text-muted">
        Privacy Notice: Information submitted here is used solely to respond to
        your enquiry in accordance with our{" "}
        <Link
          href="/privacy-policy"
          className="font-bold text-burgundy underline decoration-gold underline-offset-2"
        >
          Privacy Policy
        </Link>
        .
      </p>

      {feedback && (
        <div
          role="status"
          className={`mt-4 flex items-start gap-2.5 rounded-lg p-3.5 text-xs leading-relaxed ${
            status === "error"
              ? "border border-red-700/30 bg-red-50 text-red-900"
              : status === "delivered"
                ? "border border-emerald-700/30 bg-emerald-50 text-emerald-950"
                : "border border-navy/30 bg-navy/5 text-navy"
          }`}
        >
          {status === "delivered" ? (
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
          ) : (
            <Info className="mt-0.5 h-4 w-4 shrink-0" />
          )}
          <p>{feedback}</p>
        </div>
      )}

      <button
        type="submit"
        disabled={status === "submitting"}
        className="mt-6 inline-flex items-center justify-center rounded-full bg-burgundy px-7 py-3 text-sm font-bold text-ivory shadow-sm transition-colors hover:bg-burgundy-dark disabled:opacity-60"
      >
        {status === "submitting" ? "Sending..." : "Submit Enquiry"}
      </button>
    </form>
  );
}

