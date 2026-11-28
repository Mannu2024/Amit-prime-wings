interface BrandMarkProps {
  label?: string;
  light?: boolean;
}

export function BrandMark({
  label = 'PrimeWings Finance',
  light = false,
}: BrandMarkProps) {
  return (
    <span className="inline-flex items-center gap-2.5 whitespace-nowrap shrink-0">
      <svg
        viewBox="0 0 32 32"
        fill="none"
        aria-hidden="true"
        className="w-8 h-8 shrink-0"
      >
        <rect
          width="32"
          height="32"
          rx="9"
          className={light ? 'fill-white/15' : 'fill-[#1A56DB]'}
        />
        <path
          d="M7 17.5L24.5 9.5L17.8 24.5L15 18.1L7 17.5Z"
          fill="#FFFFFF"
        />
        <path
          d="M15 18.1L24.5 9.5"
          stroke="#F59E0B"
          strokeWidth="1.6"
          strokeLinecap="round"
        />
      </svg>
      <span
        className={`font-display text-base font-bold tracking-tight ${
          light ? 'text-white' : 'text-[#0F2957]'
        }`}
      >
        {label}
      </span>
    </span>
  );
}
