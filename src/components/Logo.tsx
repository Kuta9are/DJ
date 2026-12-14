interface LogoProps {
  variant?: "dark" | "light";
  compact?: boolean;
}

export function Logo({ variant = "dark", compact = false }: LogoProps) {
  const isLight = variant === "light";
  const ringColor = isLight ? "#FAF9F6" : "#0F4C5C";
  const peakColor = isLight ? "#FAF9F6" : "#0F4C5C";
  const sunColor = "#C86D51";

  return (
    <span className="inline-flex items-center gap-2.5 shrink-0">
      <svg
        width="36"
        height="36"
        viewBox="0 0 40 40"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        <circle cx="20" cy="20" r="18" stroke={ringColor} strokeWidth="1.75" />
        <circle cx="20" cy="14.5" r="4.2" fill={sunColor} />
        <path
          d="M7.5 26.5L15.2 17.8L20.4 23.2L25.4 18.4L32.5 26.5H7.5Z"
          fill={peakColor}
        />
        <line
          x1="10"
          y1="29.8"
          x2="30"
          y2="29.8"
          stroke={sunColor}
          strokeWidth="1.6"
          strokeLinecap="round"
        />
      </svg>
      {!compact && (
        <span className="flex flex-col leading-none">
          <span
            className={`font-serif text-[1.15rem] font-semibold tracking-tight whitespace-nowrap ${
              isLight ? "text-white" : "text-ink"
            }`}
          >
            Горизонт Трэвел
          </span>
          <span
            className={`mt-0.5 text-[10px] font-medium uppercase tracking-[0.2em] whitespace-nowrap ${
              isLight ? "text-stone-300" : "text-ink-soft"
            }`}
          >
            Клуб путешествий
          </span>
        </span>
      )}
    </span>
  );
}
