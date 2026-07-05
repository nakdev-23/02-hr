import Image from "next/image";
import { cn } from "@/lib/utils";

const sizeMap = {
  sm: 32,
  md: 40,
  lg: 56,
  xl: 96,
} as const;

export function Avatar({
  src,
  alt,
  fallback,
  size = "md",
  className,
}: {
  src?: string;
  alt: string;
  fallback: string;
  size?: keyof typeof sizeMap;
  className?: string;
}) {
  const px = sizeMap[size];
  return (
    <span
      className={cn(
        "relative inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-surface-3 text-ink-2 font-medium ring-1 ring-border",
        className,
      )}
      style={{ width: px, height: px }}
    >
      {src ? (
        <Image
          src={src}
          alt={alt}
          width={px}
          height={px}
          className="size-full object-cover"
          unoptimized
        />
      ) : (
        <span className="font-display" style={{ fontSize: px * 0.36 }}>
          {fallback}
        </span>
      )}
    </span>
  );
}
