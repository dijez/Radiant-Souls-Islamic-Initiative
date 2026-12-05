export function SeedlingMotif({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 120 120"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={className}
    >
      <circle
        cx="60"
        cy="60"
        r="54"
        stroke="#D6B98B"
        strokeWidth="1"
        strokeDasharray="3 5"
        opacity="0.7"
      />
      <path
        d="M60 92V46"
        stroke="#54283B"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <path
        d="M60 66C46 66 36 56 36 42C50 42 60 52 60 66Z"
        fill="#D6B98B"
        fillOpacity="0.38"
        stroke="#54283B"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <path
        d="M60 54C60 39 71 29 85 29C85 44 74 54 60 54Z"
        fill="#54283B"
        fillOpacity="0.14"
        stroke="#54283B"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <path
        d="M44 92C52 88 68 88 76 92"
        stroke="#D6B98B"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
}

