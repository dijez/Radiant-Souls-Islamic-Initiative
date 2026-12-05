import Link from "next/link";

export default function NotFound() {
  return (
    <section className="bg-ivory py-24 text-center">
      <div className="mx-auto max-w-xl px-4 sm:px-6">
        <p className="text-xs font-bold uppercase tracking-[0.22em] text-burgundy/80">
          Page Not Found
        </p>
        <h1 className="mt-3 font-serif text-4xl font-semibold text-burgundy sm:text-5xl">
          We couldn&apos;t find that page.
        </h1>
        <p className="mt-4 text-base leading-relaxed text-muted">
          The page you are looking for may have moved or does not exist yet.
          Explore our main sections below.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-4">
          <Link
            href="/"
            className="rounded-full bg-burgundy px-6 py-3 text-sm font-bold text-ivory hover:bg-burgundy-dark"
          >
            Return Home
          </Link>
          <Link
            href="/initiatives"
            className="rounded-full border border-burgundy/35 px-6 py-3 text-sm font-bold text-burgundy hover:bg-burgundy/5"
          >
            Explore Initiatives
          </Link>
        </div>
      </div>
    </section>
  );
}

