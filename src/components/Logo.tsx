import Link from "next/link";

interface LogoProps {
  variant?: "light-bg" | "dark-bg";
  compact?: boolean;
}

/**
 * Working RSII brand emblem: a protected, nurturing seed with subtle RSII
 * lettering integrated into the shield/arch symbol, paired with the motto.
 * Note: Final logo artwork remains subject to Founder approval (Spec 3.4 / 19.2).
 */
export function Logo({ variant = "light-bg", compact = false }: LogoProps) {
  const isDarkBg = variant === "dark-bg";
  const primaryFill = isDarkBg ? "#F3EDE4" : "#54283B";
  const accentStroke = "#D6B98B";
  const innerBg = isDarkBg ? "#54283B" : "#F3EDE4";

  return (
    <Link
      href="/"
      className="group inline-flex items-center gap-3 rounded-md focus-visible:outline-offset-4"
      aria-label="Radiant Souls Islamic Initiative (RSII) — Home"
    >
      <svg
        width={compact ? 40 : 46}
        height={compact ? 40 : 46}
        viewBox="0 0 64 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0 transition-transform duration-300 group-hover:scale-[1.03]"
      >
        {/* Subtle Islamic pointed arch / protective outer frame */}
        <path
          d="M32 4C20 11 10 20 10 34C10 47.5 19.5 57.5 32 60C44.5 57.5 54 47.5 54 34C54 20 44 11 32 4Z"
          fill={primaryFill}
          stroke={accentStroke}
          strokeWidth="1.75"
        />
        {/* Protective cupping hands / outer leaves */}
        <path
          d="M19 37C19 45.5 24.8 51.5 32 53C39.2 51.5 45 45.5 45 37C41 39.5 36.5 44 32 48C27.5 44 23 39.5 19 37Z"
          fill={accentStroke}
          fillOpacity="0.92"
        />
        {/* Central nurturing seed & sprouting leaf */}
        <path
          d="M32 16C27.5 21.5 26 27 28 32.5C29.3 35.9 32 38.5 32 38.5C32 38.5 34.7 35.9 36 32.5C38 27 36.5 21.5 32 16Z"
          fill={innerBg}
        />
        <path
          d="M32 16C34.8 19.8 39.2 21.2 42 20.5C40.5 24.5 36.8 27.5 32 27.8"
          stroke={accentStroke}
          strokeWidth="1.8"
          strokeLinecap="round"
        />
        {/* Subtle integrated RSII lettering inside the base of the emblem */}
        <text
          x="32"
          y="33"
          textAnchor="middle"
          fill={primaryFill}
          fontSize="6.4"
          fontWeight="700"
          fontFamily="serif"
          letterSpacing="0.8"
        >
          RSII
        </text>
      </svg>

      <span className="flex flex-col leading-tight">
        <span
          className={`font-serif font-semibold tracking-tight transition-all duration-200 ${
            compact ? "text-lg" : "text-xl"
          } ${isDarkBg ? "text-ivory" : "text-burgundy"}`}
        >
          Radiant Souls{" "}
          <span className="font-normal text-sm opacity-80">RSII</span>
        </span>
        <span
          className={`text-[11px] font-sans uppercase tracking-[0.18em] ${
            isDarkBg ? "text-gold" : "text-muted"
          }`}
        >
          Learn. Uplift. Serve.
        </span>
      </span>
    </Link>
  );
}

