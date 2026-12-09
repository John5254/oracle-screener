
interface LogoMarkProps {
  className?: string;
}

export function LogoMark({
  className = "h-14 w-14 md:h-16 md:w-16",
}: LogoMarkProps) {
  return (
    <img
      src="/oracle.webp"
      alt="ORACLE SCREENER"
      className={`${className} object-contain shrink-0`}
      width={64}
      height={64}
      loading="eager"
      decoding="async"
    />
  );
}

