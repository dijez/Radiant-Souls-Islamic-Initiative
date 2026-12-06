interface SectionHeadingProps {
  eyebrow?: string;
  title: string;
  description?: string;
  align?: "left" | "center";
  theme?: "light" | "dark";
}

export function SectionHeading({
  eyebrow,
  title,
  description,
  align = "left",
  theme = "light",
}: SectionHeadingProps) {
  const isCenter = align === "center";
  const isDark = theme === "dark";

  return (
    <div className={isCenter ? "mx-auto max-w-2xl text-center" : "max-w-2xl"}>
      {eyebrow && (
        <p
          className={`mb-2 text-xs font-bold uppercase tracking-[0.2em] ${
            isDark ? "text-gold" : "text-burgundy/80"
          }`}
        >
          {eyebrow}
        </p>
      )}
      <h2
        className={`font-serif text-3xl font-semibold leading-tight sm:text-4xl ${
          isDark ? "text-ivory" : "text-burgundy"
        }`}
      >
        {title}
      </h2>
      <div
        data-reveal-rule
        className={`mt-4 h-0.5 w-14 bg-gold ${isCenter ? "mx-auto" : ""}`}
        aria-hidden="true"
      />
      {description && (
        <p
          className={`mt-4 text-base leading-relaxed sm:text-lg ${
            isDark ? "text-ivory/85" : "text-muted"
          }`}
        >
          {description}
        </p>
      )}
    </div>
  );
}

