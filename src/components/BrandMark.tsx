export const BRAND_LOGO_SRC =
  '/assets/aistudio/ChatGPT_Image_Sep_27__2026__01_56_24_PM_b51c36ff.png';

interface BrandMarkProps {
  label?: string;
  light?: boolean;
  size?: 'sm' | 'md' | 'lg';
}

export function BrandMark({
  label = 'PrimeWings Finance',
  light = false,
  size = 'md',
}: BrandMarkProps) {
  const imageHeight =
    size === 'lg' ? 'h-10' : size === 'sm' ? 'h-7' : 'h-8';
  const textSize =
    size === 'lg' ? 'text-lg' : size === 'sm' ? 'text-sm' : 'text-base';

  return (
    <span className="inline-flex items-center gap-2.5 whitespace-nowrap shrink-0">
      {light ? (
        <img
          src={BRAND_LOGO_SRC}
          alt="PrimeWings Finance logo"
          className={`${imageHeight} w-auto object-contain shrink-0 drop-shadow-[0_2px_6px_rgba(0,0,0,0.35)]`}
        />
      ) : (
        <span className="inline-flex items-center justify-center bg-[#0B1F44] px-2 py-1 rounded-lg shrink-0 shadow-xs">
          <img
            src={BRAND_LOGO_SRC}
            alt="PrimeWings Finance logo"
            className={`${size === 'lg' ? 'h-8' : size === 'sm' ? 'h-5' : 'h-6'} w-auto object-contain`}
          />
        </span>
      )}
      <span
        className={`font-display ${textSize} font-bold tracking-tight ${
          light ? 'text-white' : 'text-[#0F2957]'
        }`}
      >
        {label}
      </span>
    </span>
  );
}
