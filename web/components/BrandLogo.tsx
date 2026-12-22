import { LOGO_URL } from '@/lib/brand';

interface BrandLogoProps {
  badgeClassName?: string;
  showWordmark?: boolean;
  className?: string;
  imageClassName?: string;
}

export default function BrandLogo({
  badgeClassName = 'h-8 w-8',
  showWordmark = true,
  className = '',
  imageClassName = '',
}: BrandLogoProps) {
  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`.trim()}>
      <span
        className={`flex shrink-0 items-center justify-center overflow-hidden rounded-lg bg-neutral-950 ring-1 ring-neutral-900/10 ${badgeClassName}`.trim()}
      >
        <img
          src={LOGO_URL}
          alt="V8piston"
          className={`h-full w-full scale-125 object-cover ${imageClassName}`.trim()}
        />
      </span>

      {showWordmark && (
        <span className="text-[15px] font-bold tracking-tight text-neutral-950">
          V8<span className="font-semibold text-neutral-500">piston</span>
        </span>
      )}
    </span>
  );
}