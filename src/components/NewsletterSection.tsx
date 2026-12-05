"use client";

import { useState, type FormEvent } from "react";
import { CheckCircle2, Info } from "lucide-react";

const CATEGORIES = [
  "News",
  "Programmes",
  "Reflections",
  "Community updates",
] as const;

export function NewsletterSection() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [consent, setConsent] = useState(false);
  const [selectedCategories, setSelectedCategories] = useState<string[]>([
    "News",
    "Programmes",
    "Reflections",
    "Community updates",
  ]);
  const [status, setStatus] = useState<
    "idle" | "submitting" | "configured-success" | "staging-notice" | "error"
  >("idle");
  const [feedback, setFeedback] = useState("");

  function toggleCategory(cat: string) {
    setSelectedCategories((prev) =>
      prev.includes(cat) ? prev.filter((item) => item !== cat) : [...prev, cat]
    );
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!email.trim() || !consent) {
      setStatus("error");
      setFeedback(
        "Please enter a valid email address and confirm your consent to receive monthly updates."
      );
      return;
    }

    setStatus("submitting");
    setFeedback("");

    try {
      const res = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          categories: selectedCategories,
          consent,
        }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        activated?: boolean;
        message?: string;
      };

      if (!res.ok) {
        setStatus("error");
        setFeedback(
          data.message || "Unable to process your request right now."
        );
        return;
      }

      if (data.activated) {
        setStatus("configured-success");
        setFeedback(
          data.message ||
            "Thank you for subscribing to the monthly RSII newsletter."
        );
        setName("");
        setEmail("");
        setConsent(false);
      } else {
        setStatus("staging-notice");
        setFeedback(
          data.message ||
            "Your preference was validated, however live newsletter subscriptions will only be activated once RSII's email service is configured."
        );
      }
    } catch {
      setStatus("error");
      setFeedback("A network error occurred. Please try again.");
    }
  }

  return (
    <section
      aria-labelledby="newsletter-heading"
      className="dark-surface bg-burgundy py-16 text-ivory sm:py-20"
    >
      <div className="mx-auto grid max-w-6xl gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:items-center lg:px-8">
        <div className="lg:col-span-6">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-gold">
            Monthly Newsletter
          </p>
          <h2
            id="newsletter-heading"
            className="mt-2 font-serif text-3xl font-semibold text-ivory sm:text-4xl"
          >
            Stay Connected with Radiant Souls
          </h2>
          <div className="mt-4 h-0.5 w-14 bg-gold" aria-hidden="true" />
          <p className="mt-4 max-w-xl text-base leading-relaxed text-ivory/85">
            Receive a thoughtful monthly digest covering RSII news, programmes,
            reviewed Islamic reflections, and community updates. Every email
            includes a clear, one-click unsubscribe option.
          </p>
          <div className="mt-5 flex flex-wrap gap-2">
            {CATEGORIES.map((category) => (
              <span
                key={category}
                className="rounded-full border border-gold/40 px-3 py-1 text-xs font-bold text-gold"
              >
                {category}
              </span>
            ))}
          </div>
        </div>

        <div className="lg:col-span-6">
          <form
            onSubmit={handleSubmit}
            noValidate
            className="rounded-2xl border border-gold/30 bg-burgundy-dark/70 p-6 shadow-lg sm:p-8"
          >
            <div className="space-y-4">
              <div>
                <label
                  htmlFor="newsletter-name"
                  className="block text-sm font-bold text-ivory"
                >
                  Full Name{" "}
                  <span className="font-normal text-ivory/65">(optional)</span>
                </label>
                <input
                  id="newsletter-name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Your name"
                  className="mt-1.5 w-full rounded-lg border border-gold/35 bg-ivory-soft px-4 py-2.5 text-sm text-ink placeholder:text-muted/70"
                />
              </div>

              <div>
                <label
                  htmlFor="newsletter-email"
                  className="block text-sm font-bold text-ivory"
                >
                  Email Address <span className="text-gold">*</span>
                </label>
                <input
                  id="newsletter-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="mt-1.5 w-full rounded-lg border border-gold/35 bg-ivory-soft px-4 py-2.5 text-sm text-ink placeholder:text-muted/70"
                />
              </div>

              <fieldset>
                <legend className="text-xs font-bold uppercase tracking-wider text-gold">
                  Monthly Topics
                </legend>
                <div className="mt-2 grid grid-cols-2 gap-2">
                  {CATEGORIES.map((cat) => {
                    const checked = selectedCategories.includes(cat);
                    return (
                      <label
                        key={cat}
                        className="flex cursor-pointer items-center gap-2 rounded-lg border border-gold/25 px-3 py-2 text-xs text-ivory/90 hover:border-gold/55"
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleCategory(cat)}
                          className="h-4 w-4 accent-gold"
                        />
                        <span>{cat}</span>
                      </label>
                    );
                  })}
                </div>
              </fieldset>

              <label className="flex cursor-pointer items-start gap-3 text-xs leading-relaxed text-ivory/85">
                <input
                  type="checkbox"
                  checked={consent}
                  onChange={(e) => setConsent(e.target.checked)}
                  required
                  className="mt-0.5 h-4 w-4 shrink-0 accent-gold"
                />
                <span>
                  I consent to receive monthly updates from Radiant Souls
                  Islamic Initiative (RSII) and understand I can unsubscribe at
                  any time. See our{" "}
                  <a
                    href="/privacy-policy"
                    className="font-bold text-gold underline underline-offset-2"
                  >
                    Privacy Policy
                  </a>
                  .
                </span>
              </label>

              {feedback && (
                <div
                  role="status"
                  className={`flex items-start gap-2.5 rounded-lg p-3.5 text-xs leading-relaxed ${
                    status === "error"
                      ? "border border-red-300/40 bg-red-950/60 text-ivory"
                      : status === "configured-success"
                        ? "border border-emerald-300/40 bg-emerald-950/50 text-ivory"
                        : "border border-gold/50 bg-navy/70 text-ivory"
                  }`}
                >
                  {status === "configured-success" ? (
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-gold" />
                  ) : (
                    <Info className="mt-0.5 h-4 w-4 shrink-0 text-gold" />
                  )}
                  <p>{feedback}</p>
                </div>
              )}

              <button
                type="submit"
                disabled={status === "submitting"}
                className="w-full rounded-full bg-gold px-6 py-3 text-sm font-bold tracking-wide text-burgundy-dark transition-colors hover:bg-ivory disabled:opacity-60"
              >
                {status === "submitting"
                  ? "Checking..."
                  : "Subscribe to Monthly Updates"}
              </button>
              <p className="text-[11px] leading-relaxed text-ivory/70">
                Note: Live email delivery will activate once RSII&apos;s
                official email service is configured (Stage 5).
              </p>
            </div>
          </form>
        </div>
      </div>
    </section>
  );
}

